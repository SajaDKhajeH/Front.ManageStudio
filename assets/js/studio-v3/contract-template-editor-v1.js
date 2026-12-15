/* Mahya – ContractTemplateEditor.aspx (v2 design: 4-step wizard with built-in guidance).
 * Hybrid method: {{tag}} placeholders + auto-detected dotted blanks (.....), both confirmed here.
 * The server does all .docx work (Analyze / Save / Render); this page only shows and edits the mapping.
 * Text from the document is always inserted with textContent / esc(), never as raw HTML. */
(function (w, d) {
    'use strict';
    var root = d.getElementById('sctEditorRoot');
    if (!root || !w.StudioContract) return;
    var api = w.StudioContract.api, esc = api.esc;
    var $ = function (id) { return d.getElementById(id); };
    var fa = function (n) { return String(n).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }); };

    var MAX_BYTES = 5 * 1024 * 1024;
    var INTRO_KEY = 'mahya.contractEditor.introSeen.v1';
    var FORMATS = {
        money: [['', 'عدد (۱۲٬۵۰۰٬۰۰۰)'], ['words', 'به حروف'], ['toman', 'به تومان'], ['rial', 'به ریال']],
        number: [['', 'عدد'], ['words', 'به حروف']],
        date: [['', '۱۴۰۵/۰۹/۲۴'], ['long', '۲۴ آذر ۱۴۰۵'], ['weekday', 'دوشنبه ۲۴ آذر ۱۴۰۵']]
    };
    var MANUAL = '__manual', SKIP = '__skip';

    var S = {
        id: new URLSearchParams(w.location.search).get('id') || null,
        isActive: true, analysisId: null, blocks: [], slots: [], map: {}, fields: [], fieldByKey: {},
        types: new Set(), step: 1, filter: 'todo', busy: false, dirty: false, fieldsReady: false
    };

    /* ---------- messages ---------- */
    function msg(text, kind) {
        var el = $('sctEditorMessage');
        if (!text) { el.hidden = true; return; }
        el.className = 'sct-alert' + (kind ? ' is-' + kind : '');
        el.textContent = text; el.hidden = false;
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function markDirty() { S.dirty = true; refreshChrome(); }

    /* ---------- steps ---------- */
    function maxStep() {
        if (!$('sctTitle').value.trim()) return 1;
        if (!S.slots.length) return 2;
        return 4;
    }
    function goTo(n) {
        var max = maxStep();
        if (n > max) {
            if (max === 1) { msg('اول یک نام برای قالب بنویسید.', 'warn'); $('sctTitle').focus(); }
            else if (max === 2) msg('اول فایل Word قرارداد را بارگذاری کنید.', 'warn');
            n = max;
        } else msg('');
        S.step = n;
        root.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = Number(p.getAttribute('data-panel')) !== n; });
        refreshChrome();
        var panel = root.querySelector('[data-panel="' + n + '"]');
        if (panel) { panel.scrollIntoView({ block: 'start', behavior: 'smooth' }); var h = panel.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
        if (n === 4) drawFinal();
    }
    function refreshChrome() {
        var max = maxStep();
        root.querySelectorAll('.sct-step').forEach(function (b) {
            var n = Number(b.getAttribute('data-step'));
            b.classList.toggle('is-current', n === S.step);
            b.classList.toggle('is-done', n < S.step || (n === 3 && S.slots.length && counts().todo === 0 && S.step !== 3) || (n === 4 && S.id && !S.dirty));
            b.setAttribute('aria-disabled', n > max ? 'true' : 'false');
            if (n === S.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
        $('sctToStep3').disabled = !S.slots.length;
        $('sctSave').disabled = S.busy || !S.slots.length || !$('sctTitle').value.trim();
        $('sctSave').textContent = S.id && !S.dirty ? '✓ ذخیره شده' : 'ذخیره قالب';
        $('sctPreviewBtn').disabled = S.busy || !S.id || S.dirty;
        $('sctPreviewHint').textContent = !S.id ? 'اول قالب را ذخیره کنید.' : (S.dirty ? 'تغییرات ذخیره نشده است؛ اول دوباره ذخیره کنید.' : 'آماده است. کد یک پروژه را بزنید.');
    }

    /* ---------- project types as chips ---------- */
    function drawTypes(types) {
        var box = $('sctTypeChips');
        if (!types.length) { box.innerHTML = '<span class="sct-muted sct-small">نوع پروژه‌ای در اطلاعات پایه تعریف نشده است.</span>'; return; }
        box.innerHTML = types.map(function (t) {
            var id = String(t.id);
            return '<button type="button" class="sct-chip" data-type="' + esc(id) + '" aria-pressed="' + (S.types.has(id) ? 'true' : 'false') + '">' + esc(t.title) + '</button>';
        }).join('');
    }

    /* ---------- fields catalog ---------- */
    function loadFields() {
        var tagGroups = function (route, prefix, groupLabel, tagPrefix) {
            return w.ajaxAuthCall('GET', route, null).then(api.unwrap).then(function (tags) {
                var seen = {};
                return (Array.isArray(tags) ? tags : []).filter(function (t) {
                    if (seen[t.groupId]) return false; seen[t.groupId] = true; return true;
                }).map(function (t) {
                    return { key: prefix + t.groupId, tag: tagPrefix + ':' + t.groupTitle, label: groupLabel + ': ' + t.groupTitle, group: 'تگ‌های تعریف‌شده شما', type: 'text' };
                });
            }).catch(function () { return []; });
        };
        return Promise.all([
            api.call('GET', '/ContractTemplate/Fields'),
            tagGroups('/Tag/GetAllForFamily', 'tag.family.', 'تگ مشتری', 'تگ_مشتری'),
            tagGroups('/Tag/GetAllForProject', 'tag.project.', 'تگ پروژه', 'تگ_پروژه')
        ]).then(function (r) {
            var list = (Array.isArray(r[0]) ? r[0] : []).concat(r[1], r[2]);
            S.fields = []; S.fieldByKey = {};
            list.forEach(function (f) { if (f && f.key && !S.fieldByKey[f.key]) { S.fieldByKey[f.key] = f; S.fields.push(f); } });
            S.fieldsReady = true;
            drawHelp('');
        });
    }

    function fieldOptions(selected) {
        var groups = {}, order = [];
        S.fields.forEach(function (f) {
            if (f.type === 'list') return; // table loops are written as {{#اقلام}} in Word
            var g = f.group || 'سایر';
            if (!groups[g]) { groups[g] = []; order.push(g); }
            groups[g].push(f);
        });
        var html = '<option value=""' + (!selected ? ' selected' : '') + '>— انتخاب کنید —</option>' +
            '<optgroup label="بدون اطلاعات سامانه">' +
            '<option value="' + MANUAL + '"' + (selected === MANUAL ? ' selected' : '') + '>✎ موقع چاپ بپرس</option>' +
            '<option value="' + SKIP + '"' + (selected === SKIP ? ' selected' : '') + '>خالی بماند (با خودکار پر می‌شود)</option></optgroup>';
        order.forEach(function (g) {
            html += '<optgroup label="' + esc(g) + '">' + groups[g].map(function (f) {
                return '<option value="' + esc(f.key) + '"' + (f.key === selected ? ' selected' : '') + '>' + esc(f.label) + '</option>';
            }).join('') + '</optgroup>';
        });
        if (selected && selected !== MANUAL && selected !== SKIP && !S.fieldByKey[selected]) {
            html += '<option value="' + esc(selected) + '" selected>(فیلد نامعتبر: ' + esc(selected) + ')</option>';
        }
        return html;
    }

    function drawHelp(filter) {
        var q = (filter || '').trim();
        var items = S.fields.filter(function (f) { return !q || (f.label + ' ' + (f.tag || '') + ' ' + (f.group || '')).indexOf(q) >= 0; });
        $('sctHelpGrid').innerHTML = items.length ? items.map(function (f) {
            var tag = f.type === 'list' ? '{{#' + f.tag + '}}' : '{{' + (f.tag || f.key) + '}}';
            return '<button type="button" data-copy="' + esc(tag) + '" title="کپی"><span>' + esc(f.label) + '</span><code>' + esc(tag) + '</code></button>';
        }).join('') : '<div class="sct-muted sct-small">موردی پیدا نشد.</div>';
    }

    /* ---------- mapping state ---------- */
    function status(slot) {
        var m = S.map[slot.slotId] || {};
        if (m.mode === 'manual') return 'c-manual';
        if (m.mode === 'skip') return 'c-skip';
        if (m.mode === 'field' && m.fieldKey) return m.confirmed || (slot.confidence || 0) >= 0.8 ? 'c-high' : 'c-mid';
        return 'c-none';
    }
    function needsReview(slot) { var s = status(slot); return s === 'c-mid' || s === 'c-none'; }
    function counts() {
        var c = { all: S.slots.length, todo: 0, field: 0, manual: 0, skip: 0 };
        S.slots.forEach(function (s) {
            var st = status(s);
            if (st === 'c-mid' || st === 'c-none') c.todo++;
            if (st === 'c-high' || st === 'c-mid') c.field++;
            if (st === 'c-manual') c.manual++;
            if (st === 'c-skip') c.skip++;
        });
        return c;
    }
    function slotText(slot) {
        var m = S.map[slot.slotId] || {};
        if (m.mode === 'manual') return '✎ ' + (m.manualLabel || slot.label || 'موقع چاپ');
        if (m.mode === 'skip') return '..........';
        if (m.mode === 'field' && S.fieldByKey[m.fieldKey]) return S.fieldByKey[m.fieldKey].label;
        return '؟ ' + (slot.original && slot.original.length < 16 ? slot.original : '.....');
    }

    function initMap(saved) {
        S.map = {};
        var byId = {};
        (saved || []).forEach(function (m) { byId[m.slotId] = m; });
        S.slots.forEach(function (slot) {
            var m = byId[slot.slotId];
            if (m) {
                S.map[slot.slotId] = { mode: m.mode, fieldKey: m.fieldKey || '', format: m.format || '', manualLabel: m.manualLabel || '', manualDefault: m.manualDefault || '', multiline: !!m.multiline, confirmed: true };
            } else if (slot.suggestedKey) {
                S.map[slot.slotId] = { mode: 'field', fieldKey: slot.suggestedKey, format: slot.format || '', confirmed: false };
            } else if (slot.kind === 'tag') {
                // an unknown {{tag}} written by the studio becomes "ask at print" with its own name as label
                S.map[slot.slotId] = { mode: 'manual', manualLabel: (slot.original || '').replace(/[{}]/g, '').replace(/_/g, ' '), confirmed: true };
            } else {
                S.map[slot.slotId] = { mode: '', fieldKey: '', confirmed: false };
            }
        });
    }

    /* ---------- drawing ---------- */
    function partsInto(el, parts) {
        (parts || []).forEach(function (p) {
            if (p.slotId) {
                var slot = S.slots.find(function (s) { return s.slotId === p.slotId; });
                if (!slot) return;
                var span = d.createElement('span');
                span.className = 'sct-slot ' + status(slot);
                span.setAttribute('data-slot', slot.slotId);
                span.setAttribute('role', 'button');
                span.setAttribute('aria-label', 'جای خالی ' + fa(S.slots.indexOf(slot) + 1));
                span.tabIndex = 0;
                span.textContent = slotText(slot);
                el.appendChild(span);
            } else {
                el.appendChild(d.createTextNode(p.text || ''));
            }
        });
    }

    function drawPreview() {
        var box = $('sctPreview');
        box.textContent = '';
        S.blocks.forEach(function (b) {
            if (b.type === 'table') {
                var t = d.createElement('table');
                (b.rows || []).forEach(function (row) {
                    var tr = d.createElement('tr');
                    (row || []).forEach(function (cell) { var td = d.createElement('td'); partsInto(td, cell && cell.parts); tr.appendChild(td); });
                    t.appendChild(tr);
                });
                box.appendChild(t);
            } else {
                var p = d.createElement('p');
                partsInto(p, b.parts);
                box.appendChild(p);
            }
        });
    }

    function contextHtml(slot) {
        var c = slot.context || '', o = slot.original || '';
        var i = o ? c.indexOf(o) : -1;
        if (i < 0) return esc(c);
        return esc(c.slice(0, i)) + '<mark>' + esc(o.length > 14 ? o.slice(0, 14) + '…' : o) + '</mark>' + esc(c.slice(i + o.length));
    }

    function cardHtml(slot) {
        var n = S.slots.indexOf(slot) + 1, m = S.map[slot.slotId] || {}, st = status(slot);
        var sel = m.mode === 'manual' ? MANUAL : m.mode === 'skip' ? SKIP : (m.fieldKey || '');
        var f = S.fieldByKey[m.fieldKey];
        var sub = '';
        if (m.mode === 'field' && f && FORMATS[f.type]) {
            sub = '<div class="sct-sub"><select data-fmt="' + esc(slot.slotId) + '" aria-label="شکل نوشتن">' + FORMATS[f.type].map(function (o) {
                return '<option value="' + o[0] + '"' + (o[0] === (m.format || '') ? ' selected' : '') + '>نوشتن: ' + esc(o[1]) + '</option>';
            }).join('') + '</select><span></span></div>';
        } else if (m.mode === 'manual') {
            sub = '<div class="sct-sub"><input type="text" data-mlabel="' + esc(slot.slotId) + '" value="' + esc(m.manualLabel || '') + '" placeholder="سؤال موقع چاپ، مثلاً: شغل داماد" aria-label="عنوان سؤال موقع چاپ" />' +
                '<input type="text" data-mdefault="' + esc(slot.slotId) + '" value="' + esc(m.manualDefault || '') + '" placeholder="جواب پیش‌فرض (اختیاری)" aria-label="جواب پیش‌فرض" /></div>';
        }
        var hint = '', ok = '';
        if (st === 'c-mid') {
            hint = '<div class="sct-mcard-hint">حدس سامانه است. اگر درست است «درسته» را بزنید.</div>';
            ok = '<button type="button" class="sct-btn sct-btn-sm sct-ok-btn" data-ok="' + esc(slot.slotId) + '">✓ درسته</button>';
        } else if (st === 'c-none') {
            hint = '<div class="sct-mcard-hint" style="color:#8a2a25">از فهرست انتخاب کنید. اگر در سامانه نیست «موقع چاپ بپرس» را بزنید.</div>';
        }
        return '<div class="sct-mcard ' + st + '" data-row="' + esc(slot.slotId) + '">' +
            '<div class="sct-mcard-top"><span class="sct-mcard-num">' + fa(n) + '</span><div class="sct-ctx">' + contextHtml(slot) + '</div></div>' +
            '<div class="sct-mcard-row"><select data-field="' + esc(slot.slotId) + '" aria-label="چه چیزی در جای خالی ' + fa(n) + ' نوشته شود">' + fieldOptions(sel) + '</select>' + ok + '</div>' +
            sub + hint + '</div>';
    }

    function drawMap() {
        var c = counts();
        var list = S.filter === 'todo' ? S.slots.filter(needsReview) : S.slots;
        $('sctMap').innerHTML = list.length ? list.map(cardHtml).join('')
            : '<div class="sct-done-all"><strong>عالی! همه جاهای خالی مشخص شد.</strong><br><span class="sct-small">می‌توانید در «همه» دوباره نگاه کنید یا به مرحله بعد بروید.</span><br><button type="button" class="sct-btn sct-btn-primary sct-btn-sm" data-go="4" style="margin-top:10px">مرحله بعد: امتحان و ذخیره ←</button></div>';
        var done = c.all - c.todo;
        $('sctProgressBar').style.width = (c.all ? Math.round(done * 100 / c.all) : 0) + '%';
        $('sctSummary').innerHTML = '<b>' + fa(done) + ' از ' + fa(c.all) + '</b> جای خالی مشخص شده است' +
            (c.todo ? ' · <span class="sct-c-mid">' + fa(c.todo) + ' مورد منتظر شماست</span>' : ' ✓');
        $('sctCountTodo').textContent = fa(c.todo);
        $('sctCountAll').textContent = fa(c.all);
        var guesses = S.slots.filter(function (s) { return status(s) === 'c-mid'; }).length;
        $('sctAcceptAll').hidden = !guesses;
        $('sctAcceptAll').textContent = '✓ همه ' + fa(guesses) + ' حدس سامانه درست است';
        root.querySelectorAll('.sct-tabs [data-filter]').forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-filter') === S.filter ? 'true' : 'false'); });
    }

    function redraw() { drawPreview(); drawMap(); refreshChrome(); }

    function focusSlot(id, fromPreview) {
        if (fromPreview && S.filter === 'todo' && !needsReview(S.slots.find(function (s) { return s.slotId === id; }) || {})) { S.filter = 'all'; drawMap(); }
        root.querySelectorAll('.is-focus').forEach(function (e) { e.classList.remove('is-focus'); });
        var row = root.querySelector('[data-row="' + CSS.escape(id) + '"]');
        var chip = root.querySelector('.sct-slot[data-slot="' + CSS.escape(id) + '"]');
        if (row) row.classList.add('is-focus');
        if (chip) chip.classList.add('is-focus');
        var target = fromPreview ? row : chip;
        if (target) target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        if (fromPreview && row) { var s = row.querySelector('select'); if (s) s.focus({ preventScroll: true }); }
    }

    function applyAnalysis(a, savedMappings) {
        S.analysisId = a.analysisId || null;
        S.blocks = Array.isArray(a.blocks) ? a.blocks : [];
        S.slots = Array.isArray(a.slots) ? a.slots : [];
        initMap(savedMappings);
        S.filter = counts().todo ? 'todo' : 'all';
        redraw();
    }

    function drawFinal() {
        var c = counts();
        var parts = [fa(c.field) + ' جای خالی از سامانه پر می‌شود'];
        if (c.manual) parts.push(fa(c.manual) + ' مورد موقع چاپ پرسیده می‌شود');
        if (c.skip) parts.push(fa(c.skip) + ' مورد خالی می‌ماند');
        if (c.todo) parts.push(fa(c.todo) + ' مورد هنوز بررسی نشده است');
        $('sctFinalSummary').textContent = parts.join('، ') + '.';
        refreshChrome();
    }

    /* ---------- upload ---------- */
    function readBase64(file) {
        return new Promise(function (resolve, reject) {
            var r = new FileReader();
            r.onload = function () { resolve(String(r.result).split(',')[1] || ''); };
            r.onerror = function () { reject(new Error('خواندن فایل ممکن نشد.')); };
            r.readAsDataURL(file);
        });
    }

    function upload(file) {
        if (!file || S.busy) return;
        if (!/\.docx$/i.test(file.name)) {
            msg(/\.pdf$/i.test(file.name) ? 'فایل PDF قابل استفاده نیست. فایل Word همین قرارداد را بارگذاری کنید (راهنمای پایین کادر).'
                : /\.doc$/i.test(file.name) ? 'این فایل Word قدیمی (.doc) است. آن را در Word باز کنید و با «Save As» نوع Word Document (.docx) ذخیره کنید.'
                : 'فقط فایل Word با پسوند .docx پذیرفته می‌شود.', 'error');
            return;
        }
        if (file.size > MAX_BYTES) { msg('حجم فایل بیشتر از ۵ مگابایت است. عکس‌های داخل فایل را کوچک کنید.', 'error'); return; }
        if (S.slots.length && !w.confirm('فایل جدید جایگزین فایل فعلی می‌شود. انتخاب‌هایی که برای جاهای خالی مشابه کرده‌اید حفظ می‌شوند. ادامه می‌دهید؟')) return;
        S.busy = true; refreshChrome();
        $('sctFileName').textContent = '⏳ در حال خواندن «' + file.name + '» و پیدا کردن جاهای خالی...';
        msg('');
        readBase64(file).then(function (b64) {
            return api.call('POST', '/ContractTemplate/Analyze', { fileName: file.name, contentBase64: b64, templateId: S.id });
        }).then(function (a) {
            a = a || {};
            var previous = Object.keys(S.map).map(function (k) { var m = S.map[k]; return m.confirmed ? Object.assign({ slotId: k }, m) : null; }).filter(Boolean);
            applyAnalysis(a, previous);
            markDirty();
            if (!S.slots.length) {
                $('sctFileName').textContent = '';
                msg('در این فایل هیچ جای خالی پیدا نشد. جاهای خالی باید نقطه‌چین (حداقل ۴ نقطه) یا خط زیر (____) باشند.', 'warn');
                return;
            }
            $('sctFileName').textContent = '✓ ' + file.name + ' · ' + fa(S.slots.length) + ' جای خالی پیدا شد';
            goTo(3);
        }).catch(function (err) {
            $('sctFileName').textContent = '';
            msg(api.errorText(err), 'error');
        }).then(function () { S.busy = false; refreshChrome(); });
    }

    /* ---------- save / preview ---------- */
    function collect() {
        return S.slots.map(function (s) {
            var m = S.map[s.slotId] || {};
            var mode = m.mode === 'field' && !m.fieldKey ? 'skip' : (m.mode || 'skip');
            return {
                slotId: s.slotId, mode: mode,
                fieldKey: mode === 'field' ? m.fieldKey : null,
                format: mode === 'field' ? (m.format || null) : null,
                manualLabel: mode === 'manual' ? (m.manualLabel || '').trim() : null,
                manualDefault: mode === 'manual' ? (m.manualDefault || '') : null,
                multiline: mode === 'manual' ? !!m.multiline : false
            };
        });
    }

    function save() {
        if (S.busy) return;
        var title = $('sctTitle').value.trim();
        if (!title) { goTo(1); msg('یک نام برای قالب بنویسید.', 'error'); $('sctTitle').focus(); return; }
        var mappings = collect();
        var noLabel = mappings.filter(function (m) { return m.mode === 'manual' && !m.manualLabel; }).length;
        if (noLabel) { S.filter = 'all'; goTo(3); msg('برای ' + fa(noLabel) + ' مورد «موقع چاپ بپرس» سؤال ننوشته‌اید. مثلاً «شغل داماد».', 'error'); return; }
        var todo = counts().todo;
        if (todo && !w.confirm(fa(todo) + ' جای خالی هنوز بررسی نشده است. حدس‌های سامانه همان‌طور ذخیره می‌شوند و موارد نامشخص خالی می‌مانند. ذخیره شود؟')) return;
        S.busy = true; refreshChrome();
        api.call('POST', '/ContractTemplate/Save', {
            id: S.id, analysisId: S.analysisId, title: title, projectTypeIds: Array.from(S.types),
            isActive: S.isActive, mappings: mappings
        }).then(function (res) {
            S.id = (res && res.id != null) ? String(res.id) : S.id;
            S.dirty = false; S.analysisId = null;
            Object.keys(S.map).forEach(function (k) { S.map[k].confirmed = true; });
            if (w.history && w.history.replaceState) w.history.replaceState(null, '', 'ContractTemplateEditor.aspx?id=' + encodeURIComponent(S.id));
            $('sctEditorTitle').textContent = 'ویرایش قالب: ' + title;
            msg('✓ قالب ذخیره شد' + (res && res.versionNo ? ' (نسخه ' + fa(res.versionNo) + ')' : '') + '. حالا کد یک پروژه را بزنید و نتیجه را ببینید.', '');
            redraw(); drawFinal();
            $('sctPreviewProject').focus();
        }).catch(function (err) { msg(api.errorText(err), 'error'); })
            .then(function () { S.busy = false; refreshChrome(); });
    }

    function preview() {
        var code = $('sctPreviewProject').value.trim();
        if (!code) { msg('کد یک پروژه را بنویسید (روی کارت پروژه نوشته شده است).', 'warn'); $('sctPreviewProject').focus(); return; }
        if (!S.id || S.dirty) return;
        S.busy = true; refreshChrome();
        var tab = w.open('', '_blank');
        if (tab) tab.document.write('<p style="font-family:tahoma;direction:rtl;padding:24px">در حال ساخت قرارداد...</p>');
        api.call('POST', '/Contract/Render', { templateId: S.id, projectCode: code, format: 'pdf', preview: true }).then(function (res) {
            if (!res || res.printId == null) throw new Error('سرور شناسه فایل را برنگرداند.');
            return api.callFile('/Contract/File?printId=' + encodeURIComponent(res.printId));
        }).then(function (blob) {
            var url = URL.createObjectURL(blob);
            if (tab && !tab.closed) tab.location.href = url; else api.saveBlob(blob, 'ContractPreview.pdf');
            setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
        }).catch(function (err) {
            if (tab && !tab.closed) tab.close();
            msg(api.errorText(err), 'error');
        }).then(function () { S.busy = false; refreshChrome(); });
    }

    /* ---------- help drawer ---------- */
    var lastFocus = null;
    function openHelp(section) {
        var drawer = $('sctHelp');
        lastFocus = d.activeElement;
        drawer.hidden = false;
        drawer.querySelectorAll('[data-help]').forEach(function (s) { s.classList.toggle('is-target', section !== 'all' && s.getAttribute('data-help') === section); });
        var target = section !== 'all' && drawer.querySelector('[data-help="' + section + '"]');
        var closeBtn = drawer.querySelector('.sct-help-head [data-help-close]');
        if (closeBtn) closeBtn.focus();
        if (target) target.scrollIntoView({ block: 'start' }); else drawer.querySelector('.sct-help-body').scrollTop = 0;
    }
    function closeHelp() {
        $('sctHelp').hidden = true;
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    /* ---------- events ---------- */
    root.addEventListener('click', function (e) {
        var t;
        if ((t = e.target.closest('[data-go]'))) { goTo(Number(t.getAttribute('data-go'))); return; }
        if ((t = e.target.closest('.sct-step'))) { goTo(Number(t.getAttribute('data-step'))); return; } // goTo explains what is missing
        if ((t = e.target.closest('[data-help-open]'))) { openHelp(t.getAttribute('data-help-open')); return; }
        if (e.target.closest('[data-help-close]')) { closeHelp(); return; }
        if ((t = e.target.closest('.sct-chip'))) {
            var id = t.getAttribute('data-type');
            if (S.types.has(id)) S.types.delete(id); else S.types.add(id);
            t.setAttribute('aria-pressed', S.types.has(id) ? 'true' : 'false');
            markDirty(); return;
        }
        if ((t = e.target.closest('[data-ok]'))) {
            var sid = t.getAttribute('data-ok');
            S.map[sid].confirmed = true; markDirty(); redraw(); return;
        }
        if ((t = e.target.closest('.sct-tabs [data-filter]'))) { S.filter = t.getAttribute('data-filter'); drawMap(); return; }
        if ((t = e.target.closest('[data-slot]'))) { focusSlot(t.getAttribute('data-slot'), true); return; }
        if ((t = e.target.closest('[data-copy]'))) {
            var text = t.getAttribute('data-copy');
            (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
                if (w.toastr) w.toastr.success(text, 'کپی شد');
            }).catch(function () { w.prompt('برچسب را کپی کنید:', text); });
        }
    });
    d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !$('sctHelp').hidden) closeHelp();
        var s = e.target.closest && e.target.closest('[data-slot]');
        if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); focusSlot(s.getAttribute('data-slot'), true); }
    });

    $('sctAcceptAll').addEventListener('click', function () {
        S.slots.forEach(function (s) { if (status(s) === 'c-mid') S.map[s.slotId].confirmed = true; });
        markDirty(); redraw();
    });

    var drop = $('sctDrop'), fileInput = $('sctFile');
    drop.addEventListener('click', function () { fileInput.click(); });
    drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('is-over'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('is-over'); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('is-over'); upload(e.dataTransfer.files && e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', function () { upload(fileInput.files[0]); fileInput.value = ''; });

    $('sctMap').addEventListener('change', function (e) {
        var t = e.target, id;
        if ((id = t.getAttribute('data-field'))) {
            var v = t.value, m = S.map[id] || (S.map[id] = {});
            m.confirmed = true;
            if (v === MANUAL) { m.mode = 'manual'; m.fieldKey = ''; }
            else if (v === SKIP) { m.mode = 'skip'; m.fieldKey = ''; }
            else if (v) { m.mode = 'field'; m.fieldKey = v; m.format = ''; }
            else { m.mode = ''; m.fieldKey = ''; m.confirmed = false; }
            markDirty();
            var keep = S.filter === 'todo' && (v === MANUAL); // keep the card open so the question can be typed
            if (keep) S.filter = 'all';
            redraw(); focusSlot(id, false);
            if (v === MANUAL) { var inp = root.querySelector('[data-mlabel="' + CSS.escape(id) + '"]'); if (inp) inp.focus(); }
        } else if ((id = t.getAttribute('data-fmt'))) {
            S.map[id].format = t.value; markDirty();
        }
    });
    $('sctMap').addEventListener('input', function (e) {
        var t = e.target, id;
        if ((id = t.getAttribute('data-mlabel'))) { S.map[id].manualLabel = t.value; markDirty(); drawPreview(); }
        else if ((id = t.getAttribute('data-mdefault'))) { S.map[id].manualDefault = t.value; markDirty(); }
    });
    $('sctMap').addEventListener('focusin', function (e) { var r = e.target.closest('[data-row]'); if (r) focusSlot(r.getAttribute('data-row'), false); });

    $('sctHelpSearch').addEventListener('input', function (e) { drawHelp(e.target.value); });
    $('sctTitle').addEventListener('input', markDirty);
    $('sctTitle').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goTo(2); } });
    $('sctPreviewProject').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); preview(); } });
    $('sctSave').addEventListener('click', save);
    $('sctPreviewBtn').addEventListener('click', preview);
    $('sctIntroStart').addEventListener('click', function () {
        try { w.localStorage.setItem(INTRO_KEY, '1'); } catch (x) { /* private mode */ }
        $('sctIntro').hidden = true; $('sctTitle').focus();
    });
    w.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

    /* ---------- init ---------- */
    function loadProjectTypes() {
        return w.ajaxAuthCall('GET', '/BasicData/ProjectTypes', null).then(api.unwrap).then(function (types) {
            S.typeList = Array.isArray(types) ? types : [];
            drawTypes(S.typeList);
        });
    }

    function init() {
        var seen = false;
        try { seen = w.localStorage.getItem(INTRO_KEY) === '1'; } catch (x) { seen = false; }
        $('sctIntro').hidden = seen || !!S.id;
        goTo(1);
        if (typeof w.ajaxAuthCall !== 'function') { msg('ابزار ارتباط با سرور در این صفحه بارگذاری نشده است.', 'error'); return; }
        S.busy = true; refreshChrome();
        Promise.all([loadFields(), loadProjectTypes()]).then(function () {
            if (!S.id) return;
            return api.call('GET', '/ContractTemplate/Get?id=' + encodeURIComponent(S.id)).then(function (t) {
                t = t || {};
                $('sctTitle').value = t.title || '';
                $('sctEditorTitle').textContent = 'ویرایش قالب: ' + (t.title || '');
                S.isActive = t.isActive !== false;
                S.types = new Set((t.projectTypeIds || []).map(String));
                drawTypes(S.typeList || []);
                $('sctFileName').textContent = t.fileName ? '✓ فایل فعلی: ' + t.fileName + ' (نسخه ' + fa(t.versionNo || 1) + '). برای عوض کردن، فایل جدید را اینجا رها کنید.' : '';
                applyAnalysis(t.analysis || {}, t.mappings || []);
                S.analysisId = null;
                S.dirty = false;
                goTo(3);
            });
        }).catch(function (err) {
            msg(api.errorText(err), 'error');
        }).then(function () { S.busy = false; refreshChrome(); });
    }
    init();
})(window, document);
