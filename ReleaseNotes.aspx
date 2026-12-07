<%@ Page Title="تازه‌های سامانه" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/release-notes-v3.css?v=1" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container">
        <main id="releaseNotesApp" class="rn-page" dir="rtl">
            <header class="rn-titlebar">
                <div class="rn-titlegroup">
                    <span class="rn-title-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 14-6v14L3 13z"/><path d="M7 14v5h4v-3.5M20 9v6"/></svg>
                    </span>
                    <div><h1>تازه‌های سامانه</h1><p>امکانات جدید، بهبودها و اشکال‌های رفع‌شده در هر به‌روزرسانی</p></div>
                </div>
                <a class="rn-btn light" id="rnManageLink" href="ReleaseNotesAdmin.aspx" hidden>مدیریت و انتشار</a>
            </header>

            <section class="rn-panel rn-filters" aria-label="فیلتر تازه‌ها">
                <div class="rn-chips" id="rnCategories" role="group" aria-label="دسته‌بندی">
                    <button type="button" class="rn-chip" data-category="" aria-pressed="true">همه</button>
                    <button type="button" class="rn-chip" data-category="1" aria-pressed="false">امکانات جدید</button>
                    <button type="button" class="rn-chip" data-category="2" aria-pressed="false">بهبودها</button>
                    <button type="button" class="rn-chip" data-category="3" aria-pressed="false">رفع اشکال</button>
                </div>
                <div class="rn-filter-fields">
                    <div class="rn-field">
                        <label for="rnArea">بخش</label>
                        <select id="rnArea"><option value="">همه بخش‌ها</option></select>
                    </div>
                    <div class="rn-field">
                        <label for="rnSearch">جستجو</label>
                        <input type="search" id="rnSearch" maxlength="100" placeholder="مثلاً پیامک" autocomplete="off" />
                    </div>
                </div>
                <div class="rn-single" id="rnSingle" hidden>
                    <span>فقط یک به‌روزرسانی نمایش داده می‌شود.</span>
                    <a href="ReleaseNotes.aspx">نمایش همه</a>
                </div>
            </section>

            <div id="rnTimeline" aria-live="polite"></div>

            <div class="rn-loading" id="rnLoading" role="status" hidden><span class="rn-spinner" aria-hidden="true"></span> در حال دریافت…</div>
            <div class="rn-empty" id="rnEmpty" hidden><strong>موردی برای نمایش نیست</strong><span>فیلترها را تغییر دهید یا بعداً سر بزنید.</span></div>
            <div class="rn-alert" id="rnError" role="alert" hidden><span id="rnErrorText"></span><button type="button" class="rn-btn light" id="rnRetry">تلاش دوباره</button></div>
            <div class="rn-more"><button type="button" class="rn-btn light" id="rnMore" hidden>نمایش بیشتر</button></div>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/studio-v3/release-notes-v3.js?v=1"></script>
</asp:Content>
