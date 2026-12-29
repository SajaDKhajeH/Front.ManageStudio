<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" Title="نرخ‌های حقوق" %>
<asp:Content ID="StaffPayRatesHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/staff-pay-v1.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="StaffPayRatesBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container"><main id="staffPayRatesApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-percent"></span></span>
      <div><p class="st-crumb">پرسنل و پورسانت / نرخ‌های حقوق</p><h1>نرخ‌های حقوق</h1><p>برای هر نقش مشخص کنید چطور حقوق می‌گیرد: ثابت ماهانه، مبلغ برای هر کار، درصد، یا ترکیبی از این‌ها.</p></div>
    </div>
    <div class="st-actions"><a class="st-btn" href="StaffPay.aspx" id="sprToMonth" data-help-target="spr-month">دیدن حساب ماه</a></div>
  </header>

  <section class="st-card" id="sprLoading" role="status">
    <span class="st-skeleton is-title" aria-hidden="true"></span><span class="st-skeleton" aria-hidden="true"></span>
    <p class="st-empty">در حال دریافت نرخ‌ها…</p>
  </section>
  <section class="st-card" id="sprError" role="alert" hidden>
    <div class="st-empty"><p id="sprErrorText"></p><button type="button" class="st-btn is-primary" id="sprRetry">تلاش دوباره</button></div>
  </section>

  <section class="st-card" id="sprSettings" aria-labelledby="sprSettingsTitle" data-help-target="spr-settings" hidden>
    <div class="st-card-head">
      <span class="st-tile" aria-hidden="true"><span class="st-i st-i-calendar"></span></span>
      <div><h2 id="sprSettingsTitle">۱. شروع محاسبه و مرحلهٔ پایان کار</h2><p>کارهای قبل از تاریخ شروع حساب نمی‌شوند. کار طراح و تدوینگر وقتی حساب می‌شود که تایم «انجام شد» بخورد یا پروژه به مرحلهٔ پایان برسد.</p></div>
      <span class="st-chip" id="sprSettingsChip"></span>
      <button type="button" class="st-link" data-pay-help="start" aria-label="راهنمای شروع محاسبه">راهنما</button>
    </div>
    <div class="st-filter-grid">
      <div class="st-field"><label for="sprStart">محاسبه از تاریخ</label><input type="text" class="form-control datepicker" id="sprStart" autocomplete="off" placeholder="۱۴۰۵/۱۰/۰۱"></div>
      <div class="st-field"><label for="sprPhotoStep">پایان کار عکس</label><select class="form-select" id="sprPhotoStep"></select></div>
      <div class="st-field"><label for="sprAlbumStep">پایان کار آلبوم</label><select class="form-select" id="sprAlbumStep"></select></div>
      <div class="st-field"><label for="sprVideoStep">پایان کار فیلم</label><select class="form-select" id="sprVideoStep"></select></div>
      <div class="st-field"><button type="button" class="st-btn is-primary" id="sprSaveSettings">ذخیره</button></div>
    </div>
  </section>

  <section class="st-card" id="sprRoles" aria-labelledby="sprRolesTitle" hidden>
    <div class="st-card-head">
      <span class="st-tile" aria-hidden="true"><span class="st-i st-i-users"></span></span>
      <div><h2 id="sprRolesTitle">۲. نرخ هر نقش</h2><p>نقش را انتخاب کنید. تغییر نرخ از تاریخی که می‌گویید اعمال می‌شود و کارهای قبل از آن با نرخ قبلی می‌مانند.</p></div>
      <button type="button" class="st-link" data-pay-help="methods" aria-label="راهنمای روش‌های پرداخت">راهنما</button>
    </div>
    <div class="st-pay-layout">
      <nav class="st-nav st-pay-nav" id="sprNav" aria-label="نقش‌ها" data-help-target="spr-roles"></nav>
      <div id="sprRole" data-help-target="spr-role"></div>
    </div>
  </section>

</main></div>
</asp:Content>
<asp:Content ID="StaffPayRatesScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-common-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-rates-v1.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
