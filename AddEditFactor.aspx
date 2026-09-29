<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="AddEditFactor.aspx.cs" Inherits="AddEditFactor" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <style>
        /* Tabs Container */
        .tabs-container {
            display: flex;
            justify-content: space-around;
            border-bottom: 2px solid #e5e5e5;
            margin-bottom: 15px;
        }

        .tab-button {
            flex: 1;
            text-align: center;
            background: transparent;
            color: #333;
            border: none;
            font-size: 14px;
            font-weight: 500;
            padding: 10px 0;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
        }

            .tab-button:hover {
                color: #007BFF;
            }

            .tab-button.active {
                color: #007BFF;
                font-weight: 600;
            }

                .tab-button.active::after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 50%;
                    height: 2px;
                    background: #007BFF;
                    border-radius: 5px;
                }

        /* Tabs Content */
        .tabs-content {
            padding: 20px;
            border-radius: 8px;
            background: #f9f9f9;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
            margin-top: 10px;
        }

        .tab-content {
            display: none;
        }

            .tab-content.active {
                display: block;
            }

        .label-tips {
            display: flex;
            justify-content: flex-start; /* برای قرار دادن محتوا در سمت راست */
            margin: 10px; /* حاشیه برای فاصله از لبه */
            color: red;
            font-size: 16px
        }
    </style>
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card-body pt-0">
                    <div class="row g-10">
                        <div class="col-lg-3">
                            <br />
                          <%--  <label>انتخاب مشتری</label>--%>

                      <%--      <select id="factor_Family" data-control="select2" class="form-select form-select-solid select2-hidden-accessible" style="margin: 3px" data-placeholder="انتخاب مشتری">
                            </select>--%>



