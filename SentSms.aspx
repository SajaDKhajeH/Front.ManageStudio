<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodePage="65001"  %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/sent-sms-v3.css?v=<%=Constants.Version%>" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container">
    <div id="sentSmsApp" class="ss-root" dir="rtl">
        <main class="ss-wrap">
            <header class="ss-page-header">
                <div class="ss-page-title">
                    <div class="ss-page-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4z"/><path d="m4 7 8 6 8-6"/><path d="M17 3v5"/></svg>
                    </div>
                    <div>
                        <h1>پیامک‌های ارسالی</h1>
                        <p>جستجو و بررسی وضعیت ارسال پیامک‌های مشتریان</p>
                    </div>
                </div>
                <div class="ss-header-meta" aria-label="بخش گزارش پیامک‌ها">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M3 12h18"/></svg>
                    تاریخچه پیامک‌ها
                </div>
            </header>

            <section class="ss-panel ss-filter-panel" aria-labelledby="ssFilterTitle">
                <div class="ss-section-heading">
                    <div class="ss-title-wrap">
                        <span class="ss-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5h16l-6 7v9l-4-2v-7z"/></svg></span>
                        <div><h2 id="ssFilterTitle">فیلتر پیامک‌ها</h2><p>برای مشاهده پیامک‌ها، شرایط موردنظر را انتخاب و اعمال کنید</p></div>
                    </div>
                    <button type="button" id="ssToggleFilters" class="ss-filter-toggle" aria-expanded="false" aria-controls="ssFilterFields">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9l6 6 6-6"/></svg> نمایش فیلترها
                    </button>
                </div>

                <div id="ssFilterFields" class="ss-filter-content">
                    <div class="ss-search-row">
                        <div class="ss-field ss-search-field">
                            <label for="filterInput">جستجو</label>
                            <div class="ss-input-with-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 5 5"/></svg>
                                <input type="search" id="filterInput" class="ss-input form-control" autocomplete="off" enterkeyhint="search" placeholder="شماره موبایل، متن پیامک یا سایر اطلاعات قابل جستجو"  data-help-target="ss-search"/>
                            </div>
                        </div>
                        <button type="button" id="filterBtn" class="ss-btn ss-btn-primary ss-search-button">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>
                            اعمال فیلتر
                        </button>
                    </div>

                    <div class="ss-filter-grid">
                        <div class="ss-field">
                            <label for="filter_From_Date">از تاریخ ثبت</label>
                            <div class="ss-date-field">
                                <input type="text" id="filter_From_Date" class="ss-input form-control datepicker" autocomplete="off" inputmode="numeric" maxlength="10" placeholder="مثلاً ۱۴۰۵/۰۸/۰۱" />
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                            </div>
                        </div>
                        <div class="ss-field">
                            <label for="filter_To_Date">تا تاریخ ثبت</label>
                            <div class="ss-date-field">
                                <input type="text" id="filter_To_Date" class="ss-input form-control datepicker" autocomplete="off" inputmode="numeric" maxlength="10" placeholder="مثلاً ۱۴۰۵/۰۸/۳۰" />
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                            </div>
                        </div>
                        <div class="ss-field ss-family-field">
                            <label for="selector_familyDisplay">مشتری</label>
                            <%-- همان ساختار انتخاب مشتری در ManageProject.aspx (جستجو با نام یا موبایل + Enter) --%>
                            <div class="family-selector-container" id="div_selector_family" data-allow-create="false">
                                <div class="family-search-row">
                                    <input type="text" id="selector_familyDisplay" class="form-control"
                                        placeholder="نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید"
                                        autocomplete="off" enterkeyhint="search"
                                        aria-controls="selector_familyList" aria-autocomplete="list"
                                        aria-label="نام یا شماره موبایل مشتری"  data-help-target="ss-customer"/>
                                    <button type="button" id="selector_familySearchButton" class="family-search-button"
                                        aria-label="جستجوی مشتری" title="جستجوی مشتری">
                                        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                                        <span>جستجو</span>
                                    </button>
                                </div>
                                <button type="button" class="btn remove-family-btn" id="selector_familyRemoveButton" aria-label="حذف مشتری انتخاب‌شده"><i class="fas fa-times" aria-hidden="true"></i></button>
                                <div class="popup-box-family" id="selector_familypopupBox">
                                    <ul class="family-list" id="selector_familyList"></ul>
                                </div>
                            </div>
                        </div>
                        <div class="ss-field">
                            <label for="filter_Causer">ثبت‌کننده</label>
                            <select id="filter_Causer" class="ss-input form-select"><option value="">همه ثبت‌کنندگان</option></select>
                        </div>
                    </div>
                    <div class="ss-filter-footer">
                        <label class="ss-check-row" for="filter_OnlyQueued">
                            <span><strong>پیامک‌های ناموفق</strong><small>فیلتر پیامک‌های ناموفق مطابق API فعلی</small></span>
                            <input id="filter_OnlyQueued" class="ss-switch" type="checkbox"  data-help-target="ss-only-queued"/>
                        </label>
                        <button type="button" id="ssClearFilters" class="ss-clear-button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg> پاک‌کردن فیلترها</button>
                    </div>
                </div>
                <div class="ss-applied" id="ssAppliedFilters" aria-live="polite"><span class="ss-applied-empty">فیلتری اعمال نشده است</span></div>
            </section>

            <section class="ss-panel ss-list-panel" aria-labelledby="ssListTitle">
                <div class="ss-list-header">
                    <div><h2 id="ssListTitle">فهرست پیامک‌ها</h2><p>شماره گیرنده، متن، وضعیت ارسال و زمان‌بندی پیامک‌ها</p></div>
                    <div class="ss-list-header-actions">
                        <button type="button" class="ss-btn ss-btn-warn" id="ssRetryAll">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>
                            تلاش مجدد همه پیامک‌های ناموفق
                        </button>
                        <span class="ss-total-pill"><span id="ssHeaderCount">۰</span> پیامک</span>
                    </div>
                </div>
                <div class="ss-selection-bar" id="ssSelectionBar">
                    <div class="ss-selection-info">
                        <label class="ss-select-all"><input type="checkbox" id="ssSelectAll" disabled  data-help-target="ss-select"/> انتخاب همه موارد مجاز این صفحه</label>
                        <span class="ss-selection-count" aria-live="polite"><b id="ssSelectedCount">۰</b> پیامک انتخاب شده</span>
                        <small>فقط پیامک‌های خطادار و ارسال‌نشده قابل حذف هستند.</small>
                    </div>
                    <div class="ss-selection-actions">
                    <button type="button" class="ss-btn ss-btn-warn" id="ssRetrySelected" disabled>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>
                        تلاش مجدد انتخاب‌شده‌ها
                    </button>
                    <button type="button" class="ss-btn ss-btn-danger" id="ssDeleteSelected" disabled>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>
                        حذف انتخاب‌شده‌ها
                    </button>
                    </div>
                </div>
                <div id="ssDeleteFeedback" class="ss-message" role="status" aria-live="polite" hidden></div>
                <div id="ssMessage" class="ss-message" role="status" aria-live="polite" hidden></div>
                <div id="ssLoading" class="ss-loading" role="status" hidden><span class="ss-spinner" aria-hidden="true"></span> در حال دریافت پیامک‌ها...</div>
                <div id="ssEmpty" class="ss-empty" hidden>
                    <span class="ss-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 5h16v14H4zM4 7l8 6 8-6"/></svg></span>
                    <h3>پیامکی پیدا نشد</h3>
                    <p>در این بازه پیامکی ثبت نشده یا نتیجه‌ای مطابق فیلترها وجود ندارد.</p>
                </div>
                <div class="ss-table-scroller" id="ssTableScroller">
                    <table class="ss-table" aria-label="فهرست پیامک‌های ارسالی">
                        <thead><tr>
                            <th scope="col" class="ss-selection-col">انتخاب</th><th scope="col">شماره همراه</th><th scope="col">متن پیامک</th><th scope="col">زمان ثبت</th>
                            <th scope="col">ثبت‌کننده</th><th scope="col">وضعیت ارسال</th><th scope="col">زمان ارسال</th>
                        </tr></thead>
                        <tbody id="dt_SMS"></tbody>
                    </table>
                </div>
                <div id="ssMobileCards" class="ss-mobile-list" aria-label="فهرست پیامک‌ها برای موبایل"></div>
                <div class="ss-pagination">
                    <button type="button" id="prevPageBtn" class="ss-btn ss-btn-light">صفحه قبل</button>
                    <div class="ss-pagination-info">
                        <span>صفحه <b id="pageIndex">1</b></span>
                        <span>کل پیامک‌ها <b id="countAllTable">0</b></span>
                    </div>
                    <label class="ss-page-size-label" for="s_pageSize">تعداد نمایش
                        <select data-control="select" class="ss-input form-select" id="s_pageSize">
                            <%Response.Write(PublicMethod.Pagination()); %>
                        </select>
                    </label>
                    <button type="button" id="nextPageBtn" class="ss-btn ss-btn-light">صفحه بعد</button>
                </div>
            </section>

            <div class="ss-modal" id="ssRetryModal" role="dialog" aria-modal="true" aria-labelledby="ssRetryTitle" hidden>
                <div class="ss-modal-box">
                    <h3 id="ssRetryTitle">تلاش مجدد پیامک‌های ناموفق</h3>
                    <div id="ssRetryBody" class="ss-modal-body" aria-live="polite"></div>
                    <div class="ss-modal-actions">
                        <button type="button" class="ss-btn ss-btn-light" id="ssRetryCancel">بستن</button>
                        <button type="button" class="ss-btn ss-btn-primary" id="ssRetryConfirm" disabled>ارسال مجدد</button>
                    </div>
                </div>
            </div>

            <div class="ss-modal" id="ssErrorModal" role="dialog" aria-modal="true" aria-labelledby="ssErrorTitle" aria-describedby="ssErrorText" hidden>
                <div class="ss-modal-box">
                    <h3 id="ssErrorTitle">متن خطای ارسال</h3>
                    <div class="ss-modal-body">
                        <div id="ssErrorMobile" class="ss-caption"></div>
                        <p id="ssErrorText" class="ss-error-text" dir="auto"></p>
                    </div>
                    <div class="ss-modal-actions">
                        <button type="button" class="ss-btn ss-btn-light" id="ssErrorClose">بستن</button>
                    </div>
                </div>
            </div>
        </main>
    </div>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/users/forcmb.js"></script>
    <script src="assets/js/studio-v3/sent-sms-v3.js?v=<%=Constants.Version%>" charset="utf-8"></script>
</asp:Content>
