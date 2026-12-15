import assert from "node:assert/strict";
import test from "node:test";
import { extractSearchHints, refinePlatformQuery } from "../src/host/search-hints.ts";
import { buildFallbackQuery } from "../src/host/sources/web-fallback.ts";
import { SpecializedSourceRegistry } from "../src/host/sources/registry.ts";
import { createCachedSearchProvider } from "../src/host/cached-web.ts";
import type { SpecializedSource, SourceStatus, SourceSearchRequest, SourceSearchOutcome, SourceFetchOutcome } from "../src/host/sources/types.ts";
import type { WebSearchProvider, WebFetchProvider } from "../src/host/types.ts";

test("P7.0 extractSearchHints: identifies Xiaohongshu queries and cleans query", () => {
  const hints1 = extractSearchHints("小红书最近 Gemini 3.7 的用户评价");
  assert.equal(hints1.platform, "xiaohongshu");
  assert.equal(hints1.platformExplicit, true);
  assert.equal(hints1.cleanQuery, "最近 Gemini 3.7 的用户评价");

  const hints2 = extractSearchHints("site:xiaohongshu.com 上海周末好去处");
  assert.equal(hints2.platform, "xiaohongshu");
  assert.equal(hints2.platformExplicit, true);
  assert.equal(hints2.cleanQuery, "上海周末好去处");

  const hints3 = extractSearchHints("rednote travel tips for tokyo");
  assert.equal(hints3.platform, "xiaohongshu");
  assert.equal(hints3.platformExplicit, true);
  assert.equal(
    extractSearchHints("在小红书上搜索 DeepSeek Harness 最新消息").cleanQuery,
    "DeepSeek Harness 最新消息",
  );
  assert.equal(extractSearchHints("小红书: DeepSeek Harness").cleanQuery, "DeepSeek Harness");
});

test("P7.0 extractSearchHints: identifies Twitter / X queries without false positives on single 'x'", () => {
  const hints1 = extractSearchHints("在X上搜索 OpenAI 最新发布的模型");
  assert.equal(hints1.platform, "x");
  assert.equal(hints1.platformExplicit, true);

  const hints2 = extractSearchHints("Twitter latest updates");
  assert.equal(hints2.platform, "x");
  assert.equal(hints2.platformExplicit, true);
  assert.equal(extractSearchHints("在推特上搜 DeepSeek Harness").cleanQuery, "DeepSeek Harness");
  assert.equal(extractSearchHints("X: DeepSeek Harness").cleanQuery, "DeepSeek Harness");
  assert.equal(extractSearchHints("X: XGBoost updates").cleanQuery, "XGBoost updates");

  // False positive checks
  const hints3 = extractSearchHints("macos x download");
  assert.equal(hints3.platform, undefined);

  const hints4 = extractSearchHints("iphone x price");
  assert.equal(hints4.platform, undefined);

  const hints5 = extractSearchHints("X-ray imaging principles");
  assert.equal(hints5.platform, undefined);
});

test("P7.0 web-fallback: buildFallbackQuery formats targeted queries", () => {
  assert.equal(
    buildFallbackQuery("小红书 北京烤鸭推荐", "xiaohongshu"),
    "site:xiaohongshu.com 北京烤鸭推荐",
  );
  assert.ok(
    buildFallbackQuery("X上的深度学习讨论", "x").includes("深度学习讨论"),
  );
});

test("P7.0 SpecializedSourceRegistry: routes to native source and keeps 0 results without falling back", async () => {
  const registry = new SpecializedSourceRegistry();
  let nativeSearchCalled = false;

  const fakeSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async () => {
      nativeSearchCalled = true;
      return { items: [] }; // 0 results is a valid search, not an error!
    },
    fetch: async () => ({ item: undefined }),
  };

  let fallbackCalled = false;
  const mockFallbackSearch: any = {
    search: async () => {
      fallbackCalled = true;
      return { sources: [{ title: "Fallback Note", url: "https://fallback.com/note", snippet: "Fallback" }] };
    },
  };

  registry.registerSource(fakeSource);
  registry.setFallbackProviders(mockFallbackSearch, undefined);

  const outcome = await registry.search("极小众词汇搜索", {
    hints: { platform: "xiaohongshu", cleanQuery: "极小众词汇搜索" },
  });

  assert.equal(nativeSearchCalled, true);
  assert.equal(fallbackCalled, false); // 0 result must NOT fallback!
  assert.equal(outcome.retrievalMode, "native-browser");
  assert.equal(outcome.items.length, 0);
});

