/*
 * Choosing a new password on Login.aspx (AUTH 3): the live rules shared with password recovery, and the step shown when
 * a password someone else chose has to be replaced at sign-in.
 * Needs two-factor-ui-v3.js (the element helpers). The API has the last word on every rule, including the list of common
 * passwords, which is not repeated here.
 */
(function (w, d) {
    'use strict';

    var ui = w.StudioTwoFactorUi;
    var MIN = 8;
    var MAX = 64;

    /**
     * Draws the rules into <list> and keeps them ticked while the two boxes are typed in.
     * Returns { error(): the first unmet rule or null, update() }.
     */
    function rules(list, input, confirm, username) {
        var checks = [
            { text: 'بین ۸ تا ۶۴ نویسه', ok: function (v) { return v.length >= MIN && v.length <= MAX; } },
            { text: 'یک نویسهٔ تکراری نباشد', ok: function (v) { return v.length > 1 && v.split(v.charAt(0)).join('') !== ''; } }
        ];
        if (username) {
            checks.push({
                text: 'با نام کاربری یکسان نباشد',
                ok: function (v) { return v !== '' && v.trim().toLowerCase() !== username.trim().toLowerCase(); }
            });
        }
        checks.push({ text: 'تکرار رمز یکسان باشد', ok: function (v) { return v !== '' && v === confirm.value; } });

        var items = checks.map(function (check) { return ui.el('li', 'ap-rule', check.text); });
        list.replaceChildren.apply(list, items);

        function update() {
            var first = null;
            checks.forEach(function (check, i) {
                var met = check.ok(input.value);
                items[i].classList.toggle('is-met', met);
                items[i].setAttribute('aria-label', check.text + (met ? '، برقرار است' : '، برقرار نیست'));
                if (!met && !first) first = check.text;
            });
            return first;
        }

        input.addEventListener('input', update);
        confirm.addEventListener('input', update);
        update();
        return { update: update, error: update };
    }

    function passwordField(id, label) {
        var wrap = ui.el('div', 'tf-field');
        var caption = ui.el('label', '', label);
        var box = ui.el('input', 'form-control');
        caption.htmlFor = id;
        box.id = id;
        box.type = 'password';
        box.autocomplete = 'new-password';
        box.maxLength = MAX;
        wrap.append(caption, box);
        return { wrap: wrap, box: box };
    }

    var close = null;

    /**
     * @param {object} options { form, panel, username, submit(newPassword) — returns a promise, settled either way }
     * The caller ends the step with done() when the API accepted the password.
     */
    function start(options) {
        var form = options.form, panel = options.panel;
        var first = passwordField('ap-new', 'رمز عبور جدید');
        var second = passwordField('ap-confirm', 'تکرار رمز عبور جدید');
        var list = ui.el('ul', 'ap-rules');
        var error = ui.message();
        var submit = ui.button('ذخیره و ورود', 'tf-primary', send);
        var back = ui.button('بازگشت به ورود', 'tf-link', cancel);
        var body = ui.el('div', 'tf-body');
        var check;

        body.append(
            ui.el('p', 'tf-text', 'رمز عبور شما باید تغییر کند. برای ادامه رمز دلخواه خودتان را بگذارید.'),
            first.wrap, second.wrap, list, error, submit);
        panel.replaceChildren(ui.el('h3', 'tf-title', 'تغییر رمز عبور'), body, back);
        check = rules(list, first.box, second.box, options.username);
        form.hidden = true;
        panel.hidden = false;
        first.box.focus();

        close = function () {
            close = null;
            panel.hidden = true;
            panel.replaceChildren();
            form.hidden = false;
        };

        function cancel() {
            close();
            var password = d.getElementById('password');
            password.value = '';
            password.focus();
        }

        function send() {
            if (submit.disabled) return;
            var unmet = check.error();
            error.textContent = unmet ? 'این مورد برقرار نیست: ' + unmet : '';
            if (unmet) return;
            submit.disabled = true;
            options.submit(first.box.value).then(function () { submit.disabled = false; });
        }

        [first.box, second.box].forEach(function (box) {
            box.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { e.preventDefault(); send(); }
            });
        });
    }

    w.StudioPasswordStep = {
        rules: rules,
        start: start,
        done: function () { if (close) close(); }
    };
})(window, document);
