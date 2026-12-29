<%@ Page Title="مدیریت چک‌ها" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
  <link href="assets/css/studio-v3/studio-admin.css?v=3" rel="stylesheet" />
  <link href="assets/css/studio-v3/manage-cheque-v3.css?v=1" rel="stylesheet" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid">
<div id="kt_content_container" class="container-fluid">
<div class="studio-admin stc-root" id="manageChequeApp" dir="rtl">
<div class="f2-container">
<header class="f2-heading">
 <div class="f2-heading-title"><span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M7 15h4"/></svg></span><div><p class="st-crumb">مالی و حسابداری / چک‌ها</p><h1>مدیریت چک‌ها</h1><p>پیگیری سررسید، وصول و تاریخچه تغییرات چک‌های دریافتی آتلیه</p></div></div>
 <div class="f2-heading-actions"><div class="f2-export-wrap" id="stcExportWrap" hidden><button type="button" class="f2-btn f2-btn-outline" id="stcExportBtn" data-help-target="chq-export"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg>خروجی اکسل</button><div class="f2-export-menu" id="stcExportMenu" hidden><button type="button" data-stc-export="page">خروجی صفحه فعلی</button><button type="button" data-stc-export="all">تمام نتایج فیلترشده</button></div></div></div>
</header>
<section class="f2-filter" aria-label="فیلتر چک‌ها">
 <div class="f2-filter-top"><div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2>فیلتر چک‌ها</h2><p>برای جستجوی چک‌ها فیلترها را مشخص و اعمال کنید</p></div></div><button type="button" id="stcExpandFilters" class="f2-btn f2-btn-plain" aria-controls="stcAdvanced" aria-expanded="false" data-help-target="chq-status">فیلترهای بیشتر</button></div>
 <form id="stcFilterForm" novalidate>
 <div class="f2-searchrow"><div class="f2-field f2-grow"><label for="stcSearch">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="stcSearch" class="form-control" placeholder="شماره چک، صاحب چک، مشتری یا کد پروژه" autocomplete="off"  data-help-target="chq-search"/></div></div><button id="stcApply" type="submit" class="f2-btn f2-btn-primary" data-help-target="chq-apply">اعمال فیلتر <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4 4L19 6"/></svg></button></div>
 <div class="f2-advanced" id="stcAdvanced"><div class="f2-filters-grid stc-filter-grid">
  <div class="f2-field stc-family-field"><label for="stcCustomerInput">مشتری</label><div class="stc-family-combo"><input type="text" id="stcCustomerInput" class="form-control" autocomplete="off" placeholder="نام یا شماره موبایل مشتری" aria-autocomplete="list" aria-expanded="false" aria-controls="stcCustomerResults"/><button type="button" class="stc-small-btn" id="stcCustomerSearch" aria-label="جستجوی مشتری">جستجو</button><button type="button" id="stcCustomerClear" class="stc-clear-customer" aria-label="پاک کردن مشتری" hidden>×</button></div><div id="stcCustomerResults" class="stc-family-results" role="listbox" hidden></div><small class="stc-hint">فقط انتخاب مشتری ثبت‌شده؛ افزودن مشتری جدید غیرفعال است.</small></div>
  <div class="f2-field"><label for="stcDueFrom">سررسید از تاریخ</label><input id="stcDueFrom" type="text" class="form-control stc-date datepicker" inputmode="numeric" maxlength="10" placeholder="۱۴۰۵/۰۸/۰۱" autocomplete="off" /></div>
  <div class="f2-field"><label for="stcDueTo">سررسید تا تاریخ</label><input id="stcDueTo" type="text" class="form-control stc-date datepicker" inputmode="numeric" maxlength="10" placeholder="۱۴۰۵/۰۸/۳۰" autocomplete="off" /></div>
  <div class="f2-field"><label for="stcStatus">وضعیت چک</label><select id="stcStatus" class="form-select"><option value="">تمام وضعیت‌ها</option><option value="Pending">در انتظار وصول</option><option value="Cleared">پاس شده</option><option value="Overdue">سررسید گذشته</option><option value="Bounced">برگشت خورده</option><option value="Returned">عودت داده شده</option></select></div>
  <div class="f2-field"><label for="stcAmountMin">حداقل مبلغ (<span data-currency>ریال</span>)</label><input id="stcAmountMin" type="text" inputmode="numeric" class="form-control" placeholder="از مبلغ" autocomplete="off"/></div>
  <div class="f2-field"><label for="stcAmountMax">حداکثر مبلغ (<span data-currency>ریال</span>)</label><input id="stcAmountMax" type="text" inputmode="numeric" class="form-control" placeholder="تا مبلغ" autocomplete="off"/></div>
 </div></div>
 </form>
 <div class="f2-applied"><div id="stcFilterChips" class="f2-filter-chips" data-help-target="chq-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button type="button" id="stcClearAll" class="f2-clear" hidden>پاک‌کردن همه</button></div>
