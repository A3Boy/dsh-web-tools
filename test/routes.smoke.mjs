/**
 * Route-level smoke tests: register the /web-tools/api routes on a mock
 * webServer + deps, then exercise the endpoints exactly as the browser card
 * would. Uses node:test + assert — a failed assertion FAILS the run.
 *
 * Run: node --experimental-strip-types --test test/routes.smoke.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { registerRoutes, API_PREFIX } from "../src/host/routes.ts";
import { SpecializedSourceRegistry } from "../src/host/sources/registry.ts";

/** Minimal mock webServer that captures the registered handler. */
function mockServer() {
  let handler;
  const server = {
    register: (route) => {
      handler = route.handler;
      return () => {};
    },
  };
  return { server, getHandler: () => handler };
}

/** Build a fake req/res pair for one POST. */
function fakeReqRes(method, url, body, host = "127.0.0.1:3080", extraHeaders = {}) {
  const req = {
    url,
    method,
    headers: { host, ...extraHeaders },
    async *[Symbol.asyncIterator]() {
      yield JSON.stringify(body ?? {});
    },
  };
  const res = { statusCode: 0, headers: {}, body: "", writeHead(s, h) { this.statusCode = s; this.headers = h; }, end(b) { this.body = String(b ?? ""); } };
  return { req, res };
}

const deps = {
  readConfig: () => ({
    enabled: true,
    defaultProvider: "tavily",
    providerAttemptTimeoutMs: 10000,
    fallbackOrder: ["exa"],
    providerBaseUrls: { searxng: "http://127.0.0.1:8080" },
    providerEnabled: {},
  }),
  writeConfig: async () => {},
  readCredential: async (ref) => {
    if (ref === "WEB_TOOLS_TAVILY") return { configured: true, writable: true, value: "tvly-dev-key-one-1234,tvly-dev-key-two-5678" };
    if (ref === "WEB_TOOLS_EXA") return { configured: true, writable: true, value: "exa-key-0001" };
    return { configured: false, writable: true };
  },
  writeCredential: async () => {},
  testProviderSearch: async (provider, query) => ({ ok: true, provider, query, latencyMs: 100, resultCount: 3 }),
  testFullSearch: async (query, provider) => ({ ok: true, backend: provider ?? "tavily", latencyMs: 200, resultCount: 3, attempts: [{ provider: "tavily", outcome: "success", latencyMs: 200 }] }),
  describeQuotas: async () => ({ tavily: { supported: true, authoritative: true, unit: "credits", remaining: 950, limit: 1000, source: "api", fetchedAt: Date.now() } }),
  nativeRuntime: {
    verifyAuthenticationForOperation: async () => true,
    status: async () => ({ runtimeAvailable: true, runtimeState: "ready", authenticated: true }),
  },
  sourceRegistry: new SpecializedSourceRegistry(),
  searchMode: (() => {
    let mode = "auto";
    return {
      view: (sessionId) => ({ mode, available: true }),
      set: (sessionId, next) => { mode = next; return { mode, available: true }; },
    };
  })(),
};

const { server, getHandler } = mockServer();
registerRoutes({ webServer: server, webRuntime: { trustedHosts: [] } }, deps);
const handler = getHandler();

