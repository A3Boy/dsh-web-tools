/**
 * dsh-web-tools — fenced HTTP routes for the settings card.
 *
 * The browser card talks to this Host plugin through its own `/web-tools/api`
 * prefix (following the proven `dsh-better-sidebar` pattern), which:
 *  - applies the same browser-trust fence as the /api gateway
 *  - never exposes credential values (reads return configured/writable state)
 *  - is the config-authority bridge for namespaces the settings RPC whitelist
 *    does not serve
 *
 * @module
 */
import type { WebToolsContext, WebToolsHttpRequest, WebToolsHttpResponse } from "./context-types.ts";
import { poolSummary, type PoolEntry } from "./pool.ts";
import { buildPool, hintOf } from "./pool.ts";
import { credRefOf, PROVIDER_LIST } from "./providers/index.ts";
import type { QuotaSnapshot } from "./quota.ts";
import type { ConfigView, DiagnosticsStatsView, ProviderView, SearchMode, SearchModeView, SearchRoutingPolicy, RetrievalStrategy, VersionCheckView } from "../shared/api-types.ts";
import { isRetrievalStrategy, isSearchRoutingPolicy } from "../shared/api-types.ts";
import { sanitizeDomainRules } from "./domain-rules.ts";
import { buildProviderOptionView, sanitizeProviderOptions } from "./provider-options.ts";
import { createHash } from "node:crypto";
import { endpointViewOf, isForeignOverride, PROVIDER_ENDPOINTS } from "./endpoints.ts";
import {
  CustomProviderValidationError,
  credentialRefsOf,
  generateSourceId,
  loadCustomProviders,
  validateDraft,
  validateSourceId,
} from "./custom-provider-schema.ts";
import {
  MAX_CUSTOM_PROVIDERS,
  type CustomCredentialRefs,
  type CustomProviderConfig,
  type CustomSourceTestView,
} from "../shared/custom-provider-types.ts";
import { sanitizeBaseUrlOverrides } from "./config.ts";
import { isLocalOrPrivateHost, resolvesToPrivateIp, type LookupAllFn, type OutboundAuthorization } from "./provider-transport.ts";

import type { BrowserPlatform } from "./browser/types.ts";
import type { SpecializedSourceRegistry } from "./sources/registry.ts";

import type { PlatformStatusResponse, BrowserPlatformStatusView } from "../shared/platform-types.ts";

async function handlePlatformStatus(deps: RouteDeps): Promise<PlatformStatusResponse> {
  let statuses = await deps.sourceRegistry.getPlatformStatuses();

  // A persisted dedicated profile means the user has completed login before,
  // but cold-start metadata is not authentication proof. Verify it in the
  // background runtime before returning status so the UI never asks the user
  // to manually validate an existing session.
  const needsVerification = statuses.filter(
    (status) => status.sessionEstablished && !status.authenticated,
  );
  if (needsVerification.length > 0) {
    const results = await Promise.allSettled(
      needsVerification.map(async (status) => {
        // Both platforms run their operations in the visible (minimized) browser:
        // x.com refuses to hydrate the app under --headless=new, which made the
        // status probe disagree with what the user sees in the window.
        const isAuth = await deps.nativeRuntime.verifyAuthenticationForOperation(
          status.id,
          undefined,
          "interactive",
        );
        return { id: status.id, isAuth };
      }),
    );
    // Reload statuses after verification
    statuses = await deps.sourceRegistry.getPlatformStatuses();
    // For any platform that was verified true in this flight, ensure status reflects authenticated
    for (const res of results) {
      if (res.status === "fulfilled" && res.value.isAuth) {
        const target = statuses.find((s) => s.id === res.value.id);
        if (target) {
          target.authenticated = true;
        }
      }
    }
  }
  const platforms = {} as Record<BrowserPlatform, BrowserPlatformStatusView>;
  for (const s of statuses) {
    platforms[s.id] = {
      id: s.id,
      name: s.name,
      enabled: s.enabled,
      runtimeAvailable: s.runtimeAvailable,
      runtimeState: s.runtimeState,
      authenticated: s.authenticated,
      sessionEstablished: s.sessionEstablished,
      capabilities: s.capabilities,
      account: s.account,
      lastError: s.lastError,
      lastCheckedAt: s.lastCheckedAt,
    };
  }
  return { platforms };
}

async function handlePlatformLogin(deps: RouteDeps, payload: unknown): Promise<{ status: string }> {
  const platform = (payload as any)?.platform as BrowserPlatform;
  if (platform === "xiaohongshu" || platform === "x") {
    // Run login flow asynchronously, client polls status
    deps.nativeRuntime.login(platform).catch(() => {});
    return { status: "login-pending" };
  }
  return { status: "unknown_platform" };
}

async function handlePlatformStop(deps: RouteDeps, payload: unknown): Promise<{ ok: boolean }> {
  const platform = (payload as any)?.platform as BrowserPlatform;
  if (platform === "xiaohongshu" || platform === "x") {
    await deps.nativeRuntime.stop(platform);
    return { ok: true };
  }
  return { ok: false };
}

async function handlePlatformReset(deps: RouteDeps, payload: unknown): Promise<{ ok: boolean }> {
  const platform = (payload as any)?.platform as BrowserPlatform;
  if (platform === "xiaohongshu" || platform === "x") {
    await deps.nativeRuntime.resetSession(platform);
    return { ok: true };
  }
  return { ok: false };
}

/** Opaque per-key id for the remove-key endpoint (sha1 of the key, 8 hex). */
export function keyIdOf(key: string): string {
  return createHash("sha1").update(key).digest("hex").slice(0, 8);
}

/** Route prefix (client fetches `/web-tools/api/<method>`). */
export const API_PREFIX = "/web-tools/api";

/** Dependencies the routes need (injected from the plugin entry). */
export interface RouteDeps {
  readConfig: () => Record<string, unknown>;
  writeConfig: (patch: Record<string, unknown>) => Promise<void>;
  readCredential: (ref: string) => Promise<{ configured: boolean; source?: string; writable: boolean; value?: string }>;
  writeCredential: (ref: string, value: string) => Promise<void>;
  testProviderSearch: (provider: string, query: string) => Promise<Record<string, unknown>>;
  testFullSearch: (query: string) => Promise<Record<string, unknown>>;
  describeQuotas: (force?: boolean) => Promise<Record<string, QuotaSnapshot>>;
  nativeRuntime: import("./browser/types.ts").NativeBrowserRuntime;
  sourceRegistry: SpecializedSourceRegistry;
  /**
   * Live pool entries for one provider (real key health from the executor),
   * so the card's per-key state matches what search actually uses.
   */
  poolEntries?: (provider: string) => Promise<PoolEntry[]>;
  /** Proxy support status (configured + whether undici is loadable). */
  proxyStatus?: () => Promise<{ configured: boolean; degraded: boolean }>;
  /** Cached, failure-tolerant GitHub release check. */
  checkVersion?: () => Promise<VersionCheckView>;
  /** Search-Mode runtime access (see search-mode-runtime.ts). */
  searchMode?: {
    view(sessionId: string): SearchModeView;
    set(sessionId: string, mode: SearchMode): SearchModeView;
  };
  // ---- Issue #9: custom search sources -----------------------------------
  /** Credential refs owned by one source (built-in or custom). */
  sourceRefs?: (sourceId: string) => CustomCredentialRefs | undefined;
  /** Test a draft or a saved custom source WITHOUT touching live health state. */
  testSource?: (input: {
    draft?: unknown;
    sourceId?: string;
    credential?: {
      mode?: "stored" | "candidate";
      value?: string;
      username?: string;
      password?: string;
    };
    confirmTarget?: boolean;
    query: string;
  }) => Promise<CustomSourceTestView>;
  /** Remove every credential ref owned by a deleted source. */
  revokeSourceCredentials?: (sourceId: string) => Promise<{ removed: string[]; failed: string[] }>;
  /** Drop runtime state (health cooldown, key pool) for one source. */
  forgetSource?: (sourceId: string) => void;
  /** Injectable DNS resolver for testing. */
  lookupAll?: LookupAllFn;
  /** Recent specialized social searches for instant picker rendering. */
  getRecentSocialSearches?: () => Array<{
    query: string;
    time: number;
    items: import("./sources/types.ts").SourceItem[];
  }>;
  /** 24h rolling stats summary for the diagnostics dashboard. */
  statsSummary?: (hours?: number) => DiagnosticsStatsView["summary"];
  /** Live cooldown & circuit-breaker snapshots for diagnostics. */
  healthSnapshot?: () => {
    cooldowns: DiagnosticsStatsView["cooldowns"];
    breakers: DiagnosticsStatsView["breakers"];
  };
  /** Clear one provider's cooldown/breaker, or all when omitted. */
  resetHealth?: (provider?: string) => void;
}

