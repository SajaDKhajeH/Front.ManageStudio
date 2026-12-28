/* GettingStarted.aspx: the first setup of a studio (administrator only).
   GET /Onboarding/Status says which steps the studio's data shows as done; the texts and links live here, by step key. */
(function (w) {
    'use strict';
    const root = document.getElementById('gettingStartedApp');
    if (!root) return;
    const byId = function (id) { return document.getElementById(id); };
    const fa = function (n) { return convertEnglishToPersianNumbers(String(n)); };

    /* quick = type of StudioQuickAdd (quick-add-v1.js); without that script the step only has its link. */
    const STEPS = {
        'location': {
            icon: 'grid', title: 'لوکیشن (شعبه)', quick: 'location', href: 'BasicData.aspx?type=60', go: 'رفتن به لوکیشن‌ها',
            text: 'محل عکاسی شما. اگر یک شعبه دارید، همان یکی را ثبت کنید؛ سالن‌ها زیر لوکیشن قرار می‌گیرند.'
        },
        'hall': {
            icon: 'camera', title: 'سالن', quick: 'hall', href: 'BasicData.aspx?type=65', go: 'رفتن به سالن‌ها',
            text: 'تقویم نوبت‌دهی بر اساس سالن کار می‌کند و تا سالنی ثبت نشود، نوبتی از آن ثبت نمی‌شود. هر تایم پروژه هم سالن می‌خواهد.'
        },
        'cash-bank': {
            icon: 'wallet', title: 'صندوق و بانک', quick: 'fundBank', href: 'BasicData.aspx?type=70', go: 'رفتن به صندوق و بانک',
            text: 'هر پرداخت باید به یک صندوق یا حساب بانکی برود. دست‌کم یک صندوق نقدی یا حساب کارت‌خوان را ثبت کنید.'
        },
        'products': {
            icon: 'box', title: 'محصولات و خدمات با قیمت فروش', href: 'Products.aspx', go: 'رفتن به محصولات', help: 'Products.aspx?help=add',
            text: 'ردیف‌های فاکتور از این فهرست انتخاب می‌شوند. گروه‌ها آماده‌اند؛ محصولات و خدمات پرفروش خود را با قیمت فروش وارد کنید.'
        },
        'personnel': {
            icon: 'users', title: 'پرسنل', href: 'Personnel.aspx', go: 'رفتن به پرسنل', help: 'Personnel.aspx?help=add',
            text: 'منشی، عکاس، طراح و تدوینگر را با نقش خودشان اضافه کنید تا در تیم پروژه انتخاب شوند. برای ثبت فیلم در پروژه، تدوینگر لازم است.'
        },
        'shifts': {
            icon: 'clock', title: 'شیفت و ساعت کاری سالن', href: 'BasicData.aspx?type=65', go: 'رفتن به سالن‌ها', help: 'BasicData.aspx?help=hall-calendar',
            text: 'در ردیف هر سالن، دکمهٔ «تایم» را بزنید و شیفت‌های ماه را مشخص کنید تا نوبت خارج از ساعت کاری ثبت نشود.'
        },
        'project-types': {
            icon: 'image', title: 'نوع‌های پروژه', href: 'BasicData.aspx?type=80', go: 'بازبینی نوع‌ها', help: 'BasicData.aspx?help=types',
            text: 'چند نوع رایج از قبل ساخته شده است. نوع‌هایی را که ندارید غیرفعال کنید و خدمات خودتان را اضافه کنید.'
        },
        'finance': {
            icon: 'percent', title: 'بیعانه، مالیات و پیش‌فرض‌های پرداخت', href: 'Settings.aspx#ssFinancial', go: 'رفتن به تنظیمات', help: 'Settings.aspx?help=finance',
            text: 'مبلغ پیشنهادی بیعانه، مالیات فاکتور و مدت پیش‌فرض نوبت را ببینید و یک بار ذخیره کنید.'
        },
        'contract-template': {
            icon: 'file', title: 'قالب قرارداد', href: 'Settings.aspx#ssContracts', go: 'رفتن به قالب‌ها', help: 'Settings.aspx?help=contracts',
            text: 'فایل Word قرارداد خود را بدهید تا قرارداد هر پروژه با اطلاعات مشتری پر و چاپ شود.'
        },
        'invoice-template': {
            icon: 'receipt', title: 'قالب فاکتور', href: 'InvoiceTemplateEditor.aspx', go: 'رفتن به قالب فاکتور', help: 'Settings.aspx?help=invoice-template',
            text: 'اگر طرح چاپی خودتان را دارید، تصویرش را بگذارید. بدون آن، فاکتور با طرح آمادهٔ سامانه چاپ می‌شود.'
        },
        'sms': {
            icon: 'message', title: 'پیامک',
            text: 'برای ارسال پیامک نوبت، پرداخت و یادآوری، سرویس پیامک باید برای مجموعهٔ شما راه‌اندازی شود. برای فعال‌سازی با پشتیبانی تماس بگیرید.'
        }
    };
    const state = { seq: 0 };

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }
    function icon(name) {
        const node = el('span', 'st-i st-i-' + name);
        node.setAttribute('aria-hidden', 'true');
        return node;
    }
    function link(cls, text, href) { const a = el('a', cls, text); a.href = href; return a; }

    function show(section) {
        byId('gsLoading').hidden = section !== 'loading';
        byId('gsError').hidden = section !== 'error';
        ['gsProgress', 'gsEssential', 'gsOptional'].forEach(function (id) { byId(id).hidden = section !== 'steps'; });
    }

    function stepRow(step) {
        const info = STEPS[step.key];
        const li = el('li', 'st-step' + (step.done ? ' is-done' : ''));
        const tile = el('span', 'st-tile');
        tile.setAttribute('aria-hidden', 'true');
        tile.appendChild(icon(step.done ? 'check' : info.icon));

        const body = el('div', 'st-step-body');
        const head = el('div', 'st-step-title');
        head.appendChild(el('h3', '', info.title));
        const chip = step.done
            ? 'انجام شد' + (step.count > 0 ? ' · ' + fa(step.count) + ' مورد' : '')
            : (step.essential ? 'لازم است' : 'انجام نشده');
        head.appendChild(el('span', 'st-chip ' + (step.done ? 'is-success' : step.essential ? 'is-warning' : 'is-neutral'), chip));
        body.append(head, el('p', '', info.text));
        li.append(tile, body);

        const actions = el('div', 'st-step-actions');
        const quick = info.quick && !step.done && w.StudioQuickAdd;
        if (quick) {
            const add = el('button', 'st-btn is-primary', 'ثبت سریع');
            add.type = 'button';
            add.dataset.quick = info.quick;
            add.setAttribute('aria-label', 'ثبت سریع ' + info.title);
            actions.appendChild(add);
        }
        if (info.href) actions.appendChild(link('st-btn' + (step.done || quick ? '' : step.essential ? ' is-primary' : ' is-soft'), info.go, info.href));
        if (info.help) {
            const help = link('st-link', 'راهنما', info.help);
            help.setAttribute('aria-label', 'راهنمای ' + info.title);
            actions.appendChild(help);
        }
        if (actions.childNodes.length) li.appendChild(actions);
        return li;
    }

    function render(data) {
        const known = data.steps.filter(function (s) { return STEPS[s.key]; });
        const essential = known.filter(function (s) { return s.essential; });
        const done = essential.filter(function (s) { return s.done; }).length;
        byId('gsEssentialList').replaceChildren.apply(byId('gsEssentialList'), essential.map(stepRow));
        byId('gsOptionalList').replaceChildren.apply(byId('gsOptionalList'), known.filter(function (s) { return !s.essential; }).map(stepRow));
        byId('gsProgressTitle').textContent = data.ready
            ? 'موارد ضروری کامل است'
            : fa(done) + ' از ' + fa(essential.length) + ' مورد ضروری انجام شده';
        byId('gsProgressText').textContent = data.ready
            ? 'مجموعهٔ شما آمادهٔ کار است. این صفحه از منو همیشه در دسترس است.'
            : data.autoOpen
                ? 'تا کامل شدن موارد ضروری، این صفحه بعد از ورود شما باز می‌شود.'
                : 'این صفحه خودکار باز نمی‌شود و از منو در دسترس است.';
        byId('gsBar').max = essential.length;
        byId('gsBar').value = done;
        byId('gsStop').hidden = !data.autoOpen;
        byId('gsSkip').textContent = data.ready ? 'رفتن به داشبورد' : 'فعلاً رد شو';
        byId('gsSkip').classList.toggle('is-primary', data.ready);
        show('steps');
    }

    function fail(message) {
        byId('gsErrorText').textContent = message || 'وضعیت مجموعه دریافت نشد.';
        show('error');
    }

    /* quiet: the steps stay on screen while they are read again after a save */
    function load(quiet) {
        const seq = ++state.seq;
        if (!quiet) show('loading');
        ajaxGet('/Onboarding/Status', function (res) {
            if (seq !== state.seq) return;
            if (!res || !res.success) { fail(res && res.message); return; }
            render(res.data);
        }, function () { if (seq === state.seq && !quiet) fail(); });
    }

    root.addEventListener('click', function (event) {
        const add = event.target.closest('[data-quick]');
        if (add) w.StudioQuickAdd.open(add.dataset.quick); // the saved item arrives as «studio:quick-add»
    });
    document.addEventListener('studio:quick-add', function () { load(true); });
    byId('gsRetry').addEventListener('click', function () { load(); });
    byId('gsStop').addEventListener('click', function () {
        const button = this;
        button.disabled = true;
        ajaxPost('/Onboarding/StopAutoOpen', {}, function (res) {
            button.disabled = false;
            if (!res.success) { toastr.error(res.message); return; }
            toastr.success('این صفحه دیگر خودکار باز نمی‌شود.');
            load(true);
        }, function () { button.disabled = false; });
    });
    /* back from another page: the browser may show the old copy of this one */
    w.addEventListener('pageshow', function (event) { if (event.persisted) load(true); });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { load(); }); else load();
})(window);
