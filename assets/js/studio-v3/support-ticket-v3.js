/* «گزارش خطا»: the header button and its form. Needs main.js, toastr, auth-session-v3.js and baseUrl from the master page. */
(function (w, d) {
    'use strict';

    var button = d.getElementById('supportReportBtn');
    var menuItem = d.getElementById('supportReportItem');
    if (!button || !w.StudioAuth) return;
    var login = w.StudioAuth.read();
    if (!login || login.impersonation) return; // a support session does not file reports

    var CONFIG_KEY = 'studio-support-config';
    var MAX_SIDE = 1920;
    var config, dialog, form, images = [], requestId = null, busy = false;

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
        dialog.append(form);
        d.body.appendChild(dialog);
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

    button.addEventListener('click', open);
    if (menuItem) menuItem.addEventListener('click', function (e) { e.preventDefault(); open(); });
    loadConfig();
})(window, document);
