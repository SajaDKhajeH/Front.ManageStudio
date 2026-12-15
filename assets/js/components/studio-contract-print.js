/* Mahya – Contract templates: shared API helper + «چاپ قرارداد» modal.
 * Used by ManageProject.aspx, AddEditProject.aspx, Settings.aspx and ContractTemplateEditor.aspx.
 * Calls go through MasPage.Master ajaxAuthCall (token refresh, 401 → logout, 403 toast).
 * No demo/fake data: when an API is missing the modal shows the server error. */
(function (w, d) {
    'use strict';

    var API = {
        templatesForProject: '/Contract/TemplatesForProject', // GET ?projectId
        manualFields: '/Contract/ManualFields',               // GET ?projectId&templateId
        render: '/Contract/Render',                           // POST → { printId, fileName }
        file: '/Contract/File'                                // GET ?printId → pdf | docx
    };

    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    /* Accepts both the usual envelope { success, message, data } and a bare payload. */
    function unwrap(res) {
        if (res && typeof res === 'object' && Object.prototype.hasOwnProperty.call(res, 'success')) {
            if (res.success === false) throw new Error(res.message || 'درخواست در سرور انجام نشد.');
            return res.data;
        }
        return res;
    }

    function call(method, route, body) {
        if (typeof w.ajaxAuthCall !== 'function') return Promise.reject(new Error('ابزار ارتباط با سرور در این صفحه بارگذاری نشده است.'));
        return w.ajaxAuthCall(method, route, body == null ? null : body).then(unwrap);
    }

    /* ajaxAuthCall cannot send a JSON body with a blob response (isFile), so files are fetched with GET by id. */
    function callFile(route) {
        if (typeof w.ajaxAuthCall !== 'function') return Promise.reject(new Error('ابزار ارتباط با سرور در این صفحه بارگذاری نشده است.'));
        return w.ajaxAuthCall('GET', route, null, null, null, true, true).then(function (blob) {
            if (!(blob instanceof Blob)) {
                unwrap(blob); // throws with the server message when success=false
                throw new Error('فایل معتبر از سرور دریافت نشد.');
            }
            if (/json|html/i.test(blob.type)) throw new Error('فایل معتبر از سرور دریافت نشد.');
            return blob;
        });
    }

    function errorText(err) {
        if (!err) return 'خطای ناشناخته';
        if (err.responseJSON && err.responseJSON.message) return err.responseJSON.message;
        if (err.status === 404) return 'این قابلیت هنوز در سرور فعال نشده است (API پیدا نشد).';
        if (err.status === 403) return 'دسترسی لازم برای این کار را ندارید.';
        return err.message || err.statusText || 'خطا در ارتباط با سرور';
    }

    function saveBlob(blob, name) {
        var url = URL.createObjectURL(blob), a = d.createElement('a');
        a.href = url; a.download = name; d.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    }

    /* Opens the PDF in a tab that was opened synchronously in the click (avoids popup blockers). */
    function showPdf(blob, tab, name) {
        var url = URL.createObjectURL(blob);
        if (tab && !tab.closed) { tab.location.href = url; }
        else { saveBlob(blob, name); return; }
        setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    }

    /* ---------- modal ---------- */
    var modalEl = null, bsModal = null, state = null;

    function ensureModal() {
        if (modalEl) return;
        modalEl = d.createElement('div');
        modalEl.className = 'modal fade sct-modal';
        modalEl.id = 'sctPrintModal';
        modalEl.tabIndex = -1;
        modalEl.setAttribute('aria-labelledby', 'sctPrintTitle');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.innerHTML =
            '<div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content sct-root">' +
            '<div class="modal-header"><h3 class="modal-title fs-5" id="sctPrintTitle">چاپ قرارداد</h3>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button></div>' +
            '<div class="modal-body" id="sctPrintBody"></div>' +
            '<div class="modal-footer" style="justify-content:flex-start;gap:8px">' +
            '<button type="button" class="sct-btn sct-btn-primary" id="sctPrintPdf" disabled><i class="bi bi-printer"></i> نمایش و چاپ PDF</button>' +
            '<button type="button" class="sct-btn" id="sctPrintDocx" disabled><i class="bi bi-file-earmark-word"></i> دانلود Word</button>' +
            '<button type="button" class="sct-btn" data-bs-dismiss="modal">انصراف</button></div>' +
            '</div></div>';
        d.body.appendChild(modalEl);
        bsModal = w.bootstrap && w.bootstrap.Modal ? new w.bootstrap.Modal(modalEl) : null;
        modalEl.querySelector('#sctPrintPdf').addEventListener('click', function () { render('pdf'); });
        modalEl.querySelector('#sctPrintDocx').addEventListener('click', function () { render('docx'); });
        modalEl.addEventListener('change', function (e) {
            if (e.target && e.target.id === 'sctTemplateSelect' && e.target.value) loadManual(e.target.value);
        });
    }

    function body(html) { modalEl.querySelector('#sctPrintBody').innerHTML = html; }
    function setButtons(enabled) {
        modalEl.querySelector('#sctPrintPdf').disabled = !enabled;
        modalEl.querySelector('#sctPrintDocx').disabled = !enabled;
    }

    function open(projectId) {
        if (!projectId) { if (w.toastr) w.toastr.warning('ابتدا پروژه را ذخیره کنید.'); return; }
        ensureModal();
        state = { projectId: String(projectId), templates: [], templateId: null, fields: [], busy: false };
        setButtons(false);
        body('<div class="sct-empty">در حال دریافت قالب‌های قرارداد...</div>');
        if (bsModal) bsModal.show(); else modalEl.style.display = 'block';

        call('GET', API.templatesForProject + '?projectId=' + encodeURIComponent(state.projectId)).then(function (list) {
            state.templates = Array.isArray(list) ? list : [];
            if (!state.templates.length) {
                body('<div class="sct-alert is-warn">برای نوع این پروژه هیچ قالب قرارداد فعالی تعریف نشده است.<br>' +
                    'از <a href="Settings.aspx#ssContracts">تنظیمات ← قالب‌های قرارداد</a> فایل Word قرارداد خود را معرفی کنید.</div>');
                return;
            }
            var opts = state.templates.map(function (t) {
                return '<option value="' + esc(t.id) + '">' + esc(t.title) + (t.versionNo ? ' (نسخه ' + esc(t.versionNo) + ')' : '') + '</option>';
            }).join('');
            var many = state.templates.length > 1;
            // Several types on one project can match several templates: the user must pick one, nothing is preselected.
            body((many ? '<div class="sct-alert">برای نوع‌های این پروژه ' + state.templates.length + ' قالب قرارداد تعریف شده است. کدام را می‌خواهید چاپ کنید؟</div>' : '') +
                '<div class="sct-field"><label for="sctTemplateSelect">قالب قرارداد</label>' +
                '<select id="sctTemplateSelect" class="form-select"' + (many ? '' : ' disabled') + '>' +
                (many ? '<option value="" selected disabled>— قالب را انتخاب کنید —</option>' : '') + opts + '</select></div>' +
                '<div id="sctManualBox"></div>');
            if (!many) loadManual(state.templates[0].id);
        }).catch(function (err) {
            body('<div class="sct-alert is-error">' + esc(errorText(err)) + '</div>');
        });
    }

    function loadManual(templateId) {
        state.templateId = String(templateId);
        setButtons(false);
        var box = modalEl.querySelector('#sctManualBox');
        box.innerHTML = '<div class="sct-empty">در حال بررسی فیلدهای قالب...</div>';
        call('GET', API.manualFields + '?projectId=' + encodeURIComponent(state.projectId) + '&templateId=' + encodeURIComponent(state.templateId)).then(function (res) {
            res = res || {};
            state.fields = Array.isArray(res.fields) ? res.fields : (Array.isArray(res) ? res : []);
            var missing = Array.isArray(res.missingData) ? res.missingData : [];
            var html = '';
            if (missing.length) {
                html += '<div class="sct-alert is-warn">این اطلاعات در پروژه خالی است و در قرارداد به‌صورت نقطه‌چین چاپ می‌شود: ' +
                    missing.map(esc).join('، ') + '</div>';
            }
            if (state.fields.length) {
                html += '<p class="sct-muted sct-small">این موارد در سامانه نیستند. مقدارها روی همین پروژه ذخیره می‌شوند و دفعه بعد خودکار پر می‌شوند.</p>';
                html += state.fields.map(function (f, i) {
                    var id = 'sctMf' + i, val = esc(f.value != null ? f.value : (f.defaultValue || ''));
                    var input = f.multiline
                        ? '<textarea id="' + id + '" data-tag="' + esc(f.tag) + '">' + val + '</textarea>'
                        : '<input type="text" class="form-control" id="' + id + '" data-tag="' + esc(f.tag) + '" value="' + val + '" />';
                    return '<div class="sct-field"><label for="' + id + '">' + esc(f.label || f.tag) + '</label>' + input + '</div>';
                }).join('');
            } else if (!missing.length) {
                html += '<div class="sct-alert">همه اطلاعات این قرارداد از سامانه پر می‌شود.</div>';
            }
            box.innerHTML = html;
            setButtons(true);
        }).catch(function (err) {
            box.innerHTML = '<div class="sct-alert is-error">' + esc(errorText(err)) + '</div>';
        });
    }

    function collectManual() {
        return Array.prototype.map.call(modalEl.querySelectorAll('[data-tag]'), function (el) {
            return { tag: el.getAttribute('data-tag'), value: el.value };
        });
    }

    function render(format) {
        if (!state || state.busy || !state.templateId) return;
        state.busy = true; setButtons(false);
        var tab = format === 'pdf' ? w.open('', '_blank') : null;
        if (tab) tab.document.write('<p style="font-family:tahoma;direction:rtl;padding:24px">در حال ساخت قرارداد...</p>');
        var payload = { projectId: state.projectId, templateId: state.templateId, format: format, manualValues: collectManual() };
        var name = 'Contract-' + state.projectId + (format === 'pdf' ? '.pdf' : '.docx');
        call('POST', API.render, payload).then(function (res) {
            if (!res || res.printId == null) throw new Error('سرور شناسه فایل قرارداد را برنگرداند.');
            if (res.fileName) name = res.fileName;
            return callFile(API.file + '?printId=' + encodeURIComponent(res.printId));
        }).then(function (blob) {
            if (format === 'pdf') showPdf(blob, tab, name); else saveBlob(blob, name);
            if (bsModal) bsModal.hide();
        }).catch(function (err) {
            if (tab && !tab.closed) tab.close();
            var msg = errorText(err);
            if (w.toastr) w.toastr.error(msg, 'چاپ قرارداد'); else alert(msg);
        }).then(function () { state.busy = false; setButtons(true); });
    }

    /* ---------- show the print button only when a matching active template exists ---------- */
    // GET /Contract/Availability → { hasActive, allTypes, projectTypeIds: [], projectTypeTitles: [] } (one call per page)
    var avail = null, availPromise = null;
    function splitTitles(v) {
        if (Array.isArray(v)) return v.map(function (x) { return String(x && (x.title || x.name) || x).trim(); }).filter(Boolean);
        return String(v || '').split(/\s*[-،,|]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    }
    function matches(ids, titles) {
        if (!avail || avail.hasActive !== true) return false;
        if (avail.allTypes === true) return true;
        var aIds = (avail.projectTypeIds || []).map(String), aTitles = (avail.projectTypeTitles || []).map(function (t) { return String(t).trim(); });
        return ids.some(function (id) { return aIds.indexOf(String(id)) >= 0; }) ||
            titles.some(function (t) { return aTitles.indexOf(t) >= 0; });
    }
    function applyVisibility(scope) {
        Array.prototype.forEach.call((scope || d).querySelectorAll('[data-sct-print]'), function (b) {
            var ids = (b.getAttribute('data-sct-ids') || '').split(',').filter(Boolean);
            var titles = (b.getAttribute('data-sct-titles') || '').split('|').filter(Boolean);
            b.style.display = matches(ids, titles) ? '' : 'none';
        });
    }
    function loadAvailability() {
        if (!availPromise) {
            availPromise = call('GET', '/Contract/Availability').then(function (a) { avail = a || { hasActive: false }; })
                .catch(function () { avail = { hasActive: false }; }) // no API / no permission → no button
                .then(function () { applyVisibility(d); return avail; });
        }
        return availPromise;
    }
    /* HTML for a project card button; hidden until availability says a template fits the project's types. */
    function cardButton(p, opts) {
        p = p || {}; opts = opts || {};
        loadAvailability();
        var ids = [].concat(p.projectTypeIds || p.projectTypeId || []).map(String);
        var titles = splitTitles(p.projectTypeTitles || p.types || p.projectTypes || p.projectTypeTitle || p.projectType);
        var id = encodeURIComponent(String(p.id == null ? '' : p.id));
        return '<button type="button" data-sct-print data-sct-ids="' + esc(ids.join(',')) + '" data-sct-titles="' + esc(titles.join('|')) + '"' +
            ' style="' + (matches(ids, titles) ? '' : 'display:none') + '"' + (opts.className ? ' class="' + esc(opts.className) + '"' : '') +
            ' onclick="StudioContractPrint.open(decodeURIComponent(\'' + id + '\'))" title="چاپ قرارداد این پروژه">' +
            (opts.icon === false ? '' : '<i class="bi bi-printer"></i>') + esc(opts.label || 'قرارداد') + '</button>';
    }
    /* Project page: show `el` only when this saved project has at least one active template. */
    function showIfAvailable(projectId, el) {
        if (!projectId || !el) return;
        call('GET', API.templatesForProject + '?projectId=' + encodeURIComponent(projectId)).then(function (list) {
            if (Array.isArray(list) && list.length) el.classList.remove('d-none');
        }).catch(function () { /* no template / no API: keep hidden */ });
    }

    /* Buttons with data-contract-print="<projectId>" or data-contract-print (reads ?id=) open the modal. */
    d.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-contract-print]');
        if (!b) return;
        e.preventDefault();
        var id = b.getAttribute('data-contract-print') || new URLSearchParams(w.location.search).get('id');
        open(id);
    });

    w.StudioContract = { api: { call: call, callFile: callFile, unwrap: unwrap, errorText: errorText, esc: esc, saveBlob: saveBlob } };
    w.StudioContractPrint = { open: open, cardButton: cardButton, applyVisibility: applyVisibility, showIfAvailable: showIfAvailable };
})(window, document);
