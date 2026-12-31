<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" Title="روندها" %>
<asp:Content ID="FlowsHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/flows-v1.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="FlowsBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container"><main id="flowsApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-refresh"></span></span>
      <div><p class="st-crumb">مدیریت سامانه / روندها</p><h1>روندها</h1><p>بگویید بعد از هر اتفاق چه کاری خودش انجام شود</p></div>
    </div>
    <div class="st-actions">
      <button type="button" class="st-btn is-primary" id="flNew" data-help-target="fl-new" disabled>روند جدید</button>
    </div>
  </header>

  <div class="st-tabs st-flow-tabs" id="flTabs" role="tablist" aria-label="بخش‌های صفحه">
    <button type="button" class="st-btn" role="tab" id="flTab-list" data-tab="list" aria-controls="flList" aria-selected="true"><span class="st-i st-i-list" aria-hidden="true"></span>روندهای من</button>
    <button type="button" class="st-btn" role="tab" id="flTab-history" data-tab="history" data-help-target="fl-history" aria-controls="flHistory" aria-selected="false"><span class="st-i st-i-clock" aria-hidden="true"></span>تاریخچه</button>
  </div>

  <section class="st-card" id="flLoading" role="status">
    <span class="st-skeleton is-title" aria-hidden="true"></span><span class="st-skeleton" aria-hidden="true"></span>
    <p class="st-empty">در حال دریافت روندها…</p>
  </section>
  <section class="st-card" id="flError" role="alert" hidden>
    <div class="st-empty"><p id="flErrorText"></p><button type="button" class="st-btn is-primary" id="flRetry">تلاش دوباره</button></div>
  </section>

  <div id="flList" role="tabpanel" aria-labelledby="flTab-list" hidden>
    <section class="st-card" aria-labelledby="flListTitle" data-help-target="fl-list">
      <div class="st-card-head">
        <span class="st-tile" aria-hidden="true"><span class="st-i st-i-list"></span></span>
        <div><h2 id="flListTitle">روندهای من</h2><p>روند خاموش هیچ کاری نمی‌کند.</p></div>
        <span class="st-chip" id="flCount"></span>
      </div>
      <div id="flNotices"></div>
      <ol class="st-steps" id="flRows"></ol>
      <div class="st-empty" id="flEmpty" hidden><b>هنوز روندی نساخته‌اید</b><p>یکی از نمونه‌های زیر را باز کنید یا «روند جدید» را بزنید.</p></div>
    </section>
    <section class="st-card" aria-labelledby="flSamplesTitle" data-help-target="fl-samples">
      <div class="st-card-head">
        <span class="st-tile" aria-hidden="true"><span class="st-i st-i-star"></span></span>
        <div><h2 id="flSamplesTitle">نمونه‌های آماده</h2><p>نمونه را باز کنید، مرحله یا وضعیت آتلیهٔ خودتان را انتخاب کنید و ذخیره کنید. تا ذخیره نکنید چیزی عوض نمی‌شود.</p></div>
      </div>
      <ol class="st-steps" id="flSamples"></ol>
    </section>
  </div>

  <form id="flEditor" class="st-flow-editor" novalidate hidden aria-labelledby="flEditorTitle"></form>

  <div id="flHistory" role="tabpanel" aria-labelledby="flTab-history" hidden>
    <section class="st-card" aria-labelledby="flHistoryTitle">
      <div class="st-card-head">
        <span class="st-tile" aria-hidden="true"><span class="st-i st-i-clock"></span></span>
        <div><h2 id="flHistoryTitle">تاریخچهٔ اجرا</h2><p>هر روند برای کدام پروژه اجرا شد و چه کرد. اگر کاری انجام نشده باشد، دلیلش نوشته می‌شود.</p></div>
        <span class="st-chip" id="flRunCount"></span>
      </div>
      <form class="st-filter-grid" id="flFilter" novalidate>
        <div class="st-field"><label for="flFlow">روند</label><select id="flFlow" class="form-select"></select></div>
        <div class="st-field"><label for="flState">نتیجه</label><select id="flState" class="form-select">
          <option value="">همه</option><option value="1">کامل انجام شد</option><option value="2">بخشی انجام نشد</option><option value="3">برگشت خورد</option></select></div>
        <div class="st-field"><label for="flSearch">خانواده یا کد پروژه</label><input type="search" id="flSearch" class="form-control" autocomplete="off" maxlength="100" /></div>
        <div class="st-field"><button type="submit" class="st-btn is-primary">اعمال فیلتر</button></div>
      </form>
      <div id="flRuns" class="st-flow-runs" aria-live="polite"></div>
      <div class="st-paging" id="flPaging" hidden>
        <button type="button" class="st-btn is-small" id="flPrev">قبلی</button><span id="flPageText"></span><button type="button" class="st-btn is-small" id="flNext">بعدی</button>
      </div>
    </section>
  </div>

</main></div>
</asp:Content>
<asp:Content ID="FlowsScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-common-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/flows-v1.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
