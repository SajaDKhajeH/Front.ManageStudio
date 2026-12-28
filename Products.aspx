<%@ Page Title="مدیریت کالاها" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
  <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/products-v3.css") %>?v=1" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div class="post d-flex flex-column-fluid" id="mp3Post">
  <div id="kt_content_container" class="container-fluid">
    <main id="mahyaProducts" class="mp3" dir="rtl">
      <header class="mp3-heading">
        <div class="mp3-heading-main"><span class="mp3-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4"/></svg></span><div><p class="st-crumb">مدیریت سامانه / کالاها</p><h1>مدیریت کالاها</h1><p>تعریف و مدیریت کالاها، قیمت خرید و فروش و موجودی آتلیه</p></div></div>
        <button type="button" id="openModalBtn" class="mp3-btn mp3-primary" data-help-target="prd-add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg> افزودن کالا</button>
      </header>
      <section class="mp3-panel" aria-labelledby="mp3FilterTitle">
        <div class="mp3-section-head"><div class="mp3-heading-main"><span class="mp3-icon mp3-small-icon"><svg viewBox="0 0 24 24"><path d="M4 5h16l-6 7v7l-4-2v-5z"/></svg></span><div><h2 id="mp3FilterTitle">جستجو و فیلتر</h2><p>کالاهای موردنظر را بر اساس عنوان و گروه پیدا کنید.</p></div></div><button type="button" class="mp3-btn mp3-soft st-expander" id="mp3Toggle" aria-controls="mp3FilterBody" aria-expanded="true">بستن فیلترها</button></div>
        <div id="mp3FilterBody" class="mp3-filter-grid">
          <div class="mp3-field"><label for="filterInput">جستجو</label><div class="mp3-search"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="filterInput" type="search" placeholder="عنوان کالا یا عبارت جستجو" autocomplete="off" enterkeyhint="search"  data-help-target="prd-search"/></div></div>
          <div class="mp3-field"><label for="filter_productgroup">گروه کالا</label><select id="filter_productgroup" data-help-target="prd-group-filter"><option value="0">همه گروه‌های کالا</option></select></div>
          <button type="button" id="filterBtn" class="mp3-btn mp3-primary"><svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg> اعمال فیلتر</button>
        </div>
        <div class="mp3-filter-summary"><span id="mp3FilterSummary">فیلتری اعمال نشده است.</span><button type="button" id="mp3Clear" class="mp3-text-btn" hidden>پاک کردن فیلترها</button></div>
      </section>
      <section class="mp3-panel" aria-labelledby="mp3ListTitle">
        <div class="mp3-section-head"><div class="mp3-heading-main"><span class="mp3-icon mp3-small-icon"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></span><div><h2 id="mp3ListTitle">فهرست کالاها</h2><p>قیمت‌ها و وضعیت موجودی کالاهای ثبت‌شده</p></div></div><span class="mp3-count" id="mp3Count">— کالا</span></div>
        <div id="mp3Feedback" class="mp3-feedback" role="status" hidden></div>
        <div class="mp3-tablewrap" id="mp3TableWrap" tabindex="0" aria-label="جدول کالاها، قابل پیمایش افقی" hidden>
          <table class="mp3-table" aria-label="فهرست کالاها"><thead><tr><th scope="col">گروه کالا</th><th scope="col">عنوان</th><th scope="col" id="buyPriceLabel">قیمت خرید</th><th scope="col" id="sellPriceLabel">قیمت فروش</th><th scope="col">کنترل موجودی</th><th scope="col">موجودی</th><th scope="col">وضعیت</th><th scope="col" class="mp3-actions-col">عملیات</th></tr></thead><tbody id="dt_Products"></tbody></table>
        </div>
        <footer class="mp3-pagination"><button type="button" id="prevPageBtn" class="mp3-btn mp3-soft" disabled>صفحه قبل</button><div class="mp3-page-info"><span>صفحه <b id="pageIndex">۱</b></span><span>کل رکوردها: <b id="countAllTable">—</b></span></div><label class="mp3-pagesize" for="s_pageSize">تعداد نمایش <select id="s_pageSize"><%Response.Write(PublicMethod.Pagination()); %></select></label><button type="button" id="nextPageBtn" class="mp3-btn mp3-soft" disabled>صفحه بعد</button></footer>
      </section>
    </main>
  </div>
