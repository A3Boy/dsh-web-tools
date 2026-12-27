import test from "node:test";
import assert from "node:assert/strict";
import { rewriteSmartFetchUrl, cleanDocumentMarkdown } from "../src/host/read/preprocess.ts";
import { fetchWithSmartRewrite, readPagesBatch, normalizeBatchUrls } from "../src/host/read/batch.ts";
import { renderWebReadBatch, UNTRUSTED_NOTICE } from "../src/host/read/render.ts";
import { registerWebRead } from "../src/host/read/tool.ts";

test("rewriteSmartFetchUrl rewrites GitHub blob URLs to raw.githubusercontent.com", () => {
  const gh = rewriteSmartFetchUrl("https://github.com/deepseek-ai/deepseek-harness/blob/main/README.md#top");
  assert.equal(gh.rewritten, true);
  assert.equal(gh.sourceKind, "github-blob");
  assert.equal(gh.fetchUrl, "https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/main/README.md");

  const normal = rewriteSmartFetchUrl("https://example.com/docs/intro");
  assert.equal(normal.rewritten, false);
  assert.equal(normal.sourceKind, "generic");
  assert.equal(normal.fetchUrl, "https://example.com/docs/intro");
});

test("fetchWithSmartRewrite falls back to original URL when raw fetch fails", async () => {
  const attempted: string[] = [];
  const fetchPage = async (url: string) => {
    attempted.push(url);
    if (url.includes("raw.githubusercontent.com")) throw new Error("HTTP 404");
    return { content: "# Fallback HTML", finalUrl: url };
  };
  const page = await fetchWithSmartRewrite(
    "https://github.com/org/repo/blob/main/docs/guide.md",
    fetchPage,
    new AbortController().signal,
  );
  assert.equal(page.content, "# Fallback HTML");
  assert.deepEqual(attempted, [
    "https://raw.githubusercontent.com/org/repo/main/docs/guide.md",
    "https://github.com/org/repo/blob/main/docs/guide.md",
  ]);
});

test("cleanDocumentMarkdown removes docs boilerplate outside code fences while preserving code verbatim", () => {
  const input = [
    "Skip to main content",
    "On this page",
    "",
    "# Architecture",
    "",
    "Clean docs body.",
    "",
    "```md",
    "Copy",
    "On this page",
    "Edit this page on GitHub",
    "```",
    "",
    "Copy",
    "Copied!",
    "Edit this page on GitHub",
    "",
    "",
    "",
    "Was this page helpful?",
    "Previous",
    "Next",
  ].join("\n");

  const cleaned = cleanDocumentMarkdown(input);
  assert.ok(cleaned.includes("# Architecture"));
  assert.ok(cleaned.includes("Clean docs body."));
  // Inside code block preserved verbatim
  assert.ok(cleaned.includes("```md\nCopy\nOn this page\nEdit this page on GitHub\n```"));
  // Outside code block stripped
  assert.ok(!cleaned.includes("Skip to main content"));
  assert.ok(!cleaned.includes("Was this page helpful?"));
  assert.ok(!cleaned.includes("Copied!"));
});

test("normalizeBatchUrls deduplicates, caps at 5, and validates schemes", () => {
  assert.deepEqual(
    normalizeBatchUrls([
      "https://a.example",
      "https://a.example",
      "https://b.example",
      "https://c.example",
      "https://d.example",
      "https://e.example",
      "https://f.example",
    ]),
    ["https://a.example", "https://b.example", "https://c.example", "https://d.example", "https://e.example"],
  );
  assert.throws(() => normalizeBatchUrls(["ftp://bad.example"]), /http/);
});

test("readPagesBatch & renderWebReadBatch tolerate partial failures and split budget", async () => {
  const batch = await readPagesBatch(
    ["https://doc1.example", "https://doc2.example"],
    async (url) => {
      if (url.includes("doc2")) throw new Error("timeout");
      return { content: "# Doc 1\n\n## Caching\n\nDetails about caching checkpoints." };
    },
    new AbortController().signal,
    { focus: "caching", maxChars: 2000 },
  );

  assert.equal(batch.pages.length, 2);
  assert.equal(batch.pages[0].ok, true);
  assert.equal(batch.pages[1].ok, false);

  const rendered = renderWebReadBatch({ focus: "caching", pages: batch.pages });
  assert.ok(rendered.startsWith(UNTRUSTED_NOTICE));
  assert.ok(rendered.includes("1/2 page(s) succeeded"));
  assert.ok(rendered.includes("Details about caching checkpoints."));
  assert.ok(rendered.includes("Error: timeout"));
});

test("registerWebRead executes multi-URL batch mode and renders batch output", async () => {
  let registeredTool: any = null;
  const mockCtx = {
    tools: {
      register: (def: any) => {
        registeredTool = def;
        return () => {};
      },
    },
  };
  registerWebRead(mockCtx as any, async (url) => ({
    content: `# Page ${url}\n\nRelevant info for comparison.`,
    finalUrl: url,
  }));

  const value = await registeredTool.execute(
    { url: "https://one.example", urls: ["https://two.example"], focus: "comparison" },
    { signal: new AbortController().signal },
  );
  assert.equal(value.batchPages?.length, 2);
  const rendered = registeredTool.output.render(
    { url: "https://one.example", urls: ["https://two.example"], focus: "comparison" },
    value,
  );
  assert.ok(rendered[0].text.includes("Batch read: 2/2 page(s) succeeded"));
});
