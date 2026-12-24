<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-admin.css?v=3" />
    <link rel="stylesheet" href="/assets/css/studio-v3/manage-invoice-v3.css?v=<%Response.Write(Constants.Version); %>" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid" id="kt_post">
  <div id="kt_content_container" class="container-fluid">
    <div class="studio-admin studio-invoice-v3" id="studioInvoiceV3" dir="rtl">
      <div class="f2-container">
        <header class="f2-heading">
          <div class="f2-heading-title">
            <span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="2.8" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span>
            <div><p class="st-crumb">مالی و حسابداری / فاکتورها</p><h1>مدیریت فاکتورها</h1><p>جستجو، مشاهده و پیگیری وضعیت مالی فاکتورهای آتلیه</p></div>
          </div>
          <div class="f2-heading-actions">
            <div id="invoiceV3ExportWrap" class="f2-export-wrap" hidden>
              <button type="button" id="invoiceV3ExportBtn" class="f2-btn f2-btn-outline" aria-haspopup="true" aria-expanded="false" data-help-target="inv-export">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg> خروجی اکسل
              </button>
              <div id="invoiceV3ExportMenu" class="f2-export-menu" hidden>
                <button type="button" data-export="page">خروجی صفحه فعلی</button>
                <button type="button" data-export="all">تمام نتایج فیلترشده</button>
              </div>
            </div>
          </div>
        </header>

        <section class="f2-filter" aria-label="فیلتر فاکتورها">
          <div class="f2-filter-top">
            <div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2>فیلتر فاکتورها</h2><p>شرایط جستجو را مشخص کرده و روی اعمال فیلتر بزنید</p></div></div>
            <button type="button" id="invoiceV3ExpandFilters" class="f2-btn f2-btn-plain" aria-expanded="false" aria-controls="invoiceV3Advanced">فیلترهای بیشتر</button>
          </div>
          <div class="f2-searchrow">
            <div class="f2-field f2-grow"><label for="filterInput">جستجوی فاکتور</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="filterInput" class="form-control" placeholder="شماره فاکتور یا عبارت جستجو" autocomplete="off" enterkeyhint="search"  data-help-target="inv-search"/></div></div>
            <button type="button" id="filterBtn" class="f2-btn f2-btn-primary" data-help-target="inv-apply"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> اعمال فیلتر</button>
          </div>
          <div id="invoiceV3Advanced" class="f2-advanced">
            <div class="f2-filters-grid">
              <div class="f2-field"><label for="filter_From_Date">از تاریخ ثبت</label><input id="filter_From_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱" autocomplete="off"  data-help-target="inv-dates"/></div>
              <div class="f2-field"><label for="filter_To_Date">تا تاریخ ثبت</label><input id="filter_To_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" autocomplete="off" /></div>
              <div class="f2-field"><label for="filter_Causer">ثبت‌کننده</label><select id="filter_Causer" class="form-select"><option value="">انتخاب ثبت‌کننده</option></select><small class="inv-creator-hint">در API فعلی، پارامتر این فیلتر ارسال نمی‌شود.</small></div>
              <div class="f2-field inv-family-field"><label for="selector_familyDisplay">مشتری</label>
                <div class="family-selector-container inv-family-selector" id="div_selector_family">
                  <div class="inv-family-search-row">
                    <input type="text" id="selector_familyDisplay" class="form-control" placeholder="نام یا شماره همراه مشتری" autocomplete="off" enterkeyhint="search" aria-label="جستجوی مشتری"  data-help-target="inv-customer"/>
                    <button type="button" id="selector_familySearchButton" class="inv-search-btn" title="جستجوی مشتری" aria-label="جستجوی مشتری"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><span>جستجو</span></button>
                    <button type="button" class="inv-clear-btn" id="selector_familyRemoveButton" title="حذف مشتری انتخاب‌شده" aria-label="پاک کردن مشتری"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                  </div>
                  <div class="family-tags-container" id="project_familyTags"></div>
                  <div class="popup-box-family" id="selector_familypopupBox"><ul class="family-list" id="selector_familyList"></ul></div>
                </div>
                <small class="inv-family-hint">در این صفحه فقط انتخاب مشتری فعال است؛ امکان ثبت مشتری جدید وجود ندارد.</small>
              </div>
            </div>
          </div>
          <div class="f2-applied"><div class="f2-filter-chips" id="invoiceV3FilterChips" data-help-target="inv-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button type="button" id="invoiceV3ClearFilters" class="f2-clear" hidden>پاک‌کردن همه</button></div>
        </section>

        <section class="f2-results" aria-label="فهرست فاکتورها">
          <div class="f2-results-head"><div><h2>فهرست فاکتورها</h2><p id="invoiceV3ResultsDescription">فاکتورهای ثبت‌شده بر اساس فیلتر انتخاب‌شده</p></div><span class="f2-count"><span id="invoiceV3CountLabel">۰</span> فاکتور</span></div>
          <div id="invoiceV3Loading" class="f2-loading" hidden>در حال دریافت فاکتورها...</div>
          <div id="invoiceV3Error" class="f2-error" role="alert" hidden></div>
          <div id="invoiceV3Empty" class="f2-empty" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 9h6M9 13h6"/></svg><h3>فاکتوری پیدا نشد</h3><p>فیلترها را تغییر دهید و دوباره جستجو کنید.</p></div>
          <div class="f2-tablewrap inv-tablewrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" ><table class="f2-table inv-table" aria-label="لیست فاکتورهای ثبت‌شده">
            <colgroup><col style="width:7%"/><col style="width:14%"/><col style="width:9%"/><col style="width:9%"/><col style="width:8%"/><col style="width:9%"/><col style="width:9%"/><col style="width:9%"/><col style="width:9%"/><col style="width:9%"/><col style="width:8%"/></colgroup>
            <thead><tr>
              <th>شماره فاکتور</th><th>عنوان مشتری</th><th>تاریخ ثبت</th>
              <th id="col-i-sum">مجموع فاکتور</th><th id="col-i-discount">مجموع تخفیف</th><th id="col-i-payable">مبلغ قابل پرداخت</th><th id="col-i-inv-bal">مانده بدهی فاکتور</th><th id="col-i-proj-bal">مانده بدهی پروژه</th><th id="col-i-total-bal">مانده بدهی کل</th><th>وضعیت مالی</th><th>عملیات</th>
            </tr></thead><tbody id="dt_Invoice"></tbody>
          </table></div>
          <div id="invoiceV3MobileCards" class="f2-mobile-cards inv-mobile-cards" aria-label="فاکتورها"></div>
          <div class="f2-pagination">
            <button type="button" id="prevPageBtn" class="f2-btn f2-btn-light">صفحه قبل</button>
            <div class="f2-pages"><span>صفحه <b id="pageIndex">1</b></span><span>کل رکوردها: <b id="countAllTable">0</b></span></div>
            <label class="f2-pagesize" for="s_pageSize">تعداد نمایش <select data-control="select" class="form-select" id="s_pageSize" data-help-target="inv-paging"><% Response.Write(PublicMethod.Pagination()); %></select></label>
            <button type="button" id="nextPageBtn" class="f2-btn f2-btn-light">صفحه بعد</button>
          </div>
        </section>
        <p class="f2-footnote">ویرایش فاکتور و دریافت وجه از مدال‌های مشترک Master Page استفاده می‌کنند؛ چاپ با قالب اختصاصی آتلیه انجام می‌شود.</p>
      </div>
    </div>
  </div>
</div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
  <script src="assets/js/basic-data/forcmb.js"></script>
  <script src="assets/js/users/forcmb.js"></script>
  <script src="/assets/js/studio-v3/invoice-excel-v3.js?v=1"></script>
  <script src="/assets/js/components/studio-invoice-template.js?v=<%= Constants.Version %>"></script>
  <script src="/assets/js/studio-v3/manage-invoice-v3.js?v=<%= Constants.Version %>"></script>
</asp:Content>
