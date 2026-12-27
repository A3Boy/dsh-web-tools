window.__ModuleLoader__.load({
	id: "dsh-web-tools",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		_deepseek_ai_dsh_client_ui_primitives = __toESM(_deepseek_ai_dsh_client_ui_primitives, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/compat-icons.ts
		/**
		* dsh-web-tools — UI primitives icon compatibility, pure core (Issue #7).
		*
		* DSH 0.1.7 renamed the product icons from size-suffixed exports
		* (`IconChevronRightOutline14`, `IconSearchOutline16`, …) to stroke-suffixed
		* artwork (`…Regular` / `…Medium`), moving the size into a `size` prop. The old
		* names no longer exist on the primitives module in 0.1.7+, so importing them
		* DIRECTLY breaks twice over:
		*
		*  - at runtime they are `undefined`, and rendering `undefined` is React error
		*    #130 (the whole settings card dies), and
		*  - at type level `tsc` rejects the import whenever the primitives version used
		*    for type resolution is 0.1.7+, which happens as soon as a lockfile resolves
		*    the plugin's own (widened) peer range — independent of runtime.
		*
		* The FIRST attempt at this fix patched the old names onto the primitives
		* namespace. That cannot work: the web shell seeds its module table with a
		* namespace it has already frozen
		* (`Object.freeze(Object.defineProperty({…}, Symbol.toStringTag, …))`) and the
		* loader keeps that very reference
		* (`new Map(Object.entries(options.staticModules))`), so the assignment is a
		* silent no-op in a non-strict bundle. So the names are RESOLVED here instead of
		* written: this module reads the live namespace and never mutates it.
		*
		* This file deliberately imports nothing from the primitives package: the
		* binding lives in `./icons.ts`, so this resolution logic stays unit-testable in
		* plain Node (the primitives package pulls dependencies that only exist inside a
		* running DSH install).
		* @module
		*/
		const ICON_ALIASES = [
			[
				"IconChevronDownOutline14",
				"IconChevronDownOutlineRegular",
				14
			],
			[
				"IconChevronRightOutline14",
				"IconChevronRightOutlineRegular",
				14
			],
			[
				"IconGlobeOutline14",
				"IconGlobeOutlineRegular",
				14
			],
			[
				"IconCloseOutline16",
				"IconCloseOutlineRegular",
				16
			],
			[
				"IconEditOutline16",
				"IconEditOutlineRegular",
				16
			],
			[
				"IconPlusOutline16",
				"IconPlusOutlineRegular",
				16
			],
			[
				"IconRefreshOutline16",
				"IconRefreshOutlineRegular",
				16
			],
			[
				"IconSearchOutline16",
				"IconSearchOutlineRegular",
				16
			],
			[
				"IconSettingsOutline16",
				"IconSettingsOutlineRegular",
				16
			],
			[
				"IconTrashOutline16",
				"IconTrashOutlineRegular",
				16
			],
			[
				"IconLikeOutline16",
				"IconLikeOutlineRegular",
				16
			],
			[
				"IconRefreshOutline14",
				"IconRefreshOutlineRegular",
				14
			],
			[
				"IconRightUpOutline14",
				"IconRightUpOutlineRegular",
				14
			],
			[
				"IconSparkle16",
				"IconSparkleRegular",
				16
			],
			[
				"IconQueueOutline14",
				"IconQueueOutlineRegular",
				14
			],
			[
				"IconShareOutline16",
				"IconShareOutlineRegular",
				16
			]
		];
		/**
		* Renders nothing. Undefined is what makes React throw #130 and take the whole
		* card down; an unrecognised future rename should cost one missing glyph.
		*/
		const NULL_ICON = () => null;
		/** Whether a module export can be rendered as a component. */
		function isComponent(value) {
			return typeof value === "function" || typeof value === "object" && value !== null;
		}
		/**
		* Resolve one icon against a primitives module.
		* @param module - The live primitives namespace (or any object with its exports).
		* @param spec - Legacy name, stroke-suffixed artwork name, and nominal size.
		* @returns A component safe to render on any host version.
		*/
		function resolveIcon(module, spec) {
			const [legacyName, artworkName, nominalSize] = spec;
			if (module) {
				const legacy = module[legacyName];
				if (isComponent(legacy)) return legacy;
				const artwork = module[artworkName];
				if (isComponent(artwork)) return (props) => react.createElement(artwork, {
					size: nominalSize,
					...props
				});
			}
			return NULL_ICON;
		}
		//#endregion
		//#region src/client/icons.ts
		/**
		* dsh-web-tools — the ten product icons this card uses, bound to the platform.
		*
		* The only module that imports `@deepseek-ai/dsh-client-ui-primitives` for
		* icons. It resolves each legacy name against the LIVE namespace (never writing
		* to it — the shell freezes it) and re-exports the result under the size-suffixed
		* name the rest of the tree already used.
		*
		* Kept separate from `./compat-icons.ts` so the resolution logic stays testable
		* in plain Node: importing the primitives package outside a running DSH install
		* drags in dependencies that are not resolvable there.
		* @module
		*/
		const host = _deepseek_ai_dsh_client_ui_primitives;
		const IconChevronDownOutline14 = resolveIcon(host, ICON_ALIASES[0]);
		const IconChevronRightOutline14 = resolveIcon(host, ICON_ALIASES[1]);
		const IconGlobeOutline14 = resolveIcon(host, ICON_ALIASES[2]);
		const IconCloseOutline16 = resolveIcon(host, ICON_ALIASES[3]);
		const IconEditOutline16 = resolveIcon(host, ICON_ALIASES[4]);
		const IconPlusOutline16 = resolveIcon(host, ICON_ALIASES[5]);
		const IconRefreshOutline16 = resolveIcon(host, ICON_ALIASES[6]);
		const IconSearchOutline16 = resolveIcon(host, ICON_ALIASES[7]);
		const IconSettingsOutline16 = resolveIcon(host, ICON_ALIASES[8]);
		const IconTrashOutline16 = resolveIcon(host, ICON_ALIASES[9]);
		const IconLikeOutline16 = resolveIcon(host, ICON_ALIASES[10]);
		const IconRefreshOutline14 = resolveIcon(host, ICON_ALIASES[11]);
		const IconRightUpOutline14 = resolveIcon(host, ICON_ALIASES[12]);
		const IconSparkle16 = resolveIcon(host, ICON_ALIASES[13]);
		const IconQueueOutline14 = resolveIcon(host, ICON_ALIASES[14]);
		resolveIcon(host, ICON_ALIASES[15]);
		//#endregion
		//#region src/client/api.ts
		/**
		* dsh-web-tools — browser card: typed fetch client over the plugin's fenced
		* `/web-tools/api` routes.
		*
		* The browser never talks to provider APIs directly and never receives
		* credential values — only configured/writable state and quota snapshots
		* (which contain no secrets).
		* @module
		*/
		const API_PREFIX = "/web-tools/api";
		/** One wire failure. */
		var WebToolsApiError = class extends Error {
			code;
			constructor(code, message) {
				super(message);
				this.code = code;
			}
		};
		/** Call one API method; throws WebToolsApiError on failure. */
		async function call(method, payload) {
			let res;
			try {
				res = await fetch(`${API_PREFIX}/${method}`, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(payload ?? {})
				});
			} catch (e) {
				throw new WebToolsApiError("network", `web-tools API unreachable: ${e instanceof Error ? e.message : String(e)}`);
			}
			let json;
			try {
				json = await res.json();
			} catch {
				throw new WebToolsApiError("bad-response", `web-tools API returned non-JSON (HTTP ${res.status})`);
			}
			const body = json;
			if (!body.ok || body.value === void 0) throw new WebToolsApiError(body.error?.code ?? "error", body.error?.message ?? "web-tools API error");
			return body.value;
		}
		const api = {
			configGet: () => call("config/get"),
			configSave: (payload) => call("config/save", payload),
			credentialsDescribe: () => call("credentials/describe"),
			credentialsSet: (provider, value) => call("credentials/set", {
				provider,
				value
			}),
			credentialsAddKey: (provider, value) => call("credentials/add-key", {
				provider,
				value
			}),
			credentialsRemoveKey: (provider, keyId) => call("credentials/remove-key", {
				provider,
				keyId
			}),
			testProvider: (provider, query) => call("test/provider", {
				provider,
				query
			}),
			testSearch: (query) => call("test/search", { query }),
			quotaDescribe: (force = false) => call("quota/describe", { force }),
			versionCheck: () => call("version/check"),
			searchModeGet: (sessionId) => call("search-mode/get", { sessionId }),
			searchModeSet: (sessionId, mode) => call("search-mode/set", {
				sessionId,
				mode
			}),
			providerOptionsSet: (provider, options) => call("provider-options/set", {
				provider,
				options
			}),
			providerOptionsReset: (provider) => call("provider-options/reset", { provider }),
			providerOptionsBatch: (providers) => call("provider-options/batch", { providers }),
			routingSet: (policy, orderedProviders, retrievalStrategy) => call("routing/set", {
				policy,
				orderedProviders,
				...retrievalStrategy ? { retrievalStrategy } : {}
			}),
			platformStatus: () => call("platform/status"),
			platformLogin: (platform) => call("platform/login", { platform }),
			platformStop: (platform) => call("platform/stop", { platform }),
			platformReset: (platform) => call("platform/reset", { platform }),
			sourcesDescribe: () => call("sources/describe"),
			sourceCreate: (source, credential, confirmTarget) => call("sources/create", {
				source,
				credential,
				confirmTarget
			}),
			sourceUpdate: (id, revision, patch, credential, confirmTarget) => call("sources/update", {
				id,
				revision,
				patch,
				credential,
				confirmTarget
			}),
			sourceDelete: (id) => call("sources/delete", { id }),
			sourceTest: (payload) => call("sources/test", payload),
			sourceEndpointSet: (provider, baseUrl, confirmForeign) => call("sources/endpoint-set", {
				provider,
				baseUrl,
				confirmForeign
			}),
			diagnosticsStats: () => call("diagnostics/stats"),
			healthReset: (provider) => call("health/reset", provider ? { provider } : {})
		};
		//#endregion
		//#region src/client/platform-polling.ts
		function arePlatformStatusesEqual(a, b) {
			if (a === b) return true;
			if (!a || !b) return false;
			const aPlatforms = a.platforms;
			const bPlatforms = b.platforms;
			if (!aPlatforms || !bPlatforms) return false;
			const aKeys = Object.keys(aPlatforms).sort();
			const bKeys = Object.keys(bPlatforms).sort();
			if (aKeys.length !== bKeys.length) return false;
			for (let i = 0; i < aKeys.length; i++) {
				const key = aKeys[i];
				if (key !== bKeys[i]) return false;
				const pa = aPlatforms[key];
				const pb = bPlatforms[key];
				if (!pa || !pb) return false;
				if (pa.id !== pb.id || pa.enabled !== pb.enabled || pa.runtimeAvailable !== pb.runtimeAvailable || pa.runtimeState !== pb.runtimeState || pa.authenticated !== pb.authenticated || pa.sessionEstablished !== pb.sessionEstablished || pa.account?.handle !== pb.account?.handle || pa.account?.name !== pb.account?.name || pa.lastError !== pb.lastError) return false;
			}
			return true;
		}
		function getPlatformPollIntervalMs(isVisible, currentStatus) {
			if (!isVisible) return 0;
			if (!currentStatus) return 2e3;
			if (Object.values(currentStatus.platforms || {}).some((p) => p.runtimeState === "starting" || p.sessionEstablished && !p.authenticated)) return 2e3;
			return 3e4;
		}
		//#endregion
		//#region src/client/social-post-picker-model.ts
		const PLATFORMS = {
			"xiaohongshu.com": {
				label: "小红书",
				color: "#ff2442"
			},
			"xhslink.com": {
				label: "小红书",
				color: "#ff2442"
			},
			"x.com": {
				label: "X",
				color: "#0f1419"
			},
			"twitter.com": {
				label: "X",
				color: "#0f1419"
			}
		};
		function platformOf(url) {
			try {
				const host = new URL(url).hostname.replace(/^www\.|^mobile\./, "");
				for (const key of Object.keys(PLATFORMS)) if (host === key || host.endsWith("." + key)) return PLATFORMS[key];
			} catch {}
		}
		function compactNumber(raw) {
			if (!raw) return void 0;
			const text = raw.trim().replace(/,/g, "");
			const wan = /^([\d.]+)\s*[万wW]$/.exec(text);
			if (wan) return Math.round(parseFloat(wan[1]) * 1e4);
			const k = /^([\d.]+)\s*[kK]$/.exec(text);
			if (k) return Math.round(parseFloat(k[1]) * 1e3);
			const n = parseInt(text, 10);
			return Number.isFinite(n) ? n : void 0;
		}
		function shortCount(value) {
			if (typeof value !== "number") return void 0;
			if (value >= 1e4) return `${(value / 1e4).toFixed(1).replace(/\.0$/, "")}w`;
			if (value >= 1e3) return `${(value / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
			return String(value);
		}
		/** `昨天` / `3 天前` / `2026-09-18` from a YYYY-MM-DD[THH:mm:ss] stamp. */
		function relativeDate(raw) {
			if (!raw) return void 0;
			const text = String(raw).trim();
			const date = new Date(text.length <= 10 ? `${text}T00:00:00` : text);
			if (Number.isNaN(date.getTime())) return text;
			const days = Math.floor((Date.now() - date.getTime()) / 864e5);
			if (days <= 0) return "今天";
			if (days === 1) return "昨天";
			if (days < 30) return `${days} 天前`;
			return text.slice(0, 10);
		}
		function parseSnippetMetrics(head) {
			const metric = (prefix, legacyEmoji) => {
				const pattern = legacyEmoji ? `(?:${prefix}|${legacyEmoji})\\s*([\\d.,]+\\s*[kKwW万]?)` : `${prefix}\\s*([\\d.,]+\\s*[kKwW万]?)`;
				const match = new RegExp(pattern).exec(head);
				return match ? compactNumber(match[1]) : void 0;
			};
			return {
				author: ((/\[([^\]]+)\]/.exec(head) ?? [])[1] ?? "").replace(/^@+/, "") || void 0,
				likes: metric("likes", "👍"),
				collects: metric("collects", "⭐"),
				retweets: metric("retweets", "🔁"),
				replies: metric("replies", "💬")
			};
		}
		/**
		* Parse search outcome into structured post previews.
		*/
		function parseSearchResult(text, structuredSources) {
			const body = String(text ?? "");
			const covers = [];
			const coverBlock = /Covers[^\n]*:\s*\n([\s\S]*?)(?:\n\s*\n|$)/i.exec(body);
			if (coverBlock) for (const line of coverBlock[1].split("\n")) {
				const found = /^\s*(\d+)\.\s+(\S+)\s*$/.exec(line);
				if (found) covers[Number(found[1]) - 1] = found[2];
			}
			const posts = [];
			if (Array.isArray(structuredSources) && structuredSources.length > 0) {
				for (let i = 0; i < structuredSources.length; i++) {
					const src = structuredSources[i];
					if (!src || typeof src.url !== "string") continue;
					const platform = platformOf(src.url);
					if (!platform) continue;
					let meta = (src.snippet || "").trim();
					let publishedAt = src.publishedAt;
					const dateMatch = /\((\d{4}-\d{2}-\d{2}[^)]*)\)\s*$/.exec(meta);
					if (dateMatch) {
						if (!publishedAt) publishedAt = dateMatch[1];
						meta = meta.slice(0, dateMatch.index).trim();
					}
					const chunks = meta.split(" · ");
					const { author, likes, collects, retweets, replies } = parseSnippetMetrics(chunks[0] ?? "");
					const summary = chunks.slice(1).join(" · ").trim();
					posts.push({
						title: src.title || summary.slice(0, 40) || "无标题帖子",
						url: src.url,
						platform,
						author,
						summary: summary && summary !== src.title ? summary : "",
						publishedAt,
						likes,
						collects,
						retweets,
						replies,
						cover: src.coverImage || covers[i] || covers[posts.length]
					});
				}
				if (posts.length > 0) return {
					posts,
					raw: body
				};
			}
			const sourcesAt = body.indexOf("Sources:");
			if (sourcesAt >= 0) for (const line of body.slice(sourcesAt + 8).split("\n")) {
				const found = /^\s*-\s*\[(.+?)\]\((https?:\/\/[^\s)]+)\)\s*(?:—\s*(.*))?$/.exec(line);
				if (!found) continue;
				const title = found[1].trim();
				const url = found[2];
				const platform = platformOf(url);
				if (!platform) continue;
				let meta = (found[3] ?? "").trim();
				let publishedAt;
				const dateMatch = /\((\d{4}-\d{2}-\d{2}[^)]*)\)\s*$/.exec(meta);
				if (dateMatch) {
					publishedAt = dateMatch[1];
					meta = meta.slice(0, dateMatch.index).trim();
				}
				const chunks = meta.split(" · ");
				const { author, likes, collects, retweets, replies } = parseSnippetMetrics(chunks[0] ?? "");
				const summary = chunks.slice(1).join(" · ").trim();
				posts.push({
					title: title || summary.slice(0, 40) || "无标题帖子",
					url,
					platform,
					author,
					summary: summary && summary !== title ? summary : "",
					publishedAt,
					likes,
					collects,
					retweets,
					replies,
					cover: covers[posts.length]
				});
			}
			return {
				posts,
				raw: body
			};
		}
		let socialPostCardEnabled = void 0;
		const cardEnabledListeners = /* @__PURE__ */ new Set();
		/** Current cached preference (`undefined` until synced from Host). */
		function getSocialPostCardEnabled() {
			return socialPostCardEnabled;
		}
		/** Update the cached display preference and notify all mounted pickers. */
		function setSocialPostCardEnabled(enabled) {
			const next = Boolean(enabled);
			if (socialPostCardEnabled === next) return;
			socialPostCardEnabled = next;
			for (const listener of cardEnabledListeners) listener();
		}
		/** Subscribe to display preference changes; returns unsubscribe function. */
		function subscribeSocialPostCardEnabled(listener) {
			cardEnabledListeners.add(listener);
			return () => {
				cardEnabledListeners.delete(listener);
			};
		}
		/**
		* Decide whether the end-of-turn social post card should render.
		* - Never renders until the Host confirms `enabled === true`.
		* - Always renders local posts from the current turn when enabled.
		* - Suppresses stale API cache on turns that were inspected and ran no web_search.
		*/
		function shouldRenderTurnTailCard(input) {
			if (input.enabled !== true) return false;
			if (input.localPostCount > 0) return true;
			if (input.inspectedTurn && !input.hadWebSearch) return false;
			return input.apiPostCount > 0;
		}
		//#endregion
		//#region src/client/routing-state.ts
		/**
		* Merge a routing write's authoritative result into the current view.
		* @param config - Current view; `null` (still loading) is returned unchanged.
		* @param result - The write response carrying the new order.
		* @returns The next view with the new routing fields applied.
		*/
		function applyRoutingResult(config, result) {
			if (config === null) return config;
			return {
				...config,
				searchRoutingPolicy: result.policy,
				defaultProvider: result.defaultProvider,
				fallbackOrder: result.fallbackOrder,
				retrievalStrategy: result.retrievalStrategy
			};
		}
		/**
		* Project a local ordering intent into the routing fields a write carries.
		*
		* Used to paint the new order the instant the user acts: the DSH settings write
		* edits the profile patch and recomposes, which measures in SECONDS, so waiting
		* for the response makes the control feel dead.
		* @param ordered - The intended order; duplicates are dropped, keeping first.
		* @param policy - The routing policy to persist alongside it.
		* @param retrievalStrategy - The cross-provider retrieval strategy to persist.
		* @returns The routing fields, shaped like the write response.
		*/
		function routingFields(ordered, policy, retrievalStrategy = "single") {
			const next = ordered.filter((name, index) => ordered.indexOf(name) === index);
			return {
				saved: true,
				policy,
				defaultProvider: next[0],
				fallbackOrder: next.slice(1),
				retrievalStrategy
			};
		}
		/**
		* Whether a completed read identified by `seq` may still be applied.
		* @param seq - Sequence number the read received when it started.
		* @param appliedSeq - Sequence number of the newest read already applied.
		* @returns True when no newer read has been applied yet.
		*/
		function shouldApplyRead(seq, appliedSeq) {
			return seq >= appliedSeq;
		}
		/** Create an isolated read sequencer (one per mounted section instance). */
		function createReadSequencer() {
			let started = 0;
			let applied = 0;
			return {
				begin: () => ++started,
				accept(seq) {
					if (!shouldApplyRead(seq, applied)) return false;
					applied = seq;
					return true;
				}
			};
		}
		//#endregion
		//#region src/client/theme.ts
		/**
		* dsh-web-tools — semantic theme tokens.
		*
		* Every color below maps to a DSH `--dsw-alias-*` variable so the page
		* inherits the host theme (light/dark) instead of deciding its own palette.
		* Components reference these constants — never raw hex — so the page cannot
		* drift from the DSH design language.
		* @module
		*/
		/** Text hierarchy. */
		const text = {
			primary: "var(--dsw-alias-label-primary)",
			secondary: "var(--dsw-alias-label-secondary)",
			tertiary: "var(--dsw-alias-label-tertiary)"
		};
		/** Surfaces & borders. */
		const surface = {
			bg: "var(--dsw-alias-bg-base)",
			layer1: "var(--dsw-alias-bg-layer-1)",
			layer2: "var(--dsw-alias-bg-layer-2)",
			border: "var(--dsw-alias-border-l2)",
			borderStrong: "var(--dsw-alias-border-l3)",
			hover: "var(--dsw-alias-interactive-bg-hover)",
			active: "var(--dsw-alias-interactive-bg-active)",
			hoverDanger: "var(--dsw-alias-interactive-bg-hover-danger)"
		};
		/** Semantic state colors. */
		const state = {
			success: "var(--dsw-alias-state-success-primary)",
			warning: "var(--dsw-alias-state-warn-primary)",
			warnLabel: "var(--dsw-alias-state-warn-label)",
			danger: "var(--dsw-alias-state-error-primary)",
			business: "var(--dsw-alias-state-business-primary)"
		};
		/** Buttons. */
		const button = {
			primaryFill: "var(--dsw-alias-button-primary-fill)",
			primaryText: "var(--dsw-alias-label-primary-foreground)",
			primaryHover: "var(--dsw-alias-button-primary-hover)",
			ghostActive: "var(--dsw-alias-button-ghost-active-fill)"
		};
		//#endregion
		//#region src/client/logic.ts
		/**
		* Translate one key from a locale dictionary with cross-locale fallback
		* ({name} placeholder substitution). Returns undefined when neither dict has
		* the key — the caller falls back to the DSH-bound translator.
		*/
		function translateDict(dict, fallback, key, params) {
			const raw = dict[key] ?? fallback[key];
			if (raw === void 0) return void 0;
			if (!params) return raw;
			return raw.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match);
		}
		/**
		* Status override from a connection-test result. A test that failed is NOT
		* automatically an auth error — `fetch failed` is usually a network problem.
		* Only an explicit auth/rate-limit classification overrides the static guess.
		* @returns the override status, or undefined when the test does not change it.
		*/
		function testOutcomeStatus(testResult) {
			if (!testResult || testResult.ok) return void 0;
			const code = testResult.error?.code ?? "";
			if (code === "auth" || code === "401" || code === "403") return "auth-error";
			if (code === "rate-limit" || code === "quota" || code === "429") return "rate-limited";
			return "unreachable";
		}
		function providerStatusOf(p, quota, inOrder = true) {
			if (p.enabled === false) return "disabled";
			if (!inOrder) return "not-in-order";
			if (!(p.name === "searxng" ? p.baseUrlConfigured === true : p.keyConfigured)) return "not-configured";
			const note = (quota?.note ?? "").toLowerCase();
			if (note.includes("auth") || note.includes("401") || note.includes("403") || note.includes("invalid key")) return "auth-error";
			if (quota?.remaining === 0 && quota?.limit !== void 0 && quota?.limit > 0) return "rate-limited";
			if (note.includes("429") || note.includes("rate limit exceeded") || note.includes("quota exceeded")) return "rate-limited";
			return "ready";
		}
		function quotaDisplayKind(q) {
			if (!q) return "unavailable";
			if (q.source === "self_hosted") return "self_hosted";
			if (!q.supported) return "unavailable";
			if (q.limit !== void 0 && q.limit === 0 && q.remaining === void 0) return "unlimited";
			if (q.source === "local_estimate") return "observed_usage";
			if (q.source === "response_header") return "rate_limit";
			if (q.unit === "usd_cents") return "balance";
			if (q.unit === "credits" || q.unit === "requests" || q.unit === "tokens") {
				if (q.remaining !== void 0 && q.limit !== void 0 && q.limit > 0) return "remaining_of_limit";
				if (q.remaining !== void 0) return "rate_limit";
			}
			return "unavailable";
		}
		/**
		* Remaining-fraction for a progress bar, or undefined when a percentage
		* cannot honestly be computed. Bars are drawn ONLY for countable
		* remaining_of_limit snapshots AND only when remaining ≤ limit — a
		* remaining > limit (e.g. Firecrawl 1,166 / 1,000 plan credits) never gets a
		* fabricated >100% bar.
		* @returns fraction 0..1, or undefined when no bar should be drawn.
		*/
		function quotaFraction(q) {
			if (quotaDisplayKind(q) !== "remaining_of_limit") return void 0;
			const remaining = q?.remaining;
			const limit = q?.limit;
			if (remaining === void 0 || limit === void 0 || limit <= 0) return void 0;
			if (remaining > limit) return void 0;
			return Math.min(1, Math.max(0, remaining / limit));
		}
		/** Bar color tier: ok (neutral, ≥20%), warn (5–20%), danger (<5%). */
		function quotaTier(fraction) {
			if (fraction === void 0) return "ok";
			if (fraction < .05) return "danger";
			if (fraction < .2) return "warn";
			return "ok";
		}
		/** Human-readable attempt outcome (from Host `attempts[].outcome`). */
		function outcomeLabel(t, outcome) {
			if (outcome === "success") return t("successOutcome");
			if (outcome === "empty") return t("emptyOutcome");
			if (outcome === "cancelled") return t("cancelledOutcome");
			if (outcome.startsWith("failed:")) {
				const code = outcome.slice(7);
				switch (code) {
					case "auth": return t("authOutcome");
					case "rate-limit": return t("rateLimitedOutcome");
					case "quota": return t("rateLimitedOutcome");
					case "timeout": return t("timeoutOutcome");
					case "network": return t("networkOutcome");
					case "server": return t("serverOutcome");
					case "aborted": return t("abortedOutcome");
					case "config": return t("configOutcome");
					case "bad-request": return t("badRequestOutcome");
					case "invalid-response": return t("invalidResponseOutcome");
					default: return code;
				}
			}
			if (outcome.startsWith("skipped-")) switch (outcome) {
				case "skipped-no-keys": return t("skippedNoKeysOutcome");
				case "skipped-no-healthy-keys": return t("skippedNoHealthyKeysOutcome");
				case "skipped-cooldown": return t("skippedCooldownOutcome");
				case "skipped-no-adapter": return t("skippedNoAdapterOutcome");
				case "skipped-disabled": return t("skippedDisabledOutcome");
				default: return t("unknownOutcome");
			}
			return t("unknownOutcome");
		}
		//#endregion
		//#region src/client/ui/styles.ts
		/**
		* dsh-web-tools — unified V6 styles and CSS adoption.
		*
		* All styles inherit DSH `--dsw-alias-*` theme tokens. This module injects a
		* single, stable `<style>` tag into document.head so the client plugin
		* maintains exact V6 pixel specs without polluting JSX with inline styles.
		* @module
		*/
		const STYLE_ID$1 = "dsh-web-tools-v6-styles";
		const CSS$2 = `
/* ==========================================================================
   dsh-web-tools V6 Unified Stylesheet
   ========================================================================== */

/* Modal Geometry & Layout */
.dswt-modal-dialog {
  width: 680px !important;
  max-height: min(780px, calc(100vh - 40px)) !important;
  display: flex !important;
  flex-direction: column !important;
  padding: 28px 32px 32px !important;
  box-sizing: border-box !important;
  overflow-y: auto !important;
  overscroll-behavior: contain !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
@media (max-width: 760px) {
  .dswt-modal-dialog {
    width: calc(100vw - 24px) !important;
    padding: 24px 20px !important;
  }
}

/* Modal Body Spacing */
.dswt-modal-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Provider Header */
.dswt-provider-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 2px;
}
.dswt-provider-identity {
  display: flex;
  align-items: center;
  gap: 14px;
}
.dswt-provider-logo {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  flex-shrink: 0;
  object-fit: contain;
}
.dswt-provider-title-stack {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.dswt-provider-name {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 26px;
  color: var(--dsw-alias-label-primary);
}
.dswt-provider-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dswt-provider-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 4px;
}
.dswt-modal-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  padding: 0;
  margin-left: 2px;
  transition: color .15s ease, background-color .15s ease;
  outline: none;
}
.dswt-modal-close-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}

/* SettingsGroup */
.dswt-group-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dswt-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2px;
}
.dswt-group-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary);
  text-transform: none;
  letter-spacing: normal;
}
.dswt-group-card {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  overflow: hidden;
  box-sizing: border-box;
}
.dswt-search-card-inner {
  padding: 18px 20px 20px;
}

/* Release update notice */
.dswt-update-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1));
}
.dswt-update-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dswt-update-copy strong {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
}
.dswt-update-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  color: var(--dsw-alias-brand-primary);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
}
.dswt-update-link:hover {
  text-decoration: underline;
}
@media (max-width: 520px) {
  .dswt-update-banner { align-items: flex-start; flex-direction: column; gap: 8px; }
}

/* Group Dividers */
.dswt-group-dividers-inset > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-inset > div > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-inset > * + * .dswt-settings-row:first-child::after,
.dswt-group-dividers-inset > * + .dswt-settings-row::after,
.dswt-group-dividers-full > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-full > div > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-full > * + * .dswt-settings-row:first-child::after,
.dswt-group-dividers-full > * + .dswt-settings-row::after {
  content: "";
  position: absolute;
  top: 0;
  height: 1px;
  background: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  pointer-events: none;
}
.dswt-group-dividers-inset > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-inset > div > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-inset > * + * .dswt-settings-row:first-child::after,
.dswt-group-dividers-inset > * + .dswt-settings-row::after {
  left: 48px;
  right: 0;
}
.dswt-group-dividers-full > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-full > div > .dswt-settings-row + .dswt-settings-row::after,
.dswt-group-dividers-full > * + * .dswt-settings-row:first-child::after,
.dswt-group-dividers-full > * + .dswt-settings-row::after {
  left: 0;
  right: 0;
}

/* SettingsRow */
.dswt-settings-row {
  width: 100%;
  box-sizing: border-box;
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  min-height: 52px;
  background: transparent;
  cursor: default;
  outline: none;
  transition: background-color .12s ease;
  border: none;
  margin: 0;
  text-align: left;
  font-family: inherit;
  color: inherit;
  text-decoration: none !important;
}
a.dswt-settings-row,
a.dswt-settings-row:hover,
a.dswt-settings-row:active,
a.dswt-settings-row:focus {
  text-decoration: none !important;
  color: inherit;
}
.dswt-settings-row.clickable {
  cursor: pointer;
}
.dswt-settings-row.clickable:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dswt-settings-row.clickable:active {
  background: var(--dsw-alias-interactive-bg-active);
}
.dswt-settings-row.clickable:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4f8cff);
  outline-offset: -2px;
}
.dswt-settings-row:disabled,
.dswt-settings-row[aria-disabled="true"] {
  opacity: 0.6;
}
.dswt-settings-row:disabled {
  cursor: not-allowed;
}
.dswt-row-icon {
  display: inline-flex;
  align-items: center;
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dswt-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dswt-row-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}
.dswt-row-subtitle {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dswt-row-trailing {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  /* Shrinkable: a rigid trailing slot overflows a narrow card, and the card's
     overflow:hidden then CLIPS the action buttons out of view (unreachable
     click targets). The flexible child (status/meta text) truncates instead. */
  flex: 0 1 auto;
  min-width: 0;
}
/* Controls keep their intrinsic size so they never collapse or clip away. */
.dswt-row-trailing > button {
  flex: none;
}
.dswt-row-chevron {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-label-tertiary);
  flex: none;
}

/* SegmentedControl */
.dswt-segmented-track {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 2px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2, #f3f4f6);
  border: 1px solid var(--dsw-alias-border-l3);
  box-sizing: border-box;
  max-width: 100%;
  overflow-x: auto;
}
.dswt-segmented-track-sm {
  height: 30px;
  border-radius: 8px;
}
.dswt-segmented-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 12px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  font-weight: 400;
  font-family: inherit;
  cursor: pointer;
  box-shadow: none;
  transition: background-color .15s ease, color .15s ease, box-shadow .15s ease;
  white-space: nowrap;
  outline: none;
}
.dswt-segmented-btn-sm {
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
}
.dswt-segmented-btn.selected {
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  font-weight: 500;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04);
}
.dswt-segmented-btn:hover:not(.selected):not(:disabled) {
  color: var(--dsw-alias-label-primary);
}
.dswt-segmented-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe);
  outline-offset: 1px;
  z-index: 1;
}
.dswt-segmented-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* Preferences & Advanced Sub-surface */
.dswt-pref-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dswt-pref-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dswt-pref-desc {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  min-height: 18px;
}
.dswt-advanced-disclosure {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 0;
}
.dswt-advanced-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  font-size: 13px;
  font-weight: 500;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  font-family: inherit;
  transition: color .15s ease;
}
.dswt-advanced-btn:hover {
  color: var(--dsw-alias-label-primary);
}
.dswt-advanced-surface {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l2);
  box-sizing: border-box;
}

/* Input / Dropdown / Key items in Modal */
.dswt-input-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.dswt-input-num {
  height: 32px;
  width: 72px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  text-align: center;
  box-sizing: border-box;
  outline: none;
}
.dswt-dropdown-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
}

/* ==========================================================================
   Strategy & Order Edit Mode
   ========================================================================== */
.dswt-strategy-section {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dswt-strategy-section + .dswt-strategy-section {
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.dswt-strategy-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dswt-policy-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.dswt-policy-tile {
  height: 36px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  outline: none;
  transition: border-color .15s ease, background-color .15s ease, color .15s ease;
}
.dswt-policy-tile:hover:not(.selected) {
  border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dswt-policy-tile:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dswt-policy-tile.selected {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-brand-primary);
  font-weight: 600;
}
.dswt-strategy-hint {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-label-tertiary);
}
.dswt-drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: 4px;
  color: var(--dsw-alias-label-tertiary);
  cursor: grab;
  transition: color .15s ease, background-color .15s ease;
}
.dswt-drag-handle:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dswt-drag-handle:active {
  cursor: grabbing;
}
.dswt-rank-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex: none;
}
.dswt-remove-chain-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  outline: none;
  transition: border-color .15s ease, background-color .15s ease, color .15s ease;
}
.dswt-remove-chain-btn:hover,
.dswt-remove-chain-btn:focus-visible {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  background: var(--dsw-alias-interactive-bg-hover-danger);
  color: var(--dsw-alias-state-error-primary);
}
.dswt-provider-drop-over {
  background: var(--dsw-alias-interactive-bg-hover);
  box-shadow: inset 0 2px 0 var(--dsw-alias-brand-primary);
}

/* ==========================================================================
   Custom Provider Editor Modal
   ========================================================================== */