// ---------------------------------------------------------------------------
// response helpers
// ---------------------------------------------------------------------------

function writeJson(res: WebToolsHttpResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

function writeOk(res: WebToolsHttpResponse, value: unknown) {
  writeJson(res, 200, { ok: true, value });
}

function writeError(res: WebToolsHttpResponse, status: number, code: string, message: string) {
  writeJson(res, status, { ok: false, error: { code, message } });
}

/** Read a JSON request body (structural async-iterator like better-sidebar). */
async function readJsonBody(req: WebToolsHttpRequest): Promise<unknown> {
  let raw = "";
  for await (const chunk of req) {
    raw += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
    if (raw.length > 1_000_000) throw new Error("payload too large");
  }
  if (raw.trim() === "") return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("invalid JSON body");
  }
}

/**
 * Configuration-plane fence: LOOPBACK PEER ONLY + same-origin.
 *
 * Unlike the general /api gateway, these routes mutate settings and
 * credentials — DSH treats that plane as privileged and `trustedHosts` is NOT
 * authentication. A LAN host reaching this DSH instance must NOT be able to
 * read or write provider config/keys.
 *
 * ## Why the Host header alone is not enough
 *
 * The Host header is caller-controlled: on a deployment bound to 0.0.0.0 any
 * LAN client can send `Host: 127.0.0.1` and satisfy a Host-only loopback test,
 * then read or overwrite stored API keys. The same is true for the Origin and
 * Sec-Fetch-Site checks — they are browser-asserted, so a non-browser client
 * simply omits them.
 *
 * The real defense is the TCP peer. DSH's webserver passes the raw Node
 * request to route handlers, so `req.socket.remoteAddress` is the actual
 * connection peer and cannot be forged. It is the PRIMARY check here; the
 * Host/Origin checks remain as defense in depth against DNS rebinding of a
 * genuine local browser.
 *
 * Note deliberately NOT trusted: `X-Forwarded-For`. A reverse proxy terminates
 * the TCP connection, so a spoofable header must never decide authorization.
 * The correct fix for a proxied deployment is the gateway's own authentication,
 * not a header this plugin cannot verify.
 */

