<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" Title="گزارش‌های مدیریتی" %>
<asp:Content ID="ReportsHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/management-reports-v1.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="ReportsBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container"><main id="reportsApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-chart"></span></span>
      <div><p class="st-crumb">گزارش‌ها و تحلیل / گزارش‌های مدیریتی</p><h1>گزارش‌های مدیریتی</h1><p id="rpPeriodText" aria-live="polite">فروش، دریافتی، سود پروژه‌ها، نوبت‌ها و کار پرسنل در یک صفحه</p></div>
    </div>
    <div class="st-actions">
      <button type="button" class="st-btn" id="rpExport" data-help-target="mr-export" disabled>خروجی اکسل</button>
    </div>
  </header>

  <section class="st-card" aria-label="بازهٔ گزارش">
    <div class="st-filter-grid">
      <div class="st-field"><label for="rpPeriod">بازه</label><select id="rpPeriod" class="form-select" data-help-target="mr-period" disabled></select></div>
      <div class="st-field"><label for="rpCompare">مقایسه با</label><select id="rpCompare" class="form-select" data-help-target="mr-compare" disabled>
        <option value="1">دورهٔ قبل</option><option value="2">همین بازه در سال قبل</option><option value="0">بدون مقایسه</option></select></div>
      <div class="st-field" id="rpLocationField" hidden><label for="rpLocation">لوکیشن</label><select id="rpLocation" class="form-select" data-help-target="mr-location"></select></div>
    </div>
    <form class="st-filter-grid st-rep-custom" id="rpCustom" hidden novalidate>
      <div class="st-field"><label for="rpFrom">از تاریخ</label><input type="text" id="rpFrom" class="form-control datepicker" placeholder="۱۴۰۵/۰۸/۰۱" autocomplete="off" inputmode="numeric" /></div>
      <div class="st-field"><label for="rpTo">تا تاریخ</label><input type="text" id="rpTo" class="form-control datepicker" placeholder="۱۴۰۵/۰۸/۳۰" autocomplete="off" inputmode="numeric" /></div>
      <div class="st-field"><button type="submit" class="st-btn is-primary">نمایش این بازه</button></div>
    </form>
  </section>

  <div class="st-tabs st-rep-tabs" id="rpTabs" role="tablist" aria-label="بخش‌های گزارش" data-help-target="mr-tabs">
    <button type="button" class="st-btn" role="tab" id="rpTab-summary" data-tab="summary" aria-controls="rpBody" aria-selected="true"><span class="st-i st-i-chart" aria-hidden="true"></span>خلاصه</button>
    <button type="button" class="st-btn" role="tab" id="rpTab-finance" data-tab="finance" aria-controls="rpBody" aria-selected="false"><span class="st-i st-i-wallet" aria-hidden="true"></span>مالی</button>
    <button type="button" class="st-btn" role="tab" id="rpTab-projects" data-tab="projects" aria-controls="rpBody" aria-selected="false"><span class="st-i st-i-folder" aria-hidden="true"></span>پروژه‌ها</button>
    <button type="button" class="st-btn" role="tab" id="rpTab-appointments" data-tab="appointments" aria-controls="rpBody" aria-selected="false"><span class="st-i st-i-calendar" aria-hidden="true"></span>نوبت‌ها</button>
    <button type="button" class="st-btn" role="tab" id="rpTab-staff" data-tab="staff" aria-controls="rpBody" aria-selected="false"><span class="st-i st-i-users" aria-hidden="true"></span>پرسنل</button>
  </div>

  <section class="st-card" id="rpLoading" role="status">
    <span class="st-skeleton is-title" aria-hidden="true"></span><span class="st-skeleton" aria-hidden="true"></span>
    <p class="st-empty">در حال آماده کردن گزارش…</p>
  </section>
  <section class="st-card" id="rpError" role="alert" hidden>
    <div class="st-empty"><p id="rpErrorText"></p><button type="button" class="st-btn is-primary" id="rpRetry">تلاش دوباره</button></div>
  </section>
  <div id="rpBody" class="st-rep-body" role="tabpanel" aria-labelledby="rpTab-summary" hidden></div>

</main></div>
</asp:Content>
<asp:Content ID="ReportsScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-common-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/management-reports-v1.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
