<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
    <link rel="stylesheet" href="/assets/css/studio-v2/personnel-v2.css?v=2" />
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-admin.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="/assets/css/studio-v3/two-factor-v3.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-responsive-tables.css") %>?v=1.0" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_post" class="post d-flex flex-column-fluid" dir="rtl">
<div id="kt_content_container" class="container-fluid">
<div id="studioPersonnelV3" class="studio-admin f2-page"><div class="f2-container">
<header class="f2-heading">
  <div class="f2-heading-title"><span class="f2-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M17 4.2a4 4 0 0 1 0 7.6M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg></span>
  <div><p class="st-crumb">پرسنل و پورسانت / پرسنل</p><h1>مدیریت پرسنل</h1><p>مدیریت اعضای تیم، نقش‌ها و دسترسی‌های کاری</p></div></div>
  <div class="f2-heading-actions"><button type="button" class="f2-btn f2-btn-primary open-modal-btn" onclick="ResetFeilds()" data-bs-toggle="modal" data-bs-target="#kt_modal_add_personnel" data-help-target="per-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> افزودن پرسنل</button></div>
</header>
<section class="f2-filter" aria-label="فیلتر پرسنل">
  <div class="f2-filter-top"><div class="f2-filter-text"><span class="f2-filter-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5h16l-6.5 7.5V20l-3-1.7v-5.8z"/></svg></span><div><h2>فیلتر پرسنل</h2><p>نام، موبایل یا نام کاربری را وارد کنید و فیلتر را اعمال کنید</p></div></div></div>
  <div class="f2-searchrow">
  <div class="f2-field f2-grow"><label for="filterInput">جستجو</label><div class="f2-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg><input type="search" id="filterInput" class="form-control" placeholder="نام، شماره همراه یا نام کاربری" autocomplete="off"  data-help-target="per-search"/></div></div>
  <button type="button" id="filterBtn" class="f2-btn f2-btn-primary" data-help-target="per-apply">اعمال فیلتر <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4 4L19 6"/></svg></button>
  </div>
</section>
<section class="f2-results" aria-label="فهرست پرسنل">
  <div class="f2-results-head"><div><h2>فهرست پرسنل</h2><p>مشخصات و دسترسی اعضای تیم</p></div><span class="f2-count"><span id="personnelV3CountLabel">۰</span> نفر</span></div>
  <div class="f2-tablewrap" tabindex="0" role="region" aria-label="جدول قابل پیمایش" ><table class="f2-table sa-staff-table" aria-label="پرسنل ثبت‌شده">
   <colgroup><col style="width:19%"><col style="width:29%"><col style="width:13%"><col style="width:14%"><col style="width:10%"><col style="width:15%"></colgroup>
   <thead><tr><th>نام و نام خانوادگی</th><th>نقش‌ها</th><th>موبایل</th><th>نام کاربری</th><th>وضعیت</th><th>عملیات</th></tr></thead>
   <tbody id="dt_Personnels"></tbody></table></div>
  <div id="personnelV3MobileCards" class="f2-mobile-cards" aria-label="کارت‌های پرسنل"></div>
  <div id="pv2EmptyState" class="f2-empty" hidden>پرسنلی مطابق فیلتر پیدا نشد.</div>
  <div class="f2-pagination">
    <button id="prevPageBtn" class="f2-btn f2-btn-light" type="button">صفحه قبل</button>
    <div class="f2-pages"><span>صفحه <b id="pageIndex">1</b></span><span>تعداد کل: <b id="countAllTable">0</b></span></div>
    <label for="s_pageSize" class="f2-pagesize">تعداد نمایش <select data-control="select" class="form-select" id="s_pageSize" onchange="loadTableDataPersonnel()"><% Response.Write(PublicMethod.Pagination()); %></select></label>
    <button id="nextPageBtn" class="f2-btn f2-btn-light" type="button">صفحه بعد</button>
  </div>
  <p class="pv2-note" id="pv2SecurityNote" hidden>حساب‌های مدیریتی در نمای منشی پنهان‌اند؛ کنترل دسترسی قطعی باید سمت سرور نیز اعمال شود.</p>
