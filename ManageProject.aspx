<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <style>
        .kanban-board {
            display: flex;
            overflow-x: auto;
            gap: 1rem;
            padding: 1rem;
        }

        .kanban-column {
            background: #fff;
            border-radius: 12px;
            min-width: 320px;
            max-height: 90vh;
            display: flex;
            flex-direction: column;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }

        .kanban-header {
            padding: 1rem;
            border-bottom: 1px solid #dee2e6;
            border-top-left-radius: 12px;
            border-top-right-radius: 12px;
            font-weight: bold;
            color: white;
        }

        .project-card {
            background: #ffffff;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            padding: 1rem;
            margin: 0.5rem;
            position: relative;
            cursor: grab;
        }

        .project-days {
            font-size: 2rem;
            font-weight: bold;
            color: #0d6efd;
            margin-bottom: 0.5rem;
        }

        .project-footer {
            font-size: 0.8rem;
            color: #6c757d;
            margin-top: 1rem;
            border-top: 1px solid #dee2e6;
            padding-top: 0.5rem;
        }

            .project-footer .badge {
                margin-top: 0.3rem;
                display: inline-block;
                cursor: pointer;
            }

        .month-group {
            margin-top: 1rem;
        }

        .month-header {
            background-color: #e9ecef;
            padding: 0.5rem 1rem;
            cursor: pointer;
            font-weight: bold;
            border-radius: 8px;
        }

        .project-list.collapsed {
            display: none;
        }

        .empty-dropzone {
            border: 2px dashed #ced4da;
            background-color: #f8f9fa;
            border-radius: 10px;
            min-height: 100px;
            padding: 1rem;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6c757d;
            font-size: 0.9rem;
            text-align: center;
            transition: background-color 0.3s ease;
        }

            .empty-dropzone:hover {
                background-color: #e2e6ea;
            }

        .project-card .card-actions button {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .project-card.debtor::before {
            content: 'بدهکار';
            position: absolute;
            top: 0;
            right: 0;
            background-color: #dc3545;
            color: white;
            padding: 0.2rem 0.5rem;
            border-bottom-left-radius: 8px;
            font-size: 0.75rem;
        }

        .labels-wrapper {
            position: absolute;
            top: 0;
            right: 22px;
            display: flex;
            flex-wrap: wrap;
            gap: 4px; /* فاصله بین لیبل‌ها */
            z-index: 10;
        }

        .urgent-label {
            position: absolute;
            top: 0;
            right: 22px;
            padding: 0.2rem 0.3rem;
            background-color: #f8a521;
            color: white;
            border-bottom-left-radius: 8px;
            font-size: 0.85rem;
        }

        .card-actions {
            position: absolute;
            top: 8px;
            gap: 4px;
            display: flex;
            left: 8px;
            z-index: 20;
        }
    </style>
    <style>
        /* کارت */
        .filter-card {
            display: block;
            width: fit-content; /* کارت به اندازه محتوا جمع می‌شه */
            max-width: 100%; /* جلوگیری از اسکرول افقی */
            margin-left: auto;
            margin-right: 0; /* در RTL و LTR کارت رو به چپ هل می‌ده */
            padding: 16px 20px;
            border-radius: 12px;
            margin-top: 10px;
            border: 1px solid #eaeaf0;
        }
        /* هدر: عنوان و دکمه چسبیده به هم، سمت راست */
        .filter-header {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 16px;
        }

        .filter-title {
            font-size: 15px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 6px;
            color: #181c32;
        }

            .filter-title i {
                color: #f1bc00;
            }

        #filterBtn {
            border-radius: 8px;
        }

        /* بدنه */
        .filter-body {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        /* هر دو ردیف: flex با عرض ثابت فیلدها */
        .filter-row-main,
        .filter-row-secondary {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
        }

            /* عرض استاندارد فیلدها */
            .filter-row-main input,
            .filter-row-main select,
            .filter-row-secondary select {
                width: 175px;
                flex: 0 0 175px;
                font-size: 13px;
            }

        /* فیلد مشتری */
        .family-selector-container {
            width: 230px;
            flex: 0 0 210px;
        }

        /* سوئیچ‌ها به شکل قرص (pill) */
        .filter-row-secondary .form-check.form-switch {
            display: flex;
            align-items: center;
            gap: 7px;
            margin: 0;
            padding: 6px 12px;
            background: #f4f4f7;
            border-radius: 8px;
            cursor: pointer;
            white-space: nowrap;
            min-height: 33px;
        }

            .filter-row-secondary .form-check.form-switch span {
                font-size: 13px;
                font-weight: 500;
            }

        .filter-row-secondary .form-check-input {
            margin: 0;
            cursor: pointer;
        }

        /* موبایل */
        @media (max-width: 768px) {
            .filter-header {
                flex-direction: column;
                align-items: stretch;
            }

            #filterBtn {
                width: 100%;
            }

            .filter-row-main input,
            .filter-row-main select,
            .filter-row-secondary select,
            .family-selector-container {
                width: 100%;
                flex: 1 1 100%;
            }

            .filter-row-secondary .form-check.form-switch {
                flex: 1 1 100%;
                justify-content: space-between;
            }
        }
    </style>

    <style>
        /* استایل سوییچر نما و جدول پیشرفته */
        .view-switch-btn-group {
            background: #f1f5f9;
            padding: 3px;
            border-radius: 8px;
            display: inline-flex;
            gap: 4px;
        }

            .view-switch-btn-group .btn-mode {
                border: none;
                background: transparent;
                padding: 6px 14px;
                font-size: 13px;
                font-weight: 600;
                color: #64748b;
                border-radius: 6px;
                transition: all 0.2s ease;
                cursor: pointer;
            }

                .view-switch-btn-group .btn-mode.active {
                    background: #ffffff;
                    color: #0d6efd;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.08);
                }

        .table-custom-card {
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
            border: 1px solid #eef2f6;
            overflow: hidden;
        }

        .table-custom {
            margin-bottom: 0;
            vertical-align: middle;
        }

            .table-custom thead th {
                background: #f8fafc;
                color: #475569;
                font-weight: 700;
                font-size: 13px;
                border-bottom: 1px solid #e2e8f0;
                padding: 14px 16px;
                white-space: nowrap;
            }

            .table-custom tbody td {
                padding: 12px 16px;
                font-size: 13.5px;
                color: #334155;
                border-bottom: 1px solid #f1f5f9;
            }

            .table-custom tbody tr:hover {
                background-color: #f8fafc;
            }

        .badge-status {
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
        }

        .table-action-btn {
            width: 32px;
            height: 32px;
            padding: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
            background: #ffffff;
            color: #64748b;
            transition: all 0.2s;
            margin: 0 2px;
        }

            .table-action-btn:hover {
                background: #f1f5f9;
                color: #0f172a;
                border-color: #cbd5e1;
            }

            .table-action-btn.btn-delete:hover {
                background: #fee2e2;
                color: #dc2626;
                border-color: #fca5a5;
            }
    </style>
    <link rel="stylesheet" href="assets/css/studio-v2/manage-project-v2.css?v=1" />
    <link rel="stylesheet" href="assets/css/studio-v3/manage-project-filter-unified.css?v=3" />
    <link rel="stylesheet" href="assets/css/studio-v3/manage-project-board-isolation.css?v=31" />
    <link rel="stylesheet" href="assets/css/studio-v3/mahya-kanban-mobile.css?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill studio-pm-v2" data-mahya-kanban="project">
        <div id="kt_content_container">
            <div class="card-body pt-0">
                <div class="pmv2-pagehead">
                    <div><h1 class="pmv2-title">مدیریت پروژه‌ها</h1><p class="pmv2-subtitle">پیگیری سریع مراحل، مسئولان تولید، وضعیت مالی و اقدامات موردنیاز</p></div>
                    <div class="pmv2-info"><i class="bi bi-info-circle"></i> مراحل کانبان براساس وضعیت‌های تعریف‌شده در اطلاعات پایه</div>
                </div>
                <section class="card filter-card pmv3-filter mb-4" aria-label="فیلتر پروژه‌ها">
                    <div class="pmv3-filter-head">
                        <div class="pmv3-filter-heading">
                            <span class="pmv3-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span>
                            <div><h2>فیلتر پروژه‌ها</h2><p>مشخصات موردنظر را انتخاب و سپس فیلتر را اعمال کنید</p></div>
                        </div>
                        <button type="button" id="pmv3FilterToggle" class="pmv3-expand" aria-controls="pmv3Advanced" aria-expanded="false">فیلترهای بیشتر <span aria-hidden="true">⌄</span></button>
                    </div>
                    <div class="pmv3-searchrow">
                        <div class="pmv3-field pmv3-search-field">
                            <label for="filterInput">جستجو</label>
                            <div class="pmv3-search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>
                                <input type="text" id="filterInput" class="form-control form-control-sm" placeholder="کد پروژه، عنوان یا نام مشتری (Enter)" autocomplete="off" />
                            </div>
                        </div>
                        <button id="filterBtn" type="button" onclick="reloadPageAsync();" class="btn btn-warning btn-sm fw-bold pmv3-apply">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> اعمال فیلتر
                        </button>
                    </div>
                    <div id="pmv3Advanced" class="pmv3-advanced">
                        <div class="pmv3-grid">
                            <div class="pmv3-field"><label for="filter_From_Date">از تاریخ</label><input id="filter_From_Date" class="form-control form-control-sm datepicker" placeholder="از تاریخ" /></div>
                            <div class="pmv3-field"><label for="filter_To_Date">تا تاریخ</label><input id="filter_To_Date" class="form-control form-control-sm datepicker" placeholder="تا تاریخ" /></div>
                            <div class="pmv3-field pmv3-customer-field">
                                <label for="mProject_familyDisplay">مشتری</label>
                             <div class="family-selector-container" id="div_project_family">
                                 <div class="family-search-row">
                                     <input type="text"
                                         id="mProject_familyDisplay"
                                         class="form-control"
                                         placeholder="نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید"
                                         autocomplete="off"
                                         tabindex="1" 
                                         enterkeyhint="search"
                                         aria-describedby="trackingCustomerHelp"
                                         aria-controls="mproject_familyList"
                                         aria-autocomplete="list"
                                         aria-expanded="false"
                                         aria-label="نام یا شماره موبایل مشتری" />

                                     <button type="button"
                                         id="mProject_familySearchButton"
                                         class="family-search-button"
                                         aria-label="جستجوی مشتری"
                                         title="جستجوی مشتری">
                                         <i class="fa-solid fa-magnifying-glass"
                                             aria-hidden="true"></i>
                                         <span>جستجو</span>
                                     </button>
                                 </div>

                                 <div class="family-tags-container"
                                     id="mProject_familyTags">
                                 </div>
                                  <button class="btn remove-family-btn" id="mProject_familyRemoveButton">
                                     <i class="fas fa-times"></i>
                                 </button>
                                 <div class="popup-box-family"
                                     id="mProject_familypopupBox">
                                     <ul class="family-list"
                                         id="mProject_familyList">
                                     </ul>
                                 </div>
                             </div>
                            </div>
                            <div class="pmv3-field"><label for="filter_Causer">ثبت‌کننده</label><select id="filter_Causer" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_ProjectType">نوع پروژه</label><select id="filter_ProjectType" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepPic">مرحله آماده‌سازی عکس</label><select id="filter_StepPic" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepVideo">مرحله آماده‌سازی فیلم</label><select id="filter_StepVideo" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepAlbum">مرحله آماده‌سازی آلبوم</label><select id="filter_StepAlbum" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepDesignerPic">روتوش‌کار</label><select id="filter_StepDesignerPic" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepEditorVideo">تدوینگر</label><select id="filter_StepEditorVideo" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="filter_StepDesignerAlbum">طراح آلبوم</label><select id="filter_StepDesignerAlbum" class="form-select form-select-sm"></select></div>
                            <div class="pmv3-field"><label for="pmv2MissingAssign">پروژه‌های نیازمند تخصیص نیرو</label>
                                <select id="pmv2MissingAssign" class="form-select form-select-sm" aria-label="فیلتر کارهای بدون مسئول">
                                    <option value="all">همه پروژه‌ها (بدون فیلتر تخصیص)</option>
                                    <option value="photo">عکس دارد؛ روتوش‌کار تعیین نشده</option>
                                    <option value="video">فیلم دارد؛ تدوینگر تعیین نشده</option>
                                    <option value="album">آلبوم دارد؛ طراح آلبوم تعیین نشده</option>
                                </select>
                            </div>
                        </div>
                        <div class="pmv3-switches" aria-label="وضعیت‌های پروژه">
                            <label class="pmv3-switch" for="filter_Bedehkar"><span>بدهکار</span><input id="filter_Bedehkar" class="form-check-input" type="checkbox" role="switch" /></label>
                            <label class="pmv3-switch" for="filter_ProjectForce"><span>فوری</span><input id="filter_ProjectForce" class="form-check-input" type="checkbox" role="switch" /></label>
                            <label class="pmv3-switch" for="filter_RulesNotAgreed"><span>عدم تأیید قوانین</span><input id="filter_RulesNotAgreed" class="form-check-input" type="checkbox" role="switch" /></label>
                            <label class="pmv3-switch" for="filter_RulesSmsNotSent"><span>عدم ارسال پیامک</span><input id="filter_RulesSmsNotSent" class="form-check-input" type="checkbox" role="switch" /></label>
                        </div>
                        <p class="pmv3-assignment-help">فیلتر «نیازمند تخصیص نیرو» روی نتایج دریافت‌شده اعمال می‌شود؛ نتیجه به داده‌های تکمیلی API وابسته است.</p>
                        <p id="pmv2FilterNotice" class="text-warning mt-2 mb-0" role="status" hidden></p>
                    </div>
                    <div class="pmv3-bottom">
                        <div class="pmv3-active"><span class="pmv3-active-label">فیلترهای اعمال‌شده</span><div id="pmv2ActiveChips" class="pmv2-chipbar" aria-live="polite"><span>فیلتری اعمال نشده است.</span></div></div>
                        <div class="view-switch-btn-group me-2">
                            <button type="button" id="btnKanban" class="btn-mode" onclick="setViewMode('kanban')"><i class="bi bi-kanban me-1"></i> برد کانبان</button>
                            <button type="button" id="btnList" class="btn-mode" onclick="setViewMode('list')"><i class="bi bi-list-ul me-1"></i> نمای لیستی</button>
                        </div>
                    </div>
                </section>

                <div id="pmv2StatusTabs" class="pmv2-tabs" role="tablist" aria-label="انتخاب مرحله پروژه"></div>
                <div class="row mt-3">
                    <div class="kanban-board">
                        <div id="kanban-container" class="d-flex gap-3 w-100"></div>
                    </div>
                    <%--<button class="btn btn-sm btn-light w-100 mt-2" onclick="openSMSModal()">ارسال پیامک</button>--%>
                </div>
            </div>
            <%--</div>--%>
        </div>
    </div>
    <div class="modal fade" id="smsModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ارسال پیامک به مشتریان</h5>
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
    <div class="modal fade" id="failureReasonModal" tabindex="-1" aria-labelledby="failureReasonLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="failureReasonLabel">علت عدم موفقیت پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <textarea id="failureReasonInput" class="form-control" rows="4" placeholder="لطفاً علت عدم موفقیت پروژه را وارد کنید..."></textarea>
                    <input type="hidden" id="failureProjectInfo">
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">انصراف</button>
                    <button type="button" class="btn btn-danger" id="confirmFailureReason">ثبت علت و انتقال</button>
                </div>
            </div>
        </div>
    </div>
    <div class="modal fade" id="checklistModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">تکمیل چک‌ لیست انتقال پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <form id="checklistForm">
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" id="checklistCancel" class="btn btn-secondary" data-bs-dismiss="modal">لغو</button>
                    <button type="button" onclick="checklistSubmitClicked(this);" class="btn btn-primary">ثبت</button>
                </div>
            </div>
        </div>
    </div>
    <!-- Modal برای دلیل عدم موفقیت -->
    <div class="modal fade" id="failedReasonModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">علت عدم موفقیت پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="failedReasonForm">
                        <div class="mb-3">
                            <label for="failedReasonSelect" class="form-label">علت:</label>
                            <select class="form-select" id="failedReasonSelect" required>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label for="reasonText" class="form-label">توضیحات تکمیلی:</label>
                            <textarea class="form-control" id="reasonText" rows="3"></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" id="cancelFailedMove" class="btn btn-secondary" data-bs-dismiss="modal">لغو</button>
                    <button type="button" id="confirmFailedMove" class="btn btn-danger">تایید</button>
                </div>
            </div>
        </div>
    </div>
    <script src="assets/js/cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js"></script>
    <%--<script src="https://cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js"></script>--%>
    <script src="assets/js/cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js"></script>
    <script src="assets/js/users/forcmb.js"></script>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script>

        // ==================== متغیرهای حالت لیستی ====================
        let allProjects = [];               // کل پروژه‌های دریافت شده از سرور
        let listFilteredProjects = [];      // پروژه‌های فیلتر شده (بر اساس فیلتر وضعیت داخل جدول)
        let currentViewMode = localStorage.getItem('studio_pmv2_view_mode') || 'kanban';

        // تنظیمات صفحه‌بندی (Pagination State)
        let currentPage = 1;
        let pageSize = 15;
        let selectedListStatusFilter = 'all';

        // ==================== مدیریت حالت نمایش ====================
        function setViewMode(mode) {
            currentViewMode = mode;
            localStorage.setItem('studio_pmv2_view_mode', mode);
            updateToggleButtons();
            if (mode === 'list') {
                loadListViewDataAsync();
            } else {
                reloadPageAsync();
            }
        }

        // ==================== واکشی دیتای تجمیعی ====================
        async function loadListViewDataAsync() {
            const container = document.getElementById('kanban-container');
            showProgress();

            allProjects = [];
            try {
                // واکشی هم‌زمان دیتای تمام وضعیت‌ها با Promise.all برای حداکثر سرعت
                const fetchPromises = statuses.map(statusObj => fetchProjectsByStatus(statusObj));
                const results = await Promise.all(fetchPromises);

                results.forEach(res => {
                    allProjects = allProjects.concat(res);
                });

                // مرتب‌سازی پیش‌فرض (جدیدترین‌ها بر اساس Id یا تاریخ)
                allProjects.sort((a, b) => (b.id || 0) - (a.id || 0));

                currentPage = 1;
                selectedListStatusFilter = 'all';
                applyListFilterAndRender();
            } catch (err) {
                console.error("Error fetching projects for list view:", err);
            } finally {
                hideProgress();
            }
        }

        function updateToggleButtons() {
            const btnKanban = document.getElementById('btnKanban');
            const btnList = document.getElementById('btnList');
            if (btnKanban && btnList) {
                if (currentViewMode === 'list') {
                    btnKanban.classList.remove('active');
                    btnList.classList.add('active');
                } else {
                    btnList.classList.remove('active');
                    btnKanban.classList.add('active');
                }
            }
        }
        function renderListView() {
            const container = document.getElementById('kanban-container');
            if (!container) return;
            const totalItems = listFilteredProjects.length;
            const totalPages = Math.ceil(totalItems / pageSize) || 1;
            const startIndex = (currentPage - 1) * pageSize;
            const paginatedItems = listFilteredProjects.slice(startIndex, startIndex + pageSize);

            // تولید گزینه‌های دراپ‌داون وضعیت
            const statusOptionsHtml = statuses.map(s => `
        <option value="${escapeHtml(s.key)}" ${selectedListStatusFilter == s.key ? 'selected' : ''}>
            ${escapeHtml(s.label)}
        </option>
    `).join('');
            container.innerHTML = `
        <div class="table-custom-card">
            <!-- نوار ابزار بالای جدول -->
            <div class="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3 border-bottom bg-white">
                <div class="d-flex align-items-center gap-3">
                    <div class="d-flex align-items-center gap-2">
                        <i class="bi bi-funnel text-primary fs-5"></i>
                        <span class="fw-bold text-gray-700 fs-7">فیلتر بر اساس وضعیت:</span>
                        <select class="form-select form-select-sm" style="width: 200px; border-radius: 8px;" onchange="onListStatusFilterChanged(this.value)">
                            <option value="all" ${selectedListStatusFilter === 'all' ? 'selected' : ''}>همه وضعیت‌ها (${escapeHtml(allProjects.length)})</option>
                            ${statusOptionsHtml}
                        </select>
                    </div>
                </div>

                <div class="d-flex align-items-center gap-2">
                    <span class="text-muted fs-7">تعداد در صفحه:</span>
                    <select class="form-select form-select-sm" style="width: 80px; border-radius: 8px;" onchange="changePageSize(this.value)">
                        <option value="10" ${pageSize === 10 ? 'selected' : ''}>10</option>
                        <option value="15" ${pageSize === 15 ? 'selected' : ''}>15</option>
                        <option value="25" ${pageSize === 25 ? 'selected' : ''}>25</option>
                        <option value="50" ${pageSize === 50 ? 'selected' : ''}>50</option>
                        <option value="100" ${pageSize === 100 ? 'selected' : ''}>100</option>
                    </select>
                </div>
            </div>

            <!-- بدنه جدول -->
            <div class="table-responsive">
                <table class="table table-custom align-middle">
                    <thead>
                        <tr>
                            <th style="width: 70px;">کد</th>
                            <th>عنوان و تاریخ پروژه</th>
                            <th>مشتری</th>
                            <th>وضعیت</th>
                            <th>عوامل (طراح / تدوین)</th>
                            <th>وضعیت مالی و بدهی</th>
                            <th class="text-center" style="width: 170px;">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paginatedItems.length === 0 ? `
                            <tr>
                                <td colspan="7" class="text-center py-5 text-muted">
                                    <i class="bi bi-inbox fs-1 d-block mb-2 text-gray-400"></i>
                                    هیچ پروژه‌ای در این وضعیت یافت نشد
                                </td>
                            </tr>
                        ` : paginatedItems.map(item => {
                const isForce = item.isForce ? `<span class="badge bg-danger ms-1" style="font-size: 10px;">فورس</span>` : '';
                const title = item.title && item.title !== 'null' ? item.title : 'بدون عنوان';
                const family = item.family && item.family !== 'null' ? item.family : '---';

                const designer = (item.designer && item.designer !== 'null') ? item.designer : 'تعیین نشده';
                const editor = (item.editor && item.editor !== 'null') ? item.editor : 'تعیین نشده';

                const debtValue = Number(item.debtAmount || item.debt || 0);
                const hasDebt = item.isDebtor || debtValue > 0;

                return `
                                <tr>
                                    <td>
                                        <span class="fw-bold text-dark font-monospace">#${item.code || item.id}</span>
                                    </td>
                                    <td>
                                        <div class="d-flex flex-column">
                                            <div class="d-flex align-items-center">
                                                <span class="fw-bold text-gray-800">${title}</span>
                                                ${isForce}
                                            </div>
                                            <small class="text-muted mt-1">
                                                <i class="bi bi-calendar3 fs-8"></i> ${item.startDate || item.registerDate || '---'}
                                            </small>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="d-flex align-items-center">
                                            <div class="symbol symbol-30px symbol-circle bg-light-primary text-primary d-flex align-items-center justify-content-center fw-bold me-2" style="width:30px; height:30px; border-radius:50%;">
                                                ${family.charAt(0)}
                                            </div>
                                            <span class="fw-semibold text-gray-700">${family}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span class="badge-status" style="background-color: ${item.statusColor}18; color: ${item.statusColor}; border: 1px solid ${item.statusColor}40;">
                                            ${item.statusTitle}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="fs-7">
                                            <div><span class="text-muted">طراح:</span> <span class="fw-medium">${designer}</span></div>
                                            <div><span class="text-muted">تدوین:</span> <span class="fw-medium">${editor}</span></div>
                                        </div>
                                    </td>
                                    <td>
                                        ${hasDebt ? `
                                            <div class="badge bg-light-danger text-danger border border-danger-subtle p-2">
                                                <i class="bi bi-exclamation-circle me-1"></i>
                                                ${debtValue.toLocaleString('fa-IR', { maximumFractionDigits: 0 })} ریال
                                            </div>
                                        ` : `
                                            <span class="badge bg-light-success text-success border border-success-subtle p-2">
                                                <i class="bi bi-check2-circle me-1"></i> تسویه شده
                                            </span>
                                        `}
                                    </td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center align-items-center">
                                            <button onclick="btnCheckListClicked('${item.id}');" title="چک لیست" class="table-action-btn">
                                                <i class="bi bi-check2-square text-primary"></i>
                                            </button>
                                            <button onclick="btnFinancialClicked('${item.id}');" title="امور مالی و بیعانه" class="table-action-btn">
                                                <i class="bi bi-cash-stack text-success"></i>
                                            </button>
                                            <button onclick="btnEditProjectClicked('${item.id}');" title="ویرایش" class="table-action-btn">
                                                <i class="bi bi-pencil-square text-warning"></i>
                                            </button>
                                            <button onclick="btnDeleteProjectClicked('${item.id}');" title="حذف" class="table-action-btn btn-delete">
                                                <i class="bi bi-trash3 text-danger"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `;
            }).join('')}
                    </tbody>
                </table>
            </div>

            <!-- نوار صفحه‌بندی پایین جدول -->
            <div class="p-3 d-flex flex-wrap justify-content-between align-items-center gap-3 border-top bg-light">
                <div class="text-muted fs-7">
                    نمایش ردیف <b class="text-dark">${totalItems === 0 ? 0 : startIndex + 1}</b> تا <b class="text-dark">${Math.min(startIndex + pageSize, totalItems)}</b> از مجموع <b class="text-dark">${totalItems}</b> پروژه
                </div>

                <ul class="pagination pagination-sm m-0 gap-1">
                    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                        <button class="page-link rounded" onclick="changeListPage(${currentPage - 1})">قبلی</button>
                    </li>
                    ${generatePaginationNumbers(currentPage, totalPages)}
                    <li class="page-item ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}">
                        <button class="page-link rounded" onclick="changeListPage(${currentPage + 1})">بعدی</button>
                    </li>
                </ul>
            </div>
        </div>
    `;
        }
        // ساخت دکمه‌های شماره صفحه
        function generatePaginationNumbers(current, total) {
            let html = '';
            let start = Math.max(1, current - 2);
            let end = Math.min(total, current + 2);

            for (let i = start; i <= end; i++) {
                html += `
            <li class="page-item ${i === current ? 'active' : ''}">
                <button class="page-link rounded" onclick="changeListPage(${i})">${i}</button>
            </li>
        `;
            }
            return html;
        }
    </script>
    <script>
        function moveFiltersForMobile() { /* V2 CSS handles responsive filters. */ }
        window.addEventListener("load", moveFiltersForMobile);
        window.addEventListener("resize", moveFiltersForMobile);
    </script>
    <script>
        let statuses = [];

        let stepIdForSendMessage = '';
        function openSMSModal(stepId) {
            stepIdForSendMessage = stepId;
            const modal = new bootstrap.Modal(document.getElementById('smsModal'));
            modal.show();
        }

        function btnSendMessageClicked(button) {
            const cards = document.querySelectorAll('.project-card');
            const ids = Array.from(cards).filter(card => card.getAttribute('status-id') === stepIdForSendMessage).map(card => card.getAttribute('data-id'));
            let message = $('#txtMessageText').val();
            if (!message) {
                toastr.warning('لطفاً متن پیام را وارد کنید', 'متن پیام');
                return;
            }
            let sendToFather = $('#chkFather').is(':checked');
            let sendToMother = $('#chkMother').is(':checked');

            if (!sendToFather && !sendToMother) {
                toastr.warning('شخصی برای ارسال پیام انتخاب نشده!');
                return;
            }

            let projectSendMessageCommand =
            {
                projectIds: ids,
                projectStatusId: stepIdForSendMessage,
                sendToFather: sendToFather,
                sendToMother: sendToMother,
                message: message
            };

            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }
            setDisable();

            let route = '/Project/SendSms';

            ajaxPost(route, projectSendMessageCommand, function (res) {
                if (res.success) {
                    let errors = res.data;
                    if (errors.length === 0) {
                        $('#smsModal').modal('hide');
                        toastr.success("پیام ها با موفقیت ارسال شدند");
                    } else {
                        let errMessage = errors.map(error =>
                            error.message
                        ).join('\r\n');
                        toastr.error(errMessage, 'برخی پیام ها ارسال نشدند');
                    }
                } else {
                    ShowError(res.message);
                }
                setEnable();
            }, function (err) {
                ajaxCallErrorLog(err);
                setEnable();
            });
        }

        function toggleMonth(header) {
            const list = header.nextElementSibling;
            list.classList.toggle('collapsed');
        }

        function createCard(item) {
            const card = document.createElement('div');
            card.className = 'project-card';
            if (item.debt) card.classList.add('debtor');
            card.draggable = true;
            card.setAttribute('data-id', item.id);
            card.setAttribute('status-id', item.statusId);
            card.innerHTML = `

        ${item.urgent ? '<div class="labels-wrapper"><span class="badge-label urgent-label">فوری</span></div>' : ''}
            
          <div class="card-actions">
                <button onclick="btnEditProjectClicked('${item.id}');" class="btn btn-light-primary btn-sm btn-icon" title="ویرایش">
                    <i class="bi bi-pencil"></i>
                </button>
                <button onclick="btnDeleteProjectClicked('${item.id}');" class="btn btn-light-danger btn-sm btn-icon" title="حذف">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        <div class="project-days">${(item.code)}</div>
        <h6>${item.title}</h6>
        <p>مشتری ${item.family} - شروع: ${item.date}</p>
        <p>طراح: ${item.designer}</p>
        <p>تدوینگر: ${item.editor}</p>
        ${item.designer != "---" ? `<p>آماده‌سازی عکس: ${item.designerStep}</p>` : ""}
        ${item.editor != "---" ? `<p>آماده‌سازی فیلم: ${item.editorStep}</p>` : ""}
       
        <div class="project-footer">
          ثبت توسط: ${item.creator} - ${item.creationDate} ساعت ${item.creationTime}
         ${item.debt ? `<span class="badge bg-danger" data-amount="${item.debtAmount}">${`بدهی: ${Number(item.debtAmount).toLocaleString(undefined, { maximumFractionDigits: 0 })} ${getCurrency()}`}</span>` : ''}
            <div class="d-flex align-items-center gap-2 flex-nowrap">
                <button onclick="btnChecklistClicked('${item.id}');" class="btn btn-sm btn-light-info">
                    <i class="bi bi-check2"></i> چک لیست
                </button>
                <button class="btn btn-sm btn-light-primary" onclick="modalBeianeClicked(${item.familyId},${item.id},'${item.debtAmount}','${item.family}');">
                    <i class="bi bi-currency-dollar"></i> ${item.debt ? `پرداختی بدهی` : `بیعانه`}
                </button>
                <button class="btn btn-sm btn-light-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_factor" onclick="onModalInvoiceClickedAsync(${item.id},${item.familyId},'${item.creationDate}');">
                    <i class="bi bi-list"></i> ثبت فاکتور
                </button>
                
            </div>
        </div>`;
            return card;
        }
        let selectedProjectIdForCheckList = '';
        function btnChecklistClicked(projectId) {
            selectedProjectIdForCheckList = projectId;
            let query = `?ProjectId=${projectId}`;
            let route = '/Project/GetCheckList';

            let success = function (items) {

                let html = items.map(item =>
                    `
                        <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                            <input type="checkbox" id="${item.itemId}" ${(item.isDone ? "checked" : "")} class="form-check-input me-2" style="width: 16px; height: 16px;">
                            <label for="${item.itemId}" class="form-check-label">${item.title}</label>
                        </div>
                    `
                ).join('');
                $('#checklistForm').html(html);
                if (items.length === 0) {
                    toastr.warning('موردی برای نمایش وجود ندارد!');
                } else {
                    $('#checklistModal').modal('show');
                }
                hideProgress();
            };
            let error = function (err) {
                ShowError("خطا در دریافت اطلاعات");
                hideProgress();
            };
            showProgress();
            ajaxGet(route + query, success, error);
        }

        function modalBeianeClicked(familyId, projectId, PaidPrice = 0, familyTitle) {
            if (PaidPrice < 0)
                PaidPrice = 0;
            showModalBeiane(familyId, projectId, 0, PaidPrice, 'دریافت وجه از ' + familyTitle);
        }

        function groupByMonth(items) {
            return items.reduce((acc, item) => {
                const [year, month] = item.date.split('/');
                const key = `${year}/${month}`;
                if (!acc[key]) acc[key] = [];
                acc[key].push(item);
                return acc;
            }, {});
        }

        function monthName(number) {
            const names = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
            return names[parseInt(number) - 1] || number;
        }


        async function reloadSingleColumn(statusKey, colElement, take, sortBy) {
            let query = getPageQuery();
            query += `&statusId=${statusKey}`;
            if (take && take !== -1) {
                query += `&take=${take}`;
            }
            if (sortBy) {
                query += `&sortBy=${sortBy}`;
            }

            let route = '/Project/GetAllProjectsWithDetail';
            await ajaxGet(route + query, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }

                const items = res.data.projects;

                // آپدیت هدر ستون با تعداد جدید
                const header = colElement.querySelector('.kanban-header h5');
                const statusObj = statuses.find(s => s.key === statusKey);
                const label = statusObj?.label || statusKey;
                header.textContent = `${label} (${res.data.count})`;

                // پاک کردن محتوای قبلی و رندر مجدد
                const container = colElement.querySelector('.kanban-content');
                container.innerHTML = '';

                // رندر کارت‌های جدید
                const isFailed = colElement.dataset.failed === 'true';

                if (items.length === 0) {
                    const emptyList = document.createElement('div');
                    emptyList.className = 'project-list empty-dropzone';
                    emptyList.dataset.status = statusKey;
                    emptyList.dataset.failed = isFailed;
                    container.appendChild(emptyList);

                    new Sortable(emptyList, {
                        group: 'shared',
                        animation: 150,
                        onAdd: function (evt) {
                            const card = evt.item;
                            const source = evt.from.closest('.kanban-column');
                            const target = evt.to.closest('.kanban-column');
                            updateEmptyDropzoneState(source);
                            updateEmptyDropzoneState(target);
                            onCardDrop(card, source, target);
                        },
                        onRemove: function (evt) {
                            const column = evt.from.closest('.kanban-column');
                            updateEmptyDropzoneState(column);
                        }
                    });
                } else {
                    const projectList = document.createElement('div');
                    projectList.className = 'project-list';
                    projectList.dataset.status = statusKey;
                    projectList.dataset.failed = isFailed;

                    items.forEach(item => projectList.appendChild(createCard(item)));
                    container.appendChild(projectList);

                    new Sortable(projectList, {
                        group: 'shared',
                        animation: 150,
                        onAdd: function (evt) {
                            const card = evt.item;
                            const source = evt.from.closest('.kanban-column');
                            const target = evt.to.closest('.kanban-column');
                            updateEmptyDropzoneState(source);
                            updateEmptyDropzoneState(target);
                            onCardDrop(card, source, target);
                        },
                        onRemove: function (evt) {
                            const column = evt.from.closest('.kanban-column');
                            updateEmptyDropzoneState(column);
                        }
                    });
                }
            });
        }

        function renderSortedProjectsForColumn(container, items, statusKey, isFailed) {
            container.innerHTML = '';
            let sortedItems = [...items];

            if (sortedItems.length === 0) {
                const emptyList = document.createElement('div');
                emptyList.className = 'project-list empty-dropzone';
                emptyList.dataset.status = statusKey;
                emptyList.dataset.failed = isFailed;
                container.appendChild(emptyList);

                new Sortable(emptyList, {
                    group: 'shared',
                    animation: 150,
                    onAdd: function (evt) {
                        const card = evt.item;
                        const source = evt.from.closest('.kanban-column');
                        const target = evt.to.closest('.kanban-column');
                        updateEmptyDropzoneState(source);
                        updateEmptyDropzoneState(target);
                        onCardDrop(card, source, target);
                        reloadColumnHeader(source.dataset.status, getItemsByStatus(source.dataset.status));
                        reloadColumnHeader(target.dataset.status, getItemsByStatus(target.dataset.status));
                    },
                    onRemove: function (evt) {
                        updateEmptyDropzoneState(evt.from.closest('.kanban-column'));
                    }
                });
                return;
            }

            const monthGroups = groupByMonth(sortedItems);
            const projectList = document.createElement('div');
            projectList.className = 'project-list';
            projectList.dataset.status = statusKey;
            projectList.dataset.failed = isFailed;

            for (const [key, monthItems] of Object.entries(monthGroups)) {
                const [year, month] = key.split('/');
                const monthDiv = document.createElement('div');
                monthDiv.className = 'month-group';

                const monthHeader = document.createElement('div');
                monthHeader.className = 'month-header';
                monthHeader.textContent = `${monthName(month)} ${year} (${monthItems.length})`;
                monthHeader.onclick = () => toggleMonth(monthHeader);

                monthItems.forEach(item => projectList.appendChild(createCard(item)));

                monthDiv.appendChild(monthHeader);
                monthDiv.appendChild(projectList);
                container.appendChild(projectList);

                new Sortable(projectList, {
                    group: 'shared',
                    animation: 150,
                    onAdd: function (evt) {
                        const card = evt.item;
                        const source = evt.from.closest('.kanban-column');
                        const target = evt.to.closest('.kanban-column');
                        updateEmptyDropzoneState(source);
                        updateEmptyDropzoneState(target);
                        onCardDrop(card, source, target);
                        reloadColumnHeader(source.dataset.status, getItemsByStatus(source.dataset.status));
                        reloadColumnHeader(target.dataset.status, getItemsByStatus(target.dataset.status));
                    },
                    onRemove: function (evt) {
                        updateEmptyDropzoneState(evt.from.closest('.kanban-column'));
                    }
                });
            }
        }

        function reloadColumnHeader(statusKey, items) {
            // پیدا کردن ستون مربوطه
            const column = document.querySelector(`.kanban-column[data-status="${statusKey}"]`);
            if (!column) return;

            // پیدا کردن هدر
            const header = column.querySelector('.kanban-header h5');
            if (!header) return;

            // پیدا کردن label از statuses
            const statusObj = statuses.find(s => s.key === statusKey);
            const label = statusObj?.label || statusKey;

            // مقدار جدید
            header.textContent = `${label} (${items.length})`;
        }

        function getItemsByStatus(statusKey) {
            const column = document.querySelector(`.kanban-column[data-status="${statusKey}"]`);
            if (!column) return [];

            // همه کارت‌های داخل ستون
            const cards = column.querySelectorAll('.project-card');
            return Array.from(cards).map(card => card.dataset.item ? JSON.parse(card.dataset.item) : card);

        }

        //function onCardDrop(cardElement, sourceColumnElement, targetColumnElement) {
        //    // انتقال کارت به ستون جدید
        //    const targetList = targetColumnElement.querySelector(".project-list");
        //    targetList.appendChild(cardElement);

        //    // آپدیت وضعیت ستون مبدا و مقصد
        //    updateEmptyDropzoneState(sourceColumnElement);
        //    updateEmptyDropzoneState(targetColumnElement);
        //}
        function onCardDrop(cardElement, sourceColumnElement, targetColumnElement) {
            const targetStatus = targetColumnElement.dataset.status;
            const targetStatusFailed = targetColumnElement.dataset.failed;
            let projectId = $(cardElement).attr('data-id');

            //Tips
            //این کدها واسه ستون ناموفق هست که پاپ اپ علت رو نمایش میده
            if (targetStatusFailed === true || targetStatusFailed === "true") {
                // نمایش مودال و ذخیره اطلاعات موقت
                const failedModal = new bootstrap.Modal(document.getElementById('failedReasonModal'));
                showFailedModalData(projectId);
                failedModal.show();

                // ذخیره مبدأ و کارت برای استفاده بعد
                window._dragContext = {
                    cardElement,
                    sourceColumnElement,
                    targetColumnElement,
                    failedModal
                };
            }
            else {

                let failedAction = function () {
                    setTimeout(function () {
                        window.location.reload();
                    }, 1001);
                };

                let changeProjectStatusCommand =
                {
                    id: projectId,
                    statusId: targetStatus
                };

                let route = '/Project/ChangeStatus';
                ajaxAuthCall('PATCH', route, changeProjectStatusCommand, function (res) {
                    if (!res.success) {
                        ShowError(res.message);
                        failedAction();
                        return;
                    }

                    // انتقال معمولی - رفرش فقط ستون مبدا و مقصد
                    const targetList = targetColumnElement.querySelector(".project-list");
                    targetList.appendChild(cardElement);
                    updateEmptyDropzoneState(sourceColumnElement);
                    updateEmptyDropzoneState(targetColumnElement);

                    // رفرش فقط دو ستون درگیر
                    const sourceTake = sourceColumnElement.querySelector('.project-count')?.value || 50;
                    const targetTake = targetColumnElement.querySelector('.project-count')?.value || 50;
                    const sourceSortBy = sourceColumnElement.querySelector('.sort-select')?.value || 'des';
                    const targetSortBy = targetColumnElement.querySelector('.sort-select')?.value || 'des';

                    reloadSingleColumn(sourceColumnElement.dataset.status, sourceColumnElement, parseInt(sourceTake), sourceSortBy);
                    reloadSingleColumn(targetColumnElement.dataset.status, targetColumnElement, parseInt(targetTake), targetSortBy);

                }, function (err) {
                    console.log(err);
                    failedAction();
                });



                window._dragContext = {
                    cardElement,
                    sourceColumnElement,
                    targetColumnElement,
                    failedModal: true
                };
            }
        }

        function showFailedModalData(projectId) {
            projectFailedingId = projectId;
            const defaultOption = '<option value="">انتخاب علت عدم موفقیت</option>';
            ajaxGet('/BasicData/FailedProjectReasons', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');
                $('#failedReasonSelect').html(defaultOption + options);
            });
        }
        function updateEmptyDropzoneState(columnElement) {
            const allProjectLists = columnElement.querySelectorAll('.project-list');

            allProjectLists.forEach(projectList => {
                if (projectList.children.length > 0) {
                    projectList.classList.remove('empty-dropzone');
                } else {
                    projectList.classList.add('empty-dropzone');
                }
            });

        }

        async function getStatusesAsync() {
            let route = '/ProjectStatus/GetAllProjectStatuses';
            await ajaxGet(route, function (items) {
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    statuses.push({
                        key: item.id.toString(),
                        label: item.title,
                        color: item.color,
                        isFailed: item.failed
                    });
                }

            });
        }

        window.addEventListener('DOMContentLoaded', async () => {

            showProgress();

            await fillAllFiltersAsync();
            await getStatusesAsync();
            await loadPageAsync(false);

            hideProgress();
        });

        async function loadPageAsync(isReload) {
            if (!isReload) {
                setPageQuery();
            }

            const container = document.getElementById('kanban-container');
            // اگر در حالت لیست هستیم، کانبان را رندر نکن و فقط دیتا را آپدیت کن
            if (currentViewMode === 'list') {
                await loadListViewDataAsync();
                return;
            }

            container.innerHTML = '';

            for (let i = 0; i < statuses.length; i++) {
                let statusObj = statuses[i];
                const label = statusObj?.label || statusObj.key;
                const statusKey = statusObj.key;
                const isFailed = statusObj.isFailed;

                const col = document.createElement('div');
                col.className = 'kanban-column';
                col.dataset.status = statusKey;
                col.dataset.failed = isFailed;
                col.innerHTML = `
                    <div class="kanban-header" style="background-color: ${statusObj.color};">
                        <h5>${label} (0)</h5>
                        <button class="btn btn-sm btn-light w-100 mt-2" onclick="openSMSModal('${statusKey}')">ارسال پیامک</button>
                        <button class="refreshColumn" style="display: none">رفرش ستون</button>
                        <div class="row g-9">
                            <div class="col-md-6">
                                <select class="form-select form-select-sm mt-2 sort-select">
                                    <option value="des">جدیدترین پروژه</option>
                                    <option value="asc">قدیمی ترین پروژه</option>
                                    <option value="debt">بیشترین مبلغ بدهی</option>
                                    <option value="lastactivity">آخرین تغییرات</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <select class="form-select form-select-sm mt-2 project-count">
                                    <option value="50" selected>نمایش 50 پروژه</option>
                                    <option value="100">نمایش 100 پروژه</option>
                                    <option value="500">نمایش 500 پروژه</option>
                                    <option value="1000">نمایش 1000 پروژه</option>
                                    <option value="5000">نمایش 5000 پروژه</option>
                                    <option value="-1">نمایش همه پروژه ها</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="kanban-content p-2 overflow-auto" style="background-color: #f0f0f0; min-height: 150px;"></div>
                `;
                container.appendChild(col);

                const selectProjectCount = col.querySelector('.project-count');
                const sortSelect = col.querySelector('.sort-select');

                selectProjectCount.addEventListener('change', async (e) => {
                    const count = parseInt(e.target.value);
                    const sortBy = sortSelect.value || 'des';
                    showProgress();
                    await reloadSingleColumn(statusKey, col, count, sortBy);
                    hideProgress();
                });

                sortSelect.addEventListener('change', async (e) => {
                    const count = parseInt(selectProjectCount.value);
                    const sortBy = e.target.value || 'des';
                    showProgress();
                    await reloadSingleColumn(statusKey, col, count, sortBy);
                    hideProgress();
                });

                await reloadSingleColumn(statusKey, col, 50, 'des');
            }
        }
        function fetchProjectsByStatus(statusObj) {
            let query = getPageQuery() + `&statusId=${statusObj.key}&take=500`;
            return new Promise((resolve) => {
                ajaxGet('/Project/GetAllProjectsWithDetail' + query, (res) => {
                    // هندل کردن هم success و هم isSuccess
                    const isOk = res && (res.success === true || res.isSuccess === true);

                    if (isOk && res.data) {
                        // استخراج لیست پروژه‌ها چه داخل projects باشد چه خود data
                        let rawList = [];
                        if (Array.isArray(res.data.projects)) {
                            rawList = res.data.projects;
                        } else if (Array.isArray(res.data)) {
                            rawList = res.data;
                        } else if (res.data.items && Array.isArray(res.data.items)) {
                            rawList = res.data.items;
                        }

                        const mapped = rawList.map(p => ({
                            ...p,
                            statusKey: statusObj.key,
                            statusTitle: statusObj.label,
                            statusColor: statusObj.color || '#64748b'
                        }));

                        resolve(mapped);
                    } else {
                        resolve([]);
                    }
                }, (err) => {
                    console.error(err);
                    resolve([]);
                });
            });
        }
        // ==================== فیلتر و رندر جدول ====================
        function applyListFilterAndRender() {

            if (selectedListStatusFilter === 'all') {
                listFilteredProjects = [...allProjects];
            } else {
                listFilteredProjects = allProjects.filter(p => String(p.statusKey) === String(selectedListStatusFilter));
            }
            renderListView();
        }

        function onListStatusFilterChanged(statusKey) {
            selectedListStatusFilter = statusKey;
            currentPage = 1;
            applyListFilterAndRender();
        }

        function changeListPage(page) {
            const totalPages = Math.ceil(listFilteredProjects.length / pageSize) || 1;
            if (page < 1 || page > totalPages) return;
            currentPage = page;
            renderListView();
        }

        function changePageSize(newSize) {
            pageSize = parseInt(newSize, 10);
            currentPage = 1;
            renderListView();
        }


    </script>
    <script>
        document.getElementById('confirmFailureReason').addEventListener('click', function () {
            const reason = document.getElementById('failureReasonInput').value.trim();
            const info = JSON.parse(document.getElementById('failureProjectInfo').value);

            if (!reason) {
                alert('لطفاً علت را وارد کنید');
                return;
            }

            // افزودن کارت به ستون مقصد
            const targetColumn = document.querySelector(`[data-status="${info.to}"] .project-list`) || document.querySelector(`[data-status="${info.to}"]`);
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = info.elementHTML;
            const restoredCard = tempDiv.firstElementChild;

            // می‌تونی لاگ یا اتریبیوت علت را هم اضافه کنی
            restoredCard.setAttribute('data-failure-reason', reason);

            targetColumn.appendChild(restoredCard);

            document.getElementById('failureReasonInput').value = '';
            bootstrap.Modal.getInstance(document.getElementById('failureReasonModal')).hide();
        });
    </script>
    <script>
        let projectFailedingId = '';
        document.getElementById('confirmFailedMove').addEventListener('click', () => {
            const failedReasonId = document.getElementById('failedReasonSelect').value;
            const desc = document.getElementById('reasonText').value;

            if (!failedReasonId) {
                toastr.warning('لطفاً علت علت عدم موفقیت پروژه را انتخاب کنید', 'علت عدم موفقیت');
                return;
            }

            let failedProjectCommand =
            {
                id: projectFailedingId,
                isFailed: true,
                desc: desc,
                failedReasonId
            };
            let route = '/Project/Failed';
            ajaxAuthCall('PATCH', route, failedProjectCommand, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }
                //toastr.success('نوبت از حالت لغو خارج شد', "موفق");


                const { cardElement, sourceColumnElement, targetColumnElement, failedModal } = window._dragContext;
                // انتقال کارت
                const targetList = targetColumnElement.querySelector(".project-list");
                targetList.appendChild(cardElement);
                updateEmptyDropzoneState(sourceColumnElement);
                updateEmptyDropzoneState(targetColumnElement);

                // رفرش فقط دو ستون درگیر
                const sourceTake = sourceColumnElement.querySelector('.project-count')?.value || 50;
                const targetTake = targetColumnElement.querySelector('.project-count')?.value || 50;
                const sourceSortBy = sourceColumnElement.querySelector('.sort-select')?.value || 'des';
                const targetSortBy = targetColumnElement.querySelector('.sort-select')?.value || 'des';

                reloadSingleColumn(sourceColumnElement.dataset.status, sourceColumnElement, parseInt(sourceTake), sourceSortBy);
                reloadSingleColumn(targetColumnElement.dataset.status, targetColumnElement, parseInt(targetTake), targetSortBy);

                failedModal.hide();
                window._dragContext = null;


            }, function (err) {
                console.log(err);
            });
        });

        document.getElementById('cancelFailedMove').addEventListener('click', () => {
            const { cardElement, sourceColumnElement, targetColumnElement } = window._dragContext;

            // بازگرداندن کارت به ستون مبدأ
            const sourceList = sourceColumnElement.querySelector(".project-list");
            sourceList.appendChild(cardElement);
            updateEmptyDropzoneState(sourceColumnElement);
            updateEmptyDropzoneState(targetColumnElement);

            window._dragContext = null;
        });

    </script>
    <script>
        function btnEditProjectClicked(projectId) {
            window.open("AddEditProject.aspx?id=" + projectId, '_blank');
        }

        function btnDeleteProjectClicked(projectId) {
            const userResponse = confirm("آیا از حذف پروژه مطمئن هستید؟");
            if (userResponse) {
                let query = `?id=${projectId}`;
                ajaxDelete('/Project/Delete' + query, function (res) {
                    if (res.success) {
                        reloadPageAsync();
                    }
                    else {
                        ShowError(res.message);
                    }
                },
                    function () {
                        toastr.error("خطا در حذف اطلاعات", "خطا");
                    });
            }
        }
    </script>
    <script>
        async function reloadPageAsync() {
            const container = document.getElementById('kanban-container');
            container.innerHTML = '';
            showProgress();
            await loadPageAsync(true);
            hideProgress();
        }
        document.getElementById('filterInput').addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                reloadPageAsync();
            }
        });
        function getPageQuery() {
            let query = '?a=1';

            const filterText = $('#filterInput').val();
            if (filterText) {
                query += `&filterText=${filterText}`;
            }

            const familyId = $("#mProject_familyDisplay").attr('data-id');
            if (familyId && familyId != '0') {
                query += `&familyId=${familyId}`;
            }

            const projectTypeId = $('#filter_ProjectType').val();
            if (projectTypeId) {
                query += `&projectTypeId=${projectTypeId}`;
            }

            const designerId = $('#filter_StepDesignerPic').val();
            if (designerId) {
                query += `&designerId=${designerId}`;
            }

            const albumDesignerId = $('#filter_StepDesignerAlbum').val();
            if (albumDesignerId) {
                query += `&albumDesignerId=${albumDesignerId}`;
            }

            const editorId = $('#filter_StepEditorVideo').val();
            if (editorId) {
                query += `&editorId=${editorId}`;
            }

            const designerStep = $('#filter_StepPic').val();
            if (designerStep) {
                query += `&designerStep=${designerStep}`;
            }

            const editorStep = $('#filter_StepVideo').val();
            if (editorStep) {
                query += `&editorStep=${editorStep}`;
            }


            const albumStep = $('#filter_StepAlbum').val();
            if (albumStep) {
                query += `&albumStep=${albumStep}`;
            }

            const fromDate = $('#filter_From_Date').val();
            if (fromDate) {
                query += `&startDate=${encodeURIComponent(fromDate)}`;
            }

            const toDate = $('#filter_To_Date').val();
            if (toDate) {
                query += `&endDate=${encodeURIComponent(toDate)}`;
            }

            const creatorId = $('#filter_Causer').val();
            if (creatorId) {
                query += `&creatorId=${creatorId}`;
            }

            const onlyIndeptedFamilies = $('#filter_Bedehkar').is(':checked');
            if (onlyIndeptedFamilies) {
                query += `&onlyIndeptedFamilies=${true}`;
            }

            const onlyForce = $('#filter_ProjectForce').is(':checked');
            if (onlyForce) {
                query += `&onlyForce=${true}`;
            }

            const rulesSmsNotSent = $('#filter_RulesSmsNotSent').is(':checked');
            if (rulesSmsNotSent) {
                query += `&rulesSmsNotSent=${true}`;
            }

            const rulesNotAgreed = $('#filter_RulesNotAgreed').is(':checked');
            if (rulesNotAgreed) {
                query += `&rulesNotAgreed=${true}`;
            }

            return query;
        }
        function setPageQuery() {
            let params = new URLSearchParams(document.location.search);


            const filterText = params.get("filterText");
            if (filterText) {
                $('#filterInput').val(filterText);
            }

            const familyId = params.get("familyId");
            setupFamilySelector(
                'mProject_family',
                familyId);

            const projectTypeId = params.get("projectTypeId");
            if (projectTypeId) {
                $('#filter_ProjectType').val(projectTypeId);
            }

            const designerId = params.get("designerId");
            if (designerId) {
                $('#filter_StepDesignerPic').val(designerId);
            }

            const albumDesignerId = params.get("albumDesignerId");
            if (albumDesignerId) {
                $('#filter_StepDesignerAlbum').val(albumDesignerId);
            }

            const editorId = params.get("editorId");
            if (editorId) {
                $('#filter_StepEditorVideo').val(editorId);
            }

            const designerStep = params.get("designerStep");
            if (designerStep) {
                $('#filter_StepPic').val(designerStep);
            }

            const editorStep = params.get("editorStep");
            if (editorStep) {
                $('#filter_StepVideo').val(editorStep);
            }

            const albumStep = params.get("albumStep");
            if (albumStep) {
                $('#filter_StepAlbum').val(albumStep);
            }


            const creatorId = params.get("creatorId");
            if (creatorId) {
                $('#filter_Causer').val(creatorId);
            }

            const onlyIndeptedFamilies = params.get("onlyIndeptedFamilies");
            if (onlyIndeptedFamilies) {
                $('#filter_Bedehkar').attr('checked', 'checked');
            }

            const onlyForce = params.get("onlyForce");
            if (onlyForce) {
                $('#filter_ProjectForce').attr('checked', 'checked');
            }

            const rulesSmsNotSent = params.get("rulesSmsNotSent");
            if (rulesSmsNotSent) {
                $('#filter_RulesSmsNotSent').attr('checked', 'checked');
            }

            const rulesNotAgreed = params.get("rulesNotAgreed");
            if (rulesNotAgreed) {
                $('#filter_RulesNotAgreed').attr('checked', 'checked');
            }

            const fromDate = params.get("startDate");
            if (fromDate) {
                $('#filter_From_Date').val(fromDate);
            }

            const toDate = params.get("endDate");
            if (toDate) {
                $('#filter_To_Date').val(toDate);
            }

        }
    </script>
    <script>
        async function fillAllFiltersAsync() {

            fillInvoiceCreatorsCMBAsync('filter_Causer', false);
            await Promise.all([
                fillProjectTypesAsync(),
                fillDesignersAsync(),
                fillEditorsAsync(),
                fillDesignerStepsAsync(),
                fillEditorStepsAsync(),
                fillAlbumStepsAsync()
            ]);
        }
        async function fillEditorsAsync() {
            const defaultOption = '<option value="">تدوینگر</option>';
            await ajaxGet('/User/GetAllEditors', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_StepEditorVideo').html(defaultOption + options);
            });
        }
        async function fillEditorStepsAsync() {
            const defaultOption = '<option value="">مرحله آماده سازی فیلم</option>';
            await ajaxGet('/BasicData/GetEditorSteps', function (items) {
                const options = items.map(item =>
                    `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_StepVideo').html(defaultOption + options);
            });
        }
        async function fillDesignersAsync() {
            const defaultOption = '<option value="">روتوش کار</option>';
            await ajaxGet('/User/GetAllDesigners', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_StepDesignerPic').html(defaultOption + options);

                const albumDefaultOption = '<option value="">طراح آلبوم</option>';
                $('#filter_StepDesignerAlbum').html(albumDefaultOption + options);
            });
        }
        async function fillDesignerStepsAsync() {
            const defaultOption = '<option value="">مرحله آماده سازی عکس</option>';
            await ajaxGet('/BasicData/GetDesignerSteps', function (items) {
                const options = items.map(item =>
                    `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_StepPic').html(defaultOption + options);
            });
        }


        async function fillAlbumStepsAsync() {
            const defaultOption = '<option value="">مرحله آماده سازی آلبوم</option>';
            await ajaxGet('/BasicData/GetAlbumSteps', function (items) {
                const options = items.map(item =>
                    `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_StepAlbum').html(defaultOption + options);
            });
        }

        async function fillProjectTypesAsync() {
            const defaultOption = '<option value="">انتخاب نوع پروژه</option>';
            await ajaxGet('/BasicData/ProjectTypes', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_ProjectType').html(defaultOption + options);
            });
        }


    </script>
    <script>
        function checklistSubmitClicked(button) {
            let projectId = selectedProjectIdForCheckList;
            if (!projectId) {
                toastr.error('شناسه پروژه سمت کلاینت یافت نشد!');
                return;
            }
            let data = [];
            $('#checklistForm input').each(function () {

                data.push({
                    id: this.id,
                    isDone: $(this).is(':checked')
                });
            });

            let checkListDoneCommand =
            {
                items: data,
                projectId: projectId
            };

            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }
            setDisable();

            let method = 'PUT';
            let route = '/Project/SetCheckListDone';

            ajaxAuthCall(method, route, checkListDoneCommand, function (res) {
                if (res.success) {
                    setEnable();
                    $('#checklistModal').modal('hide');
                    toastr.success("ذخیره چک لیست با موفقیت انجام شد");
                } else {
                    ShowError(res.message);
                    setEnable();
                }
            }, function (err) {
                console.log(err);
                setEnable();
            });
        }
    </script>
    <script>
        async function onModalInvoiceClickedAsync(projectId, familyId, date) {
            if (!projectId) {
                toastr.warning('لطفاً ابتدا پروژه را ثبت کنید', 'پروژه');
                return;
            }
            startInvoiceLoading();

            $("#factor_discountAmount").val(0);
            $('#btn_SetFactor').attr('familyId', familyId);
            $('#btn_SetFactor').attr('projectId', projectId);

            factorId_factor = 0;

            $('#modalInvoiceHeader').html('ثبت فاکتور');
            $('#modalInvoiceBody').removeAttr('hidden');
            $('#modalInvoiceFooter').removeAttr('hidden');
            await showTaxPercentAsync();

            $('#factor_Date').val(date);
            finishInvoiceLoading(false);

        }

        function onInvoiceSaveChange() {
            reloadPageAsync();
        }
    </script>

    <script src="assets/js/studio-v2/manage-project-v2.js?v=1"></script>
    <script src="assets/js/studio-v3/manage-project-filter-unified.js?v=3"></script>
    <script src="assets/js/studio-v3/mahya-kanban-mobile.js?v=1.0" charset="utf-8"></script>
</asp:Content>