test("P7.0 SpecializedSourceRegistry: falls back gracefully to general web when native source fails", async () => {
  const registry = new SpecializedSourceRegistry();

  const brokenSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: false,
      runtimeState: "unavailable",
      authenticated: false,
    }),
    search: async () => ({
      items: [],
      error: { code: "runtime-unavailable", message: "Browser unavailable", retryable: true },
    }),
    fetch: async () => ({
      error: { code: "runtime-unavailable", message: "Browser unavailable", retryable: true },
    }),
  };

  let fallbackQuery = "";
  const mockFallbackSearch: any = {
    search: async (req: any) => {
      fallbackQuery = req.query;
      return { sources: [{ title: "Fallback Note", url: "https://fallback.com/note", snippet: "Fallback" }] };
    },
  };

  registry.registerSource(brokenSource);
  registry.setFallbackProviders(mockFallbackSearch, undefined);

  const outcome = await registry.search("小红书 探店", {
    hints: { platform: "xiaohongshu", cleanQuery: "探店" },
  });

  assert.equal(fallbackQuery, "site:xiaohongshu.com 探店");
  assert.equal(outcome.retrievalMode, "degraded-web");
  assert.equal(outcome.items.length, 1);
});

test("SpecializedSourceRegistry: non-retryable platform search failures return immediately", async () => {
  const registry = new SpecializedSourceRegistry();
  const restrictedSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async () => ({
      items: [],
      error: { code: "search-restricted", message: "login wall after submit", retryable: false },
    }),
    fetch: async () => ({ item: undefined }),
  };
  let fallbackCalled = false;
  registry.registerSource(restrictedSource);
  registry.setFallbackProviders({
    search: async () => {
      fallbackCalled = true;
      return { sources: [{ title: "Indexed result", url: "https://example.com" }] };
    },
  } as any, undefined);

  const outcome = await registry.search("小红书: DeepSeek Harness", {
    hints: { platform: "xiaohongshu", cleanQuery: "DeepSeek Harness" },
  });

  assert.equal(fallbackCalled, false);
  assert.equal(outcome.error?.code, "search-restricted");
  assert.equal(outcome.retrievalMode, undefined);
});

test("SpecializedSourceRegistry: non-retryable platform fetch failures return immediately", async () => {
  const registry = new SpecializedSourceRegistry();
  const blockedSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async () => ({ items: [] }),
    fetch: async () => ({
      error: { code: "blocked", message: "detail redirected away", retryable: false },
    }),
  };
  let fallbackCalled = false;
  registry.registerSource(blockedSource);
  registry.setFallbackProviders(undefined, {
    fetch: async () => {
      fallbackCalled = true;
      return {
        url: "https://www.xiaohongshu.com/discovery/item/note",
        statusCode: 200,
        body: { kind: "text", content: "index fallback" },
        truncated: false,
      };
    },
  } as any);

  const outcome = await registry.fetch(
    "https://www.xiaohongshu.com/discovery/item/note",
  );

  assert.equal(fallbackCalled, false);
  assert.equal(outcome.error?.code, "blocked");
  assert.equal(outcome.retrievalMode, undefined);
});

test("SpecializedSourceRegistry: retryable platform fetch failures still use general fallback", async () => {
  const registry = new SpecializedSourceRegistry();
  const unavailableSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({} as any),
    search: async () => ({ items: [] }),
    fetch: async () => ({
      error: { code: "runtime-unavailable", message: "browser unavailable", retryable: true },
    }),
  };
  registry.registerSource(unavailableSource);
  registry.setFallbackProviders(undefined, {
    fetch: async () => ({
      url: "https://www.xiaohongshu.com/discovery/item/note",
      statusCode: 200,
      body: { kind: "text", content: "index fallback" },
      truncated: false,
    }),
  } as any);

  const outcome = await registry.fetch(
    "https://www.xiaohongshu.com/discovery/item/note",
  );

  assert.equal(outcome.error, undefined);
  assert.equal(outcome.item?.text, "index fallback");
  assert.equal(outcome.retrievalMode, "degraded-web");
});

