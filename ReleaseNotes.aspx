<%@ Page Title="به‌روزرسانی‌های سامانه" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/release-notes-v3.css?v=<%=Constants.Version%>" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container" class="container-fluid">
        <main id="releaseNotesApp" class="rn-page rn-public" dir="rtl">
            <header class="rn-hero">
                <div class="rn-hero-text">
                    <span class="rn-hero-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 14-6v14L3 13z"/><path d="M7 14v5h4v-3.5M20 9v6"/></svg>
                    </span>
                    <div>
                        <p class="st-crumb">مدیریت آتلیه / به‌روزرسانی‌ها</p>
                        <h1>به‌روزرسانی‌های سامانه</h1>
                        <p>امکانات جدید، بهبودها و اشکال‌های رفع‌شده در هر به‌روزرسانی؛ همه‌چیز یک‌جا و به‌ترتیب تاریخ.</p>
                    </div>
                </div>
                <div class="rn-hero-stats" id="rnStats" hidden>
                    <div><strong id="rnStatLatest">–</strong><span>آخرین به‌روزرسانی</span></div>
                    <div><strong id="rnStatCount">–</strong><span>به‌روزرسانی منتشرشده</span></div>
                </div>
            </header>

            <div class="rn-layout">
                <aside class="rn-side">
                    <section class="rn-panel rn-filters" aria-label="فیلتر به‌روزرسانی‌ها">
                        <h2 class="rn-side-title">فیلتر</h2>
                        <div class="rn-chips" id="rnCategories" role="group" aria-label="دسته‌بندی">
                            <button type="button" class="rn-chip" data-category="" aria-pressed="true"><i class="rn-dot all"></i>همه</button>
                            <button type="button" class="rn-chip" data-category="1" aria-pressed="false"><i class="rn-dot new"></i>امکانات جدید</button>
                            <button type="button" class="rn-chip" data-category="2" aria-pressed="false"><i class="rn-dot better"></i>بهبودها</button>
                            <button type="button" class="rn-chip" data-category="3" aria-pressed="false"><i class="rn-dot fix"></i>رفع اشکال</button>
                        </div>
                        <div class="rn-filter-fields">
                            <div class="rn-field">
                                <label for="rnArea">بخش</label>
                                <select id="rnArea" data-help-target="rn-area"><option value="">همه بخش‌ها</option></select>
                            </div>
                            <div class="rn-field">
                                <label for="rnSearch">جستجو</label>
                                <input type="search" id="rnSearch" maxlength="100" placeholder="مثلاً پیامک" autocomplete="off"  data-help-target="rn-search"/>
                            </div>
                        </div>
                        <div class="rn-single" id="rnSingle" hidden>
                            <span>فقط یک به‌روزرسانی نمایش داده می‌شود.</span>
                            <a href="ReleaseNotes.aspx">نمایش همه</a>
                        </div>
                    </section>
                    <label class="rn-pref"><input type="checkbox" id="rnModalPref"  data-help-target="rn-pref"/><span>نمایش پنجرهٔ خلاصهٔ به‌روزرسانی هنگام ورود</span></label>
                </aside>

                <section class="rn-main" aria-label="فهرست به‌روزرسانی‌ها">
                    <div id="rnTimeline" class="rn-timeline" aria-live="polite"></div>

                    <div class="rn-loading" id="rnLoading" role="status" hidden><span class="rn-spinner" aria-hidden="true"></span> در حال دریافت…</div>
                    <div class="rn-empty" id="rnEmpty" hidden><strong>موردی برای نمایش نیست</strong><span>فیلترها را تغییر دهید یا بعداً سر بزنید.</span></div>
                    <div class="rn-alert" id="rnError" role="alert" hidden><span id="rnErrorText"></span><button type="button" class="rn-btn light" id="rnRetry">تلاش دوباره</button></div>
                    <div class="rn-more"><button type="button" class="rn-btn light" id="rnMore" hidden>نمایش بیشتر</button></div>
                </section>
            </div>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/studio-v3/release-notes-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