async function call(method, payload, opts = {}) {
  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/${method}`, payload, opts.host, opts.headers);
  await handler(req, res);
  return { status: res.statusCode, body: JSON.parse(res.body || "{}") };
}

test("config/get returns providers with real pool size and no fake health", async () => {
  const { status, body } = await call("config/get");
  assert.equal(status, 200);
  assert.equal(body.ok, true);
  const cfg = body.value;
  assert.equal(cfg.defaultProvider, "tavily");
  assert.equal(cfg.providerAttemptTimeoutMs, 10000);
  const tavily = cfg.providers.find((p) => p.name === "tavily");
  assert.ok(tavily);
  assert.equal(tavily.poolSize, 2);
  // pool health/uses are runtime Router state — config/get must NOT expose it
  assert.equal("pool" in tavily, false);
});

test("config/get exposes per-key masked hints with stable ids (no secrets)", async () => {
  const { status, body } = await call("config/get");
  assert.equal(status, 200);
  const tavily = body.value.providers.find((p) => p.name === "tavily");
  assert.ok(Array.isArray(tavily.keys), "keys array present");
  assert.equal(tavily.keys.length, 2);
  const raw = JSON.stringify(body);
  assert.ok(!raw.includes("tvly-dev-key-one-1234") && !raw.includes("tvly-dev-key-two-5678"), "full keys leaked in keys[]");
  for (const k of tavily.keys) {
    assert.equal(typeof k.id, "string");
    assert.equal(k.id.length, 8, "key id is an 8-char opaque hash");
    assert.ok(k.hint.includes("…"), "hint is masked");
    assert.equal(typeof k.healthy, "boolean");
  }
  assert.notEqual(tavily.keys[0].id, tavily.keys[1].id, "distinct keys get distinct ids");
});

test("credentials/describe never leaks credential values", async () => {
  const { status, body } = await call("credentials/describe");
  assert.equal(status, 200);
  const raw = JSON.stringify(body);
  assert.ok(!raw.includes("tvly-dev-key-one-1234") && !raw.includes("tvly"), "credential values leaked");
  const tavily = body.value.credentials["WEB_TOOLS_TAVILY"];
  assert.equal(tavily.configured, true);
  assert.equal(tavily.writable, true);
});

test("quota/describe returns the authoritative snapshot", async () => {
  const { status, body } = await call("quota/describe");
  assert.equal(status, 200);
  assert.equal(body.value.quotas.tavily.remaining, 950);
  assert.equal(body.value.quotas.tavily.authoritative, true);
});

test("platform/status automatically verifies persisted sessions before responding", async () => {
  const localRegistry = new SpecializedSourceRegistry();
  let verified = false;
  const statusOf = (id, name) => ({
    id,
    name,
    enabled: true,
    runtimeAvailable: true,
    runtimeState: verified ? "ready" : "stopped",
    authenticated: verified,
    sessionEstablished: true,
  });

  localRegistry.registerSource({
    id: "xiaohongshu",
    name: "小红书",
    status: async () => statusOf("xiaohongshu", "小红书"),
    search: async () => ({ items: [] }),
    fetch: async () => ({}),
  });
  localRegistry.registerSource({
    id: "x",
    name: "Twitter / X",
    status: async () => statusOf("x", "Twitter / X"),
    search: async () => ({ items: [] }),
    fetch: async () => ({}),
  });

  const verifyCalls = [];
  const platformDeps = {
    ...deps,
    sourceRegistry: localRegistry,
    nativeRuntime: {
      verifyAuthenticationForOperation: async (platform, _signal, mode) => {
        verifyCalls.push({ platform, mode });
        verified = true;
        return true;
      },
    },
  };
  const { server: s, getHandler: g } = mockServer();
  registerRoutes({ webServer: s, webRuntime: { trustedHosts: [] } }, platformDeps);

  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/platform/status`, {});
  await g()(req, res);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.deepEqual(verifyCalls.sort((a, b) => a.platform.localeCompare(b.platform)), [
    { platform: "x", mode: "interactive" },
    { platform: "xiaohongshu", mode: "interactive" },
  ]);
  assert.equal(body.value.platforms.x.authenticated, true);
  assert.equal(body.value.platforms.xiaohongshu.authenticated, true);
});

test("test/search reports backend and attempts", async () => {
  const { status, body } = await call("test/search", { query: "DeepSeek Harness" });
  assert.equal(status, 200);
  assert.equal(body.value.ok, true);
  assert.equal(body.value.backend, "tavily");
  assert.ok(Array.isArray(body.value.attempts) && body.value.attempts.length > 0);
});

test("config/save persists BEFORE returning saved:true", async () => {
  let persisted = false;
  const saveDeps = {
    ...deps,
    writeConfig: async () => {
      await new Promise((r) => setTimeout(r, 5)); // simulate async persistence
      persisted = true;
    },
  };
  const { server: s2, getHandler: g2 } = mockServer();
  registerRoutes({ webServer: s2, webRuntime: { trustedHosts: [] } }, saveDeps);
  const h2 = g2();
  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/config/save`, { defaultProvider: "exa" });
  await h2(req, res);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.equal(persisted, true, "config/save returned success before persistence finished");
});

// ---- security: configuration plane is loopback + same-origin only ----------

test("non-loopback host is rejected (403) — trustedHosts is NOT auth", async () => {
  const { status } = await call("config/get", {}, { host: "192.168.1.50:3080" });
  assert.equal(status, 403);
});

test("cross-site browser request is rejected (403)", async () => {
  const { status } = await call("config/save", { defaultProvider: "exa" }, { headers: { "sec-fetch-site": "cross-site" } });
  assert.equal(status, 403);
});

test("credentials/set on a LAN host is rejected (403)", async () => {
  const { status } = await call("credentials/set", { provider: "tavily", value: "SECRET" }, { host: "tailnet-name:3080" });
  assert.equal(status, 403);
});

// ---- multi-key pool management (add-key / remove-key) -----------------------

test("credentials/add-key appends one key and persists the joined string", async () => {
  let written;
  const addDeps = {
    ...deps,
    writeCredential: async (ref, value) => { written = value; },
  };
  const { server: s, getHandler: g } = mockServer();
  registerRoutes({ webServer: s, webRuntime: { trustedHosts: [] } }, addDeps);
  const h = g();
  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/credentials/add-key`, { provider: "tavily", value: "tvly-dev-key-three-9999" });
  await h(req, res);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.equal(body.value.poolSize, 3);
  assert.equal(written, "tvly-dev-key-one-1234,tvly-dev-key-two-5678,tvly-dev-key-three-9999", "storage stays a comma-joined string");
});

