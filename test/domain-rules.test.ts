import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeDomainList,
  sanitizeDomainRules,
  hostMatchesDomain,
  mergeDomainRulesIntoHints,
  applyDomainRulesToSources,
} from "../src/host/domain-rules.ts";
import { extractSearchHints } from "../src/host/search-hints.ts";
import { createSearchProvider } from "../src/host/registry.ts";

test("sanitizeDomainList normalizes URLs, strips www/ports/paths, deduplicates, and drops invalid values", () => {
  const result = sanitizeDomainList("https://www.CSDN.net/blog/1, github.com:443  *.docs.rs; invalid, https://csdn.net");
  assert.deepEqual(result, ["csdn.net", "github.com", "docs.rs"]);
});

test("sanitizeDomainRules ensures exclude always wins over prefer", () => {
  const rules = sanitizeDomainRules({
    exclude: ["spam.example.com", "github.com"],
    prefer: ["github.com", "developer.mozilla.org"],
  });
  assert.deepEqual(rules.exclude, ["spam.example.com", "github.com"]);
  assert.deepEqual(rules.prefer, ["developer.mozilla.org"]);
});

test("hostMatchesDomain matches exact domain and subdomains only", () => {
  assert.equal(hostMatchesDomain("https://blog.csdn.net/foo", "csdn.net"), true);
  assert.equal(hostMatchesDomain("https://www.csdn.net/foo", "csdn.net"), true);
  assert.equal(hostMatchesDomain("https://notcsdn.net/foo", "csdn.net"), false);
});

test("mergeDomainRulesIntoHints lets explicit site: override global exclude", () => {
  const hints = extractSearchHints("site:csdn.net react hooks");
  const merged = mergeDomainRulesIntoHints(hints, {
    exclude: ["csdn.net", "spam.example.com"],
    prefer: ["github.com", "spam.example.com"],
  });
  assert.deepEqual(merged.domains?.include, ["csdn.net"]);
  assert.deepEqual(merged.domains?.exclude, ["spam.example.com"]);
  assert.deepEqual(merged.domains?.prefer, ["csdn.net", "github.com"]);
});

test("applyDomainRulesToSources excludes blacklisted hosts and stably boosts preferred hosts", () => {
  const sources = [
    { url: "https://other1.example.com/a", title: "O1" },
    { url: "https://sub.spam.example.com/b", title: "Spam" },
    { url: "https://github.com/org/repo", title: "GH" },
    { url: "https://other2.example.com/c", title: "O2" },
    { url: "https://docs.rs/tokio", title: "Docs" },
  ];
  const out = applyDomainRulesToSources(sources, {
    exclude: ["spam.example.com"],
    prefer: ["github.com", "docs.rs"],
  });
  assert.deepEqual(out.map((s) => s.title), ["GH", "Docs", "O1", "O2"]);

  // Explicit site: override rescues excluded host
  const rescued = applyDomainRulesToSources(
    sources,
    { exclude: ["spam.example.com"], prefer: [] },
    ["spam.example.com"],
  );
  assert.ok(rescued.some((s) => s.title === "Spam"));
});

test("createSearchProvider applies domainRules to hints and returned sources", async () => {
  let receivedHints: any;
  const fakeAdapter = {
    name: "exa",
    needsBaseUrl: false,
    fetchCapable: false,
    search: async (_q: string, _m: number | undefined, _k: string, _b: string | undefined, ctx: any) => {
      receivedHints = ctx?.hints;
      return {
        sources: [
          { url: "https://generic.example.com/1", title: "Generic" },
          { url: "https://bad.example.com/2", title: "Bad" },
          { url: "https://github.com/deepseek-ai/deepseek-harness", title: "DSH" },
        ],
      };
    },
    fetch: async () => ({ text: "" }),
  };

  const provider = createSearchProvider(
    () => ({
      enabled: true,
      defaultProvider: "exa",
      providerAttemptTimeoutMs: 5000,
      fallbackOrder: [],
      providerBaseUrls: {},
      enabledProviders: {},
      domainRules: { exclude: ["bad.example.com"], prefer: ["github.com"] },
    }),
    async () => "fake-key",
    { record: () => {} },
    { exa: fakeAdapter },
  );

  const res = await provider.search({ query: "deepseek harness" });
  assert.deepEqual(receivedHints?.domains?.exclude, ["bad.example.com"]);
  assert.deepEqual(receivedHints?.domains?.prefer, ["github.com"]);
  assert.deepEqual(res.sources.map((s) => s.title), ["DSH", "Generic"]);
});
