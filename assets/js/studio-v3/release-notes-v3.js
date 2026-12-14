/* به‌روزرسانی‌های سامانه: published release notes, grouped by Jalali month. All API text is set with textContent. */
(function () {
    'use strict';
    var root = document.getElementById('releaseNotesApp');
    if (!root) return;

    var CATEGORIES = [
        { id: 1, title: 'امکانات جدید', tone: 'new' },
        { id: 2, title: 'بهبودها', tone: 'better' },
        { id: 3, title: 'رفع اشکال', tone: 'fix' }
    ];
    var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    var PAGE_SIZE = 10;

    var linked = (new URLSearchParams(location.search).get('date') || '').replace(/-/g, '/');
    var state = {
        seq: 0,
        pageIndex: 0,
        category: '',
        date: /^1[34]\d{2}\/\d{2}\/\d{2}$/.test(linked) ? linked : '',
        lastMonth: '',
        stats: false
    };

    function byId(id) { return document.getElementById(id); }
    function noop() { }
    function fa(value) { return convertEnglishToPersianNumbers(value); }

    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function renderRelease(release, open) {
        var parts = release.date.split('/');
        var card = element('details', 'rn-panel rn-release');
        card.open = open;

        var summary = element('summary');
        var title = element('div', 'rn-release-title');
        title.appendChild(element('h2', null, fa(Number(parts[2])) + ' ' + MONTHS[Number(parts[1]) - 1] + ' ' + fa(parts[0])));
        if (open && !state.date && !state.category && !byId('rnArea').value && !byId('rnSearch').value.trim() && state.pageIndex === 0)
            title.appendChild(element('span', 'rn-badge-latest', 'تازه‌ترین'));
        summary.appendChild(title);
        var meta = element('div', 'rn-release-meta');
        CATEGORIES.forEach(function (category) {
            var n = release.items.filter(function (item) { return item.category === category.id; }).length;
            if (n) meta.appendChild(element('span', 'rn-mini ' + category.tone, fa(n) + ' ' + category.title));
        });
        summary.appendChild(meta);
        summary.appendChild(element('span', 'rn-chevron'));
        card.appendChild(summary);

        CATEGORIES.forEach(function (category) {
            var items = release.items.filter(function (item) { return item.category === category.id; });
            if (!items.length) return;
            var group = element('section', 'rn-group');
            group.appendChild(element('h3', 'rn-tag ' + category.tone, category.title));
            var list = element('ul');
            items.forEach(function (item) {
                var row = element('li');
                var head = element('div', 'rn-item-head');
                head.appendChild(element('strong', null, item.title));
                head.appendChild(element('span', 'rn-area', item.area));
                row.appendChild(head);
                if (item.description) row.appendChild(element('p', null, item.description));
                list.appendChild(row);
            });
            group.appendChild(list);
            card.appendChild(group);
        });

        var link = element('a', 'rn-permalink', 'پیوند مستقیم این به‌روزرسانی');
        link.href = 'ReleaseNotes.aspx?date=' + encodeURIComponent(release.date.replace(/\//g, '-'));
        card.appendChild(link);
        return card;
    }

    function fillAreas(areas) {
        var select = byId('rnArea');
        var current = select.value;
        select.length = 1;
        areas.forEach(function (area) { select.add(new Option(area, area)); });
        select.value = areas.indexOf(current) >= 0 ? current : '';
    }

    function showError(message) {
        byId('rnLoading').hidden = true;
        byId('rnErrorText').textContent = message || 'دریافت اطلاعات ناموفق بود.';
        byId('rnError').hidden = false;
    }

    function load(reset) {
        var seq = ++state.seq;
        if (reset) {
            state.pageIndex = 0;
            state.lastMonth = '';
            byId('rnTimeline').textContent = '';
        }
        byId('rnLoading').hidden = false;
        byId('rnEmpty').hidden = true;
        byId('rnError').hidden = true;
        byId('rnMore').hidden = true;

        var query = new URLSearchParams({ pageIndex: state.pageIndex, pageSize: PAGE_SIZE });
        if (state.category) query.set('category', state.category);
        if (byId('rnArea').value) query.set('area', byId('rnArea').value);
        if (byId('rnSearch').value.trim()) query.set('search', byId('rnSearch').value.trim());
        if (state.date) query.set('date', state.date);

        ajaxGet('/ReleaseNote/Published?' + query.toString(), function (result) {
            if (seq !== state.seq) return;
            if (!result || !result.success) { showError(result && result.message); return; }
            var data = result.data;
            byId('rnLoading').hidden = true;
            fillAreas(data.areas);

            var timeline = byId('rnTimeline');
            if (!state.stats && data.releases.length) {
                state.stats = true;
                var first = data.releases[0].date.split('/');
                byId('rnStatLatest').textContent = fa(Number(first[2])) + ' ' + MONTHS[Number(first[1]) - 1];
                byId('rnStatCount').textContent = fa(data.totalCount);
                byId('rnStats').hidden = false;
            }
            data.releases.forEach(function (release) {
                var month = release.date.slice(0, 7);
                if (month !== state.lastMonth) {
                    state.lastMonth = month;
                    timeline.appendChild(element('h3', 'rn-month', MONTHS[Number(month.slice(5)) - 1] + ' ' + fa(month.slice(0, 4))));
                }
                timeline.appendChild(renderRelease(release, !timeline.querySelector('.rn-release')));
            });
            byId('rnEmpty').hidden = timeline.childElementCount > 0;
            byId('rnMore').hidden = !data.hasNextPage;

            // The header mark is cleared by having opened this page.
            if (window.StudioReleaseNotesBadge) window.StudioReleaseNotesBadge.markSeen(data.latestPublishedAtUtc);
        }, function () {
            if (seq === state.seq) showError();
        }).catch(noop);
    }

    byId('rnCategories').addEventListener('click', function (event) {
        var chip = event.target.closest('[data-category]');
        if (!chip) return;
        state.category = chip.getAttribute('data-category');
        Array.prototype.forEach.call(this.children, function (other) { other.setAttribute('aria-pressed', String(other === chip)); });
        load(true);
    });
    byId('rnArea').addEventListener('change', function () { load(true); });
    var typing;
    byId('rnSearch').addEventListener('input', function () {
        clearTimeout(typing);
        typing = setTimeout(function () { load(true); }, 400);
    });
    byId('rnSearch').addEventListener('keydown', function (event) {
        // Enter must not submit the master page's form.
        if (event.key === 'Enter') { event.preventDefault(); clearTimeout(typing); load(true); }
    });
    byId('rnMore').addEventListener('click', function () { state.pageIndex++; load(false); });
    byId('rnRetry').addEventListener('click', function () { load(true); });

    document.addEventListener('DOMContentLoaded', function () {
        document.title = 'به‌روزرسانی‌های سامانه';
        var pref = byId('rnModalPref');
        if (window.StudioReleaseNotesBadge) {
            pref.checked = window.StudioReleaseNotesBadge.modalEnabled();
            pref.addEventListener('change', function () { window.StudioReleaseNotesBadge.setModalEnabled(pref.checked); });
        } else {
            pref.closest('.rn-pref').hidden = true;
        }
        byId('rnSingle').hidden = !state.date;
        load(true);
    });
})();
