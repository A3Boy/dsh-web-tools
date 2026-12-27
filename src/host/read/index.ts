/**
 * dsh-web-tools — focused page reading (web_read core). Pure, host-independent.
 * @module
 */
export { readPage, clampMaxChars, UnknownSectionError, DEFAULT_MAX_CHARS, MIN_MAX_CHARS, MAX_MAX_CHARS } from "./pipeline.ts";
export type { ReadPageOptions, ReadPageResult, ReadPassage, OutlineEntry } from "./pipeline.ts";
export { renderWebRead, renderWebReadBatch, UNTRUSTED_NOTICE } from "./render.ts";
export type { RenderInput, BatchRenderInput } from "./render.ts";
export { rewriteSmartFetchUrl, cleanDocumentMarkdown } from "./preprocess.ts";
export type { SmartFetchTarget } from "./preprocess.ts";
export {
  fetchWithSmartRewrite,
  readPagesBatch,
  normalizeBatchUrls,
  MAX_BATCH_URLS,
  DEFAULT_BATCH_MAX_CHARS,
  MIN_PER_PAGE_CHARS,
} from "./batch.ts";
export type { BatchPageEntry, BatchPageSuccess, BatchPageFailure, ReadBatchOptions, ReadBatchResult } from "./batch.ts";
