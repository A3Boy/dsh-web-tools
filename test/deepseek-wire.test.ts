import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDeepSeekSearchBody,
  parseDeepSeekSearchJson,
  DeepSeekProvider,
} from "../src/host/providers/deepseek.ts";
import { endpointViewOf } from "../src/host/endpoints.ts";
import { getProvider, credRefOf } from "../src/host/providers/index.ts";
import { PROVIDER_COST_TIERS } from "../src/host/routing-policy.ts";

test("DeepSeek endpoints resolve official search and fetch URLs", () => {
  const search = endpointViewOf("deepseek", undefined, "search");
  assert.equal(search?.url, "https://api.deepseek.com/v1/tools/search");
  assert.equal(search?.isOverridden, false);

  const fetch = endpointViewOf("deepseek", undefined, "fetch");
  assert.equal(fetch?.url, "https://api.deepseek.com/v1/tools/fetch");
  assert.equal(fetch?.isOverridden, false);

  const overridden = endpointViewOf("deepseek", { deepseek: "https://gw.example.com/ds" }, "search");
  assert.equal(overridden?.url, "https://gw.example.com/ds/tools/search");
  assert.equal(overridden?.isOverridden, true);
});

test("DeepSeek provider is registered with credRef and cost tier", () => {
  const p = getProvider("deepseek");
  assert.equal(p.name, "deepseek");
  assert.equal(p.fetchCapable, true);
  assert.equal(credRefOf("deepseek"), "WEB_TOOLS_DEEPSEEK");
  assert.equal(PROVIDER_COST_TIERS.deepseek, 1);
});

test("buildDeepSeekSearchBody appends domain operators, clamps count, and tracks ori_question", () => {
  const body = buildDeepSeekSearchBody("deepseek harness", 120, {
    cleanQuery: "deepseek harness",
    domains: { include: ["github.com"], exclude: ["csdn.net"] },
  } as any);

  assert.equal(body.count, 50);
  assert.equal(body.need_content, false);
  assert.equal(body.query, "deepseek harness site:github.com -site:csdn.net");
  assert.equal(body.ori_question, "deepseek harness");
});

test("buildDeepSeekSearchBody clamps query length to 128 chars", () => {
  const longQuery = "a".repeat(200);
  const body = buildDeepSeekSearchBody(longQuery, 0);
  assert.equal((body.query as string).length, 128);
  assert.equal(body.count, 1);
});

test("parseDeepSeekSearchJson normalizes results and respects limit", () => {
  const sources = parseDeepSeekSearchJson(
    {
      results: [
        {
          rerank_score: 2.8,
          title: "DeepSeek Docs",
          url: "https://api-docs.deepseek.com/",
          snippet: "Short snippet",
          summary: "Comprehensive LLM summary.",
          content: "",
        },
        {
          title: "No URL row",
          url: "   ",
          snippet: "skip me",
        },
        {
          title: "Second",
          url: "https://example.com/2",
          summary: "Only summary",
        },
      ],
    },
    2,
  );
  assert.equal(sources.length, 2);
  assert.equal(sources[0].url, "https://api-docs.deepseek.com/");
  assert.equal(sources[0].title, "DeepSeek Docs");
  assert.equal(sources[0].snippet, "Short snippet");
  assert.equal(sources[0].summary, "Comprehensive LLM summary.");
  assert.equal(sources[1].url, "https://example.com/2");
  assert.equal(sources[1].snippet, "Only summary");
});

test("DeepSeekProvider search and fetch validate missing API key", async () => {
  await assert.rejects(
    () => DeepSeekProvider.search("hello", 5, "", undefined),
    (err: any) => err?.code === "config",
  );
  await assert.rejects(
    () => DeepSeekProvider.fetch("https://example.com", "", undefined),
    (err: any) => err?.code === "config",
  );
});

test("DeepSeekProvider fetch formats title + Markdown content and rejects empty bodies", async () => {
  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ title: "Guide", content: "Hello world markdown" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })) as typeof fetch;

    const ok = await DeepSeekProvider.fetch("https://example.com/guide", "ds-key", undefined);
    assert.equal(ok.text, "# Guide\n\nHello world markdown");

    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ title: "Empty", content: "" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })) as typeof fetch;

    await assert.rejects(
      () => DeepSeekProvider.fetch("https://example.com/empty", "ds-key", undefined),
      (err: any) => err?.code === "invalid-response",
    );
  } finally {
    globalThis.fetch = origFetch;
  }
});