test("P7.0 SpecializedSourceRegistry: routes non-platform query directly to general search", async () => {
  const registry = new SpecializedSourceRegistry();

  let generalSearchCalled = false;
  const mockGeneralSearch: any = {
    search: async () => {
      generalSearchCalled = true;
      return { sources: [{ title: "DeepSeek", url: "https://deepseek.com", snippet: "AI" }] };
    },
  };

  registry.setFallbackProviders(mockGeneralSearch, undefined);

  const outcome = await registry.search("DeepSeek-R1 paper");
  assert.equal(generalSearchCalled, true);
  assert.equal(outcome.retrievalMode, "general-web");
  assert.equal(outcome.items[0].title, "DeepSeek");
});

test("SpecializedSourceRegistry: platformEnabled toggle disables platform routing and falls back to general search", async () => {
  const registry = new SpecializedSourceRegistry();
  let nativeCalled = false;
  const mockXhs: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async () => {
      nativeCalled = true;
      return { items: [] };
    },
    fetch: async () => ({ item: undefined }),
  };

  let fallbackQuery = "";
  const mockFallbackSearch: any = {
    search: async (req: any) => {
      fallbackQuery = req.query;
      return { sources: [{ title: "Fallback Note", url: "https://fallback.com/note", snippet: "Fallback" }] };
    },
  };

  registry.registerSource(mockXhs);
  registry.setFallbackProviders(mockFallbackSearch, undefined);

  // Disable xiaohongshu platform
  registry.setPlatformEnabled({ xiaohongshu: false });

  const outcome = await registry.search("小红书 探店", {
    hints: { platform: "xiaohongshu", cleanQuery: "探店" },
  });

  assert.equal(nativeCalled, false, "Native source should NOT be called when platform is disabled");
  assert.equal(fallbackQuery, "site:xiaohongshu.com 探店");
  assert.equal(outcome.retrievalMode, "degraded-web");
});

test("SearchHints: country detection avoids false positives on common words like 'us' or 'de'", () => {
  // Lowercase 'us' must NOT match country US
  const h1 = extractSearchHints("give us the latest React docs");
  assert.equal(h1.locale?.country, undefined);

  const h2 = extractSearchHints("contact us for support");
  assert.equal(h2.locale?.country, undefined);

  // Explicit uppercase 'US' or names should match
  const h3 = extractSearchHints("US stock market updates");
  assert.equal(h3.locale?.country, "US");

  const h4 = extractSearchHints("United States inflation report");
  assert.equal(h4.locale?.country, "US");

  const h5 = extractSearchHints("美国联储利率决议");
  assert.equal(h5.locale?.country, "US");
});

test("SearchHints: topic classification disambiguates financial vs code queries", () => {
  // 'bond issue 财报' contains 'issue', but finance signals dominate
  const h1 = extractSearchHints("bond issue 财报");
  assert.equal(h1.topic, "finance");

  // 'pr crisis' should NOT be misclassified as code
  const h2 = extractSearchHints("PR crisis management in hotel chains");
  assert.equal(h2.topic, "general");

  // Genuine code issue with strong code indicator
  const h3 = extractSearchHints("React useEffect hook issue");
  assert.equal(h3.topic, "code");

  // Research paper query
  const h4 = extractSearchHints("DeepSeek-R1 论文消融实验");
  assert.equal(h4.topic, "research");
});

test("SpecializedSourceRegistry: forwards the executor diagnostics on the general-web path", async () => {
  const registry = new SpecializedSourceRegistry();

  const provider = {
    search: async () => ({
      sources: [{ title: "A", url: "https://a.example/1" }],
      backend: "tavily+firecrawl",
      fused: true,
      attempts: [{ provider: "tavily", outcome: "success", latencyMs: 120 }],
    }),
  };
  registry.setFallbackProviders(provider as any, undefined);

  // No platform hint: the ordinary search path.
  const plain = await registry.search("plain query");
  assert.equal(plain.backend, "tavily+firecrawl");
  assert.equal(plain.fused, true);
  assert.equal(plain.attempts?.[0]?.provider, "tavily");

  // Platform hint without a registered source: the degraded-web fallback path.
  const degraded = await registry.search("plain query", { hints: { platform: "x", cleanQuery: "plain query" } });
  assert.equal(degraded.backend, "tavily+firecrawl");
  assert.equal(degraded.fused, true);
  assert.equal(degraded.attempts?.[0]?.provider, "tavily");
});

