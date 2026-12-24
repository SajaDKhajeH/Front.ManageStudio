<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/queue-sms-v3.css?v=3.2" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container">
        <main id="queueSmsApp" class="qsms-page" dir="rtl">
            <header class="qsms-titlebar">
                <div class="qsms-titlegroup">
                    <span class="qsms-title-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="m5 8 7 5 7-5"/><path d="M8 2h8"/></svg>
                    </span>
                    <div><p class="st-crumb">پیامک و ارتباطات / صف پیامک</p><h1>مدیریت صف پیامک</h1><p>مشاهده، جستجو و مدیریت پیامک‌های منتظر ارسال</p></div>
                </div>
                <span class="qsms-head-chip"><span class="qsms-chip-dot"></span> صف ارسال</span>
            </header>

            <section class="qsms-panel qsms-filter-panel" aria-labelledby="queueSmsFilterTitle">
                <div class="qsms-section-heading">
                    <div class="qsms-section-title">
                        <span class="qsms-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16l-6.8 7.4V19l-3 1v-7.6z"/></svg></span>
                        <div><h2 id="queueSmsFilterTitle">فیلتر پیامک‌ها</h2><p>شرایط موردنظر را مشخص و فیلتر را اعمال کنید</p></div>
                    </div>
                    <button type="button" class="qsms-text-action" id="qsmsResetFilters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 7v5h-5"/><path d="M20 12a8 8 0 1 0-2.7 6"/></svg> پاک‌کردن فیلترها</button>
                </div>
                <div class="qsms-filters-grid">
                    <div class="qsms-field qsms-search-field">
                        <label for="filterInput">جستجو</label>
                        <div class="qsms-search-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 5 5"/></svg>
                            <input type="search" id="filterInput" class="form-control" autocomplete="off" enterkeyhint="search" placeholder="جستجوی عنوان پیامک ..."  data-help-target="q-search"/>
                        </div>
                    </div>
                    <div class="qsms-field">
                        <label for="filter_From_Date">از تاریخ ارسال</label>
                        <div class="qsms-date-wrap">
                            <input type="text" class="form-control datepicker" id="filter_From_Date" placeholder="انتخاب تاریخ شروع" autocomplete="off"  data-help-target="q-from"/>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                        </div>
                    </div>
                    <div class="qsms-field">
                        <label for="filter_To_Date">تا تاریخ ارسال</label>
                        <div class="qsms-date-wrap">
                            <input type="text" class="form-control datepicker" id="filter_To_Date" placeholder="انتخاب تاریخ پایان" autocomplete="off" />
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg>
                        </div>
                    </div>
                    <div class="qsms-field">
                        <label for="filter_typeId">نوع پیامک</label>
                        <select id="filter_typeId" class="form-select" data-help-target="q-type"><option value="0">همه انواع پیامک</option></select>
                    </div>
                    <div class="qsms-field qsms-apply-field">
                        <label class="qsms-invisible-label" aria-hidden="true">اعمال</label>
                        <button type="button" id="filterBtn" class="qsms-btn qsms-btn-primary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg> اعمال فیلتر</button>
                    </div>
                </div>
                <p class="qsms-filter-state" id="qsmsFilterState" aria-live="polite">فیلتری اعمال نشده است</p>
            </section>

            <section class="qsms-panel qsms-list-panel" aria-labelledby="queueSmsListTitle">
                <div class="qsms-section-heading qsms-list-heading">
                    <div class="qsms-section-title">
                        <span class="qsms-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></span>
                        <div><h2 id="queueSmsListTitle">فهرست پیامک‌های در صف</h2><p>عنوان، تاریخ ارسال برنامه‌ریزی‌شده و مدیریت هر پیامک</p></div>
                    </div>
                    <span class="qsms-count-badge"><b id="qsmsHeaderCount">۰</b> پیامک</span>
                </div>
                <div class="qsms-selection-bar">
                    <div class="qsms-selection-info"><span class="qsms-selection-icon" aria-hidden="true"><span class="st-i st-i-check" aria-hidden="true"></span></span><span><b id="qsmsSelectedCount">۰</b> پیامک انتخاب شده <small>انتخاب فقط از صفحه جاری</small></span></div>
                    <button type="button" id="qsmsDeleteSelected" class="qsms-btn qsms-btn-danger" onclick="deleteAllNotificationSchedule()" disabled>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg> حذف پیامک‌های انتخاب‌شده
                    </button>
                </div>
                <div class="qsms-alert" id="qsmsError" role="alert" hidden><span id="qsmsErrorText"></span><button type="button" id="qsmsRetryBtn" class="qsms-retry">تلاش دوباره</button></div>
                <div class="qsms-loading" id="qsmsLoading" aria-live="polite" hidden><span class="qsms-spinner"></span> در حال دریافت پیامک‌های صف...</div>
                <div class="qsms-empty" id="qsmsEmpty" hidden>
                    <span class="qsms-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="m5 8 7 5 7-5"/></svg></span>
                    <strong>پیامکی در صف یافت نشد</strong><p>صف ارسال خالی است یا پیامکی با فیلترهای فعلی وجود ندارد.</p>
                </div>
                <div class="qsms-table-wrap" id="qsmsTableWrap">
                    <table class="qsms-table" aria-label="فهرست پیامک‌های در صف">
                        <thead><tr>
                            <th class="qsms-select-cell"><input type="checkbox" id="selectAll" onclick="selectAllSMS(this)" aria-label="انتخاب همه پیامک‌های این صفحه"  data-help-target="q-select-all"/></th>
                            <th scope="col">عنوان پیامک</th>
                            <th scope="col">تاریخ ارسال</th>
                            <th scope="col">تاریخ ثبت</th>
                            <th scope="col" class="qsms-operation-col">عملیات</th>
                        </tr></thead>
                        <tbody id="dt_SMS"></tbody>
                    </table>
                </div>
                <div class="qsms-mobile-cards" id="qsmsMobileCards" aria-label="فهرست موبایل"></div>
                <div class="qsms-pagination">
                    <button type="button" id="prevPageBtn" class="qsms-btn qsms-btn-light" disabled>صفحه قبل</button>
                    <div class="qsms-page-details"><span>صفحه <b id="pageIndex">1</b></span><span>تعداد کل رکوردها <b id="countAllTable">0</b></span></div>
                    <label class="qsms-page-size" for="s_pageSize">تعداد نمایش <select data-control="select" class="form-select" id="s_pageSize"><%Response.Write(PublicMethod.Pagination()); %></select></label>
                    <button type="button" id="nextPageBtn" class="qsms-btn qsms-btn-light" disabled>صفحه بعد</button>
                </div>
            </section>
            <dialog id="qsmsPreviewDialog" class="qsms-dialog" dir="rtl" aria-labelledby="qsmsPreviewTitle">
                <header class="qsms-dialog-head">
                    <div class="qsms-dialog-titlegroup">
                        <span class="qsms-dialog-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span>
                        <div><h2 id="qsmsPreviewTitle">پیش‌نمایش ارسال پیامک</h2><p>زمان ارسال و گیرندگان این پیامک</p></div>
                    </div>
                    <button type="button" id="qsmsPreviewClose" class="qsms-dialog-close" aria-label="بستن"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
                </header>
                <div id="qsmsPreviewBody" class="qsms-dialog-body" aria-live="polite"></div>
                <footer class="qsms-dialog-foot">
                    <button type="button" id="qsmsSendNowBtn" class="qsms-btn qsms-btn-primary" hidden>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                        ارسال همین الان
                    </button>
                    <button type="button" id="qsmsPreviewCancel" class="qsms-btn qsms-btn-light">بستن</button>
                </footer>
            </dialog>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/users/forcmb.js"></script>
    <script src="assets/js/studio-v3/queue-sms-v3.js?v=3.2"></script>
</asp:Content>
