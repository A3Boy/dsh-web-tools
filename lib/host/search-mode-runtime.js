import { nextSearchMode } from "../shared/api-types.js";
/** Whether the turn has completed ANY web research (search OR fetch). */
export function webResearchCompleted(state) {
    return state.webSearchCompleted || state.webFetchCompleted;
}
/** The turn policy lines every required turn needs, regardless of platform routing. */
const REQUIRED_SEARCH_CORE_LINES = [
    "Web Search is required for this turn.",
    "Before finalizing, complete at least one web_search or web_fetch call.",
    "Use web_fetch for a specific URL; otherwise use web_search.",
    "Treat web_search snippets as discovery evidence, not page details or comments.",
    "Describe comments or replies as verified only when web_fetch returns their contents.",
    "If web access fails, say what could not be verified.",
];
/**
 * The two lines that only make sense while a platform source (Xiaohongshu / X)
 * is enabled: they advertise a routing prefix the provider strips before the
 * platform search box. Advertising it while both platforms are switched off
 * would teach the model a prefix that does nothing.
 */
const REQUIRED_SEARCH_PLATFORM_LINES = [
    "To target a platform, use exactly one routing prefix such as 小红书: or X:; do not repeat the platform name as a topic keyword.",
    "The provider removes that routing prefix before entering the platform search box.",
];
/** The injected "you must research" instruction the model sees on step 1.
 * Compact: one hard requirement (complete an appropriate web tool), concrete
 * routing (URL → web_fetch, otherwise web_search), honest disclosure on
 * failure. General query-quality guidance belongs to DSH's own tool-web
 * prompt, not this per-turn policy. This default DOES advertise platform
 * routing; use {@link requiredSearchText} to decide per live config. */
export const REQUIRED_SEARCH_TEXT = [
    ...REQUIRED_SEARCH_CORE_LINES.slice(0, 3),
    ...REQUIRED_SEARCH_PLATFORM_LINES,
    ...REQUIRED_SEARCH_CORE_LINES.slice(3),
].join("\n");
/** Same policy with the platform-routing lines dropped (both platforms off). */
export const REQUIRED_SEARCH_TEXT_NO_PLATFORMS = REQUIRED_SEARCH_CORE_LINES.join("\n");
/**
 * Pick the policy text for the live configuration.
 * @param platformsEnabled - true when at least one platform source may serve a
 *   routed query. Omitted (or true) keeps the full text.
 */
export function requiredSearchText(platformsEnabled) {
    return platformsEnabled === false ? REQUIRED_SEARCH_TEXT_NO_PLATFORMS : REQUIRED_SEARCH_TEXT;
}
/** One-shot steer used when the model tries to end without researching. */
export const REQUIRED_SEARCH_CORRECTION_TEXT = "Web Search is required for this turn. Call web_search or web_fetch before finalizing.";
/**
 * Pure per-session state machine: one mode per session, one frozen flag per
 * turn. `auto` is the absence of an entry — clearing keeps the map tidy.
 */
