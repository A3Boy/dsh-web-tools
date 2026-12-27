/**
 * dsh-web-tools — Smart fetch & multi-URL batch focused page reading.
 *
 * Fetches up to MAX_BATCH_URLS pages concurrently with fair per-page char
 * budgets, applies GitHub raw rewriting (with fallback) and boilerplate
 * cleaning, and tolerates partial failures cleanly.
 * @module
 */
import type { FetchPage, FetchedPage } from "../fetch-page.ts";
import { clampMaxChars, readPage, type ReadPageResult } from "./pipeline.ts";
import { cleanDocumentMarkdown, rewriteSmartFetchUrl } from "./preprocess.ts";

export const MAX_BATCH_URLS = 5;
export const DEFAULT_BATCH_MAX_CHARS = 8000;
export const MIN_PER_PAGE_CHARS = 600;

export interface BatchPageSuccess {
  ok: true;
  url: string;
  finalUrl?: string;
  result: ReadPageResult;
  fetchTruncated: boolean;
  backend?: string;
}

export interface BatchPageFailure {
  ok: false;
  url: string;
  error: string;
}

export type BatchPageEntry = BatchPageSuccess | BatchPageFailure;

export interface ReadBatchOptions {
  focus?: string;
  maxChars?: number;
  maxChunkChars?: number;
}

export interface ReadBatchResult {
  pages: BatchPageEntry[];
  totalBudget: number;
  returnedChars: number;
}

/**
 * Fetch a page using smart URL rewriting (e.g. GitHub blob → raw), falling back
 * to the original URL if the rewritten fetch fails without caller cancellation.
 */
export async function fetchWithSmartRewrite(
  url: string,
  fetchPage: FetchPage,
  signal: AbortSignal,
): Promise<FetchedPage> {
  const target = rewriteSmartFetchUrl(url);
  if (!target.rewritten) {
    return fetchPage(url, signal);
  }
  try {
    return await fetchPage(target.fetchUrl, signal);
  } catch (err) {
    if (err instanceof Error && (err.name === "AbortError" || signal.aborted)) {
      throw err;
    }
    return fetchPage(url, signal);
  }
}

/** Deduplicate and validate batch URLs (throws if empty or invalid scheme). */
export function normalizeBatchUrls(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const raw of urls) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed || seen.has(trimmed)) continue;
    if (!/^https?:\/\//i.test(trimmed)) {
      throw new Error(`web_read: invalid URL "${trimmed}" — must start with http:// or https://`);
    }
    seen.add(trimmed);
    unique.push(trimmed);
    if (unique.length >= MAX_BATCH_URLS) break;
  }
  if (unique.length === 0) {
    throw new Error("web_read: at least one valid http(s) URL is required");
  }
  return unique;
}

/**
 * Read multiple URLs concurrently with a shared character budget split fairly
 * across all pages. Partial failures are captured inline without aborting the batch.
 */
export async function readPagesBatch(
  urls: readonly string[],
  fetchPage: FetchPage,
  signal: AbortSignal,
  opts: ReadBatchOptions = {},
): Promise<ReadBatchResult> {
  const normalized = normalizeBatchUrls(urls);
  const totalBudget = clampMaxChars(opts.maxChars ?? DEFAULT_BATCH_MAX_CHARS);
  const perPageBudget = Math.max(MIN_PER_PAGE_CHARS, Math.floor(totalBudget / normalized.length));

  const settled = await Promise.allSettled(
    normalized.map(async (url): Promise<BatchPageSuccess> => {
      const page = await fetchWithSmartRewrite(url, fetchPage, signal);
      const cleaned = cleanDocumentMarkdown(page.content);
      const result = readPage(cleaned || page.content, {
        focus: opts.focus,
        maxChars: perPageBudget,
        maxChunkChars: opts.maxChunkChars,
      });
      return {
        ok: true,
        url,
        finalUrl: page.finalUrl,
        result,
        fetchTruncated: page.truncated ?? false,
        backend: page.backend,
      };
    }),
  );

  const pages: BatchPageEntry[] = settled.map((entry, idx) => {
    if (entry.status === "fulfilled") return entry.value;
    const reason = entry.reason instanceof Error ? entry.reason.message : String(entry.reason);
    return { ok: false, url: normalized[idx]!, error: reason };
  });

  const returnedChars = pages.reduce((sum, p) => sum + (p.ok ? p.result.returnedChars : 0), 0);
  return { pages, totalBudget, returnedChars };
}