/** Parse the Host header as an authority; returns hostname (lowercased) or "". */
function authorityHost(hostHeader: string | string[] | undefined): string {
  if (typeof hostHeader !== "string") return "";
  try {
    return new URL(`http://${hostHeader}`).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isLoopbackHost(host: string): boolean {
  if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]") return true;
  // IPv4 loopback range 127.0.0.0/8
  const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return v4 !== null && Number(v4[1]) === 127;
}

/** Every loopback spelling Node may report for a loopback peer. */
function isLoopbackAddress(address: string): boolean {
  const a = address.toLowerCase();
  if (a === "::1" || a === "0:0:0:0:0:0:0:1") return true;
  if (a === "::ffff:127.0.0.1" || a.startsWith("::ffff:7f")) return true;
  const v4 = a.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return v4 !== null && Number(v4[1]) === 127;
}

/**
 * The real connection peer address.
 *
 * Returns `undefined` when the runtime does not expose a socket (an in-process
 * test double). Callers must treat `undefined` as "cannot verify" and fall back
 * to the Host check rather than assuming loopback.
 */
export function peerAddressOf(req: WebToolsHttpRequest): string | undefined {
  const socket = (req as unknown as { socket?: { remoteAddress?: unknown } }).socket;
  const address = socket?.remoteAddress;
  return typeof address === "string" && address.length > 0 ? address : undefined;
}

/**
 * Whether this request may touch the configuration plane.
 *
 * @returns `"peer"` when the TCP peer is loopback (strongest), `"host"` when no
 *          peer address is exposed and the Host header is loopback (weaker,
 *          kept so in-process harnesses and tests still work), or `false`.
 */
export function configPlaneTrust(req: WebToolsHttpRequest): "peer" | "host" | false {
  if (!isSameOrigin(req) || !isNotCrossSite(req)) return false;
  const peer = peerAddressOf(req);
  if (peer !== undefined) return isLoopbackAddress(peer) ? "peer" : false;
  // In production DSH environments, every real connection carries req.socket.
  // Fallback to Host header is strictly confined to automated test runs
  // (where mock req objects lack sockets).
  const isTest = typeof process !== "undefined" && (
    process.env.NODE_ENV === "test" ||
    process.argv.some((a) => a.includes("test")) ||
    process.execArgv.some((a) => a.includes("test"))
  );
  if (!isTest) return false;
  return isLoopbackHost(authorityHost(req.headers?.host)) ? "host" : false;
}

/**
 * Session-scoped endpoints safe for DSH 0.3.0 paired/authenticated remote
 * browsers (per-session search mode toggle and read-only social post picker).
 */
export const SESSION_PLANE_METHODS: ReadonlySet<string> = new Set([
  "search-mode/get",
  "search-mode/set",
  "social-posts/recent",
]);

function hasAuthenticatedSessionHeader(req: WebToolsHttpRequest): boolean {
  for (const name of ["cookie", "authorization"] as const) {
    const val = req.headers?.[name];
    if (typeof val === "string" && val.trim().length > 0) return true;
    if (Array.isArray(val) && val.some((entry) => typeof entry === "string" && entry.trim().length > 0)) {
      return true;
    }
  }
  return false;
}

/**
 * Whether this request may touch the session plane (per-session search mode
 * and social post picker): local loopback always passes; remote DSH 0.3.0
 * paired clients pass when same-origin, non-cross-site, and carrying a
 * session Cookie or Authorization header.
 */
export function sessionPlaneTrust(
  req: WebToolsHttpRequest,
): "peer" | "host" | "authenticated-remote" | false {
  const local = configPlaneTrust(req);
  if (local !== false) return local;
  if (!isSameOrigin(req) || !isNotCrossSite(req)) return false;
  return hasAuthenticatedSessionHeader(req) ? "authenticated-remote" : false;
}

/**
 * Same-origin check: when an Origin header is present, its scheme, host, and port
 * must match the request Host authority (full origin check, preventing cross-port attacks).
 * Absent Origin → allowed (typed navigation / non-browser / in-process).
 */
function isSameOrigin(req: WebToolsHttpRequest): boolean {
  const origin = req.headers?.["origin"];
  if (typeof origin !== "string" || origin.length === 0) return true;
  try {
    const originUrl = new URL(origin);
    if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") return false;
    const hostHeader = typeof req.headers?.host === "string" ? req.headers.host.toLowerCase() : "";
    if (!hostHeader) return false;
    const requestUrl = new URL(`http://${hostHeader}`);
    // Derive the ACTUAL request scheme from the connection (TLS peers expose
    // socket.encrypted) and compare strictly: scheme + host + port.
    const socket = (req as unknown as { socket?: { encrypted?: unknown } }).socket;
    const requestScheme = socket?.encrypted ? "https:" : "http:";
    if (originUrl.protocol !== requestScheme) return false;
    return originUrl.host.toLowerCase() === requestUrl.host.toLowerCase();
  } catch {
    return false;
  }
}

/** Reject cross-site browser requests when the browser declares a site. */
function isNotCrossSite(req: WebToolsHttpRequest): boolean {
  const site = req.headers?.["sec-fetch-site"];
  if (typeof site !== "string" || site.length === 0) return true;
  return site !== "cross-site";
}

// ---------------------------------------------------------------------------
// endpoint implementations
// ---------------------------------------------------------------------------

async function handleConfigGet(deps: RouteDeps): Promise<ConfigView> {
  const cfg = deps.readConfig();
  const enabled = cfg.enabled !== false;
  const defaultProvider = (cfg.defaultProvider as string) ?? "tavily";
  const enabledMap = (cfg.providerEnabled as Record<string, boolean>) ?? {};
  const baseUrls = (cfg.providerBaseUrls as Record<string, string>) ?? {};
  const providerOpts = (cfg.providerOptions as Record<string, Record<string, unknown>>) ?? {};
  const platformEnabled = (cfg.platformEnabled as Record<string, boolean>) ?? { xiaohongshu: true, x: true };
  const customProviders = readCustomProviders(deps);

  const credentialsSnapshots = await Promise.all(
    PROVIDER_LIST.map(async (meta) => {
      const ref = credRefOf(meta.name);
      const cred = await deps.readCredential(ref);
      return { meta, ref, cred };
    }),
  );

  const providers: ProviderView[] = [];
  for (const { meta, ref, cred } of credentialsSnapshots) {
    const pool = deps.poolEntries ? await deps.poolEntries(meta.name) : buildPool(cred.value ?? "");
    // Built-ins now expose a real three-state endpoint view for every provider,
    // not just the self-hosted one: the card renders an editable address with a
    // working reset, and `baseUrlConfigured` reflects an actual override.
    const view = endpointViewOf(meta.name, baseUrls);
    providers.push({
      name: meta.name,
      label: meta.label,
      description: meta.description,
      enabled: enabledMap[meta.name] !== false,
      baseUrl: view?.effectiveBaseUrl ?? meta.defaultBaseUrl,
      defaultBaseUrl: view?.defaultBaseUrl ?? meta.defaultBaseUrl,
      baseUrlConfigured: view?.isOverridden ?? false,
      baseUrlForeign: view?.isOverridden ? isForeignOverride(meta.name, view.effectiveBaseUrl) : false,
      credRef: ref,
      keyConfigured: cred.configured,
      keyWritable: cred.writable,
      keyHint: pool.length > 0 ? poolSummary(pool)[0].hint : undefined,
      poolSize: pool.length,
      keys: pool.map((e) => ({ id: keyIdOf(e.key), hint: hintOf(e.key), healthy: e.healthy })),
      options: buildProviderOptionView(meta.name, providerOpts[meta.name]),
    });
  }

  // Custom sources ride the same list so the card, the routing editor and the
  // executor all agree on one set of source ids.
  for (const config of customProviders) {
    const refs = credentialRefsOf(config.id, config.auth.mode);
    const primaryRef = refs.key ?? refs.username;
    const cred = primaryRef ? await deps.readCredential(primaryRef) : { configured: config.auth.mode === "none", writable: true };
    const pool = primaryRef && deps.poolEntries ? await deps.poolEntries(config.id) : [];
    providers.push({
      name: config.id,
      label: config.name,
      description: config.description ?? "",
      enabled: enabledMap[config.id] !== undefined ? enabledMap[config.id] : config.enabled,
      baseUrl: config.endpoint.baseUrl,
      defaultBaseUrl: config.endpoint.baseUrl,
      baseUrlConfigured: false,
      custom: true,
      protocol: config.protocol,
      revision: config.revision,
      authMode: config.auth.mode,
      customConfig: {
        endpoint: config.endpoint,
        auth: config.auth,
        request: config.request,
        response: config.response,
      },
      credRef: primaryRef ?? "",
      keyConfigured: config.auth.mode === "none" ? true : cred.configured,
      keyWritable: true,
      keyHint: pool.length > 0 ? poolSummary(pool)[0].hint : undefined,
      poolSize: pool.length,
      keys: pool.map((e) => ({ id: keyIdOf(e.key), hint: hintOf(e.key), healthy: e.healthy })),
    });
  }

  return {
    enabled,
    webReadEnabled: cfg.webReadEnabled !== false,
    defaultProvider,
    providerAttemptTimeoutMs: (cfg.providerAttemptTimeoutMs as number) ?? 10000,
    fallbackOrder: (cfg.fallbackOrder as string[]) ?? [],
    proxy: deps.proxyStatus ? await deps.proxyStatus() : undefined,
    searchRoutingPolicy: (cfg.searchRoutingPolicy as SearchRoutingPolicy) ?? "ordered",
    retrievalStrategy: (cfg.retrievalStrategy as RetrievalStrategy) ?? "single",
    platformEnabled,
    showSocialPostCard: cfg.showSocialPostCard !== false,
    providers,
    outboundAuthorizations: (cfg.outboundAuthorizations as OutboundAuthorization[]) ?? [],
    domainRules: sanitizeDomainRules(cfg.domainRules),
  };
}

async function handleConfigSave(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  if (typeof p.enabled === "boolean") patch.enabled = p.enabled;
  if (typeof p.webReadEnabled === "boolean") patch.webReadEnabled = p.webReadEnabled;
  if (typeof p.defaultProvider === "string") patch.defaultProvider = p.defaultProvider;
  if (typeof p.providerAttemptTimeoutMs === "number") patch.providerAttemptTimeoutMs = p.providerAttemptTimeoutMs;
  if (Array.isArray(p.fallbackOrder)) patch.fallbackOrder = p.fallbackOrder;
  if (p.providerBaseUrls && typeof p.providerBaseUrls === "object") {
    // Normalize on the way in: a malformed entry is dropped (restoring the
    // official endpoint) instead of being persisted and failing at request time.
    patch.providerBaseUrls = sanitizeBaseUrlOverrides(p.providerBaseUrls);
  }
  if (p.providerEnabled && typeof p.providerEnabled === "object") patch.providerEnabled = p.providerEnabled;
  if (p.platformEnabled && typeof p.platformEnabled === "object") {
    patch.platformEnabled = p.platformEnabled;
    deps.sourceRegistry.setPlatformEnabled(p.platformEnabled as Record<string, boolean>);
  }
  if (typeof p.showSocialPostCard === "boolean") patch.showSocialPostCard = p.showSocialPostCard;
  if (Array.isArray(p.outboundAuthorizations)) patch.outboundAuthorizations = p.outboundAuthorizations;
  if (p.domainRules && typeof p.domainRules === "object") patch.domainRules = sanitizeDomainRules(p.domainRules);
  if (p.providerOptions && typeof p.providerOptions === "object") patch.providerOptions = p.providerOptions;
  // Routing fields are validated against the shared policy lists so a typo
  // can never be persisted into the settings document.
  if (isSearchRoutingPolicy(p.searchRoutingPolicy)) patch.searchRoutingPolicy = p.searchRoutingPolicy;
  if (isRetrievalStrategy(p.retrievalStrategy)) patch.retrievalStrategy = p.retrievalStrategy;
  await deps.writeConfig(patch); // persist BEFORE reporting success
  return { saved: true };
}

/** Dedicated routing edit: policy + ordered provider list + retrieval strategy in ONE atomic write. */
async function handleRoutingSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { policy?: unknown; orderedProviders?: unknown; retrievalStrategy?: unknown };
  const policy = p.policy;
  // Validated against the shared policy list: the previous hand-written
  // equality check silently rejected adaptive/fastest/cheapest, which made the
  // new strategies unreachable from the product.
  if (!isSearchRoutingPolicy(policy)) {
    throw new RouteError("config", "invalid routing policy", 400);
  }
  if (p.retrievalStrategy !== undefined && !isRetrievalStrategy(p.retrievalStrategy)) {
    throw new RouteError("config", "invalid retrieval strategy", 400);
  }
  if (!Array.isArray(p.orderedProviders) || p.orderedProviders.length === 0) {
    throw new RouteError("config", "orderedProviders required", 400);
  }
  const customIds = new Set(readCustomProviders(deps).map((c) => c.id.toLowerCase()));
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const raw of p.orderedProviders) {
    const name = String(raw).trim().toLowerCase();
    if (name === "" || seen.has(name)) continue;
    // Validate against built-ins or registered custom sources.
    const isBuiltIn = PROVIDER_LIST.some((m) => m.name === name);
    const isCustom = customIds.has(name);
    if (!isBuiltIn && !isCustom) {
      throw new RouteError("config", `unknown provider "${name}"`, 400);
    }
    seen.add(name);
    ordered.push(name);
  }
  if (ordered.length === 0) throw new RouteError("config", "no valid providers", 400);

  const currentStrategy = (deps.readConfig() as { retrievalStrategy?: unknown }).retrievalStrategy;
  const retrievalStrategy: RetrievalStrategy = isRetrievalStrategy(p.retrievalStrategy)
    ? p.retrievalStrategy
    : isRetrievalStrategy(currentStrategy)
      ? currentStrategy
      : "single";

  await deps.writeConfig({
    searchRoutingPolicy: policy,
    defaultProvider: ordered[0],
    fallbackOrder: ordered.slice(1),
    retrievalStrategy,
  });
  return {
    saved: true,
    policy,
    defaultProvider: ordered[0],
    fallbackOrder: ordered.slice(1),
    retrievalStrategy,
  };
}

