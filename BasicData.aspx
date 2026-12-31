<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>

<asp:Content ID="Content2" ContentPlaceHolderID="Head" runat="Server">
    <link href="assets/css/components/booking-patterns.css?v=1.1" rel="stylesheet" />
    <link href="assets/css/components/HallCalendar.css?v=<%Response.Write(Constants.Version); %>&amp;hc=2" rel="stylesheet" />

    <style>
        .checklist-input {
            flex: 1;
            padding: 8px;
            border: 1px solid var(--st-border-strong);
            border-radius: 4px;
        }

        .checklist-button {
            flex: 0.2;
            margin: 8px;
            border: 1px solid var(--st-border-strong);
            border-radius: 4px;
        }
    </style>
    <style>
        .circle {
            display: inline-flex; /* Center content */
            justify-content: center;
            align-items: center;
            width: 25px; /* Set the width and height to make it look circular */
            height: 25px;
            border-radius: 50%; /* Makes a perfect circle */
            background-color: var(--st-primary-fill); /* Background color */
            color: black; /* Text color */
            font-size: 10px; /* Number font size */
            font-weight: bold; /* Make the number bold */
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2); /* Adds a subtle shadow for effect */
        }
    </style>
<style>
/* SMS Template Manager • Metronic/Bootstrap 5 • scoped to #kt_modal_projecttype_messages */
#kt_modal_projecttype_messages {
    --stm-primary: var(--st-primary);
    --stm-primary-light: var(--st-primary-soft);
    --stm-dark: var(--st-ink);
    --stm-muted: var(--st-muted);
    --stm-border: var(--st-border);
    --stm-surface: var(--st-surface-soft);
    --stm-success: var(--st-success);
    font-family: inherit;
    color: var(--stm-dark);
    text-align: right;
}
#kt_modal_projecttype_messages *, #kt_modal_projecttype_messages *::before, #kt_modal_projecttype_messages *::after { box-sizing: border-box; }
#kt_modal_projecttype_messages .stm-dialog { max-width: 1090px; width: calc(100% - 32px); margin-inline: auto; }
#kt_modal_projecttype_messages .stm-text-only-note { background: var(--stm-primary-light); border-color: var(--st-primary-line); }
#kt_modal_projecttype_messages .stm-text-only-note[hidden], #kt_modal_projecttype_messages .stm-settings-card[hidden] { display: none; }
#kt_modal_projecttype_messages .stm-content {
    height: min(820px, calc(100dvh - 48px));
    max-height: calc(100dvh - 48px);
    min-height: 0;
    border: 1px solid var(--st-border-soft);
    border-radius: 20px;
    overflow: hidden;
    background: var(--st-surface);
    box-shadow: 0 24px 80px rgba(18, 36, 73, .20);
    display: flex;
    flex-direction: column;
}
#kt_modal_projecttype_messages button, #kt_modal_projecttype_messages textarea, #kt_modal_projecttype_messages select { font: inherit; }
#kt_modal_projecttype_messages .stm-header {
    border-bottom: 1px solid var(--stm-border);
    padding: 20px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex: 0 0 auto;
    background: var(--st-surface);
}
#kt_modal_projecttype_messages .stm-header-main { display: flex; align-items: center; gap: 13px; min-width: 0; }
#kt_modal_projecttype_messages .stm-brand-icon {
    display: grid; place-items: center; flex: 0 0 48px; width: 48px; height: 48px;
    border-radius: 14px; background: linear-gradient(135deg, var(--st-primary-fill), var(--st-primary-fill)); color: #fff;
    box-shadow: 0 7px 15px rgba(37, 99, 235, .18);
}
#kt_modal_projecttype_messages .stm-brand-icon svg { width: 24px; height: 24px; }
#kt_modal_projecttype_messages .stm-title { margin: 0; font-size: 19px; font-weight: 800; line-height: 1.6; color: var(--stm-dark); }
#kt_modal_projecttype_messages .stm-subtitle { margin: 2px 0 0; font-size: 12px; line-height: 1.75; color: var(--stm-muted); }
#kt_modal_projecttype_messages .stm-icon-button {
    width: 36px; height: 36px; display: grid; place-items: center; flex: 0 0 auto;
    border: 0; border-radius: 10px; background: var(--st-surface-2); color: var(--st-muted); cursor: pointer;
    transition: .15s ease;
}
#kt_modal_projecttype_messages .stm-icon-button:hover { background: var(--st-danger-soft); color: var(--st-danger); }
#kt_modal_projecttype_messages .stm-icon-button svg { width: 19px; height: 19px; }
#kt_modal_projecttype_messages .stm-toolbar {
    background: var(--st-surface); flex: 0 0 auto; min-height: 84px; padding: 13px 24px;
    display: flex; gap: 20px; align-items: center; justify-content: space-between;
    border-bottom: 1px solid var(--stm-border);
}
#kt_modal_projecttype_messages .stm-project-picker { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
#kt_modal_projecttype_messages .stm-project-picker > label { color: var(--st-muted); font-size: 12px; font-weight: 700; white-space: nowrap; }
#kt_modal_projecttype_messages .stm-select-wrap { width: min(280px, 50vw); position: relative; }
#kt_modal_projecttype_messages .stm-select-wrap > svg:first-child { width: 18px; height: 18px; position: absolute; right: 13px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-select-wrap .stm-select-chevron { width: 17px; height: 17px; position: absolute; left: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--st-muted); }
#kt_modal_projecttype_messages #stmProjectSelect {
    width: 100%; height: 44px; padding: 7px 40px 7px 38px;
    border: 1px solid var(--st-border); border-radius: 10px;
    color: var(--stm-dark); font-size: 13px; font-weight: 700;
    background: var(--stm-surface); outline: 0; appearance: none;
    box-shadow: none; cursor: pointer;
}
#kt_modal_projecttype_messages #stmProjectSelect:focus { border-color: var(--st-primary-line); box-shadow: 0 0 0 3px var(--st-ring); }
#kt_modal_projecttype_messages .stm-toolbar-status { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
#kt_modal_projecttype_messages .stm-count-badge { display: inline-flex; gap: 9px; align-items: center; border-radius: 30px; background: var(--st-success-soft); color: var(--st-success); padding: 9px 12px; font-size: 12px; font-weight: 700; white-space: nowrap; }
#kt_modal_projecttype_messages .stm-status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--st-success-fill); }
#kt_modal_projecttype_messages .stm-dirty-label { color: var(--st-warning); font-size: 11px; font-weight: 700; }
#kt_modal_projecttype_messages .stm-body { padding: 0 !important; flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 270px minmax(0, 1fr); overflow: hidden; }
#kt_modal_projecttype_messages .stm-sidebar { background: var(--st-surface-soft); border-left: 1px solid var(--stm-border); display: flex; flex-direction: column; min-height: 0; padding: 20px 13px 16px; }
#kt_modal_projecttype_messages .stm-sidebar-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 0 10px 14px; color: var(--st-ink-2); font-weight: 800; font-size: 12px; }
#kt_modal_projecttype_messages .stm-sidebar-count { background: var(--st-surface-2); color: var(--st-muted); font-size: 10px; border-radius: 6px; padding: 4px 8px; }
#kt_modal_projecttype_messages .stm-message-nav { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 7px; padding: 2px; scrollbar-width: thin; }
#kt_modal_projecttype_messages .stm-nav-item {
    text-align: right; width: 100%; position: relative; display: flex; align-items: center; gap: 10px;
    border: 1px solid transparent; border-radius: 11px; background: transparent; padding: 11px 10px;
    min-height: 57px; color: var(--st-ink-2); cursor: pointer; transition: background .15s, color .15s, border-color .15s;
}
#kt_modal_projecttype_messages .stm-nav-item:hover { background: var(--st-surface-2); }
#kt_modal_projecttype_messages .stm-nav-item.is-selected { background: var(--stm-primary-light); color: var(--st-primary); border-color: var(--st-primary-line); }
#kt_modal_projecttype_messages .stm-nav-item.is-selected::before { content: ""; width: 3px; height: 26px; border-radius: 4px; background: var(--st-primary-fill); position: absolute; right: -2px; top: 50%; transform: translateY(-50%); }
#kt_modal_projecttype_messages .stm-nav-symbol { display: grid; place-items: center; flex: 0 0 36px; height: 36px; border-radius: 10px; background: var(--st-surface-2); color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-nav-symbol svg { width: 18px; height: 18px; }
#kt_modal_projecttype_messages .stm-nav-item.is-selected .stm-nav-symbol { color: var(--st-primary); background: var(--st-primary-soft); }
#kt_modal_projecttype_messages .stm-nav-copy { display: flex; flex-direction: column; min-width: 0; flex: 1; gap: 4px; }
#kt_modal_projecttype_messages .stm-nav-name { font-weight: 800; font-size: 12px; line-height: 1.5; }
#kt_modal_projecttype_messages .stm-nav-state { display: flex; align-items: center; gap: 5px; color: var(--st-muted); font-size: 10px; }
#kt_modal_projecttype_messages .stm-nav-state::before { content: ""; width: 6px; height: 6px; background: var(--st-border-strong); border-radius: 50%; }
#kt_modal_projecttype_messages .stm-nav-item.is-enabled .stm-nav-state { color: var(--st-success); }
#kt_modal_projecttype_messages .stm-nav-item.is-enabled .stm-nav-state::before { background: var(--st-success-fill); }
#kt_modal_projecttype_messages .stm-sidebar-note { display: flex; gap: 8px; color: var(--st-muted); background: var(--st-surface-2); font-size: 10px; line-height: 1.9; padding: 13px; border-radius: 10px; margin-top: 13px; }
#kt_modal_projecttype_messages .stm-sidebar-note svg { flex: 0 0 16px; width: 16px; height: 16px; margin-top: 2px; }
#kt_modal_projecttype_messages .stm-editor { overflow-y: auto; overscroll-behavior: contain; min-width: 0; min-height: 0; padding: 26px 30px 35px; scrollbar-width: thin; }
#kt_modal_projecttype_messages .stm-editor-intro { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 19px; }
#kt_modal_projecttype_messages .stm-eyebrow { color: var(--stm-primary); font-size: 11px; font-weight: 800; }
#kt_modal_projecttype_messages .stm-editor-title { color: var(--stm-dark); font-size: 19px; font-weight: 800; margin: 5px 0 3px; }
#kt_modal_projecttype_messages .stm-editor-description { color: var(--stm-muted); font-size: 11px; margin: 0; line-height: 1.8; }
#kt_modal_projecttype_messages .stm-editor-status { border: 1px solid var(--st-border); border-radius: 20px; padding: 6px 11px; color: var(--st-muted); background: var(--st-surface-soft); font-size: 11px; font-weight: 800; white-space: nowrap; }
#kt_modal_projecttype_messages .stm-editor-status.is-enabled { background: var(--st-success-soft); border-color: var(--st-success-line); color: var(--st-success); }
#kt_modal_projecttype_messages .stm-settings-card, #kt_modal_projecttype_messages .stm-composer-card, #kt_modal_projecttype_messages .stm-preview-card { border: 1px solid var(--stm-border); border-radius: 14px; background: var(--st-surface); margin-bottom: 16px; }
#kt_modal_projecttype_messages .stm-settings-card { padding: 19px 20px; }
#kt_modal_projecttype_messages .stm-setting-line { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
#kt_modal_projecttype_messages .stm-setting-copy, #kt_modal_projecttype_messages .stm-field-heading { display: flex; flex-direction: column; gap: 5px; }
#kt_modal_projecttype_messages .stm-setting-copy strong, #kt_modal_projecttype_messages .stm-field-heading strong { font-size: 13px; font-weight: 800; color: var(--st-ink); }
#kt_modal_projecttype_messages .stm-setting-copy span, #kt_modal_projecttype_messages .stm-field-heading span { font-size: 11px; line-height: 1.8; color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-card-divider { border-top: 1px solid var(--stm-border); margin: 19px 0; }
#kt_modal_projecttype_messages .stm-switch { display: inline-block; width: 46px; height: 26px; position: relative; flex: 0 0 46px; cursor: pointer; }
#kt_modal_projecttype_messages .stm-switch input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
#kt_modal_projecttype_messages .stm-switch-track { background: var(--st-border-strong); border-radius: 50px; position: absolute; inset: 0; pointer-events: none; transition: background .18s; }
#kt_modal_projecttype_messages .stm-switch-track::after { content: ""; position: absolute; width: 20px; height: 20px; border-radius: 50%; top: 3px; left: 3px; background: var(--st-surface); box-shadow: 0 1px 4px #0002; transition: transform .18s; }
#kt_modal_projecttype_messages .stm-switch input:checked + .stm-switch-track { background: var(--st-success-fill); }
#kt_modal_projecttype_messages .stm-switch input:checked + .stm-switch-track::after { transform: translateX(20px); }
#kt_modal_projecttype_messages .stm-switch input:focus-visible + .stm-switch-track { outline: 3px solid var(--st-primary-line); outline-offset: 2px; }
#kt_modal_projecttype_messages .stm-recipient-group { display: flex; justify-content: space-between; align-items: center; gap: 18px; }
#kt_modal_projecttype_messages .stm-recipient-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); min-width: 315px; gap: 8px; }
#kt_modal_projecttype_messages .stm-recipient-option { margin: 0; cursor: pointer; position: relative; }
#kt_modal_projecttype_messages .stm-recipient-option input { position: absolute; width: 100%; height: 100%; inset: 0; opacity: 0; cursor: pointer; }
#kt_modal_projecttype_messages .stm-recipient-option > span { display: flex; align-items: center; justify-content: center; gap: 6px; height: 41px; padding: 7px 12px; border-radius: 9px; color: var(--st-muted); background: var(--st-surface-soft); font-weight: 700; font-size: 12px; border: 1px solid var(--st-border); white-space: nowrap; transition: .15s; }
#kt_modal_projecttype_messages .stm-hours-group[hidden] { display: none; }
#kt_modal_projecttype_messages .stm-hours-group { display: flex; flex-direction: column; gap: 16px; }
#kt_modal_projecttype_messages .stm-hours-input { display: flex; align-items: center; gap: 8px; min-width: 200px; font-size: 12px; font-weight: 700; color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-hours-input input { width: 100px; height: 41px; text-align: center; direction: ltr; }
#kt_modal_projecttype_messages .stm-recipient-option svg { width: 16px; height: 16px; }
#kt_modal_projecttype_messages .stm-recipient-option input:checked + span { color: var(--st-primary); background: var(--st-primary-soft); border-color: var(--st-primary-line); box-shadow: inset 0 0 0 1px var(--st-ring); }
#kt_modal_projecttype_messages .stm-recipient-option input:focus-visible + span { outline: 3px solid var(--st-primary-line); outline-offset: 2px; }
#kt_modal_projecttype_messages .stm-composer-card { padding: 20px; }
#kt_modal_projecttype_messages .stm-composer-head, #kt_modal_projecttype_messages .stm-keyword-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
#kt_modal_projecttype_messages .stm-composer-head label { color: var(--st-ink); font-size: 13px; font-weight: 800; }
#kt_modal_projecttype_messages .stm-char-count, #kt_modal_projecttype_messages .stm-token-selection { color: var(--st-muted); font-size: 11px; white-space: nowrap; }
#kt_modal_projecttype_messages .stm-message-input { resize: vertical; min-height: 143px; width: 100%; margin-top: 11px; border: 1px solid var(--st-border); background: var(--st-surface-soft); border-radius: 10px; padding: 15px; color: var(--st-ink); line-height: 2; font-size: 13px; transition: border-color .15s, box-shadow .15s; }
#kt_modal_projecttype_messages .stm-message-input:focus { outline: 0; border-color: var(--st-primary-line); box-shadow: 0 0 0 3px var(--st-ring); }
#kt_modal_projecttype_messages .stm-message-input::placeholder { color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-keyword-head { margin: 19px 0 11px; }
#kt_modal_projecttype_messages .stm-keyword-head > div { display: flex; flex-direction: column; gap: 5px; }
#kt_modal_projecttype_messages .stm-keyword-head strong { color: var(--st-ink); font-size: 12px; font-weight: 800; }
#kt_modal_projecttype_messages .stm-keyword-head span { color: var(--st-muted); font-size: 10px; line-height: 1.6; }
#kt_modal_projecttype_messages .stm-tokens { display: flex; flex-wrap: wrap; gap: 8px; }
#kt_modal_projecttype_messages .stm-token {
    display: inline-flex; gap: 6px; align-items: center; justify-content: center;
    padding: 7px 10px; min-height: 32px; border-radius: 8px;
    background: var(--st-surface-soft); color: var(--st-muted); border: 1px dashed var(--st-border);
    font-size: 11px; font-weight: 700; cursor: pointer; transition: .16s;
}
#kt_modal_projecttype_messages .stm-token:hover { background: var(--st-primary-soft); border-color: var(--st-primary-line); color: var(--st-primary); }
#kt_modal_projecttype_messages .stm-token.is-active { color: var(--st-primary); border: 1px solid var(--st-primary-line); background: var(--st-primary-soft); }
#kt_modal_projecttype_messages .stm-token-symbol { width: 15px; height: 15px; display: grid; place-items: center; font-weight: 900; font-size: 14px; line-height: 1; }
#kt_modal_projecttype_messages .stm-preview-card { padding: 19px 20px; background: var(--st-surface-soft); border-color: var(--st-border); margin-bottom: 0; }
#kt_modal_projecttype_messages .stm-preview-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
#kt_modal_projecttype_messages .stm-preview-title { display: inline-flex; gap: 8px; align-items: center; color: var(--st-ink); }
#kt_modal_projecttype_messages .stm-preview-title svg { width: 18px; height: 18px; color: var(--st-primary); }
#kt_modal_projecttype_messages .stm-preview-title strong { font-size: 12px; font-weight: 800; }
#kt_modal_projecttype_messages .stm-preview-header > span { color: var(--st-muted); font-size: 10px; }
#kt_modal_projecttype_messages .stm-sms-bubble { font-size: 12px; color: var(--st-ink); white-space: pre-wrap; overflow-wrap: anywhere; background: var(--st-surface); line-height: 2.1; padding: 15px 17px; border-radius: 13px 13px 4px 13px; border: 1px solid var(--st-border); box-shadow: 0 5px 12px rgba(40,73,121,.04); min-height: 65px; }
#kt_modal_projecttype_messages .stm-sms-bubble.is-empty { color: var(--st-muted); }
#kt_modal_projecttype_messages .stm-preview-footnote { color: var(--st-muted); font-size: 10px; line-height: 1.8; margin: 10px 0 0; }
#kt_modal_projecttype_messages .stm-footer { flex: 0 0 auto; padding: 14px 24px; display: flex; justify-content: space-between; gap: 12px; align-items: center; border-top: 1px solid var(--stm-border); background: var(--st-surface); }
#kt_modal_projecttype_messages .stm-footer-note { font-size: 11px; color: var(--st-muted); line-height: 1.7; }
#kt_modal_projecttype_messages .stm-footer-actions { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; }
#kt_modal_projecttype_messages .stm-btn-cancel, #kt_modal_projecttype_messages .stm-btn-save { border-radius: 10px; min-height: 42px; padding: 9px 17px; font-size: 12px; font-weight: 800; border: 1px solid transparent; display: inline-flex; align-items: center; justify-content: center; gap: 8px; line-height: 1.4; }
#kt_modal_projecttype_messages .stm-btn-cancel { color: var(--st-muted); background: var(--st-surface-2); }
#kt_modal_projecttype_messages .stm-btn-cancel:hover { background: var(--st-surface-2); color: var(--st-ink-2); }
#kt_modal_projecttype_messages .stm-btn-save { color: #fff; background: var(--st-primary-fill); box-shadow: 0 5px 14px rgba(37,99,235,.22); }
#kt_modal_projecttype_messages .stm-btn-save:hover { color: #fff; background: var(--st-primary-fill-hover); }
#kt_modal_projecttype_messages .stm-btn-save:disabled { opacity: .65; cursor: progress; box-shadow: none; }
#kt_modal_projecttype_messages .stm-btn-save svg { width: 16px; height: 16px; }
#kt_modal_projecttype_messages .stm-content.is-loading .stm-body { opacity: .5; pointer-events: none; }
#kt_modal_projecttype_messages .stm-content.is-loading select { pointer-events: none; }
@media (max-width: 991.98px) {
    #kt_modal_projecttype_messages .stm-dialog { max-width: calc(100% - 24px); width: calc(100% - 24px); }
    #kt_modal_projecttype_messages .stm-body { grid-template-columns: 230px minmax(0, 1fr); }
    #kt_modal_projecttype_messages .stm-editor { padding: 22px 20px 30px; }
    #kt_modal_projecttype_messages .stm-recipient-group { flex-direction: column; align-items: stretch; }
    #kt_modal_projecttype_messages .stm-recipient-options { min-width: 0; }
}
@media (max-width: 767.98px) {
    #kt_modal_projecttype_messages .stm-dialog.modal-dialog {
        width: calc(100% - 12px) !important; max-width: calc(100% - 12px) !important;
        height: calc(100vh - 12px); height: calc(100dvh - 12px);
        margin: 6px auto !important; min-height: 0 !important; align-items: flex-start !important;
    }
    #kt_modal_projecttype_messages .stm-content {
        height: calc(100vh - 12px); height: calc(100dvh - 12px);
        max-height: calc(100vh - 12px); max-height: calc(100dvh - 12px);
        border-radius: 13px;
    }
    #kt_modal_projecttype_messages .stm-header { padding: 12px 14px; }
    #kt_modal_projecttype_messages .stm-brand-icon { flex-basis: 39px; width: 39px; height: 39px; border-radius: 11px; }
    #kt_modal_projecttype_messages .stm-brand-icon svg { width: 20px; height: 20px; }
    #kt_modal_projecttype_messages .stm-title { font-size: 14px; }
    #kt_modal_projecttype_messages .stm-subtitle { font-size: 10px; line-height: 1.5; }
    #kt_modal_projecttype_messages .stm-toolbar { min-height: auto; padding: 10px 13px; gap: 8px; flex-wrap: wrap; }
    #kt_modal_projecttype_messages .stm-project-picker { flex: 1 1 200px; justify-content: space-between; gap: 8px; }
    #kt_modal_projecttype_messages .stm-select-wrap { flex: 1 1 135px; width: auto; max-width: 250px; }
    #kt_modal_projecttype_messages #stmProjectSelect { height: 38px; font-size: 12px; }
    #kt_modal_projecttype_messages .stm-count-badge { padding: 6px 9px; font-size: 10px; }
    #kt_modal_projecttype_messages .stm-toolbar-status { gap: 6px; }
    #kt_modal_projecttype_messages .stm-body {
        display: flex; flex-direction: column; min-height: 0;
        overflow-y: auto !important; overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch;
    }
    #kt_modal_projecttype_messages .stm-sidebar { padding: 11px 12px 8px; flex: 0 0 auto; border-left: 0; border-bottom: 1px solid var(--stm-border); display: block; min-height: 0; }
    #kt_modal_projecttype_messages .stm-sidebar-head { padding: 0 2px 8px; font-size: 11px; }
    #kt_modal_projecttype_messages .stm-sidebar-note { display: none; }
    #kt_modal_projecttype_messages .stm-message-nav { overflow-x: auto; overflow-y: hidden; display: flex; flex-direction: row; gap: 7px; padding: 2px 0 7px; scrollbar-width: thin; }
    #kt_modal_projecttype_messages .stm-nav-item { flex: 0 0 auto; min-width: 133px; max-width: 208px; min-height: 48px; padding: 7px 9px; border-radius: 9px; }
    #kt_modal_projecttype_messages .stm-nav-symbol { flex-basis: 29px; height: 29px; border-radius: 8px; }
    #kt_modal_projecttype_messages .stm-nav-symbol svg { width: 15px; height: 15px; }
    #kt_modal_projecttype_messages .stm-nav-name { font-size: 10px; }
    #kt_modal_projecttype_messages .stm-nav-state { font-size: 9px; }
    #kt_modal_projecttype_messages .stm-editor { padding: 15px 13px 22px; overflow: visible; flex: 0 0 auto; }
    #kt_modal_projecttype_messages .stm-editor-intro { margin-bottom: 11px; }
    #kt_modal_projecttype_messages .stm-editor-title { font-size: 16px; margin-top: 3px; }
    #kt_modal_projecttype_messages .stm-settings-card, #kt_modal_projecttype_messages .stm-composer-card, #kt_modal_projecttype_messages .stm-preview-card { margin-bottom: 12px; }
    #kt_modal_projecttype_messages .stm-settings-card, #kt_modal_projecttype_messages .stm-composer-card, #kt_modal_projecttype_messages .stm-preview-card { padding: 15px 13px; }
    #kt_modal_projecttype_messages .stm-setting-copy strong, #kt_modal_projecttype_messages .stm-field-heading strong { font-size: 12px; }
    #kt_modal_projecttype_messages .stm-setting-copy span, #kt_modal_projecttype_messages .stm-field-heading span { font-size: 10px; }
    #kt_modal_projecttype_messages .stm-card-divider { margin: 14px 0; }
    #kt_modal_projecttype_messages .stm-recipient-group { gap: 12px; }
    #kt_modal_projecttype_messages .stm-recipient-option > span { height: 39px; font-size: 11px; padding: 7px 5px; }
    #kt_modal_projecttype_messages .stm-message-input { font-size: 16px; min-height: 126px; padding: 12px; } /* iOS: prevent zoom */
    #kt_modal_projecttype_messages .stm-footer { padding: 10px 12px; gap: 7px; }
    #kt_modal_projecttype_messages .stm-footer-note { font-size: 10px; }
    #kt_modal_projecttype_messages .stm-btn-cancel, #kt_modal_projecttype_messages .stm-btn-save { min-height: 41px; padding: 9px 13px; font-size: 11px; }
}
@media (max-width: 410px) {
    #kt_modal_projecttype_messages .stm-header { padding: 10px 11px; }
    #kt_modal_projecttype_messages .stm-brand-icon { display: none; }
    #kt_modal_projecttype_messages .stm-toolbar-status { width: 100%; }
    #kt_modal_projecttype_messages .stm-footer-note { display: none; }
    #kt_modal_projecttype_messages .stm-footer-actions { width: 100%; display: grid; grid-template-columns: 1fr 1.4fr; }
    #kt_modal_projecttype_messages .stm-editor-status { padding: 5px 7px; font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
    #kt_modal_projecttype_messages .stm-switch-track, #kt_modal_projecttype_messages .stm-switch-track::after,
    #kt_modal_projecttype_messages .stm-nav-item, #kt_modal_projecttype_messages .stm-token { transition: none; }
}

