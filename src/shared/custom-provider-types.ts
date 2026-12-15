/**
 * dsh-web-tools — Custom Search Provider contract (Issue #9).
 *
 * A custom provider is a *declarative* description of one JSON search service:
 * how to reach it, how to authenticate, and how to map its response into the
 * normalized `SearchOutcome`. Nothing here is executable — no user-supplied
 * script, expression, or dynamic property access is ever evaluated.
 *
 * Two identifiers are deliberately kept separate:
 *  - `sourceId`  — one configured source instance (`custom_ab12cd34`). Owns its
 *                  credential, key pool, health and routing slot.
 *  - `protocol`  — how to speak to it (`tavily-compatible`, `searxng-json`,
 *                  `generic-json`). Only chooses the request/response codec.
 *
 * Several sources may share a protocol without sharing any runtime state.
 *
 * @module
 */

/** Wire protocol a custom source speaks. */
export type CustomProtocol = "tavily-compatible" | "searxng-json" | "generic-json";

/** How credentials are attached to an outbound request. */
export type AuthMode = "none" | "bearer" | "api-key-header" | "basic";

/** HTTP verb a custom source accepts. */
export type CustomMethod = "GET" | "POST";

/** How request parameters are transported. */
export type CustomEncoding = "query" | "json" | "form";

/** Maximum custom sources persisted in one profile. */
export const MAX_CUSTOM_PROVIDERS = 20;

/** Prefix every host-generated custom source id carries. */
export const CUSTOM_ID_PREFIX = "custom_";

/** Credential refs one custom source may own (see credentialRefsOf). */
export interface CustomCredentialRefs {
  /** Primary key/token ref — present unless auth is `basic` or `none`. */
  key?: string;
  /** Basic-auth username ref. */
  username?: string;
  /** Basic-auth password ref. */
  password?: string;
}

/** Endpoint description. */
export interface CustomEndpointConfig {
  /** Absolute http(s) origin, optionally with a path prefix (e.g. `/v2`). */
  baseUrl: string;
  /** Path relative to `baseUrl`. Must not be an absolute URL. */
  searchPath: string;
  method: CustomMethod;
  encoding: CustomEncoding;
}

/** Authentication description (never contains the secret itself). */
export interface CustomAuthConfig {
  mode: AuthMode;
  /** Header name for `api-key-header`. Required for that mode only. */
  headerName?: string;
}

/** One operator-granted outbound target for intranet gateways and private/HTTP endpoints. */
export interface OutboundAuthorization {
  /** Hostname, IP literal, or `.suffix` for a domain. */
  host: string;
  /** Exact port, or undefined for any port. */
  port?: number;
  /** Allow plain http (default: https only). */
  allowHttp?: boolean;
  /** Allow private/loopback/link-local resolved addresses. */
  allowPrivate?: boolean;
  /** Allow proxied egress for this target. */
  allowProxy?: boolean;
  /** Optional custom source ID that requested or owns this authorization. */
  sourceId?: string;
  /** System marker identifying authorizations created and managed for custom search sources. */
  managedBy?: "custom-source";
  /** Human note shown in diagnostics. */
  note?: string;
}

/** Request-side mapping (generic-json and template overrides). */
export interface CustomRequestConfig {
  /** Field/parameter carrying the query text (used when bodyTemplate/paramsTemplate are omitted). */
  queryField?: string;
  /** Field/parameter carrying the result limit. Omit to not send one. */
  limitField?: string;
  /** Extra static parameters merged into every request. */
  staticParams?: Record<string, string | number | boolean>;
  /** Custom request headers supporting {{apiKey}} placeholders. */
  headers?: Record<string, string>;
  /** Optional nested JSON body template for POST requests supporting {{query}}, {{maxResults}}, {{apiKey}}. */
  bodyTemplate?: Record<string, unknown>;
  /** Optional URL query parameters template supporting {{query}}, {{maxResults}}, {{apiKey}}. */
  paramsTemplate?: Record<string, string>;
}

/** Three distinct user-facing access modes for adding a custom source. */
export type CustomAccessMode = "compatible" | "template" | "custom";

/** Classify a protocol into its primary access mode. */
export function accessModeOf(protocol: CustomProtocol): CustomAccessMode {
  if (protocol === "tavily-compatible") return "compatible";
  if (protocol === "searxng-json") return "template";
  return "custom";
}

