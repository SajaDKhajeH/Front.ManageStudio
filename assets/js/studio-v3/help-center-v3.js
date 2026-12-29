/* Help Center (Help.aspx): frequently asked questions (components/studio-faq.js), table of contents by workflow, search in both.
   Data comes only from the API (Faq/*, Help/Toc, Help/Search). */
(function () {
    'use strict';
    var root = document.getElementById('helpCenterApp');
    if (!root) return;
    var ORDER = ['شروع کار', 'ثبت پروژه', 'مالی و پرداخت', 'قرارداد و چاپ', 'تنظیمات'];
    var grid = document.getElementById('hcGrid'), status = document.getElementById('hcStatus'), hits = document.getElementById('hcHits');
    var seq = 0;

    function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function fa(v) { return String(v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    function link(text, key, section) { var a = h('a', null, text); a.href = window.StudioHelp.pageUrl(key, section); return a; }

    function load() {
        var my = ++seq;
        status.textContent = 'در حال دریافت فهرست آموزش‌ها…'; grid.textContent = '';
        window.StudioHelp.request('/Help/Toc').then(function (env) {
            if (my !== seq) return;
            if (!env.success) { fail(env.message); return; }
            status.textContent = '';
            if (!env.data.length) { status.textContent = 'هنوز آموزشی منتشر نشده است.'; return; }
            var groups = {};
            env.data.forEach(function (x) { (groups[x.category] = groups[x.category] || []).push(x); });
            var names = Object.keys(groups).sort(function (a, b) {
                var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
                return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'fa');
            });
            names.forEach(function (name) {
                var card = h('section', 'sh-card'); card.appendChild(h('h2', null, name));
                var list = h(name === 'شروع کار' ? 'ol' : 'ul');
                groups[name].sort(function (a, b) { return a.sortOrder - b.sortOrder; }).forEach(function (p) {
                    var li = h('li'); li.appendChild(link(p.title, p.pageKey));
                    if (p.stepCount) li.appendChild(h('small', null, ' · تور ' + fa(p.stepCount) + ' مرحله‌ای'));
                    list.appendChild(li);
                });
                card.appendChild(list); grid.appendChild(card);
            });
        }, function (err) { if (my === seq) fail(err && err.message); });
    }
    function fail(msg) {
        status.textContent = '';
        var box = h('div', 'sh-card'); box.setAttribute('role', 'alert');
        box.appendChild(h('p', null, msg || 'دریافت آموزش‌ها ممکن نشد.'));
        var b = h('button', 'sh-btn', 'تلاش دوباره'); b.type = 'button'; b.onclick = load; box.appendChild(b); grid.textContent = ''; grid.appendChild(box);
    }

    /* The list below gives way to the results or the support form. */
    var all = document.getElementById('hcAll'), input = document.getElementById('hcQuery'), searchSeq = 0;
    function back() { searchSeq++; input.value = ''; hits.textContent = ''; status.textContent = ''; all.hidden = false; }
    function backButton() { var b = h('button', 'sh-link', 'بازگشت به همهٔ سوال‌ها و آموزش‌ها'); b.type = 'button'; b.onclick = function () { back(); input.focus(); }; return b; }
    function ask(text, faqItemId) { searchSeq++; status.textContent = ''; all.hidden = true; window.StudioFaq.askForm(hits, text, faqItemId, back); hits.scrollIntoView({ block: 'center' }); }

    document.getElementById('hcSearch').addEventListener('submit', function (e) {
        e.preventDefault();
        var my = ++searchSeq, q = input.value.trim(); hits.textContent = '';
        if (!q) { back(); return; }
        status.textContent = 'در حال جستجو…'; all.hidden = true;
        var questions = h('div'), pages = h('div');
        hits.append(backButton(), questions, pages); window.StudioFaq.askBox(hits, q, ask);
        Promise.all([
            window.StudioFaq.renderSearch(questions, q, { ask: ask, stale: function () { return my !== searchSeq; } }),
            window.StudioHelp.request('/Help/Search?q=' + encodeURIComponent(q))
        ]).then(function (r) {
            if (my !== searchSeq) return;
            var env = r[1];
            status.textContent = !env.success ? env.message || 'جستجو انجام نشد.' : r[0] || env.data.length ? '' : 'نتیجه‌ای برای «' + q + '» پیدا نشد.';
            if (!env.success || !env.data.length) return;
            pages.appendChild(h('h3', 'sh-faq-title', 'آموزش‌های مرتبط'));
            var ul = h('ul', 'sh-hits');
            env.data.slice(0, 10).forEach(function (x) { var li = h('li'); li.appendChild(link(x.title, x.pageKey, 'page')); li.appendChild(h('small', null, x.category)); li.appendChild(h('span', null, x.snippet)); ul.appendChild(li); });
            pages.appendChild(ul);
        }).catch(function (err) { if (my === searchSeq) status.textContent = (err && err.message) || 'جستجو انجام نشد.'; });
    });
    function start() { load(); window.StudioFaq.renderAll(document.getElementById('hcFaq'), { ask: ask }); }
    /* studio-help.js is written after the End placeholder, so wait for the whole page before using window.StudioHelp. */
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();