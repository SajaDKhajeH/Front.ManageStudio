<%@ Page Title="گزارش ورود کاربران" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/login-audit-v3.css?v=<%=Constants.Version%>" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container">
        <main id="loginAuditApp" class="lal-page" dir="rtl">
            <header class="lal-titlebar">
                <div class="lal-titlegroup">
                    <span class="lal-title-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.4 3 8.1 7 10 4-1.9 7-5.6 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>
                    </span>
                    <div><p class="st-crumb">گزارش‌ها و تحلیل / ورود کاربران</p><h1>گزارش ورود کاربران</h1><p>تاریخچه تلاش‌های ورود پرسنل و مشتریان، همراه با خلاصه وضعیت و تلاش‌های ناموفق</p></div>
                </div>
                <span class="lal-head-chip"><span class="lal-chip-dot"></span> فقط خواندنی</span>
            </header>

            <section class="lal-panel lal-filter-panel" aria-labelledby="lalFilterTitle">
                <div class="lal-section-heading">
                    <div class="lal-section-title">
                        <span class="lal-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16l-6.8 7.4V19l-3 1v-7.6z"/></svg></span>
                        <div><h2 id="lalFilterTitle">فیلتر گزارش</h2><p>بازه زمانی و شرایط موردنظر را مشخص و فیلتر را اعمال کنید</p></div>
                    </div>
                    <button type="button" class="lal-text-action" id="lalResetFilters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"/><path d="M20 12a8 8 0 1 0-2.7 6"/></svg> بازنشانی (۳۰ روز اخیر)</button>
                </div>
                <div class="lal-filters-grid">
                    <div class="lal-field">
                        <label for="lalFromDate">از تاریخ</label>
                        <div class="lal-date-wrap">
                            <input type="text" class="form-control datepicker" id="lalFromDate" placeholder="انتخاب تاریخ شروع" autocomplete="off" inputmode="numeric"  data-help-target="lal-from"/>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                        </div>
                    </div>
                    <div class="lal-field">
                        <label for="lalToDate">تا تاریخ</label>
                        <div class="lal-date-wrap">
                            <input type="text" class="form-control datepicker" id="lalToDate" placeholder="انتخاب تاریخ پایان" autocomplete="off" inputmode="numeric" />
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                        </div>
                    </div>
                    <div class="lal-field" id="lalCategoryField" hidden>
                        <label for="lalCategory">نوع رویداد</label>
                        <select id="lalCategory" class="form-select">
                            <option value="">ورود به سامانه</option>
                            <option value="All">ورودها و رویدادهای امنیتی</option>
                            <option value="Security">همه رویدادهای امنیتی</option>
                        </select>
                    </div>
                    <div class="lal-field">
                        <label for="lalMethod">روش ورود</label>
                        <select id="lalMethod" class="form-select">
                            <option value="">همه روش‌ها</option>
                            <option value="Password">رمز عبور (پرسنل)</option>
                            <option value="Otp">کد یکبار مصرف (مشتری)</option>
                        </select>
                    </div>
                    <div class="lal-field">
                        <label for="lalResult">نتیجه</label>
                        <select id="lalResult" class="form-select" data-help-target="lal-result">
                            <option value="">همه نتایج</option>
                            <option value="true">فقط ورود موفق</option>
                            <option value="false">فقط تلاش ناموفق</option>
                        </select>
                    </div>
                    <div class="lal-field">
                        <label for="lalOutcome">وضعیت دقیق</label>
                        <select id="lalOutcome" class="form-select">
                            <option value="">همه وضعیت‌ها</option>
                            <option value="Succeeded">ورود موفق</option>
                            <option value="RoleSelectionRequired">انتخاب سمت</option>
                            <option value="SecondFactorRequired">در انتظار کد تأیید</option>
                            <option value="WrongSecondFactor">کد تأیید اشتباه</option>
                            <option value="PasswordChangeRequired">در انتظار تغییر رمز</option>
                            <option value="UnknownUser">کاربر ناشناس</option>
                            <option value="WrongPassword">رمز عبور اشتباه</option>
                            <option value="AccountInactive">حساب غیرفعال</option>
                            <option value="NoActiveRole">بدون سمت فعال</option>
                            <option value="InvalidRole">سمت نامعتبر</option>
                            <option value="Throttled">توقف به‌دلیل تلاش زیاد</option>
                            <option value="InvalidOtp">کد یکبار مصرف نامعتبر</option>
                        </select>
                    </div>
                    <div class="lal-field lal-search-field">
                        <label for="lalSearch">جستجو</label>
                        <div class="lal-search-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 5 5"/></svg>
                            <input type="search" id="lalSearch" class="form-control" autocomplete="off" enterkeyhint="search" maxlength="100" placeholder="نام کاربری، موبایل یا آدرس IP ..."  data-help-target="lal-search"/>
                        </div>
                    </div>
                    <div class="lal-field">
                        <label for="lalIp">آدرس IP دقیق</label>
                        <input type="text" id="lalIp" class="form-control lal-ltr" autocomplete="off" maxlength="45" placeholder="مثلاً 203.0.113.7"  data-help-target="lal-ip"/>
                    </div>
                    <div class="lal-field lal-apply-field">
                        <label class="lal-invisible-label" aria-hidden="true">اعمال</label>
                        <button type="button" id="lalApply" class="lal-btn lal-btn-primary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg> اعمال فیلتر</button>
                    </div>
                </div>
                <p class="lal-filter-state" id="lalFilterState" aria-live="polite">فیلتری اعمال نشده است</p>
            </section>

            <section class="lal-panel lal-summary-panel" aria-labelledby="lalSummaryTitle">
                <div class="lal-section-heading">
                    <div class="lal-section-title">
                        <span class="lal-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
                        <div><h2 id="lalSummaryTitle">خلاصه وضعیت ورود</h2><p>بر اساس «بازه زمانی» و «روش ورود» انتخاب‌شده؛ سایر فیلترها فقط روی فهرست پایین اعمال می‌شوند. رویدادهای امنیتی در این خلاصه شمرده نمی‌شوند</p></div>
                    </div>
                    <span class="lal-count-badge" id="lalPeriod" hidden></span>
                </div>
                <div class="lal-alert" id="lalSummaryError" role="alert" hidden><span id="lalSummaryErrorText"></span><button type="button" id="lalSummaryRetry" class="lal-retry">تلاش دوباره</button></div>
                <div class="lal-loading" id="lalSummaryLoading" aria-live="polite" hidden><span class="lal-spinner"></span> در حال دریافت خلاصه گزارش...</div>
                <div class="lal-empty" id="lalSummaryEmpty" hidden>
                    <strong>در این بازه تلاش ورودی ثبت نشده است</strong><p>بازه زمانی را تغییر دهید.</p>
                </div>
                <div id="lalSummaryBody" hidden>
                    <div class="lal-kpis">
                        <article class="lal-kpi"><span class="lal-kpi-label">کل تلاش‌های ورود</span><b class="lal-kpi-value" id="lalKpiTotal">۰</b><small id="lalKpiTotalNote"></small></article>
                        <article class="lal-kpi lal-kpi-ok"><span class="lal-kpi-label">ورود موفق</span><b class="lal-kpi-value" id="lalKpiOk">۰</b><small id="lalKpiOkNote"></small></article>
                        <article class="lal-kpi lal-kpi-bad"><span class="lal-kpi-label">تلاش ناموفق</span><b class="lal-kpi-value" id="lalKpiFail">۰</b><small id="lalKpiFailNote"></small></article>
                        <article class="lal-kpi"><span class="lal-kpi-label">کاربران ورودکرده (یکتا)</span><b class="lal-kpi-value" id="lalKpiUsers">۰</b><small>حداقل یک ورود موفق در بازه</small></article>
                    </div>
                    <div class="lal-summary-grid">
                        <div class="lal-card lal-card-wide">
                            <div class="lal-card-head"><h3>روند روزانه</h3>
                                <span class="lal-legend"><i class="lal-dot lal-dot-ok"></i> موفق <i class="lal-dot lal-dot-bad"></i> ناموفق</span></div>
                            <div class="lal-chart" id="lalDaily" role="img" aria-label="نمودار روزانه ورود موفق و ناموفق"></div>
                            <div class="lal-chart-axis"><span id="lalAxisStart"></span><span id="lalAxisEnd"></span></div>
                            <p class="lal-footnote">روزها بر اساس تاریخ جهانی (UTC) تفکیک شده‌اند؛ ساعت ۰۳:۳۰ تا ۰۰:۰۰ بامداد ایران در روز قبل شمرده می‌شود.</p>
                        </div>
                        <div class="lal-card">
                            <div class="lal-card-head"><h3>به تفکیک نتیجه</h3></div>
                            <ul class="lal-bars" id="lalByOutcome"></ul>
                            <div class="lal-card-head lal-card-head-sub"><h3>به تفکیک روش ورود</h3></div>
                            <ul class="lal-bars" id="lalByMethod"></ul>
                        </div>
                        <div class="lal-card">
                            <div class="lal-card-head"><h3>IPهای با بیشترین تلاش ناموفق</h3></div>
                            <ol class="lal-top" id="lalTopIps"></ol>
                        </div>
                        <div class="lal-card">
                            <div class="lal-card-head"><h3>نام کاربری/موبایل با بیشترین تلاش ناموفق</h3></div>
                            <ol class="lal-top" id="lalTopIds"></ol>
                        </div>
                    </div>
                </div>
            </section>

            <section class="lal-panel lal-list-panel" aria-labelledby="lalListTitle">
                <div class="lal-section-heading lal-list-heading">
                    <div class="lal-section-title">
                        <span class="lal-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/></svg></span>
                        <div><h2 id="lalListTitle">فهرست ورودها و رویدادها</h2><p>جدیدترین رویدادها در ابتدا؛ زمان‌ها به وقت ایران و تقویم شمسی</p></div>
                    </div>
                    <span class="lal-count-badge"><b id="lalHeaderCount">۰</b> رویداد</span>
                </div>
                <div class="lal-alert" id="lalError" role="alert" hidden><span id="lalErrorText"></span><button type="button" id="lalRetry" class="lal-retry">تلاش دوباره</button></div>
                <div class="lal-loading" id="lalLoading" aria-live="polite" hidden><span class="lal-spinner"></span> در حال دریافت گزارش ورود...</div>
                <div class="lal-empty" id="lalEmpty" hidden>
                    <span class="lal-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3 5 6v5c0 4.4 3 8.1 7 10 4-1.9 7-5.6 7-10V6z"/></svg></span>
                    <strong>موردی یافت نشد</strong><p>در بازه و با فیلترهای فعلی موردی ثبت نشده است.</p>
                </div>
                <div class="lal-table-wrap" id="lalTableWrap" hidden>
                    <table class="lal-table" aria-label="فهرست تلاش‌های ورود">
                        <thead><tr>
                            <th scope="col">زمان</th>
                            <th scope="col">کاربر</th>
                            <th scope="col">روش</th>
                            <th scope="col">نتیجه / رویداد</th>
                            <th scope="col">سمت</th>
                            <th scope="col">آدرس IP</th>
                            <th scope="col">مرورگر / دستگاه</th>
                        </tr></thead>
                        <tbody id="lalBody"></tbody>
                    </table>
                </div>
                <div class="lal-mobile-cards" id="lalMobileCards" aria-label="فهرست موبایل" hidden></div>
                <div class="lal-pagination">
                    <button type="button" id="lalPrev" class="lal-btn lal-btn-light" disabled>صفحه قبل</button>
                    <div class="lal-page-details"><span>صفحه <b id="lalPageNo">۱</b> از <b id="lalPageCount">۱</b></span><span>تعداد کل رکوردها <b id="lalTotal">۰</b></span></div>
                    <label class="lal-page-size" for="lalPageSize">تعداد نمایش
                        <select id="lalPageSize" class="form-select" data-help-target="lal-page">
                            <option value="10">۱۰</option>
                            <option value="20" selected>۲۰</option>
                            <option value="50">۵۰</option>
                            <option value="100">۱۰۰</option>
                        </select>
                    </label>
                    <button type="button" id="lalNext" class="lal-btn lal-btn-light" disabled>صفحه بعد</button>
                </div>
            </section>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js"></script>
    <script src="assets/js/studio-v3/login-audit-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
