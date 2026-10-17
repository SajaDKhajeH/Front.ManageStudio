<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="ManageInvoice.aspx.cs" Inherits="AdakStudio.ManageInvoice" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">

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

    <style>
        /* کارت */
        .filter-card {
            display: block;
            width: fit-content; /* کارت به اندازه محتوا جمع می‌شه */
            max-width: 100%; /* جلوگیری از اسکرول افقی */
            margin-left: auto;
            margin-top: 10px;
            margin-right: 0; /* در RTL و LTR کارت رو به چپ هل می‌ده */
            padding: 16px 20px;
            border-radius: 12px;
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

        @media (max-width: 768px) {
            /* کارت تمام‌عرض می‌شه */
            .filter-card {
                width: 100%;
                padding: 14px;
            }

            /* هدر: عنوان بالا، دکمه تمام‌عرض پایین */
            .filter-header {
                flex-direction: column;
                align-items: stretch;
                gap: 10px;
            }

            #filterBtn {
                width: 100%;
            }

            /* همه ردیف‌ها تک‌ستونه می‌شن */
            .filter-row-main,
            .filter-row-secondary {
                flex-direction: column;
                align-items: stretch;
                gap: 10px;
            }

                /* همه فیلدها تمام‌عرض و بدون عرض ثابت */
                .filter-row-main input,
                .filter-row-main select,
                .filter-row-secondary select,
                .family-selector-container {
                    width: 100%;
                    flex: 1 1 100%;
                }

                /* سوئیچ‌ها تمام‌عرض با فاصله بین متن و دکمه */
                .filter-row-secondary .form-check.form-switch {
                    flex: 1 1 100%;
                    justify-content: space-between;
                }
        }
    </style>