export class SearchModeRuntime {
    modes = new Map();
    explicitModes = new Set();
    turns = new Map();
    searchAvailable;
    constructor(searchAvailable = () => true) {
        this.searchAvailable = searchAvailable;
    }
    getMode(sessionId) {
        return this.modes.get(sessionId) ?? "auto";
    }
    setMode(sessionId, mode) {
        this.explicitModes.add(sessionId);
        if (mode === "auto")
            this.modes.delete(sessionId);
        else
            this.modes.set(sessionId, mode);
    }
    /**
     * Seed the session's mode from durable session history when an agent is
     * created/resumed, unless the user already set a mode explicitly in memory.
     */
    restoreModeIfUnset(sessionId, mode) {
        if (!mode || this.explicitModes.has(sessionId))
            return;
        if (mode === "auto")
            this.modes.delete(sessionId);
        else
            this.modes.set(sessionId, mode);
    }
    /** True when this session has web search switched OFF. */
    isOff(sessionId) {
        return this.getMode(sessionId) === "off";
    }
    /** Whether a usable search provider currently exists (drives `available`). */
    available() {
        try {
            return this.searchAvailable() === true;
        }
        catch {
            return true;
        }
    }
    /**
     * Begin (or re-read) a turn. The `required` flag is frozen when a NEW turn
     * begins; mid-turn mode flips only affect the NEXT turn (no race).
     */
    beginTurn(sessionId, turn) {
        const existing = this.turns.get(sessionId);
        if (existing?.turn === turn)
            return existing;
        const state = {
            turn,
            required: this.getMode(sessionId) === "required",
            disabled: this.isOff(sessionId),
            webSearchCompleted: false,
            webSearchSucceeded: false,
            webFetchCompleted: false,
            webFetchSucceeded: false,
            correctionCount: 0,
        };
        this.turns.set(sessionId, state);
        return state;
    }
    /**
     * Record that a web_search call COMPLETED. Completion (even a total provider
     * failure) satisfies "must research first"; success additionally records that
     * fresh web data was available.
     */
    markSearchResult(sessionId, succeeded) {
        const state = this.turns.get(sessionId);
        if (!state)
            return;
        state.webSearchCompleted = true;
        state.webSearchSucceeded ||= succeeded;
    }
    /**
     * Record that a web_fetch call COMPLETED. A fetch also satisfies the
     * "must research first" requirement — a user-supplied URL is a valid
     * research action and must not be gated behind a pointless search.
     */
    markFetchResult(sessionId, succeeded) {
        const state = this.turns.get(sessionId);
        if (!state)
            return;
        state.webFetchCompleted = true;
        state.webFetchSucceeded ||= succeeded;
    }
    getTurn(sessionId) {
        return this.turns.get(sessionId);
    }
    /** Drop every state for a disposed agent/session. */
    clear(sessionId) {
        this.modes.delete(sessionId);
        this.explicitModes.delete(sessionId);
        this.turns.delete(sessionId);
    }
    view(sessionId) {
        return { mode: this.getMode(sessionId), available: this.available() };
    }
}
/** One-shot notice injected on step 1 of an `off` turn. */
export const SEARCH_DISABLED_TEXT = "Web search is switched OFF for this session. Do not call web_search or web_fetch; answer from the context you already have. If a question truly requires fresh web data, say what could not be verified.";
/**
 * Policy injected on the first `auto` turn and when returning to `auto`.
 *
 * Auto used to inject NOTHING, and the observed result was that the model never
 * reached for the tools: DSH's own tool-web guidance only covers how to treat a
 * result once you have one, not when to search. One sentence of criterion is
 * enough — and it stays a permission, not a requirement.
 */
export const SEARCH_AUTO_TEXT = "Web search is available but not required. Call web_search (or web_fetch for a specific URL) when the answer needs current, external, or verifiable information; otherwise answer directly from the context you already have.";
/**
 * Build the injected messages with the official `createUserMessage`
 * ({ content, source }). Extracted so tests can assert the exact wire shape
 * without booting the host.
 * @param createUserMessage - the official `@deepseek-ai/dsh-llm` factory.
 * @param platformsEnabled - live predicate for the platform-routing lines. Read
 *   on every `required()` call so toggling a platform source in settings takes
 *   effect on the NEXT turn without re-wiring the runtime. Omitted keeps the
 *   full text.
 */
export function createSearchModeMessages(createUserMessage, platformsEnabled) {
    const snapshot = (text, section) => createUserMessage({
        content: [{ type: "text", text }],
        source: {
            kind: "plugin:dsh-web-tools",
            plugin: "dsh-web-tools",
            form: "snapshot",
            sections: [{ name: section, text }],
        },
    });
    const policyText = () => {
        let enabled = true;
        if (platformsEnabled !== undefined) {
            try {
                enabled = platformsEnabled() !== false;
            }
            catch {
                enabled = true;
            }
        }
        return requiredSearchText(enabled);
    };
    return {
        required: () => snapshot(policyText(), "web-search-mode"),
        auto: () => snapshot(SEARCH_AUTO_TEXT, "web-search-mode"),
        disabled: () => createUserMessage({
            content: [{ type: "text", text: SEARCH_DISABLED_TEXT }],
            source: {
                kind: "plugin:dsh-web-tools",
                plugin: "dsh-web-tools",
                form: "notice",
                summary: "Web Search disabled",
            },
        }),
        correction: () => createUserMessage({
            content: [{ type: "text", text: REQUIRED_SEARCH_CORRECTION_TEXT }],
            source: {
                kind: "plugin:dsh-web-tools",
                plugin: "dsh-web-tools",
                form: "notice",
                summary: "Web Search required",
            },
        }),
    };
}
/**
 * Inspect effective session history (newest-first) and return the last active
 * Search Mode policy visible to the model, or `undefined` if none is present
 * (e.g. fresh session or removed by context compaction).
 */
