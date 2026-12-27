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
export declare const MAX_DOMAIN_RULES = 50;
/** Normalize a single user-supplied domain entry (strips scheme, path, port, leading www.). */
export declare function normalizeDomainEntry(raw: string): string | undefined;
/** Parse and validate a list of domains from an array or delimited string. */
export declare function sanitizeDomainList(input: unknown): string[];
/** Sanitize a `{ exclude, prefer }` rules object; `exclude` always beats `prefer`. */
export declare function sanitizeDomainRules(value: unknown): DomainRules;
/** True when `url` resolves to `domain` or any subdomain of `domain`. */
export declare function hostMatchesDomain(url: string, domain: string): boolean;
/**
 * Merge global domain rules into per-query SearchHints.
 * An explicit `site:` in the query always overrides the global blacklist for that domain.
 */
export declare function mergeDomainRulesIntoHints(hints: SearchHints, rules?: DomainRules): SearchHints;
/**
 * Filter excluded domains (unless explicitly included by `site:`) and stably
 * float preferred domains to the front of the result list.
 */
export declare function applyDomainRulesToSources<T extends {
    url: string;
}>(sources: T[], rules?: DomainRules, explicitIncludes?: readonly string[]): T[];
