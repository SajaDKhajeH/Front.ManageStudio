<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <link href="assets/css/project-registration.css?v=<%Response.Write(Constants.Version); %>-4.4-ux" rel="stylesheet" />
    <link href="assets/css/studio-v3/project-photos-v1.css?v=<%=Constants.Version%>" rel="stylesheet" />
    <!-- Scoped invoice-note styling: keeps the existing shared CSS and master page untouched. -->
    <style>
        #projectRegistrationApp #modalInvoiceDetail .pr-invoice-notes {
            margin: 0 0 16px;
            padding: 14px 16px;
            background: var(--st-surface-soft);
            border: 1px solid var(--st-primary-line);
            border-right: 3px solid var(--st-primary);
            border-radius: 12px;
            text-align: right;
        }
        #projectRegistrationApp #modalInvoiceDetail .pr-invoice-notes-title {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--st-primary);
            font-size: 12px;
            font-weight: 800;
        }
        #projectRegistrationApp #modalInvoiceDetail .pr-invoice-notes p {
            margin: 8px 0 0;
            color: var(--st-ink);
            font-size: 12px;
            line-height: 2;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            unicode-bidi: plaintext;
        }
        @media (max-width: 575.98px) {
            #projectRegistrationApp #modalInvoiceDetail .pr-invoice-notes { padding: 11px 12px; }
        }
        /* Project workflow tabs: keep text readable in all Bootstrap button states. */
        #projectRegistrationApp #status_tabs .nav-link {
            color: var(--st-ink-2) !important;
            background-color: var(--st-surface-soft) !important;
            border-color: var(--st-border) !important;
        }
        #projectRegistrationApp #status_tabs .nav-link:not(.active):hover,
        #projectRegistrationApp #status_tabs .nav-link:not(.active):focus {
            color: var(--st-primary) !important;
            background-color: var(--st-primary-soft) !important;
            border-color: var(--st-primary-line) !important;
        }
        #projectRegistrationApp #status_tabs .nav-link.active {
            color: var(--st-primary) !important;
            background-color: var(--st-primary-soft) !important;
            border-color: var(--st-primary) !important;
            box-shadow: none;
        }
        #projectRegistrationApp #status_tabs .nav-link i,
        #projectRegistrationApp #status_tabs .nav-link i .path1,
        #projectRegistrationApp #status_tabs .nav-link i .path2 {
            color: inherit !important;
        }
        #projectRegistrationApp #status_tabs .nav-link:focus-visible {
            outline: 2px solid var(--st-primary);
            outline-offset: 2px;
        }
    </style>
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">

    <div id="projectRegistrationApp" class="pr-app" dir="rtl">
        <header class="pr-hero" aria-label="اطلاعات صفحه پروژه">
            <div class="pr-hero-title">
                <span class="pr-hero-icon" aria-hidden="true"><span class="st-i st-i-folder" aria-hidden="true"></span></span>
                <div>
                    <p class="st-crumb">پروژه‌ها و آماده‌سازی / ثبت پروژه</p>
                    <div class="pr-hero-heading">
                        <h1 id="prPageHeading">ثبت پروژه جدید</h1>
                        <span id="prModeBadge" class="pr-mode-badge">پروژه جدید</span>
                    </div>
                    <p>اطلاعات مشتری، زمان‌بندی، خدمات، تیم اجرایی و امور مالی پروژه را در یک صفحه مدیریت کنید.</p>
                </div>
            </div>
            <div class="pr-hero-actions">
                <div class="pr-balance d-none" id="customerBalanceDisplay">
                    <i class="fas fa-money-bill-wave" aria-hidden="true"></i>
                    مانده بدهی: <strong id="balanceAmount">0</strong> <span class="currency-label"></span>
                </div>
                <%-- Loyalty Club: navigation only. Invoice, payments, project functions remain unmodified. --%>
                <%-- Contract templates: opens the print modal for this project (edit mode only). --%>
                <button type="button" id="btnPrintContract" class="btn btn-sm btn-light-info d-none" onclick="StudioContractPrint.open((typeof projectId !== 'undefined' && projectId) || new URLSearchParams(window.location.search).get('id'));" title="دانلود فایل Word قرارداد این پروژه"><i class="bi bi-file-earmark-word"></i> دانلود فایل Word قرارداد</button>
                <a href="LoyaltyMembers.aspx" data-lc-entry class="btn btn-sm btn-light-primary" title="بررسی باشگاه مشتریان"><span class="st-i st-i-gift" aria-hidden="true"></span> باشگاه مشتری</a>
            </div>
        </header>

