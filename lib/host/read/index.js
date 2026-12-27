/**
 * dsh-web-tools — focused page reading (web_read core). Pure, host-independent.
 * @module
 */
export { readPage, clampMaxChars, UnknownSectionError, DEFAULT_MAX_CHARS, MIN_MAX_CHARS, MAX_MAX_CHARS } from "./pipeline.js";
export { renderWebRead, renderWebReadBatch, UNTRUSTED_NOTICE } from "./render.js";
export { rewriteSmartFetchUrl, cleanDocumentMarkdown } from "./preprocess.js";
export { fetchWithSmartRewrite, readPagesBatch, normalizeBatchUrls, MAX_BATCH_URLS, DEFAULT_BATCH_MAX_CHARS, MIN_PER_PAGE_CHARS, } from "./batch.js";