.dswt-modal-dialog.dswt-custom-editor-modal {
  padding: 0 !important;
  overflow: hidden !important;
  max-height: min(820px, calc(100vh - 36px)) !important;
}
.dswt-editor-shell {
  display: flex;
  flex-direction: column;
  max-height: inherit;
  min-height: 0;
  width: 100%;
}
.dswt-editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 24px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  flex: none;
}
.dswt-editor-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overscroll-behavior: contain;
}
.dswt-editor-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px 18px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  flex: none;
}
.dswt-preset-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dswt-preset-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  cursor: pointer;
  outline: none;
  transition: border-color .15s ease, background-color .15s ease, color .15s ease;
}
.dswt-preset-chip:hover {
  border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dswt-preset-chip.active {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-brand-primary);
  font-weight: 600;
}
.dswt-field-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l2);
}
.dswt-field-label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
  margin-bottom: 5px;
}
.dswt-field-input,
.dswt-field-select {
  width: 100%;
  height: 36px;
  box-sizing: border-box;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color .15s ease, box-shadow .15s ease, background-color .15s ease;
}
.dswt-field-select {
  cursor: pointer;
}
.dswt-field-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-family: var(--ds-font-family-code, ui-monospace, Menlo, Consolas, monospace);
  font-size: 12px;
  line-height: 1.5;
  resize: vertical;
  outline: none;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dswt-field-input:hover,
.dswt-field-select:hover,
.dswt-field-textarea:hover {
  border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
}
.dswt-field-input:focus,
.dswt-field-select:focus,
.dswt-field-textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.dswt-disclosure-card {
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1);
}
.dswt-disclosure-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: none;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  outline: none;
  transition: background-color .15s ease;
}
.dswt-disclosure-trigger:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dswt-disclosure-body {
  padding: 14px 16px 16px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.dswt-secondary-btn {
  padding: 5px 11px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  outline: none;
  transition: background-color .15s ease, border-color .15s ease;
}
.dswt-secondary-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
}
.dswt-icon-btn {
  width: 34px;
  height: 36px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  outline: none;
  transition: background-color .15s ease, border-color .15s ease, color .15s ease;
}
.dswt-icon-btn:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  background: var(--dsw-alias-interactive-bg-hover-danger);
  color: var(--dsw-alias-state-error-primary);
}
.dswt-test-result {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dswt-test-result.ok {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent);
}
.dswt-test-result.err {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
}

/* ==========================================================================
   Diagnostics 24h Health & Domain Rules
   ========================================================================== */
