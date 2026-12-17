/* Mahya – InvoiceTemplateEditor.aspx: upload → place fields → items table → save & test.
 * Drawing is done by StudioInvoiceTemplate (same code as printing); the boxes on top are only for editing.
 * Nothing is stored until «ذخیره قالب». No demo data: without a chosen invoice the field names are drawn. */
(function (w, d) {
    'use strict';

    var root = d.getElementById('itpRoot');
    if (!root) return;
    var T = w.StudioInvoiceTemplate;
    var INTRO_KEY = 'mahya.invoiceTemplateEditor.introSeen.v1';
    var MAX_BYTES = 8 * 1024 * 1024;
    var COLUMN_KEYS = ['index', 'title', 'qty', 'price', 'total'];
    var COLUMN_WIDTHS = { index: 8, title: 44, qty: 10, price: 19, total: 19 };
    var PAPER_RATIO = 1.4142;

    var S = {
        step: 1, fields: [], byKey: {}, layout: { fields: [], table: null }, paper: 'A4', orientation: 'portrait',
        image: null, imageBase64: null, hasStored: false, selected: -1, data: null, logo: null,
        dirty: false, saving: false, drawing: false, sampleSeq: 0, listSeq: 0
    };

    function byId(id) { return d.getElementById(id); }
    function make(tag, className, text) {
        var n = d.createElement(tag);
        if (className) n.className = className;
        if (text !== undefined) n.textContent = text;
        return n;
    }
    function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
    function toast(kind, text) { if (w.toastr) w.toastr[kind](text); else w.alert(text); }
    function message(text, kind) {
        var box = byId('itpMessage');
        box.textContent = text || '';
        box.className = 'sct-alert' + (kind ? ' is-' + kind : '');
        box.hidden = !text;
    }
    function changed() { S.dirty = true; }

    /* ---------- drawing ---------- */
    var frame = 0;
    function draw() {
        /* Shown at once: dropping and dragging measure the stage, which has no size while hidden. */
        byId('itpStage').hidden = !S.image;
        byId('itpEmpty').hidden = !!S.image;
        if (frame) return;
        frame = w.requestAnimationFrame(function () { frame = 0; paint(); });
    }
    function options() {
        var types = {}, labels = {};
        S.layout.fields.forEach(function (f) {
            var def = S.byKey[f.key];
            types[f.key] = def ? def.type : T.typeOfKey(f.key);
            labels[f.key] = def ? def.label : f.key;
        });
        return { paperSize: S.paper, orientation: S.orientation, layout: S.layout, data: S.data, image: S.image, logo: S.logo, types: types, labels: labels };
    }
    function paint() {
        var has = !!S.image;
        byId('itpStage').hidden = !has;
        byId('itpEmpty').hidden = has;
        byId('itpPageNote').textContent = '';
        if (!has) return;
        byId('itpStage').classList.toggle('is-landscape', S.orientation === 'landscape');
        var o = options();
        var pages = S.data ? T.pageCount(S.layout, S.data) : 1;
        o.page = 0; o.pages = pages; o.dpi = 144;
        T.drawPage(byId('itpCanvas'), o);
        if (pages > 1) byId('itpPageNote').textContent = 'این فاکتور ' + T.fa(pages) + ' صفحه می‌شود؛ پیش‌نمایش صفحه اول است و مبالغ پایانی در صفحه آخر چاپ می‌شوند.';
    }

    /* ---------- overlay boxes ---------- */
    function place(node, box) {
        node.style.left = box.x * 100 + '%';
        node.style.top = box.y * 100 + '%';
        node.style.width = box.w * 100 + '%';
        node.style.height = box.h * 100 + '%';
    }
    function boxNode(model, className, label) {
        var node = make('div', 'itp-box ' + className);
        node.tabIndex = 0;
        node.setAttribute('aria-label', label);
        node.title = label;
        place(node, model);
        node.appendChild(make('span', 'itp-handle'));
        return node;
    }
    function renderOverlay() {
        var overlay = byId('itpOverlay');
        overlay.replaceChildren();
        S.layout.fields.forEach(function (f, i) {
            var def = S.byKey[f.key];
            var node = boxNode(f, (i === S.selected && S.step === 2 ? 'is-selected' : '') + (S.step === 2 ? '' : ' is-locked'), def ? def.label : f.key);
            node.dataset.index = i;
            overlay.appendChild(node);
        });
        var t = S.layout.table;
        if (t) {
            var node = boxNode(t, 'itp-table-box' + (S.step === 3 ? ' is-selected' : ' is-locked'), 'جدول اقلام');
            node.dataset.table = '1';
            var total = t.columns.reduce(function (s, c) { return s + c.w; }, 0) || 1, used = 0;
            t.columns.slice(0, -1).forEach(function (c) {
                used += c.w;
                var line = make('i', 'itp-colline');
                line.style.left = (100 - used / total * 100) + '%';
                node.appendChild(line);
            });
            for (var r = 1; r < t.maxRows; r++) {
                var row = make('i', 'itp-rowline');
                row.style.top = (r / t.maxRows * 100) + '%';
                node.appendChild(row);
            }
            overlay.appendChild(node);
        }
        overlay.classList.toggle('is-drawing', S.drawing);
    }
    function update() { renderOverlay(); draw(); }

    function point(e) {
        var r = byId('itpOverlay').getBoundingClientRect();
        if (!r.width || !r.height) return { x: 0.5, y: 0.5, inside: false };
        return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
    }
    function track(onMove, onEnd) {
        function move(e) { e.preventDefault(); onMove(e); }
        function end(e) {
            d.removeEventListener('pointermove', move);
            d.removeEventListener('pointerup', end);
            d.removeEventListener('pointercancel', end);
            if (onEnd) onEnd(e);
        }
        d.addEventListener('pointermove', move, { passive: false });
        d.addEventListener('pointerup', end);
        d.addEventListener('pointercancel', end);
    }

    function onOverlayDown(e) {
        if (e.button > 0) return;
        if (S.drawing) { e.preventDefault(); drawTable(point(e)); return; }
        var node = e.target.closest('.itp-box');
        if (!node) { if (S.step === 2) select(-1); return; }
        e.preventDefault();
        var isTable = !!node.dataset.table;
        var model = isTable ? S.layout.table : S.layout.fields[Number(node.dataset.index)];
        if (!isTable) { select(Number(node.dataset.index)); node = byId('itpOverlay').querySelector('[data-index="' + S.selected + '"]'); }
        node.focus({ preventScroll: true });
        var resize = e.target.classList.contains('itp-handle'), start = point(e);
        var from = { x: model.x, y: model.y, w: model.w, h: model.h };
        track(function (ev) {
            var p = point(ev), dx = p.x - start.x, dy = p.y - start.y;
            if (resize) {
                model.w = clamp(from.w + dx, 0.02, 1 - model.x);
                model.h = clamp(from.h + dy, 0.01, 1 - model.y);
            } else {
                model.x = clamp(from.x + dx, 0, 1 - model.w);
                model.y = clamp(from.y + dy, 0, 1 - model.h);
            }
            place(node, model);
            changed();
            draw();
        });
    }
    function onOverlayKey(e) {
        var node = e.target.closest('.itp-box');
        if (!node) return;
        var isTable = !!node.dataset.table, index = Number(node.dataset.index);
        var model = isTable ? S.layout.table : S.layout.fields[index];
        if ((e.key === 'Delete' || e.key === 'Backspace') && !isTable) { e.preventDefault(); removeField(index); return; }
        var step = e.shiftKey ? 0.01 : 0.002;
        var move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!move) return;
        e.preventDefault();
        model.x = clamp(model.x + move[0], 0, 1 - model.w);
        model.y = clamp(model.y + move[1], 0, 1 - model.h);
        place(node, model);
        changed();
        draw();
    }

    /* ---------- fields ---------- */
    function renderPalette() {
        var box = byId('itpPalette'), groups = {}, order = [];
        box.replaceChildren();
        S.fields.forEach(function (f) {
            if (!groups[f.group]) { groups[f.group] = []; order.push(f.group); }
            groups[f.group].push(f);
        });
        order.forEach(function (g) {
            box.appendChild(make('h3', null, g));
            var chips = make('div', 'itp-chips');
            groups[g].forEach(function (f) {
                var used = S.layout.fields.some(function (x) { return x.key === f.key; });
                var chip = make('button', 'itp-chip' + (used ? ' is-used' : ''), (used ? '✓ ' : '') + f.label);
                chip.type = 'button';
                chip.dataset.key = f.key;
                chips.appendChild(chip);
            });
            box.appendChild(chips);
        });
    }
    function addField(key, at) {
        if (!S.image) { toast('warning', 'اول تصویر طرح فاکتور را انتخاب کنید.'); return; }
        if (S.layout.fields.length >= 80) { toast('warning', 'تعداد فیلدهای روی طرح به سقف رسیده است.'); return; }
        var logo = key === 'studio.logo';
        var width = logo ? 0.18 : 0.26, height = logo ? 0.09 : key === 'invoice.notes' || key === 'customer.address' || key === 'studio.address' ? 0.06 : 0.03;
        var type = S.byKey[key] ? S.byKey[key].type : 'text';
        if (S.step !== 2) S.step = 2;
        S.layout.fields.push({
            key: key,
            x: clamp((at ? at.x : 0.5) - width / 2, 0, 1 - width), y: clamp((at ? at.y : 0.5) - height / 2, 0, 1 - height),
            w: width, h: height, size: S.paper === 'A5' ? 9 : 11, bold: false, color: '#000000', align: 'right',
            currency: 'auto', showUnit: type === 'money', separator: true, text: key === 'sign.area' ? 'مهر و امضا' : null
        });
        changed();
        S.selected = S.layout.fields.length - 1;
        showStep(2);
        renderPalette();
    }
    function removeField(index) {
        S.layout.fields.splice(index, 1);
        changed();
        select(-1);
        renderPalette();
    }
    function onPaletteDown(e) {
        var chip = e.target.closest('.itp-chip');
        if (!chip || e.button > 0) return;
        var key = chip.dataset.key, startX = e.clientX, startY = e.clientY, ghost = null;
        track(function (ev) {
            if (!ghost && Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 6) return;
            if (!ghost) { ghost = make('div', 'itp-ghost', chip.textContent); d.body.appendChild(ghost); }
            ghost.style.left = ev.clientX + 8 + 'px';
            ghost.style.top = ev.clientY + 8 + 'px';
        }, function (ev) {
            if (!ghost) return; // a plain click is handled by the click listener
            ghost.remove();
            chip.dataset.dragged = '1';
            setTimeout(function () { delete chip.dataset.dragged; }, 0);
            var p = point(ev);
            if (ev.type === 'pointerup' && S.image && p.inside) addField(key, p);
        });
    }
    function select(index) {
        S.selected = index;
        renderProps();
        update();
    }
    function renderProps() {
        var f = S.layout.fields[S.selected], panel = byId('itpProps');
        panel.hidden = !f || S.step !== 2;
        if (!f) return;
        var def = S.byKey[f.key] || { label: f.key, type: 'text' };
        byId('itpPropsTitle').textContent = 'تنظیم «' + def.label + '»';
        panel.querySelectorAll('[data-prop]').forEach(function (input) {
            var prop = input.dataset.prop;
            if (input.type === 'checkbox') input.checked = !!f[prop];
            else input.value = f[prop] === null || f[prop] === undefined ? '' : f[prop];
        });
        var words = f.key === 'invoice.totalWords';
        byId('itpMoneyProps').hidden = def.type !== 'money' && !words;
        byId('itpMoneyProps').querySelectorAll('input').forEach(function (i) { i.parentElement.hidden = words; });
        byId('itpTextProp').hidden = f.key !== 'sign.area';
    }
    function onProp(e) {
        var input = e.target.closest('[data-prop]'), f = S.layout.fields[S.selected];
        if (!input || !f) return;
        var prop = input.dataset.prop;
        if (prop === 'size') {
            var n = Number(input.value);
            if (!(n >= 5 && n <= 80)) return;
            f.size = n;
        } else f[prop] = input.type === 'checkbox' ? input.checked : input.value;
        changed();
        draw();
    }

    /* ---------- items table ---------- */
    function drawTable(start) {
        var previous = S.layout.table;
        var t = previous || {
            maxRows: 10, size: S.paper === 'A5' ? 8 : 10, bold: false, color: '#000000', currency: 'auto', separator: true,
            columns: COLUMN_KEYS.map(function (k) { return { key: k, w: COLUMN_WIDTHS[k] / 100, align: k === 'title' ? 'right' : 'center' }; })
        };
        var from = { x: clamp(start.x, 0, 1), y: clamp(start.y, 0, 1) };
        function apply(e) {
            var p = point(e), x = clamp(p.x, 0, 1), y = clamp(p.y, 0, 1);
            t.x = Math.min(from.x, x); t.y = Math.min(from.y, y);
            t.w = Math.abs(x - from.x); t.h = Math.abs(y - from.y);
        }
        var old = previous ? { x: previous.x, y: previous.y, w: previous.w, h: previous.h } : null;
        track(function (e) {
            apply(e);
            S.layout.table = t;
            renderOverlay();
        }, function (e) {
            apply(e);
            S.drawing = false;
            if (t.w < 0.05 || t.h < 0.03) {
                S.layout.table = previous;
                if (previous) Object.assign(previous, old);
                toast('warning', 'محدوده خیلی کوچک بود؛ دوباره بکشید.');
            } else {
                S.layout.table = t;
                changed();
            }
            renderTableProps();
            update();
        });
    }
    function renderTableProps() {
        var t = S.layout.table;
        byId('itpTableProps').hidden = !t;
        byId('itpDrawTable').textContent = S.drawing ? 'حالا روی تصویر بکشید… (انصراف)' : t ? 'رسم دوباره محدوده' : 'رسم محدوده جدول';
        if (!t) return;
        byId('itpMaxRows').value = t.maxRows;
        d.querySelectorAll('[data-table]').forEach(function (input) {
            if (!input.matches('input, select')) return;
            if (input.type === 'checkbox') input.checked = !!t[input.dataset.table];
            else input.value = t[input.dataset.table];
        });
        var list = byId('itpColumns');
        list.replaceChildren();
        COLUMN_KEYS.forEach(function (key) {
            var column = t.columns.find(function (c) { return c.key === key; });
            var row = make('div', 'itp-column'), label = make('label', 'itp-check'), check = make('input'), width = make('input', 'sct-input');
            check.type = 'checkbox'; check.checked = !!column; check.dataset.column = key;
            label.appendChild(check);
            label.appendChild(d.createTextNode(' ' + T.columnLabels[key]));
            width.type = 'number'; width.min = 1; width.max = 100; width.disabled = !column; width.dataset.width = key;
            width.value = column ? Math.round(column.w * 100) : COLUMN_WIDTHS[key];
            width.setAttribute('aria-label', 'عرض ستون ' + T.columnLabels[key] + ' (درصد)');
            row.appendChild(label);
            row.appendChild(width);
            list.appendChild(row);
        });
    }
    function onTableInput(e) {
        var t = S.layout.table, input = e.target;
        if (!t) return;
        if (input.id === 'itpMaxRows') {
            var rows = Math.round(Number(input.value));
            if (!(rows >= 1 && rows <= 60)) return;
            t.maxRows = rows;
        } else if (input.dataset.column) {
            if (e.type !== 'change') return;
            var key = input.dataset.column;
            if (input.checked) {
                t.columns.push({ key: key, w: COLUMN_WIDTHS[key] / 100, align: key === 'title' ? 'right' : 'center' });
                t.columns.sort(function (a, b) { return COLUMN_KEYS.indexOf(a.key) - COLUMN_KEYS.indexOf(b.key); });
            } else if (t.columns.length > 1) {
                t.columns = t.columns.filter(function (c) { return c.key !== key; });
            } else toast('warning', 'جدول حداقل یک ستون می‌خواهد.');
            renderTableProps();
        } else if (input.dataset.width) {
            var percent = Number(input.value), column = t.columns.find(function (c) { return c.key === input.dataset.width; });
            if (!column || !(percent >= 1 && percent <= 100)) return;
            column.w = percent / 100;
        } else if (input.dataset.table) {
            var prop = input.dataset.table;
            if (prop === 'size') {
                var size = Number(input.value);
                if (!(size >= 5 && size <= 80)) return;
                t.size = size;
            } else t[prop] = input.type === 'checkbox' ? input.checked : input.value;
        } else return;
        changed();
        update();
    }

    /* ---------- image ---------- */
    function ratioWarning() {
        var box = byId('itpImageWarn');
        if (!S.image) { box.hidden = true; return; }
        var want = S.orientation === 'portrait' ? 1 / PAPER_RATIO : PAPER_RATIO;
        var got = S.image.width / S.image.height;
        var minWidth = (S.paper === 'A4' ? 1654 : 1166) * (S.orientation === 'landscape' ? PAPER_RATIO : 1);
        var text = [];
        if (Math.abs(got / want - 1) > 0.03) text.push('نسبت ابعاد تصویر با کاغذ انتخاب‌شده یکی نیست و تصویر کشیده می‌شود. اندازه و جهت کاغذ را بررسی کنید.');
        if (S.image.width < minWidth * 0.98) text.push('کیفیت تصویر برای چاپ کم است و ممکن است تار دیده شود.');
        box.textContent = text.join(' ');
        box.hidden = !text.length;
    }
    function imageInfo() {
        byId('itpImageInfo').textContent = S.image
            ? 'ابعاد تصویر: ' + T.fa(S.image.width) + '×' + T.fa(S.image.height) + ' پیکسل' + (S.imageBase64 ? ' — هنوز ذخیره نشده' : '')
            : '';
        byId('itpDelete').hidden = !S.hasStored;
        byId('itpPick').textContent = S.image ? 'جایگزینی تصویر (JPG / PNG)' : 'انتخاب تصویر (JPG / PNG)';
    }
    function chooseFile(file) {
        if (!file) return;
        if (!/^image\/(png|jpeg)$/.test(file.type)) { toast('error', 'فقط تصویر JPG یا PNG پذیرفته می‌شود.'); return; }
        if (file.size > MAX_BYTES) { toast('error', 'حجم تصویر بیشتر از ۸ مگابایت است. آن را با فرمت JPG و کیفیت حدود ۹۰ ذخیره کنید.'); return; }
        if (S.image && !w.confirm('طرح فعلی با تصویر جدید جایگزین شود؟ جای فیلدها و جدول حفظ می‌شود و تا وقتی ذخیره نکنید چیزی در سامانه عوض نمی‌شود.')) return;
        var reader = new FileReader();
        reader.onerror = function () { toast('error', 'فایل خوانده نشد.'); };
        reader.onload = function () {
            var url = String(reader.result), img = new Image();
            img.onerror = function () { toast('error', 'این فایل تصویر سالمی نیست.'); };
            img.onload = function () {
                if (img.width > 10000 || img.height > 10000) { toast('error', 'ابعاد تصویر بیش از حد بزرگ است.'); return; }
                /* A first upload picks the orientation from the picture; a replacement keeps the chosen paper. */
                if (!S.image) S.orientation = img.width > img.height ? 'landscape' : 'portrait';
                S.image = img;
                S.imageBase64 = url.slice(url.indexOf(',') + 1);
                byId('itpOrientation').value = S.orientation;
                changed();
                imageInfo(); ratioWarning(); showStep(S.step);
            };
            img.src = url;
        };
        reader.readAsDataURL(file);
    }

    /* ---------- sample invoice ---------- */
    function sampleStatus(text) { byId('itpSampleStatus').textContent = text || ''; }
    function loadSampleList(search, autoSelect) {
        var seq = ++S.listSeq;
        sampleStatus('در حال دریافت فاکتورها...');
        var query = new URLSearchParams({ pageIndex: 0, pageSize: 30, searchText: search || '' });
        w.ajaxAuthCall('GET', '/Invoice/GetInvoices?' + query.toString(), null).then(function (res) {
            if (seq !== S.listSeq) return;
            if (!res || !Array.isArray(res.items)) throw new Error('پاسخ فهرست فاکتورها نامعتبر است.');
            var select = byId('itpSample'), previous = select.value;
            select.replaceChildren(new Option('بدون نمونه (نمایش نام فیلدها)', ''));
            res.items.forEach(function (r) {
                select.appendChild(new Option(T.fa(r.invoiceNumber) + ' — ' + (r.familyTitle || '') + ' — ' + T.fa(r.date || ''), r.id));
            });
            sampleStatus(res.items.length ? '' : 'فاکتوری پیدا نشد.');
            if (autoSelect && res.items.length) { select.value = String(res.items[0].id); loadSample(select.value); }
            else if (previous && res.items.some(function (r) { return String(r.id) === previous; })) select.value = previous;
            else if (previous) loadSample('');
        }).catch(function (err) {
            if (seq === S.listSeq) sampleStatus(T.errorText(err));
        });
    }
    function loadSample(id) {
        var seq = ++S.sampleSeq;
        S.data = null;
        draw();
        if (!id) { sampleStatus(''); return; }
        sampleStatus('در حال دریافت اطلاعات فاکتور...');
        T.getPrintData(id).then(function (data) {
            if (seq !== S.sampleSeq) return;
            S.data = data;
            sampleStatus('');
            draw();
        }).catch(function (err) {
            if (seq === S.sampleSeq) sampleStatus(T.errorText(err));
        });
    }

    /* ---------- steps ---------- */
    function showStep(step) {
        if (step > 1 && !S.image) { toast('warning', 'اول تصویر طرح فاکتور را انتخاب کنید.'); step = 1; }
        S.step = step;
        S.drawing = false;
        d.querySelectorAll('[data-panel]').forEach(function (p) {
            if (p.id !== 'itpProps') p.hidden = p.getAttribute('data-panel').split(' ').indexOf(String(step)) < 0;
        });
        d.querySelectorAll('.sct-step').forEach(function (b) {
            var n = Number(b.dataset.step);
            b.classList.toggle('is-current', n === step);
            b.classList.toggle('is-done', n < step);
            if (n === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
        byId('itpPrev').disabled = step === 1;
        byId('itpNext').hidden = step === 4;
        byId('itpSummary').textContent = T.fa(S.layout.fields.length) + ' فیلد روی طرح است. ' +
            (S.layout.table ? 'جدول اقلام: ' + T.fa(S.layout.table.maxRows) + ' ردیف در هر صفحه.' : 'جدول اقلام تعریف نشده است؛ اقلام فاکتور چاپ نمی‌شوند.');
        renderProps();
        renderTableProps();
        update();
    }

    function save() {
        if (S.saving) return;
        if (!S.image) { toast('warning', 'اول تصویر طرح فاکتور را انتخاب کنید.'); return; }
        if (!S.layout.table && !w.confirm('جدول اقلام تعریف نشده و اقلام فاکتور چاپ نمی‌شوند. ذخیره شود؟')) return;
        S.saving = true;
        var button = byId('itpSave');
        button.disabled = true;
        button.textContent = 'در حال ذخیره...';
        var sent = S.imageBase64, snapshot = JSON.stringify([S.paper, S.orientation, S.layout]);
        T.call('POST', '/InvoiceTemplate/Save', { imageBase64: sent, paperSize: S.paper, orientation: S.orientation, layout: S.layout }).then(function () {
            S.hasStored = true;
            byId('itpDelete').hidden = false;
            if (S.imageBase64 === sent) S.imageBase64 = null;
            /* Edits made while the request was running are still unsaved. */
            S.dirty = !!S.imageBase64 || snapshot !== JSON.stringify([S.paper, S.orientation, S.layout]);
            imageInfo();
            message('قالب ذخیره شد. از این به بعد دکمه چاپ فاکتور از همین قالب استفاده می‌کند.');
            toast('success', 'قالب فاکتور ذخیره شد.');
        }).catch(function (err) {
            message('قالب ذخیره نشد: ' + T.errorText(err), 'error');
            toast('error', T.errorText(err));
        }).then(function () {
            S.saving = false;
            button.disabled = false;
            button.textContent = 'ذخیره قالب';
        });
    }
    function removeTemplate() {
        if (S.saving) return;
        if (!w.confirm('قالب فاکتور حذف شود؟ تصویر طرح، جای فیلدها و جدول پاک می‌شوند و چاپ فاکتور به حالت معمول برمی‌گردد.')) return;
        S.saving = true; // blocks a save while the removal is running
        var button = byId('itpDelete');
        button.disabled = true;
        byId('itpSave').disabled = true;
        T.call('DELETE', '/InvoiceTemplate/Delete').then(function () {
            S.hasStored = false; S.image = null; S.imageBase64 = null; S.dirty = false; S.selected = -1;
            S.layout = { fields: [], table: null };
            imageInfo(); ratioWarning(); renderPalette(); showStep(1);
            message('قالب حذف شد. چاپ فاکتور دوباره به حالت معمول انجام می‌شود.');
            toast('success', 'قالب فاکتور حذف شد.');
        }).catch(function (err) {
            message('قالب حذف نشد: ' + T.errorText(err), 'error');
            toast('error', T.errorText(err));
        }).then(function () {
            S.saving = false;
            button.disabled = false;
            byId('itpSave').disabled = false;
        });
    }
    function test(kind) {
        if (!S.image) { toast('warning', 'اول تصویر طرح فاکتور را انتخاب کنید.'); return; }
        if (!S.data) { toast('warning', 'برای خروجی آزمایشی، یک فاکتور را از بالای پیش‌نمایش انتخاب کنید.'); return; }
        T.loadFonts().then(function () {
            var doc = T.render(options()), name = 'Invoice-' + S.data.invoiceNumber + '-test';
            return kind === 'pdf' ? T.savePdf(doc, name) : T.savePngs(doc, name);
        }).catch(function (err) { toast('error', T.errorText(err)); });
    }

    /* ---------- help ---------- */
    var opener = null;
    function openHelp(section, from) {
        var drawer = byId('itpHelp');
        opener = from;
        drawer.hidden = false;
        drawer.querySelectorAll('[data-help]').forEach(function (s) { s.classList.toggle('is-target', section !== 'all' && s.getAttribute('data-help') === section); });
        var target = section !== 'all' && drawer.querySelector('[data-help="' + section + '"]');
        if (target) target.scrollIntoView({ block: 'nearest' }); else drawer.querySelector('.sct-help-body').scrollTop = 0;
        drawer.querySelector('.sct-help-head [data-help-close]').focus();
    }
    function closeHelp() {
        byId('itpHelp').hidden = true;
        if (opener) opener.focus();
    }

    /* ---------- start ---------- */
    function load() {
        byId('itpRetry').hidden = true;
        byId('itpWork').hidden = true;
        message('در حال دریافت اطلاعات قالب...');
        /* Every part must arrive: editing without the stored template would overwrite it on save. */
        Promise.all([
            T.call('GET', '/InvoiceTemplate/Fields'),
            T.getState(),
            T.call('GET', '/Tag/GetAllForFamily'),
            T.loadFonts(),
            T.loadLogo()
        ]).then(function (r) {
            var seen = {};
            var tags = (Array.isArray(r[2]) ? r[2] : []).filter(function (t) {
                if (seen[t.groupId]) return false; seen[t.groupId] = true; return true;
            }).map(function (t) { return { key: 'tag.family.' + t.groupId, label: t.groupTitle, group: 'تگ‌های مشتری', type: 'text' }; });
            S.fields = (r[0] || []).concat(tags);
            S.byKey = {};
            S.fields.forEach(function (f) { S.byKey[f.key] = f; });
            S.logo = r[4];
            var state = r[1];
            if (!state || !state.exists) return null;
            var t = state.template;
            S.hasStored = true;
            S.paper = t.paperSize;
            S.orientation = t.orientation;
            S.layout = { fields: t.layout.fields || [], table: t.layout.table || null };
            return T.getImageBlob().then(T.imageFromBlob).then(function (img) { S.image = img; });
        }).then(function () {
            message(S.logo ? '' : 'لوگوی آتلیه ثبت نشده است؛ اگر فیلد لوگو را بگذارید خالی چاپ می‌شود.', 'warn');
            byId('itpPaper').value = S.paper;
            byId('itpOrientation').value = S.orientation;
            byId('itpWork').hidden = false;
            imageInfo(); ratioWarning(); renderPalette();
            showStep(S.hasStored ? 2 : 1);
            loadSampleList('', true);
        }).catch(function (err) {
            message(T.errorText(err), 'error');
            byId('itpRetry').hidden = false;
        });
    }

    d.addEventListener('DOMContentLoaded', function () { d.title = 'قالب فاکتور'; });
    root.addEventListener('click', function (e) {
        var t;
        if ((t = e.target.closest('[data-help-open]'))) { openHelp(t.getAttribute('data-help-open'), t); return; }
        if (e.target.closest('[data-help-close]')) { closeHelp(); return; }
        if ((t = e.target.closest('.sct-step'))) { if (!byId('itpWork').hidden) showStep(Number(t.dataset.step)); return; }
        if ((t = e.target.closest('.itp-chip')) && !t.dataset.dragged) addField(t.dataset.key);
    });
    d.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!byId('itpHelp').hidden) closeHelp();
        else if (S.drawing) { S.drawing = false; renderTableProps(); update(); }
    });
    byId('itpIntroStart').addEventListener('click', function () {
        try { w.localStorage.setItem(INTRO_KEY, '1'); } catch (x) { /* private mode */ }
        byId('itpIntro').hidden = true;
    });
    byId('itpRetry').addEventListener('click', load);
    byId('itpPick').addEventListener('click', function () { byId('itpFile').click(); });
    byId('itpFile').addEventListener('change', function () { chooseFile(this.files[0]); this.value = ''; });
    var stage = root.querySelector('.itp-stage-wrap');
    stage.addEventListener('dragover', function (e) { e.preventDefault(); });
    stage.addEventListener('drop', function (e) { e.preventDefault(); chooseFile(e.dataTransfer.files[0]); });
    byId('itpPaper').addEventListener('change', function () { S.paper = this.value; changed(); ratioWarning(); draw(); });
    byId('itpOrientation').addEventListener('change', function () { S.orientation = this.value; changed(); ratioWarning(); draw(); });
    byId('itpOverlay').addEventListener('pointerdown', onOverlayDown);
    byId('itpOverlay').addEventListener('keydown', onOverlayKey);
    byId('itpPalette').addEventListener('pointerdown', onPaletteDown);
    byId('itpProps').addEventListener('input', onProp);
    byId('itpProps').addEventListener('change', onProp);
    byId('itpRemoveField').addEventListener('click', function () { removeField(S.selected); });
    byId('itpTableProps').addEventListener('input', onTableInput);
    byId('itpTableProps').addEventListener('change', onTableInput);
    byId('itpDrawTable').addEventListener('click', function () { S.drawing = !S.drawing; renderTableProps(); renderOverlay(); });
    byId('itpRemoveTable').addEventListener('click', function () {
        if (!w.confirm('جدول اقلام از قالب حذف شود؟')) return;
        S.layout.table = null; changed(); renderTableProps(); update();
    });
    byId('itpSample').addEventListener('change', function () { loadSample(this.value); });
    var searchTimer = 0;
    byId('itpSampleSearch').addEventListener('input', function () {
        var value = this.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () { loadSampleList(value.trim(), false); }, 400);
    });
    byId('itpSave').addEventListener('click', save);
    byId('itpDelete').addEventListener('click', removeTemplate);
    byId('itpTestPdf').addEventListener('click', function () { test('pdf'); });
    byId('itpTestPng').addEventListener('click', function () { test('png'); });
    byId('itpPrev').addEventListener('click', function () { showStep(S.step - 1); });
    byId('itpNext').addEventListener('click', function () { showStep(S.step + 1); });
    w.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

    var seenIntro = false;
    try { seenIntro = w.localStorage.getItem(INTRO_KEY) === '1'; } catch (x) { /* private mode */ }
    byId('itpIntro').hidden = seenIntro;
    load();
})(window, document);