test("SpecializedSourceRegistry: an auth failure degrades to web results WITH a marker", async () => {
  const registry = new SpecializedSourceRegistry();

  const signedOutSource: SpecializedSource = {
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: false,
    }),
    search: async () => ({
      items: [],
      error: { code: "auth-required", message: "Xiaohongshu session is not authenticated", retryable: false },
    }),
    fetch: async () => ({
      error: { code: "auth-required", message: "Xiaohongshu session is not authenticated", retryable: false },
    }),
  };

  registry.registerSource(signedOutSource);
  registry.setFallbackProviders(
    {
      search: async () => ({
        sources: [{ title: "降级笔记", url: "https://www.xiaohongshu.com/explore/1", snippet: "s" }],
      }),
    } as any,
    undefined,
  );

  const outcome = await registry.search("小红书 探店", {
    hints: { platform: "xiaohongshu", cleanQuery: "探店" },
  });

  // Degrade instead of hard-failing: the caller still gets candidates...
  assert.equal(outcome.error, undefined);
  assert.equal(outcome.items.length, 1);
  // ...but the answer is explicitly marked as NOT native platform data.
  assert.equal(outcome.degraded?.code, "auth-required");
  assert.equal(outcome.degraded?.platform, "xiaohongshu");
  assert.equal(outcome.retrievalMode, "degraded-web");
});

test("SpecializedSourceRegistry: non-auth, non-retryable failures still return immediately", async () => {
  const registry = new SpecializedSourceRegistry();
  let fallbackCalled = false;

  registry.registerSource({
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async () => ({
      items: [],
      error: { code: "search-restricted", message: "Search is restricted", retryable: false },
    }),
    fetch: async () => ({ error: { code: "blocked", message: "blocked", retryable: false } }),
  });
  registry.setFallbackProviders(
    {
      search: async () => {
        fallbackCalled = true;
        return { sources: [] };
      },
    } as any,
    undefined,
  );

  const outcome = await registry.search("小红书 探店", {
    hints: { platform: "xiaohongshu", cleanQuery: "探店" },
  });
  assert.equal(outcome.error?.code, "search-restricted");
  assert.equal(fallbackCalled, false);
  assert.equal(outcome.degraded, undefined);
});

test("refinePlatformQuery strips question tails that poison platform keyword search", () => {
  assert.equal(refinePlatformQuery("GPTPLus 还值得开吗"), "GPTPLus");
  assert.equal(refinePlatformQuery("GPT Plus 值得订阅吗？"), "GPT Plus");
  assert.equal(refinePlatformQuery("小红书 探店 怎么样"), "小红书 探店");
  assert.equal(refinePlatformQuery("请问 Claude 好不好用"), "Claude");
  // English and untouched queries keep their wording.
  assert.equal(refinePlatformQuery("OpenAI latest model"), "OpenAI latest model");
  // A query that is ONLY a question tail must not become empty.
  assert.equal(refinePlatformQuery("值得开吗"), "值得开吗");
});

