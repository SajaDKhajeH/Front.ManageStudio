/* Mahya – invoice print template («قالب فاکتور»): API helpers, canvas renderer, PDF/PNG output and the print button.
 * Used by ManageInvoice.aspx, AddEditProject.aspx (print) and InvoiceTemplateEditor.aspx (live preview), so the
 * preview and the printed file are drawn by the same code.
 * Without a studio template the old invoice page is opened (PrintFactor). No demo data: API errors are shown. */
(function (w, d) {
    'use strict';

    var FONT = 'InvTpl';
    var DPI = 300;
    var PAPER = { A4: [595.28, 841.89], A5: [419.53, 595.28] }; // points, portrait
    var LAST_PAGE_ONLY = ['invoice.subtotal', 'invoice.discount', 'invoice.tax', 'invoice.payable', 'finance.paid', 'finance.balance', 'invoice.totalWords'];
    var COLUMN_LABELS = { index: 'ردیف', title: 'شرح', qty: 'تعداد', price: 'قیمت واحد', total: 'جمع' };

    /* ---------- API ---------- */
    function unwrap(res) {
        if (!res || typeof res !== 'object') throw new Error('پاسخ سرور نامعتبر است.');
        if (res.success === false) throw new Error(res.message || 'درخواست در سرور انجام نشد.');
        return Object.prototype.hasOwnProperty.call(res, 'success') ? res.data : res;
    }
    function call(method, route, body) {
        return w.ajaxAuthCall(method, route, body == null ? null : body).then(unwrap);
    }
    function errorText(err) {
        if (err && err.responseJSON && err.responseJSON.message) return err.responseJSON.message;
        if (err && err.status === 404) return 'این قابلیت هنوز در سرور فعال نشده است.';
        if (err && err.status === 403) return 'دسترسی لازم برای این کار را ندارید.';
        if (err && err.status === 413) return 'حجم فایل بیشتر از حد مجاز است.';
        if (err && err.status >= 500) return 'خطای سرور؛ کمی بعد دوباره تلاش کنید.';
        if (err && err.status === 0) return 'خطا در ارتباط با سرور؛ اینترنت را بررسی کنید.';
        return (err && err.message) || 'خطا در ارتباط با سرور';
    }
    function getState() { return call('GET', '/InvoiceTemplate/Get'); }
    function getImageBlob() {
        return w.ajaxAuthCall('GET', '/InvoiceTemplate/Image', null, null, null, true, true).then(function (blob) {
            if (!(blob instanceof Blob) || !blob.size || !/^image\//.test(blob.type)) throw new Error('تصویر قالب از سرور دریافت نشد.');
            return blob;
        });
    }
    function getPrintData(invoiceId) { return call('GET', '/InvoiceTemplate/PrintData?invoiceId=' + encodeURIComponent(invoiceId)); }

    /* ---------- assets ---------- */
    function loadImage(src) {
        return new Promise(function (resolve, reject) {
            var img = new Image();
            img.onload = function () { resolve(img); };
            img.onerror = function () { reject(new Error('تصویر بارگذاری نشد.')); };
            img.src = src;
        });
    }
    function imageFromBlob(blob) {
        var url = URL.createObjectURL(blob);
        return loadImage(url).then(function (img) { URL.revokeObjectURL(url); return img; },
            function (e) { URL.revokeObjectURL(url); throw e; });
    }
    function asset(path) { return new URL(path, d.baseURI).href; }
    var fontsPromise = null, logoPromise = null;
    function loadFonts() {
        if (!fontsPromise) {
            fontsPromise = Promise.all([['400', 'IRANSANSWEB.TTF'], ['700', 'IRANSANSWEB_BOLD.TTF']].map(function (f) {
                return new FontFace(FONT, 'url("' + asset('assets/Fonts/' + f[1]) + '")', { weight: f[0] }).load()
                    .then(function (face) { d.fonts.add(face); });
            })).catch(function () { fontsPromise = null; throw new Error('قلم فارسی چاپ بارگذاری نشد؛ دوباره تلاش کنید.'); });
        }
        return fontsPromise;
    }
    /* Same origin (Files/{host}), so it does not taint the canvas. A studio without a logo prints none. */
    function loadLogo() {
        if (!logoPromise) {
            var host = w.location.hostname.replace(/^www\./i, '');
            logoPromise = loadImage(asset('Files/' + host + '/Logo/logo.png')).catch(function () { return null; });
        }
        return logoPromise;
    }

    /* ---------- formatting ---------- */
    function fa(s) { return String(s).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }); }
    function money(raw, data, opt) {
        if (raw === null || raw === undefined || raw === '') return '';
        var v = Number(raw);
        if (!isFinite(v)) return '';
        var unit = data.isToman ? 'toman' : 'rial', want = opt.currency && opt.currency !== 'auto' ? opt.currency : unit;
        if (unit === 'toman' && want === 'rial') v *= 10;
        if (unit === 'rial' && want === 'toman') v /= 10;
        v = Math.round(v);
        var text = String(Math.abs(v));
        if (opt.separator !== false) text = text.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
        return (v < 0 ? '-' : '') + fa(text) + (opt.showUnit ? ' ' + (want === 'toman' ? 'تومان' : 'ریال') : '');
    }
    function isNumberLike(s) { return /^[\d۰-۹\s\-+\/().:٬،]+$/.test(s); }

    /* ---------- drawing ---------- */
    function setFont(ctx, sizePx, bold) { ctx.font = (bold ? '700 ' : '400 ') + sizePx + 'px ' + FONT + ', Tahoma, sans-serif'; }
    function anchorX(x, width, align) { return align === 'left' ? x : align === 'center' ? x + width / 2 : x + width; }
    function ellipsis(ctx, text, width) {
        if (ctx.measureText(text).width <= width) return text;
        while (text.length && ctx.measureText(text + '…').width > width) text = text.slice(0, -1);
        return text + '…';
    }
    /* Amounts and numbers are never cut: the font shrinks until the whole value fits. */
    function drawFitted(ctx, text, x, y, width, align, sizePx, bold) {
        setFont(ctx, sizePx, bold);
        var measured = ctx.measureText(text).width;
        if (measured > width) setFont(ctx, sizePx * width / measured, bold);
        ctx.direction = isNumberLike(text) ? 'ltr' : 'rtl';
        ctx.textAlign = align;
        ctx.fillText(text, anchorX(x, width, align), y);
    }
    function wrap(ctx, text, width) {
        var lines = [];
        String(text).split(/\r?\n/).forEach(function (paragraph) {
            var line = '';
            paragraph.split(/\s+/).filter(Boolean).forEach(function (word) {
                var next = line ? line + ' ' + word : word;
                if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
                else line = next;
            });
            if (line) lines.push(line);
        });
        return lines;
    }
    /* whole: the text may not be cut (an amount in words), so the font shrinks until every line fits. */
    function drawParagraph(ctx, text, box, align, sizePx, bold, whole) {
        var lineHeight, lines, max;
        for (;;) {
            setFont(ctx, sizePx, bold);
            lineHeight = sizePx * 1.6;
            lines = wrap(ctx, text, box.w);
            max = Math.max(1, Math.floor(box.h / lineHeight + 0.15));
            var fits = lines.length <= max && lines.every(function (l) { return ctx.measureText(l).width <= box.w; });
            if (!whole || fits || sizePx <= 4) break;
            sizePx *= 0.93;
        }
        if (lines.length > max) { lines = lines.slice(0, max); lines[max - 1] = ellipsis(ctx, lines[max - 1] + ' …', box.w); }
        var y = box.y + Math.max(0, (box.h - lines.length * lineHeight) / 2) + lineHeight / 2;
        lines.forEach(function (line) {
            ctx.direction = isNumberLike(line) ? 'ltr' : 'rtl';
            ctx.textAlign = align;
            ctx.fillText(ellipsis(ctx, line, box.w), anchorX(box.x, box.w, align), y);
            y += lineHeight;
        });
    }

    function fieldText(box, type, data) {
        if (box.key === 'sign.area') return box.text || '';
        if (box.key === 'invoice.totalWords') {
            var toman = box.currency === 'toman' || (box.currency !== 'rial' && data.isToman);
            return (toman ? data.totalWordsToman : data.totalWordsRial) || '';
        }
        var raw = data.values ? data.values[box.key] : null;
        if (raw === null || raw === undefined || raw === '') return '';
        return type === 'money' ? money(raw, data, box) : fa(raw);
    }

    function pageCount(layout, data) {
        var t = layout.table, items = (data && data.items) || [];
        return t ? Math.max(1, Math.ceil(items.length / t.maxRows)) : 1;
    }

    /* opt: { paperSize, orientation, layout, data|null, image|null, logo, types: {key:type}, labels: {key:label}, page, pages, dpi } */
    function drawPage(canvas, opt) {
        var paper = PAPER[opt.paperSize] || PAPER.A4;
        var pt = opt.orientation === 'landscape' ? [paper[1], paper[0]] : paper;
        var scale = (opt.dpi || DPI) / 72;
        canvas.width = Math.round(pt[0] * scale);
        canvas.height = Math.round(pt[1] * scale);
        var W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        if (opt.image) ctx.drawImage(opt.image, 0, 0, W, H);
        ctx.textBaseline = 'middle';

        var data = opt.data, page = opt.page || 0, pages = opt.pages || 1, types = opt.types || {};
        (opt.layout.fields || []).forEach(function (f) {
            if (page < pages - 1 && LAST_PAGE_ONLY.indexOf(f.key) >= 0) return;
            var box = { x: f.x * W, y: f.y * H, w: f.w * W, h: f.h * H };
            if (f.key === 'studio.logo') {
                if (opt.logo) {
                    var ratio = Math.min(box.w / opt.logo.width, box.h / opt.logo.height);
                    var lw = opt.logo.width * ratio, lh = opt.logo.height * ratio;
                    var lx = f.align === 'left' ? box.x : f.align === 'center' ? box.x + (box.w - lw) / 2 : box.x + box.w - lw;
                    ctx.drawImage(opt.logo, lx, box.y + (box.h - lh) / 2, lw, lh);
                }
                return;
            }
            var type = types[f.key] || 'text';
            /* With no invoice chosen the editor shows the field's own name, never a made-up value. */
            var text = data ? fieldText(f, type, data) : f.key === 'sign.area' && f.text ? f.text : '«' + ((opt.labels || {})[f.key] || f.key) + '»';
            if (!text) return;
            ctx.fillStyle = f.color;
            var size = f.size * scale;
            if (data && (type === 'money' || type === 'date' || f.key === 'invoice.number'))
                drawFitted(ctx, text, box.x, box.y + box.h / 2, box.w, f.align, size, f.bold);
            else drawParagraph(ctx, text, box, f.align, size, f.bold, !!data && f.key === 'invoice.totalWords');
        });

        var t = opt.layout.table;
        if (!t) return canvas;
        var rowH = t.h * H / t.maxRows, total = t.columns.reduce(function (s, c) { return s + c.w; }, 0) || 1;
        var size = Math.min(t.size * scale, rowH * 0.8), pad = size * 0.35;
        var rows = data ? (data.items || []).slice(page * t.maxRows, (page + 1) * t.maxRows) : [null];
        ctx.fillStyle = t.color;
        rows.forEach(function (item, i) {
            var right = (t.x + t.w) * W, y = t.y * H + rowH * i + rowH / 2;
            t.columns.forEach(function (c) {
                var cw = c.w / total * t.w * W, x = right - cw + pad, width = Math.max(1, cw - 2 * pad);
                right -= cw;
                var text = !item ? '«' + COLUMN_LABELS[c.key] + '»'
                    : c.key === 'index' ? fa(page * t.maxRows + i + 1)
                    : c.key === 'title' ? fa(item.title || '')
                    : c.key === 'qty' ? fa(item.qty)
                    : money(c.key === 'price' ? item.price : item.total, data, t);
                if (c.key === 'title') {
                    setFont(ctx, size, t.bold);
                    ctx.direction = 'rtl';
                    ctx.textAlign = c.align;
                    ctx.fillText(ellipsis(ctx, text, width), anchorX(x, width, c.align), y);
                } else drawFitted(ctx, text, x, y, width, c.align, size, t.bold);
            });
        });
        return canvas;
    }

    /* ---------- files ---------- */
    function toBlob(canvas, type, quality) {
        return new Promise(function (resolve, reject) {
            canvas.toBlob(function (b) { if (b) resolve(b); else reject(new Error('ساخت فایل خروجی انجام نشد (حافظه مرورگر).')); }, type, quality);
        });
    }
    /* A PDF with one full-page JPEG per page: the browser has already shaped the Persian text. */
    function buildPdf(pages, sizePt) {
        var parts = [], offsets = [], length = 0, enc = new TextEncoder();
        function push(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); length += b.length; }
        function obj(n, head, stream) {
            offsets[n] = length;
            push(n + ' 0 obj\n' + head);
            if (stream) { push('\nstream\n'); push(stream); push('\nendstream'); }
            push('\nendobj\n');
        }
        push('%PDF-1.4\n');
        var kids = pages.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ');
        obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
        obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
        pages.forEach(function (p, i) {
            var n = 3 + i * 3, box = sizePt[0] + ' ' + sizePt[1];
            var content = 'q ' + sizePt[0] + ' 0 0 ' + sizePt[1] + ' 0 0 cm /Im0 Do Q';
            obj(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + box + '] /Resources << /XObject << /Im0 ' + (n + 2) + ' 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>');
            obj(n + 1, '<< /Length ' + content.length + ' >>', content);
            obj(n + 2, '<< /Type /XObject /Subtype /Image /Width ' + p.width + ' /Height ' + p.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.jpeg.length + ' >>', p.jpeg);
        });
        var count = 3 + pages.length * 3, xref = length;
        push('xref\n0 ' + count + '\n0000000000 65535 f \n');
        for (var n = 1; n < count; n++) push(('000000000' + offsets[n]).slice(-10) + ' 00000 n \n');
        push('trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
        return new Blob(parts, { type: 'application/pdf' });
    }

    /* Draws every page of one invoice and returns { canvases, pdf(), pngs() }. */
    function render(opt) {
        var pages = pageCount(opt.layout, opt.data), canvases = [];
        for (var i = 0; i < pages; i++) {
            var o = Object.assign({}, opt, { page: i, pages: pages, dpi: DPI });
            canvases.push(drawPage(d.createElement('canvas'), o));
        }
        var paper = PAPER[opt.paperSize] || PAPER.A4;
        var sizePt = opt.orientation === 'landscape' ? [paper[1], paper[0]] : paper;
        return {
            canvases: canvases,
            pdf: function () {
                return Promise.all(canvases.map(function (c) {
                    return toBlob(c, 'image/jpeg', 0.95).then(function (b) { return b.arrayBuffer(); })
                        .then(function (buf) { return { width: c.width, height: c.height, jpeg: new Uint8Array(buf) }; });
                })).then(function (list) { return buildPdf(list, sizePt); });
            },
            pngs: function () { return Promise.all(canvases.map(function (c) { return toBlob(c, 'image/png'); })); }
        };
    }

    function saveBlob(blob, name) {
        var url = URL.createObjectURL(blob), a = d.createElement('a');
        a.href = url; a.download = name; d.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    }
    function savePdf(doc, name) { return doc.pdf().then(function (b) { saveBlob(b, name + '.pdf'); }); }
    function savePngs(doc, name) {
        return doc.pngs().then(function (list) {
            list.forEach(function (b, i) { saveBlob(b, name + (list.length > 1 ? '-' + (i + 1) : '') + '.png'); });
        });
    }

    /* ---------- print button ---------- */
    var known = null;          // true / false once the server answered; null before that or after a failure
    var modalEl = null, bsModal = null, current = null, serial = 0;

    function toastError(message) {
        if (w.toastr) w.toastr.error(message, 'چاپ فاکتور'); else w.alert(message);
    }
    function markButtons() {
        if (!known) return;
        Array.prototype.forEach.call(d.querySelectorAll('[data-invtpl-print]'), function (b) {
            b.title = 'چاپ فاکتور با قالب'; b.setAttribute('aria-label', 'چاپ فاکتور با قالب');
        });
    }
    function refresh() {
        return getState().then(function (s) { known = !!(s && s.exists); markButtons(); return s; },
            function (err) { known = null; throw err; });
    }

    function ensureModal() {
        if (modalEl) return;
        modalEl = d.createElement('div');
        modalEl.className = 'modal fade';
        modalEl.id = 'invTplPrintModal';
        modalEl.tabIndex = -1;
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.setAttribute('aria-labelledby', 'invTplPrintTitle');
        modalEl.innerHTML =
            '<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg"><div class="modal-content" dir="rtl">' +
            '<div class="modal-header"><h3 class="modal-title fs-5" id="invTplPrintTitle">چاپ فاکتور با قالب</h3>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button></div>' +
            '<div class="modal-body" style="background:var(--st-canvas)"><div id="invTplPrintState" role="status" aria-live="polite" class="text-center py-6"></div>' +
            '<div id="invTplPrintPages"></div></div>' +
            '<div class="modal-footer" style="justify-content:flex-start;gap:8px">' +
            '<button type="button" class="btn btn-primary" data-invtpl-out="pdf" disabled>دانلود PDF</button>' +
            '<button type="button" class="btn btn-light-primary" data-invtpl-out="png" disabled>دانلود تصویر PNG</button>' +
            '<button type="button" class="btn btn-light-primary" data-invtpl-out="print" disabled>چاپ</button>' +
            '<button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button></div></div></div>';
        d.body.appendChild(modalEl);
        bsModal = new w.bootstrap.Modal(modalEl);
        modalEl.addEventListener('click', function (e) {
            var b = e.target.closest('[data-invtpl-out]');
            if (b && current) output(b.getAttribute('data-invtpl-out'));
        });
    }
    function setBusy(busy) {
        Array.prototype.forEach.call(modalEl.querySelectorAll('[data-invtpl-out]'), function (b) { b.disabled = busy; });
    }
    function output(kind) {
        var job = current;
        setBusy(true);
        var done = kind === 'pdf' ? savePdf(job.doc, job.name)
            : kind === 'png' ? savePngs(job.doc, job.name)
            : job.pdfUrl ? Promise.resolve().then(function () { w.open(job.pdfUrl, '_blank'); })
            : job.doc.pdf().then(function (b) {
                job.pdfUrl = URL.createObjectURL(b);
                /* If the browser blocks the new tab, the link stays in the dialog. */
                if (!w.open(job.pdfUrl, '_blank')) {
                    var a = d.createElement('a');
                    a.href = job.pdfUrl; a.target = '_blank'; a.rel = 'noopener';
                    a.textContent = 'برای چاپ، فایل PDF را باز کنید';
                    modalEl.querySelector('#invTplPrintState').replaceChildren(a);
                }
            });
        done.catch(function (err) { toastError(errorText(err)); }).then(function () { setBusy(false); });
    }

    function openWithTemplate(invoiceId, template) {
        ensureModal();
        var seq = ++serial, status = modalEl.querySelector('#invTplPrintState'), pages = modalEl.querySelector('#invTplPrintPages');
        if (current && current.pdfUrl) URL.revokeObjectURL(current.pdfUrl);
        current = null;
        status.textContent = 'در حال ساخت فاکتور...';
        pages.replaceChildren();
        setBusy(true);
        bsModal.show();
        Promise.all([getPrintData(invoiceId), getImageBlob().then(imageFromBlob), loadFonts(), loadLogo()]).then(function (r) {
            if (seq !== serial) return;
            var data = r[0], types = {};
            (template.layout.fields || []).forEach(function (f) { types[f.key] = typeOfKey(f.key); });
            var doc = render({
                paperSize: template.paperSize, orientation: template.orientation, layout: template.layout,
                data: data, image: r[1], logo: r[3], types: types
            });
            current = { doc: doc, name: 'Invoice-' + data.invoiceNumber };
            doc.canvases.forEach(function (c) {
                c.style.cssText = 'display:block;width:100%;height:auto;margin:0 auto 12px;box-shadow:0 2px 14px rgba(20,35,65,.15)';
                pages.appendChild(c);
            });
            status.textContent = doc.canvases.length > 1 ? 'این فاکتور ' + fa(doc.canvases.length) + ' صفحه است.' : '';
            setBusy(false);
        }).catch(function (err) {
            if (seq !== serial) return;
            status.textContent = errorText(err);
        });
    }

    /* The type decides formatting; kept here so printing does not need the Admin-only field list. */
    function typeOfKey(key) {
        if (LAST_PAGE_ONLY.indexOf(key) >= 0 && key !== 'invoice.totalWords') return 'money';
        if (key === 'invoice.date' || key === 'project.date' || key === 'session.main.date') return 'date';
        return 'text';
    }

    var opening = false;
    /* invoice: { id, guid } */
    function print(invoice) {
        if (known === false) {
            w.PrintFactor(invoice.guid); // synchronous, so the new tab is not blocked
            refresh().catch(function () { });
            return;
        }
        if (opening) return;
        opening = true;
        refresh().then(function (s) {
            if (s && s.exists) openWithTemplate(invoice.id, s.template);
            /* A slow answer loses the click, and the browser would silently block the new tab. */
            else if (w.navigator.userActivation && !w.navigator.userActivation.isActive) {
                if (w.toastr) w.toastr.info('برای باز شدن فاکتور، دوباره دکمه چاپ را بزنید.', 'چاپ فاکتور');
            } else w.PrintFactor(invoice.guid);
        }).catch(function (err) {
            toastError(errorText(err));
        }).then(function () { opening = false; });
    }

    w.StudioInvoiceTemplate = {
        call: call, errorText: errorText, getState: getState, getImageBlob: getImageBlob, getPrintData: getPrintData,
        imageFromBlob: imageFromBlob, loadFonts: loadFonts, loadLogo: loadLogo,
        drawPage: drawPage, render: render, pageCount: pageCount, savePdf: savePdf, savePngs: savePngs,
        columnLabels: COLUMN_LABELS, typeOfKey: typeOfKey, fa: fa,
        print: print, refresh: refresh, markButtons: markButtons
    };
})(window, document);
