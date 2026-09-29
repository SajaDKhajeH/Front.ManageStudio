<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="AddEditProject_Old.aspx.cs" Inherits="AddEditProject_Old" %>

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


    <style>
        .status-step {
            transition: all 0.3s ease;
        }

            .status-step:hover .status-circle {
                transform: scale(1.15);
            }

            .status-step.active .status-circle {
                width: 65px !important;
                height: 65px !important;
                box-shadow: 0 4px 20px rgba(0,0,0,0.25) !important;
                animation: pulse-ring 2s infinite;
            }

            .status-step.active h6 {
                font-size: 1.05rem;
                font-weight: 700 !important;
                color: #181C32 !important;
            }

            .status-step.completed .status-circle {
                background: #50CD89 !important;
            }

                .status-step.completed .status-circle span {
                    color: white !important;
                }

        @keyframes pulse-ring {
            0%, 100% {
                box-shadow: 0 4px 20px rgba(0,0,0,0.25), 0 0 0 0 rgba(62, 151, 255, 0.4);
            }

            50% {
                box-shadow: 0 4px 20px rgba(0,0,0,0.25), 0 0 0 15px rgba(62, 151, 255, 0);
            }
        }
    </style>

    <style>
        
                .worker-step {
            transition: all 0.3s ease;
        }

            .worker-step:hover .status-circle {
                transform: scale(1.15);
            }

            .worker-step.active .status-circle {
                width: 65px !important;
                height: 65px !important;
                box-shadow: 0 4px 20px rgba(0,0,0,0.25) !important;
                animation: pulse-ring 2s infinite;
            }

            .worker-step.active h6 {
                font-size: 1.05rem;
                font-weight: 700 !important;
                color: #181C32 !important;
            }

            .worker-step.completed .status-circle {
                background: #50CD89 !important;
            }

                .worker-step.completed .status-circle span {
                    color: white !important;
                }

        @keyframes pulse-ring {
            0%, 100% {
                box-shadow: 0 4px 20px rgba(0,0,0,0.25), 0 0 0 0 rgba(62, 151, 255, 0.4);
            }

            50% {
                box-shadow: 0 4px 20px rgba(0,0,0,0.25), 0 0 0 15px rgba(62, 151, 255, 0);
            }
        }
    </style>

<style>

    /* ===== کلیدهای دسترسی سریع ===== */