</div>
    <div class="modal fade" id="priceModal" tabindex="-1" aria-labelledby="priceModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="priceModalLabel">تنظیم قیمت کالاها</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body py-10 px-lg-20">
                    <div class="products-price-demo">
                        <!-- گروه کالا -->
                        <div class="form-section">
                            <label for="groupProducts" class="form-label">انتخاب گروه کالا:</label>
                            <select class="form-select" id="groupProducts" data-help-target="prd-bulk">
                                <option value="group1">دسته ۱</option>
                                <option value="group2">دسته ۲</option>
                                <option value="group3">دسته ۳</option>
                            </select>
                        </div>

                        <!-- افزایش یا کاهش -->
                        <div class="form-section">
                            <label class="form-label">نوع تغییر قیمت:</label>
                            <div class="radio-button-group">
                                <label>
                                    افزایش قیمت
                                    <input type="radio" name="priceChange" value="increase" checked>
                                </label>
                                <label>
                                    کاهش قیمت
                                    <input type="radio" name="priceChange" value="decrease">
                                </label>
                            </div>
                        </div>

                        <!-- مبلغی یا درصدی -->
                         <div class="form-section">
                            <label class="form-label">مشخص کنید تغییر قیمت به صورت:</label>
                            <div class="radio-button-group">
                                <label>
                                    درصدی
                                    <input type="radio" name="changeMode" value="percentage" checked>
                                </label>
                                <label>
                                    مبلغی
                                    <input type="radio" name="changeMode" value="amount">
                                </label>
                            </div>
                            <input type="number" class="form-control mt-2" id="changeValue" placeholder="مقدار تغییر (عدد)">
                            <button type="button" class="btn btn-primary mt-2" onclick="calculatePrice()">محاسبه قیمت جدید</button>
                        </div>

                        <!-- تاریخ -->
                        <div class="form-section">
                            <label class="section-label">قیمت جدید در بازه تاریخ:</label>
                            <div class="d-lg-flex align-items-center mt-3">
                                <label for="startDate" class="form-label me-2">از تاریخ:</label>
                                <input type="date" id="startDate" class="form-control me-3">
                                <label for="endDate" class="form-label me-2">تا تاریخ:</label>
                                <input type="date" id="endDate" class="form-control">
                            </div>
                        </div>

                        <!-- جدول نمایش محصولات -->
                        <div class="table-responsive mt-4">
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>عنوان</th>
                                        <th>قیمت فروش قدیم</th>
                                        <th>قیمت فروش جدید</th>
                                        <th>حذف</th>
                                    </tr>
                                </thead>
                                <tbody id="productTable">
                                    <!-- محتوای جدول از اسکریپت پر خواهد شد -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">لغو</button>
                    <button type="button" class="btn btn-primary">ذخیره تغییرات</button>
                </div>
            </div>
        </div>
    </div>