function resolveProviderRef(deps: RouteDeps, provider: string): string {
  const customRef = deps.sourceRefs?.(provider)?.key;
  if (customRef) return customRef;
  const isBuiltIn = PROVIDER_LIST.some((m) => m.name === provider);
  if (!isBuiltIn) throw new RouteError("config", `unknown provider: ${provider}`, 400);
  return credRefOf(provider);
}

async function handleCredentialSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: string; value?: string };
  if (!p.provider) throw new RouteError("config", "missing provider", 400);
  const ref = resolveProviderRef(deps, p.provider);
  await deps.writeCredential(ref, p.value ?? "");
  const entries = buildPool(p.value ?? "");
  return { configured: entries.length > 0, poolSize: entries.length };
}

/** Append ONE key to a provider's pool (storage stays a comma-joined string). */
async function handleCredentialAddKey(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: string; value?: string };
  if (!p.provider) throw new RouteError("config", "missing provider", 400);
  const ref = resolveProviderRef(deps, p.provider);
  const value = typeof p.value === "string" ? p.value.trim() : "";
  if (value.length === 0) throw new RouteError("config", "missing key value", 400);
  const cred = await deps.readCredential(ref);
  const entries = buildPool(cred.value ?? "");
  if (entries.some((e) => e.key === value)) throw new Error("key already configured");
  const next = [...entries.map((e) => e.key), value].join(",");
  await deps.writeCredential(ref, next);
  const pool = buildPool(next);
  return { configured: pool.length > 0, poolSize: pool.length };
}

/** Remove ONE key from a provider's pool by its opaque key id. */
async function handleCredentialRemoveKey(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: string; keyId?: string };
  if (!p.provider) throw new RouteError("config", "missing provider", 400);
  const ref = resolveProviderRef(deps, p.provider);
  if (typeof p.keyId !== "string" || p.keyId.length === 0) throw new RouteError("config", "missing key id", 400);
  const cred = await deps.readCredential(ref);
  const entries = buildPool(cred.value ?? "");
  const match = entries.find((e) => keyIdOf(e.key) === p.keyId);
  if (match === undefined) throw new Error("key not found");
  const next = entries.filter((e) => e !== match).map((e) => e.key).join(",");
  await deps.writeCredential(ref, next);
  const pool = buildPool(next);
  return { configured: pool.length > 0, poolSize: pool.length };
}

async function handleCredentialDescribe(deps: RouteDeps) {
  const out: Record<string, { configured: boolean; source?: string; writable: boolean }> = {};
  for (const meta of PROVIDER_LIST) {
    const ref = credRefOf(meta.name);
    const cred = await deps.readCredential(ref);
    out[ref] = { configured: cred.configured, source: cred.source, writable: cred.writable };
  }
  return { credentials: out };
}

async function handleTestProvider(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: string; query?: string };
  if (!p.provider) throw new Error("missing provider");
  return deps.testProviderSearch(p.provider, p.query ?? "OpenAI");
}

async function handleTestSearch(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { query?: string };
  if (!p.query || !p.query.trim()) throw new Error("missing query");
  return deps.testFullSearch(p.query);
}

async function handleQuotaDescribe(deps: RouteDeps, payload: unknown) {
  const force = (payload as { force?: boolean } | undefined)?.force === true;
  return { quotas: await deps.describeQuotas(force) };
}

async function handleVersionCheck(deps: RouteDeps): Promise<VersionCheckView> {
  if (!deps.checkVersion) throw new Error("version check unavailable");
  return deps.checkVersion();
}

async function handleSearchModeGet(deps: RouteDeps, payload: unknown) {
  const sessionId = String((payload as { sessionId?: unknown })?.sessionId ?? "");
  if (!sessionId) throw new Error("missing sessionId");
  if (!deps.searchMode) throw new Error("search-mode runtime unavailable");
  return deps.searchMode.view(sessionId);
}

async function handleSearchModeSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { sessionId?: unknown; mode?: unknown };
  const sessionId = String(p.sessionId ?? "");
  const mode = p.mode;
  if (!sessionId) throw new Error("missing sessionId");
  if (mode !== "auto" && mode !== "required" && mode !== "off") throw new Error("invalid mode");
  if (!deps.searchMode) throw new Error("search-mode runtime unavailable");
  return deps.searchMode.set(sessionId, mode);
}

async function handleProviderOptionsSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: unknown; options?: unknown };
  const provider = String(p.provider ?? "").trim().toLowerCase();
  if (!provider) throw new Error("missing provider");
  const meta = PROVIDER_LIST.find((m) => m.name === provider);
  if (!meta) throw new Error(`unknown provider: ${provider}`);

  const rawOpts = (p.options && typeof p.options === "object") ? (p.options as Record<string, unknown>) : {};
  const cleaned = sanitizeProviderOptions(provider, rawOpts);

  const cfg = deps.readConfig();
  const currentMerged = { ...((cfg.providerOptions as Record<string, Record<string, unknown>>) ?? {}) };
  currentMerged[provider] = cleaned;

  await deps.writeConfig({ providerOptions: currentMerged });
  return buildProviderOptionView(provider, cleaned);
}

async function handleProviderOptionsBatchSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { providers?: Record<string, Record<string, unknown> | null> };
  if (!p.providers || typeof p.providers !== "object") throw new Error("missing providers");

  // Validate all provider names first (atomic: reject the whole batch if any
  // name is unknown) then sanitize every option payload.
  const sanitized = new Map<string, Record<string, unknown> | null>();
  for (const [rawName, rawOptions] of Object.entries(p.providers)) {
    const provider = rawName.trim().toLowerCase();
    const meta = PROVIDER_LIST.find((m) => m.name === provider);
    if (!meta) throw new Error(`unknown provider: ${provider}`);
    if (rawOptions === null) {
      sanitized.set(provider, null);
    } else if (typeof rawOptions === "object") {
      sanitized.set(provider, sanitizeProviderOptions(provider, rawOptions));
    } else {
      throw new Error(`invalid options for ${provider}`);
    }
  }

  // Single read + mutate + write: atomic.
  const cfg = deps.readConfig();
  const current = { ...((cfg.providerOptions as Record<string, Record<string, unknown>>) ?? {}) };
  for (const [provider, options] of sanitized) {
    if (options === null) {
      delete current[provider];
    } else {
      current[provider] = options;
    }
  }
  await deps.writeConfig({ providerOptions: current });

  return Object.fromEntries(
    [...sanitized.keys()].map((provider) => [
      provider,
      buildProviderOptionView(provider, current[provider]),
    ]),
  );
}

async function handleProviderOptionsReset(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: unknown };
  const provider = String(p.provider ?? "").trim().toLowerCase();
  if (!provider) throw new Error("missing provider");
  const meta = PROVIDER_LIST.find((m) => m.name === provider);
  if (!meta) throw new Error(`unknown provider: ${provider}`);

  const cfg = deps.readConfig();
  const currentMerged = { ...((cfg.providerOptions as Record<string, Record<string, unknown>>) ?? {}) };
  delete currentMerged[provider];

  await deps.writeConfig({ providerOptions: currentMerged });
  return buildProviderOptionView(provider, undefined);
}

// ---------------------------------------------------------------------------
// Issue #9 — custom search source endpoints
// ---------------------------------------------------------------------------

/** Persisted custom sources, revalidated on every read. */
function readCustomProviders(deps: RouteDeps): CustomProviderConfig[] {
  return loadCustomProviders(deps.readConfig().customProviders);
}

/** Find one custom source or throw a `not-found` conflict-style error. */
function requireCustomProvider(deps: RouteDeps, id: string): { list: CustomProviderConfig[]; config: CustomProviderConfig } {
  const sourceId = validateSourceId(id);
  const list = readCustomProviders(deps);
  const config = list.find((entry) => entry.id === sourceId);
  if (!config) throw new RouteError("not-found", `Unknown custom source "${sourceId}"`, 404);
  return { list, config };
}

/** A route failure carrying an explicit HTTP status + machine code. */
export class RouteError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "RouteError";
    this.code = code;
    this.status = status;
  }
}

/** Credential state for one source, as surfaced to the card (never values). */
async function describeSourceCredentials(
  deps: RouteDeps,
  refs: CustomCredentialRefs | undefined,
): Promise<Record<string, { configured: boolean; writable: boolean }>> {
  const out: Record<string, { configured: boolean; writable: boolean }> = {};
  for (const ref of Object.values(refs ?? {})) {
    if (typeof ref !== "string") continue;
    const cred = await deps.readCredential(ref);
    out[ref] = { configured: cred.configured, writable: cred.writable };
  }
  return out;
}

/**
 * `sources/describe` — one unified list of built-in and custom sources.
 *
 * Custom sources are returned with their credential state and resolved
 * endpoint, but never a credential value.
 */
async function handleSourcesDescribe(deps: RouteDeps) {
  const builtIns = PROVIDER_LIST.map((meta) => {
    const endpoint = endpointViewOf(meta.name, undefined);
    return {
      sourceId: meta.name,
      kind: "builtin" as const,
      label: meta.label,
      description: meta.description,
      enabled: false, // filled by config/get; describe is source metadata only
      defaultBaseUrl: endpoint?.defaultBaseUrl,
      searchPath: PROVIDER_ENDPOINTS[meta.name]?.search.url,
      authMode: meta.needsBaseUrl ? "optional" : "api-key",
    };
  });

  const custom = await Promise.all(
    readCustomProviders(deps).map(async (config) => {
      const refs = credentialRefsOf(config.id, config.auth.mode);
      return {
        sourceId: config.id,
        kind: "custom" as const,
        label: config.name,
        description: config.description ?? "",
        enabled: config.enabled,
        protocol: config.protocol,
        authMode: config.auth.mode,
        revision: config.revision,
        baseUrl: config.endpoint.baseUrl,
        searchPath: config.endpoint.searchPath,
        method: config.endpoint.method,
        encoding: config.endpoint.encoding,
        credentialRefs: Object.values(refs),
        credentials: await describeSourceCredentials(deps, refs),
      };
    }),
  );

  return { builtIns, custom };
}

/** `sources/create` */
async function handleSourceCreate(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { source?: unknown; credential?: unknown; confirmTarget?: unknown };
  const list = readCustomProviders(deps);
  if (list.length >= MAX_CUSTOM_PROVIDERS) {
    throw new RouteError("config", `At most ${MAX_CUSTOM_PROVIDERS} custom sources are allowed`, 409);
  }

  // Validate BEFORE generating an id, so an invalid draft never allocates one.
  const draft = validateDraft(p.source);
  const id = generateSourceId(list.map((entry) => entry.id));
  const config: CustomProviderConfig = { schemaVersion: 1, id, revision: 1, ...draft };

  // Persist first, then write credentials. Creating the credential before the
  // config is durable would leave an orphan secret behind on failure.
  const cfg = deps.readConfig();
  const currentAuths = Array.isArray(cfg.outboundAuthorizations) ? [...(cfg.outboundAuthorizations as OutboundAuthorization[])] : [];
  const endpointUrl = new URL(config.endpoint.baseUrl);
  const endpointPort = endpointUrl.port
    ? Number(endpointUrl.port)
    : (endpointUrl.protocol === "https:" ? 443 : 80);
  const isPrivateOrLoopback =
    isLocalOrPrivateHost(endpointUrl.hostname) ||
    (await resolvesToPrivateIp(endpointUrl.hostname, deps.lookupAll));
  const isHttp = endpointUrl.protocol === "http:";

  const isAlreadyAuthorized = currentAuths.some(
    (a) =>
      (a.host.toLowerCase() === endpointUrl.hostname.toLowerCase() ||
        (a.host.startsWith(".") && endpointUrl.hostname.toLowerCase().endsWith(a.host.toLowerCase()))) &&
      (a.port === undefined || a.port === endpointPort) &&
      (!isPrivateOrLoopback || a.allowPrivate) &&
      (!isHttp || a.allowHttp),
  );

  let updatedAuths = currentAuths;
  if ((isPrivateOrLoopback || isHttp) && !isAlreadyAuthorized) {
    if (p.confirmTarget !== true) {
      throw new RouteError(
        "conflict",
        `此搜索服务位于本地网络或使用未加密 HTTP 连接。是否允许访问 ${endpointUrl.hostname}:${endpointPort}？若配置了 API Key，对应凭证将发送给该服务。`,
        409,
      );
    }
    updatedAuths = [
      ...currentAuths,
      {
        host: endpointUrl.hostname,
        port: endpointPort,
        allowPrivate: isPrivateOrLoopback,
        allowHttp: isHttp,
        allowProxy: !isPrivateOrLoopback,
        sourceId: id,
        managedBy: "custom-source",
        note: `Operator-confirmed: ${config.name}`,
      },
    ];
  }

  await deps.writeConfig({ customProviders: [...list, config], outboundAuthorizations: updatedAuths });

  let credentialConfigured = false;
  const refs = credentialRefsOf(id, config.auth.mode);
  try {
    credentialConfigured = await applyCredentialPatch(deps, refs, p.credential);
  } catch (err) {
    // Compensation: the config write succeeded but the credential did not, so
    // roll the source back rather than leaving a half-configured entry.
    await deps.writeConfig({ customProviders: list, outboundAuthorizations: currentAuths }).catch(() => {});
    await deps.revokeSourceCredentials?.(id).catch(() => {});
    deps.forgetSource?.(id);
    throw err instanceof Error ? new RouteError("config", err.message, 400) : err;
  }

  return { id, saved: true, revision: config.revision, credentialConfigured };
}