.dswt-stats-summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.dswt-stat-tile {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l2);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dswt-stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}
.dswt-stat-label {
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary);
}
.dswt-health-table {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.dswt-health-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dswt-health-row + .dswt-health-row {
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.dswt-health-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}
.dswt-health-badge.ok {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
}
.dswt-health-badge.warn {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}
.dswt-health-badge.err {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
}

/* Mobile & narrow-pane responsive rules (DSH 0.2.2 / 0.3.0 Web & Mobile UI) */
@media (max-width: 640px) {
  .dswt-provider-header {
    flex-wrap: wrap;
    gap: 10px;
  }
  .dswt-provider-actions {
    flex-wrap: wrap;
    width: 100%;
    justify-content: flex-end;
  }
  .dswt-group-header {
    flex-wrap: wrap;
    gap: 6px;
  }
  .dswt-settings-row {
    flex-wrap: wrap;
    gap: 8px 12px;
  }
  .dswt-row-trailing {
    flex-wrap: wrap;
    max-width: 100%;
  }
  .dswt-input-row {
    flex-wrap: wrap;
    gap: 8px;
  }
  .dswt-search-card-inner {
    padding: 14px;
  }
  .dswt-editor-header,
  .dswt-editor-scroll,
  .dswt-editor-footer {
    padding-left: 16px;
    padding-right: 16px;
  }
}
@media (max-width: 480px) {
  .dswt-policy-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
`;
		/** Inject the stylesheet once (idempotent, HMR-safe). */
		function adoptWebToolsStyles() {
			if (typeof document === "undefined") return;
			const existing = document.getElementById(STYLE_ID$1);
			if (existing !== null) {
				existing.textContent = CSS$2;
				return;
			}
			const style = document.createElement("style");
			style.id = STYLE_ID$1;
			style.textContent = CSS$2;
			document.head.appendChild(style);
		}
		//#endregion
		//#region src/client/ui/SegmentedControl.tsx
		/**
		* dsh-web-tools — SegmentedControl: modern unified container with visible track and elevated selected tab.
		* @module
		*/
		function SegmentedControl(props) {
			adoptWebToolsStyles();
			const { options, value, onChange, disabled, size = "md", style } = props;
			const isSm = size === "sm";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "radiogroup",
				className: `dswt-segmented-track ${isSm ? "dswt-segmented-track-sm" : ""}`,
				style,
				children: options.map((opt) => {
					const selected = opt.value === value;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "radio",
						"aria-checked": selected,
						disabled,
						title: opt.title,
						onClick: () => onChange(opt.value),
						className: `dswt-segmented-btn ${isSm ? "dswt-segmented-btn-sm" : ""} ${selected ? "selected" : ""}`,
						style: { flex: style?.width === "100%" ? 1 : "none" },
						children: opt.label
					}, opt.value);
				})
			});
		}
		//#endregion
		//#region src/client/provider-preferences/contracts.ts
		/** Parallel primary UI modes (stable, always available). */
		const PARALLEL_PRIMARY_MODES = ["advanced", "basic"];
		/** Parallel experimental modes (compatible but not primary). */
		const PARALLEL_EXPERIMENTAL_MODES = ["fast", "turbo"];
		[...PARALLEL_PRIMARY_MODES, ...PARALLEL_EXPERIMENTAL_MODES];
		/** Whether chunks_per_source should be shown for a given Tavily depth and autoParams state. */
		function tavilyChunksVisible(depth, autoParams) {
			return depth === "advanced" && !autoParams;
		}
		/** Exa search type options. */
		const EXA_SEARCH_TYPE_OPTIONS = [
			"auto",
			"fast",
			"instant",
			"deep-lite",
			"deep",
			"deep-reasoning"
		];
		/** Map an Exa mode to its SIMPLE (primary) UI bucket. */
		function exaPrimaryMode(mode) {
			if (mode === "auto") return "auto";
			if (mode === "fast" || mode === "instant") return "fast";
			return "deep";
		}
		/**
		* Lossless primary-mode guard: clicking "深入" must never overwrite an
		* existing precise deep variant (deep-lite / deep / deep-reasoning) with
		* plain "deep". The precise value is only changeable in the native picker.
		*/
		function exaPrimaryApplyable(v, currentMode) {
			if (v === "deep" && currentMode.startsWith("deep")) return false;
			return true;
		}
		/** Providers that have configurable search / fetch preferences in the UI. */
		const PROVIDERS_WITH_PREFERENCES = /* @__PURE__ */ new Set([
			"exa",
			"tavily",
			"brave",
			"you",
			"firecrawl",
			"parallel",
			"jina"
		]);
		function hasProviderPreferences(providerName) {
			return providerName ? PROVIDERS_WITH_PREFERENCES.has(providerName) : false;
		}
		//#endregion
		//#region src/client/provider-preferences/ProviderPreferencesSection.tsx
		/**
		* dsh-web-tools — P4 Search Preferences (ProviderPreferencesSection).
		*
		* Modern single-select preference UI replacing the old white <select> form.
		*
		* Wire contract unchanged: draft holds raw provider-native overrides; save
		* posts them to provider-options/set, reset deletes the override.
		* @module
		*/
		/** Modern Setting row input field with optional trailing addon/unit. */
		function SettingInputRow(props) {
			const { label, hint, value, unit, placeholder, onChange } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dswt-input-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 2
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dswt-pref-label",
						children: label
					}), hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 12,
							color: text.tertiary
						},
						children: hint
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6,
						flex: "none"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "number",
						value,
						placeholder,
						onChange: (e) => onChange(e.target.value),
						className: "dswt-input-num"
					}), unit && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 13,
							color: text.secondary
						},
						children: unit
					})]
				})]
			});
		}
		/** Dropdown menu trigger for selecting expert options (>4 items). */
		function DropdownSelect(props) {
			const { label, valueLabel, items, onSelect } = props;
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dswt-input-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dswt-pref-label",
					children: label
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
					open,
					onClose: () => setOpen(false),
					items,
					onSelect: (id) => {
						onSelect(id);
						setOpen(false);
					},
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setOpen(!open),
						className: "dswt-dropdown-btn",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: valueLabel }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								display: "inline-flex",
								color: text.tertiary
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDownOutline14, { size: 14 })
						})]
					})
				})]
			});
		}
		function ProviderPreferencesSection(props) {
			adoptWebToolsStyles();
			const { t, p, onConfigChanged, onRestoreDraft, onCustomizedChange } = props;
			if (!hasProviderPreferences(p.name) || !p.options) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PreferencesBody, {
				t,
				p,
				onConfigChanged,
				onRestoreDraft,
				onCustomizedChange
			}, p.name);
		}
		function PreferencesBody(props) {
			const { t, p, onConfigChanged, onRestoreDraft, onCustomizedChange } = props;
			const [draft, setDraft] = (0, react.useState)(() => ({ ...p.options?.overrides ?? {} }));
			const [saving, setSaving] = (0, react.useState)(false);
			const [msg, setMsg] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				setDraft({ ...p.options?.overrides ?? {} });
			}, [p.options?.overrides]);
			const eff = p.options.effective;
			const isDef = p.options.isDefault;
			const savedOverrides = (0, react.useMemo)(() => p.options?.overrides ?? {}, [p.options?.overrides]);
			const isCustomized = !isDef || Object.keys(draft).length > 0;
			(0, react.useEffect)(() => {
				onCustomizedChange?.(isCustomized);
			}, [isCustomized, onCustomizedChange]);
			const setValue = (key, value, defaultValue) => {
				setMsg(null);
				setDraft((prev) => {
					const next = { ...prev };
					if (value === defaultValue) delete next[key];
					else next[key] = value;
					return next;
				});
			};
			const dirtyKeys = [.../* @__PURE__ */ new Set([...Object.keys(draft), ...Object.keys(savedOverrides)])].filter((key) => !Object.is(draft[key], savedOverrides[key]));
			const dirty = dirtyKeys.length > 0;
			const handleSave = async () => {
				setSaving(true);
				setMsg(null);
				try {
					const res = await api.providerOptionsSet(p.name, draft);
					if (res?.options?.overrides) setDraft({ ...res.options.overrides });
					await onConfigChanged();
				} catch {
					setMsg({
						text: t("prefsSaveFailed"),
						tone: "error"
					});
				} finally {
					setSaving(false);
				}
			};
			const handleCancel = () => {
				setDraft({ ...savedOverrides });
				setMsg(null);
			};
			const handleResetToDefaults = () => {
				setDraft({});
				setMsg(null);
			};
			(0, react.useEffect)(() => {
				if (onRestoreDraft) onRestoreDraft(handleResetToDefaults);
			}, [onRestoreDraft]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 14,
					fontSize: 13
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderControls, {
						t,
						provider: p.name,
						draft,
						setValue,
						eff,
						isCustomized,
						onRestoreDefault: handleResetToDefaults
					}),
					dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 10,
							padding: "8px 12px",
							borderRadius: 8,
							background: surface.layer2,
							marginTop: 4
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								color: text.secondary
							},
							children: t("prefsModified", { n: dirtyKeys.length })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: {
								marginLeft: "auto",
								display: "flex",
								alignItems: "center",
								gap: 8
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								onClick: handleCancel,
								disabled: saving,
								children: t("prefsCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "primary",
								onClick: handleSave,
								disabled: saving,
								children: saving ? t("prefsSaving") : t("prefsSave")
							})]
						})]
					}),
					msg && msg.tone === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							fontSize: 12,
							color: state.danger,
							textAlign: "right"
						},
						children: msg.text
					})
				]
			});
		}
		/** Per-provider control panels — fully i18n, Segmented single-choice with active description. */
		function ProviderControls(props) {
			const { t, provider, draft, setValue } = props;
			const raw = (key, fallback) => draft[key] ?? fallback;
			switch (provider) {
				case "exa": {
					const mode = String(raw("searchType", "auto"));
					const desc = mode === "fast" ? t("prefsExaFastDesc") : mode === "instant" ? t("prefsFastDesc") : mode.startsWith("deep") ? t("prefsExaDeepDesc") : t("prefsExaAutoDesc");
					const maxAgeHours = raw("maxAgeHours", void 0);
					const freshness = maxAgeHours === 0 ? "live" : maxAgeHours === -1 ? "cache" : "auto";
					const handlePrimaryMode = (v) => {
						if (!exaPrimaryApplyable(v, mode)) return;
						setValue("searchType", v, "auto");
					};
					const primaryValue = exaPrimaryMode(mode);
					const exaNativeItems = EXA_SEARCH_TYPE_OPTIONS.map((m) => {
						return {
							id: m,
							label: t(`prefsExaNative${{
								auto: "Auto",
								fast: "Fast",
								instant: "Instant",
								"deep-lite": "DeepLite",
								deep: "Deep",
								"deep-reasoning": "DeepReasoning"
							}[m]}`)
						};
					});
					const currentNativeLabel = (() => {
						return t(`prefsExaNative${{
							auto: "Auto",
							fast: "Fast",
							instant: "Instant",
							"deep-lite": "DeepLite",
							deep: "Deep",
							"deep-reasoning": "DeepReasoning"
						}[mode] ?? "Auto"}`);
					})();
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsExaModeLabel") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [
										{
											value: "auto",
											label: t("prefsExaAuto")
										},
										{
											value: "fast",
											label: t("prefsFast")
										},
										{
											value: "deep",
											label: t("prefsDeep")
										}
									],
									value: primaryValue,
									onChange: handlePrimaryMode
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-pref-desc",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsExaFreshnessLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "auto",
										label: t("prefsFreshnessAuto")
									},
									{
										value: "live",
										label: t("prefsFreshnessLive")
									},
									{
										value: "cache",
										label: t("prefsFreshnessCache")
									}
								],
								value: freshness,
								onChange: (v) => {
									if (v === "auto") setValue("maxAgeHours", void 0, void 0);
									else if (v === "live") setValue("maxAgeHours", 0, void 0);
									else setValue("maxAgeHours", -1, void 0);
								}
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
							t,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DropdownSelect, {
								label: t("prefsExaNativeLabel"),
								valueLabel: currentNativeLabel,
								items: exaNativeItems,
								onSelect: (id) => setValue("searchType", id, "auto")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingInputRow, {
								label: t("prefsExaMaxAgeLabel"),
								unit: t("prefsHoursUnit"),
								value: typeof draft.maxAgeHours === "number" && draft.maxAgeHours > 0 ? String(draft.maxAgeHours) : "",
								placeholder: "24",
								onChange: (v) => {
									const n = Number(v);
									if (v === "" || Number.isNaN(n)) setValue("maxAgeHours", void 0, void 0);
									else setValue("maxAgeHours", Math.round(n), void 0);
								}
							})]
						})
					] });
				}
				case "tavily": {
					const autoParams = raw("autoParameters", false) === true;
					const depth = String(raw("searchDepth", "basic"));
					const desc = depth === "advanced" ? t("prefsTavilyAdvancedDesc") : depth === "fast" ? t("prefsTavilyFastDesc") : depth === "ultra-fast" ? t("prefsTavilyUltraFastDesc") : t("prefsTavilyBasicDesc");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsTavilyDepthLabel") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									disabled: autoParams,
									style: { width: "100%" },
									options: [
										{
											value: "basic",
											label: t("prefsTavilyBasic")
										},
										{
											value: "advanced",
											label: t("prefsTavilyAdvanced")
										},
										{
											value: "fast",
											label: t("prefsTavilyFast")
										},
										{
											value: "ultra-fast",
											label: t("prefsTavilyUltraFast")
										}
									],
									value: depth,
									onChange: (v) => setValue("searchDepth", v, "basic")
								}),
								!autoParams && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-pref-desc",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 10
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								checked: autoParams,
								onChange: (v) => setValue("autoParameters", v, false),
								label: t("prefsTavilyAutoParams")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 2
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 13,
										color: text.primary
									},
									children: t("prefsTavilyAutoParams")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 12,
										color: text.secondary
									},
									children: t("prefsTavilyAutoParamsDesc")
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
							t,
							children: [tavilyChunksVisible(depth, autoParams) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-pref-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsTavilyChunksPerSource") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [
										{
											value: "auto",
											label: t("prefsAutoLabel")
										},
										{
											value: "1",
											label: "1"
										},
										{
											value: "2",
											label: "2"
										},
										{
											value: "3",
											label: "3"
										}
									],
									value: typeof draft.chunksPerSource === "number" ? String(draft.chunksPerSource) : "auto",
									onChange: (v) => {
										if (v === "auto") setValue("chunksPerSource", void 0, void 0);
										else setValue("chunksPerSource", Number(v), void 0);
									}
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-pref-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsTavilyExtractDepth") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [{
										value: "basic",
										label: t("prefsExtractBasic")
									}, {
										value: "advanced",
										label: t("prefsExtractAdvanced")
									}],
									value: String(raw("fetchExtractDepth", "basic")),
									onChange: (v) => setValue("fetchExtractDepth", v, "basic")
								})]
							})]
						})
					] });
				}
				case "brave": {
					const pref = String(raw("endpointPreference", "auto"));
					const desc = pref === "llm-context" ? t("prefsBraveLlmContextDesc") : pref === "web-search" ? t("prefsBraveWebSearchDesc") : t("prefsBraveAutoDesc");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-pref-field",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsBraveModeLabel") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "auto",
										label: t("prefsBraveAuto")
									},
									{
										value: "llm-context",
										label: t("prefsBraveLlmContext")
									},
									{
										value: "web-search",
										label: t("prefsBraveWebSearch")
									}
								],
								value: pref,
								onChange: (v) => setValue("endpointPreference", v, "auto")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-pref-desc",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
						t,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsBraveThreshold") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "balanced",
										label: t("prefsBraveThresholdBalanced")
									},
									{
										value: "strict",
										label: t("prefsBraveThresholdStrict")
									},
									{
										value: "lenient",
										label: t("prefsBraveThresholdLenient")
									},
									{
										value: "disabled",
										label: t("prefsBraveThresholdOff")
									}
								],
								value: String(raw("contextThresholdMode", "balanced")),
								onChange: (v) => setValue("contextThresholdMode", v, "balanced")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsBraveTokenBudget") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [
										{
											value: "auto",
											label: t("prefsAutoLabel")
										},
										{
											value: "4000",
											label: "4K"
										},
										{
											value: "8000",
											label: "8K"
										},
										{
											value: "16000",
											label: "16K"
										},
										{
											value: "32000",
											label: "32K"
										}
									],
									value: typeof draft.contextTokenBudget === "number" ? String(draft.contextTokenBudget) : "auto",
									onChange: (v) => {
										if (v === "auto") setValue("contextTokenBudget", void 0, void 0);
										else setValue("contextTokenBudget", Number(v), void 0);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 11,
										color: text.tertiary
									},
									children: t("prefsBraveTokenBudgetAutoDesc")
								})
							]
						})]
					})] });
				}
				case "you": {
					const ext = String(raw("extractionMode", "highlights"));
					const desc = ext === "none" ? t("prefsYouSummaryDesc") : t("prefsYouHighlightsDesc");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-pref-field",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsYouResultsLabel") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [{
									value: "highlights",
									label: t("prefsYouHighlights")
								}, {
									value: "none",
									label: t("prefsYouSummary")
								}],
								value: ext,
								onChange: (v) => setValue("extractionMode", v, "highlights")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-pref-desc",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
						t,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingInputRow, {
							label: t("prefsYouTimeoutSec"),
							hint: t("prefsYouTimeoutSecDesc"),
							unit: t("prefsSecondsUnit"),
							value: typeof draft.fetchCrawlTimeoutSec === "number" ? String(draft.fetchCrawlTimeoutSec) : "",
							placeholder: "10",
							onChange: (v) => {
								const n = Number(v);
								if (v === "" || Number.isNaN(n)) setValue("fetchCrawlTimeoutSec", void 0, void 0);
								else setValue("fetchCrawlTimeoutSec", Math.round(n), void 0);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingInputRow, {
							label: t("prefsYouFreshnessSec"),
							hint: t("prefsYouFreshnessSecDesc"),
							unit: t("prefsSecondsUnit"),
							value: typeof draft.fetchMaxAgeSec === "number" ? String(draft.fetchMaxAgeSec) : "",
							placeholder: "0",
							onChange: (v) => {
								const n = Number(v);
								if (v === "" || Number.isNaN(n)) setValue("fetchMaxAgeSec", void 0, void 0);
								else setValue("fetchMaxAgeSec", Math.round(n), void 0);
							}
						})]
					})] });
				}
				case "firecrawl": {
					const onlyMain = raw("fetchOnlyMainContent", true) !== false;
					const maxAge = raw("fetchMaxAgeMs", void 0);
					const cacheKind = maxAge === 0 ? "live" : maxAge === 864e5 ? "day" : maxAge === 6048e5 ? "week" : "auto";
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 10
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
							checked: onlyMain,
							onChange: (v) => setValue("fetchOnlyMainContent", v, true),
							label: t("prefsFirecrawlOnlyMain")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 2
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 13,
									color: text.primary
								},
								children: t("prefsFirecrawlOnlyMain")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 12,
									color: text.secondary
								},
								children: t("prefsFirecrawlOnlyMainDesc")
							})]
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-pref-field",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsPageCache") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
							style: { width: "100%" },
							options: [
								{
									value: "auto",
									label: t("prefsFreshnessAuto")
								},
								{
									value: "live",
									label: t("prefsFreshnessLive")
								},
								{
									value: "day",
									label: t("prefsFirecrawl1Day")
								},
								{
									value: "week",
									label: t("prefsFirecrawl7Days")
								}
							],
							value: cacheKind,
							onChange: (v) => {
								if (v === "auto") setValue("fetchMaxAgeMs", void 0, void 0);
								else if (v === "live") setValue("fetchMaxAgeMs", 0, void 0);
								else if (v === "day") setValue("fetchMaxAgeMs", 864e5, void 0);
								else setValue("fetchMaxAgeMs", 6048e5, void 0);
							}
						})]
					})] });
				}
				case "parallel": {
					const mode = String(raw("mode", "advanced"));
					const isExperimental = PARALLEL_EXPERIMENTAL_MODES.includes(mode);
					const primaryMode = isExperimental ? "advanced" : mode;
					const expMode = isExperimental ? mode : "off";
					const desc = mode === "basic" ? t("prefsParallelBasicDesc") : isExperimental ? t("prefsParallelExperimentalDesc") : t("prefsParallelAdvancedDesc");
					const parallelExpItems = [{
						id: "off",
						label: t("prefsParallelExperimentalOff")
					}, ...PARALLEL_EXPERIMENTAL_MODES.map((m) => ({
						id: m,
						label: m === "fast" ? t("prefsParallelFast") : t("prefsParallelTurbo")
					}))];
					const currentExpLabel = expMode === "off" ? t("prefsParallelExperimentalOff") : expMode === "fast" ? t("prefsParallelFast") : t("prefsParallelTurbo");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						isExperimental && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								color: state.warning,
								padding: "6px 10px",
								borderRadius: 8,
								background: surface.layer2,
								border: `1px solid ${state.warning}55`
							},
							children: t("prefsParallelExperimentalNote")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsParallelQualityLabel") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: PARALLEL_PRIMARY_MODES.map((m) => ({
										value: m,
										label: m === "advanced" ? t("prefsParallelAdvanced") : t("prefsParallelBasic")
									})),
									value: primaryMode,
									onChange: (v) => setValue("mode", v, "advanced")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-pref-desc",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
							t,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DropdownSelect, {
								label: t("prefsParallelExperimental"),
								valueLabel: currentExpLabel,
								items: parallelExpItems,
								onSelect: (id) => setValue("mode", id === "off" ? "advanced" : id, "advanced")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-pref-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsParallelCharsLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [
										{
											value: "auto",
											label: t("prefsAutoLabel")
										},
										{
											value: "10000",
											label: t("prefsParallelCharsCompact")
										},
										{
											value: "25000",
											label: t("prefsParallelCharsStandard")
										},
										{
											value: "50000",
											label: t("prefsParallelCharsMore")
										}
									],
									value: typeof draft.maxCharsTotal === "number" ? String(draft.maxCharsTotal) : "auto",
									onChange: (v) => {
										if (v === "auto") setValue("maxCharsTotal", void 0, void 0);
										else setValue("maxCharsTotal", Number(v), void 0);
									}
								})]
							})]
						})
					] });
				}
				case "jina": {
					const engine = String(raw("fetchEngine", "auto"));
					const desc = engine === "curl" ? t("prefsJinaModeDirectDesc") : engine === "browser" ? t("prefsJinaModeBrowserDesc") : t("prefsJinaModeAutoDesc");
					const readerLm = raw("fetchReaderLmV2", false) === true;
					const cacheTolerance = raw("fetchCacheToleranceSec", void 0);
					const cacheKind = cacheTolerance === 0 ? "live" : cacheTolerance === 3600 ? "hour" : cacheTolerance === 86400 ? "day" : "auto";
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsJinaModeLabel") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: { width: "100%" },
									options: [
										{
											value: "auto",
											label: t("prefsJinaModeAuto")
										},
										{
											value: "curl",
											label: t("prefsJinaModeDirect")
										},
										{
											value: "browser",
											label: t("prefsJinaModeBrowser")
										}
									],
									value: engine,
									onChange: (v) => setValue("fetchEngine", v, "auto")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-pref-desc",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: desc })
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 10
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								checked: readerLm,
								onChange: (v) => setValue("fetchReaderLmV2", v, false),
								label: t("prefsJinaReaderLmLabel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 2
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 13,
										color: text.primary
									},
									children: t("prefsJinaReaderLmLabel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 12,
										color: text.secondary
									},
									children: t("prefsJinaReaderLmDesc")
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-pref-field",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionLabel, { children: t("prefsJinaCacheLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "auto",
										label: t("prefsJinaCacheAuto")
									},
									{
										value: "live",
										label: t("prefsJinaCacheLive")
									},
									{
										value: "hour",
										label: t("prefsJinaCacheHour")
									},
									{
										value: "day",
										label: t("prefsJinaCacheDay")
									}
								],
								value: cacheKind,
								onChange: (v) => {
									if (v === "auto") setValue("fetchCacheToleranceSec", void 0, void 0);
									else if (v === "live") setValue("fetchCacheToleranceSec", 0, void 0);
									else if (v === "hour") setValue("fetchCacheToleranceSec", 3600, void 0);
									else setValue("fetchCacheToleranceSec", 86400, void 0);
								}
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(AdvancedDelay, {
							t,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingInputRow, {
								label: t("prefsJinaMaxTokens"),
								hint: t("prefsJinaMaxTokensDesc"),
								unit: t("prefsTokensUnit"),
								value: typeof draft.fetchMaxTokens === "number" ? String(draft.fetchMaxTokens) : "",
								placeholder: "e.g. 8000",
								onChange: (v) => {
									const n = Number(v);
									if (v === "" || Number.isNaN(n)) setValue("fetchMaxTokens", void 0, void 0);
									else setValue("fetchMaxTokens", Math.round(n), void 0);
								}
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingInputRow, {
								label: t("prefsJinaTokenBudget"),
								hint: t("prefsJinaTokenBudgetDesc"),
								unit: t("prefsTokensUnit"),
								value: typeof draft.fetchTokenBudget === "number" ? String(draft.fetchTokenBudget) : "",
								placeholder: "e.g. 100000",
								onChange: (v) => {
									const n = Number(v);
									if (v === "" || Number.isNaN(n)) setValue("fetchTokenBudget", void 0, void 0);
									else setValue("fetchTokenBudget", Math.round(n), void 0);
								}
							})]
						})
					] });
				}
				default: return null;
			}
		}
		function SectionLabel(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dswt-pref-label",
				children: props.children
			});
		}
		function AdvancedDelay(props) {
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dswt-advanced-disclosure",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen(!open),
					className: "dswt-advanced-btn",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							transform: open ? "rotate(90deg)" : "none",
							transition: "transform .15s ease",
							display: "inline-flex"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
					}), props.t("advancedParamsTitle")]
				}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dswt-advanced-surface",
					children: props.children
				})]
			});
		}
		//#endregion
		//#region src/client/brand.ts
		function svgDataUri(svg) {
			return "data:image/svg+xml," + encodeURIComponent(svg);
		}
		const LOGOS = {
			exa: `<svg height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Exa</title><path clip-rule="evenodd" d="M3 0h19v1.791L13.892 12 22 22.209V24H3V0zm9.62 10.348l6.589-8.557H6.03l6.59 8.557zM5.138 3.935v7.17h5.52l-5.52-7.17zm5.52 8.96h-5.52v7.17l5.52-7.17zM6.03 22.21l6.59-8.557 6.589 8.557H6.03z" fill="#1F40ED" fill-rule="evenodd"></path></svg>`,
			tavily: `<svg height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Tavily</title><path d="M9.1.503l2.824 4.47a1.078 1.078 0 01-.911 1.655H9.858v6.692h-1.67V0c.35 0 .7.168.912.503z" fill="#8FBCFA"></path><path d="M4.453 4.974L7.277.503A1.07 1.07 0 018.189 0v13.32a2.633 2.633 0 00-1.67.48V6.628H5.364c-.85 0-1.366-.936-.912-1.654z" fill="#468BFF"></path><path d="M17.041 17.74h-7.028c.423-.457.67-1.049.7-1.67h12.956c0 .35-.168.7-.502.912l-4.472 2.823a1.078 1.078 0 01-1.654-.911v-1.155z" fill="#FDBB11"></path><path d="M18.695 12.334l4.47 2.824c.336.212.503.562.503.912H10.713a2.65 2.65 0 00-.493-1.67h6.822v-1.154c0-.85.935-1.366 1.653-.912z" fill="#F6D785"></path><path d="M4.394 19.605L.316 23.683a1.07 1.07 0 001 .29l5.158-1.165A1.078 1.078 0 007 20.994l-.816-.816 3.073-3.074a1.61 1.61 0 000-2.276l-.042-.043-4.82 4.82z" fill="#FF9A9D"></path><path d="M3.822 17.817l3.073-3.074a1.61 1.61 0 012.277 0l.042.043-4.818 4.819-4.08 4.079a1.07 1.07 0 01-.289-1l1.165-5.158A1.078 1.078 0 013.006 17l.816.817z" fill="#FE363B"></path></svg>`,
			brave: `<svg height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Brave</title><path d="M17.544 2.375c.017-.005 1.844-.5 2.712.361.872.872 1.588 1.642 1.588 1.642l-.565 1.38v-.003.006-.003L22 7.8c-.014.05-2.112 7.983-2.357 8.954-.488 1.924-.819 2.663-2.202 3.638a212.634 212.634 0 01-4.305 2.917c-.41.252-.92.691-1.383.691-.463 0-.974-.439-1.383-.691a213.099 213.099 0 01-4.306-2.917c-1.383-.975-1.72-1.714-2.2-3.632-.246-.977-2.35-8.904-2.364-8.96l.722-2.045-.566-1.383s.722-.764 1.594-1.63c.866-.872 2.712-.36 2.712-.36L8.066 0h7.373l2.105 2.375zm-5.797 12.557c-.138 0-1.04.318-1.762.691l-.457.234c-.487.253-.823.428-.956.506-.168.108-.066.306.09.414.15.103 2.195 1.684 2.394 1.865l.09.078c.186.168.432.391.607.391.174 0 .415-.223.607-.391l.084-.078c.2-.169 2.244-1.756 2.394-1.865.15-.108.258-.3.09-.408-.133-.084-.475-.253-.956-.506h-.006l-.457-.24c-.722-.373-1.623-.691-1.762-.691zm.006-11.276c-.35.02-.694.092-1.023.211l-.378.126c-.493.169-.969.331-1.21.331-.312 0-2.554-.428-2.584-.433 0 0-2.706 3.26-2.706 3.957 0 .577.228.805.504 1.07l.174.175 2.033 2.152.06.067c.204.204.5.498.29.998l-.043.102c-.228.535-.511 1.203-.15 1.876.384.716 1.046 1.19 1.467 1.118.42-.084 1.419-.601 1.78-.841.367-.229 1.52-1.19 1.521-1.551 0-.307-.829-.812-1.238-1.053l-.18-.12-.199-.12c-.367-.229-1.035-.644-1.047-.825-.018-.228-.017-.294.283-.853l.21-.379c.289-.487.602-1.029.536-1.426-.085-.433-.777-.685-1.36-.901l-.21-.078-.613-.229c-.583-.222-1.232-.463-1.34-.511-.145-.073-.11-.132.335-.174l.223-.025c.553-.06 1.582-.168 2.08-.03l.32.09c.564.145 1.25.337 1.316.445l.03.048c.067.09.109.145.037.53l-.121.607c-.15.806-.391 2.069-.421 2.351l-.012.115c-.042.312-.066.529.301.613.438.119.884.206 1.335.259.216 0 .824-.144 1.24-.24l.095-.025c.367-.078.343-.289.3-.602l-.011-.12c-.03-.282-.27-1.54-.42-2.345l-.122-.614c-.072-.384-.024-.439.036-.529l.03-.048c.067-.108.753-.294 1.318-.444l.318-.091c.5-.138 1.528-.03 2.081.03l.216.018c.451.048.493.108.343.18-.11.049-.758.29-1.341.512-.273.108-.547.21-.823.307-.583.216-1.275.468-1.36.907-.066.391.247.939.535 1.42l.21.379c.301.56.308.625.284.854-.012.18-.68.595-1.053.824l-.192.126-.181.108c-.41.247-1.238.758-1.238 1.059 0 .367 1.16 1.316 1.521 1.55.367.235 1.36.758 1.78.836.421.078 1.082-.396 1.467-1.112.36-.673.078-1.335-.15-1.876l-.042-.102c-.21-.5.084-.794.289-1.004l.065-.06 2.02-2.147.181-.181c.271-.265.505-.493.505-1.07 0-.698-2.706-3.957-2.706-3.957-.03.006-2.275.44-2.586.44l.007-.007c-.252 0-.722-.156-1.215-.337l-.379-.12c-.612-.21-1.02-.21-1.022-.21z" fill="url(#braveGradient)"></path><defs><linearGradient gradientUnits="userSpaceOnUse" id="braveGradient" x1="1.506" x2="22" y1="24.174" y2="24.174"><stop stop-color="#FF5601"></stop><stop offset=".5" stop-color="#FF4000"></stop><stop offset="1" stop-color="#FF1F01"></stop></linearGradient></defs></svg>`,
			you: `<svg width="65" height="65" viewBox="0 0 65 65" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M27.4941 1.22885C30.6309 -0.409588 34.3672 -0.409644 37.5039 1.22885L59.1709 12.5521C62.7539 14.4242 65 18.1405 65 22.1937V30.6312H50.0488C41.4318 30.6311 34.4492 23.629 34.4492 14.9886V7.81869H30.5488V14.9886C30.5488 23.6289 23.5662 30.631 14.9492 30.6312H7.79785V34.5413H14.9492C23.5662 34.5415 30.5488 41.5479 30.5488 50.1839V65.0003C29.4968 64.8058 28.4686 64.4554 27.4941 63.9496L5.8291 52.6204C2.24614 50.7505 3.91808e-05 47.032 0 42.9788V22.1956C8.82192e-05 18.1426 2.2462 14.4263 5.8291 12.5521L27.4941 1.22885ZM64.9971 34.5413V42.9788C64.9971 47.0321 62.751 50.7506 59.168 52.6204L37.5029 63.9496C36.5285 64.4532 35.5002 64.8058 34.4482 65.0003V50.1839H34.4463C34.4463 41.5479 41.429 34.5415 50.0459 34.5413H64.9971Z" fill="url(#youGradient)"/>
<defs>
<linearGradient id="youGradient" x1="65" y1="0" x2="-0.000328063" y2="65" gradientUnits="userSpaceOnUse">
<stop offset="0.15" stop-color="#A0A4EE"/>
<stop offset="0.8" stop-color="#596CED"/>
</linearGradient>
</defs>
</svg>`,
			firecrawl: `<svg height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Firecrawl</title><path d="M18.183 7.67c-.939.278-1.647.905-2.166 1.586-.11.146-.343.036-.299-.143.993-4.058-.318-7.432-4.407-9.092a.272.272 0 00-.368.317C12.803 7.76 4.98 7.135 5.969 15.55a.17.17 0 01-.266.159c-.37-.265-.784-.817-1.068-1.205a.17.17 0 00-.302.054A8.631 8.631 0 004 16.9a8.43 8.43 0 003.843 7.07c.133.086.303-.038.258-.189a4.533 4.533 0 01-.133-2.041c.097-.637.32-1.244.694-1.797 1.283-1.914 3.854-3.763 3.443-6.273-.026-.16.162-.264.281-.155 1.812 1.645 2.17 3.858 1.873 5.844-.026.172.192.264.302.129.277-.345.615-.647.983-.875a.17.17 0 01.25.088c.204.592.508 1.148.796 1.704a4.528 4.528 0 01.307 3.375.17.17 0 00.257.192A8.43 8.43 0 0021 16.9a8.746 8.746 0 00-.524-2.98c-.718-1.982-2.54-3.47-2.08-6.053a.17.17 0 00-.213-.195z" fill="#ff4d00"></path></svg>`,
			parallel: `<svg viewBox="0 0 274 273" xmlns="http://www.w3.org/2000/svg">
<path d="M270.322 106.744H195.65C195.85 107.919 196.013 109.112 196.176 110.305H77.3911C77.1733 111.878 76.9556 113.468 76.7741 115.041H1.6488C1.28587 117.391 0.959247 119.759 0.7052 122.163H76.0846C75.9575 123.735 75.8668 125.326 75.7761 126.898H197.791C197.846 128.073 197.9 129.266 197.936 130.459H273.225V126.663C272.735 119.867 271.773 113.215 270.322 106.744Z" fill="#1D1C1A"/>
<path d="M197.791 145.859H75.7761C75.8487 147.45 75.9575 149.022 76.0846 150.595H0.7052C0.959247 152.981 1.26773 155.349 1.6488 157.717H76.7741C76.9556 159.307 77.1552 160.88 77.3911 162.452H196.176C196.013 163.645 195.831 164.82 195.65 166.013H270.322C271.773 159.542 272.735 152.89 273.225 146.094V142.298H197.936C197.9 143.491 197.846 144.666 197.791 145.859Z" fill="#1D1C1A"/>
<path d="M192.42 181.431H81.1113C81.5105 183.022 81.946 184.594 82.3815 186.167H9.39746C10.3411 188.571 11.3572 190.939 12.4279 193.288H84.5409C85.0672 194.879 85.5934 196.452 86.1559 198.024H187.339C186.904 199.217 186.468 200.392 186.015 201.585H256.912C261.031 194.084 264.443 186.149 267.092 177.87H193.255C192.983 179.063 192.692 180.238 192.402 181.431H192.42Z" fill="#1D1C1A"/>
<path d="M179.337 217.003H94.2126C94.9929 218.594 95.8095 220.184 96.6442 221.739H30.1565C32.1344 224.179 34.185 226.547 36.3081 228.861H100.6C101.544 230.451 102.505 232.042 103.485 233.596H170.082C169.338 234.789 168.576 235.982 167.796 237.157H228.894C236.679 230.09 243.629 222.118 249.617 213.442H181.042C180.48 214.635 179.935 215.828 179.355 217.003H179.337Z" fill="#1D1C1A"/>
<path d="M156.4 252.557H117.15C118.474 254.166 119.817 255.738 121.196 257.293H73.7075C92.4707 267.017 113.774 272.585 136.366 272.639C136.512 272.639 136.639 272.639 136.766 272.639C136.893 272.639 137.038 272.639 137.165 272.639C165.582 272.548 191.966 263.836 213.796 248.978H159.231C158.287 250.171 157.343 251.364 156.382 252.539L156.4 252.557Z" fill="#1D1C1A"/>
<path d="M117.15 20.2002H156.4C157.362 21.3751 158.306 22.568 159.249 23.761H213.815C191.967 8.90316 165.6 0.190901 137.183 0.100525C137.038 0.100525 136.911 0.100525 136.784 0.100525C136.657 0.100525 136.512 0.100525 136.385 0.100525C113.775 0.172826 92.4893 5.72192 73.7261 15.4464H121.215C119.836 17.0009 118.493 18.5915 117.168 20.1821L117.15 20.2002Z" fill="#1D1C1A"/>
<path d="M94.213 55.7723H179.337C179.918 56.9471 180.48 58.1401 181.024 59.3331H249.599C243.611 50.657 236.661 42.6858 228.876 35.6184H167.778C168.558 36.7933 169.32 37.9862 170.064 39.1792H103.468C102.488 40.7517 101.526 42.3243 100.582 43.9149H36.2902C34.149 46.2105 32.0985 48.5783 30.1387 51.0365H96.6264C95.7917 52.6091 94.9933 54.1816 94.1948 55.7723H94.213Z" fill="#1D1C1A"/>
<path d="M81.1293 91.3261H192.438C192.729 92.501 193.019 93.6939 193.291 94.8869H267.128C264.479 86.6084 261.067 78.6734 256.948 71.1722H186.051C186.504 72.3471 186.94 73.5401 187.375 74.733H86.1921C85.6296 76.3056 85.0852 77.8781 84.5771 79.4687H12.464C11.3934 81.8004 10.3772 84.1683 9.43359 86.5904H82.4177C81.9822 88.1629 81.5467 89.7354 81.1474 91.3261H81.1293Z" fill="#1D1C1A"/>
</svg>`,
			jina: `<svg fill="#000000" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Jina</title><path d="M6.608 21.416a4.608 4.608 0 100-9.217 4.608 4.608 0 000 9.217zM20.894 2.015c.614 0 1.106.492 1.106 1.106v9.002c0 5.13-4.148 9.309-9.217 9.37v-9.355l-.03-9.032c0-.614.491-1.106 1.106-1.106h7.158l-.123.015z"></path></svg>`,
			deepseek: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em"><title>DeepSeek</title><rect width="24" height="24" rx="6" fill="#4D6BFE"/><path d="M6.4 13.4c1.3 2.5 4.2 3.8 7 3.1 2.7-.7 4.5-2.9 4.7-5.5-.9.5-1.9.7-2.8.5.4-.9.4-2-.1-2.9-.7 1.1-1.8 1.6-3.1 1.6-2.4 0-4.3 1.2-5.7 3.2z" fill="#fff"/><circle cx="13.6" cy="11.2" r=".85" fill="#4D6BFE"/></svg>`,
			searxng: `<svg height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>SearXNG</title><path d="M6.638 4.38a5.35 5.35 0 017.747 3.963 5.35 5.35 0 01-.56 3.284l-1.154-.61A4.044 4.044 0 007.237 5.54l-.6-1.158z" fill="#3050FF"></path><path clip-rule="evenodd" d="M9.13 0a9.13 9.13 0 017.992 13.546l6.803 6.515-3.4 3.551-6.853-6.562A9.13 9.13 0 119.13 0zm0 2.61a6.521 6.521 0 100 13.042 6.521 6.521 0 000-13.043z" fill="#3050FF" fill-rule="evenodd"></path></svg>`
		};
		const FALLBACK_COLORS = {
			exa: {
				bg: "#1A1A2E",
				letter: "E",
				label: "Exa"
			},
			tavily: {
				bg: "#4A6CF7",
				letter: "T",
				label: "Tavily"
			},
			brave: {
				bg: "#FB542B",
				letter: "B",
				label: "Brave"
			},
			you: {
				bg: "#06B6D4",
				letter: "Y",
				label: "You.com"
			},
			firecrawl: {
				bg: "#F97316",
				letter: "F",
				label: "Firecrawl"
			},
			parallel: {
				bg: "#8B5CF6",
				letter: "P",
				label: "Parallel"
			},
			jina: {
				bg: "#10B981",
				letter: "J",
				label: "Jina"
			},
			keenable: {
				bg: "#4F46E5",
				letter: "K",
				label: "Keenable"
			},
			serper: {
				bg: "#34A853",
				letter: "G",
				label: "Serper (Google)"
			},
			deepseek: {
				bg: "#4D6BFE",
				letter: "D",
				label: "DeepSeek"
			},
			searxng: {
				bg: "#6B7280",
				letter: "S",
				label: "SearXNG"
			}
		};
		function makeFallbackSvg(bg, letter) {
			return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="${bg}"/><text x="12" y="16" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="13" fill="#fff">${letter}</text></svg>`;
		}
		const PROVIDER_BRAND = {};
		for (const name of Object.keys(FALLBACK_COLORS)) if (LOGOS[name]) PROVIDER_BRAND[name] = {
			icon: svgDataUri(LOGOS[name]),
			label: FALLBACK_COLORS[name].label
		};
		else {
			const c = FALLBACK_COLORS[name];
			PROVIDER_BRAND[name] = {
				icon: svgDataUri(makeFallbackSvg(c.bg, c.letter)),
				label: c.label
			};
		}
		//#endregion
		//#region src/client/ui/SettingsGroup.tsx
		/**
		* dsh-web-tools — SettingsGroup & SettingsRow: unified setting layout primitives.
		*
		* - SettingsRow renders a REAL `<button>` when clickable (never a div with a
		*   role), and hover/focus states live in CSS, not JS inline styles.
		* - SettingsGroup supports a `dividers` prop ("none" | "inset" | "full") so
		*   row separators are drawn at the GROUP level without per-row props.
		* @module
		*/
		function SettingsGroup(props) {
			adoptWebToolsStyles();
			const { title, action, children, style, dividers = "none" } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dswt-group-wrapper",
				style,
				children: [(title || action) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dswt-group-header",
					children: [title && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dswt-group-title",
						children: title
					}), action && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: action })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: `dswt-group-card dswt-group-dividers-${dividers}`,
					children
				})]
			});
		}
		function SettingsRow(props) {
			adoptWebToolsStyles();
			const { icon, title, subtitle, trailing, chevron, onClick, disabled, className, trailingClassName } = props;
			const isClickable = !!onClick && !disabled;
			const inner = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				icon && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dswt-row-icon",
					children: icon
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dswt-row-main",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dswt-row-title",
						children: typeof title === "string" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap"
							},
							children: title
						}) : title
					}), subtitle && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dswt-row-subtitle",
						children: subtitle
					})]
				}),
				trailing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: trailingClassName ? `dswt-row-trailing ${trailingClassName}` : "dswt-row-trailing",
					children: trailing
				}),
				chevron && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dswt-row-chevron",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
				})
			] });
			if (isClickable) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: className ? `dswt-settings-row clickable ${className}` : "dswt-settings-row clickable",
				onClick,
				disabled,
				children: inner
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: className ? `dswt-settings-row ${className}` : "dswt-settings-row",
				"aria-disabled": disabled === true,
				children: inner
			});
		}
		//#endregion
		//#region src/client/provider-ui-meta.tsx
		/**
		* dsh-web-tools — provider UI metadata: dashboard URLs and capability copy
		* keys, centralized so QuotaInline / ProviderModal / index.ts all read from
		* ONE source instead of scattering URLs across components.
		* @module
		*/
		/** Official dashboard / billing URL per provider (target=_blank links). */
		const PROVIDER_DASHBOARD = {
			exa: {
				labelKey: "dashExa",
				url: "https://dashboard.exa.ai/billing"
			},
			parallel: {
				labelKey: "dashParallel",
				url: "https://platform.parallel.ai"
			},
			brave: {
				labelKey: "dashBrave",
				url: "https://api.search.brave.com/app/keys"
			},
			tavily: {
				labelKey: "dashTavily",
				url: "https://app.tavily.com/home"
			},
			firecrawl: {
				labelKey: "dashFirecrawl",
				url: "https://www.firecrawl.dev/app"
			},
			jina: {
				labelKey: "dashJina",
				url: "https://jina.ai"
			},
			you: {
				labelKey: "dashYou",
				url: "https://you.com/platform"
			},
			keenable: {
				labelKey: "dashKeenable",
				url: "https://keenable.ai"
			},
			serper: {
				labelKey: "dashSerper",
				url: "https://serper.dev/dashboard"
			},
			deepseek: {
				labelKey: "dashDeepSeek",
				url: "https://platform.deepseek.com/api_keys"
			}
		};
		/** Lookup a provider's dashboard entry; undefined for providers without one. */
		function dashboardOf(providerName) {
			return providerName ? PROVIDER_DASHBOARD[providerName] : void 0;
		}
		/** Capability copy key per provider (locale dict holds the actual string). */
		const PROVIDER_CAPABILITY_KEY = {
			exa: "capability.exa",
			tavily: "capability.tavily",
			brave: "capability.brave",
			you: "capability.you",
			firecrawl: "capability.firecrawl",
			parallel: "capability.parallel",
			jina: "capability.jina",
			keenable: "capability.keenable",
			serper: "capability.serper",
			deepseek: "capability.deepseek",
			searxng: "capability.searxng"
		};
		/** External-link icon (local SVG; no Unicode ↗ which renders inconsistently). */
		function ExternalLinkIcon(props) {
			const size = props.size ?? 12;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				style: {
					flex: "none",
					display: "inline-block",
					verticalAlign: "-1px"
				},
				"aria-hidden": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.5 2.5h-3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.5 2.5h4v4" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13.5 2.5 7.5 8.5" })
				]
			});
		}
		//#endregion
		//#region src/client/ui/QuotaInline.tsx
		/**
		* dsh-web-tools — QuotaInline & QuotaCard: unified quota display primitives
		* with tabular numbers, i18n, per-provider dashboard quicklinks, and an
		* `embedded` mode for use inside a SettingsGroup (no card-in-card).
		* @module
		*/
		function IconCard() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "15",
				height: "15",
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "2",
						y: "3.5",
						width: "12",
						height: "9",
						rx: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 6.5h12" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.5 10h2" })
				]
			});
		}
		function IconConsole$1() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "15",
				height: "15",
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "2",
					y: "3",
					width: "12",
					height: "10",
					rx: "1.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 6.5l2 1.5-2 1.5M9 9.5h2" })]
			});
		}
		function formatQuotaNumbers(q, t) {
			const fmt = (n) => n.toLocaleString();
			if (!q || !q.supported) return { main: "" };
			if (q.limit !== void 0 && q.limit === 0 && q.remaining === void 0) return { main: t ? t("quotaUnlimited") : "Pay-as-you-go" };
			if (q.source === "local_estimate" && q.unit === "requests" && q.used !== void 0) return { main: t ? t("quotaMetered", { n: q.used }) : `${q.used} local requests` };
			if (q.unit === "usd_cents") {
				const amount = ((q.remaining ?? q.used ?? 0) / 100).toFixed(2);
				if (q.remaining !== void 0) return { main: t ? `${t("quotaBalance")} $${amount}` : `Balance $${amount}` };
				if (q.used !== void 0) return {
					main: `$${amount}`,
					unit: t ? t("quotaUsedLabel") : "used"
				};
			}
			if (q.unit === "tokens" && q.remaining !== void 0) {
				if (q.remaining >= 1e6) return {
					main: `${(q.remaining / 1e6).toFixed(2)}M`,
					unit: "tokens"
				};
				if (q.remaining >= 1e3) return {
					main: `${(q.remaining / 1e3).toFixed(1)}k`,
					unit: "tokens"
				};
				return {
					main: fmt(q.remaining),
					unit: "tokens"
				};
			}
			if (q.unit === "credits" && q.remaining !== void 0) {
				const lim = q.limit !== void 0 && q.limit > 0 ? ` / ${fmt(q.limit)}` : "";
				return {
					main: `${fmt(q.remaining)}${lim}`,
					unit: t ? t("quotaCreditsUnit") : "credits"
				};
			}
			if (q.unit === "credits" && q.used !== void 0) return {
				main: fmt(q.used),
				unit: t ? t("quotaCreditsUsed") : "credits used"
			};
			if (q.unit === "requests" && q.remaining !== void 0) {
				const lim = q.limit !== void 0 && q.limit > 0 ? ` / ${fmt(q.limit)}` : "";
				return {
					main: `${fmt(q.remaining)}${lim}`,
					unit: t ? t("quotaRequestsUnit") : ""
				};
			}
			if (q.remaining !== void 0) {
				const lim = q.limit !== void 0 && q.limit > 0 ? ` / ${fmt(q.limit)}` : "";
				return { main: `${fmt(q.remaining)}${lim}` };
			}
			return { main: "" };
		}
		/** Shared refresh button for QuotaCard (rotates while refreshing). */
		function RefreshButton(props) {
			const { refreshing, onRefresh, title } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onRefresh,
				disabled: refreshing,
				title,
				style: {
					background: "transparent",
					border: "none",
					cursor: refreshing ? "not-allowed" : "pointer",
					padding: 2,
					borderRadius: 4,
					color: text.tertiary,
					display: "inline-flex",
					alignItems: "center"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: {
						display: "inline-flex",
						transform: refreshing ? "rotate(180deg)" : "none",
						transition: "transform .5s ease"
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconRefreshOutline16, { size: 13 })
				})
			});
		}
		function QuotaInline(props) {
			const { quota, providerName, t } = props;
			if ((/* @__PURE__ */ new Set([
				"brave",
				"exa",
				"parallel"
			])).has(providerName ?? "")) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					width: 220,
					display: "grid",
					gridTemplateColumns: "minmax(0,1fr) 64px",
					alignItems: "center",
					justifyItems: "end"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: {
						fontSize: 12,
						fontWeight: 500,
						color: text.secondary,
						whiteSpace: "nowrap"
					},
					children: t ? t("quotaMeteredPrefix") : "Pay-as-you-go"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: { width: 64 } })]
			});
			if (!quota || !quota.supported) return null;
			const { main, unit } = formatQuotaNumbers(quota, t);
			if (!main) return null;
			const fraction = quotaFraction(quota);
			const tier = quotaTier(fraction);
			const barColor = tier === "danger" ? state.danger : tier === "warn" ? state.warning : text.tertiary;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					width: 220,
					display: "grid",
					gridTemplateColumns: "minmax(0,1fr) 64px",
					alignItems: "center",
					justifyItems: "end",
					gap: 8,
					flex: "none"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "inline-flex",
						alignItems: "baseline",
						gap: 4,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 12,
							fontWeight: 500,
							color: text.secondary,
							fontVariantNumeric: "tabular-nums"
						},
						children: main
					}), unit && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 11,
							color: text.tertiary
						},
						children: unit
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						width: 64,
						display: "flex",
						alignItems: "center",
						justifyContent: "flex-end"
					},
					children: fraction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							width: 64,
							height: 4,
							borderRadius: 2,
							background: surface.layer2,
							overflow: "hidden",
							flex: "none"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: {
							width: `${Math.round(fraction * 100)}%`,
							height: "100%",
							background: barColor,
							transition: "width .2s ease"
						} })
					})
				})]
			});
		}
		function QuotaCard(props) {
			adoptWebToolsStyles();
			const { quota, providerName, t, onRefresh, embedded = false } = props;
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const dash = dashboardOf(providerName);
			const refresh = async () => {
				setRefreshing(true);
				try {
					onRefresh();
				} finally {
					setTimeout(() => setRefreshing(false), 600);
				}
			};
			if ((/* @__PURE__ */ new Set([
				"brave",
				"exa",
				"parallel"
			])).has(providerName ?? "")) {
				const isLocalMetered = quota?.source === "local_estimate" && quota?.unit === "requests" && quota?.used !== void 0;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column"
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-settings-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-icon",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCard, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-main",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dswt-row-title",
										children: t("billingMethod")
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-trailing",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontSize: 13,
											color: text.secondary
										},
										children: t("quotaMeteredPrefix")
									})
								})
							]
						}),
						isLocalMetered && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-settings-row",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-row-main",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-title",
									children: t("localUsage")
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-row-trailing",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 13,
										color: text.secondary
									},
									children: t("localUsageTimes", { n: quota.used })
								})
							})]
						}),
						dash && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
							href: dash.url,
							target: "_blank",
							rel: "noreferrer",
							className: "dswt-settings-row clickable",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-icon",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconConsole$1, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-main",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dswt-row-title",
										children: t("dashboardLabel")
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-trailing",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontSize: 13,
											color: text.secondary
										},
										children: t(dash.labelKey)
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-row-chevron",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
								})
							]
						})
					]
				});
			}
			if (!quota || !quota.supported || quota.source === "dashboard") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column"
				},
				children: [quota?.note && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						fontSize: 11,
						color: text.tertiary,
						padding: "8px 16px 6px",
						lineHeight: 1.5
					},
					children: quota.note
				}), dash && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
					href: dash.url,
					target: "_blank",
					rel: "noreferrer",
					className: "dswt-settings-row clickable",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-icon",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconConsole$1, {})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-main",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-row-title",
								children: t("dashboardLabel")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-trailing",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 13,
									color: text.secondary
								},
								children: t(dash.labelKey)
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-chevron",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
						})
					]
				})]
			});
			const { main, unit } = formatQuotaNumbers(quota, t);
			const fraction = quotaFraction(quota);
			const tier = quotaTier(fraction);
			const barColor = tier === "danger" ? state.danger : tier === "warn" ? state.warning : "var(--dsw-alias-brand-primary)";
			const ago = quota.fetchedAt !== void 0 ? quota.fetchedAt > Date.now() - 6e4 ? t("updatedJustNow") : t("updatedAgo", { mins: Math.max(1, Math.round((Date.now() - quota.fetchedAt) / 6e4)) }) : void 0;
			const isUsdBalance = quota.unit === "usd_cents";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: embedded ? "dswt-settings-row" : void 0,
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 10,
					padding: embedded ? "14px 16px" : "12px 14px",
					borderRadius: embedded ? void 0 : 10,
					background: embedded ? void 0 : surface.layer1,
					border: embedded ? void 0 : `1px solid ${surface.border}`
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							width: "100%"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								fontWeight: 600,
								color: text.tertiary
							},
							children: isUsdBalance ? t("quotaBalance") : t("quotaTitle")
						}), fraction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: {
								fontSize: 12,
								fontWeight: 500,
								color: text.secondary,
								fontVariantNumeric: "tabular-nums"
							},
							children: [Math.round(fraction * 100), "%"]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "baseline",
							gap: 6,
							width: "100%"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 18,
								fontWeight: 600,
								color: text.primary,
								fontVariantNumeric: "tabular-nums"
							},
							children: main
						}), unit && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								color: text.tertiary
							},
							children: unit
						})]
					}),
					fraction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							width: "100%",
							height: 5,
							borderRadius: 3,
							background: surface.layer2,
							overflow: "hidden"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: {
							width: `${Math.round(fraction * 100)}%`,
							height: "100%",
							background: barColor,
							transition: "width .3s ease"
						} })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							fontSize: 11,
							color: text.tertiary,
							flexWrap: "wrap",
							gap: 6,
							paddingTop: 2,
							width: "100%"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [ago && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: ago }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RefreshButton, {
								refreshing,
								onRefresh: () => void refresh(),
								title: t("refreshQuota")
							})]
						}), dash && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
							href: dash.url,
							target: "_blank",
							rel: "noreferrer",
							style: {
								color: "var(--dsw-alias-brand-primary)",
								textDecoration: "none",
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(dash.labelKey) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExternalLinkIcon, { size: 12 })]
						})]
					})
				]
			});
		}
		//#endregion
		//#region src/client/ProviderModal.tsx
		/**
		* dsh-web-tools — provider detail dialog (Modal).
		*
		* Compact, fixed-height layout: header/footer are sticky, body scrolls.
		* Overview (status + quota) compressed into one line; credentials collapsed
		* by default.
		* @module
		*/
		/** Developer layer: raw provider-native parameters. Effective values are
		*  read-only; overrides are editable as JSON (parsed + saved through the
		*  Host's sanitize gate). */
		function DeveloperOptions(props) {
			const { t, p, onConfigChanged } = props;
			const [editing, setEditing] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)("");
			const [parseError, setParseError] = (0, react.useState)("");
			const [saving, setSaving] = (0, react.useState)(false);
			const effective = p.options?.effective ?? {};
			const overrides = p.options?.overrides ?? {};
			const hasOverrides = Object.keys(overrides).length > 0;
			const jsonBox = {
				marginTop: 8,
				padding: "8px 10px",
				borderRadius: 8,
				background: surface.layer2,
				border: `1px solid ${surface.border}`,
				fontFamily: "var(--ds-font-family-code, ui-monospace, Menlo, Consolas, monospace)",
				fontSize: 12,
				lineHeight: 1.5,
				color: text.secondary,
				overflowX: "auto",
				whiteSpace: "pre-wrap",
				wordBreak: "break-word"
			};
			const startEdit = () => {
				setDraft(JSON.stringify(overrides, null, 2));
				setParseError("");
				setEditing(true);
			};
			const cancelEdit = () => {
				setEditing(false);
				setParseError("");
			};
			const saveEdit = async () => {
				let parsed;
				try {
					parsed = JSON.parse(draft);
				} catch {
					setParseError(t("developerParseError"));
					return;
				}
				if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) parsed = {};
				setSaving(true);
				setParseError("");
				try {
					await api.providerOptionsSet(p.name, parsed);
					onConfigChanged();
					setEditing(false);
				} catch (e) {
					setParseError(e instanceof Error ? e.message : String(e));
				} finally {
					setSaving(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: { padding: "10px 14px" },
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between"
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 6
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontWeight: 500,
								fontSize: 13,
								color: text.primary
							},
							children: t("developerOptions")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 11,
								color: text.tertiary
							},
							children: t("developerOptionsHint")
						})]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: { marginTop: 10 },
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 11,
								color: text.tertiary,
								marginTop: 4
							},
							children: t("developerEffective")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							style: jsonBox,
							children: JSON.stringify(effective, null, 2)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								marginTop: 10
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 11,
									color: text.tertiary
								},
								children: t("developerOverrides")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: { marginLeft: "auto" },
								children: editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "ghost",
									onClick: cancelEdit,
									disabled: saving,
									children: t("developerEditCancel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "primary",
									onClick: () => void saveEdit(),
									disabled: saving,
									children: t("developerEditSave")
								})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "outline",
									onClick: startEdit,
									children: t("developerEdit")
								})
							})]
						}),
						editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							value: draft,
							onChange: (e) => setDraft(e.target.value),
							rows: 6,
							spellCheck: false,
							style: {
								...jsonBox,
								resize: "vertical",
								outline: "none",
								color: text.primary
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 11,
								color: text.tertiary,
								marginTop: 4
							},
							children: t("developerEditHint")
						})] }) : hasOverrides ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							style: jsonBox,
							children: JSON.stringify(overrides, null, 2)
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								color: text.tertiary,
								marginTop: 6
							},
							children: t("developerNoOverrides")
						}),
						parseError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								color: state.danger,
								marginTop: 6
							},
							children: parseError
						})
					]
				})]
			});
		}
		function IconKey() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "15",
				height: "15",
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "6",
					cy: "6.5",
					r: "3.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 9l5 5M11.5 12l1.5 1.5M13.5 10l1 1" })]
			});
		}
		function IconConsole() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "15",
				height: "15",
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "2",
					y: "3",
					width: "12",
					height: "10",
					rx: "1.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 6.5l2 1.5-2 1.5M9 9.5h2" })]
			});
		}
		function CredentialDisclosure(props) {
			const { t, p, onChanged, onError, onTest, busy, testResult } = props;
			const keys = p.keys ?? [];
			const invalidCount = keys.filter((k) => !k.healthy).length;
			const allHealthy = keys.length > 0 && invalidCount === 0;
			const [open, setOpen] = (0, react.useState)(keys.length === 0);
			const summaryText = keys.length === 0 ? t("notConfigured") : allHealthy ? t("keyCountLabel", { n: keys.length }) : t("keysSomeIssues", { n: invalidCount });
			const summaryColor = keys.length === 0 ? text.tertiary : allHealthy ? text.secondary : state.danger;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dswt-settings-row clickable",
					onClick: () => setOpen(!open),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-icon",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconKey, {})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-main",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-row-title",
								children: t("credentials")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-trailing",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 13,
									fontWeight: allHealthy ? 400 : 500,
									color: summaryColor
								},
								children: summaryText
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-chevron",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									transform: open ? "rotate(90deg)" : "none",
									transition: "transform .15s ease",
									display: "inline-flex"
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
							})
						})
					]
				}), open && p.keyWritable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						padding: "0 16px 14px",
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CredentialList, {
						t,
						p,
						onChanged,
						onError,
						onTest,
						busy,
						testResult
					})
				})]
			});
		}
		/** Key list body with inline test button in the expanded view. */
		function CredentialList(props) {
			const { t, p, onChanged, onError, onTest, busy, testResult } = props;
			const [adding, setAdding] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)("");
			const [busyKey, setBusyKey] = (0, react.useState)(null);
			const keys = p.keys ?? [];
			const [confirmKeyId, setConfirmKeyId] = (0, react.useState)(null);
			const addKey = async () => {
				const value = draft.trim();
				if (!value) return;
				setBusyKey("add");
				try {
					await api.credentialsAddKey(p.name, value);
					setDraft("");
					setAdding(false);
					onChanged();
				} catch (e) {
					onError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusyKey(null);
				}
			};
			const removeKey = async (keyId) => {
				setBusyKey(keyId);
				try {
					await api.credentialsRemoveKey(p.name, keyId);
					setConfirmKeyId(null);
					onChanged();
				} catch (e) {
					onError(e instanceof Error ? e.message : String(e));
				} finally {
					setBusyKey(null);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [
					keys.map((k) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							fontSize: 13,
							minHeight: 28
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontFamily: "var(--ds-font-family-code, ui-monospace, Menlo, Consolas, monospace)",
									color: text.primary,
									minWidth: 0,
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap"
								},
								children: k.hint
							}),
							!k.healthy && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 5,
									fontSize: 12,
									color: state.danger,
									whiteSpace: "nowrap"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
									width: 6,
									height: 6,
									borderRadius: "50%",
									background: state.danger
								} }), t("keyAuthError")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									marginLeft: "auto",
									display: "inline-flex",
									alignItems: "center",
									gap: 6
								},
								children: confirmKeyId === k.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 4,
										background: surface.layer2,
										padding: "2px 6px",
										borderRadius: 6,
										border: `1px solid ${surface.border}`
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 11,
												color: text.secondary
											},
											children: t("confirmDelete")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => void removeKey(k.id),
											disabled: busyKey === k.id,
											style: {
												color: state.danger,
												padding: "0 4px",
												height: 20
											},
											children: t("deleteLabel")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => setConfirmKeyId(null),
											style: {
												padding: "0 4px",
												height: 20
											},
											children: t("cancel")
										})
									]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "ghost",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrashOutline16, { size: 14 }),
									onClick: () => setConfirmKeyId(k.id),
									disabled: busyKey === k.id,
									"aria-label": t("removeKey")
								})
							})
						]
					}, k.id)),
					adding ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							gap: 6,
							alignItems: "center",
							marginTop: 4
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								autoFocus: true,
								type: "password",
								value: draft,
								onChange: (e) => setDraft(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "Enter") addKey();
								},
								placeholder: t("addKeyPlaceholder"),
								style: {
									flex: 1,
									padding: "6px 10px",
									borderRadius: 6,
									border: `1px solid ${surface.border}`,
									background: surface.layer2,
									color: text.primary,
									fontFamily: "inherit",
									fontSize: 13
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "primary",
								onClick: () => void addKey(),
								disabled: busyKey === "add" || !draft.trim(),
								children: t("add")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setAdding(false);
									setDraft("");
								},
								children: t("cancel")
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							marginTop: 4
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: "outline",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlusOutline16, { size: 14 }),
							onClick: () => setAdding(true),
							children: t("addKey")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: "ghost",
							onClick: onTest,
							disabled: busy || keys.length === 0,
							children: busy ? t("testingConnection") : t("testConnection")
						})]
					}),
					testResult && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							fontSize: 12,
							color: testResult.ok ? state.success : state.danger,
							display: "inline-flex",
							alignItems: "center",
							gap: 6,
							marginTop: 4
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
							state: testResult.ok ? "done" : "error",
							size: 8
						}), testResult.ok ? `${t("testOk")} · ${t("testLatencySec", { s: ((testResult.latencyMs ?? 0) / 1e3).toFixed(2) })} · ${t("resultCount", { n: testResult.resultCount ?? 0 })}` : `${t("testFail")}: ${testResult.error?.message ?? ""}`]
					})
				]
			});
		}
		/** Connection settings (Base URL / custom endpoints) as a clean Settings Row. */
		function ConnectionSettingsDisclosure(props) {
			const { t, p, draftBaseUrl, setDraftBaseUrl, onBaseUrl } = props;
			const selfHosted = p.name === "searxng";
			const isConfigured = !!p.baseUrlConfigured;
			const [open, setOpen] = (0, react.useState)(selfHosted || isConfigured);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dswt-settings-row clickable",
					onClick: () => setOpen(!open),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-icon",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconConsole, {})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-main",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-row-title",
								children: t("connectionSettings")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-trailing",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 13,
									color: isConfigured ? "var(--dsw-alias-brand-primary)" : text.tertiary
								},
								children: isConfigured ? t("connectionConfigured") : t("connectionDefault")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dswt-row-chevron",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									transform: open ? "rotate(90deg)" : "none",
									transition: "transform .15s ease",
									display: "inline-flex"
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
							})
						})
					]
				}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						padding: "0 16px 14px",
						display: "flex",
						flexDirection: "column",
						gap: 6
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							style: {
								fontSize: 12,
								color: text.secondary
							},
							children: t("serviceAddress")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								gap: 8,
								alignItems: "center"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								value: draftBaseUrl,
								onChange: (e) => setDraftBaseUrl(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "Enter") e.currentTarget.blur();
								},
								onBlur: () => {
									if (draftBaseUrl.trim() !== (p.baseUrlConfigured ? p.baseUrl ?? "" : "")) onBaseUrl(draftBaseUrl.trim());
								},
								placeholder: p.defaultBaseUrl || t("baseUrlPlaceholder"),
								style: {
									flex: 1,
									padding: "6px 10px",
									borderRadius: 6,
									border: `1px solid ${surface.border}`,
									background: surface.layer2,
									color: text.primary,
									fontFamily: "inherit",
									fontSize: 13
								}
							}), isConfigured && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setDraftBaseUrl("");
									onBaseUrl("");
								},
								children: t("restoreDefaultUrl")
							})]
						}),
						p.baseUrlForeign && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								color: state.warning,
								marginTop: 2
							},
							children: t("foreignHostWarning")
						})
					]
				})]
			});
		}
		function ProviderModal(props) {
			adoptWebToolsStyles();
			const { t, p, quota, testResult, busy, showPreferred, inChain, onClose, onToggle, onBaseUrl, onTest, onRefreshQuota, onConfigChanged, onAddToChain } = props;
			const [localError, setLocalError] = (0, react.useState)("");
			const [draftBaseUrl, setDraftBaseUrl] = (0, react.useState)(p.baseUrlConfigured ? p.baseUrl ?? "" : "");
			const [enabled, setEnabled] = (0, react.useState)(p.enabled);
			(0, react.useEffect)(() => {
				setEnabled(p.enabled);
			}, [p.enabled]);
			const handleToggle = (next) => {
				setEnabled(next);
				onToggle(next);
			};
			const base = providerStatusOf({
				...p,
				enabled
			}, quota, inChain);
			const status = base === "ready" ? testOutcomeStatus(testResult) ?? base : base;
			const statusText = {
				ready: t("ready"),
				"rate-limited": t("rateLimited"),
				"auth-error": t("authError"),
				"unreachable": t("unreachable"),
				"not-configured": t("notConfigured"),
				"disabled": t("disabled"),
				"not-in-order": t("notInOrder")
			}[status];
			const statusState = status === "ready" ? "done" : status === "rate-limited" || status === "unreachable" ? "warning" : status === "auth-error" ? "error" : "hollow";
			const statusColor = status === "ready" ? state.success : status === "auth-error" ? state.danger : status === "rate-limited" || status === "unreachable" ? state.warning : text.tertiary;
			const selfHosted = p.name === "searxng";
			const [advancedOpen, setAdvancedOpen] = (0, react.useState)(false);
			const [showRestore, setShowRestore] = (0, react.useState)(false);
			const restoreDraftRef = (0, react.useRef)(null);
			const brand = PROVIDER_BRAND[p.name];
			const sectionTitle = (() => {
				if (p.name === "searxng") return t("connectionSectionTitle");
				if (p.name === "firecrawl" || p.name === "jina") return t("pageReadSettingsTitle");
				if (p.name === "you") return t("searchAndReadSettingsTitle");
				return t("searchSettingsTitle");
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				onClose,
				title: p.label,
				headless: true,
				className: "dswt-modal-dialog",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dswt-modal-body",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-provider-header",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-provider-identity",
								children: [brand && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
									src: brand.icon,
									alt: p.label,
									className: "dswt-provider-logo"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dswt-provider-title-stack",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
										className: "dswt-provider-name",
										children: p.label
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dswt-provider-meta",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(`capability.${p.name}`) || "" }), showPreferred && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["· ", t("preferredProviderLabel")] })]
									})]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-provider-actions",
								style: {
									display: "flex",
									alignItems: "center",
									gap: 8
								},
								children: [
									enabled && inChain && status === "ready" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 5
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
											state: "done",
											size: 8
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												color: state.success,
												fontWeight: 500,
												fontSize: 12
											},
											children: statusText || t("ready")
										})]
									}),
									status !== "ready" && status !== "disabled" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 5
										},
										children: [statusState === "hollow" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											"aria-hidden": true,
											style: {
												width: 8,
												height: 8,
												borderRadius: "50%",
												border: `1.5px solid ${text.tertiary}`,
												flex: "none",
												boxSizing: "border-box"
											}
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
											state: statusState,
											size: 8
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												color: statusColor,
												fontWeight: 500,
												fontSize: 12
											},
											children: statusText
										})]
									}),
									enabled && !inChain && onAddToChain && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										onClick: onAddToChain,
										style: {
											padding: "0 8px",
											height: 22,
											fontSize: 12,
											flex: "none"
										},
										children: ["+ ", t("addToChain")]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
										width: 1,
										height: 14,
										background: surface.border,
										opacity: .6
									} }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 6
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 12,
												color: enabled ? text.secondary : text.tertiary,
												fontWeight: 500
											},
											children: enabled ? t("enabledLabel") : t("disabledLabel")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
											checked: enabled,
											onChange: handleToggle,
											label: enabled ? t("enabledLabel") : t("disabledLabel")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onClose,
										"aria-label": t("close"),
										className: "dswt-modal-close-btn",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCloseOutline16, { size: 16 })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsGroup, {
							title: t("accountTitle"),
							dividers: "inset",
							children: [
								!selfHosted && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CredentialDisclosure, {
									t,
									p,
									onChanged: onConfigChanged,
									onError: setLocalError,
									onTest,
									busy,
									testResult
								}),
								!selfHosted && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaCard, {
									quota,
									providerName: p.name,
									t,
									onRefresh: onRefreshQuota,
									embedded: true
								}),
								(selfHosted || p.baseUrl !== void 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionSettingsDisclosure, {
									t,
									p,
									draftBaseUrl,
									setDraftBaseUrl,
									onBaseUrl
								})
							]
						}),
						hasProviderPreferences(p.name) && p.options && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsGroup, {
							title: sectionTitle,
							dividers: "none",
							action: showRestore ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => restoreDraftRef.current?.(),
								style: {
									fontSize: 12,
									padding: "0 4px",
									height: 20,
									color: text.secondary
								},
								children: t("prefsRestore")
							}) : void 0,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-search-card-inner",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderPreferencesSection, {
									t,
									p,
									onConfigChanged,
									onRestoreDraft: (fn) => {
										restoreDraftRef.current = fn;
									},
									onCustomizedChange: (customized) => setShowRestore(customized)
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsGroup, {
							dividers: "none",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										color: text.secondary
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSettingsOutline16, { size: 16 })
								}),
								title: t("advancedSettingsTitle"),
								chevron: true,
								isLast: true,
								onClick: () => setAdvancedOpen(!advancedOpen)
							}), advancedOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeveloperOptions, {
								t,
								p,
								onConfigChanged
							})]
						}),
						localError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								color: state.danger,
								fontSize: 12
							},
							children: localError
						})
					]
				})
			});
		}
		//#endregion
		//#region src/shared/custom-provider-types.ts
		/** Classify a protocol into its primary access mode. */
		function accessModeOf(protocol) {
			if (protocol === "tavily-compatible") return "compatible";
			if (protocol === "searxng-json") return "template";
			return "custom";
		}
		const PROTOCOL_DEFAULTS = {
			"tavily-compatible": {
				method: "POST",
				encoding: "json",
				searchPath: "/search",
				queryField: "query",
				limitField: "max_results",
				response: {
					itemsPath: "results",
					urlPath: "url",
					titlePath: "title",
					snippetPath: "content",
					publishedAtPath: "published_date",
					answerPath: "answer"
				}
			},
			"searxng-json": {
				method: "GET",
				encoding: "query",
				searchPath: "/search",
				queryField: "q",
				staticParams: { format: "json" },
				response: {
					itemsPath: "results",
					urlPath: "url",
					titlePath: "title",
					snippetPath: "content",
					publishedAtPath: "publishedDate",
					answerPath: "answer"
				}
			},
			"generic-json": {
				method: "GET",
				encoding: "query",
				searchPath: "/search",
				queryField: "q",
				limitField: "limit",
				response: {
					itemsPath: "results",
					urlPath: "url",
					titlePath: "title",
					snippetPath: "snippet"
				}
			}
		};
		const CUSTOM_PRESETS = [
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
						encoding: "json"
					},
					auth: { mode: "bearer" },
					request: { bodyTemplate: {
						query: "{{query}}",
						count: "{{maxResults}}",
						need_content: false
					} },
					response: {
						itemsPath: "results",
						urlPath: "url",
						titlePath: "title",
						snippetPath: "summary"
					}
				}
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
						encoding: "json"
					},
					auth: { mode: "bearer" },
					request: { bodyTemplate: {
						search_query: "{{query}}",
						search_engine: "search_std",
						count: "{{maxResults}}"
					} },
					response: {
						itemsPath: "search_result",
						urlPath: "link",
						titlePath: "title",
						snippetPath: "content",
						publishedAtPath: "publish_date"
					}
				}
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
						encoding: "json"
					},
					auth: { mode: "bearer" },
					request: { bodyTemplate: {
						query: "{{query}}",
						summary: true,
						count: "{{maxResults}}"
					} },
					response: {
						itemsPath: "data.webPages.value",
						urlPath: "url",
						titlePath: "name",
						snippetPath: "summary",
						publishedAtPath: "datePublished"
					}
				}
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
						encoding: "json"
					},
					auth: {
						mode: "api-key-header",
						headerName: "X-API-KEY"
					},
					request: {
						queryField: "q",
						limitField: "num"
					},
					response: {
						itemsPath: "organic",
						urlPath: "link",
						titlePath: "title",
						snippetPath: "snippet",
						publishedAtPath: "date"
					}
				}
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
						encoding: "query"
					},
					auth: { mode: "none" },
					request: {
						queryField: "q",
						staticParams: { format: "json" }
					},
					response: {
						itemsPath: "results",
						urlPath: "url",
						titlePath: "title",
						snippetPath: "content",
						publishedAtPath: "publishedDate"
					}
				}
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
						encoding: "json"
					},
					auth: { mode: "none" },
					request: { bodyTemplate: {
						query: { multi_match: {
							query: "{{query}}",
							fields: [
								"title",
								"content",
								"text"
							]
						} },
						size: "{{maxResults}}"
					} },
					response: {
						itemsPath: "hits.hits",
						urlPath: "_source.url",
						titlePath: "_source.title",
						snippetPath: "_source.content"
					}
				}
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
						encoding: "json"
					},
					auth: { mode: "bearer" },
					request: {
						queryField: "query",
						limitField: "max_results"
					},
					response: {
						itemsPath: "results",
						urlPath: "url",
						titlePath: "title",
						snippetPath: "content",
						publishedAtPath: "published_date",
						answerPath: "answer"
					}
				}
			}
		];
		//#endregion
		//#region src/client/CustomProviderFields.tsx
		/**
		* dsh-web-tools — Custom Provider configuration fields component.
		*
		* Implements three clean access paths:
		*  1. Compatible API (e.g. Tavily Compatible) — reuses native logic, no mapping needed.
		*  2. Protocol Template (e.g. SearXNG JSON) — preconfigures request and response mappings.
		*  3. Custom JSON API (Generic JSON) — flexible request/response mapping for arbitrary in-house APIs.
		*
		* All technical mapping fields are neatly folded by default for preset modes.
		*
		* @module
		*/
		function CustomProviderFields(props) {
			const { t, draft, credentialValue, basicPassword = "", hasStoredCredential = false, onChange, onCredentialChange, onBasicPasswordChange, onValidationErrorChange } = props;
			const currentMode = accessModeOf(draft.protocol);
			const [advancedOpen, setAdvancedOpen] = (0, react.useState)(draft.protocol === "generic-json");
			const [activePresetId, setActivePresetId] = (0, react.useState)(null);
			const [bodyMode, setBodyMode] = (0, react.useState)(() => draft.request?.bodyTemplate ? "template" : "standard");
			const [bodyTemplateText, setBodyTemplateText] = (0, react.useState)(() => draft.request?.bodyTemplate ? JSON.stringify(draft.request.bodyTemplate, null, 2) : "");
			const [bodyJsonError, setBodyJsonError] = (0, react.useState)("");
			const [paramsMode, setParamsMode] = (0, react.useState)(() => draft.request?.paramsTemplate && Object.keys(draft.request.paramsTemplate).length > 0 ? "template" : "standard");
			(0, react.useEffect)(() => {
				if (draft.request?.bodyTemplate) {
					setBodyMode("template");
					setBodyTemplateText(JSON.stringify(draft.request.bodyTemplate, null, 2));
					setBodyJsonError("");
					onValidationErrorChange?.(null);
				} else {
					setBodyMode("standard");
					setBodyJsonError("");
					onValidationErrorChange?.(null);
				}
				if (draft.request?.paramsTemplate && Object.keys(draft.request.paramsTemplate).length > 0) setParamsMode("template");
				else setParamsMode("standard");
			}, [draft.protocol]);
			const updateHeaderKey = (oldKey, newKey) => {
				const cur = { ...draft.request?.headers ?? {} };
				const val = cur[oldKey] ?? "";
				delete cur[oldKey];
				if (newKey.trim()) cur[newKey.trim()] = val;
				onChange({ request: {
					...draft.request,
					headers: Object.keys(cur).length > 0 ? cur : void 0
				} });
			};
			const updateHeaderValue = (key, val) => {
				const cur = { ...draft.request?.headers ?? {} };
				cur[key] = val;
				onChange({ request: {
					...draft.request,
					headers: cur
				} });
			};
			const removeHeader = (key) => {
				const cur = { ...draft.request?.headers ?? {} };
				delete cur[key];
				onChange({ request: {
					...draft.request,
					headers: Object.keys(cur).length > 0 ? cur : void 0
				} });
			};
			const addHeader = () => {
				const cur = { ...draft.request?.headers ?? {} };
				let newKey = "X-Custom-Header";
				let counter = 1;
				while (newKey in cur) newKey = `X-Custom-Header-${counter++}`;
				cur[newKey] = "{{apiKey}}";
				onChange({ request: {
					...draft.request,
					headers: cur
				} });
			};
			const updateParamKey = (oldKey, newKey) => {
				const cur = { ...draft.request?.paramsTemplate ?? {} };
				const val = cur[oldKey] ?? "";
				delete cur[oldKey];
				if (newKey.trim()) cur[newKey.trim()] = val;
				onChange({ request: {
					...draft.request,
					paramsTemplate: Object.keys(cur).length > 0 ? cur : void 0
				} });
			};
			const updateParamValue = (key, val) => {
				const cur = { ...draft.request?.paramsTemplate ?? {} };
				cur[key] = val;
				onChange({ request: {
					...draft.request,
					paramsTemplate: cur
				} });
			};
			const removeParam = (key) => {
				const cur = { ...draft.request?.paramsTemplate ?? {} };
				delete cur[key];
				onChange({ request: {
					...draft.request,
					paramsTemplate: Object.keys(cur).length > 0 ? cur : void 0
				} });
			};
			const addParam = () => {
				const cur = { ...draft.request?.paramsTemplate ?? {} };
				let newKey = "query";
				let counter = 1;
				while (newKey in cur) newKey = `param${counter++}`;
				cur[newKey] = "{{query}}";
				onChange({ request: {
					...draft.request,
					paramsTemplate: cur
				} });
			};
			const handleAccessModeChange = (mode) => {
				let nextProtocol = "generic-json";
				let defaultName = draft.name;
				if (mode === "compatible") {
					nextProtocol = "tavily-compatible";
					if (!draft.name || draft.name.startsWith("SearXNG") || draft.name.includes("自建")) defaultName = "Tavily 兼容网关";
				} else if (mode === "template") {
					nextProtocol = "searxng-json";
					if (!draft.name || draft.name.includes("Tavily") || draft.name.includes("自建")) defaultName = "自建 SearXNG";
				} else {
					nextProtocol = "generic-json";
					if (!draft.name) defaultName = "自建搜索服务";
				}
				const defs = PROTOCOL_DEFAULTS[nextProtocol];
				const defaultAuthMode = mode === "template" ? "none" : mode === "compatible" ? "bearer" : "api-key-header";
				onChange({
					protocol: nextProtocol,
					name: defaultName,
					endpoint: {
						baseUrl: draft.endpoint.baseUrl,
						searchPath: defs.searchPath,
						method: defs.method,
						encoding: defs.encoding
					},
					auth: {
						mode: defaultAuthMode,
						...defaultAuthMode === "api-key-header" ? { headerName: "x-api-key" } : {}
					},
					request: {
						queryField: defs.queryField,
						...defs.limitField ? { limitField: defs.limitField } : {},
						...defs.staticParams ? { staticParams: defs.staticParams } : {}
					},
					response: { ...defs.response }
				});
				setActivePresetId(null);
				setAdvancedOpen(mode === "custom");
			};
			const handleAuthModeChange = (mode) => {
				onChange({ auth: {
					mode,
					...mode === "api-key-header" ? { headerName: draft.auth.headerName || "x-api-key" } : {}
				} });
			};
			const urlSuggestsSearxng = currentMode !== "template" && (draft.endpoint.baseUrl.includes(":8080") || draft.endpoint.baseUrl.toLowerCase().includes("searx"));
			const handleApplyPreset = (preset) => {
				setActivePresetId(preset.id);
				onChange({
					...preset.draft,
					enabled: draft.enabled ?? true
				});
				setAdvancedOpen(preset.draft.protocol === "generic-json");
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 16
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: "dswt-field-label",
						children: t("presetTemplatesLabel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dswt-preset-grid",
						children: CUSTOM_PRESETS.map((p) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `dswt-preset-chip${activePresetId === p.id ? " active" : ""}`,
							title: p.description,
							onClick: () => handleApplyPreset(p),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "+" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: p.name })]
						}, p.id))
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dswt-field-label",
							children: t("accessModeLabel")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
							style: { width: "100%" },
							options: [
								{
									value: "compatible",
									label: t("accessModeCompatible")
								},
								{
									value: "template",
									label: t("accessModeTemplate")
								},
								{
									value: "custom",
									label: t("accessModeCustom")
								}
							],
							value: currentMode,
							onChange: handleAccessModeChange
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								marginTop: 6,
								fontSize: 12,
								color: text.tertiary,
								lineHeight: 1.45
							},
							children: [
								currentMode === "compatible" && t("compatibleProtocolDesc"),
								currentMode === "template" && t("templateProtocolDesc"),
								currentMode === "custom" && t("customProtocolDesc")
							]
						})
					] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-field-card",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "grid",
								gridTemplateColumns: "1fr 1fr",
								gap: 10
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: "dswt-field-label",
								children: t("customProviderName")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dswt-field-input",
								value: draft.name,
								onChange: (e) => onChange({ name: e.target.value }),
								placeholder: t("customProviderNamePlaceholder")
							})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: "dswt-field-label",
								children: t("customProviderDescription")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dswt-field-input",
								value: draft.description ?? "",
								onChange: (e) => onChange({ description: e.target.value }),
								placeholder: t("customProviderDescriptionPlaceholder")
							})] })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: "dswt-field-label",
								children: t("serviceAddress")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dswt-field-input",
								value: draft.endpoint.baseUrl,
								onChange: (e) => onChange({ endpoint: {
									...draft.endpoint,
									baseUrl: e.target.value
								} }),
								placeholder: currentMode === "template" ? "http://127.0.0.1:8080" : currentMode === "compatible" ? "https://gateway.example.com" : "https://search.example.com 或 http://192.168.1.50:8080"
							}),
							urlSuggestsSearxng && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleAccessModeChange("template"),
								style: {
									marginTop: 6,
									padding: "4px 9px",
									borderRadius: 6,
									border: "none",
									background: "color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent)",
									color: "var(--dsw-alias-brand-primary)",
									fontSize: 11,
									fontWeight: 500,
									cursor: "pointer",
									display: "inline-flex",
									alignItems: "center",
									gap: 4
								},
								children: t("detectedSearxngHint")
							})
						] })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-field-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										fontSize: 13,
										fontWeight: 600,
										color: text.primary
									},
									children: t("authMode")
								}), currentMode === "template" && draft.auth.mode === "none" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 11,
										color: text.tertiary
									},
									children: t("searxngDefaultHint")
								})]
							}),
							currentMode === "custom" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "api-key-header",
										label: t("authModeApiKeyHeader")
									},
									{
										value: "bearer",
										label: t("authModeBearer")
									},
									{
										value: "basic",
										label: t("authModeBasic")
									},
									{
										value: "none",
										label: t("authModeNone")
									}
								],
								value: draft.auth.mode,
								onChange: handleAuthModeChange
							}) : currentMode === "template" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								style: { width: "100%" },
								options: [
									{
										value: "none",
										label: t("authModeNone")
									},
									{
										value: "basic",
										label: t("authModeBasic")
									},
									{
										value: "bearer",
										label: t("authModeBearer")
									}
								],
								value: draft.auth.mode,
								onChange: handleAuthModeChange
							}) : null,
							draft.auth.mode === "api-key-header" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: "dswt-field-label",
								children: t("authHeaderName")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dswt-field-input",
								value: draft.auth.headerName ?? "x-api-key",
								onChange: (e) => onChange({ auth: {
									...draft.auth,
									headerName: e.target.value
								} }),
								placeholder: "x-api-key"
							})] }),
							draft.auth.mode === "basic" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "grid",
									gridTemplateColumns: "1fr 1fr",
									gap: 10
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dswt-field-label",
									children: t("username")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "dswt-field-input",
									value: credentialValue,
									onChange: (e) => onCredentialChange(e.target.value),
									placeholder: hasStoredCredential ? t("apiKeyConfigured") : t("username")
								})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dswt-field-label",
									children: t("password")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "dswt-field-input",
									type: "password",
									value: basicPassword,
									onChange: (e) => onBasicPasswordChange?.(e.target.value),
									placeholder: hasStoredCredential ? "••••••••" : t("password")
								})] })]
							}) : draft.auth.mode !== "none" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dswt-field-label",
								children: [t("credentialValue"), hasStoredCredential && !credentialValue && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: {
										marginLeft: 8,
										color: state.success,
										fontSize: 11
									},
									children: [
										"(",
										t("apiKeyConfigured"),
										")"
									]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dswt-field-input",
								type: "password",
								value: credentialValue,
								onChange: (e) => onCredentialChange(e.target.value),
								placeholder: hasStoredCredential ? t("credentialPlaceholder") + " (" + t("apiKeyConfigured") + ")" : t("credentialPlaceholder")
							})] }) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-disclosure-card",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setAdvancedOpen(!advancedOpen),
							className: "dswt-disclosure-trigger",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									alignItems: "flex-start",
									gap: 2
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("advancedMappingFold") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 11,
										color: text.tertiary,
										fontWeight: 400
									},
									children: currentMode === "custom" ? t("requestSettings") : t("advancedMappingFoldDesc")
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									transform: advancedOpen ? "rotate(90deg)" : "none",
									transition: "transform .15s ease",
									display: "inline-flex",
									color: text.tertiary
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRightOutline14, { size: 14 })
							})]
						}), advancedOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-disclosure-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										fontSize: 12,
										fontWeight: 600,
										color: text.secondary,
										marginBottom: 8
									},
									children: t("requestSettings")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "grid",
										gridTemplateColumns: "1fr 1fr",
										gap: 10
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: "dswt-field-label",
										children: t("searchPath")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: "dswt-field-input",
										value: draft.endpoint.searchPath,
										onChange: (e) => onChange({ endpoint: {
											...draft.endpoint,
											searchPath: e.target.value
										} }),
										placeholder: "/search"
									})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: "dswt-field-label",
										children: t("method")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										className: "dswt-field-select",
										value: draft.endpoint.method,
										onChange: (e) => onChange({ endpoint: {
											...draft.endpoint,
											method: e.target.value
										} }),
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "GET",
											children: "GET"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "POST",
											children: "POST"
										})]
									})] })]
								}),
								draft.endpoint.method === "POST" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: { marginTop: 10 },
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: "dswt-field-label",
										children: t("encoding")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
										style: { width: "100%" },
										options: [
											{
												value: "json",
												label: t("encodingJson")
											},
											{
												value: "form",
												label: t("encodingForm")
											},
											{
												value: "query",
												label: t("encodingQuery")
											}
										],
										value: draft.endpoint.encoding,
										onChange: (encoding) => onChange({ endpoint: {
											...draft.endpoint,
											encoding
										} })
									})]
								}),
								draft.endpoint.method === "POST" && draft.endpoint.encoding === "json" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: { marginTop: 10 },
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("requestBodyMode")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
											style: { width: "100%" },
											options: [{
												value: "standard",
												label: t("bodyModeStandard")
											}, {
												value: "template",
												label: t("bodyModeTemplate")
											}],
											value: bodyMode,
											onChange: (mode) => {
												setBodyMode(mode);
												if (mode === "standard") {
													setBodyJsonError("");
													onValidationErrorChange?.(null);
													onChange({ request: {
														...draft.request,
														bodyTemplate: void 0,
														queryField: draft.request?.queryField ?? "q"
													} });
												} else {
													const defaultTemplate = {
														query: "{{query}}",
														limit: "{{maxResults}}"
													};
													onChange({ request: {
														...draft.request,
														bodyTemplate: draft.request?.bodyTemplate ?? defaultTemplate
													} });
													setBodyTemplateText(JSON.stringify(draft.request?.bodyTemplate ?? defaultTemplate, null, 2));
													setBodyJsonError("");
													onValidationErrorChange?.(null);
												}
											}
										}),
										bodyMode === "standard" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "grid",
												gridTemplateColumns: "1fr 1fr",
												gap: 10,
												marginTop: 10
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
												className: "dswt-field-label",
												children: t("queryField")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: "dswt-field-input",
												value: draft.request?.queryField ?? "q",
												onChange: (e) => onChange({ request: {
													...draft.request,
													queryField: e.target.value
												} }),
												placeholder: "q"
											})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
												className: "dswt-field-label",
												children: t("limitField")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: "dswt-field-input",
												value: draft.request?.limitField ?? "",
												onChange: (e) => onChange({ request: {
													...draft.request,
													limitField: e.target.value || void 0,
													queryField: draft.request?.queryField ?? "q"
												} }),
												placeholder: "limit"
											})] })]
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: { marginTop: 10 },
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
													className: "dswt-field-label",
													children: t("bodyTemplateLabel")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
													className: "dswt-field-textarea",
													rows: 5,
													value: bodyTemplateText,
													placeholder: "{\n  \"query\": \"{{query}}\",\n  \"max_results\": \"{{maxResults}}\"\n}",
													onChange: (e) => {
														const val = e.target.value;
														setBodyTemplateText(val);
														try {
															const parsed = JSON.parse(val);
															setBodyJsonError("");
															onValidationErrorChange?.(null);
															onChange({ request: {
																...draft.request,
																bodyTemplate: parsed
															} });
														} catch {
															const err = t("bodyTemplateInvalid");
															setBodyJsonError(err);
															onValidationErrorChange?.(err);
														}
													}
												}),
												bodyJsonError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														fontSize: 11,
														color: state.danger,
														marginTop: 4
													},
													children: bodyJsonError
												}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														fontSize: 11,
														color: text.tertiary,
														marginTop: 4
													},
													children: t("bodyTemplateDesc")
												})
											]
										})
									]
								}) : draft.endpoint.encoding === "query" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: { marginTop: 10 },
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("paramsMode")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
											style: { width: "100%" },
											options: [{
												value: "standard",
												label: t("paramsModeStandard")
											}, {
												value: "template",
												label: t("paramsModeTemplate")
											}],
											value: paramsMode,
											onChange: (mode) => {
												setParamsMode(mode);
												if (mode === "standard") onChange({ request: {
													...draft.request,
													paramsTemplate: void 0,
													queryField: draft.request?.queryField ?? "q"
												} });
												else {
													const defaultParams = {
														q: "{{query}}",
														limit: "{{maxResults}}"
													};
													onChange({ request: {
														...draft.request,
														paramsTemplate: draft.request?.paramsTemplate ?? defaultParams
													} });
												}
											}
										}),
										paramsMode === "standard" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "grid",
												gridTemplateColumns: "1fr 1fr",
												gap: 10,
												marginTop: 10
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
												className: "dswt-field-label",
												children: t("queryField")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: "dswt-field-input",
												value: draft.request?.queryField ?? "q",
												onChange: (e) => onChange({ request: {
													...draft.request,
													queryField: e.target.value
												} }),
												placeholder: "q"
											})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
												className: "dswt-field-label",
												children: t("limitField")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: "dswt-field-input",
												value: draft.request?.limitField ?? "",
												onChange: (e) => onChange({ request: {
													...draft.request,
													limitField: e.target.value || void 0,
													queryField: draft.request?.queryField ?? "q"
												} }),
												placeholder: "limit"
											})] })]
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: { marginTop: 10 },
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													display: "flex",
													flexDirection: "column",
													gap: 6
												},
												children: [Object.entries(draft.request?.paramsTemplate ?? {}).map(([pKey, pVal], idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														display: "grid",
														gridTemplateColumns: "1fr 1fr auto",
														gap: 8,
														alignItems: "center"
													},
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
															className: "dswt-field-input",
															value: pKey,
															placeholder: t("paramKeyPlaceholder"),
															onChange: (e) => updateParamKey(pKey, e.target.value)
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
															className: "dswt-field-input",
															value: pVal,
															placeholder: t("paramValPlaceholder"),
															onChange: (e) => updateParamValue(pKey, e.target.value)
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => removeParam(pKey),
															className: "dswt-icon-btn",
															title: t("deleteLabel") || "Delete",
															children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrashOutline16, { size: 14 })
														})
													]
												}, idx)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: addParam,
													className: "dswt-secondary-btn",
													children: t("addParam")
												})]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													fontSize: 11,
													color: text.tertiary,
													marginTop: 4
												},
												children: [
													"支持 ",
													"{{query}}",
													"、",
													"{{maxResults}}",
													"、",
													"{{apiKey}}",
													" 占位符"
												]
											})]
										})
									]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "grid",
										gridTemplateColumns: "1fr 1fr",
										gap: 10,
										marginTop: 10
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: "dswt-field-label",
										children: t("queryField")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: "dswt-field-input",
										value: draft.request?.queryField ?? "q",
										onChange: (e) => onChange({ request: {
											...draft.request,
											queryField: e.target.value
										} }),
										placeholder: "q"
									})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: "dswt-field-label",
										children: t("limitField")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: "dswt-field-input",
										value: draft.request?.limitField ?? "",
										onChange: (e) => onChange({ request: {
											...draft.request,
											limitField: e.target.value || void 0,
											queryField: draft.request?.queryField ?? "q"
										} }),
										placeholder: "limit"
									})] })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										marginTop: 14,
										paddingTop: 12,
										borderTop: `1px solid ${surface.border}`
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("customHeaders")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												fontSize: 11,
												color: text.tertiary,
												marginBottom: 8
											},
											children: t("customHeadersDesc")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												flexDirection: "column",
												gap: 6
											},
											children: [Object.entries(draft.request?.headers ?? {}).map(([hKey, hVal], idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													display: "grid",
													gridTemplateColumns: "1fr 1fr auto",
													gap: 8,
													alignItems: "center"
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
														className: "dswt-field-input",
														value: hKey,
														placeholder: t("headerNamePlaceholder"),
														onChange: (e) => updateHeaderKey(hKey, e.target.value)
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
														className: "dswt-field-input",
														value: hVal,
														placeholder: t("headerValuePlaceholder"),
														onChange: (e) => updateHeaderValue(hKey, e.target.value)
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => removeHeader(hKey),
														className: "dswt-icon-btn",
														title: t("deleteLabel") || "Delete",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrashOutline16, { size: 14 })
													})
												]
											}, idx)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: addHeader,
												className: "dswt-secondary-btn",
												children: t("addHeader")
											})]
										})
									]
								})
							] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									paddingTop: 12,
									borderTop: `1px solid ${surface.border}`
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											fontSize: 12,
											fontWeight: 600,
											color: text.secondary,
											marginBottom: 8
										},
										children: t("responseMappingSettings")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "grid",
											gridTemplateColumns: "1fr 1fr",
											gap: 10
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("itemsPath")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dswt-field-input",
											value: draft.response?.itemsPath ?? "results",
											onChange: (e) => onChange({ response: {
												...draft.response,
												itemsPath: e.target.value,
												urlPath: draft.response?.urlPath ?? "url"
											} }),
											placeholder: "results"
										})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("urlPath")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dswt-field-input",
											value: draft.response?.urlPath ?? "url",
											onChange: (e) => onChange({ response: {
												...draft.response,
												urlPath: e.target.value,
												itemsPath: draft.response?.itemsPath ?? "results"
											} }),
											placeholder: "url"
										})] })]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "grid",
											gridTemplateColumns: "1fr 1fr",
											gap: 10,
											marginTop: 10
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("titlePath")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dswt-field-input",
											value: draft.response?.titlePath ?? "",
											onChange: (e) => onChange({ response: {
												...draft.response,
												titlePath: e.target.value || void 0,
												itemsPath: draft.response?.itemsPath ?? "results",
												urlPath: draft.response?.urlPath ?? "url"
											} }),
											placeholder: "title"
										})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
											className: "dswt-field-label",
											children: t("snippetPath")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dswt-field-input",
											value: draft.response?.snippetPath ?? "",
											onChange: (e) => onChange({ response: {
												...draft.response,
												snippetPath: e.target.value || void 0,
												itemsPath: draft.response?.itemsPath ?? "results",
												urlPath: draft.response?.urlPath ?? "url"
											} }),
											placeholder: "content 或 snippet"
										})] })]
									})
								]
							})]
						})]
					})
				]
			});
		}
		//#endregion
		//#region src/client/CustomProviderEditor.tsx
		/**
		* dsh-web-tools — Custom Provider Editor Modal.
		*
		* Full modal for creating and editing operator-defined custom search providers:
		*  - Full draft state kept in component memory (never writes on blur)
		*  - Testing draft before saving (calls `sources/test`)
		*  - Clear feedback on test outcome, latency, result count, and errors
		*  - Option to add to active search routing order immediately on save
		*  - Safe credential management without echoing keys
		*
		* @module
		*/
		function initialDraftFor(p) {
			if (p && p.custom) {
				const protocol = p.protocol ?? "tavily-compatible";
				const defaults = PROTOCOL_DEFAULTS[protocol];
				const customCfg = p.customConfig;
				return {
					name: p.label,
					description: p.description,
					enabled: p.enabled,
					protocol,
					endpoint: {
						baseUrl: customCfg?.endpoint?.baseUrl ?? p.baseUrl ?? "",
						searchPath: customCfg?.endpoint?.searchPath ?? defaults.searchPath,
						method: customCfg?.endpoint?.method ?? defaults.method,
						encoding: customCfg?.endpoint?.encoding ?? defaults.encoding
					},
					auth: {
						mode: p.authMode ?? "bearer",
						...customCfg?.auth?.headerName ? { headerName: customCfg.auth.headerName } : {}
					},
					request: customCfg?.request ?? {
						queryField: defaults.queryField,
						limitField: defaults.limitField
					},
					response: customCfg?.response ?? { ...defaults.response }
				};
			}
			const defaultProtocol = "tavily-compatible";
			const def = PROTOCOL_DEFAULTS[defaultProtocol];
			return {
				name: "Tavily 兼容网关",
				description: "",
				enabled: true,
				protocol: defaultProtocol,
				endpoint: {
					baseUrl: "",
					searchPath: def.searchPath,
					method: def.method,
					encoding: def.encoding
				},
				auth: { mode: "bearer" },
				request: {
					queryField: def.queryField,
					limitField: def.limitField
				},
				response: { ...def.response }
			};
		}
		function CustomProviderEditor(props) {
			adoptWebToolsStyles();
			const { open, onClose, provider, onSaved, onDeleted, t } = props;
			const isEditing = !!provider?.custom;
			const [draft, setDraft] = (0, react.useState)(() => initialDraftFor(provider));
			const [credentialValue, setCredentialValue] = (0, react.useState)("");
			const [basicPassword, setBasicPassword] = (0, react.useState)("");
			const [addToOrder, setAddToOrder] = (0, react.useState)(!isEditing);
			const [testQuery, setTestQuery] = (0, react.useState)("OpenAI");
			const [testing, setTesting] = (0, react.useState)(false);
			const [testResult, setTestResult] = (0, react.useState)(null);
			const [saving, setSaving] = (0, react.useState)(false);
			const [deleting, setDeleting] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const [validationError, setValidationError] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				setDraft(initialDraftFor(provider));
				setCredentialValue("");
				setBasicPassword("");
				setTestResult(null);
				setError("");
				setValidationError(null);
				setAddToOrder(!isEditing);
			}, [provider, isEditing]);
			if (!open) return null;
			const handleDraftChange = (patch) => {
				setDraft((prev) => ({
					...prev,
					...patch
				}));
				setTestResult(null);
				setError("");
			};
			const handleTest = async () => {
				if (validationError) {
					setError(validationError);
					return;
				}
				if (!draft.endpoint.baseUrl.trim()) {
					setError(t("baseUrlPlaceholder"));
					return;
				}
				setTesting(true);
				setError("");
				try {
					const isCandidateKey = !!(credentialValue || basicPassword);
					const payload = {
						sourceId: isEditing ? provider.name : void 0,
						draft,
						credential: {
							mode: isEditing && !isCandidateKey ? "stored" : "candidate",
							value: credentialValue || void 0,
							username: credentialValue || void 0,
							password: basicPassword || void 0
						},
						query: testQuery || "OpenAI"
					};
					let res = await api.sourceTest(payload);
					if (!res.ok && res.error?.code === "conflict") {
						if (window.confirm(res.error.message || t("confirmLocalOrHttpTarget", { target: draft.endpoint.baseUrl }))) res = await api.sourceTest({
							...payload,
							confirmTarget: true
						});
					}
					setTestResult(res);
					if (!res.ok && res.error) setError(res.error.message);
				} catch (err) {
					setError(err instanceof Error ? err.message : String(err));
				} finally {
					setTesting(false);
				}
			};
			const handleSave = async () => {
				if (validationError) {
					setError(validationError);
					return;
				}
				if (!draft.name.trim()) {
					setError(t("customProviderName") + " " + t("notConfigured"));
					return;
				}
				if (!draft.endpoint.baseUrl.trim()) {
					setError(t("serviceAddress") + " " + t("notConfigured"));
					return;
				}
				setSaving(true);
				setError("");
				try {
					let credentialPayload = void 0;
					if (draft.auth.mode === "basic") {
						if (credentialValue || basicPassword) credentialPayload = {
							operation: "set",
							username: credentialValue,
							password: basicPassword
						};
					} else if (draft.auth.mode !== "none") {
						if (credentialValue) credentialPayload = {
							operation: "set",
							value: credentialValue
						};
					}
					try {
						if (isEditing) {
							const res = await api.sourceUpdate(provider.name, provider.revision ?? 1, draft, credentialPayload);
							await onSaved(res.id, false);
						} else {
							const res = await api.sourceCreate(draft, credentialPayload);
							await onSaved(res.id, addToOrder);
						}
						onClose();
					} catch (saveErr) {
						if (saveErr?.code === "conflict" && saveErr?.message?.includes("是否允许")) {
							if (window.confirm(saveErr.message)) {
								if (isEditing) {
									const res = await api.sourceUpdate(provider.name, provider.revision ?? 1, draft, credentialPayload, true);
									await onSaved(res.id, false);
								} else {
									const res = await api.sourceCreate(draft, credentialPayload, true);
									await onSaved(res.id, addToOrder);
								}
								onClose();
								return;
							}
						}
						throw saveErr;
					}
				} catch (err) {
					setError(err instanceof Error ? err.message : String(err));
				} finally {
					setSaving(false);
				}
			};
			const handleDelete = async () => {
				if (!provider?.name) return;
				if (!window.confirm(t("confirmDeleteCustomProvider"))) return;
				setDeleting(true);
				setError("");
				try {
					await api.sourceDelete(provider.name);
					await onDeleted?.(provider.name);
					onClose();
				} catch (err) {
					setError(err instanceof Error ? err.message : String(err));
				} finally {
					setDeleting(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				onClose,
				title: isEditing ? t("editCustomProvider") : t("addCustomProvider"),
				headless: true,
				className: "dswt-modal-dialog dswt-custom-editor-modal",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dswt-editor-shell",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-editor-header",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-provider-identity",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										width: 34,
										height: 34,
										borderRadius: 9,
										background: surface.layer2,
										border: `1px solid ${surface.border}`,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										flexShrink: 0,
										color: text.secondary
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSearchOutline16, { size: 16 })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dswt-provider-title-stack",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
										className: "dswt-provider-name",
										style: {
											fontSize: 17,
											lineHeight: "22px"
										},
										children: isEditing ? draft.name || t("editCustomProvider") : t("addCustomProvider")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dswt-provider-meta",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("customProviderTag") })
									})]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-provider-actions",
								style: { paddingTop: 0 },
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									"aria-label": t("close"),
									className: "dswt-modal-close-btn",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCloseOutline16, { size: 16 })
								})
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-editor-scroll",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CustomProviderFields, {
									t,
									draft,
									credentialValue,
									basicPassword,
									hasStoredCredential: provider?.keyConfigured,
									onChange: handleDraftChange,
									onCredentialChange: setCredentialValue,
									onBasicPasswordChange: setBasicPassword,
									onValidationErrorChange: setValidationError
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dswt-field-card",
									style: { gap: 10 },
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												fontSize: 13,
												fontWeight: 600,
												color: text.primary
											},
											children: t("testDraft")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												gap: 8,
												alignItems: "center"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: "dswt-field-input",
												style: { flex: 1 },
												value: testQuery,
												onChange: (e) => setTestQuery(e.target.value),
												placeholder: "OpenAI"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												size: "sm",
												variant: "outline",
												onClick: () => void handleTest(),
												disabled: testing || saving || !!validationError,
												style: {
													height: 36,
													flex: "none"
												},
												children: testing ? t("testingDraft") : t("testDraft")
											})]
										}),
										testResult && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: `dswt-test-result ${testResult.ok ? "ok" : "err"}`,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														display: "flex",
														alignItems: "center",
														gap: 6,
														fontWeight: 500,
														color: testResult.ok ? state.success : state.danger
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
														state: testResult.ok ? "done" : "error",
														size: 8
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: testResult.ok ? t("testDraftSuccess", {
														n: testResult.resultCount ?? 0,
														ms: testResult.latencyMs ?? 0
													}) : t("testDraftFailed", { msg: testResult.error?.message ?? "Error" }) })]
												}),
												!testResult.ok && testResult.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														marginTop: 2,
														color: text.secondary,
														fontSize: 11,
														lineHeight: 1.45
													},
													children: testResult.error.code === "network" || testResult.error.code === "timeout" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("errorActionHintConnect") }) : testResult.error.code === "auth" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("errorActionHintAuth") }) : testResult.error.code === "invalid-response" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("errorActionHintProtocol") }) : testResult.error.code === "mapping-error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("errorActionHintMapping") }) : null
												}),
												testResult.ok && testResult.results && testResult.results.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														marginTop: 4,
														color: text.secondary,
														display: "flex",
														flexDirection: "column",
														gap: 2
													},
													children: testResult.results.map((r, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															textOverflow: "ellipsis",
															overflow: "hidden",
															whiteSpace: "nowrap"
														},
														children: ["• ", r.title || r.url]
													}, idx))
												})
											]
										})
									]
								}),
								!isEditing && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8,
										cursor: "pointer",
										fontSize: 13,
										color: text.secondary
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: addToOrder,
										onChange: (e) => setAddToOrder(e.target.checked),
										style: { cursor: "pointer" }
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("addToOrderImmediately") })]
								}),
								error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-test-result err",
									style: { color: state.danger },
									children: error
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-editor-footer",
							style: { justifyContent: isEditing ? "space-between" : "flex-end" },
							children: [isEditing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrashOutline16, { size: 14 }),
								onClick: () => void handleDelete(),
								disabled: deleting || saving,
								style: { color: state.danger },
								children: t("deleteCustomProvider")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									gap: 10
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "ghost",
									onClick: onClose,
									disabled: saving || deleting,
									children: t("cancel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									size: "sm",
									variant: "primary",
									onClick: () => void handleSave(),
									disabled: saving || deleting || !!validationError,
									children: saving ? t("saving") : t("save")
								})]
							})]
						})
					]
				})
			});
		}
		//#endregion
		//#region src/client/WebToolsSection.tsx
		/**
		* dsh-web-tools — Web Search settings page (settings.section, id "web-tools").
		*
		* Information architecture: a one-level Settings page.
		*   - header row: title + enabled switch
		*   - search order summary + "编辑" entry (in-place edit mode: drag to reorder,
		*     pick the routing policy, add/remove providers — no separate dialog)
		*   - Providers: one unified list surface (row per provider → ProviderModal)
		*   - More settings: collapsible low-frequency knobs (timeout, test search)
		*
		* Credentials are NEVER shown as plaintext: the page shows masked hints and
		* manages keys one at a time through Host add/remove endpoints; the Host
		* keeps its existing comma-joined credential string contract.
		* @module
		*/
		/** Local switch (DSH primitives ship no toggle; role=switch keeps it accessible). */
		function Switch(props) {
			const { checked, onChange, label, disabled } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				role: "switch",
				"aria-checked": checked,
				"aria-label": label,
				disabled,
				onClick: () => onChange(!checked),
				style: {
					position: "relative",
					width: 36,
					height: 20,
					borderRadius: 10,
					border: "1px solid " + (checked ? "transparent" : surface.border),
					background: checked ? button.primaryFill : surface.layer2,
					cursor: disabled ? "not-allowed" : "pointer",
					flex: "none",
					padding: 0,
					opacity: disabled ? .6 : 1,
					transition: "background .15s ease"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
					position: "absolute",
					top: 2,
					left: checked ? 18 : 2,
					width: 14,
					height: 14,
					borderRadius: "50%",
					background: checked ? button.primaryText : text.tertiary,
					transition: "left .15s ease"
				} })
			});
		}
		/** 6-dot grip icon for drag handle. */
		function GripIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "12",
				height: "12",
				viewBox: "0 0 16 16",
				fill: "currentColor",
				style: {
					opacity: .35,
					flexShrink: 0,
					cursor: "grab"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "5",
						cy: "3",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11",
						cy: "3",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "5",
						cy: "8",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11",
						cy: "8",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "5",
						cy: "13",
						r: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11",
						cy: "13",
						r: "1.5"
					})
				]
			});
		}
		/** One provider row inside the unified SettingsGroup list. */
		function ProviderRow(props) {
			const { t, p, quota, testResult, inOrder, showPreferred, rank, isLast, editMode, isDragging, isOver, onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd, onRemove, onAdd, onClick } = props;
			const base = providerStatusOf(p, quota, inOrder);
			const status = base === "ready" ? testOutcomeStatus(testResult) ?? base : base;
			const statusText = status === "ready" ? "" : {
				"rate-limited": t("rateLimited"),
				"auth-error": t("authError"),
				"unreachable": t("unreachable"),
				"not-configured": t("notConfigured"),
				"disabled": t("disabled"),
				"not-in-order": t("notInOrder")
			}[status];
			const dotState = status === "rate-limited" || status === "unreachable" ? "warning" : status === "auth-error" ? "error" : "none";
			const statusColor = status === "auth-error" ? state.danger : status === "rate-limited" || status === "unreachable" ? state.warning : text.tertiary;
			const brandIcon = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 6
				},
				children: [
					editMode && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						draggable: true,
						onDragStart,
						onDragEnd,
						title: t("editOrder"),
						className: "dswt-drag-handle",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GripIcon, {})
					}),
					editMode && rank !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dswt-rank-badge",
						children: rank
					}),
					PROVIDER_BRAND[p.name] ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
						src: PROVIDER_BRAND[p.name].icon,
						alt: "",
						width: 22,
						height: 22,
						style: {
							borderRadius: 5,
							flex: "none"
						}
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							width: 22,
							height: 22,
							borderRadius: 5,
							background: surface.layer2,
							border: `1px solid ${surface.border}`,
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							flex: "none"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconGlobeOutline14, { size: 14 })
					})
				]
			});
			const trailing = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 12,
					minWidth: 0
				},
				children: [
					editMode === true ? status !== "ready" && !(editMode === true && status === "not-in-order") ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							minWidth: 0,
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: 6
						},
						children: [dotState !== "none" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
							state: dotState,
							size: 8
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								color: statusColor,
								fontSize: 12,
								whiteSpace: "nowrap",
								overflow: "hidden",
								textOverflow: "ellipsis"
							},
							children: statusText
						})]
					}) : null : status !== "ready" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							width: 220,
							minWidth: 0,
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: 6
						},
						children: [dotState !== "none" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
							state: dotState,
							size: 8
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								color: statusColor,
								fontSize: 12,
								whiteSpace: "nowrap"
							},
							children: statusText
						})]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaInline, {
						quota,
						providerName: p.name,
						t
					}),
					editMode && inOrder && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							onRemove?.();
						},
						"aria-label": t("removeFromChain"),
						title: t("removeFromChain"),
						className: "dswt-remove-chain-btn",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
							width: "10",
							height: "2",
							viewBox: "0 0 10 2",
							fill: "currentColor",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
								width: "10",
								height: "2",
								rx: "1"
							})
						})
					}),
					editMode && !inOrder && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						size: "sm",
						variant: "outline",
						onClick: () => onAdd?.(),
						style: {
							padding: "0 10px",
							height: 26,
							flex: "none"
						},
						children: t("addToChain")
					})
				]
			});
			const titleWithBadge = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 8
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: p.label }),
					p.custom && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 10,
							padding: "1px 5px",
							borderRadius: 4,
							background: surface.layer2,
							border: `1px solid ${surface.border}`,
							color: text.secondary,
							lineHeight: "14px"
						},
						children: t("customProviderTag")
					}),
					showPreferred && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontSize: 11,
							fontWeight: 400,
							color: text.tertiary,
							lineHeight: "16px"
						},
						children: t("preferredProviderLabel")
					})
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				onDragOver,
				onDragLeave,
				onDrop,
				className: isOver ? "dswt-provider-drop-over" : void 0,
				style: {
					background: isDragging ? surface.layer2 : void 0,
					opacity: isDragging ? .4 : 1,
					transition: "background .12s ease"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
					className: "wt-provider-row",
					trailingClassName: "wt-provider-meta",
					icon: brandIcon,
					title: titleWithBadge,
					subtitle: p.custom ? p.description || t("customProviderTag") : t(PROVIDER_CAPABILITY_KEY[p.name] ?? "capability.search"),
					trailing,
					chevron: !editMode,
					isLast,
					insetDivider: true,
					onClick: !editMode ? onClick : void 0
				})
			});
		}
		function accentText() {
			return "var(--dsw-alias-brand-primary)";
		}
		/** Domain rules editor: global blacklist + preferred domains. */
		function DomainRulesBlock(props) {
			const { t, config, onSave } = props;
			const [excludeText, setExcludeText] = (0, react.useState)((config.domainRules?.exclude ?? []).join(", "));
			const [preferText, setPreferText] = (0, react.useState)((config.domainRules?.prefer ?? []).join(", "));
			const [savedFlag, setSavedFlag] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				setExcludeText((config.domainRules?.exclude ?? []).join(", "));
				setPreferText((config.domainRules?.prefer ?? []).join(", "));
			}, [config.domainRules?.exclude?.join(","), config.domainRules?.prefer?.join(",")]);
			const parseInput = (raw) => raw.split(/[\s,;，；]+/).map((s) => s.trim()).filter(Boolean);
			const handleSave = () => {
				onSave({
					exclude: parseInput(excludeText),
					prefer: parseInput(preferText)
				});
				setSavedFlag(true);
				setTimeout(() => setSavedFlag(false), 1800);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 2
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 13,
								fontWeight: 500,
								color: text.primary
							},
							children: t("domainRulesTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								color: text.tertiary
							},
							children: t("domainRulesHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "1fr 1fr",
							gap: 8
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dswt-field-label",
							children: t("domainRulesExcludeLabel")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: "dswt-field-input",
							value: excludeText,
							onChange: (e) => setExcludeText(e.target.value),
							placeholder: t("domainRulesExcludePlaceholder")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dswt-field-label",
							children: t("domainRulesPreferLabel")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: "dswt-field-input",
							value: preferText,
							onChange: (e) => setPreferText(e.target.value),
							placeholder: t("domainRulesPreferPlaceholder")
						})] })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 10
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: "outline",
							onClick: handleSave,
							children: t("save")
						}), savedFlag && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 12,
								color: state.success
							},
							children: t("domainRulesSaved")
						})]
					})
				]
			});
		}
		/** 24h rolling provider health & latency dashboard with breaker reset actions. */
		function HealthDashboardBlock(props) {
			const { t, config } = props;
			const [data, setData] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(false);
			const labelOf = (name) => config.providers.find((p) => p.name === name)?.label ?? name;
			const refresh = async () => {
				setLoading(true);
				try {
					const next = await api.diagnosticsStats();
					setData(next);
				} catch {} finally {
					setLoading(false);
				}
			};
			(0, react.useEffect)(() => {
				refresh();
			}, []);
			const handleReset = async (provider) => {
				try {
					await api.healthReset(provider);
					await refresh();
				} catch {}
			};
			const summary = data?.summary;
			const totalAttempts = (summary?.success ?? 0) + (summary?.failed ?? 0);
			const successRate = totalAttempts > 0 ? `${Math.round((summary?.success ?? 0) / totalAttempts * 100)}%` : "—";
			const allNames = Array.from(/* @__PURE__ */ new Set([
				...Object.keys(summary?.byProvider ?? {}),
				...Object.keys(data?.cooldowns ?? {}),
				...Object.keys(data?.breakers ?? {})
			])).sort();
			const hasActiveIssues = Object.keys(data?.cooldowns ?? {}).length > 0 || Object.values(data?.breakers ?? {}).some((b) => b.state !== "closed");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 13,
								fontWeight: 500,
								color: text.primary
							},
							children: t("healthDashboardTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [hasActiveIssues && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "outline",
								onClick: () => void handleReset(),
								children: t("healthResetAll")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => void refresh(),
								disabled: loading,
								children: t("healthRefresh")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-stats-summary-grid",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-stat-tile",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-value",
									children: summary?.total ?? 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-label",
									children: t("healthTotalCalls")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-stat-tile",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-value",
									children: successRate
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-label",
									children: t("healthSuccessRate")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-stat-tile",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-value",
									children: summary?.fallback ?? 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dswt-stat-label",
									children: t("healthFallbacks")
								})]
							})
						]
					}),
					allNames.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							fontSize: 12,
							color: text.tertiary
						},
						children: t("healthEmpty")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dswt-health-table",
						children: allNames.map((name) => {
							const agg = summary?.byProvider[name];
							const cooldown = data?.cooldowns[name];
							const breaker = data?.breakers[name];
							const isOpen = breaker?.state === "open";
							const isHalfOpen = breaker?.state === "half-open";
							const isCooling = Boolean(cooldown);
							const badgeClass = isOpen ? "err" : isHalfOpen || isCooling ? "warn" : "ok";
							const badgeLabel = isOpen ? t("healthBreakerOpen") : isHalfOpen ? t("healthHalfOpen") : isCooling ? t("healthCooldown") : t("healthOk");
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dswt-health-row",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontWeight: 500,
											color: text.primary,
											minWidth: 88
										},
										children: labelOf(name)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: `dswt-health-badge ${badgeClass}`,
										children: badgeLabel
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											marginLeft: "auto",
											fontVariantNumeric: "tabular-nums"
										},
										children: agg ? `${t("healthCounts", {
											ok: agg.success,
											fail: agg.failed
										})} · ${agg.avgLatencyMs}${t("healthLatencyUnit")}` : "—"
									}),
									(isOpen || isHalfOpen || isCooling) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => void handleReset(name),
										children: t("healthResetOne")
									})
								]
							}, name);
						})
					})
				]
			});
		}
		/** Test Search block: one input + real run + human-readable timeline. */
		function TestSearchBlock(props) {
			const { t, config, onError } = props;
			const [query, setQuery] = (0, react.useState)("DeepSeek Harness");
			const [testing, setTesting] = (0, react.useState)(false);
			const [result, setResult] = (0, react.useState)(null);
			const [cleared, setCleared] = (0, react.useState)(false);
			const run = async () => {
				if (!query.trim()) return;
				setTesting(true);
				setCleared(false);
				try {
					const r = await api.testSearch(query);
					setResult(r);
				} catch (e) {
					onError(e instanceof Error ? e.message : String(e));
				} finally {
					setTesting(false);
				}
			};
			const attempts = result?.attempts ?? [];
			const label = (name) => config.providers.find((p) => p.name === name)?.label ?? name;
			/** A fused answer reports `a+b`; label both sides instead of showing the raw id. */
			const backendLabel = (backend) => (backend ?? "").split("+").filter(Boolean).map(label).join(" + ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						gap: 8
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							flex: 1,
							minWidth: 0
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							value: query,
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSearchOutline16, { size: 14 }),
							onChange: (e) => setQuery(e.target.value),
							placeholder: t("searchPlaceholder"),
							onKeyDown: (e) => {
								if (e.key === "Enter") run();
							}
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						size: "md",
						onClick: () => void run(),
						disabled: testing || !query.trim(),
						children: testing ? t("searching") : t("search")
					})]
				}), result && !cleared && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: [
						result.ok ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								color: state.success,
								fontSize: 13
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
									state: "done",
									size: 8
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: { fontWeight: 600 },
									children: [
										t("usingProviderPrefix"),
										backendLabel(result.backend),
										" · ",
										((result.latencyMs ?? 0) / 1e3).toFixed(2),
										" ",
										t("secondsUnit"),
										" · ",
										t("resultCount", { n: result.resultCount ?? 0 })
									]
								}),
								result.fused && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontSize: 11,
										fontWeight: 500,
										padding: "2px 7px",
										borderRadius: 4,
										background: surface.layer2,
										color: text.secondary,
										border: `1px solid ${surface.border}`,
										lineHeight: 1.2
									},
									children: t("fusedBadge")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: { marginLeft: "auto" },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setCleared(true),
										children: t("clearResult")
									})
								})
							]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								color: state.danger,
								fontSize: 13
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
									state: "error",
									size: 8
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: { fontWeight: 600 },
									children: result.error?.message ?? t("unknownOutcome")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: { marginLeft: "auto" },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setCleared(true),
										children: t("clearResult")
									})
								})
							]
						}),
						result.ok && result.degraded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								lineHeight: 1.5,
								color: text.secondary,
								background: surface.layer2,
								border: `1px solid ${surface.border}`,
								borderRadius: 6,
								padding: "6px 8px"
							},
							children: t("degradedSearchNotice", { reason: result.degraded.code })
						}),
						attempts.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 4,
								fontSize: 12,
								color: text.secondary
							},
							children: attempts.map((a, i) => {
								const ok = a.outcome === "success";
								const skipped = a.outcome.startsWith("skipped-");
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: {
												width: 14,
												color: text.tertiary
											},
											children: [i + 1, "."]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												color: text.primary,
												fontWeight: 500,
												minWidth: 60
											},
											children: label(a.provider)
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												color: ok ? state.success : skipped ? text.tertiary : state.danger,
												minWidth: 70
											},
											children: outcomeLabel(t, a.outcome)
										}),
										a.latencyMs !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: {
												color: text.tertiary,
												marginLeft: "auto"
											},
											children: [
												(a.latencyMs / 1e3).toFixed(1),
												" ",
												t("secondsUnit")
											]
										})
									]
								}, i);
							})
						}),
						result.ok && (result.results ?? []).length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							children: (result.results ?? []).slice(0, 5).map((r, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 2,
									paddingTop: 6,
									borderTop: `1px solid ${surface.border}`
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									href: r.url,
									target: "_blank",
									rel: "noreferrer",
									style: {
										color: accentText(),
										textDecoration: "none",
										fontSize: 13
									},
									children: r.title
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										color: text.tertiary,
										fontSize: 12,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: r.snippet
								})]
							}, i))
						})
					]
				})]
			});
		}
		/** The page. */
		function WebToolsSection(props) {
			const { t: baseT, ui } = props;
			const [config, setConfig] = (0, react.useState)(null);
			const [dshActive, setDshActive] = (0, react.useState)(() => ui?.getActiveLocale() ?? "zh");
			const [diagnosticsOpen, setDiagnosticsOpen] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				if (!ui) return;
				return ui.subscribeLocale(() => setDshActive(ui.getActiveLocale()));
			}, [ui]);
			const effectiveLang = dshActive === "en" ? "en" : "zh";
			const t = (0, react.useMemo)(() => {
				if (!ui) return baseT;
				const dict = effectiveLang === "en" ? ui.enDict : ui.zhDict;
				const fallback = effectiveLang === "en" ? ui.zhDict : ui.enDict;
				return (key, ...args) => {
					const params = args[0];
					return translateDict(dict, fallback, key, params) ?? baseT(key, ...args);
				};
			}, [
				ui,
				effectiveLang,
				baseT
			]);
			const [quotas, setQuotas] = (0, react.useState)(null);
			const [versionInfo, setVersionInfo] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)("");
			const [forbiddenRemote, setForbiddenRemote] = (0, react.useState)(false);
			const [saving, setSaving] = (0, react.useState)(false);
			const [detailFor, setDetailFor] = (0, react.useState)(null);
			const [customEditorOpen, setCustomEditorOpen] = (0, react.useState)(false);
			const [customEditProvider, setCustomEditProvider] = (0, react.useState)(void 0);
			const [editingOrder, setEditingOrder] = (0, react.useState)(false);
			const [providerTestResults, setProviderTestResults] = (0, react.useState)({});
			const [busyProviders, setBusyProviders] = (0, react.useState)({});
			const [timeoutDraftSec, setTimeoutDraftSec] = (0, react.useState)("");
			const dragProvider = (0, react.useRef)(null);
			const [overProvider, setOverProvider] = (0, react.useState)(null);
			const readSeq = (0, react.useRef)(createReadSequencer());
			const mounted = (0, react.useRef)(true);
			/** Mirror of the latest rendered config, for handlers that must not read a stale closure. */
			const configRef = (0, react.useRef)(null);
			configRef.current = config;
			/** Monotonic id of the newest routing edit, so only the last intent settles the view. */
			const orderWriteSeq = (0, react.useRef)(0);
			/** Newest routing intent not yet confirmed by the Host (see saveOrder). */
			const pendingOrder = (0, react.useRef)(null);
			/** Whether a routing write is currently in flight. */
			const orderWriteInFlight = (0, react.useRef)(false);
			/** True while a routing edit is being persisted in the background. */
			const [savingOrder, setSavingOrder] = (0, react.useState)(false);
			/** Newest config patch not yet confirmed by the Host (coalesced). */
			const pendingConfigPatch = (0, react.useRef)(null);
			/** Whether one config write is currently in flight. */
			const configWriteInFlight = (0, react.useRef)(false);
			/** A read that arrived mid-write must be re-run once the write settles. */
			const reloadAfterWrite = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (config?.providerAttemptTimeoutMs !== void 0) setTimeoutDraftSec(String(Math.round(config.providerAttemptTimeoutMs / 1e3)));
			}, [config?.providerAttemptTimeoutMs]);
			const [platformState, setPlatformState] = (0, react.useState)(null);
			const platformStateRef = (0, react.useRef)(null);
			platformStateRef.current = platformState;
			const isFetchingPlatform = (0, react.useRef)(false);
			const loadPlatformStatus = async () => {
				if (isFetchingPlatform.current) return;
				isFetchingPlatform.current = true;
				try {
					const p = await api.platformStatus();
					if (mounted.current && !arePlatformStatusesEqual(platformStateRef.current, p)) setPlatformState(p);
				} catch {} finally {
					isFetchingPlatform.current = false;
				}
			};
			const load = async () => {
				if (configWriteInFlight.current || pendingConfigPatch.current) {
					reloadAfterWrite.current = true;
					return;
				}
				const seq = readSeq.current.begin();
				try {
					const cfg = await api.configGet();
					if (!mounted.current) return;
					if (!readSeq.current.accept(seq)) return;
					setConfig(pendingOrder.current ? applyRoutingResult(cfg, pendingOrder.current) : cfg);
					setSocialPostCardEnabled(cfg.showSocialPostCard !== false);
					setError("");
					setForbiddenRemote(false);
				} catch (e) {
					if (mounted.current && readSeq.current.accept(seq)) {
						if (e instanceof WebToolsApiError && e.code === "forbidden") {
							setForbiddenRemote(true);
							setError("");
						} else {
							setForbiddenRemote(false);
							setError(e instanceof Error ? e.message : String(e));
						}
					}
				}
				await loadPlatformStatus();
			};
			const loadQuotas = async (force = false) => {
				try {
					const quota = await api.quotaDescribe(force);
					if (!mounted.current) return;
					setQuotas(quota.quotas);
				} catch {}
			};
			(0, react.useEffect)(() => {
				mounted.current = true;
				load();
				loadQuotas();
				api.versionCheck().then(setVersionInfo).catch(() => {});
				let timer;
				const scheduleNextPoll = () => {
					if (!mounted.current) return;
					const interval = getPlatformPollIntervalMs(typeof document === "undefined" || document.visibilityState === "visible", platformStateRef.current);
					if (interval > 0) timer = setTimeout(async () => {
						await loadPlatformStatus();
						scheduleNextPoll();
					}, interval);
				};
				scheduleNextPoll();
				const onVisibilityChange = () => {
					if (document.visibilityState === "visible") {
						loadPlatformStatus();
						if (timer) clearTimeout(timer);
						scheduleNextPoll();
					} else if (timer) clearTimeout(timer);
				};
				if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibilityChange);
				return () => {
					if (timer) clearTimeout(timer);
					if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibilityChange);
					mounted.current = false;
				};
			}, []);
			if (!config) {
				if (forbiddenRemote) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						padding: "16px",
						borderRadius: "10px",
						border: `1px solid ${surface.border}`,
						background: surface.layer1,
						color: text.primary,
						fontSize: 13,
						lineHeight: 1.6
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							fontWeight: 600,
							marginBottom: 6
						},
						children: t("remoteConfigRestrictedTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { color: text.secondary },
						children: t("remoteConfigRestrictedDesc")
					})]
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						padding: "12px 0",
						color: text.tertiary,
						fontSize: 14
					},
					children: error ? `${t("webToolsError")}: ${error}` : t("loading")
				});
			}
			/**
			* Persist a config patch optimistically.
			*
			* A DSH settings write costs ~1.7-2.5s (profile patch + loader
			* reconciliation). Repainting only after it settled made every switch feel
			* dead, and `disabled={saving}` then froze the rest of the card for the same
			* window. So: paint the intended value immediately, coalesce rapid edits into
			* ONE write, and re-read only when the write fails.
			*/
			const drainConfigWrites = () => {
				if (configWriteInFlight.current) return;
				const patch = pendingConfigPatch.current;
				if (!patch) {
					setSaving(false);
					if (reloadAfterWrite.current) {
						reloadAfterWrite.current = false;
						load();
					}
					return;
				}
				pendingConfigPatch.current = null;
				configWriteInFlight.current = true;
				setSaving(true);
				api.configSave(patch).then(() => setError("")).catch((e) => {
					pendingConfigPatch.current = null;
					setError(e instanceof Error ? e.message : String(e));
					reloadAfterWrite.current = true;
				}).finally(() => {
					configWriteInFlight.current = false;
					drainConfigWrites();
				});
			};
			/** Apply `patch` to the UI now and persist it behind the scenes. */
			const save = (patch, optimistic) => {
				if (optimistic) setConfig((prev) => prev ? optimistic(prev) : prev);
				pendingConfigPatch.current = {
					...pendingConfigPatch.current ?? {},
					...patch
				};
				drainConfigWrites();
			};
			const setEnabled = (enabled) => save({ enabled }, (prev) => ({
				...prev,
				enabled
			}));
			const setWebReadEnabled = (webReadEnabled) => save({ webReadEnabled }, (prev) => ({
				...prev,
				webReadEnabled
			}));
			const setShowSocialPostCard = (showSocialPostCard) => {
				setSocialPostCardEnabled(showSocialPostCard);
				save({ showSocialPostCard }, (prev) => ({
					...prev,
					showSocialPostCard
				}));
			};
			const loginPlatform = async (platform) => {
				try {
					await api.platformLogin(platform);
					await loadPlatformStatus();
				} catch (err) {
					setError(err instanceof Error ? err.message : String(err));
				}
			};
			const resetPlatformSession = async (platform) => {
				try {
					await api.platformReset(platform);
					await loadPlatformStatus();
				} catch (err) {
					setError(err instanceof Error ? err.message : String(err));
				}
			};
			const toggleProvider = (name, enabled) => {
				const current = configRef.current;
				if (!current) return;
				const providerEnabled = Object.fromEntries(current.providers.map((p) => [p.name, p.name === name ? enabled : p.enabled]));
				save({ providerEnabled }, (prev) => ({
					...prev,
					providers: prev.providers.map((p) => p.name === name ? {
						...p,
						enabled
					} : p)
				}));
			};
			const togglePlatform = (name, enabled) => {
				const platformEnabled = {
					...configRef.current?.platformEnabled ?? {
						xiaohongshu: true,
						x: true
					},
					[name]: enabled
				};
				save({ platformEnabled }, (prev) => ({
					...prev,
					platformEnabled
				}));
			};
			const setBaseUrl = async (name, baseUrl) => {
				try {
					await api.sourceEndpointSet(name, baseUrl);
					await load();
				} catch (err) {
					if (err instanceof WebToolsApiError && err.code === "conflict") {
						if (window.confirm(err.message || t("confirmForeignOverride"))) try {
							await api.sourceEndpointSet(name, baseUrl, true);
							await load();
						} catch (retryErr) {
							setError(retryErr instanceof Error ? retryErr.message : String(retryErr));
						}
					} else setError(err instanceof Error ? err.message : String(err));
				}
			};
			const commitTimeoutSec = (secStr) => {
				const num = Number(secStr);
				if (!Number.isFinite(num) || num <= 0) {
					if (config) setTimeoutDraftSec(String(Math.round(config.providerAttemptTimeoutMs / 1e3)));
					return;
				}
				const ms = Math.min(6e4, Math.max(1e3, Math.round(num * 1e3)));
				setTimeoutDraftSec(String(Math.round(ms / 1e3)));
				if (!config || ms !== config.providerAttemptTimeoutMs) save({ providerAttemptTimeoutMs: ms }, (prev) => ({
					...prev,
					providerAttemptTimeoutMs: ms
				}));
			};
			const orderedProviders = [config.defaultProvider, ...config.fallbackOrder.filter((n) => n !== config.defaultProvider)];
			const providerOf = (name) => config.providers.find((p) => p.name === name);
			/**
			* Latest routing order read from the live config, not this render's closure,
			* so rapid successive edits compose instead of overwriting each other.
			*/
			const liveOrder = () => {
				const c = configRef.current;
				if (!c) return [];
				return [c.defaultProvider, ...c.fallbackOrder.filter((n) => n !== c.defaultProvider)];
			};
			/**
			* Persist a routing edit.
			*
			* The DSH settings write edits the profile patch and recomposes the profile,
			* which measures in SECONDS (routing/set ~2.4-3.9s against config/get
			* ~11-57ms). Two consequences shape this:
			*
			*  - painting only after the response makes the control feel dead, so the new
			*    order is applied locally at once and the write runs behind it, and
			*  - a read completing inside that multi-second window would otherwise
			*    repaint the OLD order and visibly undo the edit, so the un-confirmed
			*    intent is held in `pendingOrder` and re-applied over every read until the
			*    write settles.
			*
			* Writes are drained one at a time; a newer edit replaces the pending intent
			* instead of racing a second multi-second recomposition.
			*/
			const saveOrder = (ordered, policy = config.searchRoutingPolicy ?? "ordered", retrievalStrategy = config.retrievalStrategy ?? "single") => {
				const fields = routingFields(ordered, policy, retrievalStrategy);
				++orderWriteSeq.current;
				pendingOrder.current = fields;
				setConfig((prev) => applyRoutingResult(prev, fields));
				setError("");
				setSavingOrder(true);
				drainOrderWrites();
			};
			/** Send the pending routing intent, then drain again if another arrived. */
			const drainOrderWrites = () => {
				if (orderWriteInFlight.current) return;
				const fields = pendingOrder.current;
				if (!fields) {
					setSavingOrder(false);
					return;
				}
				const seq = orderWriteSeq.current;
				orderWriteInFlight.current = true;
				api.routingSet(fields.policy, [fields.defaultProvider, ...fields.fallbackOrder], fields.retrievalStrategy).then((result) => {
					if (seq !== orderWriteSeq.current) return;
					pendingOrder.current = null;
					setConfig((prev) => applyRoutingResult(prev, result));
					setError("");
				}).catch((e) => {
					setError(e instanceof Error ? e.message : String(e));
					if (seq !== orderWriteSeq.current) return;
					pendingOrder.current = null;
					load();
				}).finally(() => {
					orderWriteInFlight.current = false;
					if (pendingOrder.current) drainOrderWrites();
					else setSavingOrder(false);
				});
			};
			const renderedProviders = orderedProviders.map((name) => providerOf(name)).filter((x) => x !== void 0).concat(config.providers.filter((p) => !orderedProviders.includes(p.name)));
			const testProvider = async (provider) => {
				setBusyProviders((b) => ({
					...b,
					[provider]: true
				}));
				try {
					const r = await api.testProvider(provider, "OpenAI");
					setProviderTestResults((prev) => ({
						...prev,
						[provider]: r
					}));
				} catch (e) {
					setProviderTestResults((prev) => ({
						...prev,
						[provider]: {
							ok: false,
							error: {
								code: "error",
								message: e instanceof Error ? e.message : String(e)
							}
						}
					}));
				} finally {
					setBusyProviders((b) => ({
						...b,
						[provider]: false
					}));
				}
			};
			const showPreferredFor = (name) => (config.searchRoutingPolicy ?? "ordered") === "ordered" && name === config.defaultProvider;
			const detailProvider = detailFor !== null ? providerOf(detailFor) : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12,
					maxWidth: 720,
					padding: "4px 0 24px"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: `
        .wt-provider-row { flex-wrap: wrap; row-gap: 4px; }
        .wt-provider-meta { flex: 0 1 auto; min-width: 0; }
        @media (max-width: 640px) {
          .wt-provider-meta { flex-basis: 100%; order: 10; padding-left: 22px; }
        }
      ` }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "flex-start",
							gap: 12
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								flex: 1,
								minWidth: 0
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								style: {
									margin: 0,
									fontSize: 16,
									fontWeight: 500,
									lineHeight: "24px",
									color: text.primary
								},
								children: t("title")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									margin: "2px 0 0",
									fontSize: 14,
									lineHeight: "22px",
									color: text.tertiary
								},
								children: t("tagline")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								paddingTop: 2,
								flex: "none",
								flexWrap: "wrap",
								justifyContent: "flex-end"
							},
							children: [saving && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									color: text.tertiary,
									fontSize: 12
								},
								children: t("saving")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								checked: config.enabled,
								onChange: setEnabled,
								label: config.enabled ? t("enabledLabel") : t("disabledLabel")
							})]
						})]
					}),
					error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							color: state.danger,
							fontSize: 13
						},
						children: error
					}),
					versionInfo?.updateAvailable && versionInfo.latestVersion && versionInfo.releaseUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dswt-update-banner",
						role: "status",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-update-copy",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("updateAvailableTitle", { version: versionInfo.latestVersion }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("updateAvailableBody", { current: versionInfo.currentVersion }) })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
							className: "dswt-update-link",
							href: versionInfo.releaseUrl,
							target: "_blank",
							rel: "noreferrer",
							children: [t("viewUpdate"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExternalLinkIcon, { size: 12 })]
						})]
					}),
					config.proxy?.configured === true && config.proxy?.degraded === true && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 4,
							padding: "10px 14px",
							borderRadius: 12,
							border: `1px solid ${state.warning}`,
							background: surface.layer1,
							fontSize: 13,
							color: text.secondary
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							style: {
								color: state.warning,
								fontSize: 13
							},
							children: t("proxyDegradedTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("proxyDegradedBody") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsGroup, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								color: text.secondary
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								width: 16,
								height: 16,
								viewBox: "0 0 16 16",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "1.4",
								strokeLinecap: "round",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 4h7M13 4h1M2 8h3M9 8h5M2 12h8M14 12h0" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
										cx: "11",
										cy: "4",
										r: "1.5"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
										cx: "7",
										cy: "8",
										r: "1.5"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
										cx: "12",
										cy: "12",
										r: "1.5"
									})
								]
							})
						}),
						title: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("routingLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 11,
									fontWeight: 500,
									padding: "2px 7px",
									borderRadius: 4,
									background: surface.layer2,
									color: text.secondary,
									border: `1px solid ${surface.border}`,
									lineHeight: 1.2
								},
								children: t(`routingPolicy.${config.searchRoutingPolicy ?? "ordered"}`)
							})]
						}),
						subtitle: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: (() => {
							const names = orderedProviders.map((name) => providerOf(name)?.label ?? name);
							const separator = (config.searchRoutingPolicy ?? "ordered") === "random" ? dshActive === "zh" ? "、" : ", " : " → ";
							if (names.length <= 3) return names.join(separator);
							return `${names.slice(0, 3).join(separator)} · +${names.length - 3}`;
						})() }),
						trailing: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 10
							},
							children: [savingOrder && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									color: text.tertiary,
									fontSize: 12
								},
								children: t("saving")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								variant: editingOrder ? "primary" : "outline",
								icon: !editingOrder ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconEditOutline16, { size: 13 }) : void 0,
								onClick: () => setEditingOrder(!editingOrder),
								children: editingOrder ? t("done") : t("editOrder")
							})]
						}),
						isLast: true
					}) }) }),
					editingOrder && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsGroup, {
						title: t("routingPolicySection"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-strategy-section",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "radiogroup",
								"aria-label": t("routingPolicySection"),
								className: "dswt-policy-grid",
								children: [
									"ordered",
									"round-robin",
									"random",
									"adaptive",
									"fastest",
									"cheapest"
								].map((policyValue) => {
									const selected = (config.searchRoutingPolicy ?? "ordered") === policyValue;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "radio",
										"aria-checked": selected,
										title: t(`routingPolicyHint.${policyValue}`),
										onClick: () => saveOrder(liveOrder(), policyValue),
										className: `dswt-policy-tile${selected ? " selected" : ""}`,
										children: t(`routingPolicy.${policyValue}`)
									}, policyValue);
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dswt-strategy-hint",
								children: t(`routingPolicyHint.${config.searchRoutingPolicy ?? "ordered"}`)
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dswt-strategy-section",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-strategy-label",
									children: t("retrievalStrategyLabel")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									style: {
										display: "flex",
										width: "100%"
									},
									options: [
										{
											value: "single",
											label: t("retrievalStrategy.single"),
											title: t("retrievalStrategyHint.single")
										},
										{
											value: "hedged",
											label: t("retrievalStrategy.hedged"),
											title: t("retrievalStrategyHint.hedged")
										},
										{
											value: "fused",
											label: t("retrievalStrategy.fused"),
											title: t("retrievalStrategyHint.fused")
										}
									],
									value: config.retrievalStrategy ?? "single",
									onChange: (v) => saveOrder(liveOrder(), config.searchRoutingPolicy ?? "ordered", v)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dswt-strategy-hint",
									children: t(`retrievalStrategyHint.${config.retrievalStrategy ?? "single"}`)
								})
							]
						})]
					}) }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsGroup, {
						title: t("platformSourcesTitle"),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										width: 22,
										height: 22,
										borderRadius: 6,
										background: "#ff2442",
										color: "#fff",
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: 11,
										fontWeight: "bold"
									},
									children: "红"
								}),
								title: t("xiaohongshuTitle"),
								subtitle: (config.platformEnabled?.xiaohongshu ?? true) === false ? t("platformDisabled") : platformState?.platforms?.xiaohongshu?.authenticated ? `${t("platformAccountPrefix")}${platformState.platforms.xiaohongshu.account?.name ?? t("platformConnected")}` : platformState?.platforms?.xiaohongshu?.sessionEstablished ? t("platformVerifying") : t("platformNotLoggedIn"),
								trailing: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 10
									},
									children: [(config.platformEnabled?.xiaohongshu ?? true) && (platformState?.platforms?.xiaohongshu?.authenticated ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
										state: "done",
										size: 6
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => void resetPlatformSession("xiaohongshu"),
										children: t("clearSessionButton")
									})] }) : platformState?.platforms?.xiaohongshu?.sessionEstablished ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
										state: "ongoing",
										size: 6
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										onClick: () => void loginPlatform("xiaohongshu"),
										children: t("loginButton")
									})), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										checked: config.platformEnabled?.xiaohongshu ?? true,
										onChange: (v) => togglePlatform("xiaohongshu", v),
										label: t("xiaohongshuTitle")
									})]
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										width: 22,
										height: 22,
										borderRadius: 6,
										background: "#000",
										color: "#fff",
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: 11,
										fontWeight: "bold"
									},
									children: "𝕏"
								}),
								title: t("xTitle"),
								subtitle: (config.platformEnabled?.x ?? true) === false ? t("platformDisabled") : platformState?.platforms?.x?.authenticated ? `${t("platformAccountPrefix")}${platformState.platforms.x.account?.handle ?? t("platformConnected")}` : platformState?.platforms?.x?.sessionEstablished ? t("platformVerifying") : t("platformNotLoggedIn"),
								trailing: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 10
									},
									children: [(config.platformEnabled?.x ?? true) && (platformState?.platforms?.x?.authenticated ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
										state: "done",
										size: 6
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => void resetPlatformSession("x"),
										children: t("clearSessionButton")
									})] }) : platformState?.platforms?.x?.sessionEstablished ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
										state: "ongoing",
										size: 6
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										size: "sm",
										variant: "outline",
										onClick: () => void loginPlatform("x"),
										children: t("loginButton")
									})), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										checked: config.platformEnabled?.x ?? true,
										onChange: (v) => togglePlatform("x", v),
										label: t("xTitle")
									})]
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										width: 22,
										height: 22,
										borderRadius: 6,
										background: surface.layer2,
										border: `1px solid ${surface.border}`,
										color: text.secondary,
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center"
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										width: 13,
										height: 13,
										viewBox: "0 0 16 16",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.4",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
											x: "2",
											y: "2.5",
											width: "12",
											height: "11",
											rx: "2"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 6.5h6M5 9.5h4" })]
									})
								}),
								title: t("showSocialPostCardTitle"),
								subtitle: t("showSocialPostCardDesc"),
								trailing: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
									checked: config.showSocialPostCard !== false,
									onChange: setShowSocialPostCard,
									label: t("showSocialPostCardTitle")
								}),
								isLast: true
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							marginTop: 6,
							padding: "0 4px",
							fontSize: 12,
							lineHeight: 1.5,
							color: state.warning
						},
						children: t("platformRiskNotice")
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsGroup, {
						title: t("providersLabel"),
						action: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: "ghost",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlusOutline16, { size: 13 }),
							onClick: () => {
								setCustomEditProvider(void 0);
								setCustomEditorOpen(true);
							},
							children: t("addCustomProvider")
						}),
						dividers: "inset",
						children: renderedProviders.map((p, idx) => {
							const testResult = providerTestResults[p.name];
							const orderIdx = orderedProviders.indexOf(p.name);
							const inOrder = orderIdx >= 0;
							const isDragging = editingOrder && dragProvider.current === p.name;
							const isOver = editingOrder && overProvider === p.name && dragProvider.current !== null && dragProvider.current !== p.name;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderRow, {
								t,
								p,
								quota: quotas?.[p.name],
								testResult,
								inOrder,
								rank: inOrder ? orderIdx + 1 : void 0,
								showPreferred: showPreferredFor(p.name),
								isLast: idx === renderedProviders.length - 1,
								editMode: editingOrder,
								isDragging,
								isOver,
								onDragStart: (e) => {
									dragProvider.current = p.name;
									e.dataTransfer.effectAllowed = "move";
									e.dataTransfer.setData("text/plain", p.name);
								},
								onDragOver: (e) => {
									e.preventDefault();
									e.dataTransfer.dropEffect = "move";
									if (overProvider !== p.name) setOverProvider(p.name);
								},
								onDragLeave: () => {
									if (overProvider === p.name) setOverProvider(null);
								},
								onDrop: (e) => {
									e.preventDefault();
									const fromName = dragProvider.current;
									dragProvider.current = null;
									setOverProvider(null);
									if (!fromName || fromName === p.name) return;
									const currentOrderList = [...liveOrder()];
									const fromIdx = currentOrderList.indexOf(fromName);
									const toIdx = currentOrderList.indexOf(p.name);
									if (fromIdx !== -1 && toIdx !== -1) {
										currentOrderList.splice(fromIdx, 1);
										currentOrderList.splice(toIdx, 0, fromName);
										saveOrder(currentOrderList);
									} else if (fromIdx === -1 && toIdx !== -1) {
										currentOrderList.splice(toIdx, 0, fromName);
										saveOrder(currentOrderList);
									}
								},
								onDragEnd: () => {
									dragProvider.current = null;
									setOverProvider(null);
								},
								onRemove: () => {
									const next = liveOrder().filter((n) => n !== p.name);
									if (next.length > 0) saveOrder(next);
								},
								onAdd: () => {
									const current = liveOrder();
									if (!current.includes(p.name)) saveOrder([...current, p.name]);
								},
								onClick: () => {
									if (p.custom) setCustomEditProvider(p);
									else setDetailFor(p.name);
								}
							}, p.name);
						})
					}) }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						style: { marginTop: 4 },
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsGroup, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									color: text.secondary
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSettingsOutline16, { size: 16 })
							}),
							title: t("diagnosticsAndMore"),
							chevron: true,
							isLast: true,
							onClick: () => setDiagnosticsOpen(!diagnosticsOpen)
						}) }), diagnosticsOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 16,
								marginTop: 8,
								padding: "14px",
								borderRadius: 12,
								background: surface.layer1,
								border: `1px solid ${surface.border}`
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										flexWrap: "wrap",
										gap: 8
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 2
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 13,
												fontWeight: 500,
												color: text.primary
											},
											children: t("webReadToggleLabel")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 12,
												color: text.tertiary
											},
											children: t("webReadToggleHint")
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										checked: config.webReadEnabled !== false,
										onChange: setWebReadEnabled,
										label: t("webReadToggleLabel")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										flexWrap: "wrap",
										gap: 8,
										paddingTop: 10,
										borderTop: `1px solid ${surface.border}`
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 2
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 13,
												fontWeight: 500,
												color: text.primary
											},
											children: t("attemptTimeoutLabel")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 12,
												color: text.tertiary
											},
											children: t("attemptTimeoutHint")
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 6
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											max: 60,
											step: 1,
											value: timeoutDraftSec,
											onChange: (e) => setTimeoutDraftSec(e.target.value),
											onBlur: () => commitTimeoutSec(timeoutDraftSec),
											onKeyDown: (e) => {
												if (e.key === "Enter") e.currentTarget.blur();
											},
											style: {
												width: 54,
												padding: "4px 8px",
												borderRadius: 6,
												border: `1px solid ${surface.border}`,
												background: surface.layer2,
												color: text.primary,
												fontFamily: "inherit",
												fontSize: 13,
												textAlign: "center"
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												color: text.secondary,
												fontSize: 13
											},
											children: t("secondsUnit")
										})]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 8,
										paddingTop: 10,
										borderTop: `1px solid ${surface.border}`
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontSize: 13,
											fontWeight: 500,
											color: text.primary
										},
										children: t("testSearchTitle")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TestSearchBlock, {
										t,
										config,
										onError: (msg) => setError(msg)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										paddingTop: 10,
										borderTop: `1px solid ${surface.border}`
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DomainRulesBlock, {
										t,
										config,
										onSave: (domainRules) => save({ domainRules }, (prev) => ({
											...prev,
											domainRules
										}))
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										paddingTop: 10,
										borderTop: `1px solid ${surface.border}`
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HealthDashboardBlock, {
										t,
										config
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 2,
										paddingTop: 10,
										borderTop: `1px solid ${surface.border}`
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										style: {
											fontSize: 13,
											color: text.primary
										},
										children: [
											t("clientBundleLabel"),
											": ",
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("code", {
												style: { fontFamily: "ui-monospace, monospace" },
												children: ["v", "0.7.0"]
											})
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontSize: 12,
											color: text.tertiary
										},
										children: t("clientBundleHint")
									})]
								})
							]
						})]
					}),
					detailProvider && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderModal, {
						t,
						p: detailProvider,
						quota: quotas?.[detailProvider.name],
						testResult: providerTestResults[detailProvider.name],
						busy: !!busyProviders[detailProvider.name],
						showPreferred: showPreferredFor(detailProvider.name),
						inChain: orderedProviders.includes(detailProvider.name),
						onClose: () => {
							setDetailFor(null);
							setProviderTestResults((prev) => {
								const next = { ...prev };
								delete next[detailProvider.name];
								return next;
							});
						},
						onToggle: (enabled) => toggleProvider(detailProvider.name, enabled),
						onBaseUrl: (url) => setBaseUrl(detailProvider.name, url),
						onTest: () => testProvider(detailProvider.name),
						onRefreshQuota: () => void loadQuotas(true),
						onAddToChain: () => {
							const current = liveOrder();
							if (!current.includes(detailProvider.name)) saveOrder([...current, detailProvider.name]);
						},
						onRemoveFromChain: () => {
							const next = liveOrder().filter((n) => n !== detailProvider.name);
							if (next.length > 0) saveOrder(next);
						},
						onConfigChanged: async () => {
							setProviderTestResults((prev) => {
								const next = { ...prev };
								delete next[detailProvider.name];
								return next;
							});
							await load();
						}
					}),
					(customEditorOpen || customEditProvider) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CustomProviderEditor, {
						open: true,
						onClose: () => {
							setCustomEditorOpen(false);
							setCustomEditProvider(void 0);
						},
						provider: customEditProvider,
						onSaved: async (sourceId, addToOrder) => {
							await load();
							if (addToOrder) {
								const currentOrder = liveOrder();
								if (!currentOrder.includes(sourceId)) await saveOrder([...currentOrder, sourceId]);
							}
						},
						onDeleted: async () => {
							await load();
						},
						t
					})
				]
			});
		}
		//#endregion
		//#region src/client/SocialPostPicker.ts
		/**
		* dsh-web-tools — the `web_search` result card: interactive SocialPostPicker.
		*
		* Implements the native post picker UI matching the design specification:
		* - Header with total post count and platform distribution badge.
		* - Horizontal cards with fixed-ratio cover images (or clean empty text post placeholder).
		* - Platform badges (Xiaohongshu red, X dark), author, relative dates.
		* - 2-line clamped title and summary.
		* - Engagement stats with official primitives SVG icons (IconLikeOutline16, IconSparkle16,
		*   IconQueueOutline14, IconRefreshOutline14) — ZERO emojis.
		* - Action buttons: Primary [深入了解 ↗] triggering deep-reading in the next turn,
		*   and Secondary [查看原帖] opening the post in a new tab.
		* - Footer with summary and raw toggle.
		* @module
		*/
		const CSS$1 = `
.wt-picker {
  width: 100%;
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.08));
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  padding: 18px 20px 14px;
  color: var(--dsw-alias-label-primary, #0f1419);
  box-sizing: border-box;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.wt-picker-loading {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  color: var(--dsw-alias-label-secondary, #606770);
  font-size: 13px;
}
.wt-picker-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.wt-picker-title {
  font-weight: 600;
  font-size: 16px;
  line-height: 24px;
  color: var(--dsw-alias-label-primary, #0f1419);
}
.wt-picker-count {
  flex: 0 0 auto;
  padding: 3px 10px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-secondary, #606770);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.wt-picker-sub {
  margin-top: 4px;
  color: var(--dsw-alias-label-tertiary, #8a919e);
  font-size: 13px;
  line-height: 20px;
}
.wt-picker-rows {
  margin-top: 14px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.06));
}
.wt-post {
  display: flex;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.06));
}
.wt-post-cover {
  flex: 0 0 auto;
  width: 168px;
  height: 120px;
  border-radius: 10px;
  object-fit: cover;
  background: var(--dsw-alias-bg-overlay, rgba(0, 0, 0, 0.04));
}
.wt-post-cover-empty {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 168px;
  height: 120px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-overlay, rgba(0, 0, 0, 0.04));
  color: var(--dsw-alias-label-tertiary, #8a919e);
}
.wt-post-cover-empty strong {
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  color: var(--dsw-alias-label-secondary, #444950);
}
.wt-post-cover-empty span {
  font-size: 12px;
  line-height: 18px;
}
.wt-post-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1 1 auto;
}
.wt-post-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  color: var(--dsw-alias-label-tertiary, #8a919e);
  font-size: 12px;
  line-height: 18px;
}
.wt-post-platform {
  font-weight: 600;
}
.wt-post-dot {
  opacity: 0.45;
}
.wt-post-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  color: var(--dsw-alias-label-primary, #0f1419);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wt-post-summary {
  color: var(--dsw-alias-label-secondary, #606770);
  font-size: 13px;
  line-height: 20px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wt-post-stats {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--dsw-alias-label-tertiary, #8a919e);
  font-size: 12px;
  line-height: 18px;
  margin-top: 2px;
}
.wt-post-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.wt-post-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}
.wt-pbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-primary, #0f1419);
  border: 1px solid var(--dsw-alias-border-l3, #e3e3e6);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.wt-pbtn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.04));
}
.wt-pbtn-primary {
  color: var(--dsw-alias-link, #4176e6);
  border-color: color-mix(in srgb, var(--dsw-alias-link, #4176e6) 40%, transparent);
}
.wt-pbtn-primary:hover {
  background: color-mix(in srgb, var(--dsw-alias-link, #4176e6) 8%, transparent);
}
.wt-pbtn:focus-visible {
  outline: 2px solid var(--dsw-alias-link, #4176e6);
  outline-offset: 2px;
}
.wt-picker-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  color: var(--dsw-alias-label-tertiary, #8a919e);
  font-size: 12px;
  line-height: 18px;
}
.wt-picker-link {
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  margin-left: 8px;
  color: var(--dsw-alias-label-tertiary, #8a919e);
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.wt-picker-link:hover {
  color: var(--dsw-alias-label-secondary, #606770);
}
.wt-picker-raw {
  margin-top: 10px;
  max-height: 220px;
  overflow: auto;
  padding: 10px;
  border-radius: 10px;
  background: var(--dsw-alias-markdown-code-block, rgba(0, 0, 0, 0.03));
  font: 11px/19px monospace;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--dsw-alias-label-secondary, #606770);
}
@media (max-width: 640px) {
  .wt-post-cover, .wt-post-cover-empty { width: 112px; height: 84px; }
  .wt-post-title { font-size: 14px; }
}
`;
		function extractTextAndMeta(props) {
			const block = props?.block ?? props;
			let text = "";
			if (typeof block === "string") text = block;
			else if (typeof block?.text === "string") text = block.text;
			else if (Array.isArray(block?.content)) text = block.content.map((part) => typeof part === "string" ? part : typeof part?.text === "string" ? part.text : "").filter(Boolean).join("\n");
			else if (typeof block?.output === "string") text = block.output;
			const structuredSources = Array.isArray(block?.meta?.sources) ? block.meta.sources : void 0;
			if (block?.meta?.answer && typeof block.meta.answer === "string") text = `${block.meta.answer}\n\n${text}`;
			return {
				text,
				structuredSources
			};
		}
		function sendPrompt(inputActions, text) {
			let submitted = false;
			if (inputActions && typeof inputActions.setDraft === "function") try {
				inputActions.setDraft(text);
				if (typeof inputActions.submit === "function") {
					setTimeout(() => {
						try {
							inputActions.submit();
						} catch {}
					}, 50);
					submitted = true;
				}
			} catch {}
			if (!submitted && typeof document !== "undefined") {
				const textarea = document.querySelector("textarea[placeholder], textarea[data-dsh-composer], textarea");
				if (textarea) {
					Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set?.call(textarea, text);
					textarea.dispatchEvent(new Event("input", { bubbles: true }));
					textarea.focus();
					setTimeout(() => {
						const submitBtn = document.querySelector("button[type=\"submit\"], button[aria-label*=\"发送\"], button[data-dsh-submit]");
						if (submitBtn && !submitBtn.disabled) submitBtn.click();
						else textarea.dispatchEvent(new KeyboardEvent("keydown", {
							key: "Enter",
							code: "Enter",
							keyCode: 13,
							which: 13,
							bubbles: true
						}));
					}, 50);
				}
			}
		}
		function Stat({ icon, value }) {
			const shown = shortCount(value);
			if (!shown) return null;
			return react.createElement("span", { className: "wt-post-stat" }, icon, shown);
		}
		/**
		* The `web_search` interactive post picker card component.
		*/
		function SocialPostPicker(props) {
			const [showRaw, setShowRaw] = react.useState(false);
			const [expanded, setExpanded] = react.useState(false);
			if (props.phase === "start" || props.phase === "preparing") return react.createElement("div", { className: "wt-picker wt-picker-loading" }, react.createElement("style", { dangerouslySetInnerHTML: { __html: CSS$1 } }), react.createElement(IconSearchOutline16, { size: 16 }), react.createElement("span", null, "正在搜索相关社交媒体帖子…"));
			const explicitPosts = Array.isArray(props.posts) ? props.posts : void 0;
			const { text, structuredSources } = react.useMemo(() => extractTextAndMeta(props), [props]);
			const { posts: parsedPosts, raw: parsedRaw } = react.useMemo(() => parseSearchResult(text, structuredSources), [text, structuredSources]);
			const posts = explicitPosts ?? parsedPosts;
			const raw = react.useMemo(() => {
				if (props.raw && typeof props.raw === "string" && props.raw.trim()) return props.raw.trim();
				if (parsedRaw && parsedRaw.trim()) return parsedRaw.trim();
				if (text && text.trim()) return text.trim();
				if (posts.length > 0) return posts.map((p, i) => `${i + 1}. [${p.title}](${p.url})${p.author ? ` · @${p.author}` : ""}${p.summary ? `\n   ${p.summary}` : ""}`).join("\n\n");
				return "";
			}, [
				props.raw,
				parsedRaw,
				text,
				posts
			]);
			if (posts.length === 0) {
				if (!raw) return null;
				return react.createElement("div", { className: "wt-picker" }, react.createElement("style", { dangerouslySetInnerHTML: { __html: CSS$1 } }), react.createElement("div", { className: "wt-picker-raw" }, raw));
			}
			const counts = posts.reduce((acc, post) => {
				acc[post.platform.label] = (acc[post.platform.label] ?? 0) + 1;
				return acc;
			}, {});
			const countChip = Object.keys(counts).map((label) => `${counts[label]} ${label}`).join(" · ");
			const shown = expanded ? posts : posts.slice(0, 3);
			const remaining = posts.length - 3;
			const inspect = (url) => {
				sendPrompt(props.inputActions, `详细读一下这篇：${url}`);
			};
			return react.createElement("div", {
				className: "wt-picker",
				"data-dsh-post-picker": ""
			}, react.createElement("style", { dangerouslySetInnerHTML: { __html: CSS$1 } }), react.createElement("div", { className: "wt-picker-head" }, react.createElement("div", { className: "wt-picker-title" }, `找到 ${posts.length} 条相关帖子`), react.createElement("div", { className: "wt-picker-count" }, countChip)), react.createElement("div", { className: "wt-picker-sub" }, "先看看哪条感兴趣，我可以继续帮你查看正文和评论。"), react.createElement("div", { className: "wt-picker-rows" }, ...shown.map((post, index) => react.createElement("article", {
				key: `${index}:${post.url}`,
				className: "wt-post"
			}, post.cover ? react.createElement(react.Fragment, null, react.createElement("img", {
				className: "wt-post-cover",
				src: post.cover,
				alt: "",
				loading: "lazy",
				referrerPolicy: "no-referrer",
				onError: (e) => {
					const img = e.currentTarget;
					if (!img.dataset.retried && post.cover) {
						img.dataset.retried = "true";
						img.src = `/web-tools/api/image-proxy?url=${encodeURIComponent(post.cover)}`;
						return;
					}
					img.style.display = "none";
					const fallback = img.parentElement?.querySelector(".wt-post-cover-empty");
					if (fallback) fallback.style.display = "flex";
				}
			}), react.createElement("div", {
				className: "wt-post-cover-empty",
				style: { display: "none" }
			}, react.createElement("strong", null, post.platform.label === "X" ? "X" : "小红书"), react.createElement("span", null, "文字帖"))) : react.createElement("div", { className: "wt-post-cover-empty" }, react.createElement("strong", null, post.platform.label === "X" ? "X" : "小红书"), react.createElement("span", null, "文字帖")), react.createElement("div", { className: "wt-post-main" }, react.createElement("div", { className: "wt-post-meta" }, react.createElement("span", {
				className: "wt-post-platform",
				style: { color: post.platform.color }
			}, post.platform.label), post.author ? react.createElement("span", { className: "wt-post-dot" }, "·") : null, post.author ? react.createElement("span", null, `@${post.author}`) : null, post.publishedAt ? react.createElement("span", { className: "wt-post-dot" }, "·") : null, post.publishedAt ? react.createElement("span", null, relativeDate(post.publishedAt)) : null), react.createElement("div", { className: "wt-post-title" }, post.title), post.summary ? react.createElement("div", { className: "wt-post-summary" }, post.summary) : null, react.createElement("div", { className: "wt-post-stats" }, react.createElement(Stat, {
				icon: react.createElement(IconLikeOutline16, { size: 14 }),
				value: post.likes
			}), react.createElement(Stat, {
				icon: react.createElement(IconSparkle16, { size: 14 }),
				value: post.collects
			}), react.createElement(Stat, {
				icon: react.createElement(IconQueueOutline14, { size: 14 }),
				value: post.replies
			}), react.createElement(Stat, {
				icon: react.createElement(IconRefreshOutline14, { size: 14 }),
				value: post.retweets
			})), react.createElement("div", { className: "wt-post-actions" }, react.createElement("button", {
				type: "button",
				className: "wt-pbtn wt-pbtn-primary",
				onClick: () => inspect(post.url)
			}, "深入了解", react.createElement(IconRightUpOutline14, { size: 12 })), react.createElement("button", {
				type: "button",
				className: "wt-pbtn",
				onClick: () => window.open(post.url, "_blank", "noopener,noreferrer")
			}, "查看原帖")))))), react.createElement("div", { className: "wt-picker-foot" }, react.createElement("span", null, expanded ? `已展示全部 ${posts.length} 条帖子 · 来自小红书 / X 的原生搜索` : `展示精选前 ${shown.length} 条 · 来自小红书 / X 的原生搜索`), react.createElement("div", { style: {
				display: "flex",
				gap: "12px",
				alignItems: "center"
			} }, remaining > 0 ? react.createElement("button", {
				type: "button",
				className: "wt-picker-link",
				onClick: () => setExpanded((v) => !v)
			}, expanded ? "收起其余帖子" : `展开其余 ${remaining} 条帖子`) : null, react.createElement("button", {
				type: "button",
				className: "wt-picker-link",
				onClick: () => setShowRaw((value) => !value)
			}, showRaw ? "收起原始结果" : "查看原始结果"))), showRaw ? react.createElement("div", { className: "wt-picker-raw" }, raw) : null);
		}
		function nodeTurn(node) {
			if (!node) return void 0;
			if (typeof node.location?.turn?.turn === "number") return node.location.turn.turn;
			if (typeof node.location?.turn === "number") return node.location.turn;
			if (typeof node.data?.turn === "number") return node.data.turn;
		}
		function extractTextFromToolRoot(root) {
			if (!root) return "";
			if (typeof root === "string") return root;
			if (typeof root.text === "string") return root.text;
			if (typeof root.output === "string") return root.output;
			if (Array.isArray(root.content)) {
				const parts = root.content.map((part) => typeof part === "string" ? part : typeof part?.text === "string" ? part.text : "").filter(Boolean).join("\n");
				if (parts.trim()) return parts;
			}
			return "";
		}
		/** Search result and structured sources for one Turn, extracted from Chat nodes. */
		function findSearchForTurn(chat, turnNumber) {
			if (!chat) return {
				inspectedTurn: false,
				hadWebSearch: false,
				search: null
			};
			let nodes = [];
			let inspectedTurn = false;
			if (typeof turnNumber === "number") {
				try {
					const keys = typeof chat.locations?.getTurn === "function" ? chat.locations.getTurn(turnNumber) : void 0;
					if (Array.isArray(keys)) for (const key of keys) {
						const node = chat.nodes?.get?.(key);
						if (node) nodes.push(node);
					}
				} catch {}
				if (nodes.length === 0 && typeof chat.nodes?.values === "function") try {
					for (const node of chat.nodes.values()) if (nodeTurn(node) === turnNumber) nodes.push(node);
				} catch {}
				if (nodes.length === 0 && Array.isArray(chat.order)) try {
					for (const key of chat.order) {
						const node = chat.nodes?.get?.(key);
						if (node && nodeTurn(node) === turnNumber) nodes.push(node);
					}
				} catch {}
				if (nodes.length > 0) inspectedTurn = true;
			}
			if (!inspectedTurn && Array.isArray(chat.order)) try {
				for (let i = chat.order.length - 1; i >= 0 && i >= chat.order.length - 15; i--) {
					const node = chat.nodes?.get?.(chat.order[i]);
					if (node && (node.kind === "tool-call" || node.kind === "assistant-step")) nodes.push(node);
				}
			} catch {}
			let hadWebSearch = false;
			for (const node of nodes) {
				if (node.kind === "tool-call") {
					const root = node.data?.root ?? node.data;
					if (!root) continue;
					if ((root.name || root.call?.name) === "web_search") {
						hadWebSearch = true;
						const text = extractTextFromToolRoot(root);
						const structuredSources = Array.isArray(root.meta?.sources) ? root.meta.sources : void 0;
						if (text || structuredSources) return {
							inspectedTurn,
							hadWebSearch: true,
							search: {
								text,
								structuredSources
							}
						};
					}
				}
				if (node.kind === "assistant-step" && Array.isArray(node.data?.blocks)) {
					for (const block of node.data.blocks) if (block?.kind === "tool-call" && block?.name === "web_search") {
						hadWebSearch = true;
						const text = extractTextFromToolRoot(block);
						if (text) return {
							inspectedTurn,
							hadWebSearch: true,
							search: { text }
						};
					}
				}
			}
			return {
				inspectedTurn,
				hadWebSearch,
				search: null
			};
		}
		let inFlightRecentFetch = null;
		function fetchRecentSocialPosts() {
			if (inFlightRecentFetch) return inFlightRecentFetch;
			const req = fetch("/web-tools/api/social-posts/recent", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({})
			}).then((r) => r.ok ? r.json() : null).then((data) => {
				if (!data?.ok || !data?.value) return null;
				const enabled = data.value.enabled !== false;
				setSocialPostCardEnabled(enabled);
				return {
					enabled,
					recent: Array.isArray(data.value.recent) ? data.value.recent : []
				};
			}).catch(() => null).finally(() => {
				if (inFlightRecentFetch === req) inFlightRecentFetch = null;
			});
			inFlightRecentFetch = req;
			return req;
		}
		/**
		* The picker rendered in the Turn tail.
		*
		* Guarantees that interactive platform post cards appear in the main chat body
		* below the model's response when `showSocialPostCard` is enabled, using
		* memory-snapshot Chat nodes first and falling back to the Host endpoint only
		* when this turn was not definitively known to have skipped web_search.
		*/
		function TurnTailPicker(props) {
			const cardEnabled = react.useSyncExternalStore(subscribeSocialPostCardEnabled, getSocialPostCardEnabled, getSocialPostCardEnabled);
			const chat = typeof props?.useChat === "function" ? props.useChat((snapshot) => snapshot) : void 0;
			const turnNumber = typeof props?.turn?.turn === "number" ? props.turn.turn : typeof props?.turn === "number" ? props.turn : void 0;
			const turnInfo = react.useMemo(() => findSearchForTurn(chat, turnNumber), [chat, turnNumber]);
			const chatSearch = turnInfo.search;
			const localParsed = react.useMemo(() => {
				if (!chatSearch) return null;
				const res = parseSearchResult(chatSearch.text, chatSearch.structuredSources);
				return res.posts.length > 0 ? res : null;
			}, [chatSearch]);
			const [apiData, setApiData] = react.useState(null);
			const allowApiFallback = !localParsed && !(turnInfo.inspectedTurn && !turnInfo.hadWebSearch);
			react.useEffect(() => {
				if (cardEnabled === false) {
					setApiData(null);
					return;
				}
				if (cardEnabled !== void 0 && !allowApiFallback) return;
				let active = true;
				fetchRecentSocialPosts().then((res) => {
					if (!active || !res || res.enabled === false) {
						if (active) setApiData(null);
						return;
					}
					if (!allowApiFallback) return;
					if (res.recent.length > 0 && res.recent[0].posts.length > 0) {
						if (Date.now() - res.recent[0].time < 6e5) setApiData({
							posts: res.recent[0].posts,
							raw: res.recent[0].raw
						});
					}
				});
				return () => {
					active = false;
				};
			}, [
				cardEnabled,
				allowApiFallback,
				turnNumber
			]);
			if (!shouldRenderTurnTailCard({
				enabled: cardEnabled,
				inspectedTurn: turnInfo.inspectedTurn,
				hadWebSearch: turnInfo.hadWebSearch,
				localPostCount: localParsed?.posts.length ?? 0,
				apiPostCount: apiData?.posts.length ?? 0
			})) return null;
			const posts = localParsed?.posts ?? apiData?.posts ?? [];
			if (posts.length === 0) return null;
			return react.createElement(SocialPostPicker, {
				phase: "result",
				posts,
				raw: localParsed?.raw ?? apiData?.raw,
				block: chatSearch ? { content: [{
					type: "text",
					text: chatSearch.text
				}] } : void 0,
				inputActions: props.inputActions
			});
		}
		//#endregion
		//#region src/client/registration.ts
		/**
		* dsh-web-tools — settings.section registration (pure, testable).
		*
		* Extracted from the client entry so the slot contract can be unit-tested
		* without a browser: given a minimal slots/locale surface it registers
		* EXACTLY ONE settings.section entry (id "web-tools") and never touches
		* settings.plugin.item.
		*
		* The section component is injected (not imported here) so this module stays
		* plain TypeScript — node can run it directly for tests.
		* @module
		*/
		/** Settings page nav id (drives the Settings section key). */
		const SECTION_ID = "web-tools";
		/** Locale namespace for the settings page. */
		const NS$1 = "dsh-web-tools";
		/**
		* Register the Web Search settings page.
		* @param ctx - client root context (slots service).
		* @param t - locale-bound translator for the page copy.
		* @param component - the section component (WebToolsSection).
		* @param ui - optional page-language face (independent language switch).
		*/
		function registerSettingsSection(ctx, t, component, ui) {
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: SECTION_ID,
				order: 30,
				label: () => t("nav"),
				locale: NS$1,
				inject: () => ({
					t,
					ui
				})
			}, component));
		}
		//#endregion
		//#region src/client/lucide-icons.tsx
		/** The one SVG frame every icon below reuses. */
		function LucideSvg(props) {
			const size = props.size ?? 16;
			const strokeWidth = props.strokeWidth ?? 1.8;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				className: props.className,
				style: props.style,
				"aria-hidden": "true",
				focusable: "false",
				children: props.children
			});
		}
		/** `globe` — a mode that may reach the web. */
		function GlobeIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(LucideSvg, {
				...props,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "12",
						cy: "12",
						r: "10"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 12h20" })
				]
			});
		}
		/** `wifi-off` — web access switched off. */
		function WifiOffIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(LucideSvg, {
				...props,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 20h.01" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m2 2 20 20" })
				]
			});
		}
		/** `earth` — the mode that stays switched on (continents, not a wireframe). */
		function EarthIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(LucideSvg, {
				...props,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "12",
						cy: "12",
						r: "10"
					})
				]
			});
		}
		/** `chevron-down` — "there is a menu here". */
		function ChevronDownIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LucideSvg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m6 9 6 6 6-6" })
			});
		}
		/** `check` — the active menu row. */
		function CheckIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LucideSvg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 6 9 17l-5-5" })
			});
		}
		//#endregion
		//#region src/client/SearchModeButton.css.ts
		/**
		* dsh-web-tools — Search Mode selector styles.
		*
		* A single lightweight trigger plus a popover menu, the way composer tool
		* pickers usually look: one compact control, three named modes, no per-state
		* button chrome. DSH client plugins inject their own CSS at runtime (a
		* `<style>` tag with a stable id, HMR-safe) instead of emitting a separate
		* `.css` bundle — the web shell only loads the single `client.js`.
		* All colors are DSH semantic tokens; no raw hex.
		* @module
		*/
		const STYLE_ID = "dsh-web-tools-search-mode";
		const CSS = `
.wt-sm-wrap {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
}

/* ---- trigger ---------------------------------------------------------- */
.wt-sm-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  min-width: 0;
  padding: 0 8px 0 7px;
  border: 1px solid transparent;
  border-radius: 8px;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-family: var(--dsw-font-family);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 100ms ease, color 100ms ease, border-color 100ms ease;
}
.wt-sm-trigger:hover:not(:disabled),
.wt-sm-trigger[data-open="true"] {
  background: var(--dsw-alias-interactive-bg-hover);
}
.wt-sm-trigger:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-alias-border-l3);
}
/* "always search" is the one non-default mode that behaves differently for
   every turn, so it gets the light blue treatment instead of plain text. */
.wt-sm-trigger[data-mode="required"] {
  background: transparent;
  color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}
.wt-sm-trigger[data-mode="required"]:hover:not(:disabled),
.wt-sm-trigger[data-mode="required"][data-open="true"] {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent);
}
/* "off" is a mode, not a disabled control: normal grey text, no dimming. */
.wt-sm-trigger[data-mode="off"] {
  color: var(--dsw-alias-label-secondary);
}
.wt-sm-trigger[data-unavailable="true"] {
  color: var(--dsw-alias-label-dimmed);
  cursor: default;
  opacity: 0.55;
}
.wt-sm-trigger:disabled {
  cursor: default;
}
.wt-sm-trigger[data-loading="true"],
.wt-sm-trigger[data-pending="true"] {
  opacity: 1;
}
.wt-sm-icon,
.wt-sm-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.wt-sm-chevron {
  color: var(--dsw-alias-label-tertiary);
  transition: transform 120ms ease;
}
.wt-sm-trigger[data-open="true"] .wt-sm-chevron {
  transform: rotate(180deg);
}
.wt-sm-label {
  white-space: nowrap;
}

/* ---- menu ------------------------------------------------------------- */
.wt-sm-menu {
  position: absolute;
  left: 0;
  bottom: calc(100% + 6px);
  z-index: 60;
  min-width: 296px;
  max-width: min(360px, calc(100vw - 32px));
  padding: 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-layer-2));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px rgb(0 0 0 / 12%);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.wt-sm-menu-title {
  padding: 6px 8px 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
}
.wt-sm-item {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) 16px;
  align-items: start;
  gap: 10px;
  width: 100%;
  padding: 8px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  text-align: left;
  cursor: pointer;
}
.wt-sm-item:hover,
.wt-sm-item:focus-visible {
  outline: none;
  background: var(--dsw-alias-interactive-bg-hover);
}
.wt-sm-item-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.wt-sm-item[data-mode="required"] .wt-sm-item-icon {
  color: var(--dsw-alias-state-business-primary);
}
.wt-sm-item-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.wt-sm-item-label {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.wt-sm-item-description {
  font-size: 12px;
  line-height: 17px;
  color: var(--dsw-alias-label-tertiary);
}
.wt-sm-item-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  color: var(--dsw-alias-label-primary);
}

/* Mobile: the composer row is an anonymous size container. Below 460px keep a
   30px icon-only affordance and drop the menu width constraint. */
@container (max-width: 460px) {
  .wt-sm-trigger {
    width: 30px;
    padding: 0;
    justify-content: center;
    border-radius: 999px;
  }
  .wt-sm-label,
  .wt-sm-chevron {
    display: none;
  }
  .wt-sm-menu {
    min-width: 260px;
  }
}

@media (max-width: 640px) {
  .wt-sm-menu {
    min-width: min(260px, calc(100vw - 24px));
    max-width: calc(100vw - 24px);
  }
}
`;
		/** Stable class map the component references. */
		const searchModeCss = {
			wrap: "wt-sm-wrap",
			trigger: "wt-sm-trigger",
			icon: "wt-sm-icon",
			chevron: "wt-sm-chevron",
			label: "wt-sm-label",
			menu: "wt-sm-menu",
			menuTitle: "wt-sm-menu-title",
			item: "wt-sm-item",
			itemIcon: "wt-sm-item-icon",
			itemText: "wt-sm-item-text",
			itemLabel: "wt-sm-item-label",
			itemDescription: "wt-sm-item-description",
			itemCheck: "wt-sm-item-check"
		};
		/** Inject the stylesheet once (idempotent, HMR-safe). */
		function adoptSearchModeStyles() {
			if (typeof document === "undefined") return;
			const existing = document.getElementById(STYLE_ID);
			if (existing !== null) {
				existing.textContent = CSS;
				return;
			}
			const style = document.createElement("style");
			style.id = STYLE_ID;
			style.textContent = CSS;
			document.head.appendChild(style);
		}
		//#endregion
		//#region src/client/SearchModeButton.tsx
		/**
		* dsh-web-tools — web-search mode selector mounted in `conversation.input.left`.
		*
		* One compact trigger plus a popover menu (the composer tool-picker pattern),
		* not three differently-shaped buttons. The mode lives in the HOST (single
		* source of truth, shared with the `/search` command); this control is a thin
		* read/write over `/web-tools/api/search-mode`.
		*
		* It revalidates against the Host so a change made elsewhere (slash command,
		* another tab) shows up here:
		*  - on mount / session change
		*  - every ~1s while the page is visible (paused when hidden)
		*  - immediately on window focus / visibility restore
		*  - never while an optimistic write is in flight (don't yank the UI back)
		*  - never overlapping the previous request (inFlight guard)
		*  - on a failed GET keep the last known state — a network error is NOT "auto"
		*
		* Picking a mode writes once and only updates the label: no toast, no extra
		* confirmation, and `onMouseDown` on the trigger keeps the composer caret.
		* @module
		*/
		/** The three modes in menu order: default, forced, disabled. */
		const MODES = [
			"auto",
			"required",
			"off"
		];
		/** Revalidation cadence while the page is visible. */
		const REVALIDATE_MS = 1e3;
		const DEFAULT_LABELS = {
			auto: "智能联网",
			required: "始终联网",
			off: "关闭联网"
		};
		const DEFAULT_DESCRIPTIONS = {
			auto: "根据问题需要自动决定是否搜索",
			required: "每轮对话至少进行一次联网查询",
			off: "不使用联网搜索和网页读取工具"
		};
		function ModeIcon(props) {
			if (props.mode === "required") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EarthIcon, { size: 16 });
			if (props.mode === "off") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WifiOffIcon, { size: 16 });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GlobeIcon, { size: 16 });
		}
		function SearchModeButton({ sessionId, labels = DEFAULT_LABELS, descriptions = DEFAULT_DESCRIPTIONS, menuLabel = "联网模式", unavailableLabel = "没有可用的搜索源" }) {
			const [mode, setMode] = (0, react.useState)();
			const [available, setAvailable] = (0, react.useState)(true);
			const [pending, setPending] = (0, react.useState)(false);
			const [open, setOpen] = (0, react.useState)(false);
			const generation = (0, react.useRef)(0);
			const pendingRef = (0, react.useRef)(false);
			const inFlight = (0, react.useRef)(false);
			const wrapRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				adoptSearchModeStyles();
			}, []);
			const refresh = () => {
				if (inFlight.current) return;
				if (pendingRef.current) return;
				inFlight.current = true;
				const current = generation.current;
				api.searchModeGet(sessionId).then((view) => {
					if (generation.current !== current) return;
					setMode(view.mode);
					setAvailable(view.available);
				}).catch(() => {}).finally(() => {
					if (generation.current === current) inFlight.current = false;
				});
			};
			(0, react.useEffect)(() => {
				generation.current += 1;
				setMode(void 0);
				setOpen(false);
				refresh();
				const interval = setInterval(() => {
					if (document.visibilityState === "visible") refresh();
				}, REVALIDATE_MS);
				const onVisible = () => {
					if (document.visibilityState === "visible") refresh();
				};
				window.addEventListener("focus", onVisible);
				document.addEventListener("visibilitychange", onVisible);
				return () => {
					clearInterval(interval);
					window.removeEventListener("focus", onVisible);
					document.removeEventListener("visibilitychange", onVisible);
				};
			}, [sessionId]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onDown = (event) => {
					const node = wrapRef.current;
					if (node !== null && event.target instanceof Node && !node.contains(event.target)) setOpen(false);
				};
				const onKey = (event) => {
					if (event.key === "Escape") setOpen(false);
				};
				document.addEventListener("mousedown", onDown);
				document.addEventListener("keydown", onKey);
				return () => {
					document.removeEventListener("mousedown", onDown);
					document.removeEventListener("keydown", onKey);
				};
			}, [open]);
			const loading = mode === void 0;
			const current = mode ?? "auto";
			(0, react.useEffect)(() => {
				const onKeyDown = (event) => {
					if (event.altKey && (event.key === "s" || event.key === "S" || event.code === "KeyS")) {
						event.preventDefault();
						if (!available || pending || loading) return;
						const curIdx = MODES.indexOf(current);
						const nextMode = MODES[(curIdx + 1) % MODES.length];
						choose(nextMode);
					}
				};
				window.addEventListener("keydown", onKeyDown);
				return () => window.removeEventListener("keydown", onKeyDown);
			});
			const choose = async (next) => {
				setOpen(false);
				if (mode === void 0 || pending || !available || next === mode) return;
				const currentGeneration = generation.current;
				const previous = mode;
				setPending(true);
				pendingRef.current = true;
				setMode(next);
				try {
					const view = await api.searchModeSet(sessionId, next);
					if (generation.current !== currentGeneration) return;
					setMode(view.mode);
					setAvailable(view.available);
				} catch {
					if (generation.current !== currentGeneration) return;
					setMode(previous);
				} finally {
					if (generation.current === currentGeneration) {
						setPending(false);
						pendingRef.current = false;
					}
				}
			};
			const shownLabel = !available ? unavailableLabel : labels[current];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: searchModeCss.wrap,
				ref: wrapRef,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: searchModeCss.trigger,
					"data-mode": current,
					"data-open": open || void 0,
					"data-loading": loading || void 0,
					"data-pending": pending || void 0,
					"data-unavailable": !available || void 0,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					"aria-busy": loading || pending || void 0,
					"aria-label": shownLabel,
					title: open ? void 0 : `${shownLabel} (Alt+S)`,
					disabled: !available || loading || pending,
					onMouseDown: (event) => {
						event.preventDefault();
					},
					onClick: () => setOpen((value) => !value),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: searchModeCss.icon,
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModeIcon, { mode: current })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: searchModeCss.label,
							children: shownLabel
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: searchModeCss.chevron,
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronDownIcon, { size: 16 })
						})
					]
				}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: searchModeCss.menu,
					role: "menu",
					"aria-label": menuLabel,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: searchModeCss.menuTitle,
						children: menuLabel
					}), MODES.map((candidate) => {
						const selected = candidate === current;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"aria-checked": selected,
							className: searchModeCss.item,
							"data-mode": candidate,
							onClick: () => void choose(candidate),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: searchModeCss.itemIcon,
									"aria-hidden": true,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModeIcon, { mode: candidate })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: searchModeCss.itemText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: searchModeCss.itemLabel,
										children: labels[candidate]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: searchModeCss.itemDescription,
										children: descriptions[candidate]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: searchModeCss.itemCheck,
									"aria-hidden": true,
									children: selected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, { size: 16 }) : null
								})
							]
						}, candidate);
					})]
				})]
			});
		}
		//#endregion
		//#region src/client/i18n-dict.ts
		/**
		* dsh-web-tools — localized page copy dictionaries (zh / en).
		*
		* Extracted into a pure ts module (no tsx / react components) so node:test
		* and pure unit test runners can import and test dictionaries without a JSX/TSX loader.
		* @module
		*/
		/** zh page copy (key-set source of truth). */
		const zhDict = {
			nav: "网页搜索",
			title: "网页搜索",
			tagline: "选择搜索来源并设置尝试顺序；某个来源不可用时会自动切换。",
			enabledLabel: "已启用",
			disabledLabel: "已禁用",
			readySummary: "{total} 个 Provider 中 {n} 个可用",
			defaultProviderLabel: "首选",
			orderLabel: "当前搜索策略",
			orderHint: "从上到下依次尝试；第一项为默认 Provider",
			editOrder: "编辑顺序",
			providersLabel: "搜索源配置",
			notInChain: "未加入搜索顺序",
			notInOrder: "未加入",
			notConfigured: "未配置",
			selfHosted: "自建部署",
			ready: "已就绪",
			rateLimited: "暂时不可用",
			authError: "密钥错误",
			unreachable: "无法连接",
			quotaCredits: "{r} / {l} credits",
			quotaRequests: "{r} 次请求{l}",
			quotaUsd: "已用 ${amount}",
			quotaUsdRemaining: "剩余 ${amount}",
			quotaTokens: "{n} tokens",
			quotaMetered: "按量计费 · 本地 {n} 次",
			quotaSinceRequests: "本地 {n} 次",
			quotaUsedLabel: "已消耗",
			quotaCreditsUsed: "积分已消耗",
			quotaCreditsUnit: "积分",
			quotaRequestsUnit: "",
			quotaLocalTitle: "本地使用",
			updatedJustNow: "刚刚更新",
			updatedAgo: "{mins} 分钟前更新",
			refreshQuota: "刷新额度",
			quotaTitle: "额度",
			resetOn: "重置于 {d}",
			usage: "消耗",
			testSearchTitle: "测试搜索",
			diagnosticsAndMore: "连接测试与超时设置",
			searchPlaceholder: "输入查询…",
			search: "搜索",
			searching: "搜索中…",
			clearResult: "清空",
			resultCount: "{n} 个结果",
			attempt: "尝试",
			successOutcome: "成功",
			emptyOutcome: "无结果",
			cancelledOutcome: "已取消（对冲落败）",
			skippedDisabledOutcome: "已停用",
			rateLimitedOutcome: "暂时不可用",
			authOutcome: "密钥错误",
			timeoutOutcome: "超时",
			networkOutcome: "网络错误",
			serverOutcome: "服务端错误",
			abortedOutcome: "已取消",
			configOutcome: "配置错误",
			badRequestOutcome: "请求错误",
			invalidResponseOutcome: "响应异常",
			skippedNoKeysOutcome: "未配置密钥",
			skippedNoHealthyKeysOutcome: "无可用密钥",
			skippedCooldownOutcome: "冷却中",
			skippedNoAdapterOutcome: "未支持",
			unknownOutcome: "未知",
			providerStatus: "状态",
			connected: "已连接",
			credentials: "API 密钥",
			keysConfigured: "正常",
			keysSomeIssues: "{n} 个异常",
			addKey: "添加 API 密钥",
			addKeyPlaceholder: "输入 API 密钥…",
			cancel: "取消",
			add: "添加",
			removeKey: "移除",
			keyReady: "有效",
			keyAuthError: "密钥无效",
			keyNotConfigured: "未配置",
			keyWritableHint: "可写",
			baseUrlLabel: "服务地址",
			baseUrlDefault: "默认",
			baseUrlPlaceholder: "自定义服务地址（留空使用默认）",
			testConnection: "测试连接",
			testingConnection: "测试中…",
			testOk: "连接成功",
			testFail: "连接失败",
			advanced: "更多设置",
			clientBundleLabel: "当前页面加载的插件包",
			clientBundleHint: "若此版本低于插件实际版本，说明浏览器仍在用缓存的旧包，请重启 DSH 后强制刷新",
			attemptTimeoutLabel: "单个搜索源超时",
			attemptTimeoutHint: "单个搜索源最多等待多久，超时后继续尝试下一项",
			seconds: "{n} 秒",
			secondsUnit: "秒",
			usingProviderPrefix: "使用 ",
			fusedBadge: "融合结果",
			degradedSearchNotice: "原生平台搜索不可用（{reason}），以下结果来自网页检索，可能不是平台内的最新内容。",
			save: "保存",
			saved: "已保存",
			saving: "保存中…",
			close: "关闭",
			platformSourcesTitle: "平台搜索源",
			platformSourcesTagline: "使用本机 Edge / Chrome 独立会话，安全隔离且 Host 零保存 Cookie。",
			platformRiskNotice: "风险提示：小红书检索会操作你已登录的浏览器窗口，高频搜索或翻页可能触发平台风控（限流甚至封号），建议使用小号并控制使用频率；Twitter / X 同样受账号访问配额限制。",
			showSocialPostCardTitle: "显示帖子推荐卡片",
			showSocialPostCardDesc: "在对话末尾展示小红书 / X 帖子预览卡片（仅控制展示，不影响平台搜索）",
			webReadToggleLabel: "启用网页精读工具 (web_read)",
			webReadToggleHint: "长网页只提取与问题相关的段落和目录大纲，减少无关上下文占用",
			xiaohongshuTitle: "小红书",
			xTitle: "Twitter / X",
			loginButton: "登录",
			clearSessionButton: "清除会话",
			platformConnected: "已登录",
			platformNotLoggedIn: "未登录",
			platformVerifying: "正在验证登录状态",
			platformDisabled: "已禁用",
			platformAccountPrefix: "账号: ",
			generalProvidersTitle: "通用搜索源",
			loading: "正在加载配置…",
			webToolsError: "网页搜索",
			updateAvailableTitle: "发现新版本 v{version}",
			updateAvailableBody: "当前版本 v{current}。更新后可获得新增功能与问题修复。",
			viewUpdate: "查看更新",
			proxyDegradedTitle: "代理不可用",
			proxyDegradedBody: "检测到系统配置了代理，但未找到 undici（代理依赖）——请求将直连发送，走代理的 Provider 可能超时。请在 profile 目录运行 `pnpm install` 后重启。",
			"capability.search": "网页搜索",
			"capability.exa": "语义搜索 · 网页正文",
			"capability.tavily": "搜索结果 · 内容提取",
			"capability.brave": "搜索结果 · 链接与摘要",
			"capability.you": "搜索结果 · 重点片段",
			"capability.firecrawl": "网页搜索 · 正文抓取",
			"capability.parallel": "深度搜索 · 内容提取",
			"capability.jina": "网页搜索 · 动态页面读取",
			"capability.keenable": "网页搜索 · 正文抓取 · 结果摘要",
			"capability.serper": "Google 搜索 · 丰富摘要 · 知识图谱",
			"capability.deepseek": "官方搜索 · 原生正文提取",
			"capability.searxng": "自托管搜索 · 隐私可控",
			connectionSettings: "连接设置",
			connectionDefault: "默认",
			connectionConfigured: "已配置",
			serviceAddress: "服务地址",
			restoreDefaultUrl: "恢复默认",
			enableSourceLabel: "启用此搜索源",
			moveUp: "上移",
			moveDown: "下移",
			makeDefault: "设为默认",
			removeFromChain: "移出搜索顺序",
			addToChain: "加入搜索顺序",
			availableProviders: "可添加",
			noAvailableProviders: "没有可添加的 Provider",
			defaultFirstHint: "第一项为默认 Provider",
			back: "返回",
			quotaUnavailable: "不支持额度查询",
			quotaUnlimited: "按量计费 · 无月度配额",
			quotaMeteredPrefix: "按量计费",
			quotaRequestsTitle: "请求配额",
			quotaBraveFirstSync: "首次搜索后同步",
			quotaSelfHostedShort: "自建部署 · 无平台额度",
			quotaSource: "数据源: {s}",
			quotaSourceApi: "按量配额 · 官方同步",
			quotaSourceResponseHeader: "按请求计费 · 已同步",
			quotaSourceBestEffortApi: "按量配额 · 已同步",
			quotaSourceLocalEstimate: "按量计费 · 本地估算",
			quotaSourceDashboard: "控制台同步",
			quotaSourceSelfHosted: "自建部署",
			quotaOverPlan: "剩余 {r} · 计划 {l}",
			quotaSince: "本地已记录 ${amount}",
			searchAuto: "自动",
			autoChain: "自动 · {s}",
			searchModeUnavailable: "没有可用的搜索源",
			searchModeMenuLabel: "联网模式",
			searchModeAuto: "智能联网",
			searchModeAutoDesc: "根据问题需要自动决定是否搜索",
			searchModeRequired: "始终联网",
			searchModeRequiredDesc: "每轮对话至少进行一次联网查询",
			searchModeOff: "关闭联网",
			searchModeOffDesc: "不使用联网搜索和网页读取工具",
			searchModeLabel: "联网搜索",
			searxngDefaultHint: "SearXNG 等自建源默认无需密钥",
			apiKeyConfigured: "已配置密钥",
			routingLabel: "当前搜索策略",
			routingConfigure: "编辑",
			"routingPolicy.ordered": "顺序模式",
			"routingPolicy.round-robin": "轮询模式",
			"routingPolicy.random": "随机模式",
			"routingPolicy.adaptive": "自适应模式",
			"routingPolicy.fastest": "最快优先",
			"routingPolicy.cheapest": "成本优先",
			"routingPolicyShort.ordered": "顺序",
			"routingPolicyShort.round-robin": "轮询",
			"routingPolicyShort.random": "随机",
			"routingPolicyShort.adaptive": "自适应",
			"routingPolicyShort.fastest": "最快",
			"routingPolicyShort.cheapest": "最省",
			"routingPolicyHint.ordered": "从第一项开始，不可用时继续尝试下一项。",
			"routingPolicyHint.round-robin": "每次查询从下一个搜索源开始。",
			"routingPolicyHint.random": "每次查询随机选择一个起始搜索源。",
			"routingPolicyHint.adaptive": "按最近 24 小时的成功率与延迟综合排序，实测数据不足时保持你配置的顺序。",
			"routingPolicyHint.fastest": "按各搜索源实测的平均响应耗时排序，没有数据的源排在后面。",
			"routingPolicyHint.cheapest": "按计费档次排序：自建 SearXNG 优先，其次低价源，最后按量计费的深度抓取源。",
			routingPolicySection: "每次搜索从哪里开始",
			retrievalStrategyLabel: "多源检索方式",
			"retrievalStrategy.single": "单源",
			"retrievalStrategy.hedged": "对冲",
			"retrievalStrategy.fused": "融合",
			"retrievalStrategyHint.single": "依次尝试搜索源，最省配额，行为与以前一致。",
			"retrievalStrategyHint.hedged": "首选源超过 1.2 秒仍未返回时并发唤醒第二个源，先返回者胜出并取消另一个请求。",
			"retrievalStrategyHint.fused": "同时请求两个源并用 RRF 融合排序，召回更全，大约消耗双倍配额。",
			routingSourcesSection: "搜索源",
			routingAvailableSources: "可添加的搜索源",
			routingMinOneSource: "至少保留一个搜索源",
			preferredProviderLabel: "首选",
			disabled: "已停用",
			defaultBadge: "默认",
			adjustedBadge: "已调整",
			unsavedBadge: "未保存",
			restoreDefaults: "恢复默认偏好",
			prefsTitle: "搜索偏好",
			prefsDefault: "默认设置",
			prefsModified: "已修改 {n} 项",
			prefsRestore: "恢复默认",
			prefsCancel: "取消",
			prefsAdjusted: "已调整",
			prefsUnsaved: "未保存",
			prefsSave: "保存",
			prefsSaving: "保存中…",
			prefsSaved: "已保存",
			prefsSaveFailed: "保存失败",
			prefsRestored: "已恢复默认",
			prefsRestoreFailed: "恢复失败",
			moreSettings: "更多设置",
			prefsAutoLabel: "自动",
			prefsFast: "快速",
			prefsFastDesc: "降低搜索延迟",
			prefsInstant: "极速",
			prefsDeep: "深入",
			prefsDeepLite: "轻量",
			prefsDeepReasoning: "推理",
			prefsSpeed: "速度",
			prefsDepth: "深度",
			prefsExaModeLabel: "搜索方式",
			prefsExaAuto: "自动",
			prefsExaAutoDesc: "由 Exa 自动选择搜索方式",
			prefsExaFast: "快速",
			prefsExaFastDesc: "降低搜索延迟",
			prefsExaDeep: "深入",
			prefsExaDeepDesc: "增加检索工作量",
			prefsExaFreshnessLabel: "内容缓存",
			prefsFreshnessAuto: "自动",
			prefsFreshnessLive: "每次刷新",
			prefsFreshnessCache: "仅缓存",
			prefsExaMaxAgeHint: "优先使用指定小时内的缓存",
			prefsExaMaxAgeLabel: "缓存最长时间",
			prefsHoursUnit: "小时",
			prefsTokensUnit: "tokens",
			prefsSecondsUnit: "秒",
			prefsExaNativeLabel: "精确模式",
			prefsExaNativeAuto: "自动",
			prefsExaNativeFast: "快速",
			prefsExaNativeInstant: "极速",
			prefsExaNativeDeepLite: "深入 Lite",
			prefsExaNativeDeep: "深入",
			prefsExaNativeDeepReasoning: "深入推理",
			prefsTavilyDepthLabel: "搜索方式",
			prefsTavilyBasic: "标准",
			prefsTavilyBasicDesc: "标准搜索 · 1 credit / 次",
			prefsTavilyAdvanced: "深入",
			prefsTavilyAdvancedDesc: "深入搜索 · 2 credits / 次",
			prefsTavilyFast: "快速",
			prefsTavilyFastDesc: "降低延迟 · 1 credit / 次",
			prefsTavilyUltraFast: "极速",
			prefsTavilyUltraFastDesc: "优先最低延迟 · 1 credit / 次",
			prefsTavilyAutoParams: "自动调节",
			prefsTavilyAutoParamsDesc: "由 Tavily 根据查询调整搜索参数，单次消耗可能变化。",
			prefsTavilyChunksPerSource: "每个来源片段数",
			prefsTavilyExtractDepth: "提取深度",
			prefsExtractBasic: "基础",
			prefsExtractAdvanced: "深入",
			prefsBraveModeLabel: "结果方式",
			prefsBraveAuto: "自动",
			prefsBraveAutoDesc: "优先使用 LLM Context；不可用时回退到 Web Search。",
			prefsBraveLlmContext: "LLM Context",
			prefsBraveLlmContextDesc: "直接返回经模型优化的段落、代码与富文本片段",
			prefsBraveWebSearch: "Web Search",
			prefsBraveWebSearchDesc: "返回标准搜索引擎结果链接与摘要",
			prefsBraveThreshold: "内容筛选",
			prefsBraveThresholdBalanced: "平衡",
			prefsBraveThresholdStrict: "严格",
			prefsBraveThresholdLenient: "宽松",
			prefsBraveThresholdOff: "关闭",
			prefsBraveTokenBudget: "上下文上限",
			prefsBraveTokenBudgetAutoDesc: "自动使用 Brave 默认值（8K）。",
			prefsYouResultsLabel: "结果内容",
			prefsYouHighlights: "重点片段",
			prefsYouHighlightsDesc: "返回与查询相关的重点内容。",
			prefsYouSummary: "基础片段",
			prefsYouSummaryDesc: "返回基础网页片段（无额外提取）",
			prefsYouTimeoutSec: "页面读取超时",
			prefsYouTimeoutSecDesc: "页面读取超过此时间后停止。",
			prefsYouFreshnessSec: "缓存有效期",
			prefsYouFreshnessSecDesc: "0 表示每次重新读取。",
			prefsFirecrawlOnlyMain: "只保留正文",
			prefsFirecrawlOnlyMainDesc: "忽略页眉、导航和页脚等非正文区域。",
			prefsPageCache: "页面缓存",
			prefsFirecrawl1Day: "1 天",
			prefsFirecrawl7Days: "7 天",
			prefsParallelQualityLabel: "搜索方式",
			prefsParallelAdvanced: "深入",
			prefsParallelAdvancedDesc: "增加检索工作量，信息密度更高",
			prefsParallelBasic: "标准",
			prefsParallelBasicDesc: "标准搜索",
			prefsParallelFast: "快速",
			prefsParallelFastDesc: "降低搜索延迟",
			prefsParallelTurbo: "极速",
			prefsParallelTurboDesc: "优先最低延迟",
			prefsParallelExperimental: "实验模式",
			prefsParallelExperimentalOff: "关闭",
			prefsParallelExperimentalDesc: "兼容模式，与旧配置保持兼容",
			prefsParallelExperimentalNote: "正在使用实验模式（快速 / 极速），当前 Parallel V1 文档仅将 advanced / basic 列为正式模式。",
			prefsParallelCharsLabel: "返回长度",
			prefsParallelCharsCompact: "精简",
			prefsParallelCharsStandard: "标准",
			prefsParallelCharsMore: "较多",
			prefsJinaModeLabel: "读取方式",
			prefsJinaModeAuto: "自动",
			prefsJinaModeAutoDesc: "由 Jina 自动选择读取方式。",
			prefsJinaModeDirect: "直接读取",
			prefsJinaModeDirectDesc: "轻量直接读取页面内容",
			prefsJinaModeBrowser: "浏览器",
			prefsJinaModeBrowserDesc: "完整加载动态页面",
			prefsJinaReaderLmLabel: "ReaderLM-v2",
			prefsJinaReaderLmDesc: "使用 ReaderLM-v2 转换页面内容；可能增加 token 消耗。",
			prefsJinaCacheLabel: "页面缓存",
			prefsJinaCacheAuto: "自动",
			prefsJinaCacheLive: "每次刷新",
			prefsJinaCacheHour: "1 小时",
			prefsJinaCacheDay: "1 天",
			prefsJinaMaxTokens: "返回上限",
			prefsJinaMaxTokensDesc: "限制返回内容的最大 token 数。",
			prefsJinaTokenBudget: "预算上限",
			prefsJinaTokenBudgetDesc: "页面超过该预算时停止请求。",
			developerOptions: "原生参数",
			developerOptionsHint: "",
			developerEffective: "当前生效值",
			developerOverrides: "自定义覆盖",
			developerNoOverrides: "没有覆盖项。",
			developerEdit: "编辑",
			developerEditSave: "保存",
			developerEditCancel: "取消",
			developerParseError: "JSON 格式错误",
			developerEditHint: "保存后即时生效",
			manage: "管理",
			prefsDefaultValueHint: "默认：{v}",
			keyCountLabel: "{n} 个",
			collapse: "收起",
			accountTitle: "账户",
			searchSettingsTitle: "搜索设置",
			pageReadSettingsTitle: "网页读取",
			searchAndReadSettingsTitle: "搜索与读取",
			connectionSectionTitle: "连接",
			advancedSettingsTitle: "高级设置",
			advancedParamsTitle: "高级参数",
			billingMethod: "计费方式",
			localUsage: "本地用量",
			localUsageTimes: "{n} 次",
			dashboardLabel: "控制台",
			quotaBalance: "余额",
			dashExa: "Exa 控制台",
			dashParallel: "Parallel 控制台",
			dashBrave: "Brave 控制台",
			dashTavily: "Tavily 控制台",
			dashFirecrawl: "Firecrawl 控制台",
			dashJina: "Jina AI 控制台",
			dashKeenable: "Keenable 控制台",
			dashSerper: "Serper 控制台",
			dashDeepSeek: "DeepSeek 开放平台",
			dashYou: "You.com 控制台",
			confirmDelete: "确认删除?",
			deleteLabel: "删除",
			testLatencySec: "延迟 {s} 秒",
			done: "完成",
			addCustomProvider: "添加自定义搜索源",
			editCustomProvider: "编辑自定义搜索源",
			presetTemplatesLabel: "快速模板预设",
			presetApplyTooltip: "载入 {name} 模板配置",
			accessModeLabel: "接入方式",
			accessModeCompatible: "兼容已有搜索接口",
			accessModeTemplate: "使用协议模板",
			accessModeCustom: "自定义 JSON 接口",
			compatibleProtocolLabel: "兼容协议",
			templateProtocolLabel: "协议模板",
			compatibleProtocolDesc: "遵循标准 Tavily JSON 搜索协议，开箱即用，无需配置映射。适合兼容易用的自建代理网关。",
			templateProtocolDesc: "预设 SearXNG 等开源服务的请求参数与 JSON 结果字段映射。",
			customProtocolDesc: "自建或未收录的搜索接口，按需配置请求参数、认证方式与结果字段映射。",
			customHeaders: "自定义请求头",
			customHeadersDesc: "为搜索请求追加自定义 HTTP 头。支持 {{apiKey}}、{{query}} 占位符。",
			addHeader: "+ 添加请求头",
			headerNamePlaceholder: "Header 名 (如 X-API-Key)",
			headerValuePlaceholder: "值 (如 {{apiKey}})",
			requestBodyMode: "请求体结构",
			bodyModeStandard: "标准参数字段",
			bodyModeTemplate: "自定义 JSON 模板",
			bodyTemplateLabel: "JSON 请求体模板",
			bodyTemplateDesc: "支持任意嵌套 JSON。可用占位符: {{query}}, {{maxResults}}, {{apiKey}}",
			bodyTemplateInvalid: "JSON 格式不合法，请检查语法",
			paramsMode: "URL 参数设置",
			paramsModeStandard: "标准查询参数 (q / limit)",
			paramsModeTemplate: "自定义参数模板",
			addParam: "+ 添加查询参数",
			paramKeyPlaceholder: "参数名 (如 search_query)",
			paramValPlaceholder: "值 (如 {{query}})",
			customProviderName: "搜索源名称",
			customProviderNamePlaceholder: "例如：自建搜索服务",
			customProviderDescription: "描述",
			customProviderDescriptionPlaceholder: "可选，简要说明此自建或自部署搜索源用途",
			customProtocol: "接口协议",
			protocolTavily: "Tavily 兼容 (POST JSON)",
			protocolSearxng: "SearXNG JSON (GET/POST)",
			protocolGeneric: "通用 JSON (自定义映射)",
			authMode: "认证方式",
			authModeNone: "无需认证",
			authModeBearer: "Bearer 令牌",
			authModeApiKeyHeader: "API Key 请求头",
			authModeBasic: "HTTP Basic",
			authHeaderName: "请求头名称",
			authHeaderNamePlaceholder: "x-api-key",
			username: "用户名",
			password: "密码",
			credentialValue: "凭证密钥",
			credentialPlaceholder: "输入 API 密钥或凭证…",
			testDraft: "测试搜索",
			testingDraft: "测试中…",
			testDraftSuccess: "连接成功 · 返回 {n} 条结果 (耗时 {ms}ms)",
			testDraftFailed: "测试失败: {msg}",
			addToOrderImmediately: "保存后加入当前搜索策略",
			requestSettings: "请求设置",
			responseMappingSettings: "结果字段映射",
			advancedMappingFold: "高级接口与字段映射",
			advancedMappingFoldDesc: "请求方法、参数位置、认证 Header、固定参数，以及 JSON 结果列表与字段路径等。在自定义 JSON 模式下按需配置，其余模式默认使用协议预设。",
			detectedSearxngHint: "检测到 SearXNG 默认特征，点击快速应用推荐配置",
			confirmLocalOrHttpTarget: "此搜索服务位于本地网络或使用未加密 HTTP 连接（{target}）。是否允许访问该目标？若配置了 API Key，对应凭证将发送给该服务。",
			confirmLocalOrHttpTitle: "授权本地/内网目标访问",
			confirmAuthorizeButton: "确认授权并继续",
			errorActionHintConnect: "建议检查服务是否正常启动、端口是否正确，或防火墙是否放行该端口。",
			errorActionHintAuth: "建议检查 API Key 或 Basic 认证用户名密码是否正确。",
			errorActionHintProtocol: "建议检查服务是否启用了 JSON 格式输出（如 SearXNG settings.yml 中需配置 format: - json）。",
			errorActionHintMapping: "建议展开高级映射，检查结果列表路径（如 results 或 data.records）和 URL 字段路径。",
			queryField: "查询参数名",
			limitField: "条数参数名",
			itemsPath: "结果列表路径",
			urlPath: "URL 字段路径",
			titlePath: "标题字段路径",
			snippetPath: "摘要字段路径",
			publishedAtPath: "时间字段路径",
			answerPath: "回答字段路径",
			staticParamsJson: "静态参数 (JSON 键值对)",
			staticParamsJsonPlaceholder: "{\"safesearch\": \"0\"}",
			deleteCustomProvider: "删除此搜索源",
			confirmDeleteCustomProvider: "确认删除此自定义搜索源？保存的凭证将被清理。",
			confirmForeignOverride: "修改服务地址后，已配置的密钥将被发送到新地址。请确认该地址由你信任的服务管理。确认修改？",
			foreignHostWarning: "注意：当前地址为第三方网关，配置的密钥将被发送到该地址",
			customProviderTag: "自定义",
			builtinProviderTag: "内置",
			method: "请求方法",
			encoding: "参数编码",
			encodingQuery: "URL 查询参数",
			encodingJson: "JSON 请求体",
			encodingForm: "表单 (Form urlencoded)",
			searchPath: "搜索相对路径",
			searchPathPlaceholder: "/search",
			remoteConfigRestrictedTitle: "当前通过远程连接访问，网页搜索配置仅限本机修改",
			remoteConfigRestrictedDesc: "为保护 API 密钥与本地浏览器会话安全，搜索源配置和凭证管理仅允许在运行 DSH 的本机打开。你仍可在对话输入框左下角正常切换当前会话的联网模式。",
			domainRulesTitle: "全局域名黑白名单",
			domainRulesHint: "用逗号或空格分隔域名；黑名单会自动排除对应站点（显式 site: 查询除外），优先名单会将对应站点置顶。",
			domainRulesExcludeLabel: "屏蔽域名（黑名单）",
			domainRulesExcludePlaceholder: "例如：csdn.net, example-spam.com",
			domainRulesPreferLabel: "优先域名（白名单加权）",
			domainRulesPreferPlaceholder: "例如：github.com, mdn.dev, docs.rs",
			domainRulesSaved: "域名规则已保存",
			healthDashboardTitle: "24 小时运行健康与延迟",
			healthRefresh: "刷新",
			healthResetAll: "重置全部熔断",
			healthResetOne: "重置",
			healthTotalCalls: "总请求数",
			healthSuccessRate: "成功率",
			healthFallbacks: "故障切换次数",
			healthEmpty: "最近 24 小时暂无检索统计数据",
			healthOk: "健康",
			healthCooldown: "限流冷却中",
			healthBreakerOpen: "熔断打开",
			healthHalfOpen: "半开探测",
			healthLatencyUnit: "ms",
			healthCounts: "成功 {ok} / 失败 {fail}"
		};
		/** en page copy, checked complete against the zh key set. */
		const enDict = {
			nav: "Web Search",
			title: "Web Search",
			tagline: "Choose search sources and their retry order; unavailable sources are skipped automatically.",
			enabledLabel: "Enabled",
			disabledLabel: "Disabled",
			readySummary: "{n} of {total} providers ready",
			defaultProviderLabel: "Preferred",
			orderLabel: "Current search strategy",
			orderHint: "Providers are tried from top to bottom; the first is the default",
			editOrder: "Edit order",
			providersLabel: "Search sources & usage",
			notInChain: "Not in search chain",
			notConfigured: "Not configured",
			selfHosted: "Self-hosted",
			ready: "Ready",
			rateLimited: "Unavailable",
			authError: "Key error",
			unreachable: "Unreachable",
			quotaCredits: "{r} / {l} credits",
			quotaRequests: "{r} requests{l}",
			quotaUsd: "${amount} used",
			quotaUsdRemaining: "${amount} remaining",
			quotaTokens: "{n} tokens",
			quotaMetered: "Pay-as-you-go · {n} local requests",
			quotaSinceRequests: "{n} local requests",
			quotaUsedLabel: "used",
			quotaCreditsUsed: "credits used",
			quotaCreditsUnit: "credits",
			quotaRequestsUnit: "",
			quotaLocalTitle: "Local usage",
			updatedJustNow: "Updated just now",
			updatedAgo: "Updated {mins} min ago",
			refreshQuota: "Refresh quota",
			quotaTitle: "Usage",
			resetOn: "Resets on {d}",
			usage: "Usage",
			testSearchTitle: "Test Search",
			diagnosticsAndMore: "Connection test & timeout",
			searchPlaceholder: "Enter a query…",
			search: "Search",
			searching: "Searching…",
			clearResult: "Clear",
			resultCount: "{n} result(s)",
			attempt: "Attempt",
			successOutcome: "Success",
			emptyOutcome: "No results",
			cancelledOutcome: "Cancelled (hedge loser)",
			skippedDisabledOutcome: "Disabled",
			rateLimitedOutcome: "Unavailable",
			authOutcome: "Key error",
			timeoutOutcome: "Timed out",
			networkOutcome: "Network error",
			serverOutcome: "Server error",
			abortedOutcome: "Cancelled",
			configOutcome: "Config error",
			badRequestOutcome: "Bad request",
			invalidResponseOutcome: "Bad response",
			skippedNoKeysOutcome: "No API key",
			skippedNoHealthyKeysOutcome: "No healthy key",
			skippedCooldownOutcome: "Cooling down",
			skippedNoAdapterOutcome: "Unsupported",
			unknownOutcome: "Unknown",
			providerStatus: "Status",
			connected: "Connected",
			credentials: "API Key",
			keysConfigured: "{n} key(s) · all healthy",
			keysSomeIssues: "{n} key(s) · some issues",
			addKey: "Add API Key",
			addKeyPlaceholder: "Paste an API key…",
			cancel: "Cancel",
			add: "Add",
			removeKey: "Remove",
			keyReady: "Valid",
			keyAuthError: "Invalid key",
			keyNotConfigured: "Not configured",
			keyWritableHint: "Writable",
			baseUrlLabel: "Service URL",
			baseUrlDefault: "Default",
			baseUrlPlaceholder: "Custom service URL (blank for default)",
			testConnection: "Test connection",
			testingConnection: "Testing…",
			testOk: "Connected",
			testFail: "Connection failed",
			advanced: "More settings",
			clientBundleLabel: "Plugin bundle loaded by this page",
			clientBundleHint: "If this is older than the installed plugin, the browser is still running a cached bundle — restart DSH, then hard-refresh",
			attemptTimeoutLabel: "Per-provider timeout",
			attemptTimeoutHint: "Max wait time per search source before moving to the next",
			seconds: "{n} s",
			secondsUnit: "s",
			usingProviderPrefix: "Using ",
			fusedBadge: "Fused",
			degradedSearchNotice: "Native platform search is unavailable ({reason}); these results come from a web search and may not be the latest in-app content.",
			save: "Save",
			saved: "Saved",
			saving: "Saving…",
			close: "Close",
			platformSourcesTitle: "Platform Search Sources",
			platformSourcesTagline: "Connect via native Edge / Chrome dedicated profile with zero cookie storage.",
			platformRiskNotice: "Risk notice: Xiaohongshu search drives your signed-in browser window. Frequent searches or pagination may trigger platform rate limits or account bans — use a secondary account and keep frequency low. Twitter / X is also subject to account limits.",
			showSocialPostCardTitle: "Show post recommendation cards",
			showSocialPostCardDesc: "Show Xiaohongshu / X post preview cards at the end of replies (display only; does not affect platform search)",
			webReadToggleLabel: "Enable focused page reading (web_read)",
			webReadToggleHint: "Return relevant passages and a section outline instead of full long pages",
			xiaohongshuTitle: "Xiaohongshu",
			xTitle: "Twitter / X",
			loginButton: "Login",
			clearSessionButton: "Clear Session",
			platformConnected: "Logged In",
			platformNotLoggedIn: "Not Logged In",
			platformVerifying: "Verifying sign-in status",
			platformDisabled: "Disabled",
			platformAccountPrefix: "Account: ",
			generalProvidersTitle: "General Web Providers",
			loading: "Loading Web Search configuration…",
			webToolsError: "Web Search",
			updateAvailableTitle: "Version v{version} is available",
			updateAvailableBody: "You are using v{current}. Update for the latest features and fixes.",
			viewUpdate: "View update",
			proxyDegradedTitle: "Proxy unavailable",
			proxyDegradedBody: "A system proxy is configured, but undici (the proxy dependency) was not found — requests will go out directly, so proxy-dependent providers may time out. Run `pnpm install` in the profile directory and restart.",
			"capability.search": "Web search",
			"capability.exa": "Semantic search · Full content",
			"capability.tavily": "Web Search · Extract",
			"capability.brave": "Web Search",
			"capability.you": "Web Search · Content",
			"capability.firecrawl": "Web Search · Page Read",
			"capability.parallel": "Web Search · Extract",
			"capability.jina": "Web Search · Page Read",
			"capability.keenable": "Web Search · Page Read · Summaries",
			"capability.serper": "Google Search · Rich Snippets · Knowledge Graph",
			"capability.deepseek": "Official Search · Markdown Fetch",
			"capability.searxng": "Self-hosted Web Search",
			connectionSettings: "Connection settings",
			connectionDefault: "Default",
			connectionConfigured: "Configured",
			serviceAddress: "Service URL",
			restoreDefaultUrl: "Restore default",
			enableSourceLabel: "Enable this search source",
			moveUp: "Move up",
			moveDown: "Move down",
			makeDefault: "Make default",
			removeFromChain: "Remove from chain",
			addToChain: "Add to chain",
			availableProviders: "Available",
			noAvailableProviders: "No providers to add",
			defaultFirstHint: "First entry is the default provider",
			back: "Back",
			quotaUnavailable: "Quota not supported",
			quotaUnlimited: "Pay-as-you-go · no monthly cap",
			quotaMeteredPrefix: "Pay-as-you-go",
			quotaRequestsTitle: "Request quota",
			quotaBraveFirstSync: "Syncs after first search",
			quotaSelfHostedShort: "Self-hosted · no platform quota",
			quotaSource: "Source: {s}",
			quotaSourceApi: "Official Sync",
			quotaSourceResponseHeader: "Metered · Synced",
			quotaSourceBestEffortApi: "Quota · Synced",
			quotaSourceLocalEstimate: "Pay-as-you-go · local estimate",
			quotaSourceDashboard: "Dashboard",
			quotaSourceSelfHosted: "Self-hosted",
			quotaOverPlan: "{r} remaining · plan {l}",
			quotaSince: "${amount} recorded locally",
			searchAuto: "Auto",
			autoChain: "Auto · {s}",
			searchModeUnavailable: "No search provider available",
			searchModeMenuLabel: "Web search mode",
			searchModeAuto: "Smart",
			searchModeAutoDesc: "Search only when the question needs it",
			searchModeRequired: "Always",
			searchModeRequiredDesc: "At least one web lookup every turn",
			searchModeOff: "Off",
			searchModeOffDesc: "No web search and no page-reading tools",
			searchModeLabel: "Web search",
			searxngDefaultHint: "Self-hosted sources like SearXNG need no key by default",
			apiKeyConfigured: "Key configured",
			routingLabel: "Current search strategy",
			routingConfigure: "Edit",
			"routingPolicy.ordered": "Ordered mode",
			"routingPolicy.round-robin": "Round-robin mode",
			"routingPolicy.random": "Random mode",
			"routingPolicy.adaptive": "Adaptive mode",
			"routingPolicy.fastest": "Fastest first",
			"routingPolicy.cheapest": "Cheapest first",
			"routingPolicyShort.ordered": "Ordered",
			"routingPolicyShort.round-robin": "Cycle",
			"routingPolicyShort.random": "Random",
			"routingPolicyShort.adaptive": "Adaptive",
			"routingPolicyShort.fastest": "Fastest",
			"routingPolicyShort.cheapest": "Cheapest",
			"routingPolicyHint.ordered": "Start from the first source and try the next when unavailable.",
			"routingPolicyHint.round-robin": "Start each query from the next source in turn.",
			"routingPolicyHint.random": "Pick a random starting source for each query.",
			"routingPolicyHint.adaptive": "Rank by 24h success rate and latency; keeps your configured order until there is enough evidence.",
			"routingPolicyHint.fastest": "Rank by measured average latency; sources without data go last.",
			"routingPolicyHint.cheapest": "Rank by cost tier: self-hosted SearXNG first, then budget sources, then metered deep-extraction sources.",
			routingPolicySection: "Where each search starts",
			retrievalStrategyLabel: "Multi-source retrieval",
			"retrievalStrategy.single": "Single",
			"retrievalStrategy.hedged": "Hedged",
			"retrievalStrategy.fused": "Fused",
			"retrievalStrategyHint.single": "Try sources one at a time. Cheapest, identical to previous behavior.",
			"retrievalStrategyHint.hedged": "If the first source is still running after 1.2s, start the second one too; the first success wins and the loser is cancelled.",
			"retrievalStrategyHint.fused": "Query two sources at once and merge them with RRF. Wider recall at roughly double the cost.",
			routingSourcesSection: "Search sources",
			routingAvailableSources: "Addable sources",
			routingMinOneSource: "Keep at least one search source",
			preferredProviderLabel: "Preferred",
			disabled: "Disabled",
			notInOrder: "Not in order",
			defaultBadge: "Default",
			adjustedBadge: "Adjusted",
			unsavedBadge: "Unsaved",
			restoreDefaults: "Restore default preferences",
			prefsTitle: "Search preferences",
			prefsDefault: "Default",
			prefsModified: "{n} item(s) modified",
			prefsRestore: "Restore defaults",
			prefsCancel: "Cancel",
			prefsAdjusted: "Customized",
			prefsUnsaved: "Unsaved",
			prefsSave: "Save",
			prefsSaving: "Saving…",
			prefsSaved: "Saved",
			prefsSaveFailed: "Save failed",
			prefsRestored: "Defaults restored",
			prefsRestoreFailed: "Restore failed",
			moreSettings: "More settings",
			prefsAutoLabel: "Auto",
			prefsFast: "Fast",
			prefsFastDesc: "Lower latency",
			prefsInstant: "Instant",
			prefsDeep: "Deep",
			prefsDeepLite: "Lite",
			prefsDeepReasoning: "Reasoning",
			prefsSpeed: "Speed",
			prefsDepth: "Depth",
			prefsExaModeLabel: "Search mode",
			prefsExaAuto: "Auto",
			prefsExaAutoDesc: "Let Exa choose search mode",
			prefsExaFast: "Fast",
			prefsExaFastDesc: "Lower latency",
			prefsExaDeep: "Deep",
			prefsExaDeepDesc: "More retrieval work",
			prefsExaFreshnessLabel: "Content cache",
			prefsFreshnessAuto: "Auto",
			prefsFreshnessLive: "Always fetch",
			prefsFreshnessCache: "Cache only",
			prefsExaMaxAgeHint: "Prefer content cached within specified hours",
			prefsExaMaxAgeLabel: "Max cache age",
			prefsHoursUnit: "hours",
			prefsTokensUnit: "tokens",
			prefsSecondsUnit: "s",
			prefsExaNativeLabel: "Precise mode",
			prefsExaNativeAuto: "Auto",
			prefsExaNativeFast: "Fast",
			prefsExaNativeInstant: "Instant",
			prefsExaNativeDeepLite: "Deep Lite",
			prefsExaNativeDeep: "Deep",
			prefsExaNativeDeepReasoning: "Deep Reasoning",
			prefsTavilyDepthLabel: "Search mode",
			prefsTavilyBasic: "Basic",
			prefsTavilyBasicDesc: "Standard search · 1 credit / req",
			prefsTavilyAdvanced: "Deep",
			prefsTavilyAdvancedDesc: "Deep search · 2 credits / req",
			prefsTavilyFast: "Fast",
			prefsTavilyFastDesc: "Lower latency · 1 credit / req",
			prefsTavilyUltraFast: "Ultra-fast",
			prefsTavilyUltraFastDesc: "Prioritize lowest latency · 1 credit / req",
			prefsTavilyAutoParams: "Auto-tune",
			prefsTavilyAutoParamsDesc: "Tavily adjusts parameters per query; cost may vary.",
			prefsTavilyChunksPerSource: "Chunks per source",
			prefsTavilyExtractDepth: "Extraction depth",
			prefsExtractBasic: "Basic",
			prefsExtractAdvanced: "Deep",
			prefsBraveModeLabel: "Result mode",
			prefsBraveAuto: "Auto",
			prefsBraveAutoDesc: "Prefer LLM Context; fall back to Web Search when unavailable.",
			prefsBraveLlmContext: "LLM Context",
			prefsBraveLlmContextDesc: "Curated content for LLM ingestion",
			prefsBraveWebSearch: "Web Search",
			prefsBraveWebSearchDesc: "Standard web search results",
			prefsBraveThreshold: "Content filter",
			prefsBraveThresholdBalanced: "Balanced",
			prefsBraveThresholdStrict: "Strict",
			prefsBraveThresholdLenient: "Lenient",
			prefsBraveThresholdOff: "Off",
			prefsBraveTokenBudget: "Context token budget",
			prefsBraveTokenBudgetAutoDesc: "Automatically uses Brave default (8K).",
			prefsYouResultsLabel: "Result content",
			prefsYouHighlights: "Highlights",
			prefsYouHighlightsDesc: "Passages most relevant to query.",
			prefsYouSummary: "Snippet summary",
			prefsYouSummaryDesc: "Basic snippet summaries",
			prefsYouTimeoutSec: "Page read timeout",
			prefsYouTimeoutSecDesc: "Stop reading after this duration.",
			prefsYouFreshnessSec: "Cache lifetime",
			prefsYouFreshnessSecDesc: "0 means always refetch.",
			prefsFirecrawlOnlyMain: "Main content only",
			prefsFirecrawlOnlyMainDesc: "Ignore headers, navigation, footers and other non-body areas.",
			prefsPageCache: "Page cache",
			prefsFirecrawl1Day: "1 day",
			prefsFirecrawl7Days: "7 days",
			prefsParallelQualityLabel: "Search mode",
			prefsParallelAdvanced: "Deep",
			prefsParallelAdvancedDesc: "More retrieval work, higher info density",
			prefsParallelBasic: "Standard",
			prefsParallelBasicDesc: "Standard search",
			prefsParallelFast: "Fast",
			prefsParallelFastDesc: "Lower latency",
			prefsParallelTurbo: "Turbo",
			prefsParallelTurboDesc: "Prioritize lowest latency",
			prefsParallelExperimental: "Experimental mode",
			prefsParallelExperimentalOff: "Off",
			prefsParallelExperimentalDesc: "Compatibility mode for legacy configs",
			prefsParallelExperimentalNote: "Using an experimental mode (fast / turbo) — the current Parallel V1 docs list only advanced and basic as official modes.",
			prefsParallelCharsLabel: "Return length",
			prefsParallelCharsCompact: "Compact",
			prefsParallelCharsStandard: "Standard",
			prefsParallelCharsMore: "More",
			prefsJinaModeLabel: "Reader mode",
			prefsJinaModeAuto: "Auto",
			prefsJinaModeAutoDesc: "Let Jina choose reader mode.",
			prefsJinaModeDirect: "Direct read",
			prefsJinaModeDirectDesc: "Direct lightweight page read",
			prefsJinaModeBrowser: "Browser",
			prefsJinaModeBrowserDesc: "Fully load dynamic pages",
			prefsJinaReaderLmLabel: "ReaderLM-v2",
			prefsJinaReaderLmDesc: "Use ReaderLM-v2 to process page content; may increase token consumption.",
			prefsJinaCacheLabel: "Page cache",
			prefsJinaCacheAuto: "Auto",
			prefsJinaCacheLive: "Always fetch",
			prefsJinaCacheHour: "1 hour",
			prefsJinaCacheDay: "1 day",
			prefsJinaMaxTokens: "Return limit",
			prefsJinaMaxTokensDesc: "Max tokens in returned content.",
			prefsJinaTokenBudget: "Budget limit",
			prefsJinaTokenBudgetDesc: "Stop request when page exceeds this budget.",
			developerOptions: "Native parameters",
			developerOptionsHint: "",
			developerEffective: "Effective values",
			developerOverrides: "Custom overrides",
			developerNoOverrides: "No overrides.",
			developerEdit: "Edit",
			developerEditSave: "Save",
			developerEditCancel: "Cancel",
			developerParseError: "Invalid JSON",
			developerEditHint: "Changes take effect immediately after save",
			manage: "Manage",
			prefsDefaultValueHint: "Default: {v}",
			keyCountLabel: "{n} keys",
			collapse: "Collapse",
			accountTitle: "Account",
			searchSettingsTitle: "Search settings",
			pageReadSettingsTitle: "Page read",
			searchAndReadSettingsTitle: "Search & read",
			connectionSectionTitle: "Connection",
			advancedSettingsTitle: "Advanced settings",
			advancedParamsTitle: "Advanced parameters",
			billingMethod: "Billing method",
			localUsage: "Local usage",
			localUsageTimes: "{n} requests",
			dashboardLabel: "Dashboard",
			quotaBalance: "Balance",
			dashExa: "Exa dashboard",
			dashParallel: "Parallel dashboard",
			dashBrave: "Brave dashboard",
			dashTavily: "Tavily dashboard",
			dashFirecrawl: "Firecrawl dashboard",
			dashJina: "Jina AI dashboard",
			dashKeenable: "Keenable dashboard",
			dashSerper: "Serper dashboard",
			dashDeepSeek: "DeepSeek platform",
			dashYou: "You.com dashboard",
			confirmDelete: "Delete this key?",
			deleteLabel: "Delete",
			testLatencySec: "Latency {s}s",
			done: "Done",
			addCustomProvider: "Add Custom Provider",
			editCustomProvider: "Edit Custom Provider",
			presetTemplatesLabel: "Quick Presets",
			presetApplyTooltip: "Load {name} template configuration",
			accessModeLabel: "Access Mode",
			accessModeCompatible: "Compatible Provider API",
			accessModeTemplate: "Protocol Template",
			accessModeCustom: "Custom JSON API",
			compatibleProtocolLabel: "Compatible Protocol",
			templateProtocolLabel: "Protocol Template",
			compatibleProtocolDesc: "Follows standard Tavily JSON search protocol with zero manual mapping. Ideal for compatible self-hosted proxies or gateways.",
			templateProtocolDesc: "Pre-configures parameters and JSON response mappings for SearXNG and similar engines.",
			customProtocolDesc: "For in-house or unsupported search APIs. Configure request parameters, auth, and response mappings as needed.",
			customHeaders: "Custom Headers",
			customHeadersDesc: "Add extra HTTP headers for search requests. Supports {{apiKey}}, {{query}} placeholders.",
			addHeader: "+ Add Header",
			headerNamePlaceholder: "Header Name (e.g. X-API-Key)",
			headerValuePlaceholder: "Value (e.g. {{apiKey}})",
			requestBodyMode: "Request Body Structure",
			bodyModeStandard: "Standard Fields",
			bodyModeTemplate: "Custom JSON Template",
			bodyTemplateLabel: "JSON Body Template",
			bodyTemplateDesc: "Supports arbitrary nested JSON. Placeholders: {{query}}, {{maxResults}}, {{apiKey}}",
			bodyTemplateInvalid: "Invalid JSON syntax. Please check syntax.",
			paramsMode: "URL Query Parameters",
			paramsModeStandard: "Standard Query (q / limit)",
			paramsModeTemplate: "Custom Query Template",
			addParam: "+ Add Parameter",
			paramKeyPlaceholder: "Param name (e.g. search_query)",
			paramValPlaceholder: "Value (e.g. {{query}})",
			customProviderName: "Provider Name",
			customProviderNamePlaceholder: "e.g. Self-hosted Search",
			customProviderDescription: "Description",
			customProviderDescriptionPlaceholder: "Optional, brief description of this custom or in-house source",
			customProtocol: "Protocol",
			protocolTavily: "Tavily Compatible (POST JSON)",
			protocolSearxng: "SearXNG JSON (GET/POST)",
			protocolGeneric: "Generic JSON (Custom mapping)",
			authMode: "Authentication",
			authModeNone: "No auth",
			authModeBearer: "Bearer Token",
			authModeApiKeyHeader: "API Key Header",
			authModeBasic: "HTTP Basic",
			authHeaderName: "Header Name",
			authHeaderNamePlaceholder: "x-api-key",
			username: "Username",
			password: "Password",
			credentialValue: "Credential",
			credentialPlaceholder: "Enter API key or secret...",
			testDraft: "Test Search",
			testingDraft: "Testing...",
			testDraftSuccess: "Connected · {n} results ({ms}ms)",
			testDraftFailed: "Test failed: {msg}",
			addToOrderImmediately: "Add to active search order after save",
			requestSettings: "Request settings",
			responseMappingSettings: "Response mapping",
			advancedMappingFold: "Advanced interface & field mapping",
			advancedMappingFoldDesc: "Request method, parameter location, auth headers, static params, and response field paths. Configured as needed in Custom JSON mode, preset by default in other modes.",
			detectedSearxngHint: "Detected SearXNG address pattern, click to apply preset",
			confirmLocalOrHttpTarget: "This search service is located on a local/private network (or uses unencrypted HTTP) at {target}. Allow access to this target? Configured API keys will be sent to this host.",
			confirmLocalOrHttpTitle: "Authorize Local/Private Target",
			confirmAuthorizeButton: "Authorize & Continue",
			errorActionHintConnect: "Check if the service is running, the port is correct, and firewall allows connections.",
			errorActionHintAuth: "Check if the API Key or Basic auth username/password is correct.",
			errorActionHintProtocol: "Check if the service enables JSON output (e.g. SearXNG requires 'format: - json' in settings.yml).",
			errorActionHintMapping: "Expand advanced mapping and check the results path (e.g. results or data.records) and URL path.",
			queryField: "Query parameter name",
			limitField: "Limit parameter name",
			itemsPath: "Items array path",
			urlPath: "URL field path",
			titlePath: "Title field path",
			snippetPath: "Snippet field path",
			publishedAtPath: "Published date path",
			answerPath: "Answer field path",
			staticParamsJson: "Static parameters (JSON)",
			staticParamsJsonPlaceholder: "{\"safesearch\": \"0\"}",
			deleteCustomProvider: "Delete Provider",
			confirmDeleteCustomProvider: "Delete this custom provider? Stored credentials will be cleaned up.",
			confirmForeignOverride: "Changing the service address will send your configured API key to the new host. Please ensure it is managed by a trusted service. Confirm change?",
			foreignHostWarning: "Notice: The current address is a third-party gateway; credentials will be sent to this host",
			customProviderTag: "Custom",
			builtinProviderTag: "Built-in",
			method: "HTTP Method",
			encoding: "Encoding",
			encodingQuery: "URL query params",
			encodingJson: "JSON body",
			encodingForm: "Form (urlencoded)",
			searchPath: "Relative search path",
			searchPathPlaceholder: "/search",
			remoteConfigRestrictedTitle: "Web Search settings can only be edited on the local host",
			remoteConfigRestrictedDesc: "To protect API keys and local browser sessions, provider configuration and credentials are restricted to the machine running DSH. You can still toggle per-session web search mode from the chat input bar.",
			domainRulesTitle: "Global domain rules",
			domainRulesHint: "Separate domains by comma or space. Excluded domains are filtered globally (unless overridden by explicit site:), and preferred domains are ranked first.",
			domainRulesExcludeLabel: "Excluded domains (blacklist)",
			domainRulesExcludePlaceholder: "e.g. spam.example.com, content-farm.net",
			domainRulesPreferLabel: "Preferred domains (boosted)",
			domainRulesPreferPlaceholder: "e.g. github.com, developer.mozilla.org, docs.rs",
			domainRulesSaved: "Domain rules saved",
			healthDashboardTitle: "24h health & latency",
			healthRefresh: "Refresh",
			healthResetAll: "Reset all breakers",
			healthResetOne: "Reset",
			healthTotalCalls: "Total calls",
			healthSuccessRate: "Success rate",
			healthFallbacks: "Fallbacks",
			healthEmpty: "No search metrics recorded in the last 24 hours",
			healthOk: "Healthy",
			healthCooldown: "Cooling down",
			healthBreakerOpen: "Breaker open",
			healthHalfOpen: "Probing",
			healthLatencyUnit: "ms",
			healthCounts: "{ok} ok / {fail} fail"
		};
		//#endregion
		//#region src/client/index.ts
		/**
		* dsh-web-tools — browser client plugin entry.
		*
		* Registers a top-level Settings page (`settings.section`, id `web-tools`)
		* — the same slot contract the official Models / Plugins pages use — so the
		* plugin appears in the Settings nav as "Web Search / 网页搜索", not buried
		* under Plugins → Plugin configuration.
		*
		* The page talks to the Host exclusively through the plugin's fenced
		* `/web-tools/api` HTTP routes (see ../host/routes.ts) — credentials never
		* reach the browser.
		*
		* Copy is registered through the DSH locale service (zh/en dictionaries
		* in ./i18n-dict.ts). The page follows the DSH UI language by default, and additionally
		* offers its own language selector (Follow system / 中文 / English) that is
		* persisted in the plugin's own config — it never changes the DSH-wide
		* language.
		* @module
		*/
		/** Locale namespace for this page's copy. */
		const NS = "dsh-web-tools";
		/** Services required by this client plugin. */
		const inject = ["slots", "locale"];
		/** Register the Settings page. */
		var SectionErrorBoundary = class extends react.Component {
			state = { error: null };
			static getDerivedStateFromError(error) {
				return { error };
			}
			componentDidCatch(error, info) {
				console.error("[dsh-web-tools] WebToolsSection render error", error, info);
			}
			render() {
				if (this.state.error !== null) return react.createElement("div", { style: {
					padding: 12,
					color: "#e5484d",
					fontFamily: "ui-monospace, monospace",
					fontSize: 12,
					whiteSpace: "pre-wrap",
					lineHeight: 1.5
				} }, "[dsh-web-tools] 页面渲染失败:\n" + (this.state.error.stack ?? String(this.state.error)));
				return this.props.children;
			}
		};
		function SectionWithBoundary(props) {
			return react.createElement(SectionErrorBoundary, null, react.createElement(WebToolsSection, props));
		}
		function apply(ctx) {
			adoptWebToolsStyles();
			ctx.effect(() => ctx.locale.register(NS, {
				zh: zhDict,
				en: enDict
			}));
			const t = ctx.locale.bind(NS);
			registerSettingsSection(ctx, t, SectionWithBoundary, {
				getActiveLocale: () => ctx.locale.getLocale().active,
				subscribeLocale: (fn) => ctx.locale.subscribe(fn),
				zhDict,
				enDict
			});
			const SearchModeControl = (props) => {
				(0, react.useSyncExternalStore)((cb) => ctx.locale.subscribe(cb), () => ctx.locale.getLocale().active);
				return react.createElement(SearchModeButton, {
					sessionId: props.sessionId,
					unavailableLabel: t("searchModeUnavailable"),
					menuLabel: t("searchModeMenuLabel"),
					labels: {
						auto: t("searchModeAuto"),
						required: t("searchModeRequired"),
						off: t("searchModeOff")
					},
					descriptions: {
						auto: t("searchModeAutoDesc"),
						required: t("searchModeRequiredDesc"),
						off: t("searchModeOffDesc")
					}
				});
			};
			ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
				name: "conversation.input.left",
				id: "dsh-web-tools-search-mode",
				order: 30,
				label: () => t("searchModeLabel")
			}, SearchModeControl));
			class TurnTailErrorBoundary extends react.Component {
				state = { error: null };
				static getDerivedStateFromError(error) {
					return { error };
				}
				componentDidCatch(error, info) {
					console.error("[dsh-web-tools] TurnTailPicker error:", error, info);
				}
				render() {
					if (this.state.error !== null) return null;
					return this.props.children;
				}
			}
			function TurnTailWithBoundary(props) {
				return react.createElement(TurnTailErrorBoundary, null, react.createElement(TurnTailPicker, props));
			}
			ctx.slots.inject("conversation.chat.turnTail", () => ctx.slots.register({
				name: "conversation.chat.turnTail",
				id: "dsh-web-tools-social-picker",
				order: 10,
				label: "帖子推荐"
			}, TurnTailWithBoundary));
		}
		//#endregion
		exports.NS = NS;
		exports.apply = apply;
		exports.enDict = enDict;
		exports.inject = inject;
		exports.zhDict = zhDict;
		return module.exports;
	}
});
