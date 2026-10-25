<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="BasicData.aspx.cs" Inherits="AdakStudio.BasicData" %>

<asp:Content ID="Content2" ContentPlaceHolderID="Head" runat="Server">
    <link href="assets/css/components/HallCalendar.css?v=<%Response.Write(Constants.Version); %>" rel="stylesheet" />

    <style>
        .checklist-input {
            flex: 1;
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
        }

        .checklist-button {
            flex: 0.2;
            margin: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
        }
    </style>
    <style>
        .circle {
            display: inline-flex; /* Center content */
            justify-content: center;
            align-items: center;
            width: 25px; /* Set the width and height to make it look circular */
            height: 25px;
            border-radius: 50%; /* Makes a perfect circle */
            background-color: #007BFF; /* Background color */
            color: black; /* Text color */
            font-size: 10px; /* Number font size */
            font-weight: bold; /* Make the number bold */
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2); /* Adds a subtle shadow for effect */
        }
    </style>
</asp:Content>
<asp:Content ID="Content1" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <div class="post d-flex flex-column-fluid" id="kt_post">
        <!--begin::Container-->
        <div id="kt_content_container" class="container-xxl">
            <div class="card">
                <div class="card-body pt-0">
                    <div class="container">
                        <div class="container mt-5">
                            <div class="row mb-3">
                                <div class="col-md-2">
                                    <input type="text" onkeyup="refreshData()" id="filterInput" class="form-control" placeholder="جستجو...">
                                </div>
                                <div class="col-md-3">
                                    <select onchange="refreshData()" id="filter_typeId" class="form-select">
                                    </select>
                                </div>
                                <%--  <div class="col-md-2">
                                   <button id="filterBtn" class="btn btn-bg-warning w-100">اعمال فیلتر</button>
                               </div>--%>
                                <div class="col-md-3">
                                    <select onchange="loadTableDataBasicData()" id="filter_tagGroupId" class="form-select d-none">
                                    </select>
                                </div>
                                <div class="col-md-2">
                                    `
                                    <button class="btn btn-primary me-2 open-modal-btn" onclick="ResetFeilds()" data-bs-toggle="modal" data-bs-target="#kt_modal_add_customer">افزودن اطلاعات</button>
                                </div>
                                <table class="table table-striped table-hover table-bordered">
                                    <thead class="table-primary">
                                        <tr>
                                            <th class="min-w-150px">عنوان</th>
                                            <th class="min-w-150px">اولویت نمایش</th>
                                            <th class="min-w-130px">وضعیت</th>
                                            <th class="min-w-130px">عملیات</th>
                                        </tr>
                                    </thead>
                                    <tbody id="dt_BasicData">
                                        <!-- داده‌ها به صورت داینامیک اضافه می‌شوند -->
                                    </tbody>
                                </table>

                                <div class="d-flex justify-content-between align-items-center">
                                    <button id="prevPageBtn" class="btn btn-secondary">صفحه قبل</button>
                                    <span>صفحه فعلی: <span id="pageIndex" class="fw-bold">1</span></span>
                                    <span>تعداد کل رکوردها: <span id="countAllTable" class="fw-bold">0</span></span>
                                    <span>
                                        <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataBasicData()">
                                            <%Response.Write(PublicMethod.Pagination()); %>
                                        </select>
                                    </span>
                                    <button id="nextPageBtn" class="btn btn-secondary">صفحه بعد</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal fade" id="kt_modal_add_customer" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered mw-650px">
                <div class="modal-content">
                    <div class="modal-header" id="kt_modal_add_customer_header">
                        <h2 class="fw-bolder" id="model_basicDataHeader">افزون اطلاعات</h2>
                        <div id="btn_close" class="btn btn-icon btn-sm btn-active-icon-primary">
                            <span class="svg-icon svg-icon-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                    <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                                </svg>
                            </span>
                            <!--end::Svg Icon-->
                        </div>
                        <!--end::Close-->
                    </div>
                    <div class="modal-body py-10 px-lg-17">
                        <!--begin::Scroll-->
                        <div class="scroll-y me-n7 pe-7" id="kt_modal_add_customer_scroll" data-kt-scroll="true" data-kt-scroll-activate="{default: false, lg: true}" data-kt-scroll-max-height="auto" data-kt-scroll-dependencies="#kt_modal_add_customer_header" data-kt-scroll-wrappers="#kt_modal_add_customer_scroll" data-kt-scroll-offset="300px">
                            <div class="d-flex flex-column mb-7 fv-row">
                                <div id="div_typeData">
                                    <label class="fs-6 fw-bold mb-2">
                                        <span class="required">انتخاب نوع</span>
                                    </label>
                                    <select id="d_Typeid">
                                    </select>
                                </div>
                            </div>
                            <div id="div_tagSelectRadio" class="color-picker-container" hidden="hidden" style="display: flex; gap: 20px; align-items: center;">
                                <div>
                                    <input type="radio" id="tagSelectRadioForProject" name="tagGroup" value="1" checked="checked">
                                    <label for="tagSelectRadioForProject" class="label">گروه تگ برای پروژه</label>
                                </div>
                                <div>
                                    <input type="radio" id="tagSelectRadioForFamily" name="tagGroup" value="2">
                                    <label for="tagSelectRadioForFamily" class="label">گروه تگ برای خانواده</label>
                                </div>


                            </div>
                            <div class="fv-row mb-7">
                                <label class="required fs-6 fw-bold mb-2">عنوان</label>
                                <input type="text" id="d_title" class="form-control form-control-solid" placeholder="" name="name" />
                            </div>
                            <div class="fv-row mb-7">
                                <div class="d-flex flex-stack">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="d_active" class="form-check-input" name="billing" type="checkbox" value="1" checked="checked" />
                                        <span class="form-check-label fw-bold text-muted">وضعیت</span>
                                    </label>
                                </div>
                            </div>
                            <div class="fv-row mb-7">
                                <div class="d-flex flex-stack d-none" id="div_customer_agreement">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="d_customer_agreement" class="form-check-input" type="checkbox" value="0" />
                                        <span class="form-check-label fw-bold text-muted">تأیید مشتری</span>
                                    </label>
                                </div>
                            </div>
                            <div class="fv-row mb-7" id="div_priority">
                                <label class="required fs-6 fw-bold mb-2">اولویت نمایش</label>
                                <input type="text" id="d_pariority" class="form-control form-control-solid" placeholder="اولویت" />
                            </div>
                            <select id="cmbProjectStatusSteps" class="d-none">
                                <option value="0">-</option>
                                <option value="1">آماده برای طراحی یا تدوین</option>
                                <option value="4">آماده برای آلبوم</option>
                                <option value="2">اتمام پروژه و موفق</option>
                                <option value="3">اتمام پروژه و ناموفق</option>
                            </select>

                            <div id="divColorPicker" class="color-picker-container" hidden="hidden">
                                <label for="colorPicker" class="label">انتخاب رنگ</label>
                                <input type="color" id="colorPicker">
                            </div>

                            <div class="fv-row mb-7" id="div_hall_location" hidden="hidden">
                                <label class="required fs-6 fw-bold mb-2">لوکیشن</label>
                                <select id="d_hall_location" class="form-select form-select-solid">
                                </select>
                            </div>

                            <div class="fv-row mb-7" id="div_hall_projecttype" hidden="hidden">
                                <label class="fs-6 fw-bold mb-2">نوع پروژه پیش‌فرض</label>
                                <select id="d_hall_projecttype" class="form-select form-select-solid">
                                </select>
                            </div>

                            <div id="div_tagColorPicker" class="color-picker-container" hidden="hidden">
                                <label for="tagColorPicker" class="label">انتخاب رنگ گروه تگ</label>
                                <input type="color" id="tagColorPicker">
                            </div>

                            <div class="fv-row mb-7" id="div_tagGroupForTag" style="display: none;">
                                <label class="required fs-6 fw-bold mb-2">گروه تگ</label>
                                <select id="d_tagGroupId" class="form-select form-select-solid">
                                </select>
                            </div>

                            <div class="fv-row mb-15" id="div_defaultsms">
                                <label id="descTitle" class="fs-6 fw-bold mb-2">متن پیش فرض</label>
                                <textarea type="text" id="d_defaultsms" class="form-control form-control-solid" placeholder="" name="description"></textarea>
                                <label class="fs-6 fw-bold mb-2" id="d_KeywordSMS"></label>
                            </div>
                            <div class="fv-row mb-7" id="div_Show_SendFor_Men_Or_Women">
                                <div class="col-md-6 fv-row">
                                    <div class="d-flex flex-stack" style="margin: 3px">
                                        <label class="form-check form-switch form-check-custom form-check-solid">
                                            <input id="d_SendForMen" class="form-check-input" type="checkbox" />
                                            <span class="form-check-label fw-bold text-dark">ارسال به آقا</span>
                                        </label>
                                    </div>
                                </div>
                                <div class="col-md-6 fv-row">
                                    <div class="d-flex flex-stack" style="margin: 3px">
                                        <label class="form-check form-switch form-check-custom form-check-solid">
                                            <input id="d_SendForWomen" class="form-check-input" type="checkbox" />
                                            <span class="form-check-label fw-bold text-dark">ارسال به خانم</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="fv-row mb-7" id="div_DurationForSend">
                                <label class="fs-6 fw-bold mb-2" id="d_lbl_DusrationForSend"></label>
                                <input type="number" id="d_DurationForSend" maxlength="365" class="form-control form-control-solid" placeholder="مدت زمان" />
                            </div>
                            <div class="fv-row mb-15" id="div_DescForUser">
                                <label class="fs-6 fw-bold mb-2">توضیحات برای کاربر</label>
                                <textarea id="d_DescForUser" class="form-control form-control-solid" placeholder="" name="description" disabled></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer flex-center">
                        <button id="btn_submitdata" class="btn btn-primary">
                            <span class="indicator-label">ثبت اطلاعات</span>
                        </button>
                        <button type="reset" id="btncancel" class="btn btn-light me-3">انصراف</button>

                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Structure -->
        <div class="modal fade" id="kt_modal_check_list" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered mw-650px">
                <div class="modal-content">
                    <div class="modal-header" id="kt_modal_check_list_header">
                        <h2 class="fw-bolder" id="model_CheckListDataHeader"></h2>
                        <div onclick="closeModalCheckList();" class="btn btn-icon btn-sm btn-active-icon-primary">
                            <span class="svg-icon svg-icon-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                    <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                                </svg>
                            </span>
                            <!--end::Svg Icon-->
                        </div>
                        <!--end::Close-->
                    </div>
                    <div class="modal-body py-10 px-lg-17">
                        <h3>افزودن موارد چک‌لیست</h3>
                        <div id="checklistItemsContainer">
                            <div class="row">
                                <input type="text" class="checklist-input" placeholder="عنوان" />
                                <input type="text" class="checklist-input" placeholder="اولویت" />
                            </div>
                        </div>
                        <button class="btn btn-add" onclick="addChecklistRow()">➕ افزودن</button>

                    </div>
                    <div class="modal-footer flex-center">
                        <button onclick="saveChecklist();" class="btn btn-primary">
                            <span class="indicator-label">ثبت اطلاعات</span>
                        </button>
                        <button type="button" onclick="closeModalCheckList();" class="btn btn-light me-3">انصراف</button>
                    </div>
                </div>
            </div>
        </div>


        <!-- Modal Message -->
        <div class="modal fade" id="kt_modal_message" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered mw-650px">
                <div class="modal-content">
                    <div class="modal-header" id="kt_modal_message_header">
                        <h2 class="fw-bolder" id="modal_message_data_header">ارسال پیامک به مشتری</h2>
                        <div onclick="closeModalMessage();" class="btn btn-icon btn-sm btn-active-icon-primary">
                            <span class="svg-icon svg-icon-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <rect opacity="0.5" x="6" y="17.3137" width="16" height="2" rx="1" transform="rotate(-45 6 17.3137)" fill="black" />
                                    <rect x="7.41422" y="6" width="16" height="2" rx="1" transform="rotate(45 7.41422 6)" fill="black" />
                                </svg>
                            </span>
                            <!--end::Svg Icon-->
                        </div>
                        <!--end::Close-->
                    </div>
                    <div class="modal-body py-10 px-lg-17">
                        <div class="fv-row mb-15">
                            <div class="d-flex flex-stack">
                                <label class="form-check form-switch form-check-custom form-check-solid">
                                    <input id="message_active" class="form-check-input" type="checkbox" />
                                    <span class="form-check-label fw-bold text-muted">ارسال پیامک فعال شود؟</span>
                                </label>
                            </div>
                            <label class="fs-6 fw-bold mb-2">متن پیش فرض</label>
                            <textarea type="text" id="txt_message" class="form-control form-control-solid" placeholder="" name="description"></textarea>
                            <label class="fs-6 fw-bold mb-2" id="lbl_message_keyword"></label>
                            <%--<select id="cmb_select_personel"></select>--%>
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
                    </div>
                    <div class="modal-footer flex-center">
                        <button onclick="saveNotificationTemplate();" class="btn btn-primary">
                            <span class="indicator-label">ثبت اطلاعات</span>
                        </button>
                        <button type="button" onclick="closeModalMessage();" class="btn btn-light me-3">انصراف</button>
                    </div>
                </div>
            </div>
        </div>
        <%--مدال قوانین--%>
        <div class="modal fade" id="kt_modal_rules" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content">
                    <!-- Modal Header -->
                    <div class="modal-header bg-light border-bottom-0">
                        <h5 class="modal-title font-weight-bold">تعریف قوانین پروژه</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <!-- Modal Body -->
                    <div class="modal-body px-4">
                        <!-- SMS Notification Section -->
                        <div class="mb-4">
                            <label for="smsTemplate" class="form-label text-muted" style="font-size: 1rem;">
                                متن پیامک اطلاع‌رسانی <span class="text-danger">*</span>
                            </label>
                            <textarea
                                id="smsTemplate"
                                class="form-control shadow-sm"
                                rows="3"
                                placeholder="لطفاً متن پیامک را وارد کنید. مثال: پروژه {نوع پروژه} در تاریخ {تاریخ پروژه} ثبت شد."
                                style="font-size: 0.9rem; border-radius: 6px;"></textarea>
                            <small class="text-muted d-block mt-2">کلیدواژه‌های موجود: 
            <span class="badge bg-secondary">{نوع پروژه}</span>
                                <span class="badge bg-secondary">{تاریخ پروژه}</span>
                                <span class="badge bg-secondary">{لینک قوانین}</span>
                                <span class="badge bg-secondary">{عنوان خانواده}</span>
                            </small>
                        </div>

                        <!-- Rules Section -->
                        <div class="mb-4">
                            <label for="txt_desc" class="form-label text-muted" style="font-size: 1rem;">
                                متن کامل قوانین نوع پروژه <span class="text-danger">*</span>
                            </label>
                            <textarea
                                id="txt_desc"
                                class="form-control shadow-sm"
                                rows="6"
                                placeholder="قوانین خاص این پروژه را در این قسمت وارد کنید."
                                style="font-size: 0.9rem; border-radius: 6px; padding: 10px;"></textarea>
                        </div>
                    </div>

                    <!-- Modal Footer -->
                    <div class="modal-footer bg-light d-flex justify-content-between border-top-0 px-4">
                        <button onclick="saveRules(this);" type="button" class="btn btn-primary py-2 px-4 rounded-pill">
                            ذخیره قوانین
                        </button>
                        <button type="button" class="btn btn-outline-secondary py-2 px-4 rounded-pill" data-bs-dismiss="modal">
                            لغو
                        </button>

                    </div>
                </div>
            </div>
        </div>
        <%--مدال پیام‌های اختصاصی نوع پروژه--%>
        <div class="modal fade" id="kt_modal_projecttype_messages" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                    <!-- Modal Header -->
                    <div class="modal-header bg-light border-bottom-0">
                        <h5 class="modal-title font-weight-bold" id="projecttypeMessagesTitle">پیام‌های اختصاصی نوع پروژه</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <!-- Modal Body -->
                    <div class="modal-body px-4" id="projecttypeMessagesContainer">
                        <div class="text-muted text-center py-5">در حال دریافت اطلاعات ...</div>
                    </div>

                    <!-- Modal Footer -->
                    <div class="modal-footer bg-light d-flex justify-content-between border-top-0 px-4">
                        <button onclick="saveProjectTypeMessages(this);" type="button" class="btn btn-primary py-2 px-4 rounded-pill">
                            ذخیره پیام‌ها
                        </button>
                        <button type="button" class="btn btn-outline-secondary py-2 px-4 rounded-pill" data-bs-dismiss="modal">
                            لغو
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <%-- مدال تقویم ساعت کاری سالن --%>
        <!-- Modal: Studio Shift & Schedule Planner -->
        <div class="modal fade" id="studioShiftScheduleModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">
            <div class="modal-dialog modal-fullscreen-lg-down modal-xl modal-dialog-centered modal-dialog-scrollable">
                <div class="modal-content studio-schedule-modal">

                    <!-- Modal Header -->
                    <div class="modal-header pb-0 border-0 justify-content-between align-items-center">
                        <div class="d-flex align-items-center gap-3">
                            <div class="symbol symbol-45px symbol-circle bg-light-primary">
                                <i class="ki-duotone ki-calendar-8 fs-2 text-primary">
                                    <span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span><span class="path6"></span>
                                </i>
                            </div>
                            <div>
                                <h3 class="modal-title fw-bold text-gray-900 fs-4 mb-1">تنظیم تقویم و شیفت‌های کاری سالن</h3>
                                <span class="text-muted fs-7 fw-semibold" id="modalSalonSubtitle">-</span>
                            </div>
                        </div>

                        <div class="d-flex align-items-center gap-2">
                            <button type="button" class="btn btn-sm btn-icon btn-active-light-primary" data-bs-dismiss="modal">
                                <i class="ki-duotone ki-cross fs-2"><span class="path1"></span><span class="path2"></span></i>
                            </button>
                        </div>
                    </div>

                    <!-- Modal Body -->
                    <div class="modal-body py-5 px-lg-8">

                        <!-- Section 1: Top Bar (Year/Month & Friday Toggle) -->
                        <div class="card bg-light-secondary border border-gray-300 mb-4">
                            <div class="card-body p-4">
                                <div class="row g-3 align-items-center justify-content-between">

                                    <!-- Date Selector -->
                                    <div class="col-12 col-md-5 d-flex gap-2">
                                        <div class="w-50">
                                            <label class="fs-8 fw-bold text-gray-700 mb-1">سال</label>
                                            <select id="scheduleYearSelect" class="form-select form-select-sm form-select-solid">
                                                <option value="1403" selected>۱۴۰۳</option>
                                                <option value="1404">۱۴۰۴</option>
                                                <option value="1405">۱۴۰۵</option>
                                            </select>
                                        </div>
                                        <div class="w-50">
                                            <label class="fs-8 fw-bold text-gray-700 mb-1">ماه</label>
                                            <select id="scheduleMonthSelect" class="form-select form-select-sm form-select-solid">
                                                <option value="1">فروردین</option>
                                                <option value="2">اردیبهشت</option>
                                                <option value="3">خرداد</option>
                                                <option value="4">تیر</option>
                                                <option value="5">مرداد</option>
                                                <option value="6">شهریور</option>
                                                <option value="7" selected>مهر</option>
                                                <option value="8">آبان</option>
                                                <option value="9">آذر</option>
                                                <option value="10">دی</option>
                                                <option value="11">بهمن</option>
                                                <option value="12">اسفند</option>
                                            </select>
                                        </div>
                                    </div>

                                    <!-- Fast Friday Toggle -->
                                    <div class="col-12 col-md-4 text-md-end">
                                        <button type="button" id="btnToggleAllFridays" class="btn btn-sm btn-light-danger">
                                            <i class="ki-duotone ki-calendar-remove fs-4 me-1"><span class="path1"></span><span class="path2"></span></i>
                                            تعطیلی تمام جمعه‌ها
                                        </button>
                                    </div>

                                </div>
                            </div>
                        </div>

                        <!-- Section 2: Inline Quick Setup Toolbar -->
                        <div class="card border border-primary border-dashed bg-light-primary bg-opacity-20 mb-6">
                            <div class="card-body p-4">

                                <!-- سربرگ نوار ابزار -->
                                <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4 pb-3 border-bottom border-primary border-opacity-10">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="badge badge-primary fs-7 px-3 py-2">
                                            <i class="ki-duotone ki-magic-star text-white fs-5"><span class="path1"></span><span class="path2"></span></i>
                                            الگوی سریع کل ماه
                                        </span>
                                        <span class="text-muted fs-8 d-none d-lg-inline">این الگو روی تمام روزهای ماه اعمال می‌شود</span>
                                    </div>

                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fs-8 fw-bold text-gray-700">تعداد شیفت روزانه:</span>
                                        <div class="btn-group btn-group-sm" role="group">
                                            <button type="button" class="btn btn-light btn-inline-shift-count" data-count="1">تک شیفت</button>
                                            <button type="button" class="btn btn-primary btn-inline-shift-count" data-count="2">۲ شیفت</button>
                                        </div>
                                    </div>
                                </div>

                                <div class="row g-3" id="inlineQuickSetupRow">

                                    <!-- کارت تنظیم شیفت ۱ -->
                                    <div class="col-12 col-lg-6" id="inlineShift1Box">
                                        <div class="bg-white rounded border p-3 h-100">
                                            <div class="d-flex align-items-center justify-content-between mb-3">
                                                <span class="badge badge-light-primary fw-bold fs-8">شیفت ۱ (صبح / اصلی)</span>
                                                <div class="d-flex align-items-center gap-1">
                                                    <input type="time" id="inlineShift1Start" class="form-control form-control-sm form-control-solid time-input" value="09:00">
                                                    <span class="fs-8 text-muted">تا</span>
                                                    <input type="time" id="inlineShift1End" class="form-control form-control-sm form-control-solid time-input" value="14:00">
                                                </div>
                                            </div>

                                            <!-- انتخاب پرسنل شیفت ۱ -->
                                            <div class="dropdown" id="inlineStaff1Dropdown">
                                                <button type="button" class="btn btn-sm btn-light btn-active-light-primary w-100 d-flex align-items-center justify-content-between" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                                    <span><i class="ki-duotone ki-people fs-5 text-primary me-1"><span class="path1"></span><span class="path2"></span><span class="path3"></span></i>پرسنل شیفت ۱</span>
                                                    <span class="badge badge-primary badge-inline-staff-count" data-shift="1">۰ نفر</span>
                                                </button>
                                                <ul class="dropdown-menu w-100 p-2" id="inlineStaff1Menu">
                                                    <!-- JS می‌سازد -->
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- کارت تنظیم شیفت ۲ -->
                                    <div class="col-12 col-lg-6" id="inlineShift2Box">
                                        <div class="bg-white rounded border p-3 h-100">
                                            <div class="d-flex align-items-center justify-content-between mb-3">
                                                <span class="badge badge-light-success fw-bold fs-8">شیفت ۲ (عصر / شب)</span>
                                                <div class="d-flex align-items-center gap-1">
                                                    <input type="time" id="inlineShift2Start" class="form-control form-control-sm form-control-solid time-input" value="16:00">
                                                    <span class="fs-8 text-muted">تا</span>
                                                    <input type="time" id="inlineShift2End" class="form-control form-control-sm form-control-solid time-input" value="21:00">
                                                </div>
                                            </div>

                                            <!-- انتخاب پرسنل شیفت ۲ -->
                                            <div class="dropdown" id="inlineStaff2Dropdown">
                                                <button type="button" class="btn btn-sm btn-light btn-active-light-success w-100 d-flex align-items-center justify-content-between" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                                    <span><i class="ki-duotone ki-people fs-5 text-success me-1"><span class="path1"></span><span class="path2"></span><span class="path3"></span></i>پرسنل شیفت ۲</span>
                                                    <span class="badge badge-success badge-inline-staff-count" data-shift="2">۰ نفر</span>
                                                </button>
                                                <ul class="dropdown-menu w-100 p-2" id="inlineStaff2Menu">
                                                    <!-- JS می‌سازد -->
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- گزینه‌ها و دکمه اعمال -->
                                    <div class="col-12">
                                        <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 bg-light rounded p-3">
                                            <div class="form-check form-switch form-check-custom form-check-solid mb-0">
                                                <input class="form-check-input h-20px w-35px" type="checkbox" id="inlineApplyToHolidays">
                                                <label class="form-check-label fs-8 text-gray-700 fw-semibold" for="inlineApplyToHolidays">
                                                    روی روزهای تعطیل هم اعمال شود
                                                </label>
                                            </div>
                                            <button type="button" class="btn btn-sm btn-primary px-6 text-nowrap" id="btnExecuteApplyMonthly">
                                                <i class="ki-duotone ki-check-circle fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                                اعمال الگو روی تمام روزها
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                        <!-- Section 3: Month Days Schedule Container -->
                        <div class="days-schedule-container" id="daysScheduleContainer">
                            <!-- Cards will be rendered dynamically -->
                        </div>

                    </div>

                    <!-- Modal Footer -->
                    <div class="modal-footer bg-light py-3 px-6 d-flex justify-content-between align-items-center">
                        <div class="text-muted fs-7">
                            مجموع روزهای کاری فعال: <span class="fw-bold text-success" id="activeDaysCount">۰</span> روز
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-light" data-bs-dismiss="modal">انصراف</button>
                            <button type="button" class="btn btn-sm btn-primary px-6" id="btnSaveSchedule">
                                <i class="ki-duotone ki-check fs-5 me-1"><span class="path1"></span><span class="path2"></span></i>
                                ثبت و ذخیره تقویم
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
</asp:Content>
<asp:Content ID="Content7" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/components/hall-calendar.js?v=<%Response.Write(Constants.Version); %>"></script>

    <script type="text/javascript">

        const ExpenseType = '50';
        const ProjectType = '80';
        const ScheduleCancelationReason = '100';
        const FailedProjectReason = '110';
        const DesignerSteps = '120';
        const EditorSteps = '130';
        const AlbumSteps = '140';
        const NotificationTemplate = '1002';
        const ProjectStatus = '1003';
        const Hall = '65';
        const TagGroup = '2001';
        const TagConst = '2002';

        var d_id = "";
        var defaultsms = document.getElementById('div_defaultsms');
        //var state = document.getElementById('div_state');
        var div_priority = document.getElementById('div_priority');
        var cmbProjectStatusSteps = document.getElementById('cmbProjectStatusSteps');
        var divColorPicker = document.getElementById('divColorPicker');
        var div_DurationForSend = document.getElementById('div_DurationForSend');
        var div_tagColorPicker = document.getElementById('div_tagColorPicker');
        var div_tagGroupForTag = document.getElementById('div_tagGroupForTag');
        var div_tagSelectRadio = document.getElementById('div_tagSelectRadio');
        var div_DescForUser = document.getElementById('div_DescForUser');
        var div_Show_SendFor_Men_Or_Women = document.getElementById('div_Show_SendFor_Men_Or_Women');
        var currentTypeId = "";
        var editData = false;
        var editHallParentId = null;
        var editHallProjectTypeId = null;
        $("#btn_submitdata").click(function (e) {

            let btn = $(this);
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

            var typeId = $("#d_Typeid").val();
            if (editData) {
                typeId = currentTypeId;
            }
            var title = $("#d_title").val();
            var active = $("#d_active").prop("checked");
            var priority = $("#d_pariority").val();
            if (!priority || priority == undefined) {
                priority = '0';
            }
            var success = function (res) {
                if (res.success) {
                    toastr.success('اطلاعات ذخیره شد', "موفق");
                    closeModal();
                    loadTableDataBasicData();
                }
                else {
                    ShowError(res.message);
                }
                setEnable();
            }
            var error = function (err) {
                ajaxCallErrorLog(err);
                setEnable();
            }
            if (typeId == NotificationTemplate || typeId == ProjectStatus) {
                var defulatsms = $("#d_defaultsms").val();
                var SendForWomen = $("#d_SendForWomen").prop("checked");
                var SendForMen = $("#d_SendForMen").prop("checked");
                let sendDaysToEvent = 0;
                try {
                    sendDaysToEvent = parseInt($("#d_DurationForSend").val());
                } catch {
                    sendDaysToEvent = 0;
                }


                let route = '';
                let method = 'POST';
                if (typeId == NotificationTemplate) {
                    route = '/NotificationTemplate/Update';
                    method = 'PUT';
                    let isDay = $("#d_lbl_DusrationForSend").attr('isDay') == '1';
                    let updateTemplateCommand =
                    {
                        id: d_id,
                        title: title,
                        active: active,
                        notificationTemplate: defulatsms,
                        priority: parseInt(priority),
                        sendDaysToEvent: isDay ? sendDaysToEvent : 0,
                        sendHoursToEvent: isDay ? 0 : sendDaysToEvent,
                        sendToFather: SendForMen,
                        sendToMother: SendForWomen,
                        isRemovable: true,
                        isEditable: true
                    };
                    setDisable();
                    ajaxAuthCall(method, route, updateTemplateCommand, success, error);
                } else if (typeId == ProjectStatus) {

                    if (!title) {
                        toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                        return;
                    }
                    if (!priority || priority == '0') {
                        toastr.warning('لطفاً اولویت را مشخص کنید', 'اولویت');
                        return;
                    }
                    let color = null;
                    if (!$('#divColorPicker').is(':hidden')) {
                        color = $('#colorPicker').val();
                    }

                    if (d_id == '') {
                        method = 'POST';
                        route = '/ProjectStatus/Create';
                    } else {
                        method = 'PUT';
                        route = '/ProjectStatus/Update';
                    }
                    let createProjectStatusCommand =
                    {
                        id: d_id,
                        title: title,
                        active: active,
                        description: defulatsms,
                        priority: parseInt(priority),
                        step: cmbProjectStatusSteps.value,
                        color: color
                    };
                    setDisable();
                    ajaxAuthCall(method, route, createProjectStatusCommand, success, error);
                }
            } else if (typeId == TagGroup) {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let color = $('#tagColorPicker').val();
                let method = 'POST';
                let route = '';
                if (d_id == '') {
                    route = '/TagGroup/Create';
                } else {
                    method = 'PUT';
                    route = '/TagGroup/Update';
                }
                var selectedType = $('input[name="tagGroup"]:checked').val();
                let tagGroupCommand = {
                    id: d_id ? parseInt(d_id) : 0,
                    title: title,
                    color: color,
                    priority: parseInt(priority),
                    tagGroupType: parseInt(selectedType)
                };
                setDisable();
                ajaxAuthCall(method, route, tagGroupCommand, success, error);
            } else if (typeId == TagConst) {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let groupId = $('#d_tagGroupId').val();
                if (!groupId) {
                    toastr.warning('لطفاً گروه تگ را انتخاب کنید', 'گروه تگ');
                    return;
                }
                let method = 'POST';
                let route = '';
                if (d_id == '') {
                    route = '/Tag/Create';
                } else {
                    method = 'PUT';
                    route = '/Tag/Update';
                }
                let tagCommand = {
                    id: d_id ? parseInt(d_id) : 0,
                    title: title,
                    priority: parseInt(priority),
                    groupId: parseInt(groupId)
                };
                setDisable();
                ajaxAuthCall(method, route, tagCommand, success, error);
            } else {
                if (!title) {
                    toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                    return;
                }
                let color = null;
                if (!$('#divColorPicker').is(':hidden')) {
                    color = $('#colorPicker').val();
                }

                let customerAgreement = false;
                if (!$("#div_customer_agreement").hasClass("d-none")) {
                    customerAgreement = $("#d_customer_agreement").prop("checked");
                }

                let parentId = null;
                let defaultProjectTypeId = null;
                if (typeId == Hall) {
                    parentId = $('#d_hall_location').val();
                    if (!parentId) {
                        toastr.warning('لطفاً لوکیشن را انتخاب کنید', 'لوکیشن');
                        return;
                    }
                    parentId = parseInt(parentId);
                    let ptv = $('#d_hall_projecttype').val();
                    defaultProjectTypeId = ptv ? parseInt(ptv) : null;
                }

                let createItemCommand =
                {
                    id: d_id,
                    title: title,
                    categoryId: typeId,
                    active: active,
                    priority: priority,
                    color: color,
                    customerAgreement: customerAgreement,
                    parentId: parentId,
                    defaultProjectTypeId: defaultProjectTypeId
                };
                if (d_id == '') {
                    method = 'POST';
                    route = '/BasicData/Create';
                } else {
                    method = 'PUT';
                    route = '/BasicData/Update';
                }
                setDisable();
                ajaxAuthCall(method, route, createItemCommand, success, error);
            }
        });
        $('#btn_close').click(function () {
            closeModal();
        });
        $('#btncancel').click(function () {
            closeModal();
        });
        function closeModal() {
            $('#kt_modal_add_customer').modal('hide');
        };
        function closeModalMessage() {
            $('#kt_modal_message').modal('hide');
        }
        $("#btn_add").click(function (e) {
            ResetFeilds();
        });
        $("#d_Typeid").change(function (e) {
            var typeId = $("#d_Typeid").val();

            if (typeId == null || typeId == undefined || typeId == "") {
                typeId = currentTypeId
            }

            cmbProjectStatusSteps.classList.add('d-none');
            $(divColorPicker).attr('hidden', 'hidden');
            $('#div_hall_location').attr('hidden', 'hidden');
            $('#div_hall_projecttype').attr('hidden', 'hidden');
            $("#div_customer_agreement").addClass("d-none");
            defaultsms.classList.add('d-none');
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';
            if (typeId == ProjectStatus || typeId == DesignerSteps || typeId == EditorSteps || typeId == AlbumSteps) {
                defaultsms.classList.remove('d-none');
                if (typeId == ProjectStatus) {
                    cmbProjectStatusSteps.classList.remove('d-none');
                }
                $(divColorPicker).removeAttr('hidden');
                $("#descTitle").html('توضیحات');
                $("#d_KeywordSMS").text("-");
                $("#d_defaultsms").val(``);

                if (typeId == DesignerSteps || typeId == EditorSteps || typeId == AlbumSteps) {
                    $("#div_customer_agreement").removeClass("d-none");
                }
            }
            else if (typeId == NotificationTemplate) {
                defaultsms.classList.remove('d-none');
            }
            else if (typeId == TagGroup) {
                $(div_tagColorPicker).removeAttr('hidden');
                div_priority.classList.remove('d-none');
                $(div_tagSelectRadio).removeAttr('hidden');
            }
            else if (typeId == Hall) {
                $(divColorPicker).removeAttr('hidden');
                div_priority.classList.remove('d-none');
                $('#div_hall_location').removeAttr('hidden');
                $('#div_hall_projecttype').removeAttr('hidden');
                fillHallLocationCombo(editHallParentId);
                fillHallProjectTypeCombo(editHallProjectTypeId);
            }
            else if (typeId == TagConst) {
                div_tagGroupForTag.style.display = 'block';
                div_priority.classList.remove('d-none');
                fillTagGroupsCombo($('#d_tagGroupId'));
            }

            if (typeId == ExpenseType) {
                //نوع هزینه
                div_priority.classList.add('d-none');
            } else {
                div_priority.classList.remove('d-none');
            }
        });
        function ResetFeilds() {
            $("#d_title").val("");
            d_id = "";
            editData = false;
            editHallParentId = null;
            editHallProjectTypeId = null;
            $("#d_active").prop("checked", true);

            $("#d_customer_agreement").prop("checked", false);
            $("#div_customer_agreement").addClass("d-none");

            //$("#d_desc").val("");
            $("#model_basicDataHeader").text("ثبت اطلاعات پایه ");
            $("#d_defaultsms").val("");
            $("#d_DurationForSend").val("");
            div_DurationForSend.classList.add('d-none');
            //div_DurationForSend.style.visibility = 'hidden';
            //div_DescForUser.style.visibility = 'hidden';
            div_DescForUser.classList.add('d-none');
            div_Show_SendFor_Men_Or_Women.classList.add('d-none');
            //div_Show_SendFor_Men_Or_Women.style.visibility = 'hidden';
            document.getElementById("div_typeData").style.display = "block";
            document.getElementById("div_priority").style.display = 'block';
            $("#d_pariority").val("0");
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';
            $('#tagColorPicker').val('#000000');
            $('#d_Typeid').val($('#filter_typeId').val());
            $('#d_Typeid').trigger('change');

        };
        function DeleteBasicData(id, filterTypeId) {
            const userResponse = confirm("آیا از حذف مطمئن هستین؟");
            if (userResponse) {
                let query = `?id=${id}`;
                let route = '';
                if (filterTypeId == ProjectStatus) {
                    route = '/ProjectStatus/Delete';
                } else if (filterTypeId == TagGroup) {
                    route = '/TagGroup/Delete';
                } else if (filterTypeId == TagConst) {
                    route = '/Tag/Delete';
                } else {
                    route = '/BasicData/Delete';
                }
                ajaxDelete(route + query, function (res) {
                    if (res.success) {
                        toastr.success('با موفقیت حذف شد', "موفق");
                        loadTableDataBasicData();
                    }
                    else {
                        ShowError(res.message);
                    }
                },
                    function () {
                        alert("error");
                    });
            }
        }

        function EditBasicData(id, filterTypeId) {

            defaultsms.classList.add('d-none');
            cmbProjectStatusSteps.classList.add('d-none');
            $(divColorPicker).attr('hidden', 'hidden');
            $(div_tagColorPicker).attr('hidden', 'hidden');
            $(div_tagSelectRadio).attr('hidden', 'hidden');
            div_tagGroupForTag.style.display = 'none';

            $("#div_customer_agreement").addClass("d-none");
            if (filterTypeId == DesignerSteps || filterTypeId == EditorSteps) {
                $("#div_customer_agreement").removeClass("d-none");
            }


            let query = `?id=${id}`;
            let route = '';
            if (filterTypeId == TagGroup) {
                route = '/TagGroup/Get';
            } else if (filterTypeId == TagConst) {
                // For Tag, use cached row data instead of API call
                let row = dataTableRows.find(r => r.id == id);
                if (row) {
                    _populateTagEdit(row, id, filterTypeId);
                }
                return;
            } else if (filterTypeId == NotificationTemplate) {
                route = '/NotificationTemplate/Get';
            } else if (filterTypeId == ProjectStatus) {
                route = '/ProjectStatus/Get';
            } else {
                route = '/BasicData/Get';
            }

            ajaxGet(route + query, function (res) {

                if (res.success) {
                    let result = res.data;
                    editData = true;
                    d_id = id.toString();
                    editHallParentId = result.parentId || null;
                    editHallProjectTypeId = result.defaultProjectTypeId || null;
                    $("#d_title").val(result.title);
                    $("#d_active").prop("checked", result.active);
                    $("#d_customer_agreement").prop("checked", result.customerAgreement);


                    if (filterTypeId == TagGroup) {
                        $(div_tagColorPicker).removeAttr('hidden');
                        $(div_tagSelectRadio).removeAttr('hidden');
                        $('input[name="tagGroup"][value="' + result.tagGroupType + '"]').prop('checked', true);
                        $('#tagColorPicker').val(result.color || '#000000');
                        $("#d_pariority").val(result.priority);
                        currentTypeId = filterTypeId;
                        $("#d_Typeid").val(filterTypeId);
                        $("#model_basicDataHeader").text("ویرایش گروه تگ " + result.title);
                        document.getElementById("div_typeData").style.display = 'none';
                        div_DurationForSend.classList.add('d-none');
                        div_DescForUser.classList.add('d-none');
                        div_Show_SendFor_Men_Or_Women.classList.add('d-none');
                        return;
                    }
                    else if (filterTypeId == NotificationTemplate) {
                        defaultsms.classList.remove('d-none');
                        $("#d_defaultsms").val(result.templateText);
                        $("#d_KeywordSMS").text("کلید واژه ها: " + result.keywords);
                        $("#d_SendForMen").prop("checked", result.sendToFather);
                        $("#d_SendForWomen").prop("checked", result.sendToMother);

                    } else if (result.color) {

                        $("#d_defaultsms").val(result.desc);
                        cmbProjectStatusSteps.classList.remove('d-none');
                        $(divColorPicker).removeAttr('hidden');

                        cmbProjectStatusSteps.value = result.step;
                        $('#colorPicker').val(result.color);
                    }

                    currentTypeId = filterTypeId;
                    $("#d_Typeid").val(filterTypeId);
                    $("#d_pariority").val(result.priority);
                    $("#d_DurationForSend").val('0');
                    $("#d_DescForUser").val(result.descForUser);
                    $("#model_basicDataHeader").text("ویرایش اطلاعات پایه " + result.title);


                    document.getElementById("div_typeData").style.display = 'none';
                    if (result.systematic) {
                        document.getElementById("div_priority").style.display = 'none';
                    }

                    //نمایش مدت زمان ارسال پیام
                    if (result.canSetSendDaysToEvent || result.canSetSendHoursToEvent) {
                        let title = '';
                        if (result.canSetSendDaysToEvent) {
                            $("#d_DurationForSend").val(result.sendDaysToEvent);
                            title = 'روز مانده به ' + result.title;
                        } else {
                            $("#d_DurationForSend").val(result.sendHoursToEvent);
                            if (result.sendBeforeEvent) {
                                title = 'ساعت زودتر';
                            } else {
                                title = 'ساعت بعد';
                            }
                        }
                        $("#d_lbl_DusrationForSend").text(title);
                        $("#d_lbl_DusrationForSend").attr('isDay', result.canSetSendDaysToEvent ? '1' : '0');
                        div_DurationForSend.classList.remove('d-none');
                    }
                    else {
                        div_DurationForSend.classList.add('d-none');
                    }


                    ////توضیحات برای کاربر
                    //if (result.descForUser) {
                    //div_DescForUser.classList.remove('d-none');
                    //}
                    //else {
                    div_DescForUser.classList.add('d-none');
                    //}
                    //ارسال پیام به آقا یا خانم
                    if (result.canSendToParent) {
                        div_Show_SendFor_Men_Or_Women.classList.remove('d-none');
                        //div_Show_SendFor_Men_Or_Women.style.visibility = 'visible';
                    }
                    else {
                        div_Show_SendFor_Men_Or_Women.classList.add('d-none');
                        //div_Show_SendFor_Men_Or_Women.style.visibility = 'hidden';
                    }
                    if (result.hidePriority) {
                        document.getElementById("div_priority").style.display = 'none';
                    } else {
                        document.getElementById("div_priority").style.display = 'block';
                    }
                    $("#d_Typeid").change();
                } else {
                    ShowError(res.message);
                }
            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }

        function _populateTagEdit(row, id, filterTypeId) {
            editData = true;
            d_id = id.toString();
            currentTypeId = filterTypeId;
            $("#d_title").val(row.title);
            $("#d_pariority").val(row.priority);
            $("#d_Typeid").val(filterTypeId);
            $("#model_basicDataHeader").text("ویرایش تگ " + row.title);
            document.getElementById("div_typeData").style.display = 'none';
            div_tagGroupForTag.style.display = 'block';
            div_DurationForSend.classList.add('d-none');
            div_DescForUser.classList.add('d-none');
            div_Show_SendFor_Men_Or_Women.classList.add('d-none');
            defaultsms.classList.add('d-none');
            fillTagGroupsCombo($('#d_tagGroupId'), function () {
                $('#d_tagGroupId').val(row.groupId.toString());
            });
            $('#kt_modal_add_customer').modal('show');
        }

        function fillTagGroupsCombo(selectEl, callback) {
            ajaxGet('/TagGroup/GetAll', function (items) {
                let opts = items.map(g => `<option value='${g.id}'>${g.title}</option>`).join('');
                selectEl.html(opts);
                if (callback) callback();
            });
        }
        function fillHallLocationCombo(selectedId, callback) {
            ajaxGet('/BasicData/Locations', function (items) {
                let opts = `<option value=''>انتخاب کنید</option>` +
                    items.map(l => `<option value='${l.id}'>${l.title}</option>`).join('');
                $('#d_hall_location').html(opts);
                if (selectedId) $('#d_hall_location').val(selectedId.toString());
                if (callback) callback();
            });
        }
        function fillHallProjectTypeCombo(selectedId, callback) {
            ajaxGet('/BasicData/ProjectTypes', function (items) {
                let opts = `<option value=''>ندارد</option>` +
                    items.map(p => `<option value='${p.id}'>${p.title}</option>`).join('');
                $('#d_hall_projecttype').html(opts);
                if (selectedId) $('#d_hall_projecttype').val(selectedId.toString());
                if (callback) callback();
            });
        }
    </script>
    <%-- این قسمت مربوط به دیتاتیبل هست --%>
    <script type="text/javascript">
        let pageIndex = 0;
        let pageSize = 10;
        $(document).ready(function () {
            $("#master_PageTitle").text("مدیریت اطلاعات پایه");
            $("#s_pageSize").val("10");
            ResetFeilds();
            fillInfo();
        });
        function fillInfo() {
            fillCmbCategories(function () {
                loadTableDataBasicData();
            });

        }
        function fillCmbCategories(callback) {
            ajaxGet('/BasicData/GetCategories', function (items) {
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');

                options += `<option value='${ProjectStatus}'>وضعیت پروژه</option>`;
                $("#d_Typeid").html(options);

                options += `<option value='${TagGroup}'>گروه تگ</option>`;
                options += `<option value='${TagConst}'>تگ</option>`;
                options += `<option value='${NotificationTemplate}'>متن پیشفرض پیام ها</option>`;
                $("#filter_typeId").html(options);
                let modalOpts = $("#d_Typeid").html() + `<option value='${TagGroup}'>گروه تگ</option>` + `<option value='${TagConst}'>تگ</option>`;
                $("#d_Typeid").html(modalOpts);


                callback();
            });
        }

        // صفحه بعد
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableDataBasicData();
        });
        // صفحه قبل
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableDataBasicData();
        });
        function refreshData() {
            pageIndex = 0;
            var filter_typeId = $("#filter_typeId").val();
            if (filter_typeId == TagConst) {
                $('#filter_tagGroupId').removeClass('d-none');
                fillTagGroupFilterCombo();
            } else {
                $('#filter_tagGroupId').addClass('d-none');
            }
            loadTableDataBasicData();
        };
        // اعمال فیلتر
        //$("#filterBtn").click(function () {

        //});
        let dataTableRows = [];
        function loadTableDataBasicData() {
            var searchText = $("#filterInput").val();
            pageSize = parseInt($("#s_pageSize").val());
            var filter_typeId = $("#filter_typeId").val();
            let route = '';
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${searchText}&category=${filter_typeId}`;
            if (filter_typeId == NotificationTemplate) {
                route = '/NotificationTemplate/GetTemplates';
            } else if (filter_typeId == ProjectStatus) {
                route = '/ProjectStatus/GetProjectStatuses';
            } else if (filter_typeId == TagGroup) {
                _loadTagGroupTable(); return;
            } else if (filter_typeId == TagConst) {
                _loadTagTable(); return;
            } else {
                route = '/BasicData/GetItems';
            }

            const tbody = $("#dt_BasicData");
            tbody.empty();
            ajaxGet(route + query, function (res) {
                dataTableRows = res.items;
                const totalRecords = res.totalCount;

                dataTableRows.forEach(row => {
                    let deleteAction = `<button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${filter_typeId}")' title='حذف'>🗑</button>`;
                    if (filter_typeId === NotificationTemplate) {
                        deleteAction = '';
                    }

                    let otherActions = '';
                    if (filter_typeId === ProjectType || filter_typeId === DesignerSteps || filter_typeId === EditorSteps || filter_typeId === AlbumSteps) {
                        otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_check_list' onclick='showCheckList(${row.id})' title='چک لیست'>📋</button>`;
                        if (filter_typeId === ProjectType) {
                            otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_rules' onclick='showRules(${row.id})' title='قوانین'>📜</button>`;
                            otherActions += `<button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_projecttype_messages' onclick='showProjectTypeMessages(${row.id})' title='پیام‌های اختصاصی این نوع پروژه'>🔔</button>`;
                        }
                    }
                    if (filter_typeId === Hall) {
                        otherActions += `<button class='btnDataTable btnDataTable-edit' onclick='openStudioShiftScheduleModal(${row.id})' title='تایم'>📋</button>`;
                    }
                    if (row.notificationTemplateId && filter_typeId !== ProjectType) {
                        otherActions += `<button class='btnDataTable btnDataTable-${(row.notificationActive ? 'success' : '-')}' data-bs-toggle='modal' data-bs-target='#kt_modal_message' onclick='showMessageModal("${row.notificationTemplateId}")' title='ارسال پیامک به مشتری'>✉️</button>`;
                        //if (row.preStepNotificationTemplateId) {
                        //    otherActions += `<button class='btnDataTable btnDataTable-message' data-bs-toggle='modal' data-bs-target='#kt_modal_message' onclick='showMessageModal("${row.notificationTemplateId}")' title='ارسال پیام'>✉️</button>`;
                        //}
                    }

                    let actions =
                        `
                <div class='action-buttons'>
                        ${otherActions}
                        <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${filter_typeId}")' title='ویرایش'>✎</button>
                        ${deleteAction}
                        </div>
                `;

                    let status = '';
                    if (row.active) {
                        status = `<div class='badge badge-light-success'>فعال</div>`;
                    } else {
                        status = `<div class='badge badge-light-danger'>غیرفعال</div>`;
                    }

                    let priority = '';
                    if (row.color) {
                        priority = `<div class="circle" style="background-color:${row.color}">${row.priority}</div>`;
                    } else {
                        priority = row.priority ? row.priority : (row.priority == 0 ? '0' : '-');
                    }

                    tbody.append(`
                        <tr>
                            <td>${row.title}</td>
                            <td>${priority}</td>
                            <td>${status}</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });

                // بروزرسانی صفحه فعلی
                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                // غیرفعال کردن دکمه‌های صفحه‌بندی در صورت نیاز
                $("#prevPageBtn").prop("disabled", !res.hasPreviousPage);
                $("#nextPageBtn").prop("disabled", !res.hasNextPage);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function _loadTagGroupTable() {
            const tbody = $("#dt_BasicData");
            tbody.empty();
            ajaxGet('/TagGroup/GetAll', function (items) {
                dataTableRows = items;
                items.forEach(row => {
                    let actions = `
                        <div class='action-buttons'>
                            <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${TagGroup}")' title='ویرایش'>✎</button>
                            <button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${TagGroup}")' title='حذف'>🗑</button>
                        </div>`;
                    let priority = '';
                    if (row.color) {
                        priority = `<div class="circle" style="background-color:${row.color}">${row.priority}</div>`;
                    } else {
                        priority = row.priority != null ? row.priority : '-';
                    }
                    let tagCountBadge = `<span class="badge badge-light-info">${row.tagCount} تگ</span>`;
                    tbody.append(`
                        <tr>
                            <td>${row.title} ${tagCountBadge}</td>
                            <td>${priority}</td>
                            <td>-</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });
                $("#pageIndex").text(1);
                $("#countAllTable").text(items.length);
                $("#prevPageBtn").prop("disabled", true);
                $("#nextPageBtn").prop("disabled", true);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function _loadTagTable() {
            const tbody = $("#dt_BasicData");
            tbody.empty();
            let groupId = $('#filter_tagGroupId').val();
            let query = groupId ? `?groupId=${groupId}` : '';
            ajaxGet('/Tag/GetAll' + query, function (items) {
                dataTableRows = items;
                items.forEach(row => {
                    let actions = `
                        <div class='action-buttons'>
                            <button class='btnDataTable btnDataTable-edit' data-bs-toggle='modal' data-bs-target='#kt_modal_add_customer' onclick='EditBasicData("${row.id}","${TagConst}")' title='ویرایش'>✎</button>
                            <button class='btnDataTable btnDataTable-delete' onclick='DeleteBasicData("${row.id}","${TagConst}")' title='حذف'>🗑</button>
                        </div>`;
                    let priority = row.priority != null ? row.priority : '-';
                    let groupBadge = '';
                    if (row.groupTitle) {
                        let bgColor = row.groupColor || '#6c757d';
                        groupBadge = `<span class="badge" style="background-color:${bgColor};color:#fff;margin-right:5px;">${row.groupTitle}</span>`;
                    }
                    tbody.append(`
                        <tr>
                            <td>${row.title} ${groupBadge}</td>
                            <td>${priority}</td>
                            <td>-</td>
                            <td>${actions}</td>
                        </tr>
                    `);
                });
                $("#pageIndex").text(1);
                $("#countAllTable").text(items.length);
                $("#prevPageBtn").prop("disabled", true);
                $("#nextPageBtn").prop("disabled", true);
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        }

        function fillTagGroupFilterCombo() {
            let filterCombo = $('#filter_tagGroupId');
            ajaxGet('/TagGroup/GetAll', function (items) {
                let opts = `<option value=''>همه گروه‌ها</option>`;
                opts += items.map(g => `<option value='${g.id}'>${g.title}</option>`).join('');
                filterCombo.html(opts);
            });
        }
    </script>


    <%--sms--%>
    <script>
        let edittingNotificationTemplateId = '';
        function showMessageModal(id) {

            let route = '/NotificationTemplate/Get';
            let query = `?id=${id}`;
            ajaxGet(route + query, function (res) {

                if (!res.success) {
                    ShowError(res.message);
                    return;
                }
                var result = res.data;
                //let userId = '';
                //if (result.users && result.users.length > 0) {
                //    userId = result.users[0];
                //}
                //fillAllUsers(userId);
                $('#chkFather').prop('checked', result.sendToFather);
                $('#chkMother').prop('checked', result.sendToMother);
                edittingNotificationTemplateId = id;
                //$("#d_title").val(result.title);
                $("#message_active").prop("checked", result.active);
                $("#txt_message").val(result.templateText);
                $("#lbl_message_keyword").text("کلید واژه ها: " + result.keywords);

                //$("#d_lbl_durationForSend").text("روز مانده به " + result.title);
                //$('#durationForSend').val(result.sendDaysToEvent);

            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        function saveNotificationTemplate() {
            const notificationTemplate = $('#txt_message').val();
            //const userId = $('#cmb_select_personel').val();
            const active = $("#message_active").prop("checked");
            const sendFather = $('#chkFather').is(':checked');
            const sendMother = $('#chkMother').is(':checked');
            //let sendDaysToEvent = parseInt($("#durationForSend").val());

            const route = '/NotificationTemplate/Update';
            //if (!userId) {
            //    toastr.warning('لطفاً شخص دریافت کننده پیام را انتخاب کنید', 'انتخاب پرسنل');
            //    return;
            //}
            let updateTemplateCommand =
            {
                id: edittingNotificationTemplateId,
                active: active,
                notificationTemplate: notificationTemplate,
                priority: 0,
                //sendDaysToEvent: sendDaysToEvent,
                sendToFather: sendFather,
                sendToMother: sendMother,
                isRemovable: true,
                isEditable: true
                //,users: [userId]
            };
            ajaxAuthCall('PUT', route, updateTemplateCommand, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }

                toastr.success('اطلاعات ذخیره شد', "موفق");
                closeModalMessage();
                loadTableDataBasicData();

            }, function (err) {

            });
        }
    </script>

    <%--check-list--%>
    <script>
        // Add a new row dynamically
        function addChecklistRow(id = '', title = '', priority = 0, active = true) {
            const container = document.getElementById("checklistItemsContainer");

            // Create new row div
            const row = document.createElement("div");
            row.classList.add("row");
            row.id = id;

            // Create the first text input
            const input1 = document.createElement("input");
            input1.type = "text";
            input1.classList.add("checklist-input");
            input1.placeholder = "عنوان";
            input1.value = title;

            // Create the second text input
            const input2 = document.createElement("input");
            input2.type = "text";
            input2.classList.add("checklist-input");
            input2.placeholder = "اولویت";
            input2.value = priority;

            // Create the second button delete
            const btnArchive = document.createElement("button");
            btnArchive.classList.add("checklist-button", "btnDataTable");

            function setDeleted(deleted) {
                if (deleted) {
                    input1.disabled = true;
                    input2.disabled = true;
                    btnArchive.classList.remove("btnDataTable-delete");
                    btnArchive.classList.add("btnDataTable-edit");
                    btnArchive.textContent = '↩️';
                    $(btnArchive).attr('status', 'undo');
                    $(row).attr('deleted', true);

                } else {
                    input1.disabled = false;
                    input2.disabled = false;
                    btnArchive.classList.remove("btnDataTable-edit");
                    btnArchive.classList.add("btnDataTable-delete");
                    btnArchive.textContent = '🗑';
                    $(btnArchive).attr('status', 'delete');
                    $(row).attr('deleted', false);
                }
            }

            setDeleted(!active);

            btnArchive.addEventListener("click", function () {
                if ($(btnArchive).attr('status') === 'delete') {
                    setDeleted(true);
                } else {
                    setDeleted(false);
                }

            });

            // Append the inputs to the row
            row.appendChild(input1);
            row.appendChild(input2);
            row.appendChild(btnArchive);

            // Append the row to the container
            container.appendChild(row);
        }

        // Save checklist function (example implementation)
        function saveChecklist() {
            const rows = document.querySelectorAll("#checklistItemsContainer .row");
            const checklistItems = [];

            rows.forEach(row => {
                const inputs = row.querySelectorAll("input");
                const item = {
                    id: row.id ? row.id : null,
                    title: inputs[0].value,
                    priority: inputs[1].value ? parseInt(inputs[1].value) : 0,
                    active: $(row).attr('deleted') === false || $(row).attr('deleted') === 'false'
                };
                checklistItems.push(item);
            });
            if (checklistItems.find(r => !r.title && r.active)) {
                toastr.warning('لطفاً عنوان را مشخص کنید', 'عنوان');
                return;
            }
            let route = '/BasicData/CreateSubItems';
            let createSubItemsCommand =
            {
                id: currentProjectTypeId,
                subItems: checklistItems
            };
            ajaxAuthCall('POST', route, createSubItemsCommand, function (res) {
                if (res.success) {
                    closeModalCheckList();
                } else {
                    toastr.error(res.message, 'خطا');
                }
            });
        }
        let currentProjectTypeId = 0;
        function showCheckList(id) {
            let row = dataTableRows.find(r => r.id === id);
            currentProjectTypeId = row.id;
            const container = document.getElementById("checklistItemsContainer");
            container.innerHTML = '';
            const modalHeader = document.getElementById("model_CheckListDataHeader");
            modalHeader.innerHTML = `چک لیست ${row.title}`;


            let query = `?id=${currentProjectTypeId}`;
            let route = '/BasicData/GetSubItems';

            ajaxGet(route + query, function (items) {
                items.forEach(item => {
                    addChecklistRow(item.id, item.title, item.priority, item.active);
                });
            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        function closeModalCheckList() {
            $('#kt_modal_check_list').modal('hide');
        }
    </script>

    <script>
        let currentNotificationTemplateId = 0;
        function showRules(id) {
            let row = dataTableRows.find(r => r.id === id);
            currentProjectTypeId = row.id;
            currentNotificationTemplateId = row.notificationTemplateId;
            $('#txt_desc').val('');
            $('#smsTemplate').val('');

            let query = `?id=${currentProjectTypeId}`;
            let route = '/BasicData/Get';

            ajaxGet(route + query, function (res) {
                if (res.success) {
                    let result = res.data;
                    $('#txt_desc').val(result.desc);
                    $('#smsTemplate').val(result.notificationTemplateText);
                }
            }, function (err) {
                console.log(err);
                ShowError("خطا در دریافت اطلاعات");
            });
        }
        async function saveRules(button) {
            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable(timeout = 256) {
                setTimeout(() => {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, timeout);
            }

            let route = '/BasicData/Get';
            setDisable();
            let success = false;
            try {
                route = `/BasicData/UpdateDesc`;
                const updateItemDescCommand = {
                    id: currentProjectTypeId,
                    desc: $('#txt_desc').val()
                };
                let res = await ajaxAuthCall('PATCH', route, updateItemDescCommand);
                if (res.success) {
                    toastr.success('اطلاعات ذخیره شد', "موفق");
                    success = true;
                } else {
                    toastr.error(res.message, "خطا");
                }
            } catch (e) {
                console.log(e);
                alert('err')
            }

            if (success) {
                success = false;
                try {
                    route = `/NotificationTemplate/UpdateText`;
                    const updateTemplateTextCommand = {
                        id: currentNotificationTemplateId,
                        text: $('#smsTemplate').val()
                    };
                    let res = await ajaxAuthCall('PATCH', route, updateTemplateTextCommand);
                    if (res.success) {
                        toastr.success('اطلاعات ذخیره شد', "موفق");
                        $('#kt_modal_rules').modal('hide');
                        success = true;
                    } else {
                        toastr.error(res.message, "خطا");
                    }
                } catch (e) {
                    console.log(e);
                    alert('err')
                }
            }
            setEnable(success ? 256 : 0);
        }
    </script>

    <%--پیام‌های اختصاصی نوع پروژه--%>
    <script>
        let projectTypeMessages = [];
        let projectTypeMessagesTypeId = 0;

        function showProjectTypeMessages(id) {
            let row = dataTableRows.find(r => r.id === id);
            if (!row) return;

            projectTypeMessagesTypeId = id;
            $('#projecttypeMessagesTitle').text(`پیام‌های اختصاصی «${row.title}»`);
            $('#projecttypeMessagesContainer')
                .html('<div class="text-muted text-center py-5">در حال دریافت اطلاعات ...</div>');

            let query = `?projectTypeId=${id}`;
            ajaxGet('/NotificationTemplate/GetProjectTypeTemplates' + query, function (res) {
                if (!res.success) {
                    ShowError(res.message);
                    return;
                }

                projectTypeMessages = res.data || [];
                renderProjectTypeMessages();
            }, function (err) {
                ShowError("خطا در دریافت اطلاعات");
            });
        }

        function renderProjectTypeMessages() {
            const container = $('#projecttypeMessagesContainer');
            container.empty();

            projectTypeMessages.forEach((item, index) => {
                const useCustom = item.customActive === true;
                const customText = item.customText || item.globalText || '';

                const keywordsHtml = (item.keywords || '')
                    .split(',')
                    .filter(k => k && k.trim())
                    .map(k => `<span class="badge bg-secondary">${k.trim()}</span>`)
                    .join(' ');

                const div = $(`
                    <div class="border rounded p-3 mb-3" id="ptm_${index}">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <div>
                                <span class="fw-bold fs-6">${item.title}</span>
                                ${item.globalActive
                                    ? '<span class="badge badge-light-success ms-2">سراسری: فعال</span>'
                                    : '<span class="badge badge-light-danger ms-2">سراسری: غیرفعال</span>'}
                            </div>
                            <label class="form-check form-switch form-check-custom form-check-solid">
                                <input class="form-check-input ptm-active" type="checkbox" ${useCustom ? 'checked' : ''} />
                                <span class="form-check-label fw-bold text-dark">متن اختصاصی این نوع پروژه</span>
                            </label>
                        </div>
                        <div class="text-muted fs-8 mb-2">کلیدواژه‌ها: ${keywordsHtml}</div>
                        <div class="text-muted fs-8 mb-2 border-dashed border p-2 rounded" style="white-space: pre-wrap;">
                            متن سراسری: ${item.globalText || '-'}
                        </div>
                        <textarea class="form-control shadow-sm ptm-text" rows="3"
                            style="font-size: 0.9rem; border-radius: 6px;"
                            placeholder="متن اختصاصی برای این نوع پروژه (در صورت فعال بودن، جای متن سراسری استفاده می شود)">${customText}</textarea>
                    </div>
                `);

                container.append(div);
            });
        }

        function saveProjectTypeMessages(button) {
            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabled');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(() => {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }

            setDisable();

            const saves = [];
            projectTypeMessages.forEach((item, index) => {
                const active = $(`#ptm_${index} .ptm-active`).is(':checked');
                const text = $(`#ptm_${index} .ptm-text`).val();

                // اگر متن اختصاصی فعال نیست و ردیف اختصاصی هم قبلا ساخته نشده، نیازی به ذخیره نیست
                if (!active && !item.customTemplateId) {
                    return;
                }

                saves.push(ajaxAuthCall('PUT', '/NotificationTemplate/UpsertProjectTypeTemplate', {
                    key: item.key,
                    projectTypeId: projectTypeMessagesTypeId,
                    text: text,
                    active: active
                }));
            });

            if (saves.length === 0) {
                toastr.info('تغییری برای ذخیره وجود ندارد');
                setEnable();
                return;
            }

            Promise.all(saves)
                .then(responses => {
                    const failed = responses.filter(r => r && r.success === false);
                    if (failed.length > 0) {
                        ShowError(failed[0].message || 'خطا در ذخیره پیام‌ها');
                    } else {
                        toastr.success('پیام‌های اختصاصی این نوع پروژه ذخیره شد', "موفق");
                        $('#kt_modal_projecttype_messages').modal('hide');
                    }
                })
                .catch(err => {
                    console.log(err);
                    ShowError('خطا در ذخیره پیام‌ها');
                })
                .finally(setEnable);
        }
    </script>

    <script>
        function openStudioShiftScheduleModal(hallId) {
            let row = dataTableRows.find(r => r.id === hallId);
            $('#modalSalonSubtitle').html(row.title);
            const today = '<%Response.Write(DateTime.Now.ToShamsi());%>';
            const [year, month, day] = today.split('/');
            loadHallCalendarData(hallId, parseInt(year), parseInt(month));
            $('#studioShiftScheduleModal').modal('show');
        }
    </script>
</asp:Content>