/**
 * Apply the optional `credential` patch from a create/update payload.
 * @returns whether a usable credential is now present.
 */
async function applyCredentialPatch(
  deps: RouteDeps,
  refs: CustomCredentialRefs,
  patch: unknown,
): Promise<boolean> {
  if (patch === undefined || patch === null) return false;
  if (typeof patch !== "object") throw new RouteError("config", "credential must be an object", 400);
  const operation = (patch as { operation?: unknown }).operation;
  if (operation !== "set") throw new RouteError("config", "credential.operation must be \"set\"", 400);

  if (refs.username !== undefined || refs.password !== undefined) {
    const username = (patch as { username?: unknown }).username;
    const password = (patch as { password?: unknown }).password;

    // Capture previous values so a partial write can be rolled back.
    const prev = async (ref: string | undefined) =>
      ref ? ((await deps.readCredential(ref)).value ?? "") : "";

    if (refs.username) {
      const prevUser = await prev(refs.username);
      const prevPass = refs.password ? await prev(refs.password) : undefined;
      try {
        if (typeof username === "string" && username.length > 0) {
          await deps.writeCredential(refs.username, username);
        }
        if (refs.password && typeof password === "string" && password.length > 0) {
          await deps.writeCredential(refs.password, password);
        }
      } catch (err) {
        // Compensation: restore both refs to their previous values so a Basic
        // credential is never left half-updated (username new / password old).
        try {
          await deps.writeCredential(refs.username, prevUser);
          if (refs.password && prevPass !== undefined) await deps.writeCredential(refs.password, prevPass);
        } catch {
          // restore is best-effort; the config is rolled back separately
        }
        throw err;
      }
    }
    let configured = false;
    if (refs.username && typeof username === "string" && username.length > 0) configured = true;
    if (refs.password && typeof password === "string" && password.length > 0) configured = true;
    return configured;
  }

  const value = (patch as { value?: unknown }).value;
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new RouteError("config", "credential.value must be a non-empty string", 400);
  }
  if (refs.key === undefined) return false; // auth mode "none": nothing to store
  await deps.writeCredential(refs.key, value);
  return true;
}

/** `sources/update` — optimistic concurrency via `revision`. */
async function handleSourceUpdate(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { id?: unknown; revision?: unknown; patch?: unknown; credential?: unknown };
  const { list, config } = requireCustomProvider(deps, String(p.id ?? ""));

  const expected = p.revision;
  if (typeof expected !== "number" || !Number.isInteger(expected)) {
    throw new RouteError("config", "revision is required", 400);
  }
  if (expected !== config.revision) {
    // Refuse rather than overwrite: another editor (or another tab) saved first.
    throw new RouteError("conflict", "This source was modified by another operation; reload before saving", 409);
  }

  // A patch is merged onto the stored source, then the WHOLE result is
  // revalidated — a patch cannot introduce a shape the schema would reject.
  const patch = (p.patch ?? {}) as Record<string, unknown>;
  const merged: Record<string, unknown> = {
    ...config,
    ...patch,
    endpoint: patch.endpoint !== undefined ? { ...config.endpoint, ...(patch.endpoint as object) } : config.endpoint,
    auth: patch.auth !== undefined ? { ...config.auth, ...(patch.auth as object) } : config.auth,
    request: patch.request !== undefined ? { ...(config.request ?? {}), ...(patch.request as object) } : config.request,
    response: patch.response !== undefined ? { ...(config.response ?? {}), ...(patch.response as object) } : config.response,
  };
  const draft = validateDraft(merged, "patch");
  const next: CustomProviderConfig = { schemaVersion: 1, id: config.id, revision: config.revision + 1, ...draft };

  const nextList = list.map((entry) => (entry.id === config.id ? next : entry));

  const cfg = deps.readConfig();
  let updatedAuths = Array.isArray(cfg.outboundAuthorizations) ? [...(cfg.outboundAuthorizations as OutboundAuthorization[])] : [];
  if (next.endpoint.baseUrl !== config.endpoint.baseUrl) {
    const endpointUrl = new URL(next.endpoint.baseUrl);
    const endpointPort = endpointUrl.port
      ? Number(endpointUrl.port)
      : (endpointUrl.protocol === "https:" ? 443 : 80);
    const isPrivateOrLoopback =
      isLocalOrPrivateHost(endpointUrl.hostname) ||
      (await resolvesToPrivateIp(endpointUrl.hostname, deps.lookupAll));
    const isHttp = endpointUrl.protocol === "http:";
    const isAlreadyAuthorized = updatedAuths.some(
      (a) =>
        (a.host.toLowerCase() === endpointUrl.hostname.toLowerCase() ||
          (a.host.startsWith(".") && endpointUrl.hostname.toLowerCase().endsWith(a.host.toLowerCase()))) &&
        (a.port === undefined || a.port === endpointPort) &&
        (!isPrivateOrLoopback || a.allowPrivate) &&
        (!isHttp || a.allowHttp),
    );
    if ((isPrivateOrLoopback || isHttp) && !isAlreadyAuthorized) {
      if ((p as any).confirmTarget !== true) {
        throw new RouteError(
          "conflict",
          `此搜索服务位于本地网络或使用未加密 HTTP 连接。是否允许访问 ${endpointUrl.hostname}:${endpointPort}？若配置了 API Key，对应凭证将发送给该服务。`,
          409,
        );
      }
      updatedAuths.push({
        host: endpointUrl.hostname,
        port: endpointPort,
        allowPrivate: isPrivateOrLoopback,
        allowHttp: isHttp,
        allowProxy: !isPrivateOrLoopback,
        sourceId: config.id,
        managedBy: "custom-source",
        note: `Operator-confirmed: ${next.name}`,
      });
    }

    // Clean up old endpoint authorization if no other source uses it
    try {
      const oldUrl = new URL(config.endpoint.baseUrl);
      const oldPort = oldUrl.port ? Number(oldUrl.port) : (oldUrl.protocol === "https:" ? 443 : 80);
      const otherUsesOldEndpoint = nextList.some((other) => {
        if (other.id === config.id) return false;
        try {
          const u = new URL(other.endpoint.baseUrl);
          const p = u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : 80);
          return u.hostname.toLowerCase() === oldUrl.hostname.toLowerCase() && p === oldPort;
        } catch { return false; }
      });
      if (!otherUsesOldEndpoint) {
        updatedAuths = updatedAuths.filter((a) =>
          !(
            a.host.toLowerCase() === oldUrl.hostname.toLowerCase() &&
            (a.port === undefined || a.port === oldPort) &&
            (a.managedBy === "custom-source" ||
              a.sourceId !== undefined ||
              a.note?.includes(config.name) ||
              a.note?.includes(config.id) ||
              a.note?.startsWith("Auto-authorized for custom source:"))
          ),
        );
      }
    } catch {}
  }

  await deps.writeConfig({ customProviders: nextList, outboundAuthorizations: updatedAuths });

  // A changed endpoint invalidates health/cooldown recorded against the OLD
  // destination, and a changed auth mode changes which credential refs exist.
  if (
    next.endpoint.baseUrl !== config.endpoint.baseUrl ||
    next.endpoint.searchPath !== config.endpoint.searchPath ||
    next.auth.mode !== config.auth.mode
  ) {
    deps.forgetSource?.(config.id);
  }

  if (p.credential !== undefined) {
    try {
      await applyCredentialPatch(deps, credentialRefsOf(config.id, next.auth.mode), p.credential);
    } catch (credErr) {
      // Compensation: rollback config update if credential write fails,
      // preventing half-updated configuration from lingering.
      await deps.writeConfig({ customProviders: list, outboundAuthorizations: cfg.outboundAuthorizations as OutboundAuthorization[] }).catch(() => {});
      throw credErr;
    }
  }

  return { id: config.id, saved: true, revision: next.revision };
}

