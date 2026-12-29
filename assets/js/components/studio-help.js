/* Studio help engine: page tutorial drawer, guided tour ("spotlight"), "show me" links, search, ?help= deep links.
   One file for every shell (staff pages with MasPage.Master, Panels/Admin, Panels/Customer). Content comes only from the API
   (Help/Page, Help/Search); when the API fails an error is shown, never substitute content. Tour targets are elements with
   data-help-target="..." (the template editors' own data-help attributes are unrelated). Text from the API is rendered with
   textContent; tutorial HTML goes through the allow-list sanitizer below (the server sanitizes too). */
(function () {
    'use strict';
    if (window.StudioHelp) return;

    var script = document.currentScript;
    var API = (script && script.getAttribute('data-api')) || (typeof window.baseUrl === 'string' ? window.baseUrl : '');
    API = String(API || '').replace(/\/+$/, '');
    var SITE_ROOT = (function () {
        var src = (script && script.src) || '';
        var i = src.indexOf('/assets/js/components/');
        return i > -1 ? src.slice(0, i + 1) : '/';
    })();
    var path = location.pathname.toLowerCase();
    var AUDIENCE = path.indexOf('/panels/admin/') > -1 ? 'Platform' : path.indexOf('/panels/customer/') > -1 ? 'Customer' : 'Staff';
    var TOKEN_KEY = AUDIENCE === 'Platform' ? 'login-admin' : AUDIENCE === 'Customer' ? 'login-customer' : 'login';
    var PAGE_KEY = (document.body && document.body.getAttribute('data-help-page')) ||
        (location.pathname.split('/').pop() || '').replace(/\.aspx$/i, '').toLowerCase();
    var CACHE_MS = 10 * 60 * 1000;
    var state = { env: null, loading: false, error: null, open: false, seq: 0, opener: null };
    var els = {};
    var tour = null;

    /* ---------- small helpers ---------- */
    function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function fa(v) { return String(v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage may be blocked */ } }
    function token() {
        try {
            var raw = localStorage.getItem(TOKEN_KEY); if (!raw) return '';
            var o = JSON.parse(raw); var d = o && o.data !== undefined ? o.data : o;
            if (typeof d === 'string') d = JSON.parse(d);
            return (d && d.token) || '';
        } catch (e) { return ''; }
    }
    function pageUrl(key, section) {
        var prefix = AUDIENCE === 'Platform' ? 'Panels/Admin/' : AUDIENCE === 'Customer' ? 'Panels/Customer/' : '';
        return SITE_ROOT + prefix + key + '.aspx' + (section ? '?help=' + encodeURIComponent(section) : '');
    }

    /* ---------- API (fetch with the audience's own token) ---------- */
    /* With a body the request is a JSON POST. */
    function request(route, asBlob, body) {
        var t = token();
        if (!t) return Promise.reject({ kind: 'auth', message: 'نشست شما معتبر نیست؛ دوباره وارد شوید.' });
        var options = { headers: { Authorization: 'Bearer ' + t, Accept: asBlob ? 'image/*' : 'application/json' } };
        if (body !== undefined) { options.method = 'POST'; options.headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(body); }
        return fetch(API + route, options).then(function (r) {
            if (asBlob) return r.ok ? r.blob() : Promise.reject({ kind: 'http', message: 'تصویر دریافت نشد.' });
            return r.json().catch(function () { return null; }).then(function (j) {
                if (j && typeof j.success === 'boolean') return j;
                return Promise.reject({ kind: 'http', status: r.status, message: r.status === 401 ? 'نشست شما معتبر نیست؛ دوباره وارد شوید.' : r.status === 403 ? 'اجازهٔ دیدن این آموزش را ندارید.' : r.status === 429 ? 'تعداد درخواست‌ها زیاد است؛ چند دقیقهٔ دیگر دوباره تلاش کنید.' : 'پاسخ سرور نامعتبر است.' });
            });
        }, function () { return Promise.reject({ kind: 'net', message: 'ارتباط با سرور برقرار نشد؛ اینترنت را بررسی کنید.' }); });
    }

    /* ---------- sanitizer (client side allow-list, mirrors the server) ---------- */
    var ALLOWED = { P: 1, BR: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, UL: 1, OL: 1, LI: 1, H3: 1, H4: 1, BLOCKQUOTE: 1, CODE: 1, HR: 1, A: 1, IMG: 1 };
    var SAFE_HREF = /^(https?:\/\/[^\s<>"']+|\/[^\s<>"']*|#show-[A-Za-z0-9_.\-]{1,80}|Guide\/[A-Za-z0-9_\-]+\.html|[A-Za-z0-9_\-./]+\.aspx(\?[A-Za-z0-9_\-=&%.]*)?(#[A-Za-z0-9_\-]*)?)$/;
    var GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    function cleanNode(src, out) {
        Array.prototype.forEach.call(src.childNodes, function (n) {
            if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue)); return; }
            if (n.nodeType !== 1) return;
            var tag = n.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'TEMPLATE') return;
            if (!ALLOWED[tag]) { cleanNode(n, out); return; }
            var el;
            if (tag === 'A') {
                el = document.createElement('a');
                var href = (n.getAttribute('href') || '').trim();
                if (SAFE_HREF.test(href)) {
                    if (href.charAt(0) !== '#') el.setAttribute('rel', 'noopener');
                    if (/^https?:|\.html$/i.test(href)) el.setAttribute('target', '_blank');
                    if (href.charAt(0) !== '#' && !/^https?:|^\//.test(href)) href = SITE_ROOT + (AUDIENCE === 'Platform' ? 'Panels/Admin/' : AUDIENCE === 'Customer' ? 'Panels/Customer/' : '') + href;
                    el.setAttribute('href', href);
                }
            } else if (tag === 'IMG') {
                var key = (n.getAttribute('data-help-img') || '').trim();
                if (!GUID.test(key)) return;
                el = document.createElement('img'); el.setAttribute('data-help-img', key.toLowerCase()); el.alt = '';
                loadImage(el, key);
                out.appendChild(el); return;
            } else el = document.createElement(tag.toLowerCase());
            cleanNode(n, el);
            out.appendChild(el);
        });
        return out;
    }
    function sanitizeToFragment(html) {
        var frag = document.createDocumentFragment();
        if (!html) return frag;
        var doc = new DOMParser().parseFromString('<body>' + html, 'text/html');
        return cleanNode(doc.body, frag);
    }
    var imgCache = {};
    function loadImage(img, key) {
        key = String(key).toLowerCase();
        var p = imgCache[key] || (imgCache[key] = request('/Help/Image?key=' + encodeURIComponent(key), true).then(function (b) { return URL.createObjectURL(b); }));
        p.then(function (url) { img.src = url; }, function () { delete imgCache[key]; img.alt = 'تصویر بارگذاری نشد'; });
    }

    /* ---------- content rendering (also used by the admin live preview) ---------- */
    function linkTo(text, page, section, doc) {
        var a = h('a', null, text);
        if (page) a.href = pageUrl(page, section);
        return a;
    }
    function screenshot(step) {
        if (!step.imageKey) return null;
        var wrap = h('div', 'sh-step-img'); var shot = h('div', 'sh-shot'); var img = h('img'); img.alt = ''; loadImage(img, step.imageKey); shot.appendChild(img);
        (step.callouts || []).forEach(function (c) {
            var m = h('span', 'sh-callout', fa(c.n)); m.style.left = c.x + '%'; m.style.top = c.y + '%'; m.setAttribute('aria-hidden', 'true'); shot.appendChild(m);
        });
        wrap.appendChild(shot);
        if ((step.callouts || []).length) {
            var ul = h('ul', 'sh-legend');
            step.callouts.forEach(function (c) { var li = h('li'); li.appendChild(h('b', null, fa(c.n))); li.appendChild(document.createTextNode(c.text || '')); ul.appendChild(li); });
            wrap.appendChild(ul);
        }
        return wrap;
    }
    function renderContent(host, c, opts) {
        opts = opts || {};
        host.textContent = '';
        if (c.summary) host.appendChild(h('p', 'sh-summary', c.summary));
        if ((c.steps || []).length && !opts.noTourButton) {
            var tb = h('button', 'sh-btn primary', '▶ شروع تور راهنما (' + fa(c.steps.length) + ' مرحله)'); tb.type = 'button'; tb.setAttribute('data-sh-tour', '1');
            tb.style.marginBottom = '14px'; host.appendChild(tb);
        }
        if ((c.prerequisites || []).length) {
            var box = h('div', 'sh-box'); box.appendChild(h('h3', null, 'پیش‌نیازها (ابتدا این‌ها را انجام دهید)'));
            var ul = h('ul', 'sh-checks');
            c.prerequisites.forEach(function (p, i) {
                var li = h('li'); var id = 'shpre' + i; var cb = h('input'); cb.type = 'checkbox'; cb.id = id;
                var sk = 'sh-pre:' + PAGE_KEY + ':' + i; cb.checked = lsGet(sk) === '1'; cb.addEventListener('change', function () { lsSet(sk, cb.checked ? '1' : '0'); });
                var lab = h('label'); lab.htmlFor = id; lab.appendChild(document.createTextNode(p.text + ' '));
                if (p.linkPage) lab.appendChild(linkTo('← رفتن به صفحه', p.linkPage, p.linkSection));
                li.appendChild(cb); li.appendChild(lab); ul.appendChild(li);
            });
            box.appendChild(ul); host.appendChild(box);
        }
        (c.sections || []).forEach(function (s) {
            var sec = h('section', 'sh-sec'); if (s.key) sec.setAttribute('data-sh-section', s.key);
            if (s.title) sec.appendChild(h('h3', null, s.title));
            var body = h('div'); body.appendChild(sanitizeToFragment(s.html)); sec.appendChild(body); host.appendChild(sec);
        });
        if ((c.steps || []).some(function (s) { return s.imageKey; })) {
            var shots = h('section', 'sh-sec'); shots.appendChild(h('h3', null, 'تصاویر راهنما'));
            c.steps.forEach(function (s) { var n = screenshot(s); if (n) { shots.appendChild(h('p', null, s.title || '')); shots.appendChild(n); } });
            host.appendChild(shots);
        }
        if ((c.examples || []).length) {
            var ex = h('section', 'sh-sec'); ex.setAttribute('data-sh-section', 'examples'); ex.appendChild(h('h3', null, 'مثال عملی'));
            c.examples.forEach(function (e) {
                ex.appendChild(h('h4', null, e.title || ''));
                var b = h('div'); b.appendChild(sanitizeToFragment(e.html)); ex.appendChild(b);
                if ((e.values || []).length) {
                    var t = h('table', 'sh-table'); var tr = h('tr'); tr.appendChild(h('th', null, 'فیلد')); tr.appendChild(h('th', null, 'مقدار')); t.appendChild(tr);
                    e.values.forEach(function (v) { var r = h('tr'); r.appendChild(h('td', null, v.field)); r.appendChild(h('td', null, v.value)); t.appendChild(r); });
                    ex.appendChild(t);
                }
                if (e.result) ex.appendChild(h('p', null, 'نتیجهٔ مورد انتظار: ' + e.result));
            });
            host.appendChild(ex);
        }
        if ((c.faq || []).length) {
            var fq = h('section', 'sh-sec'); fq.setAttribute('data-sh-section', 'faq'); fq.appendChild(h('h3', null, 'پرسش‌های پرتکرار'));
            c.faq.forEach(function (q) { var d = h('details', 'sh-q'); d.appendChild(h('summary', null, q.question)); var b = h('div'); b.appendChild(sanitizeToFragment(q.html)); d.appendChild(b); fq.appendChild(d); });
            host.appendChild(fq);
        }
        if ((c.errors || []).length) {
            var er = h('section', 'sh-sec'); er.setAttribute('data-sh-section', 'errors'); er.appendChild(h('h3', null, 'پیام‌های خطا و راه‌حل'));
            var t2 = h('table', 'sh-table'); var hr = h('tr'); ['پیام', 'معنی', 'راه‌حل'].forEach(function (x) { hr.appendChild(h('th', null, x)); }); t2.appendChild(hr);
            c.errors.forEach(function (e) { var r = h('tr'); [e.message, e.meaning, e.fix].forEach(function (x) { r.appendChild(h('td', null, x)); }); t2.appendChild(r); });
            er.appendChild(t2); host.appendChild(er);
        }
        if ((c.nextSteps || []).length) {
            var ns = h('section', 'sh-sec'); ns.appendChild(h('h3', null, 'گام بعدی')); var nul = h('ul');
            c.nextSteps.forEach(function (n) { var li = h('li'); li.appendChild(linkTo(n.text, n.linkPage, n.linkSection)); nul.appendChild(li); });
            ns.appendChild(nul); host.appendChild(ns);
        }
    }

    /* ---------- "show me" ---------- */
    function findTarget(name) {
        if (!name) return null;
        var list = document.querySelectorAll('[data-help-target]');
        for (var i = 0; i < list.length; i++) {
            if (list[i].getAttribute('data-help-target') === name) {
                var el = list[i], r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) return el;
                /* select2 hides the real <select>; point at its visible container instead */
                var sib = el.nextElementSibling;
                if (sib && /select2-container/.test(sib.className || '')) { r = sib.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return sib; }
            }
        }
        return null;
    }
    function showMe(name) {
        var el = findTarget(name);
        if (!el) return false;
        el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        el.classList.remove('sh-pulse'); void el.offsetWidth; el.classList.add('sh-pulse');
        setTimeout(function () { el.classList.remove('sh-pulse'); }, 3600);
        return true;
    }

    /* ---------- tour ---------- */
    function endTour(done) {
        if (!tour) return;
        ['shade', 'block', 'tip'].forEach(function (k) { if (tour[k] && tour[k].parentNode) tour[k].parentNode.removeChild(tour[k]); });
        window.removeEventListener('resize', tour.onMove); window.removeEventListener('scroll', tour.onMove, true); document.removeEventListener('keydown', tour.onKey, true);
        if (done && state.env) lsSet('sh-done:' + AUDIENCE + ':' + PAGE_KEY, String(state.env.data.versionNo));
        var back = tour.opener; tour = null;
        if (back && back.focus) back.focus();
    }
    function startTour(steps, opener) {
        steps = steps || (state.env && state.env.data.content.steps) || [];
        if (!steps.length) return;
        closeDrawer(true); endTour(false);
        var shade = h('div', 'sh-tour-shade sh-root'); var block = h('div', 'sh-tour-block'); var tip = h('div', 'sh-tip sh-root');
        tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-modal', 'true'); tip.setAttribute('aria-live', 'polite'); tip.tabIndex = -1;
        document.body.appendChild(block); document.body.appendChild(shade); document.body.appendChild(tip);
        tour = { steps: steps, i: 0, shade: shade, block: block, tip: tip, opener: opener || els.btn || null };
        tour.onMove = function () { place(); };
        tour.onKey = function (e) {
            if (e.key === 'Escape') { e.preventDefault(); endTour(false); }
            else if (e.key === 'ArrowLeft' || e.key === 'Enter' && e.target === tour.tip) { e.preventDefault(); go(1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); go(-1); }
            else if (e.key === 'Tab') trap(e, tour.tip);
        };
        window.addEventListener('resize', tour.onMove); window.addEventListener('scroll', tour.onMove, true); document.addEventListener('keydown', tour.onKey, true);
        render();
    }
    function go(d) {
        if (!tour) return;
        var n = tour.i + d;
        if (n >= tour.steps.length) { endTour(true); return; }
        if (n < 0) return;
        tour.i = n; render();
    }
    function render() {
        var s = tour.steps[tour.i], tip = tour.tip; tip.textContent = '';
        tip.appendChild(h('h3', null, s.title || ''));
        var body = h('div', 'sh-tip-body'); body.appendChild(sanitizeToFragment(s.html)); tip.appendChild(body);
        var el = s.target ? findTarget(s.target) : null; tour.el = el;
        if (s.target && !el) tip.appendChild(h('p', 'sh-tip-note', 'این بخش اکنون روی صفحه دیده نمی‌شود (ممکن است پنهان باشد یا به دسترسی شما بستگی داشته باشد).'));
        var sh = screenshot(s); if (sh) tip.appendChild(sh);
        var bar = h('div', 'sh-bar'); var fill = h('i'); fill.style.width = Math.round((tour.i + 1) / tour.steps.length * 100) + '%'; bar.appendChild(fill); tip.appendChild(bar);
        var foot = h('div', 'sh-tip-foot');
        foot.appendChild(h('span', 'sh-progress', 'مرحلهٔ ' + fa(tour.i + 1) + ' از ' + fa(tour.steps.length)));
        var skip = h('button', 'sh-btn', 'رد کردن'); skip.type = 'button'; skip.onclick = function () { endTour(false); };
        var prev = h('button', 'sh-btn', 'قبلی'); prev.type = 'button'; prev.disabled = tour.i === 0; prev.onclick = function () { go(-1); };
        var last = tour.i === tour.steps.length - 1;
        var next = h('button', 'sh-btn primary', last ? 'پایان' : 'بعدی'); next.type = 'button'; next.onclick = function () { go(1); };
        foot.appendChild(skip); foot.appendChild(prev); foot.appendChild(next); tip.appendChild(foot);
        if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' });
        place(); next.focus();
    }
    function place() {
        if (!tour) return;
        var el = tour.el && document.contains(tour.el) ? tour.el : null, shade = tour.shade, tip = tour.tip, pad = 6;
        var vw = innerWidth, vh = innerHeight, tw = tip.offsetWidth, th = tip.offsetHeight;
        if (!el) { shade.style.cssText = 'left:50%;top:50%;width:0;height:0'; tip.style.left = Math.max(12, (vw - tw) / 2) + 'px'; tip.style.top = Math.max(12, (vh - th) / 2) + 'px'; return; }
        var r = el.getBoundingClientRect();
        shade.style.left = (r.left - pad) + 'px'; shade.style.top = (r.top - pad) + 'px'; shade.style.width = (r.width + pad * 2) + 'px'; shade.style.height = (r.height + pad * 2) + 'px';
        var top = r.bottom + 14; if (top + th > vh - 8) top = r.top - th - 14; if (top < 8) top = Math.min(vh - th - 8, Math.max(8, r.bottom + 14));
        var left = r.left + r.width / 2 - tw / 2; left = Math.max(8, Math.min(vw - tw - 8, left));
        tip.style.top = top + 'px'; tip.style.left = left + 'px';
    }
    function trap(e, box) {
        var f = box.querySelectorAll('button,[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])'); f = Array.prototype.filter.call(f, function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) { e.preventDefault(); box.focus(); return; }
        var first = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }

    /* ---------- drawer ---------- */
    function ensureDrawer() {
        if (els.drawer) return;
        var root = h('div', 'sh-root'); els.root = root;
        var back = h('div', 'sh-backdrop'); back.hidden = true; back.addEventListener('click', function () { closeDrawer(); });
        var dr = h('aside', 'sh-drawer'); dr.hidden = true; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-labelledby', 'shTitle'); dr.tabIndex = -1;
        var head = h('div', 'sh-head'); var title = h('h2', null, 'راهنمای این صفحه'); title.id = 'shTitle';
        var x = h('button', 'sh-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'بستن راهنما'); x.onclick = function () { closeDrawer(); };
        head.appendChild(title); head.appendChild(x);
        var search = h('form', 'sh-search'); var inp = h('input'); inp.type = 'search'; inp.placeholder = window.StudioFaq ? 'سوالتان را بنویسید، مثلاً: چطور فاکتور ثبت کنم' : 'جستجو در همهٔ آموزش‌ها…'; inp.setAttribute('aria-label', window.StudioFaq ? 'سوالتان را بنویسید' : 'جستجو در آموزش‌ها'); inp.maxLength = 100;
        var go = h('button', 'sh-btn', 'جستجو'); go.type = 'submit'; search.appendChild(inp); search.appendChild(go);
        search.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(typing); doSearch(inp.value.trim(), true); });
        /* Staff see answers while they type. */
        var typing = 0;
        if (window.StudioFaq) inp.addEventListener('input', function () {
            clearTimeout(typing);
            var q = inp.value.trim();
            if (!q) { searchSeq++; showHome(); } else if (q.length > 2) typing = setTimeout(function () { doSearch(q); }, window.StudioFaq.SEARCH_DELAY);
        });
        var body = h('div', 'sh-body'); body.setAttribute('aria-live', 'polite');
        /* Three places: the questions (staff only), the tutorial of this page, and what replaces both (search results, the support form). */
        var faq = h('div', 'sh-faq-home'), main = h('div'), over = h('div'); over.hidden = true; body.appendChild(faq); body.appendChild(main); body.appendChild(over);
        els.faq = faq; els.main = main; els.over = over;
        var foot = h('div', 'sh-foot'); var center = h('a', 'sh-btn', 'مرکز راهنما'); center.href = SITE_ROOT + (AUDIENCE === 'Staff' ? 'Help.aspx' : '#'); if (AUDIENCE !== 'Staff') center.hidden = true;
        foot.appendChild(center); foot.appendChild(h('span', null, 'کلید F1 یا ? برای باز و بسته کردن'));
        dr.appendChild(head); dr.appendChild(search); dr.appendChild(body); dr.appendChild(foot);
        root.appendChild(back); root.appendChild(dr); document.body.appendChild(root);
        els.back = back; els.drawer = dr; els.title = title; els.body = body; els.input = inp;
        body.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target.closest('[data-sh-tour]') : null; if (t) { startTour(null, t); return; }
            var a = e.target.closest ? e.target.closest('a[href^="#show-"]') : null;
            if (a) { e.preventDefault(); if (!showMe(a.getAttribute('href').slice(6))) toast('این بخش اکنون روی صفحه دیده نمی‌شود.'); }
        });
        dr.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeDrawer(); } else if (e.key === 'Tab') trap(e, dr); });
    }
    function toast(msg) {
        var t = h('div', 'sh-hint sh-root', msg); t.setAttribute('role', 'status'); document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3500);
    }
    function status(text, err, retry) {
        els.main.textContent = ''; var s = h('div', 'sh-state' + (err ? ' err' : ''), text); els.main.appendChild(s);
        if (retry) { var b = h('button', 'sh-btn', 'تلاش دوباره'); b.type = 'button'; b.style.marginTop = '12px'; b.onclick = function () { load(true).then(show); }; s.appendChild(document.createElement('br')); s.appendChild(b); }
    }
    function load(force) {
        var ck = 'sh:v1:' + AUDIENCE + ':' + PAGE_KEY;
        if (!force) { try { var c = JSON.parse(sessionStorage.getItem(ck) || 'null'); if (c && Date.now() - c.t < CACHE_MS) { state.env = c.env; state.error = null; return Promise.resolve(); } } catch (e) { /* ignore */ } }
        var seq = ++state.seq; state.loading = true;
        return request('/Help/Page?pageKey=' + encodeURIComponent(PAGE_KEY)).then(function (env) {
            if (seq !== state.seq) return;
            state.loading = false;
            if (env.success && env.data) { state.env = env; state.error = null; try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), env: env })); } catch (e) { /* quota */ } }
            else { state.env = null; state.error = { missing: env.errorType === 'NotFound' || env.errorType === 3 || /هنوز آموزشی/.test(env.message || ''), message: env.message || 'دریافت آموزش ممکن نشد.' }; }
        }, function (err) { if (seq !== state.seq) return; state.loading = false; state.env = null; state.error = { missing: false, message: err && err.message || 'دریافت آموزش ممکن نشد.' }; });
    }
    function show() {
        if (!els.drawer) return;
        var name = (state.env && state.env.data.title) || 'راهنمای این صفحه', withFaq = !els.faq.hidden;
        els.title.textContent = withFaq ? 'سوالی دارید؟' : name;
        if (state.env) {
            renderContent(els.main, state.env.data.content);
            var meta = h('p', 'sh-meta', 'نسخهٔ ' + fa(state.env.data.versionNo)); els.main.appendChild(meta);
        } else if (state.error) status(state.error.message, !state.error.missing, !state.error.missing);
        if (withFaq) els.main.insertBefore(h('h3', 'sh-faq-title sh-page-help', 'آموزش این صفحه' + (state.env ? ': ' + name : '')), els.main.firstChild);
    }
    /* Back from the search results or the support form. */
    function showHome() { els.over.hidden = true; els.over.textContent = ''; els.faq.hidden = !window.StudioFaq || !!state.section; els.main.hidden = false; }
    function showOver() { els.faq.hidden = true; els.main.hidden = true; els.over.hidden = false; els.body.scrollTop = 0; }
    function backButton() { var b = h('button', 'sh-link', 'بازگشت'); b.type = 'button'; b.onclick = function () { searchSeq++; els.input.value = ''; showHome(); els.input.focus(); }; return b; }
    function ask(text, faqItemId) { searchSeq++; showOver(); window.StudioFaq.askForm(els.over, text, faqItemId, function () { els.input.value = ''; showHome(); els.input.focus(); }); }
    function openDrawer(section, opener) {
        ensureDrawer(); endTour(false);
        state.open = true; state.opener = opener || document.activeElement;
        els.back.hidden = false; els.drawer.hidden = false; document.documentElement.style.overflow = 'hidden';
        /* A link to one section of the tutorial opens the tutorial alone; otherwise the questions come first. */
        state.section = section || ''; els.input.value = ''; showHome();
        if (!els.faq.hidden) window.StudioFaq.renderHome(els.faq, { ask: ask });
        els.title.textContent = els.faq.hidden ? 'راهنمای این صفحه' : 'سوالی دارید؟';
        status('در حال دریافت آموزش…');
        els.drawer.focus();
        load(false).then(function () {
            show();
            if (section && state.env) {
                var t = section === 'tour' ? null : els.body.querySelector('[data-sh-section="' + String(section).replace(/"/g, '') + '"]');
                if (section === 'tour') startTour(null, state.opener); else if (t) { t.classList.add('is-target'); t.scrollIntoView({ block: 'start' }); }
            }
            /* Not on touch: the keyboard would cover the questions. */
            if (els.over.hidden && !matchMedia('(pointer: coarse)').matches) els.input.focus({ preventScroll: true });
        });
    }
    function closeDrawer(silent) {
        if (!els.drawer || els.drawer.hidden) return;
        els.back.hidden = true; els.drawer.hidden = true; state.open = false; document.documentElement.style.overflow = '';
        if (!silent && state.opener && state.opener.focus) try { state.opener.focus(); } catch (e) { /* element gone */ }
    }
    var searchSeq = 0;
    function over(text, err) { els.over.textContent = ''; els.over.appendChild(h('div', 'sh-state' + (err ? ' err' : ''), text)); showOver(); }
    /* Staff: the questions first, tutorials only when asked for (Enter) or when no question fits. */
    function doSearch(q, submitted) {
        var seq = ++searchSeq;
        if (!q) { showHome(); return; }
        if (!window.StudioFaq) { over('در حال جستجو…'); searchHelp(q, els.over, seq, true).then(function () { if (seq === searchSeq) els.over.insertBefore(backButton(), els.over.firstChild); }); return; }
        if (els.over.hidden || submitted) over('در حال جستجو…');
        var questions = h('div');
        window.StudioFaq.renderSearch(questions, q, { ask: ask, stale: function () { return seq !== searchSeq; } }).then(function (count) {
            if (seq !== searchSeq) return;
            var pages = h('div'); els.over.textContent = ''; els.over.appendChild(backButton()); els.over.appendChild(questions); els.over.appendChild(pages);
            window.StudioFaq.askBox(els.over, q, ask); showOver();
            if (submitted || !count) searchHelp(q, pages, seq, !count);
        }, function (err) { if (seq === searchSeq) over(err && err.message || 'جستجو انجام نشد.', true); });
    }
    function searchHelp(q, host, seq, alone) {
        return request('/Help/Search?q=' + encodeURIComponent(q.slice(0, 100))).then(function (env) {
            if (seq !== searchSeq) return;
            host.textContent = '';
            if (!env.success) { if (alone) host.appendChild(h('div', 'sh-state err', env.message || 'جستجو انجام نشد.')); return; }
            if (!env.data.length) { if (alone) host.appendChild(h('div', 'sh-state', 'نتیجه‌ای برای «' + q + '» پیدا نشد.')); return; }
            if (window.StudioFaq) host.appendChild(h('h3', 'sh-faq-title', alone ? 'سوالی پیدا نشد؛ این آموزش‌ها شاید کمک کند' : 'آموزش‌های مرتبط'));
            var ul = h('ul', 'sh-hits');
            env.data.slice(0, window.StudioFaq ? 5 : 30).forEach(function (x) {
                var li = h('li'); var a = h('a', null, x.title); a.href = pageUrl(x.pageKey, window.StudioFaq ? 'page' : ''); li.appendChild(a);
                li.appendChild(h('small', null, x.category)); li.appendChild(h('span', null, x.snippet)); ul.appendChild(li);
            });
            host.appendChild(ul);
        }, function (err) { if (seq === searchSeq && alone) { host.textContent = ''; host.appendChild(h('div', 'sh-state err', err.message || 'جستجو انجام نشد.')); } });
    }

    /* ---------- boot ---------- */
    function isTyping(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
    function onKey(e) {
        if (e.key === 'F1' || (e.key === '?' && !isTyping(e.target) && !e.ctrlKey && !e.metaKey)) {
            e.preventDefault(); if (state.open) closeDrawer(); else openDrawer(null, document.activeElement);
        }
    }
    function hint() {
        var seenKey = 'sh-seen:' + AUDIENCE + ':' + PAGE_KEY;
        if (lsGet(seenKey)) return;
        load(false).then(function () {
            if (!state.env || state.open) return;
            lsSet(seenKey, '1');
            var box = h('div', 'sh-hint sh-root'); box.setAttribute('role', 'status');
            box.appendChild(h('div', null, 'این صفحه آموزش دارد.'));
            var row = h('div', 'sh-hint-row'); var go = h('button', 'sh-btn primary', 'مشاهده'); go.type = 'button'; go.onclick = function () { box.remove(); openDrawer(null, go); };
            var no = h('button', 'sh-btn', 'بعداً'); no.type = 'button'; no.onclick = function () { box.remove(); };
            row.appendChild(go); row.appendChild(no); box.appendChild(row); document.body.appendChild(box); setTimeout(function () { if (box.parentNode) box.remove(); }, 12000);
        });
    }
    /* ?show=<target>: a FAQ answer sent the user here; point at the button it talks about once the page has drawn it. */
    function showOnLanding() {
        var name = new URLSearchParams(location.search).get('show');
        if (!name || !token()) return;
        dropParam('show');
        var until = Date.now() + 10000;
        (function look() {
            var loader = document.getElementById('loader');
            var busy = loader && loader.offsetParent !== null;
            if ((busy || !showMe(name)) && Date.now() < until) setTimeout(look, 300);
        })();
    }
    function dropParam(name) { try { var u = new URL(location.href); u.searchParams.delete(name); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* ignore */ } }
    function init() {
        if (!PAGE_KEY || /^(login|logout|r|payresult)$/.test(PAGE_KEY)) return;
        document.addEventListener('keydown', onKey);
        var btn = document.getElementById('mahyaPageHelp');
        if (btn) { els.btn = btn; }
        else if (token() && !document.body.hasAttribute('data-help-nobutton')) {
            var fab = h('button', 'sh-fab sh-root', '؟ راهنما'); fab.type = 'button'; fab.setAttribute('aria-label', 'راهنمای این صفحه'); fab.onclick = function () { openDrawer(null, fab); }; document.body.appendChild(fab); els.btn = fab;
        }
        showOnLanding();
        var q = new URLSearchParams(location.search).get('help');
        if (q && token()) { openDrawer(q, null); dropParam('help'); }
        else if (token() && !document.body.hasAttribute('data-help-nohint')) setTimeout(hint, 1500);
    }

    window.StudioHelp = {
        pageKey: PAGE_KEY, audience: AUDIENCE,
        open: function (section, opener) { openDrawer(section, opener); return true; },
        close: closeDrawer, startTour: startTour, showMe: showMe, toast: toast, root: SITE_ROOT,
        renderContent: renderContent, sanitizeToFragment: sanitizeToFragment, loadImage: loadImage, screenshot: screenshot, pageUrl: pageUrl, request: request,
        cacheClear: function () { try { Object.keys(sessionStorage).filter(function (k) { return k.indexOf('sh:v1:') === 0; }).forEach(function (k) { sessionStorage.removeItem(k); }); } catch (e) { /* ignore */ } }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
