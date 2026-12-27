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
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
  StateDot,
} from "@deepseek-ai/dsh-client-ui-primitives";
import {
  IconSearchOutline16,
  IconEditOutline16,
  IconSettingsOutline16,
  IconPlusOutline16,
  IconGlobeOutline14,
} from "./icons.ts";
import {
  api,
  WebToolsApiError,
  type ConfigView,
  type DiagnosticsStatsView,
  type QuotaView,
  type TestProviderView,
  type TestSearchView,
  type ProviderView,
  type SearchRoutingPolicy,
  type RetrievalStrategy,
  type VersionCheckView,
  type PlatformStatusResponse,
} from "./api.ts";
import { arePlatformStatusesEqual, getPlatformPollIntervalMs } from "./platform-polling.ts";
import { setSocialPostCardEnabled } from "./social-post-picker-model.ts";
import { applyRoutingResult, createReadSequencer, routingFields } from "./routing-state.ts";
import { CURRENT_VERSION } from "../shared/version.ts";
import { text, surface, state as stateColor, button as buttonColor } from "./theme.ts";
import { ProviderModal } from "./ProviderModal.tsx";
import { CustomProviderEditor } from "./CustomProviderEditor.tsx";
import { ExternalLinkIcon, PROVIDER_CAPABILITY_KEY } from "./provider-ui-meta.tsx";
import type { UiFace } from "./registration.ts";
import { PROVIDER_BRAND } from "./brand.ts";
import {
  providerStatusOf,
  testOutcomeStatus,
  quotaSummary,
  outcomeLabel,
  translateDict,
  type TFunc,
  type ProviderStatus,
} from "./logic.ts";
import { SettingsGroup, SettingsRow } from "./ui/SettingsGroup.tsx";
import { QuotaInline } from "./ui/QuotaInline.tsx";
import { SegmentedControl } from "./ui/SegmentedControl.tsx";

export type { TFunc, ProviderStatus };
export { providerStatusOf, quotaSummary, outcomeLabel };

/** Local switch (DSH primitives ship no toggle; role=switch keeps it accessible). */
export function Switch(props: { checked: boolean; onChange: (next: boolean) => void; label: string; disabled?: boolean }) {
  const { checked, onChange, label, disabled } = props;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        width: 36,
        height: 20,
        borderRadius: 10,
        border: "1px solid " + (checked ? "transparent" : surface.border),
        background: checked ? buttonColor.primaryFill : surface.layer2,
        cursor: disabled ? "not-allowed" : "pointer",
        flex: "none",
        padding: 0,
        opacity: disabled ? 0.6 : 1,
        transition: "background .15s ease",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: checked ? 18 : 2,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: checked ? buttonColor.primaryText : text.tertiary,
          transition: "left .15s ease",
        }}
      />
    </button>
  );
}

interface SectionProps {
  t: TFunc;
  /** Page-language face for the independent language switch (see registration). */
  ui?: UiFace;
}

/** 6-dot grip icon for drag handle. */
function GripIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" style={{ opacity: 0.35, flexShrink: 0, cursor: "grab" }}>
      <circle cx="5" cy="3" r="1.5" />
      <circle cx="11" cy="3" r="1.5" />
      <circle cx="5" cy="8" r="1.5" />
      <circle cx="11" cy="8" r="1.5" />
      <circle cx="5" cy="13" r="1.5" />
      <circle cx="11" cy="13" r="1.5" />
    </svg>
  );
}