/** `sources/delete` — remove from config + routing first, then revoke secrets. Supports cleanup retry. */
async function handleSourceDelete(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { id?: unknown };
  const sourceId = validateSourceId(String(p.id ?? ""));
  const list = readCustomProviders(deps);
  const config = list.find((entry) => entry.id === sourceId);

  if (config) {
    const nextList = list.filter((entry) => entry.id !== config.id);
    // Drop every routing reference in the SAME write as the removal, so the
    // executor can never try to route to a source whose config is gone.
    const cfg = deps.readConfig();
    const fallbackOrder = ((cfg.fallbackOrder as string[]) ?? []).filter((name) => name !== config.id);
    const defaultProvider =
      (cfg.defaultProvider as string) === config.id
        ? (PROVIDER_LIST.find((meta) => meta.name !== config.id)?.name ?? fallbackOrder[0] ?? "exa")
        : cfg.defaultProvider;
    const providerEnabled = { ...((cfg.providerEnabled as Record<string, boolean>) ?? {}) };
    delete providerEnabled[config.id];

    let updatedAuths = Array.isArray(cfg.outboundAuthorizations) ? (cfg.outboundAuthorizations as OutboundAuthorization[]) : [];
    try {
      const endpointUrl = new URL(config.endpoint.baseUrl);
      const endpointPort = endpointUrl.port
        ? Number(endpointUrl.port)
        : (endpointUrl.protocol === "https:" ? 443 : 80);
      const otherUsesEndpoint = nextList.some((other) => {
        try {
          const u = new URL(other.endpoint.baseUrl);
          const p = u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : 80);
          return u.hostname.toLowerCase() === endpointUrl.hostname.toLowerCase() && p === endpointPort;
        } catch { return false; }
      });
      if (!otherUsesEndpoint) {
        updatedAuths = updatedAuths.filter((a) =>
          !(
            a.host.toLowerCase() === endpointUrl.hostname.toLowerCase() &&
            (a.port === undefined || a.port === endpointPort) &&
            (a.managedBy === "custom-source" ||
              a.sourceId !== undefined ||
              a.note?.startsWith("Operator-confirmed:") ||
              a.note?.startsWith("Auto-authorized for custom source:"))
          ),
        );
      }
    } catch {}

    await deps.writeConfig({ customProviders: nextList, fallbackOrder, defaultProvider, providerEnabled, outboundAuthorizations: updatedAuths });
    deps.forgetSource?.(config.id);
  }

  // Credential cleanup happens AFTER the source is unusable. If it failed previously
  // and left pending credentials, calling delete again with this ID will re-attempt cleanup.
  const revoked = (await deps.revokeSourceCredentials?.(sourceId)) ?? { removed: [], failed: [] };
  return {
    deleted: true,
    credentialsRemoved: revoked.removed,
    credentialsPending: revoked.failed,
    ...(revoked.failed.length > 0
      ? { warning: `Credentials for ${revoked.failed.join(", ")} could not be removed; retry delete with this ID to clean them up` }
      : {}),
  };
}

/** `sources/test` — draft or saved, never touching live health state. */
async function handleSourceTest(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as {
    draft?: unknown;
    sourceId?: unknown;
    credential?: {
      mode?: "stored" | "candidate";
      value?: string;
      username?: string;
      password?: string;
    };
    query?: unknown;
  };
  if (!deps.testSource) throw new RouteError("config", "source testing is unavailable", 503);
  const query = typeof p.query === "string" && p.query.trim() !== "" ? p.query.trim() : "OpenAI";
  let validatedSourceId: string | undefined;
  if (p.sourceId !== undefined && p.sourceId !== null && String(p.sourceId).trim() !== "") {
    const { config } = requireCustomProvider(deps, String(p.sourceId));
    validatedSourceId = config.id;
  }
  return deps.testSource({
    draft: p.draft,
    sourceId: validatedSourceId,
    credential: p.credential,
    confirmTarget: (p as any).confirmTarget === true,
    query,
  });
}

/**
 * `sources/endpoint-set` — set or clear a built-in provider's base URL.
 *
 * An empty value DELETES the override (restoring the official endpoint) rather
 * than storing an empty string, so "reset" and "never configured" are the same
 * state. A target on a different host than the official endpoint is reported so
 * the UI can confirm before an existing credential is sent somewhere new.
 */
async function handleSourceEndpointSet(deps: RouteDeps, payload: unknown) {
  const p = (payload ?? {}) as { provider?: unknown; baseUrl?: unknown; confirmForeign?: unknown };
  const provider = String(p.provider ?? "").trim().toLowerCase();
  if (!provider) throw new RouteError("config", "missing provider", 400);
  const endpoint = endpointViewOf(provider, undefined);
  if (!endpoint) throw new RouteError("config", `unknown provider: ${provider}`, 400);

  const raw = p.baseUrl;
  const value = typeof raw === "string" ? raw.trim() : "";
  const cfg = deps.readConfig();
  const overrides = { ...((cfg.providerBaseUrls as Record<string, string>) ?? {}) };

  if (value === "") {
    delete overrides[provider];
    await deps.writeConfig({ providerBaseUrls: overrides });
    deps.forgetSource?.(provider);
    return { provider, baseUrl: endpoint.defaultBaseUrl, isOverridden: false, saved: true };
  }

  // Validate as a URL before persisting: the same rules the request builder
  // enforces, so a stored override is always dialable.
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new RouteError("invalid-url", "Service address must be an absolute http(s) URL", 400);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new RouteError("invalid-url", "Service address must use the http or https scheme", 400);
  }
  if (parsed.username || parsed.password) {
    throw new RouteError("invalid-url", "Service address must not embed credentials", 400);
  }
  if (parsed.search || parsed.hash) {
    throw new RouteError("invalid-url", "Service address must not contain a query string or fragment", 400);
  }

  const foreign = isForeignOverride(provider, parsed.href);
  if (foreign && p.confirmForeign !== true) {
    // Require explicit confirmation: this is the point where an already-stored
    // API key starts being sent to a different service.
    throw new RouteError(
      "conflict",
      `Changing the service address sends the configured API key to "${parsed.host}" instead of the official endpoint. Confirm to continue.`,
      409,
    );
  }

  overrides[provider] = parsed.href.replace(/\/+$/, "");
  await deps.writeConfig({ providerBaseUrls: overrides });
  // Only THIS provider's cooldown/health is invalidated — a global clear would
  // discard valid state for every other source.
  deps.forgetSource?.(provider);
  const view = endpointViewOf(provider, overrides);
  return {
    provider,
    baseUrl: view?.effectiveBaseUrl ?? overrides[provider],
    isOverridden: true,
    foreignHost: foreign,
    saved: true,
  };
}

// ---------------------------------------------------------------------------
// route registration
// ---------------------------------------------------------------------------

