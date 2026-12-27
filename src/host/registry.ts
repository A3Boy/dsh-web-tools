/**
 * dsh-web-tools — search executor: account pools + deterministic fallback.
 *
 * Implements the DSH `WebSearchProvider` contract (`id`, `available()`,
 * `search(request, signal)`) registered on `ctx.web`. The seam's model-facing
 * `web_search`/`web_fetch` tools (from `dsh-tool-web`) execute through this.
 * The provider contracts are restated structurally (no dsh-web import) so the
 * plugin resolves outside the monorepo, following the better-sidebar pattern.
 * @module
 */
import { classifyFailure, fallbackChain } from "./fallback.ts";
import { resolveSearchChain, type SearchRoutingPolicy, type SearchRoutingState } from "./routing-policy.ts";
import { runHedgedSearch, type LaneAttempt } from "./hedged-search.ts";
import { isRetrievalStrategy, type RetrievalStrategy } from "../shared/api-types.ts";
import {
  buildPool,
  markUnhealthy,
  markUsed,
  reserveKey,
  releaseKey,
  selectIndex,
  PoolEntry,
  isEntryUsable,
} from "./pool.ts";
import { PROVIDERS } from "./providers/index.ts";
import type { ProviderError, ProviderErrorCode } from "./providers/types.ts";
import { isKeylessSelfHosted } from "./providers/types.ts";
import type { StoredProviderOptions } from "../shared/provider-options.ts";
import { extractSearchHints } from "./search-hints.ts";
import {
  mergeDomainRulesIntoHints,
  applyDomainRulesToSources,
  type DomainRules,
} from "./domain-rules.ts";
import type { ProviderHealthStore } from "./provider-health.ts";
import { fetchGenericWebPage, GenericFetchError } from "./generic-fetch.ts";
import type { CatalogEntry, ProviderSnapshot } from "./custom-provider-registry.ts";

/** Stable provider id registered on ctx.web (the `web` row's searchProvider). */
export const PROVIDER_ID = "dsh-web-tools";

/** Structural mirror of the seam's WebSearchProvider contract. */
export interface WebSearchProviderLike {
  id: string;
  available(): boolean;
  search(request: { query: string; maxResults?: number; sort?: string; sortBy?: string }, signal?: AbortSignal): Promise<{
    content?: string;
    sources: Array<{ url: string; title?: string; snippet?: string; summary?: string; publishedAt?: string }>;
    truncated: boolean;
    /** Which provider(s) served the answer (`a+b` for a fused answer). */
    backend?: string;
    /** Per-provider attempt ledger (diagnostics / settings card). */
    attempts?: Array<{ provider: string; outcome: string; latencyMs?: number }>;
    /** True when the result merged two providers with RRF. */
    fused?: boolean;
    /** Set when a platform query was served by a general web fallback. */
    degraded?: { code: string; message: string; platform?: string };
    /** Channel diagnostics (why a platform fast path was skipped). */
    diagnostics?: string[];
  }>;
}

export interface WebFetchResponse {
  url: string;
  statusCode: number;
  body: { kind: "html" | "text"; content: string };
  truncated: boolean;
  backend?: string;
  metadata?: {
    title?: string;
    author?: string;
    publishedAt?: string;
    description?: string;
  };
}

/** Structural mirror of the seam's WebFetchProvider contract. */
export interface WebFetchProviderLike {
  id: string;
  available(): boolean;
  fetch(request: { url: string }, signal?: AbortSignal): Promise<WebFetchResponse>;
}

/** A classified failure the executor throws (WebError-compatible shape). */
export class WebToolsWebError extends Error {
  code = "WEB_PROVIDER_ERROR";
  attempts?: Array<{ provider: string; outcome: string; latencyMs?: number }>;
}

/** Runtime configuration resolved per search (snapshot per operation). */
export interface WebToolsRuntimeConfig {
  enabled: boolean;
  defaultProvider: string;
  /** Per-attempt budget for ONE provider call (the DSH tool owns the overall timeout). */
  providerAttemptTimeoutMs: number;
  fallbackOrder: string[];
  /** Search routing policy — how the runtime picks the starting provider per query. */
  searchRoutingPolicy?: SearchRoutingPolicy;
  /** Cross-provider retrieval strategy (single/hedged/fused). */
  retrievalStrategy?: RetrievalStrategy;
  /** Hedged mode only: delay before the second lane starts. Default 1200ms. */
  hedgeDelayMs?: number;
  providerBaseUrls: Record<string, string>;
  enabledProviders: Record<string, boolean>;
  providerOptions?: StoredProviderOptions;
  /** Global domain blacklist / prefer rules merged into search hints and results. */
  domainRules?: DomainRules;
}