test("credentials/add-key rejects duplicates", async () => {
  const { status, body } = await call("credentials/add-key", { provider: "tavily", value: "tvly-dev-key-one-1234" });
  assert.equal(status, 500);
  assert.equal(body.ok, false);
});

test("credentials/remove-key removes by opaque id, not by value", async () => {
  let written;
  const rmDeps = {
    ...deps,
    writeCredential: async (ref, value) => { written = value; },
  };
  const { server: s, getHandler: g } = mockServer();
  registerRoutes({ webServer: s, webRuntime: { trustedHosts: [] } }, rmDeps);
  const h = g();

  // discover the id for the second key via config/get (ids are per-key stable)
  const cfgReq = fakeReqRes("POST", `${API_PREFIX}/config/get`, {});
  await h(cfgReq.req, cfgReq.res);
  const cfg = JSON.parse(cfgReq.res.body).value;
  const tavily = cfg.providers.find((p) => p.name === "tavily");
  const k2id = tavily.keys.find((k) => k.hint.endsWith("5678"))?.id ?? tavily.keys[1].id;

  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/credentials/remove-key`, { provider: "tavily", keyId: k2id });
  await h(req, res);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.equal(body.value.poolSize, 1);
  assert.equal(written, "tvly-dev-key-one-1234", "remaining key re-joined without the removed one");
});

test("credentials/remove-key with an unknown id fails cleanly", async () => {
  const { status, body } = await call("credentials/remove-key", { provider: "tavily", keyId: "deadbeef" });
  assert.equal(status, 500);
  assert.equal(body.ok, false);
});

test("removing the LAST key writes an empty value (routes hand empty to the writer; the host turns it into unset)", async () => {
  // Live credential store: readCredential reflects prior removals, like the
  // real host (a static mock would re-read the original two-key pool every time).
  let store = "tvly-dev-key-one-1234,tvly-dev-key-two-5678";
  let written;
  const rmDeps = {
    ...deps,
    readCredential: async (ref) => ({ configured: store.length > 0, writable: true, value: store }),
    writeCredential: async (ref, value) => { written = { ref, value }; store = value; },
  };
  const { server: s, getHandler: g } = mockServer();
  registerRoutes({ webServer: s, webRuntime: { trustedHosts: [] } }, rmDeps);
  const h = g();

  // Discover both key ids via config/get.
  const cfgReq = fakeReqRes("POST", `${API_PREFIX}/config/get`, {});
  await h(cfgReq.req, cfgReq.res);
  const cfg = JSON.parse(cfgReq.res.body).value;
  const tavily = cfg.providers.find((p) => p.name === "tavily");
  const ids = tavily.keys.map((k) => k.id);

  for (const keyId of ids) {
    const { req, res } = fakeReqRes("POST", `${API_PREFIX}/credentials/remove-key`, { provider: "tavily", keyId });
    await h(req, res);
    assert.equal(JSON.parse(res.body).ok, true);
  }
  assert.ok(written, "writer called on last removal");
  assert.equal(written.value, "", "last key removal hands an empty value (host unsets)");
  assert.equal(written.ref, "WEB_TOOLS_TAVILY");
});

test("search-mode/get returns the mode + availability and validation rejects a bad session", async () => {
  const { status, body } = await call("search-mode/get", { sessionId: "sess-1" });
  assert.equal(status, 200);
  assert.equal(body.ok, true);
  assert.deepEqual(body.value, { mode: "auto", available: true });

  const missing = await call("search-mode/get", {});
  assert.equal(missing.status, 500);
  assert.equal(missing.body.ok, false);
});

test("search-mode/set toggles and persists, rejecting invalid modes", async () => {
  const on = await call("search-mode/set", { sessionId: "sess-2", mode: "required" });
  assert.equal(on.status, 200);
  assert.equal(on.body.value.mode, "required");
  // The same runtime reflects the new mode on read-back.
  const again = await call("search-mode/get", { sessionId: "sess-2" });
  assert.equal(again.body.value.mode, "required");

  const invalid = await call("search-mode/set", { sessionId: "sess-2", mode: "banana" });
  assert.equal(invalid.status, 500);
  assert.equal(invalid.body.ok, false);
});

test("social-posts/recent returns formatted recent social posts", async () => {
  const customDeps = {
    ...deps,
    getRecentSocialSearches: () => [
      {
        query: "西湖咖啡",
        time: 1731300000000,
        items: [
          {
            url: "https://www.xiaohongshu.com/discovery/item/note1",
            title: "西湖小院",
            platform: "xiaohongshu",
            author: { handle: "momo" },
            likes: 1200,
            collects: 200,
            coverImage: "https://sns-img.xhscdn.com/c1.jpg",
            snippet: "正文摘要",
            publishedAt: "2026-11-10",
          },
          {
            url: "https://example.com/general",
            title: "普通网页",
            platform: "general",
            snippet: "普通网页内容",
          },
        ],
      },
    ],
  };
  const { server, getHandler } = mockServer();
  registerRoutes({ webServer: server }, customDeps);
  const h = getHandler();
  const { req, res } = fakeReqRes("POST", `${API_PREFIX}/social-posts/recent`, {});
  await h(req, res);
  assert.equal(res.statusCode, 200);
  const json = JSON.parse(res.body);
  assert.equal(json.ok, true);
  assert.equal(json.value.enabled, true);
  assert.equal(json.value.recent.length, 1);
  assert.equal(json.value.recent[0].posts.length, 1, "filters out general web items");
  assert.equal(json.value.recent[0].posts[0].platform.label, "小红书");
  assert.equal(json.value.recent[0].posts[0].author, "momo");
  assert.equal(json.value.recent[0].posts[0].likes, 1200);
});

test("showSocialPostCard defaults true, persists false, and suppresses social-posts/recent cache (#21)", async () => {
  const cfg = {
    enabled: true,
    showSocialPostCard: true,
    defaultProvider: "tavily",
    providerAttemptTimeoutMs: 10000,
    fallbackOrder: ["exa"],
    providerBaseUrls: {},
    providerEnabled: {},
  };
  const customDeps = {
    ...deps,
    readConfig: () => cfg,
    writeConfig: async (patch) => { Object.assign(cfg, patch); },
    getRecentSocialSearches: () => [
      {
        query: "小红书 西湖",
        time: Date.now(),
        items: [
          {
            url: "https://www.xiaohongshu.com/explore/abc123",
            title: "西湖小院",
            platform: "xiaohongshu",
            snippet: "正文摘要",
          },
        ],
      },
    ],
  };
  const { server, getHandler } = mockServer();
  registerRoutes({ webServer: server }, customDeps);
  const h = getHandler();

  const get1 = fakeReqRes("POST", `${API_PREFIX}/config/get`, {});
  await h(get1.req, get1.res);
  assert.equal(JSON.parse(get1.res.body).value.showSocialPostCard, true);

  const save = fakeReqRes("POST", `${API_PREFIX}/config/save`, { showSocialPostCard: false });
  await h(save.req, save.res);
  assert.equal(save.res.statusCode, 200);
  assert.equal(cfg.showSocialPostCard, false);

  const recentDisabled = fakeReqRes("POST", `${API_PREFIX}/social-posts/recent`, {});
  await h(recentDisabled.req, recentDisabled.res);
  const recentJson = JSON.parse(recentDisabled.res.body);
  assert.equal(recentJson.ok, true);
  assert.equal(recentJson.value.enabled, false);
  assert.deepEqual(recentJson.value.recent, [], "disabled card toggle must suppress cached social posts");
});

test("image-proxy validates domain and returns 400/403 appropriately", async () => {
  const { server, getHandler } = mockServer();
  registerRoutes({ webServer: server }, deps);
  const h = getHandler();

  // 1. Missing URL
  const r1 = fakeReqRes("GET", `${API_PREFIX}/image-proxy`);
  await h(r1.req, r1.res);
  assert.equal(r1.res.statusCode, 400);

  // 2. Disallowed domain
  const r2 = fakeReqRes("GET", `${API_PREFIX}/image-proxy?url=https://evil.com/pic.jpg`);
  await h(r2.req, r2.res);
  assert.equal(r2.res.statusCode, 403);
});