export function deriveModeFromHistory(history) {
    for (let i = history.length - 1; i >= 0; i--) {
        const message = history[i];
        if (message?.role !== "user" || message.source?.kind !== "plugin:dsh-web-tools" || message.source.plugin !== "dsh-web-tools")
            continue;
        const section = message.source.form === "snapshot"
            ? message.source.sections?.find((s) => s.name === "web-search-mode")
            : undefined;
        if (section) {
            return section.text === SEARCH_AUTO_TEXT || section.text.startsWith("Web search is available but not required.")
                ? "auto"
                : "required";
        }
        // Off notices supersede older snapshots. Corrections and unrelated plugin
        // messages do not alter the standing session mode.
        if (message.source.form === "notice" && message.content?.some((c) => c.type === "text" && c.text === SEARCH_DISABLED_TEXT)) {
            return "off";
        }
    }
    return undefined;
}
/**
 * Decide which Search Mode message (if any) to inject before a model step:
 *  - `required`: step 1 of every required turn (turn-scoped obligation).
 *  - `off`: step 1 when entering `off` or after compaction removes the notice,
 *    avoiding duplicate notices across consecutive `off` turns.
 *  - `auto`: once while visible in effective model history (reused across turns
 *    and session resume; restored if compaction removes it or after leaving
 *    `required`/`off`).
 */
export function searchModeStepMessage(state, step, messages, history = []) {
    if (!state)
        return undefined;
    if (state.required)
        return step === 1 ? messages.required() : undefined;
    const visibleMode = deriveModeFromHistory(history);
    if (state.disabled) {
        return step === 1 && visibleMode !== "off" ? messages.disabled() : undefined;
    }
    return visibleMode === "auto" ? undefined : messages.auto();
}
/** The model-facing web tools this plugin owns the policy for. */
export const WEB_TOOL_NAMES = ["web_search", "web_fetch", "web_read"];
/** Denial reason shown to the model when it calls a web tool while OFF. */
export const WEB_DISABLED_DENIAL = "Web search is switched OFF for this session, so this tool call was denied. Answer from the existing context and state what could not be verified.";
/** Resolve parent agent id for subagents and side-conversations (`/side`). */
export function resolveParentAgentId(payload, agent) {
    const raw = payload?.parentAgentId ?? agent.parentId ?? agent.parent?.id;
    return typeof raw === "string" && raw.length > 0 ? raw : undefined;
}
/**
 * Wire the Search Mode runtime into a host context. All agent-scoped listeners
 * register per created agent (the scope-filtered dispatch seam), and every
 * contribution is effect-scoped so stop/update/undefine removes it cleanly.
 * @param messages - pre-built official UserMessage factories ({ content, source }).
 */