</section>
</div></div></div></div>
    <div class="modal fade pv2-modal pv2-person-modal" id="kt_modal_add_personnel" tabindex="-1" aria-hidden="true" dir="rtl">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header" id="kt_modal_add_customer_header">
            <div><h2 class="pv2-modal-title" id="header_AddPersonnel">ثبت پرسنل</h2><p class="pv2-modal-sub">مشخصات فردی و اطلاعات ورود به سامانه</p></div>
            <button type="button" id="btn_close" class="pv2-iconbtn" aria-label="بستن"><svg viewBox="0 0 24 24"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
          </div>
          <div class="modal-body" id="kt_modal_add_customer_scroll">
            <section class="pv2-form-card">
              <div class="pv2-section-title"><span class="pv2-step">۱</span><div><h3>اطلاعات هویتی</h3><p>نام و نام خانوادگی الزامی هستند.</p></div></div>
              <div class="pv2-fields">
                <div class="pv2-field"><label for="p_firstname">نام <em>*</em></label><input id="p_firstname" maxlength="20" class="form-control" name="firstname" placeholder="نام پرسنل" autocomplete="given-name"  data-help-target="per-first"/></div>
                <div class="pv2-field"><label for="p_lastname">نام خانوادگی <em>*</em></label><input id="p_lastname" maxlength="30" class="form-control" name="lastname" placeholder="نام خانوادگی" autocomplete="family-name" /></div>
                <div class="pv2-field"><span class="pv2-label">جنسیت</span><div class="pv2-segment" role="group" aria-label="انتخاب جنسیت"><button type="button" class="pv2-sex" data-sex="2">آقا</button><button type="button" class="pv2-sex" data-sex="1">خانم</button></div><input type="checkbox" id="p_sex" value="1" checked class="pv2-native-hidden" /></div>
                <div class="pv2-field"><span class="pv2-label">وضعیت حساب</span><label class="pv2-status"><input id="p_active" name="billing" type="checkbox" value="1" checked /><span class="pv2-status-indicator"></span><span id="pv2ActiveLabel">فعال — امکان ورود به سامانه</span></label></div>
                <div class="pv2-field"><label for="p_mobile">شماره همراه</label><input id="p_mobile" maxlength="11" class="form-control" placeholder="09xxxxxxxxx" inputmode="tel" dir="ltr"  data-help-target="per-mobile"/></div>
                <div class="pv2-field"><label for="p_phone">تلفن ثابت</label><input id="p_phone" maxlength="15" class="form-control" placeholder="شماره تلفن" inputmode="tel" dir="ltr" /></div>
              </div>
            </section>
            <section class="pv2-form-card">
              <div class="pv2-section-title"><span class="pv2-step">۲</span><div><h3>اطلاعات ورود</h3><p>نام کاربری و رمز عبور این حساب</p></div></div>
              <div class="pv2-fields">
                <div class="pv2-field"><label for="p_username">نام کاربری</label><input id="p_username" maxlength="10" class="form-control" title="فقط حروف انگلیسی و اعداد" placeholder="مثلاً mahdiye" autocomplete="off" dir="ltr"  data-help-target="per-username"/></div>
                <div class="pv2-field"><label for="p_pass">رمز عبور</label><div class="pv2-password"><input type="password" id="p_pass" maxlength="64" class="form-control" placeholder="حداقل ۸ نویسه" autocomplete="new-password" dir="ltr" /><button type="button" id="togglePassword" aria-label="نمایش یا مخفی کردن رمز"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>
              </div>
            </section>
            <section class="pv2-form-card">
              <div class="pv2-section-title"><span class="pv2-step">۳</span><div><h3>نقش‌ها و توضیحات</h3><p>پس از ثبت حساب، نقش‌ها از لیست موجود در دیتابیس انتخاب می‌شوند.</p></div></div>
              <div class="pv2-role-hint"><span class="st-i st-i-info" aria-hidden="true"></span><span>یک پرسنل می‌تواند چند نقش هم‌زمان داشته باشد (مثلاً طراح و تدوینگر). انتخاب نقش از پنجره بعد از ثبت انجام می‌شود؛ مرحله نقش‌ها را تکمیل کنید.</span></div>
              <div class="pv2-fields">
                <div class="pv2-field pv2-full"><label for="p_desc">توضیحات</label><textarea id="p_desc" class="form-control" rows="2" placeholder="توضیحات اختیاری"></textarea></div>
                <div class="pv2-field pv2-full"><label for="p_address">آدرس</label><textarea id="p_address" class="form-control" rows="2" placeholder="آدرس اختیاری"></textarea></div>
              </div>
              <div id="div_showCall_A_discount" hidden><input type="hidden" id="p_maxdiscount"  data-help-target="per-maxdiscount"/></div>
            </section>
          </div>
          <div class="modal-footer"><button id="btn_submitdata" type="button" class="pv2-btn pv2-btn-primary" data-help-target="per-save"><span class="indicator-label">ثبت اطلاعات</span></button><button type="button" id="btncancel" class="pv2-btn pv2-btn-subtle">انصراف</button></div>
        </div>
      </div>
    </div>
    <div class="modal fade pv2-modal pv2-permissions-modal" id="personnelAccessModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="personnelAccessModal-title">تنظیمات دسترسی پرسنل</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <!-- تب‌ها -->
                    <ul class="nav nav-tabs mb-3" id="accessTabs" role="tablist">
                        <li class="nav-item" route="" id="tab-menus"><a class="nav-link" data-bs-toggle="tab" href="#tab-menus-content">منوها</a></li>
                        <li class="nav-item" route="GetProjectStatuses" id="tab-project-status"><a class="nav-link" data-bs-toggle="tab" href="#tab-project-status-content">وضعیت پروژه</a></li>
                        <li class="nav-item" route="GetDesignerSteps" id="tab-photo-steps"><a class="nav-link" data-bs-toggle="tab" href="#tab-photo-steps-content">مراحل آماده‌سازی عکس</a></li>
                        <li class="nav-item" route="GetAlbumSteps" id="tab-album-steps"><a class="nav-link" data-bs-toggle="tab" href="#tab-album-steps-content">مراحل آماده‌سازی آلبوم</a></li>
                        <li class="nav-item" route="GetEditorSteps" id="tab-video-steps"><a class="nav-link" data-bs-toggle="tab" href="#tab-video-steps-content">مراحل آماده‌سازی فیلم</a></li>
                        <li class="nav-item" route="GetProjectTypes" id="tab-project-types"><a class="nav-link" data-bs-toggle="tab" href="#tab-project-types-content">نوع پروژه‌ها</a></li>
                    </ul>

                    <div class="tab-content">
                        <!-- تب منوها -->
                        <div class="tab-pane fade" id="tab-menus-content">
                            <h6 class="mb-3 warning-text">سطح دسترسی منوهای سامانه برای این نقش</h6>
                            <div class="alert alert-light-primary py-3 mb-3">مجوز مشاهده هر صفحه را جداگانه تعیین کنید. تنظیمات و قوانین هشدار فقط برای مدیر است. مواردی که هنوز در فهرست مجوز سرور ثبت نشده‌اند، در پایین نمایش داده می‌شوند و قابل انتخاب نیستند.</div>
                            <div class="mb-3"><label for="mahyaPermissionSearch" class="form-label">جستجوی عنوان صفحه</label><input id="mahyaPermissionSearch" type="search" class="form-control" placeholder="مثلاً نظرسنجی یا هشدار" autocomplete="off" /></div>
                            <div id="mahyaPermissionStatus" role="status" class="text-muted mb-3"></div>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>عنوان منو</th>
                                            <th>مشاهده 
                                                <input type="checkbox" aria-label="انتخاب همه مجوزهای قابل مشاهده" onclick="ChangeAllCheckBox(this,'table-tab-menus','can-view');mahyaPermissionFilter()" class="select-allCheckbox_OnMenuTab" /></th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-menus">
                                    </tbody>
                                </table>
                            </div><div id="mahyaPermissionPending" class="mt-3" hidden></div>
                        </div>

                        <!-- تب وضعیت پروژه -->
                        <div class="tab-pane fade" id="tab-project-status-content">
                            <h6 class="mb-3 warning-text">مجوز مشاهده و جابه‌جایی وضعیت پروژه‌ها برای این نقش</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>مرحله</th>
                                            <th>مشاهده 
                                                <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-project-status','can-view')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون جلوتر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-project-status','go-next')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون عقب تر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-project-status','go-pre')" class="select-allCheckbox_OnMenuTab" /></th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-project-status">
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- تب مراحل آماده‌سازی عکس -->
                        <div class="tab-pane fade" id="tab-photo-steps-content">
                            <h6 class="mb-3">مراحل آماده‌سازی عکس</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>مرحله</th>
                                            <th>مشاهده <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-photo-steps','can-view')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون جلوتر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-photo-steps','go-next')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون عقب تر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-photo-steps','go-pre')" class="select-allCheckbox_OnMenuTab" /></th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-photo-steps">
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- تب مراحل آماده‌سازی آلبوم -->
                        <div class="tab-pane fade" id="tab-album-steps-content">
                            <h6 class="mb-3">مراحل آماده‌سازی آلبوم</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>مرحله</th>
                                            <th>مشاهده <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-album-steps','can-view')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون جلوتر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-album-steps','go-next')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون عقب تر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-album-steps','go-pre')" class="select-allCheckbox_OnMenuTab" /></th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-album-steps">
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- تب مراحل آماده‌سازی فیلم -->
                        <div class="tab-pane fade" id="tab-video-steps-content">
                            <h6 class="mb-3">مراحل آماده‌سازی فیلم</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>مرحله</th>
                                            <th>مشاهده <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-video-steps','can-view')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون جلوتر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-video-steps','go-next')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th>جابجایی به ستون عقب تر <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-video-steps','go-pre')" class="select-allCheckbox_OnMenuTab" /></th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-video-steps">
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- تب نوع پروژه‌ها -->
                        <div class="tab-pane fade" id="tab-project-types-content">
                            <h6 class="mb-3">نوع پروژه ها</h6>
                            <div class="table-responsive">
                                <table class="table table-bordered align-middle text-center">
                                    <thead class="table-light">
                                        <tr>
                                            <th>نوع</th>
                                            <th>مشاهده <input type="checkbox" onclick="ChangeAllCheckBox(this,'table-tab-project-types','can-view')" class="select-allCheckbox_OnMenuTab" /></th>
                                            <th id="discountPercentCol">حداکثر درصد مجاز برای تخفیف</th>
                                        </tr>
                                    </thead>
                                    <tbody id="table-tab-project-types">
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button onclick="btnSaveUserPermissions(this);" class="btn btn-success">ذخیره تغییرات</button>
                    <button class="btn btn-secondary" data-bs-dismiss="modal">بستن</button>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade pv2-modal pv2-roles-modal" id="personnelRolesModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-sm modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="personnelRolesModal-title">نقش های کاربر</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">

                    <div class="card shadow-lg border-0 rounded-lg">
                        <div class="card-header bg-success text-white text-center py-3">
                            <h5 class="mb-0">🛠️ نقش های کاربر</h5>
                        </div>
                        <div class="card-body" id="table-personel-roles">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button id="btnSubmitRoles" onclick="btnSaveUserRoles(this);" class="btn btn-success">ذخیره تغییرات</button>
                    <button class="btn btn-secondary" data-bs-dismiss="modal">بستن</button>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade pv2-modal pv2-chooser-modal" id="roleSelectorModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-sm modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="roleSelectorModal-title">نقش های کاربر</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">

                    <div class="card shadow-lg border-0 rounded-lg">
                        <div class="card-header bg-success text-white text-center py-3">
                            <h5 class="mb-0">نقش مورد نظر را انتخاب نمایید</h5>
                        </div>
                        <div class="card-body" id="table-roles">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-bs-dismiss="modal">انصراف</button>
                </div>
            </div>
        </div>
    </div>

