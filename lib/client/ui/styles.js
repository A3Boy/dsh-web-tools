/**
 * dsh-web-tools — unified V6 styles and CSS adoption.
 *
 * All styles inherit DSH `--dsw-alias-*` theme tokens. This module injects a
 * single, stable `<style>` tag into document.head so the client plugin
 * maintains exact V6 pixel specs without polluting JSX with inline styles.
 * @module
 */
const STYLE_ID = "dsh-web-tools-v6-styles";
const CSS = `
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
export function adoptWebToolsStyles() {
    if (typeof document === "undefined")
        return;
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
