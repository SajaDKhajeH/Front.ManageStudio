<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="FactorPaids.aspx.cs" Inherits="FactorPaids" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="d-flex-column-auto flex-fill">
        <div id="kt_content_container">
            <div class="card">
                <div class="card-body pt-0">
                    <div class="container-fluid mt-5">
                        <div class="row mb-3">
                            <div class="col-md-2">
                                <input type="text" id="filterInput" class="form-control" placeholder="جستجو...">
                            </div>
                            <div class="col-md-1">
                                <input class="form-control datepicker" placeholder="از تاریخ" id="filter_From_Date">
                            </div>
                            <div class="col-md-1">
                                <input class="form-control datepicker" placeholder="تا تاریخ" id="filter_To_Date">
                            </div>
                            <div class="col-md-2">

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
                                    <%--<div class="family-display" id="selector_familyDisplay">انتخاب مشتری</div>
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
                            <div class="col-md-2">
                                <select id="filter_PaidType">
                                    <option value="">انتخاب نوع پرداخت</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <button id="filterBtn" class="btn btn-bg-warning w-100">اعمال فیلتر</button>
                            </div>
                        </div>

                    </div>
                    <div class="row mt-3">
                        <table class="table table-striped table-hover table-bordered">
                            <thead class="table-primary">
                                <tr>
                                    <th class="min-w-50px">ردیف</th>
                                    <th class="min-w-130px">عنوان مشتری</th>
                                    <th id="lblPrice" class="min-w-100px">مبلغ پرداختی</th>
                                    <th class="min-w-100px">طریقه پرداخت</th>
                                    <th class="min-w-100px">شماره پیگیری</th>
                                    <th class="min-w-100px">صندوق/بانک</th>
                                    <th class="min-w-130px">تاریخ و ساعت دریافت</th>
                                    <th class="min-w-130px">ثبت کننده</th>
                                    <th class="min-w-130px">تاریخ و ساعت ثبت</th>
                                    <th class="min-w-130px">عملیات</th>
                                </tr>
                            </thead>
                            <tbody id="dt_Paid">
                                <!-- داده‌ها به صورت داینامیک اضافه می‌شوند -->
                            </tbody>
                        </table>

                        <div class="d-flex justify-content-between align-items-center">
                            <button id="prevPageBtn" class="btn btn-secondary">صفحه قبل</button>
                            <span>مجموع: <span id="sumPricePaids" class="fw-bold">0</span></span>
                            <span>صفحه فعلی: <span id="pageIndex" class="fw-bold">1</span></span>
                            <span>تعداد کل رکوردها: <span id="countAllTable" class="fw-bold">0</span></span>
                            <span>
                                <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataPaids()">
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
    <script>
        let pageIndex = 0;
        let pageSize = 5;
        function PaidDelete(id) {
            const userResponse = confirm("آیا از حذف مطمئن هستین؟");
            if (userResponse) {
                let query = '?id=' + id;
                ajaxDelete('/Pay/Delete' + query, function (res) {
                    if (res.success) {
                        toastr.success('سند پرداخت حذف شد', "موفق");
                        loadTableDataPaids();
                    } else {
                        ShowError(res.message);
                    }
                }, function (err) {

                });
            }
        };

        function loadTableDataPaids() {
            var filter_From_Date = $("#filter_From_Date").val();
            var filter_To_Date = $("#filter_To_Date").val();
            var filter_Family = $("#selector_familyDisplay").attr('data-id');
            var filter_PaidType = $("#filter_PaidType").val();
            var searchText = $("#filterInput").val();
            pageSize = parseInt($("#s_pageSize").val());
            if (!filter_Family)
                filter_Family = '';

            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${searchText}`;
            query += `&fromDate=${filter_From_Date}&toDate=${filter_To_Date}`;
            query += `&familyId=${filter_Family}&payTypeId=${filter_PaidType}`;

            const tbody = $("#dt_Paid");
            tbody.empty();

            ajaxGet('/Pay/GetPayments' + query, function (res) {
                const data = res.items;
                const totalRecords = res.totalCount;


                let sumPrice = 0;
                let rowNum = 0;
                data.forEach(row => {
                    rowNum += 1;
                    sumPrice += row.price;

                    let actions =
                        `
                <div class='action-buttons'>
                     <div style="position: relative;">
                       <button class="btn-popup" title="توضیحات" onclick="togglePopup(this)">
                            <i class="fas fa-info-circle"></i>
                        </button>
                        <div class="popup-box" id="popup">
                            <p>
                                ${row.desc}
                            </p>
                        </div>
                    </div>
                        <button class='btnDataTable btnDataTable-delete' onclick='PaidDelete("${row.id}")' title='حذف'>🗑</button>
                       
                </div>
                
                        `;
                    tbody.append(`
     <tr>
         <td>${rowNum}</td>
         <td>${row.family}</td>
         <td>${PersianCurrencyFormatted(row.price)}</td>
         <td>${row.payType}</td>
         <td>${row.trackingCode}</td>
         <td>${row.fundAndBank}</td>
         <td>${convertEnglishToPersianNumbers(row.dateTime)}</td>
         <td>${row.createdBy}</td>
         <td>${convertEnglishToPersianNumbers(row.creationTime)}</td>
         <td>${actions}</td>
     </tr>
 `);

                });
                $("#sumPricePaids").text(PersianCurrencyFormatted(sumPrice) + ' ' + getCurrency());

                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                $("#prevPageBtn").prop("disabled", pageIndex === 0);
                $("#nextPageBtn").prop("disabled", (pageIndex + 1) * pageSize >= totalRecords);
            },
                function () {
                    toastr.error("خطا در دریافت اطلاعات", "خطا");
                });
        }
        $("#prevPageBtn").click(function () {
            pageIndex--;
            loadTableDataPaids();
        });

        $("#filterBtn").click(function () {
            pageIndex = 0;
            loadTableDataPaids();
        });
        $("#nextPageBtn").click(function () {
            pageIndex++;
            loadTableDataPaids();
        });
        function fillPayTypes() {
            const defaultOption = '<option value="">انتخاب نوع پرداخت</option>';
            ajaxGet('/BasicData/PayTypes', function (items) {
                const options = items.map(item =>
                    `<option value="${item.id}">${item.title}</option>`
                ).join('');

                $('#filter_PaidType').html(defaultOption + options);
            });
        }

        function fillInfo() {
            fillPayTypes();
            loadTableDataPaids();
            setupFamilySelector('selector_family');
        }
        $(document).ready(function () {
            $("#lblPrice").text(`مبلغ(${getCurrency()})`);
            $("#master_PageTitle").text("مدیریت پرداختی ها");
            $("#s_pageSize").val("5");
            fillInfo();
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

