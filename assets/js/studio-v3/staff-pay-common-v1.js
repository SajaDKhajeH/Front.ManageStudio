/* Shared by StaffPay.aspx and StaffPayRates.aspx: texts of the pay rules, money fields and the small dialog.
   Numbers of the enums are those of Studio.Domain/Enums/StaffPayEnums.cs. */
(function (w) {
    'use strict';
    if (w.StudioPay) return;
    const WORK = { TIME: 1, APPOINTMENT: 2, PHOTO: 3, ALBUM: 4, VIDEO: 5 };
    const METHOD = { NONE: 0, UNIT: 1, PERCENT: 2, SAME: 3 };
    const UNIT = { JOB: 1, PHOTO: 2, SHEET: 3, MINUTE: 4 };
    const EARN = { DONE: 1, STATUS: 2, PAID: 3, DEPOSIT: 4 };
    const WORK_TITLE = { 1: 'حضور در تایم پروژه', 2: 'ثبت نوبت', 3: 'آماده‌سازی عکس', 4: 'طراحی آلبوم', 5: 'تدوین فیلم' };
    const JOB_NAME = { 1: 'تایم', 2: 'نوبت', 3: 'کار عکس', 4: 'آلبوم', 5: 'فیلم' };
    const BASE_TITLE = { 1: 'فاکتور بعد از تخفیف، بدون مالیات', 2: 'فاکتور قبل از تخفیف، بدون مالیات', 3: 'فاکتور بعد از تخفیف، با مالیات', 4: 'فاکتور قبل از تخفیف، با مالیات' };

    const fa = function (v) { return convertEnglishToPersianNumbers(String(v == null ? '' : v)); };
    const number = function (v) { return fa(Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 3 })); };
    const latin = function (v) { return convertPersianToEnglishNumbers(String(v || '')).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); };
    /* '۱٬۲۰۰٫۵' → 1200.5; null when it is not a number */
    function parse(v) {
        const text = latin(v).replace(/[,٬،\s]/g, '').replace('٫', '.');
        return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null;
    }

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }
    function add(node) {
        for (let i = 1; i < arguments.length; i++) if (arguments[i]) node.append(arguments[i]);
        return node;
    }
    function icon(name) {
        const node = el('span', 'st-i st-i-' + name);
        node.setAttribute('aria-hidden', 'true');
        return node;
    }
    function button(cls, text, action, data) {
        const node = el('button', cls, text);
        node.type = 'button';
        if (action) node.dataset.action = action;
        Object.keys(data || {}).forEach(function (k) { node.dataset[k] = data[k]; });
        return node;
    }
    function link(cls, text, href) { const a = el('a', cls, text); a.href = href; return a; }
    function chip(text, tone) { return el('span', 'st-chip' + (tone ? ' is-' + tone : ''), text); }

    let ids = 0;
    function field(label, control, hint) {
        const box = el('div', 'st-field'), l = el('label', '', label);
        control.id = control.id || 'stPayField' + (++ids);
        l.htmlFor = control.id;
        add(box, l, control);
        if (hint) {
            const h = el('small', 'st-pay-hint', hint);
            h.id = control.id + 'Hint';
            control.setAttribute('aria-describedby', h.id);
            box.append(h);
        }
        return box;
    }
    function select(options, value) {
        const node = el('select', 'form-select');
        options.forEach(function (o) { node.append(new Option(o.title, o.id)); });
        if (value != null) node.value = String(value);
        return node;
    }
    /* A number typed with either digits, shown with separators. */
    function numberInput(value, placeholder) {
        const node = el('input', 'form-control');
        node.type = 'text'; node.inputMode = 'decimal'; node.autocomplete = 'off'; node.dir = 'ltr';
        if (placeholder) node.placeholder = placeholder;
        if (value) node.value = number(value);
        node.addEventListener('blur', function () { const n = parse(node.value); if (n != null) node.value = number(n); });
        return node;
    }

    function unitName(work, unit) {
        return unit === UNIT.PHOTO ? 'عکس انتخاب‌شده' : unit === UNIT.SHEET ? 'شیت آلبوم' : unit === UNIT.MINUTE ? 'دقیقه فیلم' : JOB_NAME[work];
    }
    function earnTitle(when, work, statusTitle) {
        if (when === EARN.STATUS) return 'وقتی پروژه به «' + (statusTitle || 'وضعیت انتخابی') + '» برسد';
        if (when === EARN.PAID) return 'وقتی فاکتورهای پروژه کامل تسویه شود';
        if (when === EARN.DEPOSIT) return 'وقتی بیعانهٔ نوبت پرداخت شود (نوبت بدون بیعانه: همان روز ثبت)';
        return work === WORK.TIME ? 'فردای روز اجرا' : work === WORK.APPOINTMENT ? 'فردای روز نوبت' : 'وقتی کار «انجام شد» بخورد یا به مرحلهٔ پایان برسد';
    }
    /* names: { currency, status(id), clip(id) } → { main, details[] } */
    function describe(rule, work, names) {
        if (rule.method === METHOD.NONE) return { main: 'کارمزد ندارد', details: [] };
        if (rule.method === METHOD.SAME) return { main: 'استثنا تمام شده؛ مثل نرخ عمومی', details: [] };
        const details = [];
        let main;
        if (rule.method === METHOD.PERCENT) {
            main = number(rule.rate) + '٪ از پرداخت مشتری';
            rule.tiers.forEach(function (t) { details.push('بیشتر از ' + number(t.above) + ' ' + names.currency + ' در ماه: ' + number(t.rate) + '٪'); });
            details.push('مبنا: ' + BASE_TITLE[rule.percentBase]);
        } else {
            const unit = unitName(work, rule.unit);
            main = 'هر ' + unit + ' ' + number(rule.rate) + ' ' + names.currency;
            rule.tiers.forEach(function (t) { details.push('بیشتر از ' + number(t.above) + ' ' + unit + ' در ماه: هر کدام ' + number(t.rate) + ' ' + names.currency); });
            rule.clipAmounts.forEach(function (c) { details.push(names.clip(c.clipTypeId) + ': ' + number(c.amount) + ' ' + names.currency + ' برای کل فیلم'); });
            details.push('قطعی می‌شود: ' + earnTitle(rule.earnWhen, work, names.status(rule.projectStatusId)));
        }
        return { main: main, details: details };
    }
    /* The amount of `quantity` with tiers: each rate only on its own part. Same as PayRules.Split on the server. */
    function split(rate, tiers, quantity) {
        const steps = [{ above: 0, rate: rate }].concat(tiers);
        return steps.map(function (s, i) {
            const end = i + 1 < steps.length ? steps[i + 1].above : Infinity;
            return { quantity: Math.max(0, Math.min(quantity, end) - s.above), rate: s.rate };
        }).filter(function (s) { return s.quantity > 0; });
    }

    /* One question in a dialog. submit() returns { url, data } or throws a text for the person. */
    function dialog(root, options) {
        const box = el('dialog', 'st-quick st-pay-dialog'), form = el('form'), head = el('h2', '', options.title);
        const error = el('p', 'st-quick-error'), foot = el('div', 'st-quick-foot');
        const ok = el('button', 'st-quick-btn is-primary', options.submitText || 'ذخیره'), cancel = button('st-quick-btn', 'انصراف');
        head.id = 'stPayDialogTitle';
        box.dir = 'rtl';
        box.setAttribute('aria-labelledby', head.id);
        ok.type = 'submit';
        error.hidden = true;
        error.setAttribute('role', 'alert');
        form.noValidate = true;
        add(foot, ok, cancel);
        add(form, head, options.intro ? el('p', 'st-pay-hint', options.intro) : null);
        options.body.forEach(function (n) { form.append(n); });
        add(form, error, foot);
        box.append(form);
        if (options.help) box.dataset.helpTarget = options.help;
        let busy = false;
        function fail(text) { busy = false; ok.disabled = cancel.disabled = false; error.textContent = text; error.hidden = false; error.scrollIntoView({ block: 'nearest' }); }
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (busy) return;
            let request;
            try { request = options.submit(); } catch (e) {
                if (typeof e !== 'string') throw e;
                fail(e);
                return;
            }
            busy = true;
            ok.disabled = cancel.disabled = true;
            error.hidden = true;
            post(request.url, request.data, function (message) { box.close(); toastr.success(message || options.doneText || 'ذخیره شد'); options.done(); }, fail);
        });
        cancel.addEventListener('click', function () { box.close(); });
        box.addEventListener('cancel', function (e) { if (busy) e.preventDefault(); });
        box.addEventListener('close', function () { box.remove(); });
        root.append(box);
        box.showModal();
        return box;
    }
    function errorText(err) { return (w.getApiErrorMessage && w.getApiErrorMessage(err)) || 'ارتباط با سرور برقرار نشد؛ دوباره تلاش کنید.'; }
    function post(url, data, done, fail) {
        ajaxPost(url, data, function (res) {
            if (res && res.success) done(res.message); else fail((res && res.message) || 'ذخیره نشد؛ دوباره تلاش کنید.');
        }, function (err) { fail(errorText(err)); });
    }

    /* «راهنما» beside a heading opens the page's tutorial at that section. */
    document.addEventListener('click', function (event) {
        const b = event.target.closest('[data-pay-help]');
        if (b && w.StudioHelp && typeof w.StudioHelp.open === 'function') w.StudioHelp.open(b.dataset.payHelp, b);
    });

    w.StudioPay = {
        WORK: WORK, METHOD: METHOD, UNIT: UNIT, EARN: EARN, WORK_TITLE: WORK_TITLE, BASE_TITLE: BASE_TITLE, fa: fa, number: number, latin: latin, parse: parse, el: el, add: add, icon: icon,
        button: button, link: link, chip: chip, field: field, select: select, numberInput: numberInput, unitName: unitName, earnTitle: earnTitle, describe: describe, split: split,
        dialog: dialog, post: post, errorText: errorText
    };
})(window);