/** One provider row inside the unified SettingsGroup list. */
function ProviderRow(props: {
  t: TFunc;
  p: ProviderView;
  quota?: QuotaView;
  testResult?: TestProviderView;
  /** Whether this provider is in the routing order (default + fallback). */
  inOrder: boolean;
  /** Show the "首选" text — only for the first entry in ordered policy. */
  showPreferred: boolean;
  /** 1-based position in the active routing order when in edit mode. */
  rank?: number;
  isLast: boolean;
  /** In-place ordering edit mode (grip + remove), replacing the drag handle. */
  editMode?: boolean;
  isDragging?: boolean;
  isOver?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onRemove?: () => void;
  onAdd?: () => void;
  onClick: () => void;
}) {
  const {
    t, p, quota, testResult, inOrder, showPreferred, rank, isLast,
    editMode, isDragging, isOver,
    onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd, onRemove, onAdd,
    onClick,
  } = props;
  // Status: "ready" is the quiet default — only anomalies get a label.
  const base = providerStatusOf(p, quota, inOrder);
  const status = base === "ready" ? (testOutcomeStatus(testResult) ?? base) : base;
  const statusText = status === "ready" ? "" : {
    "rate-limited": t("rateLimited"),
    "auth-error": t("authError"),
    "unreachable": t("unreachable"),
    "not-configured": t("notConfigured"),
    "disabled": t("disabled"),
    "not-in-order": t("notInOrder"),
  }[status];
  const dotState: "warning" | "error" | "none" =
    status === "rate-limited" || status === "unreachable" ? "warning" : status === "auth-error" ? "error" : "none";
  const statusColor = status === "auth-error" ? stateColor.danger : status === "rate-limited" || status === "unreachable" ? stateColor.warning : text.tertiary;

  const brandIcon = (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      {editMode && (
        <span
          draggable
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          title={t("editOrder")}
          className="dswt-drag-handle"
        >
          <GripIcon />
        </span>
      )}
      {editMode && rank !== undefined && (
        <span className="dswt-rank-badge">{rank}</span>
      )}
      {PROVIDER_BRAND[p.name] ? (
        <img src={PROVIDER_BRAND[p.name].icon} alt="" width={22} height={22} style={{ borderRadius: 5, flex: "none" }} />
      ) : (
        <div style={{ width: 22, height: 22, borderRadius: 5, background: surface.layer2, border: `1px solid ${surface.border}`, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <IconGlobeOutline14 size={14} />
        </div>
      )}
    </div>
  );

  // In edit mode the chain control IS the affordance. Showing the
  // "not in search order" label next to the "add to search order" button is
  // redundant, reads as a second (dead) control, and — because it is a rigid
  // 220px block — used to push the real button out of the card's clipped area.
  // Genuine anomalies (auth/rate-limit/unreachable) keep their label.
  const showStatusText = status !== "ready" && !(editMode === true && status === "not-in-order");

  const trailing = (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      {editMode === true ? (
        showStatusText ? (
          <div style={{ minWidth: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
            {dotState !== "none" && <StateDot state={dotState} size={8} />}
            <span style={{ color: statusColor, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {statusText}
            </span>
          </div>
        ) : null
      ) : status !== "ready" ? (
        <div style={{ width: 220, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
          {dotState !== "none" && <StateDot state={dotState} size={8} />}
          <span style={{ color: statusColor, fontSize: 12, whiteSpace: "nowrap" }}>
            {statusText}
          </span>
        </div>
      ) : (
        <QuotaInline quota={quota} providerName={p.name} t={t} />
      )}
      {editMode && inOrder && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
          aria-label={t("removeFromChain")}
          title={t("removeFromChain")}
          className="dswt-remove-chain-btn"
        >
          <svg width="10" height="2" viewBox="0 0 10 2" fill="currentColor">
            <rect width="10" height="2" rx="1" />
          </svg>
        </button>
      )}
      {editMode && !inOrder && (
        <Button size="sm" variant="outline" onClick={() => onAdd?.()} style={{ padding: "0 10px", height: 26, flex: "none" }}>
          {t("addToChain")}
        </Button>
      )}
    </div>
  );

  const titleWithBadge = (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span>{p.label}</span>
      {p.custom && (
        <span
          style={{
            fontSize: 10,
            padding: "1px 5px",
            borderRadius: 4,
            background: surface.layer2,
            border: `1px solid ${surface.border}`,
            color: text.secondary,
            lineHeight: "14px",
          }}
        >
          {t("customProviderTag")}
        </span>
      )}
      {showPreferred && (
        <span
          style={{
            fontSize: 11,
            fontWeight: 400,
            color: text.tertiary,
            lineHeight: "16px",
          }}
        >
          {t("preferredProviderLabel")}
        </span>
      )}
    </div>
  );

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={isOver ? "dswt-provider-drop-over" : undefined}
      style={{
        background: isDragging ? surface.layer2 : undefined,
        opacity: isDragging ? 0.4 : 1,
        transition: "background .12s ease",
      }}
    >
      <SettingsRow
        className="wt-provider-row"
        trailingClassName="wt-provider-meta"
        icon={brandIcon}
        title={titleWithBadge}
        subtitle={p.custom ? (p.description || t("customProviderTag")) : t(PROVIDER_CAPABILITY_KEY[p.name] ?? "capability.search")}
        trailing={trailing}
        chevron={!editMode}
        isLast={isLast}
        insetDivider
        onClick={!editMode ? onClick : undefined}
      />
    </div>
  );
}

function accentText(): string {
  return "var(--dsw-alias-brand-primary)";
}

/** Domain rules editor: global blacklist + preferred domains. */
function DomainRulesBlock(props: {
  t: TFunc;
  config: ConfigView;
  onSave: (domainRules: { exclude: string[]; prefer: string[] }) => void;
}) {
  const { t, config, onSave } = props;
  const [excludeText, setExcludeText] = useState((config.domainRules?.exclude ?? []).join(", "));
  const [preferText, setPreferText] = useState((config.domainRules?.prefer ?? []).join(", "));
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setExcludeText((config.domainRules?.exclude ?? []).join(", "));
    setPreferText((config.domainRules?.prefer ?? []).join(", "));
  }, [config.domainRules?.exclude?.join(","), config.domainRules?.prefer?.join(",")]);

  const parseInput = (raw: string) =>
    raw
      .split(/[\s,;，；]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = () => {
    onSave({
      exclude: parseInput(excludeText),
      prefer: parseInput(preferText),
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: text.primary }}>{t("domainRulesTitle")}</span>
        <span style={{ fontSize: 12, color: text.tertiary }}>{t("domainRulesHint")}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label className="dswt-field-label">{t("domainRulesExcludeLabel")}</label>
          <input
            className="dswt-field-input"
            value={excludeText}
            onChange={(e) => setExcludeText(e.target.value)}
            placeholder={t("domainRulesExcludePlaceholder")}
          />
        </div>
        <div>
          <label className="dswt-field-label">{t("domainRulesPreferLabel")}</label>
          <input
            className="dswt-field-input"
            value={preferText}
            onChange={(e) => setPreferText(e.target.value)}
            placeholder={t("domainRulesPreferPlaceholder")}
          />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Button size="sm" variant="outline" onClick={handleSave}>
          {t("save")}
        </Button>
        {savedFlag && (
          <span style={{ fontSize: 12, color: stateColor.success }}>{t("domainRulesSaved")}</span>
        )}
      </div>
    </div>
  );
}

/** 24h rolling provider health & latency dashboard with breaker reset actions. */
function HealthDashboardBlock(props: { t: TFunc; config: ConfigView }) {
  const { t, config } = props;
  const [data, setData] = useState<DiagnosticsStatsView | null>(null);
  const [loading, setLoading] = useState(false);

  const labelOf = (name: string) => config.providers.find((p) => p.name === name)?.label ?? name;

  const refresh = async () => {
    setLoading(true);
    try {
      const next = await api.diagnosticsStats();
      setData(next);
    } catch {
      // Non-blocking diagnostics view
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const handleReset = async (provider?: string) => {
    try {
      await api.healthReset(provider);
      await refresh();
    } catch {
      // Non-blocking
    }
  };

  const summary = data?.summary;
  const totalAttempts = (summary?.success ?? 0) + (summary?.failed ?? 0);
  const successRate = totalAttempts > 0 ? `${Math.round(((summary?.success ?? 0) / totalAttempts) * 100)}%` : "—";
  const allNames = Array.from(
    new Set([
      ...Object.keys(summary?.byProvider ?? {}),
      ...Object.keys(data?.cooldowns ?? {}),
      ...Object.keys(data?.breakers ?? {}),
    ]),
  ).sort();
  const hasActiveIssues =
    Object.keys(data?.cooldowns ?? {}).length > 0 ||
    Object.values(data?.breakers ?? {}).some((b) => b.state !== "closed");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: text.primary }}>{t("healthDashboardTitle")}</span>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {hasActiveIssues && (
            <Button size="sm" variant="outline" onClick={() => void handleReset()}>
              {t("healthResetAll")}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => void refresh()} disabled={loading}>
            {t("healthRefresh")}
          </Button>
        </div>
      </div>

      <div className="dswt-stats-summary-grid">
        <div className="dswt-stat-tile">
          <span className="dswt-stat-value">{summary?.total ?? 0}</span>
          <span className="dswt-stat-label">{t("healthTotalCalls")}</span>
        </div>
        <div className="dswt-stat-tile">
          <span className="dswt-stat-value">{successRate}</span>
          <span className="dswt-stat-label">{t("healthSuccessRate")}</span>
        </div>
        <div className="dswt-stat-tile">
          <span className="dswt-stat-value">{summary?.fallback ?? 0}</span>
          <span className="dswt-stat-label">{t("healthFallbacks")}</span>
        </div>
      </div>

      {allNames.length === 0 ? (
        <div style={{ fontSize: 12, color: text.tertiary }}>{t("healthEmpty")}</div>
      ) : (
        <div className="dswt-health-table">
          {allNames.map((name) => {
            const agg = summary?.byProvider[name];
            const cooldown = data?.cooldowns[name];
            const breaker = data?.breakers[name];
            const isOpen = breaker?.state === "open";
            const isHalfOpen = breaker?.state === "half-open";
            const isCooling = Boolean(cooldown);
            const badgeClass = isOpen ? "err" : isHalfOpen || isCooling ? "warn" : "ok";
            const badgeLabel = isOpen
              ? t("healthBreakerOpen")
              : isHalfOpen
                ? t("healthHalfOpen")
                : isCooling
                  ? t("healthCooldown")
                  : t("healthOk");
            return (
              <div key={name} className="dswt-health-row">
                <span style={{ fontWeight: 500, color: text.primary, minWidth: 88 }}>{labelOf(name)}</span>
                <span className={`dswt-health-badge ${badgeClass}`}>{badgeLabel}</span>
                <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>
                  {agg ? `${t("healthCounts", { ok: agg.success, fail: agg.failed })} · ${agg.avgLatencyMs}${t("healthLatencyUnit")}` : "—"}
                </span>
                {(isOpen || isHalfOpen || isCooling) && (
                  <Button size="sm" variant="ghost" onClick={() => void handleReset(name)}>
                    {t("healthResetOne")}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Test Search block: one input + real run + human-readable timeline. */
function TestSearchBlock(props: { t: TFunc; config: ConfigView; onError: (msg: string) => void }) {
  const { t, config, onError } = props;
  const [query, setQuery] = useState("DeepSeek Harness");
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<TestSearchView | null>(null);
  const [cleared, setCleared] = useState(false);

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
  const label = (name: string) => config.providers.find((p) => p.name === name)?.label ?? name;
  /** A fused answer reports `a+b`; label both sides instead of showing the raw id. */
  const backendLabel = (backend?: string) =>
    (backend ?? "").split("+").filter(Boolean).map(label).join(" + ");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Input
            value={query}
            icon={<IconSearchOutline16 size={14} />}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            onKeyDown={(e) => { if (e.key === "Enter") void run(); }}
          />
        </div>
        <Button variant="primary" size="md" onClick={() => void run()} disabled={testing || !query.trim()}>
          {testing ? t("searching") : t("search")}
        </Button>
      </div>

      {result && !cleared && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {/* Result headline */}
          {result.ok ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: stateColor.success, fontSize: 13 }}>
              <StateDot state="done" size={8} />
              <span style={{ fontWeight: 600 }}>
                {t("usingProviderPrefix")}{backendLabel(result.backend)} · {((result.latencyMs ?? 0) / 1000).toFixed(2)} {t("secondsUnit")} · {t("resultCount", { n: result.resultCount ?? 0 })}
              </span>
              {result.fused && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    padding: "2px 7px",
                    borderRadius: 4,
                    background: surface.layer2,
                    color: text.secondary,
                    border: `1px solid ${surface.border}`,
                    lineHeight: 1.2,
                  }}
                >
                  {t("fusedBadge")}
                </span>
              )}
              <span style={{ marginLeft: "auto" }}>
                <Button size="sm" variant="ghost" onClick={() => setCleared(true)}>{t("clearResult")}</Button>
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: stateColor.danger, fontSize: 13 }}>
              <StateDot state="error" size={8} />
              <span style={{ fontWeight: 600 }}>{result.error?.message ?? t("unknownOutcome")}</span>
              <span style={{ marginLeft: "auto" }}>
                <Button size="sm" variant="ghost" onClick={() => setCleared(true)}>{t("clearResult")}</Button>
              </span>
            </div>
          )}

          {/* A platform query served by web results must say so. */}
          {result.ok && result.degraded && (
            <div
              style={{
                fontSize: 12,
                lineHeight: 1.5,
                color: text.secondary,
                background: surface.layer2,
                border: `1px solid ${surface.border}`,
                borderRadius: 6,
                padding: "6px 8px",
              }}
            >
              {t("degradedSearchNotice", { reason: result.degraded.code })}
            </div>
          )}

          {/* Human-readable attempts timeline */}
          {attempts.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: text.secondary }}>
              {attempts.map((a, i) => {
                const ok = a.outcome === "success";
                const skipped = a.outcome.startsWith("skipped-");
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 14, color: text.tertiary }}>{i + 1}.</span>
                    <span style={{ color: text.primary, fontWeight: 500, minWidth: 60 }}>{label(a.provider)}</span>
                    <span style={{ color: ok ? stateColor.success : skipped ? text.tertiary : stateColor.danger, minWidth: 70 }}>
                      {outcomeLabel(t, a.outcome)}
                    </span>
                    {a.latencyMs !== undefined && (
                      <span style={{ color: text.tertiary, marginLeft: "auto" }}>
                        {(a.latencyMs / 1000).toFixed(1)} {t("secondsUnit")}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Result links */}
          {result.ok && (result.results ?? []).length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {(result.results ?? []).slice(0, 5).map((r, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 6, borderTop: `1px solid ${surface.border}` }}>
                  <a href={r.url} target="_blank" rel="noreferrer" style={{ color: accentText(), textDecoration: "none", fontSize: 13 }}>
                    {r.title}
                  </a>
                  <span style={{ color: text.tertiary, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.snippet}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** The page. */
export function WebToolsSection(props: SectionProps) {
  const { t: baseT, ui } = props;
  const [config, setConfig] = useState<ConfigView | null>(null);
  const [dshActive, setDshActive] = useState<string>(() => ui?.getActiveLocale() ?? "zh");
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  // Follow DSH-wide locale switches directly — the page always mirrors DSH.
  useEffect(() => {
    if (!ui) return;
    return ui.subscribeLocale(() => setDshActive(ui.getActiveLocale()));
  }, [ui]);
  const effectiveLang = dshActive === "en" ? "en" : "zh";
  const t: TFunc = useMemo(() => {
    if (!ui) return baseT;
    const dict = effectiveLang === "en" ? ui.enDict : ui.zhDict;
    const fallback = effectiveLang === "en" ? ui.zhDict : ui.enDict;
    return (key: string, ...args: unknown[]) => {
      const params = args[0] as Record<string, unknown> | undefined;
      return translateDict(dict, fallback, key, params) ?? baseT(key, ...args);
    };
  }, [ui, effectiveLang, baseT]);
  const [quotas, setQuotas] = useState<Record<string, QuotaView> | null>(null);
  const [versionInfo, setVersionInfo] = useState<VersionCheckView | null>(null);
  const [error, setError] = useState("");
  const [forbiddenRemote, setForbiddenRemote] = useState(false);
  const [saving, setSaving] = useState(false);
  const [detailFor, setDetailFor] = useState<string | null>(null);
  const [customEditorOpen, setCustomEditorOpen] = useState(false);
  const [customEditProvider, setCustomEditProvider] = useState<ProviderView | undefined>(undefined);
  const [editingOrder, setEditingOrder] = useState(false);
  const [providerTestResults, setProviderTestResults] = useState<Record<string, TestProviderView>>({});
  const [busyProviders, setBusyProviders] = useState<Record<string, boolean>>({});
  const [timeoutDraftSec, setTimeoutDraftSec] = useState<string>("");
  const dragProvider = useRef<string | null>(null);
  const [overProvider, setOverProvider] = useState<string | null>(null);
  const readSeq = useRef(createReadSequencer());
  const mounted = useRef(true);
  /** Mirror of the latest rendered config, for handlers that must not read a stale closure. */
  const configRef = useRef<ConfigView | null>(null);
  configRef.current = config;
  /** Monotonic id of the newest routing edit, so only the last intent settles the view. */
  const orderWriteSeq = useRef(0);
  /** Newest routing intent not yet confirmed by the Host (see saveOrder). */
  const pendingOrder = useRef<import("./routing-state.ts").RoutingWriteResult | null>(null);
  /** Whether a routing write is currently in flight. */
  const orderWriteInFlight = useRef(false);
  /** True while a routing edit is being persisted in the background. */
  const [savingOrder, setSavingOrder] = useState(false);
  /** Newest config patch not yet confirmed by the Host (coalesced). */
  const pendingConfigPatch = useRef<Record<string, unknown> | null>(null);
  /** Whether one config write is currently in flight. */
  const configWriteInFlight = useRef(false);
  /** A read that arrived mid-write must be re-run once the write settles. */
  const reloadAfterWrite = useRef(false);

  useEffect(() => {
    if (config?.providerAttemptTimeoutMs !== undefined) {
      setTimeoutDraftSec(String(Math.round(config.providerAttemptTimeoutMs / 1000)));
    }
  }, [config?.providerAttemptTimeoutMs]);

  const [platformState, setPlatformState] = useState<PlatformStatusResponse | null>(null);
  const platformStateRef = useRef<PlatformStatusResponse | null>(null);
  platformStateRef.current = platformState;
  const isFetchingPlatform = useRef(false);

  const loadPlatformStatus = async () => {
    if (isFetchingPlatform.current) return;
    isFetchingPlatform.current = true;
    try {
      const p = await api.platformStatus();
      if (mounted.current && !arePlatformStatusesEqual(platformStateRef.current, p)) {
        setPlatformState(p);
      }
    } catch {
      // Non-blocking
    } finally {
      isFetchingPlatform.current = false;
    }
  };

  const load = async () => {
    // A read landing mid-write would repaint the pre-edit value and visibly
    // undo the click; re-run it once the write queue is empty instead.
    if (configWriteInFlight.current || pendingConfigPatch.current) {
      reloadAfterWrite.current = true;
      return;
    }
    const seq = readSeq.current.begin();
    try {
      const cfg = await api.configGet();
      if (!mounted.current) return;
      // Apply unless a NEWER read has already landed. Discarding merely because
      // a newer read STARTED silently loses the update and leaves the card
      // stale until it is reopened.
      if (!readSeq.current.accept(seq)) return;
      // Keep an un-confirmed routing edit on top: the write takes seconds, and
      // a read landing inside that window would otherwise repaint the old order.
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
    } catch {
      // display-only; never disturb the page
    }
  };

  useEffect(() => {
    // Re-arm on every mount: the cleanup below clears this flag, and React
    // StrictMode double-invokes effects (mount → cleanup → mount), which would
    // otherwise leave it permanently false and silently disable platform
    // status + quota updates.
    mounted.current = true;
    void load();
    void loadQuotas();
    void api.versionCheck().then(setVersionInfo).catch(() => {});

    let timer: NodeJS.Timeout | undefined;
    const scheduleNextPoll = () => {
      if (!mounted.current) return;
      const isVisible = typeof document === "undefined" || document.visibilityState === "visible";
      const interval = getPlatformPollIntervalMs(isVisible, platformStateRef.current);
      if (interval > 0) {
        timer = setTimeout(async () => {
          await loadPlatformStatus();
          scheduleNextPoll();
        }, interval);
      }
    };

    scheduleNextPoll();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadPlatformStatus();
        if (timer) clearTimeout(timer);
        scheduleNextPoll();
      } else {
        if (timer) clearTimeout(timer);
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
      mounted.current = false;
    };
  }, []);

  if (!config) {
    if (forbiddenRemote) {
      return (
        <div
          style={{
            padding: "16px",
            borderRadius: "10px",
            border: `1px solid ${surface.border}`,
            background: surface.layer1,
            color: text.primary,
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 6 }}>{t("remoteConfigRestrictedTitle")}</div>
          <div style={{ color: text.secondary }}>{t("remoteConfigRestrictedDesc")}</div>
        </div>
      );
    }
    return (
      <div style={{ padding: "12px 0", color: text.tertiary, fontSize: 14 }}>
        {error ? `${t("webToolsError")}: ${error}` : t("loading")}
      </div>
    );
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
    if (configWriteInFlight.current) return; // the in-flight settle drains next
    const patch = pendingConfigPatch.current;
    if (!patch) {
      setSaving(false);
      if (reloadAfterWrite.current) {
        reloadAfterWrite.current = false;
        void load();
      }
      return;
    }
    pendingConfigPatch.current = null;
    configWriteInFlight.current = true;
    setSaving(true);
    void api
      .configSave(patch)
      .then(() => setError(""))
      .catch((e) => {
        // The Host is the source of truth: drop queued edits and resync.
        pendingConfigPatch.current = null;
        setError(e instanceof Error ? e.message : String(e));
        reloadAfterWrite.current = true;
      })
      .finally(() => {
        configWriteInFlight.current = false;
        drainConfigWrites();
      });
  };

  /** Apply `patch` to the UI now and persist it behind the scenes. */
  const save = (patch: Record<string, unknown>, optimistic?: (prev: ConfigView) => ConfigView) => {
    if (optimistic) setConfig((prev) => (prev ? optimistic(prev) : prev));
    pendingConfigPatch.current = { ...(pendingConfigPatch.current ?? {}), ...patch };
    drainConfigWrites();
  };

  const setEnabled = (enabled: boolean) => save({ enabled }, (prev) => ({ ...prev, enabled }));
  const setWebReadEnabled = (webReadEnabled: boolean) =>
    save({ webReadEnabled }, (prev) => ({ ...prev, webReadEnabled }));
  const setShowSocialPostCard = (showSocialPostCard: boolean) => {
    setSocialPostCardEnabled(showSocialPostCard);
    save({ showSocialPostCard }, (prev) => ({ ...prev, showSocialPostCard }));
  };

  // Dedicated Browser Profile Login
  const loginPlatform = async (platform: "xiaohongshu" | "x") => {
    try {
      await api.platformLogin(platform);
      await loadPlatformStatus();
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const resetPlatformSession = async (platform: "xiaohongshu" | "x") => {
    try {
      await api.platformReset(platform);
      await loadPlatformStatus();
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const toggleProvider = (name: string, enabled: boolean) => {
    const current = configRef.current;
    if (!current) return;
    // Read the LIVE provider list, not this render's closure: two quick toggles
    // used to overwrite each other with a stale map.
    const providerEnabled = Object.fromEntries(
      current.providers.map((p) => [p.name, p.name === name ? enabled : p.enabled]),
    );
    save({ providerEnabled }, (prev) => ({
      ...prev,
      providers: prev.providers.map((p) => (p.name === name ? { ...p, enabled } : p)),
    }));
  };
  const togglePlatform = (name: "xiaohongshu" | "x", enabled: boolean) => {
    const current = configRef.current?.platformEnabled ?? { xiaohongshu: true, x: true };
    const platformEnabled = { ...current, [name]: enabled };
    save({ platformEnabled }, (prev) => ({ ...prev, platformEnabled }));
  };
  const setBaseUrl = async (name: string, baseUrl: string) => {
    try {
      await api.sourceEndpointSet(name, baseUrl);
      await load();
    } catch (err: any) {
      if (err instanceof WebToolsApiError && err.code === "conflict") {
        if (window.confirm(err.message || t("confirmForeignOverride"))) {
          try {
            await api.sourceEndpointSet(name, baseUrl, true);
            await load();
          } catch (retryErr: any) {
            setError(retryErr instanceof Error ? retryErr.message : String(retryErr));
          }
        }
      } else {
        setError(err instanceof Error ? err.message : String(err));
      }
    }
  };

  const commitTimeoutSec = (secStr: string) => {
    const num = Number(secStr);
    if (!Number.isFinite(num) || num <= 0) {
      if (config) setTimeoutDraftSec(String(Math.round(config.providerAttemptTimeoutMs / 1000)));
      return;
    }
    const ms = Math.min(60000, Math.max(1000, Math.round(num * 1000)));
    setTimeoutDraftSec(String(Math.round(ms / 1000)));
    if (!config || ms !== config.providerAttemptTimeoutMs) {
      save({ providerAttemptTimeoutMs: ms }, (prev) => ({ ...prev, providerAttemptTimeoutMs: ms }));
    }
  };

  // One ordered list: [defaultProvider, ...fallbackOrder] — Host schema unchanged.
  const orderedProviders = [
    config.defaultProvider,
    ...config.fallbackOrder.filter((n) => n !== config.defaultProvider),
  ];
  const providerOf = (name: string) => config.providers.find((p) => p.name === name);

  /**
   * Latest routing order read from the live config, not this render's closure,
   * so rapid successive edits compose instead of overwriting each other.
   */
  const liveOrder = (): string[] => {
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
  const saveOrder = (
    ordered: readonly string[],
    policy: SearchRoutingPolicy = config.searchRoutingPolicy ?? "ordered",
    retrievalStrategy: RetrievalStrategy = config.retrievalStrategy ?? "single",
  ) => {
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
    if (orderWriteInFlight.current) return; // the in-flight settle drains next
    const fields = pendingOrder.current;
    if (!fields) {
      setSavingOrder(false);
      return;
    }
    const seq = orderWriteSeq.current;
    orderWriteInFlight.current = true;

    void api
      .routingSet(fields.policy, [fields.defaultProvider, ...fields.fallbackOrder], fields.retrievalStrategy)
      .then((result) => {
        if (seq !== orderWriteSeq.current) return; // a newer intent owns the view
        pendingOrder.current = null;
        setConfig((prev) => applyRoutingResult(prev, result));
        setError("");
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : String(e));
        if (seq !== orderWriteSeq.current) return;
        // Roll the optimistic order back to what the Host actually holds.
        pendingOrder.current = null;
        void load();
      })
      .finally(() => {
        orderWriteInFlight.current = false;
        if (pendingOrder.current) drainOrderWrites();
        else setSavingOrder(false);
      });
  };

  // Rendering order: providers are listed in the routing order (default +
  // fallback), then providers outside the chain (registry order).
  const renderedProviders = orderedProviders
    .map((name) => providerOf(name))
    .filter((x): x is ProviderView => x !== undefined)
    .concat(config.providers.filter((p) => !orderedProviders.includes(p.name)));

  const testProvider = async (provider: string) => {
    setBusyProviders((b) => ({ ...b, [provider]: true }));
    try {
      const r = await api.testProvider(provider, "OpenAI");
      setProviderTestResults((prev) => ({ ...prev, [provider]: r }));
    } catch (e) {
      setProviderTestResults((prev) => ({
        ...prev,
        [provider]: { ok: false, error: { code: "error", message: e instanceof Error ? e.message : String(e) } },
      }));
    } finally {
      setBusyProviders((b) => ({ ...b, [provider]: false }));
    }
  };

  // "首选" is only meaningful when the policy is ordered — round-robin and
  // random have no fixed first entry.
  const showPreferredFor = (name: string) =>
    (config.searchRoutingPolicy ?? "ordered") === "ordered" && name === config.defaultProvider;

  const detailProvider = detailFor !== null ? providerOf(detailFor) : undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 720, padding: "4px 0 24px" }}>
      {/* Narrow-width responsive rules: provider rows wrap to two lines.
          The wrap is unconditional (it only engages when the row's own content
          cannot fit) because a narrow settings PANE can occur inside a wide
          viewport, where a viewport media query would never match — and the
          group card clips overflow, which would hide the chain buttons. */}
      <style>{`
        .wt-provider-row { flex-wrap: wrap; row-gap: 4px; }
        .wt-provider-meta { flex: 0 1 auto; min-width: 0; }
        @media (max-width: 640px) {
          .wt-provider-meta { flex-basis: 100%; order: 10; padding-left: 22px; }
        }
      `}</style>
      {/* Header: title + enabled switch */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500, lineHeight: "24px", color: text.primary }}>{t("title")}</h2>
          <p style={{ margin: "2px 0 0", fontSize: 14, lineHeight: "22px", color: text.tertiary }}>{t("tagline")}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 2, flex: "none", flexWrap: "wrap", justifyContent: "flex-end" }}>
          {saving && <span style={{ color: text.tertiary, fontSize: 12 }}>{t("saving")}</span>}
          <Switch checked={config.enabled} onChange={setEnabled} label={config.enabled ? t("enabledLabel") : t("disabledLabel")} />
        </div>
      </div>

      {error && <div style={{ color: stateColor.danger, fontSize: 13 }}>{error}</div>}

      {versionInfo?.updateAvailable && versionInfo.latestVersion && versionInfo.releaseUrl && (
        <div className="dswt-update-banner" role="status">
          <div className="dswt-update-copy">
            <strong>{t("updateAvailableTitle", { version: versionInfo.latestVersion })}</strong>
            <span>{t("updateAvailableBody", { current: versionInfo.currentVersion })}</span>
          </div>
          <a className="dswt-update-link" href={versionInfo.releaseUrl} target="_blank" rel="noreferrer">
            {t("viewUpdate")}
            <ExternalLinkIcon size={12} />
          </a>
        </div>
      )}

      {/* Proxy degraded warning: a proxy is configured but undici is missing,
          so provider calls fall back to direct fetch and may time out. */}
      {config.proxy?.configured === true && config.proxy?.degraded === true && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            padding: "10px 14px",
            borderRadius: 12,
            border: `1px solid ${stateColor.warning}`,
            background: surface.layer1,
            fontSize: 13,
            color: text.secondary,
          }}
        >
          <strong style={{ color: stateColor.warning, fontSize: 13 }}>{t("proxyDegradedTitle")}</strong>
          <span>{t("proxyDegradedBody")}</span>
        </div>
      )}

      {/* 搜索顺序 summary + Edit (in-place ordering edit mode) */}
      <section>
        <SettingsGroup>
          <SettingsRow
            icon={
              <div style={{ display: "inline-flex", alignItems: "center", color: text.secondary }}>
                <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                  <path d="M2 4h7M13 4h1M2 8h3M9 8h5M2 12h8M14 12h0" />
                  <circle cx="11" cy="4" r="1.5" />
                  <circle cx="7" cy="8" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                </svg>
              </div>
            }
            title={
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>{t("routingLabel")}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    padding: "2px 7px",
                    borderRadius: 4,
                    background: surface.layer2,
                    color: text.secondary,
                    border: `1px solid ${surface.border}`,
                    lineHeight: 1.2,
                  }}
                >
                  {t(`routingPolicy.${config.searchRoutingPolicy ?? "ordered"}`)}
                </span>
              </div>
            }
            subtitle={
              <span>
                {(() => {
                  const names = orderedProviders.map((name) => providerOf(name)?.label ?? name);
                  const separator = (config.searchRoutingPolicy ?? "ordered") === "random" ? (dshActive === "zh" ? "、" : ", ") : " → ";
                  if (names.length <= 3) {
                    return names.join(separator);
                  }
                  const head = names.slice(0, 3).join(separator);
                  return `${head} · +${names.length - 3}`;
                })()}
              </span>
            }
            trailing={
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                {/* The order repaints instantly; this only reports that the
                    (slow) profile write behind it is still in flight. */}
                {savingOrder && <span style={{ color: text.tertiary, fontSize: 12 }}>{t("saving")}</span>}
                <Button size="sm" variant={editingOrder ? "primary" : "outline"} icon={!editingOrder ? <IconEditOutline16 size={13} /> : undefined} onClick={() => setEditingOrder(!editingOrder)}>
                  {editingOrder ? t("done") : t("editOrder")}
                </Button>
              </div>
            }
            isLast
          />
        </SettingsGroup>
      </section>

      {/* Ordering edit mode: policy + in-place drag/reorder + add/remove */}
      {editingOrder && (
        <section>
          <SettingsGroup title={t("routingPolicySection")}>
            <div className="dswt-strategy-section">
              <div
                role="radiogroup"
                aria-label={t("routingPolicySection")}
                className="dswt-policy-grid"
              >
                {(
                  [
                    "ordered",
                    "round-robin",
                    "random",
                    "adaptive",
                    "fastest",
                    "cheapest",
                  ] as const
                ).map((policyValue) => {
                  const selected = (config.searchRoutingPolicy ?? "ordered") === policyValue;
                  return (
                    <button
                      key={policyValue}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      title={t(`routingPolicyHint.${policyValue}`)}
                      onClick={() => saveOrder(liveOrder(), policyValue)}
                      className={`dswt-policy-tile${selected ? " selected" : ""}`}
                    >
                      {t(`routingPolicy.${policyValue}`)}
                    </button>
                  );
                })}
              </div>
              <div className="dswt-strategy-hint">
                {t(`routingPolicyHint.${config.searchRoutingPolicy ?? "ordered"}`)}
              </div>
            </div>
            <div className="dswt-strategy-section">
              <div className="dswt-strategy-label">
                {t("retrievalStrategyLabel")}
              </div>
              <SegmentedControl
                style={{ display: "flex", width: "100%" }}
                options={[
                  { value: "single", label: t("retrievalStrategy.single"), title: t("retrievalStrategyHint.single") },
                  { value: "hedged", label: t("retrievalStrategy.hedged"), title: t("retrievalStrategyHint.hedged") },
                  { value: "fused", label: t("retrievalStrategy.fused"), title: t("retrievalStrategyHint.fused") },
                ]}
                value={config.retrievalStrategy ?? "single"}
                onChange={(v) =>
                  saveOrder(liveOrder(), config.searchRoutingPolicy ?? "ordered", v as RetrievalStrategy)
                }
              />
              <div className="dswt-strategy-hint">
                {t(`retrievalStrategyHint.${config.retrievalStrategy ?? "single"}`)}
              </div>
            </div>
          </SettingsGroup>
        </section>
      )}

      {/* 平台搜索源 (Platform Sources) */}
      <section>
        <SettingsGroup title={t("platformSourcesTitle")}>
          {/* Xiaohongshu Row */}
          <SettingsRow
            icon={
              <div style={{ width: 22, height: 22, borderRadius: 6, background: "#ff2442", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: "bold" }}>
                红
              </div>
            }
            title={t("xiaohongshuTitle")}
            subtitle={
              (config.platformEnabled?.xiaohongshu ?? true) === false
                ? t("platformDisabled")
                : platformState?.platforms?.xiaohongshu?.authenticated
                  ? `${t("platformAccountPrefix")}${platformState.platforms.xiaohongshu.account?.name ?? t("platformConnected")}`
                  : platformState?.platforms?.xiaohongshu?.sessionEstablished
                    ? t("platformVerifying")
                    : t("platformNotLoggedIn")
            }
            trailing={
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                {(config.platformEnabled?.xiaohongshu ?? true) && (
                  platformState?.platforms?.xiaohongshu?.authenticated ? (
                    <>
                      <StateDot state="done" size={6} />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void resetPlatformSession("xiaohongshu")}
                      >
                        {t("clearSessionButton")}
                      </Button>
                    </>
                  ) : platformState?.platforms?.xiaohongshu?.sessionEstablished ? (
                    <StateDot state="ongoing" size={6} />
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void loginPlatform("xiaohongshu")}
                    >
                      {t("loginButton")}
                    </Button>
                  )
                )}
                <Switch
                  checked={config.platformEnabled?.xiaohongshu ?? true}
                  onChange={(v) => togglePlatform("xiaohongshu", v)}
                  label={t("xiaohongshuTitle")}
                />
              </div>
            }
          />

          {/* Twitter / X Row */}
          <SettingsRow
            icon={
              <div style={{ width: 22, height: 22, borderRadius: 6, background: "#000", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: "bold" }}>
                𝕏
              </div>
            }
            title={t("xTitle")}
            subtitle={
              (config.platformEnabled?.x ?? true) === false
                ? t("platformDisabled")
                : platformState?.platforms?.x?.authenticated
                  ? `${t("platformAccountPrefix")}${platformState.platforms.x.account?.handle ?? t("platformConnected")}`
                  : platformState?.platforms?.x?.sessionEstablished
                    ? t("platformVerifying")
                    : t("platformNotLoggedIn")
            }
            trailing={
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                {(config.platformEnabled?.x ?? true) && (
                  platformState?.platforms?.x?.authenticated ? (
                    <>
                      <StateDot state="done" size={6} />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void resetPlatformSession("x")}
                      >
                        {t("clearSessionButton")}
                      </Button>
                    </>
                  ) : platformState?.platforms?.x?.sessionEstablished ? (
                    <StateDot state="ongoing" size={6} />
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void loginPlatform("x")}
                    >
                      {t("loginButton")}
                    </Button>
                  )
                )}
                <Switch
                  checked={config.platformEnabled?.x ?? true}
                  onChange={(v) => togglePlatform("x", v)}
                  label={t("xTitle")}
                />
              </div>
            }
          />

          {/* Display-only toggle for end-of-reply social post recommendation card */}
          <SettingsRow
            icon={
              <div style={{ width: 22, height: 22, borderRadius: 6, background: surface.layer2, border: `1px solid ${surface.border}`, color: text.secondary, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={13} height={13} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2.5" width="12" height="11" rx="2" />
                  <path d="M5 6.5h6M5 9.5h4" />
                </svg>
              </div>
            }
            title={t("showSocialPostCardTitle")}
            subtitle={t("showSocialPostCardDesc")}
            trailing={
              <Switch
                checked={config.showSocialPostCard !== false}
                onChange={setShowSocialPostCard}
                label={t("showSocialPostCardTitle")}
              />
            }
            isLast
          />
        </SettingsGroup>
        <div style={{ marginTop: 6, padding: "0 4px", fontSize: 12, lineHeight: 1.5, color: stateColor.warning }}>
          {t("platformRiskNotice")}
        </div>
      </section>

      {/* Providers: unified group container */}
      <section>
        <SettingsGroup
          title={t("providersLabel")}
          action={
            <Button
              size="sm"
              variant="ghost"
              icon={<IconPlusOutline16 size={13} />}
              onClick={() => {
                setCustomEditProvider(undefined);
                setCustomEditorOpen(true);
              }}
            >
              {t("addCustomProvider")}
            </Button>
          }
          dividers="inset"
        >
          {renderedProviders.map((p, idx) => {
            const testResult = providerTestResults[p.name];
            const orderIdx = orderedProviders.indexOf(p.name);
            const inOrder = orderIdx >= 0;
            const isDragging = editingOrder && dragProvider.current === p.name;
            const isOver = editingOrder && overProvider === p.name && dragProvider.current !== null && dragProvider.current !== p.name;
            return (
              <ProviderRow
                key={p.name}
                t={t}
                p={p}
                quota={quotas?.[p.name]}
                testResult={testResult}
                inOrder={inOrder}
                rank={inOrder ? orderIdx + 1 : undefined}
                showPreferred={showPreferredFor(p.name)}
                isLast={idx === renderedProviders.length - 1}
                editMode={editingOrder}
                isDragging={isDragging}
                isOver={isOver}
                onDragStart={(e) => {
                  dragProvider.current = p.name;
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", p.name);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overProvider !== p.name) setOverProvider(p.name);
                }}
                onDragLeave={() => {
                  if (overProvider === p.name) setOverProvider(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromName = dragProvider.current;
                  dragProvider.current = null;
                  setOverProvider(null);
                  if (!fromName || fromName === p.name) return;

                  // Compute next order from the LIVE order so rapid edits compose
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
                }}
                onDragEnd={() => {
                  dragProvider.current = null;
                  setOverProvider(null);
                }}
                onRemove={() => {
                  const next = liveOrder().filter((n) => n !== p.name);
                  if (next.length > 0) saveOrder(next);
                }}
                onAdd={() => {
                  const current = liveOrder();
                  if (!current.includes(p.name)) saveOrder([...current, p.name]);
                }}
                onClick={() => {
                  if (p.custom) {
                    setCustomEditProvider(p);
                  } else {
                    setDetailFor(p.name);
                  }
                }}
              />
            );
          })}
        </SettingsGroup>
      </section>

      {/* 诊断与高级设置 */}
      <section style={{ marginTop: 4 }}>
        <SettingsGroup>
          <SettingsRow
            icon={
              <div style={{ display: "inline-flex", alignItems: "center", color: text.secondary }}>
                <IconSettingsOutline16 size={16} />
              </div>
            }
            title={t("diagnosticsAndMore")}
            chevron
            isLast
            onClick={() => setDiagnosticsOpen(!diagnosticsOpen)}
          />
        </SettingsGroup>
        {diagnosticsOpen && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8, padding: "14px", borderRadius: 12, background: surface.layer1, border: `1px solid ${surface.border}` }}>
            {/* web_read toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: text.primary }}>{t("webReadToggleLabel")}</span>
                <span style={{ fontSize: 12, color: text.tertiary }}>{t("webReadToggleHint")}</span>
              </div>
              <Switch
                checked={config.webReadEnabled !== false}
                onChange={setWebReadEnabled}
                label={t("webReadToggleLabel")}
              />
            </div>

            {/* Timeout */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, paddingTop: 10, borderTop: `1px solid ${surface.border}` }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: text.primary }}>{t("attemptTimeoutLabel")}</span>
                <span style={{ fontSize: 12, color: text.tertiary }}>{t("attemptTimeoutHint")}</span>
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <input
                  type="number"
                  min={1}
                  max={60}
                  step={1}
                  value={timeoutDraftSec}
                  onChange={(e) => setTimeoutDraftSec(e.target.value)}
                  onBlur={() => commitTimeoutSec(timeoutDraftSec)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      (e.currentTarget as HTMLInputElement).blur();
                    }
                  }}
                  style={{
                    width: 54,
                    padding: "4px 8px",
                    borderRadius: 6,
                    border: `1px solid ${surface.border}`,
                    background: surface.layer2,
                    color: text.primary,
                    fontFamily: "inherit",
                    fontSize: 13,
                    textAlign: "center",
                  }}
                />
                <span style={{ color: text.secondary, fontSize: 13 }}>{t("secondsUnit")}</span>
              </div>
            </div>

            {/* Test search */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 10, borderTop: `1px solid ${surface.border}` }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: text.primary }}>{t("testSearchTitle")}</span>
              <TestSearchBlock t={t} config={config} onError={(msg) => setError(msg)} />
            </div>

            {/* Global domain blacklist / prefer rules */}
            <div style={{ paddingTop: 10, borderTop: `1px solid ${surface.border}` }}>
              <DomainRulesBlock
                t={t}
                config={config}
                onSave={(domainRules) =>
                  save({ domainRules }, (prev) => ({ ...prev, domainRules }))
                }
              />
            </div>

            {/* 24h rolling provider health & latency dashboard */}
            <div style={{ paddingTop: 10, borderTop: `1px solid ${surface.border}` }}>
              <HealthDashboardBlock t={t} config={config} />
            </div>

            {/* Bundle identity. The web shell serves client bundles as
                immutable, cache-busted by a revision derived from the file's
                mtime/size, so a page can keep running an older bundle. Showing
                the version compiled into THIS bundle makes that visible. */}
            <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 10, borderTop: `1px solid ${surface.border}` }}>
              <span style={{ fontSize: 13, color: text.primary }}>
                {t("clientBundleLabel")}: <code style={{ fontFamily: "ui-monospace, monospace" }}>v{CURRENT_VERSION}</code>
              </span>
              <span style={{ fontSize: 12, color: text.tertiary }}>{t("clientBundleHint")}</span>
            </div>
          </div>
        )}
      </section>

      {/* Provider detail dialog */}
      {detailProvider && (
        <ProviderModal
          t={t}
          p={detailProvider}
          quota={quotas?.[detailProvider.name]}
          testResult={providerTestResults[detailProvider.name]}
          busy={!!busyProviders[detailProvider.name]}
          showPreferred={showPreferredFor(detailProvider.name)}
          inChain={orderedProviders.includes(detailProvider.name)}
          onClose={() => { setDetailFor(null); setProviderTestResults((prev) => { const next = { ...prev }; delete next[detailProvider.name]; return next; }); }}
          onToggle={(enabled) => toggleProvider(detailProvider.name, enabled)}
          onBaseUrl={(url) => setBaseUrl(detailProvider.name, url)}
          onTest={() => testProvider(detailProvider.name)}
          onRefreshQuota={() => void loadQuotas(true)}
          onAddToChain={() => {
            const current = liveOrder();
            if (!current.includes(detailProvider.name)) saveOrder([...current, detailProvider.name]);
          }}
          onRemoveFromChain={() => {
            const next = liveOrder().filter((n) => n !== detailProvider.name);
            if (next.length > 0) saveOrder(next);
          }}
          onConfigChanged={async () => {
            // Credentials or preferences changed: drop the stale probe so a
            // previous "no key" / auth error does not linger after the edit.
            setProviderTestResults((prev) => { const next = { ...prev }; delete next[detailProvider.name]; return next; });
            await load();
          }}
        />
      )}

      {/* Custom provider add/edit dialog */}
      {(customEditorOpen || customEditProvider) && (
        <CustomProviderEditor
          open
          onClose={() => {
            setCustomEditorOpen(false);
            setCustomEditProvider(undefined);
          }}
          provider={customEditProvider}
          onSaved={async (sourceId, addToOrder) => {
            await load();
            if (addToOrder) {
              const currentOrder = liveOrder();
              if (!currentOrder.includes(sourceId)) {
                await saveOrder([...currentOrder, sourceId]);
              }
            }
          }}
          onDeleted={async () => {
            await load();
          }}
          t={t}
        />
      )}
    </div>
  );
}
