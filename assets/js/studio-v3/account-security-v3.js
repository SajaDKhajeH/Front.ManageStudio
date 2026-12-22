/*
 * Account security (AUTH 2) on PersonnelProfile.aspx: the signed-in user's own two-factor settings.
 * Needs two-factor-ui-v3.js and the master page's ajaxGet/ajaxPost.
 */
(function (w, d) {
    'use strict';

    var root = d.getElementById('accountSecurity');
    var ui = w.StudioTwoFactorUi;
    // On somebody else's profile (or a chosen one) the card would read as theirs.
    if (!root || !ui || new URLSearchParams(location.search).has('id')) return;

    var body = root.querySelector('[data-tf-body]');
    var panel = d.getElementById('securityPanel');
    var SVG = 'http://www.w3.org/2000/svg';

    function icon(path, className) {
        var svg = d.createElementNS(SVG, 'svg');
        var attributes = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7',
            'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
        Object.keys(attributes).forEach(function (name) { svg.setAttribute(name, attributes[name]); });
        var shape = d.createElementNS(SVG, 'path');
        shape.setAttribute('d', path);
        shape.setAttribute('pathLength', '1');
        svg.append(shape);
        if (className) svg.setAttribute('class', className);
        return svg;
    }

    var SHIELD = 'M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z';

    /** «رمز عبور ← اسکن ← کدهای پشتیبان» above the form of the running setup. */
    function steps(current) {
        var list = ui.el('ol', 'tfe-progress');
        ['تأیید رمز عبور', 'اسکن کد QR', 'کدهای پشتیبان'].forEach(function (text, index) {
            var item = ui.el('li', index < current ? 'is-done' : index === current ? 'is-current' : '', text);
            if (index === current) item.setAttribute('aria-current', 'step');
            list.append(item);
        });
        return list;
    }

    /** The invitation shown while an Admin has not set it up yet. */
    function enrollment(daysLeft, start) {
        var box = ui.el('div', 'tfe' + (daysLeft <= 3 ? ' is-urgent' : ''));

        var art = ui.el('div', 'tfe-art');
        var shield = icon(SHIELD, 'tfe-shield');
        var lock = d.createElementNS(SVG, 'path');
        lock.setAttribute('d', 'M9 11.5h6V16H9zM10 11.5V10a2 2 0 0 1 4 0v1.5');
        shield.append(lock);
        art.append(ui.el('span', 'tfe-wave'), ui.el('span', 'tfe-wave'), shield);

        var content = ui.el('div', 'tfe-content');
        content.append(
            ui.el('span', 'tfe-days', daysLeft > 0
                ? daysLeft.toLocaleString('fa-IR') + ' روز فرصت باقی‌مانده'
                : 'مهلت تمام شده؛ در ورود بعدی الزامی است'),
            ui.el('h3', 'tfe-title', 'ورود دومرحله‌ای را فعال کنید'),
            ui.el('p', 'tfe-lead', 'برای حساب مدیر الزامی است. با فعال‌سازی، حتی اگر رمز عبور شما لو برود، کسی بدون گوشی‌تان وارد نمی‌شود.'));

        var list = ui.el('ol', 'tfe-steps');
        [['برنامهٔ تأیید هویت', 'Google Authenticator یا مشابه آن را روی گوشی نصب کنید.'],
            ['اسکن کد QR', 'کد را اسکن کنید و عدد ۶ رقمی را وارد کنید.'],
            ['کدهای پشتیبان', 'کدها را برای روزی که گوشی در دسترس نیست نگه دارید.']
        ].forEach(function (step) {
            var item = ui.el('li');
            item.append(ui.el('strong', '', step[0]), ui.el('span', '', step[1]));
            list.append(item);
        });

        var button = ui.button('فعال‌سازی ورود دومرحله‌ای', 'tf-primary tfe-start', start);
        var actions = ui.el('div', 'tfe-actions');
        actions.append(button, ui.el('span', 'tfe-hint', 'حدود ۲ دقیقه · ابتدا رمز عبور فعلی پرسیده می‌شود'));
        content.append(list, actions);
        box.append(art, content);
        return box;
    }

    /** A dot on the tab and the menu item until it is set up (two-factor-enroll-v3.css). */
    function flag(pending) {
        if (panel) panel.classList.toggle('needs-2fa', pending);
        var tab = d.getElementById('tab-security');
        if (tab) tab.classList.toggle('needs-2fa', pending);
    }

    function call(request) {
        return new Promise(function (resolve) {
            request(resolve, function (err) {
                var json = err && err.responseJSON;
                resolve({ success: false, message: (json && (json.message || json.title)) || 'ارتباط با سرور برقرار نشد.' });
            });
        });
    }

    function get(route) { return call(function (ok, fail) { w.ajaxGet(route, ok, fail); }); }
    function post(route, data) { return call(function (ok, fail) { w.ajaxPost(route, data, ok, fail); }); }

    function load() {
        get('/TwoFactor/Status').then(function (result) {
            // Silent when the feature is off or the API is older.
            if (!result.success || !result.data || !result.data.available) return;
            root.hidden = false;
            overview(result.data);
            root.dataset.enroll = result.data.mandatory && !result.data.enabled ? 'pending' : 'no';
        });
    }

    function overview(status) {
        var pending = status.mandatory && !status.enabled;
        flag(pending);
        if (pending) {
            body.replaceChildren(enrollment(status.graceDaysLeft, function () { prove('راه‌اندازی', false, begin, 0); }));
            return;
        }

        var nodes = [ui.el('p', 'tf-text tf-strong', status.enabled ? 'ورود دومرحله‌ای فعال است.' : 'ورود دومرحله‌ای فعال نیست.')];
        var actions = ui.el('div', 'tf-actions');

        if (status.enabled) {
            nodes.push(ui.el('p', 'tf-text', 'کدهای پشتیبان باقی‌مانده: ' + status.recoveryCodesLeft.toLocaleString('fa-IR')));
            actions.append(
                ui.button('کدهای پشتیبان جدید', '', function () { prove('کدهای پشتیبان جدید', true, regenerate); }),
                ui.button('انتقال به گوشی جدید', '', function () { prove('انتقال به گوشی جدید', true, begin); }));
            if (!status.mandatory)
                actions.append(ui.button('غیرفعال‌سازی', 'tf-danger', function () { prove('غیرفعال‌سازی', true, disable); }));
        } else {
            actions.append(ui.button('راه‌اندازی', 'tf-primary', function () { prove('راه‌اندازی', false, begin); }));
        }

        nodes.push(actions);
        body.replaceChildren.apply(body, nodes);
    }

    /** Asks for the password (and a code) before a change; run(values) returns a promise of the API result. */
    function prove(title, needsCode, run, step) {
        var password = ui.input('tf-password', 'رمز عبور فعلی', { type: 'password', autocomplete: 'current-password' });
        var code = needsCode
            ? ui.input('tf-proof-code', 'کد برنامه یا کد پشتیبان', { type: 'text', autocomplete: 'one-time-code', maxlength: '14', dir: 'ltr' })
            : null;
        var error = ui.message();
        var submit = ui.button('ادامه', 'tf-primary');
        submit.type = 'submit';
        var actions = ui.el('div', 'tf-actions');
        actions.append(submit, ui.button('انصراف', '', load));

        var form = ui.el('form', 'tf-body');
        if (step !== undefined) form.append(steps(step));
        form.append(ui.el('p', 'tf-text tf-strong', title), password.wrap);
        if (code) form.append(code.wrap);
        form.append(error, actions);
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submit.disabled) return;
            if (!password.box.value || (code && !code.box.value.trim())) {
                error.textContent = 'همهٔ فیلدها را پر کنید.';
                return;
            }
            submit.disabled = true;
            error.textContent = '';
            run({ password: password.box.value, code: code ? code.box.value : null }).then(function (result) {
                submit.disabled = false;
                if (result && !result.success) error.textContent = result.message;
            });
        });
        body.replaceChildren(form);
        password.box.focus();
    }

    function showCodes(codes, done) { ui.recoveryCodes(body, codes, done || load); }

    /** A short celebration after the first activation. */
    function activated() {
        flag(false);
        var box = ui.el('div', 'tfe-done');
        box.setAttribute('role', 'status');
        var check = icon('M5 12.5l4.5 4.5L19 7.5', 'tfe-check');
        var next = ui.button('مشاهدهٔ تنظیمات', 'tf-primary', load);
        var badge = ui.el('div', 'tfe-badge');
        badge.append(check);
        box.append(badge, ui.el('h3', 'tfe-title', 'حساب شما امن‌تر شد'),
            ui.el('p', 'tfe-lead', 'از این پس هنگام ورود، کد برنامهٔ تأیید هویت هم پرسیده می‌شود.'), next);
        body.replaceChildren(box);
        next.focus();
    }

    function begin(values) {
        return post('/TwoFactor/Setup', values).then(function (result) {
            if (!result.success) return result;
            var first = root.dataset.enroll === 'pending';
            ui.setup(body, result.data, function (code) {
                return post('/TwoFactor/Confirm', { code: code }).then(function (confirmed) {
                    if (!confirmed.success) return confirmed.message;
                    w.toastr.success('ورود دومرحله‌ای فعال شد');
                    showCodes(confirmed.data, first ? activated : load);
                    if (first) {
                        flag(false);
                        body.prepend(steps(2));
                    }
                    return null;
                });
            });
            if (first) body.prepend(steps(1));
            body.append(ui.button('انصراف', '', load));
            return null;
        });
    }

    function regenerate(values) {
        return post('/TwoFactor/RegenerateRecoveryCodes', values).then(function (result) {
            if (!result.success) return result;
            showCodes(result.data);
            return null;
        });
    }

    function disable(values) {
        return post('/TwoFactor/Disable', values).then(function (result) {
            if (!result.success) return result;
            w.toastr.success('ورود دومرحله‌ای غیرفعال شد');
            load();
            return null;
        });
    }

    load();
})(window, document);
