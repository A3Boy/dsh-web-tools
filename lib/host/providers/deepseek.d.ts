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
import { type ProviderAdapter, type Source } from "./types.ts";
import type { SearchHints } from "../search-hints.ts";
export declare const DEEPSEEK_META: {
    readonly name: "deepseek";
    readonly label: "DeepSeek";
    readonly description: "Official DeepSeek Web Search & Fetch API (Markdown extraction + rerank scores)";
    readonly credSuffix: "DEEPSEEK";
    readonly fetchCapable: true;
    readonly needsBaseUrl: false;
};
/** Build the `/v1/tools/search` JSON body. Pure, exported for tests. */
export declare function buildDeepSeekSearchBody(query: string, limit: number, hints?: SearchHints): Record<string, unknown>;
/** Parse DeepSeek's `{ results: [...] }` response into normalized Sources. */
export declare function parseDeepSeekSearchJson(body: unknown, limit: number): Source[];
export declare const DeepSeekProvider: ProviderAdapter;
