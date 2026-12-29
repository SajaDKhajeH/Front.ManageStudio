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
            background: var(--st-surface);
            border-radius: 12px;
            min-width: 320px;
            max-height: 90vh;
            display: flex;
            flex-direction: column;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }

        .kanban-header {
            padding: 1rem;
            border-bottom: 1px solid var(--st-border);
            border-top-left-radius: 12px;
            border-top-right-radius: 12px;
            font-weight: bold;
            color: white;
        }

        .project-card {
            background: var(--st-surface);
            border: 1px solid var(--st-border);
            border-radius: 10px;
            padding: 1rem;
            margin: 0.5rem;
            position: relative;
            cursor: grab;
        }

            .project-card.debtor::before {
                content: 'بدهکار';
                position: absolute;
                top: 0;
                right: 0;
                background-color: var(--st-danger-fill);
                color: white;
                padding: 0.2rem 0.5rem;
                border-bottom-left-radius: 8px;
                font-size: 0.75rem;
            }

        .urgent-label {
            position: absolute;
            top: 8px;
            left: 8px;
            background-color: var(--st-warning-fill);
            color: white;
            padding: 0.2rem 0.5rem;
            border-radius: 5px;
            font-size: 0.75rem;
        }

        .project-days {
            font-size: 2rem;
            font-weight: bold;
            color: var(--st-primary);
            margin-bottom: 0.5rem;
        }

        .project-footer {
            font-size: 0.8rem;
            color: var(--st-ink-2);
            margin-top: 1rem;
            border-top: 1px solid var(--st-border);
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
            background-color: var(--st-surface-2);
            padding: 0.5rem 1rem;
            cursor: pointer;
            font-weight: bold;
            border-radius: 8px;
        }

        .project-list.collapsed {
            display: none;
        }

        .empty-dropzone {
            min-height: 100px;
            border: 2px dashed var(--st-border-strong);
            background-color: var(--st-surface-soft);
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 10px;
        }

            .empty-dropzone:hover {
                background-color: var(--st-surface-2);
            }

        #checklistForm .form-check-input {
            transform: scale(0.9); /* یا 0.8 برای کوچکتر */
            margin-top: 0.2rem;
        }
    </style>
    <link rel="stylesheet" href="assets/css/studio-v3/designer-process-photo-v3.css?v=<%=Constants.Version%>" />
        <link rel="stylesheet" href="assets/css/studio-v3/process-times-v1.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/mahya-kanban-mobile.css?v=<%=Constants.Version%>" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="dp3-page" id="dp3-page" dir="rtl" data-mahya-kanban="photo">
        <div id="kt_content_container">
            <header class="dp3-titlebar">
                <div class="dp3-title">
                    <span class="dp3-icon" aria-hidden="true"><span class="st-i st-i-image" aria-hidden="true"></span></span>
                    <div><p class="st-crumb">پروژه‌ها و آماده‌سازی / آماده‌سازی عکس</p><h1>آماده‌سازی عکس‌های پروژه</h1><p class="dp3-subtitle">پیگیری مراحل روتوش و آماده‌سازی، تحویل و ثبت توضیحات</p></div>
                </div>
                <span class="dp3-chip">مراحل قابل تنظیم از اطلاعات پایه</span>
            </header>
            <section class="dp3-card dp3-filters" aria-label="فیلتر پروژه‌ها">
                <div class="dp3-heading">
                    <div><strong>فیلتر پروژه‌ها</strong><small>شرایط موردنظر را انتخاب و اعمال کنید</small></div>
                    <button type="button" class="btn btn-sm btn-light dp3-mobile-toggle" id="dp3-mobile-more" aria-expanded="false">فیلترهای بیشتر</button>
                </div>
                <div class="dp3-filter-layout">
                    <div class="dp3-field dp3-search-field">
                        <label for="filterInput">جستجو</label>
                        <input id="filterInput" class="form-control" type="search" autocomplete="off" placeholder="کد پروژه یا عنوان مشتری را وارد کنید" onkeydown="if(event.key==='Enter'){event.preventDefault();reloadPageAsync();}"  data-help-target="dp-search"/>
                    </div>
                    <div class="dp3-field dp3-family-field">
                        <label for="photoProcess_familyDisplay">مشتری</label>
                        <div class="family-selector-container process-customer-picker" id="div_photoProcess_family">
                            <div class="family-search-row">
                                <input type="text" class="family-display form-control" id="photoProcess_familyDisplay" placeholder="نام یا شماره موبایل مشتری..." autocomplete="off" dir="rtl"  data-help-target="dp-customer"/>
                                <button type="button" class="select-button" id="photoProcess_familyButton" aria-label="جستجوی مشتری"><i class="fas fa-search" aria-hidden="true"></i><span>جستجو</span></button>
                                <button type="button" class="btn remove-family-btn" id="photoProcess_familyRemoveButton" aria-label="پاک کردن مشتری انتخاب‌شده" hidden><i class="fas fa-times" aria-hidden="true"></i></button>
                            </div>
                            <div class="popup-box-family" id="photoProcess_familypopupBox">
                                <div class="search-container" hidden><input type="text" id="photoProcess_familysearchBox" autocomplete="off" tabindex="-1" /></div>
                                <ul class="family-list" id="photoProcess_familyList" role="listbox" aria-label="نتایج جستجوی مشتری"></ul>
                            </div>
                        </div>
                    </div>
                    <div class="dp3-field dp3-search-actions">
                        <label aria-hidden="true">&nbsp;</label>
                        <button type="button" id="filterBtn" onclick="reloadPageAsync();" class="dp3-apply" data-help-target="dp-apply">✓ اعمال فیلتر</button>
                    </div>
                    <div class="dp3-field dp3-filter-optional">
                        <label for="filter_Causer">ثبت‌کننده</label><select id="filter_Causer" class="form-select"><option value="">همه ثبت‌کنندگان</option></select>
                    </div>
                    <div class="dp3-field dp3-filter-optional dp3-designer-wrapper">
                        <label for="filter_Designer">طراح / روتوش‌کار</label><select id="filter_Designer" class="form-select" data-help-target="dp-designer"><option value="">همه طراح‌ها</option></select>
                    </div>
                    <div class="dp3-field dp3-filter-optional">
                        <label for="filter_DayPastFromLastStep">روزهای سپری‌شده در مرحله فعلی</label>
                        <input type="number" min="0" step="1" id="filter_DayPastFromLastStep" class="form-control" placeholder="مثلاً ۵ روز"  data-help-target="dp-days"/>
                    </div>
                    <div class="dp3-field dp3-filter-optional">
                        <label>وضعیت پروژه</label>
                        <div class="dp3-checkrow"><span>فقط پروژه‌های فوری</span><input id="filter_ProjectForce" type="checkbox" aria-label="فقط پروژه‌های فوری"  data-help-target="dp-force"/></div>
                    </div>
                    <div class="dp3-field dp3-filter-optional">
                        <label>زمان تحویل</label>
                        <div class="dp3-checkrow"><span>تاریخ تحویل عکس گذشته</span><input id="dp3-only-overdue" type="checkbox" aria-label="فقط پروژه‌هایی که تاریخ تحویل عکس آنها گذشته"  data-help-target="dp-overdue"/></div>
                    </div>
                </div>
                <p class="dp3-hint">مرتب‌سازی و تعداد نمایش هر مرحله مستقل است. جابه‌جایی کارت‌ها تابع دسترسی‌های فعلی کاربر خواهد بود.</p>
            </section>
            <div class="dp3-no-steps" id="dp3-no-steps" hidden>
                <strong>هنوز مرحله‌ای برای آماده‌سازی عکس تعریف نشده است</strong>
                <p>از منوی «اطلاعات پایه ← مراحل آماده‌سازی عکس» مراحل موردنیازتان را تعریف کنید، سپس به این صفحه بازگردید.</p>
            </div>
            <div class="dp3-board-wrap" aria-label="کانبان آماده‌سازی عکس">
                <div class="kanban-board"><div id="kanban-container" class="d-flex gap-3 w-100"></div></div>
                <div class="dp3-board-caption"><span id="dp3-stage-summary"></span> · برای دیدن ستون‌های بیشتر، کانبان را افقی حرکت دهید.</div>
            </div>
        </div>
    </div>
    <%-- شناسه filter_Family در نسخه قبلی فقط در کد غیرفعال وجود داشت: <select id="filter_Family"></select> --%>
    <div class="modal fade" id="photoV3NotesModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div class="modal-content" dir="rtl">
                <div class="modal-header"><h5 class="modal-title">توضیحات طراح / روتوش‌کار</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button></div>
                <div class="modal-body" id="photoV3NotesBody" aria-live="polite"></div>
                <div class="modal-footer"><button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button></div>
            </div>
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
    <div class="modal fade" id="photoModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">مدیریت عکس‌های پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <table class="table table-bordered align-middle">
                        <thead>
                            <tr>
                                <th>کد عکس</th>
                                <th>توضیحات</th>
                                <th>پیش‌نمایش</th>
                            </tr>
                        </thead>
                        <tbody id="photoTableBody">
                            <!-- Rows go here dynamically -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <div class="modal fade" id="logsModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">توضیحات پروژه</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <table class="table table-bordered table-hover align-middle">
                        <thead class="table-light">
                            <tr>
                                <th>ثبت‌کننده</th>
                                <th>تاریخ/ساعت</th>
                                <th>توضیحات</th>
                            </tr>
                        </thead>
                        <tbody id="logsTableBody">
                            <!-- لاگ‌ها اینجا اضافه میشن -->
                        </tbody>
                    </table>

                    <div class="mt-4">
                        <label for="newLogText" class="form-label">افزودن توضیح جدید:</label>
                        <textarea id="newLogText" rows="3" class="form-control" placeholder="توضیح جدید را وارد کنید..."></textarea>
                        <button onclick="addLogEntry(this);" class="btn btn-primary mt-2">افزودن</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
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
                        <%-- <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                            <input type="checkbox" id="item2" class="form-check-input me-2" style="width: 16px; height: 16px;">
                            <label for="item2" class="form-check-label">تایید نهایی توسط سرپرست</label>
                        </div>

                        <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                            <input type="checkbox" id="item3" class="form-check-input me-2" style="width: 16px; height: 16px;">
                            <label for="item3" class="form-check-label">بارگذاری مدارک مرتبط</label>
                        </div>--%>
                    </form>


                </div>
                <div class="modal-footer">
                    <button type="button" id="checklistCancel" class="btn btn-secondary" data-bs-dismiss="modal">لغو</button>
                    <button type="button" id="checklistSubmit" class="btn btn-primary" data-bs-dismiss="modal" disabled>ثبت</button>
                </div>
            </div>
        </div>
    </div>
    <div class="modal fade" id="reasonModal" tabindex="-1" aria-labelledby="reasonModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="reasonModalLabel">علت بازگشت پروژه</h5>
                </div>
                <div class="modal-body">
                    <textarea id="reasonInput" class="form-control" rows="4" placeholder="لطفاً علت بازگشت پروژه را وارد کنید..."></textarea>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">انصراف</button>
                    <button type="button" class="btn btn-primary" id="submitReasonBtn">ثبت</button>
                </div>
            </div>
        </div>
    </div>
    <%--<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>--%>
    <script src="assets/js/cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js"></script>
    <script src="assets/js/users/forcmb.js?v=2"></script>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script>
        let kanbanData = {};
        let statuses = [];
        $(document).ready(function () {
            //const kanbanData = {
            //    readyForDesign: [
            //        { id: 1, title: 'پروژه پهلوان', family: 'پهلوان', date: '1402/04/01', urgent: false, debt: true },
            //        { id: 2, title: 'پروژه نوزادی', family: 'احمدی', date: '1403/04/01', urgent: false, debt: false },
            //        { id: 3, title: 'پروژه نوزادی2', family: 'مرادی', date: '1403/03/01', urgent: false, debt: true },

            //    ],
            //    in_Design: [
            //        { id: 4, title: 'پروژه عروسی', family: 'کریمی', date: '1403/04/10', urgent: true, debt: false },
            //        { id: 5, title: 'پروژه تولد', family: 'احمدی', date: '1403/05/10', urgent: true, debt: false },
            //        { id: 6, title: 'فرمالیته', family: 'نعمتی', date: '1403/05/10', urgent: true, debt: true },
            //        { id: 7, title: 'دندونی', family: 'کواکبیان', date: '1403/05/10', urgent: true, debt: false }
            //    ],
            //    AcceptCustomer: [
            //        { id: 8, title: 'پروژه فارغ‌التحصیلی', family: 'جعفری', date: '1403/03/29', urgent: false, debt: true }
            //    ],
            //    ready_for_Print: [
            //        { id: 9, title: 'پروژه تبلیغاتی', family: 'قاسمی', date: '1403/04/02', urgent: false, debt: true }
            //    ],
            //    ready_for_Delivery: [
            //        { id: 10, title: 'پروژه خانوادگی', family: 'نصیری', date: '1403/02/22', urgent: false, debt: true }
            //    ],
            //    Deliverd: [

            //    ]
            //};
        });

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
            //card.setAttribute('data-id', item.id || Math.random());
            card.setAttribute('data-id', item.id);
            card.innerHTML = `
        <div class="project-days">${item.code}</div>
        <h6>${item.title}</h6>
        <p>مشتری ${item.family}</p>
        <p>تاریخ شروع: ${item.date}</p>
        ${item.urgent ? '<span class="urgent-label">فوری</span>' : ''}
        <div class="project-footer d-flex flex-column gap-2">
            <div>ثبت توسط: ${item.creator} - ${item.creationDate} ساعت ${item.creationTime}</div>
            <div class="d-flex flex-wrap gap-2">
                <button class="btn btn-sm btn-light-primary" onclick="showPhotos('${item.id}')">
                    <i class="bi bi-images"></i> مشاهده عکس‌ها
                </button>
                <button id="btn-desc-${item.id}" ${(item.statusId == 0 ? 'hidden="hidden"' : '')} class="btn btn-sm btn-light-info" onclick="openLogsModal('${item.id}')">
                    <i class="bi bi-info-circle"></i> توضیحات
                </button>
            </div>
        </div>
    `;
            return card;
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

        let isStaff = -1;

        function createColumn(statusKey, label, items) {
            const col = document.createElement('div');
            col.className = 'kanban-column';
            col.dataset.status = statusKey;

            if (isStaff == -1) {
                if (isLoginedUserStaffTeam()) {
                    isStaff = 1;
                } else {
                    isStaff = 0;
                }
            }

            let sendSmsHtml = '';
            if (isStaff == 1) {
                sendSmsHtml = `<button class="btn btn-sm btn-light w-100 mt-2" onclick="openSMSModal('${statusKey}')">ارسال پیامک</button>`;
            }

            const status = statuses.find(s => s.key === statusKey);

            col.innerHTML = `
        <div class="kanban-header" style="background-color: ${status.color};">
            <h5>${label} (${items.length})</h5>
            ${sendSmsHtml}
            <div class="row g-9">
               <div class="col-md-6">
                    <select class="form-select form-select-sm mt-2 sort-select">
                        <option value="desc">جدیدترین پروژه</option>
                        <option value="asc">قدیمی‌ترین پروژه</option>
                        <option value="desc">بیشترین مبلغ بدهی</option>
                        <option value="desc">آخرین تغییرات داده شده</option>
                    </select>
               </div>
               <div class="col-md-6">
                     <select class="form-select form-select-sm mt-2 sort-select">
                         <option value="50">نمایش 50 پروژه</option>
                         <option value="100">نمایش 100 پروژه</option>
                         <option value="500">نمایش 500 پروژه</option>
                         <option value="1000">نمایش 1000 پروژه</option>
                         <option value="5000">نمایش 5000 پروژه</option>
                         <option value="-1">نمایش همه پروژه ها</option>
                     </select>
                </div>
            </div>
        </div>
        <div class="kanban-content p-2 overflow-auto" style="background-color: var(--st-surface-2); min-height: 150px;"></div>
    `;

            const container = col.querySelector('.kanban-content');
            const select = col.querySelector('.sort-select');

            function renderSortedProjects(order = '') {

                container.innerHTML = '';

                let sortedItems = [...items];
                if (order === 'asc') {
                    sortedItems.sort((a, b) => a.date.localeCompare(b.date));
                } else if (order === 'desc') {
                    sortedItems.sort((a, b) => b.date.localeCompare(a.date));
                }

                const monthGroups = groupByMonth(sortedItems);

                // اگر پروژه‌ای نداریم:
                if (sortedItems.length === 0) {
                    const emptyList = document.createElement('div');
                    emptyList.className = 'project-list empty-dropzone';
                    emptyList.dataset.status = statusKey;
                    container.appendChild(emptyList);

                    attachSortable(emptyList);
                    return;
                }
                const projectList = document.createElement('div');
                projectList.className = 'project-list';
                projectList.dataset.status = statusKey;

                // در غیر اینصورت برای هر ماه:
                for (const [key, monthItems] of Object.entries(monthGroups)) {
                    const [year, month] = key.split('/');
                    const monthDiv = document.createElement('div');
                    monthDiv.className = 'month-group';

                    const monthHeader = document.createElement('div');
                    monthHeader.className = 'month-header';
                    monthHeader.textContent = `${monthName(month)} ${year} (${monthItems.length})`;
                    monthHeader.onclick = () => toggleMonth(monthHeader);

                    //const projectList = document.createElement('div');
                    //projectList.className = 'project-list';
                    //projectList.dataset.status = statusKey;

                    monthItems.forEach(item => {
                        const card = createCard(item); // فرض بر اینه که این تابع موجوده
                        projectList.appendChild(card);
                    });

                    monthDiv.appendChild(monthHeader);
                    monthDiv.appendChild(projectList);
                    //container.appendChild(monthDiv);
                    container.appendChild(projectList);

                    attachSortable(projectList);
                }

            }

            // تابع مشترک برای اتصال Sortable
            function attachSortable(listElement) {
                new Sortable(listElement, {
                    group: 'shared',
                    animation: 150,
                    onAdd: function (evt) {
                        const card = evt.item;
                        const source = evt.from.closest('.kanban-column');
                        const target = evt.to.closest('.kanban-column');

                        updateEmptyDropzoneState(source);
                        updateEmptyDropzoneState(target);
                        alert("✅ کارت منتقل شد به ستون جدید");
                        onCardDrop(card, source, target);
                    },
                    onRemove: function (evt) {
                        const column = evt.from.closest('.kanban-column');
                        updateEmptyDropzoneState(column);
                    }
                });
            }

            select.addEventListener('change', e => {
                renderSortedProjects(e.target.value);
            });

            renderSortedProjects();

            return col;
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

        function onCardDrop(cardElement, sourceColumnElement, targetColumnElement) {
            const sourceStatus = sourceColumnElement.dataset.status;
            const targetStatus = targetColumnElement.dataset.status;

            const cardId = cardElement.dataset.id;
            // پیدا کردن کارت و حذف از ستون مبدا
            let movedItem = null;
            kanbanData[sourceStatus] = kanbanData[sourceStatus].filter(item => {
                if ((item.id) == cardId) {
                    movedItem = item;
                    return false;
                }
                return true;
            });
            // افزودن به ستون مقصد
            if (movedItem) {
                movedItem.statusId = typeof movedItem.statusId === "number" ? Number(targetStatus) : targetStatus;
                kanbanData[targetStatus].push(movedItem);
            }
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
        function rerenderColumn(statusKey) {
            const container = document.getElementById('kanban-container');
            const oldCol = container.querySelector(`.kanban-column[data-status="${statusKey}"]`);
            if (oldCol) {
                container.removeChild(oldCol);
            }

            const statusObj = statuses.find(s => s.key === statusKey);
            const label = statusObj?.label || statusKey;

            const newCol = createColumn(statusKey, label, kanbanData[statusKey]);
            container.appendChild(newCol);
        }


    </script>
    <script>
        function showPhotos(projectId) {
            //const samplePhotos = [
            //    { code: 'IMG001', description: 'عکس اول' },
            //    { code: 'IMG002', description: 'عکس دسته‌جمعی' },
            //    { code: 'IMG003', description: 'پشت‌صحنه' }
            //];

            const tbody = document.getElementById('photoTableBody');
            tbody.innerHTML = '';


            let query = `?ProjectId=${projectId}`
            ajaxGet(`/Project/GetPhotos${query}`, function (res) {
                if (!res.success) {
                    toastr.error(res.message);
                    return;
                }
                res.data.forEach((photo, index) => {
                    const tr = document.createElement('tr');

                    let designerFile = '';
                    if (photo.designerFile != null && photo.designerFile) {
                        designerFile = `<img src="${photo.designerFile}" alt="Preview" class="img-thumbnail" style="max-width: 100px;">`;
                    }

                    tr.innerHTML = `
                                <td>${photo.title}</td>
                                <td>${photo.desc}</td>
                                <td><a href="${photo.url}" target="_blank">
                                        <img src="${photo.url}" 
                                         alt="${photo.fileTitle}" 
                                         title="${photo.fileTitle}" 
                                         class="img-thumbnail" 
                                         style="max-width: 100px;">
                                    </a>
                                </td>
            <td>
                <input type="file" class="form-control form-control-sm" id="photo_selector-${index}" accept="image/*"
                    onchange="handleImageUpload(this, ${index})">
            </td>
            <td id="preview-${index}">${(designerFile ? designerFile : '-')}</td>
            <td>
            <div class="btn-group">
                <button class="btn btn-danger btn-sm ${(designerFile ? '' : 'd-none')}" id="deleteBtn-${index}" onclick="deletePreview(${index},${photo.id})" issavedfile="${(designerFile ? "1" : "0")}">
                    <i class="bi bi-trash"></i> حذف
                </button>
                <button class="btn btn-info btn-sm d-none" id="uploadBtn-${index}" onclick="uploadPreviewAsync(this,${index},${photo.id})">
                    <i class="bi bi-upload"></i> آپلود
                </button>
                </div>
            </td>
                            `;

                    tbody.appendChild(tr);
                });
                new bootstrap.Modal(document.getElementById('photoModal')).show();

            }, function (err) {
                ajaxCallErrorLog(err);
            });

        }

        function showFullDescription(desc) {
            const modalHtml = `
        <div class="modal fade" id="descModal" tabindex="-1">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">توضیح کامل</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="modal-body">
                <p class="text-muted">${desc}</p>
              </div>
            </div>
          </div>
        </div>
    `;

            // حذف قبلی و اضافه کردن جدید
            const oldModal = document.getElementById('descModal');
            if (oldModal) oldModal.remove();

            document.body.insertAdjacentHTML('beforeend', modalHtml);
            new bootstrap.Modal(document.getElementById('descModal')).show();
        }
        function handleImageUpload(input, index) {
            const file = input.files[0];
            if (!file) return;

            $(`#deleteBtn-${index}`).attr('issavedfile', '0')

            const reader = new FileReader();
            reader.onload = function (e) {
                const previewCell = document.getElementById(`preview-${index}`);
                previewCell.innerHTML = `
            <img src="${e.target.result}" alt="Preview" class="img-thumbnail" style="max-width: 100px;">
        `;
                document.getElementById(`deleteBtn-${index}`).classList.remove('d-none');
                document.getElementById(`uploadBtn-${index}`).classList.remove('d-none');
            };
            reader.readAsDataURL(file);
        }

        function deletePreview(index, projectFileId) {

            if ($(`#deleteBtn-${index}`).attr('issavedfile') == "1") {
                let userResponse = confirm('آیا از حذف این تصویر اطمینان دارید ؟');
                if (!userResponse) {
                    return;
                }

                let query = `?projectFileId=${projectFileId}`;
                ajaxDelete('/Project/DeleteWorkerFile' + query, function (res) {
                    if (res.success) {
                        $(`#deleteBtn-${index}`).attr('issavedfile', '0');
                    }
                    else {
                        ShowError(res.message);
                        return;
                    }
                }, function (err) {
                    ajaxCallErrorLog(err);
                    return;
                });
            }


            document.getElementById(`preview-${index}`).innerHTML = '—';
            document.getElementById(`deleteBtn-${index}`).classList.add('d-none');
            document.getElementById(`uploadBtn-${index}`).classList.add('d-none');

            // پاک کردن فایل انتخاب‌شده (اختیاری)
            const input = document.querySelectorAll(`input[type="file"]`)[index];
            if (input) input.value = '';
        }
        async function uploadPreviewAsync(button, index, projectFileId) {

            let photo = null;
            const photoSelector = document.getElementById("photo_selector-" + index);
            if (photoSelector.files && photoSelector.files[0]) {
                photo = photoSelector.files[0];
            }

            if (photo == null) {
                toastr.error('تصویر یافت نشد!');
                return;
            }


            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(function () {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }

            setDisable();

            try {
                let uploadRes = await uploadFileAsync(projectFileId, photo);

                if (uploadRes.success) {
                    btn.html('ذخیره موفقیت آمیز');
                    btn.removeClass('btn-info');
                    btn.addClass('btn-success');
                    btn.delay(1000).fadeOut(600);

                } else {
                    toastr.error(uploadRes.message);
                    setEnable();
                }
            } catch (e) {
                toastr.error((e.responseJSON && (e.responseJSON.message || e.responseJSON.title)) || e.responseText);
                setEnable();
            }
        }



        function uploadFileAsync(projectFileId, photo) {

            let formData = new FormData();
            formData.append("file", photo);

            let baseUrl = '<%=Constants.BaseApiUrl%>';
            let route = `/Upload/CreateDesignerPhotoForProject?projectFileId=${projectFileId}`;

            return new Promise((resolve, reject) => {
                StudioAuth.ajax({
                    type: 'post',
                    url: baseUrl + route,
                    data: formData,
                    contentType: false,
                    processData: false,
                    cache: false,
                    success: function (res) {
                        resolve(res);
                        if (res.success) {
                        } else {
                            toastr.error(res.message);
                        }
                    },
                    xhr: function () {
                        var myXhr = $.ajaxSettings.xhr();
                        if (myXhr.upload) {

                        }
                        return myXhr;
                    },
                    error: function (err) {
                        console.warn('هنگام آپلود خطایی رخ داد');
                        if (isResultEnvelope(err.responseJSON)) { toastr.error(err.responseJSON.message); resolve(err.responseJSON); return; }
                        reject(err);
                    }
                });
            });
        }

    </script>


    <%--اسکریپت چک لیست--%>
    <script>
        let clonedCard = null;
        let draggedCard = null;
        let fromColumn = null;
        let toColumn = null;
        let sortableInstance = null;

        function setupChecklistModal() {
            const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
            const checklistSubmit = document.getElementById('checklistSubmit');
            const checklistCancel = document.getElementById('checklistCancel');
            const checklistForm = document.getElementById('checklistForm');

            // بررسی وضعیت چک‌باکس‌ها برای فعال/غیرفعال کردن دکمه ثبت
            checklistForm.addEventListener('change', () => {
                const allChecked = [...checklistForm.querySelectorAll('input[type="checkbox"]')].every(chk => chk.checked);
                checklistSubmit.disabled = !allChecked;
            });

            checklistSubmit.addEventListener('click', () => {

                let projectId = $('#checklistForm').attr('projectId');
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

                let currentStep = $('#checklistForm').attr('currentStep');
                let targetStep = $('#checklistForm').attr('targetStep');

                let checkListDoneCommand =
                {
                    items: data,
                    projectId: projectId,
                    currentStep: currentStep,
                    targetStep: targetStep
                };

                let btn = $(checklistSubmit);
                let defaultText = btn.html();
                function setDisable() {
                    btn.attr('disabled', 'disabed');
                    btn.html('لطفاً منتظر بمانید ...');
                }
                function setEnable(success) {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                    if (success) {
                        if (draggedCard && toColumn) {
                            toColumn.appendChild(draggedCard); // کارت اصلی رو اضافه کن
                        }
                        onCardDrop(draggedCard, fromColumn, toColumn);
                        cleanupChecklistState();

                        reloadColumnHeader(sourceId, getItemsByStatus(sourceId));
                        reloadColumnHeader(targetId, getItemsByStatus(targetId));

                        if (targetId == 0) {
                            $('#btn-desc-' + projectId).attr('hidden', 'hidden');
                        } else {
                            $('#btn-desc-' + projectId).removeAttr('hidden');
                        }
                    } else {
                        $(checklistCancel).trigger('click');
                    }
                }
                setDisable();

                let method = 'PUT';
                let route = '/ProjectWorker/DesignerSetCheckListDone';

                ajaxAuthCall(method, route, checkListDoneCommand, function (res) {
                    if (res.success) {
                        setEnable(true);
                        $('#checklistModal').modal('hide');
                        toastr.success("ذخیره چک لیست با موفقیت انجام شد");
                    } else {
                        ShowError(res.message);
                        setEnable(false);
                    }
                }, function (err) {
                    console.log(err);
                    setEnable(false);
                });

            });

            // Restore from the unchanged client data if the checklist is cancelled.
            function restoreCancelledMove() {
                if (clonedCard && fromColumn && toColumn) {
                    const source = fromColumn.dataset.status;
                    const target = toColumn.dataset.status;
                    cleanupChecklistState();
                    reloadColumnHeader(source, getItemsByStatus(source));
                    reloadColumnHeader(target, getItemsByStatus(target));
                } else {
                    cleanupChecklistState();
                }
            }
            checklistCancel.addEventListener('click', restoreCancelledMove);
            document.getElementById('checklistModal').addEventListener('hidden.bs.modal', restoreCancelledMove);
        }
        function cleanupChecklistState() {
            draggedCard = null;
            fromColumn = null;
            toColumn = null;
            clonedCard = null;
        }


    </script>

    <script>



        async function fillDesignersAsync() {
            const defaultOption = '<option value="">انتخاب طراح</option>';
            await ajaxGet('/User/GetAllDesigners', function (items) {
                let options = items.map(item =>
                    `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
                ).join('');
                $('#filter_Designer').html(defaultOption + options);
            });
        }
        async function getWorkerStepsAsync() {
            let route = '/ProjectWorker/GetDesignerStepsWithDetail';
            await ajaxGet(route, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }
                let items = res.data;
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    statuses.push({
                        key: item.id.toString(),
                        label: item.title,
                        color: item.color,
                        sort: item.priority,
                        canGoNext: item.canGoNext,
                        canGoPre: item.canGoPre
                    });
                }
            });
        }
        async function fillAllFiltersAsync() {

            await Promise.allSettled([
                fillInvoiceCreatorsCMBAsync('filter_Causer', false),
                fillDesignersAsync()
            ]);
        }

        window.addEventListener('DOMContentLoaded', async () => {
            showProgress();

            if (!isLoginedUserStaffTeam()) {
                $('#filter_Designer').hide();
            }

            // فیلترها و مراحل به هم وابسته نیستند؛ هم‌زمان دریافت می‌شوند
            await Promise.allSettled([fillAllFiltersAsync(), getWorkerStepsAsync()]);

            await loadPageAsync(false);


            hideProgress();
        });
    </script>


    <script>
        function setPageQuery() {
            let params = new URLSearchParams(document.location.search);


            let searchText = params.get("searchText");
            if (searchText) {
                $('#filterInput').val(searchText);
            }

            let familyId = params.get("familyId");
            setupProcessFamilyFilter(
                'photoProcess_family',
                familyId);

            let designerId = params.get("designerId");
            if (designerId) {
                $('#filter_Designer').val(designerId);
            }


            let creatorId = params.get("creatorId");
            if (creatorId) {
                $('#filter_Causer').val(creatorId);
            }

            document.getElementById('dp3-only-overdue').checked = params.get('onlyOverdue') === 'true';

            let onlyForce = params.get("onlyForce");
            if (onlyForce) {
                $('#filter_ProjectForce').attr('checked', 'checked');
            }

            let lastStepChangeDaysGone = params.get("lastStepChangeDaysGone");
            if (lastStepChangeDaysGone) {
                $('#filter_DayPastFromLastStep').val(lastStepChangeDaysGone);
            }
        }

        function getPageQuery() {
            let query = '?a=1';

            let searchText = $('#filterInput').val();
            if (searchText) {
                query += `&searchText=${encodeURIComponent(searchText)}`;
            }

            let familyId = $("#photoProcess_familyDisplay").attr('data-id');
            if (familyId && familyId != '0') {
                query += `&familyId=${familyId}`;
            }

            let designerId = $('#filter_Designer').val();
            if (designerId) {
                query += `&designerId=${designerId}`;
            }


            let creatorId = $('#filter_Causer').val();
            if (creatorId) {
                query += `&creatorId=${creatorId}`;
            }

            let onlyForce = $('#filter_ProjectForce').is(':checked');
            if (onlyForce) {
                query += `&onlyForce=${true}`;
            }

            let lastStepChangeDaysGone = $('#filter_DayPastFromLastStep').val();
            if (lastStepChangeDaysGone) {
                query += `&lastStepChangeDaysGone=${lastStepChangeDaysGone}`;
            }

            if (document.getElementById('dp3-only-overdue').checked) {
                query += '&onlyOverdue=true';
            }

            return query;
        }
    </script>
    <script>
        let sourceId;
        let targetId;

        async function loadPageAsync(isReload) {
            // Initialize kanbanData keys
            statuses.forEach(status => {
                if (!kanbanData[status.key]) {
                    kanbanData[status.key] = [];
                } else {
                    kanbanData[status.key].length = 0; // Clear previous items
                }
            });

            if (!isReload) {
                setPageQuery();
            }

            const query = getPageQuery();
            const route = '/ProjectWorker/GetAllProjectsWithDetailForDesigner';


            const page = ProcessBoard.begin(route, query);
            await ajaxGet(page.url, (res) => {
                if (!page.isCurrent()) return;
                try {
                    if (!res.success) {
                        ShowError(res.message || 'Unknown error occurred.');
                        return;
                    }

                    const data = res.data;

                    data.forEach(item => {

                        //if (item.statusId !== 0) {
                        if (kanbanData.hasOwnProperty(item.statusId)) {
                            kanbanData[item.statusId].push(item);
                        } else {
                            console.warn(`Unrecognized statusId: ${item.statusId}`, item);
                        }
                        //}
                    });

                    const container = document.getElementById('kanban-container');
                    container.innerHTML = ''; // Clear previous columns

                    statuses.forEach(statusObj => {
                        const label = statusObj?.label || statusObj.key;
                        container.appendChild(createColumn(statusObj.key, label, kanbanData[statusObj.key]));
                    });

                } catch (error) {
                    console.error('Failed to load Kanban data:', error);
                    ShowError('Failed to load data. Please try again later.');
                }
            });


            if (!page.isCurrent()) return;
            setupChecklistModal();

            // فرض بر اینه که sortable ها توی تابع createColumn ساخته شدن و گروه shared دارند.
            // اینجا به همه sortable ها اضافه می‌کنیم که هنگام انتقال کارت، مودال باز بشه.

            const allProjectLists = document.querySelectorAll('.project-list');

            allProjectLists.forEach(list => {
                new Sortable(list, {
                    group: 'shared',
                    animation: 150,
                    onStart: evt => {

                        draggedCard = evt.item;
                        fromColumn = evt.from;
                    },
                    onAdd: async evt => {
                        draggedCard = evt.item;
                        toColumn = evt.to;
                        fromColumn = evt.from;

                        const targetCoolumn = evt.item.closest('.kanban-column');
                        const sourceColumn = fromColumn.closest('.kanban-column');

                        const sourceInfo = statuses.find(s => s.key === sourceColumn.dataset.status);

                        const targetInfo = statuses.find(s => s.key === targetCoolumn.dataset.status);

                        let projectId = $(draggedCard).attr('data-id');
                        sourceId = sourceColumn.dataset.status;
                        targetId = targetCoolumn.dataset.status;



                        // حذف کارت از ستون جدید (تا وقتی چک لیست تایید نشده)
                        toColumn.removeChild(draggedCard);

                        // ذخیره نسخه کپی کارت (در صورت نیاز به برگردوندن)
                        clonedCard = draggedCard.cloneNode(true); // نسخه کپی برای برگردوندن
                        //اگر ستون چک لیست داشت نمایش بده در غیر اینصوررت جابجا بشه

                        let isGoingNext = targetInfo.sort > sourceInfo.sort;
                        let isGoingPre = !isGoingNext;

                        if (isGoingNext && !sourceInfo.canGoNext) {
                            toastr.warning('شما مجوز این تغییر را ندارید!');
                            $(checklistCancel).trigger('click');
                            return;
                        }

                        if (isGoingPre && !sourceInfo.canGoPre) {
                            toastr.warning('شما مجوز این تغییر را ندارید!');
                            $(checklistCancel).trigger('click');
                            return;
                        }

                        let failedAction = function () {
                            $(checklistCancel).trigger('click');
                            hideProgress();
                        };

                        let changeDesignerStepCommand =
                        {
                            id: projectId,
                            targetStepId: targetId
                        };

                        // برگشت به مرحله قبل: علت و اصلاحیه بودن پرسیده می‌شود
                        const returnInfo = await ProjectReturns.askIfBack(statuses, sourceId, targetId, { project: ProjectReturns.cardName(draggedCard) });
                        if (returnInfo === null) {
                            $(checklistCancel).trigger('click');
                            return;
                        }
                        changeDesignerStepCommand.return = returnInfo;

                        showProgress();
                        let route = '/ProjectWorker/ChangeDesignerStep';
                        ajaxAuthCall('PATCH', route, changeDesignerStepCommand, function (res) {
                            if (!res.success) {
                                ShowError(res.message);
                                failedAction();
                                return;
                            }

                            let data = res.data;

                            if (data.hasUnDoneCheckList && isGoingNext) {
                                // ریست چک‌لیست
                                let htmlCheckList = data.checkList.map(item =>
                                    `
                                        <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                                            <input type="checkbox" id="${item.itemId}" ${(item.isDone ? "checked" : "")} class="form-check-input me-2" style="width: 16px; height: 16px;">
                                            <label for="${item.itemId}" class="form-check-label">${item.title}</label>
                                        </div>
                                    `
                                ).join('');

                                $('#checklistForm').attr('projectId', projectId);
                                $('#checklistForm').attr('currentStep', sourceId);
                                $('#checklistForm').attr('targetStep', targetId);
                                $('#checklistForm').html(htmlCheckList);

                                const checklistForm = document.getElementById('checklistForm');
                                checklistForm.reset();
                                document.getElementById('checklistSubmit').disabled = true;

                                const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
                                checklistModal.show();
                            } else {
                                toColumn.appendChild(draggedCard); // کارت اصلی رو اضافه کن
                                onCardDrop(draggedCard, fromColumn, toColumn);

                                reloadColumnHeader(sourceId, getItemsByStatus(sourceId));
                                reloadColumnHeader(targetId, getItemsByStatus(targetId));
                                if (targetId == 0) {
                                    $('#btn-desc-' + projectId).attr('hidden', 'hidden');
                                } else {
                                    $('#btn-desc-' + projectId).removeAttr('hidden');
                                }
                                cleanupChecklistState();
                            }
                            hideProgress();
                        }, function (err) {
                            console.log(err);
                            toastr.error('خطایی در ارسال درخواست رخ داده!');
                            failedAction();
                        });
                    }
                });
            });
        }


        async function reloadPageAsync() {
            const container = document.getElementById('kanban-container');
            container.innerHTML = '';
            showProgress();
            await loadPageAsync(true);
            hideProgress();
        }
    </script>



    <%--اسکریپت لاگ ها--%>
    <script>

        function openLogsModal(projectId) {
            $('#logsModal').attr('projectId', projectId);

            renderLogs();
            new bootstrap.Modal(document.getElementById('logsModal')).show();
        }

        function renderLogs() {
            const tbody = document.getElementById('logsTableBody');
            tbody.innerHTML = '';

            let projectId = $('#logsModal').attr('projectId');
            if (!projectId) {
                toastr.error('شناسه پروژه سمت کلاینت یافت نشد!');
                return;
            }

            let query = `?ProjectId=${projectId}`
            ajaxGet('/ProjectWorker/GetAllWorkerDesc' + query, function (res) {
                if (!res.success) {
                    toastr.error(res.message);
                    return;
                }
                let projectLogs = res.data;
                projectLogs.forEach(log => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
    <td>${log.creator}</td>
    <td>${convertEnglishToPersianNumbers(log.createTime)}</td>
    <td>
      <div style="max-height: 2.8em; overflow: hidden; text-overflow: ellipsis;">
        ${escapeHtml(log.desc)}
      </div>
      ${log.desc.length > 50 ? `<button class="btn btn-link p-0" onclick="showFullDescription('${escapeHtml(log.desc)}')">مشاهده کامل</button>` : ''}
    </td>
`;
                    tbody.appendChild(tr);
                });


            }, function (err) {
                ajaxCallErrorLog(err);
            });

        }

        function addLogEntry(button) {
            const text = document.getElementById('newLogText').value.trim();
            if (!text) return toastr.warning("لطفاً توضیح را وارد کنید");

            let projectId = $('#logsModal').attr('projectId');
            if (!projectId) {
                toastr.error('شناسه پروژه سمت کلاینت یافت نشد!');
                return;
            }



            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable(success) {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }
            setDisable();

            let method = 'POST';
            let route = '/ProjectWorker/CreateWorkerDesc';

            let createWorkerDesc =
            {
                projectId: projectId,
                desc: text
            };

            ajaxAuthCall(method, route, createWorkerDesc, function (res) {
                if (res.success) {
                    setEnable();
                    document.getElementById('newLogText').value = '';
                    renderLogs();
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
    <script src="assets/js/studio-v3/process-family-filter-v4.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/process-board-paging.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/process-times-v1.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/designer-process-photo-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/mahya-kanban-mobile.js?v=<%=Constants.Version%>" charset="utf-8"></script>
</asp:Content>

