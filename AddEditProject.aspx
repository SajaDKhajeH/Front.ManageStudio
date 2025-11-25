<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="AddEditProject.aspx.cs" Inherits="AddEditProject" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <style>
        .card-header {
            display: flex;
            justify-content: space-between; /* عناصر را در دو طرف قرار می‌دهد */
            align-items: center; /* عناصر را به صورت عمودی وسط چین می‌کند */
        }

        .card-title {
            order: 2; /* تنظیم ترتیب عنصر */
        }

        .text-start {
            order: 1; /* تنظیم ترتیب عنصر */
        }


        /* ساختار کلی */
        .card-header {
            padding: 15px;
            background-color: #f8f9fa; /* پس زمینه روشن */
            border-bottom: 1px solid #e9e9e9;
        }

        .action-item {
            text-align: center;
            position: relative;
        }

            .action-item i.bi {
                color: #6c757d;
                transition: color 0.2s ease, transform 0.2s ease;
            }

            .action-item:hover i.bi {
                color: #0d6efd;
                transform: scale(1.2);
            }

            .action-item span {
                font-size: 0.8rem;
            }

        /* اطلاعات متنی */
        .info-item {
            font-size: 0.9rem;
        }

        /* دکمه ثبت پروژه */
        #btn-submit-project {
            transition: 0.3s ease;
        }

            #btn-submit-project:hover {
                background-color: #45a049;
            }

        /* وضعیت نشانگر */
        .badge {
            font-size: 0.9rem;
        }
    </style>
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <%--<div class="card-header d-flex justify-content-between align-items-center">
                    <div class="text-start order-1">
                        <button type="button" id="btn-submit-project" onclick="btnSubmitClicked(this);" class="btn btn-success">ثبت جزئیات کامل پروژه</button>
                    </div>
                </div>--%>
                <div class="card-header d-flex justify-content-between align-items-center">
                    <!-- بخش راست: دکمه ثبت پروژه -->
                    <div class="order-1 text-start">
                        <button
                            type="button"
                            id="btn-submit-project"
                            onclick="btnSubmitClicked(this);"
                            class="btn btn-success rounded-pill px-4 py-2 fw-bold">
                            ثبت جزئیات پروژه
                        </button>
                    </div>

                    <!-- بخش چپ: آیکن‌ها و اطلاعات -->
                    <div id="divRulesNotify" class="d-flex gap-3 order-2 align-items-center d-none">
                        <!-- آیکن ارسال پیامک -->
                        <div class="action-item text-center" onclick="sendRulesNotification();" style="cursor: pointer;">
                            <i class="bi bi-chat-dots fs-3"></i>
                            <span class="text-muted d-block">ارسال پیامک</span>
                        </div>

                        <!-- اطلاعات ارسال پیامک -->
                        <div class="info-item">
                            <span class="text-muted">📅 تاریخ ارسال:</span>
                            <span id="rules_sms_time" class="badge bg-light text-dark">-</span>
                        </div>
                        <div class="info-item">
                            <span class="text-muted">📨 ارسال کننده:</span>
                            <span id="rules_sms_creator" class="badge bg-light text-dark">-</span>
                        </div>

                        <!-- اطلاعات تایید قوانین -->
                        <div class="info-item">
                            <span class="text-muted">📅 تاریخ تایید:</span>
                            <span id="rules_sms_agreed_date" class="badge bg-light text-dark">-</span>
                        </div>
                        <div class="info-item">
                            <span class="text-muted">👩‍👦 تایید کننده:</span>
                            <span id="rules_sms_agreed_by" class="badge bg-light text-dark">-</span>
                        </div>
                    </div>
                </div>

                <div class="card-body">
                    <form id="projectForm">
                        <div class="row mb-4">
                            <div class="col-md-4">
                                <label class="form-label required">خانواده</label>
                                <select id="familySelect" onchange="fillProjectTitle();" data-dropdown-parent="#kt_post" data-control="select2" class="form-select form-select-solid select2-hidden-accessible" required>
                                    <!-- آپشن‌های خانواده -->
                                </select>
                            </div>
                            <div class="col-md-4">
                                <label class="form-label required">نوع پروژه</label>
                                <select id="projectTypeSelect" onchange="projectTypeSelectChanged();" class="form-select" required>
                                    <!-- آپشن‌ها: بارداری، نوزاد، رشد، عروسی etc. -->
                                </select>
                            </div>
                            <div class="col-md-4 d-flex align-items-end">
                                <div class="form-check">
                                    <input id="urgentCheckbox" type="checkbox" class="form-check-input" />
                                    <label class="form-check-label">پروژه به صورت فورس تحویل  داده شود؟</label>
                                </div>
                            </div>
                        </div>
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <label class="form-label required">عنوان پروژه</label>
                                <input id="projectTitle" type="text" class="form-control" required />
                            </div>
                            <div class="col-md-3">
                                <label class="form-label required">تاریخ شروع</label>
                                <%--<input id="startDate" type="date" class="form-control" required />--%>
                                <input class="form-control datepicker selectedDateWithoutInitialValue" id="startDate" placeholder="تاریخ شروع" required />
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">تاریخ پایان</label>
                                <%--<input id="endDate" type="date" class="form-control" required />--%>
                                <input class="form-control datepicker selectedDateWithoutInitialValue" id="endDate" placeholder="تاریخ پایان" />
                            </div>
                        </div>

                        <div class="row align-items-center mb-4">
                            <!-- چک‌باکس آیا پروژه قرارداد دارد -->
                            <div class="col-md-2 d-flex align-items-center">
                                <div class="form-check">
                                    <input id="contractCheckbox" type="checkbox" class="form-check-input" onchange="toggleContractFields();" />
                                    <label class="form-check-label ms-2">پروژه قرارداد دارد؟</label>
                                </div>
                            </div>

                            <!-- فیلدهای مربوط به قرارداد -->
                            <div id="contractFields" class="col-md-10" style="display: none;">
                                <div class="row align-items-center">
                                    <!-- تاریخ قرارداد -->
                                    <div class="col-md-4">
                                        <input class="form-control datepicker selectedDateWithoutInitialValue" id="contractDate" placeholder="تاریخ قرارداد" />
                                    </div>

                                    <!-- آپلود فایل -->
                                    <div class="col-md-6 d-flex align-items-center">
                                        <!-- فیلد آپلود عکس -->
                                        <input id="contractImage" type="file" class="form-control" accept="image/*" onchange="handleFileUpload();" />

                                        <!-- دکمه حذف فایل -->
                                        <button type="button" class="btn btn-danger ms-2" id="btnDeleteImage" style="display: none;" onclick="deleteUploadedImage();">
                                            <i class="fas fa-trash"></i>حذف
                                        </button>

                                        <!-- دکمه نمایش عکس -->
                                        <button type="button" class="btn btn-primary ms-2" id="btnViewImage" style="display: none;" onclick="viewUploadedImage();">
                                            <i class="fas fa-eye"></i>نمایش
                                        </button>
                                    </div>
                                    <%--<div class="col-md-6 d-flex align-items-center">
                                <input id="contractImage" type="file" class="form-control" accept="image/*" />
                                <button type="button" class="btn btn-danger ms-2" id="btnDeleteImage" style="display: none;" onclick="deleteUploadedImage();">
                                  حذف فایل
                                </button>
                              </div>--%>
                                </div>
                            </div>
                        </div>

                        <div id="failureReasonSection" class="mb-4" style="display: none">
                            <label class="form-label required">دلیل عدم موفقیت</label>
                            <textarea id="failureReason" class="form-control" rows="2"></textarea>
                        </div>

                    </form>
                    <ul class="nav nav-tabs mt-4" id="projectTabs" role="tablist">
                        <li class="nav-item">
                            <a class="nav-link active" onclick="showCheckList();" data-bs-toggle="tab" href="#tab-checklist">📋 چک‌لیست <span class="badge bg-secondary ms-1" id="count-checklist">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-Beneficiary">ذی نفعان<span class="badge bg-secondary ms-1" id="count-beneficiaries">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-photos">📷 عکس‌ ها <span class="badge bg-secondary ms-1" id="count-photos">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-videos">🎥 فیلم‌ها <span class="badge bg-secondary ms-1" id="count-videos">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-locations">📍 لوکیشن ‌ها <span class="badge bg-secondary ms-1" id="count-locations">0</span>
                            </a>
                        </li>
                        <li class="nav-item ShowWhenRegisteredProject">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-notes">📝 نوبت ‌ها <span class="badge bg-secondary ms-1" id="count-notes">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-materials">🔌 تجهیزات <span class="badge bg-secondary ms-1" id="count-materials">0</span>
                            </a>
                        </li>
                        <li class="nav-item ShowWhenRegisteredProject">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-invoices">🧾 فاکتورها <span class="badge bg-secondary ms-1" id="count-invoices">0</span>
                            </a>
                        </li>
                        <li class="nav-item ShowWhenRegisteredProject">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-payments">💵 پرداختی ‌ها <span class="badge bg-secondary ms-1" id="count-payments">0</span>
                            </a>
                        </li>
                        <li class="nav-item ShowWhenRegisteredProject">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-sms">✉️ پیامک ‌ها <span class="badge bg-secondary ms-1" id="count-sms">0</span>
                            </a>
                        </li>
                        <li class="nav-item ShowWhenRegisteredProject">
                            <a class="nav-link" data-bs-toggle="tab" href="#tab-logs">📄 لاگ‌ ها <span class="badge bg-secondary ms-1" id="count-logs">0</span>
                            </a>
                        </li>
                    </ul>
                    <!-- محتوای تب‌ها -->
                    <div class="tab-content p-3 border border-top-0">
                        <!-- تب عکس‌ها -->
                        <div class="tab-pane fade" id="tab-photos">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">لیست عکس‌ها</h5>
                                <div>
                                    <button class="btn btn-primary" onclick="btnOpenModalPhotoClicked()" data-bs-toggle="modal" data-bs-target="#modalAddPhoto">➕ افزودن عکس</button>
                                    <button class="btn btn-primary" onclick="btnMultiPhotoAdd();">➕ افزودن چندتایی عکس ها</button>
                                    <input type="file" hidden="hidden" id="folderPicker" webkitdirectory="" multiple="">
                                </div>
                            </div>

                            <!-- 🔽 فیلترها و آدرس عکس‌ها -->
                            <div class="row mb-3">
                                <!-- انتخاب طراح -->
                                <div class="col-md-4">
                                    <label for="cmb-designer" class="form-label">انتخاب طراح:</label>
                                    <select id="cmb-designer" class="form-select">
                                        <option value="">انتخاب طراح</option>
                                    </select>
                                </div>

                                <!-- ورودی آدرس عکس -->
                                <div class="col-md-8">
                                    <label for="photoBaseDir" class="form-label">آدرس اصلی عکس‌ها:</label>
                                    <input type="text" id="photoBaseDir" class="form-control" placeholder="مثلاً: /uploads/photos/">
                                </div>
                            </div>

                            <!-- 🔽 جدول عکس‌ها -->
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>کد</th>
                                        <th>توضیح کوتاه</th>
                                        <th>عکاس</th>
                                        <th>طراح</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>وضعیت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-photos">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب فیلم‌ها -->
                        <div class="tab-pane fade" id="tab-videos">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">لیست فیلم ‌ها</h5>
                                <button class="btn btn-primary" onclick="btnOpenModalVideoClicked()" data-bs-toggle="modal" data-bs-target="#modalAddVideo">➕ افزودن فیلم</button>
                            </div>

                            <div class="row mb-3">
                                <!-- انتخاب تدوینگر -->
                                <div class="col-md-4">
                                    <label for="cmb-editor" class="form-label">انتخاب تدوینگر:</label>
                                    <select id="cmb-editor" class="form-select">
                                    </select>
                                </div>

                                <!-- ورودی آدرس عکس -->
                                <div class="col-md-8">
                                    <label for="videoBaseDir" class="form-label">آدرس اصلی فیلم‌ها:</label>
                                    <input type="text" id="videoBaseDir" class="form-control" placeholder="مثلاً: /uploads/videos/">
                                </div>
                            </div>

                            <!-- 🔽 جدول فیلم‌ها -->
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>کد</th>
                                        <th>توضیح کوتاه</th>
                                        <th>فیلم بردار</th>
                                        <th>تدوینگر</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>وضعیت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-videos">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب چک‌لیست -->
                        <div class="tab-pane fade show active" id="tab-checklist">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">چک‌لیست پروژه</h5>
                            </div>
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>عنوان</th>
                                        <th>وضعیت</th>
                                        <th>ثبت کننده</th>
                                        <th>تاریخ و ساعت انجام</th>
                                    </tr>
                                </thead>
                                <tbody id="checklist-items">
                                    <%--<tr data-status="done">
                                        <td>دوربین بررسی شد</td>
                                        <td class="status-text">✅ انجام شد</td>
                                        <td>احمد</td>
                                        <td>1403/01/10</td>
                                    </tr>--%>
                                </tbody>
                            </table>
                        </div>


                        <!-- تب ذی نفعان -->
                        <div class="tab-pane fade" id="tab-Beneficiary">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">لوکیشن‌ها</h5>
                                <button class="btn btn-primary" data-bs-toggle="modal" onclick="btnOpenModalBeneficiaryClicked()" data-bs-target="#modalAddBeneficiary">➕ افزودن ذی نفع</button>
                            </div>
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>اسم ذی نفع</th>
                                        <th>حق‌الزحمه</th>
                                        <th>توضیحات</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-beneficiaries">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب لوکیشن‌ها -->
                        <div class="tab-pane fade" id="tab-locations">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">لوکیشن‌ها</h5>
                                <button class="btn btn-primary" data-bs-toggle="modal" onclick="btnOpenModalLocationClicked()" data-bs-target="#modalAddLocation">➕ افزودن لوکیشن</button>
                            </div>
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>نام لوکیشن</th>
                                        <th>هزینه لوکیشن</th>
                                        <th>توضیحات</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-locations">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب نوبت‌ها -->
                        <div class="tab-pane fade" id="tab-notes">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">نوبت ‌ها</h5>
                            </div>
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>تاریخ</th>
                                        <th>ساعت</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>وضعیت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-schedule">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب تجهیزات -->
                        <div class="tab-pane fade" id="tab-materials">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">تجهیزات</h5>
                                <button class="btn btn-primary" data-bs-toggle="modal" onclick="btnOpenModalMaterialClicked()" data-bs-target="#modalAddMaterial">➕ افزودن تجهیزات</button>
                            </div>
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>نام تجهیزات</th>
                                        <th>هزینه</th>
                                        <th>توضیحات</th>
                                        <th>ثبت‌کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-materials">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب فاکتورها -->
                        <div class="tab-pane fade" id="tab-invoices">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">فاکتورها</h5>
                                <button class="btn btn-primary" onclick="btnAddInvoiceClicked();">➕ افزودن فاکتور</button>
                            </div>
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>تاریخ</th>
                                        <th>کد</th>
                                        <th id="col-sum-price">مجموع فاکتور</th>
                                        <th>مالیات</th>
                                        <th>تخفیف</th>
                                        <th>ثبت کننده</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>عملیات</th>

                                    </tr>
                                </thead>
                                <tbody id="table-invoice">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب پرداختی‌ها -->
                        <div class="tab-pane fade" id="tab-payments">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">پرداختی‌ها</h5>
                            </div>
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th id="col-pay-price">مبلغ پرداختی</th>
                                        <th>بانک</th>
                                        <th>طریقه پرداخت</th>
                                        <th>شماره پیگیری</th>
                                        <th>تاریخ و ساعت ثبت</th>
                                        <th>ثبت کننده</th>
                                    </tr>
                                </thead>
                                <tbody id="table-payment">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب پیامک‌ها -->
                        <div class="tab-pane fade" id="tab-sms">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">پیامک‌ها</h5>
                                <button onclick="btnSendProjectSmsClicked();" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#modalAddSms">➕ ارسال پیامک</button>
                            </div>
                            <table class="table table-sm">
                                <thead>
                                    <tr>
                                        <th>شماره همراه</th>
                                        <th>زمان ثبت</th>
                                        <th>ثبت کننده</th>
                                        <th>وضیعت ارسال</th>
                                        <th>متن</th>
                                    </tr>
                                </thead>

                                <tbody id="table-sms">
                                </tbody>
                            </table>
                        </div>

                        <!-- تب لاگ‌ها -->
                        <div class="tab-pane fade" id="tab-logs">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h5 class="mb-0">لاگ‌های سیستم</h5>
                                <button class="btn btn-primary" type="button" id="addLogPopoverBtn">➕ افزودن لاگ</button>
                            </div>

                            <!-- فیلتر و جستجو -->
                            <div class="row g-2 mb-3">
                                <div class="col-md-4">
                                    <select class="form-select" id="logTypeFilter">
                                        <option value="0">همه انواع لاگ</option>
                                        <option value="1">ویرایش پروژه</option>
                                        <option value="2">تغییر وضعیت پروژه</option>
                                        <option value="3">مراحل آماده سازی عکس</option>
                                        <option value="4">مراحل آماده سازی فیلم</option>
                                    </select>
                                </div>
                                <div class="col-md-4">
                                    <input type="text" class="form-control" id="logSearch" placeholder="جستجو در توضیحات لاگ...">
                                </div>
                            </div>

                            <!-- جدول لاگ‌ها -->
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>کاربر</th>
                                        <th>تاریخ و ساعت</th>
                                        <th>نوع</th>
                                        <th>توضیحات</th>
                                    </tr>
                                </thead>
                                <tbody id="table-log">
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- مدال افزودن/ویرایش عکس -->
    <div class="modal fade" id="modalAddPhoto" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered mw-450px">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ثبت / ویرایش عکس</h5>
                    <button class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">کد عکس *</label>
                            <input id="txt-photo-code" type="text" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات</label>
                            <textarea id="txt-photo-desc" class="form-control"></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">عکاس</label>
                            <select id="cmb-photographer" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <input hidden="hidden" type="file" id="photo_selector" accept="image/*" />
                            <button type="button" onclick="btnSelectPhotoClicked();" class="btn btn-info">انتخاب عکس</button>
                            <button id="btnDeletePhoto" hidden="hidden" type="button" onclick="btnDeletePhotoFileClicked();" class="btn btn-danger">حذف عکس</button>
                            <img id="preview_img" src="assets/img/placeholder.png" style="max-width: 200px; max-height: 200px" />
                            <p id="photo-info"></p>
                        </div>
                        <div class="text-center">
                            <button type="button" onclick="btnSubmitModalPhotoClicked(true)" class="btn btn-success mx-2">ذخیره و بازگشت</button>
                            <button type="button" id="btnModalPhotoSubmitAndNew" onclick="btnSubmitModalPhotoClicked(false)" class="btn btn-success mx-2">ذخیره و ثبت جدید</button>
                        </div>
                    </form>
                </div>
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
                            <label class="form-label">کد فیلم *</label>
                            <input id="txt-video-code" type="text" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات</label>
                            <textarea id="txt-video-desc" class="form-control"></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">فیلم بردار *</label>
                            <select id="cmb-videographer" class="form-select">
                            </select>
                        </div>
                        <div class="text-end">
                            <button type="button" onclick="btnSubmitModalVideoClicked()" class="btn btn-success">ذخیره</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade" id="modalAddBeneficiary" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered mw-450px">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ثبت / ویرایش ذی نفع</h5>
                    <button class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">ذی نفع *</label>
                            <select name="status" id="cmb-beneficiary" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">حق‌الزحمه</label>
                            <input id="txt-beneficiary-expense" type="text" onkeyup="TextFormatPrice(this)" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات تکمیلی</label>
                            <textarea id="txt-beneficiary-desc" class="form-control"></textarea>
                        </div>
                        <div class="text-end">
                            <button type="button" onclick="btnSubmitModalBeneficiaryClicked()" class="btn btn-success">ذخیره</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- مدال افزودن/ویرایش لوکیشن -->
    <div class="modal fade" id="modalAddLocation" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered mw-450px">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">ثبت / ویرایش لوکیشن</h5>
                    <button class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">لوکیشن *</label>
                            <select name="status" id="cmb-location" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">هزینه</label>
                            <input id="txt-location-expense" onkeyup="TextFormatPrice(this)" type="text" class="form-control">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات تکمیلی</label>
                            <textarea id="txt-location-desc" class="form-control"></textarea>
                        </div>
                        <div class="text-end">
                            <button type="button" onclick="btnSubmitModalLocationClicked()" class="btn btn-success">ذخیره</button>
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

    <%--مدال کنسل کردن نوبت ها--%>
    <div class="modal fade" id="modalCancel" tabindex="-1" aria-labelledby="modalCancelLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <form onsubmit="return validateCancelReason()">
                    <div class="modal-header">
                        <h5 class="modal-title" id="modalCancelLabel">علت کنسلی نوبت</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label for="cmb-cancel-reason" class="form-label">علت کنسلی</label>
                            <select id="cmb-cancel-reason" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label for="cancelReasonDesc" class="form-label">توضیحات (حداقل ۵ کلمه)</label>
                            <textarea class="form-control" id="cancelReasonDesc" rows="3" required></textarea>
                            <div class="text-danger mt-2 d-none" id="cancelError">لطفاً حداقل ۵ کلمه وارد کنید.</div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" onclick="btnCancelSecheduleClicked();" class="btn btn-danger">تأیید کنسلی</button>
                    </div>
                </form>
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
                    <textarea class="form-control form-control-sm" id="logText" rows="2" required></textarea>
                </div>
                <button type="submit" class="btn btn-sm btn-success">ثبت</button>
            </form>
        </div>
    </div>




    <div class="modal fade" id="modalAddSms" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 id="smsModalTitle" class="modal-title">ارسال پیامک به خانواده</h5>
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
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script>
        function sendRulesNotification() {
            $('#modalAddSms').modal('show');
            isRulesSms = true;
            $('#lbl_message_keyword').text(rulesNotifKeywords);
            $('#txtMessageText').val(rulesNotifText);
            $('#smsModalTitle').html('ارسال پیامک تأیید قوانین');
        }

        // Example function for checking approval
        function checkApproval() {
            const approvalStatus = confirm("آیا خانواده قوانین را تایید کرده‌اند؟");
            if (approvalStatus) {
                alert("تایید انجام شد!");
            } else {
                alert("تایید نشده است.");
            }
        }
    </script>
    <script>
        ////مربوط به قرارداد
        function toggleContractFields() {
            const isContractChecked = document.getElementById("contractCheckbox").checked;
            const contractFields = document.getElementById("contractFields");
            const contractDate = document.getElementById("contractDate");
            const contractImage = document.getElementById("contractImage");

            if (isContractChecked) {
                contractFields.style.display = 'block';
                contractDate.required = true;
                contractImage.required = true;
            } else {
                contractFields.style.display = 'none';
                contractDate.required = false;
                contractImage.required = false;
            }
        }


        function deleteUploadedImage() {
            const contractImage = document.getElementById("contractImage");
            contractImage.value = "";
            document.getElementById("btnDeleteImage").style.display = "none";
            document.getElementById("btnViewImage").style.display = "none";
            $('#contractImage').attr('oldFile', '');
        }
        function viewUploadedImage() {
            const contractImage = document.getElementById("contractImage");

            if (contractImage.files && contractImage.files[0]) {

                const fileURL = URL.createObjectURL(contractImage.files[0]);

                window.open(fileURL, "_blank");
            } else {
                let oldFile = $('#contractImage').attr('oldFile');
                if (oldFile) {
                    window.open(oldFile, "_blank");
                } else {
                    alert("لطفاً ابتدا یک فایل انتخاب کنید.");
                }
            }
        }
        function handleFileUpload() {
            const contractImage = document.getElementById("contractImage");
            const btnDeleteImage = document.getElementById("btnDeleteImage");
            const btnViewImage = document.getElementById("btnViewImage");

            $('#contractImage').attr('oldFile', '');

            if (contractImage.files && contractImage.files[0]) {
                btnDeleteImage.style.display = "inline-block";
                btnViewImage.style.display = "inline-block";
            } else {
                btnDeleteImage.style.display = "none";
                btnViewImage.style.display = "none";
            }
        }

        document.getElementById("contractImage").addEventListener("change", function () {
            const btnDeleteImage = document.getElementById("btnDeleteImage");
            if (this.files.length > 0) {
                btnDeleteImage.style.display = 'inline-block';
            } else {
                btnDeleteImage.style.display = 'none';
            }
        });
        ////مربوط به قرارداد
        //$(function () {
        //    $('#familySelect, #projectTypeSelect').on('change', function () {
        //        const fam = $('#familySelect option:selected').text();
        //        const typ = $('#projectTypeSelect option:selected').text();
        //        if (fam && typ) $('#projectTitle').val(`${fam} – ${typ}`);
        //    });

        $('#projectStatus').on('change', function () {
            if ($(this).val() === 'ناموفق') {
                $('#failureReasonSection').show();
                $('#failureReason').prop('required', true);
            } else {
                $('#failureReasonSection').hide();
                $('#failureReason').prop('required', false).val('');
            }
        });

        $('#projectForm').on('submit', function (e) {
            e.preventDefault();
            // ارسال داده‌ها از طریق AJAX و جلوگیری از ویرایش بعدی پس از اولین ثبت
        });
    </script>

    <script>
        let editingPhotoId = null;

        $('#photoForm').on('submit', function (e) {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(this));

            if (data.id) {
                // ویرایش عکس موجود
                $(`#photoList tr[data-id="${data.id}"]`).replaceWith(renderPhotoRow(data));
            } else {
                data.id = Date.now(); // تولید شناسه فرضی
                $('#photoList').append(renderPhotoRow(data));
            }

            $('#photoModal').modal('hide');
            this.reset();
        });

        function renderPhotoRow(data) {
            return `
    <tr data-id="${data.id}">
      <td>${data.code}</td>
      <td>${data.title}</td>
      <td>${data.description}</td>
      <td>${data.designer || '-'}</td>
      <td>${data.date || '-'}</td>
      <td>مدیر</td>
      <td>${data.folder || '-'}</td>
      <td>${data.status || '-'}</td>
      <td>
        <button class="btn btn-sm btn-light" onclick='editPhoto(${JSON.stringify(data)})'>ویرایش</button>
        <button class="btn btn-sm btn-danger" onclick='deletePhoto(${data.id})'>حذف</button>
      </td>
    </tr>
  `;
        }

        function editPhoto(data) {
            for (const key in data) {
                $(`#photoForm [name="${key}"]`).val(data[key]);
            }
            $('#photoModal').modal('show');
        }

        function deletePhoto(id) {
            $(`#photoList tr[data-id="${id}"]`).remove();
        }
    </script>

    <%--اسکریپت لاگ ها--%>
    <script>
        document.addEventListener('DOMContentLoaded', function () {
            const btn = document.getElementById('addLogPopoverBtn');
            const popover = document.getElementById('addLogPopover');

            btn.addEventListener('click', function (e) {
                const rect = btn.getBoundingClientRect();
                popover.style.top = rect.top - popover.offsetHeight - 10 + window.scrollY + 'px';
                popover.style.left = rect.left + window.scrollX + 'px';
                popover.style.display = popover.style.display === 'none' ? 'block' : 'none';
            });

            document.addEventListener('click', function (e) {
                if (!popover.contains(e.target) && e.target !== btn) {
                    popover.style.display = 'none';
                }
            });
        });

        function submitLog(e) {
            e.preventDefault();
            const stage = document.getElementById('logStage').value;
            const text = document.getElementById('logText').value.trim();

            if (text.length < 10) {
                alert('توضیحات باید حداقل ۱۰ حرف باشد.');
                return;
            }

            // TODO: ارسال به سرور یا اضافه‌کردن به جدول
            alert('لاگ با موفقیت ثبت شد!');
            document.getElementById('addLogPopover').style.display = 'none';
        }

        function fillProjectTitle() {
            if (projectId === '') {
                let family = $('#familySelect option:selected').text();
                let projectType = $('#projectTypeSelect option:selected').text();
                if (projectType && family) {
                    $('#projectTitle').val(family + ' - ' + projectType);
                }
            }
        }

        async function fillProjectTypesAsync() {
            await ajaxGet('/BasicData/ProjectTypes', function (items) {
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#projectTypeSelect').html(options);
                projectTypeSelectChanged();
            });
        }

        function projectTypeSelectChanged() {
            let projectType = $('#projectTypeSelect').val();
            if (projectType) {
                showCheckList();
            }
            fillProjectTitle();
        }
    </script>




    <%--global--%>
    <script>
        function getCacheKey(key) {
            return `p-${key}-p-${projectId}`;
        }
        function generateGUID() {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        }

        let isFormDirty = false;

        window.addEventListener('beforeunload', function (e) {
            if (isFormDirty) {
                const message = 'You have unsaved changes. Do you really want to leave this page?';
                e.preventDefault();
                e.returnValue = message;
                return message;
            }
        });
    </script>

    <%--top page--%>
    <script>
        async function fillFamiliesAsync() {
            await ajaxGet('/Family/GetAllFamilies', function (families) {
                const options = families.map(family =>
                    `<option value="${family.id}">${family.title}</option>`
                ).join('');
                $('#familySelect').html(options);
            });
        }
    </script>

    <%--check-list--%>
    <script>
        let checkList = [];
        function showCheckList() {
            let projectTypeId = $('#projectTypeSelect').val();
            $('#checklist-items').html('');
            checkList = [];
            $('#count-checklist').html('0');
            let query = `?ProjectTypeId=${projectTypeId}`;
            if (projectId !== '') {
                query += `&ProjectId=${projectId}`;
            }
            let route = '/Project/GetCheckList';

            ajaxGet(route + query, function (items) {

                checkList = [];
                for (var i = 0; i < items.length; i++) {
                    checkList.push(items[i]);
                }

                $('#count-checklist').html(items.length);
                let html = items.map(item =>
                    `                                    
                       <tr data-status="done">
                           <td>${item.title}</td>
                           <td class="status-text">${item.isDone == null ? '-' : item.isDone == true ? '✅ انجام شد' : '× انجام نشد'}</td>
                           <td>${item.isDone == true ? item.doneBy : '-'}</td>
                           <td>${item.isDone == true ? convertEnglishToPersianNumbers(item.doneTime) : '-'}</td>
                       </tr>
                    `
                ).join('');

                $('#checklist-items').html(html);


            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }
    </script>

    <%--videos--%>
    <script>
        let videoEdittingId = '';
        var videos = [];//id,desc,code,videographer
        function btnOpenModalVideoClicked(localId) {
            let selectedvideographer = '';
            if (localId) {
                videoEdittingId = localId;
                $('#modalAddVideo').modal('show');
                const index = videos.findIndex(x => x.localId === localId);
                const selectedItem = videos[index];
                $('#txt-video-code').val(selectedItem.code);
                $('#txt-video-desc').val(selectedItem.desc);
                selectedvideographer = selectedItem.worker.id;
            } else {
                videoEdittingId = '';
                $('#txt-video-code').val('');
                $('#txt-video-desc').val('');
            }

            ajaxGet('/User/GetAllVideographers', function (items) {
                let options = items.map(item =>
                    `<option ${(selectedvideographer && selectedvideographer === item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-videographer').html(options);
            });
        }
        function btnSubmitModalVideoClicked() {
            let code = $('#txt-video-code').val();
            if (!code) {
                toastr.warning('لطفاً کد فیلم را وارد کنید!', 'کد فیلم');
                return;
            }
            let videographerId = $('#cmb-videographer').val();
            if (!videographerId) {
                toastr.warning('انتخاب فیلم بردار اجباری است!', 'فیلم بردار');
                return;
            }
            let localId = generateGUID();
            let videographerTitle = $('#cmb-videographer option:selected').text();
            let desc = $('#txt-video-desc').val();

            if (videoEdittingId) {
                const index = videos.findIndex(x => x.localId === videoEdittingId);
                videos[index].worker = { id: videographerId, title: videographerTitle };
                videos[index].code = code;
                videos[index].desc = desc;

            } else {
                videos.push({
                    id: null,
                    localId: localId,
                    worker: { id: videographerId, title: videographerTitle },
                    code: code,
                    desc: desc
                });
            }


            isFormDirty = true;
            $('#modalAddVideo').modal('hide');
            showVideos();
        }
        function showVideos() {
            let html = '';
            $('#table-videos').html(html);
            html = videos.map(item =>
                `
                            <tr>
                                <td>${item.code}</td>
                                <td>
                                     <div style="position: relative;">
                                        <button class="btn-popup" title="توضیحات" onclick="togglePopup()">
                                             <i class="fas fa-info-circle"></i>
                                         </button>
                                         <div class="popup-box" id="popup">
                                             <p>
                                                 ${item.desc}
                                             </p>
                                         </div>
                                     </div>
                                </td>
                                <td>${item.worker.title}</td>
                                <td>-</td>
                                <td>-</td>
                                <td>-</td>
                                <td><span class="badge bg-success">تدوین انجام شده</span> <span class="badge bg-danger">در انتظار تدوین</span></td>
                                <td>
                                    <button onclick='btnOpenModalVideoClicked("${item.localId}")' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                                    <button onclick='btnDeleteVideoClicked("${item.localId}")' class="btn btn-sm btn-outline-danger">حذف</button>
                                </td>
                            </tr>
                    `
            ).join('');

            $('#table-videos').html(html);
            $('#count-videos').html(videos.length);
            setPopoverConfig();
        }
        function btnDeleteVideoClicked(localId) {
            if (confirm('از حذف فیلم اطمینان دارید ؟')) {
                const index = videos.findIndex(x => x.localId === localId);
                if (index !== -1) {
                    videos.splice(index, 1);
                }

                isFormDirty = true;
                showVideos();
            }
        }
        async function fillEditorsAsync() {
            const defaultOption = '<option value="">انتخاب تدوینگر</option>';
            await ajaxGet('/User/GetAllEditors', function (items) {
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-editor').html(defaultOption + options);
            });
        }
    </script>



    <%--beneficiaries--%>
    <script>
        let beneficiaryEdittingId = '';
        var beneficiaries = [];//id,desc,expense,beneficiary
        function btnOpenModalBeneficiaryClicked(localId) {
            let selectedBeneficiary = '';
            if (localId) {
                beneficiaryEdittingId = localId;
                $('#modalAddBeneficiary').modal('show');
                const index = beneficiaries.findIndex(x => x.localId === localId);
                const selectedItem = beneficiaries[index];
                $('#txt-beneficiary-expense').val(selectedItem.expense);
                $('#txt-beneficiary-desc').val(selectedItem.desc);
                selectedBeneficiary = selectedItem.beneficiary.id;
            } else {
                beneficiaryEdittingId = '';
                $('#txt-beneficiary-expense').val('');
                $('#txt-beneficiary-desc').val('');
            }

            ajaxGet('/User/GetBeneficiaries', function (items) {

                var filtered = items.filter(item =>
                    !beneficiaries.some(b => b.beneficiary.id == item.id)
                );

                if (beneficiaryEdittingId) {
                    let beneficiary = beneficiaries.find(x => x.localId == beneficiaryEdittingId);

                    let edittingBeneficiary = items
                        .filter(x => x.id == beneficiary.beneficiary.id);

                    filtered.push(edittingBeneficiary[0]);
                }


                let options = filtered.map(item =>
                    `<option ${(selectedBeneficiary && selectedBeneficiary == item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-beneficiary').html(options);
            });
        }
        function btnSubmitModalBeneficiaryClicked() {
            let beneficiaryId = $('#cmb-beneficiary').val();
            if (!beneficiaryId) {
                toastr.warning('لطفاً ابتدا لوکیشن را انتخاب کنید', 'لوکیشن')
                return;
            }
            let localId = generateGUID();
            let beneficiaryTitle = $('#cmb-beneficiary option:selected').text();
            let expense = parseFloat($('#txt-beneficiary-expense').val().replace(/[\s,]/g, '') || '0');
            let desc = $('#txt-beneficiary-desc').val();
            if (beneficiaryEdittingId) {
                const index = beneficiaries.findIndex(x => x.localId === beneficiaryEdittingId);
                beneficiaries[index].beneficiary = { id: beneficiaryId, title: beneficiaryTitle };
                beneficiaries[index].expense = expense;
                beneficiaries[index].desc = desc;

            } else {
                beneficiaries.push({
                    id: null,
                    localId: localId,
                    beneficiary: { id: beneficiaryId, title: beneficiaryTitle },
                    expense: expense,
                    desc: desc
                });
            }
            isFormDirty = true;
            $('#modalAddBeneficiary').modal('hide');
            showBeneficiaries();
        }
        function showBeneficiaries() {
            let html = '';
            $('#table-beneficiaries').html(html);
            html = beneficiaries.map(item =>
                `
                                     <tr>
                                        <td>${item.beneficiary.title}</td>
                                        <td>${PersianCurrencyFormatted(item.expense)}</td>
                                        <td>${item.desc}</td>
                                        <td>-</td>
                                        <td>-</td>
                                        <td>
                                            <button onclick='btnOpenModalBeneficiaryClicked("${item.localId}")' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                                            <button onclick='btnDeleteBeneficiaryClicked("${item.localId}")' class="btn btn-sm btn-outline-danger">حذف</button>
                                        </td>
                                    </tr>
                    `
            ).join('');

            $('#table-beneficiaries').html(html);
            $('#count-beneficiaries').html(beneficiaries.length);
        }
        function btnDeleteBeneficiaryClicked(localId) {
            if (confirm('از حذف لوکیشن اطمینان دارید ؟')) {
                const index = beneficiaries.findIndex(x => x.localId === localId);
                if (index !== -1) {
                    beneficiaries.splice(index, 1);
                }

                isFormDirty = true;
                showBeneficiaries();
            }
        }
    </script>

    <%--locations--%>
    <script>
        let locationEdittingId = '';
        var locations = [];//id,desc,expense,location
        function btnOpenModalLocationClicked(localId) {
            let selectedLocation = '';
            if (localId) {
                locationEdittingId = localId;
                $('#modalAddLocation').modal('show');
                const index = locations.findIndex(x => x.localId === localId);
                const selectedItem = locations[index];
                $('#txt-location-expense').val(selectedItem.expense);
                $('#txt-location-desc').val(selectedItem.desc);
                selectedLocation = selectedItem.location.id;
            } else {
                locationEdittingId = '';
                $('#txt-location-expense').val('');
                $('#txt-location-desc').val('');
            }

            ajaxGet('/BasicData/Locations', function (items) {

                var filtered = items.filter(item =>
                    !locations.some(b => b.location.id == item.id)
                );

                if (locationEdittingId) {
                    let location = locations.find(x => x.localId == locationEdittingId);

                    let edittingLocation = items
                        .filter(x => x.id == location.location.id);

                    filtered.push(edittingLocation[0]);
                }

                let options = filtered.map(item =>
                    `<option ${(selectedLocation && selectedLocation == item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-location').html(options);
            });
        }
        function btnSubmitModalLocationClicked() {
            let locationId = $('#cmb-location').val();
            if (!locationId) {
                toastr.warning('لطفاً ابتدا لوکیشن را انتخاب کنید', 'لوکیشن')
                return;
            }
            let localId = generateGUID();
            let locationTitle = $('#cmb-location option:selected').text();
            let expense = parseFloat($('#txt-location-expense').val().replace(/[\s,]/g, '') || '0');
            let desc = $('#txt-location-desc').val();
            if (locationEdittingId) {
                const index = locations.findIndex(x => x.localId === locationEdittingId);
                locations[index].location = { id: locationId, title: locationTitle };
                locations[index].expense = expense;
                locations[index].desc = desc;

            } else {
                locations.push({
                    id: null,
                    localId: localId,
                    location: { id: locationId, title: locationTitle },
                    expense: expense,
                    desc: desc
                });
            }
            isFormDirty = true;
            $('#modalAddLocation').modal('hide');
            showLocations();
        }
        function showLocations() {
            let html = '';
            $('#table-locations').html(html);
            html = locations.map(item =>
                `
                                     <tr>
                                        <td>${item.location.title}</td>
                                        <td>${PersianCurrencyFormatted(item.expense)}</td>
                                        <td>${item.desc}</td>
                                        <td>-</td>
                                        <td>-</td>
                                        <td>
                                            <button onclick='btnOpenModalLocationClicked("${item.localId}")' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                                            <button onclick='btnDeleteLocationClicked("${item.localId}")' class="btn btn-sm btn-outline-danger">حذف</button>
                                        </td>
                                    </tr>
                    `
            ).join('');

            $('#table-locations').html(html);
            $('#count-locations').html(locations.length);
        }
        function btnDeleteLocationClicked(localId) {
            if (confirm('از حذف لوکیشن اطمینان دارید ؟')) {
                const index = locations.findIndex(x => x.localId === localId);
                if (index !== -1) {
                    locations.splice(index, 1);
                }

                isFormDirty = true;
                showLocations();
            }
        }
    </script>

    <%--materials--%>
    <script>
        let materialEdittingId = '';
        var materials = [];//id,desc,expense,material
        function btnOpenModalMaterialClicked(localId) {
            let selectedMaterial = '';
            if (localId) {
                materialEdittingId = localId;
                $('#modalAddMaterial').modal('show');
                const index = materials.findIndex(x => x.localId === localId);
                const selectedItem = materials[index];
                $('#txt-material-expense').val(selectedItem.expense);
                $('#txt-material-desc').val(selectedItem.desc);
                selectedMaterial = selectedItem.material.id;
            } else {
                materialEdittingId = '';
                $('#txt-material-expense').val('');
                $('#txt-material-desc').val('');
            }

            ajaxGet('/BasicData/ProjectMaterials', function (items) {

                var filtered = items.filter(item =>
                    !materials.some(b => b.material.id == item.id)
                );

                if (materialEdittingId) {
                    let material = materials.find(x => x.localId == materialEdittingId);

                    let edittingMaterial = items
                        .filter(x => x.id == material.material.id);

                    filtered.push(edittingMaterial[0]);
                }

                let options = filtered.map(item =>
                    `<option ${(selectedMaterial && selectedMaterial == item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-material').html(options);
            });
        }
        function btnSubmitModalMaterialClicked() {
            let materialId = $('#cmb-material').val();
            if (!materialId) {
                toastr.warning('لطفاً ابتدا تجهیزات را انتخاب کنید', 'تجهیزات')
                return;
            }
            let localId = generateGUID();
            let materialTitle = $('#cmb-material option:selected').text();
            let expense = parseFloat($('#txt-material-expense').val().replace(/[\s,]/g, '') || '0');
            let desc = $('#txt-material-desc').val();
            if (materialEdittingId) {
                const index = materials.findIndex(x => x.localId === materialEdittingId);
                materials[index].material = { id: materialId, title: materialTitle };
                materials[index].expense = expense;
                materials[index].desc = desc;

            } else {
                materials.push({
                    id: null,
                    localId: localId,
                    material: { id: materialId, title: materialTitle },
                    expense: expense,
                    desc: desc
                });
            }

            isFormDirty = true;
            $('#modalAddMaterial').modal('hide');
            showMaterials();
        }
        function showMaterials() {
            let html = '';
            $('#table-materials').html(html);
            html = materials.map(item =>
                `
                          <tr>
                              <td>${item.material.title}</td>
                              <td>${PersianCurrencyFormatted(item.expense)}</td>
                              <td>${item.desc}</td>
                              <td>-</td>
                              <td>-</td>
                              <td>
                                  <button onclick='btnOpenModalMaterialClicked("${item.localId}")' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                                  <button onclick='btnDeleteMaterialClicked("${item.localId}")' class="btn btn-sm btn-outline-danger">حذف</button>
                              </td>
                          </tr>
                    `
            ).join('');

            $('#table-materials').html(html);
            $('#count-materials').html(materials.length);
        }
        function btnDeleteMaterialClicked(localId) {
            if (confirm('از حذف تجهیزات اطمینان دارید ؟')) {
                const index = materials.findIndex(x => x.localId === localId);
                if (index !== -1) {
                    materials.splice(index, 1);
                }

                isFormDirty = true;
                showMaterials();
            }
        }
    </script>

    <%--invoices--%>
    <script>

        async function showInvoicesAsync() {
            $('#table-invoice').html('');
            $('#count-invoices').html('0');

            if (!projectId) {
                return;
            }

            const route = `/Invoice/InvoicesOfProject`;
            let query = `?projectId=${projectId}`;

            $('#col-sum-price').html(`مجموع فاکتور (${currency})`);

            await ajaxGet(route + query, function (items) {
                $('#count-invoices').html(items.length);
                let html = items.map(generateInvoiceRow).join('');
                $('#table-invoice').html(html);
            });
        }
        function generateInvoiceRow(item) {

            const actionButtons =
                `
                     <button onclick="btnEditInvoiceClicked('${item.id}');" class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                     <button onclick="btnDeleteInvoiceClicked('${item.id}');" class="btn btn-sm btn-outline-danger">حذف</button>
                `;

            return `
                    <tr>
                        <td>${convertEnglishToPersianNumbers(item.date)}</td>
                        <td>${item.code}</td>
                        <td>${PersianCurrencyFormatted(item.price)}</td>
                        <td>${item.tax}</td>
                        <td>${item.discount}</td>
                        <td>${item.creator}</td>
                        <td>${convertEnglishToPersianNumbers(item.creationDateTime)}</td>
                        <td>
                            ${actionButtons}
                        </td>
                    </tr>
                `;
        }

        function btnAddInvoiceClicked() {
            if (!projectId) {
                toastr.warning('لطفاً ابتدا پروژه را ثبت کنید', 'پروژه');
                return;
            }
            window.open("AddEditFactor.aspx?projectId=" + projectId, '_blank');
        }
        function btnEditInvoiceClicked(id) {
            window.open(`AddEditFactor.aspx?id=${id}&projectId=${projectId}`, '_blank');
        }
        function btnDeleteInvoiceClicked(id) {
            const userResponse = confirm("آیا از حذف فاکتور مطمئن هستید؟");
            if (userResponse) {
                let query = `?id=${id}`;
                ajaxDelete('/Invoice/Delete' + query, function (res) {
                    if (res.success) {
                        toastr.success("فاکتور حذف شد", "موفق");
                        showInvoicesAsync();
                    }
                    else {
                        ShowError(res.message);
                    }
                }, function (err) {
                    console.log(err);
                    alert("error");
                });
            }
        }

    </script>

    <%--payments--%>
    <script>

        async function showPaymentsAsync() {
            $('#table-payment').html('');
            $('#count-payments').html('0');

            if (!projectId) {
                return;
            }

            const route = `/Pay/PaymentsOfProject`;
            let query = `?projectId=${projectId}`;

            $('#col-pay-price').html(`مبلغ پرداختی (${currency})`);

            await ajaxGet(route + query, function (items) {
                $('#count-payments').html(items.length);
                let html = items.map(generatePaymentRow).join('');
                $('#table-payment').html(html);
            });
        }
        function generatePaymentRow(item) {

            return `
                   <tr>
                       <td>${PersianCurrencyFormatted(item.price)}</td>
                       <td>${item.bank}</td>
                       <td>${item.payType}</td>
                       <td>${item.trackingCode}</td>
                       <td>${convertEnglishToPersianNumbers(item.dateTime)}</td>
                       <td>${item.creator}</td>
                   </tr>
                `;
        }

    </script>


    <%--sms--%>
    <script>
        let isRulesSms = false;
        function btnSendProjectSmsClicked() {
            isRulesSms = false;
            $('#lbl_message_keyword').text('{{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}}');
            $('#txtMessageText').val('');
            $('#smsModalTitle').html('ارسال پیامک به خانواده');
        }


        function btnSendMessageClicked(button) {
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
            let projectIds = [];
            projectIds.push(projectId);
            let projectSendMessageCommand =
            {
                projectIds: projectIds,
                projectStatusId: 0,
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

            let route = '';

            if (isRulesSms)
                route = '/Project/SendRulesSms';
            else
                route = '/Project/SendSms';

            ajaxPost(route, projectSendMessageCommand, function (res) {
                showSmsAsync();
                let success = false;
                if (res.success) {
                    let errors = res.data;
                    if (errors.length === 0) {
                        $('#modalAddSms').modal('hide');
                        toastr.success("پیام ها با موفقیت ارسال شدند");
                        success = true;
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
                if (isRulesSms) {
                    if (success) {
                        setTimeout(function () {
                            window.location.reload();
                        }, 1001);
                    }

                }
            }, function (err) {
                ajaxCallErrorLog(err);
                setEnable();
            });
        }

        async function showSmsAsync() {
            $('#table-sms').html('');
            $('#count-sms').html('0');

            if (!projectId) {
                return;
            }
            //در دست طراحی
            const route = `/Notification/GetNotifications`;
            let query = `?pageIndex=${0}&pageSize=${110}&projectId=${projectId}`;

            await ajaxGet(route + query, function (res) {
                let items = res.items;
                $('#count-sms').html(items.length);
                let html = items.map(generateSmsRow).join('');
                $('#table-sms').html(html);
                setPopoverConfig();
            });
        }

        function generateSmsRow(item) {
            return `
                  <tr>
                      <td>${item.mobile}</td>
                      <td>${convertEnglishToPersianNumbers(item.creationDateTime)}</td>
                      <td>${item.creator}</td>
                      <td>${item.statusText}</td>
                      <td>
                        <div style="position: relative;">
                           <button class="btn-popup" title="توضیحات" onclick="togglePopup()">
                                <i class="fas fa-info-circle"></i>
                            </button>
                            <div class="popup-box" id="popup">
                                <p>
                                    ${item.text}
                                </p>
                            </div>
                        </div>
                      </td>
                  </tr>
                `;
        }
    </script>

    <%--logs--%>
    <script>

        async function showLogsAsync() {
            $('#table-log').html('');
            $('#count-logs').html('0');

            if (!projectId) {
                return;
            }

            let logType = $('#logTypeFilter').val();
            let logSearch = $('#logSearch').val();
            const route = `/Project/GetLogs`;
            let query = `?projectId=${projectId}&pageIndex=0&pageSize=1001&searchText=${logSearch}`;

            if (logType !== '0') {
                query += `&logType=${logType}`;
            }

            await ajaxGet(route + query, function (res) {
                let items = res.items;
                $('#count-logs').html(items.length);
                let html = items.map(generateLogRow).join('');
                $('#table-log').html(html);
                setPopoverConfig();
            });
        }
        function setPopoverConfig() {
            document.querySelectorAll('.log-popover').forEach(el => {
                const raw = el.dataset.log || '';
                const encoded = raw
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/\n/g, '<br>');

                new bootstrap.Popover(el, {
                    html: true,
                    content: encoded,
                    trigger: 'focus',
                    placement: 'top',
                    title: 'جزئیات'
                });
            });
        }
        function generateLogRow(item) {
            return `
                  <tr>
                      <td>${item.creator}</td>
                      <td>${convertEnglishToPersianNumbers(item.dateTime)}</td>
                      <td>${item.type}</td>
                      <td>
                        <div style="position: relative;">
                           <button class="btn-popup" title="توضیحات" onclick="togglePopup()">
                                <i class="fas fa-info-circle"></i>
                            </button>
                            <div class="popup-box" id="popup">
                                <p>
                                    ${item.text}
                                </p>
                            </div>
                        </div>
                       
                      </td>
                  </tr>
                `;
        }

    </script>

    <%--schedules--%>
    <script>

        async function btnCancelSecheduleClicked() {
            let ok = await cancelSecheduleAsync();
            if (ok) {
                await showSchedulesAsync();
            }
        }

        async function btnUndoCancelScheduleClicked(id) {
            let ok = await undoCancelScheduleAsync(id);
            if (ok) {
                await showSchedulesAsync();
            }
        }



    </script>

    <script>
        function btnSubmitClicked(button) {

            let familyId = $('#familySelect').val();
            if (!familyId) {
                toastr.warning('لطفاً خانواده را انتخاب کنید', 'خانواده');
                return;
            }

            let projectTypeId = $('#projectTypeSelect').val();
            if (!projectTypeId) {
                toastr.warning('لطفاً نوع پروژه را انتخاب کنید', 'نوع پروژه');
                return;
            }

            let projectTitle = $('#projectTitle').val();
            if (!projectTitle) {
                toastr.warning('لطفاً عنوان پروژه را وارد کنید', 'عنوان پروژه');
                return;
            }

            let startDate = $('#startDate').val();
            if (!startDate) {
                toastr.warning('لطفاً تاریخ شروع را وارد کنید', 'تاریخ شروع');
                return;
            }

            let endDate = $('#endDate').val();

            let isForce = $('#urgentCheckbox').is(':checked');

            let designerId = $('#cmb-designer').val() || null;
            let photoBaseDir = $('#photoBaseDir').val();

            let editorId = $('#cmb-editor').val() || null;
            let videoBaseDir = $('#videoBaseDir').val();

            let photosForSubmit = [];
            photos.forEach(x => {
                photosForSubmit.push({
                    id: x.id,
                    worker: x.worker,
                    code: x.code,
                    desc: x.desc,
                    needUpload: x.needUpload,
                    fileId: x.fileId
                });
            });

            let hasContract = $('#contractCheckbox').is(':checked');
            let contractDate = null;
            if (hasContract) {
                contractDate = $('#contractDate').val();
            }

            let btn = $(button);
            let defaultText = btn.html();
            function setDisable(waitText) {
                btn.attr('disabled', 'disabed');
                btn.html(waitText);
            }
            function setEnable() {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }

            let submitAction = function (contractUrl) {
                let createProjectCommand = {
                    id: projectId || null,
                    familyId,
                    projectTypeId,
                    projectTitle,
                    scheduleId: scheduleId || null,
                    isForce,
                    startDate,
                    endDate,
                    designerId,
                    photoBaseDir,
                    editorId,
                    videoBaseDir,
                    photos: photosForSubmit,
                    videos,
                    materials,
                    locations,
                    checkList,
                    beneficiaries,
                    hasContract: hasContract,
                    contractDate: contractDate,
                    contractUrl: contractUrl
                };
                let isInsert = true;
                let method = 'POST';
                let route = '/Project/Create';
                if (projectId != '') {
                    method = 'PUT';
                    route = '/Project/Update';
                    isInsert = false;
                }

                setDisable('لطفاً منتظر بمانید ...');
                ajaxAuthCall(method, route, createProjectCommand, async function (res) {
                    setEnable();

                    if (!res.success) {
                        ShowError(res.message);
                        return;
                    }

                    let localProjectId = res.data;

                    let hasPhoto = photos.some(x => x.needUpload === true);
                    try {
                        if (hasPhoto) {
                            setDisable('درحال آپلود تصاویر...');
                        }

                        for (var i = 0; i < photos.length; i++) {
                            let photo = photos[i];
                            if (!photo.needUpload) {
                                continue;
                            }
                            let uploadRes = await uploadFileAsync(localProjectId, photo);
                            if (!uploadRes.success) {
                                setEnable();
                                return;
                            }
                        }

                    } catch (e) {
                        console.log(e);
                        toastr.error('خطا در آپلود تصاویر.');
                        setEnable();
                        return;
                    }

                    if (hasPhoto) {
                        method = 'PATCH';
                        route = `/Project/SetProjectSubmitStatus?id=${localProjectId}`;
                        let finalRes = await ajaxAuthCall(method, route, {});
                        if (!finalRes.success) {
                            toastr.error(finalRes.message);
                            setEnable();
                            return;

                        }
                    }

                    projectId = localProjectId;

                    setTimeout(setEnable, 1001);

                    isFormDirty = false;
                    toastr.success('ثبت اطلاعات با موفقیت انجام شد', "موفق");
                    if (isInsert) {
                        location.href = 'AddEditProject.aspx?id=' + projectId;
                    }
                    else {
                        location.href = 'ManageProject.aspx';
                    }
                }, function (err) {
                    setEnable();
                    ajaxCallErrorLog(err);
                });
            };


            if (hasContract) {

                let oldContractFile = $('#contractImage').attr('oldFile');
                if (oldContractFile) {
                    submitAction(oldContractFile);
                    return;
                }

                const contractImage = document.getElementById("contractImage");
                if (contractImage.files && contractImage.files[0]) {

                    let file = contractImage.files[0];
                    if (file == null) {
                        alert('فایلی برای آپلود یافت نشد!');
                        return;
                    }
                    setDisable('درحال آپلود فایل قرارداد ...');
                    let formData = new FormData();
                    formData.append("file", file);
                    formData.append("isContract", "1");

                    $.ajax({
                        type: 'post',
                        url: '/handler.ashx',
                        data: formData,
                        contentType: false,
                        processData: false,
                        cache: false,
                        success: function (res) {
                            if (res.success) {
                                submitAction(res.relativeUrl);
                            } else {
                                setEnable();
                                toastr.error(res.message);
                            }
                        },
                        xhr: function () {
                            var myXhr = $.ajaxSettings.xhr();
                            if (myXhr.upload) {
                                //myXhr.upload.addEventListener('progress', function (e) {
                                //    if (e.lengthComputable) {
                                //        var max = e.total;
                                //        var current = e.loaded;
                                //        var Percentage = (current * 100) / max;
                                //        loaderUpdate(Percentage.toFixed(0), loaderId);
                                //        if (Percentage >= 100) {
                                //            hideLoader($(voiceBtn).closest(conTag).find('.voice'), loaderId);
                                //        }
                                //    }
                                //}, false);
                            }
                            return myXhr;
                        },
                        error: function (err) {
                            setEnable();
                            console.warn('هنگام آپلود خطایی رخ داد');
                        }
                    });
                    return;
                }
            }

            submitAction(null);
        }
    </script>




    <%--photos--%>
    <script>
        let photoEdittingId = '';
        var photos = [];//id,desc,code,worker
        function btnOpenModalPhotoClicked(localId) {
            let selectedPhotographer = '';
            if (localId) {
                $('#btnModalPhotoSubmitAndNew').hide();
                photoEdittingId = localId;
                $('#modalAddPhoto').modal('show');
                const index = photos.findIndex(x => x.localId === localId);
                const selectedItem = photos[index];
                $('#txt-photo-code').val(selectedItem.code);
                $('#txt-photo-desc').val(selectedItem.desc);
                selectedPhotographer = selectedItem.worker.id;
                if (selectedItem.photo == null && !selectedItem.url) {
                    $('#photo_selector').attr('oldFile', '');
                    $('#photo_selector').val('');
                    $('#preview_img').attr('src', 'assets/img/placeholder.png');
                    $('#photo-info').text('');
                    $('#btnDeletePhoto').attr('hidden', 'hidden');
                } else {
                    if (selectedItem.url) {
                        $('#photo_selector').attr('oldFile', selectedItem.url);
                        $('#preview_img').attr('src', selectedItem.url);
                    } else {
                        $('#photo_selector').attr('oldFile', '');

                        const reader = new FileReader();
                        reader.onload = function (e) {
                            $('#preview_img').attr('src', e.target.result);
                        };
                        reader.readAsDataURL(selectedItem.photo);
                    }


                    $('#btnDeletePhoto').removeAttr('hidden');
                    $('#photo-info').text(selectedItem.photoName);
                }

            } else {
                $('#btnModalPhotoSubmitAndNew').show();
                photoEdittingId = '';
                $('#txt-photo-code').val('');
                $('#txt-photo-desc').val('');

                $('#photo_selector').attr('oldFile', '');
                $('#photo_selector').val('');

                $('#preview_img').attr('src', 'assets/img/placeholder.png');
                $('#photo-info').text('');
                $('#btnDeletePhoto').attr('hidden', 'hidden');
            }

            ajaxGet('/User/GetAllPhotographers', function (items) {
                let options = items.map(item =>
                    `<option ${(selectedPhotographer && selectedPhotographer === item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-photographer').html(options);
            });
        }
        function btnSubmitModalPhotoClicked(closeAfterInsert) {

            let code = $('#txt-photo-code').val();
            if (!code) {
                toastr.warning('لطفاً کد عکس را وارد کنید!', 'کد عکس');
                return;
            }
            let photographerId = $('#cmb-photographer').val();
            if (!photographerId) {
                photographerId = null;
            }
            let localId = generateGUID();
            let photographerTitle = $('#cmb-photographer option:selected').text();
            let desc = $('#txt-photo-desc').val();
            let photoName = $('#photo-info').html();
            let photoId = $('#photo-info').attr('photo-id');
            let currentPhotoFile = null;
            if (photoEdittingId) {
                const index = photos.findIndex(x => x.localId === photoEdittingId);
                if (photographerId == null) {
                    photos[index].worker = null;
                } else {
                    photos[index].worker = { id: photographerId, title: photographerTitle };
                }
                photos[index].code = code;
                photos[index].desc = desc;

                let oldFile = $('#photo_selector').attr('oldFile');

                if (photos[index].url && !oldFile) {
                    photos[index].fileId = null;
                    photos[index].url = null;
                }

                const currentPhoto = document.getElementById("photo_selector");
                if (currentPhoto.files && currentPhoto.files[0]) {

                    if (!oldFile) {
                        currentPhotoFile = currentPhoto.files[0];
                        photos[index].photo = currentPhotoFile;
                        photos[index].photoName = photoName;
                        photos[index].needUpload = true;
                        photos[index].fileId = null;
                        photos[index].url = null;
                    }
                }
                $('#modalAddPhoto').modal('hide');

            } else {
                const currentPhoto = document.getElementById("photo_selector");
                if (currentPhoto.files && currentPhoto.files[0]) {
                    currentPhotoFile = currentPhoto.files[0];
                }
                photos.push({
                    id: null,
                    localId: localId,
                    worker: photographerId == null ? null : { id: photographerId, title: photographerTitle },
                    code: code,
                    desc: desc,
                    photo: currentPhotoFile,
                    photoName: photoName,
                    needUpload: currentPhotoFile != null,
                    fileId: null,
                    url: null
                });

                if (closeAfterInsert) {
                    $('#modalAddPhoto').modal('hide');
                } else {
                    $('#txt-photo-code').val('');
                    $('#txt-photo-desc').val('');

                    $('#photo_selector').attr('oldFile', '');
                    $('#photo_selector').val('');

                    $('#preview_img').attr('src', 'assets/img/placeholder.png');
                    $('#photo-info').text('');
                    $('#btnDeletePhoto').attr('hidden', 'hidden');

                    toastr.success('ثبت موقت انجام شد', 'ثبت موقت');
                }
            }

            isFormDirty = true;
            showPhotos();
        }
        function showPhotos() {
            let html = '';
            $('#table-photos').html(html);

            html = photos.map(item =>
                `
                            <tr>
                                <td>${item.code}</td>
                                <td>
                                    <div style="position: relative;">
                                       <button class="btn-popup" title="توضیحات" onclick="togglePopup()">
                                            <i class="fas fa-info-circle"></i>
                                        </button>
                                        <div class="popup-box" id="popup">
                                            <p>
                                                ${item.desc}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td>${(item.worker ? item.worker.title : '-')}</td>
                                <td>-</td>
                                <td>-</td>
                                <td>-</td>
                                <td><span class="badge bg-success">طراحی انجام شده</span> <span class="badge bg-danger">در انتظار طراحی</span></td>
                                <td>
                                    <button onclick='btnOpenModalPhotoClicked("${item.localId}")' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
                                    <button onclick='btnDeletePhotoClicked("${item.localId}")' class="btn btn-sm btn-outline-danger">حذف</button>
                                </td>
                            </tr>
                    `
            ).join('');

            $('#table-photos').html(html);
            $('#count-photos').html(photos.length);

            setPopoverConfig();
        }
        function btnDeletePhotoClicked(localId) {
            if (confirm('از حذف عکس اطمینان دارید ؟')) {
                const index = photos.findIndex(x => x.localId === localId);
                if (index !== -1) {
                    photos.splice(index, 1);
                }

                isFormDirty = true;
                showPhotos();
            }
        }
        async function fillDesignersAsync() {
            await ajaxGet('/User/GetAllDesigners', function (items) {
                const defaultOption = '<option value="">انتخاب طراح</option>';
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-designer').html(defaultOption + options);
            });
        }
    </script>

    <script>
        function btnMultiPhotoAdd() {
            $('#folderPicker').trigger('click');
        }
        document.getElementById("folderPicker").addEventListener("change", function (event) {
            const files = event.target.files;
            const imageNames = [];

            for (const file of files) {
                // Only process images
                if (file.type.startsWith("image/")) {
                    // Get name without extension
                    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
                    let localId = generateGUID();
                    photos.push({
                        id: null,
                        localId: localId,
                        worker: null,
                        code: nameWithoutExt,
                        desc: '',
                        photo: null,
                        photoName: nameWithoutExt,
                        needUpload: false,
                        fileId: null,
                        url: null
                    });
                    if (!isFormDirty)
                        isFormDirty = true;
                }
            }

            showPhotos();
        });

    </script>
    <%--photos-upload--%>
    <script>

        function onPhotoSelectorChanged() {
            $('#photo_selector').attr('oldFile', '');

            $('#preview_img').attr('src', 'assets/img/placeholder.png');
            $('#photo-info').text('');
            $('#photo-info').attr('photo-id', '');
            var fileName = $(this)[0].files[0]?.name || '';
            if (!fileName) {
                alert('فایلی انتخاب نشده است');
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                $('#preview_img').attr('src', e.target.result);
            };
            reader.readAsDataURL($(this)[0].files[0]);


            $('#photo-info').text(fileName);
            $('#photo-info').attr('photo-id', generateGUID());
            $('#btnDeletePhoto').removeAttr('hidden', 'hidden');
        }


        function btnSelectPhotoClicked() {
            $('#photo_selector').trigger('click');
        }

        function btnDeletePhotoFileClicked() {
            const currentPhoto = document.getElementById("photo_selector");
            currentPhoto.value = '';
            $('#photo_selector').attr('oldFile', '');

            $('#preview_img').attr('src', 'assets/img/placeholder.png');
            $('#photo-info').text('');
            $('#photo-info').attr('photo-id', '');
            $('#btnDeletePhoto').attr('hidden', 'hidden');
        }


        function uploadFileAsync(projectId, photo) {

            let formData = new FormData();
            formData.append("file", photo.photo);
            if (photo.worker != null) {
                formData.append("workerId", photo.worker.id);
            }
            formData.append("code", photo.code);
            formData.append("desc", photo.desc);

            let loginJson = getLocalStorage('login');
            let login = JSON.parse(loginJson);

            let baseUrl = '<%=Constants.BaseApiUrl%>';
            let route = `/Upload/CreateForProject?projectId=${projectId}`;

            return new Promise((resolve, reject) => {
                $.ajax({
                    type: 'post',
                    url: baseUrl + route,
                    beforeSend: function (request) {
                        request.setRequestHeader("Authorization", "Bearer " + login.token);
                    },
                    data: formData,
                    contentType: false,
                    processData: false,
                    cache: false,
                    success: function (res) {
                        resolve(res);
                        if (res.success) {
                            //alert('این نشونش میده ' + res.relativeUrl);
                            //alert('اینو سیو کن' + res.fileSrc);
                            //toastr.success('آپلود تصاویر انجام شد.', "موفق");
                        } else {
                            toastr.error(res.message);
                        }
                    },
                    xhr: function () {
                        var myXhr = $.ajaxSettings.xhr();
                        if (myXhr.upload) {
                            //myXhr.upload.addEventListener('progress', function (e) {
                            //    if (e.lengthComputable) {
                            //        var max = e.total;
                            //        var current = e.loaded;
                            //        var Percentage = (current * 100) / max;
                            //        loaderUpdate(Percentage.toFixed(0), loaderId);
                            //        if (Percentage >= 100) {
                            //            hideLoader($(voiceBtn).closest(conTag).find('.voice'), loaderId);
                            //        }
                            //    }
                            //}, false);
                        }
                        return myXhr;
                    },
                    error: function (err) {
                        console.warn('هنگام آپلود خطایی رخ داد');
                        reject(err);
                    }
                });
            });
        }

    </script>


    <%--load--%>
    <script>
        let projectId = '';
        let scheduleId = '';
        let projectTypeId = '';
        let familyId = '';

        function generateScheduleRow(item) {
            const isCancelled = item.isCancel;

            const badge = `<span class="badge ${isCancelled ? 'bg-secondary' : 'bg-success'}">
                  ${isCancelled ? 'کنسل شده' : 'فعال'}
                </span>`;

            const actionButton = isCancelled
                ? `<button onclick=btnUndoCancelScheduleClicked('${item.id}'); class="btn btn-sm btn-outline-success">بازگرداندن</button>`
                : `<button onclick=btnModalCancelScheduleClicked('${item.id}'); class="btn btn-sm btn-danger" data-bs-toggle="modal" data-bs-target="#modalCancel">کنسل کردن</button>`;

            return `
                  <tr ${isCancelled ? 'class="table-warning"' : ''}>
                    <td>${convertEnglishToPersianNumbers(item.date)}</td>
                    <td>${convertEnglishToPersianNumbers(item.shortTime)}</td>
                    <td>${item.creator}</td>
                    <td>${convertEnglishToPersianNumbers(item.creationDateTime)}</td>
                    <td>${badge}</td>
                    <td>${actionButton}</td>
                  </tr>
                `;
        }

        async function showSchedulesAsync() {
            $('#table-schedule').html('');
            $('#count-notes').html('0');
            const route = '/Schedule/SchedulesOfProject';
            let query = `?a=0`;
            if (projectId) {
                query += `&projectId=${projectId}`;
            }
            if (scheduleId) {
                query += `&scheduleId=${scheduleId}`;
            }
            if (projectTypeId) {
                query += `&projectTypeId=${projectTypeId}`;
            }

            await ajaxGet(route + query, function (items) {
                $('#count-notes').html(items.length);
                let html = items.map(generateScheduleRow).join('');
                $('#table-schedule').html(html);
            });
        }

        function getParamVal(p, key) {
            let val = p.get(key);
            if (val == undefined || val == '0' || val == 0 || val == 'undefined')
                val = '';
            return val;
        }



        $(document).ready(async function () {
            showProgress();

            $("#master_PageTitle").text("پروژه");
            $('#photo_selector').on('change', onPhotoSelectorChanged);

            let params = new URLSearchParams(document.location.search);
            projectId = getParamVal(params, "id");
            scheduleId = getParamVal(params, "scheduleId");
            projectTypeId = getParamVal(params, "projectTypeId");
            familyId = getParamVal(params, "familyId");

            await Promise.all([
                fillProjectTypesAsync(),
                fillFamiliesAsync(),
                fillDesignersAsync(),
                fillEditorsAsync(),
                showSchedulesAsync(),
                showInvoicesAsync(),
                showPaymentsAsync(),
                showLogsAsync(),
                showSmsAsync()
            ]);

            if (familyId) {
                $('#familySelect').val(familyId);
                $('#familySelect').change();
            }

            if (projectTypeId) {
                $('#projectTypeSelect').val(projectTypeId);
            }
            projectTypeSelectChanged();
            if (projectId) {
                $(".ShowWhenRegisteredProject").css("display", "block");
                await fillInfoAsync();
            }
            else {
                $(".ShowWhenRegisteredProject").css("display", "none");
            }
            $('#familySelect').change();
            hideProgress();
        });

        let rulesNotifText;
        let rulesNotifKeywords;
        async function fillInfoAsync() {
            let query = `?id=${projectId}`;
            await ajaxGet('/Project/Get' + query, function (res) {
                if (res.success) {
                    let data = res.data;
                    $('#familySelect').val(data.familyId);
                    $('#familySelect').change();
                    $('#projectTypeSelect').val(data.projectTypeId);
                    $('#projectTitle').val(data.projectTitle);
                    $('#startDate').val(data.startDate);
                    $('#endDate').val(data.endDate);
                    $('#contractDate').val(data.contractDate);

                    if (data.hasRule) {
                        $('#divRulesNotify').removeClass('d-none');
                        $('#rules_sms_time').text(data.rulesNotifSendTime || '-');
                        $('#rules_sms_creator').text(data.rulesNotifSendBy || '-');
                        $('#rules_sms_agreed_by').text(data.rulesAgreedBy || '-');
                        $('#rules_sms_agreed_date').text(data.rulesAgreedTime ?
                            convertEnglishToPersianNumbers(data.rulesAgreedTime) : '-'
                        );
                        rulesNotifText = data.rulesNotifText;
                        rulesNotifKeywords = data.rulesNotifKeywords;
                    }

                    if (data.hasContract) {
                        $('#contractCheckbox').attr('checked', 'checked');
                    } else {
                        $('#contractCheckbox').removeAttr('checked');
                    }
                    if (data.contractUrl) {
                        $('#contractImage').attr('oldFile', data.contractUrl);
                        btnDeleteImage.style.display = "inline-block";
                        btnViewImage.style.display = "inline-block";
                    } else {
                        $('#contractImage').attr('oldFile', '');
                    }
                    $('#contractCheckbox').trigger('onchange');
                    if (data.isForce) {
                        $('#urgentCheckbox').attr('checked', 'checked');
                    } else {
                        $('#urgentCheckbox').removeAttr('checked');
                    }
                    if (data.designerId)
                        $('#cmb-designer').val(data.designerId);
                    $('#photoBaseDir').val(data.photoBaseDir);

                    if (data.editorId)
                        $('#cmb-editor').val(data.editorId);
                    $('#videoBaseDir').val(data.videoBaseDir);

                    if (data.beneficiaries) {
                        data.beneficiaries.forEach(x => {
                            let localId = generateGUID();
                            beneficiaries.push({
                                id: x.id,
                                localId: localId,
                                beneficiary: x.beneficiary,
                                expense: x.expense,
                                desc: x.desc
                            });
                        });
                        showBeneficiaries();
                    }

                    if (data.locations) {
                        data.locations.forEach(x => {
                            let localId = generateGUID();
                            locations.push({
                                id: x.id,
                                localId: localId,
                                location: x.location,
                                expense: x.expense,
                                desc: x.desc
                            });
                        });
                        showLocations();
                    }

                    if (data.materials) {
                        data.materials.forEach(x => {
                            let localId = generateGUID();
                            materials.push({
                                id: x.id,
                                localId: localId,
                                material: x.material,
                                expense: x.expense,
                                desc: x.desc
                            });
                        });
                        showMaterials();
                    }

                    if (data.photos) {
                        data.photos.forEach(x => {
                            let localId = generateGUID();
                            photos.push({
                                id: x.id,
                                localId: localId,
                                worker: x.worker,
                                code: x.code,
                                desc: x.desc,
                                needUpload: false,
                                fileId: x.fileId,
                                url: x.url,
                                photoName: x.fileTitle
                            });
                        });
                        showPhotos();
                    }

                    if (data.videos) {
                        data.videos.forEach(x => {
                            let localId = generateGUID();
                            videos.push({
                                id: x.id,
                                localId: localId,
                                worker: x.worker,
                                code: x.code,
                                desc: x.desc
                            });
                        });
                        showVideos();
                    }
                }
                else {
                    ShowError(res.message);
                }
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }
    </script>





</asp:Content>

