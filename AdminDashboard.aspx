<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="AdminDashboard.aspx.cs" Inherits="AdminDashboard" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" Runat="Server">
    <style>
        
    /* هدر داشبورد */
    .dashboard-header {
      margin-top: 20px;
      padding: 20px;
      border-radius: 8px;
      background: white;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    }

    .dashboard-header h2 {
      font-weight: 700;
      color: #444;
    }

    /* کارت‌ها */
    .dashboard-card {
      background: white;
      padding: 20px;
      text-align: center;
      border-radius: 8px;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .dashboard-card:hover {
      transform: scale(1.02);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
    }

    /* کارت های رنگی ردیف اول */
    .dashboard-card.faktur-card {
      border-left: 5px solid #6c5ce7;
    }

    .dashboard-card.discounts-card {
      border-left: 5px solid #e74c3c;
    }

    .dashboard-card.received-card {
      border-left: 5px solid #27ae60;
    }

    .dashboard-card.faktur-card .icon {
      color: #6c5ce7;
    }
    .dashboard-card.discounts-card .icon {
      color: #e74c3c;
    }

    .dashboard-card.received-card .icon {
      color: #27ae60;
    }

    /* کارت های ردیف دوم */
    .dashboard-card.activity-card {
      border-left: 5px solid #0984e3;
    }

    .dashboard-card.activity-card .icon {
      color: #0984e3;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .dashboard-card {
        margin-bottom: 15px;
      }
    }
    </style>
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" Runat="Server">
   <div class="container">
    <!-- Header -->
    <div class="dashboard-header text-center">
      <h2>داشبورد مدیریت آتلیه</h2>
      <p>خلاصه وضعیت کلی آتلیه</p>
    </div>

    <!-- Row 1 - مالی -->
    <div class="row mt-4">
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card faktur-card">
          <h5>مجموع فاکتورها</h5>
          <p class="fs-3 fw-bold">30,000,000 تومان</p>
          <i class="fas fa-file-invoice-dollar fs-2 icon"></i>
        </div>
      </div>
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card discounts-card">
          <h5>مجموع تخفیف‌ها</h5>
          <p class="fs-3 fw-bold">8,000,000 تومان</p>
          <i class="fas fa-percent fs-2 icon"></i>
        </div>
      </div>
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card received-card">
          <h5>مجموع دریافتی‌ها</h5>
          <p class="fs-3 fw-bold">22,000,000 تومان</p>
          <i class="fas fa-credit-card fs-2 icon"></i>
        </div>
      </div>
    </div>

    <!-- Row 2 - فعالیت‌ها -->
    <div class="row mt-4">
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card activity-card">
          <h5>تعداد نوبت‌ها</h5>
          <p class="fs-3 fw-bold">20</p>
          <i class="fas fa-calendar-alt fs-2 icon"></i>
        </div>
      </div>
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card activity-card">
          <h5>تعداد پروژه‌ها</h5>
          <p class="fs-3 fw-bold">12</p>
          <i class="fas fa-tasks fs-2 icon"></i>
        </div>
      </div>
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="dashboard-card activity-card">
          <h5>تعداد فاکتورها</h5>
          <p class="fs-3 fw-bold">35</p>
          <i class="fas fa-file-invoice fs-2 icon"></i>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="row mt-4">
      <div class="col-lg-6">
        <div class="chart-container">
          <h5 class="text-center">درآمد ماهیانه</h5>
          <canvas id="revenueChart"></canvas>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="chart-container">
          <h5 class="text-center">هزینه‌های ماهیانه آتلیه</h5>
          <canvas id="expensesChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Discount Table -->
    <div class="discount-table p-4 mt-4">
      <h5 class="mb-4">تخفیف‌های ثبت‌شده امروز</h5>
      <table class="table table-striped">
        <thead>
          <tr>
            <th>عنوان خانواده</th>
            <th>نوع پروژه</th>
            <th>تاریخ پروژه</th>
            <th>مجموع فاکتور</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>خانواده احمدی</td>
            <td>بارداری</td>
            <td>1402/07/15</td>
            <td>2,000,000 تومان</td>
          </tr>
          <tr>
            <td>خانواده رضایی</td>
            <td>تولد</td>
            <td>1402/07/16</td>
            <td>1,800,000 تومان</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Failed Projects Section -->
    <div class="failed-table p-4 mt-4">
      <h5 class="mb-4">لیست پروژه‌های ناموفق ماه جاری</h5>
      <table class="table table-striped">
        <thead>
          <tr>
            <th>عنوان پروژه</th>
            <th>نوع پروژه</th>
            <th>تاریخ لغو</th>
            <th>دلیل لغو</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>پروژه 1</td>
            <td>بارداری</td>
            <td>1402/07/10</td>
            <td>لغو توسط مشتری</td>
          </tr>
          <tr>
            <td>پروژه 2</td>
            <td>تولد</td>
            <td>1402/07/05</td>
            <td>مشکلات مالی</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" Runat="Server">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script>
      const revenueCtx = document.getElementById("revenueChart").getContext("2d");
      new Chart(revenueCtx, {
          type: "line",
          data: {
              labels: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور"],
              datasets: [{
                  label: "درآمد ماهیانه",
                  data: [12000000, 15000000, 17000000, 21000000, 23000000, 25000000],
                  borderColor: "#6c5ce7",
                  borderWidth: 2,
                  fill: false
              }]
          }
      });

      const expensesCtx = document.getElementById("expensesChart").getContext("2d");
      new Chart(expensesCtx, {
          type: "line",
          data: {
              labels: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور"],
              datasets: [{
                  label: "هزینه‌های ماهیانه",
                  data: [8000000, 10000000, 13000000, 9000000, 11000000, 12000000],
                  borderColor: "#e74c3c",
                  borderWidth: 2,
                  fill: false
              }]
          }
      });
  </script>
</asp:Content>