/** Response-side mapping: restricted dot paths or numeric indexes. */
export interface CustomResponseConfig {
  /** Path to the result array, e.g. `data.results`. */
  itemsPath: string;
  /** Path to a result's URL, relative to one item. */
  urlPath: string;
  titlePath?: string;
  snippetPath?: string;
  publishedAtPath?: string;
  /** Path to a top-level answer/summary string. */
  answerPath?: string;
}

/** One persisted custom search source. */
export interface CustomProviderConfig {
  /** Schema version for forward migration. */
  schemaVersion: 1;
  /** Host-generated, immutable, never reused. */
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  protocol: CustomProtocol;
  endpoint: CustomEndpointConfig;
  auth: CustomAuthConfig;
  request?: CustomRequestConfig;
  response?: CustomResponseConfig;
  /**
   * Optimistic-concurrency revision. Bumped by the host on every successful
   * update so a stale editor cannot silently overwrite a newer save.
   */
  revision: number;
}

/** The client-supplied half of a create request (no id/revision). */
export type CustomProviderDraft = Omit<CustomProviderConfig, "id" | "revision" | "schemaVersion">;

/** Per-protocol defaults the editor pre-fills and the schema validates against. */
export interface ProtocolDefaults {
  method: CustomMethod;
  encoding: CustomEncoding;
  searchPath: string;
  queryField: string;
  limitField?: string;
  staticParams?: Record<string, string | number | boolean>;
  response: CustomResponseConfig;
}

export const PROTOCOL_DEFAULTS: Record<CustomProtocol, ProtocolDefaults> = {
  "tavily-compatible": {
    method: "POST",
    encoding: "json",
    searchPath: "/search",
    queryField: "query",
    limitField: "max_results",
    response: { itemsPath: "results", urlPath: "url", titlePath: "title", snippetPath: "content", publishedAtPath: "published_date", answerPath: "answer" },
  },
  "searxng-json": {
    method: "GET",
    encoding: "query",
    searchPath: "/search",
    queryField: "q",
    staticParams: { format: "json" },
    response: { itemsPath: "results", urlPath: "url", titlePath: "title", snippetPath: "content", publishedAtPath: "publishedDate", answerPath: "answer" },
  },
  "generic-json": {
    method: "GET",
    encoding: "query",
    searchPath: "/search",
    queryField: "q",
    limitField: "limit",
    response: { itemsPath: "results", urlPath: "url", titlePath: "title", snippetPath: "snippet" },
  },
};

/** Human labels for the protocol picker. */
export const PROTOCOL_LABELS: Record<CustomProtocol, string> = {
  "tavily-compatible": "Tavily Compatible",
  "searxng-json": "SearXNG JSON",
  "generic-json": "Generic JSON",
};

/** Stable, UI-facing error codes for every source-management operation. */
export type CustomSourceErrorCode =
  | "invalid-url"
  | "destination-blocked"
  | "auth"
  | "timeout"
  | "network"
  | "invalid-response"
  | "mapping-error"
  | "config"
  | "conflict"
  | "not-found";

/** Result shape of `sources/test` (draft or saved). */
export interface CustomSourceTestView {
  ok: boolean;
  status?: "connected";
  latencyMs?: number;
  resultCount?: number;
  results?: Array<{ title: string; url: string; snippet?: string }>;
  /** Non-fatal mapping diagnostics (e.g. items dropped for missing URLs). */
  warnings?: string[];
  error?: { code: CustomSourceErrorCode; message: string };
}

/** Pre-configured templates for common search backends and gateways. */
export interface CustomPreset {
  id: string;
  name: string;
  description: string;
  draft: CustomProviderDraft;
}