</style>
    <link href="assets/css/studio-v3/basicdata-v3.css?v=<%Response.Write(Constants.Version); %>" rel="stylesheet" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content1" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <!-- BasicData V3 — independent redesign; legacy IDs and API methods preserved -->
    <div id="kt_content_container" class="container-fluid bdv3-shell" dir="rtl">
        <main id="bdv3-root" class="bdv3-app">
            <div class="bdv3-topbar">
                <div class="bdv3-heading">
                    <span class="bdv3-title-icon" aria-hidden="true"><span class="st-i st-i-grid" aria-hidden="true"></span></span>
                    <div>
                        <p class="st-crumb">مدیریت سامانه / اطلاعات پایه</p>
                        <h1 class="bdv3-title">مدیریت اطلاعات پایه</h1>
                        <p class="bdv3-subtitle">مدیریت تنظیمات، وضعیت‌ها، سالن‌ها و داده‌های مرجع آتلیه</p>
                    </div>
                </div>
                <button type="button" id="bdv3AddButton" class="btn bdv3-btn-primary open-modal-btn" onclick="ResetFeilds()" data-bs-toggle="modal" data-bs-target="#kt_modal_add_customer" data-help-target="bd-add">
                    <span class="st-i st-i-plus" aria-hidden="true"></span> افزودن اطلاعات
                </button>
            </div>
            <div id="mbp-demo-switch" hidden="hidden"></div>
            <section id="mbp-toolbar" hidden="hidden" aria-label="تنظیمات نوبت‌دهی سایت"></section>
            <section class="bdv3-panel bdv3-filter-panel" aria-label="فیلتر اطلاعات پایه">
                <div class="bdv3-panel-title">
                    <div class="bdv3-panel-heading"><span class="bdv3-panel-icon" aria-hidden="true"><span class="st-i st-i-search" aria-hidden="true"></span></span><div><strong>جستجو و فیلتر</strong><small>نوع اطلاعات را انتخاب کنید تا عملیات مخصوص همان نوع نمایش داده شود.</small></div></div>
                </div>
                <div class="bdv3-filter-grid">
                    <div class="bdv3-field bdv3-type-field">
                        <label for="filter_typeId">نوع اطلاعات پایه</label>
                        <select onchange="refreshData()" id="filter_typeId" class="form-select" data-help-target="bd-type-filter"></select>
                    </div>
                    <div class="bdv3-field bdv3-search-field">
                        <label for="filterInput">جستجو در عنوان</label>
                        <input type="search" oninput="bdv3QueueSearch()" id="filterInput" class="form-control" placeholder="عنوان اطلاعات موردنظر را وارد کنید…" autocomplete="off"  data-help-target="bd-search"/>
                    </div>
                    <div class="bdv3-field bdv3-tag-filter">
                        <label for="filter_tagGroupId">گروه تگ</label>
                        <select onchange="loadTableDataBasicData()" id="filter_tagGroupId" class="form-select d-none" data-help-target="bd-taggroup"></select>
                    </div>
                </div>
                <div class="bdv3-type-hint" id="bdv3-type-hint" role="note"><span class="st-i st-i-info" aria-hidden="true"></span><span id="bdv3-type-hint-text">برای مشاهده اطلاعات و عملیات وابسته، نوع اطلاعات پایه را مشخص کنید.</span></div>
            </section>
            <section class="bdv3-panel bdv3-list-panel" aria-label="فهرست اطلاعات پایه">
                <div class="bdv3-list-header">
                    <div class="bdv3-panel-heading"><span class="bdv3-panel-icon" aria-hidden="true"><span class="st-i st-i-list" aria-hidden="true"></span></span><div><strong>فهرست اطلاعات</strong><small id="bdv3-list-subtitle">برای ویرایش یا مشاهده عملیات تخصصی هر ردیف از بخش عملیات استفاده کنید.</small></div></div>
                    <span class="bdv3-count-chip"><strong id="bdv3-count-visual">۰</strong> رکورد</span>
                </div>
                <div class="bdv3-table-scroll" tabindex="0" role="region" aria-label="جدول قابل پیمایش" >
                    <table class="table bdv3-table" aria-label="فهرست اطلاعات پایه">
                        <thead><tr><th scope="col">عنوان</th><th scope="col">اولویت نمایش</th><th scope="col">وضعیت</th><th scope="col">عملیات</th></tr></thead>
                        <tbody id="dt_BasicData"></tbody>
                    </table>
                </div>
                <div id="bdv3-mobile-list" class="bdv3-mobile-list" aria-label="فهرست کارت‌های اطلاعات پایه"></div>
                <div id="bdv3-empty" class="bdv3-empty" hidden="hidden" data-help-target="bd-empty"><span class="bdv3-empty-icon" aria-hidden="true"><span class="st-i st-i-box" aria-hidden="true"></span></span><strong>موردی برای نمایش وجود ندارد</strong><p>برای این نوع اطلاعات پایه هنوز موردی ثبت نشده است یا نتیجه‌ای با جستجوی شما مطابقت ندارد.</p></div>
                <div class="bdv3-pagination">
                    <button type="button" id="prevPageBtn" class="btn bdv3-page-button">صفحه قبل</button>
                    <span class="bdv3-page-label">صفحه <strong id="pageIndex">1</strong></span>
                    <span class="bdv3-total-label">تعداد کل: <strong id="countAllTable">0</strong></span>
                    <div class="bdv3-pagesize"><label for="s_pageSize">نمایش</label><select data-control="select" class="form-select" id="s_pageSize" onchange="refreshData()" data-help-target="bd-page-size"><%Response.Write(PublicMethod.Pagination()); %></select></div>
                    <button type="button" id="nextPageBtn" class="btn bdv3-page-button">صفحه بعد</button>
                </div>
            </section>
        </main>
    </div>
    <div class="modal fade" id="kt_modal_add_customer" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered mw-650px">
            <div class="modal-content">
                <div class="modal-header" id="kt_modal_add_customer_header">
                    <h2 class="fw-bolder" id="model_basicDataHeader">افزودن اطلاعات</h2>
                    <div id="btn_close" class="btn btn-icon btn-sm btn-active-icon-primary">
                        <span class="svg-icon svg-icon-1">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                            </svg>
                        </span>
                        <!--end::Svg Icon-->
                    </div>
                    <!--end::Close-->
                </div>
                <div class="modal-body py-10 px-lg-17">
                    <!--begin::Scroll-->
                    <div id="bdv3-modal-context" class="bdv3-modal-context" role="note">نوع اطلاعات را انتخاب کنید تا تنظیمات مربوط به آن نمایش داده شود.</div>
                    <div class="scroll-y me-n7 pe-7" id="kt_modal_add_customer_scroll" data-kt-scroll="true" data-kt-scroll-activate="{default: false, lg: true}" data-kt-scroll-max-height="auto" data-kt-scroll-dependencies="#kt_modal_add_customer_header" data-kt-scroll-wrappers="#kt_modal_add_customer_scroll" data-kt-scroll-offset="300px">
                        <div class="d-flex flex-column mb-7 fv-row">
                            <div id="div_typeData">
                                <label class="fs-6 fw-bold mb-2">
                                    <span class="required">انتخاب نوع</span>
                                </label>
                                <select id="d_Typeid">
                                </select>
                            </div>
                        </div>
                        <div id="div_tagSelectRadio" class="color-picker-container" hidden="hidden" style="display: flex; gap: 20px; align-items: center;">
                            <div>
                                <input type="radio" id="tagSelectRadioForProject" name="tagGroup" value="1" checked="checked">
                                <label for="tagSelectRadioForProject" class="label">گروه تگ برای پروژه</label>
                            </div>
                            <div>
                                <input type="radio" id="tagSelectRadioForFamily" name="tagGroup" value="2">
                                <label for="tagSelectRadioForFamily" class="label">گروه تگ برای خانواده</label>
                            </div>


                        </div>
                        <div class="fv-row mb-7">
                            <label class="required fs-6 fw-bold mb-2">عنوان</label>
                            <input type="text" id="d_title" class="form-control form-control-solid" placeholder="" name="name" />
                        </div>
                        <div class="fv-row mb-7">
                            <div class="d-flex flex-stack">
                                <label class="form-check form-switch form-check-custom form-check-solid">
                                    <input id="d_active" class="form-check-input" name="billing" type="checkbox" value="1" checked="checked" />
                                    <span class="form-check-label fw-bold text-muted">وضعیت</span>
                                </label>
                            </div>
                        </div>
                        <div class="fv-row mb-7">
                            <div class="d-flex flex-stack d-none" id="div_customer_agreement">
                                <label class="form-check form-switch form-check-custom form-check-solid">
                                    <input id="d_customer_agreement" class="form-check-input" type="checkbox" value="0" />
                                    <span class="form-check-label fw-bold text-muted">تأیید مشتری</span>
                                </label>
                            </div>
                        </div>
                        <div class="fv-row mb-7" id="div_priority">
                            <label class="required fs-6 fw-bold mb-2">اولویت نمایش</label>
                            <input type="text" id="d_pariority" class="form-control form-control-solid" placeholder="اولویت" />
                        </div>
                        <select id="cmbProjectStatusSteps" class="d-none">
                            <option value="0">-</option>
                            <option value="1">آماده برای طراحی یا تدوین</option>
                            <option value="4">آماده برای آلبوم</option>
                            <option value="2">اتمام پروژه و موفق</option>
                            <option value="3">اتمام پروژه و ناموفق</option>
                        </select>

                        <div id="divColorPicker" class="color-picker-container" hidden="hidden">
                            <label for="colorPicker" class="label">انتخاب رنگ</label>
                            <input type="color" id="colorPicker">
                        </div>

                        <div class="fv-row mb-7" id="div_hall_location" hidden="hidden">
                            <label class="required fs-6 fw-bold mb-2">لوکیشن</label>
                            <select id="d_hall_location" class="form-select form-select-solid">
                            </select>
                        </div>

                        <div class="fv-row mb-7" id="div_hall_projecttype" hidden="hidden">
                            <label class="fs-6 fw-bold mb-2">نوع پروژه پیش‌فرض</label>
                            <select id="d_hall_projecttype" class="form-select form-select-solid">
                            </select>
                        </div>

                        <div id="div_tagColorPicker" class="color-picker-container" hidden="hidden">
                            <label for="tagColorPicker" class="label">انتخاب رنگ گروه تگ</label>
                            <input type="color" id="tagColorPicker">
                        </div>

                        <div class="fv-row mb-7" id="div_tagGroupForTag" style="display: none;">
                            <label class="required fs-6 fw-bold mb-2">گروه تگ</label>
                            <select id="d_tagGroupId" class="form-select form-select-solid">
                            </select>
                        </div>

                        <div class="fv-row mb-15" id="div_defaultsms">
                            <label id="descTitle" class="fs-6 fw-bold mb-2">متن پیش فرض</label>
                            <textarea type="text" id="d_defaultsms" class="form-control form-control-solid" placeholder="" name="description"></textarea>
                            <label class="fs-6 fw-bold mb-2" id="d_KeywordSMS"></label>
                        </div>
                        <div class="fv-row mb-7" id="div_Show_SendFor_Men_Or_Women">
                            <div class="col-md-6 fv-row">
                                <div class="d-flex flex-stack" style="margin: 3px">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="d_SendForMen" class="form-check-input" type="checkbox" />
                                        <span class="form-check-label fw-bold text-dark">ارسال به آقا</span>
                                    </label>
                                </div>
                            </div>
                            <div class="col-md-6 fv-row">
                                <div class="d-flex flex-stack" style="margin: 3px">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="d_SendForWomen" class="form-check-input" type="checkbox" />
                                        <span class="form-check-label fw-bold text-dark">ارسال به خانم</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="fv-row mb-7" id="div_DurationForSend">
                            <label class="fs-6 fw-bold mb-2" id="d_lbl_DusrationForSend" for="d_DurationForSend"></label>
                            <input type="number" id="d_DurationForSend" min="0" step="1" inputmode="numeric" class="form-control form-control-solid" placeholder="مدت زمان" aria-describedby="d_DurationHint" />
                            <div class="form-text" id="d_DurationHint" hidden="hidden"></div>
                        </div>
                        <div class="fv-row mb-15" id="div_DescForUser">
                            <label class="fs-6 fw-bold mb-2">توضیحات برای کاربر</label>
                            <textarea id="d_DescForUser" class="form-control form-control-solid" placeholder="" name="description" disabled></textarea>
                        </div>
                    </div>
                </div>
                <div class="modal-footer flex-center">
                    <button type="button" id="btn_submitdata" class="btn btn-primary">
                        <span class="indicator-label">ثبت اطلاعات</span>
                    </button>
                    <button type="reset" id="btncancel" class="btn btn-light me-3">انصراف</button>

                </div>
            </div>
        </div>
    </div>

    <!-- Modal Structure -->
    <div class="modal fade" id="kt_modal_check_list" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered mw-650px">
            <div class="modal-content">
                <div class="modal-header" id="kt_modal_check_list_header">
                    <h2 class="fw-bolder" id="model_CheckListDataHeader"></h2>
                    <div onclick="closeModalCheckList();" class="btn btn-icon btn-sm btn-active-icon-primary">
                        <span class="svg-icon svg-icon-1">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                            </svg>
                        </span>
                        <!--end::Svg Icon-->
                    </div>
                    <!--end::Close-->
                </div>
                <div class="modal-body py-10 px-lg-17">
                    <h3>افزودن موارد چک‌لیست</h3>
                    <div id="checklistItemsContainer">
                        <div class="row">
                            <input type="text" class="checklist-input" placeholder="عنوان" />
                            <input type="text" class="checklist-input" placeholder="اولویت" />
                        </div>
                    </div>
                    <button class="btn btn-add" onclick="addChecklistRow()">➕ افزودن</button>

                </div>
                <div class="modal-footer flex-center">
                    <button onclick="saveChecklist();" class="btn btn-primary">
                        <span class="indicator-label">ثبت اطلاعات</span>
                    </button>
                    <button type="button" onclick="closeModalCheckList();" class="btn btn-light me-3">انصراف</button>
                </div>
            </div>
        </div>
    </div>


    <!-- Modal Message -->
    <div class="modal fade" id="kt_modal_message" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered mw-650px">
            <div class="modal-content">
                <div class="modal-header" id="kt_modal_message_header">
                    <h2 class="fw-bolder" id="modal_message_data_header">ارسال پیامک به مشتری</h2>
                    <div onclick="closeModalMessage();" class="btn btn-icon btn-sm btn-active-icon-primary">
                        <span class="svg-icon svg-icon-1">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                            </svg>
                        </span>
                        <!--end::Svg Icon-->
                    </div>
                    <!--end::Close-->
                </div>
                <div class="modal-body py-10 px-lg-17">
                    <div class="fv-row mb-15">
                        <div class="d-flex flex-stack">
                            <label class="form-check form-switch form-check-custom form-check-solid">
                                <input id="message_active" class="form-check-input" type="checkbox" />
                                <span class="form-check-label fw-bold text-muted">ارسال پیامک فعال شود؟</span>
                            </label>
                        </div>
                        <label class="fs-6 fw-bold mb-2">متن پیش فرض</label>
                        <textarea type="text" id="txt_message" class="form-control form-control-solid" placeholder="" name="description"></textarea>
                        <label class="fs-6 fw-bold mb-2" id="lbl_message_keyword"></label>
                        <%--<select id="cmb_select_personel"></select>--%>
                        <div class="fv-row mb-7">
                            <div class="col-md-6 fv-row">
                                <div class="d-flex flex-stack" style="margin: 3px">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="chkFather" class="form-check-input" type="checkbox" />
                                        <span class="form-check-label fw-bold text-dark">ارسال به آقا</span>
                                    </label>
                                </div>
                            </div>
                            <div class="col-md-6 fv-row">
                                <div class="d-flex flex-stack" style="margin: 3px">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="chkMother" class="form-check-input" type="checkbox" />
                                        <span class="form-check-label fw-bold text-dark">ارسال به خانم</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer flex-center">
                    <button onclick="saveNotificationTemplate();" class="btn btn-primary">
                        <span class="indicator-label">ثبت اطلاعات</span>
                    </button>
                    <button type="button" onclick="closeModalMessage();" class="btn btn-light me-3">انصراف</button>
                </div>
            </div>
        </div>
    </div>
    <%--مدال قوانین--%>
    <div class="modal fade" id="kt_modal_rules" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <!-- Modal Header -->
                <div class="modal-header bg-light border-bottom-0">
                    <h5 class="modal-title font-weight-bold">تعریف قوانین پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>

                <!-- Modal Body -->
                <div class="modal-body px-4">
                    <!-- SMS Notification Section -->
                    <div class="mb-4">
                        <label for="smsTemplate" class="form-label text-muted" style="font-size: 1rem;">
                            متن پیامک اطلاع‌رسانی <span class="text-danger">*</span>
                        </label>
                        <textarea
                            id="smsTemplate"
                            class="form-control shadow-sm"
                            rows="3"
                            placeholder="لطفاً متن پیامک را وارد کنید. مثال: پروژه {نوع پروژه} در تاریخ {تاریخ پروژه} ثبت شد."
                            style="font-size: 0.9rem; border-radius: 6px;"></textarea>
                        <small class="text-muted d-block mt-2">کلیدواژه‌های موجود: 
            <span class="badge bg-secondary">{نوع پروژه}</span>
                            <span class="badge bg-secondary">{تاریخ پروژه}</span>
                            <span class="badge bg-secondary">{لینک قوانین}</span>
                            <span class="badge bg-secondary">{عنوان خانواده}</span>
                        </small>
                    </div>

                    <!-- Rules Section -->
                    <div class="mb-4">
                        <label for="txt_desc" class="form-label text-muted" style="font-size: 1rem;">
                            متن کامل قوانین نوع پروژه <span class="text-danger">*</span>
                        </label>
                        <textarea
                            id="txt_desc"
                            class="form-control shadow-sm"
                            rows="6"
                            placeholder="قوانین خاص این پروژه را در این قسمت وارد کنید."
                            style="font-size: 0.9rem; border-radius: 6px; padding: 10px;"></textarea>
                    </div>
                </div>

                <!-- Modal Footer -->
                <div class="modal-footer bg-light d-flex justify-content-between border-top-0 px-4">
                    <button onclick="saveRules(this);" type="button" class="btn btn-primary py-2 px-4 rounded-pill">
                        ذخیره قوانین
                    </button>
                    <button type="button" class="btn btn-outline-secondary py-2 px-4 rounded-pill" data-bs-dismiss="modal">
                        لغو
                    </button>

                </div>
            </div>
        </div>
    </div>

    <div class="modal fade stm-modal" id="kt_modal_projecttype_messages" tabindex="-1"
        aria-labelledby="stmModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable stm-dialog">
            <div class="modal-content stm-content" dir="rtl">

                <div class="modal-header stm-header">
                    <div class="stm-header-main">
                        <div class="stm-brand-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="3" y="5" width="18" height="14" rx="3" />
                                <path d="M4 7.5 12 13l8-5.5" />
                                <path d="M16 3.5h4M18 1.5v4" />
                            </svg>
                        </div>
                        <div>
                            <h2 id="stmModalTitle" class="stm-title">تنظیمات پیامک نوبت‌دهی</h2>
                            <p class="stm-subtitle">متن و گیرندگان هر پیامک را برای هر نوع پروژه مشخص کنید</p>
                        </div>
                    </div>
                    <button type="button" class="stm-icon-button" data-bs-dismiss="modal" aria-label="بستن">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                            <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                <div class="stm-toolbar">
                    <div class="stm-project-picker">
                        <label for="stmProjectSelect">نوع پروژه</label>
                        <div class="stm-select-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M4 6h16v14H4zM8 6V4h8v2M4 10h16" />
                            </svg>
                            <select id="stmProjectSelect" class="form-select" aria-label="انتخاب نوع پروژه"></select>
                            <svg class="stm-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="m7 10 5 5 5-5" />
                            </svg>
                        </div>
                    </div>
                    <div class="stm-toolbar-status" aria-live="polite">
                        <span class="stm-count-badge"><span class="stm-status-dot"></span><span id="stmEnabledCount">۰ از ۴ پیامک فعال</span></span>
                        <span class="stm-dirty-label" id="stmDirtyLabel"></span>
                    </div>
                </div>

                <div class="modal-body stm-body">
                    <aside class="stm-sidebar" aria-label="فهرست انواع پیامک">
                        <div class="stm-sidebar-head">
                            <span>پیامک‌های اطلاع‌رسانی</span>
                            <span class="stm-sidebar-count">۶ مورد</span>
                        </div>
                        <nav id="stmMessageNav" class="stm-message-nav" aria-label="انتخاب پیامک"></nav>
                        <div class="stm-sidebar-note">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 11v5M12 7.5h.01" />
                            </svg>
                            <span>تنظیمات هر پروژه مستقل است. می‌توانید متن پیامک غیرفعال را هم ویرایش کنید.</span>
                        </div>
                    </aside>

                    <section class="stm-editor" aria-labelledby="stmMessageTitle">
                        <div class="stm-editor-intro">
                            <div>
                                <span class="stm-eyebrow">ویرایش پیامک</span>
                                <h3 id="stmMessageTitle" class="stm-editor-title">یادآوری نوبت</h3>
                                <p id="stmMessageDescription" class="stm-editor-description">تنظیم متن و گیرندگان پیامک</p>
                            </div>
                            <span id="stmEditorStatus" class="stm-editor-status">غیرفعال</span>
                        </div>

                        <div id="stmTextOnlyNote" class="stm-settings-card stm-text-only-note" hidden>
                            <div class="stm-setting-copy">
                                <strong>متن پیش‌فرض پنجره پرداخت بیعانه</strong>
                                <span id="stmTextOnlyHint">این متن به‌عنوان متن پیش‌فرض در پنجره پرداخت بیعانه قرار می‌گیرد. فعال/غیرفعال ندارد و گیرنده در همان پنجره انتخاب می‌شود.</span>
                            </div>
                        </div>

                        <div id="stmSettingsCard" class="stm-settings-card">
                            <div class="stm-setting-line">
                                <div class="stm-setting-copy">
                                    <strong>ارسال این پیامک</strong>
                                    <span>در صورت فعال بودن، هنگام وقوع رویداد ارسال شود.</span>
                                </div>
                                <label class="stm-switch" for="stmEnabled" title="فعال یا غیرفعال کردن پیامک">
                                    <input id="stmEnabled" type="checkbox" role="switch" aria-label="فعال بودن ارسال پیامک" />
                                    <span class="stm-switch-track" aria-hidden="true"></span>
                                </label>
                            </div>
                            <div class="stm-card-divider"></div>
                            <div class="stm-recipient-group">
                                <div class="stm-field-heading">
                                    <strong>گیرندگان پیامک</strong>
                                    <span>پیامک برای چه کسی ارسال شود؟</span>
                                </div>
                                <div class="stm-recipient-options" role="radiogroup" aria-label="گیرندگان پیامک">
                                    <label class="stm-recipient-option">
                                        <input type="radio" name="stmRecipient" value="both" checked><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M2.5 19v-1a5.5 5.5 0 0 1 11 0v1M14 14.3a4.5 4.5 0 0 1 7 3.7v1" /></svg>
                                            هر دو</span></label>
                                    <label class="stm-recipient-option">
                                        <input type="radio" name="stmRecipient" value="female"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4" /><path d="M12 12v8m-4-4h8" /></svg>
                                            خانم</span></label>
                                    <label class="stm-recipient-option">
                                        <input type="radio" name="stmRecipient" value="male"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="14" r="4" /><path d="m13 11 7-7m-5 0h5v5" /></svg>
                                            آقا</span></label>
                                </div>
                            </div>
                            <div id="stmHoursGroup" class="stm-hours-group" hidden>
                                <div class="stm-card-divider"></div>
                                <div class="stm-recipient-group">
                                    <div class="stm-field-heading">
                                        <label for="stmSendHours"><strong>زمان ارسال یادآوری</strong></label>
                                        <span>چند ساعت قبل از نوبت پیامک ارسال شود؟ (۰ = همزمان با شروع نوبت)</span>
                                    </div>
                                    <div class="stm-hours-input">
                                        <input id="stmSendHours" type="number" min="0" max="720" step="1" inputmode="numeric" class="form-control" aria-describedby="stmSendHoursUnit" />
                                        <span id="stmSendHoursUnit">ساعت زودتر</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="stm-composer-card">
                            <div class="stm-composer-head">
                                <label for="stmMessageText">متن پیامک</label>
                                <span id="stmCharCount" class="stm-char-count">۰ کاراکتر</span>
                            </div>
                            <textarea id="stmMessageText" class="stm-message-input" rows="5" dir="rtl"
                                placeholder="متن پیامک را بنویسید و با کلیدواژه‌ها شخصی‌سازی کنید..."></textarea>
                            <div class="stm-keyword-head">
                                <div>
                                    <strong>کلیدواژه‌های هوشمند</strong>
                                    <span>برای افزودن یا حذف، روی هر کلیدواژه بزنید.</span>
                                </div>
                                <span class="stm-token-selection" id="stmTokenSelection">۰ انتخاب‌شده</span>
                            </div>
                            <div class="stm-tokens" id="stmKeywordList" role="group" aria-label="کلیدواژه‌های مجاز این پیامک"></div>
                        </div>

                        <div class="stm-preview-card">
                            <div class="stm-preview-header">
                                <div class="stm-preview-title">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <rect x="6" y="2" width="12" height="20" rx="3" />
                                        <path d="M10 18h4" />
                                    </svg>
                                    <strong>پیش‌نمایش پیامک</strong>
                                </div>
                                <span>با اطلاعات نمونه</span>
                            </div>
                            <div class="stm-sms-bubble" id="stmPreview" dir="rtl">متن پیامک در این قسمت نمایش داده می‌شود.</div>
                            <p class="stm-preview-footnote">نمایش نمونه است؛ اطلاعات واقعی هنگام ارسال جایگزین کلیدواژه‌ها می‌شود.</p>
                        </div>
                    </section>
                </div>

                <div class="modal-footer stm-footer">
                    <span class="stm-footer-note" id="stmFooterNote" role="status" aria-live="polite">تنظیمات مربوط به پروژه انتخاب‌شده است.</span>
                    <div class="stm-footer-actions">
                        <button type="button" class="btn stm-btn-cancel" data-bs-dismiss="modal">بستن</button>
                        <button type="button" id="stmSaveButton" class="btn stm-btn-save">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M5 4h12l3 3v13H4V4h1zM8 4v6h8V4M8 20v-7h8v7" />
                            </svg>
                            <span id="stmSaveLabel">ذخیره تنظیمات</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>
    </div>

    <%--مدال پیام‌های اختصاصی نوع پروژه--%>
    <%--<div class="modal fade" id="kt_modal_projecttype_messages" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                    <!-- Modal Header -->
                    <div class="modal-header bg-light border-bottom-0">
                        <h5 class="modal-title font-weight-bold" id="projecttypeMessagesTitle">پیام‌های اختصاصی نوع پروژه</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <!-- Modal Body -->
                    <div class="modal-body px-4" id="projecttypeMessagesContainer">
                        <div class="text-muted text-center py-5">در حال دریافت اطلاعات ...</div>
                    </div>

                    <!-- Modal Footer -->
                    <div class="modal-footer bg-light d-flex justify-content-between border-top-0 px-4">
                        <button onclick="saveProjectTypeMessages(this);" type="button" class="btn btn-primary py-2 px-4 rounded-pill">
                            ذخیره پیام‌ها
                        </button>
                        <button type="button" class="btn btn-outline-secondary py-2 px-4 rounded-pill" data-bs-dismiss="modal">
                            لغو
                        </button>
                    </div>
                </div>
            </div>
        </div>--%>
    <%-- مدال تقویم ساعت کاری سالن --%>
    <!-- Modal: Studio Shift & Schedule Planner -->
    <div class="modal fade" id="studioShiftScheduleModal" tabindex="-1" aria-hidden="true" aria-labelledby="hallScheduleTitle" data-bs-backdrop="static">
        <div class="modal-dialog modal-fullscreen-lg-down modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content studio-schedule-modal">

                <!-- Modal Header -->
                <div class="modal-header pb-0 border-0 justify-content-between align-items-center">
                    <div class="d-flex align-items-center gap-3">
                        <div class="symbol symbol-45px symbol-circle bg-light-primary">
                            <i class="ki-duotone ki-calendar-8 fs-2 text-primary">
                                <span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span><span class="path6"></span>
                            </i>
                        </div>
                        <div>
                            <h3 id="hallScheduleTitle" class="modal-title fw-bold text-gray-900 fs-4 mb-1">تنظیم تقویم و شیفت‌های کاری سالن</h3>
                            <span class="text-muted fs-7 fw-semibold" id="modalSalonSubtitle">-</span>
                        </div>
                    </div>

                    <div class="d-flex align-items-center gap-2">
                        <button type="button" class="btn btn-sm btn-icon btn-active-light-primary" data-bs-dismiss="modal" aria-label="بستن تقویم">
                            <i class="ki-duotone ki-cross fs-2"><span class="path1"></span><span class="path2"></span></i>
                        </button>
                    </div>
                </div>

                <!-- Modal Body -->
                <div class="modal-body py-5 px-lg-8">

                    <!-- Section 1: Top Bar (Year/Month & Friday Toggle) -->
                    <div class="card hall-period border mb-4">
                        <div class="card-body p-4">
                            <div class="row g-3 align-items-center justify-content-between">

                                <!-- Date Selector -->
                                <div class="col-12 col-md-5 d-flex gap-2">
                                    <div class="w-50">
                                        <label class="fs-8 fw-bold text-gray-700 mb-1">سال</label>
                                        <select id="scheduleYearSelect" class="form-select form-select-sm form-select-solid">
                                            <option value="1403" selected>۱۴۰۳</option>
                                            <option value="1404">۱۴۰۴</option>
                                            <option value="1405">۱۴۰۵</option>
                                        </select>
                                    </div>
                                    <div class="w-50">
                                        <label class="fs-8 fw-bold text-gray-700 mb-1">ماه</label>
                                        <select id="scheduleMonthSelect" class="form-select form-select-sm form-select-solid">
                                            <option value="1">فروردین</option>
                                            <option value="2">اردیبهشت</option>
                                            <option value="3">خرداد</option>
                                            <option value="4">تیر</option>
                                            <option value="5">مرداد</option>
                                            <option value="6">شهریور</option>
                                            <option value="7" selected>مهر</option>
                                            <option value="8">آبان</option>
                                            <option value="9">آذر</option>
                                            <option value="10">دی</option>
                                            <option value="11">بهمن</option>
                                            <option value="12">اسفند</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- Fast Friday Toggle -->
                                <div class="col-12 col-md-4 text-md-end">
                                    <button type="button" id="btnToggleAllFridays" class="btn btn-sm btn-light-danger">
                                        <i class="ki-duotone ki-calendar-remove fs-4 me-1"><span class="path1"></span><span class="path2"></span></i>
                                        تعطیلی تمام جمعه‌ها
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>

                    <!-- Section 2: Inline Quick Setup Toolbar -->
                    <div class="card hall-quick border mb-6">
                        <div class="card-body p-4">

                            <!-- سربرگ نوار ابزار -->
                            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4 pb-3 border-bottom border-primary border-opacity-10">
                                <div class="d-flex align-items-center gap-2">
                                    <span class="badge badge-primary fs-7 px-3 py-2">
                                        <i class="ki-duotone ki-magic-star text-white fs-5"><span class="path1"></span><span class="path2"></span></i>
                                        الگوی سریع کل ماه
                                    </span>
                                    <span class="text-muted fs-8 d-none d-lg-inline">این الگو روی تمام روزهای ماه اعمال می‌شود</span>
                                </div>

                                <div class="d-flex align-items-center gap-2">
                                    <span class="fs-8 fw-bold text-gray-700">تعداد شیفت روزانه:</span>
                                    <div class="btn-group btn-group-sm" role="group">
                                        <button type="button" class="btn btn-light btn-inline-shift-count" data-count="1">تک شیفت</button>
                                        <button type="button" class="btn btn-primary btn-inline-shift-count" data-count="2">۲ شیفت</button>
                                    </div>
                                </div>
                            </div>

                            <div class="row g-3" id="inlineQuickSetupRow">

                                <!-- کارت تنظیم شیفت ۱ -->
                                <div class="col-12 col-lg-6" id="inlineShift1Box">
                                    <div class="bg-white rounded border p-3 h-100 hall-quick-shift">
                                        <div class="d-flex align-items-center justify-content-between mb-3 hall-quick-shift-head">
                                            <span class="badge badge-light-primary fw-bold fs-8">شیفت ۱ (صبح / اصلی)</span>
                                            <div class="d-flex align-items-center gap-1">
                                                <input type="time" id="inlineShift1Start" aria-label="ساعت شروع شیفت 1 در الگوی ماهانه" class="form-control form-control-sm form-control-solid time-input" value="09:00">
                                                <span class="fs-8 text-muted">تا</span>
                                                <input type="time" id="inlineShift1End" aria-label="ساعت پایان شیفت 1 در الگوی ماهانه" class="form-control form-control-sm form-control-solid time-input" value="14:00">
                                            </div>
                                        </div>

                                        <!-- انتخاب پرسنل شیفت ۱ -->
                                        <div class="dropdown" id="inlineStaff1Dropdown">
                                            <button type="button" class="btn btn-sm btn-light btn-active-light-primary w-100 d-flex align-items-center justify-content-between" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                                <span><i class="ki-duotone ki-people fs-5 text-primary me-1"><span class="path1"></span><span class="path2"></span><span class="path3"></span></i>پرسنل شیفت ۱</span>
                                                <span class="badge badge-primary badge-inline-staff-count" data-shift="1">۰ نفر</span>
                                            </button>
                                            <ul class="dropdown-menu w-100 p-2" id="inlineStaff1Menu">
                                                <!-- JS می‌سازد -->
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <!-- کارت تنظیم شیفت ۲ -->
                                <div class="col-12 col-lg-6" id="inlineShift2Box">
                                    <div class="bg-white rounded border p-3 h-100 hall-quick-shift">
                                        <div class="d-flex align-items-center justify-content-between mb-3 hall-quick-shift-head">
                                            <span class="badge badge-light-success fw-bold fs-8">شیفت ۲ (عصر / شب)</span>
                                            <div class="d-flex align-items-center gap-1">
                                                <input type="time" id="inlineShift2Start" aria-label="ساعت شروع شیفت 2 در الگوی ماهانه" class="form-control form-control-sm form-control-solid time-input" value="16:00">
                                                <span class="fs-8 text-muted">تا</span>
                                                <input type="time" id="inlineShift2End" aria-label="ساعت پایان شیفت 2 در الگوی ماهانه" class="form-control form-control-sm form-control-solid time-input" value="21:00">
                                            </div>
                                        </div>

                                        <!-- انتخاب پرسنل شیفت ۲ -->
                                        <div class="dropdown" id="inlineStaff2Dropdown">
                                            <button type="button" class="btn btn-sm btn-light btn-active-light-success w-100 d-flex align-items-center justify-content-between" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                                <span><i class="ki-duotone ki-people fs-5 text-success me-1"><span class="path1"></span><span class="path2"></span><span class="path3"></span></i>پرسنل شیفت ۲</span>
                                                <span class="badge badge-success badge-inline-staff-count" data-shift="2">۰ نفر</span>
                                            </button>
                                            <ul class="dropdown-menu w-100 p-2" id="inlineStaff2Menu">
                                                <!-- JS می‌سازد -->
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <!-- گزینه‌ها و دکمه اعمال -->
                                <div class="col-12">
                                    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 bg-light rounded p-3">
                                        <div class="form-check form-switch form-check-custom form-check-solid mb-0">
                                            <input class="form-check-input h-20px w-35px" type="checkbox" id="inlineApplyToHolidays">
                                            <label class="form-check-label fs-8 text-gray-700 fw-semibold" for="inlineApplyToHolidays">
                                                روی روزهای تعطیل هم اعمال شود
                                            </label>
                                        </div>
                                        <button type="button" class="btn btn-sm btn-primary px-6 text-nowrap" id="btnExecuteApplyMonthly">
                                            <i class="ki-duotone ki-check-circle fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                            اعمال الگو روی تمام روزها
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    <!-- Section 3: Month Days Schedule Container -->
                    <div class="hall-section-heading"><div><h4>برنامه کاری روزهای ماه</h4><p>برای مشاهده و ویرایش شیفت‌ها، هفته موردنظر را باز کنید.</p></div><span class="hall-week-hint">تنظیم جداگانه هر روز</span></div>
                    <div class="days-schedule-container" id="daysScheduleContainer">
                        <!-- Cards will be rendered dynamically -->
                    </div>

                </div>

                <!-- Modal Footer -->
                <div class="modal-footer bg-light py-3 px-6 d-flex justify-content-between align-items-center">
                    <div class="text-muted fs-7">
                        مجموع روزهای کاری فعال: <span class="fw-bold text-success" id="activeDaysCount">۰</span> روز
                    </div>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn btn-sm btn-light" data-bs-dismiss="modal">انصراف</button>
                        <button type="button" class="btn btn-sm btn-primary px-6" id="btnSaveSchedule">
                            <i class="ki-duotone ki-check fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                            ثبت و ذخیره تقویم
                        </button>
                    </div>
                </div>

            </div>
        </div>
    </div>