<div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card mb-5 shadow-sm d-none" id="project-status-time-line" data-help-target="project-status">
                    <div class="card-body p-4 p-lg-6">
                        <div class="pr-status-heading">
                            <div class="pr-status-heading-title"><i class="fas fa-route" aria-hidden="true"></i><span>روند پیشرفت پروژه</span></div>
                            <small>وضعیت فعلی مشخص است؛ برای تغییر وضعیت، روی مرحله موردنظر کلیک کنید.</small>
                        </div>
                        <!-- تب‌های وضعیت پروژه / آماده‌سازی عکس، فیلم و آلبوم از نسخه قبلی حفظ شده‌اند -->
                        <ul class="nav nav-pills nav-pills-custom mb-5 d-flex flex-nowrap gap-2 justify-content-center"
                            role="tablist" id="status_tabs">

                            <li class="nav-item" role="presentation">
                                <button class="nav-link btn btn-sm btn-active-light-primary active fw-semibold px-4"
                                    data-bs-toggle="tab" data-bs-target="#tab_status_project" type="button">
                                    <i class="ki-duotone ki-rocket fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                    وضعیت پروژه
                                </button>
                            </li>

                            <li class="nav-item d-none" role="presentation" id="tabnav_photo">
                                <button class="nav-link btn btn-sm btn-active-light-primary fw-semibold px-4"
                                    data-bs-toggle="tab" data-bs-target="#tab_status_photo" type="button">
                                    <i class="ki-duotone ki-camera fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                    آماده‌سازی عکس
                                </button>
                            </li>

                            <li class="nav-item d-none" role="presentation" id="tabnav_film">
                                <button class="nav-link btn btn-sm btn-active-light-primary fw-semibold px-4"
                                    data-bs-toggle="tab" data-bs-target="#tab_status_film" type="button">
                                    <i class="ki-duotone ki-video fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                    آماده‌سازی فیلم
                                </button>
                            </li>

                            <li class="nav-item d-none" role="presentation" id="tabnav_album">
                                <button class="nav-link btn btn-sm btn-active-light-primary fw-semibold px-4"
                                    data-bs-toggle="tab" data-bs-target="#tab_status_album" type="button">
                                    <i class="ki-duotone ki-book fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                    آماده‌سازی آلبوم
                                </button>
                            </li>
                        </ul>

                        <div id="projectReturnMark" class="pr-open" aria-live="polite" hidden></div>
                        <!-- محتوای تب‌ها -->
                        <div class="tab-content" id="status_tabs_content">

                            <div class="tab-pane fade show active" id="tab_status_project" role="tabpanel">
                                <div class="d-flex justify-content-between align-items-center position-relative" id="project_status_timeline"></div>
                            </div>

                            <div class="tab-pane fade" id="tab_status_photo" role="tabpanel">
                                <div class="d-flex justify-content-between align-items-center position-relative" id="photo_status_timeline"></div>
                            </div>

                            <div class="tab-pane fade" id="tab_status_film" role="tabpanel">
                                <div class="d-flex justify-content-between align-items-center position-relative" id="film_status_timeline"></div>
                            </div>

                            <div class="tab-pane fade" id="tab_status_album" role="tabpanel">
                                <div class="d-flex justify-content-between align-items-center position-relative" id="album_status_timeline"></div>
                            </div>
                        </div>

                    </div>
                </div>


                <div class="card-header d-flex justify-content-between align-items-center">
                    <!-- بخش راست: دکمه ثبت پروژه -->
                    <%--<div class="order-1 text-start">
                        <button
                            type="button"
                            id="btn-submit-project"
                            onclick="btnSubmitClicked(this);"
                            class="btn btn-success rounded-pill px-4 py-2 fw-bold">
                            ثبت جزئیات پروژه
                        </button>
                    </div>--%>

                    <!-- بخش چپ: آیکن‌ها و اطلاعات -->
                    <div id="divRulesNotify" class="d-flex gap-3 order-2 align-items-center d-none">
                        <!-- آیکن ارسال پیامک -->
                        <div class="action-item text-center" onclick="sendRulesNotification();" style="cursor: pointer;">
                            <i class="bi bi-chat-dots fs-3"></i>
                            <span class="text-muted d-block">ارسال پیامک</span>
                        </div>

                        <!-- اطلاعات ارسال پیامک -->
                        <div class="info-item">
                            <span class="text-muted"><i class="fas fa-calendar-alt" aria-hidden="true"></i> تاریخ ارسال:</span>
                            <span id="rules_sms_time" class="badge bg-light text-dark">-</span>
                        </div>
                        <div class="info-item">
                            <span class="text-muted"><i class="fas fa-paper-plane" aria-hidden="true"></i> ارسال کننده:</span>
                            <span id="rules_sms_creator" class="badge bg-light text-dark">-</span>
                        </div>

                        <!-- اطلاعات تایید قوانین -->
                        <div class="info-item">
                            <span class="text-muted"><i class="fas fa-calendar-alt" aria-hidden="true"></i> تاریخ تایید:</span>
                            <span id="rules_sms_agreed_date" class="badge bg-light text-dark">-</span>
                        </div>
                        <div class="info-item">
                            <span class="text-muted"><i class="fas fa-user-check" aria-hidden="true"></i> تایید کننده:</span>
                            <span id="rules_sms_agreed_by" class="badge bg-light text-dark">-</span>
                        </div>
                    </div>
                </div>


                <%--تغییرات جدید--%>

                <!-- راهنمای کلیدهای میانبر -->
                <div class="shortcut-helper" id="shortcutHelper">
                    <button type="button" class="btn btn-sm btn-icon btn-light-primary" onclick="toggleShortcutGuide();">
                        <i class="fas fa-keyboard"></i>
                    </button>
                    <div class="shortcut-guide" id="shortcutGuide" style="display: none;">
                        <h6 class="fw-bold mb-3">کلیدهای میانبر</h6>
                        <ul class="list-unstyled">
                            <li><kbd>Alt + S</kbd> ذخیره پروژه</li>
                            <li><kbd>Alt + T</kbd> افزودن تایم جدید</li>
                            <li><kbd>Tab</kbd> حرکت بین فیلدها</li>
                            <li><kbd>Shift + Tab</kbd> بازگشت به فیلد قبلی</li>
                            <li><kbd>Esc</kbd> بستن مودال‌ها</li>
                        </ul>
                    </div>
                </div>

                <div class="card">
                    <div class="card-body">

                        <!-- بخش ۱: اطلاعات اولیه پروژه -->
                        <div class="section-wrapper mb-6" id="pr-step-1">
                            <div class="section-title">
                                <span class="badge badge-light-primary badge-lg">مرحله 1</span>
                                <h4 class="ms-3 mb-0">اطلاعات کلی پروژه</h4>
                            </div>

                            <div class="card card-bordered mt-4">
                                <div class="card-body">
                                    <div class="row g-4">

                                        <!-- ردیف اول -->

                                        <!-- مشتری -->
                                        <div class="col-md-4">
                                            <label class="form-label required">مشتری</label>

                                            <div class="family-selector-container" id="div_project_family">
                                                <div class="family-search-row">
                                                    <input type="text"
                                                        id="project_familyDisplay"
                                                        class="form-control"
                                                        placeholder="نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید"
                                                        autocomplete="off"
                                                        tabindex="1" 
                                                        enterkeyhint="search"
                                                        aria-describedby="trackingCustomerHelp"
                                                        aria-controls="project_familyList"
                                                        aria-autocomplete="list"
                                                        aria-expanded="false"
                                                        aria-label="نام یا شماره موبایل مشتری"  data-help-target="project-customer"/>

                                                    <button type="button"
                                                        id="project_familySearchButton"
                                                        class="family-search-button"
                                                        aria-label="جستجوی مشتری"
                                                        title="جستجوی مشتری">
                                                        <i class="fas fa-search"
                                                            aria-hidden="true"></i>
                                                        <span>جستجو</span>
                                                    </button>
                                                </div>

                                                <div class="family-tags-container"
                                                    id="project_familyTags">
                                                </div>

                                                <div class="popup-box-family"
                                                    id="project_familypopupBox">
                                                    <ul class="family-list"
                                                        id="project_familyList">
                                                    </ul>
                                                </div>
                                            </div>


                                            <%--<div class="family-selector-container" id="div_project_family">
                                                <input type="text" id="project_familyDisplay"
                                                    class="form-control"
                                                    placeholder="نام مشتری را بنویسید..."
                                                    autocomplete="off"
                                                    tabindex="1" />
                                                <div class="family-tags-container" id="project_familyTags"></div>
                                                <div class="popup-box-family" id="project_familypopupBox">
                                                    <ul class="family-list" id="project_familyList"></ul>
                                                </div>
                                            </div>--%>
                                        </div>

                                        <!-- نوع پروژه -->
                                        <div class="col-md-4">
                                            <label class="form-label required">نوع خدمات</label>
                                            <select id="projectTypeSelect"
                                                data-quick-add="projectType"
                                                class="form-select"
                                                multiple="multiple"
                                                data-control="select2"
                                                data-placeholder="انتخاب کنید..."
                                                data-allow-clear="true"
                                                tabindex="2" data-help-target="project-type">
                                            </select>
                                            <div class="form-text">می‌توانید چند نوع انتخاب کنید</div>
                                        </div>

                                        <!-- کد پروژه + تحویل فوری -->
                                        <div class="col-md-4">
                                            <div class="row g-3">
                                                <div class="col-8">
                                                    <label class="form-label required">کد پروژه</label>
                                                    <div class="input-group">
                                                        <input type="text" class="form-control" id="project_code"
                                                            placeholder="فقط عدد" pattern="[0-9]*"
                                                            inputmode="numeric" tabindex="3"  data-help-target="project-code"/>
                                                        <button class="btn btn-icon btn-light-primary"
                                                            type="button"
                                                            onclick="getLastProjectCode()"
                                                            title="دریافت آخرین کد">
                                                            <i class="fas fa-sync"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div class="col-4 d-flex flex-column justify-content-end">
                                                    <div class="form-check form-switch form-check-custom form-check-solid pb-2">
                                                        <input class="form-check-input" type="checkbox"
                                                            id="urgentCheckbox" tabindex="4"  data-help-target="project-urgent"/>
                                                        <label class="form-check-label fw-semibold fs-7" for="urgentCheckbox">
                                                            تحویل فوری
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- ردیف دوم - توضیحات -->
                                        <div class="col-12">
                                            <label class="form-label">توضیحات کلی پروژه</label>
                                            <textarea id="ProjectDescription"
                                                class="form-control"
                                                rows="2"
                                                maxlength="500"
                                                placeholder="توضیحات پروژه..."
                                                tabindex="5"
                                                oninput="updateCharCounter('ProjectDescription', 'descCounter')"></textarea>
                                            <div class="text-end mt-1">
                                                <span class="text-muted fs-7"><span id="descCounter">0</span>/500</span>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>


                        <!-- بخش ۲: تایم‌های پروژه -->
                        <div class="section-wrapper mb-6" id="pr-step-2">
                            <div class="section-title">
                                <span class="badge badge-light-success badge-lg">مرحله 2</span>
                                <h4 class="ms-3 mb-0">تایم‌های پروژه</h4>
                                <button type="button" class="btn btn-sm btn-success ms-auto"
                                    onclick="addNewProjectTime();" accesskey="t" data-help-target="project-times">
                                    <i class="fas fa-plus"></i>افزودن تایم جدید
                   
                                </button>
                            </div>

                            <div id="projectTimesSummary" class="time-summary-bar" style="display: none;"></div>
                            <!-- لیست تایم‌ها -->
                            <div id="projectTimesContainer" class="mt-4">
                                <!-- تایم‌ها به صورت داینامیک اضافه می‌شوند -->
                            </div>



                            <div class="empty-state text-center py-10" id="emptyTimesState">
                                <i class="fas fa-calendar-alt fs-3x text-muted mb-3"></i>
                                <p class="text-muted">هنوز تایمی ثبت نشده است. برای شروع، تایم اول را اضافه کنید.</p>
                                <button type="button" class="btn btn-light-success" onclick="addNewProjectTime();">
                                    <i class="fas fa-plus"></i>افزودن اولین تایم
                   
                                </button>
                            </div>
                        </div>

                        <!-- عکس‌های پروژه برای تأیید مشتری (assets/js/studio-v3/project-photos-v1.js) -->
                        <section class="section-wrapper mb-6" id="pr-photos" aria-labelledby="pp1Title" data-help-target="project-photos" hidden>
                            <div class="section-title">
                                <span class="st-i st-i-image" aria-hidden="true"></span>
                                <h4 class="mb-0" id="pp1Title">عکس‌های پروژه برای تأیید مشتری</h4>
                                <span id="pp1Usage" class="pp1-usage"></span>
                            </div>
                            <p id="pp1Blocked" class="pp1-alert" role="status" hidden></p>
                            <p id="pp1Locked" class="pp1-alert" role="status" hidden>این مشتری بدهی دارد و در پرونده‌اش «تأیید عکس وابسته به تسویه» روشن است؛ تا تسویه نکند هیچ عکسی را در پنل خودش نمی‌بیند.</p>
                            <div id="pp1Drop" class="pp1-drop" hidden>
                                <label class="st-btn is-primary"><span class="st-i st-i-plus" aria-hidden="true"></span> انتخاب عکس‌ها<input type="file" id="pp1File" accept="image/*" multiple aria-describedby="pp1DropHint" /></label>
                                <span>یا عکس‌ها را اینجا رها کنید</span>
                                <small id="pp1DropHint">چند عکس را با هم انتخاب کنید. نسخهٔ سبک خودکار ساخته می‌شود و نام فایل، کد عکس است.</small>
                            </div>
                            <div id="pp1Progress" class="pp1-progress" role="status" hidden>
                                <span id="pp1ProgressText"></span>
                                <button type="button" id="pp1Stop" class="st-btn is-small">توقف</button>
                                <progress id="pp1Bar" class="st-progress" value="0" max="1" aria-label="پیشرفت آپلود"></progress>
                            </div>
                            <div id="pp1Report" class="pp1-alert" role="status" hidden></div>
                            <div id="pp1Tools" class="pp1-tools" hidden>
                                <div class="pp1-filters" role="group" aria-label="فیلتر عکس‌ها">
                                    <button type="button" data-filter="all">همه <span></span></button>
                                    <button type="button" data-filter="approved">تأییدشده <span></span></button>
                                    <button type="button" data-filter="changes">درخواست اصلاح <span></span></button>
                                    <button type="button" data-filter="none">بدون نظر <span></span></button>
                                </div>
                                <div class="pp1-actions">
                                    <label class="pp1-all"><input type="checkbox" id="pp1SelectAll" /> انتخاب همه</label>
                                    <button type="button" id="pp1Delete" class="st-btn is-danger is-small" hidden></button>
                                    <button type="button" id="pp1Copy" class="st-btn is-small">کپی کد تأییدشده‌ها</button>
                                </div>
                            </div>
                            <div id="pp1Grid" class="pp1-grid"></div>
                            <p id="pp1Empty" class="st-empty" hidden></p>
                            <dialog id="pp1Viewer" aria-labelledby="pp1ViewerCode">
                                <div class="pp1-viewer-head">
                                    <div><b id="pp1ViewerCode"></b><small id="pp1ViewerInfo"></small></div>
                                    <button type="button" id="pp1Close" class="st-btn is-small">بستن</button>
                                </div>
                                <div id="pp1Stage"></div>
                                <div class="pp1-viewer-foot">
                                    <button type="button" id="pp1Prev" class="st-btn is-small">قبلی</button>
                                    <p id="pp1ViewerNote" hidden></p>
                                    <button type="button" id="pp1Next" class="st-btn is-small">بعدی</button>
                                </div>
                            </dialog>
                        </section>

                        <!-- بخش ۳: فاکتورها و پرداختی‌ها -->
                        <div class="section-wrapper" id="pr-step-3" data-help-target="project-finance">
                            <div class="section-title">
                                <span class="badge badge-light-info badge-lg">مرحله 3</span>
                                <h4 class="ms-3 mb-0">مالی</h4>
                                <span class="pr-lock-hint" id="save-project-alert-step-3"><i class="fas fa-lock" aria-hidden="true"></i> پس از ذخیره پروژه فعال می‌شود</span>
                            </div>

                            <div id="div-step-3" class="row g-4 mt-2 d-none">
                                <!-- Finance V3: this project's own financial status (filled by studio-finance-v3.js) -->
                                <div class="col-12"><div id="stFinProjectSummary" aria-live="polite" hidden></div></div>

                                <!-- فاکتورها -->
                                <div class="col-md-6">
                                    <div class="card card-bordered h-100">
                                        <div class="card-header">
                                            <h5 class="card-title mb-0">فاکتورهای پروژه</h5>
                                            <button type="button" class="btn btn-sm btn-light-primary"
                                                onclick="onModalInvoiceClicked();" data-help-target="project-invoice">
                                                <i class="fas fa-plus" aria-hidden="true"></i> فاکتور جدید
                                            </button>
                                        </div>
                                        <div class="card-body">
                                            <ul class="invoice-list" id="invoiceList"></ul>
                                            <div class="empty-hint" id="invoiceEmpty">فاکتوری ثبت نشده</div>

                                            <div class="invoice-summary mt-4">
                                                <div class="summary-row">
                                                    <span>جمع فاکتورها</span>
                                                    <span class="fw-bold" id="sumInvoices">۰</span>
                                                </div>
                                                <div class="summary-row">
                                                    <span>تخفیف‌ها</span>
                                                    <span class="fw-bold text-danger" id="sumDiscounts">۰</span>
                                                </div>
                                                <div class="summary-row d-none" id="sumTaxRow">
                                                    <span>مجموع مالیات</span>
                                                    <span class="fw-bold" id="sumTax">۰</span>
                                                </div>
                                                <div class="summary-row total">
                                                    <span>قابل پرداخت</span>
                                                    <span class="fw-bold text-success" id="sumPayable">۰</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- پرداختی‌ها -->
                                <div class="col-md-6">
                                    <div class="card card-bordered h-100">
                                        <div class="card-header">
                                            <h5 class="card-title mb-0">پرداختی‌ها</h5>
                                            <button type="button" class="btn btn-sm btn-light-primary"
                                                onclick="onBtnPaymentClicked();" data-help-target="project-payment">
                                                <i class="fas fa-plus" aria-hidden="true"></i> ثبت پرداخت
                                            </button>
                                        </div>
                                        <div class="card-body">
                                            <ul class="payment-list" id="paymentList"></ul>
                                            <div class="empty-hint" id="paymentEmpty">پرداختی ثبت نشده</div>

                                            <div class="payment-summary mt-4">
                                                <div class="summary-row">
                                                    <span>جمع پرداختی‌ها</span>
                                                    <span class="fw-bold text-primary" id="sumPayments">۰</span>
                                                </div>
                                                <div class="summary-row total">
                                                    <span>مانده بدهکاری</span>
                                                    <span class="fw-bold text-danger" id="remainingDebt">۰</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div class="section-wrapper mt-4" id="pr-step-4" data-help-target="project-logs">
                            <div class="section-title">
                                <span class="badge badge-light-warning badge-lg">مرحله 4</span>
                                <h4 class="ms-3 mb-0">اطلاعات بیشتر</h4>
                                <span class="pr-lock-hint" id="save-project-alert-step-4"><i class="fas fa-lock" aria-hidden="true"></i> پس از ذخیره پروژه فعال می‌شود</span>
                            </div>
                            <div id="div-step-4" class="row g-4 d-none">
                                <!-- لاگ‌های پروژه -->
                                <div class="col-md-6">
                                    <div class="card card-bordered h-100">
                                        <div class="card-header">
                                            <h5 class="card-title mb-0">
                                                <i class="fas fa-history text-warning me-2"></i>
                                                لاگ‌های پروژه
                                            </h5>
                                            <button type="button" class="btn btn-sm btn-light-warning"
                                                onclick="onBtnAddLogClicked();" data-help-target="project-log">
                                                <i class="fas fa-plus"></i>
                                                ثبت لاگ
                                            </button>
                                        </div>
                                        <div class="card-body log-container" id="logContainer">
                                            <!-- لاگ‌ها به صورت کارت‌های timeline نمایش داده می‌شوند -->
                                            <div class="empty-hint" id="logEmpty">لاگی ثبت نشده</div>
                                        </div>
                                    </div>
                                </div>

                                <!-- پیامک‌های ارسالی -->
                                <div class="col-md-6">
                                    <div class="card card-bordered h-100">
                                        <div class="card-header">
                                            <h5 class="card-title mb-0">
                                                <i class="fas fa-sms text-info me-2"></i>
                                                پیامک‌های ارسالی
                                            </h5>
                                        </div>
                                        <div class="card-body sms-container" id="smsContainer">
                                            <!-- پیامک‌ها به صورت کارت‌های message نمایش داده می‌شوند -->
                                            <div class="empty-hint" id="smsEmpty">پیامکی ارسال نشده</div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>

                    <div class="pr-save-bar" role="group" aria-label="ذخیره پروژه">
                        <div class="pr-save-copy"><strong>ذخیره پروژه</strong><small>تغییرات فرم فقط پس از ذخیره ثبت می‌شوند. (<span dir="ltr">Alt + S</span>)</small></div>
                        <button type="button" class="btn btn-success" onclick="saveProject();" accesskey="s" data-help-target="project-save"><i class="fas fa-save" aria-hidden="true"></i> ذخیره پروژه</button>
                    </div>
                </div>


                <%--پایان تغییرات جدید--%>
            </div>
        </div>
    </div>

    <!-- مدال افزودن/ویرایش فیلم -->
    <div class="modal fade" id="modalAddVideo" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered mw-450px">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ثبت / ویرایش فیلم</h5>
                    <button class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">عنوان فیلم *</label>
                            <input id="txt-video-code" type="text" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات</label>
                            <textarea id="txt-video-desc" class="form-control"></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">فیلم بردار *</label>
                            <%--<select id="cmb-videographer" class="form-select">
                                <option value="1">سجاد خواجه</option>
                                <option value="1">احمد زاهد</option>
                                <option value="1">رضا حسنی</option>
                                <option value="1">حمید حسنی</option>
                            </select>--%>
                        </div>
                        <div class="text-end">
                            <button type="button" onclick="btnSubmitModalVideoClicked()" class="btn btn-success">ذخیره</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>


    <div class="modal fade" id="modalAddMaterial" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered mw-450px">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ثبت / ویرایش تجهیزات</h5>
                    <button class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="materialForm">
                        <div class="mb-3">
                            <label class="form-label">تجهیزات *</label>
                            <select id="cmb-material" name="status" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">هزینه</label>
                            <input id="txt-material-expense" type="text" onkeyup="TextFormatPrice(this)" class="form-control">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات تکمیلی</label>
                            <textarea id="txt-material-desc" class="form-control"></textarea>
                        </div>
                        <div class="text-end">
                            <button type="button" onclick="btnSubmitModalMaterialClicked()" class="btn btn-success">ذخیره</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <%--ثبت لاگ--%>
    <!-- Popover Container -->
    <div id="addLogPopover" class="popover bs-popover-top" role="tooltip" style="display: none; position: absolute; z-index: 1050;">
        <div class="popover-arrow"></div>
        <div class="popover-body">
            <form onsubmit="submitLog(event)">
                <div class="mb-2">
                    <label class="form-label">توضیحات</label>
                    <textarea class="form-control form-control-sm" id="logDesc" rows="2" required></textarea>
                </div>
                <button id="btnSubmitLog" type="submit" class="btn btn-sm btn-success">ثبت</button>
            </form>
        </div>
    </div>

    <div class="modal fade" id="modalAddSms" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 id="smsModalTitle" class="modal-title">ارسال پیامک به مشتری</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <textarea id="txtMessageText" class="form-control" rows="4" placeholder="متن پیامک را وارد کنید..."></textarea>
                    <label class="fs-6 fw-bold mb-2" id="lbl_message_keyword">{{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}}</label>
                    <div class="fv-row mb-7">
                        <div class="col-md-6 fv-row">
                            <div class="d-flex flex-stack" style="margin: 3px">
                                <label class="form-check form-switch form-check-custom form-check-solid">
                                    <input id="chkFather" class="form-check-input" type="checkbox" />
                                    <span class="form-check-label fw-bold text-dark">ارسال به آقا</span>
                                </label>
                            </div>
                        </div>
                        <div class="col-md-6 fv-row">
                            <div class="d-flex flex-stack" style="margin: 3px">
                                <label class="form-check form-switch form-check-custom form-check-solid">
                                    <input id="chkMother" class="form-check-input" type="checkbox" />
                                    <span class="form-check-label fw-bold text-dark">ارسال به خانم</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">بستن</button>
                    <button type="button" onclick="btnSendMessageClicked(this);" class="btn btn-primary">ارسال</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Invoice detail: view-only; original ID and API interaction are unchanged. -->
    <div class="modal fade pr-invoice-detail-modal" id="modalInvoiceDetail" tabindex="-1" aria-labelledby="prInvoiceDetailTitle" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
            <div class="modal-content" dir="rtl">
                <div class="modal-header">
                    <div class="pr-invoice-heading">
                        <span class="pr-invoice-heading-icon" aria-hidden="true"><i class="fas fa-file-invoice"></i></span>
                        <div>
                            <h5 class="modal-title" id="prInvoiceDetailTitle">جزئیات فاکتور</h5>
                            <p>مشخصات، اقلام و جمع‌بندی مالی</p>
                        </div>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body" id="invoiceDetailBody" aria-live="polite"></div>
                <div class="modal-footer">
                    <span class="pr-invoice-view-note"><i class="fas fa-eye" aria-hidden="true"></i> نمایش اطلاعات ثبت‌شده</span>
                    <button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button>
                </div>
            </div>
        </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════
     مودال ثبت لاگ جدید (ساده‌شده)
     ══════════════════════════════════════════════════════════ -->
    <div class="modal fade" id="kt_modal_add_log" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered mw-500px">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">
                        <i class="fas fa-plus-circle text-warning me-2"></i>
                        ثبت لاگ
                    </h3>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>

                <form id="kt_modal_add_log_form">
                    <div class="modal-body">

                        <!-- توضیحات -->
                        <div class="mb-3">
                            <label class="form-label required">توضیحات</label>
                            <textarea
                                class="form-control"
                                name="logText"
                                id="logText"
                                rows="6"
                                placeholder="توضیحات خود را وارد کنید..."
                                required></textarea>
                            <div class="form-text">حداقل ۱۰ کاراکتر</div>
                            <div class="invalid-feedback">توضیحات را وارد کنید (حداقل ۱۰ کاراکتر)</div>
                        </div>

                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" data-bs-dismiss="modal">
                            انصراف
                        </button>
                        <button type="submit" class="btn btn-warning" id="kt_modal_add_log_submit">
                            <span class="indicator-label">
                                <i class="fas fa-check me-2"></i>
                                ثبت
                            </span>
                            <span class="indicator-progress d-none">در حال ثبت...
                            <span class="spinner-border spinner-border-sm align-middle ms-2"></span>
                            </span>
                        </button>
                    </div>
                </form>

            </div>
        </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════
     مودال چک‌لیست انتقال مرحله آماده‌سازی (پورت از AddEditProject_Old)
     ══════════════════════════════════════════════════════════ -->
    <div class="modal fade" id="checklistModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">تکمیل چک‌لیست انتقال کارت</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <form id="checklistForm">
                        <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                            <input type="checkbox" id="item1" class="form-check-input me-2" style="width: 16px; height: 16px;">
                            <label for="item1" class="form-check-label">بررسی صحت اطلاعات</label>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" id="checklistCancel" class="btn btn-secondary" data-bs-dismiss="modal">لغو</button>
                    <button type="button" id="checklistSubmit" class="btn btn-primary" data-bs-dismiss="modal" disabled>ثبت</button>
                </div>
            </div>
        </div>
    </div>

    </div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/studio-v3/add-edit-project-form-v3.js?v=<%Response.Write(Constants.Version); %>-3"></script>
    <script src="assets/js/studio-v3/add-edit-project-draft-v3.js?v=<%Response.Write(Constants.Version); %>-3-execution"></script>
    <script src="assets/js/components/studio-invoice-template.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/project-registration.js?v=<%Response.Write(Constants.Version); %>-5.1-execution"></script>
    <link rel="stylesheet" href="assets/css/components/studio-contract.css?v=<%Response.Write(Constants.Version); %>" />
    <script src="assets/js/components/studio-contract-print.js?v=<%Response.Write(Constants.Version); %>"></script>
    <script src="assets/js/studio-v3/project-photos-v1.js?v=<%=Constants.Version%>"></script>
    <script>
        (function () {
            // Shown only for a saved project (?id=...) that has an active contract template for its project type.
            var id = new URLSearchParams(window.location.search).get('id');
            if (id && window.StudioContractPrint) StudioContractPrint.showIfAvailable(id, document.getElementById('btnPrintContract'));
        })();
    </script>
    <script>
        $(document).ready(() => {
            $('#customerBalanceDisplay .currency-label').text(getCurrency());
        });
    </script>
</asp:Content>

