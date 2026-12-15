import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { useState, useEffect } from "react";
import { text, surface, state as stateColor } from "./theme.js";
import { SegmentedControl } from "./ui/SegmentedControl.js";
import { PROTOCOL_DEFAULTS, CUSTOM_PRESETS, accessModeOf, } from "../shared/custom-provider-types.js";
import { IconChevronRightOutline14, IconTrashOutline16 } from "./icons.js";
export function CustomProviderFields(props) {
    const { t, draft, credentialValue, basicPassword = "", hasStoredCredential = false, onChange, onCredentialChange, onBasicPasswordChange, onValidationErrorChange, } = props;
    const currentMode = accessModeOf(draft.protocol);
    const [advancedOpen, setAdvancedOpen] = useState(draft.protocol === "generic-json");
    const [activePresetId, setActivePresetId] = useState(null);
    const [bodyMode, setBodyMode] = useState(() => draft.request?.bodyTemplate ? "template" : "standard");
    const [bodyTemplateText, setBodyTemplateText] = useState(() => draft.request?.bodyTemplate ? JSON.stringify(draft.request.bodyTemplate, null, 2) : "");
    const [bodyJsonError, setBodyJsonError] = useState("");
    const [paramsMode, setParamsMode] = useState(() => draft.request?.paramsTemplate && Object.keys(draft.request.paramsTemplate).length > 0 ? "template" : "standard");
    useEffect(() => {
        if (draft.request?.bodyTemplate) {
            setBodyMode("template");
            setBodyTemplateText(JSON.stringify(draft.request.bodyTemplate, null, 2));
            setBodyJsonError("");
            onValidationErrorChange?.(null);
        }
        else {
            setBodyMode("standard");
            setBodyJsonError("");
            onValidationErrorChange?.(null);
        }
        if (draft.request?.paramsTemplate && Object.keys(draft.request.paramsTemplate).length > 0) {
            setParamsMode("template");
        }
        else {
            setParamsMode("standard");
        }
    }, [draft.protocol]);
    const updateHeaderKey = (oldKey, newKey) => {
        const cur = { ...(draft.request?.headers ?? {}) };
        const val = cur[oldKey] ?? "";
        delete cur[oldKey];
        if (newKey.trim()) {
            cur[newKey.trim()] = val;
        }
        onChange({
            request: {
                ...draft.request,
                headers: Object.keys(cur).length > 0 ? cur : undefined,
            },
        });
    };
    const updateHeaderValue = (key, val) => {
        const cur = { ...(draft.request?.headers ?? {}) };
        cur[key] = val;
        onChange({
            request: {
                ...draft.request,
                headers: cur,
            },
        });
    };
    const removeHeader = (key) => {
        const cur = { ...(draft.request?.headers ?? {}) };
        delete cur[key];
        onChange({
            request: {
                ...draft.request,
                headers: Object.keys(cur).length > 0 ? cur : undefined,
            },
        });
    };
    const addHeader = () => {
        const cur = { ...(draft.request?.headers ?? {}) };
        let newKey = "X-Custom-Header";
        let counter = 1;
        while (newKey in cur) {
            newKey = `X-Custom-Header-${counter++}`;
        }
        cur[newKey] = "{{apiKey}}";
        onChange({
            request: {
                ...draft.request,
                headers: cur,
            },
        });
    };
    const updateParamKey = (oldKey, newKey) => {
        const cur = { ...(draft.request?.paramsTemplate ?? {}) };
        const val = cur[oldKey] ?? "";
        delete cur[oldKey];
        if (newKey.trim()) {
            cur[newKey.trim()] = val;
        }
        onChange({
            request: {
                ...draft.request,
                paramsTemplate: Object.keys(cur).length > 0 ? cur : undefined,
            },
        });
    };
    const updateParamValue = (key, val) => {
        const cur = { ...(draft.request?.paramsTemplate ?? {}) };
        cur[key] = val;
        onChange({
            request: {
                ...draft.request,
                paramsTemplate: cur,
            },
        });
    };
    const removeParam = (key) => {
        const cur = { ...(draft.request?.paramsTemplate ?? {}) };
        delete cur[key];
        onChange({
            request: {
                ...draft.request,
                paramsTemplate: Object.keys(cur).length > 0 ? cur : undefined,
            },
        });
    };
    const addParam = () => {
        const cur = { ...(draft.request?.paramsTemplate ?? {}) };
        let newKey = "query";
        let counter = 1;
        while (newKey in cur) {
            newKey = `param${counter++}`;
        }
        cur[newKey] = "{{query}}";
        onChange({
            request: {
                ...draft.request,
                paramsTemplate: cur,
            },
        });
    };
    const handleAccessModeChange = (mode) => {
        let nextProtocol = "generic-json";
        let defaultName = draft.name;
        if (mode === "compatible") {
            nextProtocol = "tavily-compatible";
            if (!draft.name || draft.name.startsWith("SearXNG") || draft.name.includes("自建")) {
                defaultName = "Tavily 兼容网关";
            }
        }
        else if (mode === "template") {
            nextProtocol = "searxng-json";
            if (!draft.name || draft.name.includes("Tavily") || draft.name.includes("自建")) {
                defaultName = "自建 SearXNG";
            }
        }
        else {
            nextProtocol = "generic-json";
            if (!draft.name)
                defaultName = "自建搜索服务";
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
                encoding: defs.encoding,
            },
            auth: {
                mode: defaultAuthMode,
                ...(defaultAuthMode === "api-key-header" ? { headerName: "x-api-key" } : {}),
            },
            request: {
                queryField: defs.queryField,
                ...(defs.limitField ? { limitField: defs.limitField } : {}),
                ...(defs.staticParams ? { staticParams: defs.staticParams } : {}),
            },
            response: {
                ...defs.response,
            },
        });
        setActivePresetId(null);
        setAdvancedOpen(mode === "custom");
    };
    const handleAuthModeChange = (mode) => {
        onChange({
            auth: {
                mode,
                ...(mode === "api-key-header" ? { headerName: draft.auth.headerName || "x-api-key" } : {}),
            },
        });
    };
    // Smart hint: suggest SearXNG template if URL matches default SearXNG patterns
    const urlSuggestsSearxng = currentMode !== "template" &&
        (draft.endpoint.baseUrl.includes(":8080") || draft.endpoint.baseUrl.toLowerCase().includes("searx"));
    const handleApplyPreset = (preset) => {
        setActivePresetId(preset.id);
        onChange({
            ...preset.draft,
            enabled: draft.enabled ?? true,
        });
        setAdvancedOpen(preset.draft.protocol === "generic-json");
    };
    return (_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("presetTemplatesLabel") }), _jsx("div", { className: "dswt-preset-grid", children: CUSTOM_PRESETS.map((p) => (_jsxs("button", { type: "button", className: `dswt-preset-chip${activePresetId === p.id ? " active" : ""}`, title: p.description, onClick: () => handleApplyPreset(p), children: [_jsx("span", { children: "+" }), _jsx("span", { children: p.name })] }, p.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("accessModeLabel") }), _jsx(SegmentedControl, { style: { width: "100%" }, options: [
                            { value: "compatible", label: t("accessModeCompatible") },
                            { value: "template", label: t("accessModeTemplate") },
                            { value: "custom", label: t("accessModeCustom") },
                        ], value: currentMode, onChange: handleAccessModeChange }), _jsxs("div", { style: { marginTop: 6, fontSize: 12, color: text.tertiary, lineHeight: 1.45 }, children: [currentMode === "compatible" && t("compatibleProtocolDesc"), currentMode === "template" && t("templateProtocolDesc"), currentMode === "custom" && t("customProtocolDesc")] })] }), _jsxs("div", { className: "dswt-field-card", children: [_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("customProviderName") }), _jsx("input", { className: "dswt-field-input", value: draft.name, onChange: (e) => onChange({ name: e.target.value }), placeholder: t("customProviderNamePlaceholder") })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("customProviderDescription") }), _jsx("input", { className: "dswt-field-input", value: draft.description ?? "", onChange: (e) => onChange({ description: e.target.value }), placeholder: t("customProviderDescriptionPlaceholder") })] })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("serviceAddress") }), _jsx("input", { className: "dswt-field-input", value: draft.endpoint.baseUrl, onChange: (e) => onChange({
                                    endpoint: { ...draft.endpoint, baseUrl: e.target.value },
                                }), placeholder: currentMode === "template"
                                    ? "http://127.0.0.1:8080"
                                    : currentMode === "compatible"
                                        ? "https://gateway.example.com"
                                        : "https://search.example.com 或 http://192.168.1.50:8080" }), urlSuggestsSearxng && (_jsx("button", { type: "button", onClick: () => handleAccessModeChange("template"), style: {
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
                                    gap: 4,
                                }, children: t("detectedSearxngHint") }))] })] }), _jsxs("div", { className: "dswt-field-card", children: [_jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [_jsx("div", { style: { fontSize: 13, fontWeight: 600, color: text.primary }, children: t("authMode") }), currentMode === "template" && draft.auth.mode === "none" && (_jsx("span", { style: { fontSize: 11, color: text.tertiary }, children: t("searxngDefaultHint") }))] }), currentMode === "custom" ? (_jsx(SegmentedControl, { style: { width: "100%" }, options: [
                            { value: "api-key-header", label: t("authModeApiKeyHeader") },
                            { value: "bearer", label: t("authModeBearer") },
                            { value: "basic", label: t("authModeBasic") },
                            { value: "none", label: t("authModeNone") },
                        ], value: draft.auth.mode, onChange: handleAuthModeChange })) : currentMode === "template" ? (_jsx(SegmentedControl, { style: { width: "100%" }, options: [
                            { value: "none", label: t("authModeNone") },
                            { value: "basic", label: t("authModeBasic") },
                            { value: "bearer", label: t("authModeBearer") },
                        ], value: draft.auth.mode, onChange: handleAuthModeChange })) : null, draft.auth.mode === "api-key-header" && (_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("authHeaderName") }), _jsx("input", { className: "dswt-field-input", value: draft.auth.headerName ?? "x-api-key", onChange: (e) => onChange({
                                    auth: { ...draft.auth, headerName: e.target.value },
                                }), placeholder: "x-api-key" })] })), draft.auth.mode === "basic" ? (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("username") }), _jsx("input", { className: "dswt-field-input", value: credentialValue, onChange: (e) => onCredentialChange(e.target.value), placeholder: hasStoredCredential ? t("apiKeyConfigured") : t("username") })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("password") }), _jsx("input", { className: "dswt-field-input", type: "password", value: basicPassword, onChange: (e) => onBasicPasswordChange?.(e.target.value), placeholder: hasStoredCredential ? "••••••••" : t("password") })] })] })) : draft.auth.mode !== "none" ? (_jsxs("div", { children: [_jsxs("label", { className: "dswt-field-label", children: [t("credentialValue"), hasStoredCredential && !credentialValue && (_jsxs("span", { style: { marginLeft: 8, color: stateColor.success, fontSize: 11 }, children: ["(", t("apiKeyConfigured"), ")"] }))] }), _jsx("input", { className: "dswt-field-input", type: "password", value: credentialValue, onChange: (e) => onCredentialChange(e.target.value), placeholder: hasStoredCredential ? t("credentialPlaceholder") + " (" + t("apiKeyConfigured") + ")" : t("credentialPlaceholder") })] })) : null] }), _jsxs("div", { className: "dswt-disclosure-card", children: [_jsxs("button", { type: "button", onClick: () => setAdvancedOpen(!advancedOpen), className: "dswt-disclosure-trigger", children: [_jsxs("div", { style: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }, children: [_jsx("span", { children: t("advancedMappingFold") }), _jsx("span", { style: { fontSize: 11, color: text.tertiary, fontWeight: 400 }, children: currentMode === "custom" ? t("requestSettings") : t("advancedMappingFoldDesc") })] }), _jsx("span", { style: {
                                    transform: advancedOpen ? "rotate(90deg)" : "none",
                                    transition: "transform .15s ease",
                                    display: "inline-flex",
                                    color: text.tertiary,
                                }, children: _jsx(IconChevronRightOutline14, { size: 14 }) })] }), advancedOpen && (_jsxs("div", { className: "dswt-disclosure-body", children: [_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: text.secondary, marginBottom: 8 }, children: t("requestSettings") }), _jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("searchPath") }), _jsx("input", { className: "dswt-field-input", value: draft.endpoint.searchPath, onChange: (e) => onChange({
                                                            endpoint: { ...draft.endpoint, searchPath: e.target.value },
                                                        }), placeholder: "/search" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("method") }), _jsxs("select", { className: "dswt-field-select", value: draft.endpoint.method, onChange: (e) => onChange({
                                                            endpoint: { ...draft.endpoint, method: e.target.value },
                                                        }), children: [_jsx("option", { value: "GET", children: "GET" }), _jsx("option", { value: "POST", children: "POST" })] })] })] }), draft.endpoint.method === "POST" && (_jsxs("div", { style: { marginTop: 10 }, children: [_jsx("label", { className: "dswt-field-label", children: t("encoding") }), _jsx(SegmentedControl, { style: { width: "100%" }, options: [
                                                    { value: "json", label: t("encodingJson") },
                                                    { value: "form", label: t("encodingForm") },
                                                    { value: "query", label: t("encodingQuery") },
                                                ], value: draft.endpoint.encoding, onChange: (encoding) => onChange({
                                                    endpoint: { ...draft.endpoint, encoding },
                                                }) })] })), draft.endpoint.method === "POST" && draft.endpoint.encoding === "json" ? (_jsxs("div", { style: { marginTop: 10 }, children: [_jsx("label", { className: "dswt-field-label", children: t("requestBodyMode") }), _jsx(SegmentedControl, { style: { width: "100%" }, options: [
                                                    { value: "standard", label: t("bodyModeStandard") },
                                                    { value: "template", label: t("bodyModeTemplate") },
                                                ], value: bodyMode, onChange: (mode) => {
                                                    setBodyMode(mode);
                                                    if (mode === "standard") {
                                                        setBodyJsonError("");
                                                        onValidationErrorChange?.(null);
                                                        onChange({
                                                            request: {
                                                                ...draft.request,
                                                                bodyTemplate: undefined,
                                                                queryField: draft.request?.queryField ?? "q",
                                                            },
                                                        });
                                                    }
                                                    else {
                                                        const defaultTemplate = {
                                                            query: "{{query}}",
                                                            limit: "{{maxResults}}",
                                                        };
                                                        onChange({
                                                            request: {
                                                                ...draft.request,
                                                                bodyTemplate: draft.request?.bodyTemplate ?? defaultTemplate,
                                                            },
                                                        });
                                                        setBodyTemplateText(JSON.stringify(draft.request?.bodyTemplate ?? defaultTemplate, null, 2));
                                                        setBodyJsonError("");
                                                        onValidationErrorChange?.(null);
                                                    }
                                                } }), bodyMode === "standard" ? (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("queryField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.queryField ?? "q", onChange: (e) => onChange({
                                                                    request: { ...draft.request, queryField: e.target.value },
                                                                }), placeholder: "q" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("limitField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.limitField ?? "", onChange: (e) => onChange({
                                                                    request: { ...draft.request, limitField: e.target.value || undefined, queryField: draft.request?.queryField ?? "q" },
                                                                }), placeholder: "limit" })] })] })) : (_jsxs("div", { style: { marginTop: 10 }, children: [_jsx("label", { className: "dswt-field-label", children: t("bodyTemplateLabel") }), _jsx("textarea", { className: "dswt-field-textarea", rows: 5, value: bodyTemplateText, placeholder: '{\n  "query": "{{query}}",\n  "max_results": "{{maxResults}}"\n}', onChange: (e) => {
                                                            const val = e.target.value;
                                                            setBodyTemplateText(val);
                                                            try {
                                                                const parsed = JSON.parse(val);
                                                                setBodyJsonError("");
                                                                onValidationErrorChange?.(null);
                                                                onChange({
                                                                    request: {
                                                                        ...draft.request,
                                                                        bodyTemplate: parsed,
                                                                    },
                                                                });
                                                            }
                                                            catch {
                                                                const err = t("bodyTemplateInvalid");
                                                                setBodyJsonError(err);
                                                                onValidationErrorChange?.(err);
                                                            }
                                                        } }), bodyJsonError ? (_jsx("div", { style: { fontSize: 11, color: stateColor.danger, marginTop: 4 }, children: bodyJsonError })) : (_jsx("div", { style: { fontSize: 11, color: text.tertiary, marginTop: 4 }, children: t("bodyTemplateDesc") }))] }))] })) : draft.endpoint.encoding === "query" ? (_jsxs("div", { style: { marginTop: 10 }, children: [_jsx("label", { className: "dswt-field-label", children: t("paramsMode") }), _jsx(SegmentedControl, { style: { width: "100%" }, options: [
                                                    { value: "standard", label: t("paramsModeStandard") },
                                                    { value: "template", label: t("paramsModeTemplate") },
                                                ], value: paramsMode, onChange: (mode) => {
                                                    setParamsMode(mode);
                                                    if (mode === "standard") {
                                                        onChange({
                                                            request: {
                                                                ...draft.request,
                                                                paramsTemplate: undefined,
                                                                queryField: draft.request?.queryField ?? "q",
                                                            },
                                                        });
                                                    }
                                                    else {
                                                        const defaultParams = {
                                                            q: "{{query}}",
                                                            limit: "{{maxResults}}",
                                                        };
                                                        onChange({
                                                            request: {
                                                                ...draft.request,
                                                                paramsTemplate: draft.request?.paramsTemplate ?? defaultParams,
                                                            },
                                                        });
                                                    }
                                                } }), paramsMode === "standard" ? (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("queryField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.queryField ?? "q", onChange: (e) => onChange({
                                                                    request: { ...draft.request, queryField: e.target.value },
                                                                }), placeholder: "q" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("limitField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.limitField ?? "", onChange: (e) => onChange({
                                                                    request: { ...draft.request, limitField: e.target.value || undefined, queryField: draft.request?.queryField ?? "q" },
                                                                }), placeholder: "limit" })] })] })) : (_jsxs("div", { style: { marginTop: 10 }, children: [_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [Object.entries(draft.request?.paramsTemplate ?? {}).map(([pKey, pVal], idx) => (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "center" }, children: [_jsx("input", { className: "dswt-field-input", value: pKey, placeholder: t("paramKeyPlaceholder"), onChange: (e) => updateParamKey(pKey, e.target.value) }), _jsx("input", { className: "dswt-field-input", value: pVal, placeholder: t("paramValPlaceholder"), onChange: (e) => updateParamValue(pKey, e.target.value) }), _jsx("button", { type: "button", onClick: () => removeParam(pKey), className: "dswt-icon-btn", title: t("deleteLabel") || "Delete", children: _jsx(IconTrashOutline16, { size: 14 }) })] }, idx))), _jsx("button", { type: "button", onClick: addParam, className: "dswt-secondary-btn", children: t("addParam") })] }), _jsxs("div", { style: { fontSize: 11, color: text.tertiary, marginTop: 4 }, children: ["\u652F\u6301 ", "{{query}}", "\u3001", "{{maxResults}}", "\u3001", "{{apiKey}}", " \u5360\u4F4D\u7B26"] })] }))] })) : (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("queryField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.queryField ?? "q", onChange: (e) => onChange({
                                                            request: { ...draft.request, queryField: e.target.value },
                                                        }), placeholder: "q" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("limitField") }), _jsx("input", { className: "dswt-field-input", value: draft.request?.limitField ?? "", onChange: (e) => onChange({
                                                            request: { ...draft.request, limitField: e.target.value || undefined, queryField: draft.request?.queryField ?? "q" },
                                                        }), placeholder: "limit" })] })] })), _jsxs("div", { style: { marginTop: 14, paddingTop: 12, borderTop: `1px solid ${surface.border}` }, children: [_jsx("label", { className: "dswt-field-label", children: t("customHeaders") }), _jsx("div", { style: { fontSize: 11, color: text.tertiary, marginBottom: 8 }, children: t("customHeadersDesc") }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [Object.entries(draft.request?.headers ?? {}).map(([hKey, hVal], idx) => (_jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "center" }, children: [_jsx("input", { className: "dswt-field-input", value: hKey, placeholder: t("headerNamePlaceholder"), onChange: (e) => updateHeaderKey(hKey, e.target.value) }), _jsx("input", { className: "dswt-field-input", value: hVal, placeholder: t("headerValuePlaceholder"), onChange: (e) => updateHeaderValue(hKey, e.target.value) }), _jsx("button", { type: "button", onClick: () => removeHeader(hKey), className: "dswt-icon-btn", title: t("deleteLabel") || "Delete", children: _jsx(IconTrashOutline16, { size: 14 }) })] }, idx))), _jsx("button", { type: "button", onClick: addHeader, className: "dswt-secondary-btn", children: t("addHeader") })] })] })] }), _jsxs("div", { style: { paddingTop: 12, borderTop: `1px solid ${surface.border}` }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: text.secondary, marginBottom: 8 }, children: t("responseMappingSettings") }), _jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("itemsPath") }), _jsx("input", { className: "dswt-field-input", value: draft.response?.itemsPath ?? "results", onChange: (e) => onChange({
                                                            response: { ...draft.response, itemsPath: e.target.value, urlPath: draft.response?.urlPath ?? "url" },
                                                        }), placeholder: "results" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("urlPath") }), _jsx("input", { className: "dswt-field-input", value: draft.response?.urlPath ?? "url", onChange: (e) => onChange({
                                                            response: { ...draft.response, urlPath: e.target.value, itemsPath: draft.response?.itemsPath ?? "results" },
                                                        }), placeholder: "url" })] })] }), _jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }, children: [_jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("titlePath") }), _jsx("input", { className: "dswt-field-input", value: draft.response?.titlePath ?? "", onChange: (e) => onChange({
                                                            response: {
                                                                ...draft.response,
                                                                titlePath: e.target.value || undefined,
                                                                itemsPath: draft.response?.itemsPath ?? "results",
                                                                urlPath: draft.response?.urlPath ?? "url",
                                                            },
                                                        }), placeholder: "title" })] }), _jsxs("div", { children: [_jsx("label", { className: "dswt-field-label", children: t("snippetPath") }), _jsx("input", { className: "dswt-field-input", value: draft.response?.snippetPath ?? "", onChange: (e) => onChange({
                                                            response: {
                                                                ...draft.response,
                                                                snippetPath: e.target.value || undefined,
                                                                itemsPath: draft.response?.itemsPath ?? "results",
                                                                urlPath: draft.response?.urlPath ?? "url",
                                                            },
                                                        }), placeholder: "content \u6216 snippet" })] })] })] })] }))] })] }));
}
