<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-admin.css?v=3" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid" id="kt_post"><div id="kt_content_container" class="container-fluid"><div class="f2-page studio-admin" id="studioFamilyV2" dir="rtl">
  <div class="f2-container">
    <header class="f2-heading">
      <div class="f2-heading-title">
        <span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M17 4.2a4 4 0 0 1 0 7.6M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg></span>
        <div><p class="st-crumb">مشتریان و پیگیری‌ها / مشتریان</p><h1>مدیریت مشتریان</h1><p>جستجو، مشاهده و مدیریت اطلاعات مشتریان آتلیه</p></div>
      </div>
      <div class="f2-heading-actions">
        <%-- Loyalty Club: safe navigation only; family list and old APIs unchanged --%>
        <a class="f2-btn f2-btn-outline" href="LoyaltyMembers.aspx" data-lc-entry title="پرونده باشگاه مشتریان"><span class="st-i st-i-gift" aria-hidden="true"></span> باشگاه مشتریان</a>
        <div id="familyV2ExportWrap" class="f2-export-wrap" hidden>
          <button type="button" id="familyV2ExportBtn" class="f2-btn f2-btn-outline" aria-haspopup="true" aria-expanded="false" data-help-target="fam-export"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg> خروجی اکسل</button>
          <div id="familyV2ExportMenu" class="f2-export-menu" hidden>
            <button type="button" data-export="page">خروجی صفحه فعلی</button>
            <button type="button" data-export="all">تمام نتایج فیلترشده</button>
          </div>
        </div>
      </div>
    </header>

    <section class="f2-filter" aria-label="فیلتر مشتریان">
      <div class="f2-filter-top">
        <div class="f2-filter-text"><span class="f2-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2>فیلتر مشتریان</h2><p>مشخصات موردنظر رو انتخاب و فیلتر رو اعمال کن</p></div></div>
        <button type="button" id="familyV2ExpandFilters" class="f2-btn f2-btn-plain" aria-expanded="false" aria-controls="familyV2Advanced" data-help-target="fam-more">فیلترهای بیشتر</button>
      </div>
      <div class="f2-searchrow">
        <div class="f2-field f2-grow"><label for="filterInput">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="filterInput" class="form-control" placeholder="عنوان مشتری، نام یا شماره همراه" autocomplete="off"  data-help-target="fam-search"/></div></div>
        <button type="button" id="filterBtn" class="f2-btn f2-btn-primary" data-help-target="fam-apply">اعمال فیلتر <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button>
      </div>
      <div id="familyV2Advanced" class="f2-advanced">
        <div class="f2-filters-grid">
          <div class="f2-field"><label for="filter_From_Date">از تاریخ ثبت</label><input type="text" id="filter_From_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱" autocomplete="off" /></div>
          <div class="f2-field"><label for="filter_To_Date">تا تاریخ ثبت</label><input type="text" id="filter_To_Date" class="form-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" autocomplete="off" /></div>
          <div class="f2-field"><label for="filter_InviteType">نحوه آشنایی</label><select id="filter_InviteType" class="form-select"><option value="">انتخاب نحوه آشنایی</option></select></div>
          <div class="f2-field"><label for="filter_Causer">ثبت‌کننده</label><select id="filter_Causer" class="form-select"><option value="">انتخاب ثبت‌کننده</option></select></div>
          <div class="f2-field"><label for="filter_Hospital">بیمارستان</label><select id="filter_Hospital" class="form-select"><option value="">انتخاب بیمارستان</option></select></div>
          <label class="f2-switch-card" for="filter_Archive"><span><strong>فقط افراد غیرفعال</strong><small>نمایش مشتریان غیرفعال</small></span><input id="filter_Archive" class="form-check-input" type="checkbox" role="switch"  data-help-target="fam-archive"/></label>
        </div>
      </div>
      <div class="f2-applied"><div id="familyV2FilterChips" class="f2-filter-chips" data-help-target="fam-chips"><span class="f2-filter-none">فیلتری اعمال نشده</span></div><button id="familyV2ClearFilters" type="button" class="f2-clear" hidden>پاک‌کردن همه</button></div>
    </section>

    <section class="f2-results" aria-label="فهرست مشتریان">
      <div class="f2-results-head"><div><h2>فهرست مشتریان</h2><p id="familyV2ResultsDescription">اطلاعات مشتریان براساس فیلتر انتخاب‌شده</p></div><span class="f2-count"><span id="familyV2CountLabel">۰</span> مشتری</span></div>
      <div id="familyV2Loading" class="f2-loading" hidden>در حال دریافت اطلاعات مشتریان...</div>
      <div id="familyV2Error" class="f2-error" role="alert" hidden>دریافت مشتریان با خطا مواجه شد. دوباره تلاش کن.</div>
      <div id="familyV2Empty" class="f2-empty" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="10" cy="8" r="3"/><path d="M3 20v-2a7 7 0 0 1 14 0v2M17 8h5m-2.5-2.5v5"/></svg><h3>مشتری‌ای پیدا نشد</h3><p>فیلترها رو تغییر بده یا جستجوی دیگری انجام بده.</p></div>
      <div class="f2-tablewrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" >
        <table class="f2-table f2-family-table" aria-label="مشتریان ثبت‌شده">
          <colgroup><col style="width:16%"><col style="width:12%"><col style="width:12%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col style="width:13%"><col style="width:6%"><col style="width:7%"></colgroup>
          <thead><tr><th>عنوان مشتری</th><th>نام کامل خانم</th><th>نام کامل آقا</th><th>موبایل خانم</th><th>موبایل آقا</th><th>ثبت‌کننده</th><th>تاریخ و ساعت ثبت</th><th>وضعیت</th><th>عملیات</th></tr></thead>
          <tbody id="dt_Family"></tbody>
        </table>
      </div>
      <div id="familyV2MobileCards" class="f2-mobile-cards" aria-label="مشتریان"></div>
      <div class="f2-pagination">
        <button type="button" id="prevPageBtn" class="f2-btn f2-btn-light">صفحه قبل</button>
        <div class="f2-pages"><span>صفحه <b id="pageIndex">1</b></span><span>کل رکوردها: <b id="countAllTable">0</b></span></div>
        <label class="f2-pagesize" for="s_pageSize">تعداد نمایش <select class="form-select" data-control="select" id="s_pageSize" onchange="familyV2ChangePageSize()"><% Response.Write(PublicMethod.Pagination()); %></select></label>
        <button type="button" id="nextPageBtn" class="f2-btn f2-btn-light">صفحه بعد</button>
      </div>
    </section>
    <p class="f2-footnote">ویرایش اطلاعات مشتری از فرم مشترک ثبت و ویرایش در Master Page انجام می‌شود.</p>
  </div>
</div></div></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
  <script src="/assets/js/studio-v2/family-excel-v2.js?v=3"></script>
  <script src="/assets/js/studio-v2/family-v2.js?v=<%= Constants.Version %>"></script>
</asp:Content>
