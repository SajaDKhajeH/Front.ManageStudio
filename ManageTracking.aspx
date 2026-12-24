<%@ Page Title="مدیریت پیگیری‌ها" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodePage="65001" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
  <link href="assets/css/studio-v3/studio-admin.css?v=3" rel="stylesheet" />
  <link href="assets/css/studio-v3/manage-tracking-v3.css?v=3" rel="stylesheet" />
  <link href="assets/css/components/tracking-ui-v3-patch.css?v=3" rel="stylesheet" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid"><div id="kt_content_container" class="container-fluid">
<div class="studio-admin mt-root" id="manageTrackingApp" dir="rtl"><div class="f2-container">
  <header class="f2-heading">
    <div class="f2-heading-title"><span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3"/></svg></span><div><p class="st-crumb">مشتریان و پیگیری‌ها / پیگیری‌ها</p><h1>مدیریت پیگیری‌ها</h1><p>جستجو، مشاهده و مدیریت پرونده‌های پیگیری مشتریان آتلیه</p></div></div>
    <div class="f2-heading-actions"><div class="f2-export-wrap" id="mtExportWrap"><button type="button" class="f2-btn f2-btn-outline" id="mtExportBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg>خروجی اکسل</button><div id="mtExportMenu" class="f2-export-menu" hidden><button type="button" data-mt-export="page">خروجی صفحه فعلی</button><button type="button" data-mt-export="all">تمام نتایج فیلترشده</button></div></div></div>
  </header>
  <section class="f2-filter" aria-labelledby="mtFilterHeading">
    <div class="f2-filter-top"><div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2 id="mtFilterHeading">فیلتر پیگیری‌ها</h2><p>شرایط دلخواه را مشخص کنید و «اعمال فیلتر» را بزنید</p></div></div><button class="f2-btn f2-btn-plain" type="button" id="mtExpand" aria-expanded="false" aria-controls="mtAdvanced">فیلترهای بیشتر</button></div>
    <form id="mtFilterForm" novalidate>
      <div class="f2-searchrow"><div class="f2-field f2-grow"><label for="mtSearch">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="mtSearch" class="form-control" placeholder="مشتری، نوع پیگیری، شماره پرونده یا توضیحات" autocomplete="off" enterkeyhint="search"  data-help-target="mt-search"/></div></div><button type="submit" class="f2-btn f2-btn-primary" id="mtApply"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4 4L19 6"/></svg>اعمال فیلتر</button></div>
      <div class="f2-advanced" id="mtAdvanced"><div class="f2-filters-grid mt-filter-grid">
        <div class="f2-field mt-customer-field"><label for="mtCustomerInput">مشتری</label><div class="mt-family-combo"><input type="text" id="mtCustomerInput" class="form-control" autocomplete="off" placeholder="نام یا موبایل مشتری" aria-autocomplete="list" aria-controls="mtCustomerResults" aria-expanded="false"  data-help-target="mt-customer"/><button type="button" id="mtCustomerSearch" class="mt-small-search" aria-label="جستجوی مشتری">جستجو</button><button type="button" id="mtCustomerClear" class="mt-customer-clear" aria-label="حذف مشتری انتخاب‌شده" hidden>×</button></div><div id="mtCustomerResults" class="mt-customer-results" role="listbox" hidden></div><small class="mt-field-help" id="mtCustomerHint">مشتری فقط از فهرست انتخاب می‌شود؛ ثبت مشتری جدید در این صفحه وجود ندارد.</small></div>
        <div class="f2-field"><label for="mtType">نوع پیگیری</label><select class="form-select" id="mtType" data-help-target="mt-type"><option value="">همه انواع پیگیری</option></select></div>
        <div class="f2-field"><label for="mtCreator">ثبت‌کننده پیگیری</label><select class="form-select" id="mtCreator"><option value="">همه ثبت‌کنندگان</option></select></div>
        <div class="f2-field"><label for="mtNextFrom">پیگیری بعدی از تاریخ</label><input class="form-control datepicker" id="mtNextFrom" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱"  data-help-target="mt-next"/></div>
        <div class="f2-field"><label for="mtNextTo">پیگیری بعدی تا تاریخ</label><input class="form-control datepicker" id="mtNextTo" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" /></div>
        <div class="f2-field"><label for="mtFailureReason">علت عدم موفقیت</label><select class="form-select" id="mtFailureReason" data-help-target="mt-failure"><option value="">همه علت‌ها</option></select></div>
        <div class="f2-field mt-checkbox-cell"><label class="mt-checkbox-label" for="mtPendingOnly"><span><strong>فقط پیگیری‌های انجام‌نشده</strong><small>پرونده‌های باز که هنوز بسته نشده‌اند</small></span><input type="checkbox" id="mtPendingOnly"  data-help-target="mt-pending"/></label></div>
      </div></div>
    </form>
    <div class="f2-applied"><div id="mtFilterChips" class="f2-filter-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button id="mtClearAll" type="button" class="f2-clear" hidden>حذف همه فیلترها</button></div>
  </section>
  <section class="f2-results" aria-labelledby="mtResultsHeading">
    <div class="f2-results-head"><div><h2 id="mtResultsHeading">فهرست پرونده‌های پیگیری</h2><p>وضعیت پرونده، آخرین اقدام و سوابق پیگیری را مشاهده کنید</p></div><span class="f2-count"><span id="mtCount">۰</span> پرونده</span></div>
    <div id="mtAlert" class="mt-alert" role="alert" hidden></div>
    <button type="button" id="mtRetry" class="f2-btn f2-btn-light" hidden>تلاش دوباره</button>
    <div id="mtLoading" class="f2-loading" role="status" hidden>در حال دریافت اطلاعات پیگیری‌ها...</div>
    <div id="mtEmpty" class="f2-empty" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4"/></svg><h3>پیگیری‌ای یافت نشد</h3><p>در این بازه پرونده‌ای ثبت نشده یا نتیجه‌ای مطابق فیلترها وجود ندارد.</p></div>
    <div class="f2-tablewrap" id="mtTableWrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" ><table class="f2-table mt-table" aria-label="جدول مدیریت پیگیری‌ها"><thead><tr><th>مشتری</th><th>نوع پیگیری</th><th>وضعیت پرونده</th><th>نتیجه و علت عدم موفقیت</th><th>آخرین پیگیری</th><th>آخرین پیگیری‌کننده</th><th>پیگیری بعدی</th><th>ثبت‌کننده</th><th>تاریخ و ساعت ثبت</th><th>عملیات</th></tr></thead><tbody id="mtTableBody"></tbody></table></div>
    <div id="mtMobileCards" class="f2-mobile-cards" aria-label="کارت‌های پرونده‌های پیگیری"></div>
    <div class="f2-pagination"><button type="button" id="mtPrev" class="f2-btn f2-btn-light">صفحه قبل</button><div class="f2-pages"><span>صفحه <b id="mtPage">۱</b></span><span>کل رکوردها: <b id="mtTotal">۰</b></span></div><label for="mtPageSize" class="f2-pagesize">تعداد نمایش <select id="mtPageSize" class="form-select"><option value="5">۵</option><option value="10" selected>۱۰</option><option value="20">۲۰</option><option value="50">۵۰</option></select></label><button type="button" id="mtNext" class="f2-btn f2-btn-light">صفحه بعد</button></div>
  </section>
