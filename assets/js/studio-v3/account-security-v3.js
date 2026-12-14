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
        });
    }

    function overview(status) {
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
            if (status.mandatory) {
                nodes.push(ui.el('p', 'tf-message', status.graceDaysLeft > 0
                    ? 'برای حساب مدیر الزامی است. ' + status.graceDaysLeft.toLocaleString('fa-IR') + ' روز فرصت دارید.'
                    : 'برای حساب مدیر الزامی است. در ورود بعدی باید آن را راه‌اندازی کنید.'));
            }
            actions.append(ui.button('راه‌اندازی', 'tf-primary', function () { prove('راه‌اندازی', false, begin); }));
        }

        nodes.push(actions);
        body.replaceChildren.apply(body, nodes);
    }

    /** Asks for the password (and a code) before a change; run(values) returns a promise of the API result. */
    function prove(title, needsCode, run) {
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

    function showCodes(codes) { ui.recoveryCodes(body, codes, load); }

    function begin(values) {
        return post('/TwoFactor/Setup', values).then(function (result) {
            if (!result.success) return result;
            ui.setup(body, result.data, function (code) {
                return post('/TwoFactor/Confirm', { code: code }).then(function (confirmed) {
                    if (!confirmed.success) return confirmed.message;
                    w.toastr.success('ورود دومرحله‌ای فعال شد');
                    showCodes(confirmed.data);
                    return null;
                });
            });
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
