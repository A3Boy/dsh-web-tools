/**
 * dsh-web-tools — Host configuration: settings namespace + schema.
 *
 * The config (non-secret knobs) lives in a `dsh-web-tools` settings namespace
 * registered through the settings service, so it persists with the deployment's
 * settings document. API keys are NOT here — they live in the credentials
 * domain (`WEB_TOOLS_*` refs).
 * @module
 */
import z from "@deepseek-ai/schemastery";
import type { WebToolsContext } from "./context-types.ts";
import type { QuotaSnapshot } from "./quota.ts";
import type { KeenableUsageBucket } from "./providers/keenable-usage.ts";
import type { StoredProviderOptions } from "../shared/provider-options.ts";
import type { SearchRoutingPolicy, RetrievalStrategy, DomainRules } from "../shared/api-types.ts";
import type { CustomProviderConfig } from "../shared/custom-provider-types.ts";
import type { OutboundAuthorization } from "./provider-transport.ts";
/** Persistent search routing policy id (shared with the client card). */
export type ToolSearchRoutingPolicy = SearchRoutingPolicy;
/** Persistent retrieval strategy id (shared with the client card). */
export type ToolRetrievalStrategy = RetrievalStrategy;
/** Settings namespace for this plugin. */
export declare const SETTINGS_NS = "dsh-web-tools";
/** Default provider when nothing is configured. Changed from tavily to exa
 *  based on P5 evaluation: Exa achieves 72.2% Top-1, 97.2% Top-3 evidence,
 *  75% official source hit, 0% generic, 0% error across 36 tasks.
 *  This only affects new installs — existing users keep their saved provider. */
export declare const DEFAULT_PROVIDER = "exa";
/**
 * Explicit defaults. The resolved settings type is `WebToolsSettings` (below);
 * `Config` is the schemastery schema annotated the official way
 * (`z<WebToolsSettings>`) so the emitted d.ts references only `schemastery`,
 * never the dsh-private cosmokit copy.
 */
export declare const DEFAULT_SETTINGS: {
    enabled: boolean;
    webReadEnabled: boolean;
    defaultProvider: string;
    providerAttemptTimeoutMs: number;
    fallbackOrder: string[];
    providerBaseUrls: Record<string, string>;
    providerEnabled: Record<string, boolean>;
    platformEnabled: Record<string, boolean>;
    showSocialPostCard: boolean;
    providerOptions: StoredProviderOptions;
    braveQuotaCache: Record<string, QuotaSnapshot>;
    keenableUsageCache: Record<string, KeenableUsageBucket>;
    searchRoutingPolicy: ToolSearchRoutingPolicy;
    retrievalStrategy: ToolRetrievalStrategy;
    sessionKeepAliveHours: number;
    customProviders: CustomProviderConfig[];
    /** Operator-granted outbound destinations for internal gateways / private IPs. */
    outboundAuthorizations: OutboundAuthorization[];
    domainRules: DomainRules;
};
/** Resolved settings shape (explicit interface — portable in emitted d.ts). */
export interface WebToolsSettings {
    enabled: boolean;
    /** Enable the focused page reading (web_read) tool. */
    webReadEnabled?: boolean;
    defaultProvider: string;
    providerAttemptTimeoutMs: number;
    fallbackOrder: string[];
    providerBaseUrls: Record<string, string>;
    providerEnabled: Record<string, boolean>;
    platformEnabled: Record<string, boolean>;
    /** Whether to render the social post recommendation card at the end of replies (display only). */
    showSocialPostCard?: boolean;
    providerOptions: StoredProviderOptions;
    /** Brave per-key quota snapshots captured from search response headers. */
    braveQuotaCache: Record<string, QuotaSnapshot>;
    /** Keenable per-key, per-month credit ledger (from per-call `usage` objects). */
    keenableUsageCache: Record<string, KeenableUsageBucket>;
    /** Search routing policy (see shared api-types). */
    searchRoutingPolicy: ToolSearchRoutingPolicy;
    /** Cross-provider retrieval strategy (see shared api-types). */
    retrievalStrategy: ToolRetrievalStrategy;
    /** Hours between platform session keep-alive visits (0 = disabled). */
    sessionKeepAliveHours: number;
    /** Operator-defined custom search sources (Issue #9). */
    customProviders: CustomProviderConfig[];
    /** Operator-granted outbound destinations for internal gateways / private IPs. */
    outboundAuthorizations?: OutboundAuthorization[];
    /** Global domain blacklist / prefer rules merged into search hints and results. */
    domainRules?: DomainRules;
}
/** The schema object for settings registration (official z<T> annotation). */
export declare const Config: z<WebToolsSettings>;
/** A settings-scope handle: current value + write path. */
export interface ConfigHandle {
    /** Resolve the current effective section (re-read each call → live edits apply). */
    read: () => WebToolsSettings;
    /** Write a partial patch into the namespace; resolves when persisted. */
    write: (patch: Partial<WebToolsSettings>) => Promise<void>;
    /**
     * Called once the settings namespace is registered (ctx.inject callback).
     * Use it for anything that must read persisted settings at boot — the
     * synchronous apply() body runs BEFORE the inject callback, so reading
     * config there would only see the defaults.
     */
    onMounted: (cb: () => void) => void;
}
/**
 * Keep only usable base-URL overrides.
 *
 * A malformed override must never reach an adapter: an entry that is not an
 * absolute http(s) URL is dropped (which restores the official endpoint) rather
 * than being passed down and failing at request time.
 */
export declare function sanitizeBaseUrlOverrides(value: unknown): Record<string, string>;
/**
 * Register the settings namespace; returns a handle for reads (live) and
 * Host-side writes. The browser card writes through the fenced routes, never
 * through settings/mutate (that proxy's whitelist excludes third-party
 * namespaces).
 */
export declare function installConfig(ctx: WebToolsContext, initialConfig?: unknown): ConfigHandle;
