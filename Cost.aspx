<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-admin.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="/assets/css/studio-v3/cost-v3.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="post d-flex flex-column-fluid" id="kt_post">
      <div id="kt_content_container" class="container-fluid px-0">
        <main class="studio-admin studio-cost-v3" id="costV3Root" dir="rtl">
          <div class="f2-container">
            <header class="f2-heading">
              <div class="f2-heading-title">
                <span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4a4 4 0 0 1 8 0v3M3 12h18"/></svg></span>
                <div><p class="st-crumb">مالی و حسابداری / هزینه‌ها</p><h1>مدیریت هزینه‌ها</h1><p>ثبت، پیگیری و گزارش هزینه‌های آتلیه</p></div>
              </div>
              <div class="f2-heading-actions">
                <div class="f2-export-wrap" id="costV3ExportWrap" hidden>
                  <button type="button" id="costV3ExportBtn" class="f2-btn f2-btn-outline" aria-expanded="false" aria-haspopup="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 17v3h14v-3"/></svg> خروجی اکسل
                  </button>
                  <div id="costV3ExportMenu" class="f2-export-menu" hidden>
                    <button type="button" data-export="page">صفحه فعلی</button>
                    <button type="button" data-export="all">تمام نتایج فیلترشده</button>
                  </div>
                </div>
                <button type="button" id="btn_add" class="f2-btn f2-btn-primary" data-bs-toggle="modal" data-bs-target="#model_AddEditCost" onclick="ResetFeilds()" data-help-target="cost-add">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> افزودن هزینه
                </button>
              </div>
            </header>
            <section class="f2-filter" aria-label="فیلتر هزینه‌ها">
              <div class="f2-filter-top">
                <div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16l-6.5 7.5V20l-3-2v-5.5z"/></svg></span><div><h2>فیلتر هزینه‌ها</h2><p>شرایط دلخواه را مشخص و سپس اعمال کنید</p></div></div>
                <button id="costV3ExpandFilters" type="button" class="f2-btn f2-btn-plain" aria-controls="costV3Advanced" aria-expanded="false">فیلترهای بیشتر</button>
              </div>
              <div class="f2-searchrow">
                <div class="f2-field f2-grow"><label for="filterInput">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="filterInput" class="form-control" placeholder="هزینه، نام شخص یا شماره پیگیری" autocomplete="off" enterkeyhint="search"  data-help-target="cost-search"/></div></div>
                <button type="button" id="filterBtn" class="f2-btn f2-btn-primary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> اعمال فیلتر</button>
              </div>
              <div id="costV3Advanced" class="f2-advanced">
                <div class="f2-filters-grid">
                  <div class="f2-field"><label for="filter_From_Date">از تاریخ پرداخت</label><input type="text" id="filter_From_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱" autocomplete="off"  data-help-target="cost-from"/></div>
                  <div class="f2-field"><label for="filter_To_Date">تا تاریخ پرداخت</label><input type="text" id="filter_To_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" autocomplete="off" /></div>
                  <div class="f2-field"><label for="filter_CauserId">ثبت‌کننده</label><select id="filter_CauserId" class="form-select"><option value="">همه ثبت‌کنندگان</option></select></div>
                  <div class="f2-field"><label for="filter_PaidFrom">پرداخت‌کننده</label><select id="filter_PaidFrom" class="form-select"><option value="">همه پرداخت‌کنندگان</option></select></div>
                  <div class="f2-field"><label for="filter_PaidTo">دریافت‌کننده</label><select id="filter_PaidTo" class="form-select"><option value="">همه دریافت‌کنندگان</option></select></div>
                  <div class="f2-field"><label for="filter_CostType">نوع هزینه</label><select id="filter_CostType" class="form-select" data-help-target="cost-type"><option value="">همه انواع هزینه</option></select></div>
                  <div class="f2-field"><label for="filter_PaidType">روش پرداخت</label><select id="filter_PaidType" class="form-select"><option value="">همه روش‌های پرداخت</option></select></div>
                </div>
              </div>
              <div class="f2-applied"><div id="costV3FilterChips" class="f2-filter-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button type="button" id="costV3ClearFilters" class="f2-clear" hidden>پاک‌کردن فیلترها</button></div>
            </section>
            <section class="f2-results" aria-label="لیست هزینه‌ها">
              <div class="f2-results-head"><div><h2>فهرست هزینه‌ها</h2><p>جزئیات هزینه‌های ثبت‌شده براساس فیلتر انتخابی</p></div><span class="f2-count"><span id="costV3Count">۰</span> هزینه</span></div>
              <div id="costV3Loading" class="f2-loading" role="status" hidden>در حال دریافت هزینه‌ها…</div>
              <div id="costV3Error" class="f2-error" role="alert" hidden></div>
              <div id="costV3Empty" class="f2-empty" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 4h16v16H4zM8 9h8M8 13h8"/></svg><h3>هزینه‌ای پیدا نشد</h3><p>فیلترها را تغییر بده یا هزینه جدیدی ثبت کن.</p></div>
              <div class="f2-tablewrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" ><table class="f2-table cost-v3-table" aria-label="هزینه‌های آتلیه"><thead><tr>
                <th>پرداخت‌کننده</th><th>تاریخ پرداخت</th><th>بابت</th><th id="lblPrice">مبلغ (<span data-currency></span>)</th><th>روش پرداخت</th><th>دریافت‌کننده</th><th>توضیحات</th><th>ثبت‌کننده</th><th>زمان ثبت</th><th>عملیات</th>
              </tr></thead><tbody id="dt_Costs"></tbody></table></div>
              <div id="costV3MobileCards" class="f2-mobile-cards" aria-label="کارت‌های هزینه"></div>
              <div class="cost-v3-summary"><div><span>جمع مبالغ همین صفحه</span><strong id="sumPriceCost">۰</strong></div><small>جمع کل نتایج فیلترشده نیست</small></div>
              <div class="f2-pagination">
                <button type="button" id="prevPageBtn" class="f2-btn f2-btn-light">صفحه قبل</button>
                <div class="f2-pages"><span>صفحه <b id="pageIndex">۱</b></span><span>تعداد کل رکوردها: <b id="countAllTable">۰</b></span></div>
                <label class="f2-pagesize" for="s_pageSize">نمایش <select class="form-select" id="s_pageSize" data-control="select" onchange="loadTableDataCost()"><% Response.Write(PublicMethod.Pagination()); %></select></label>
                <button type="button" id="nextPageBtn" class="f2-btn f2-btn-light">صفحه بعد</button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>

    <div class="modal fade" id="model_AddEditCost" tabindex="-1" aria-hidden="true" aria-labelledby="header_AddEidtCost" dir="rtl">
      <div class="modal-dialog modal-dialog-centered studio-cost-dialog">
        <div class="modal-content">
          <div class="modal-header" id="kt_modal_add_customer_header">
            <div class="cost-v3-modal-title"><span class="cost-v3-modal-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4a4 4 0 0 1 8 0v3"/></svg></span><div><h2 class="fw-bolder" id="header_AddEidtCost">ثبت هزینه</h2><p>اطلاعات پرداخت و جزئیات هزینه را وارد کنید</p></div></div>
            <button type="button" id="btn_close" class="cost-v3-modal-close" aria-label="بستن مدال"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
          </div>
          <div class="modal-body">
            <div id="kt_modal_add_customer_scroll" class="cost-v3-modal-scroll">
              <div class="cost-v3-section-head"><span class="cost-v3-step">۱</span><div><h3>اطلاعات پرداخت</h3><p>فیلدهای ستاره‌دار الزامی هستند</p></div></div>
              <div class="cost-v3-form-grid">
                <div class="cost-v3-field"><label for="co_PaidFrom">شخص پرداخت‌کننده <b aria-hidden="true">*</b></label><select id="co_PaidFrom" class="form-select" required data-help-target="cost-paidfrom"><option value="">انتخاب پرداخت‌کننده</option></select><small id="costV3PaidFromError" class="cost-v3-invalid" hidden>پرداخت‌کننده را مشخص کنید</small></div>
                <div class="cost-v3-field"><label for="co_PaidPrice">مبلغ <b aria-hidden="true">*</b> <span id="costV3CurrencyLabel" data-currency class="cost-v3-help">تومان</span></label><div class="cost-v3-price-wrap"><input type="text" inputmode="numeric" id="co_PaidPrice" class="form-control" placeholder="مثلاً ۱٬۵۰۰٬۰۰۰" autocomplete="off" required  data-help-target="cost-price"/><span id="costV3PriceUnit" data-currency>تومان</span></div><small id="costV3PaidPriceError" class="cost-v3-invalid" hidden>مبلغ باید عدد معتبر بزرگ‌تر از صفر باشد</small></div>
                <div class="cost-v3-field"><label for="co_PaidType">روش پرداخت <b aria-hidden="true">*</b></label><select id="co_PaidType" data-quick-add="payType" class="form-select" required data-help-target="cost-method"><option value="">انتخاب روش پرداخت</option></select><small id="costV3PaidTypeError" class="cost-v3-invalid" hidden>روش پرداخت را انتخاب کنید</small></div>
                <div class="cost-v3-field"><label for="co_PaidDate">تاریخ پرداخت <b aria-hidden="true">*</b></label><input type="text" id="co_PaidDate" class="form-control datepicker" placeholder="۱۴۰۵/۰۸/۲۲" autocomplete="off" required  data-help-target="cost-date"/><small id="costV3PaidDateError" class="cost-v3-invalid" hidden>تاریخ پرداخت را مشخص کنید</small></div>
              </div>
              <div class="cost-v3-section-head cost-v3-extra-head"><span class="cost-v3-step">۲</span><div><h3>جزئیات تکمیلی</h3><p>اطلاعات اختیاری برای گزارش‌گیری دقیق‌تر</p></div></div>
              <div class="cost-v3-form-grid">
                <div class="cost-v3-field"><label for="co_CostType">نوع هزینه</label><select id="co_CostType" data-quick-add="expenseType" class="form-select"><option value="">انتخاب نوع هزینه</option></select></div>
                <div class="cost-v3-field"><label for="co_PaidTo">دریافت‌کننده</label><select id="co_PaidTo" class="form-select"><option value="">انتخاب دریافت‌کننده</option></select></div>
                <div class="cost-v3-field cost-v3-span" data-help-target="cost-project"><label for="co_Project">پروژهٔ مربوط</label><select id="co_Project" class="form-select" aria-describedby="co_ProjectHint"><option value="">بدون پروژه</option></select><small id="co_ProjectHint" class="cost-v3-help">اگر این هزینه مال یک پروژه است، مثل چاپ آلبوم یک مشتری، آن را انتخاب کنید تا در سود همان پروژه حساب شود.</small></div>
                <div class="cost-v3-field cost-v3-span"><label for="co_RefNumber">شماره پیگیری</label><input type="text" id="co_RefNumber" class="form-control" placeholder="در صورت وجود" autocomplete="off" /></div>
                <div class="cost-v3-field cost-v3-span"><label for="co_desc">توضیحات</label><textarea id="co_desc" class="form-control" rows="3" placeholder="توضیحی درباره این هزینه…"></textarea></div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" id="btncancel" class="cost-v3-cancel">انصراف</button>
            <button type="button" id="btn_submitdata" class="cost-v3-save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg><span class="indicator-label">ثبت اطلاعات</span></button>
          </div>
        </div>
      </div>
    </div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="/assets/js/users/forcmb.js"></script>
    <script src="/assets/js/studio-v3/costs-excel-v3.js?v=<%=Constants.Version%>"></script>
    <script src="/assets/js/studio-v3/cost-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
