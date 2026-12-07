<%@ Page Title="مدیریت تازه‌ها" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link rel="stylesheet" href="assets/css/studio-v3/release-notes-v3.css?v=1" />
</asp:Content>

<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div id="kt_content_container">
        <main id="releaseNotesAdminApp" class="rn-page" dir="rtl">
            <header class="rn-titlebar">
                <div class="rn-titlegroup">
                    <span class="rn-title-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg>
                    </span>
                    <div><h1>مدیریت تازه‌ها</h1><p>متن پیش‌نویس‌ها را ویرایش و منتشر کنید؛ موارد منتشرشده برای همه مجموعه‌ها دیده می‌شود</p></div>
                </div>
                <a class="rn-btn light" href="ReleaseNotes.aspx">مشاهده صفحه تازه‌ها</a>
            </header>

            <section class="rn-panel rn-filters" aria-label="فیلتر">
                <div class="rn-chips" id="rnaStatuses" role="group" aria-label="وضعیت">
                    <button type="button" class="rn-chip" data-status="1" aria-pressed="true">دارای پیش‌نویس</button>
                    <button type="button" class="rn-chip" data-status="2" aria-pressed="false">دارای منتشرشده</button>
                    <button type="button" class="rn-chip" data-status="3" aria-pressed="false">دارای مخفی</button>
                    <button type="button" class="rn-chip" data-status="" aria-pressed="false">همه</button>
                </div>
            </section>

            <datalist id="rnaAreas">
                <option value="عمومی"></option><option value="نوبت‌دهی"></option><option value="مالی"></option>
                <option value="پیامک و اعلان"></option><option value="پروژه‌ها"></option><option value="مشتریان"></option>
                <option value="باشگاه مشتریان"></option><option value="گزارش‌ها"></option><option value="تنظیمات و دسترسی"></option>
            </datalist>

            <div id="rnaList"></div>

            <div class="rn-loading" id="rnaLoading" role="status" hidden><span class="rn-spinner" aria-hidden="true"></span> در حال دریافت…</div>
            <div class="rn-empty" id="rnaEmpty" hidden><strong>موردی وجود ندارد</strong><span>پیش‌نویس‌ها پس از هر استقرار به‌صورت خودکار ساخته می‌شوند.</span></div>
            <div class="rn-alert" id="rnaError" role="alert" hidden><span id="rnaErrorText"></span><button type="button" class="rn-btn light" id="rnaRetry">تلاش دوباره</button></div>
            <div class="rn-pager" id="rnaPager" hidden>
                <button type="button" class="rn-btn light" id="rnaPrev">قبلی</button>
                <span id="rnaPageInfo"></span>
                <button type="button" class="rn-btn light" id="rnaNext">بعدی</button>
            </div>
        </main>
    </div>
</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/studio-v3/release-notes-admin-v3.js?v=1"></script>
</asp:Content>