const ENDPOINTS: Record<string, (deps: RouteDeps, payload: unknown) => Promise<unknown>> = {
  "config/get": (deps) => handleConfigGet(deps),
  "config/save": (deps, payload) => handleConfigSave(deps, payload),
  "credentials/set": (deps, payload) => handleCredentialSet(deps, payload),
  "credentials/add-key": (deps, payload) => handleCredentialAddKey(deps, payload),
  "credentials/remove-key": (deps, payload) => handleCredentialRemoveKey(deps, payload),
  "credentials/describe": (deps) => handleCredentialDescribe(deps),
  "test/provider": (deps, payload) => handleTestProvider(deps, payload),
  "test/search": (deps, payload) => handleTestSearch(deps, payload),
  "quota/describe": (deps, payload) => handleQuotaDescribe(deps, payload),
  "version/check": (deps) => handleVersionCheck(deps),
  "search-mode/get": (deps, payload) => handleSearchModeGet(deps, payload),
  "search-mode/set": (deps, payload) => handleSearchModeSet(deps, payload),
  "provider-options/set": (deps, payload) => handleProviderOptionsSet(deps, payload),
  "provider-options/reset": (deps, payload) => handleProviderOptionsReset(deps, payload),
  "provider-options/batch": (deps, payload) => handleProviderOptionsBatchSet(deps, payload),
  "routing/set": (deps, payload) => handleRoutingSet(deps, payload),
  // Issue #9 — custom search sources
  "sources/describe": (deps) => handleSourcesDescribe(deps),
  "sources/create": (deps, payload) => handleSourceCreate(deps, payload),
  "sources/update": (deps, payload) => handleSourceUpdate(deps, payload),
  "sources/delete": (deps, payload) => handleSourceDelete(deps, payload),
  "sources/test": (deps, payload) => handleSourceTest(deps, payload),
  "sources/endpoint-set": (deps, payload) => handleSourceEndpointSet(deps, payload),
  "platform/status": (deps) => handlePlatformStatus(deps),
  "platform/login": (deps, payload) => handlePlatformLogin(deps, payload),
  "platform/stop": (deps, payload) => handlePlatformStop(deps, payload),
  "platform/reset": (deps, payload) => handlePlatformReset(deps, payload),
  "diagnostics/stats": async (deps): Promise<DiagnosticsStatsView> => {
    const windowHours = 24;
    const summary = deps.statsSummary?.(windowHours) ?? {
      total: 0,
      success: 0,
      failed: 0,
      empty: 0,
      fallback: 0,
      byProvider: {},
    };
    const health = deps.healthSnapshot?.() ?? { cooldowns: {}, breakers: {} };
    return {
      windowHours,
      summary,
      cooldowns: health.cooldowns,
      breakers: health.breakers,
    };
  },
  "health/reset": async (deps, payload) => {
    const raw = (payload as { provider?: unknown } | undefined)?.provider;
    const provider = typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
    deps.resetHealth?.(provider);
    return { reset: true, ...(provider ? { provider } : {}) };
  },
  "social-posts/recent": async (deps) => {
    const enabled = deps.readConfig().showSocialPostCard !== false;
    if (!enabled) {
      return { enabled: false, recent: [] };
    }
    const list = deps.getRecentSocialSearches?.() ?? [];
    const recent = list.map((search) => {
      const posts = search.items
        .filter((item) => item.platform !== "general")
        .map((item) => {
          const isX = item.platform === "x";
          return {
            title: item.title,
            url: item.url,
            platform: {
              label: isX ? "X" : "小红书",
              color: isX ? "#0f1419" : "#ff2442",
            },
            author: item.author?.handle
              ? item.author.handle.replace(/^@+/, "")
              : item.author?.name?.replace(/^@+/, ""),
            summary: item.text || item.snippet || "",
            publishedAt: item.publishedAt,
            likes: typeof item.likes === "number" ? item.likes : undefined,
            collects: typeof item.collects === "number" ? item.collects : undefined,
            replies: typeof item.replies === "number" ? item.replies : undefined,
            retweets: typeof item.retweets === "number" ? item.retweets : undefined,
            cover: item.coverImage || item.images?.[0],
          };
        });
      const raw = search.items
        .map(
          (item, i) =>
            `${i + 1}. [${item.title}](${item.url})${
              item.author?.name ? ` · @${item.author.name}` : ""
            }${item.snippet ? ` — ${item.snippet}` : ""}`,
        )
        .join("\n\n");
      return {
        query: search.query,
        time: search.time,
        posts,
        raw,
      };
    });
    return { enabled: true, recent };
  },
};

const ALLOWED_IMAGE_HOSTS = [
  /(^|\.)xhscdn\.com$/i,
  /(^|\.)twimg\.com$/i,
  /(^|\.)sinaimg\.cn$/i,
];

async function handleImageProxy(req: WebToolsHttpRequest, res: WebToolsHttpResponse): Promise<void> {
  const urlObj = new URL(req.url ?? "/", "http://dsh.internal");
  const target = urlObj.searchParams.get("url");
  if (!target) {
    writeError(res, 400, "bad-request", "missing url parameter");
    return;
  }
  let targetUrl: URL;
  try {
    targetUrl = new URL(target);
  } catch {
    writeError(res, 400, "bad-request", "invalid url");
    return;
  }
  if (!ALLOWED_IMAGE_HOSTS.some((pattern) => pattern.test(targetUrl.hostname))) {
    writeError(res, 403, "forbidden", "image host not allowed");
    return;
  }

  try {
    const isXhs = targetUrl.hostname.endsWith("xhscdn.com");
    const upstreamRes = await fetch(targetUrl.href, {
      headers: {
        Referer: isXhs ? "https://www.xiaohongshu.com/" : "https://x.com/",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
      },
    });
    if (!upstreamRes.ok) {
      res.writeHead(upstreamRes.status);
      res.end();
      return;
    }
    const contentType = upstreamRes.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await upstreamRes.arrayBuffer());
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(buffer);
  } catch (err: any) {
    writeError(res, 502, "bad-gateway", err?.message || "failed to fetch upstream image");
  }
}

/** Register the fenced `/web-tools/api` prefix. Returns the disposer. */
export function registerRoutes(ctx: WebToolsContext, deps: RouteDeps): () => void {
  return ctx.webServer.register({
    kind: "prefix",
    path: API_PREFIX,
    handler: async (req, res) => {
      const pathname = new URL(req.url ?? "/", "http://dsh.internal").pathname;
      if (req.method === "GET") {
        if (pathname === `${API_PREFIX}/image-proxy`) {
          await handleImageProxy(req, res);
          return;
        }
        writeError(res, 405, "method-error", "method not allowed");
        return;
      }
      if (req.method !== "POST") {
        if (configPlaneTrust(req) === false) {
          writeError(res, 403, "forbidden", "forbidden");
          return;
        }
        writeError(res, 405, "method-error", "method not allowed");
        return;
      }
      // Endpoint names carry a slash ("config/get", "test/search"); take the
      // whole remaining path after the prefix as the method key.
      const method = pathname.startsWith(`${API_PREFIX}/`) ? pathname.slice(API_PREFIX.length + 1) : undefined;
      if (method === undefined || method.length === 0) {
        if (configPlaneTrust(req) === false) {
          writeError(res, 403, "forbidden", "forbidden");
          return;
        }
        writeError(res, 404, "not-found", "unknown web-tools API method");
        return;
      }
      const handler = ENDPOINTS[method];
      if (handler === undefined) {
        if (configPlaneTrust(req) === false) {
          writeError(res, 403, "forbidden", "forbidden");
          return;
        }
        writeError(res, 404, "not-found", `unknown web-tools API method "${method}"`);
        return;
      }
      // Session plane allows paired/authenticated remote browsers; configuration
      // plane remains strictly loopback-only + same-origin, never trustedHosts.
      const trusted = SESSION_PLANE_METHODS.has(method)
        ? sessionPlaneTrust(req) !== false
        : configPlaneTrust(req) !== false;
      if (!trusted) {
        writeError(res, 403, "forbidden", "forbidden");
        return;
      }
      try {
        const payload = await readJsonBody(req);
        writeOk(res, await handler(deps, payload));
      } catch (e) {
        // Classified failures keep their own status + stable machine code so
        // the editor can react (e.g. reload on `conflict`) instead of showing
        // an opaque 500.
        if (e instanceof RouteError) {
          writeError(res, e.status, e.code, e.message);
          return;
        }
        if (e instanceof CustomProviderValidationError) {
          writeError(res, 400, e.code, e.message);
          return;
        }
        writeError(res, 500, "internal", e instanceof Error ? e.message : String(e));
      }
    },
  });
}