// ---- security: session plane allows paired remote, config plane stays local ----

test("remote authenticated client can read and toggle search-mode (session plane)", async () => {
  const host = "my-workstation.local:3080";
  const setRes = await call(
    "search-mode/set",
    { sessionId: "remote-sess-1", mode: "required" },
    { host, headers: { origin: `http://${host}`, cookie: "dsh_session=abc123" } },
  );
  assert.equal(setRes.status, 200);
  assert.equal(setRes.body.ok, true);
  assert.equal(setRes.body.value.mode, "required");

  const getRes = await call(
    "search-mode/get",
    { sessionId: "remote-sess-1" },
    { host, headers: { origin: `http://${host}`, authorization: "Bearer token-xyz" } },
  );
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.ok, true);
});

test("remote unauthenticated client is rejected (403) on search-mode/set", async () => {
  const host = "192.168.1.50:3080";
  const { status } = await call(
    "search-mode/set",
    { sessionId: "remote-sess-2", mode: "off" },
    { host, headers: { origin: `http://${host}` } },
  );
  assert.equal(status, 403);
});

test("remote authenticated client is still rejected (403) on config/save and credentials/set", async () => {
  const host = "192.168.1.50:3080";
  const headers = { origin: `http://${host}`, cookie: "dsh_session=abc123" };
  const credRes = await call("credentials/set", { provider: "tavily", value: "SECRET" }, { host, headers });
  assert.equal(credRes.status, 403);
  const saveRes = await call("config/save", { defaultProvider: "exa" }, { host, headers });
  assert.equal(saveRes.status, 403);
});

