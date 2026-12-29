<%@ Page Title="گزارش‌های من" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/my-reports-v3.css?v=<%=Constants.Version%>" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container" class="container-fluid">
        <main id="myReportsApp" class="mr-page" dir="rtl" data-help-target="mr-app">
            <header class="mr-titlebar">
                <span class="mr-tile" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4L3 21l1.6-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg>
                </span>
                <div>
                    <p class="st-crumb">مدیریت آتلیه / گزارش‌های من</p>
                    <h1>گزارش‌ها و سوال‌های من</h1>
                    <p>گزارش‌های خطا، سوال‌هایی که از پشتیبانی پرسیده‌اید و پاسخ آن‌ها</p>
                </div>
            </header>

            <div class="mr-tabs" id="mrTabs" role="group" aria-label="نوع فهرست" hidden>
                <button type="button" class="mr-btn" data-scope="mine" aria-pressed="true">گزارش‌های من</button>
                <button type="button" class="mr-btn" data-scope="studio" aria-pressed="false">همهٔ گزارش‌ها و سوال‌های آتلیه</button>
            </div>

            <div class="mr-alert" id="mrError" role="alert" hidden><span></span><button type="button" class="mr-btn" id="mrRetry">تلاش دوباره</button></div>

            <section class="mr-panel" id="mrList" aria-label="فهرست گزارش‌ها">
                <p class="mr-muted" id="mrListState" role="status"></p>
                <ul class="mr-rows" id="mrRows"></ul>
                <div class="mr-actions" id="mrPager" hidden>
                    <button type="button" class="mr-btn" id="mrPrev">قبلی</button>
                    <span id="mrPageInfo"></span>
                    <button type="button" class="mr-btn" id="mrNext">بعدی</button>
                </div>
            </section>

            <section class="mr-panel" id="mrDetail" aria-labelledby="mrTitle" hidden>
                <div class="mr-head">
                    <h2 id="mrTitle"></h2>
                    <button type="button" class="mr-btn" id="mrBack">بازگشت به فهرست</button>
                </div>
                <dl id="mrFields"></dl>
                <div class="mr-images" id="mrImages"></div>
                <ol class="mr-thread" id="mrThread" aria-label="گفت‌وگو"></ol>
                <p class="mr-muted" id="mrNoReply" hidden></p>
                <div id="mrReply" hidden>
                    <label class="mr-field"><span>پیام شما</span><textarea id="mrText" rows="3" maxlength="4000" data-help-target="mr-text"></textarea></label>
                    <div class="mr-actions">
                        <span class="mr-message" id="mrMessage" role="status"></span>
                        <button type="button" class="mr-btn primary" id="mrSend">ارسال</button>
                    </div>
                </div>
            </section>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/studio-v3/my-reports-v3.js?v=<%=Constants.Version%>"></script>
</asp:Content>
