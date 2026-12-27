/**
 * dsh-web-tools — DeepSeek official Web Search & Fetch provider adapter.
 *
 * Search: POST https://api.deepseek.com/v1/tools/search (Bearer) with
 *   `{ query, count, need_content: false, ori_question? }`; results live at
 *   `results[]` with `{ rerank_score?, title, url, snippet, summary, content }`.
 * Fetch: POST https://api.deepseek.com/v1/tools/fetch (Bearer) with
 *   `{ url }`; returns `{ title, content }` (Markdown body).
 * API reference: https://api-docs.deepseek.com/
 * @module
 */
import { providerError, throwIfHttp, resolveContext } from "./types.js";
import { fetchWithProxy } from "../fetch-proxy.js";
import { endpointViewOf } from "../endpoints.js";
import { SNIPPET_MAX, SUMMARY_MAX, truncate, toSingleLine } from "../text-limits.js";
const DEEPSEEK_SEARCH_URL = "https://api.deepseek.com/v1/tools/search";
const DEEPSEEK_FETCH_URL = "https://api.deepseek.com/v1/tools/fetch";
const DEEPSEEK_MAX_RESULTS = 50;
const DEEPSEEK_MAX_QUERY_CHARS = 128;
export const DEEPSEEK_META = {
    name: "deepseek",
    label: "DeepSeek",
    description: "Official DeepSeek Web Search & Fetch API (Markdown extraction + rerank scores)",
    credSuffix: "DEEPSEEK",
    fetchCapable: true,
    needsBaseUrl: false,
};
function clipChars(value, max) {
    const chars = Array.from(value);
    return chars.length <= max ? value : chars.slice(0, max).join("").trim();
}
function appendDomainOperators(query, hints) {
    let q = query.trim();
    const lower = q.toLowerCase();
    if (hints?.domains?.include?.length) {
        const inc = hints.domains.include.filter((d) => !lower.includes(`site:${d.toLowerCase()}`));
        if (inc.length > 0) {
            q = `${q} ${inc.slice(0, 3).map((d) => `site:${d}`).join(" ")}`.trim();
        }
    }
    if (hints?.domains?.exclude?.length) {
        for (const d of hints.domains.exclude) {
            const op = `-site:${d.toLowerCase()}`;
            if (!q.toLowerCase().includes(op)) {
                const candidate = `${q} -site:${d}`;
                if (Array.from(candidate).length <= DEEPSEEK_MAX_QUERY_CHARS) {
                    q = candidate;
                }
            }
        }
    }
    return q;
}
/** Build the `/v1/tools/search` JSON body. Pure, exported for tests. */
export function buildDeepSeekSearchBody(query, limit, hints) {
    const baseQuery = (hints?.cleanQuery?.trim() || query.trim());
    const withOps = appendDomainOperators(baseQuery, hints);
    const finalQuery = clipChars(withOps || query.trim(), DEEPSEEK_MAX_QUERY_CHARS);
    const count = Math.min(Math.max(Math.floor(Number.isFinite(limit) ? limit : 5), 1), DEEPSEEK_MAX_RESULTS);
    const body = {
        query: finalQuery,
        count,
        need_content: false,
    };
    const ori = query.trim();
    if (ori && ori !== finalQuery) {
        body.ori_question = clipChars(ori, DEEPSEEK_MAX_QUERY_CHARS);
    }
    return body;
}
/** Parse DeepSeek's `{ results: [...] }` response into normalized Sources. */
export function parseDeepSeekSearchJson(body, limit) {
    if (!body || typeof body !== "object")
        return [];
    const results = body.results;
    if (!Array.isArray(results))
        return [];
    const sources = [];
    for (const item of results) {
        if (sources.length >= limit)
            break;
        const url = typeof item?.url === "string" ? item.url.trim() : "";
        if (!url)
            continue;
        const source = { url };
        if (typeof item.title === "string" && item.title.trim()) {
            source.title = item.title.trim();
        }
        const rawSnippet = typeof item.snippet === "string" ? item.snippet.trim() : "";
        const rawSummary = typeof item.summary === "string" ? item.summary.trim() : "";
        const rawContent = typeof item.content === "string" ? item.content.trim() : "";
        const bestSnippet = rawSnippet || rawSummary || rawContent;
        const bestSummary = rawSummary || rawSnippet || rawContent;
        if (bestSnippet)
            source.snippet = truncate(toSingleLine(bestSnippet), SNIPPET_MAX);
        if (bestSummary)
            source.summary = truncate(bestSummary, SUMMARY_MAX);
        sources.push(source);
    }
    return sources;
}
export const DeepSeekProvider = {
    ...DEEPSEEK_META,
    async search(query, maxResults, apiKey, baseUrl, contextOrSignal) {
        const { signal, hints } = resolveContext(contextOrSignal);
        const token = (apiKey ?? "").trim();
        if (!token)
            throw providerError("config", "DeepSeek API key is not configured");
        const limit = Math.min(Math.max(maxResults ?? 5, 1), DEEPSEEK_MAX_RESULTS);
        const searchUrl = endpointViewOf("deepseek", { deepseek: baseUrl })?.url ?? DEEPSEEK_SEARCH_URL;
        const body = buildDeepSeekSearchBody(query, limit, hints);
        const res = await fetchWithProxy(searchUrl, {
            method: "POST",
            headers: {
                "content-type": "application/json",
                accept: "application/json",
                authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body),
            signal,
        }, { provider: "deepseek" });
        throwIfHttp("DeepSeek", res);
        let resBody;
        try {
            resBody = await res.json();
        }
        catch {
            throw providerError("invalid-response", "DeepSeek returned a non-JSON search response");
        }
        return {
            sources: parseDeepSeekSearchJson(resBody, limit),
        };
    },
    async fetch(url, apiKey, baseUrl, contextOrSignal) {
        const { signal } = resolveContext(contextOrSignal);
        const token = (apiKey ?? "").trim();
        if (!token)
            throw providerError("config", "DeepSeek API key is not configured");
        const fetchUrl = endpointViewOf("deepseek", { deepseek: baseUrl }, "fetch")?.url ?? DEEPSEEK_FETCH_URL;
        const res = await fetchWithProxy(fetchUrl, {
            method: "POST",
            headers: {
                "content-type": "application/json",
                accept: "application/json",
                authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ url }),
            signal,
        }, { provider: "deepseek" });
        throwIfHttp("DeepSeek", res);
        let resBody;
        try {
            resBody = await res.json();
        }
        catch {
            throw providerError("invalid-response", "DeepSeek returned a non-JSON fetch response");
        }
        const obj = (resBody && typeof resBody === "object" ? resBody : {});
        const title = typeof obj.title === "string" ? obj.title.trim() : "";
        const content = typeof obj.content === "string" ? obj.content.trim() : "";
        if (!content) {
            throw providerError("invalid-response", `DeepSeek fetch returned empty content for ${url}`);
        }
        const text = title && !content.startsWith("# ") ? `# ${title}\n\n${content}` : content;
        return { text };
    },
};
