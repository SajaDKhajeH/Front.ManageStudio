<%@ Page Title="گزارش‌های مدیریتی آتلیه" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="ManagementReports.aspx.cs" Inherits="AdakStudio.ManagementReports" CodePage="65001" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
  <link rel="stylesheet" href="assets/css/studio-v3/studio-reports-v1.css?v=2.0.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container">
 <main id="srApp" class="sr-app" dir="rtl" data-mode="live" aria-label="گزارش‌های مدیریتی آتلیه">
   <div class="sr-header">
     <div class="sr-header-brand"><span class="sr-icon-bubble sr-main-logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19V8m5 11V5m5 14v-7m5 7V3" stroke-linecap="round"/><path d="M3 3h3m3 0h3m3 0h3" opacity=".5"/></svg></span><div><div class="sr-eyebrow">STUDIO INSIGHTS <span class="sr-dot"></span> مرکز تحلیل عملکرد</div><h1>گزارش‌های مدیریتی</h1><p>تصمیم‌های بهتر با تصویری روشن از عملکرد آتلیه</p></div></div>
     <div class="sr-header-actions"><span class="sr-data-badge" id="srDataBadge">وضعیت داده: در حال بررسی</span><button class="sr-btn sr-btn-light" type="button" id="srPrintButton"><span class="sr-ico" data-symbol="print"></span> چاپ گزارش</button><button class="sr-btn sr-btn-main" type="button" id="srExportTop"><span class="sr-ico" data-symbol="download"></span> خروجی اکسل</button></div>
   </div>
   <div class="sr-workspace">
     <aside class="sr-side" aria-label="دسته‌بندی گزارش‌ها"><div class="sr-side-head"><div class="sr-side-mark">R</div><div><strong>مرکز گزارش‌ها</strong><span>گزارش مورد نظر را انتخاب کنید</span></div></div><nav id="srNavigation" class="sr-navigation"></nav><div class="sr-side-footer"><span class="sr-ico" data-symbol="shield"></span><span>نمایش گزارش‌ها بر اساس دسترسی کاربر</span></div></aside>
     <div class="sr-content">
       <section class="sr-report-intro"><div class="sr-report-heading"><span id="srReportIcon" class="sr-report-symbol">◈</span><div><span class="sr-section-overline" id="srReportGroup">نمای کلی</span><h2 id="srReportTitle">نمای کلی عملکرد آتلیه</h2><p id="srReportDescription">گزارش‌های فروش، تولید و منابع انسانی در یک صفحه</p></div></div><div class="sr-intro-right"><div class="sr-select-shell"><label for="srYear">سال گزارش</label><select id="srYear"><option value="1405">۱۴۰۵</option><option value="1404" selected>۱۴۰۴</option><option value="1403">۱۴۰۳</option><option value="1402">۱۴۰۲</option><option value="1401">۱۴۰۱</option><option value="1400">۱۴۰۰</option></select></div><div class="sr-select-shell"><label for="srMonth">ماه</label><select id="srMonth"><option value="all">تمام سال</option><option value="1">فروردین</option><option value="2">اردیبهشت</option><option value="3">خرداد</option><option value="4">تیر</option><option value="5">مرداد</option><option value="6">شهریور</option><option value="7">مهر</option><option value="8">آبان</option><option value="9">آذر</option><option value="10">دی</option><option value="11">بهمن</option><option value="12">اسفند</option></select></div></div></section>
       <section class="sr-panel sr-filters" aria-labelledby="srFiltersTitle"><div class="sr-panel-heading"><div class="sr-heading-title"><span class="sr-small-icon"><span class="sr-ico" data-symbol="filter"></span></span><div><h3 id="srFiltersTitle">فیلترهای این گزارش</h3><p>فیلترها متناسب با گزارش انتخابی تغییر می‌کنند</p></div></div><button id="srResetFilters" type="button" class="sr-link-button"><span class="sr-ico" data-symbol="reset"></span> پاک کردن فیلترها</button></div><div class="sr-filter-fields" id="srFiltersGrid"><div class="sr-field sr-filter-search"><label for="srSearch">جستجو</label><div class="sr-input-wrap"><span class="sr-ico" data-symbol="search"></span><input type="search" id="srSearch" placeholder="جستجو در اطلاعات گزارش..." autocomplete="off"></div></div><div id="srSpecificFilters" class="sr-dynamic-filters"></div><button class="sr-btn sr-btn-main sr-filter-button" id="srApplyFilters" type="button"><span class="sr-ico" data-symbol="check"></span> اعمال فیلتر</button></div><div class="sr-filter-summary"><span class="sr-info-dot"></span><span id="srFilterHint">داده‌های گزارش بر اساس بازه انتخابی نمایش داده می‌شود</span></div></section>
       <section class="sr-kpis" id="srKpis" aria-label="شاخص‌های کلیدی گزارش"></section>
       <section class="sr-charts" aria-label="نمودارهای گزارش"><article class="sr-panel sr-chart-primary"><div class="sr-panel-heading"><div class="sr-heading-title"><span class="sr-small-icon violet"><span class="sr-ico" data-symbol="chart"></span></span><div><h3 id="srTrendTitle">روند تغییرات</h3><p id="srTrendSubtitle">روند ماهانه شاخص منتخب</p></div></div><div class="sr-segment" role="group" aria-label="نوع نمایش نمودار"><button type="button" id="srChartLine" class="active">روند</button><button type="button" id="srChartBar">میله‌ای</button></div></div><div id="srTrendChart" class="sr-chart-area"><div class="sr-chart-loading">در حال آماده‌سازی نمودار...</div></div><div class="sr-chart-foot"><span class="sr-chart-indicator"><i></i><span id="srTrendLegend">تعداد پروژه</span></span><span id="srTrendFootnote">براساس اطلاعات بازه انتخاب‌شده</span></div></article><article class="sr-panel sr-chart-secondary"><div class="sr-panel-heading"><div class="sr-heading-title"><span class="sr-small-icon teal"><span class="sr-ico" data-symbol="pie"></span></span><div><h3 id="srBreakdownTitle">ترکیب عملکرد</h3><p id="srBreakdownSubtitle">سهم دسته‌ها از کل</p></div></div></div><div id="srBreakdownChart" class="sr-breakdown-view"></div><div class="sr-side-note" id="srBreakdownFootnote">سهم هر گروه از کل شاخص مورد بررسی</div></article></section>
       <section class="sr-panel sr-list-panel" aria-labelledby="srListTitle"><div class="sr-panel-heading sr-list-head"><div class="sr-heading-title"><span class="sr-small-icon"><span class="sr-ico" data-symbol="table"></span></span><div><h3 id="srListTitle">جزئیات گزارش</h3><p id="srTableDescription">همه ردیف‌های قابل بررسی در یک جدول</p></div></div><div class="sr-list-actions"><span class="sr-count-pill"><b id="srRowCount">۰</b> رکورد</span><div class="sr-segment" role="group" aria-label="حالت نمایش"><button type="button" id="srShowChartTable" class="active">جدول</button><button type="button" id="srShowCards">کارت‌ها</button></div><button class="sr-btn sr-btn-outline" id="srExportTable" type="button"><span class="sr-ico" data-symbol="download"></span> اکسل</button></div></div><div class="sr-table-scroll" id="srTableScroll"><table class="sr-data-table"><thead id="srTableHead"></thead><tbody id="srTableBody"></tbody></table></div><div id="srDataCards" class="sr-data-cards" hidden></div><div id="srEmpty" class="sr-empty-state" hidden><span class="sr-ico" data-symbol="table"></span><strong id="srEmptyTitle">اطلاعاتی برای نمایش وجود ندارد</strong><p id="srEmptyText">در این بازه رکوردی ثبت نشده است یا هنوز منبع گزارش متصل نیست.</p></div><div class="sr-table-footer"><div><span id="srPageDescription">نمایش ۰ تا ۰ از ۰ ردیف</span><label for="srPageSize" class="sr-page-size">نمایش <select id="srPageSize"><option>10</option><option>20</option><option>50</option></select> ردیف</label></div><div class="sr-page-controls"><button id="srPreviousPage" class="sr-icon-button" type="button" aria-label="صفحه قبل"><span class="sr-ico" data-symbol="right"></span></button><span id="srPageIndex">۱ / ۱</span><button id="srNextPage" class="sr-icon-button" type="button" aria-label="صفحه بعد"><span class="sr-ico" data-symbol="left"></span></button></div></div></section>
       <div class="sr-endline"><span class="sr-ico" data-symbol="shield"></span> داده‌های مالی و اطلاعات پرسنل فقط برای نقش‌های دارای مجوز قابل نمایش و خروجی هستند.</div>
     </div>
   </div>
 </main>
</div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
 <script>
 (function () {
   function setReportsTitle() {
     var title = document.getElementById('master_PageTitle');
     if (title) title.textContent = 'گزارش‌های مدیریتی';
   }
   if (document.readyState === 'loading') {
     document.addEventListener('DOMContentLoaded', setReportsTitle);
   } else {
     setReportsTitle();
   }
 })();
 </script>
 <script src="assets/js/studio-v3/studio-reports-config-v1.js?v=2.0.0"></script>
 <script src="assets/js/studio-v3/studio-reports-api-v1.js?v=1"></script>
 <script src="assets/js/studio-v3/studio-reports-v1.js?v=2.1.0"></script>
</asp:Content>
