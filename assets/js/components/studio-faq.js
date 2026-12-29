/* «سوالی دارید؟»: the frequently asked questions of the staff panel, inside the help drawer (studio-help.js) and on Help.aspx.
   Questions come from Faq/List, the search from Faq/Search (everyday wording). A question without an answer goes to support (Faq/Ask) and
   is answered in MyReports.aspx. All text is written with textContent; links are pages of this panel only (the API checks them, and safeUrl again). */
(function (w, d) {
    'use strict';
    var help = w.StudioHelp;
    if (w.StudioFaq || !help || help.audience !== 'Staff') return;

    var CACHE_KEY = 'sh:v1:faq';
    var CACHE_MS = 10 * 60 * 1000;
    var PAGE_LIMIT = 4, POPULAR_LIMIT = 6, SEARCH_DELAY = 350;
    var SAFE_URL = /^[A-Za-z][A-Za-z0-9_\-]*\.aspx(\?[A-Za-z0-9_\-=&%.]*)?(#[A-Za-z0-9_\-]*)?$/;
    /* Pages that are opened from another page of the menu carry its permission. */
    var PARENT = { invoicetemplateeditor: 'settings', contracttemplateeditor: 'settings', addeditproject: 'manageproject', customerprofile: 'family' };
    var EVERYONE = ['personnelprofile', 'help', 'myreports', 'releasenotes'];
    var data = null, loading = null;

    function h(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function button(cls, text, onClick) { var b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
    function keyOf(url) { return String(url).split(/[?#]/)[0].replace(/\.aspx$/i, '').toLowerCase(); }
    function newId() {
        if (w.crypto && w.crypto.randomUUID) return w.crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    }

    /* ---------- what this user can reach (cosmetic only; the API decides) ---------- */
    function isAdmin() { var login = w.StudioAuth && w.StudioAuth.read(); return !!(login && login.role === 'Admin'); }
    function featureOn(key) {
        var has = function (name) { return !!(w.StudioTenantFeatures && w.StudioTenantFeatures.isEnabled(name)); };
        if (key.indexOf('loyalty') === 0) return !!(w.StudioLoyaltyFeature && w.StudioLoyaltyFeature.isEnabled());
        if (key.indexOf('survey') === 0) return has('survey');
        if (key === 'siterequests' || key === 'sitesettings') return has('booking-website');
        if (key.indexOf('staffpay') === 0) return has('staff-pay');
        return true;
    }
    function canOpen(key) {
        if (isAdmin() || EVERYONE.indexOf(key) > -1 || !w.MahyaMenuAccessReady || !w.MahyaGrantedMenuKeys) return true;
        return w.MahyaGrantedMenuKeys.has(key) || w.MahyaGrantedMenuKeys.has(PARENT[key]);
    }
    function links(item) { return item.links.filter(function (l) { return SAFE_URL.test(l.url) && featureOn(keyOf(l.url)); }); }
    /* The first link is the page the question is about: without its module the question makes no sense here. */
    function relevant(item) { return !item.links.length || featureOn(keyOf(item.links[0].url)); }
    function reachable(item) { return links(item).some(function (l) { return canOpen(keyOf(l.url)); }); }

    /* ---------- data ---------- */
    function load() {
        if (data) return Promise.resolve(data);
        try { var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); if (c && Date.now() - c.t < CACHE_MS) { data = c.data; return Promise.resolve(data); } } catch (e) { /* read again */ }
        loading = loading || help.request('/Faq/List').then(function (env) {
            loading = null;
            if (!env.success || !env.data) return Promise.reject({ message: env.message });
            data = env.data;
            try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: data })); } catch (e) { /* quota */ }
            return data;
        }, function (err) { loading = null; return Promise.reject(err); });
        return loading;
    }

    /* ---------- one question ---------- */
    function go(e, link) {
        var target = new URL(link.url, 'http://x/'), here = new URLSearchParams(w.location.search);
        var show = target.searchParams.get('show');
        target.searchParams.delete('show');
        var sameView = Array.from(target.searchParams).every(function (p) { return here.get(p[0]) === p[1]; });
        // Already on that page: point at the button instead of loading the page again (and losing what was typed).
        if (keyOf(link.url) !== help.pageKey || !sameView || !show || e.ctrlKey || e.metaKey || e.button) return;
        e.preventDefault();
        help.close(true);
        if (!help.showMe(show)) help.toast('همین صفحه است؛ این بخش اکنون روی صفحه دیده نمی‌شود.');
    }
    function question(item, onUnhelpful) {
        var box = h('details', 'sh-q sh-faq');
        box.appendChild(h('summary', null, item.question));
        var body = h('div', 'sh-faq-body');
        body.appendChild(h('p', 'sh-faq-answer', item.answer));
        var row = h('div', 'sh-faq-actions'), all = links(item), open = all.filter(function (l) { return canOpen(keyOf(l.url)); });
        open.forEach(function (l, i) {
            var a = h('a', 'sh-btn' + (i ? '' : ' primary'), 'رفتن به «' + l.text + '»');
            a.href = help.root + l.url;
            a.addEventListener('click', function (e) { go(e, l); });
            row.appendChild(a);
        });
        if (all.length && !open.length) body.appendChild(h('p', 'sh-faq-note', 'این صفحه در دسترس شما نیست؛ این کار را از مدیر مجموعه بخواهید.'));
        if (canAsk()) row.appendChild(button('sh-link', 'جوابم را نگرفتم', function () { onUnhelpful(item); }));
        if (row.childNodes.length) body.appendChild(row);
        box.appendChild(body);
        return box;
    }
    function group(host, title, items, onUnhelpful) {
        if (!items.length) return;
        host.appendChild(h('h3', 'sh-faq-title', title));
        items.forEach(function (x) { host.appendChild(question(x, onUnhelpful)); });
    }

    /* ---------- asking support ---------- */
    function canAsk() { return !!(w.StudioSupport && w.StudioSupport.isEnabled && w.StudioSupport.isEnabled()); }
    function askForm(host, text, faqItemId, onBack) {
        host.textContent = '';
        var id = newId(), form = h('form', 'sh-ask'), area = h('textarea'), send = h('button', 'sh-btn primary', 'فرستادن برای پشتیبانی');
        var label = h('label', null, 'سوالتان را بنویسید'), message = h('p', 'sh-ask-message');
        area.id = 'shAsk'; label.htmlFor = 'shAsk'; area.rows = 5; area.maxLength = 4000; area.value = text || '';
        send.type = 'submit'; message.setAttribute('role', 'status');
        area.addEventListener('input', function () { id = newId(); }); // a changed text is a new question, not a retry
        form.append(h('h3', 'sh-faq-title', 'پرسیدن از پشتیبانی'), label, area,
            h('p', 'sh-faq-note', 'هر چه دقیق‌تر بنویسید، جواب بهتری می‌گیرید. پاسخ در «گزارش‌های من» می‌آید.'), message);
        var row = h('div', 'sh-faq-actions'); row.append(send, button('sh-btn', 'بازگشت', onBack)); form.appendChild(row);
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var value = area.value.trim();
            if (!value) { message.className = 'sh-ask-message err'; message.textContent = 'سوالتان را بنویسید.'; area.focus(); return; }
            var version = d.getElementById('supportReportBtn');
            send.disabled = true; message.className = 'sh-ask-message'; message.textContent = 'در حال ارسال…';
            function failed(text) { send.disabled = false; message.className = 'sh-ask-message err'; message.textContent = text || 'ارسال نشد؛ دوباره تلاش کنید.'; }
            help.request('/Faq/Ask', false, {
                clientRequestId: id, question: value, faqItemId: faqItemId || null, pageUrl: w.location.pathname,
                appVersion: version ? version.getAttribute('data-version') : '', viewport: w.innerWidth + 'x' + w.innerHeight
            }).then(function (env) {
                if (!env.success) { failed(env.message); return; }
                host.textContent = '';
                var done = h('div', 'sh-box sh-ask-done'); done.setAttribute('role', 'status'); done.tabIndex = -1;
                done.append(h('h3', null, 'سوالتان فرستاده شد'), h('p', null, 'کد پیگیری: ' + env.data.code + '. وقتی پشتیبانی جواب بدهد، کنار «گزارش‌های من» نشان می‌بینید.'));
                var actions = h('div', 'sh-faq-actions'), mine = h('a', 'sh-btn primary', 'گزارش‌های من'); mine.href = help.root + 'MyReports.aspx';
                actions.append(mine, button('sh-btn', 'بازگشت به سوال‌ها', onBack)); done.appendChild(actions); host.appendChild(done); done.focus();
                w.dispatchEvent(new CustomEvent('studio:support-created', { detail: env.data }));
            }, function (err) { failed(err && err.message); }); // the typed text stays
        });
        host.appendChild(form);
        area.focus();
    }
    function askBox(host, text, onAsk) {
        if (!canAsk()) return;
        var box = h('div', 'sh-box sh-ask-offer');
        box.append(h('span', null, 'جوابتان این‌جا نبود؟'), button('sh-btn', 'از پشتیبانی بپرسید', function () { onAsk(text); }));
        host.appendChild(box);
    }

    /* ---------- views ---------- */
    function failure(host, err, retry) {
        var box = h('div', 'sh-state err', (err && err.message) || 'دریافت سوال‌ها ممکن نشد.');
        box.append(d.createElement('br'), button('sh-btn', 'تلاش دوباره', retry)); host.textContent = ''; host.appendChild(box);
    }
    /* opts.ask(text, faqItemId): shows the form in the caller's own place. */
    function renderHome(host, opts) {
        host.textContent = '';
        load().then(function (list) {
            host.textContent = '';
            var items = list.items.filter(relevant).filter(reachable), unhelpful = function (x) { opts.ask(x.question, x.id); };
            var here = items.filter(function (x) { return links(x).some(function (l) { return keyOf(l.url) === help.pageKey; }); }).slice(0, PAGE_LIMIT);
            var popular = items.filter(function (x) { return x.isPopular && here.indexOf(x) < 0; }).slice(0, POPULAR_LIMIT);
            group(host, 'سوال‌های این صفحه', here, unhelpful);
            group(host, 'سوال‌های پرتکرار', popular, unhelpful);
            var all = h('a', 'sh-link', 'همهٔ سوال‌ها'); all.href = help.root + 'Help.aspx'; host.appendChild(all);
        }, function (err) { failure(host, err, function () { renderHome(host, opts); }); });
    }
    function renderAll(host, opts) {
        host.textContent = 'در حال دریافت سوال‌ها…';
        load().then(function (list) {
            host.textContent = '';
            var unhelpful = function (x) { opts.ask(x.question, x.id); };
            var items = list.items.filter(relevant);
            list.categories.forEach(function (c) {
                var own = items.filter(function (x) { return x.categoryId === c.id; });
                if (!own.length) return;
                var card = h('section', 'sh-card'); card.appendChild(h('h2', null, c.title));
                own.forEach(function (x) { card.appendChild(question(x, unhelpful)); });
                host.appendChild(card);
            });
        }, function (err) { failure(host, err, function () { renderAll(host, opts); }); });
    }
    /* Resolves with the number of questions found. */
    function renderSearch(host, q, opts) {
        return Promise.all([load(), help.request('/Faq/Search?q=' + encodeURIComponent(q.slice(0, 200)))]).then(function (r) {
            if (opts.stale && opts.stale()) return -1;
            if (!r[1].success) return Promise.reject({ message: r[1].message });
            var byId = {}; r[0].items.forEach(function (x) { byId[x.id] = x; });
            var found = r[1].data.map(function (id) { return byId[id]; }).filter(function (x) { return x && relevant(x); });
            host.textContent = '';
            group(host, 'سوال‌های پیداشده', found, function (x) { opts.ask(x.question, x.id); });
            if (found.length) host.querySelector('details').open = true;
            return found.length;
        });
    }

    w.StudioFaq = { SEARCH_DELAY: SEARCH_DELAY, load: load, renderHome: renderHome, renderAll: renderAll, renderSearch: renderSearch, askForm: askForm, askBox: askBox };
})(window, document);
