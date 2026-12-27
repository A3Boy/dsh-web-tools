/**
 * dsh-web-tools — Smart fetch & multi-URL batch focused page reading.
 *
 * Fetches up to MAX_BATCH_URLS pages concurrently with fair per-page char
 * budgets, applies GitHub raw rewriting (with fallback) and boilerplate
 * cleaning, and tolerates partial failures cleanly.
 * @module
 */
import type { FetchPage, FetchedPage } from "../fetch-page.ts";
import { type ReadPageResult } from "./pipeline.ts";
export declare const MAX_BATCH_URLS = 5;
export declare const DEFAULT_BATCH_MAX_CHARS = 8000;
export declare const MIN_PER_PAGE_CHARS = 600;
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
export declare function fetchWithSmartRewrite(url: string, fetchPage: FetchPage, signal: AbortSignal): Promise<FetchedPage>;
/** Deduplicate and validate batch URLs (throws if empty or invalid scheme). */
export declare function normalizeBatchUrls(urls: readonly string[]): string[];
/**
 * Read multiple URLs concurrently with a shared character budget split fairly
 * across all pages. Partial failures are captured inline without aborting the batch.
 */
export declare function readPagesBatch(urls: readonly string[], fetchPage: FetchPage, signal: AbortSignal, opts?: ReadBatchOptions): Promise<ReadBatchResult>;