</section>
<section class="f2-results" aria-label="فهرست چک‌ها">
 <div class="f2-results-head"><div><h2>فهرست چک‌های دریافتی</h2><p>وضعیت و جزئیات هر چک را مشاهده یا مدیریت کنید</p></div><span class="f2-count"><span id="stcCount">۰</span> چک</span></div>
 <div class="stc-alert" id="stcAlert" role="status" hidden></div><div id="stcLoading" class="f2-loading" hidden>در حال دریافت اطلاعات چک‌ها...</div>
 <div id="stcEmpty" class="f2-empty" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10h10M7 14h6"/></svg><h3>چکی پیدا نشد</h3><p>هنوز چکی ثبت نشده یا چکی مطابق فیلترهای انتخابی وجود ندارد.</p></div>
 <div id="stcTableWrap" class="f2-tablewrap" data-help-target="chq-table"><table class="f2-table stc-table" aria-label="چک‌های دریافتی"><thead><tr><th>مشتری</th><th>مبلغ (<span data-currency>ریال</span>)</th><th>صاحب چک</th><th>شماره چک</th><th>تاریخ سررسید</th><th>وضعیت</th><th>تاریخ و ساعت ثبت</th><th>ثبت‌کننده</th><th>کد پروژه</th><th>عملیات</th></tr></thead><tbody id="stcTableBody"></tbody></table></div>
 <div class="f2-mobile-cards" id="stcMobileCards"></div>
 <div class="stc-total"><span>جمع مبالغ صفحه فعلی</span><strong id="stcPageAmount">۰ <span data-currency>ریال</span></strong><small>چک‌های در انتظار وصول، دریافت نقدی محسوب نمی‌شوند.</small></div>
 <div class="f2-pagination"><button type="button" id="stcPrev" class="f2-btn f2-btn-light">صفحه قبل</button><div class="f2-pages"><span>صفحه <b id="stcPage">۱</b></span><span>کل رکوردها: <b id="stcTotal">۰</b></span></div><label class="f2-pagesize" for="stcPageSize">تعداد نمایش<select class="form-select" id="stcPageSize"><option value="5">۵</option><option value="10" selected>۱۰</option><option value="20">۲۰</option><option value="50">۵۰</option></select></label><button type="button" id="stcNext" class="f2-btn f2-btn-light">صفحه بعد</button></div>
