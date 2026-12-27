/**
 * dsh-web-tools — browser card: typed fetch client over the plugin's fenced
 * `/web-tools/api` routes.
 *
 * The browser never talks to provider APIs directly and never receives
 * credential values — only configured/writable state and quota snapshots
 * (which contain no secrets).
 * @module
 */
export declare const API_PREFIX = "/web-tools/api";
/** One wire failure. */
export declare class WebToolsApiError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
/** Call one API method; throws WebToolsApiError on failure. */
export declare function call<T>(method: string, payload?: unknown): Promise<T>;
import type { ConfigView, CredentialsView, DiagnosticsStatsView, QuotaDescribeView, SearchMode, SearchModeView, TestProviderView, TestSearchView, SearchRoutingPolicy, RetrievalStrategy, VersionCheckView } from "../shared/api-types.ts";
import type { BrowserPlatform, PlatformStatusResponse } from "../shared/platform-types.ts";
import type { CustomProviderDraft, CustomSourceTestView } from "../shared/custom-provider-types.ts";
export type { ConfigView, CredentialsView, DiagnosticsStatsView, DomainRules, ProviderView, QuotaDescribeView, QuotaView, SearchMode, SearchModeView, TestProviderView, TestSearchView, SearchRoutingPolicy, RetrievalStrategy, VersionCheckView, } from "../shared/api-types.ts";
export type { BrowserPlatform, PlatformStatusResponse, } from "../shared/platform-types.ts";
export type { CustomProviderConfig, CustomProviderDraft, CustomProtocol, AuthMode, CustomSourceTestView, CustomSourceErrorCode, } from "../shared/custom-provider-types.ts";
export declare const api: {
    configGet: () => Promise<ConfigView>;
    configSave: (payload: Record<string, unknown>) => Promise<{
        saved: true;
    }>;
    credentialsDescribe: () => Promise<CredentialsView>;
    credentialsSet: (provider: string, value: string) => Promise<{
        configured: boolean;
        poolSize: number;
    }>;
    credentialsAddKey: (provider: string, value: string) => Promise<{
        configured: boolean;
        poolSize: number;
    }>;
    credentialsRemoveKey: (provider: string, keyId: string) => Promise<{
        configured: boolean;
        poolSize: number;
    }>;
    testProvider: (provider: string, query?: string) => Promise<TestProviderView>;
    testSearch: (query: string) => Promise<TestSearchView>;
    quotaDescribe: (force?: boolean) => Promise<QuotaDescribeView>;
    versionCheck: () => Promise<VersionCheckView>;
    searchModeGet: (sessionId: string) => Promise<SearchModeView>;
    searchModeSet: (sessionId: string, mode: SearchMode) => Promise<SearchModeView>;
    providerOptionsSet: (provider: string, options: Record<string, unknown>) => Promise<{
        saved: true;
        options: any;
    }>;
    providerOptionsReset: (provider: string) => Promise<{
        reset: true;
        options: any;
    }>;
    providerOptionsBatch: (providers: Record<string, Record<string, unknown> | null>) => Promise<Record<string, any>>;
    routingSet: (policy: SearchRoutingPolicy, orderedProviders: string[], retrievalStrategy?: RetrievalStrategy) => Promise<{
        saved: true;
        policy: SearchRoutingPolicy;
        defaultProvider: string;
        fallbackOrder: string[];
        retrievalStrategy: RetrievalStrategy;
    }>;
    platformStatus: () => Promise<PlatformStatusResponse>;
    platformLogin: (platform: BrowserPlatform) => Promise<{
        status: string;
    }>;
    platformStop: (platform: BrowserPlatform) => Promise<{
        ok: boolean;
    }>;
    platformReset: (platform: BrowserPlatform) => Promise<{
        ok: boolean;
    }>;
    sourcesDescribe: () => Promise<{
        builtIns: any[];
        custom: any[];
    }>;
    sourceCreate: (source: CustomProviderDraft, credential?: unknown, confirmTarget?: boolean) => Promise<{
        id: string;
        saved: boolean;
        revision: number;
        credentialConfigured: boolean;
    }>;
    sourceUpdate: (id: string, revision: number, patch?: Partial<CustomProviderDraft>, credential?: unknown, confirmTarget?: boolean) => Promise<{
        id: string;
        saved: boolean;
        revision: number;
    }>;
    sourceDelete: (id: string) => Promise<{
        deleted: boolean;
        credentialsRemoved: string[];
        credentialsPending: string[];
    }>;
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
    }) => Promise<CustomSourceTestView>;
    sourceEndpointSet: (provider: string, baseUrl: string, confirmForeign?: boolean) => Promise<{
        provider: string;
        baseUrl: string;
        isOverridden: boolean;
        foreignHost?: boolean;
        saved: boolean;
    }>;
    diagnosticsStats: () => Promise<DiagnosticsStatsView>;
    healthReset: (provider?: string) => Promise<{
        reset: true;
        provider?: string;
    }>;
};
