/**
 * dsh-web-tools — Global domain blacklist / prefer rules (pure, no I/O).
 *
 * Applied both on the way INTO provider adapters (merged with SearchHints so
 * engines natively exclude/boost domains) and on the way OUT of the executor
 * (hard-dropping excluded hosts and stably floating preferred hosts to the top).
 * @module
 */
import type { DomainRules } from "../shared/api-types.ts";
import type { SearchHints } from "./search-hints.ts";

export type { DomainRules };

export const MAX_DOMAIN_RULES = 50;

const HOSTNAME_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

/** Normalize a single user-supplied domain entry (strips scheme, path, port, leading www.). */
export function normalizeDomainEntry(raw: string): string | undefined {
  let value = raw.trim().toLowerCase();
  if (!value) return undefined;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    try {
      value = new URL(value).hostname.toLowerCase();
    } catch {
      return undefined;
    }
  } else {
    value = value.replace(/^\/+/, "").split(/[/?#]/)[0] ?? "";
    value = value.replace(/:\d+$/, "");
  }
  value = value.replace(/^\*\./, "").replace(/^www\./, "").replace(/\.+$/, "");
  if (!HOSTNAME_RE.test(value)) return undefined;
  return value;
}

/** Parse and validate a list of domains from an array or delimited string. */
export function sanitizeDomainList(input: unknown): string[] {
  const rawList: string[] = Array.isArray(input)
    ? input.filter((v): v is string => typeof v === "string")
    : typeof input === "string"
      ? input.split(/[\s,;，；]+/)
      : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of rawList) {
    const normalized = normalizeDomainEntry(item);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
    if (out.length >= MAX_DOMAIN_RULES) break;
  }
  return out;
}

/** Sanitize a `{ exclude, prefer }` rules object; `exclude` always beats `prefer`. */
export function sanitizeDomainRules(value: unknown): DomainRules {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { exclude: [], prefer: [] };
  }
  const obj = value as { exclude?: unknown; prefer?: unknown };
  const exclude = sanitizeDomainList(obj.exclude);
  const excludeSet = new Set(exclude);
  const prefer = sanitizeDomainList(obj.prefer).filter((d) => !excludeSet.has(d));
  return { exclude, prefer };
}

/** True when `url` resolves to `domain` or any subdomain of `domain`. */
export function hostMatchesDomain(url: string, domain: string): boolean {
  const target = normalizeDomainEntry(domain);
  if (!target) return false;
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return host === target || host.endsWith(`.${target}`);
  } catch {
    return false;
  }
}

function listMatchesUrl(url: string, domains: readonly string[]): boolean {
  for (const d of domains) {
    if (hostMatchesDomain(url, d)) return true;
  }
  return false;
}

/**
 * Merge global domain rules into per-query SearchHints.
 * An explicit `site:` in the query always overrides the global blacklist for that domain.
 */
export function mergeDomainRulesIntoHints(hints: SearchHints, rules?: DomainRules): SearchHints {
  if (!rules || (rules.exclude.length === 0 && rules.prefer.length === 0)) {
    return hints;
  }
  const explicitInclude = hints.domains?.include ?? [];
  const explicitExclude = hints.domains?.exclude ?? [];
  const explicitPrefer = hints.domains?.prefer ?? [];

  const includeLower = new Set(explicitInclude.map((d) => d.toLowerCase().replace(/^www\./, "")));
  const excludeOut = [...explicitExclude];
  const excludeSet = new Set(excludeOut.map((d) => d.toLowerCase().replace(/^www\./, "")));
  for (const d of rules.exclude) {
    if (includeLower.has(d) || excludeSet.has(d)) continue;
    excludeOut.push(d);
    excludeSet.add(d);
  }

  const preferOut = [...explicitPrefer];
  const preferSet = new Set(preferOut.map((d) => d.toLowerCase().replace(/^www\./, "")));
  for (const d of rules.prefer) {
    if (excludeSet.has(d) || preferSet.has(d)) continue;
    preferOut.push(d);
    preferSet.add(d);
  }

  return {
    ...hints,
    domains: {
      ...hints.domains,
      ...(explicitInclude.length > 0 ? { include: explicitInclude } : {}),
      ...(excludeOut.length > 0 ? { exclude: excludeOut } : {}),
      ...(preferOut.length > 0 ? { prefer: preferOut } : {}),
    },
  };
}

/**
 * Filter excluded domains (unless explicitly included by `site:`) and stably
 * float preferred domains to the front of the result list.
 */
export function applyDomainRulesToSources<T extends { url: string }>(
  sources: T[],
  rules?: DomainRules,
  explicitIncludes?: readonly string[],
): T[] {
  if (!rules || (rules.exclude.length === 0 && rules.prefer.length === 0) || sources.length === 0) {
    return sources;
  }
  const includes = explicitIncludes ?? [];
  const filtered = rules.exclude.length > 0
    ? sources.filter((s) => {
        if (includes.length > 0 && listMatchesUrl(s.url, includes)) return true;
        return !listMatchesUrl(s.url, rules.exclude);
      })
    : sources;

  if (rules.prefer.length === 0 || filtered.length <= 1) return filtered;

  const preferred: T[] = [];
  const rest: T[] = [];
  for (const s of filtered) {
    if (listMatchesUrl(s.url, rules.prefer)) preferred.push(s);
    else rest.push(s);
  }
  return preferred.length > 0 ? [...preferred, ...rest] : filtered;
}
