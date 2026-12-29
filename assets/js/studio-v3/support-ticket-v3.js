/* «گزارش خطا»: the header button and its form. Needs main.js, toastr, auth-session-v3.js and baseUrl from the master page. */
(function (w, d) {
    'use strict';

    var button = d.getElementById('supportReportBtn');
    var menuItem = d.getElementById('supportReportItem');
    var mineItem = d.getElementById('supportMineItem');
    if (!button || !w.StudioAuth) return;
    var login = w.StudioAuth.read();
    if (!login || login.impersonation) return; // a support session does not file reports

    var CONFIG_KEY = 'studio-support-config';
    var MAX_SIDE = 1920;
    var OFFER_GAP = 60 * 1000;
    var config, dialog, form, images = [], requestId = null, busy = false;
    var unread = 0, lastOffer = 0, leaving = false;

    function element(tag, className, text) {
        var node = d.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function newId() {
        if (w.crypto && w.crypto.randomUUID) return w.crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    }

    function show(on) {
        button.hidden = !on;
        if (menuItem) menuItem.hidden = !on;
        if (mineItem) mineItem.hidden = !on;
    }

    function renderUnread() {
        var text = unread ? unread.toLocaleString('fa-IR') : '';
        var badge = button.querySelector('.sp-unread');
        if (!badge) {
            badge = element('span', 'badge badge-circle badge-danger position-absolute top-0 start-100 translate-middle fs-9 sp-unread');
            button.classList.add('position-relative');
            button.appendChild(badge);
        }
        [badge, mineItem && mineItem.querySelector('.sp-unread')].forEach(function (node) {
            if (!node) return;
            node.textContent = text;
            node.hidden = !unread;
        });
        var link = d.getElementById('spMine');
        if (link) link.textContent = unread ? 'گزارش‌های من (' + text + ' پاسخ تازه)' : 'گزارش‌های من';
    }

    function refreshUnread() {
        if (!config || !config.enabled) return;
        w.StudioAuth.ajax({
            type: 'GET',
            url: baseUrl + '/SupportTicket/UnreadCount',
            success: function (res) {
                if (!res || !res.success) return;
                unread = Number(res.data) || 0;
                renderUnread();
            }
        });
    }

    function loadConfig() {
        try {
            var cached = JSON.parse(w.sessionStorage.getItem(CONFIG_KEY));
            if (cached && Date.now() - cached.at < 5 * 60 * 1000) { apply(cached.data); return; }
        } catch (e) { /* read again */ }
        w.StudioAuth.ajax({
            type: 'GET',
            url: baseUrl + '/SupportTicket/Config',
            success: function (res) {
                if (!res || !res.success) return;
                try { w.sessionStorage.setItem(CONFIG_KEY, JSON.stringify({ at: Date.now(), data: res.data })); } catch (e) { }
                apply(res.data);
            }
        });
    }

    function apply(data) {
        config = data;
        show(!!(data && data.enabled));
        refreshUnread();
    }

    function field(label, control) {
        var wrap = element('label', 'sp-field');
        wrap.append(element('span', null, label), control);
        return wrap;
    }

    function build() {
        dialog = element('dialog', 'sp-dialog');
        dialog.dir = 'rtl';
        dialog.setAttribute('aria-labelledby', 'spTitle');
        form = element('form', 'sp-form');
        form.noValidate = true;

        var title = element('h2', null, 'گزارش خطا به پشتیبانی');
        title.id = 'spTitle';

        var description = element('textarea');
        description.name = 'description';
        description.maxLength = 4000;
        description.rows = 4;
        description.required = true;
        var expected = element('textarea');
        expected.name = 'expected';
        expected.maxLength = 4000;
        expected.rows = 2;
        var severity = element('select');
        severity.name = 'severity';
        severity.append(new Option('کارم متوقف شده', '1'), new Option('راه دیگری دارم', '2', true, true), new Option('مشکل ظاهری است', '3'));

        var picker = element('input');
        picker.type = 'file';
        picker.accept = 'image/png,image/jpeg,image/webp';
        picker.multiple = true;
        picker.addEventListener('change', function () {
            addImages(Array.prototype.slice.call(picker.files));
            picker.value = '';
        });

        var list = element('ul', 'sp-files');
        list.id = 'spFiles';

        var error = element('div', 'sp-error');
        error.id = 'spError';
        error.setAttribute('role', 'alert');
        error.hidden = true;

        var actions = element('div', 'sp-actions');
        var cancel = element('button', 'sp-btn', 'انصراف');
        cancel.type = 'button';
        cancel.addEventListener('click', function () { dialog.close(); });
        var send = element('button', 'sp-btn primary', 'ارسال گزارش');
        send.type = 'submit';
        send.id = 'spSend';
        actions.append(cancel, send);
        if (mineItem) {
            var mine = element('a', 'sp-mine');
            mine.id = 'spMine';
            mine.href = mineItem.href;
            actions.prepend(mine);
        }

        form.append(title,
            field('چه کاری می‌کردید و چه شد؟', description),
            field('انتظار داشتید چه شود؟ (اختیاری)', expected),
            field('چقدر مانع کار شماست؟', severity),
            field('تصویر (اختیاری، تا ۳ عدد؛ می‌توانید با Ctrl+V بچسبانید)', picker),
            list,
            element('p', 'sp-note', 'نشانی صفحه، مشخصات مرورگر و خطاهای اخیر همراه گزارش ارسال می‌شود. اگر تصویر اطلاعات مشتری دارد، فقط در صورت لزوم بفرستید.'),
            error, actions);
        form.addEventListener('submit', submit);
        dialog.addEventListener('paste', function (e) {
            var files = Array.prototype.slice.call((e.clipboardData && e.clipboardData.files) || []);
            if (files.length) { e.preventDefault(); addImages(files); }
        });
        // Escape closes this form only, not a Bootstrap modal it is opened on.
        dialog.addEventListener('keydown', function (e) { e.stopPropagation(); });
        dialog.append(form);
        d.body.appendChild(dialog);
        renderUnread();
    }

    function setError(message) {
        var box = d.getElementById('spError');
        box.textContent = message || '';
        box.hidden = !message;
    }

    /* Re-encodes to JPEG: smaller upload, and the file's metadata is dropped. */
    function shrink(file) {
        return w.createImageBitmap(file).then(function (bitmap) {
            var scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
            var canvas = element('canvas');
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            var context = canvas.getContext('2d');
            context.fillStyle = '#fff';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            return new Promise(function (resolve, reject) {
                canvas.toBlob(function (blob) {
                    if (blob && blob.size <= config.maxFileBytes) resolve(blob); else reject(new Error('large'));
                }, 'image/jpeg', 0.85);
            });
        });
    }

    function addImages(files) {
        setError('');
        files.forEach(function (file) {
            shrink(file).then(function (blob) {
                if (images.length >= config.maxFiles) { setError('حداکثر ' + config.maxFiles + ' تصویر می‌توانید پیوست کنید.'); return; }
                images.push({ blob: blob, name: file.name || 'screenshot.jpg' });
                renderImages();
            }).catch(function () { setError('این فایل به‌عنوان تصویر قابل استفاده نیست یا بیش از حد بزرگ است.'); });
        });
    }

    function renderImages() {
        var list = d.getElementById('spFiles');
        list.replaceChildren();
        images.forEach(function (image, index) {
            var item = element('li');
            var remove = element('button', 'sp-btn', 'حذف');
            remove.type = 'button';
            remove.addEventListener('click', function () { images.splice(index, 1); renderImages(); });
            item.append(element('span', null, image.name), remove);
            list.appendChild(item);
        });
    }

    function open() {
        if (!config || !config.enabled) return;
        if (!dialog) build();
        // Inside an open Bootstrap modal, so that its focus trap does not take the cursor out of the form.
        var host = d.querySelector('.modal.show') || d.body;
        if (dialog.parentNode !== host) host.appendChild(dialog);
        setError('');
        if (!requestId) requestId = newId();
        if (!dialog.open) dialog.showModal();
    }

    function submit(e) {
        e.preventDefault();
        if (busy) return;
        var description = form.elements.description.value.trim();
        if (!description) { setError('شرح مشکل را بنویسید.'); return; }

        var data = new FormData();
        data.append('ClientRequestId', requestId);
        data.append('Description', description);
        data.append('Expected', form.elements.expected.value.trim());
        data.append('Severity', form.elements.severity.value);
        data.append('PageUrl', w.location.pathname);
        data.append('AppVersion', button.getAttribute('data-version') || '');
        data.append('Viewport', w.innerWidth + 'x' + w.innerHeight);
        data.append('ContextJson', w.StudioErrors ? JSON.stringify(w.StudioErrors.snapshot()) : '');
        images.forEach(function (image, index) { data.append('Files', image.blob, 'image-' + (index + 1) + '.jpg'); });

        var send = d.getElementById('spSend');
        busy = true;
        send.disabled = true;
        send.textContent = 'در حال ارسال…';
        setError('');

        function done() { busy = false; send.disabled = false; send.textContent = 'ارسال گزارش'; }
        function result(res) {
            done();
            if (!res || !res.success) { setError((res && res.message) || 'گزارش ثبت نشد.'); return; }
            requestId = null;
            images = [];
            renderImages();
            form.reset();
            dialog.close();
            toastr.success('کد پیگیری: ' + res.data.code, 'گزارش شما ثبت شد', { timeOut: 10000 });
            // Lets a page that lists reports (MyReports.aspx) show the new one without a manual reload.
            w.dispatchEvent(new CustomEvent('studio:support-created', { detail: res.data }));
        }

        // The typed text stays in the form whatever happens.
        w.StudioAuth.ajax({
            type: 'POST',
            url: baseUrl + '/SupportTicket/Create',
            data: data,
            processData: false,
            contentType: false,
            success: result,
            error: function (xhr) {
                var body = xhr && xhr.responseJSON;
                if (body && body.success === false) { result(body); return; }
                done();
                setError((body && body.title) || 'ارسال نشد؛ اتصال را بررسی کنید و دوباره تلاش کنید.');
            }
        });
    }

    /* «گزارش این خطا»: for failures nobody expects (network, 5xx, script), never for a validation message. */
    function offer() {
        if (leaving || !config || !config.enabled || !w.toastr || (dialog && dialog.open)) return;
        if (Date.now() - lastOffer < OFFER_GAP) return;
        lastOffer = Date.now();
        var toast = w.toastr.info('می‌توانید آن را برای پشتیبانی بفرستید.', 'خطای غیرمنتظره', { timeOut: 15000, extendedTimeOut: 5000 });
        if (!toast) return;
        var report = element('button', 'sp-btn sp-offer', 'گزارش این خطا');
        report.type = 'button';
        report.addEventListener('click', open);
        toast.append(report);
    }

    w.addEventListener('studio:api-error', function (e) {
        var failure = e.detail || {};
        if (!failure.aborted && (failure.status === 0 || failure.status >= 500)) offer();
    });
    // Errors of this site's own scripts only: extensions and third-party files are not ours to report.
    w.addEventListener('error', function (e) {
        if (e.message && String(e.filename || '').indexOf(w.location.origin + '/') === 0) offer();
    });
    w.addEventListener('unhandledrejection', function (e) {
        if (e.reason instanceof Error) offer();
    });
    // Requests cut off by leaving the page are not failures.
    w.addEventListener('beforeunload', function () {
        leaving = true;
        w.setTimeout(function () { leaving = false; }, 5000);
    });

    w.StudioSupport = { open: open, refreshUnread: refreshUnread, isEnabled: function () { return !!(config && config.enabled); } };

    button.addEventListener('click', open);
    if (menuItem) menuItem.addEventListener('click', function (e) { e.preventDefault(); open(); });
    loadConfig();
})(window, document);