<%--                            <div class="family-selector-container" id="div_factorFamily">
                                <div class="family-display" id="factor_familyDisplay">انتخاب خانواده</div>
                                <button class="select-button" id="factor_familyButton">انتخاب</button>
                                <div class="popup-box-family" id="factor_familypopupBox">
                                    <div class="search-container">
                                        <input type="text" placeholder="جستجوی خانواده..." id="factor_familysearchBox">
                                    </div>
                                    <ul class="family-list" id="factor_familyList">
                                        <!-- داده‌ها از دیتابیس اضافه می‌شود -->
                                    </ul>
                                </div>
                            </div>--%>
                            <div class="row">
                                <div class="col-lg-12">
                                    <label>تاریخ فاکتور</label>
                                    <input style="margin: 3px" class="form-control datepicker selectedShamsiDate" id="factor_Date" />
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-lg-12 d-none">
                                    <label>مالیات روی فاکتور محاسبه شود</label>
                                    <input
                                        style="margin: 3px"
                                        type="checkbox"
                                        onchange="chkTaxChanged();"
                                        id="chkTax" />
                                </div>
                            </div>
                            <div class="row">
                                <input type="text" id="factor_Desc" placeholder="توضیحات" />
                            </div>
                        </div>
                        <div class="col-lg-9">
                            <div class="tabs-container">
                                <button class="tab-button active" data-tab="productsTab">خدمات</button>
                            </div>
                            <div class="tabs-content">
                                <div class="tab-content active" id="productsTab">
                                    <div class="row g-12">
                                        <div class="col-lg-3">
                                            <div id="divProductGroups" class="item-selection">
                                            </div>
                                        </div>
                                        <div class="col-lg-9">
                                            <div class="item-table">
                                                <table>
                                                    <thead>
                                                        <tr>
                                                            <th class="min-w-80px">عنوان کالا</th>
                                                            <th class="min-w-50px">تعداد</th>
                                                            <th class="min-w-50px">فی</th>
                                                            <th>حذف</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody id="itemTableBody">
                                                    </tbody>
                                                </table>
                                                <div id="div_Pay_A_Discount">
                                                    <div class="row align-items-center">
                                                        <!-- نوع تخفیف -->
                                                        <div class="col-lg-3">
                                                            <label class="fs-6 fw-bold mb-2">نوع تخفیف</label>
                                                            <div class="d-flex">
                                                                <div class="form-check me-3">
                                                                    <input
                                                                        class="form-check-input"
                                                                        type="radio"
                                                                        name="discountType"
                                                                        value="percent"
                                                                        id="discountTypePercent"
                                                                        checked
                                                                        onchange="switchDiscountType()" />
                                                                    <label class="form-check-label" for="discountTypePercent">
                                                                        درصدی
                                                                    </label>
                                                                </div>
                                                                <div class="form-check">
                                                                    <input
                                                                        class="form-check-input"
                                                                        type="radio"
                                                                        name="discountType"
                                                                        value="amount"
                                                                        id="discountTypeAmount"
                                                                        onchange="switchDiscountType()" />
                                                                    <label class="form-check-label" for="discountTypeAmount">
                                                                        مبلغی
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <!-- درصد تخفیف -->
                                                        <div class="col-lg-3" id="discountPercentContainer">
                                                            <label class="fs-6 fw-bold mb-2">درصد تخفیف %</label>
                                                            <input
                                                                type="number"
                                                                id="factor_discountPercent"
                                                                class="form-control"
                                                                min="0"
                                                                max="100"
                                                                placeholder="درصد تخفیف"
                                                                onchange="updateTable()" />
                                                        </div>

                                                        <!-- مبلغ تخفیف -->
                                                        <div class="col-lg-3 d-none" id="discountAmountContainer">
                                                            <label class="fs-6 fw-bold mb-2">مبلغ تخفیف</label>
                                                            <input
                                                                type="number"
                                                                id="factor_discountAmount"
                                                                class="form-control"
                                                                min="0"
                                                                placeholder="مبلغ تخفیف"
                                                                onchange="updateTable()" />
                                                        </div>
                                                    </div>
                                                    <%--<div class="row">
                                                        <div class="col-lg-3">
                                                            <label class="fs-6 fw-bold mb-2">درصد تخفیف %</label>
                                                            <input type="number" id="factor_discountPercent" min="0" max="100" placeholder="درصد تخفیف" onchange="updateTable()" />
                                                        </div>
                                                    </div>--%>
                                                </div>
                                                <div class="summary row">
                                                    <div class="col-lg-4">مجموع فاکتور: <span id="totalAmount">0</span> </div>
                                                    <div class="col-lg-4">تخفیف: <span id="discountAmount">0</span> </div>
                                                    <%--<div class="col-lg-3">مبلغ پرداختی: <span id="paidAmount">0</span>  <%Response.Write(Settings.TextAfterPrice); %></div>--%>
                                                    <div class="col-lg-4">قابل پرداخت: <span id="payableAmount">0</span>  </div>
                                                </div>
                                            </div>
                                            <div class="summary row">
                                                <div id="divTax" class="col-lg-4 divTax" hidden="hidden">مالیات: <span id="taxPercent">0</span>  </div>
                                                <div class="col-lg-4 divTax" hidden="hidden">مجموع فاکتور با احتساب مالیات: <span id="totalAmountWithTax">0</span> </div>
                                                <div class="col-lg-4 divTax" hidden="hidden">قابل پرداخت با احتساب مالیات: <span id="payableAmountWithTax">0</span>  </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="tab-content" id="logTab">
                                    <ul class="log-list" id="logList">
                                    </ul>
                                </div>
                                <div class="tab-content" id="picTab">
                                    <label style="color: red" title="">عکس هایی که در این قسمت آپلود می کنید پس از انتخاب مشتری به صورت اتوماتیک حذف خواهد شد</label>
                                    <label style="color: red" title="">روی عکس ها واترمارک</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="flex-center">
                        <button onclick="SetFactor()" class="btn btn-primary" id="btn_SetFactor">ثبت فاکتور</button>
                        <button onclick="GoReferer()" class="btn btn-light me-3" id="cancelBtn">لغو</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="assets/js/basic-data/forcmb.js"></script>
    <script src="assets/js/users/forcmb.js"></script>
    <script>

        function switchDiscountType() {
            const discountType = document.querySelector('input[name="discountType"]:checked').value;

            // نمایش یا مخفی کردن فیلد‌ها بر اساس نوع تخفیف
            if (discountType === "percent") {
                document.getElementById("discountPercentContainer").classList.remove("d-none");
                document.getElementById("discountAmountContainer").classList.add("d-none");
                //document.getElementById("factor_discountPercent").value="0";
            } else if (discountType === "amount") {
                document.getElementById("discountPercentContainer").classList.add("d-none");
                document.getElementById("discountAmountContainer").classList.remove("d-none");
                //document.getElementById("factor_discountAmount").value = "0";
            }
            updateTable();
        }
        let taxPercent = 0;
        let invoiceTaxPercent = 0;
        async function showTaxPercentAsync() {
            await ajaxGet('/Setting/TaxPercent', function (percent) {
                taxPercent = percent;
                if (percent === 0) {
                    $('#chkTax').parent().addClass('d-none');
                } else {
                    $('#chkTax').parent().removeClass('d-none');
                }
                if (factorId == 0) {
                    if (taxPercent > 0) {
                        if (!$('#chkTax').is(':checked')) {
                            $('#chkTax').attr('checked', 'checked');
                        }
                    }
                    setTaxVisibility(percent);
                }
            });
        }

        function setTaxVisibility(percent) {
            if (percent > 0) {
                $('.divTax').removeAttr('hidden');
                $('#taxPercent').html(percent + '%');
                $('#chkTax').parent().removeClass('d-none');
                $('#chkTax').attr('checked', 'checked');
            } else {
                $('.divTax').attr('hidden', 'hidden');
                $('#taxPercent').html('0');
                $('#totalAmountWithTax').html('0');
                $('#payableAmountWithTax').html('0');
            }
        }
    </script>
    <script>
        function fillControls() {
            $('#totalAmount').parent().append(getCurrency());
            $('#discountAmount').parent().append(getCurrency());
            $('#payableAmount').parent().append(getCurrency());
        }
    </script>
    <script type="text/javascript">
        var getLogs = false;
        var btn_SetFactor = "btn_SetFactor";
        var factorId = 0;
        var turnId = 0;
        function GoReferer() {
            if (document.referrer != null && document.referrer != undefined) {
                location.href = document.referrer;
            }
            else {
                location.href = "Dashboard.aspx";
            }
        };
        document.querySelectorAll(".tab-button").forEach(button => {
            button.addEventListener("click", () => {
                // حذف کلاس active از همه تب‌ها و محتوای تب‌ها
                document.querySelectorAll(".tab-button").forEach(btn => btn.classList.remove("active"));
                document.querySelectorAll(".tab-content").forEach(content => content.classList.remove("active"));

                // افزودن کلاس active به تب کلیک شده و محتوای مرتبط
                const tabId = button.getAttribute("data-tab");
                button.classList.add("active");
                document.getElementById(tabId).classList.add("active");
                if (tabId == "monthlyTab" && !load_monthlyTab) {
                    LunarCalendar();
                }
            });
        });
        let projectId = 0;
        let familyId = 0;
        function documentReady() {
            let params = new URLSearchParams(document.location.search);
            FirstLoad();
            factorId = params.get("id");
            if (factorId == undefined || factorId == '0' || factorId == 0 || factorId == 'undefined')
                factorId = 0;

            projectId = params.get("projectId");
            if (projectId == undefined || projectId == '0' || projectId == 0 || projectId == 'undefined')
                projectId = 0;

            familyId = params.get("familyId");
            if (familyId == undefined || familyId == '0' || familyId == 0 || familyId == 'undefined')
                familyId = 0;


            turnId = parseInt(params.get("turnid"));
            if (isNaN(turnId)) {
                turnId = 0;
            }

            if (factorId && factorId > 0) {
                GetInfoForEditFactor(factorId);
            }
            else {
                setupFamilySelector(
                    'factor_family',
                    familyId.toString());

                let date = params.get("date");
                if (date != null && date != undefined && date != 'undefined' && date) {
                    date = decodeURIComponent(date);
                    $("#factor_Date").val(date);
                }


            }
            document.getElementById("gotoFactor").style.visibility = "hidden";
            document.getElementById("Btn_AddRequest").style.visibility = "hidden";
        }
        $(document).ready(async function () {

            let params = new URLSearchParams(document.location.search);
            factorId = params.get("id");
            if (factorId == undefined || factorId == '0' || factorId == 0 || factorId == 'undefined')
                factorId = 0;

            showProgress();
            switchDiscountType();
            fillControls();

            //await fillFamiliesAsync();


            await showTaxPercentAsync();


            fillProductGroupsAsync(function () {
                documentReady();
                hideProgress();
            });
        });
        function FirstLoad() {
            const tbody = document.getElementById("itemTableBody");
            tbody.innerHTML = "";
            factorId = 0;
            Productitems = [];
            document.getElementById("totalAmount").textContent = 0;
            document.getElementById("discountAmount").textContent = 0;
            document.getElementById("payableAmount").textContent = 0;
            document.getElementById("factor_discountPercent").value = "0";
            document.getElementById("div_Pay_A_Discount").style.display = "block";
            document.getElementById('div_factorFamily').style.display = 'block';
        }
        function GetLogs() {
            if (!factorId) {
                document.getElementById('logList').innerHTML = "<span class='log-text'>فاکتور ذخیره نشده!</span>";
                return;
            }

            if (!getLogs) {
                let query = '?invoiceId=' + factorId;
                ajaxGet('/InvoiceChange/GetAll' + query, function (items) {
                    document.getElementById('logList').innerHTML = items.map(item => `
                    <li class='log-item'>
                            <span class='log-text'>${item.title}</span>
                         </li>
                    `).join("");
                    getLogs = true;
                })
            }
        }
        function PrintFactor(id) {
            $.ajax({
                type: "POST",
                url: "ManageInvoice.aspx/PrintFactor",
                async: false,
                data: JSON.stringify({
                    id: id
                }),
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                success: function (msg) {
                    var res = msg.d;
                    //if (res.Result) {
                    //    setTimeout(function () {
                    //        window.open(res.Url, '_blank').focus();
                    //    }, 110);
                    //}
                },
                error: function () {
                    toastr.error("خطا در دریافت اطلاعات", "خطا");
                }
            });
        };
        function GetInfoForEditFactor(id) {
            let query = `?id=${id}`;
            ajaxGet('/Invoice/Get' + query, function (res) {

                if (!res.success) {
                    ShowError(res.message);
                    return;
                }

                let data = res.data;

                setupFamilySelector(
                    'factor_family',
                    data.familyId.toString());

                $("#master_PageTitle").text("جزئیات فاکتور " + data.invoiceNumber);
                $("#factor_Date").val(data.date);
                $("#factor_Desc").val(data.desc);

                if (data.discountPercent > 0) {
                    $("#factor_discountPercent").val(data.discountPercent);
                    $('input[name="discountType"][value="percent"]').prop('checked', true);
                } else {
                    $("#factor_discountAmount").val(data.discountPrice);
                    $('input[name="discountType"][value="amount"]').prop('checked', true);
                }


                //set readonly famili-selector:
                document.getElementById('factor_familyButton').style.display = 'none';

                Productitems = data.invoiceDetails;
                switchDiscountType();


                invoiceTaxPercent = data.taxPercent;
                if (invoiceTaxPercent > 0) {
                    $('#chkTax').attr('checked', 'checked');
                    updateTable();
                    setTaxVisibility(invoiceTaxPercent);
                } else {
                    $('#chkTax').removeAttr('checked');
                }

            }, function (err) {
                alert("error1");
            });
        };
    </script>
    <%--اسکریپت مربوط به جدول اقلام--%>
    <script>
        function toggleGroupItems(groupId) {
            groupId.style.display = groupId.style.display === "none" ? "block" : "none";
        }

        let Productitems = [];

        function addItem(Id, price, title, gtitle) {
            const existingItem = Productitems.find(item => item.productId == Id);
            if (existingItem) {
                existingItem.count++;
            } else {
                Productitems.push({
                    productTitle: title,
                    price,
                    count: 1,
                    productId: Id,
                    FCId: 0,
                    productGroupTitle: gtitle
                });
            }
            updateTable();
        }
        function updateTable() {
            const tbody = document.getElementById("itemTableBody");
            tbody.innerHTML = "";

            let total = 0;
            Productitems.forEach((item, index) => {
                total += item.price * item.count;
                const row = document.createElement("tr");
                row.innerHTML = `
                <td>${item.productGroupTitle}-${item.productTitle}</td>
                <td><input type="number" value="${item.count}" min="1" max="100" onchange="updateCount(${index}, this.value)"></td>
                <td><input type="text" value="${CurrencyFormatted(item.price)}" onkeyup="TextFormatPrice(this)" onchange="updateFee(${index}, this.value)" min="1" max="100000000"></td>
                <td><button class="btn btn-danger" onclick="removeItem(${index})">حذف</button></td>
            `;
                tbody.appendChild(row);
            });

            let factor_discountPercent = 0.0;

            const discountType = document.querySelector('input[name="discountType"]:checked').value;
            let discountValue = 0;
            let discountPrice = 0;

            if (discountType === "percent") {
                discountValue = document.getElementById("factor_discountPercent").value;
                discountPrice = total * discountValue / 100;
            } else if (discountType === "amount") {
                discountValue = parseFloat(document.getElementById("factor_discountAmount").value.replace(/[\s,]/g, '') || '0');
                discountPrice = discountValue;
            }

            const payable = total - discountPrice;

            document.getElementById("totalAmount").textContent = CurrencyFormatted(total);
            document.getElementById("discountAmount").textContent = CurrencyFormatted(discountPrice);
            document.getElementById("payableAmount").textContent = CurrencyFormatted(payable);

            let acceptedTaxPercent = 0;
            if ($('#chkTax').is(':checked')) {
                if (factorId === 0) {
                    acceptedTaxPercent = taxPercent;
                } else {
                    if (invoiceTaxPercent === 0) {
                        acceptedTaxPercent = taxPercent;
                    } else {
                        acceptedTaxPercent = invoiceTaxPercent;
                    }
                }
            }
            if (acceptedTaxPercent === 0) {
                $('#totalAmountWithTax').html('0');
                $('#payableAmountWithTax').html('0');
            } else {
                let totalAmountWithTax = payable + ((payable * acceptedTaxPercent) / 100)
                $('#totalAmountWithTax').html(CurrencyFormatted(totalAmountWithTax));
                let payableAmountWithTax = payable + ((payable * acceptedTaxPercent) / 100);
                $('#payableAmountWithTax').html(CurrencyFormatted(payableAmountWithTax));
            }
            setTaxVisibility(acceptedTaxPercent);

        }

        function updateCount(index, count) {
            Productitems[index].count = parseInt(count, 10);
            updateTable();
        }
        function updateFee(index, price) {
            price = convertPersianToEnglishNumbers(price);
            price = price.replaceAll(",", "");
            Productitems[index].price = parseFloat(price, 10000000000);
            updateTable();
        }

        function updateProductPrice(index, price) {
            Productitems[index].price = parseInt(price, 1000);
            updateTable();
        }


        function removeItem(index) {
            Productitems.splice(index, 1);
            updateTable();
        }
    </script>
    <script>
        const modalSetFactor = document.getElementById('m_SetFactor');
        function SetFactor() {
            var familyId = $("#factor_familyDisplay").attr('data-id');
            var factor_Date = $("#factor_Date").val();

            let factor_discountPercent = 0.0;
            let factor_discountPrice = 0.0;


            const discountType = document.querySelector('input[name="discountType"]:checked').value;

            if (discountType === "percent") {
                if ($("#factor_discountPercent").val()) {
                    factor_discountPercent = parseFloat($("#factor_discountPercent").val());
                }
            } else if (discountType === "amount") {
                if ($("#factor_discountAmount").val()) {
                    factor_discountPrice = parseFloat($("#factor_discountAmount").val());
                }
            }

            if (factor_discountPercent < 0) {
                toastr.warning('درصد تخفیف نباید منفی باشد', 'تخفیف فاکتور');
                return;
            }

            if (factor_discountPrice < 0) {
                toastr.warning('مبلغ تخفیف نباید منفی باشد', 'تخفیف فاکتور');
                return;
            }

            if (!factor_Date) {
                toastr.warning('لطفاً تاریخ فاکتور را مشخص کنید', 'تاریخ فاکتور');
                return;
            }

            if (!Productitems || Productitems.length == 0) {
                toastr.warning('لطفاً اقلام فاکتور را مشخص کنید', 'اقلام فاکتور');
                return;
            }

            const desc = $("#factor_Desc").val();

            let btn = $('#' + btn_SetFactor);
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

            let createInvoiceCommand =
            {
                id: factorId,
                projectId: projectId || null,
                familyId: familyId,
                date: factor_Date,
                discountPercent: factor_discountPercent,
                discountPrice: factor_discountPrice,
                desc: desc,
                setTaxPercent: taxPercent > 0 && $('#chkTax').is(':checked'),
                invoiceDetails: Productitems.map(item => ({
                    productId: item.productId,
                    price: item.price,
                    count: item.count
                }))
            };
            let method = 'POST';
            let route = '/Invoice/Create';
            let isEdit = false;
            if (factorId && factorId != '' && factorId != 0) {
                method = 'PUT';
                route = '/Invoice/Update';
                isEdit = true;
            }
            ajaxAuthCall(method, route, createInvoiceCommand, function (res) {
                setEnable();
                if (res.success) {
                    toastr.success('ثبت اطلاعات با موفقیت انجام شد', "موفق");
                    if (isEdit) {

                    } else {
                        const userResponse = confirm("با ثبت فاکتور نیاز هست که وضعیت پروژه را تغییر بدین؟");
                        if (userResponse) {
                            setTimeout(function () {
                                location.href = `ManageProject.aspx?familyId=${familyId}`;
                            }, 256);
                        }
                    }
                    location.href = document.referrer;
                }
                else {
                    ShowError(res.message);
                }
            }, function (err) {
                setEnable();
                ajaxCallErrorLog(err);
            });
        };
    </script>


    <script>
        function fillProductGroupsAsync(callback) {
            ajaxGet('/BasicData/ProductGroups', function (items) {
                const options = items.map(item =>
                    `<button class='button' onclick='toggleChildButtons(this,"${item.id}")'>${item.title}</button>
                    <div id='product-group-${item.id}' class='child-buttons'>
                    </div>`
                ).join('');
                $("#divProductGroups").html(options);
                callback();
            });
        }
        let productsOfGroup = new Map();
        function toggleChildButtons(button, groupId) {
            const childButtons = button.nextElementSibling;
            if (childButtons.style.display === "block") {
                childButtons.style.display = "none";
                return;
            }

            if (productsOfGroup.has(groupId)) {
                $('#product-group-' + groupId).html(productsOfGroup.get(groupId));
                childButtons.style.display = "block";
                return;
            }

            let groupHtml = '';
            let query = `?groupId=${groupId}`;
            ajaxGet('/Product/GetAllProducts' + query, function (items) {

                hideProgress();
                groupHtml = items.map(item =>
                    `<button class='child-button' onclick='addItem("${item.id}",${item.salePrice},"${item.title}","${item.groupTitle}")'>${item.title}</button>`
                ).join('');
                productsOfGroup.set(groupId, groupHtml);
                $('#product-group-' + groupId).html(groupHtml);
                childButtons.style.display = "block";
            }, function () {
                hideProgress();
            });
        };
    </script>


    <script>
        function chkTaxChanged() {

            let acceptedTaxPercent = 0;
            if ($('#chkTax').is(':checked')) {
                if (factorId === 0) {
                    acceptedTaxPercent = taxPercent;
                } else {
                    if (invoiceTaxPercent === 0) {
                        acceptedTaxPercent = taxPercent;
                    } else {
                        acceptedTaxPercent = invoiceTaxPercent;
                    }
                }
            }

            setTaxVisibility(acceptedTaxPercent);
            updateTable();
        }
    </script>
</asp:Content>

