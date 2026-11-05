<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="ManageTenants.aspx.cs" Inherits="AdakStudio.Admin.ManageTenants" %>


<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>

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
</head>
<body>
    <main class="page-body">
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
                                    onclick="loadTableData();"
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
                                </div>

                            </div>

                        </div>
                        <div class="row mt-3">

                            <button id="btnNewCustomer"
                                onclick="newCustomer();"
                                class="btn btn-warning btn-sm fw-bold px-4">
                                مشتری جدید
                            </button>
                        </div>
                        <div class="row mt-3">
                            <table class="table table-striped table-hover table-bordered">
                                <thead class="table-primary">
                                    <tr>
                                        <th class="min-w-130px">نام مشتری</th>
                                        <th class="min-w-80px">دامنه</th>
                                        <th class="min-w-100px">موبایل</th>
                                        <th class="min-w-100px">نام آتلیه</th>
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
                                    <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableData()">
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
    </main>
    <script src="../../assets/js/jquery-3.6.0.min.js"></script>
    <script>
        let pageIndex = 0;
        let pageSize = 5;


        // صفحه بعد
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableData();
        });

        // صفحه قبل
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableData();
        });

        // اعمال فیلتر
        $("#filterBtn").click(function () {
            pageIndex = 0;
            loadTableData();
        });

        function FactorDelete(id) {
            alert('in dev ...');
        }

        function GoToAddEditFactor(id) {
            window.open("AddEditFactor.aspx?id=" + id, '_blank');
        }

    </script>

    <script>
        function newCustomer() {
            window.open("NewTenant.aspx");
        }

    </script>


    <script>
        function loadTableData() {

            var searchText = $("#filterInput").val();

            const tbody = $("#dt_Invoice");
            tbody.empty();
            pageSize = parseInt($("#s_pageSize").val());
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${searchText}`;
            fetchData('/Tenant/GetTenants' + query, function (res) {
                const data = res.items;
                const totalRecords = res.totalCount;


                // اضافه کردن داده‌های جدید
                data.forEach(row => {

                    let actions =
                        `
                <div class='action-buttons'>
                        <button class='btnDataTable btnDataTable-edit' title='ویرایش'>✎</button>
                        <button class='btnDataTable btnDataTable-delete' onclick='FactorDelete("${row.id}")' title='حذف'>🗑</button>
                </div>
                        `;
                    tbody.append(`
                <tr>
                    <td>${row.fullName}</td>
                    <td>${row.domainName}</td>
                    <td>${row.mobile}</td>
                    <td>${row.businessName}</td>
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
                function (err) {
                    console.log(err);
                    alert("خطا در دریافت داده‌ها");
                });
        }
    </script>

    <script>
        let baseUrl = '<%=Constants.BaseApiUrl%>';
    </script>


    <script>
        async function fetchData(route, successAction, failedAction) {

            const apiUrl = `${baseUrl}${route}`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'GET', // یا 'POST', 'PUT', 'DELETE' بسته به نیاز شما
                    headers: {
                        'Content-Type': 'application/json',
                        // اضافه کردن توکن به هدر Authorization با پیشوند Bearer
                        'Authorization': `Bearer ${jwtToken}`
                    }
                });

                // بررسی اینکه آیا پاسخ سرور موفقیت‌آمیز بوده است (کدهای سری 200)
                // Business failures may arrive as 4xx with the Result envelope: let successAction handle `success:false`.
                const isEnvelope = !response.ok && await response.clone().json().then(j => !!j && j.success === false, () => false);
                if (!response.ok && !isEnvelope) {
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                // تبدیل پاسخ به فرمت JSON
                const data = await response.json();
                successAction(data);

                // در اینجا می‌توانید داده‌ها را در صفحه نمایش دهید
                // document.getElementById('username').textContent = data.name;

            } catch (error) {
                if (failedAction)
                    failedAction(error);
                else
                    console.error(error);
            }
        }
    </script>



    <script>
        let jwtToken = '';
        document.addEventListener("DOMContentLoaded", async function () {
            let customerLoginJson = getLocalStorage('login-admin');
            let logout = true;
            if (customerLoginJson) {
                let customerLogin = JSON.parse(customerLoginJson);
                if (customerLogin.token) {
                    //ok
                    logout = false;
                    jwtToken = customerLogin.token;

                    $("#s_pageSize").val("5");
                    loadTableData();
                }
            }

            if (logout) {
                window.location.href = "/Logout.aspx";
            }
        });

    </script>

    <script>
        function getLocalStorage(key) {
            let cache = localStorage.getItem(key);
            if (cache == null)
                return null;
            let data = JSON.parse(cache);
            return data.data;
        }
    </script>
</body>
</html>