test("cross-site request with cookie is rejected (403) even on session plane", async () => {
  const host = "my-workstation.local:3080";
  const { status } = await call(
    "search-mode/set",
    { sessionId: "remote-sess-3", mode: "off" },
    {
      host,
      headers: {
        origin: `http://${host}`,
        cookie: "dsh_session=abc123",
        "sec-fetch-site": "cross-site",
      },
    },
  );
  assert.equal(status, 403);
});

test("domainRules, diagnostics/stats, and health/reset routes work on config plane", async () => {
  const cfg = {
    enabled: true,
    defaultProvider: "exa",
    providerAttemptTimeoutMs: 10000,
    fallbackOrder: ["tavily"],
    providerBaseUrls: {},
    providerEnabled: {},
    domainRules: { exclude: [], prefer: [] },
  };
  let resetTarget = "UNSET";
  const customDeps = {
    ...deps,
    readConfig: () => cfg,
    writeConfig: async (patch) => { Object.assign(cfg, patch); },
    statsSummary: () => ({
      total: 12,
      success: 10,
      failed: 2,
      empty: 0,
      fallback: 1,
      byProvider: { exa: { success: 10, failed: 2, empty: 0, avgLatencyMs: 420 } },
    }),
    healthSnapshot: () => ({
      cooldowns: {},
      breakers: { tavily: { state: "open", consecutiveFailures: 3, trips: 1, openUntil: Date.now() + 30000 } },
    }),
    resetHealth: (provider) => { resetTarget = provider ?? "ALL"; },
  };
  const { server, getHandler } = mockServer();
  registerRoutes({ webServer: server }, customDeps);
  const h = getHandler();

  const save = fakeReqRes("POST", `${API_PREFIX}/config/save`, {
    domainRules: { exclude: ["https://www.SPAM.example.com/x"], prefer: ["github.com", "spam.example.com"] },
  });
  await h(save.req, save.res);
  assert.equal(save.res.statusCode, 200);
  assert.deepEqual(cfg.domainRules, { exclude: ["spam.example.com"], prefer: ["github.com"] });

  const statsReq = fakeReqRes("POST", `${API_PREFIX}/diagnostics/stats`, {});
  await h(statsReq.req, statsReq.res);
  const statsJson = JSON.parse(statsReq.res.body);
  assert.equal(statsJson.ok, true);
  assert.equal(statsJson.value.windowHours, 24);
  assert.equal(statsJson.value.summary.total, 12);
  assert.equal(statsJson.value.breakers.tavily.state, "open");

  const rOne = fakeReqRes("POST", `${API_PREFIX}/health/reset`, { provider: "tavily" });
  await h(rOne.req, rOne.res);
  assert.equal(resetTarget, "tavily");
  const rAll = fakeReqRes("POST", `${API_PREFIX}/health/reset`, {});
  await h(rAll.req, rAll.res);
  assert.equal(resetTarget, "ALL");
});
