<%@ Page Title="قالب قرارداد" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<asp:Content ID="ContractEditorContent" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <link rel="stylesheet" type="text/css" href="<%= ResolveUrl("~/assets/css/components/studio-contract.css") %>?v=<%=Constants.Version%>" />

    <main class="sct-root sct-page" id="sctEditorRoot" dir="rtl" aria-labelledby="sctEditorTitle">
        <div class="sct-head">
            <div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-file" aria-hidden="true"></span></span><div>
                <div class="sct-crumb">تنظیمات / قالب‌های قرارداد</div>
                <h1 id="sctEditorTitle">قالب قرارداد جدید</h1>
                <p class="sct-muted">قرارداد Word خودتان را یک بار معرفی کنید؛ از این به بعد روی هر پروژه با یک کلیک، فایل Word قرارداد پرشده را دانلود می‌کنید.</p>
            </div></div>
            <div class="sct-head-actions">
                <button type="button" class="sct-btn" data-help-open="all"><span class="st-i st-i-help" aria-hidden="true"></span> راهنمای کامل</button>
                <a class="sct-btn" href="Settings.aspx#ssContracts">بازگشت به فهرست</a>
            </div>
        </div>

        <!-- First-visit introduction: what will happen, in three pictures. -->
        <section id="sctIntro" class="sct-intro" aria-labelledby="sctIntroTitle" hidden>
            <div class="sct-intro-copy">
                <h2 id="sctIntroTitle">چطور کار می‌کند؟ فقط ۳ کار ساده</h2>
                <p>لازم نیست چیزی طراحی کنید یا فایل را عوض کنید. همان قراردادی که الان استفاده می‌کنید کافی است.</p>
            </div>
            <ol class="sct-intro-steps">
                <li><span class="sct-intro-num">۱</span><strong>فایل Word را بدهید</strong><small>همان قرارداد همیشگی، با نقطه‌چین‌هایش</small>
                    <div class="sct-mini-doc" aria-hidden="true"><i></i><i class="w60"></i><b>آقای ..........</b><i class="w80"></i></div></li>
                <li><span class="sct-intro-num">۲</span><strong>جاهای خالی را تأیید کنید</strong><small>سامانه خودش حدس می‌زند هر نقطه‌چین چیست</small>
                    <div class="sct-mini-doc" aria-hidden="true"><i></i><b class="ok">آقای [نام داماد ✓]</b><i class="w60"></i></div></li>
                <li><span class="sct-intro-num">۳</span><strong>روی پروژه «قرارداد» را بزنید</strong><small>فایل Word پرشده آماده ویرایش و چاپ است</small>
                    <div class="sct-mini-doc" aria-hidden="true"><i></i><b class="ok">آقای علی رضایی</b><i class="w80"></i><em>🖨</em></div></li>
            </ol>
            <div class="sct-intro-foot">
                <button type="button" class="sct-btn sct-btn-primary" id="sctIntroStart" data-help-target="ct-start">شروع کنیم</button>
                <button type="button" class="sct-btn sct-btn-ghost" data-help-open="all">راهنمای کامل را ببینم</button>
            </div>
        </section>

        <!-- Stepper -->
        <nav class="sct-stepper" aria-label="مراحل ساخت قالب">
            <button type="button" class="sct-step" data-step="1"><span class="sct-step-num">۱</span><span><strong>نام و نوع پروژه</strong><small>این قرارداد برای چیست؟</small></span></button>
            <button type="button" class="sct-step" data-step="2"><span class="sct-step-num">۲</span><span><strong>فایل Word</strong><small>بارگذاری قرارداد</small></span></button>
            <button type="button" class="sct-step" data-step="3"><span class="sct-step-num">۳</span><span><strong>جاهای خالی</strong><small>بررسی و تأیید</small></span></button>
            <button type="button" class="sct-step" data-step="4"><span class="sct-step-num">۴</span><span><strong>امتحان و ذخیره</strong><small>دیدن نتیجه</small></span></button>
        </nav>

        <div id="sctEditorMessage" class="sct-alert" role="status" aria-live="polite" hidden></div>

        <!-- Step 1 -->
        <section class="sct-card sct-panel" data-panel="1" aria-labelledby="sctP1Title">
            <div class="sct-panel-head">
                <div><h2 id="sctP1Title">این قرارداد برای چه پروژه‌هایی است؟</h2>
                    <p class="sct-muted">یک اسم بگذارید که بعداً موقع چاپ بشناسید، و نوع پروژه‌هایی را که با این قرارداد بسته می‌شوند انتخاب کنید.</p></div>
            </div>
            <div class="sct-field">
                <label for="sctTitle">نام قالب <span class="sct-req">*</span></label>
                <input type="text" id="sctTitle" maxlength="120" placeholder="مثلاً: قرارداد عکاسی و فیلمبرداری عروسی" autocomplete="off"  data-help-target="ct-title"/>
                <small class="sct-muted">همین نام در پنجره چاپ نمایش داده می‌شود.</small>
            </div>
            <div class="sct-field">
                <span class="sct-label" id="sctTypesLabel">نوع پروژه</span>
                <div id="sctTypeChips" class="sct-chips" role="group" aria-labelledby="sctTypesLabel"></div>
                <div class="sct-tip"><span aria-hidden="true">💡</span><span>روی هر نوع بزنید تا انتخاب شود. اگر هیچ نوعی انتخاب نکنید، این قرارداد برای <b>همه پروژه‌ها</b> نمایش داده می‌شود. اگر یک پروژه چند نوع داشته باشد و برای هر کدام قالب جدا تعریف کرده باشید، موقع چاپ از شما می‌پرسد کدام را چاپ کند.</span></div>
            </div>
            <div class="sct-panel-foot"><span></span><button type="button" class="sct-btn sct-btn-primary" data-go="2">مرحله بعد: فایل Word ←</button></div>
        </section>

        <!-- Step 2 -->
        <section class="sct-card sct-panel" data-panel="2" aria-labelledby="sctP2Title" hidden>
            <div class="sct-panel-head">
                <div><h2 id="sctP2Title">فایل Word قرارداد را بارگذاری کنید</h2>
                    <p class="sct-muted">همان فایلی که الان پرینت می‌گیرید و با خودکار پر می‌کنید. نیازی به تغییر آن نیست.</p></div>
                <button type="button" class="sct-btn sct-btn-ghost sct-btn-sm" data-help-open="file">فایل من چه شرایطی باید داشته باشد؟</button>
            </div>
            <div class="sct-example" aria-label="نمونه">
                <div><span class="sct-example-tag">در فایل شما</span><p>آقای <u>..........................</u> به نشانی <u>..........................</u></p></div>
                <div class="sct-example-arrow" aria-hidden="true">←</div>
                <div><span class="sct-example-tag ok">در چاپ</span><p>آقای <b>علی رضایی</b> به نشانی <b>تهران، خیابان آزادی</b></p></div>
            </div>
            <div id="sctDrop" class="sct-drop" tabindex="0" role="button" aria-describedby="sctDropHelp">
                <div class="sct-drop-icon" aria-hidden="true">📄</div>
                <strong>فایل Word را اینجا بکشید و رها کنید</strong>
                <span class="sct-btn sct-btn-primary sct-btn-sm" aria-hidden="true">یا انتخاب فایل از کامپیوتر</span>
                <div id="sctDropHelp" class="sct-muted sct-small">فقط فایل Word با پسوند <b dir="ltr">.docx</b> و حداکثر ۵ مگابایت.</div>
                <div id="sctFileName" class="sct-file-name" aria-live="polite"></div>
            </div>
            <input type="file" id="sctFile" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden  data-help-target="ct-file"/>
            <div class="sct-tip"><span aria-hidden="true">💡</span><span>فایل PDF دارید؟ PDF قابل خواندن نیست. در Word فایل اصلی قرارداد را باز کنید و با «Save As» نوع <b>Word Document (.docx)</b> ذخیره کنید.</span></div>
            <div class="sct-panel-foot"><button type="button" class="sct-btn" data-go="1">→ مرحله قبل</button><button type="button" class="sct-btn sct-btn-primary" data-go="3" id="sctToStep3" disabled>مرحله بعد: جاهای خالی ←</button></div>
        </section>

        <!-- Step 3 -->
        <section class="sct-card sct-panel" data-panel="3" aria-labelledby="sctP3Title" hidden>
            <div class="sct-panel-head">
                <div><h2 id="sctP3Title">بگویید در هر جای خالی چه چیزی نوشته شود</h2>
                    <p class="sct-muted">سامانه بیشتر جاها را خودش تشخیص داده است. فقط موارد <b class="sct-c-mid">زرد</b> و <b class="sct-c-none">قرمز</b> را بررسی کنید.</p></div>
                <button type="button" class="sct-btn sct-btn-ghost sct-btn-sm" data-help-open="map">راهنمای این مرحله</button>
            </div>
            <div class="sct-progress-wrap">
                <div class="sct-progress" aria-hidden="true"><span id="sctProgressBar"></span></div>
                <div id="sctSummary" class="sct-small" aria-live="polite"></div>
            </div>
            <div class="sct-toolbar">
                <div class="sct-tabs" role="tablist" aria-label="فیلتر جاهای خالی">
                    <button type="button" role="tab" data-filter="todo" aria-selected="true">نیاز به بررسی <span id="sctCountTodo">۰</span></button>
                    <button type="button" role="tab" data-filter="all" aria-selected="false">همه <span id="sctCountAll">۰</span></button>
                </div>
                <button type="button" class="sct-btn sct-btn-sm" id="sctAcceptAll" data-help-target="ct-accept">✓ همه حدس‌های سامانه درست است</button>
            </div>
            <div class="sct-legend">
                <span><i class="sct-dot c-high"></i>تشخیص داده شد</span>
                <span><i class="sct-dot c-mid"></i>حدس سامانه، تأیید کنید</span>
                <span><i class="sct-dot c-none"></i>نامشخص، انتخاب کنید</span>
                <span><i class="sct-dot c-manual"></i>موقع چاپ پرسیده می‌شود</span>
                <span><i class="sct-dot c-skip"></i>خالی می‌ماند</span>
            </div>
            <div class="sct-work">
                <div class="sct-work-col">
                    <div class="sct-col-title">متن قرارداد شما <small>روی هر جای خالی بزنید</small></div>
                    <div id="sctPreview" class="sct-preview" aria-label="متن قرارداد"></div>
                </div>
                <div class="sct-work-col">
                    <div class="sct-col-title">جاهای خالی <small>هر کدام چه چیزی باشد؟</small></div>
                    <div id="sctMap" class="sct-map"></div>
                </div>
            </div>
            <details class="sct-advanced">
                <summary>برای کاربران حرفه‌ای: نوشتن برچسب مستقیم در Word</summary>
                <p class="sct-muted sct-small">اگر بخواهید، به‌جای نقطه‌چین می‌توانید برچسب را در Word بنویسید. روی هر مورد بزنید تا کپی شود. مثال: <code>{{مبلغ_قرارداد:حروف}}</code> مبلغ را به حروف می‌نویسد. برای جدول خدمات، در یک سطر جدول <code>{{#اقلام}}</code> … <code>{{/اقلام}}</code> بنویسید. هر برچسب ناشناخته موقع چاپ پرسیده می‌شود.</p>
                <input type="text" id="sctHelpSearch" class="sct-input" placeholder="جستجو، مثلاً: تلفن" />
                <div id="sctHelpGrid" class="sct-help-grid"></div>
            </details>
            <div class="sct-panel-foot"><button type="button" class="sct-btn" data-go="2">→ مرحله قبل</button><button type="button" class="sct-btn sct-btn-primary" data-go="4">مرحله بعد: امتحان و ذخیره ←</button></div>
        </section>

        <!-- Step 4 -->
        <section class="sct-card sct-panel" data-panel="4" aria-labelledby="sctP4Title" hidden>
            <div class="sct-panel-head">
                <div><h2 id="sctP4Title">ذخیره کنید و نتیجه را روی یک پروژه واقعی ببینید</h2>
                    <p class="sct-muted">بعد از ذخیره، کد یک پروژه را وارد کنید تا فایل Word قرارداد پرشده را دانلود کنید و ببینید. اگر جایی اشتباه بود، به مرحله ۳ برگردید و درستش کنید.</p></div>
            </div>
            <div class="sct-final">
                <div class="sct-final-box">
                    <span class="sct-final-num">۱</span>
                    <div><strong>ذخیره قالب</strong>
                        <div id="sctFinalSummary" class="sct-small sct-muted"></div>
                        <button type="button" class="sct-btn sct-btn-primary" id="sctSave" disabled data-help-target="ct-save">ذخیره قالب</button></div>
                </div>
                <div class="sct-final-box">
                    <span class="sct-final-num">۲</span>
                    <div><strong>امتحان روی یک پروژه</strong>
                        <div class="sct-small sct-muted">کد پروژه را از کارت پروژه بردارید (مثلاً ۵۵۱۱).</div>
                        <div class="sct-inline">
                            <input type="text" id="sctPreviewProject" class="sct-input" placeholder="کد پروژه" inputmode="numeric"  data-help-target="ct-preview-project"/>
                            <button type="button" class="sct-btn" id="sctPreviewBtn" disabled data-help-target="ct-download">دانلود فایل Word قرارداد</button>
                        </div>
                        <small id="sctPreviewHint" class="sct-muted">اول قالب را ذخیره کنید.</small></div>
                </div>
                <div class="sct-final-box">
                    <span class="sct-final-num">۳</span>
                    <div><strong>تمام! حالا روی پروژه‌ها</strong>
                        <div class="sct-small sct-muted">در صفحه مدیریت پروژه‌ها، روی کارت پروژه‌هایی که نوعشان با این قالب جور است دکمه <b>«قرارداد»</b> ظاهر می‌شود.</div>
                        <a class="sct-btn" href="ManageProject.aspx">رفتن به مدیریت پروژه‌ها</a></div>
                </div>
            </div>
            <div class="sct-panel-foot"><button type="button" class="sct-btn" data-go="3">→ مرحله قبل</button><a class="sct-btn" href="Settings.aspx#ssContracts">بازگشت به فهرست قالب‌ها</a></div>
        </section>

        <!-- Help drawer -->
        <div id="sctHelp" class="sct-help-drawer" role="dialog" aria-modal="true" aria-labelledby="sctHelpTitle" hidden>
            <div class="sct-help-backdrop" data-help-close></div>
            <aside class="sct-help-panel">
                <div class="sct-help-head"><h2 id="sctHelpTitle">راهنمای قالب قرارداد</h2><button type="button" class="sct-btn sct-btn-sm" data-help-close aria-label="بستن راهنما">✕ بستن</button></div>
                <div class="sct-help-body">
                    <section data-help="all">
                        <h3>این بخش چه کاری می‌کند؟</h3>
                        <p>قرارداد Word آتلیه را یک بار به سامانه می‌دهید. سامانه جاهای خالی قرارداد را پیدا می‌کند و از اطلاعات پروژه پر می‌کند: نام عروس و داماد، تلفن، تاریخ و مکان مراسم، خدمات، مبلغ، پیش‌پرداخت و مانده.</p>
                    </section>
                    <section data-help="file">
                        <h3>فایل Word باید چطور باشد؟</h3>
                        <ul>
                            <li>فرمت <b dir="ltr">.docx</b> باشد (Word 2007 به بعد). فایل <b dir="ltr">.doc</b> قدیمی را با Save As به docx تبدیل کنید.</li>
                            <li>جاهای خالی همان نقطه‌چین (.....) یا خط (_____) باشند. حداقل ۴ نقطه پشت سر هم.</li>
                            <li>قبل از هر نقطه‌چین عنوانش نوشته شده باشد، مثل «آقای .....» یا «تاریخ مراسم: .....». سامانه از همین عنوان می‌فهمد چه چیزی بنویسد.</li>
                            <li>PDF و عکس قابل استفاده نیست.</li>
                        </ul>
                    </section>
                    <section data-help="map">
                        <h3>رنگ‌ها یعنی چه؟</h3>
                        <ul class="sct-help-colors">
                            <li><i class="sct-dot c-high"></i><b>سبز:</b> سامانه مطمئن است. کاری لازم نیست.</li>
                            <li><i class="sct-dot c-mid"></i><b>زرد:</b> حدس سامانه است. اگر درست است «✓ درسته» را بزنید، وگرنه از فهرست چیز درست را انتخاب کنید.</li>
                            <li><i class="sct-dot c-none"></i><b>قرمز:</b> سامانه نفهمید. از فهرست انتخاب کنید.</li>
                            <li><i class="sct-dot c-manual"></i><b>بنفش، «موقع چاپ بپرس»:</b> برای چیزهایی که در سامانه ثبت نمی‌شود، مثل شغل یا مبلغ جریمه. موقع چاپ یک کادر می‌آید که پرش کنید و برای همان پروژه ذخیره می‌شود.</li>
                            <li><i class="sct-dot c-skip"></i><b>خاکستری، «خالی بماند»:</b> نقطه‌چین می‌ماند تا با خودکار پر کنید، مثل امضا.</li>
                        </ul>
                        <h3>عروس و داماد را از کجا می‌فهمد؟</h3>
                        <p>در فرم مشتری، داماد در بخش <b>آقا</b> و عروس در بخش <b>خانم</b> ثبت می‌شود. «آقای ....» یعنی بخش آقا و «خانم ....» یعنی بخش خانم. برای «تلفن ....» یا «نشانی ....» نزدیک‌ترین «آقای» یا «خانم» قبل از آن تعیین می‌کند مال کیست.</p>
                        <h3>شغل، تحصیلات و چیزهایی که در سامانه نیست</h3>
                        <p>دو راه دارید: ۱) «موقع چاپ بپرس» را انتخاب کنید. ۲) اگر از قبل گروه تگ مشتری ساخته‌اید (مثلاً «شغل داماد»)، همان تگ را از فهرست انتخاب کنید تا خودکار پر شود.</p>
                    </section>
                    <section data-help="all">
                        <h3>خروجی قرارداد چیست؟</h3>
                        <ul>
                            <li>خروجی یک فایل <b>Word</b> (<span dir="ltr">.docx</span>) قابل ویرایش است، با همان قلم و شکل قالب شما و یک جدول برای هر فاکتور پروژه.</li>
                            <li>پیش از امضا می‌توانید فایل را باز کنید و هر جا لازم است تغییر دهید؛ خود شما یا مشتری. این تغییرها در سامانه ذخیره نمی‌شود.</li>
                            <li>برای چاپ، از خود Word چاپ بگیرید. اگر PDF می‌خواهید، در Word گزینه <span dir="ltr">Save As</span> و نوع <b>PDF</b> را انتخاب کنید.</li>
                            <li>نام فایل شامل شماره قرارداد (اگر ثبت نشده باشد کد پروژه)، نام مشتری و تاریخ امروز است.</li>
                        </ul>
                    </section>
                    <section data-help="all">
                        <h3>بعد از ذخیره چه می‌شود؟</h3>
                        <p>روی کارت پروژه‌هایی که نوعشان با قالب جور است دکمه «قرارداد» می‌آید و با آن «دانلود فایل Word قرارداد» را می‌زنید. اگر قالبی نباشد، دکمه هم نمی‌آید. هر بار قالب را عوض کنید نسخه جدید ساخته می‌شود و قراردادهای قبلاً ساخته‌شده دست نمی‌خورند.</p>
                    </section>
                </div>
            </aside>
        </div>
    </main>
</asp:Content>
<asp:Content ID="ContractEditorScripts" ContentPlaceHolderID="End" runat="server">
    <script src="<%= ResolveUrl("~/assets/js/components/studio-contract-print.js") %>?v=<%=Constants.Version%>"></script>
    <script src="<%= ResolveUrl("~/assets/js/studio-v3/contract-template-editor-v1.js") %>?v=<%=Constants.Version%>"></script>
</asp:Content>
