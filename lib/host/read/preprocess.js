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
const GITHUB_BLOB_RE = /^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+)\/blob\/([^/?#]+)\/([^?#]+)/i;
/**
 * Rewrite known code/document viewer URLs to their cleaner raw counterparts.
 */
export function rewriteSmartFetchUrl(url) {
    const trimmed = String(url ?? "").trim();
    const gh = GITHUB_BLOB_RE.exec(trimmed);
    if (gh) {
        const [, owner, repo, ref, filePath] = gh;
        return {
            fetchUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${filePath}`,
            rewritten: true,
            sourceKind: "github-blob",
        };
    }
    return { fetchUrl: trimmed, rewritten: false, sourceKind: "generic" };
}
const BOILERPLATE_LINE_PATTERNS = [
    /^skip to (?:main )?content\.?$/i,
    /^skip to navigation\.?$/i,
    /^on this page$/i,
    /^table of contents$/i,
    /^edit this page(?: on github)?\.?$/i,
    /^was this page helpful\??$/i,
    /^copy(?: code)?$/i,
    /^copied!?$/i,
    /^previous$/i,
    /^next$/i,
    /^back to top$/i,
    /^share this (?:page|article)$/i,
];
function isBoilerplateLine(line) {
    const trimmed = line.trim();
    if (!trimmed)
        return false;
    // Strip lightweight markdown link wrapper for bare boilerplate labels
    const unwrapped = trimmed.replace(/^\[([^\]]+)\]\([^)]*\)$/, "$1").replace(/^#{1,6}\s+/, "").trim();
    if (!unwrapped || unwrapped.length > 48)
        return false;
    return BOILERPLATE_LINE_PATTERNS.some((re) => re.test(unwrapped));
}
/**
 * Clean common documentation boilerplate lines outside fenced code blocks and
 * collapse excessive blank lines. Fenced code blocks (` ``` ` / `~~~`) are
 * preserved verbatim.
 */
export function cleanDocumentMarkdown(markdown) {
    const normalized = String(markdown ?? "").replace(/\r\n?/g, "\n");
    if (!normalized)
        return "";
    const lines = normalized.split("\n");
    const out = [];
    let fenceChar = null;
    let fenceLen = 0;
    for (const line of lines) {
        const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
        if (fenceMatch) {
            const marker = fenceMatch[1];
            if (!fenceChar) {
                fenceChar = marker[0];
                fenceLen = marker.length;
            }
            else if (marker[0] === fenceChar && marker.length >= fenceLen && line.trim().replace(/[`~]/g, "").length === 0) {
                fenceChar = null;
                fenceLen = 0;
            }
            out.push(line);
            continue;
        }
        if (fenceChar) {
            out.push(line);
            continue;
        }
        if (isBoilerplateLine(line)) {
            continue;
        }
        out.push(line);
    }
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