</div></div></div></div>
<div id="mtDeleteOverlay" class="mt-overlay" hidden><div class="mt-dialog" role="dialog" aria-modal="true" aria-labelledby="mtDeleteTitle"><div class="mt-dialog-head"><div><h2 id="mtDeleteTitle">حذف پرونده پیگیری</h2><p id="mtDeleteCaseLabel"></p></div><button type="button" id="mtDeleteClose" class="mt-x" aria-label="بستن">×</button></div><div class="mt-dialog-body"><div class="mt-delete-warning">این عملیات پرونده پیگیری را حذف می‌کند، نه صرفاً یکی از سوابق آن را. فقط در صورت داشتن مجوز حذف، تأیید کنید.</div><label class="mt-delete-check"><input type="checkbox" id="mtDeleteConfirm" /> <span>تأیید می‌کنم که قصد حذف این پرونده را دارم.</span></label><div id="mtDeleteError" role="alert" class="mt-inline-error" hidden></div></div><footer class="mt-dialog-foot"><button id="mtDeleteCancel" class="f2-btn f2-btn-light" type="button">انصراف</button><button id="mtDeleteSave" class="f2-btn mt-danger-button" type="button" disabled>حذف پرونده</button></footer></div></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
<script src="assets/js/studio-v3/manage-tracking-excel.js?v=3"></script>
<script src="assets/js/studio-v3/manage-tracking-v3.js?v=<%= Constants.Version %>"></script>
</asp:Content>