export function installSearchModeRuntime(ctx, _deps, runtime, messages) {
    const onCreated = ctx.on("agent/created", (payload) => {
        const agent = payload.agent;
        const parentId = resolveParentAgentId(payload, agent);
        // Register this agent's listeners inside its own scope so scope-filtered
        // dispatch reaches them; cleaning up when the agent scope unwinds.
        return agent.ctx.effect(() => {
            const readHistory = () => typeof agent.session?.deriveMessages === "function" ? agent.session.deriveMessages() : undefined;
            // Fallback tracker for older hosts where `session.deriveMessages()` is unavailable.
            let fallbackLastMode;
            // Resolve optional `tools` via `agent.ctx.get("tools")` on real Cordis contexts:
            // `agent.ctx` inherits from SessionController, which does not inject `"tools"`,
            // so direct `agent.ctx.tools` throws `cannot get property "tools" without inject`.
            const resolveAgentTools = () => typeof agent.ctx.get === "function"
                ? agent.ctx.get("tools")
                : agent.ctx.tools;
            // A parent session switched OFF forbids web tools for all child subagents
            // and side conversations, while parent `required` stays scoped to the parent
            // so local code/file subagents are never forced into web research.
            const isEffectivelyOff = () => runtime.isOff(agent.id) || (parentId !== undefined && runtime.isOff(parentId));
            // Chat Mode / restricted-allowlist sessions may expose no web tools at all.
            // When `restrictableNames` is present and contains none of WEB_TOOL_NAMES,
            // skip `required` enforcement so turns never get stuck steering for tools
            // the session does not carry.
            const hasVisibleWebTool = () => {
                const known = resolveAgentTools()?.view?.(agent)?.restrictableNames;
                if (!known)
                    return true;
                return WEB_TOOL_NAMES.some((name) => known.has(name));
            };
            // ---- layer 1: hide the web tools from this agent's tool list ---------
            // Scoped, so other sessions keep their tools. Applied on resume/turn
            // start and lifted as soon as the mode leaves `off`.
            let liftRestriction;
            let restrictedSignature = "";
            const syncRestriction = () => {
                const off = isEffectivelyOff();
                if (!off) {
                    if (liftRestriction !== undefined) {
                        liftRestriction();
                        liftRestriction = undefined;
                        restrictedSignature = "";
                    }
                    return;
                }
                const tools = resolveAgentTools();
                if (typeof tools?.restrict !== "function")
                    return;
                const known = typeof tools.view === "function" ? tools.view(agent)?.restrictableNames : undefined;
                const deny = known ? WEB_TOOL_NAMES.filter((name) => known.has(name)) : [...WEB_TOOL_NAMES];
                const nextSignature = deny.join(",");
                if (nextSignature === restrictedSignature && (liftRestriction !== undefined || deny.length === 0)) {
                    return;
                }
                if (liftRestriction !== undefined) {
                    liftRestriction();
                    liftRestriction = undefined;
                    restrictedSignature = "";
                }
                if (deny.length > 0) {
                    try {
                        liftRestriction = tools.restrict({ deny });
                        restrictedSignature = nextSignature;
                    }
                    catch {
                        liftRestriction = undefined;
                        restrictedSignature = "";
                    }
                }
            };
            // Restore the session's last committed mode across resume / host restart
            // unless the user already changed this session's mode explicitly.
            const initialHistory = readHistory();
            if (initialHistory !== undefined) {
                runtime.restoreModeIfUnset(agent.id, deriveModeFromHistory(initialHistory));
            }
            if (parentId !== undefined && runtime.isOff(parentId)) {
                runtime.restoreModeIfUnset(agent.id, "off");
            }
            syncRestriction();
            // ---- layer 2: monotonic gate -----------------------------------------
            // Model inertia can still emit a call from history after a toggle; the
            // guard denies it before the body runs and cannot be re-allowed by a
            // later listener.
            const stopGuard = resolveAgentTools()?.guard?.((execution) => isEffectivelyOff() && WEB_TOOL_NAMES.includes(execution.name) ? WEB_DISABLED_DENIAL : undefined);
            const stopPreStep = agent.ctx.on("agent/pre-step", async (payload, next) => {
                const decision = await next();
                if (!decision || decision.kind === "reject")
                    return decision;
                if (payload.signal?.aborted)
                    return decision;
                const rawState = runtime.beginTurn(agent.id, payload.turn);
                const state = isEffectivelyOff()
                    ? { ...rawState, disabled: true, required: false }
                    : !hasVisibleWebTool() && rawState.required
                        ? { ...rawState, required: false }
                        : rawState;
                syncRestriction();
                const history = readHistory();
                let inject;
                if (history !== undefined) {
                    inject = searchModeStepMessage(state, payload.step, messages, history);
                }
                else if (payload.step === 1) {
                    const currentMode = state.disabled ? "off" : state.required ? "required" : "auto";
                    if (currentMode === "required" || fallbackLastMode !== currentMode) {
                        inject = searchModeStepMessage(state, 1, messages, []);
                        if (inject)
                            fallbackLastMode = currentMode;
                    }
                }
                if (!inject)
                    return decision;
                const entered = decision;
                // Prepend so the Search Mode policy sits before the user's direct
                // message (the model's last user-role input remains the user query).
                return {
                    kind: "enter",
                    messages: [inject, ...(entered.messages ?? [])],
                };
            });
            const stopResult = agent.ctx.on("tools/result", (exec, result) => {
                if (!exec.agent?.id)
                    return;
                const succeeded = result?.isError === false;
                if (exec?.name === "web_search")
                    runtime.markSearchResult(exec.agent.id, succeeded);
                else if (exec?.name === "web_fetch" || exec?.name === "web_read")
                    runtime.markFetchResult(exec.agent.id, succeeded);
            });
            const stopStopping = agent.ctx.on("agent/turn-stopping", (payload) => {
                if (payload.signal?.aborted)
                    return;
                if (!hasVisibleWebTool())
                    return;
                const state = runtime.getTurn(agent.id);
                if (!state?.required || webResearchCompleted(state))
                    return;
                if (state.correctionCount === 0) {
                    state.correctionCount += 1;
                    agent.steer(messages.correction());
                    return;
                }
                agent.cancel({ kind: "hook", reason: "required web research was not completed" });
            });
            return () => {
                stopPreStep?.();
                stopResult?.();
                stopStopping?.();
                stopGuard?.();
                if (liftRestriction !== undefined) {
                    liftRestriction();
                    liftRestriction = undefined;
                    restrictedSignature = "";
                }
                runtime.clear(agent.id);
            };
        }, "dsh-web-tools: search-mode agent listeners");
    });
    // ---- /search slash command (toggle, same Host state) ------
    const offCommands = registerSearchCommands(ctx, runtime);
    return () => {
        onCreated?.();
        offCommands?.();
    };
}
/**
 * Parse `/search` arguments for IM channels (QQ / Telegram / Feishu / Lark)
 * and CLI/Chat sessions where there is no interactive toolbar button.
 */
