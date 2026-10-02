<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="SentSms.aspx.cs" Inherits="SentSms" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">

    <style>
        .filter-bar {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
        }

            .filter-bar input {
                flex: 1;
                padding: 8px;
                border: 1px solid #ccc;
                border-radius: 5px;
                font-size: 14px;
                margin-right: 10px;
            }

            .filter-bar button {
                padding: 8px 12px;
                background-color: #007bff;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            }

                .filter-bar button:hover {
                    background-color: #0056b3;
                }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

            table th, table td {
                padding: 10px;
                text-align: center;
                border: 1px solid #dddddd;
            }

            table th {
                background-color: #f4f4f4;
                color: #333;
            }

            table tr:nth-child(even) {
                background-color: #f9f9f9;
            }

            table tr:hover {
                background-color: #f1f1f1;
            }

        .pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
        }

            .pagination button {
                padding: 8px 12px;
                border: 1px solid #ddd;
                background-color: #fff;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            }

                .pagination button:hover {
                    background-color: #f4f4f4;
                }

                .pagination button:disabled {
                    background-color: #e0e0e0;
                    cursor: not-allowed;
                }

            .pagination span {
                font-size: 14px;
                color: #555;
            }
    </style>
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card-body pt-0">
                    <div class="container mt-5">
                        <div class="row mb-3">
                            <div class="col-md-2">
                                <input type="text" id="filterInput" class="form-control" placeholder="جستجو...">
                            </div>
                            <div class="col-md-2">
                                <input class="form-control datepicker" placeholder="از تاریخ" id="filter_From_Date">
                            </div>
                            <div class="col-md-2">
                                <input class="form-control datepicker" placeholder="تا تاریخ" id="filter_To_Date">
                            </div>
                            <div class="col-md-2">
                                <button id="filterBtn" class="btn btn-primary w-100">جستجو</button>
                            </div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-2">
                                <div class="d-flex flex-stack" style="margin: 3px">
                                    <label class="form-check form-switch form-check-custom form-check-solid">
                                        <input id="filter_OnlyQueued" class="form-check-input" type="checkbox" />
                                        <span class="form-check-label fw-bold text-dark">پیامک های ارسال نشده</span>
                                    </label>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <%--    <select id="filter_Family" data-dropdown-parent="#kt_post" data-control="select2" class="form-select form-select-solid select2-hidden-accessible" data-placeholder="انتخاب مشتری">
                                </select>--%>

                                <div class="family-selector-container" id="div_selector_family">
                                    <div class="family-display" id="selector_familyDisplay">انتخاب مشتری</div>
                                    <button class="select-button" id="selector_familyButton">انتخاب</button>
                                    <button class="btn remove-family-btn" id="selector_familyRemoveButton">
                                            <i class="fas fa-times"></i>
                                            <!-- آیکون ضربدر -->
                                    </button>
                                    <div class="popup-box-family" id="selector_familypopupBox">
                                        <div class="search-container">
                                            <input type="text" placeholder="جستجوی مشتری..." id="selector_familysearchBox">
                                        </div>
                                        <ul class="family-list" id="selector_familyList">
                                            <!-- داده‌ها از دیتابیس اضافه می‌شود -->
                                        </ul>
                                    </div>
                                </div>

                            </div>
                            <div class="col-md-2">
                                <select id="filter_Causer">
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <table class="table table-striped table-hover table-bordered">
                            <thead class="table-primary">
                                <tr>
                                    <%--<th class="min-w-80px"><input type="checkbox" id="selectAll" onclick="selectAllSMS(this)" /></th>--%>
                                    <th class="min-w-80px">شماره همراه</th>
                                    <th class="min-w-100px">متن</th>
                                    <th class="min-w-100px">زمان ثبت</th>
                                    <th class="min-w-80px">ثبت کننده</th>
                                    <th class="min-w-100px">وضعیت ارسال</th>
                                    <th class="min-w-100px">زمان ارسال</th>
                                </tr>
                            </thead>
                            <tbody id="dt_SMS">
                                <!-- داده‌ها به صورت داینامیک اضافه می‌شوند -->
                            </tbody>
                        </table>
                        <div class="d-flex justify-content-between align-items-center">
                            <button id="prevPageBtn" class="btn btn-secondary">صفحه قبل</button>
                            <span>صفحه فعلی: <span id="pageIndex" class="fw-bold">1</span></span>
                            <span>تعداد کل رکوردها: <span id="countAllTable" class="fw-bold">0</span></span>
                            <span>
                                <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataSMS()">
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
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/users/forcmb.js"></script>

    <script>
        let pageIndex = 0;
        let pageSize = 5;
        var totalRecordsSMSQueue = 0;
        var selectedSMSs = 0;

        // انتخاب همه پیام ها
        function selectAllSMS(checkbox) {
            const checkboxes = document.querySelectorAll(".customer-checkbox");
            checkboxes.forEach(cb => cb.checked = checkbox.checked);
        }
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableDataSMS();
        });
        // صفحه قبل
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableDataSMS();
        });
        // اعمال فیلتر
        $("#filterBtn").click(function () {
            pageIndex = 0;
            loadTableDataSMS();
        });
        function loadTableDataSMS() {
            let filter_From_Date = $("#filter_From_Date").val();
            let filter_To_Date = $("#filter_To_Date").val();
            let filter_Family = $("#selector_familyDisplay").attr('data-id');
            let filter_Causer = $("#filter_Causer").val();
            let OnlyQueued = $("#filter_OnlyQueued").prop("checked");
            let searchText = $("#filterInput").val();
            pageSize = parseInt($("#s_pageSize").val());

            const tbody = $("#dt_SMS");
            tbody.empty(); // پاک کردن داده‌های قدیمی
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${searchText}`;

            if (filter_From_Date) {
                query += `&fromDate=${filter_From_Date}`;
            }
            if (filter_To_Date) {
                query += `&toDate=${filter_To_Date}`;
            }
            if (filter_Family) {
                query += `&familyId=${filter_Family}`;
            }
            if (filter_Causer) {
                query += `&creatorId=${filter_Causer}`;
            }
            if (OnlyQueued) {
                query += `&isFailed=${true}`;
            }

            ajaxGet('/Notification/GetNotifications' + query, function (res) {
                const data = res.items;
                const totalRecords = res.totalCount;



                data.forEach(row => {

                    //if (Status == -1)
                    //    return "خطا";
                    //if (Status == 1)
                    //    return "ارسال نشده";
                    //if (Status == 2)
                    //    return "درانتظارارسال";
                    //if (Status == 3)
                    //    return "ارسال شده";
                    //return "نامشخص";

                    const retryHtml = `<button onclick="btnRetryClicked(this,'${row.id}');">تلاش مجدد</button>`;
                    tbody.append
                        (`
                        <tr>
                            <td>${row.mobile}</td>
                            <td>${row.text}</td>
                            <td>${convertEnglishToPersianNumbers(row.creationDateTime)}</td>
                            <td>${row.creator}</td>
                            <td>${row.statusText} ${row.status == -1 ? retryHtml : ''}</td>
                            <td>${convertEnglishToPersianNumbers(row.sendDateTime)}</td>
                        </tr>
                    `);
                });

                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                $("#prevPageBtn").prop("disabled", !res.hasPreviousPage);
                $("#nextPageBtn").prop("disabled", !res.hasNextPage);
            },
                function () {
                    toastr.error("خطا در دریافت اطلاعات", "خطا");
                });
        }

        function btnRetryClicked(button, ids) {

            const method = 'POST';
            const route = '/Notification/RetrySend';

            var retryIds = [];

            if (ids.includes(',')) {
                ids.split(',').forEach(x => retryIds.push(parseInt(x)));
            } else {
                retryIds.push(parseInt(ids));
            }

            let retrySendNotificationCommand =
            {
                ids: retryIds
            };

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

            ajaxAuthCall(method, route, retrySendNotificationCommand, function (res) {
                setEnable();
                if (res.success) {
                    loadTableDataSMS();
                }
                else {
                    ShowError(res.message);
                }
            }, function (err) {
                setEnable();
                ajaxCallErrorLog(err);
            });

        }

        $(document).ready(function () {
            $("#master_PageTitle").text("پیام های ارسالی");
            $("#s_pageSize").val("5");
            fillInvoiceCreatorsCMBAsync('filter_Causer', false);
            loadTableDataSMS();
            setupFamilySelector('selector_family');
            $('#filter_From_Date').persianDatepicker({
                format: 'YYYY/MM/DD',
                initialValue: false,
                autoClose: true,
                calendar: {
                    persian: {
                        locale: 'fa'
                    }
                }
            });
            $('#filter_To_Date').persianDatepicker({
                format: 'YYYY/MM/DD',
                initialValue: false,
                autoClose: true,
                calendar: {
                    persian: {
                        locale: 'fa'
                    }
                }
            });
        });
    </script>
</asp:Content>

