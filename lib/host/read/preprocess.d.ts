/**
 * dsh-web-tools — Smart URL rewriting & Markdown boilerplate cleaning for web_read.
 *
 * Pure module (zero I/O):
 *  - Rewrites GitHub blob URLs to raw.githubusercontent.com so the reader gets
 *    exact source/Markdown without GitHub UI chrome.
 *  - Strips common documentation-site boilerplate lines OUTSIDE fenced code
 *    blocks while keeping fenced code blocks byte-for-byte intact.
 * @module
 */
export interface SmartFetchTarget {
    fetchUrl: string;
    rewritten: boolean;
    sourceKind: "github-blob" | "generic";
}
/**
 * Rewrite known code/document viewer URLs to their cleaner raw counterparts.
 */
export declare function rewriteSmartFetchUrl(url: string): SmartFetchTarget;
/**
 * Clean common documentation boilerplate lines outside fenced code blocks and
 * collapse excessive blank lines. Fenced code blocks (` ``` ` / `~~~`) are
 * preserved verbatim.
 */
export declare function cleanDocumentMarkdown(markdown: string): string;