/** Known bot-wall / JS-challenge signatures indicating failed content extraction. */
const BOT_WALL_PATTERNS = [
  /please enable javascript/i,
  /attention required! \| cloudflare/i,
  /access denied/i,
  /checking your browser before accessing/i,
  /security check to access/i,
  /enable cookies and reload the page/i,
  /cloudflare ray id/i,
];

/**
 * Gate content quality from native extractors. If content is an empty stub or
 * bot challenge, treat as low-quality failure to allow fallback.
 */
function isLowQualityContent(text: string): boolean {
  const trimmed = (text ?? "").trim();
  if (trimmed.length === 0) return true;
  if (trimmed.length < 1000 && BOT_WALL_PATTERNS.some((re) => re.test(trimmed))) return true;
  return false;
}

/** Live per-provider key pools, keyed by provider name. */
export type Pools = Record<string, PoolEntry[]>;

/** A per-provider pool with the raw credential it was built from. */
interface PoolSlot {
  raw: string;
  entries: PoolEntry[];
}

/**
 * Shared credential pool store. One instance per plugin; Search and Fetch
 * executors share it so they never fight over separate pools.
 *
 * - Rebuilds a provider's pool ONLY when its credential string changed
 *   (avoids the concurrent-search race of replacing entries out from under an
 *   in-flight request).
 * - Preserves uses/health for keys that persist across rebuilds.
 * - markUsed/markUnhealthy mutate the stable entries array in place.
 */
export function createPoolStore(resolveKeys: (providerName: string) => Promise<string>) {
  const slots = new Map<string, PoolSlot>();

  async function poolOf(providerName: string): Promise<PoolEntry[]> {
    const raw = await resolveKeys(providerName);
    const prev = slots.get(providerName);
    if (prev && prev.raw === raw) return prev.entries;

    const next = buildPool(raw);
    if (prev) {
      const byKey = new Map(prev.entries.map((e) => [e.key, e]));
      for (const e of next) {
        const old = byKey.get(e.key);
        if (old) {
          e.uses = old.uses;
          e.healthy = old.healthy;
          e.unhealthyAt = old.unhealthyAt;
        }
      }
    }
    slots.set(providerName, { raw, entries: next });
    return next;
  }

  /**
   * Drop one source's pool entirely.
   *
   * Used when a source is deleted or its credential/endpoint identity changes:
   * the cached entries (and any per-key health they carry) no longer describe
   * anything real. Other sources' pools are untouched.
   */
  function forget(providerName: string): void {
    slots.delete(providerName);
  }

  return { poolOf, forget };
}

export type PoolStore = ReturnType<typeof createPoolStore>;

/** Structural subset of a provider adapter the executor needs (injectable). */
export interface ProviderAdapterLike {
  name: string;
  needsBaseUrl: boolean;
  fetchCapable: boolean;
  search(query: string, maxResults: number | undefined, apiKey: string, baseUrl: string | undefined, contextOrSignal?: AbortSignal | { signal?: AbortSignal; options?: unknown; hints?: unknown }): Promise<{ sources: Array<{ url: string; title?: string; snippet?: string; publishedAt?: string }> }>;
  fetch(url: string, apiKey: string, baseUrl: string | undefined, contextOrSignal?: AbortSignal | { signal?: AbortSignal; options?: unknown; hints?: unknown }): Promise<{ text: string }>;
}

/** Build a WebToolsSearchProvider for `ctx.web.registerSearchProvider`.
 *  `adapterRegistry` is injectable for tests; production uses the global
 *  PROVIDERS map (passed by index.ts via the default).
 *
 *  `resolveSnapshot` is the Issue #9 seam: when supplied, EVERY request reads
 *  one immutable catalog snapshot up front and takes adapters, credentials,
 *  endpoint overrides and keyless-ness from it. A config edit mid-flight can
 *  therefore never swap an adapter out from under the request. */
