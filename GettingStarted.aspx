<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" Title="شروع کار با سامانه" %>
<asp:Content ID="GettingStartedBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container"><main id="gettingStartedApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-checklist"></span></span>
      <div><p class="st-crumb">مدیریت آتلیه / شروع کار</p><h1>شروع کار با سامانه</h1><p>این موارد را یک بار مشخص کنید تا نوبت، پرداخت و پروژه بدون توقف ثبت شوند. وضعیت هر مورد از روی اطلاعات ثبت‌شدهٔ شما خوانده می‌شود.</p></div>
    </div>
    <div class="st-actions" data-help-target="gs-skip">
      <a class="st-btn" id="gsSkip" href="Dashboard.aspx">فعلاً رد شو</a>
    </div>
  </header>

  <section class="st-card" id="gsProgress" aria-labelledby="gsProgressTitle" data-help-target="gs-progress" hidden>
    <div class="st-card-head">
      <div><h2 id="gsProgressTitle"></h2><p id="gsProgressText"></p></div>
      <button type="button" class="st-link" id="gsStop" hidden>دیگر خودکار باز نشود</button>
    </div>
    <progress class="st-progress" id="gsBar" aria-labelledby="gsProgressTitle"></progress>
  </section>

  <section class="st-card" id="gsLoading" role="status">
    <span class="st-skeleton is-title" aria-hidden="true"></span><span class="st-skeleton" aria-hidden="true"></span>
    <p class="st-empty">در حال بررسی اطلاعات مجموعه…</p>
  </section>
  <section class="st-card" id="gsError" role="alert" hidden>
    <div class="st-empty"><p id="gsErrorText"></p><button type="button" class="st-btn is-primary" id="gsRetry">تلاش دوباره</button></div>
  </section>

  <section class="st-card" id="gsEssential" aria-labelledby="gsEssentialTitle" data-help-target="gs-essential" hidden>
    <div class="st-card-head">
      <span class="st-tile" aria-hidden="true"><span class="st-i st-i-target"></span></span>
      <div><h2 id="gsEssentialTitle">موارد ضروری</h2><p>بدون این موارد، ثبت نوبت از تقویم، دریافت پرداخت یا صدور فاکتور ممکن نیست.</p></div>
    </div>
    <ol class="st-steps" id="gsEssentialList"></ol>
  </section>

  <section class="st-card" id="gsOptional" aria-labelledby="gsOptionalTitle" data-help-target="gs-optional" hidden>
    <div class="st-card-head">
      <span class="st-tile" aria-hidden="true"><span class="st-i st-i-star"></span></span>
      <div><h2 id="gsOptionalTitle">موارد پیشنهادی</h2><p>هر کدام را که لازم دارید، هر زمان خواستید کامل کنید.</p></div>
    </div>
    <ul class="st-steps" id="gsOptionalList"></ul>
  </section>

</main></div>
</asp:Content>
<asp:Content ID="GettingStartedScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/getting-started-v1.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