</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
    <script>
        function ChangeAllCheckBox(ch, tablename, classname) {
            var checkboxes = document.querySelectorAll('#' + tablename + ' .' + classname + '');
            checkboxes.forEach(function (checkbox) {
                if (!checkbox.disabled && (tablename!=='table-tab-menus' || !checkbox.closest('tr').hidden)) checkbox.checked = ch.checked;
            }.bind(this));
        }
    </script>
    <script type="text/javascript">
        document.getElementById('togglePassword').addEventListener('click', function () {
            const passwordInput = document.getElementById('p_pass');
            // تغییر نوع ورودی بین "text" و "password"
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.setAttribute('aria-label','مخفی کردن رمز'); // تغییر آیکون به چشم بسته
            } else {
                passwordInput.type = 'password';
                this.setAttribute('aria-label','نمایش رمز'); // تغییر آیکون به چشم باز
            }
        });



        // V2: محدودسازی نمایشی مدیر برای منشی. این جایگزین کنترل دسترسی سمت سرور نیست.
        function personnelV2Escape(v) {
            return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
        }
        function personnelV2RolesMarkup(roles) {
            const names = {1:'مدیر',3:'طراح',4:'عکاس',5:'منشی',7:'تدوینگر'};
            if (!Array.isArray(roles) || roles.length === 0) return '<span class="pv2-role-none">بدون نقش</span>';
            return '<div class="pv2-role-tags">' + roles.map(r => '<span>' + personnelV2Escape(r.title || names[r.roleId] || 'نقش') + '</span>').join('') + '</div>';
        }
        function personnelV2ViewerRole() {
            try {
                const x = JSON.parse(getLocalStorage('login') || 'null');
                return x && x.role ? String(x.role) : '';
            } catch (e) { return ''; }
        }
        function personnelV2IsProtected(id) {
            const item = (typeof personel !== 'undefined' && Array.isArray(personel)) ? personel.find(x => String(x.id) === String(id)) : null;
            return personnelV2ViewerRole() === 'Secretary' && !!(item && Array.isArray(item.roles) && item.roles.some(r => Number(r.roleId) === 1));
        }
        function personnelV2WarnProtected(id) {
            if (personnelV2IsProtected(id)) { toastr.error('دسترسی به حساب مدیریت مجاز نیست'); return true; }
            return false;
        }
        function personnelV2SyncForm() {
            const male = $('#p_sex').prop('checked');
            document.querySelectorAll('.pv2-sex').forEach(b => {
                const selected = Number(b.dataset.sex) === (male ? 2 : 1);
                b.classList.toggle('is-active', selected);
                b.setAttribute('aria-pressed', String(selected));
            });
            $('#pv2ActiveLabel').text($('#p_active').prop('checked') ? 'فعال — امکان ورود به سامانه' : 'غیرفعال — ورود مسدود');
        }
        $(function () {
            $('.pv2-sex').on('click', function () {
                $('#p_sex').prop('checked', Number(this.dataset.sex) === 2);
                personnelV2SyncForm();
            });
            $('#p_active').on('change', personnelV2SyncForm);
            personnelV2SyncForm();
            const search = document.getElementById('filterInput');
            if (search) search.addEventListener('keydown', e => { if (e.key === 'Enter') $('#filterBtn').trigger('click'); });
            if (personnelV2ViewerRole() === 'Secretary') $('#pv2SecurityNote').prop('hidden', false);
        });

        var personId = '';
        var regex = new RegExp('^(\\+98|0)?9\\d{9}$');
        var d_showCall_A_discount = document.getElementById('div_showCall_A_discount');
        var p_Pass = document.getElementById('p_pass');
        $("#btn_submitdata").click(function (e) {

            let btn = $(this);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabled');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(function () {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }


            var firstname = $("#p_firstname").val();
            var lastname = $("#p_lastname").val();
            var mobile = $("#p_mobile").val();
            if (mobile != "") {
                var result = regex.test(mobile);
                if (result == false) {
                    toastr.error("شماره همراه را بدرستی وارد کنید", "اخطار");
                    return;
                }
            }
            var phone = $("#p_phone").val();
            var username = $("#p_username").val();
            var password = $("#p_pass").val();
            var maxdiscount = $("#p_maxdiscount").val();
            var address = $("#p_address").val();
            var active = $("#p_active").prop("checked");
            var sex = $("#p_sex").prop("checked");
            //var showpopup = $("#p_showpopup").prop("checked");
            var desc = $("#p_desc").val();

            if (!firstname) {
                toastr.warning('لطفاً نام را وارد نمایید', 'نام');
                return;
            }

            if (!lastname) {
                toastr.warning('لطفاً نام خانوادگی را وارد نمایید', 'نام خانوادگی');
                return;
            }

            let createUserCommand =
            {
                id: personId,
                firstName: firstname,
                lastName: lastname,
                gender: sex ? 2 : 1,
                active: active,
                desc: desc,
                mobile: mobile,
                phone: phone,
                userName: username,
                password: password,
                maxDiscount: maxdiscount ? maxdiscount : null,
                address: address
            };
            let isInsert = true;
            let method = 'POST';
            let route = '/User/Create';
            if (personId != '') {
                isInsert = false;
                method = 'PUT';
                route = '/User/Update';
            }

            setDisable();
            ajaxAuthCall(method, route, createUserCommand, function (res) {
                setEnable();
                if (res.success) {
                    toastr.success('اطلاعات ذخیره شد', "موفق");
                    closeModal();
                    loadTableDataPersonnel();
                    if (isInsert) {
                        setTimeout(function () {
                            personRoles(res.data);
                        }, 256);
                    }
                }
                else {
                    ShowError(res.message);
                }
            }, function (err) {
                setEnable();
                ajaxCallErrorLog(err);
            });
        });
        $('#btn_close').click(function () {
            closeModal();
        });
        $('#btncancel').click(function () {
            closeModal();
        });
        function closeModal() {
            $('#kt_modal_add_personnel').modal('hide');
            personId = "";
        };
        $("#btn_add").click(function (e) {
            ResetFeilds();
        });
        function ResetFeilds() {
            $("#header_AddPersonnel").text("ثبت پرسنل");
            $("#p_firstname").val("");
            $("#p_lastname").val("");
            $("#p_mobile").val("");
            $("#p_phone").val("");
            $("#p_username").val("");
            $("#p_pass").val("").attr('placeholder', 'رمز عبور').prop('disabled', false);
            $("#p_maxdiscount").val("");
            $("#p_address").val("");
            personId = "";
            $("#p_active").prop("checked", true);
            $("#p_sex").prop("checked", true);
            $("#p_desc").val("");
            p_Pass.style.visibility = 'visible';
            personnelV2SyncForm();
        };
        //$("#p_role").change(function (e) {
        //    var roleid = $("#p_role").val();
        //    if (roleid == "4" || roleid == "5") {
        //        d_showCall_A_discount.style.visibility = 'visible';
        //    }
        //    else {
        //        d_showCall_A_discount.style.visibility = 'hidden';
        //    }
        //});
        function DeletePersonnel(id) {
            if (personnelV2WarnProtected(id)) return;
            const userResponse = confirm("آیا از حذف مطمئن هستین؟");
            if (userResponse) {
                let query = `?id=${id}`;
                ajaxDelete('/User/Delete' + query, function (res) {
                    if (res.success) {
                        toastr.success('پرسنل حذف شد', "موفق");
                        loadTableDataPersonnel();
                    }
                    else {
                        ShowError(res.message);
                    }
                },
                    function () {
                        alert("error");
                    });
            }
        }

        function EditPerseonnel(id) {
            if (personnelV2WarnProtected(id)) { $('#kt_modal_add_personnel').modal('hide'); return; }
            personId = id;
            let query = `?id=${id}`;
            ajaxGet('/User/GetUser' + query, function (res) {
                if (res.success) {
                    let data = res.data;
                    $("#header_AddPersonnel").text("ویرایش " + data.firstName + " " + data.lastName);
                    $("#p_firstname").val(data.firstName);
                    $("#p_lastname").val(data.lastName);
                    $("#p_mobile").val(data.mobile);
                    $("#p_phone").val(data.phone);
                    $("#p_username").val(data.userName);
                    // Passwords are stored hashed and never returned; leaving the field empty keeps the current one.
                    $("#p_pass").val('').attr('placeholder', 'برای حفظ رمز فعلی خالی بگذارید').prop('disabled', false);
                    // The demo's accounts are shared: the API refuses a new password for them (DemoOptions).
                    if (window.StudioDemoMode && StudioDemoMode.isOn()) {
                        $("#p_pass").attr('placeholder', 'در نسخهٔ نمایشی تغییر رمز غیرفعال است').prop('disabled', true);
                    }
                    $("#p_maxdiscount").val(data.maxDiscount);
                    $("#p_address").val(data.address);
                    $("#p_active").prop("checked", data.active);
                    $("#p_sex").prop("checked", data.gender == 2 ? true : false);
                    personnelV2SyncForm();
                    $("#p_desc").val(data.desc);
                    //p_Pass.style.visibility = data.ShowPass ? 'visible' : 'hidden';//TODO::
                }
                else {
                    ShowError(res.message);
                }
            }, function (err) {
                ajaxCallErrorLog(err);
            });
        };
        function fillInfo() {
            loadTableDataPersonnel();
        }
        $(document).ready(function () {
            fillInfo();
            $("#s_pageSize").val("5");

            // صفحه بعد
            $("#nextPageBtn").click(function () {
                pageIndex++;
                loadTableDataPersonnel();
            });

            // صفحه قبل
            $("#prevPageBtn").click(function () {
                pageIndex--;
                loadTableDataPersonnel();
            });

            // اعمال فیلتر
            $("#filterBtn").click(function () {
                pageIndex = 0;
                loadTableDataPersonnel();
            });
        });
    </script>
    <script>
        let pageIndex = 0;
        let pageSize = 5;
        let personel = [];
        let gettingData = false;

        const AdminRole = 1;
        const DesignerRole = 3;
        const SecretaryRole = 5;
        const EditorRole = 7;


        function loadTableDataPersonnel() {
            var filter = $("#filterInput").val();
            pageSize = parseInt($("#s_pageSize").val());
            let query = `?pageIndex=${pageIndex}&pageSize=${pageSize}&searchText=${filter}`;
            gettingData = true;
            const tbody = $("#dt_Personnels");
            tbody.empty();
            ajaxGet('/User/GetUsers' + query, function (res) {
                gettingData = false;
                personel = res.items;
                const totalRecords = res.totalCount;

                personel.forEach(row => {
                    if (personnelV2ViewerRole() === 'Secretary' && Array.isArray(row.roles) && row.roles.some(x => Number(x.roleId) === AdminRole)) return;

                    let actionButtons = ``;
                    let hasRole = true;
                    let isMultiRole = false;
                    let roleId = 0;
                    let userRoleId = '';

                    if (row.roles.length === 0) {
                        hasRole = false;
                    }
                    else if (row.roles.length === 1) {
                        roleId = row.roles[0].roleId;
                        userRoleId = row.roles[0].id;
                    }
                    else if (row.roles.length > 1) {
                        isMultiRole = true;
                    }

                    let actions = ` <div class='action-buttons sa-actions'>`;

                    const canEdit = row.roles.some(x => roleCanEditAccess(x.roleId));
                    if (hasRole && canEdit) {
                        actions += `<button class='btnDataTable btnDataTable-edit sa-icon-action' onclick='personAccessSetting("${row.id}",${hasRole},${isMultiRole},${roleId},"${userRoleId}")' title='دسترسی ها'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3h4l.5 2 2 1 2-.5 2 3-1.5 1.5v2l1.5 1.5-2 3-2-.5-2 1-.5 2h-4l-.5-2-2-1-2 .5-2-3L5 13v-2L3.5 9.5l2-3 2 .5 2-1L10 3z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
                    }

                    actions +=
                        `
                       <button class='btnDataTable btnDataTable-edit sa-icon-action' onclick='personRoles("${row.id}")' title='نقش های کاربر'><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></button>
                       <button class='btnDataTable btnDataTable-edit sa-icon-action' data-bs-toggle='modal' data-bs-target='#kt_modal_add_personnel' onclick='EditPerseonnel("${row.id}")' title='ویرایش'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 11-11 4 4-11 11-5 1 1-5zM13 7l4 4"/></svg></button>
                       <button class='btnDataTable btnDataTable-delete sa-icon-action' onclick='DeletePersonnel("${row.id}")' title='حذف'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v6m4-6v6"/></svg></button>
                       `;
                    if (personnelV2ViewerRole() === 'Admin') {
                        actions += `<button type='button' class='btnDataTable btnDataTable-edit sa-icon-action' data-tf-reset='${personnelV2Escape(row.id)}' title='غیرفعال‌سازی ورود دومرحله‌ای' aria-label='غیرفعال‌سازی ورود دومرحله‌ای'><i class='fas fa-mobile-alt' aria-hidden='true'></i></button>`;
                    }
                    actions += '</div>';

                    let status = '';
                    if (row.active) {
                        status = `<div class='badge badge-light-success'>فعال</div>`;
                    } else {
                        status = `<div class='badge badge-light-danger'>غیرفعال</div>`;
                    }
                    const profileName = MahyaPersonnelProfileLink.html(row.fullName, row.personnelId, row.canViewPersonnelProfile,
                        '<%= ResolveUrl("~/") %>');
                    tbody.append(`
                       <tr>
                           <td>${profileName}</td>
                           <td>${personnelV2RolesMarkup(row.roles)}</td>
                           <td>${personnelV2Escape(row.mobile)}</td>
                           <td>${personnelV2Escape(row.userName)}</td>
                           <td>${status}</td>
                           <td>${actions}</td>
                       </tr>
                   `);
                    $('#personnelV3MobileCards').append(`
                      <article class="sa-staff-card">
                        <div class="sa-staff-card-head"><strong>${profileName}</strong>${status}</div>
                        <div class="sa-staff-details">
                          <div class="sa-staff-roles"><small>نقش‌ها</small>${personnelV2RolesMarkup(row.roles)}</div>
                          <div><small>موبایل</small><span dir="ltr">${personnelV2Escape(row.mobile) || '—'}</span></div>
                          <div><small>نام کاربری</small><span>${personnelV2Escape(row.userName) || '—'}</span></div>
                        </div>
                        <div class="sa-staff-card-foot"><small>عملیات پرسنل</small>${actions}</div>
                      </article>
                    `);
                });

                $('#pv2EmptyState').prop('hidden', $('#dt_Personnels tr').length > 0);
                $('#personnelV3CountLabel').text(Number(totalRecords).toLocaleString('fa-IR'));
                // بروزرسانی صفحه فعلی
                $("#pageIndex").text(pageIndex + 1);
                $("#countAllTable").text(totalRecords);
                // غیرفعال کردن دکمه‌های صفحه‌بندی در صورت نیاز
                $("#prevPageBtn").prop("disabled", pageIndex === 0);
                $("#nextPageBtn").prop("disabled", (pageIndex + 1) * pageSize >= totalRecords);
            }, function (err) {
                toastr.error("خطا در دریافت اطلاعات", "خطا");
            });
        }
        let personIdSelectedForSetupRoles = '';
        function personRoles(id) {
            if (personnelV2WarnProtected(id)) return;

            personIdSelectedForSetupRoles = id;
            let query = '?userId=' + id;
            $("#table-personel-roles").html('');

            var person = personel.find(x => x.id == id);
            if (person) {
                $('#personnelRolesModal-title').html(`نقش های ${personnelV2Escape(person.fullName)}`);
            } else {
                $('#personnelRolesModal-title').html(`نقش های کاربر`);//وقتی کاربر جدید ثبت میشه و پاپ آپ را باز میکنیم کاربر ممکنه هنوز تو لیست پرسنل نیومده باشه
            }
            $('#personnelRolesModal').modal('show');
            $('#btnSubmitRoles').attr('hidden', 'hidden');
            ajaxGet("/Role/GetAllRoles" + query, function (roles) {
                const visibleRoles = personnelV2ViewerRole() === 'Secretary' ? roles.filter(role => Number(role.id) !== AdminRole) : roles;
                const permissionsHtml = visibleRoles.map(role =>
                    `
                        <div class='form-check custom-checkbox'>
                           <input class='form-check-input access-checkbox' name='PersonRoleChk' type='checkbox' id='${role.id}' data-role-name='${personnelV2Escape(role.name)}' ${(role.hasRole ? "checked" : "")}>
                           <label class='form-check-label' for='${role.id}'>${personnelV2Escape(role.title)}${role.available === false ? ' (برای مجموعه فعال نیست؛ پس از حذف قابل انتخاب نخواهد بود)' : ''}${role.isCustom ? ' (بدون ورود به پنل)' : ''}</label>
                        </div>
                    `
                ).join('');
                $("#table-personel-roles").html(permissionsHtml);
                // Same rule as the API: anyone but the manager needs the «مدیریت پرسنل» page to change a role.
                const mayChange = personnelV2ViewerRole() === 'Admin' || !window.MahyaMenuAccessReady || window.MahyaGrantedMenuKeys.has('personnel');
                if (mayChange) {
                    $('#btnSubmitRoles').removeAttr('hidden');
                } else {
                    $('#table-personel-roles input').prop('disabled', true);
                    $('#table-personel-roles').append($('<p class="pv2-role-none">').text('برای تغییر نقش‌ها، دسترسی «مدیریت پرسنل» لازم است.'));
                }
            });
        }
        let selectedUserRoleId = '';
        let selectedPersonIdForSettingAccess = '';
        function roleCanEditAccess(roleId) {
            if (roleId === SecretaryRole || roleId === DesignerRole || roleId === EditorRole) {
                return true;
            } else {
                return false;
            }
        }
        function personAccessSetting(personId, hasRole, isMultiRole, roleId, userRoleId) {
            if (personnelV2WarnProtected(personId)) return;
            if (gettingData) {
                toastr.warning('لطفاً شکیبا باشید');
                return;
            }

            if (!hasRole) {
                toastr.warning('هنوز هیچ نقشی برای این کاربر تعریف نشده', 'نقش کاربر');
                return;
            }
            var person = personel.find(x => x.id == personId);
            if (isMultiRole) {
                let html = '';
                person.roles.forEach(x => {
                    html += `<button onclick="$('#roleSelectorModal').modal('hide');personAccessSetting('${personId}',${true},${false},${x.roleId},'${x.id}');" class="btn btn-secondary" style="margin:10px">${x.title}</button>`;
                });
                $('#table-roles').html(html);
                $('#roleSelectorModal-title').html(`نقش های ${personnelV2Escape(person.fullName)}`);
                $('#roleSelectorModal').modal('show');
                return;
            }
            if (roleCanEditAccess(roleId)) {

            } else {
                toastr.warning('امکان تعیین سطح دسترسی برای این نقش وجود ندارد');
                return;
            }
            selectedUserRoleId = userRoleId;
            selectedPersonIdForSettingAccess = personId;

            $('#table-tab-project-types').empty();
            $('#table-tab-photo-steps').empty();
            $('#table-tab-album-steps').empty();
            $('#table-tab-video-steps').empty();
            $('#table-tab-project-status').empty();
            $('#table-tab-menus').empty();
            menuPermissionsReady=false; menuPermissionsLoading=false; menuPermissionsSeq++; $('#mahyaPermissionSearch').val(''); $('#mahyaPermissionPending').attr('hidden','hidden').empty(); $('#mahyaPermissionStatus').text(''); $('.select-allCheckbox_OnMenuTab').prop('checked',false).prop('indeterminate',false);

            $('#personnelAccessModal-title').html(`تنظیمات دسترسی ${personnelV2Escape(person.fullName)}`);
            $('#personnelAccessModal').modal('show');

            $('#tab-video-steps').attr('hidden', 'hidden');
            $('#tab-photo-steps').attr('hidden', 'hidden');
            $('#tab-album-steps').attr('hidden', 'hidden');
            $('#tab-project-status').attr('hidden', 'hidden');
            $('#discountPercentCol').attr('hidden', 'hidden');

            setTimeout(function () {
                if (roleId === SecretaryRole) {
                    $('#tab-video-steps').removeAttr('hidden');
                    $('#tab-photo-steps').removeAttr('hidden');
                    $('#tab-album-steps').removeAttr('hidden');
                    $('#tab-menus').removeAttr('hidden');
                    $('#tab-project-status').removeAttr('hidden');
                    $('#discountPercentCol').removeAttr('hidden');
                    const tab = document.querySelector('#tab-menus a');
                    if (tab) {
                        const tabTrigger = new bootstrap.Tab(tab);
                        tabTrigger.show();
                        $('#tab-menus').trigger('click');
                    }

                } else {
                    $('#tab-menus').attr('hidden', 'hidden');
                    if (roleId === DesignerRole) {
                        $('#tab-album-steps').removeAttr('hidden');
                        showTab('#tab-photo-steps');
                    } else if (roleId === EditorRole) {
                        showTab('#tab-video-steps');
                    }
                }
            }, 256);
        }

        function showTab(tabId) {
            $(tabId).removeAttr('hidden');

            const tab = document.querySelector(tabId + ' a');
            if (tab) {
                const tabTrigger = new bootstrap.Tab(tab);
                tabTrigger.show();
                $(tabId).trigger('click');
            }
        }
        $('#accessTabs').on('click', '.nav-item', function () {
            const tableId = '#table-' + $(this).attr('id');
            if ($(tableId + ' tr').length > 0) {
                return;
            }
            if (tableId === '#table-tab-menus') {
                GetPermissions();
                return;
            }
            //
            let route = '/User/' + $(this).attr('route');
            route += `?userRoleId=${selectedUserRoleId}`;
            ajaxGet(route, function (res) {
                if (!res.success) {
                    toastr.error(res.message);
                    return;
                }
                const items = res.data;
                let html = '';
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    if (tableId === '#table-tab-project-types') {

                        let discountCol = '';
                        if (!$('#discountPercentCol').is('[hidden]')) {
                            discountCol =
                                `
                                    <td>
                                        <div class="discount-wrapper">
                                            <input type="number" class="discount-input" min="0" max="100" placeholder="درصد تخفیف" value="${item.discountPercent || ''}" />
                                            <span>%</span>
                                        </div>
                                    </td>
                                `;
                        }
                        html +=
                            `
                                <tr id='${(item.id ? item.id : '')}' row-id='${item.rowId}'>
                                    <td>${personnelV2Escape(item.title)}</td>
                                    <td><input type="checkbox" ${item.canView ? 'checked' : ''} class="can-view" /></td>
                                    ${discountCol}
                                </tr>
                        `;
                    } else {
                        html +=
                            `
                              <tr id='${(item.id ? item.id : '')}' row-id='${item.rowId}'>
                                 <td>${personnelV2Escape(item.title)}</td>
                                 <td><input type="checkbox" ${item.canView ? 'checked' : ''} class="can-view" /></td>
                                 <td><input type="checkbox" ${item.canGoNext ? 'checked' : ''} class="go-next" /></td>
                                 <td><input type="checkbox" ${item.canGoPre ? 'checked' : ''} class="go-pre" /></td>
                             </tr>
                        `;
                    }

                }

                $(tableId).html(html);
            });
        });
        let menuPermissionsReady=false, menuPermissionsLoading=false, menuPermissionsSeq=0;
        const mahyaPermissionCatalog = [["هشدارها", "AlertCenter.aspx", "مرکز هشدارهای هوشمند", ["مرکز هشدارها"]], ["نظرسنجی", "SurveyDashboard.aspx", "داشبورد نظرسنجی", []], ["نظرسنجی", "SurveyTemplates.aspx", "تعریف پرسشنامه‌ها", ["پرسشنامه‌ها", "مدیریت پرسشنامه ها"]], ["نظرسنجی", "SurveyRules.aspx", "قوانین ارسال بر اساس وضعیت پروژه", ["قوانین ارسال نظرسنجی", "قوانین ارسال", "قوانین نظرسنجی"]], ["نظرسنجی", "SurveyResponses.aspx", "پاسخ‌ها و پرونده‌های پیگیری", ["پاسخ‌ها و پیگیری", "پاسخ های نظرسنجی"]], ["نظرسنجی", "SurveyReports.aspx", "گزارش رضایت مشتریان", ["گزارش رضایت مشتری", "گزارش نظرسنجی"]], ["نظرسنجی", "SurveySettings.aspx", "تنظیمات نظرسنجی", []], ["نظرسنجی", "SurveyGuide.aspx", "راهنمای نظرسنجی", []], ["باشگاه مشتریان", "LoyaltyDashboard.aspx", "داشبورد باشگاه", ["داشبورد باشگاه مشتریان"]], ["باشگاه مشتریان", "LoyaltyMembers.aspx", "اعضای باشگاه", ["اعضای باشگاه مشتریان"]], ["باشگاه مشتریان", "LoyaltyCampaigns.aspx", "کمپین‌ها و آفرها", []], ["باشگاه مشتریان", "LoyaltyTransactions.aspx", "تراکنش‌ها و گزارش‌ها", []], ["باشگاه مشتریان", "LoyaltySettings.aspx", "تنظیمات باشگاه", []], ["باشگاه مشتریان", "LoyaltyGuide.aspx", "راهنمای باشگاه", []], ["مدیریت و گزارش", "ManageCheque.aspx", "مدیریت چک‌ها", []], ["مدیریت و گزارش", "ManageTracking.aspx", "مدیریت پیگیری‌ها", ["مدیریت پیگیری"]], ["مدیریت و گزارش", "QueueSMS.aspx", "صف پیامک", []], ["مدیریت و گزارش", "Settings.aspx", "تنظیمات مجموعه", ["تنظیمات"]], ["مدیریت و گزارش", "ManagementReports.aspx", "گزارش‌های مدیریتی", ["گزارش مدیریتی"]], ["مدیریت و گزارش", "LoginAuditLogs.aspx", "گزارش ورود کاربران", []]];
        const mahyaPermissionKey = s=>String(s||'').split(/[?#]/)[0].replace(/\\/g,'/').split('/').pop().toLowerCase().replace(/\.aspx$/,'');
        const mahyaPermissionTitle = s=>String(s||'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c_-]+/g,'').trim();
        function mahyaPermissionFilter(){
            const q=mahyaPermissionTitle($('#mahyaPermissionSearch').val());
            document.querySelectorAll('#table-tab-menus tr').forEach(row=>row.hidden=!mahyaPermissionTitle(row.textContent).includes(q));
            const visible=[...document.querySelectorAll('#table-tab-menus tr:not([hidden]) .can-view')];
            const header=document.querySelector('.select-allCheckbox_OnMenuTab');
            if(header){header.checked=visible.length>0&&visible.every(c=>c.checked);header.indeterminate=visible.some(c=>c.checked)&&!header.checked;header.disabled=!menuPermissionsReady||!visible.length;}
        }
        $('#mahyaPermissionSearch').on('input',mahyaPermissionFilter);
        $('#table-tab-menus').on('change','.can-view',mahyaPermissionFilter);
        function GetPermissions() {
            if(menuPermissionsLoading)return;
            const seq=++menuPermissionsSeq, roleId=selectedUserRoleId;
            menuPermissionsReady=false;menuPermissionsLoading=true;
            $('#table-tab-menus').empty();$('#mahyaPermissionPending').attr('hidden','hidden').empty();$('#mahyaPermissionStatus').text('در حال دریافت فهرست مجوزهای واقعی…');mahyaPermissionFilter();
            const fail=()=>{if(seq!==menuPermissionsSeq)return;menuPermissionsLoading=false;menuPermissionsReady=false;$('#mahyaPermissionStatus').text('دریافت مجوزها انجام نشد. روی تب منوها دوباره بزنید.');mahyaPermissionFilter();};
            ajaxGet('/Permission/GetPermissions?userRoleId='+encodeURIComponent(roleId), function (response) {
                if(seq!==menuPermissionsSeq||roleId!==selectedUserRoleId)return;
                const permissions=Array.isArray(response)?response:(response?.success!==false&&Array.isArray(response?.data)?response.data:null);
                if(!permissions||permissions.some(x=>!x||x.id==null||String(x.id).trim()===''||typeof x.hasPermission!=='boolean')||new Set(permissions.map(x=>String(x.id))).size!==permissions.length){fail();return;}
                const matched=new Set();
                const rows=permissions.map(permission=>{
                    const route=permission.name||permission.pageName||permission.url||permission.route||'';
                    const key=mahyaPermissionKey(route);let entry=route?mahyaPermissionCatalog.find(x=>mahyaPermissionKey(x[1])===key):null;
                    // Title-only matches are presentation hints; never synthesize an ID or change server titles.
                    if(!route){const hits=mahyaPermissionCatalog.filter(x=>[x[2],...x[3]].some(t=>mahyaPermissionTitle(t)===mahyaPermissionTitle(permission.title)));if(hits.length===1)entry=hits[0];}
                    if(entry)matched.add(entry[1]);
                    const group=entry?entry[0]:'سایر منوهای سامانه';
                    return {group,entry,permission,route};
                });
                const groups=['هشدارها','نظرسنجی','باشگاه مشتریان','مدیریت و گزارش','سایر منوهای سامانه'];
                rows.sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group));
                $('#table-tab-menus').html(rows.map(({group,entry,permission,route})=>`<tr id="${personnelV2Escape(permission.id)}"><td class="text-end"><small class="text-primary d-block">${personnelV2Escape(group)}</small><span>${personnelV2Escape(permission.title)}</span>${entry?`<small class="text-muted d-block" dir="ltr">${personnelV2Escape(route?entry[1]:'مسیر نیازمند تأیید سرور')}</small>`:''}</td><td><input type="checkbox" aria-label="${personnelV2Escape(permission.title)}" ${permission.hasPermission?'checked':''} class="can-view" /></td></tr>`).join(''));
                const pending=mahyaPermissionCatalog.filter(x=>!matched.has(x[1]));
                if(pending.length){$('#mahyaPermissionPending').removeAttr('hidden').html('<div class="alert alert-light-warning mb-2">صفحات زیر ردیف قابل شناسایی در پاسخ API ندارند. برای فعال شدن آن‌ها، ثبت صفحه و ارسال مسیر واقعی (name) در بک‌اند بررسی شود. این موارد در ذخیره ارسال نمی‌شوند.</div>'+pending.map(x=>`<div class="d-flex flex-wrap justify-content-between gap-2 border rounded p-2 mb-1"><span>${personnelV2Escape(x[0]+' / '+x[2])}</span><small dir="ltr">${personnelV2Escape(x[1])}</small></div>`).join(''));}
                menuPermissionsLoading=false;menuPermissionsReady=true;$('#mahyaPermissionStatus').text(permissions.length.toLocaleString('fa-IR')+' مجوز دریافت شد؛ انتخاب‌های خارج از فیلتر نیز در ذخیره حفظ می‌شوند.');mahyaPermissionFilter();
            },fail).catch(fail);
        }

    </script>

    <script>
        function btnSaveUserRoles(button) {
            var roles = document.getElementsByName("PersonRoleChk");

            const roleIds = new Set(
                Array.from(roles)
                    .filter(role => role.checked)
                    .map(role => role.id)
            );
            if (personnelV2ViewerRole() === 'Secretary' && roleIds.has('1')) { toastr.error('امکان اختصاص نقش مدیریت وجود ندارد'); return; }
            if (roleIds.size === 0) {
                toastr.warning("حداقل یک نقش انتخاب کنید");
                return;
            }

            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabled');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                setTimeout(function () {
                    btn.removeAttr('disabled');
                    btn.html(defaultText);
                }, 256);
            }
            setDisable();

            // The API accepts role NAMES only (SEC-A03 validator); the checkbox id stays the numeric role id for the UI checks above.
            let assignRoleCommand =
            {
                roleIds: Array.from(roles).filter(role => role.checked).map(role => role.dataset.roleName),
                userId: personIdSelectedForSetupRoles
            };
            ajaxPost("/Role/Assign", assignRoleCommand, function (res) {
                setEnable();
                if (res.success) {
                    $('#personnelRolesModal').modal('hide');
                    $('#filterBtn').trigger('click');
                    toastr.success("ثبت نقش ها با موفقیت انجام شد");
                } else {
                    ShowError(res.message);
                }
            }, (err) => {
                setEnable();
                ajaxCallErrorLog(err);
            });

        }
    </script>

    <script>
        async function btnSaveUserPermissions(button) {
            if(!$('#tab-menus').attr('hidden')&&!menuPermissionsReady){toastr.warning('ابتدا فهرست مجوزهای منو باید کامل دریافت شود.');return;}
            let photoSteps = getTableData('table-tab-photo-steps');
            let albumSteps = getTableData('table-tab-album-steps');
            let videoSteps = getTableData('table-tab-video-steps');
            let projectTypes = getTableData('table-tab-project-types');
            let projectStatuses = getTableData('table-tab-project-status');
            let menus = getTableData('table-tab-menus');

            let photoSuccess = true;
            let albumSuccess = true;
            let videoSuccess = true;
            let projectTypesSuccess = true;
            let projectStatusesSuccess = true;
            let menusSuccess = true;


            let btn = $(button);
            let defaultText = btn.html();
            function setDisable() {
                btn.attr('disabled', 'disabled');
                btn.html('لطفاً منتظر بمانید ...');
            }
            function setEnable() {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }
            setDisable();
            try {
                if (photoSteps.length > 0)
                    photoSuccess = await saveUserPermissions('/AssignDesignerSteps', photoSteps);
                if (albumSteps.length > 0)
                    albumSuccess = await saveUserPermissions('/AssignAlbumSteps', albumSteps);
                if (videoSteps.length > 0)
                    videoSuccess = await saveUserPermissions('/AssignEditorSteps', videoSteps);
                if (projectTypes.length > 0)
                    projectTypesSuccess = await saveUserPermissions('/AssignProjectTypes', projectTypes);
                if (projectStatuses.length > 0)
                    projectStatusesSuccess = await saveUserPermissions('/AssignProjectStatus', projectStatuses);
                if (menuPermissionsReady && menus.length > 0)
                    menusSuccess = await saveMenuPermissions(menus);

                if (photoSuccess &&
                    albumSuccess &&
                    videoSuccess &&
                    projectTypesSuccess &&
                    projectStatusesSuccess &&
                    menusSuccess) {
                    toastr.success("ثبت دسترسی ها با موفقیت انجام شد");
                    $('#personnelAccessModal').modal('hide');
                }
            } catch (err) {
                console.log(err);
            }
            setEnable();
        }
        function saveMenuPermissions(menus) {
            const pageIds = menus.filter(x => x.canView).map(x => x.id);
            let createPermissionCommand =
            {
                pageIds: pageIds,
                userRoleId: selectedUserRoleId
            };
            return new Promise((resolve) => {
                ajaxPost("/Permission/CreatePermission", createPermissionCommand, function (res) {
                    if (res.success) {
                        resolve(true);
                    } else {
                        ShowError(res.message);
                        resolve(false);
                    }
                }, function (err) {
                    resolve(false);
                });
            });
        }
        async function saveUserPermissions(route, data) {

            let assignDataPermissionCommand =
            {
                data: data,
                userRoleId: selectedUserRoleId
            };
            return new Promise((resolve) => {
                ajaxPost("/DataPermission" + route, assignDataPermissionCommand, function (res) {
                    if (res.success) {
                        resolve(true);
                    } else {
                        ShowError(res.message);
                        resolve(false);
                    }
                }, function (err) {
                    resolve(false);
                });
            });
        }
        function getTableData(id) {
            const rows = document.querySelectorAll(`tbody[id="${id}"] tr`);
            const data = [];

            rows.forEach((row, index) => {
                let chkView = row.querySelector('input[type="checkbox"].can-view');
                let chkNext = row.querySelector('input[type="checkbox"].go-next');
                let chkPre = row.querySelector('input[type="checkbox"].go-pre');
                const txtDiscount = row.querySelector('.discount-input');

                let discountPercent = null;
                if (txtDiscount != undefined) {
                    if (parseFloat(txtDiscount.value) > 0) {
                        discountPercent = parseFloat(txtDiscount.value);
                    }
                }

                const entry = {
                    id: $(row).attr('id') || null,
                    rowId: $(row).attr('row-id'),
                    canView: chkView.checked,
                    canGoNext: chkNext === undefined || chkNext == null ? false : chkNext.checked,
                    canGoPre: chkPre === undefined || chkPre == null ? false : chkPre.checked,
                    discountPercent: discountPercent
                };
                data.push(entry);
            });

            return data;
        }
    </script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-link.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-two-factor-v3.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