.quick-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 1.5rem;
}
.quick-actions .quick-btn {
    flex: 1 1 200px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
    border: 1px solid var(--bs-border-color, #e4e6ef);
    border-radius: 12px;
    background: var(--bs-body-bg, #fff);
    cursor: pointer;
    transition: all .2s ease;
    text-align: right;
}
.quick-actions .quick-btn:hover {
    border-color: var(--bs-primary, #009ef7);
    box-shadow: 0 4px 14px rgba(0,0,0,.06);
    transform: translateY(-2px);
}
.quick-actions .quick-btn i {
    width: 42px; height: 42px;
    display: grid; place-items: center;
    border-radius: 10px;
    font-size: 18px;
    background: rgba(0,158,247,.1);
    color: var(--bs-primary, #009ef7);
}
.quick-actions .quick-btn .qb-title { font-weight: 600; }
.quick-actions .quick-btn .qb-sub { font-size: 12px; color: #a1a5b7; }

/* ===== لیست ذی‌نفعان ===== */
.stakeholder-list {
    list-style: none; padding: 0; margin: 0;
    display: flex; flex-direction: column; gap: 8px;
}
.stakeholder-list li {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 12px;
    background: var(--bs-light, #f9f9f9);
    border-radius: 10px;
}
.stakeholder-list .sh-info { display: flex; flex-direction: column; }
.stakeholder-list .sh-name { font-weight: 600; }
.stakeholder-list .sh-role { font-size: 12px; color: #a1a5b7; }
.stakeholder-list .sh-remove {
    border: none; background: transparent;
    color: #f1416c; cursor: pointer; font-size: 15px;
}

/* ===== لیست فاکتورها ===== */
.invoice-list {
    list-style: none; padding: 0; margin: 0;
    display: flex; flex-direction: column; gap: 8px;
}
.invoice-list li {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px;
    border: 1px solid var(--bs-border-color, #e4e6ef);
    border-radius: 10px;
}
.invoice-list .inv-main { display: flex; flex-direction: column; gap: 2px; }
.invoice-list .inv-code { font-weight: 600; }
.invoice-list .inv-date { font-size: 12px; color: #a1a5b7; }
.invoice-list .inv-amount { font-weight: 700; }
.invoice-list .inv-actions { display: flex; gap: 6px; }

/* جمع‌بندی فاکتور */
.invoice-summary {
    border-top: 1px dashed var(--bs-border-color, #e4e6ef);
    padding-top: 12px;
    display: flex; flex-direction: column; gap: 8px;
}
.invoice-summary .summary-row {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 14px;
}
.invoice-summary .summary-row.total {
    border-top: 1px solid var(--bs-border-color, #e4e6ef);
    padding-top: 8px; font-size: 15px;
}

/* ===== اطلاعات پروژه ===== */
.info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 14px;
}
.info-item {
    display: flex; flex-direction: column; gap: 4px;
    padding: 12px;
    background: var(--bs-light, #f9f9f9);
    border-radius: 10px;
}
.info-item .info-label { font-size: 12px; color: #a1a5b7; }
.info-item .info-value { font-size: 14px; }

/* راهنمای خالی بودن */
.empty-hint {
    text-align: center; color: #a1a5b7;
    padding: 20px 0; font-size: 13px;
}

/* فیلدهای قرارداد (مخفی پیش‌فرض) */
#contractFields { display: none; }
#contractFields.is-visible { display: block; }

/* ریسپانسیو */
@media (max-width: 768px) {
    .quick-actions .quick-btn { flex: 1 1 100%; }
}



.project-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 0.75rem 1rem;
    background: #fff;
    border: 1px solid #e4e6ef;
    border-radius: 0.625rem;
    margin-bottom: 1rem;
}


/* اطلاعات: چیدمان افقی با شکست خط در صورت نیاز */
.topbar-info {
    display: flex;
    align-items: stretch;
    gap: 0.5rem;
    flex-wrap: wrap;
    flex: 1 1 auto;
}

.info-pill {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0.4rem 0.75rem;
    background: #f5f8fa;
    border: 1px solid #eef1f5;
    border-radius: 0.5rem;
    min-width: 110px;
}

.info-pill .info-label {
    font-size: 0.9rem;
    color: #99a1b7;
    white-space: nowrap;
}

.info-pill .info-value {
    font-size: 0.95rem;
    font-weight: 700;
    color: #252f4a;
}

/* دکمه‌ها کنار هم، بدون شکست */
.topbar-actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    flex: 0 0 auto;
}

/* موبایل: اطلاعات و دکمه‌ها زیر هم، تمام‌عرض */
@media (max-width: 767.98px) {
    .project-topbar {
        flex-direction: column;
        align-items: stretch;
    }
    .topbar-info {
        width: 100%;
    }
    .info-pill {
        flex: 1 1 calc(50% - 0.5rem);
        min-width: 0;
    }
    .topbar-actions {
        width: 100%;
    }
    .topbar-actions .btn {
        flex: 1 1 auto;
    }
}

.info-item.is-debtor .info-label {
    color: #d9214e !important; /* متن برچسب قرمز تیره */
}

.info-item.is-debtor .info-value {
    color: #f1416c !important; /* مقدار عددی قرمز روشن مترونیک */
    font-weight: 800;
}

.nav-pills-custom .nav-link {
    border: 1px solid var(--bs-gray-300);
    border-radius: 8px;
    color: var(--bs-gray-700);
}
.nav-pills-custom .nav-link.active {
    background: var(--bs-primary);
   
    border-color: var(--bs-primary);
    box-shadow: 0 4px 12px rgba(0,0,0,.12);
}
</style>

    <style>
                #checklistForm .form-check-input {
            transform: scale(0.9); /* یا 0.8 برای کوچکتر */
            margin-top: 0.2rem;
        }
    </style>

    <%--تب عکس ها--%>
<style>
    /* ── Wrapper ── */
.photo-sections-wrapper {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px 0;
    direction: rtl;
}

/* ── Card ── */
.section-card {
    border-radius: 12px;
    overflow: hidden;
    border: 1.5px solid #e8edf3;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    transition: box-shadow 0.2s;
}
.section-card:hover {
    box-shadow: 0 4px 16px rgba(0,0,0,0.09);
}

/* ── Header ── */
.section-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    font-weight: 700;
    font-size: 0.92rem;
}
.section-photo .section-header  { background: linear-gradient(135deg, #e8f4fd, #d0e9f9); color: #1a6fa8; }
.section-album .section-header  { background: linear-gradient(135deg, #edf7ee, #d4edd5); color: #2d7a35; }
.section-path  .section-header  { background: linear-gradient(135deg, #f5f0ff, #ede5ff); color: #6b3fba; }

.section-icon { font-size: 1rem; }
.section-title { margin: 0; font-size: 0.9rem; }

/* ── Body ── */
.section-body {
    padding: 16px;
}

/* ── Fields ── */
.field-label {
    display: block;
    font-size: 0.8rem;
    font-weight: 600;
    color: #555;
    margin-bottom: 5px;
}

.field-select,
.field-input {
    width: 100%;
    padding: 7px 10px;
    border: 1.5px solid #dde3ec;
    border-radius: 8px;
    font-size: 0.85rem;
    color: #333;
    background: #fafbfc;
    outline: none;
    transition: border-color 0.18s, box-shadow 0.18s;
    direction: rtl;
    font-family: inherit;
}
.field-select:focus,
.field-input:focus {
    border-color: #5aacf5;
    box-shadow: 0 0 0 3px rgba(90,172,245,0.15);
    background: #fff;
}
.field-input[type="number"] {
    -moz-appearance: textfield;
}
.field-input[type="number"]::-webkit-inner-spin-button,
.field-input[type="number"]::-webkit-outer-spin-button {
    opacity: 1;
}

/* ── Responsive ── */
@media (max-width: 576px) {
    .section-body { padding: 12px; }
    .photo-sections-wrapper { gap: 12px; }
}

.photo-top-row {
    display: flex;
    flex-direction: row;
    gap: 16px;
    align-items: flex-start;
}

.photo-top-row .section-card {
    flex: 1;
    min-width: 0;
}

@media (max-width: 768px) {
    .photo-top-row {
        flex-direction: column;
    }
}


    </style>
    <%--Multi Select--%>
    <style>
.multi-select {
  position: relative;
  width: 100%;
  max-width: 400px;
  font-family: inherit;
  direction: rtl;
}

.ms-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #fff;
  border: 1.5px solid #d1d5db;
  border-radius: 10px;
  cursor: pointer;
  min-height: 44px;
  transition: border-color 0.2s;
  flex-wrap: wrap;
  gap: 6px;
}

.ms-trigger:hover,
.multi-select.open .ms-trigger {
  border-color: #6366f1;
}

.ms-placeholder {
  color: #9ca3af;
  font-size: 14px;
}

.ms-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  flex: 1;
}

.ms-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 13px;
}

.ms-tag button {
  background: none;
  border: none;
  cursor: pointer;
  color: #6366f1;
  font-size: 15px;
  line-height: 1;
  padding: 0;
}

.ms-arrow {
  width: 18px;
  height: 18px;
  stroke: #6b7280;
  stroke-width: 2;
  fill: none;
  flex-shrink: 0;
  transition: transform 0.2s;
}

.multi-select.open .ms-arrow {
  transform: rotate(180deg);
}

.ms-dropdown {
  display: none;
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  left: 0;
  background: #fff;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  z-index: 999;
  overflow: hidden;
}

.multi-select.open .ms-dropdown {
  display: block;
}

.ms-search input {
  width: 100%;
  padding: 10px 14px;
  border: none;
  border-bottom: 1px solid #f3f4f6;
  outline: none;
  font-size: 14px;
  direction: rtl;
  box-sizing: border-box;
}

.ms-list {
  list-style: none;
  margin: 0;
  padding: 6px 0;
  max-height: 220px;
  overflow-y: auto;
}

.ms-list li {
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.15s;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ms-list li::before {
  content: '';
  width: 16px;
  height: 16px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  flex-shrink: 0;
  transition: all 0.15s;
}

.ms-list li.selected {
  background: #f5f3ff;
  color: #4f46e5;
}

.ms-list li.selected::before {
  background: #6366f1;
  border-color: #6366f1;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 10 8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 4l3 3 5-6' stroke='white' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 10px;
}

.ms-list li:hover:not(.selected) {
  background: #f9fafb;
}

.ms-list li.hidden {
  display: none;
}

@media (max-width: 480px) {
  .multi-select {
    max-width: 100%;
  }
  .ms-dropdown {
    position: fixed;
    top: auto;
    bottom: 0;
    right: 0;
    left: 0;
    border-radius: 16px 16px 0 0;
    border-bottom: none;
  }
}

    </style>

</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card mb-5 shadow-sm">
                    <div class="card-body p-8">
                        <!-- نوار تب‌ها -->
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
                    <div class="project-topbar">
                        <!-- اطلاعات کلیدی (منتقل‌شده به بالا) -->
                        <div class="topbar-info" id="colInfo">
                            <div class="info-pill">
                                <span class="info-label">تاریخ آخرین نوبت</span>
                                <span class="info-value" id="infoLastAppointmentDate">—</span>
                            </div>
                            <div class="info-pill">
                                <span class="info-label">ساعت آخرین نوبت</span>
                                <span class="info-value" id="infoLastAppointmentTime">—</span>
                            </div>
                            <div class="info-pill">
                                <span class="info-label">تاریخ و ساعت آخرین پرداختی</span>
                                <span class="info-value" id="infoLastPaymentDateTime">—</span>
                            </div>
                            <div class="info-pill">
                                <span class="info-label">مبلغ آخرین پرداختی</span>
                                <span class="info-value" id="infoLastPaymentAmount">—</span>
                            </div>
                            <div class="info-item" id="balanceContainer">
                                <span class="info-label">مانده بدهکاری</span>
                                <span class="info-value" id="topbarBalance">۰ تومان</span>
                            </div>
                        </div>

                       

                        <!-- دکمه‌های دسترسی سریع -->
                        <div class="topbar-actions">
                            <button 
                                type="button" 
                                class="btn btn-sm btn-light-primary" 
                                onclick="addPaymentBtnClicked();">ثبت نوبت</button>
                            <button 
                                type="button" 
                                class="btn btn-sm btn-light-primary" 
                                id="addInvoiceBtn"
                                data-bs-toggle="modal" 
                                data-bs-target="#kt_modal_add_factor" 
                                onclick="onModalInvoiceClicked();">ثبت فاکتور</button>
                            <button 
                                type="button" 
                                class="btn btn-sm btn-light-primary"
                                onclick="onBtnPaymentClicked();">ثبت پرداختی</button>
                        </div>
                    </div>

                   <div class="row g-5 project-grid">

    <!-- ── ستون ۱: اطلاعات پروژه (پهن، خودش دو ستونه) ── -->
                        <div class="col-12 col-xxl-5">
                            <div class="card card-flush h-100 shadow-sm">
                                <div class="card-header">
                                    <h3 class="card-title fw-bold">اطلاعات پروژه</h3>
                                </div>
                                <div class="card-body pt-2">
                                    <form id="projectForm">
                                        <div class="row g-4">

                                            <div class="col-md-8">
                                                <label class="form-label required">مشتری</label>
                                                <div class="family-selector-container" id="div_project_family">
                                                    <input type="text" id="project_familyDisplay" 
                                                       class="form-control" 
                                                       placeholder="اسم مشتری را بنویسید..." 
                                                       autocomplete="off" />
                                                    <!-- customer tags -->
                                                    <div class="family-tags-container" id="project_familyTags"></div>
                                                    <div class="popup-box-family" id="project_familypopupBox">
                                                        <ul class="family-list" id="project_familyList"></ul>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label required">نوع پروژه</label>
                                                <select id="projectTypeSelect" onchange="projectTypeSelectChanged();" class="form-select" required></select>
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label required">عنوان پروژه</label>
                                                <input id="projectTitle" type="text" class="form-control" required />
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label required">کد پروژه</label>
                                                <div class="input-group">
                                                    <input type="text" class="form-control" id="project_code" placeholder="فقط عدد" pattern="[0-9]*" inputmode="numeric" />
                                                    <button class="btn btn-icon btn-light-primary" type="button" id="btnGenerateNewCode" onclick="getLastProjectCode()" title="دریافت آخرین کد">
                                                        <i class="fas fa-pen-nib"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            <div class="col-md-6">
                                                <label for="startDate" class="form-label required">تاریخ پروژه</label>
                                                <input class="form-control datepicker selectedDateWithoutInitialValue" id="startDate" placeholder="تاریخ شروع" required />
                                            </div>
                                            <div class="col-md-6">
                                                <label for="endDate" class="form-label">تاریخ پایان</label>
                                                <input class="form-control datepicker selectedDateWithoutInitialValue" id="endDate" placeholder="تاریخ پایان" />
                                            </div>
                                            <!-- سوییچ‌ها -->
                                            <div class="col-12">
                                                <div class="d-flex flex-wrap gap-4 pt-2">
                                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                                        <input id="urgentCheckbox" type="checkbox" class="form-check-input" />
                                                        <span class="form-check-label fw-semibold">تحویل فوری (فورس)</span>
                                                    </label>
                                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                                        <input id="contractCheckbox" type="checkbox" class="form-check-input" onchange="toggleContractFields();" />
                                                        <span class="form-check-label fw-semibold">پروژه قرارداد دارد</span>
                                                    </label>
                                                </div>
                                            </div>

                                            <!-- فیلدهای قرارداد -->
                                            <div class="col-12" id="contractFields" style="display:none;">
                                                <div class="contract-box">
                                                    <div class="row g-3">
                                                        <div class="col-md-6">
                                                            <label class="form-label">تاریخ قرارداد</label>
                                                            <input class="form-control datepicker selectedDateWithoutInitialValue" id="contractDate" placeholder="تاریخ قرارداد" />
                                                        </div>
                                                        <div class="col-md-6">
                                                            <label class="form-label">شماره قرارداد</label>
                                                            <input type="text" class="form-control" id="contractNumber" placeholder="شماره قرارداد" />
                                                        </div>
                                                        <div class="col-12">
                                                            <label class="form-label">فایل قرارداد</label>
                                                            <div class="d-flex align-items-center gap-2">
                                                                <input id="contractImage" type="file" class="form-control" accept="image/*" onchange="handleFileUpload();" />
                                                                <button type="button" class="btn btn-icon btn-light-primary" id="btnViewImage" style="display:none;" onclick="viewUploadedImage();" title="نمایش">
                                                                    <i class="fas fa-eye"></i>
                                                                </button>
                                                                <button type="button" class="btn btn-icon btn-light-danger" id="btnDeleteImage" style="display:none;" onclick="deleteUploadedImage();" title="حذف">
                                                                    <i class="fas fa-trash"></i>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- دلیل عدم موفقیت -->
                                            <div class="col-12" id="failureReasonSection" style="display:none;">
                                                <label class="form-label required">دلیل عدم موفقیت</label>
                                                <textarea id="failureReason" class="form-control" rows="2"></textarea>
                                            </div>

                                            <div class="col-12 fv-row mt-3">
                                                <label class="fs-7 fw-semibold text-gray-700 mb-2">توضیحات پروژه</label>
                                                <textarea
                                                    id="ProjectDescription"
                                                    name="description"
                                                    class="form-control form-control-sm form-control-solid"
                                                    rows="3"
                                                    maxlength="500"
                                                    placeholder="توضیحات پروژه را وارد کنید..."
                                                    style="resize: none;"
                                                    oninput="document.getElementById('descCounter').textContent = this.value.length"></textarea>
                                                <div class="text-end mt-1">
                                                    <span class="fs-8 text-muted"><span id="descCounter">0</span>/500</span>
                                                </div>
                                            </div>

                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                             <div class="col-12 col-md-6 col-xxl-3">
                            <div class="card card-flush h-100 shadow-sm">
                                <div class="card-header">
                                    <h3 class="card-title fw-bold">ذی‌نفعان پروژه</h3>
                                    <div class="card-toolbar">
                                        <!-- دکمه افزودن ذی‌نفع با منوی سمت‌ها -->
                                        <div class="d-inline-block">
                                            <button type="button"
                                                class="btn btn-sm btn-icon btn-primary"
                                                onclick="btnOpenModalBeneficiaryClicked();"
                                                <%--data-kt-menu-trigger="click"
                                                data-kt-menu-placement="bottom-end"--%>
                                                >
                                                 <i class="fas fa-plus"></i>
                                            </button>

                                            <!-- منوی سمت‌های آتلیه -->
                                            <div class="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-200px py-3"
                                                data-kt-menu="true">

                                                <div class="menu-item px-3">
                                                    <div class="menu-content text-muted pb-2 px-3 fs-8 text-uppercase">
                                                        افزودن ذی‌نفع
                                                    </div>
                                                </div>

                                                <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('photographer'); return false;">
                                                        <i class="ki-duotone ki-camera fs-5 me-2 text-primary"><span class="path1"></span><span class="path2"></span></i>
                                                        عکاس
                                                    </a>
                                                </div>

                                                <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('designer'); return false;">
                                                        <i class="ki-duotone ki-color-swatch fs-5 me-2 text-info"><span class="path1"></span><span class="path21"></span></i>
                                                        طراح
                                                    </a>
                                                </div>

                                                <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('videographer'); return false;">
                                                        <i class="ki-duotone ki-video fs-5 me-2 text-success"><span class="path1"></span><span class="path2"></span></i>
                                                        فیلم‌بردار
                                                    </a>
                                                </div>

                                                <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('editor'); return false;">
                                                        <i class="ki-duotone ki-scissor fs-5 me-2 text-warning"><span class="path1"></span><span class="path2"></span></i>
                                                        تدوینگر
                                                    </a>
                                                </div>

                                                <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('editor'); return false;">
                                                        <i class="ki-duotone ki-scissor fs-5 me-2 text-warning"><span class="path1"></span><span class="path2"></span></i>
                                                        منشی
                                                    </a>
                                                </div>
                                                 <div class="menu-item px-3">
                                                 <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('editor'); return false;">
                                                     <i class="ki-duotone ki-scissor fs-5 me-2 text-warning"><span class="path1"></span><span class="path2"></span></i>
                                                     هلی شات
                                                 </a>
                                             </div>
                                                    <div class="menu-item px-3">
                                                    <a href="#" class="menu-link px-3" onclick="openBeneficiaryModal('editor'); return false;">
                                                        <i class="ki-duotone ki-scissor fs-5 me-2 text-warning"><span class="path1"></span><span class="path2"></span></i>
                                                        کرین
                                                    </a>
                                                </div>

                                            </div>
                                        </div>

                                    </div>
                                </div>
                                <div class="card-body pt-2">
                                    <ul class="stakeholder-list" id="stakeholderList">
                                        <!-- آیتم‌ها به صورت داینامیک تزریق می‌شوند -->
                                    </ul>
                                    <div class="empty-hint" id="stakeholderEmpty">درحال دریافت اطلاعات ...</div>
                                </div>
                            </div>
                        </div>
                       
                        <!-- ── ستون ۳: فاکتورهای پروژه ── -->
                        <div class="col-12 col-md-6 col-xxl-4">
                            <div class="card card-flush h-100 shadow-sm">
                                <div class="card-header">
                                    <h3 class="card-title fw-bold">فاکتورهای پروژه</h3>
                                </div>
                                <div class="card-body pt-2 d-flex flex-column">
                                    <ul class="invoice-list flex-grow-1" id="invoiceList">
                                        <!-- آیتم‌های فاکتور داینامیک -->
                                    </ul>
                                    <div class="empty-hint" id="invoiceEmpty">درحال دریافت اطلاعات ...</div>

                                    <!-- جمع‌بندی -->
                                    <div class="invoice-summary mt-4">
                                        <div class="summary-row">
                                            <span>جمع فاکتورها</span>
                                            <span class="fw-bold" id="sumInvoices">۰ تومان</span>
                                        </div>
                                        <div class="summary-row">
                                            <span>مجموع تخفیف‌ها</span>
                                            <span class="fw-bold text-danger" id="sumDiscounts">۰ تومان</span>
                                        </div>
                                        <div class="summary-row total">
                                            <span>مبلغ قابل پرداخت</span>
                                            <span class="fw-bold text-success" id="sumPayable">۰ تومان</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
            <ul class="nav nav-tabs mt-4" id="projectTabs" role="tablist">
    <li class="nav-item ShowWhenRegisteredProject" id="li-tab-payments">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-payments">💵 پرداختی‌ها
            <span class="badge bg-secondary ms-1" id="count-payments">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-photos">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-photos">📷 عکس‌ها
            <span class="badge bg-secondary ms-1" id="count-photos">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-videos">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-videos">🎥 فیلم‌ها
            <span class="badge bg-secondary ms-1" id="count-videos">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-locations">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-locations">📍 لوکیشن‌ها
            <span class="badge bg-secondary ms-1" id="count-locations">0</span>
        </a>
    </li>
    <li class="nav-item ShowWhenRegisteredProject" id="li-tab-notes">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-notes">📝 نوبت‌ها
            <span class="badge bg-secondary ms-1" id="count-notes">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-materials">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-materials">🔌 تجهیزات
            <span class="badge bg-secondary ms-1" id="count-materials">0</span>
        </a>
    </li>
    <li class="nav-item ShowWhenRegisteredProject" id="li-tab-sms">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-sms">✉️ پیامک‌ها
            <span class="badge bg-secondary ms-1" id="count-sms">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-tag">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-tag">📄 تگ‌ها
            <span class="badge bg-secondary ms-1" id="count-tag">0</span>
        </a>
    </li>
    <li class="nav-item ShowWhenRegisteredProject" id="li-tab-logs">
        <a class="nav-link" data-bs-toggle="tab" href="#tab-logs">📄 لاگ‌ها
            <span class="badge bg-secondary ms-1" id="count-logs">0</span>
        </a>
    </li>
    <li class="nav-item" id="li-tab-checklist">
        <a class="nav-link" onclick="showCheckList();" data-bs-toggle="tab" href="#tab-checklist">📋 چک‌لیست
            <span class="badge bg-secondary ms-1" id="count-checklist">0</span>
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
                                    <button class="btn btn-primary" onclick="btnOpenModalPhotoClicked('',false)" data-bs-toggle="modal" data-bs-target="#modalAddPhoto">➕ افزودن عکس</button>
                                    <button class="btn btn-primary" onclick="btnMultiPhotoAdd();">➕ افزودن چندتایی عکس ها</button>
                                    <input type="file" hidden="hidden" id="folderPicker" webkitdirectory="" multiple="">
                                </div>
                            </div>

                            <!-- 🔽 فیلترها و آدرس عکس‌ها -->
                            <%--<div class="row mb-3">
                                <!-- انتخاب طراح -->
                                <div class="col-md-3">
                                    <label for="cmb-designer" class="form-label">انتخاب طراح:</label>
                                    <select id="cmb-designer" class="form-select">
                                        <option value="">انتخاب طراح</option>
                                    </select>
                                </div>

                                <div class="col-md-3">
                                    <label for="cmb-album-designer" class="form-label">انتخاب طراح آلبوم:</label>
                                    <select id="cmb-album-designer" class="form-select">
                                        <option value="">انتخاب طراح آلبوم</option>
                                    </select>
                                </div>
                                <!-- ورودی آدرس عکس -->
                                <div class="col-md-6">
                                    <label for="photoBaseDir" class="form-label">آدرس اصلی عکس‌ها:</label>
                                    <input type="text" id="photoBaseDir" class="form-control" placeholder="مثلاً: /uploads/photos/">
                                </div>
                            </div>--%>

                            <div class="photo-sections-wrapper">
                                <div class="photo-top-row">
                                        <!-- بخش عکس -->
                                        <div class="section-card section-photo">
                                            <div class="section-header">
                                                <span class="section-icon">📷</span>
                                                <h6 class="section-title">عکس</h6>
                                            </div>
                                            <div class="section-body">
                                                <div class="row g-3">
                                                    <div class="col-md-6 col-12">
                                                        <label class="field-label">طراح عکس‌ها</label>
                                                        <select id="cmb-designer" class="field-select">
                                                            <option value="">انتخاب طراح</option>
                                                        </select>
                                                    </div>
                                                    <div class="col-md-6 col-12">
                                                        <label class="field-label">مدت زمان عکاسی</label>
                                                        <select id="cmb-photo-duration" class="field-select">
                                                            <option value="">انتخاب مدت زمان</option>
                                                            <option value="1">۱ ساعت</option>
                                                            <option value="2">۲ ساعت</option>
                                                            <option value="3">۳ ساعت</option>
                                                            <option value="4">۴ ساعت</option>
                                                            <option value="5">۵ ساعت</option>
                                                            <option value="6">۶ ساعت</option>
                                                        </select>
                                                    </div>
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">تعداد عکس انتخابی</label>
                                                        <input type="number" id="txt-selected-photos" class="field-input" placeholder="مثلاً: ۱۰۰" min="0">
                                                    </div>
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">تعداد تم</label>
                                                        <input type="number" id="txt-theme-count" class="field-input" placeholder="مثلاً: ۵" min="0">
                                                    </div>
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">تعداد شات عکاسی</label>
                                                        <input type="number" id="txt-shot-count" class="field-input" placeholder="مثلاً: ۳۰۰" min="0">
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- بخش آلبوم -->
                                        <div class="section-card section-album">
                                            <div class="section-header">
                                                <span class="section-icon">📖</span>
                                                <h6 class="section-title">آلبوم</h6>
                                            </div>
                                            <div class="section-body">
                                                <div class="row g-3">
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">طراح آلبوم</label>
                                                        <select id="cmb-album-designer" class="field-select">
                                                            <option value="">انتخاب طراح آلبوم</option>
                                                        </select>
                                                    </div>
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">سایز آلبوم</label>
                                                        <select id="cmb-album-size" class="field-select">
                                                        </select>
                                                    </div>
                                                    <div class="col-md-4 col-12">
                                                        <label class="field-label">نوع آلبوم</label>
                                                        <select id="cmb-album-type" class="field-select">
                                                        </select>
                                                    </div>
                                                    <div class="col-md-6 col-12">
                                                        <label class="field-label">تعداد برگ</label>
                                                        <input type="number" id="txt-page-count" class="field-input" placeholder="مثلاً: ۳۰" min="0">
                                                    </div>
                                                    <div class="col-md-6 col-12">
                                                        <label class="field-label">برگ اضافی</label>
                                                        <input type="number" id="txt-extra-pages" class="field-input" placeholder="مثلاً: ۵" min="0">
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                 </div>

                            <!-- آدرس اصلی عکس‌ها -->
                            <div class="section-card section-path">
                                <div class="section-header">
                                    <span class="section-icon">📁</span>
                                    <h6 class="section-title">آدرس اصلی عکس‌ها</h6>
                                </div>
                                <div class="section-body">
                                    <input type="text" id="photoBaseDir" class="field-input" placeholder="مثلاً: /uploads/photos/">
                                </div>
                            </div>
                        </div>



                            <!-- 🔽 جدول عکس‌ها -->
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>کد</th>
                                        <th>توضیح کوتاه</th>
                                        <th>عکاس</th>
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
                        <div class="tab-pane fade" id="tab-checklist">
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
                                <%--<button class="btn btn-primary" onclick="onModalSetTurnClicked();">➕ افزودن نوبت</button>--%>
                            </div>
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>تاریخ</th>
                                        <th>ساعت</th>
                                        <th id="col-schedule-deposit">مبلغ بیعانه</th>
                                        <th>توضیحات</th>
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
                                        <th>تاریخ و ساعت واریز</th>
                                        <th>ثبت کننده</th>
                                        <th>عملیات</th>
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

                        <!-- تب تگ‌ها -->
                        <div class="tab-pane fade" id="tab-tag">
                            <div class="tag-selector" id="tagSelector">
                                <!-- گروه‌ها اینجا رندر می‌شن -->
                            </div>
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
                        <div class="mb-3" id="div_pictureCode">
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
                             <label class="form-label">عکاسی در نوبت</label>
                             <select id="cmb-schedules-for-photography" class="form-select">
                             </select>
                         </div>
                        <div class="mb-3" id="div_choosePicture">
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
                            <select name="status" id="cmb-beneficiary-roles" class="form-select">
                            </select>
                            <%--Multi Select--%>
                <%--            <div class="multi-select" id="myMultiSelect">
                              <div class="ms-trigger">
                                <span class="ms-placeholder">انتخاب کنید...</span>
                                <svg class="ms-arrow" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>
                              </div>
                              <div class="ms-dropdown">
                                <div class="ms-search">
                                  <input type="text" placeholder="جستجو...">
                                </div>
                                <ul class="ms-list">
                                  <li data-value="1">گزینه اول</li>
                                  <li data-value="2">گزینه دوم</li>
                                  <li data-value="3">گزینه سوم</li>
                                  <li data-value="4">گزینه چهارم</li>
                                  <li data-value="5">گزینه پنجم</li>
                                </ul>
                              </div>
                            </div>--%>


                            <div class="multi-select">

                                <div class="select-box" id="selectBox">
                                    <input
                                        type="text"
                                        id="searchInput"
                                        class="search-input"
                                        placeholder="جستجو..."
                                    >
                                </div>

                                <div class="dropdown" id="cmb-beneficiary"></div>

                            </div>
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
    <div class="modal fade" id="modalInvoiceDetail" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">جزئیات فاکتور</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="invoiceDetailBody"></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button>
            </div>
        </div>
    </div>
</div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">

    <%--Multi Select--%>
    <script>
        class MultiSelect {
  constructor(el) {
    this.el = typeof el === 'string' ? document.querySelector(el) : el;
    this.selected = new Map(); // value -> label
    this._init();
  }

  _init() {
    const trigger = this.el.querySelector('.ms-trigger');
    const searchInput = this.el.querySelector('.ms-search input');
    const items = this.el.querySelectorAll('.ms-list li');

    // باز/بسته کردن
    trigger.addEventListener('click', () => this.toggle());

    // جستجو
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      items.forEach(li => {
        li.classList.toggle('hidden', !li.textContent.toLowerCase().includes(q));
      });
    });

    // انتخاب آیتم
    items.forEach(li => {
      li.addEventListener('click', () => {
        const val = li.dataset.value;
        const label = li.textContent.trim();
        if (this.selected.has(val)) {
          this.selected.delete(val);
          li.classList.remove('selected');
        } else {
          this.selected.set(val, label);
          li.classList.add('selected');
        }
        this._renderTags();
      });
    });

    // بستن با کلیک بیرون
    document.addEventListener('click', (e) => {
      if (!this.el.contains(e.target)) this.close();
    });
  }

  _renderTags() {
    const trigger = this.el.querySelector('.ms-trigger');
    let tagsDiv = trigger.querySelector('.ms-tags');
    const placeholder = trigger.querySelector('.ms-placeholder');

    if (this.selected.size === 0) {
      if (tagsDiv) tagsDiv.remove();
      placeholder.style.display = '';
      return;
    }

    placeholder.style.display = 'none';
    if (!tagsDiv) {
      tagsDiv = document.createElement('div');
      tagsDiv.className = 'ms-tags';
      trigger.insertBefore(tagsDiv, trigger.querySelector('.ms-arrow'));
    }

    tagsDiv.innerHTML = '';
    this.selected.forEach((label, val) => {
      const tag = document.createElement('span');
      tag.className = 'ms-tag';
      tag.innerHTML = `${label}<button data-val="${val}">&times;</button>`;
      tag.querySelector('button').addEventListener('click', (e) => {
        e.stopPropagation();
        this.selected.delete(val);
        this.el.querySelector(`li[data-value="${val}"]`).classList.remove('selected');
        this._renderTags();
      });
      tagsDiv.appendChild(tag);
    });
  }

  toggle() {
    this.el.classList.toggle('open');
  }

  close() {
    this.el.classList.remove('open');
  }

  // دریافت مقادیر انتخاب‌شده
  getValues() {
    return [...this.selected.keys()];
  }

  getLabels() {
    return [...this.selected.values()];
  }

  getSelected() {
    return [...this.selected.entries()].map(([value, label]) => ({ value, label }));
  }
}

    </script>


    <script>

        const selectedBeneficiaries = [];

        const dropdown = document.getElementById("cmb-beneficiary");
        const selectBox = document.getElementById("selectBox");
    const searchInput = document.getElementById("searchInput");

        function renderOptions(filter = "") {
            if (!filter)
                return;

            const query = '?role=' + encodeURIComponent(filter);

            ajaxGet('/User/GetAllUsers' + query, function (users) {

                dropdown.innerHTML = "";
                users.forEach(user => {

                    const div = document.createElement("div");

                    div.className =
                        "option" +
                        (selectedBeneficiaries.some(x => x.id === user.id) ? " selected" : "");

                    const roleTitle = $('#cmb-beneficiary-roles option:selected').text();
                    const roleId = $('#cmb-beneficiary-roles').val();
                    const role =
                    {
                        id: roleId,
                        title: roleTitle
                    };
                    div.textContent = user.title;
                    div.onclick = () => toggleItem({ id: user.id, title: user.title, role: role });
                    dropdown.appendChild(div);
                });
            });
        }

function renderTags() {

    [...selectBox.querySelectorAll(".tag")].forEach(t => t.remove());

    selectedBeneficiaries.forEach(item => {

        const tag = document.createElement("div");
        tag.className = "tag";

        tag.innerHTML = `
            ${item.title}
            <button type="button">&times;</button>
        `;

        tag.querySelector("button").onclick = e => {
            e.stopPropagation();

            const index = selectedBeneficiaries.findIndex(x => x.id === item.id);

            if(index > -1){
                selectedBeneficiaries.splice(index,1);
            }

            renderTags();
            renderOptions();
        };

        selectBox.insertBefore(tag, searchInput);
    });
}

function toggleItem(item){

    const index = selectedBeneficiaries.findIndex(x => x.id === item.id);

    if (index > -1){
        selectedBeneficiaries.splice(index,1);
    } else{
        selectedBeneficiaries.push(item);
    }

    renderTags();
    renderOptions();
}

selectBox.addEventListener("click", () => {
    dropdown.classList.add("active");
    searchInput.focus();
});

searchInput.addEventListener("input", e => {
    renderOptions();
});

document.addEventListener("click", e => {

    if(!e.target.closest(".multi-select")){
        dropdown.classList.remove("active");
    }

});

renderOptions();
    </script>


    <script>

        function openBeneficiaryModal(role) {
            // role یکی از این مقادیر است: photographer | designer | videographer | editor
            // اینجا مدال خودت را باز کن و نقش را به آن پاس بده
            // نمونه:
            // const modal = new bootstrap.Modal(document.getElementById('beneficiaryModal'));
            // document.getElementById('beneficiaryRole').value = role;
            // modal.show();

            console.log('نقش انتخاب‌شده:', role);
        }

        function toToman(value) {
            const n = Number(value) || 0;
            return n.toLocaleString("fa-IR") + " تومان";
        }

        function updateFinancialVisuals(balanceAmount) {
            const container = document.getElementById('balanceContainer');
            const balanceDisplay = document.getElementById('topbarBalance');

            // نمایش عدد مانده
            balanceDisplay.textContent = toToman(balanceAmount);

            if (balanceAmount > 0) {
                // اگر بدهکار بود، کلاس قرمز را اضافه کن
                container.classList.add('is-debtor');
            } else {
                // اگر تسویه یا بستانکار بود، کلاس را حذف کن
                container.classList.remove('is-debtor');
            }
        }

        // کمک‌تابع: نمایش/پنهان کل یک ستون بر اساس داشتن داده
        function toggleColumn(colId, hasData) {
            const col = document.getElementById(colId);
            if (col) col.style.display = hasData ? '' : 'none';
        }

        function showInvoiceDetail(id) {


            // let query = `?id=${id}`;
            // ajaxGet('/Invoice/Get' + query, function (res) {

            //     if (!res.success) {
            //         ShowError(res.message);
            //         return;
            //     }

            //     $('#modalInvoiceHeader').html('ویرایش فاکتور');
            //     $('#modalInvoiceBody').removeAttr('hidden');
            //     $('#modalInvoiceFooter').removeAttr('hidden');

            //     factorId_factor = id;

            //     let data = res.data;

            //     $("#master_PageTitle").text("جزئیات فاکتور " + data.invoiceNumber);
            //     $("#factor_Date").val(data.date);
            //     $("#factor_Desc").val(data.desc);

            //     if (data.discountPercent > 0) {
            //         $("#factor_discountPercent").val(data.discountPercent);
            //         $('input[name="discountType"][value="percent"]').prop('checked', true);
            //     } else {
            //         $("#factor_discountAmount").val(data.discountPrice);
            //         $('input[name="discountType"][value="amount"]').prop('checked', true);
            //     }


            //     Productitems = data.invoiceDetails;
            //     switchDiscountType();


            //     invoiceTaxPercent = data.taxPercent;
            //     if (invoiceTaxPercent > 0) {
            //         updateTable();
            //         setTaxVisibility(invoiceTaxPercent);
            //     }
            //     $('#chkTax').prop('checked', invoiceTaxPercent > 0);

            // }, function (err) {
            //     alert("error1");
            // });


            // نمایش loading
            $('#invoiceDetailBody').html('<div class="text-center"><span class="spinner-border"></span></div>');
            new bootstrap.Modal('#modalInvoiceDetail').show();

            const query = `?id=${id}`;
            ajaxGet('/Invoice/Get' + query, function (res) {

                    if (!res.success) {
                        ShowError(res.message);
                        return;
                }
                var inv = res.data;
                var items = inv.invoiceDetails;

                var rows = items.map(item => `
            <tr>
                <td>${item.productTitle}</td>
                <td>${item.count}</td>
                <td>${toToman(item.price)}</td>
                <td>${toToman(item.count * item.price)}</td>
            </tr>
        `).join('');

                let sumInvoice = 0;
                for (var i = 0; i < items.length; i++) {
                    sumInvoice += (items[i].count * items[i].price);
                }

                $('#invoiceDetailBody').html(`
            <p><strong>فاکتور:</strong> ${inv.invoiceNumber} &nbsp;|&nbsp; <strong>تاریخ:</strong> ${convertEnglishToPersianNumbers(inv.date)}</p>
            <table class="table table-bordered table-sm">
                <thead><tr><th>شرح</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <div class="text-end"><strong>مبلغ نهایی: ${toToman(sumInvoice - inv.sumDiscount)}</strong></div>
        `);
            // }).fail(function () {
            //     $('#invoiceDetailBody').html('<div class="alert alert-danger">خطا در دریافت اطلاعات</div>');
            });
        }



        // function renderInvoiceSummary() {
        //     const total = projectState.invoices
        //         .reduce((s, i) => s + (Number(i.amount) || 0), 0);
        //     const discount = projectState.invoices
        //         .reduce((s, i) => s + (Number(i.discount) || 0), 0);
        //     var payable = total - discount;

        //     var set = (id, val) => {
        //         const el = document.getElementById(id);
        //         if (el) el.textContent = toToman(val);
        //     };
        //     set('sumInvoices', total);
        //     set('sumDiscounts', discount);
        //     set('sumPayable', payable);
        // }

    </script>

    <script>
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
                let stepTypeId = $('#checklistForm').attr('stepTypeId');
                let number = $('#checklistForm').attr('number');
                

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
                        showChangeStep(number);
                    } else {
                        $(checklistCancel).trigger('click');
                    }
                }
                setDisable();

                let method = 'PUT';
                let route;

                if (stepTypeId == DesignerSteps) {
                    route = '/ProjectWorker/DesignerSetCheckListDone';
                } else if (stepTypeId == EditorSteps) {
                    route = '/ProjectWorker/EditorSetCheckListDone';
                } else if (stepTypeId == AlbumSteps) {
                    route = '/ProjectWorker/AlbumDesignerSetCheckListDone';
                }

                ajaxAuthCall(method, route, checkListDoneCommand, function (res) {
                    if (res.success) {
                        currentStepId = targetStep;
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

            checklistCancel.addEventListener('click', () => {
                
            });

            // اگه مودال بسته بشه بدون ثبت هم کارت برگرده
            document.getElementById('checklistModal').addEventListener('hidden.bs.modal', () => {
              
            });
        }
        function cleanupChecklistState() {
        }
    </script>

    <script>
        const DesignerSteps = '120';
        const EditorSteps = '130';
        const AlbumSteps = '140';

        function changeStep(targetStepId, stepTypeId, number, isClicked) {
            if (isClicked) {
                showProgress();
                let changeStepCommand =
                {
                    id: projectId,
                    targetStepId: targetStepId
                };

                let route;

                if (stepTypeId == DesignerSteps) {
                    route = '/ProjectWorker/ChangeDesignerStep';
                } else if (stepTypeId == EditorSteps) {
                    route = '/ProjectWorker/ChangeEditorStep';
                } else if (stepTypeId == AlbumSteps) {
                    route = '/ProjectWorker/ChangeAlbumStep';
                }
                ajaxAuthCall('PATCH', route, changeStepCommand, function (res) {
                    hideProgress();
                    if (!res.success) {
                        ShowError(res.message);
                        return;
                    }


                    let data = res.data;
                    let isGoingNext = true;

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
                        $('#checklistForm').attr('number', number);
                        $('#checklistForm').attr('stepTypeId', stepTypeId);
                        $('#checklistForm').attr('currentStep', currentStepId);
                        $('#checklistForm').attr('targetStep', targetStepId);
                        
                        $('#checklistForm').html(htmlCheckList);

                        const checklistForm = document.getElementById('checklistForm');
                        checklistForm.reset();
                        document.getElementById('checklistSubmit').disabled = true;

                        const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
                        checklistModal.show();
                    } else {
                        currentStepId = targetStepId;
                        let msg = '';
                        if (stepTypeId == DesignerSteps) {
                            msg = 'مرحله آماده سازی عکس تغییر کرد';
                        } else if (stepTypeId == EditorSteps) {
                            msg = 'مرحله آماده سازی فیلم تغییر کرد';
                        } else if (stepTypeId == AlbumSteps) {
                            msg = 'مرحله آماده سازی آلبوم تغییر کرد';
                        }
                        toastr.success(msg);
                        showChangeStep(number, stepTypeId);
                    }
                    
                });
            } else {
                showChangeStep(number, stepTypeId);
            }
        }

        function showChangeStep(number, stepTypeId) {
            const allSteps = document.querySelectorAll(`.worker-step_${stepTypeId}`);
            const selectedStep = document.querySelector(`.worker-step_${stepTypeId}[data-status="${number}"]`);
            const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

            // ریست همه
            allSteps.forEach(step => {
                step.classList.remove('active', 'completed');
                const circle = step.querySelector('.status-circle');
                const title = step.querySelector('h6');
                const number = circle.querySelector('span');

                circle.style.width = '50px';
                circle.style.height = '50px';
                circle.style.background = step.color;
                number.style.color = '#A1A5B7';
                title.style.color = '#A1A5B7';
            });

            // علامت‌گذاری مراحل گذشته
            allSteps.forEach(step => {
                const order = parseInt(step.getAttribute('data-order'));
                const circle = step.querySelector('.status-circle');
                const number = circle.querySelector('span');
                const title = step.querySelector('h6');

                if (order < selectedOrder) {
                    step.classList.add('completed');
                    circle.style.background = step.color;
                    number.style.color = 'white';
                    title.style.color = step.color;
                }
            });

            // فعال کردن وضعیت فعلی
            selectedStep.classList.add('active');
            const activeCircle = selectedStep.querySelector('.status-circle');
            const activeNumber = activeCircle.querySelector('span');
            const activeTitle = selectedStep.querySelector('h6');
            let selectedItem = stepColors[number - 1];

            activeCircle.style.background = selectedItem.color;
            activeNumber.style.color = 'white';
            activeTitle.style.color = '#181C32';

            // به‌روزرسانی خط پیشرفت
            const progressLine = document.getElementById(`progress_step_line_${stepTypeId}`);
            const progressPercent = ((selectedOrder - 1) / (allSteps.length - 1)) * 100;
            progressLine.style.width = progressPercent + '%';


            progressLine.style.background = selectedItem.color;
            progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
        }
    </script>

    <script>
        // رنگ‌های هر وضعیت
        //const statusColors = {
        //    '1': '#3E97FF',  // در حال انجام - آبی
        //    '2': '#A1A5B7',  // شروع نشده - خاکستری
        //    '3': '#FFC700',  // در انتظار تسویه - زرد
        //    '4': '#7239EA',  // آماده برای طراحی - بنفش
        //    '5': '#50CD89',  // موفق - سبز
        //    '6': '#F1416C'   // ناموفق - قرمز
        //};
        let statusColors = [];
        function changeProjectStatus(statusId, number, isClicked) {
            if (isClicked) {
                showProgress();
                let changeProjectStatusCommand =
                {
                    id: projectId,
                    statusId: statusId
                };

                let route = '/Project/ChangeStatus';
                ajaxAuthCall('PATCH', route, changeProjectStatusCommand, function (res) {
                    hideProgress();
                    if (!res.success) {
                        ShowError(res.message);
                        return;
                    }
                    toastr.success('تغییر وضعیت پروژه ذخیره شد');
                    showChangeProjectStatus(number);
                    setTimeout(function () {
                        window.location.reload();
                    }, 59);
                });
            } else {
                showChangeProjectStatus(number);
            }
        }

        function showChangeProjectStatus(number) {
            const allSteps = document.querySelectorAll('.status-step');
            const selectedStep = document.querySelector(`.status-step[data-status="${number}"]`);
            const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

            // ریست همه
            allSteps.forEach(step => {
                step.classList.remove('active', 'completed');
                const circle = step.querySelector('.status-circle');
                const title = step.querySelector('h6');
                const number = circle.querySelector('span');

                circle.style.width = '50px';
                circle.style.height = '50px';
                circle.style.background = step.color;
                number.style.color = '#A1A5B7';
                title.style.color = '#A1A5B7';
            });

            // علامت‌گذاری مراحل گذشته
            allSteps.forEach(step => {
                const order = parseInt(step.getAttribute('data-order'));
                const circle = step.querySelector('.status-circle');
                const number = circle.querySelector('span');
                const title = step.querySelector('h6');

                if (order < selectedOrder) {
                    step.classList.add('completed');
                    circle.style.background = step.color;
                    number.style.color = 'white';
                    title.style.color = step.color;
                }
            });

            // فعال کردن وضعیت فعلی
            selectedStep.classList.add('active');
            const activeCircle = selectedStep.querySelector('.status-circle');
            const activeNumber = activeCircle.querySelector('span');
            const activeTitle = selectedStep.querySelector('h6');
            let selectedItem = statusColors[number - 1];

            activeCircle.style.background = selectedItem.color;
            activeNumber.style.color = 'white';
            activeTitle.style.color = '#181C32';

            // به‌روزرسانی خط پیشرفت
            const progressLine = document.getElementById('progress_line');
            const progressPercent = ((selectedOrder - 1) / (allSteps.length - 1)) * 100;
            progressLine.style.width = progressPercent + '%';

            // تغییر رنگ خط پیشرفت بر اساس وضعیت
            if (selectedItem.failed) {
                progressLine.style.background = selectedItem.color;
            } else if (selectedItem.isSuccess) {
                progressLine.style.background = selectedItem.color;
            } else {
                progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
            }
        }
    </script>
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
            const approvalStatus = confirm("آیا مشتری قوانین را تایید کرده‌اند؟");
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
            let btn = $('#btnSubmitLog');
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }
            //const stage = document.getElementById('logStage').value;
            const text = document.getElementById('logText').value.trim();

            if (text.length < 10) {
                toastr.warning('توضیحات باید حداقل ۱۰ حرف باشد.');
                return;
            }


            if (!projectId) {
                toastr.error('شناسه پروژه سمت کلاینت یافت نشد!');
                return;
            }

            setDisable();

            let method = 'POST';
            let route = '/Project/CreateLog';

            let createWorkerDesc =
            {
                projectId: projectId,
                text: text
            };

            ajaxAuthCall(method, route, createWorkerDesc, function (res) {
                if (res.success) {
                    document.getElementById('logText').value = '';
                    setEnable();
                    document.getElementById('addLogPopover').style.display = 'none';
                    showLogsAsync();
                } else {
                    ShowError(res.message);
                    setEnable();
                }
            }, function (err) {
                ShowError(err.responseText || err.statusText);
                console.log(err);
                setEnable();
            });
        }

        function fillProjectTitle() {
            if (projectId === '') {
                const family = $('#project_familyDisplay').attr("data-family-title");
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
                                       <button class="btn-popup" title="توضیحات" onclick="togglePopup(this)">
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
        var beneficiaries = [];//id,desc,expense,beneficiary
        
        function btnOpenModalBeneficiaryClicked() {

             $('#txt-beneficiary-expense').val('');
             $('#txt-beneficiary-desc').val('');
            $('#modalAddBeneficiary').modal('show');

            showBeneficiaryRoles();
        }
        function showBeneficiaryRoles() {
            ajaxGet('/Role/GetAllRoles', function (items) {

                // var filtered = items.filter(item =>
                //     !beneficiaries.some(b => b.beneficiary.id == item.id)
                // );

                //     let edittingBeneficiary = items
                //         .filter(x => x.id == beneficiary.beneficiary.id);

                //     filtered.push(edittingBeneficiary[0]);
                // }

                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-beneficiary-roles').html(options);

                $('#cmb-beneficiary-roles').on('change', function () {
                    renderOptions(this.value);
                });

                renderTags();
                renderOptions();
            });
        }
        function btnSubmitModalBeneficiaryClicked() {
            for (var i = 0; i < selectedBeneficiaries.length; i++) {
                const beneficiary = selectedBeneficiaries[i];

                const beneficiaryId = beneficiary.id;
                if (!beneficiaryId) {
                    toastr.warning('لطفاً ابتدا ذی نفع را انتخاب کنید', 'ذی نفع')
                    return;
                }
                const localId = generateGUID();
                const beneficiaryTitle = beneficiary.title;
                 const expense = parseFloat($('#txt-beneficiary-expense').val().replace(/[\s,]/g, '') || '0');
                 const desc = $('#txt-beneficiary-desc').val();

                const index = beneficiaries.findIndex(x => x.beneficiary.id === beneficiaryId);

                if (index >= 0) {
                    beneficiaries[index].beneficiary = { id: beneficiaryId, title: beneficiaryTitle };
                    beneficiaries[index].expense = expense;
                    beneficiaries[index].desc = desc;
                    beneficiaries[index].role = beneficiary.role;

                } else {
                    beneficiaries.push({
                        id: null,
                        localId: localId,
                        beneficiary: { id: beneficiaryId, title: beneficiaryTitle },
                        expense: expense,
                        desc: desc,
                        role: beneficiary.role
                    });
                }
                isFormDirty = true;
                $('#modalAddBeneficiary').modal('hide');
            }

            for (var i = 0; i < beneficiaries.length; i++) {
                const index = selectedBeneficiaries.findIndex(x => x.id === beneficiaries[i].beneficiary.id);
                if (index < 0) {
                    beneficiaries.splice(i, 1);
                }
            }

            showBeneficiaries();
        }
        
        function showBeneficiaries() {
            let html = '';
            $('#stakeholderList').html(html);
            if (beneficiaries.length === 0) {
                $('#stakeholderEmpty').html('هنوز ذی‌نفعی اضافه نشده است.');
            } else {
                $('#stakeholderEmpty').html('');
            }
            
            
            html = beneficiaries.map(item =>
                `
        <li data-id="${item.localId}">
            <div class="sh-info">
                <span class="sh-name">${item.beneficiary.title}</span>
                <span class="sh-role">${item.role.title}</span>
            </div>
            <button type="button" class="sh-remove" data-id="${item.localId}" onclick="btnDeleteBeneficiaryClicked('${item.localId}')">
                <i class="ki-outline bi-trash"></i>
            </button>
        </li>
                    `
            ).join('');

            $('#stakeholderList').html(html);
        }
        function btnDeleteBeneficiaryClicked(localId) {
            if (confirm('از حذف ذی نفع اطمینان دارید ؟')) {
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
            $('#invoiceList').html('');
            $('#invoiceEmpty').html('درحال دریافت اطلاعات ...');

            if (!projectId) {
                $('#invoiceEmpty').html('هنوز پروژه ثبت نشده');
                return;
            }

            const route = `/Invoice/InvoicesOfProject`;
            let query = `?projectId=${projectId}`;

            $('#col-sum-price').html(`مجموع فاکتور (${currency})`);
            $('#col-sum-discount').html(`تخفیف (${currency})`);
            $('#col-tax').html(`مالیات (${currency})`);

            await ajaxGet(route + query, function (items) {
                renderInvoiceSummary(items);
                if (items && items.length > 0) {
                    let html = items.map(generateInvoiceRow).join('');
                    $('#invoiceList').html(html);
                    $('#invoiceEmpty').html('');
                } else {
                    $('#invoiceEmpty').html('هنوز فاکتوری ثبت نشده است.');
                }
                
            });
        }
        function generateInvoiceRow(inv) {

            return `

<li data-id="${inv.id}">
        <div class="inv-main">
            <span class="inv-code">#${inv.code}</span>
            <span class="inv-date">${convertEnglishToPersianNumbers(inv.date)}</span>
        </div>
        <div class="inv-amounts">
            <span class="inv-amount">${PersianCurrencyFormatted(inv.price)}</span>
            ${inv.discount > 0 ? `<span class="inv-discount text-danger small">تخفیف: ${PersianCurrencyFormatted(inv.discount)}</span>` : ''}
        </div>
        <div class="inv-actions">
            <button type="button" class="btn btn-icon btn-sm btn-light-info w-25px h-25px" onclick="showInvoiceDetail(${inv.id})" title="جزئیات">
                <i class="bi bi-eye fs-7"></i>
            </button>
            <button type="button" class="btn btn-icon btn-sm btn-light-primary w-25px h-25px" data-bs-toggle="modal" data-bs-target="#kt_modal_add_factor" onclick="onModalInvoiceClicked(${inv.id});"" title="ویرایش">
                <i class="bi bi-pencil fs-7"></i>
            </button>
            <button type="button" class="btn btn-icon btn-sm btn-light-danger w-25px h-25px" onclick="btnDeleteInvoiceClicked(${inv.id})" title="حذف">
                <i class="bi bi-trash fs-7"></i>
            </button>
        </div>
    </li>
                `;
        }

        function renderInvoiceSummary(invoices) {
            const total = invoices
                .reduce((s, i) => s + (Number(i.price) || 0), 0);
            const discount = invoices
                .reduce((s, i) => s + (Number(i.discount) || 0), 0);
            var payable = total - discount;

            var set = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.textContent = toToman(val);
            };
            set('sumInvoices', total);
            set('sumDiscounts', discount);
            set('sumPayable', payable);
        }


        function btnDeleteInvoiceClicked(id) {
            const userResponse = confirm("آیا از حذف فاکتور مطمئن هستید؟");
            if (userResponse) {
                let query = `?id=${id}`;
                ajaxDelete('/Invoice/Delete' + query, function (res) {
                    if (res.success) {
                        toastr.success("فاکتور حذف شد", "موفق");
                        onInvoiceSaveChange();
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

        function onModalInvoiceClicked(invoiceId) {
            if (!projectId) {
                toastr.warning('لطفاً ابتدا پروژه را ثبت کنید', 'پروژه');
                return;
            }
            const familyId = $('#project_familyDisplay').attr('data-id');


            $('#btn_SetFactor').attr('familyId', familyId);
            $('#btn_SetFactor').attr('projectId', projectId);

            factorId_factor = 0;
            $('#btn_SetFactor').attr('invoiceId', factorId_factor);

            $('#modalInvoiceHeader').html('ثبت فاکتور');
            $('#modalInvoiceBody').removeAttr('hidden');
            $('#modalInvoiceFooter').removeAttr('hidden');
            showTaxPercentAsync();

            if (invoiceId) {
                factorId_factor = invoiceId;
                $('#btn_SetFactor').attr('invoiceId', factorId_factor);
                GetInfoForEditFactor(invoiceId);
            } else {
                $('#factor_Date').val($('#startDate').val());
            }
        }

        //this method used in master page too
        function onInvoiceSaveChange() {
            setTimeout(function () {
                window.location.reload();
            }, 14);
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
                       <td>
                           <button onclick='btnDeleteTransactionClicked("${item.id}")' class="btn btn-sm btn-outline-danger">حذف</button>
                       </td>
                   </tr>
                `;
        }

        function btnDeleteTransactionClicked(id) {
            const userResponse = confirm("آیا از حذف سند اطمینان دارید؟");
            if (userResponse) {
                let query = '?id=' + id;
                ajaxDelete('/Pay/Delete' + query, function (res) {
                    if (res.success) {
                        setTimeout(function () {
                            window.location.reload();
                        }, 59);
                    } else {
                        ShowError(res.message);
                    }
                }, function (err) {

                });
            }
        }

    </script>
    <%--sms--%>
    <script>
        let isRulesSms = false;
        function btnSendProjectSmsClicked() {
            isRulesSms = false;
            $('#lbl_message_keyword').text('{{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}}');
            $('#txtMessageText').val('');
            $('#smsModalTitle').html('ارسال پیامک به مشتری');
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
                          <button
                              class="btn btn-link p-0 log-popover"
                              type="button"
                              title="جزئیات"
                              data-log="${item.text}">
                              متن پیام
                          </button>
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
                          <button
                              class="btn btn-link p-0 log-popover"
                              type="button"
                              title="جزئیات"
                              data-log="${item.text}">
                              مشاهده
                          </button>
                      </td>
                  </tr>
                `;
        }

    </script>

    <%--schedules--%>
    <script>
        async function btnUndoCancelScheduleClicked(id) {
            let ok = await undoCancelScheduleAsync(id);
            if (ok) {
                await showSchedulesAsync();
            }
        }

        function onModalSetTurnClicked() {
            let currentDate = new Date(); // تاریخ جاری
            const familyId = $('#project_familyDisplay').attr('data-id');
            if (!familyId) {
                toastr.warning('لطفاً مشتری را انتخاب کنید', 'مشتری');
                return;
            }
            if (projectId > 0) {
                document.getElementById("btnEditRequestModal").click();
                openModalTurn(0, "", toJalaliDate(currentDate), "", "", 0, 0, 0, projectId, familyId, true, function () {
                    setTimeout(function () {
                        window.location.reload();
                    }, 59)
                });
            }
            else {
                toastr.warning('شناسه پروژه مشخص نیست', 'مشتری');
            }
        }


    </script>

    <script>
        function btnSubmitClicked(button) {

            let familyId = $('#project_familyDisplay').attr('data-id');
            if (!familyId) {
                toastr.warning('لطفاً مشتری را انتخاب کنید', 'مشتری');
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

            let projectCode = $('#project_code').val();
            if (!projectCode) {
                toastr.warning('لطفاً کد پروژه را وارد کنید', 'کد پروژه');
                return;
            }

            if (!/^[0-9]+$/.test(projectCode)) {
                toastr.warning("کد پروژه باید فقط شامل اعداد باشد", "کد پروژه");
                return;
            }

            let startDate = $('#startDate').val();
            if (!startDate) {
                toastr.warning('لطفاً تاریخ شروع را وارد کنید', 'تاریخ شروع');
                return;
            }

            const mustEnterPhotosIds = photos.some(x => x.needUpload === true && !x.code);
            if (mustEnterPhotosIds) {
                toastr.warning('برای برخی از تصاویر، کد عکس وارد نشده!');
                return;
            }

            let endDate = $('#endDate').val();

            let isForce = $('#urgentCheckbox').is(':checked');

            let designerId = $('#cmb-designer').val() || null;
            let albumDesignerId = $('#cmb-album-designer').val() || null;
            const albumSizeId = $('#cmb-album-size').val() || null;
            const albumTypeId = $('#cmb-album-type').val() || null;
            const albumPageCount = $('#txt-page-count').val() || null;
            const albumExtraPageCount = $('#txt-extra-pages').val() || null;
            const photoBaseDir = $('#photoBaseDir').val();

            const photographyDuration = 0;
            const photoSelectCount = $('#txt-selected-photos').val() || null;
            const photoThemeCount = $('#txt-theme-count').val() || null;
            const photoShotCount = $('#txt-shot-count').val() || null;

            

            let editorId = $('#cmb-editor').val() || null;
            let videoBaseDir = $('#videoBaseDir').val();

            const description = $('#ProjectDescription').val();


            let photosForSubmit = [];
            photos.forEach(x => {
                photosForSubmit.push({
                    id: x.id,
                    worker: x.worker,
                    code: x.code,
                    desc: x.desc,
                    needUpload: x.needUpload,
                    fileId: x.fileId,
                    schedule: x.schedule
                });
            });

            let hasContract = $('#contractCheckbox').is(':checked');
            let contractDate = null;
            let contractNumber = null;
            if (hasContract) {
                contractDate = $('#contractDate').val();
                contractNumber = $('#contractNumber').val();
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
                    projectCode,
                    description,
                    familyId,
                    projectTypeId,
                    projectTitle,
                    scheduleId: scheduleId || null,
                    isForce,
                    startDate,
                    endDate,
                    designerId,
                    albumDesignerId,
                    albumSizeId,
                    albumTypeId,
                    albumPageCount,
                    albumExtraPageCount,
                    photoBaseDir,
                    photoShotCount,
                    photoThemeCount,
                    photoSelectCount,
                    photographyDuration,
                    editorId,
                    videoBaseDir,
                    photos: photosForSubmit,
                    videos,
                    materials,
                    locations,
                    checkList,
                    beneficiaries,
                    hasContract: hasContract,
                    contractDate,
                    contractNumber,
                    contractUrl: contractUrl,
                    tagIds: [...projectTagSelectedIds]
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

                    // ─── ذخیره تگ‌ها ───
                    // تگ‌ها همراه پروژه ذخیره شدند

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
        function btnOpenModalPhotoClicked(localId='', isMulti = false) {
            let selectedPhotographer = '';
            let selectedSchedule = '';
            if (localId) {
                $('#btnModalPhotoSubmitAndNew').hide();
                photoEdittingId = localId;
                $('#modalAddPhoto').modal('show');
                const index = photos.findIndex(x => x.localId === localId);
                const selectedItem = photos[index];
                $('#txt-photo-code').val(selectedItem.code);
                $('#txt-photo-desc').val(selectedItem.desc);
                if (selectedItem.worker)
                    selectedPhotographer = selectedItem.worker.id;
                if (selectedItem.schedule)
                    selectedSchedule = selectedItem.schedule.id;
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
                    `<option ${(selectedPhotographer && selectedPhotographer == item.id) ? 'selected' : ''} value='${item.id}'>${item.title}</option>`
                ).join('');
                const defaultOption = '<option value="">انتخاب عکاس</option>';
                $('#cmb-photographer').html(defaultOption + options);
            });
            const schedulesOptions = schedules.map(schedule =>
                `<option ${(selectedSchedule && selectedSchedule == schedule.id) ? 'selected' : ''} value='${schedule.id}'>${convertEnglishToPersianNumbers(schedule.date + '-' + schedule.shortTime) }</option>`
            ).join('');

            const defaultScheduleOption = '<option value="">انتخاب نوبت</option>';
            $('#cmb-schedules-for-photography').html(defaultScheduleOption + schedulesOptions);


            if (isMulti) {
                $('#div_choosePicture').addClass('d-none');
                $('#div_pictureCode').addClass('d-none');
                $('#btnModalPhotoSubmitAndNew').addClass('d-none');
                $('#modalAddPhoto').attr('is-multi', '1');
            } else {
                $('#div_choosePicture').removeClass('d-none');
                $('#div_pictureCode').removeClass('d-none');
                $('#btnModalPhotoSubmitAndNew').removeClass('d-none');
                $('#modalAddPhoto').attr('is-multi', '0');
            }
        }
        function btnSubmitModalPhotoClicked(closeAfterInsert) {
            const isMulti = $('#modalAddPhoto').attr('is-multi') == '1';

            let code = $('#txt-photo-code').val();
            if (!code && !isMulti) {
                toastr.warning('لطفاً کد عکس را وارد کنید!', 'کد عکس');
                return;
            }
            let photographerId = $('#cmb-photographer').val();
            if (!photographerId) {
                photographerId = null;
            }
            let photographScheduleId = $('#cmb-schedules-for-photography').val();
            if (!photographScheduleId) {
                photographScheduleId = null;
            }
            const localId = generateGUID();
            const photographerTitle = $('#cmb-photographer option:selected').text();
            const photographScheduleTitle = $('#cmb-schedules-for-photography option:selected').text();
            let desc = $('#txt-photo-desc').val();
            let photoName = $('#photo-info').html();
            let photoId = $('#photo-info').attr('photo-id');
            let currentPhotoFile = null;
            if (isMulti) {
                for (var i = 0; i < pickerTempPhotos.length; i++) {
                    const tmp = pickerTempPhotos[i];
                    photos.push({
                        id: null,
                        localId: tmp.localId,
                        worker: photographerId == null ? null : { id: photographerId, title: photographerTitle },
                        schedule: photographScheduleId == null ? null : { id: photographScheduleId, title: photographScheduleTitle },
                        code: tmp.photoName,
                        desc: desc,
                        photo: tmp.photo,
                        photoName: tmp.photoName,
                        needUpload: tmp.needUpload,
                        fileId: tmp.fileId,
                        url: tmp.url
                    });
                }
                pickerTempPhotos = [];
                $('#modalAddPhoto').modal('hide');
            }
            else if (photoEdittingId) {
                const index = photos.findIndex(x => x.localId === photoEdittingId);
                if (photographerId == null) {
                    photos[index].worker = null;
                } else {
                    photos[index].worker = { id: photographerId, title: photographerTitle };
                }
                if (photographScheduleId == null) {
                    photos[index].schedule = null;
                } else {
                    
                    photos[index].schedule = { id: photographScheduleId, title: photographScheduleTitle };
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
                    schedule: photographScheduleId == null ? null : { id: photographScheduleId, title: photographScheduleTitle },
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
                                    <button
                                        class="btn btn-link p-0 log-popover"
                                        type="button"
                                        data-bs-toggle="popover"
                                        data-bs-placement="top"
                                        data-bs-trigger="focus"
                                        title="جزئیات"
                                        data-log="${item.desc}">
                                        مشاهده
                                    </button>
                                </td>
                                <td>${(item.worker ? item.worker.title : '-')}</td>
                                <td>${(item.creator ? item.creator : '-')}</td>
                                <td>${(item.dateTime ? convertEnglishToPersianNumbers(item.dateTime) : '-')}</td>
                                <td>${(item.isDesigned ? `<span class="badge bg-success">طراحی انجام شده</span>` : `<span class="badge bg-danger">در انتظار طراحی</span>`)}</td>
                                <td>
                                    <button onclick='btnOpenModalPhotoClicked("${item.localId}",false)' class="btn btn-sm btn-outline-primary me-1">ویرایش</button>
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
                $('#cmb-album-designer').html(defaultOption + options);
            });
        }
        async function fillAlbumSizeAsync() {
            await ajaxGet('/BasicData/AlbumSizes', function (items) {
                const defaultOption = '<option value="">انتخاب سایز</option>';
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-album-size').html(defaultOption + options);
            });
        }
        async function fillAlbumTypeAsync() {
            await ajaxGet('/BasicData/AlbumTypes', function (items) {
                const defaultOption = '<option value="">انتخاب نوع آلبوم</option>';
                let options = items.map(item =>
                    `<option value='${item.id}'>${item.title}</option>`
                ).join('');
                $('#cmb-album-type').html(defaultOption + options);
            });
        }
       
    </script>

    <script>
        function btnMultiPhotoAdd() {
            $('#folderPicker').trigger('click');
        }
        let pickerTempPhotos = [];
        document.getElementById("folderPicker").addEventListener("change", function (event) {
            const files = event.target.files;
            const imageNames = [];

            for (const file of files) {
                // Only process images
                if (file.type.startsWith("image/")) {
                    // Get name without extension
                    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
                    let localId = generateGUID();
                    pickerTempPhotos.push({
                        id: null,
                        localId: localId,
                        worker: null,
                        schedule: null,
                        code: '',
                        desc: '',
                        photo: file,
                        photoName: nameWithoutExt,
                        needUpload: true,
                        fileId: null,
                        url: null,
                        creator: null,
                        dateTime: null
                    });
                    //if (!isFormDirty)
                        //isFormDirty = true;
                }
            }
            $('#modalAddPhoto').modal('show');
            btnOpenModalPhotoClicked('', true);
            //showPhotos();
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

            const nameWithoutExt = fileName.replace(/\.[^/.]+$/, "");

            const reader = new FileReader();
            reader.onload = function (e) {
                $('#preview_img').attr('src', e.target.result);
            };
            reader.readAsDataURL($(this)[0].files[0]);


            $('#photo-info').text(nameWithoutExt);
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

        function getLastProjectCode() {
            // نمایش لودینگ

            const btn = document.getElementById('btnGenerateNewCode');
            btn.disabled = true;
            const icon = btn.querySelector('i');
            icon.classList.add('spinner', 'spinner-white');

            // دریافت کد از API
            ajaxGet('/Project/GetLastProjectCode', function (res) {
                btn.disabled = false;
                icon.classList.remove('spinner', 'spinner-white');

                if (res.success) {
                    document.getElementById('project_code').value = res.data;
                } else {
                    toastr.error(res.message || 'خطا در دریافت کد پروژه', 'خطا');
                    document.getElementById('project_code').value = '';
                }
            }, function (err) {
                btn.disabled = false;
                icon.classList.remove('spinner', 'spinner-white');
                ajaxCallErrorLog(err);
            });
        }

        function generateScheduleRow(item) {
            const isCancelled = item.isCancel;

            const badge = `<span class="badge ${isCancelled ? 'bg-secondary' : 'bg-success'}">
                  ${isCancelled ? 'کنسل شده' : 'فعال'}
                </span>`;

            let actionButton = isCancelled
                ? `<button onclick=btnUndoCancelScheduleClicked('${item.id}'); class="btn btn-sm btn-outline-success">بازگرداندن</button>`
                : `<button onclick=btnModalCancelScheduleClicked('${item.id}'); class="btn btn-sm btn-danger">کنسل کردن</button>`;

            actionButton +=
                `
                    <button class="btn btn-sm btn-light" onclick='editSchedule(${item.id})'>ویرایش</button>
                    <button class="btn btn-sm btn-danger" onclick='deleteSchedule(${item.id});'>حذف</button>
                `;

            return `
                  <tr ${isCancelled ? 'class="table-warning"' : ''}>
                    <td>${convertEnglishToPersianNumbers(item.date)}</td>
                    <td>${convertEnglishToPersianNumbers(item.shortTime)}</td>
                    <td>${PersianCurrencyFormatted(item.depositAmount)}</td>
                    <td>
                          <button
                              class="btn btn-link p-0 log-popover"
                              type="button"
                              title="توضیحات"
                              data-log="${(item.desc ? item.desc : 'بدون توضیحات')}">
                              مشاهده
                          </button>
                      </td>
                    <td>${item.creator}</td>
                    <td>${convertEnglishToPersianNumbers(item.creationDateTime)}</td>
                    <td>${badge}</td>
                    <td>${actionButton}</td>
                  </tr>
                `;
        }

        function deleteSchedule(id) {
            RequestDelete(id, function () {
                setTimeout(function () {
                    window.location.reload();
                }, 59)
            });
        }

        function editSchedule(id) {
            const query = `?id=${id}`;
            ajaxGet('/Schedule/GetAllSchedules' + query, function (res) {
                const app = res[0];
                updateTurn(app.id, app.time, app.date, app.baseFamilyTitle, app.turnId, app.desc, app.photographerId, app.duration, app.hallId, app.projectId, app.familyId, true, app.defaultDepositAmount, function () {
                    setTimeout(function () {
                        window.location.reload();
                    }, 59),
                });
            });
        }

        let schedules = [];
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
                schedules = items;
                $('#count-notes').html(items.length);
                $('#col-schedule-deposit').html(`مبلغ بیعانه (${currency})`);
                let html = items.map(generateScheduleRow).join('');
                $('#table-schedule').html(html);

                if (items.length == 1) {
                    $('#startDate').val(items[0].date);
                } else {
                    const today = '<%Response.Write(DateTime.Now.ToShamsi());%>';
                    $('#startDate').val(today);
                }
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

            // Restrict project code to numeric only
            $("#project_code").on("input", function () {
                this.value = this.value.replace(/[^0-9]/g, "");
            });
            $('#photo_selector').on('change', onPhotoSelectorChanged);

            let params = new URLSearchParams(document.location.search);
            projectId = getParamVal(params, "id");
            scheduleId = getParamVal(params, "scheduleId");
            projectTypeId = getParamVal(params, "projectTypeId");
            familyId = getParamVal(params, "familyId");
            await Promise.all([
                showProjectTabsAsync(),
                fillProjectTypesAsync(),
                fillDesignersAsync(),
                fillAlbumSizeAsync(),
                fillAlbumTypeAsync(),
                fillEditorsAsync(),
                showSchedulesAsync(),
                showInvoicesAsync(),
                showPaymentsAsync(),
                showLogsAsync(),
                showSmsAsync()
            ]);

            if (familyId) {
                fillProjectTitle();
            }
            if (projectTypeId) {
                $('#projectTypeSelect').val(projectTypeId);
            }
            projectTypeSelectChanged();
            if (projectId) {
                //edit
                $(".ShowWhenRegisteredProject").filter(':not([data-tab-hidden])').show();
                await fillInfoAsync();
            }
            else {
                //new
                $(".ShowWhenRegisteredProject").hide();
                setupFamilySelector('project_family', familyId, fillProjectTitle);
                getLastProjectCode();
                showBeneficiaries();
            }
            renderTags_Project(projectId);
            

            setupChecklistModal();
            hideProgress();
        });

        let rulesNotifText;
        let rulesNotifKeywords;
        let familyDebitPrice = 0;
        //let statusIdForChangeWorkerStep = 0;
        //let statusIdForChangeAlbumStep = 0;
        async function fillInfoAsync() {
            let query = `?id=${projectId}`;
            await ajaxGet('/Project/Get' + query, async function (res) {
                if (res.success) {
                    let data = res.data;
                    await getStatusesAsync(data.projectStatusId);

                    if (data.showDesignerSteps) {
                        //statusIdForChangeWorkerStep = data.statusIdForChangeWorkerStep;
                        $('#tabnav_photo').removeClass('d-none');
                        await getStepsAsync(data.designerStepId, 'photo_status_timeline', DesignerSteps);
                    }
                    if (data.showEditorSteps) {
                        //statusIdForChangeWorkerStep = data.statusIdForChangeWorkerStep;
                        $('#tabnav_film').removeClass('d-none');
                        await getStepsAsync(data.editorStepId, 'film_status_timeline', EditorSteps);
                    }
                    if (data.showAlbumDesignerSteps) {
                        //statusIdForChangeAlbumStep = data.statusIdForChangeAlbumStep;
                        $('#tabnav_album').removeClass('d-none');
                        await getStepsAsync(data.albumDesignerStepId, 'album_status_timeline', AlbumSteps);
                    }


                    if (data.lastScheduleDate)
                        $('#infoLastAppointmentDate').html(convertEnglishToPersianNumbers(data.lastScheduleDate));
                    if (data.lastScheduleTime)
                        $('#infoLastAppointmentTime').html(convertEnglishToPersianNumbers(data.lastScheduleTime));
                    if (data.lastPayDateTime)
                        $('#infoLastPaymentDateTime').html(convertEnglishToPersianNumbers(data.lastPayDateTime));
                    if (data.lastPayAmount)
                        $('#infoLastPaymentAmount').html(PersianCurrencyFormatted(data.lastPayAmount) + currency);

                    if (data.customerDebitBalance > 0) {
                        familyDebitPrice = data.customerDebitBalance;
                    }

                    updateFinancialVisuals(data.customerDebitBalance);

                    setupFamilySelector('project_family', data.familyId, fillProjectTitle);

                    $('#projectTypeSelect').val(data.projectTypeId);
                    $('#projectTitle').val(data.projectTitle);
                    $('#ProjectDescription').val(data.description);
                    $('#project_code').val(data.projectCode);
                    $('#startDate').val(data.startDate);
                    $('#endDate').val(data.endDate);
                    $('#contractDate').val(data.contractDate);
                    $('#contractNumber').val(data.contractNumber);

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

                    if (data.albumDesignerId)
                        $('#cmb-album-designer').val(data.albumDesignerId);

                    if (data.albumSizeId)
                        $('#cmb-album-size').val(data.albumSizeId);

                    if (data.albumTypeId)
                        $('#cmb-album-type').val(data.albumTypeId);

                    if (data.albumPageCount)
                        $('#txt-page-count').val(data.albumPageCount);

                    if (data.albumExtraPageCount)
                        $('#txt-extra-pages').val(data.albumExtraPageCount);

                    $('#photoBaseDir').val(data.photoBaseDir);

                    //const photographyDuration = 0;
                    if (data.photoSelectCount)
                        $('#txt-selected-photos').val(data.photoSelectCount);
                    if (data.photoThemeCount)
                        $('#txt-theme-count').val(data.photoThemeCount);
                    if (data.photoShotCount)
                        $('#txt-shot-count').val(data.photoShotCount);

                    if (data.editorId)
                        $('#cmb-editor').val(data.editorId);
                    $('#videoBaseDir').val(data.videoBaseDir);

                    if (data.beneficiaries) {
                        data.beneficiaries.forEach(x => {
                            const localId = generateGUID();
                            beneficiaries.push({
                                id: x.id,
                                localId: localId,
                                beneficiary: x.beneficiary,
                                expense: x.expense,
                                desc: x.desc,
                                role: x.role
                            });

                            selectedBeneficiaries.push({
                                id: x.beneficiary.id,
                                title: x.beneficiary.title,
                                role: x.role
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
                                schedule: x.schedule,
                                code: x.code,
                                desc: x.desc,
                                needUpload: false,
                                fileId: x.fileId,
                                url: x.url,
                                photoName: x.fileTitle,
                                creator: x.creator,
                                dateTime: x.dateTime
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


    <script>
        async function getStatusesAsync(projectStatusId) {
            let html =
                `
 <!-- خط پیشرفت پس‌زمینه -->
 <div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: #E4E6EF; z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

 <!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
 <div class="position-absolute top-50 start-0 translate-middle-y" id="progress_line" style="height: 6px; background: linear-gradient(to left, #3E97FF, #50CD89); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
                `;


            $('#project_status_timeline').html('');
            let route = '/ProjectStatus/GetAllProjectStatuses';
            await ajaxGet(route, function (items) {
                statusColors = items;
                for (var i = 0; i < items.length; i++) {
                    const number = i + 1;
                    var item = items[i];
                    html +=
                        `
 <div class="status-step text-center position-relative" data-status="${number}" data-order="${number}" onclick="changeProjectStatus(${item.id},${number}, true)" style="z-index: 1; flex: 1;">
     <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
         style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
         <span class="text-white fw-bold fs-5">${number}</span>
     </div>
     <h6 class="fw-semibold text-gray-800 mb-0">${item.title}</h6>
 </div>
                        `;
                }
                $('#project_status_timeline').html(html);

                setTimeout(function () {
                    if (projectStatusId) {
                        for (var i = 0; i < items.length; i++) {
                            var item = items[i];
                            if (projectStatusId && item.id === projectStatusId) {
                                changeProjectStatus(projectStatusId, i + 1, false);
                            }
                        }
                    } else {
                        if (items && items.length > 0) {
                            changeProjectStatus(items[0].id, 1, false);
                        }
                    }
                }, 512);
            });
        }
        let stepColors = [];

        let currentStepId = 0;

        async function getStepsAsync(stepId, htmlId, stepTypeId) {
            if (currentStepId == 0) {
                currentStepId = stepId;
            }

            let html =
                `
<!-- خط پیشرفت پس‌زمینه -->
<div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: #E4E6EF; z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

<!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
<div class="position-absolute top-50 start-0 translate-middle-y" id="progress_step_line_${stepTypeId}" style="height: 6px; background: linear-gradient(to left, #3E97FF, #50CD89); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
               `;


            $(`#${htmlId}`).html('');
            let route;
            if (stepTypeId === DesignerSteps) {
                route = '/ProjectWorker/GetDesignerStepsWithDetail';
            } else if (stepTypeId === EditorSteps) {
                route = '/ProjectWorker/GetEditorStepsWithDetail';
            } else if (stepTypeId === AlbumSteps) {
                route = '/ProjectWorker/GetAlbumDesignerStepsWithDetail';
            }
            
            await ajaxGet(route, function (res) {
                var items = res.data;
                stepColors = items;
                for (var i = 0; i < items.length; i++) {
                    const number = i + 1;
                    var item = items[i];
                    html +=
                        `
<div class="worker-step_${stepTypeId} text-center position-relative" data-status="${number}" data-order="${number}" onclick="changeStep(${item.id},${stepTypeId},${number}, true)" style="z-index: 1; flex: 1;">
    <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
        style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
        <span class="text-white fw-bold fs-5">${number}</span>
    </div>
    <h6 class="fw-semibold text-gray-800 mb-0">${item.title}</h6>
</div>
                       `;
                }
                $(`#${htmlId}`).html(html);

                setTimeout(function () {
                    if (stepId) {
                        for (var i = 0; i < items.length; i++) {
                            var item = items[i];
                            if (stepId && item.id === stepId) {
                                changeStep(stepId, stepTypeId, i + 1, false);
                            }
                        }
                    } else {
                        if (items && items.length > 0) {
                            changeStep(items[0].id, stepTypeId, 1, false);
                        }
                    }
                }, 512);
            });
        }
    </script>


    <script>

        function addPaymentBtnClicked() {
            if (!projectId) {
                toastr.error('شناسه پروژه یافت نشد!');
                return;
            }
            const familyId = $('#project_familyDisplay').attr('data-id');
            if (!familyId) {
                toastr.warning('لطفاً مشتری را انتخاب کنید', 'مشتری');
                return;
            }
            let currentDate = new Date();
            document.getElementById("btnEditRequestModal").click();
            openModalTurn(0, "", toJalaliDate(currentDate), "", "", 0, 0, 0, projectId, familyId, true, function () {
                setTimeout(function () {
                    window.location.reload();
                }, 59)
            });
        }
        

    </script>

    <script>
        function onBtnPaymentClicked() {
            if (!projectId) {
                toastr.error('شناسه پروژه یافت نشد!');
                return;
            }
            const familyId = $('#project_familyDisplay').attr('data-id');
            if (!familyId) {
                toastr.warning('لطفاً مشتری را انتخاب کنید', 'مشتری');
                return;
            }
            const familyTitle = $('#project_familyDisplay').attr("data-family-title");
            let title = 'دریافت وجه از ' + familyTitle;
            showModalBeiane(familyId, projectId, 0, familyDebitPrice, title, 0, false, function () {
                setTimeout(function () {
                    window.location.reload();
                }, 59);
            });
        }
    </script>


    <script>
        async function showProjectTabsAsync() {
            await ajaxGet('/Tenant/GetProjectTabs', function (tabs) {
                // tabs = ["payments", "photos", "videos", ...]

                const tabMap = {
                    'payments': '#li-tab-payments',
                    'photos': '#li-tab-photos',
                    'videos': '#li-tab-videos',
                    'locations': '#li-tab-locations',
                    'appointments': '#li-tab-notes',
                    'equipment': '#li-tab-materials',
                    'sms': '#li-tab-sms',
                    'tags': '#li-tab-tag',
                    'logs': '#li-tab-logs',
                    'checklist': '#li-tab-checklist',
                };


                Object.values(tabMap).forEach(sel => $(sel).hide().attr('data-tab-hidden', true));
                tabs.forEach(tab => {
                    if (tabMap[tab])
                        $(tabMap[tab]).show().removeAttr('data-tab-hidden');
                });
            });
        }
    </script>
</asp:Content>