<div class="modal fade" id="addEditProducts" tabindex="-1" aria-labelledby="header_modalSetProduct" aria-hidden="true" dir="rtl">
  <div class="modal-dialog modal-dialog-centered mp3-dialog"><div class="modal-content">
    <div class="modal-header"><div class="mp3-modal-title"><span class="mp3-modal-icon"><svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/></svg></span><div><h2 id="header_modalSetProduct">ثبت کالا</h2><p>اطلاعات، قیمت‌ها و تنظیمات موجودی کالا</p></div></div><button type="button" id="mp3ModalClose" class="mp3-close" data-bs-dismiss="modal" aria-label="بستن">×</button></div>
    <div class="modal-body"><div id="mp3ModalFeedback" class="mp3-modal-feedback" role="status" hidden></div>
      <fieldset id="mp3ProductFields" class="mp3-form-fields">
      <section class="mp3-form-section"><div class="mp3-form-heading"><span>۱</span><div><h3>اطلاعات اصلی</h3><p>گروه، عنوان و ترتیب نمایش کالا</p></div></div><div class="mp3-form-grid">
        <div class="mp3-field"><label for="p_productgroup">گروه کالا <b>*</b></label><select id="p_productgroup" data-quick-add="productGroup"></select></div>
        <div class="mp3-field"><label for="p_Title">عنوان کالا <b>*</b></label><input id="p_Title" maxlength="59" placeholder="مثلاً چاپ عکس ۳۰×۴۰"  data-help-target="prd-title"/></div>
        <div class="mp3-field"><label for="p_pariority">ترتیب نمایش در گروه</label><input id="p_pariority" type="number" step="1" placeholder="ترتیب نمایش" /></div>
        <label class="mp3-switch-tile" for="p_active"><span><strong>کالای فعال</strong><small>قابل استفاده در سامانه</small></span><input id="p_active" type="checkbox" role="switch" /></label>
      </div></section>
      <section class="mp3-form-section"><div class="mp3-form-heading"><span>۲</span><div><h3>قیمت‌گذاری</h3><p>مبلغ خرید و فروش کالا</p></div></div><div class="mp3-form-grid">
        <div class="mp3-field"><label for="p_buyPrice">قیمت خرید</label><div class="mp3-price"><input id="p_buyPrice" type="text" inputmode="numeric" maxlength="59" onkeyup="TextFormatPrice(this)" placeholder="۰" data-help-target="prd-buy"/><span class="mp3-unit"></span></div></div>
        <div class="mp3-field"><label for="p_salePrice">قیمت فروش</label><div class="mp3-price"><input id="p_salePrice" type="text" inputmode="numeric" maxlength="59" onkeyup="TextFormatPrice(this)" placeholder="۰" data-help-target="prd-sale"/><span class="mp3-unit"></span></div></div>
      </div></section>
      <section class="mp3-form-section"><div class="mp3-form-heading"><span>۳</span><div><h3>موجودی و توضیحات</h3><p>تنظیم کنترل موجودی و یادداشت کالا</p></div></div><div class="mp3-form-grid">
        <label class="mp3-switch-tile" for="p_checkInventory"><span><strong>کنترل موجودی کالا</strong><small>موجودی کالا بررسی شود</small></span><input id="p_checkInventory" type="checkbox" role="switch"  data-help-target="prd-inventory"/></label>
        <div class="mp3-field"><label for="p_Inventory">موجودی کالا</label><input id="p_Inventory" type="number" step="1" placeholder="۰" /></div>
        <div class="mp3-field mp3-full"><label for="p_desc">توضیحات</label><textarea id="p_desc" rows="3" placeholder="توضیحات تکمیلی کالا"></textarea></div>
      </div></section></fieldset>
    </div>
    <div class="modal-footer"><button type="button" class="mp3-btn mp3-soft" id="mp3Cancel" data-bs-dismiss="modal">انصراف</button><button type="button" id="btn_AddEditProduct" class="mp3-btn mp3-primary">ذخیره کالا</button></div>
  </div></div>
</div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
    <script>
        const products = [
            { id: 1, title: 'محصول ۱', oldPrice: 100000 },
            { id: 2, title: 'محصول ۲', oldPrice: 200000 },
            { id: 3, title: 'محصول ۳', oldPrice: 150000 }
        ];

        const productTable = document.getElementById('productTable');

        function populateTable() {
            productTable.innerHTML = '';
            products.forEach((product, index) => {
                let row = `
                    <tr id="row-${product.id}">
                        <td>${product.title}</td>
                        <td>${product.oldPrice}</td>
                        <td id="newPrice${index}"></td>
                        <td>
                            <button type="button" class="btn btn-danger" onclick="removeProduct(${product.id})">حذف</button>
                        </td>
                    </tr>
                `;
                productTable.innerHTML += row;
            });
        }

        function calculatePrice() {
            const priceChangeType = document.querySelector('input[name="priceChange"]:checked').value;
            const changeMode = document.querySelector('input[name="changeMode"]:checked').value;
            const changeValue = parseFloat(document.getElementById('changeValue').value);

            products.forEach((product, index) => {
                let newPrice;
                if (changeMode === 'percentage') {
                    const changePercentage = product.oldPrice * changeValue / 100;
                    newPrice = priceChangeType === 'increase'
                        ? product.oldPrice + changePercentage
                        : product.oldPrice - changePercentage;
                } else {
                    newPrice = priceChangeType === 'increase'
                        ? product.oldPrice + changeValue
                        : product.oldPrice - changeValue;
                }
                document.getElementById(`newPrice${index}`).textContent = newPrice.toFixed(0);
            });
        }

        function removeProduct(productId) {
            const row = document.getElementById(`row-${productId}`);
            row.remove(); // حذف ردیف از جدول
            const productIndex = products.findIndex(product => product.id === productId);
            products.splice(productIndex, 1); // حذف محصول از آرایه
        }

        // Initialize table
        populateTable();
    </script>

  <script src="<%= ResolveUrl("~/assets/js/studio-v3/products-v3.js") %>?v=<%=Constants.Version%>"></script>
</asp:Content>
