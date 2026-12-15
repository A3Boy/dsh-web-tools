import { validatePlatformUrl } from "../browser/paths.js";
import { extractTweetIdFromUrl } from "./x/normalize.js";
import { refinePlatformQuery } from "../search-hints.js";
import { fallbackSearchToGeneralWeb, fallbackFetchToGeneralWeb } from "./web-fallback.js";
export class SpecializedSourceRegistry {
    sources = new Map();
    fallbackSearchProvider;
    fallbackFetchProvider;
    platformEnabled = { xiaohongshu: true, x: true };
    platformQueues = new Map();
    /**
     * Serialize native platform calls per platform (`xiaohongshu` and `x` run in
     * independent FIFO queues) so parallel tool calls never collide on a shared
     * browser tab or trigger anti-bot rate spikes.
     */
    enqueuePlatformOp(platform, signal, task) {
        if (signal?.aborted) {
            const err = new Error("Platform operation aborted");
            err.name = "AbortError";
            return Promise.reject(err);
        }
        const prev = this.platformQueues.get(platform) ?? Promise.resolve();
        let releaseQueue;
        const nextQueue = new Promise((resolve) => {
            releaseQueue = resolve;
        });
        this.platformQueues.set(platform, nextQueue);
        return new Promise((resolve, reject) => {
            let settled = false;
            const onAbort = () => {
                if (settled)
                    return;
                settled = true;
                signal?.removeEventListener("abort", onAbort);
                const err = new Error("Platform operation aborted");
                err.name = "AbortError";
                reject(err);
            };
            signal?.addEventListener("abort", onAbort, { once: true });
            prev.then(async () => {
                try {
                    if (settled || signal?.aborted) {
                        onAbort();
                        return;
                    }
                    const result = await task();
                    if (!settled) {
                        settled = true;
                        signal?.removeEventListener("abort", onAbort);
                        resolve(result);
                    }
                }
                catch (err) {
                    if (!settled) {
                        settled = true;
                        signal?.removeEventListener("abort", onAbort);
                        reject(err);
                    }
                }
                finally {
                    releaseQueue();
                }
            });
        });
    }
    registerSource(source) {
        this.sources.set(source.id, source);
    }
    setPlatformEnabled(enabledMap) {
        this.platformEnabled = { ...this.platformEnabled, ...enabledMap };
    }
    isPlatformEnabled(platform) {
        return this.platformEnabled[platform] !== false;
    }
    unregisterSource(id) {
        this.sources.delete(id);
    }
    getSource(id) {
        return this.sources.get(id);
    }
    setFallbackProviders(search, fetch) {
        this.fallbackSearchProvider = search;
        this.fallbackFetchProvider = fetch;
    }
    inFlightStatus;
    async getPlatformStatuses() {
        if (this.inFlightStatus) {
            return this.inFlightStatus;
        }
        this.inFlightStatus = (async () => {
            try {
                const platformIds = ["xiaohongshu", "x"];
                const statusPromises = platformIds.map(async (id) => {
                    const source = this.sources.get(id);
                    if (!source) {
                        return {
                            id,
                            name: id === "xiaohongshu" ? "小红书" : "Twitter / X",
                            enabled: this.isPlatformEnabled(id),
                            runtimeAvailable: false,
                            runtimeState: "unavailable",
                            authenticated: false,
                        };
                    }
                    try {
                        const s = await source.status();
                        return {
                            ...s,
                            enabled: this.isPlatformEnabled(id),
                        };
                    }
                    catch (err) {
                        return {
                            id,
                            name: source.name,
                            enabled: this.isPlatformEnabled(id),
                            runtimeAvailable: false,
                            runtimeState: "error",
                            authenticated: false,
                            lastError: err?.message || String(err),
                            lastCheckedAt: Date.now(),
                        };
                    }
                });
                return await Promise.all(statusPromises);
            }
            finally {
                this.inFlightStatus = undefined;
            }
        })();
        return this.inFlightStatus;
    }
    async routeSearch(query, req, signal) {
        return this.search(query, req, signal);
    }
    async search(query, req, signal) {
        const platform = req?.hints?.platform;
        if (!platform) {
            if (this.fallbackSearchProvider) {
                const res = await this.fallbackSearchProvider.search({ query, maxResults: req?.maxResults }, signal);
                const items = (res.sources || []).map((s) => ({
                    id: s.url,
                    title: s.title || s.url,
                    url: s.url,
                    snippet: s.snippet,
                    summary: s.summary,
                    publishedAt: s.publishedAt,
                    platform: "general",
                }));
                return {
                    items,
                    retrievalMode: "general-web",
                    ...(res.content !== undefined ? { content: res.content } : {}),
                    // Diagnostics must survive this hop: without them the settings card
                    // (and the MCP tool) cannot report which backend served the answer.
                    ...(res.backend !== undefined ? { backend: res.backend } : {}),
                    ...(res.attempts !== undefined ? { attempts: res.attempts } : {}),
                    ...(res.fused !== undefined ? { fused: res.fused } : {}),
                };
            }
            return { items: [] };
        }
        const source = this.sources.get(platform);
        if (!source || !this.isPlatformEnabled(platform)) {
            return fallbackSearchToGeneralWeb(query, platform, this.fallbackSearchProvider, req?.maxResults, signal, {
                code: "platform-disabled",
                message: source
                    ? `${platform} is disabled in the settings card`
                    : `No ${platform} source is registered in this build`,
                platform,
            });
        }
        const nativeQuery = refinePlatformQuery(req?.hints?.cleanQuery?.trim() || query);
        const outcome = await this.enqueuePlatformOp(platform, signal, () => source.search(nativeQuery, req, signal));
        // If native search succeeded (even 0 results), keep native outcome!
        if (outcome.error === undefined) {
            return { ...outcome, retrievalMode: "native-browser" };
        }
        if (signal?.aborted || outcome.error.code === "aborted") {
            return outcome;
        }
        // An absent/expired session used to fail the whole search. Indexed web
        // results WITH an explicit degraded marker are more useful than a hard
        // error: the agent still gets candidates, and every layer can tell this was
        // not native platform data (the marker is what stops it being hidden).
        const authIssue = outcome.error.code === "auth-required" || outcome.error.code === "auth-expired";
        if (!outcome.error.retryable && !authIssue) {
            return outcome;
        }
        // Retryable browser/runtime failures may still use indexed discovery.
        return fallbackSearchToGeneralWeb(query, platform, this.fallbackSearchProvider, req?.maxResults, signal, { code: outcome.error.code, message: outcome.error.message, platform });
    }
    async routeFetch(url, signal) {
        return this.fetch(url, signal);
    }
    async fetch(url, signal) {
        let targetPlatform;
        if (validatePlatformUrl(url, "xiaohongshu")) {
            targetPlatform = "xiaohongshu";
        }
        else if (validatePlatformUrl(url, "x") && extractTweetIdFromUrl(url)) {
            // A twitter.com domain alone is NOT enough: publish.twitter.com (oEmbed
            // endpoints, embed pages) is a twitter.com subdomain but carries no
            // status path, and the native source hard-fails such URLs. Only URLs
            // with an actual status ID go native; everything else falls to the
            // general fetch provider below.
            targetPlatform = "x";
        }
        if (!targetPlatform) {
            if (this.fallbackFetchProvider) {
                const res = await this.fallbackFetchProvider.fetch({ url }, signal);
                return {
                    item: {
                        id: res.url || url,
                        title: res.metadata?.title || "Web Page",
                        url: res.url || url,
                        text: res.body?.content || "",
                        platform: "general",
                        author: res.metadata?.author ? { name: res.metadata.author } : undefined,
                        publishedAt: res.metadata?.publishedAt,
                    },
                    retrievalMode: "general-web",
                };
            }
            return { error: { code: "runtime-unavailable", message: "No fetch provider available", retryable: false } };
        }
        const source = this.sources.get(targetPlatform);
        if (!source || !this.isPlatformEnabled(targetPlatform)) {
            return fallbackFetchToGeneralWeb(url, this.fallbackFetchProvider, signal);
        }
        const outcome = await this.enqueuePlatformOp(targetPlatform, signal, () => source.fetch(url, signal));
        if (outcome.error === undefined && outcome.item) {
            // Sources may legitimately serve success from a non-browser channel
            // (e.g. X's public syndication endpoint is tagged "public-api"); keep
            // their label instead of relabelling everything as native-browser.
            return { ...outcome, retrievalMode: outcome.retrievalMode ?? "native-browser" };
        }
        if (signal?.aborted || outcome.error?.code === "aborted") {
            return outcome;
        }
        // A source marks platform-auth, access-control, and invalid-detail errors
        // as non-retryable. Do not hide that concrete result behind a potentially
        // long general-provider chain that cannot recover native comments/session
        // data and may consume the tool's entire timeout budget.
        if (outcome.error && !outcome.error.retryable) {
            return outcome;
        }
        return fallbackFetchToGeneralWeb(url, this.fallbackFetchProvider, signal);
    }
}
