<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" Runat="Server">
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

      .modal-header h5 {
          font-weight: bold;
          color: #333;
      }

      .list-group-item {
          border-radius: 4px;
          margin-bottom: 5px;
          transition: all 0.2s ease-in-out;
      }

          .list-group-item:hover {
              background-color: #f8f9fa;
          }
  </style>
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" Runat="Server">
    <div class="d-flex-column-auto flex-fill" id="kt_post">
    <div id="kt_content_container">
        <div class="card">
            <div class="card-body pt-0">
                <div class="container mt-5">
                    <div class="row mb-3">
                        <div class="col-md-2">
                            <input type="text" id="filterInput" class="form-control" placeholder="جستجو..." data-help-target="fol-search">
                        </div>
                        <div class="col-md-3">
                            <input class="form-control datepicker" placeholder="آخرین پیگیری از تاریخ" id="filter_From_Date" data-help-target="fol-from">
                        </div>
                        <div class="col-md-3">
                            <input class="form-control datepicker" placeholder="آخرین پیگیری تا تاریخ" id="filter_To_Date">
                        </div>
                        <div class="col-md-2">
                            <button id="filterBtn" class="btn btn-primary w-100">اعمال فیلتر</button>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-md-3">
                            <select id="filter_Type" data-help-target="fol-type">
                                <%--<%Response.Write(PublicMethod.GetCaseType(true)); %>--%>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <div class="family-selector-container">
                                <div class="family-display" id="filterFollow_familyDisplay">انتخاب خانواده</div>
                                <button class="select-button" id="filterFollow_familyButton">انتخاب</button>
                                <button class="btn remove-family-btn" id="filterFollow_removeFamilyButton">
                                    <i class="fas fa-times"></i>
                                    <!-- آیکون ضربدر -->
                                </button>
                                <div class="popup-box" id="filterFollow_familypopupBox">
                                    <div class="search-container">
                                        <input type="text" placeholder="جستجوی خانواده..." id="filterFollow_familysearchBox">
                                    </div>
                                    <ul class="family-list" id="filterFollow_familyList">
                                        <!-- داده‌ها از دیتابیس اضافه می‌شود -->
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select id="filter_LastTrackBy" data-help-target="fol-last">
                                <%--<%Response.Write(PublicMethod.GetAllPersonnels(true, "آخرین پیگیری توسط")); %>--%>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <select id="filter_ReasonFailure" data-help-target="fol-reason">
                                <%--<%Response.Write(PublicMethod.GetReasonFailure()); %>--%>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="mh-follow-list" style="min-width:0;max-width:100%;"><div class="mh-follow-scroll" tabindex="0" role="region" aria-label="فهرست پیگیری‌ها"><table class="table table-striped table-hover table-bordered mh-follow-table">
                        <thead class="table-primary">
                            <tr>
                                <th class="min-w-130px">خانواده</th>
                                <th class="min-w-70px">نوع</th>
                                <th class="min-w-70px">وضعیت</th>
                                <th class="min-w-100px">ثبت کننده</th>
                                <th class="min-w-80px">تاریخ و ساعت ایجاد</th>
                                <th class="min-w-80px">تاریخ آخرین پیگیری</th>
                                <th class="min-w-100px">آخرین پیگیری توسط</th>
                                <th class="min-w-150px">توضیحات آخرین پیگیری</th>
                                <th class="min-w-110px">عملیات</th>
                            </tr>
                        </thead>
                        <tbody id="dt_Follow">
                            <!-- داده‌ها به صورت داینامیک اضافه می‌شوند -->
                        </tbody>
                    </table></div></div>
                    <div class="d-flex justify-content-between align-items-center">
                        <button id="prevPageBtn" class="btn btn-secondary">صفحه قبل</button>
                        <span>صفحه فعلی: <span id="currentPage" class="fw-bold">1</span></span>
                        <span>تعداد کل رکوردها: <span id="countAllTable" class="fw-bold">0</span></span>
                        <span>
                            <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataFollow()">
                                <option value="5" selected>5 تا</option>
                                <option value="10">10 تا</option>
                                <option value="20">20 تا</option>
                                <option value="50">50 تا</option>
                                <option value="100">100 تا</option>
                                <option value="500">500 تا</option>
                                <option value="1000">1000 تا</option>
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
<asp:Content ID="Content3" ContentPlaceHolderID="End" Runat="Server">
     <script type="text/javascript">
     function TrackDelete(id) {
         const userResponse = confirm("آیا از حذف مطمئن هستین؟");
         if (userResponse) {
             ajaxPost("/Track/TrackDelete", { trackId: id }, function (res) {
                 if (res && res.success === false) {
                     ShowError(res.message);
                 }
                 else {
                     toastr.success("حذف با موفقیت انجام شد", "موفق");
                     loadTableDataFollow();
                 }
             }, function () {
                 toastr.error("خطا", "خطا");
             });
         }
     };
     function ContinueTrack(tid, lastTrackById, finished) {
         loadCaseDetails(tid, lastTrackById);
         if (finished != 0) {
             document.querySelectorAll(".NotShowWhenFinishedTrack").forEach(element => {
                 element.style.display = 'none'; // یا 'none'
             });
         }
     }
     $(document).ready(function () {
         $("#s_pageSize").val("5");
         loadTableDataFollow();
         // صفحه بعد
         $("#nextPageBtn").click(function () {
             currentPage++;
             loadTableDataFollow();
         });

         // صفحه قبل
         $("#prevPageBtn").click(function () {
             currentPage--;
             loadTableDataFollow();
         });

         // اعمال فیلتر
         $("#filterBtn").click(function () {
             loadTableDataFollow();
         });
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

         setupFamilySelector('filterFollow_familyDisplay', 'filterFollow_familyButton', 'filterFollow_familypopupBox', 'filterFollow_familysearchBox', 'filterFollow_familyList', 'filterFollow_removeFamilyButton');

         ajaxGet('/BasicData/TrackTypes', function (items) {
             var options = '<option value="">نوع پیگیری</option>';
             (items || []).forEach(function (item) { options += `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`; });
             $('#filter_Type').html(options);
         });
         ajaxGet('/User/GetAllUsers', function (items) {
             var options = '<option value="">آخرین پیگیری توسط</option>';
             (items || []).forEach(function (item) { options += `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`; });
             $('#filter_LastTrackBy').html(options);
         });
         ajaxGet('/BasicData/TrackFailureReasons', function (items) {
             var options = '<option value="">علت عدم موفقیت</option>';
             (items || []).forEach(function (item) { options += `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`; });
             $('#filter_ReasonFailure').html(options);
         });

     });
 </script>
 <script>
     var currentPage = 1;
     var pageSize = 5;

     function loadTableDataFollow() {
         var filter = $("#filterInput").val();
         pageSize = parseInt($("#s_pageSize").val());
         var filter_From_Date = $("#filter_From_Date").val();
         var filter_To_Date = $("#filter_To_Date").val();
         var filter_Type = $("#filter_Type").val();
         var filter_LastTrackBy = $("#filter_LastTrackBy").val();
         var family = document.getElementById("filterFollow_familyDisplay").getAttribute("data-id");
         var filter_ReasonFailure = $("#filter_ReasonFailure").val();
         ajaxPost("/Track/ForGrid", {
                 page: currentPage, perPage: pageSize, searchText: filter, fromDate: filter_From_Date,
                 toDate: filter_To_Date, Type: filter_Type, LastTrackBy: filter_LastTrackBy, family, ReasonFailure: filter_ReasonFailure
             }, function (response) {
                 var data = response.items;
                 var totalRecords = response.totalCount;
                 var tbody = $("#dt_Follow");

                 tbody.empty(); // پاک کردن داده‌های قدیمی

                 // اضافه کردن داده‌های جدید
                 data.forEach(row => {
                     tbody.append(`
                     <tr>
                         <td>${row.familyTitle}</td>
                         <td>${row.typeTitle}</td>
                         <td>${row.statusTitle}</td>
                         <td>${row.causer}</td>
                         <td>${row.creationDateTime}</td>
                         <td>${row.lastTrackDateTime}</td>
                         <td>${row.lastTrackBy}</td>
                         <td>${row.lastTrackDesc}</td>
                         <td>
                             <button class="btn btn-sm btn-primary" onclick="ContinueTrack(${row.trackId}, ${row.lastTrackById || 0}, ${row.isCaseClosed ? 1 : 0})">ادامه پیگیری</button>
                             <button class="btn btn-sm btn-danger" onclick="TrackDelete(${row.trackId})">حذف</button>
                         </td>
                     </tr>
                 `);
                 });

                 // بروزرسانی صفحه فعلی
                 $("#currentPage").text(currentPage);
                 $("#countAllTable").text(totalRecords);

             }, function () {
                 toastr.error("خطا در دریافت داده‌ها", "خطا");
             });
     }
 </script>
</asp:Content>