</section>
</div></div></div></div>
<!-- Modal is scoped to this page, never mutates the existing payment modal in Master -->
<div class="stc-overlay" id="stcModalOverlay" hidden><div class="stc-dialog" role="dialog" aria-modal="true" aria-labelledby="stcModalTitle"><header class="stc-dialog-head"><div><h2 id="stcModalTitle">مدیریت چک</h2><p id="stcModalSubtitle"></p></div><button type="button" class="stc-modal-close" id="stcModalClose" aria-label="بستن">×</button></header><div class="stc-dialog-body">
 <form id="stcEditForm" hidden novalidate><div class="stc-form-grid">
 <div class="f2-field"><label for="stcEditAmount">مبلغ (<span data-currency>ریال</span>) <b>*</b></label><input id="stcEditAmount" class="form-control" inputmode="numeric" required/></div>
 <div class="f2-field"><label for="stcEditOwner">صاحب چک <b>*</b></label><input id="stcEditOwner" class="form-control" maxlength="200" required/></div>
 <div class="f2-field"><label for="stcEditBank">بانک <b>*</b></label><input id="stcEditBank" class="form-control" maxlength="120" required/></div>
 <div class="f2-field"><label for="stcEditBranch">شعبه بانک</label><input id="stcEditBranch" class="form-control" maxlength="150"/></div>
 <div class="f2-field"><label for="stcEditNumber">شماره چک <b>*</b></label><input id="stcEditNumber" class="form-control" maxlength="64" required/></div>
 <div class="f2-field"><label for="stcEditDueDate">تاریخ سررسید شمسی <b>*</b></label><input id="stcEditDueDate" class="form-control stc-date datepicker" maxlength="10" inputmode="numeric" required placeholder="۱۴۰۵/۰۹/۲۰"/></div>
 <div class="f2-field stc-wide"><label for="stcEditDesc">توضیحات</label><textarea class="form-control" id="stcEditDesc" maxlength="1000" rows="3"></textarea></div>
 </div></form>
 <form id="stcStatusForm" hidden novalidate><div class="stc-form-grid"><div class="f2-field stc-wide"><label for="stcNewStatus">وضعیت جدید <b>*</b></label><select id="stcNewStatus" class="form-select" required><option value="Pending">در انتظار وصول</option><option value="Cleared">پاس شده</option><option value="Bounced">برگشت خورده</option><option value="Returned">عودت داده شده</option></select></div><div id="stcClearedFields" class="stc-wide stc-form-grid" hidden><div class="f2-field"><label for="stcClearedDate">تاریخ وصول <b>*</b></label><input id="stcClearedDate" class="form-control stc-date datepicker" placeholder="۱۴۰۵/۰۹/۲۰" maxlength="10" inputmode="numeric"/></div><div class="f2-field"><label for="stcCashBank">حساب مقصد <b>*</b></label><select id="stcCashBank" data-quick-add="fundBank" class="form-select"><option value="">انتخاب صندوق یا بانک</option></select></div></div><div class="f2-field stc-wide"><label for="stcStatusNote">علت تغییر وضعیت <b>*</b></label><textarea id="stcStatusNote" class="form-control" rows="3" maxlength="1000" placeholder="دلیل تغییر وضعیت را بنویسید"></textarea></div></div><p class="stc-hint">وضعیت «سررسید گذشته» به‌صورت خودکار از تاریخ سررسید محاسبه می‌شود. تغییر وضعیت پاس‌شده ممکن است سند مالی ایجاد کند و فقط پس از تأیید سرور نهایی است.</p></form>
 <section id="stcHistoryPanel" hidden><div id="stcHistoryLoading">در حال دریافت تاریخچه...</div><ol id="stcHistoryList" class="stc-timeline"></ol></section>
 <section id="stcDeletePanel" hidden><p class="stc-delete-warning">آیا از حذف این چک مطمئنید؟ چک حذف‌شده از فهرست عادی پنهان می‌شود؛ سابقه حذف و اطلاعات قبلی باید در لاگ سمت سرور حفظ شود.</p><div class="f2-field"><label for="stcDeleteReason">دلیل حذف <b>*</b></label><textarea id="stcDeleteReason" class="form-control" maxlength="1000" rows="2"></textarea></div></section>
 <div class="stc-form-error" id="stcFormError" role="alert" hidden></div></div><footer class="stc-dialog-foot"><button type="button" id="stcModalCancel" class="f2-btn f2-btn-light">انصراف</button><button type="button" id="stcModalSave" class="f2-btn f2-btn-primary">ذخیره تغییرات</button></footer></div></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
  <script src="assets/js/studio-v3/manage-cheque-excel.js?v=1"></script>
  <script src="assets/js/studio-v3/manage-cheque-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