export const CUSTOM_PRESETS: readonly CustomPreset[] = [
  {
    id: "deepseek-search",
    name: "DeepSeek Web Search API",
    description: "api.deepseek.com /v1/tools/search",
    draft: {
      name: "DeepSeek Web Search",
      enabled: true,
      protocol: "generic-json",
      endpoint: {
        baseUrl: "https://api.deepseek.com/v1",
        searchPath: "/tools/search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "bearer",
      },
      request: {
        bodyTemplate: {
          query: "{{query}}",
          count: "{{maxResults}}",
          need_content: false,
        },
      },
      response: {
        itemsPath: "results",
        urlPath: "url",
        titlePath: "title",
        snippetPath: "summary",
      },
    },
  },
  {
    id: "zhipu-bigmodel",
    name: "智谱 Web Search (BigModel)",
    description: "open.bigmodel.cn /api/paas/v4/web_search",
    draft: {
      name: "智谱 Web Search",
      enabled: true,
      protocol: "generic-json",
      endpoint: {
        baseUrl: "https://open.bigmodel.cn/api/paas/v4",
        searchPath: "/web_search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "bearer",
      },
      request: {
        bodyTemplate: {
          search_query: "{{query}}",
          search_engine: "search_std",
          count: "{{maxResults}}",
        },
      },
      response: {
        itemsPath: "search_result",
        urlPath: "link",
        titlePath: "title",
        snippetPath: "content",
        publishedAtPath: "publish_date",
      },
    },
  },
  {
    id: "bocha",
    name: "博查 Web Search (Bocha)",
    description: "api.bochaai.com /v1/web-search",
    draft: {
      name: "博查 Web Search",
      enabled: true,
      protocol: "generic-json",
      endpoint: {
        baseUrl: "https://api.bochaai.com/v1",
        searchPath: "/web-search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "bearer",
      },
      request: {
        bodyTemplate: {
          query: "{{query}}",
          summary: true,
          count: "{{maxResults}}",
        },
      },
      response: {
        itemsPath: "data.webPages.value",
        urlPath: "url",
        titlePath: "name",
        snippetPath: "summary",
        publishedAtPath: "datePublished",
      },
    },
  },
  {
    id: "serper",
    name: "Serper (Google Search)",
    description: "Google Search API via google.serper.dev",
    draft: {
      name: "Serper (Google)",
      enabled: true,
      protocol: "generic-json",
      endpoint: {
        baseUrl: "https://google.serper.dev",
        searchPath: "/search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "api-key-header",
        headerName: "X-API-KEY",
      },
      request: {
        queryField: "q",
        limitField: "num",
      },
      response: {
        itemsPath: "organic",
        urlPath: "link",
        titlePath: "title",
        snippetPath: "snippet",
        publishedAtPath: "date",
      },
    },
  },
  {
    id: "searxng",
    name: "SearXNG (Meta Search)",
    description: "Self-hosted SearXNG JSON API",
    draft: {
      name: "SearXNG Search",
      enabled: true,
      protocol: "searxng-json",
      endpoint: {
        baseUrl: "http://127.0.0.1:8080",
        searchPath: "/search",
        method: "GET",
        encoding: "query",
      },
      auth: {
        mode: "none",
      },
      request: {
        queryField: "q",
        staticParams: { format: "json" },
      },
      response: {
        itemsPath: "results",
        urlPath: "url",
        titlePath: "title",
        snippetPath: "content",
        publishedAtPath: "publishedDate",
      },
    },
  },
  {
    id: "elasticsearch",
    name: "Elasticsearch / OpenSearch",
    description: "Cluster full-text index via /_search",
    draft: {
      name: "Elasticsearch Index",
      enabled: true,
      protocol: "generic-json",
      endpoint: {
        baseUrl: "http://127.0.0.1:9200",
        searchPath: "/_search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "none",
      },
      request: {
        bodyTemplate: {
          query: {
            multi_match: {
              query: "{{query}}",
              fields: ["title", "content", "text"],
            },
          },
          size: "{{maxResults}}",
        },
      },
      response: {
        itemsPath: "hits.hits",
        urlPath: "_source.url",
        titlePath: "_source.title",
        snippetPath: "_source.content",
      },
    },
  },
  {
    id: "tavily-proxy",
    name: "Tavily Compatible Gateway",
    description: "Self-hosted Tavily-compatible search gateway",
    draft: {
      name: "Tavily Gateway",
      enabled: true,
      protocol: "tavily-compatible",
      endpoint: {
        baseUrl: "http://127.0.0.1:8000",
        searchPath: "/search",
        method: "POST",
        encoding: "json",
      },
      auth: {
        mode: "bearer",
      },
      request: {
        queryField: "query",
        limitField: "max_results",
      },
      response: {
        itemsPath: "results",
        urlPath: "url",
        titlePath: "title",
        snippetPath: "content",
        publishedAtPath: "published_date",
        answerPath: "answer",
      },
    },
  },
];
