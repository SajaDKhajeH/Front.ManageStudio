<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" Title="حقوق پرسنل" %>
<asp:Content ID="StaffPayHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/staff-pay-v1.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="StaffPayBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container"><main id="staffPayApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-money"></span></span>
      <div><p class="st-crumb">پرسنل و پورسانت / حقوق پرسنل</p><h1>حقوق پرسنل</h1><p>حساب ماه هر نفر با ریز کارها. هر مبلغ نشان می‌دهد از کجا آمده است.</p></div>
    </div>
    <div class="st-actions">
      <a class="st-btn" href="StaffPayRates.aspx" id="spToRates" data-help-target="sp-rates">نرخ‌های حقوق</a>
      <button type="button" class="st-btn" id="spExport" data-help-target="sp-export" disabled>خروجی اکسل</button>
    </div>
  </header>

  <section class="st-card" id="spMonthCard" aria-label="انتخاب ماه" data-help-target="sp-month" hidden>
    <div class="st-pay-month">
      <button type="button" class="st-btn" id="spPrev">ماه قبل</button>
      <select class="form-select" id="spMonth" aria-label="ماه"></select>
      <button type="button" class="st-btn" id="spNext">ماه بعد</button>
      <p class="st-quick-note" data-help-target="sp-trial">حساب آزمایشی است: با حساب خودتان مقایسه کنید. هنوز چیزی تأیید یا پرداخت نمی‌شود و پرسنل این صفحه را نمی‌بینند.</p>
    </div>
  </section>

  <section class="st-card" id="spLoading" role="status">
    <span class="st-skeleton is-title" aria-hidden="true"></span><span class="st-skeleton" aria-hidden="true"></span>
    <p class="st-empty">در حال حساب کردن ماه…</p>
  </section>
  <section class="st-card" id="spError" role="alert" hidden>
    <div class="st-empty"><p id="spErrorText"></p><button type="button" class="st-btn is-primary" id="spRetry">تلاش دوباره</button></div>
  </section>
  <section class="st-card" id="spSetup" hidden>
    <div class="st-empty"><p>برای شروع، در صفحهٔ «نرخ‌های حقوق» تاریخ شروع محاسبه و نرخ هر نقش را مشخص کنید.</p><a class="st-btn is-primary" href="StaffPayRates.aspx">رفتن به نرخ‌ها</a></div>
  </section>

  <div id="spResult" hidden>
    <div class="st-pay-kpis" id="spKpis" data-help-target="sp-kpis"></div>
    <div id="spWarnings"></div>

    <section class="st-card" id="spIssues" aria-labelledby="spIssuesTitle" data-help-target="sp-issues">
      <div class="st-card-head">
        <span class="st-tile" aria-hidden="true"><span class="st-i st-i-alert"></span></span>
        <div><h2 id="spIssuesTitle">کارهایی که هنوز حساب نشده‌اند</h2><p>این کارها در جمع‌ها نیستند. همین‌جا کاملشان کنید تا حق کسی جا نماند.</p></div>
        <span class="st-chip" id="spIssuesCount"></span>
        <button type="button" class="st-link" data-pay-help="issues" aria-label="راهنمای کارهای حساب‌نشده">راهنما</button>
      </div>
      <ul class="st-steps" id="spIssuesList"></ul>
      <button type="button" class="st-link" id="spIssuesMore" hidden></button>
    </section>

    <section class="st-card" id="spPeople" aria-labelledby="spPeopleTitle" data-help-target="sp-people">
      <div class="st-card-head">
        <span class="st-tile" aria-hidden="true"><span class="st-i st-i-users"></span></span>
        <div><h2 id="spPeopleTitle">حساب هر نفر</h2><p>برای دیدن ریز حساب، روی نام بزنید.</p></div>
        <button type="button" class="st-link" data-pay-help="read" aria-label="راهنمای ریز حساب">راهنما</button>
      </div>
      <div id="spPeopleList" class="st-pay-people"></div>
    </section>
  </div>

</main></div>
</asp:Content>
<asp:Content ID="StaffPayScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-common-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-v1.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
