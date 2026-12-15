/* Mahya – Settings.aspx «قالب‌های قرارداد» section.
 * Independent of studio-settings.js: it does not touch the settings save bar or /Setting/StudioSettings.
 * Needs components/studio-contract-print.js (window.StudioContract.api). */
(function (w, d) {
    'use strict';
    var root = d.getElementById('ssContracts');
    if (!root || !w.StudioContract) return;
    var api = w.StudioContract.api, esc = api.esc;
    var listEl = d.getElementById('sctTemplateList');
    var typesById = {};

    function setList(html) { listEl.innerHTML = html; }

    function typeNames(ids) {
        if (!Array.isArray(ids) || !ids.length) return 'همه انواع پروژه';
        return ids.map(function (id) { return typesById[String(id)] || ('نوع ' + id); }).join('، ');
    }

    function draw(items) {
        if (!items.length) {
            setList('<div class="sct-empty">هنوز قالبی ثبت نشده است. با «قالب جدید» فایل Word قرارداد آتلیه را بارگذاری کنید.</div>');
            return;
        }
        setList(items.map(function (t) {
            return '<div class="sct-item" data-id="' + esc(t.id) + '">' +
                '<div><h4>' + esc(t.title) + '<span class="sct-badge ' + (t.isActive ? 'on">فعال' : 'off">غیرفعال') + '</span></h4>' +
                '<small>نوع پروژه: ' + esc(typeNames(t.projectTypeIds)) + ' · نسخه ' + esc(t.versionNo || 1) +
                (t.updatedAt ? ' · آخرین تغییر ' + esc(t.updatedAt) : '') +
                (t.manualFieldCount ? ' · ' + esc(t.manualFieldCount) + ' فیلد دستی' : '') + '</small></div>' +
                '<div class="sct-item-actions">' +
                '<a class="sct-btn sct-btn-sm" href="ContractTemplateEditor.aspx?id=' + encodeURIComponent(t.id) + '">ویرایش و نگاشت</a>' +
                '<button type="button" class="sct-btn sct-btn-sm" data-act="download" data-id="' + esc(t.id) + '">دانلود Word برچسب‌دار</button>' +
                '<button type="button" class="sct-btn sct-btn-sm' + (t.isActive ? ' sct-btn-danger' : '') + '" data-act="toggle" data-id="' + esc(t.id) + '" data-active="' + (t.isActive ? '1' : '0') + '">' + (t.isActive ? 'غیرفعال کردن' : 'فعال کردن') + '</button>' +
                '</div></div>';
        }).join(''));
    }

    function load() {
        setList('<div class="sct-empty">در حال دریافت قالب‌ها...</div>');
        var types = typeof w.ajaxAuthCall === 'function'
            ? w.ajaxAuthCall('GET', '/BasicData/ProjectTypes', null).then(api.unwrap).catch(function () { return []; })
            : Promise.resolve([]);
        Promise.all([types, api.call('GET', '/ContractTemplate/List')]).then(function (r) {
            (Array.isArray(r[0]) ? r[0] : []).forEach(function (t) { typesById[String(t.id)] = t.title; });
            draw(Array.isArray(r[1]) ? r[1] : []);
        }).catch(function (err) {
            setList('<div class="sct-alert is-error">' + esc(api.errorText(err)) + '</div>');
        });
    }

    listEl.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-act]');
        if (!b || b.disabled) return;
        var id = b.getAttribute('data-id');
        b.disabled = true;
        var job;
        if (b.getAttribute('data-act') === 'toggle') {
            var activate = b.getAttribute('data-active') !== '1';
            job = api.call('POST', '/ContractTemplate/SetActive', { id: id, isActive: activate }).then(function () {
                if (w.toastr) w.toastr.success(activate ? 'قالب فعال شد.' : 'قالب غیرفعال شد.');
                load();
            });
        } else {
            job = api.callFile('/ContractTemplate/Download?id=' + encodeURIComponent(id) + '&kind=tagged').then(function (blob) {
                api.saveBlob(blob, 'ContractTemplate-' + id + '.docx');
            });
        }
        job.catch(function (err) { if (w.toastr) w.toastr.error(api.errorText(err)); })
            .then(function () { b.disabled = false; });
    });

    load();
})(window, document);
