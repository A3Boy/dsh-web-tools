/**
 * dsh-web-tools — browser card: typed fetch client over the plugin's fenced
 * `/web-tools/api` routes.
 *
 * The browser never talks to provider APIs directly and never receives
 * credential values — only configured/writable state and quota snapshots
 * (which contain no secrets).
 * @module
 */

export const API_PREFIX = "/web-tools/api";

/** One wire failure. */
export class WebToolsApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Call one API method; throws WebToolsApiError on failure. */
export async function call<T>(method: string, payload?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_PREFIX}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload ?? {}),
    });
  } catch (e) {
    throw new WebToolsApiError("network", `web-tools API unreachable: ${e instanceof Error ? e.message : String(e)}`);
  }
  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new WebToolsApiError("bad-response", `web-tools API returned non-JSON (HTTP ${res.status})`);
  }
  const body = json as { ok?: boolean; value?: T; error?: { code?: string; message?: string } };
  if (!body.ok || body.value === undefined) {
    throw new WebToolsApiError(body.error?.code ?? "error", body.error?.message ?? "web-tools API error");
  }
  return body.value;
}

// ---------------------------------------------------------------------------
// typed endpoint wrappers (wire types shared with the Host — see shared/api-types)
// ---------------------------------------------------------------------------

import type {
  ConfigView,
  CredentialsView,
  DiagnosticsStatsView,
  QuotaDescribeView,
  SearchMode,
  SearchModeView,
  TestProviderView,
  TestSearchView,
  SearchRoutingPolicy,
  RetrievalStrategy,
  VersionCheckView,
} from "../shared/api-types.ts";
import type {
  BrowserPlatform,
  PlatformStatusResponse,
} from "../shared/platform-types.ts";
import type {
  CustomProviderDraft,
  CustomSourceTestView,
} from "../shared/custom-provider-types.ts";

export type {
  ConfigView,
  CredentialsView,
  DiagnosticsStatsView,
  DomainRules,
  ProviderView,
  QuotaDescribeView,
  QuotaView,
  SearchMode,
  SearchModeView,
  TestProviderView,
  TestSearchView,
  SearchRoutingPolicy,
  RetrievalStrategy,
  VersionCheckView,
} from "../shared/api-types.ts";
export type {
  BrowserPlatform,
  PlatformStatusResponse,
} from "../shared/platform-types.ts";
export type {
  CustomProviderConfig,
  CustomProviderDraft,
  CustomProtocol,
  AuthMode,
  CustomSourceTestView,
  CustomSourceErrorCode,
} from "../shared/custom-provider-types.ts";

export const api = {
  configGet: () => call<ConfigView>("config/get"),
  configSave: (payload: Record<string, unknown>) => call<{ saved: true }>("config/save", payload),
  credentialsDescribe: () => call<CredentialsView>("credentials/describe"),
  credentialsSet: (provider: string, value: string) => call<{ configured: boolean; poolSize: number }>("credentials/set", { provider, value }),
  credentialsAddKey: (provider: string, value: string) => call<{ configured: boolean; poolSize: number }>("credentials/add-key", { provider, value }),
  credentialsRemoveKey: (provider: string, keyId: string) => call<{ configured: boolean; poolSize: number }>("credentials/remove-key", { provider, keyId }),
  testProvider: (provider: string, query?: string) => call<TestProviderView>("test/provider", { provider, query }),
  testSearch: (query: string) => call<TestSearchView>("test/search", { query }),
  quotaDescribe: (force = false) => call<QuotaDescribeView>("quota/describe", { force }),
  versionCheck: () => call<VersionCheckView>("version/check"),
  searchModeGet: (sessionId: string) => call<SearchModeView>("search-mode/get", { sessionId }),
  searchModeSet: (sessionId: string, mode: SearchMode) => call<SearchModeView>("search-mode/set", { sessionId, mode }),
  providerOptionsSet: (provider: string, options: Record<string, unknown>) =>
    call<{ saved: true; options: any }>("provider-options/set", { provider, options }),
  providerOptionsReset: (provider: string) =>
    call<{ reset: true; options: any }>("provider-options/reset", { provider }),
  providerOptionsBatch: (providers: Record<string, Record<string, unknown> | null>) =>
    call<Record<string, any>>("provider-options/batch", { providers }),
  routingSet: (policy: SearchRoutingPolicy, orderedProviders: string[], retrievalStrategy?: RetrievalStrategy) =>
    call<{ saved: true; policy: SearchRoutingPolicy; defaultProvider: string; fallbackOrder: string[]; retrievalStrategy: RetrievalStrategy }>(
      "routing/set",
      { policy, orderedProviders, ...(retrievalStrategy ? { retrievalStrategy } : {}) },
    ),
  platformStatus: () =>
    call<PlatformStatusResponse>("platform/status"),
  platformLogin: (platform: BrowserPlatform) =>
    call<{ status: string }>("platform/login", { platform }),
  platformStop: (platform: BrowserPlatform) =>
    call<{ ok: boolean }>("platform/stop", { platform }),
  platformReset: (platform: BrowserPlatform) =>
    call<{ ok: boolean }>("platform/reset", { platform }),
  sourcesDescribe: () =>
    call<{ builtIns: any[]; custom: any[] }>("sources/describe"),
  sourceCreate: (source: CustomProviderDraft, credential?: unknown, confirmTarget?: boolean) =>
    call<{ id: string; saved: boolean; revision: number; credentialConfigured: boolean }>("sources/create", { source, credential, confirmTarget }),
  sourceUpdate: (id: string, revision: number, patch?: Partial<CustomProviderDraft>, credential?: unknown, confirmTarget?: boolean) =>
    call<{ id: string; saved: boolean; revision: number }>("sources/update", { id, revision, patch, credential, confirmTarget }),
  sourceDelete: (id: string) =>
    call<{ deleted: boolean; credentialsRemoved: string[]; credentialsPending: string[] }>("sources/delete", { id }),
  sourceTest: (payload: {
    draft?: unknown;
    sourceId?: string;
    credential?: {
      mode?: "stored" | "candidate";
      value?: string;
      username?: string;
      password?: string;
    };
    confirmTarget?: boolean;
    query?: string;
  }) => call<CustomSourceTestView>("sources/test", payload),
  sourceEndpointSet: (provider: string, baseUrl: string, confirmForeign?: boolean) =>
    call<{ provider: string; baseUrl: string; isOverridden: boolean; foreignHost?: boolean; saved: boolean }>(
      "sources/endpoint-set",
      { provider, baseUrl, confirmForeign },
    ),
  diagnosticsStats: () => call<DiagnosticsStatsView>("diagnostics/stats"),
  healthReset: (provider?: string) => call<{ reset: true; provider?: string }>("health/reset", provider ? { provider } : {}),
};