export function createSearchProvider(
  resolveConfig: () => WebToolsRuntimeConfig,
  resolveKeys: (providerName: string) => Promise<string>,
  stats: {
    record: (entry: { provider: string; outcome: string; latencyMs: number }) => void;
    summary?: () => { byProvider: Record<string, import("./routing-policy.ts").ProviderMetrics> };
  },
  adapterRegistry: Record<string, ProviderAdapterLike> = PROVIDERS,
  poolStore?: PoolStore,
  healthStore?: ProviderHealthStore,
  resolveSnapshot?: () => ProviderSnapshot,
): WebSearchProviderLike {
  const pools = poolStore ?? createPoolStore(resolveKeys);
  const routingState: SearchRoutingState = { nextRoundRobinIndex: 0 };

  /** Adapter for one source id, preferring the live snapshot. */
  const adapterFor = (sourceId: string, snapshot?: ProviderSnapshot): ProviderAdapterLike | undefined => {
    if (snapshot) return snapshot.get(sourceId)?.adapter as ProviderAdapterLike | undefined;
    return adapterRegistry[sourceId];
  };

  /** Whether one source can run without a credential. */
  const keylessOf = (sourceId: string, adapter: ProviderAdapterLike, snapshot?: ProviderSnapshot): boolean => {
    const entry = snapshot?.get(sourceId);
    if (entry) return entry.keyless;
    return isKeylessSelfHosted(adapter);
  };

  return {
    id: PROVIDER_ID,

    /**
     * "Web Search provider service available": the plugin is enabled AND the
     * configured chain contains at least one enabled adapter. This deliberately
     * does NOT check that an API key is configured — keys are resolved lazily
     * per search and a missing key surfaces as an auth failure at call time.
     * UI copy treats this as "service available" (a chain provider exists), not
     * "a credential is ready"; per-key readiness is shown in the settings card.
     */
    available() {
      const cfg = resolveConfig();
      if (!cfg.enabled) return false;
      const snapshot = resolveSnapshot?.();
      const baseChain = fallbackChain({
        defaultProvider: cfg.defaultProvider,
        fallbackOrder: cfg.fallbackOrder,
      });
      const metrics = stats.summary?.().byProvider;
      const chain = resolveSearchChain(
        baseChain,
        cfg.searchRoutingPolicy ?? "ordered",
        undefined,
        Math.random,
        metrics,
      );
      return chain.some((name) => {
        if (cfg.enabledProviders[name] === false) return false;
        const entry = snapshot?.get(name);
        if (entry?.config && entry.config.enabled === false) return false;
        return adapterFor(name, snapshot) !== undefined;
      });
    },

    async search(request: { query: string; maxResults?: number }, signal?: AbortSignal) {
      const cfg = resolveConfig();
      if (!cfg.enabled) throw new WebToolsWebError("web search is disabled");
      // ONE snapshot for the whole request (see the doc comment above).
      const snapshot = resolveSnapshot?.();
      // maxResults is owned by the DSH tool layer (it always passes its own);
      // the plugin does not override it.
      const maxResults = request.maxResults;
      const baseChain = fallbackChain({
        defaultProvider: cfg.defaultProvider,
        fallbackOrder: cfg.fallbackOrder,
      });
      const metrics = stats.summary?.().byProvider;
      const chain = resolveSearchChain(
        baseChain,
        cfg.searchRoutingPolicy ?? "ordered",
        routingState,
        Math.random,
        metrics,
      );

      // A hand-edited profile can carry any string; treat an unknown value as
      // the historical single-chain behavior instead of guessing a mode.
      const strategy: RetrievalStrategy = isRetrievalStrategy(cfg.retrievalStrategy)
        ? cfg.retrievalStrategy
        : "single";

      /** Run the provider chain in `lane` order; the first usable answer wins. */
      const runChain = async (
        lane: string[],
        laneSignal?: AbortSignal,
      ): Promise<{
        content?: string;
        sources: Array<{ url: string; title?: string; snippet?: string; summary?: string; publishedAt?: string }>;
        truncated: boolean;
        attempts: Array<{ provider: string; outcome: string; latencyMs?: number }>;
        backend: string;
      }> => {
        if (lane.length === 0) {
          return { sources: [], truncated: false, attempts: [], backend: "" };
        }
        const attempts: Array<{ provider: string; outcome: string; latencyMs?: number }> = [];
        let lastError: ProviderError | undefined;
        let candidateEmptyOutcome: {
          content?: string;
          sources: Array<{ url: string; title?: string; snippet?: string; summary?: string; publishedAt?: string }>;
          backend: string;
        } | null = null;
        const rawHints = extractSearchHints(request.query);
        const explicitIncludes = rawHints.domains?.include;
        const searchHints = mergeDomainRulesIntoHints(rawHints, cfg.domainRules);

        /**
         * Record a FAILED attempt without blaming the provider for a
         * cancellation. A hedged loser is aborted on purpose and a caller can
         * cancel mid-flight; counting either as a provider fault would push a
         * perfectly healthy source down the adaptive ranking for 24h.
         */
        const recordFailedAttempt = (provider: string, code: string, latencyMs: number) => {
          if (code === "aborted") return;
          stats.record({ provider, outcome: `failed:${code}`, latencyMs });
        };

        for (const providerName of lane) {
          if (cfg.enabledProviders[providerName] === false) continue;
          const entryInfo: CatalogEntry | undefined = snapshot?.get(providerName);
          if (entryInfo?.config && entryInfo.config.enabled === false) {
            attempts.push({ provider: providerName, outcome: "skipped-disabled" });
            continue;
          }
          const adapter = adapterFor(providerName, snapshot);
          if (!adapter) {
            attempts.push({ provider: providerName, outcome: "skipped-no-adapter" });
            continue;
          }
          let entries = await pools.poolOf(providerName);
          const keyless = keylessOf(providerName, adapter, snapshot);
          if (entries.length === 0 && keyless) {
            // Keyless sources (self-hosted SearXNG, or a custom source with auth
            // mode "none") execute with an empty key.
            entries = [new PoolEntry("", 0)];
          } else if (entries.length === 0) {
            attempts.push({ provider: providerName, outcome: "skipped-no-keys" });
            continue;
          }

          // Auth-invalid keys stay unhealthy until the credential actually
          // changes (refreshPool preserves healthy=false for persisted keys).
          // If the whole pool is unusable, skip this provider — do NOT reset.
          let usable = entries.filter((e) => isEntryUsable(e));
          if (usable.length === 0) {
            attempts.push({ provider: providerName, outcome: "skipped-no-healthy-keys" });
            continue;
          }

          // Provider-level cooldown (Retry-After). The store uses its own clock
          // (injectable for tests) — zero HTTP when cooling down.
          // Retry-After cooldown or open circuit breaker; a half-open breaker admits one probe.
          const admission = healthStore?.admit(providerName);
          if (admission?.state === "blocked") {
            attempts.push({ provider: providerName, outcome: "skipped-cooldown" });
            continue;
          }

          // Provider-internal key failover: on AUTH failures only, try the next
          // healthy key in the SAME provider before falling back to another
          // provider. Non-auth failures (429/5xx/network/timeout) do not rotate
          // keys — they fall through to the next provider directly.
          let providerLevelDecision: "next-provider" | "break" | "terminal" | null = null;
          // Base URL from the request snapshot, so an override edit mid-request
          // cannot make one attempt dial a different host than another.
          const searchBaseUrl = entryInfo?.builtIn
            ? entryInfo.endpoint?.effectiveBaseUrl
            : cfg.providerBaseUrls[providerName];
          while (usable.length > 0) {
            const index = selectIndex(entries);
            const entry = entries[index];
            if (entry) reserveKey(entries, index);
            const started = Date.now();
            const providerOptions = cfg.providerOptions?.[providerName as keyof StoredProviderOptions];
            try {
              const outcome = await runWithTimeout(
                (s) =>
                  adapter.search(request.query, maxResults, entry?.key ?? "", searchBaseUrl, {
                    signal: s,
                    options: providerOptions,
                    hints: searchHints,
                  }),
                cfg.providerAttemptTimeoutMs,
                laneSignal,
              );
              if (entry) markUsed(entries, index);
              healthStore?.recordSuccess(providerName, admission);
              const latencyMs = Date.now() - started;

              // Soft-fail on empty results: if 0 sources returned and there are more providers
              // left in the fallback chain, remember this empty result and attempt the next provider.
              const isLastInChain = lane.indexOf(providerName) === lane.length - 1;
              if (outcome.sources.length === 0 && !isLastInChain) {
                if (!candidateEmptyOutcome) {
                  candidateEmptyOutcome = { ...outcome, backend: providerName };
                }
                attempts.push({ provider: providerName, outcome: "empty", latencyMs });
                stats.record({ provider: providerName, outcome: "empty", latencyMs });
                providerLevelDecision = "next-provider";
                break;
              }

              attempts.push({ provider: providerName, outcome: "success", latencyMs });
              stats.record({ provider: providerName, outcome: "success", latencyMs });
              return {
                ...outcome,
                sources: applyDomainRulesToSources(outcome.sources, cfg.domainRules, explicitIncludes),
                truncated: false,
                attempts,
                backend: providerName,
              };
            } catch (error) {
              const err = toProviderError(error);
              const latencyMs = Date.now() - started;
              const decision = classifyFailure(err);
              // Caller cancellation terminates the whole chain — never fall back.
              if (decision === "terminal") {
                providerLevelDecision = "terminal";
                lastError = err;
                attempts.push({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
                recordFailedAttempt(providerName, err.code, latencyMs);
                break;
              }
              if (decision === "non-retryable") {
                providerLevelDecision = "break";
                lastError = err;
                attempts.push({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
                recordFailedAttempt(providerName, err.code, latencyMs);
                break;
              }
              // retryable:
              if (err.code === "auth") {
                // key indicted → mark unhealthy, try the next key in this pool
                markUnhealthy(entries, index);
                attempts.push({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
                recordFailedAttempt(providerName, err.code, latencyMs);
                usable = entries.filter((e) => isEntryUsable(e));
                continue;
              }
              // non-auth retryable (429/5xx/network/timeout) → next provider
              lastError = err;
              // Only timeout / server / network count toward the circuit breaker.
              healthStore?.recordFailure(providerName, err.code, admission);
              // Only rate-limit errors carry a server-requested cooldown.
              if (err.code === "rate-limit" && typeof err.retryAfterMs === "number" && err.retryAfterMs > 0) {
                healthStore?.cooldownFor(providerName, err.retryAfterMs, "rate-limit");
              }
              attempts.push({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
              recordFailedAttempt(providerName, err.code, latencyMs);
              providerLevelDecision = "next-provider";
              break;
            } finally {
              if (entry) releaseKey(entries, index);
            }
          }

          // A half-open probe that reached no verdict (abort, bad request, all keys auth-failed) must not hold the slot.
          if (admission?.state === "probe") healthStore?.releaseProbe(providerName, admission);
          if (providerLevelDecision === "terminal") throw toWebError(lastError);
          if (providerLevelDecision === "break") break;
          // else fall through to the next provider in the chain
        }

        if (candidateEmptyOutcome) {
          return {
            ...candidateEmptyOutcome,
            truncated: false,
            attempts,
          };
        }

        const reason = lastError
          ? `${lastError.code}: ${lastError.message}`
          : "no usable provider";
        const err = new WebToolsWebError(`web search failed after ${attempts.length} attempt(s): ${reason}`);
        err.attempts = attempts;
        throw err;
      };

      // ---- retrieval orchestration ---------------------------------------
      // "single" keeps the historical one-at-a-time chain. "hedged"/"fused"
      // reuse that same executor through the lane function below, so key pools,
      // health, cooldowns and stats behave identically in every mode.
      if (strategy === "single" || chain.length < 2) {
        return runChain(chain, signal);
      }

      const multiSourceTimeoutMs =
        Number.isFinite(cfg.providerAttemptTimeoutMs) && cfg.providerAttemptTimeoutMs > 0
          ? Math.min(cfg.providerAttemptTimeoutMs * 2, 60_000)
          : 15_000;

      /**
       * One lane. The primary lane may keep falling back down the configured
       * chain; a hedge lane is deliberately limited to one provider so a slow
       * primary cannot make both lanes spend quota on the same source.
       */
      const executeLane = async (
        providerName: string,
        laneSignal: AbortSignal,
        lane: "primary" | "secondary",
      ) => {
        const start = Math.max(0, chain.indexOf(providerName));
        const isolated = strategy === "fused" || lane === "secondary";
        return runChain(isolated ? chain.slice(start, start + 1) : chain.slice(start), laneSignal);
      };

      try {
        const multi = await runHedgedSearch([chain[0], chain[1]], executeLane, {
          mode: strategy === "fused" ? "fused" : "hedged",
          ...(typeof cfg.hedgeDelayMs === "number" ? { hedgeDelayMs: cfg.hedgeDelayMs } : {}),
          timeoutMs: multiSourceTimeoutMs,
          signal,
        });
        const explicitIncludes = extractSearchHints(request.query).domains?.include;
        return {
          sources: applyDomainRulesToSources(multi.sources, cfg.domainRules, explicitIncludes),
          ...(multi.content !== undefined ? { content: multi.content } : {}),
          truncated: false,
          attempts: multi.attempts.map((attempt: LaneAttempt) => ({
            provider: attempt.provider,
            outcome: attempt.outcome,
            latencyMs: attempt.latencyMs,
          })),
          backend: multi.backend,
          fused: multi.fused,
        };
      } catch (error) {
        // Fused mode only fans out the first two providers; when both fail, the
        // rest of the configured chain is still a safety net.
        if (strategy === "fused" && chain.length > 2) return runChain(chain.slice(2), signal);
        throw error;
      }
    },
  };
}

/**
 * Build a `WebFetchProvider` for `ctx.web.registerFetchProvider`.
 * Routes fetch through configured native fetch providers (Tavily, Exa, Jina,
 * Firecrawl, Parallel) when available/healthy, and deterministically falls
 * back to the built-in generic HTTP fetcher (with SSRF guard + Defuddle Markdown
 * parsing) when native providers are unavailable, keyless, or fail.
 */
export function createFetchProvider(
  resolveConfig: () => WebToolsRuntimeConfig,
  resolveKeys: (providerName: string) => Promise<string>,
  adapterRegistry: Record<string, ProviderAdapterLike> = PROVIDERS,
  poolStore?: PoolStore,
  healthStore?: ProviderHealthStore,
  genericFetcher: typeof fetchGenericWebPage = fetchGenericWebPage,
  resolveSnapshot?: () => ProviderSnapshot,
  stats?: {
    record: (entry: { provider: string; outcome: string; latencyMs: number }) => void;
  },
): WebFetchProviderLike {
  const pools = poolStore ?? createPoolStore(resolveKeys);

  return {
    id: `${PROVIDER_ID}-fetch`,
    available() {
      const cfg = resolveConfig();
      // Built-in generic fetcher is always available as long as dsh-web-tools is enabled.
      return cfg.enabled;
    },
    async fetch(request: { url: string }, signal?: AbortSignal) {
      const cfg = resolveConfig();
      const snapshot = resolveSnapshot?.();
      const chain = fallbackChain({
        defaultProvider: cfg.defaultProvider,
        fallbackOrder: cfg.fallbackOrder,
      });
      const attempts: Array<{ provider: string; outcome: string; latencyMs?: number }> = [];
      let lastNativeError: ProviderError | undefined;
      void lastNativeError; // retained for debugging inspection if native chain fails

      // 1. Attempt native fetch from configured, enabled, fetch-capable providers
      for (const providerName of chain) {
        if (cfg.enabledProviders[providerName] === false) continue;
        const nativeEntry = snapshot?.get(providerName);
        if (nativeEntry?.config && nativeEntry.config.enabled === false) continue;
        const adapter = (nativeEntry?.adapter as ProviderAdapterLike | undefined) ?? adapterRegistry[providerName];
        // Custom sources are search-only (fetchCapable=false), so they are
        // skipped here by construction and page fetching keeps using the
        // built-in generic fetcher below.
        if (!adapter || !adapter.fetchCapable) continue; // not a native fetch backend, skip
        const entries = await pools.poolOf(providerName);
        if (entries.length === 0) continue; // no credentials for this backend
        const usable = entries.filter((e) => isEntryUsable(e));
        if (usable.length === 0) continue; // all keys auth-unhealthy, skip provider
        // Retry-After cooldown or open circuit breaker: skip without HTTP call; half-open admits one probe.
        const admission = healthStore?.admit(providerName);
        if (admission?.state === "blocked") continue;
        const index = selectIndex(entries);
        const entry = entries[index];
        if (entry) reserveKey(entries, index);
        const providerOptions = cfg.providerOptions?.[providerName as keyof StoredProviderOptions];
        // Native fetch endpoints stay on the official host: the base-URL
        // override applies to SEARCH only (see endpoints.ts), because a gateway
        // that proxies search may not proxy extraction.
        const fetchBaseUrl = cfg.providerBaseUrls[providerName];
        const started = Date.now();
        try {
          const { text } = await runWithTimeout(
            (sig) =>
              adapter.fetch(request.url, entry?.key ?? "", fetchBaseUrl, {
                signal: sig,
                options: providerOptions,
              }),
            cfg.providerAttemptTimeoutMs,
            signal,
          );
          const latencyMs = Date.now() - started;

          // Gate content quality: empty stub or bot challenge falls back to next provider or generic fetch
          if (isLowQualityContent(text)) {
            const lowQualityErr = Object.assign(
              new Error(`fetch returned low-quality content (${text.length} chars)`),
              { code: "low-quality" as ProviderErrorCode },
            );
            throw lowQualityErr;
          }

          if (entry) markUsed(entries, index);
          healthStore?.recordSuccess(providerName, admission);
          attempts.push({ provider: providerName, outcome: "success", latencyMs });
          stats?.record({ provider: providerName, outcome: "success", latencyMs });
          return {
            url: request.url,
            statusCode: 200,
            body: { kind: "text" as const, content: text },
            truncated: false,
            backend: providerName,
            // Native extraction endpoints return Markdown without metadata, so
            // consumers (e.g. the MCP web_fetch result) used to lose the page
            // title on this path. Recover it from the first Markdown heading.
            metadata: { title: inferTitleFromMarkdown(text) },
          };
        } catch (error) {
          const err = toProviderError(error);
          const latencyMs = Date.now() - started;
          if (err.code === "auth") markUnhealthy(entries, index);
          healthStore?.recordFailure(providerName, err.code, admission);
          if (err.code === "rate-limit" && typeof err.retryAfterMs === "number" && err.retryAfterMs > 0) {
            healthStore?.cooldownFor(providerName, err.retryAfterMs, "rate-limit");
          }
          lastNativeError = err;
          attempts.push({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
          stats?.record({ provider: providerName, outcome: `failed:${err.code}`, latencyMs });
          const decision = classifyFailure(err);
          // Caller cancellation or terminal URL/SSRF errors should abort immediately without fallback
          if (decision === "terminal") {
            const terminalErr = toWebError(error);
            terminalErr.attempts = attempts;
            throw terminalErr;
          }
          if (decision === "non-retryable") break;
          // retryable → try next fetch-capable provider in the chain
        } finally {
          if (entry) releaseKey(entries, index);
          // A half-open probe that reached no verdict (abort, auth, bad request) must not hold the slot.
          if (admission?.state === "probe") healthStore?.releaseProbe(providerName, admission);
        }
      }

      // If caller aborted, do not proceed to built-in generic fetch
      if (signal?.aborted) {
        const abortErr = new WebToolsWebError("web fetch aborted by caller");
        abortErr.code = "WEB_ABORTED";
        abortErr.attempts = attempts;
        throw abortErr;
      }

      // 2. Fallback to built-in generic HTTP fetcher (Defuddle + linkedom)
      const genericStarted = Date.now();
      try {
        const res = await genericFetcher(request.url, {
          signal,
          timeoutMs: cfg.providerAttemptTimeoutMs,
        });
        const latencyMs = Date.now() - genericStarted;
        attempts.push({ provider: "builtin-http", outcome: "success", latencyMs });
        stats?.record({ provider: "builtin-http", outcome: "success", latencyMs });
        return {
          url: res.finalUrl,
          statusCode: res.statusCode,
          body: { kind: "text" as const, content: res.content },
          truncated: res.truncated,
          backend: res.backend,
          metadata: {
            title: res.title,
            author: res.author,
            publishedAt: res.publishedAt,
            description: res.description,
          },
        };
      } catch (genErr: unknown) {
        const latencyMs = Date.now() - genericStarted;
        if (genErr instanceof GenericFetchError) {
          attempts.push({ provider: "builtin-http", outcome: `failed:${genErr.code}`, latencyMs });
          stats?.record({ provider: "builtin-http", outcome: `failed:${genErr.code}`, latencyMs });
          const webErr = new WebToolsWebError(
            `web fetch failed: ${genErr.message}`,
          );
          webErr.code = genErr.code;
          webErr.attempts = attempts;
          throw webErr;
        }

        const fallbackErr = new WebToolsWebError(
          `web fetch failed: ${genErr instanceof Error ? genErr.message : String(genErr)}`,
        );
        attempts.push({ provider: "builtin-http", outcome: "failed:error", latencyMs });
        stats?.record({ provider: "builtin-http", outcome: "failed:error", latencyMs });
        fallbackErr.attempts = attempts;
        throw fallbackErr;
      }
    },
  };
}

/**
 * Best-effort page title from provider-extracted Markdown.
 *
 * Native extraction endpoints (Tavily/Exa/Firecrawl/Parallel/Jina) return a
 * Markdown body with no metadata block. The first ATX heading is the only
 * reliable signal; when there is none we return undefined rather than guessing
 * a title from prose (a first paragraph makes a terrible title).
 */
export function inferTitleFromMarkdown(text: string): string | undefined {
  const head = text.slice(0, 2000);
  const match = /^[ \t]{0,3}#{1,3}[ \t]+(.+?)[ \t]*$/m.exec(head);
  if (!match) return undefined;
  const title = match[1].replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  return title.length > 0 ? title.slice(0, 300) : undefined;
}

/** Convert any thrown value into a classified ProviderError. */
function toProviderError(error: unknown): ProviderError {  if (typeof error === "object" && error !== null && "code" in error && typeof (error as ProviderError).code === "string") {
    return error as ProviderError;
  }
  const message = error instanceof Error ? error.message : String(error);
  const err = new Error(message) as ProviderError;
  err.code = "network";
  return err;
}

/** Wrap an unknown failure from a provider call into a WebToolsWebError. */
function toWebError(error: unknown): WebToolsWebError {
  const p = toProviderError(error);
  const err = new WebToolsWebError(p.message);
  // preserve cancellation semantics: aborted stays aborted
  if (p.code === "aborted") err.code = "WEB_ABORTED";
  return err;
}

/**
 * Run a provider attempt with a real abort: the provider's fetch receives a
 * signal that fires on EITHER the caller's cancellation OR this attempt's
 * timeout, so a timeout genuinely aborts the in-flight HTTP request (no
 * background request lingering / burning quota).
 *
 * Distinguishes the two cases:
 *  - caller abort  → rejects with `aborted` (terminal; the chain stops)
 *  - attempt timeout → rejects with `timeout` (retryable; fallback proceeds)
 *
 * @param run - the provider call; receives the merged abort signal.
 * @param timeoutMs - per-attempt budget; <=0 disables the timer.
 * @param externalSignal - the caller's AbortSignal (optional).
 */
async function runWithTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  externalSignal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  // Explicit abort-cause state. A caller abort CLEARS the timer immediately,
  // so a late timer callback can never flip a caller cancellation into a
  // timeout (which would wrongly trigger fallback).
  let abortCause: "caller" | "timeout" | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const onExternalAbort = () => {
    abortCause = "caller";
    clearTimer();
    controller.abort(externalSignal?.reason);
  };

  if (externalSignal) {
    if (externalSignal.aborted) throw providerErrorOf("aborted", "search aborted by caller");
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
    timer = setTimeout(() => {
      if (abortCause !== undefined) return; // already aborted by caller
      abortCause = "timeout";
      controller.abort(new Error(`provider timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  }

  try {
    const value = await run(controller.signal);
    if (controller.signal.aborted) {
      throw providerErrorOf(abortCause === "timeout" ? "timeout" : "aborted", controller.signal.reason?.message ?? "attempt aborted");
    }
    return value;
  } catch (error) {
    // If OUR timer fired, the provider's own abort (whatever code it raised)
    // is a TIMEOUT — even if the adapter rethrew its own 'aborted'. External
    // cancellation is only 'aborted' when abortCause is not "timeout".
    if (controller.signal.aborted) {
      throw providerErrorOf(abortCause === "timeout" ? "timeout" : "aborted", controller.signal.reason instanceof Error ? controller.signal.reason.message : String(controller.signal.reason ?? "aborted"));
    }
    throw error;
  } finally {
    clearTimer();
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

/** Build a classified ProviderError with a code + message. */
function providerErrorOf(code: ProviderErrorCode, message: string): ProviderError {
  const err = new Error(message) as ProviderError;
  err.code = code;
  return err;
}