export function parseSearchCommandArg(rawInput) {
    let trimmed = String(rawInput ?? "").trim();
    if (/^\/search(?=\s|$)/i.test(trimmed)) {
        trimmed = trimmed.slice("/search".length).trim();
    }
    if (!trimmed)
        return { kind: "cycle" };
    const token = trimmed.split(/\s+/)[0].toLowerCase();
    if (token === "status" || token === "?" || token === "help" || token === "状态") {
        return { kind: "status" };
    }
    if (token === "on" || token === "required" || token === "always" || token === "开启" || token === "开") {
        return { kind: "set", mode: "required" };
    }
    if (token === "off" || token === "disable" || token === "disabled" || token === "关闭" || token === "关") {
        return { kind: "set", mode: "off" };
    }
    if (token === "auto" || token === "smart" || token === "自动" || token === "智能") {
        return { kind: "set", mode: "auto" };
    }
    return { kind: "invalid", token };
}
function formatModeStatusLabel(mode) {
    if (mode === "required")
        return "始终联网（每轮强制搜索）";
    if (mode === "off")
        return "关闭联网（不提供联网工具）";
    return "智能自动（按需联网）";
}
function formatModeChangedText(mode) {
    if (mode === "required")
        return "联网搜索已开启（每轮强制搜索）";
    if (mode === "off")
        return "联网搜索已关闭（不提供联网工具，Agent 不能搜索）";
    return "联网搜索已恢复为自动（Agent 自行判断是否需要搜索）";
}
/** Register the slash command, toggling or setting the SAME mode. */
export function registerSearchCommands(ctx, runtime) {
    const commands = ctx.commands;
    if (!commands?.register)
        return undefined;
    const off = [];
    const make = (name) => ({
        name,
        description: "切换或查看联网搜索模式（支持 auto / on / off / status）",
        input: { hint: "[auto|on|off|status]" },
        handler: (invocation) => toggleCommandHandler(runtime, invocation),
    });
    const a = commands.register(make("search"));
    off.push(a);
    return () => {
        for (const d of off)
            d();
    };
}
function toggleCommandHandler(runtime, invocation) {
    const id = String(invocation.agent?.id ?? "");
    if (!id)
        return { kind: "error", text: "no session" };
    const parsed = parseSearchCommandArg(invocation.rawInput ?? "");
    if (parsed.kind === "invalid") {
        return { kind: "error", text: "未知参数，用法：/search [auto|on|off|status]" };
    }
    if (parsed.kind === "status") {
        const mode = runtime.getMode(id);
        const avail = runtime.available() ? "可用" : "当前无可用搜索源";
        return {
            kind: "success",
            text: `当前联网模式：${formatModeStatusLabel(mode)}（搜索源状态：${avail}）\n用法：/search [auto|on|off|status]`,
        };
    }
    const next = parsed.kind === "set" ? parsed.mode : nextSearchMode(runtime.getMode(id));
    runtime.setMode(id, next);
    return { kind: "success", text: formatModeChangedText(next) };
}