test("Parallel tool calls: platform calls serialize per platform while cross-platform runs independently", async () => {
  const registry = new SpecializedSourceRegistry();
  let xhsActive = 0;
  let xhsMaxActive = 0;
  let xActive = 0;
  let xMaxActive = 0;

  const makeSource = (
    id: "xiaohongshu" | "x",
    onEnter: () => void,
    onExit: () => void,
    delayMs: number,
  ): SpecializedSource => ({
    id,
    name: id,
    status: async () => ({
      id,
      name: id,
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async (q) => {
      onEnter();
      await new Promise((r) => setTimeout(r, delayMs));
      onExit();
      return { items: [{ id: q, title: q, url: `https://${id}.example/${q}`, platform: id }] };
    },
    fetch: async (url) => {
      onEnter();
      await new Promise((r) => setTimeout(r, delayMs));
      onExit();
      return { item: { id: url, title: url, url, text: "body", platform: id } };
    },
  });

  registry.registerSource(
    makeSource(
      "xiaohongshu",
      () => {
        xhsActive += 1;
        if (xhsActive > xhsMaxActive) xhsMaxActive = xhsActive;
      },
      () => {
        xhsActive -= 1;
      },
      25,
    ),
  );
  registry.registerSource(
    makeSource(
      "x",
      () => {
        xActive += 1;
        if (xActive > xMaxActive) xMaxActive = xActive;
      },
      () => {
        xActive -= 1;
      },
      25,
    ),
  );

  const [r1, r2, r3, rx1] = await Promise.all([
    registry.search("a", { hints: { platform: "xiaohongshu", cleanQuery: "a" } }),
    registry.search("b", { hints: { platform: "xiaohongshu", cleanQuery: "b" } }),
    registry.fetch("https://www.xiaohongshu.com/explore/123456"),
    registry.search("c", { hints: { platform: "x", cleanQuery: "c" } }),
  ]);

  assert.equal(xhsMaxActive, 1, "xiaohongshu parallel calls must serialize to max concurrency 1");
  assert.equal(xMaxActive, 1);
  assert.equal(r1.items[0].title, "a");
  assert.equal(r2.items[0].title, "b");
  assert.equal(r3.item?.url, "https://www.xiaohongshu.com/explore/123456");
  assert.equal(rx1.items[0].title, "c");
});

test("Parallel tool calls: queued call aborted via AbortSignal rejects immediately without invoking source", async () => {
  const registry = new SpecializedSourceRegistry();
  const invoked: string[] = [];
  let releaseFirst!: () => void;
  const firstHold = new Promise<void>((r) => { releaseFirst = r; });

  registry.registerSource({
    id: "xiaohongshu",
    name: "小红书",
    status: async () => ({
      id: "xiaohongshu",
      name: "小红书",
      enabled: true,
      runtimeAvailable: true,
      runtimeState: "ready",
      authenticated: true,
    }),
    search: async (q) => {
      invoked.push(q);
      if (q === "first") await firstHold;
      return { items: [{ id: q, title: q, url: `https://xhs.example/${q}`, platform: "xiaohongshu" }] };
    },
    fetch: async () => ({ error: { code: "not-found", message: "missing", retryable: false } }),
  });

  const p1 = registry.search("first", { hints: { platform: "xiaohongshu", cleanQuery: "first" } });
  const ac2 = new AbortController();
  const p2 = registry.search("aborted-second", { hints: { platform: "xiaohongshu", cleanQuery: "aborted-second" } }, ac2.signal);
  const p3 = registry.search("third", { hints: { platform: "xiaohongshu", cleanQuery: "third" } });

  ac2.abort();
  await assert.rejects(p2, (err: any) => err?.name === "AbortError");

  releaseFirst();
  const [res1, res3] = await Promise.all([p1, p3]);
  assert.equal(res1.items[0].title, "first");
  assert.equal(res3.items[0].title, "third");
  assert.deepEqual(invoked, ["first", "third"]);
});

test("Parallel tool calls: identical concurrent general searches coalesce via createCachedSearchProvider", async () => {
  let upstreamCalls = 0;
  const cached = createCachedSearchProvider(
    {
      id: "dsh-web-tools",
      available: () => true,
      search: async (req) => {
        upstreamCalls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return {
          sources: [{ url: "https://example.com/1", title: req.query, snippet: "ok" }],
          truncated: false,
          backend: "tavily",
        } as any;
      },
    },
    { fingerprint: () => "fp-1" },
  );

  const [a, b, c] = await Promise.all([
    cached.search({ query: "deepseek 0.3", maxResults: 5 }),
    cached.search({ query: "deepseek 0.3", maxResults: 5 }),
    cached.search({ query: "deepseek 0.3", maxResults: 5 }),
  ]);

  assert.equal(upstreamCalls, 1, "identical parallel general searches must coalesce into 1 upstream request");
  assert.equal(a.sources[0].title, "deepseek 0.3");
  assert.equal(b.sources[0].title, "deepseek 0.3");
  assert.equal(c.sources[0].title, "deepseek 0.3");
});