</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card-body pt-0">
                    <div class="card filter-card mb-4">

                        <!-- HEADER -->
                        <div class="filter-header">
                            <div class="filter-title">
                                <i class="bi bi-funnel-fill"></i>
                                <span>فیلتر فاکتورها</span>
                            </div>
                            <button id="filterBtn"
                                onclick="loadTableDataFacotrs();"
                                class="btn btn-warning btn-sm fw-bold px-4">
                                اعمال فیلتر
                            </button>
                        </div>

                        <!-- BODY -->
                        <div class="filter-body">

                            <!-- ROW 1 -->
                            <div class="filter-row-main">
                                <input type="text" id="filterInput"
                                    class="form-control form-control-sm"
                                    placeholder="جستجو (Enter)">

                                <input id="filter_From_Date"
                                    class="form-control form-control-sm datepicker"
                                    placeholder="از تاریخ">

                                <input id="filter_To_Date"
                                    class="form-control form-control-sm datepicker"
                                    placeholder="تا تاریخ">
                            </div>

                            <!-- ROW 2 -->
                            <div class="filter-row-secondary">
                                <select id="filter_Causer" class="form-select form-select-sm">
                                </select>

                                <div class="family-selector-container" id="div_selector_family">
                                    <input type="text" id="selector_familyDisplay"
                                        class="form-control"
                                        placeholder="اسم مشتری را بنویسید..."
                                        autocomplete="off" />
                                    <div class="family-tags-container" id="project_familyTags"></div>
                                    <button class="btn remove-family-btn" id="selector_familyRemoveButton">
                                        <i class="fas fa-times"></i>
                                    </button>
                                    <div class="popup-box-family" id="selector_familypopupBox">
                                        <ul class="family-list" id="selector_familyList"></ul>
                                    </div>
                                    <%-- <div class="family-display" id="selector_familyDisplay">انتخاب مشتری</div>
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
                                    </div>--%>
                                </div>

                            </div>

                        </div>
                    </div>
                    <div class="row mt-3">
                        <table class="table table-striped table-hover table-bordered">
                            <thead class="table-primary">
                                <tr>
                                    <th class="min-w-80px">شماره فاکتور</th>
                                    <th class="min-w-130px">عنوان مشتری</th>
                                    <th class="min-w-80px">تاریخ ثبت</th>
                                    <th class="min-w-100px" id="col-i-sum">مجموع فاکتور</th>
                                    <th class="min-w-100px" id="col-i-discount">مجموع تخفیف</th>
                                    <th class="min-w-100px" id="col-i-payable">مبلغ قابل پرداخت</th>
                                    <th class="min-w-150px">وضعیت مالی</th>
                                    <th class="min-w-130px">عملیات</th>
                                </tr>
                            </thead>
                            <tbody id="dt_Invoice">
                                <!-- داده‌ها به صورت داینامیک اضافه می‌شوند -->
                            </tbody>
                        </table>
                        <div class="d-flex justify-content-between align-items-center">
                            <button id="prevPageBtn" class="btn btn-secondary">صفحه قبل</button>
                            <span>صفحه فعلی: <span id="pageIndex" class="fw-bold">1</span></span>
                            <span>تعداد کل رکوردها: <span id="countAllTable" class="fw-bold">0</span></span>
                            <span>
                                <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataFacotrs()">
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
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
    <script src="assets/js/basic-data/forcmb.js"></script>
    <script src="assets/js/users/forcmb.js"></script>
    <script>
        let pageIndex = 0;
        let pageSize = 5;


        // صفحه بعد
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableDataFacotrs();
        });

        // صفحه قبل
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableDataFacotrs();
        });

        // اعمال فیلتر
        $("#filterBtn").click(function () {
            pageIndex = 0;
            loadTableDataFacotrs();
        });

        function FactorDelete(id) {
            const userResponse = confirm("آیا از حذف فاکتور مطمئن هستید؟");
            if (userResponse) {
                let query = `?id=${id}`;
                ajaxDelete('/Invoice/Delete' + query, function (res) {
                    if (res.success) {
                        toastr.success("فاکتور حذف شد", "موفق");
                        loadTableDataFacotrs();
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

        function PrintFactor(invoiceId) {
            // let loginJson = getLocalStorage('login');
            // let login = JSON.parse(loginJson);
            showProgress();
            $.ajax({
                type: "POST",
                url: "ManageInvoice.aspx/PrintInvoice",
                data: JSON.stringify({
                    invoiceId: invoiceId
                }),
                // headers: {
                //     'X-CSRF-Token': login.token
                // },
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                success: function (msg) {
                    var res = msg.d;
                    if (res.Result) {
                        setTimeout(function () {
                            window.open(res.Url, '_blank').focus();
                            hideProgress();
                        }, 110);
                    } else {
                        toastr.error(res.Message, "خطا");
                        hideProgress();
                    }
                },
                error: function () {
                    toastr.error("خطا در دریافت اطلاعات", "خطا");
                    hideProgress();
                }
            });
        }
        function GoToAddEditFactor(id) {
            window.open("AddEditFactor.aspx?id=" + id, '_blank');
        }
        $(document).ready(function () {
            fillInfo();
            $("#master_PageTitle").text("مدیریت فاکتور");
            $("#s_pageSize").val("5");
            loadTableDataFacotrs();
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



    <script>
        function loadTableDataFacotrs() {
            var filter_From_Date = $("#filter_From_Date").val();
            var filter_To_Date = $("#filter_To_Date").val();
            var familyId = $("#selector_familyDisplay").attr('data-id');
            var filter_Causer = $("#filter_Causer").val();
            var searchText = $("#filterInput").val();

            const tbody = $("#dt_Invoice");
            tbody.empty();
            pageSize = parseInt($("#s_pageSize").val());
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${searchText}`;
            query += `&fromDate=${filter_From_Date}&toDate=${filter_To_Date}`;
            query += `&familyId=${familyId}`;
            ajaxGet('/Invoice/GetInvoices' + query, function (res) {
                const data = res.items;
                const totalRecords = res.totalCount;


                // اضافه کردن داده‌های جدید
                data.forEach(row => {

                    let payTitle = `${(row.debitPrice > 0 ? 'دریافت بدهی از ' : 'دریافت بیعانه از ')}${row.familyTitle}`;
                    let payOnClick = `showModalBeiane(${row.familyId},0,${row.id},${row.debitPrice},"${payTitle}")`;

                    let actions =
                        `
                <div class='action-buttons'>
                        <button class='btnDataTable btnDataTable-print' data-bs-toggle='modal' data-bs-target='#m_SetPaidPrice' onclick='${payOnClick}' title='پرداخت'>💰</button>
                        <button class='btnDataTable btnDataTable-print' onclick='PrintFactor("${row.guid}")' title='چاپ'>🖨</button>
                        <button class='btnDataTable btnDataTable-edit' data-bs-toggle="modal" data-bs-target="#kt_modal_add_factor" onclick='onModalInvoiceClicked("${row.id}","${row.familyId}")' title='ویرایش'>✎</button>
                        <button class='btnDataTable btnDataTable-delete' onclick='FactorDelete("${row.id}")' title='حذف'>🗑</button>
                </div>
                        `;
                    let familyTitle = `<a style='color: blue;text-decoration: underline;cursor: pointer' onclick='HideBtnAdd_Family("${row.familyId}")' data-bs-toggle='modal' data-bs-target='#modal_addedit_family'>${row.familyTitle}</a>`;
                    tbody.append(`
                <tr>
                    <td>${row.invoiceNumber}</td>
                    <td>${familyTitle}</td>
                    <td>${convertEnglishToPersianNumbers(row.date)}</td>
                    <td>${PersianCurrencyFormatted(row.sumPrice)}</td>
                    <td>${PersianCurrencyFormatted(row.sumDiscount)}</td>
                    <td>${PersianCurrencyFormatted(row.finalPrice)}</td>
                    <td>${row.finanStatus}</td>
                    <td>${actions}</td>
                </tr>
            `);
                });

                // بروزرسانی صفحه فعلی
                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                // غیرفعال کردن دکمه‌های صفحه‌بندی در صورت نیاز
                $("#prevPageBtn").prop("disabled", pageIndex === 0);
                $("#nextPageBtn").prop("disabled", (pageIndex + 1) * pageSize >= totalRecords);
            },
                function () {
                    alert("خطا در دریافت داده‌ها");
                });
        }
    </script>
    <script>

        function onModalInvoiceClicked(invoiceId, familyId) {
            $('#btn_SetFactor').attr('familyId', familyId);

            factorId_factor = 0;
            $('#btn_SetFactor').attr('invoiceId', factorId_factor);

            $('#modalInvoiceHeader').html('ثبت فاکتور');
            $('#modalInvoiceBody').removeAttr('hidden');
            $('#modalInvoiceFooter').removeAttr('hidden');

            factorId_factor = invoiceId;
            $('#btn_SetFactor').attr('invoiceId', factorId_factor);
            GetInfoForEditFactor(invoiceId);
        }
        function onInvoiceSaveChange() {
            setTimeout(function () {
                loadTableDataFacotrs();
            }, 14);
        }

        function fillInfo() {
            const c = getCurrency();
            $('#col-i-sum').html(`مجموع فاکتور(${c})`);
            $('#col-i-discount').html(`مجموع تخفیف(${c})`);
            $('#col-i-payable').html(`مبلغ قابل پرداخت(${c})`);
            fillInvoiceCreatorsCMBAsync('filter_Causer', false);
            setupFamilySelector('selector_family');
        }

    </script>
</asp:Content>
