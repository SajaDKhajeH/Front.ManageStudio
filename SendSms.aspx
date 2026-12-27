<%@ Page Title="ارسال پیامک" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodePage="65001" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
    <link href="assets/css/studio-v3/send-sms-v3.css?v=4.1" rel="stylesheet" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <main id="sendSmsApp" class="smsv3" dir="rtl">
      <div id="kt_content_container">
        <div class="smsv3-shell">
            <header class="smsv3-page-head">
                <div class="smsv3-head-title">
                    <span class="smsv3-heading-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 8 8 6 8-6"/></svg>
                    </span>
                    <div><p class="st-crumb">پیامک و ارتباطات / ارسال پیامک</p><h1>ارسال پیامک گروهی</h1><p>مشتریان را فیلتر و انتخاب کنید، پیام را بنویسید و برای شماره‌های انتخابی بفرستید.</p></div>
                </div>
                <span class="smsv3-head-note"><span aria-hidden="true">●</span> پیامک فقط برای مشتریان انتخاب‌شده ارسال می‌شود</span>
            </header>

            <div class="smsv3-columns">
                <section class="smsv3-card smsv3-customer-card" aria-labelledby="smsCustomersHeading">
                    <header class="smsv3-card-header">
                        <div><h2 id="smsCustomersHeading">انتخاب مشتریان</h2><p>فیلتر مشتریان ثبت‌شده در سامانه</p></div>
                        <div class="smsv3-customer-head-actions"><span class="smsv3-card-counter"><span id="lblCountAllTable">۰</span> مشتری</span><button type="button" id="smsToggleFilters" class="smsv3-toggle-filters" aria-controls="smsFilterPanel" aria-expanded="false">فیلترها</button></div>
                    </header>
                    <div class="smsv3-filter-box is-collapsed" id="smsFilterPanel">
                        <div class="smsv3-filter-heading"><h3>فیلتر مشتریان</h3><button type="button" id="smsClearFilters" class="smsv3-ghost-button">پاک‌کردن فیلترها</button></div>
                        <div class="smsv3-fields">
                            <div class="smsv3-field"><label for="filter_From_Date">از تاریخ ثبت</label><input id="filter_From_Date" type="text" inputmode="numeric" maxlength="10" autocomplete="off" class="smsv3-control datepicker" placeholder="مثلاً ۱۴۰۵/۰۱/۰۱"  data-help-target="sms-from"/></div>
                            <div class="smsv3-field"><label for="filter_To_Date">تا تاریخ ثبت</label><input id="filter_To_Date" type="text" inputmode="numeric" maxlength="10" autocomplete="off" class="smsv3-control datepicker" placeholder="مثلاً ۱۴۰۵/۱۲/۲۹" /></div>
                            <!-- Keep legacy ID filter_Hospital; the old SendSms.aspx did not use it. It now represents DiscoveryMethods. -->
                            <div class="smsv3-field"><label for="filter_Hospital">نحوه آشنایی</label><select id="filter_Hospital" class="smsv3-control"><option value="">همه روش‌های آشنایی</option></select></div>
                            <div class="smsv3-field"><label for="filter_Tag">تگ مشتری</label><select id="filter_Tag" class="smsv3-control" disabled data-help-target="sms-tag"><option value="">در حال بررسی لیست تگ‌ها...</option></select></div>
                            <div class="smsv3-field"><label for="filter_InvoiceMin">مجموع فاکتورها از (<span data-currency>ریال</span>)</label><input id="filter_InvoiceMin" type="text" inputmode="numeric" class="smsv3-control smsv3-money" placeholder="حداقل مبلغ" /></div>
                            <div class="smsv3-field"><label for="filter_InvoiceMax">مجموع فاکتورها تا (<span data-currency>ریال</span>)</label><input id="filter_InvoiceMax" type="text" inputmode="numeric" class="smsv3-control smsv3-money" placeholder="حداکثر مبلغ" /></div>
                        </div>
                        <label class="smsv3-toggle-row" for="filter_BedFamily"><span class="smsv3-toggle-text"><strong>فقط مشتریان بدهکار</strong><small>فقط کسانی که مانده بدهی دارند</small></span><input id="filter_BedFamily" type="checkbox" class="smsv3-switch"  data-help-target="sms-bed"/></label>
                        <div id="smsFilterWarning" class="smsv3-filter-warning" role="status" hidden></div>
                        <button id="filterBtn" type="button" class="smsv3-button smsv3-button-primary smsv3-filter-submit">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16l-7 8v6l-3-2v-4L4 5Z"/></svg> اعمال فیلتر
                        </button>
                    </div>
                    <div class="smsv3-list-heading"><div><h3>فهرست مشتریان</h3><p>انتخاب‌ها هنگام تغییر صفحه حفظ می‌شوند</p></div><div class="smsv3-list-heading-actions"><span class="smsv3-selected-chip"><span id="countSelectd">۰</span> انتخاب‌شده</span><button type="button" id="smsJumpToCompose" class="smsv3-jump-button">نوشتن پیام ↓</button></div></div>
                    <div class="smsv3-selection-tools"><label for="selectAll" class="smsv3-select-all"><input type="checkbox" id="selectAll"  data-help-target="sms-select-all"/><span>انتخاب همه در همین صفحه</span></label><button type="button" id="smsClearSelection" class="smsv3-text-danger">حذف انتخاب‌ها</button></div>
                    <div id="smsListMessage" class="smsv3-list-message" role="status" hidden></div>
                    <div class="customer-list smsv3-table-scroll" tabindex="0" role="region" aria-label="جدول قابل پیمایش" >
                        <table class="smsv3-table" aria-label="فهرست مشتریان قابل انتخاب"><thead><tr><th class="smsv3-checkbox-column">انتخاب</th><th>عنوان مشتری</th></tr></thead><tbody id="FamilyList"></tbody></table>
                        <div id="smsEmptyList" class="smsv3-empty" hidden>مشتری‌ای مطابق فیلترهای اعمال‌شده یافت نشد.</div>
                    </div>
                    <footer class="smsv3-page-nav"><button id="prevPageBtn" type="button" class="smsv3-pagination-button">قبلی</button><div class="smsv3-page-data"><span>صفحه <strong id="pageIndex">۱</strong></span><span>از <strong id="countAllTable">۰</strong> رکورد</span></div><label class="smsv3-page-size">نمایش <select data-control="select" id="s_pageSize" class="smsv3-control"><% Response.Write(PublicMethod.Pagination()); %></select></label><button id="nextPageBtn" type="button" class="smsv3-pagination-button">بعدی</button></footer>
                </section>

                <section class="smsv3-card smsv3-compose-card" aria-labelledby="smsMessageHeading">
                    <header class="smsv3-card-header"><div><h2 id="smsMessageHeading">تنظیم پیامک</h2><p>متن و گیرندگان پیامک را مشخص کنید</p></div><span class="smsv3-compose-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-5 3V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg></span></header>
                    <div class="smsv3-compose-body">
                        <div class="smsv3-text-label"><label for="messageText">متن پیام</label><span id="charCount" aria-live="polite">۰ کاراکتر</span></div>
                        <textarea id="messageText" class="smsv3-message-input" rows="8" placeholder="متن پیام خود را اینجا بنویسید..." dir="rtl" aria-describedby="smsMessageHelp" data-help-target="sms-text"></textarea>
                        <p id="smsMessageHelp" class="smsv3-help">متغیرهای زیر هنگام ارسال، با اطلاعات هر مشتری جایگزین می‌شوند.</p>
                        <div class="smsv3-keyword-heading"><h3>درج اطلاعات مشتری در متن</h3><span>برای درج روی کلید بزنید</span></div>
                        <div class="keywords smsv3-keywords"><button type="button" class="keyword smsv3-keyword" data-sms-keyword="عنوان خانواده">عنوان مشتری <span>＋</span></button><button type="button" class="keyword smsv3-keyword" data-sms-keyword="نام مرد">نام کامل آقا <span>＋</span></button><button type="button" class="keyword smsv3-keyword" data-sms-keyword="نام بانو">نام کامل خانم <span>＋</span></button></div>
                        <div class="smsv3-divider"></div>
                        <div class="smsv3-recipient-heading"><h3>گیرندگان پیامک</h3><p>برای هر مشتری، ارسال به آقا، خانم یا هر دو را تعیین کنید.</p></div>
                        <div class="smsv3-recipient-options"><label class="smsv3-recipient-option" for="sendToFather"><input id="sendToFather" type="checkbox"  data-help-target="sms-father"/><span class="smsv3-recipient-visual" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg></span><span><strong>ارسال به آقا</strong><small>شماره همراه آقا</small></span><span class="smsv3-check-mark" aria-hidden="true">✓</span></label><label class="smsv3-recipient-option" for="sendToMother"><input id="sendToMother" type="checkbox"  data-help-target="sms-mother"/><span class="smsv3-recipient-visual" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg></span><span><strong>ارسال به خانم</strong><small>شماره همراه خانم</small></span><span class="smsv3-check-mark" aria-hidden="true">✓</span></label></div>
                        <div class="smsv3-send-summary"><div><strong>مشتریان انتخاب‌شده</strong><span>ارسال پیامک فقط برای مشتریانی که انتخاب شده اند انجام خواهد شد.</span></div><strong class="smsv3-send-count" id="smsSelectedSummary">۰</strong></div>
                        <div id="smsSendMessage" class="smsv3-send-message" role="alert" hidden></div>
                        <button type="button" class="submit-btn smsv3-button smsv3-button-send" id="smsSendButton" onclick="sendSMS(this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m21 3-9 18-2.7-8.3L1 10l20-7Z"/><path d="M9.3 12.7 21 3"/></svg> ارسال پیامک به مشتریان انتخاب‌شده</button>
                    </div>
                </section>
            </div>
        </div>
      </div>
    </main>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
    <script src="assets/js/studio-v3/send-sms-v3.js?v=4.2"charset="utf-8"></script>
</asp:Content>
