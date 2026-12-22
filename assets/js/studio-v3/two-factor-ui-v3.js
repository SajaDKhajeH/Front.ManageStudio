/*
 * Two-factor (AUTH 2): the pieces shared by the sign-in card and the account security section.
 * DOM is built with createElement/textContent only.
 */
(function (w, d) {
    'use strict';

    function el(tag, className, text) {
        var node = d.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function button(text, className, onClick) {
        var node = el('button', 'tf-btn ' + (className || ''), text);
        node.type = 'button';
        if (onClick) node.addEventListener('click', onClick);
        return node;
    }

    function input(id, label, attributes) {
        var wrap = el('div', 'tf-field');
        var caption = el('label', '', label);
        var box = el('input', 'form-control');
        caption.htmlFor = id;
        box.id = id;
        Object.keys(attributes || {}).forEach(function (name) { box.setAttribute(name, attributes[name]); });
        wrap.append(caption, box);
        return { wrap: wrap, box: box };
    }

    function message() {
        var node = el('div', 'tf-message');
        node.setAttribute('role', 'alert');
        node.setAttribute('aria-live', 'polite');
        return node;
    }

    function codeField(id) {
        return input(id, 'کد ۶ رقمی برنامه', {
            type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', dir: 'ltr'
        });
    }

    /** Persian and Arabic digits to Latin ones, for the length check only; the server accepts either. */
    function digits(value) {
        return String(value || '').replace(/[۰-۹٠-٩]/g, function (c) {
            var code = c.charCodeAt(0);
            return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
        }).replace(/\s/g, '');
    }

    /**
     * QR, text key and the first code.
     * submit(code) returns a promise of an error text, or of null on success.
     */
    function setup(container, data, submit) {
        var intro = el('p', 'tf-text', 'این کد را با برنامهٔ تأیید هویت (مثل Google Authenticator) اسکن کنید، سپس کد ۶ رقمی را وارد کنید.');
        var image = el('img', 'tf-qr');
        image.src = data.qrImage;
        image.alt = 'کد QR برای برنامهٔ تأیید هویت';

        var keyLabel = el('p', 'tf-text', 'اگر اسکن ممکن نیست، این کلید را دستی وارد کنید:');
        var key = el('code', 'tf-key', String(data.secretKey).replace(/(.{4})/g, '$1 ').trim());

        var field = codeField('tf-setup-code');
        var error = message();
        var confirm = button('تأیید و فعال‌سازی', 'tf-primary', send);

        function send() {
            if (confirm.disabled) return;
            if (digits(field.box.value).length !== 6) {
                error.textContent = 'کد ۶ رقمی را وارد کنید.';
                return;
            }
            confirm.disabled = true;
            error.textContent = '';
            submit(field.box.value).then(function (text) {
                confirm.disabled = false;
                if (text) {
                    error.textContent = text;
                    field.box.select();
                }
            });
        }

        field.box.addEventListener('input', function () { if (digits(field.box.value).length === 6) send(); });
        field.box.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); send(); }
        });
        container.replaceChildren(intro, image, keyLabel, key, field.wrap, error, confirm);
        field.box.focus();
    }

    /** Shows the backup codes once; done() runs after the user says they are saved. */
    function recoveryCodes(container, codes, done) {
        var title = el('p', 'tf-text tf-strong', 'کدهای پشتیبان را همین حالا ذخیره کنید. دیگر نمایش داده نمی‌شوند.');
        var hint = el('p', 'tf-text', 'اگر به گوشی دسترسی نداشتید، با هر کد یک بار می‌توانید وارد شوید.');
        var list = el('ul', 'tf-codes');
        codes.forEach(function (code) { list.append(el('li', '', code)); });

        var error = message();
        var copy = button('کپی', '', function () {
            if (!navigator.clipboard) { error.textContent = 'کپی در این مرورگر ممکن نیست؛ کدها را دانلود کنید.'; return; }
            navigator.clipboard.writeText(codes.join('\n')).then(
                function () { copy.textContent = 'کپی شد'; },
                function () { error.textContent = 'کپی انجام نشد؛ کدها را دانلود کنید.'; });
        });
        var download = button('دانلود', '', function () {
            var url = URL.createObjectURL(new Blob([codes.join('\r\n') + '\r\n'], { type: 'text/plain' }));
            var link = el('a');
            link.href = url;
            link.download = 'backup-codes.txt';
            d.body.append(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
        var actions = el('div', 'tf-actions');
        actions.append(copy, download);

        // A whole card to click; the native checkbox stays for the keyboard and screen readers.
        var label = el('label', 'tf-saved');
        var saved = el('input');
        saved.type = 'checkbox';
        var words = el('span', 'tf-saved-text');
        words.append(el('strong', '', 'کدها را ذخیره کردم'),
            el('span', '', 'در جای امنی نگه داشته‌ام و می‌توانم هنگام نیاز پیدایشان کنم.'));
        label.append(saved, words);

        var next = button('ادامه', 'tf-primary', function () { done(); });
        next.disabled = true;
        saved.addEventListener('change', function () { next.disabled = !saved.checked; });

        container.replaceChildren(title, hint, list, actions, label, error, next);
    }

    w.StudioTwoFactorUi = {
        el: el, button: button, input: input, message: message, codeField: codeField, digits: digits,
        setup: setup, recoveryCodes: recoveryCodes
    };
})(window, document);
