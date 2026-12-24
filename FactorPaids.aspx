<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="/assets/css/studio-v3/studio-admin.css?v=<%=Constants.Version%>" />
<link rel="stylesheet" href="/assets/css/studio-v3/factor-paids-v3.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=<%=Constants.Version%>" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid" id="kt_post">
<div id="kt_content_container" class="container-fluid">
  <div class="studio-admin studio-paids-v3" id="studioPaidsV3" dir="rtl">
    <div class="f2-container">
      <header class="f2-heading">
        <div class="f2-heading-title">
          <span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.8" y="5" width="18.4" height="14" rx="3"/><path d="M3 9h18M7 15h4"/></svg></span>
          <div><p class="st-crumb">مالی و حسابداری / پرداختی‌ها</p><h1>مدیریت پرداختی‌ها</h1><p>دریافت‌ها از مشتریان و وجه‌های عودت‌داده‌شده به آن‌ها</p></div>
        </div>
        <div class="f2-heading-actions">
          <div id="paidsV3ExportWrap" class="f2-export-wrap" hidden>
            <button type="button" id="paidsV3ExportBtn" class="f2-btn f2-btn-outline" aria-expanded="false" aria-haspopup="true" data-help-target="paids-export"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg> خروجی اکسل</button>
            <div id="paidsV3ExportMenu" class="f2-export-menu" hidden>
              <button type="button" data-export="page">خروجی صفحه فعلی</button>
              <button type="button" data-export="all">تمام نتایج فیلترشده</button>
            </div>
          </div>
        </div>
      </header>
      <section class="f2-filter" aria-label="فیلتر پرداختی‌ها">
        <div class="f2-filter-top">
          <div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2>فیلتر پرداختی‌ها</h2><p>شرایط موردنظر را انتخاب کرده و فیلتر را اعمال کنید</p></div></div>
          <button type="button" class="f2-btn f2-btn-plain" id="paidsV3ExpandFilters" aria-expanded="false" aria-controls="paidsV3Advanced" data-help-target="paids-more">فیلترهای بیشتر</button>
        </div>
        <div class="f2-searchrow">
          <div class="f2-field pay-kind-field"><label for="filter_PaymentKind">نوع تراکنش</label><select id="filter_PaymentKind" class="form-select" data-help-target="paids-kind"><option value="All" selected>همه</option><option value="Received">دریافت از مشتری</option><option value="Refund">عودت وجه به مشتری</option></select></div>
          <div class="f2-field f2-grow"><label for="filterInput">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="filterInput" class="form-control" placeholder="عبارت جستجو یا شماره پیگیری" autocomplete="off" enterkeyhint="search"  data-help-target="paids-search"/></div></div>
          <button type="button" id="filterBtn" class="f2-btn f2-btn-primary" data-help-target="paids-apply"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4 4L19 6"/></svg> اعمال فیلتر</button>
        </div>
        <div id="paidsV3Advanced" class="f2-advanced">
          <div class="f2-filters-grid">
            <div class="f2-field"><label for="filter_From_Date">از تاریخ</label><input class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱" id="filter_From_Date" autocomplete="off" /></div>
            <div class="f2-field"><label for="filter_To_Date">تا تاریخ</label><input class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" id="filter_To_Date" autocomplete="off" /></div>
            <div class="f2-field"><label for="filter_PaidType">روش پرداخت</label><select id="filter_PaidType" class="form-select"><option value="">همه روش‌های پرداخت</option></select><small class="pay-hint">عودت وجه روش پرداخت ندارد؛ با انتخاب روش، فقط دریافت‌ها نمایش داده می‌شوند.</small></div>
            <div class="f2-field pay-family-field"><label for="selector_familyDisplay">مشتری</label>
              <div class="family-selector-container pay-family-selector" id="div_selector_family">
                <div class="pay-family-row">
                  <input type="text" id="selector_familyDisplay" class="form-control" placeholder="نام، عنوان یا شماره همراه مشتری" autocomplete="off" enterkeyhint="search" aria-label="جستجوی مشتری" />
                  <button type="button" id="selector_familySearchButton" class="pay-search-btn" aria-label="جستجوی مشتری" title="جستجوی مشتری"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><span>جستجو</span></button>
                  <button type="button" id="selector_familyRemoveButton" class="pay-clear-btn" aria-label="پاک کردن انتخاب مشتری" title="پاک کردن مشتری"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                </div>
                <div class="family-tags-container" id="project_familyTags"></div>
                <div class="popup-box-family" id="selector_familypopupBox"><ul class="family-list" id="selector_familyList"></ul></div>
              </div>
              <small class="pay-hint">فقط جستجو و انتخاب؛ ثبت مشتری جدید در این صفحه غیرفعال است.</small>
            </div>
          </div>
        </div>
        <div class="f2-applied"><div id="paidsV3FilterChips" class="f2-filter-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button type="button" id="paidsV3ClearFilters" class="f2-clear" hidden>پاک کردن همه</button></div>
      </section>
      <section class="f2-results" aria-label="فهرست پرداختی‌ها">
        <div class="f2-results-head"><div><h2>فهرست پرداختی‌ها</h2><p>دریافت‌ها و عودت وجه‌ها براساس فیلتر انتخاب‌شده</p></div><span class="f2-count"><span id="paidsV3CountLabel">۰</span> تراکنش</span></div>
        <div class="pay-totals" aria-label="جمع همه نتایج فیلترشده">
          <div class="pay-total is-received"><small>جمع دریافت از مشتری</small><strong><bdi dir="ltr" id="paidsV3TotalReceived">—</bdi> <span id="paidsV3CurReceived"></span></strong></div>
          <div class="pay-total is-refund"><small>جمع عودت وجه به مشتری</small><strong><bdi dir="ltr" id="paidsV3TotalRefunded">—</bdi> <span id="paidsV3CurRefunded"></span></strong></div>
          <div class="pay-total is-net"><small>خالص (دریافت − عودت)</small><strong><bdi dir="ltr" id="paidsV3TotalNet">—</bdi> <span id="paidsV3CurNet"></span></strong></div>
        </div>
        <div id="paidsV3Loading" class="f2-loading" role="status" hidden>در حال دریافت اطلاعات پرداختی‌ها...</div>
        <div id="paidsV3Error" class="f2-error" role="alert" hidden></div>
        <div id="paidsV3Empty" class="f2-empty" hidden><h3>تراکنشی پیدا نشد</h3><p>فیلترها را تغییر دهید و دوباره تلاش کنید.</p></div>
        <div class="f2-tablewrap pay-tablewrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" ><table class="f2-table pay-table" aria-label="پرداختی‌های ثبت‌شده"><thead><tr>
          <th>ردیف</th><th>نوع تراکنش</th><th>عنوان مشتری</th><th id="lblPrice">مبلغ</th><th>روش پرداخت</th><th>شماره پیگیری</th><th>صندوق / بانک</th><th>تاریخ و ساعت تراکنش</th><th>ثبت‌کننده</th><th>تاریخ و ساعت ثبت</th><th>عملیات</th>
        </tr></thead><tbody id="dt_Paid"></tbody></table></div>
        <div id="paidsV3MobileCards" class="f2-mobile-cards pay-cards" aria-label="کارت‌های پرداختی"></div>
        <div class="pay-stats"><span>خالص همین صفحه</span><strong><bdi dir="ltr" id="sumPricePaids">۰</bdi> <span id="paidsV3Currency"></span></strong></div>
        <div class="f2-pagination">
          <button type="button" id="prevPageBtn" class="f2-btn f2-btn-light">صفحه قبل</button>
          <div class="f2-pages"><span>صفحه <b id="pageIndex">۱</b></span><span>کل رکوردها: <b id="countAllTable">۰</b></span></div>
          <label class="f2-pagesize" for="s_pageSize">تعداد نمایش <select data-control="select" class="form-select" id="s_pageSize"><% Response.Write(PublicMethod.Pagination()); %></select></label>
          <button type="button" id="nextPageBtn" class="f2-btn f2-btn-light">صفحه بعد</button>
        </div>
      </section>
    </div>
  </div>
</div></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
  <script src="/assets/js/studio-v3/payments-excel-v3.js?v=<%=Constants.Version%>"></script>
  <script src="/assets/js/studio-v3/factor-paids-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
