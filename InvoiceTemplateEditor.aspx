<%@ Page Title="قالب فاکتور" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="InvoiceEditorContent" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <link rel="stylesheet" type="text/css" href="<%= ResolveUrl("~/assets/css/components/studio-contract.css") %>?v=<%=Constants.Version%>" />
    <link rel="stylesheet" type="text/css" href="<%= ResolveUrl("~/assets/css/studio-v3/invoice-template-editor.css") %>?v=<%=Constants.Version%>" />

    <main class="sct-root sct-page itp-page" id="itpRoot" dir="rtl" aria-labelledby="itpPageTitle">
        <div class="sct-head">
            <div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-receipt" aria-hidden="true"></span></span><div>
                <div class="sct-crumb">تنظیمات / قالب فاکتور</div>
                <h1 id="itpPageTitle">قالب فاکتور</h1>
                <p class="sct-muted">طرح فاکتور آتلیه را به‌صورت تصویر بدهید و مشخص کنید هر اطلاعات کجای آن چاپ شود. هر آتلیه یک قالب دارد.</p>
            </div></div>
            <div class="sct-head-actions">
                <button type="button" class="sct-btn" data-help-open="all"><span class="st-i st-i-help" aria-hidden="true"></span> راهنمای کامل</button>
                <a class="sct-btn" href="Settings.aspx">بازگشت به تنظیمات</a>
            </div>
        </div>

        <section id="itpIntro" class="sct-intro" aria-labelledby="itpIntroTitle" hidden>
            <h2 id="itpIntroTitle">چطور کار می‌کند؟ ۴ قدم ساده</h2>
            <p>لازم نیست چیزی نصب کنید. فقط یک تصویر از فاکتور خالی خودتان لازم است.</p>
            <ol class="sct-intro-steps itp-intro-steps">
                <li><span class="sct-intro-num">۱</span><strong>آپلود طرح</strong><small>تصویر فاکتور خالی (JPG یا PNG)</small></li>
                <li><span class="sct-intro-num">۲</span><strong>قرار دادن اطلاعات</strong><small>نام مشتری، تاریخ، مبلغ و… را بکشید روی طرح</small></li>
                <li><span class="sct-intro-num">۳</span><strong>جدول اقلام</strong><small>محدوده ردیف‌ها و ستون‌ها را مشخص کنید</small></li>
                <li><span class="sct-intro-num">۴</span><strong>ذخیره و امتحان</strong><small>با یک فاکتور واقعی ببینید</small></li>
            </ol>
            <div class="sct-intro-foot">
                <button type="button" class="sct-btn sct-btn-primary" id="itpIntroStart" data-help-target="it-start">شروع کنیم</button>
                <button type="button" class="sct-btn sct-btn-ghost" data-help-open="all">راهنمای کامل را ببینم</button>
            </div>
        </section>

        <nav class="sct-stepper" aria-label="مراحل ساخت قالب فاکتور">
            <button type="button" class="sct-step" data-step="1"><span class="sct-step-num">۱</span><span><strong>آپلود طرح</strong><small>تصویر و اندازه کاغذ</small></span></button>
            <button type="button" class="sct-step" data-step="2"><span class="sct-step-num">۲</span><span><strong>قرار دادن اطلاعات</strong><small>هر چیز کجا چاپ شود</small></span></button>
            <button type="button" class="sct-step" data-step="3"><span class="sct-step-num">۳</span><span><strong>جدول اقلام</strong><small>ردیف‌ها و ستون‌ها</small></span></button>
            <button type="button" class="sct-step" data-step="4"><span class="sct-step-num">۴</span><span><strong>ذخیره و امتحان</strong><small>دیدن خروجی</small></span></button>
        </nav>

        <div id="itpMessage" class="sct-alert" role="status" aria-live="polite">در حال دریافت اطلاعات قالب...</div>
        <button type="button" class="sct-btn" id="itpRetry" hidden>تلاش دوباره</button>

        <div class="itp-work" id="itpWork" hidden>
            <aside class="itp-side">
                <!-- Step 1 -->
                <section class="sct-card" data-panel="1">
                    <h2>طرح فاکتور</h2>
                    <div class="sct-tip"><span aria-hidden="true">💡</span><span>از فتوشاپ خروجی PNG/JPG با کیفیت بالا و بدون اطلاعات (فاکتور خالی) بگیرید</span></div>
                    <div class="sct-field">
                        <label class="sct-label" for="itpPaper">اندازه کاغذ</label>
                        <select id="itpPaper" class="sct-input" data-help-target="it-paper">
                            <option value="A4">A4</option>
                            <option value="A5">A5</option>
                        </select>
                    </div>
                    <div class="sct-field">
                        <label class="sct-label" for="itpOrientation">جهت کاغذ</label>
                        <select id="itpOrientation" class="sct-input" data-help-target="it-orientation">
                            <option value="portrait">عمودی</option>
                            <option value="landscape">افقی</option>
                        </select>
                    </div>
                    <button type="button" class="sct-btn sct-btn-primary itp-wide" id="itpPick" data-help-target="it-pick">انتخاب تصویر (JPG / PNG)</button>
                    <input type="file" id="itpFile" accept="image/png,image/jpeg,.png,.jpg,.jpeg" hidden />
                    <div id="itpImageInfo" class="sct-small sct-muted" aria-live="polite"></div>
                    <div id="itpImageWarn" class="sct-alert is-warn" role="status" hidden></div>
                    <button type="button" class="sct-btn sct-btn-danger itp-wide" id="itpDelete" hidden>حذف قالب</button>
                </section>

                <!-- Selected field (step 2) -->
                <section class="sct-card" id="itpProps" data-panel="2" hidden>
                    <h2 id="itpPropsTitle">تنظیم فیلد</h2>
                    <div class="itp-grid2">
                        <label>اندازه قلم<input type="number" class="sct-input" data-prop="size" min="5" max="80" step="0.5" /></label>
                        <label>رنگ<input type="color" class="sct-input" data-prop="color" /></label>
                        <label>چینش<select class="sct-input" data-prop="align"><option value="right">راست</option><option value="center">وسط</option><option value="left">چپ</option></select></label>
                        <label class="itp-check"><input type="checkbox" data-prop="bold" /> پررنگ</label>
                    </div>
                    <div id="itpMoneyProps" class="itp-grid2">
                        <label>واحد پول<select class="sct-input" data-prop="currency"><option value="auto">واحد سامانه</option><option value="toman">تومان</option><option value="rial">ریال</option></select></label>
                        <label class="itp-check"><input type="checkbox" data-prop="separator" /> جداکننده هزارگان</label>
                        <label class="itp-check"><input type="checkbox" data-prop="showUnit" /> نوشتن «تومان/ریال»</label>
                    </div>
                    <label id="itpTextProp" class="itp-block">متن ثابت (مثلاً «امضای مشتری»)<input type="text" class="sct-input" data-prop="text" maxlength="200" /></label>
                    <button type="button" class="sct-btn sct-btn-danger itp-wide" id="itpRemoveField">حذف این فیلد از طرح</button>
                </section>

                <!-- Fields that can be placed (steps 1 and 2) -->
                <section class="sct-card" data-panel="1 2">
                    <h2>اطلاعاتی که می‌توان روی فاکتور گذاشت</h2>
                    <p class="sct-muted sct-small">هر مورد را بکشید و روی طرح رها کنید، یا روی آن بزنید تا وسط صفحه اضافه شود.</p>
                    <div id="itpPalette" class="itp-palette"></div>
                </section>

                <!-- Step 3 -->
                <section class="sct-card" data-panel="3" hidden>
                    <h2>جدول اقلام</h2>
                    <p class="sct-muted sct-small">محدوده <b>ردیف‌ها</b> (زیر عنوان ستون‌های طرح خودتان) را روی تصویر بکشید. بعد با دستگیره گوشه، اندازه را دقیق کنید.</p>
                    <button type="button" class="sct-btn sct-btn-primary itp-wide" id="itpDrawTable" data-help-target="it-table">رسم محدوده جدول</button>
                    <div id="itpTableProps" hidden>
                        <label class="itp-block">حداکثر ردیف در هر صفحه<input type="number" class="sct-input" id="itpMaxRows" min="1" max="60" step="1"  data-help-target="it-maxrows"/></label>
                        <div class="sct-label">ستون‌ها و عرض هر کدام (راست‌ترین ستون اول است)</div>
                        <div id="itpColumns"></div>
                        <div class="itp-grid2">
                            <label>اندازه قلم<input type="number" class="sct-input" data-table="size" min="5" max="80" step="0.5" /></label>
                            <label>رنگ<input type="color" class="sct-input" data-table="color" /></label>
                            <label>واحد پول<select class="sct-input" data-table="currency"><option value="auto">واحد سامانه</option><option value="toman">تومان</option><option value="rial">ریال</option></select></label>
                            <label class="itp-check"><input type="checkbox" data-table="bold" /> پررنگ</label>
                            <label class="itp-check"><input type="checkbox" data-table="separator" /> جداکننده هزارگان</label>
                        </div>
                        <button type="button" class="sct-btn sct-btn-danger itp-wide" id="itpRemoveTable">حذف جدول</button>
                    </div>
                </section>

                <!-- Step 4 -->
                <section class="sct-card" data-panel="4" hidden>
                    <h2>ذخیره و امتحان</h2>
                    <p id="itpSummary" class="sct-muted sct-small"></p>
                    <button type="button" class="sct-btn sct-btn-primary itp-wide" id="itpSave" data-help-target="it-save">ذخیره قالب</button>
                    <div class="sct-label itp-block">امتحان با فاکتور انتخاب‌شده</div>
                    <button type="button" class="sct-btn itp-wide" id="itpTestPdf" data-help-target="it-test-pdf">دانلود PDF آزمایشی</button>
                    <button type="button" class="sct-btn itp-wide" id="itpTestPng">دانلود PNG آزمایشی</button>
                    <div class="sct-tip"><span aria-hidden="true">💡</span><span>بعد از ذخیره، دکمه چاپ فاکتور در «مدیریت فاکتورها» و در صفحه پروژه با همین قالب کار می‌کند.</span></div>
                </section>
            </aside>

            <section class="itp-main">
                <div class="sct-card itp-sample">
                    <label class="sct-label" for="itpSample">پیش‌نمایش زنده با اطلاعات یک فاکتور واقعی</label>
                    <div class="itp-sample-row">
                        <input type="search" id="itpSampleSearch" class="sct-input" placeholder="جستجوی مشتری یا شماره فاکتور" />
                        <select id="itpSample" class="sct-input" data-help-target="it-sample"></select>
                    </div>
                    <div id="itpSampleStatus" class="sct-small sct-muted" role="status" aria-live="polite"></div>
                </div>
                <div class="itp-stage-wrap">
                    <div id="itpEmpty" class="itp-empty">هنوز تصویری انتخاب نشده است. از کادر «طرح فاکتور» تصویر فاکتور خالی را انتخاب کنید یا آن را اینجا رها کنید.</div>
                    <div id="itpStage" class="itp-stage" dir="ltr" hidden>
                        <canvas id="itpCanvas" aria-label="پیش‌نمایش فاکتور"></canvas>
                        <div id="itpOverlay" class="itp-overlay"></div>
                    </div>
                </div>
                <div id="itpPageNote" class="sct-small sct-muted"></div>
                <div class="sct-panel-foot">
                    <button type="button" class="sct-btn" id="itpPrev">→ مرحله قبل</button>
                    <button type="button" class="sct-btn sct-btn-primary" id="itpNext">مرحله بعد ←</button>
                </div>
            </section>
        </div>

        <div id="itpHelp" class="sct-help-drawer" role="dialog" aria-modal="true" aria-labelledby="itpHelpTitle" hidden>
            <div class="sct-help-backdrop" data-help-close></div>
            <aside class="sct-help-panel">
                <div class="sct-help-head"><h2 id="itpHelpTitle">راهنمای قالب فاکتور</h2><button type="button" class="sct-btn sct-btn-sm" data-help-close aria-label="بستن راهنما">✕ بستن</button></div>
                <div class="sct-help-body">
                    <section data-help="all">
                        <h3>این بخش چه کاری می‌کند؟</h3>
                        <p>تصویر فاکتوری که طراحتان ساخته پس‌زمینه می‌شود و سامانه اطلاعات هر فاکتور را روی آن می‌نویسد. خروجی PDF یا PNG است.</p>
                    </section>
                    <section data-help="file">
                        <h3>۱. آپلود طرح</h3>
                        <ul>
                            <li>از فتوشاپ خروجی PNG/JPG با کیفیت بالا و بدون اطلاعات (فاکتور خالی) بگیرید.</li>
                            <li>برای چاپ تمیز: A4 با ۲۴۸۰×۳۵۰۸ پیکسل و A5 با ۱۷۴۸×۲۴۸۰ پیکسل (۳۰۰ dpi). حداکثر حجم ۸ مگابایت.</li>
                            <li>تصویر دقیقاً به اندازه کاغذ کشیده می‌شود؛ اگر نسبت ابعادش فرق داشته باشد کمی کشیده دیده می‌شود.</li>
                            <li>«حذف قالب» طرح، جای فیلدها و جدول را پاک می‌کند و چاپ فاکتور به حالت معمول برمی‌گردد.</li>
                            <li>آپلود تصویر جدید جای طرح قبلی را می‌گیرد (بعد از تأیید شما) و جای فیلدها حفظ می‌شود. تا «ذخیره قالب» را نزنید چیزی عوض نمی‌شود.</li>
                        </ul>
                    </section>
                    <section data-help="map">
                        <h3>۲. قرار دادن اطلاعات</h3>
                        <ul>
                            <li>فیلد را از فهرست بکشید روی طرح. برای جابه‌جایی آن را بکشید و برای تغییر اندازه، مربع کوچک گوشه را.</li>
                            <li>با کلیدهای جهت‌دار، فیلد انتخاب‌شده ریزتر جابه‌جا می‌شود و Delete آن را حذف می‌کند.</li>
                            <li>برای مبلغ‌ها می‌توانید ریال یا تومان، جداکننده هزارگان و نوشتن واحد را تعیین کنید. مبلغ در کادر کوچک، ریزتر می‌شود تا کامل بماند.</li>
                            <li>متن بلند (مثل نشانی و توضیحات) در چند خط نوشته می‌شود؛ کادر را بلندتر کنید.</li>
                            <li>گروه تگ‌های مشتری که در اطلاعات پایه ساخته‌اید هم در فهرست هست.</li>
                            <li>«پرداخت‌شده» و «مانده» مربوط به همین فاکتور است، نه کل پروژه.</li>
                        </ul>
                    </section>
                    <section data-help="table">
                        <h3>۳. جدول اقلام</h3>
                        <ul>
                            <li>فقط محدوده ردیف‌ها را رسم کنید؛ عنوان ستون‌ها و خط‌ها باید در خود طرح باشند.</li>
                            <li>ارتفاع هر ردیف = ارتفاع محدوده تقسیم بر «حداکثر ردیف».</li>
                            <li>اگر اقلام بیشتر باشد، صفحه بعد با همان طرح ساخته می‌شود. اطلاعات بالای فاکتور در همه صفحه‌ها تکرار می‌شود و <b>مبالغ پایانی فقط در صفحه آخر</b> می‌آید.</li>
                            <li>شرح بلندتر از ستون با «…» کوتاه می‌شود.</li>
                        </ul>
                    </section>
                    <section data-help="all">
                        <h3>۴. ذخیره و امتحان</h3>
                        <ul>
                            <li>یک فاکتور را از بالای پیش‌نمایش انتخاب کنید و خروجی آزمایشی بگیرید.</li>
                            <li>برای چاپ دقیق، در پنجره چاپ مقیاس را «۱۰۰٪ / Actual size» بگذارید.</li>
                            <li>لوگو از لوگوی ثبت‌شده آتلیه خوانده می‌شود؛ اگر لوگو ثبت نشده باشد جای آن خالی می‌ماند.</li>
                            <li>لینک فاکتوری که با پیامک برای مشتری می‌رود همان صفحه معمول فاکتور است.</li>
                        </ul>
                    </section>
                </div>
            </aside>
        </div>
    </main>
</asp:Content>
<asp:Content ID="InvoiceEditorScripts" ContentPlaceHolderID="End" runat="server">
    <script src="<%= ResolveUrl("~/assets/js/components/studio-invoice-template.js") %>?v=<%=Constants.Version%>" charset="utf-8"></script>
    <script src="<%= ResolveUrl("~/assets/js/studio-v3/invoice-template-editor-v1.js") %>?v=<%=Constants.Version%>" charset="utf-8"></script>
</asp:Content>