</asp:Content>
<asp:Content ID="Content7" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/components/booking-patterns-config.js?v=1.1"></script>
    <script src="assets/js/components/booking-patterns.js?v=1.1"></script>
    <script src="assets/js/studio-v3/official-holidays-v1.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/components/hall-calendar.js?v=<%Response.Write(Constants.Version); %>&amp;hc=2"></script>

    <script type="text/javascript">

        const ExpenseType = '50';
        const ProjectType = '80';
        const ScheduleCancelationReason = '100';
        const FailedProjectReason = '110';
        const DesignerSteps = '120';
        const EditorSteps = '130';
        const AlbumSteps = '140';
        const NotificationTemplate = '1002';
        const ProjectStatus = '1003';
        const Hall = '65';
        const TagGroup = '2001';
        const TagConst = '2002';

        var d_id = "";
        var defaultsms = document.getElementById('div_defaultsms');
        //var state = document.getElementById('div_state');
        var div_priority = document.getElementById('div_priority');
        var cmbProjectStatusSteps = document.getElementById('cmbProjectStatusSteps');
        var divColorPicker = document.getElementById('divColorPicker');
        var div_DurationForSend = document.getElementById('div_DurationForSend');
        var div_tagColorPicker = document.getElementById('div_tagColorPicker');
        var div_tagGroupForTag = document.getElementById('div_tagGroupForTag');
        var div_tagSelectRadio = document.getElementById('div_tagSelectRadio');
        var div_DescForUser = document.getElementById('div_DescForUser');
        var div_Show_SendFor_Men_Or_Women = document.getElementById('div_Show_SendFor_Men_Or_Women');
        var currentTypeId = "";
        var editData = false;
        var editHallParentId = null;
        var editHallProjectTypeId = null;
        $("#btn_submitdata").click(function (e) {

            let btn = $(this);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(function () {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }

            var typeId = $("#d_Typeid").val();
            if (editData) {
                typeId = currentTypeId;
            }
            var title = $("#d_title").val();
            var active = $("#d_active").prop("checked");
            var priority = $("#d_pariority").val();
            if (!priority || priority == undefined) {
                priority = '0';
            }
            var success = function (res) {
                if (res.success) {
                    toastr.success('اطلاعات ذخیره شد', "موفق");
                    closeModal();
                    loadTableDataBasicData();
                }
                else {
                    ShowError(res.message);
                }
                setEnable();
            }
            var error = function (err) {
                ajaxCallErrorLog(err);
                setEnable();
            }
            if (typeId == NotificationTemplate || typeId == ProjectStatus) {
                var defulatsms = $("#d_defaultsms").val();
                var SendForWomen = $("#d_SendForWomen").prop("checked");
                var SendForMen = $("#d_SendForMen").prop("checked");
                const maxLeadDays = $("#d_DurationForSend").attr('max');
                const durationText = String($("#d_DurationForSend").val() || '').trim();
                // An emptied or non-numeric box reads as ''. Messages with a limit must say a number; the others fall back to 0.
                if (typeId == NotificationTemplate && maxLeadDays && !(/^\d+$/.test(durationText) && Number(durationText) <= Number(maxLeadDays))) {
                    toastr.warning('تعداد روز را بین ۰ تا ' + convertEnglishToPersianNumbers(maxLeadDays) + ' وارد کنید', 'چند روز زودتر');
                    $("#d_DurationForSend").trigger('focus');
                    return;
                }
                const sendDaysToEvent = parseInt(durationText, 10) || 0;

                let route = '';
                let method = 'POST';
                if (typeId == NotificationTemplate) {
                    route = '/NotificationTemplate/Update';
                    method = 'PUT';
                    let isDay = $("#d_lbl_DusrationForSend").attr('isDay') == '1';
                    let updateTemplateCommand =
                    {
                        id: d_id,
                        title: title,
                        active: active,
                        notificationTemplate: defulatsms,
                        priority: parseInt(priority),
                        sendDaysToEvent: isDay ? sendDaysToEvent : 0,
                        sendHoursToEvent: isDay ? 0 : sendDaysToEvent,
                        sendToFather: SendForMen,
                        sendToMother: SendForWomen,
                        isRemovable: true,
                        isEditable: true
                    };
                    setDisable();
                    ajaxAuthCall(method, route, updateTemplateCommand, success, error);
                } else if (typeId == ProjectStatus) {

                    if (!title) {
                        toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                        return;
                    }
                    if (!priority || priority == '0') {
                        toastr.warning('لطفاً اولویت را مشخص کنید', 'اولویت');
                        return;
                    }
                    let color = null;
                    if (!$('#divColorPicker').is(':hidden')) {
                        color = $('#colorPicker').val();
                    }

                    if (d_id == '') {
                        method = 'POST';
                        route = '/ProjectStatus/Create';
                    } else {
                        method = 'PUT';
                        route = '/ProjectStatus/Update';
                    }
                    let createProjectStatusCommand =
                    {
                        id: d_id,
                        title: title,
                        active: active,
                        description: defulatsms,
                        priority: parseInt(priority),
                        step: cmbProjectStatusSteps.value,
                        color: color
                    };
                    setDisable();
                    ajaxAuthCall(method, route, createProjectStatusCommand, success, error);
                }
            } else if (typeId == TagGroup) {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let color = $('#tagColorPicker').val();
                let method = 'POST';
                let route = '';
                if (d_id == '') {
                    route = '/TagGroup/Create';
                } else {
                    method = 'PUT';
                    route = '/TagGroup/Update';
                }
                var selectedType = $('input[name="tagGroup"]:checked').val();
                let tagGroupCommand = {
                    id: d_id ? parseInt(d_id) : 0,
                    title: title,
                    color: color,
                    priority: parseInt(priority),
                    tagGroupType: parseInt(selectedType)
                };
                setDisable();
                ajaxAuthCall(method, route, tagGroupCommand, success, error);
            } else if (typeId == TagConst) {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let groupId = $('#d_tagGroupId').val();
                if (!groupId) {
                    toastr.warning('لطفاً گروه تگ را انتخاب کنید', 'گروه تگ');
                    return;
                }
                let method = 'POST';
                let route = '';
                if (d_id == '') {
                    route = '/Tag/Create';
                } else {
                    method = 'PUT';
                    route = '/Tag/Update';
                }
                let tagCommand = {
                    id: d_id ? parseInt(d_id) : 0,
                    title: title,
                    priority: parseInt(priority),
                    groupId: parseInt(groupId)
                };
                setDisable();
                ajaxAuthCall(method, route, tagCommand, success, error);
            } else {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let color = null;
                if (!$('#divColorPicker').is(':hidden')) {
                    color = $('#colorPicker').val();
                }

                let customerAgreement = false;
                if (!$("#div_customer_agreement").hasClass("d-none")) {
                    customerAgreement = $("#d_customer_agreement").prop("checked");
                }

                let parentId = null;
                let defaultProjectTypeId = null;
                if (typeId == Hall) {
                    parentId = $('#d_hall_location').val();
                    if (!parentId) {
                        toastr.warning('لطفاً لوکیشن را انتخاب کنید', 'لوکیشن');
                        return;
                    }
                    parentId = parseInt(parentId);
                    let ptv = $('#d_hall_projecttype').val();
                    defaultProjectTypeId = ptv ? parseInt(ptv) : null;
                }

                let createItemCommand =
                {
                    id: d_id,
                    title: title,
                    categoryId: typeId,
                    active: active,
                    priority: priority,
                    color: color,
                    customerAgreement: customerAgreement,
                    parentId: parentId,
                    defaultProjectTypeId: defaultProjectTypeId
                };
                if (d_id == '') {
                    method = 'POST';
                    route = '/BasicData/Create';
                } else {
                    method = 'PUT';
                    route = '/BasicData/Update';
                }
                setDisable();
                ajaxAuthCall(method, route, createItemCommand, success, error);
            }
        });
        $('#btn_close').click(function () {
            closeModal();
        });
        $('#btncancel').click(function () {
            closeModal();
        });
        function closeModal() {
            $('#kt_modal_add_customer').modal('hide');
        };
        function closeModalMessage() {
            $('#kt_modal_message').modal('hide');
        }
        $("#btn_add").click(function (e) {
            ResetFeilds();
        });
        $("#d_Typeid").change(function (e) {
            var typeId = $("#d_Typeid").val();

            if (typeId == null || typeId == undefined || typeId == "") {
                typeId = currentTypeId
            }

            cmbProjectStatusSteps.classList.add('d-none');
            $(divColorPicker).attr('hidden', 'hidden');
            $('#div_hall_location').attr('hidden', 'hidden');
            $('#div_hall_projecttype').attr('hidden', 'hidden');
            $("#div_customer_agreement").addClass("d-none");
            defaultsms.classList.add('d-none');
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';
            if (typeId == ProjectStatus || typeId == DesignerSteps || typeId == EditorSteps || typeId == AlbumSteps) {
                defaultsms.classList.remove('d-none');
                if (typeId == ProjectStatus) {
                    cmbProjectStatusSteps.classList.remove('d-none');
                }
                $(divColorPicker).removeAttr('hidden');
                $("#descTitle").html('توضیحات');
                $("#d_KeywordSMS").text("-");

                if (typeId == DesignerSteps || typeId == EditorSteps || typeId == AlbumSteps) {
                    $("#div_customer_agreement").removeClass("d-none");
                }
            }
            else if (typeId == NotificationTemplate) {
                defaultsms.classList.remove('d-none');
            }
            else if (typeId == TagGroup) {
                $(div_tagColorPicker).removeAttr('hidden');
                div_priority.classList.remove('d-none');
                $(div_tagSelectRadio).removeAttr('hidden');
            }
            else if (typeId == Hall) {
                $(divColorPicker).removeAttr('hidden');
                div_priority.classList.remove('d-none');
                $('#div_hall_location').removeAttr('hidden');
                $('#div_hall_projecttype').removeAttr('hidden');
                fillHallLocationCombo(editHallParentId);
                fillHallProjectTypeCombo(editHallProjectTypeId);
            }
            else if (typeId == TagConst) {
                div_tagGroupForTag.style.display = 'block';
                div_priority.classList.remove('d-none');
                fillTagGroupsCombo($('#d_tagGroupId'));
            }

            if (typeId == ExpenseType) {
                //نوع هزینه
                div_priority.classList.add('d-none');
            } else {
                div_priority.classList.remove('d-none');
            }
        });
        function ResetFeilds() {
            $("#d_title").val("");
            d_id = "";
            editData = false;
            editHallParentId = null;
            editHallProjectTypeId = null;
            $("#d_active").prop("checked", true);

            $("#d_customer_agreement").prop("checked", false);
            $("#div_customer_agreement").addClass("d-none");

            //$("#d_desc").val("");
            $("#model_basicDataHeader").text("ثبت اطلاعات پایه ");
            $("#d_defaultsms").val("");
            $("#d_DurationForSend").val("").removeAttr('max');
            $("#d_DurationHint").attr('hidden', 'hidden').text('');
            div_DurationForSend.classList.add('d-none');
            //div_DurationForSend.style.visibility = 'hidden';
            //div_DescForUser.style.visibility = 'hidden';
            div_DescForUser.classList.add('d-none');
            div_Show_SendFor_Men_Or_Women.classList.add('d-none');
            //div_Show_SendFor_Men_Or_Women.style.visibility = 'hidden';
            document.getElementById("div_typeData").style.display = "block";
            document.getElementById("div_priority").style.display = 'block';
            $("#d_pariority").val("0");
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';
            $('#tagColorPicker').val('#000000');
            $('#d_Typeid').val($('#filter_typeId').val());
            $('#d_Typeid').trigger('change');

        };
        function DeleteBasicData(id, filterTypeId) {
            const userResponse = confirm("آیا از حذف مطمئن هستین؟");
            if (userResponse) {
                let query = `?id=${id}`;
                let route = '';
                if (filterTypeId == ProjectStatus) {
                    route = '/ProjectStatus/Delete';
                } else if (filterTypeId == TagGroup) {
                    route = '/TagGroup/Delete';
                } else if (filterTypeId == TagConst) {
                    route = '/Tag/Delete';
                } else {
                    route = '/BasicData/Delete';
                }
                ajaxDelete(route + query, function (res) {
                    if (res.success) {
                        toastr.success('با موفقیت حذف شد', "موفق");
                        loadTableDataBasicData();
                    }
                    else {
                        ShowError(res.message);
                    }
                },
                    function () {
                        alert("error");
                    });
            }
        }

        function EditBasicData(id, filterTypeId) {

            defaultsms.classList.add('d-none');
            cmbProjectStatusSteps.classList.add('d-none');
            $(divColorPicker).attr('hidden', 'hidden');
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';

            $("#div_customer_agreement").addClass("d-none");
            if (filterTypeId == DesignerSteps || filterTypeId == EditorSteps) {
                $("#div_customer_agreement").removeClass("d-none");
            }


            let query = `?id=${id}`;
            let route = '';
            if (filterTypeId == TagGroup) {
                route = '/TagGroup/Get';
            } else if (filterTypeId == TagConst) {
                // For Tag, use cached row data instead of API call
                let row = dataTableRows.find(r => r.id == id);
                if (row) {
                    _populateTagEdit(row, id, filterTypeId);
                }
                return;
            } else if (filterTypeId == NotificationTemplate) {
                route = '/NotificationTemplate/Get';
            } else if (filterTypeId == ProjectStatus) {
                route = '/ProjectStatus/Get';
            } else {
                route = '/BasicData/Get';
            }

            ajaxGet(route + query, function (res) {

                if (res.success) {
                    let result = res.data;
                    editData = true;
                    d_id = id.toString();
                    editHallParentId = result.parentId || null;
                    editHallProjectTypeId = result.defaultProjectTypeId || null;
                    $("#d_title").val(result.title);
                    $("#d_active").prop("checked", result.active);
                    $("#d_customer_agreement").prop("checked", result.customerAgreement);


                    if (filterTypeId == TagGroup) {
                        $(div_tagColorPicker).removeAttr('hidden');
                        $(div_tagSelectRadio).removeAttr('hidden');
                        $('input[name="tagGroup"][value="' + result.tagGroupType + '"]').prop('checked', true);
                        $('#tagColorPicker').val(result.color || '#000000');
                        $("#d_pariority").val(result.priority);
                        currentTypeId = filterTypeId;
                        $("#d_Typeid").val(filterTypeId);
                        $("#model_basicDataHeader").text("ویرایش گروه تگ " + result.title);
                        document.getElementById("div_typeData").style.display = 'none';
                        div_DurationForSend.classList.add('d-none');
                        div_DescForUser.classList.add('d-none');
                        div_Show_SendFor_Men_Or_Women.classList.add('d-none');
                        return;
                    }
                    else if (filterTypeId == NotificationTemplate) {
                        defaultsms.classList.remove('d-none');
                        $("#d_defaultsms").val(result.templateText);
                        $("#d_KeywordSMS").text("کلید واژه ها: " + result.keywords);
                        $("#d_SendForMen").prop("checked", result.sendToFather);
                        $("#d_SendForWomen").prop("checked", result.sendToMother);

                    } else if (result.color) {

                        $("#d_defaultsms").val(result.desc);
                        cmbProjectStatusSteps.classList.remove('d-none');
                        $(divColorPicker).removeAttr('hidden');

                        cmbProjectStatusSteps.value = result.step;
                        $('#colorPicker').val(result.color);
                    }

                    currentTypeId = filterTypeId;
                    $("#d_Typeid").val(filterTypeId);
                    $("#d_pariority").val(result.priority);
                    $("#d_DurationForSend").val('0');
                    $("#d_DescForUser").val(result.descForUser);
                    $("#model_basicDataHeader").text("ویرایش اطلاعات پایه " + result.title);


                    document.getElementById("div_typeData").style.display = 'none';
                    if (result.systematic) {
                        document.getElementById("div_priority").style.display = 'none';
                    }

                    //نمایش مدت زمان ارسال پیام
                    $("#d_DurationForSend").removeAttr('max');
                    $("#d_DurationHint").attr('hidden', 'hidden').text('');
                    if (result.canSetSendDaysToEvent || result.canSetSendHoursToEvent) {
                        let title = '';
                        if (result.canSetSendDaysToEvent) {
                            $("#d_DurationForSend").val(result.sendDaysToEvent);
                            title = 'روز مانده به ' + result.title;
                            if (result.maxSendDaysToEvent != null) {
                                title = 'چند روز زودتر ارسال شود؟';
                                $("#d_DurationForSend").attr('max', result.maxSendDaysToEvent);
                                $("#d_DurationHint").text('از ۰ (همان روز) تا ' + convertEnglishToPersianNumbers(String(result.maxSendDaysToEvent))
                                    + ' روز. اگر زودتر ارسال می‌شود، در متن ننویسید «امروز»؛ مثلاً بنویسید «… نزدیک است؛ برای رزرو نوبت با ما تماس بگیرید».').removeAttr('hidden');
                            }
                        } else {
                            $("#d_DurationForSend").val(result.sendHoursToEvent);
                            if (result.sendBeforeEvent) {
                                title = 'ساعت زودتر';
                            } else {
                                title = 'ساعت بعد';
                            }
                        }
                        $("#d_lbl_DusrationForSend").text(title);
                        $("#d_lbl_DusrationForSend").attr('isDay', result.canSetSendDaysToEvent ? '1' : '0');
                        div_DurationForSend.classList.remove('d-none');
                    }
                    else {
                        div_DurationForSend.classList.add('d-none');
                    }


                    ////توضیحات برای کاربر
                    //if (result.descForUser) {
                    //div_DescForUser.classList.remove('d-none');
                    //}
                    //else {
                    div_DescForUser.classList.add('d-none');
                    //}
                    //ارسال پیام به آقا یا خانم
                    if (result.canSendToParent) {
                        div_Show_SendFor_Men_Or_Women.classList.remove('d-none');
                        //div_Show_SendFor_Men_Or_Women.style.visibility = 'visible';
                    }
                    else {
                        div_Show_SendFor_Men_Or_Women.classList.add('d-none');
                        //div_Show_SendFor_Men_Or_Women.style.visibility = 'hidden';
                    }
                    if (result.hidePriority) {
                        document.getElementById("div_priority").style.display = 'none';
                    } else {
                        document.getElementById("div_priority").style.display = 'block';
                    }
                    $("#d_Typeid").change();
                } else {
                    ShowError(res.message);
                }
            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }

        function _populateTagEdit(row, id, filterTypeId) {
            editData = true;
            d_id = id.toString();
            currentTypeId = filterTypeId;
            $("#d_title").val(row.title);
            $("#d_pariority").val(row.priority);
            $("#d_Typeid").val(filterTypeId);
            $("#model_basicDataHeader").text("ویرایش تگ " + row.title);
            document.getElementById("div_typeData").style.display = 'none';
            div_tagGroupForTag.style.display = 'block';
            div_DurationForSend.classList.add('d-none');
            div_DescForUser.classList.add('d-none');
            div_Show_SendFor_Men_Or_Women.classList.add('d-none');
            defaultsms.classList.add('d-none');
            fillTagGroupsCombo($('#d_tagGroupId'), function () {
                $('#d_tagGroupId').val(row.groupId.toString());
            });
            $('#kt_modal_add_customer').modal('show');
        }

        function fillTagGroupsCombo(selectEl, callback) {
            ajaxGet('/TagGroup/GetAll', function (items) {
                let opts = items.map(g => `<option value='${escapeHtml(g.id)}'>${escapeHtml(g.title)}</option>`).join('');
                selectEl.html(opts);
                if (callback) callback();
            });
        }
        function fillHallLocationCombo(selectedId, callback) {
            ajaxGet('/BasicData/Locations', function (items) {
                let opts = `<option value=''>انتخاب کنید</option>` +
                    items.map(l => `<option value='${escapeHtml(l.id)}'>${escapeHtml(l.title)}</option>`).join('');
                $('#d_hall_location').html(opts);
                if (selectedId) $('#d_hall_location').val(selectedId.toString());
                if (callback) callback();
            });
        }
        function fillHallProjectTypeCombo(selectedId, callback) {
            ajaxGet('/BasicData/ProjectTypes', function (items) {
                let opts = `<option value=''>ندارد</option>` +
                    items.map(p => `<option value='${escapeHtml(p.id)}'>${escapeHtml(p.title)}</option>`).join('');
                $('#d_hall_projecttype').html(opts);
                if (selectedId) $('#d_hall_projecttype').val(selectedId.toString());
                if (callback) callback();
            });
        }
    </script>
    <%-- این قسمت مربوط به دیتاتیبل هست --%>
    <script type="text/javascript">
        let pageIndex = 0;
        let pageSize = 10;
        $(document).ready(function () {
            $("#s_pageSize").val("10");
            ResetFeilds();
            fillInfo();
        });
        function fillInfo() {
            fillCmbCategories(function () {
                // BasicData.aspx?type=65 opens the page on that list (links of GettingStarted.aspx).
                const wanted = new URLSearchParams(location.search).get('type');
                const filter = document.getElementById('filter_typeId');
                if (wanted && Array.from(filter.options).some(o => o.value === wanted)) filter.value = wanted;
                refreshData();
            });

        }
        function fillCmbCategories(callback) {
            ajaxGet('/BasicData/GetCategories', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');

                options += `<option value='${escapeHtml(ProjectStatus)}'>وضعیت پروژه</option>`;
                $("#d_Typeid").html(options);

                options += `<option value='${escapeHtml(TagGroup)}'>گروه تگ</option>`;
                options += `<option value='${escapeHtml(TagConst)}'>تگ</option>`;
                options += `<option value='${escapeHtml(NotificationTemplate)}'>متن پیشفرض پیام ها</option>`;
                $("#filter_typeId").html(options);
                let modalOpts = $("#d_Typeid").html() + `<option value='${escapeHtml(TagGroup)}'>گروه تگ</option>` + `<option value='${escapeHtml(TagConst)}'>تگ</option>`;
                $("#d_Typeid").html(modalOpts);


                callback();
            });
        }

        // صفحه بعد
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableDataBasicData();
        });
        // صفحه قبل
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableDataBasicData();
        });
        function refreshData() {
            pageIndex = 0;
            var filter_typeId = $("#filter_typeId").val();
            if (filter_typeId == TagConst) {
                $('#filter_tagGroupId').removeClass('d-none');
                fillTagGroupFilterCombo();
            } else {
                $('#filter_tagGroupId').addClass('d-none');
            }
            loadTableDataBasicData();
        };
        // اعمال فیلتر
        //$("#filterBtn").click(function () {

        //});
        let dataTableRows = [];
        function loadTableDataBasicData() {
            var searchText = $("#filterInput").val();
            pageSize = parseInt($("#s_pageSize").val());
            var filter_typeId = $("#filter_typeId").val();
            let route = '';
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${encodeURIComponent(searchText || '')}&category=${filter_typeId}`;
            if (filter_typeId == NotificationTemplate) {
                route = '/NotificationTemplate/GetTemplates';
            } else if (filter_typeId == ProjectStatus) {
                route = '/ProjectStatus/GetProjectStatuses';
            } else if (filter_typeId == TagGroup) {
                _loadTagGroupTable(); return;
            } else if (filter_typeId == TagConst) {
                _loadTagTable(); return;
            } else {
                route = '/BasicData/GetItems';
            }

            const tbody = $("#dt_BasicData");
            tbody.empty();
            ajaxGet(route + query, function (res) {
                dataTableRows = res.items;
                const totalRecords = res.totalCount;

                dataTableRows.forEach(row => {
                    let deleteAction = `<button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${filter_typeId}")' title='حذف'>🗑</button>`;
                    if (filter_typeId === NotificationTemplate) {
                        deleteAction = '';
                    }

                    let otherActions = '';
                    if (filter_typeId === ProjectType || filter_typeId === DesignerSteps || filter_typeId === EditorSteps || filter_typeId === AlbumSteps) {
                        otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_check_list' onclick='showCheckList(${row.id})' title='چک لیست'>📋</button>`;
                        if (filter_typeId === ProjectType) {
                            otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_rules' onclick='showRules(${row.id})' title='قوانین'>📜</button>`;
                            otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_projecttype_messages' onclick='showProjectTypeMessages(${row.id})' title='پیام‌های اختصاصی این نوع پروژه'>🔔</button>`;
                        }
                    }
                    if (filter_typeId === Hall) {
                        otherActions += `<button class='btnDataTable btnDataTable-edit' onclick='openStudioShiftScheduleModal(${row.id})' title='تایم'>📋</button>`;
                    }
                    if (window.MahyaBookingPatterns && (filter_typeId === Hall || filter_typeId === ProjectType)) {
                        otherActions += window.MahyaBookingPatterns.rowButton(row.id, filter_typeId === Hall ? "hall" : "subject", row.title);
                    }
                    if (filter_typeId === DesignerSteps || filter_typeId === EditorSteps || filter_typeId === AlbumSteps) {
                        // The SMS of a step is an action of a flow; Flows.aspx opens the one of this step, or a new one for it.
                        otherActions += `<a class='btnDataTable btnDataTable-edit' href='Flows.aspx?step=${Number(row.id)}' title='ارسال پیامک به مشتری در این مرحله (روندها)'>✉️</a>`;
                    } else if (row.notificationTemplateId && filter_typeId !== ProjectType) {
                        otherActions += `<button class='btnDataTable btnDataTable-${(row.notificationActive ? 'success' : '-')}' data-bs-toggle='modal' data-bs-target='#kt_modal_message' onclick='showMessageModal("${row.notificationTemplateId}")' title='ارسال پیامک به مشتری'>✉️</button>`;
                        //if (row.preStepNotificationTemplateId) {
                        //    otherActions += `<button class='btnDataTable btnDataTable-message' data-bs-toggle='modal' data-bs-target='#kt_modal_message' onclick='showMessageModal("${row.notificationTemplateId}")' title='ارسال پیام'>✉️</button>`;
                        //}
                    }

                    let actions =
                        `
                <div class='action-buttons'>
                        ${otherActions}
                        <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${filter_typeId}")' title='ویرایش'>✎</button>
                        ${deleteAction}
                        </div>
                `;

                    let status = '';
                    if (row.active) {
                        status = `<div class='badge badge-light-success'>فعال</div>`;
                    } else {
                        status = `<div class='badge badge-light-danger'>غیرفعال</div>`;
                    }

                    let priority = '';
                    if (row.color) {
                        priority = `<div class="circle" style="background-color:${bdv3SafeColor(row.color)}">${row.priority}</div>`;
                    } else {
                        priority = row.priority ? row.priority : (row.priority == 0 ? '0' : '-');
                    }

                    tbody.append(`
                        <tr>
                            <td>${bdv3EscapeText(row.title)}</td>
                            <td>${priority}</td>
                            <td>${status}</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });

                // بروزرسانی صفحه فعلی
                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                // غیرفعال کردن دکمه‌های صفحه‌بندی در صورت نیاز
                $("#prevPageBtn").prop("disabled", !res.hasPreviousPage);
                $("#nextPageBtn").prop("disabled", !res.hasNextPage);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function _loadTagGroupTable() {
            const tbody = $("#dt_BasicData");
            tbody.empty();
            ajaxGet('/TagGroup/GetAll', function (items) {
                dataTableRows = items;
                items.forEach(row => {
                    let actions = `
                        <div class='action-buttons'>
                            <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${TagGroup}")' title='ویرایش'>✎</button>
                            <button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${TagGroup}")' title='حذف'>🗑</button>
                        </div>`;
                    let priority = '';
                    if (row.color) {
                        priority = `<div class="circle" style="background-color:${bdv3SafeColor(row.color)}">${row.priority}</div>`;
                    } else {
                        priority = row.priority != null ? row.priority : '-';
                    }
                    let tagCountBadge = `<span class="badge badge-light-info">${row.tagCount} تگ</span>`;
                    tbody.append(`
                        <tr>
                            <td>${bdv3EscapeText(row.title)} ${tagCountBadge}</td>
                            <td>${priority}</td>
                            <td>-</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });
                $("#pageIndex").text(1);
                $("#countAllTable").text(items.length);
                $("#prevPageBtn").prop("disabled", true);
                $("#nextPageBtn").prop("disabled", true);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function _loadTagTable() {
            const tbody = $("#dt_BasicData");
            tbody.empty();
            let groupId = $('#filter_tagGroupId').val();
            let query = groupId ? `?groupId=${groupId}` : '';
            ajaxGet('/Tag/GetAll' + query, function (items) {
                dataTableRows = items;
                items.forEach(row => {
                    let actions = `
                        <div class='action-buttons'>
                            <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${TagConst}")' title='ویرایش'>✎</button>
                            <button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${TagConst}")' title='حذف'>🗑</button>
                        </div>`;
                    let priority = row.priority != null ? row.priority : '-';
                    let groupBadge = '';
                    if (row.groupTitle) {
                        let bgColor = row.groupColor || '#6c757d';
                        groupBadge = `<span class="badge" style="background-color:${bdv3SafeColor(bgColor)};color:#fff;margin-right:5px;">${bdv3EscapeText(row.groupTitle)}</span>`;
                    }
                    tbody.append(`
                        <tr>
                            <td>${bdv3EscapeText(row.title)} ${groupBadge}</td>
                            <td>${priority}</td>
                            <td>-</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });
                $("#pageIndex").text(1);
                $("#countAllTable").text(items.length);
                $("#prevPageBtn").prop("disabled", true);
                $("#nextPageBtn").prop("disabled", true);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function fillTagGroupFilterCombo() {
            let filterCombo = $('#filter_tagGroupId');
            ajaxGet('/TagGroup/GetAll', function (items) {
                let opts = `<option value=''>همه گروه‌ها</option>`;
                opts += items.map(g => `<option value='${escapeHtml(g.id)}'>${escapeHtml(g.title)}</option>`).join('');
                filterCombo.html(opts);
            });
        }
    </script>


    <%--sms--%>
    <script>
        let edittingNotificationTemplateId = '';
        function showMessageModal(id) {

            let route = '/NotificationTemplate/Get';
            let query = `?id=${id}`;
            ajaxGet(route + query, function (res) {

                if (!res.success) {
                    ShowError(res.message);
                    return;
                }
                var result = res.data;
                //let userId = '';
                //if (result.users && result.users.length > 0) {
                //    userId = result.users[0];
                //}
                //fillAllUsers(userId);
                $('#chkFather').prop('checked', result.sendToFather);
                $('#chkMother').prop('checked', result.sendToMother);
                edittingNotificationTemplateId = id;
                //$("#d_title").val(result.title);
                $("#message_active").prop("checked", result.active);
                $("#txt_message").val(result.templateText);
                $("#lbl_message_keyword").text("کلید واژه ها: " + result.keywords);

                //$("#d_lbl_durationForSend").text("روز مانده به " + result.title);
                //$('#durationForSend').val(result.sendDaysToEvent);

            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        function saveNotificationTemplate() {
            const notificationTemplate = $('#txt_message').val();
            //const userId = $('#cmb_select_personel').val();
            const active = $("#message_active").prop("checked");
            const sendFather = $('#chkFather').is(':checked');
            const sendMother = $('#chkMother').is(':checked');
            //let sendDaysToEvent = parseInt($("#durationForSend").val());

            const route = '/NotificationTemplate/Update';
            //if (!userId) {
            //    toastr.warning('لطفاً شخص دریافت کننده پیام را انتخاب کنید', 'انتخاب پرسنل');
            //    return;
            //}
            let updateTemplateCommand =
            {
                id: edittingNotificationTemplateId,
                active: active,
                notificationTemplate: notificationTemplate,
                priority: 0,
                //sendDaysToEvent: sendDaysToEvent,
                sendToFather: sendFather,
                sendToMother: sendMother,
                isRemovable: true,
                isEditable: true
                //,users: [userId]
            };
            ajaxAuthCall('PUT', route, updateTemplateCommand, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }

                toastr.success('اطلاعات ذخیره شد', "موفق");
                closeModalMessage();
                loadTableDataBasicData();

            }, function (err) {

            });
        }
    </script>

    <%--check-list--%>
    <script>
        // Add a new row dynamically
        function addChecklistRow(id = '', title = '', priority = 0, active = true) {
            const container = document.getElementById("checklistItemsContainer");

            // Create new row div
            const row = document.createElement("div");
            row.classList.add("row");
            row.id = id;

            // Create the first text input
            const input1 = document.createElement("input");
            input1.type = "text";
            input1.classList.add("checklist-input");
            input1.placeholder = "عنوان";
            input1.value = title;

            // Create the second text input
            const input2 = document.createElement("input");
            input2.type = "text";
            input2.classList.add("checklist-input");
            input2.placeholder = "اولویت";
            input2.value = priority;

            // Create the second button delete
            const btnArchive = document.createElement("button");
            btnArchive.classList.add("checklist-button", "btnDataTable");

            function setDeleted(deleted) {
                if (deleted) {
                    input1.disabled = true;
                    input2.disabled = true;
                    btnArchive.classList.remove("btnDataTable-delete");
                    btnArchive.classList.add("btnDataTable-edit");
                    btnArchive.textContent = '↩️';
                    $(btnArchive).attr('status', 'undo');
                    $(row).attr('deleted', true);

                } else {
                    input1.disabled = false;
                    input2.disabled = false;
                    btnArchive.classList.remove("btnDataTable-edit");
                    btnArchive.classList.add("btnDataTable-delete");
                    btnArchive.textContent = '🗑';
                    $(btnArchive).attr('status', 'delete');
                    $(row).attr('deleted', false);
                }
            }

            setDeleted(!active);

            btnArchive.addEventListener("click", function () {
                if ($(btnArchive).attr('status') === 'delete') {
                    setDeleted(true);
                } else {
                    setDeleted(false);
                }

            });

            // Append the inputs to the row
            row.appendChild(input1);
            row.appendChild(input2);
            row.appendChild(btnArchive);

            // Append the row to the container
            container.appendChild(row);
        }

        // Save checklist function (example implementation)
        function saveChecklist() {
            const rows = document.querySelectorAll("#checklistItemsContainer .row");
            const checklistItems = [];

            rows.forEach(row => {
                const inputs = row.querySelectorAll("input");
                const item = {
                    id: row.id ? row.id : null,
                    title: inputs[0].value,
                    priority: inputs[1].value ? parseInt(inputs[1].value) : 0,
                    active: $(row).attr('deleted') === false || $(row).attr('deleted') === 'false'
                };
                checklistItems.push(item);
            });
            if (checklistItems.find(r => !r.title && r.active)) {
                toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                return;
            }
            let route = '/BasicData/CreateSubItems';
            let createSubItemsCommand =
            {
                id: currentProjectTypeId,
                subItems: checklistItems
            };
            ajaxAuthCall('POST', route, createSubItemsCommand, function (res) {
                if (res.success) {
                    closeModalCheckList();
                } else {
                    toastr.error(res.message, 'خطا');
                }
            });
        }
        let currentProjectTypeId = 0;
        function showCheckList(id) {
            let row = dataTableRows.find(r => r.id === id);
            currentProjectTypeId = row.id;
            const container = document.getElementById("checklistItemsContainer");
            container.innerHTML = '';
            const modalHeader = document.getElementById("model_CheckListDataHeader");
            modalHeader.textContent = `چک لیست ${row.title}`;


            let query = `?id=${currentProjectTypeId}`;
            let route = '/BasicData/GetSubItems';

            ajaxGet(route + query, function (items) {
                items.forEach(item => {
                    addChecklistRow(item.id, item.title, item.priority, item.active);
                });
            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        function closeModalCheckList() {
            $('#kt_modal_check_list').modal('hide');
        }
    </script>

    <script>
        let currentNotificationTemplateId = 0;
        function showRules(id) {
            let row = dataTableRows.find(r => r.id === id);
            currentProjectTypeId = row.id;
            currentNotificationTemplateId = row.notificationTemplateId;
            $('#txt_desc').val('');
            $('#smsTemplate').val('');

            let query = `?id=${currentProjectTypeId}`;
            let route = '/BasicData/Get';

            ajaxGet(route + query, function (res) {
                if (res.success) {
                    let result = res.data;
                    $('#txt_desc').val(result.desc);
                    $('#smsTemplate').val(result.notificationTemplateText);
                }
            }, function (err) {
                console.log(err);
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        async function saveRules(button) {
            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable(timeout = 256) {
                setTimeout(() => {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, timeout);
            }

            let route = '/BasicData/Get';
            setDisable();
            let success = false;
            try {
                route = `/BasicData/UpdateDesc`;
                const updateItemDescCommand = {
                    id: currentProjectTypeId,
                    desc: $('#txt_desc').val()
                };
                let res = await ajaxAuthCall('PATCH', route, updateItemDescCommand);
                if (res.success) {
                    toastr.success('اطلاعات ذخیره شد', "موفق");
                    success = true;
                } else {
                    toastr.error(res.message, "خطا");
                }
            } catch (e) {
                console.log(e);
                alert('err')
            }

            if (success) {
                success = false;
                try {
                    route = `/NotificationTemplate/UpdateText`;
                    const updateTemplateTextCommand = {
                        id: currentNotificationTemplateId,
                        text: $('#smsTemplate').val()
                    };
                    let res = await ajaxAuthCall('PATCH', route, updateTemplateTextCommand);
                    if (res.success) {
                        toastr.success('اطلاعات ذخیره شد', "موفق");
                        $('#kt_modal_rules').modal('hide');
                        success = true;
                    } else {
                        toastr.error(res.message, "خطا");
                    }
                } catch (e) {
                    console.log(e);
                    alert('err')
                }
            }
            setEnable(success ? 256 : 0);
        }
    </script>

    <%--پیامک‌های نوبت‌دهی اختصاصی هر نوع پروژه: اتصال مدال kt_modal_projecttype_messages به API--%>
    <script>
        (function () {
            // Modal message type → backend template key (PerProjectTypeTemplateKeys).
            const TYPE_TO_KEY = {
                appointmentReminder: 'ScheduleReminder',
                afterBooking: 'AfterReservSchedule',
                depositReminder: 'DepositPaymentReminder',
                depositExpiredCancellation: 'DepositPaymentExpired',
                appointmentConfirmed: 'ScheduleFinalized',
                appointmentRescheduled: 'ScheduleTimeChanged'
            };
            const KEY_TO_TYPE = Object.fromEntries(Object.entries(TYPE_TO_KEY).map(([type, key]) => [key, type]));

            // Modal keyword → placeholder actually replaced by the backend senders (Studio.Domain/NotifyHelper).
            // Texts are stored in backend format so the SMS senders can fill them in.
            const TOKEN_MAP = {
                '{{CustomerTitle}}': '{{عنوان خانواده}}',
                '{{Date}}': '{{تاریخ نوبت}}',
                '{{Time}}': '{{ساعت نوبت}}',
                '{{AppointmentSubject}}': '{{موضوع نوبت}}',
                '{{PaymentLink}}': '{{لینک}}',
                '{{Amount}}': '{{مبلغ}}',
                '{{CustomerPanelLink}}': '{{لینک پنل مشتری}}'
            };
            const replaceAll = (text, map) => Object.entries(map)
                .reduce((acc, [from, to]) => acc.split(from).join(to), text || '');
            const toBackendText = (text) => replaceAll(text, TOKEN_MAP);
            const toModalText = (text) => replaceAll(text,
                Object.fromEntries(Object.entries(TOKEN_MAP).map(([modal, backend]) => [backend, modal])));

            function toRecipient(t) {
                if (t.sendToMother && !t.sendToFather) return 'female';
                if (t.sendToFather && !t.sendToMother) return 'male';
                return 'both';
            }

            window.SmsTemplatesAdapter = {
                async load(projectTypeId) {
                    const res = await ajaxAuthCall('GET',
                        '/NotificationTemplate/GetProjectTypeTemplates?projectTypeId=' + encodeURIComponent(projectTypeId), null);
                    if (!res || res.success === false) {
                        throw new Error((res && res.message) || 'دریافت تنظیمات پیامک انجام نشد');
                    }
                    return {
                        templates: (res.data.templates || [])
                            .filter(t => KEY_TO_TYPE[t.key])
                            .map(t => ({
                                type: KEY_TO_TYPE[t.key],
                                enabled: t.isTextOnly === true || t.active === true,
                                recipient: toRecipient(t),
                                text: toModalText(t.text),
                                hours: t.canSetSendHoursToEvent ? Number(t.sendHoursToEvent) || 0 : undefined
                            }))
                    };
                },
                async save(payload) {
                    const body = {
                        projectTypeId: Number(payload.projectId),
                        templates: payload.templates
                            .filter(t => TYPE_TO_KEY[t.type])
                            .map(t => ({
                                key: TYPE_TO_KEY[t.type],
                                active: !!t.enabled,
                                sendToMother: t.recipient !== 'male',
                                sendToFather: t.recipient !== 'female',
                                text: toBackendText(t.text),
                                sendHoursToEvent: Number.isInteger(t.hours) ? t.hours : null
                            }))
                    };
                    try {
                        return await ajaxAuthCall('PUT', '/NotificationTemplate/SaveProjectTypeTemplates', body);
                    } catch (err) {
                        // Validation errors (400) are already toasted per field by ajaxAuthCall.
                        throw new Error(getApiErrorMessage(err) || 'خطا در ارتباط با سرور');
                    }
                }
            };
        })();

        // Called by the 🔔 button of each project type row.
        function showProjectTypeMessages(id) {
            const modal = window.kt_modal_projecttype_messages;
            if (!modal) return;
            modal.setProjects(dataTableRows.map(r => ({ id: r.id, title: r.title })));
            modal.open(id);
        }
    </script>

    <script>
        function openStudioShiftScheduleModal(hallId) {
            let row = dataTableRows.find(r => r.id === hallId);
            $('#modalSalonSubtitle').html(row.title);
            const today = '<%Response.Write(DateTime.Now.ToShamsi());%>';
            const [year, month, day] = today.split('/');
            loadHallCalendarData(hallId, parseInt(year), parseInt(month));
            $('#studioShiftScheduleModal').modal('show');
        }
    </script>

    <script>
        /* SMS Template Manager — Metronic / Bootstrap 5 — ES2019+
           مقداردهی واقعی نوع پروژه: kt_modal_projecttype_messages.setProjects([{id: 12, title: 'بارداری'}, ...])
           بازکردن: kt_modal_projecttype_messages.open(12)
           قرارداد API و مثال اتصال سرور در README-FA.md آمده است.
        */
        (function (window, document) {
            'use strict';

            const MODAL_ID = 'kt_modal_projecttype_messages';
            // 'Description' is not offered: no backend sender replaces it (see SmsTemplatesAdapter TOKEN_MAP).
            const BASE_KEYS = ['CustomerTitle', 'Date', 'Time', 'AppointmentSubject'];
            const PAYMENT_KEYS = [...BASE_KEYS, 'PaymentLink', 'Amount'];
            // Only the messages the backend sends by itself; the deposit texts are filled in the payment popup.
            const APPOINTMENT_KEYS = [...BASE_KEYS, 'CustomerPanelLink'];

            const KEYWORDS = {
                CustomerTitle: { label: 'عنوان مشتری', sample: 'خانواده احمدی' },
                Date: { label: 'تاریخ', sample: '۱۴۰۵/۰۸/۱۲' },
                Time: { label: 'ساعت', sample: '۱۶:۳۰' },
                AppointmentSubject: { label: 'موضوع نوبت', sample: 'عکاسی بارداری' },
                Description: { label: 'توضیحات', sample: 'لطفاً ۱۵ دقیقه زودتر تشریف بیاورید.' },
                PaymentLink: { label: 'لینک', sample: 'https://example.com/pay/123' },
                Amount: { label: 'مبلغ', sample: '۱٬۵۰۰٬۰۰۰ تومان' },
                CustomerPanelLink: { label: 'لینک پنل مشتری', sample: window.location.origin + '/panel' }
            };

            const TYPES = [
                { key: 'appointmentReminder', title: 'یادآوری نوبت', hint: 'پیش از زمان نوبت (برای نوبت گذشته ارسال نمی‌شود)', icon: 'bell', keywords: APPOINTMENT_KEYS, hasHours: true },
                { key: 'afterBooking', title: 'پس از رزرو نوبت', hint: 'پس از ثبت نوبت؛ فقط برای نوبت آینده‌ای که پرداخت بیعانه برایش الزامی است ارسال می‌شود', icon: 'calendar', keywords: APPOINTMENT_KEYS },
                // textOnly: no on/off switch and no recipients; the text is the default of the deposit payment popup.
                { key: 'depositReminder', title: 'یادآور پرداخت بیعانه', hint: 'متن پیش‌فرض پیامک لینک پرداخت در پنجره پرداخت بیعانه', icon: 'credit', keywords: PAYMENT_KEYS, textOnly: true },
                { key: 'depositExpiredCancellation', title: 'لغو نوبت و منقضی شدن لینک پرداخت بیعانه', hint: 'متن پیش‌فرض پیامک لغو در پنجره پرداخت بیعانه', icon: 'clock', keywords: BASE_KEYS, textOnly: true },
                { key: 'appointmentConfirmed', title: 'قطعی شدن نوبت', hint: 'پس از پرداخت اولین بیعانه (حضوری یا آنلاین)', icon: 'check', keywords: APPOINTMENT_KEYS },
                { key: 'appointmentRescheduled', title: 'تغییر زمان نوبت', hint: 'پس از تغییر تاریخ یا ساعت نوبت', icon: 'repeat', keywords: APPOINTMENT_KEYS }
            ];

            const SVG_PATHS = {
                bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
                calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
                credit: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
                clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
                check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
                repeat: '<path d="M18 8H5l3-3M6 16h13l-3 3M5 8a7 7 0 0 0-1 8M19 16a7 7 0 0 0 1-8"/>',
                link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>'
            };
            const iconSvg = (key) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_PATHS[key] || SVG_PATHS.bell}</svg>`;
            const tokenOf = (key) => `{{${key}}}`;

            // Real project types are supplied by showProjectTypeMessages() via setProjects().
            const INITIAL_PROJECTS = [];

            // حالت آزمایشی: تا زمانی که SmsTemplatesAdapter تعریف نشود فقط مرورگر خودتان ذخیره می‌کند.
            const DEMO_ADAPTER = {
                async load(projectId) {
                    const raw = window.localStorage.getItem('stm-demo:' + projectId);
                    return raw ? JSON.parse(raw) : null;
                },
                async save(payload) {
                    window.localStorage.setItem('stm-demo:' + payload.projectId, JSON.stringify(payload));
                    return { success: true };
                }
            };

            const state = {
                root: null, els: {}, initialized: false,
                projects: INITIAL_PROJECTS.slice(), projectId: null,
                messageKey: TYPES[0].key, cache: new Map(), dirty: new Set(),
                loading: false, saving: false, loadFailed: false, requestVersion: 0,
                toastTimer: null
            };

            function el(id) { return document.getElementById(id); }
            function fa(num) { return Number(num).toLocaleString('fa-IR'); }
            function getAdapter() { return window.SmsTemplatesAdapter || DEMO_ADAPTER; }
            function newDefaults() {
                const result = {};
                TYPES.forEach(type => { result[type.key] = { enabled: !!type.textOnly, recipient: 'both', text: '', hours: type.hasHours ? 24 : undefined }; });
                return result;
            }
            function normalize(raw) {
                const normalized = newDefaults();
                const source = raw && (raw.templates || raw.messages || raw);
                TYPES.forEach(type => {
                    let incoming = null;
                    if (Array.isArray(source)) incoming = source.find(x => x && (x.type === type.key || x.key === type.key));
                    else if (source && typeof source === 'object') incoming = source[type.key];
                    if (!incoming) return;
                    normalized[type.key] = {
                        enabled: !!type.textOnly || incoming.enabled === true || incoming.enabled === 1,
                        recipient: type.textOnly ? 'both' : ['both', 'female', 'male'].includes(incoming.recipient) ? incoming.recipient : 'both',
                        text: typeof incoming.text === 'string' ? incoming.text : '',
                        hours: type.hasHours && Number.isInteger(incoming.hours) ? incoming.hours : normalized[type.key].hours
                    };
                });
                return normalized;
            }
            function currentTemplate() {
                const project = state.cache.get(String(state.projectId));
                return project ? project[state.messageKey] : null;
            }
            function currentType() { return TYPES.find(x => x.key === state.messageKey) || TYPES[0]; }
            function markDirty() {
                if (state.projectId === null) return;
                state.dirty.add(String(state.projectId));
                paintDirty();
            }
            function paintDirty() {
                const isDirty = state.dirty.has(String(state.projectId));
                state.els.dirty.textContent = isDirty ? '● تغییرات ذخیره‌نشده' : '';
                state.els.footerNote.textContent = isDirty
                    ? 'تغییرات این پروژه هنوز ذخیره نشده است.'
                    : 'تنظیمات مربوط به پروژه انتخاب‌شده است.';
            }
            function flash(msg, kind) {
                if (window.toastr && typeof window.toastr[kind] === 'function') {
                    window.toastr[kind](msg);
                } else {
                    state.els.footerNote.textContent = msg;
                    state.els.footerNote.style.color = kind === 'error' ? '#dc2626' : '#059669';
                    window.clearTimeout(state.toastTimer);
                    state.toastTimer = window.setTimeout(() => {
                        state.els.footerNote.style.color = '';
                        paintDirty();
                    }, 4800);
                }
            }
            function setBusy(busy, saving) {
                state.loading = busy && !saving;
                state.saving = busy && !!saving;
                state.root.querySelector('.stm-content').classList.toggle('is-loading', busy);
                state.els.save.disabled = busy || state.loadFailed || state.projectId == null;
                state.els.saveLabel.textContent = state.saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات';
                state.els.project.disabled = state.loading || state.saving;
            }
            function renderProjects() {
                const select = state.els.project;
                select.replaceChildren();
                state.projects.forEach(project => {
                    const option = document.createElement('option');
                    option.value = String(project.id);
                    option.textContent = project.title;
                    select.appendChild(option);
                });
                if (state.projectId !== null) select.value = String(state.projectId);
                select.disabled = state.projects.length === 0;
            }
            function createNav() {
                state.els.nav.replaceChildren();
                TYPES.forEach(type => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'stm-nav-item';
                    btn.dataset.messageKey = type.key;
                    btn.setAttribute('aria-label', type.title);
                    btn.innerHTML = `<span class="stm-nav-symbol">${iconSvg(type.icon)}</span><span class="stm-nav-copy"><span class="stm-nav-name"></span><span class="stm-nav-state"></span></span>`;
                    btn.querySelector('.stm-nav-name').textContent = type.title;
                    btn.addEventListener('click', () => selectMessage(type.key));
                    state.els.nav.appendChild(btn);
                });
            }
            function paintNav() {
                const templates = state.cache.get(String(state.projectId)) || newDefaults();
                state.els.nav.querySelectorAll('.stm-nav-item').forEach(btn => {
                    const type = btn.dataset.messageKey;
                    const textOnly = !!TYPES.find(t => t.key === type)?.textOnly;
                    const selected = type === state.messageKey;
                    const enabled = !!templates[type].enabled;
                    btn.classList.toggle('is-selected', selected);
                    btn.classList.toggle('is-enabled', enabled);
                    btn.setAttribute('aria-current', selected ? 'true' : 'false');
                    btn.querySelector('.stm-nav-state').textContent = textOnly ? 'متن پیش‌فرض' : enabled ? 'فعال' : 'غیرفعال';
                });
                const switchable = TYPES.filter(t => !t.textOnly);
                const enabledCount = switchable.filter(t => templates[t.key].enabled).length;
                state.els.enabledCount.textContent = `${fa(enabledCount)} از ${fa(switchable.length)} پیامک فعال`;
            }
            function paintTokens() {
                const template = currentTemplate();
                if (!template) return;
                const allowed = currentType().keywords;
                state.els.tokens.replaceChildren();
                let active = 0;
                allowed.forEach(key => {
                    const found = template.text.includes(tokenOf(key));
                    if (found) active++;
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'stm-token' + (found ? ' is-active' : '');
                    button.setAttribute('aria-pressed', String(found));
                    button.title = found ? 'حذف از متن' : 'افزودن به متن';
                    button.innerHTML = `<span class="stm-token-symbol" aria-hidden="true">${found ? '✓' : '+'}</span><span></span>`;
                    button.querySelector('span:last-child').textContent = KEYWORDS[key].label;
                    button.addEventListener('click', () => toggleToken(key));
                    state.els.tokens.appendChild(button);
                });
                state.els.tokenSelection.textContent = `${fa(active)} انتخاب‌شده`;
            }
            function paintPreview() {
                const template = currentTemplate();
                if (!template) return;
                let text = template.text;
                for (const [key, item] of Object.entries(KEYWORDS)) {
                    const replacement = key === 'AppointmentSubject'
                        ? (state.projects.find(x => String(x.id) === String(state.projectId))?.title || item.sample)
                        : item.sample;
                    text = text.split(tokenOf(key)).join(replacement);
                }
                const empty = text.trim().length === 0;
                state.els.preview.textContent = empty ? 'هنوز متنی برای این پیامک نوشته نشده است.' : text;
                state.els.preview.classList.toggle('is-empty', empty);
                state.els.charCount.textContent = `${fa(template.text.length)} کاراکتر`;
            }
            function paintEditor() {
                const template = currentTemplate();
                if (!template) return;
                const type = currentType();
                state.els.messageTitle.textContent = type.title;
                state.els.messageDescription.textContent = type.hint;
                state.els.settingsCard.hidden = !!type.textOnly;
                state.els.textOnlyNote.hidden = !type.textOnly;
                state.els.enabled.checked = template.enabled;
                state.els.editorStatus.textContent = type.textOnly ? 'متن پیش‌فرض' : template.enabled ? 'فعال' : 'غیرفعال';
                state.els.editorStatus.classList.toggle('is-enabled', template.enabled);
                state.els.text.value = template.text;
                state.els.hoursGroup.hidden = !type.hasHours;
                state.els.hours.value = type.hasHours && Number.isInteger(template.hours) ? String(template.hours) : '';
                state.root.querySelectorAll('input[name="stmRecipient"]').forEach(radio => {
                    radio.checked = radio.value === template.recipient;
                });
                paintTokens();
                paintPreview();
                paintNav();
                paintDirty();
            }
            function selectMessage(messageKey) {
                if (state.loading || state.saving) return;
                if (!TYPES.some(t => t.key === messageKey)) return;
                state.messageKey = messageKey;
                paintEditor();
                const active = state.els.nav.querySelector('.stm-nav-item.is-selected');
                if (active && window.matchMedia('(max-width: 767.98px)').matches) {
                    active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }
            }
            function toggleToken(key) {
                const template = currentTemplate();
                const type = currentType();
                if (!template || !type.keywords.includes(key)) return;
                const token = tokenOf(key);
                const textarea = state.els.text;
                const previous = textarea.value;
                let newText;
                let cursor;
                if (previous.includes(token)) {
                    // حذف همه تکرارهای دقیق این کلیدواژه، بدون تغییر باقی متن
                    newText = previous.split(token).join('').replace(/[ \t]{2,}/g, ' ').trim();
                    cursor = newText.length;
                } else {
                    const from = Number.isInteger(textarea.selectionStart) ? textarea.selectionStart : previous.length;
                    const to = Number.isInteger(textarea.selectionEnd) ? textarea.selectionEnd : previous.length;
                    const before = previous.slice(0, from);
                    const after = previous.slice(to);
                    const prefix = before && !/[\s(\[«]/.test(before.slice(-1)) ? ' ' : '';
                    const suffix = after && !/[\s)\]،,.;:!?]/.test(after[0]) ? ' ' : '';
                    newText = before + prefix + token + suffix + after;
                    cursor = (before + prefix + token).length;
                }
                if (newText === previous) return;
                template.text = newText;
                textarea.value = newText;
                textarea.focus({ preventScroll: true });
                textarea.setSelectionRange(cursor, cursor);
                markDirty();
                paintTokens();
                paintPreview();
            }
            function onTextInput() {
                const template = currentTemplate();
                if (!template) return;
                if (template.text !== state.els.text.value) {
                    template.text = state.els.text.value;
                    markDirty();
                }
                paintTokens();
                paintPreview();
            }
            async function loadProject(projectId, force) {
                if (projectId === null || projectId === undefined) return;
                const id = String(projectId);
                state.projectId = id;
                state.els.project.value = id;
                const version = ++state.requestVersion;
                if (!force && state.cache.has(id)) {
                    paintEditor();
                    return;
                }
                state.loadFailed = false;
                setBusy(true, false);
                try {
                    const raw = await getAdapter().load(id);
                    if (version !== state.requestVersion) return;
                    state.cache.set(id, normalize(raw));
                    if (force) state.dirty.delete(id);
                    paintEditor();
                } catch (err) {
                    if (version !== state.requestVersion) return;
                    console.error('SMS template load error:', err);
                    // خطای دریافت را با تنظیمات خالی جایگزین نکنیم تا داده‌ها تصادفاً پاک نشوند.
                    state.loadFailed = true;
                    // برای نمایش موقت فرم از پیش‌فرض استفاده می‌کنیم، ولی ذخیره تا بارگذاری مجدد غیرفعال است.
                    if (!state.cache.has(id)) state.cache.set(id, newDefaults());
                    paintEditor();
                    flash('دریافت تنظیمات با خطا روبه‌رو شد. لطفاً دوباره تلاش کنید.', 'error');
                } finally {
                    if (version === state.requestVersion) setBusy(false, false);
                }
            }
            function getPayload(projectId) {
                const id = projectId === undefined ? state.projectId : projectId;
                if (id == null) return null;
                const templates = state.cache.get(String(id)) || newDefaults();
                return {
                    projectId: String(id),
                    templates: TYPES.map(type => ({
                        type: type.key,
                        enabled: !!type.textOnly || !!templates[type.key].enabled,
                        recipient: type.textOnly ? 'both' : templates[type.key].recipient,
                        text: templates[type.key].text,
                        hours: type.hasHours ? templates[type.key].hours : undefined
                    }))
                };
            }
            async function save() {
                if (state.saving || state.loading || state.projectId === null) return;
                const savingId = String(state.projectId);
                const payload = getPayload(savingId);
                const reminder = payload.templates.find(t => t.type === 'appointmentReminder');
                if (reminder && !Number.isInteger(reminder.hours)) {
                    selectMessage('appointmentReminder');
                    state.els.hours.focus();
                    flash('تعداد ساعت یادآوری نوبت را به‌صورت عدد (۰ تا ۷۲۰) وارد کنید.', 'error');
                    return;
                }
                setBusy(true, true);
                try {
                    const result = await getAdapter().save(payload);
                    if (result === false || (result && result.success === false)) {
                        throw new Error((result && result.message) || 'سرور ذخیره را تأیید نکرد.');
                    }
                    state.dirty.delete(savingId);
                    paintDirty();
                    flash('تنظیمات پیامک با موفقیت ذخیره شد.', 'success');
                    state.root.dispatchEvent(new CustomEvent('sms-templates:saved', { detail: payload }));
                } catch (err) {
                    console.error('SMS template save error:', err);
                    flash('ذخیره تنظیمات انجام نشد: ' + (err.message || 'خطای نامشخص'), 'error');
                } finally {
                    setBusy(false, false);
                }
            }
            function setProjects(items) {
                if (!Array.isArray(items)) throw new TypeError('projects must be an array');
                state.projects = items.filter(item => item && item.id !== undefined && item.id !== null)
                    .map(item => ({ id: String(item.id), title: String(item.title ?? item.name ?? item.id) }));
                if (!state.initialized) return;
                const selectedStillExists = state.projects.some(p => p.id === String(state.projectId));
                const target = selectedStillExists ? String(state.projectId) : (state.projects[0]?.id || null);
                renderProjects();
                if (target !== null) loadProject(target);
                else {
                    state.projectId = null;
                    state.els.save.disabled = true;
                    state.els.footerNote.textContent = 'ابتدا انواع پروژه را معرفی کنید.';
                }
            }
            function init() {
                if (state.initialized) return true;
                state.root = el(MODAL_ID);
                if (!state.root) return false;
                state.els = {
                    project: el('stmProjectSelect'), nav: el('stmMessageNav'),
                    messageTitle: el('stmMessageTitle'), messageDescription: el('stmMessageDescription'),
                    enabled: el('stmEnabled'), editorStatus: el('stmEditorStatus'),
                    text: el('stmMessageText'), tokens: el('stmKeywordList'),
                    enabledCount: el('stmEnabledCount'), charCount: el('stmCharCount'),
                    tokenSelection: el('stmTokenSelection'), preview: el('stmPreview'),
                    dirty: el('stmDirtyLabel'), footerNote: el('stmFooterNote'),
                    save: el('stmSaveButton'), saveLabel: el('stmSaveLabel'),
                    hoursGroup: el('stmHoursGroup'), hours: el('stmSendHours'),
                    settingsCard: el('stmSettingsCard'), textOnlyNote: el('stmTextOnlyNote')
                };
                state.initialized = true;
                createNav();
                renderProjects();
                state.els.project.addEventListener('change', () => loadProject(state.els.project.value));
                state.els.enabled.addEventListener('change', () => {
                    const template = currentTemplate();
                    if (!template) return;
                    template.enabled = state.els.enabled.checked;
                    markDirty();
                    paintNav();
                    state.els.editorStatus.textContent = template.enabled ? 'فعال' : 'غیرفعال';
                    state.els.editorStatus.classList.toggle('is-enabled', template.enabled);
                });
                state.root.querySelectorAll('input[name="stmRecipient"]').forEach(radio => {
                    radio.addEventListener('change', () => {
                        const template = currentTemplate();
                        if (!template || !radio.checked) return;
                        template.recipient = radio.value;
                        markDirty();
                    });
                });
                state.els.hours.addEventListener('input', () => {
                    const template = currentTemplate();
                    if (!template || !currentType().hasHours) return;
                    const raw = convertPersianToEnglishNumbers(state.els.hours.value.trim());
                    template.hours = /^\d+$/.test(raw) ? Math.min(parseInt(raw, 10), 720) : null;
                    markDirty();
                });
                state.els.text.addEventListener('input', onTextInput);
                state.els.save.addEventListener('click', save);
                if (state.projects.length) loadProject(state.projects[0].id);
                return true;
            }
            async function open(projectId) {
                if (!init()) {
                    console.error('kt_modal_projecttype_messages element not found');
                    return;
                }
                if (projectId !== undefined && projectId !== null) {
                    const id = String(projectId);
                    if (state.projects.some(p => p.id === id)) await loadProject(id);
                    else console.warn('Project id not in setProjects list:', id);
                }
                if (window.bootstrap && window.bootstrap.Modal) {
                    window.bootstrap.Modal.getOrCreateInstance(state.root).show();
                } else {
                    // فقط برای پیش‌نمایش مستقل؛ در محصول اصلی Bootstrap 5 را لود کنید.
                    state.root.style.display = 'block';
                    state.root.classList.add('show');
                    state.root.removeAttribute('aria-hidden');
                    state.root.setAttribute('aria-modal', 'true');
                }
            }
            window.kt_modal_projecttype_messages = Object.freeze({
                init, open, setProjects, getPayload,
                reload() { if (state.projectId !== null) return loadProject(state.projectId, true); },
                getTypes() { return TYPES.map(({ key, title, keywords }) => ({ key, title, keywords: keywords.slice() })); },
                getKeywords() { return Object.fromEntries(Object.entries(KEYWORDS).map(([key, value]) => [key, value.label])); }
            });
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', init, { once: true });
            } else {
                init();
            }
        })(window, document);

</script>

    <script src="assets/js/studio-v3/basicdata-v3.js?v=<%Response.Write(Constants.Version); %>"></script>
</asp:Content>
