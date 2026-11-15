<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="NewTenant.aspx.cs" Inherits="AdakStudio.Admin.NewTenant" %>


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
                                <button id="btnSaveChanges"
                                    onclick="saveChanges(this);"
                                    class="btn btn-warning btn-sm fw-bold px-4">
                                    ذخیره
                                </button>

                            </div>



                            <!-- BODY -->
                            <div class="filter-body">

                                <!-- ROW 1 -->
                                <div class="filter-row-main">
                                    <input type="text" id="txtFullName"
                                        class="form-control form-control-sm"
                                        placeholder="نام مشتری">
                                </div>

                                <div class="filter-row-main">
                                    <input type="text" id="txtBusinessName"
                                        class="form-control form-control-sm"
                                        placeholder="نام مجموعه">
                                </div>

                                <div class="filter-row-main">
                                    <input type="text" id="txtMobile"
                                        class="form-control form-control-sm"
                                        placeholder="موبایل">
                                </div>

                                <div class="filter-row-main">
                                    <input type="text" id="txtTel"
                                        class="form-control form-control-sm"
                                        placeholder="تلفن مجموعه">
                                </div>

                                <div class="filter-row-main">
                                    <input type="text" id="txtDomain"
                                        class="form-control form-control-sm"
                                        placeholder="آدرس دامنه">
                                </div>
                                <div class="filter-row-main">
                                    <input type="text" id="txtWebsite"
                                        class="form-control form-control-sm"
                                        placeholder="آدرس وب سایت">
                                </div>


                                <div class="filter-row-main">
                                    <input type="text" id="txtAddress"
                                        class="form-control form-control-sm"
                                        placeholder="آدرس مجموعه">
                                </div>
                            </div>
                        </div>
                        <div class="row mt-3">
                        </div>

                    </div>
                </div>
            </div>
        </div>
    </main>
    <script src="../../assets/js/jquery-3.6.0.min.js"></script>


    <script>
        let baseUrl = '<%=Constants.BaseApiUrl%>';
    </script>


    <script>
        async function fetchData(route, inputData, onSuccess, onError) {

            const apiUrl = `${baseUrl}${route}`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${jwtToken}`
                    },
                    body: JSON.stringify(inputData)
                });

                // بررسی نوع خروجی (JSON یا غیره)
                const contentType = response.headers.get('content-type');
                const isJson = contentType && contentType.includes('application/json');
                const responseData = isJson ? await response.json() : await response.text();

                if (!response.ok) {
                    // ساخت پیام خوانا از کل ارورهای ولیدیشن
                    let fullErrorMessage = '';

                    if (responseData && responseData.errors) {
                        // استخراج تمام ارورها و چسباندن آن‌ها با خط جدید
                        // خروجی: آرایه‌ای از پیام‌های خطا
                        const validationList = Object.values(responseData.errors).flat();
                        fullErrorMessage = validationList.join('\n');
                    } else {
                        fullErrorMessage = responseData.message || responseData.title || responseData.detail || responseData || `خطا: ${response.status}`;
                    }

                    // ارسال خطا به صورت یک آبجکت کامل به همراه متن فرمت‌شده
                    if (onError) {
                        onError({
                            message: fullErrorMessage,
                            raw: responseData,
                            status: response.status
                        });
                    }
                    return;
                }

                if (onSuccess) {
                    onSuccess(responseData);
                }

            } catch (error) {
                if (onError) {
                    onError({
                        message: error.message || 'خطای برقراری ارتباط با سرور',
                        raw: error
                    });
                }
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





    <script>
        async function saveChanges(button) {
            const data = {
                FullName: document.getElementById('txtFullName').value,
                Mobile: document.getElementById('txtMobile').value,
                Tel: document.getElementById('txtTel').value,
                DomainName: document.getElementById('txtDomain').value,
                WebsiteUrl: document.getElementById('txtWebsite').value,
                BusinessName: document.getElementById('txtBusinessName').value,
                Address: document.getElementById('txtAddress').value
            };

            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabed');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(function() {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }

            setDisable();

            await fetchData('/Tenant/Create', data, function(res) {
                // A failed Result can arrive with HTTP 200 (envelope): show it instead of navigating away.
                if (res && res.success === false) {
                    alert(res.message || 'ثبت مستأجر ناموفق بود');
                    setEnable();
                    return;
                }
                // SEC-A07: the first admin's one-time password is returned only once — show it before leaving.
                var d = (res && res.data) || {};
                if (d.adminUserName && d.adminPassword) {
                    alert('مستأجر ساخته شد.\n\nنام کاربری مدیر: ' + d.adminUserName +
                          '\nرمز عبور موقت: ' + d.adminPassword +
                          '\n\nاین رمز فقط همین یک بار نمایش داده می‌شود. آن را یادداشت و به مدیر مستأجر تحویل دهید؛ مدیر باید پس از اولین ورود آن را تغییر دهد.');
                }
                window.open("ManageTenants.aspx");
            }, function(err) {
                alert(err.message);
                console.log(err);
                setEnable();
            });


        }
    </script>
</body>
</html>
