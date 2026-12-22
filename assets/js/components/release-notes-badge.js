/* Header «به‌روزرسانی‌ها» mark + entry summary modal.
   - A dot while something was published after the user last opened the release-notes page.
   - A summary modal once per new publication; «بعداً» snoozes it for the session, «دیگر نمایش نده» turns it off for good
     (re-enabled from the checkbox on ReleaseNotes.aspx). The dot stays either way. All API text is set with textContent. */
(function (global) {
    'use strict';
    var SEEN = 'releaseNotesSeen', CACHE = 'releaseNotesLatest', CACHE_MS = 10 * 60 * 1000;
    var MODAL_OFF = 'releaseNotesModalOff', SNOOZE = 'releaseNotesModalSnooze';
    var CATEGORIES = [
        { id: 1, title: 'امکانات جدید', tone: 'new' },
        { id: 2, title: 'بهبودها', tone: 'better' },
        { id: 3, title: 'رفع اشکال', tone: 'fix' }
    ];
    var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    var PER_GROUP = 3;
    var dot = document.getElementById('releaseNotesDot');
    var latest = null;
    // Login.aspx sets this when it sends the user to the two-factor set-up on PersonnelProfile.aspx: no popup on that arrival.
    var NO_MODAL = 'studio-2fa-no-release-modal';
    var skipModal = read('sessionStorage', NO_MODAL) === '1';
    if (skipModal) remove('sessionStorage', NO_MODAL);

    function noop() { }
    // Storage may be unavailable (private mode); everything here is cosmetic, so failures are ignored.
    function read(storage, key) { try { return global[storage].getItem(key); } catch (e) { return null; } }
    function write(storage, key, value) { try { global[storage].setItem(key, value); } catch (e) { } }
    function remove(storage, key) { try { global[storage].removeItem(key); } catch (e) { } }
    function fa(value) { return typeof global.convertEnglishToPersianNumbers === 'function' ? global.convertEnglishToPersianNumbers(value) : String(value); }

    function paint() {
        if (dot) dot.hidden = !latest || read('localStorage', SEEN) === latest;
    }

    function markSeen(value) {
        if (!value) return;
        latest = value;
        write('localStorage', SEEN, value);
        write('sessionStorage', CACHE, JSON.stringify({ at: Date.now(), latest: value }));
        paint();
    }

    function modalEnabled() { return read('localStorage', MODAL_OFF) !== '1'; }
    function setModalEnabled(on) { if (on) remove('localStorage', MODAL_OFF); else write('localStorage', MODAL_OFF, '1'); }

    global.StudioReleaseNotesBadge = { markSeen: markSeen, modalEnabled: modalEnabled, setModalEnabled: setModalEnabled };

    // The release-notes page loads the same data itself and calls markSeen.
    if (!dot || document.getElementById('releaseNotesApp') || typeof global.ajaxGet !== 'function') return;

    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function icon(path) {
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('aria-hidden', 'true');
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', path);
        svg.appendChild(p);
        return svg;
    }

    function showModal(release) {
        if (document.getElementById('releaseNotesModal')) return;
        var parts = release.date.split('/');
        var when = fa(Number(parts[2])) + ' ' + MONTHS[Number(parts[1]) - 1] + ' ' + fa(parts[0]);
        var opener = document.activeElement;

        var overlay = element('div', 'rnm-overlay');
        overlay.id = 'releaseNotesModal';
        var dialog = element('div', 'rnm-dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'rnmTitle');

        var head = element('div', 'rnm-head');
        head.appendChild(element('span', 'rnm-badge', 'به‌روزرسانی جدید'));
        var title = element('h2', null, 'سامانه به‌روز شد');
        title.id = 'rnmTitle';
        head.appendChild(title);
        head.appendChild(element('p', null, 'خلاصهٔ تغییرات ' + when + ' · ' + fa(release.items.length) + ' مورد'));
        var close = element('button', 'rnm-x');
        close.type = 'button';
        close.setAttribute('aria-label', 'بستن');
        close.appendChild(icon('M6 6l12 12M18 6L6 18'));
        head.appendChild(close);
        dialog.appendChild(head);

        var body = element('div', 'rnm-body');
        CATEGORIES.forEach(function (category) {
            var items = release.items.filter(function (item) { return item.category === category.id; });
            if (!items.length) return;
            var group = element('section', 'rnm-group');
            group.appendChild(element('h3', 'rnm-tag ' + category.tone, category.title));
            var list = element('ul', 'rnm-list');
            items.slice(0, PER_GROUP).forEach(function (item) { list.appendChild(element('li', null, item.title)); });
            group.appendChild(list);
            if (items.length > PER_GROUP) group.appendChild(element('p', 'rnm-more', 'و ' + fa(items.length - PER_GROUP) + ' مورد دیگر…'));
            body.appendChild(group);
        });
        dialog.appendChild(body);

        var foot = element('div', 'rnm-foot');
        var details = element('a', 'rnm-btn primary', 'مشاهدهٔ جزئیات');
        details.href = 'ReleaseNotes.aspx';
        var later = element('button', 'rnm-btn', 'بعداً');
        later.type = 'button';
        var never = element('button', 'rnm-btn quiet', 'دیگر نمایش نده');
        never.type = 'button';
        foot.appendChild(details);
        foot.appendChild(later);
        foot.appendChild(never);
        dialog.appendChild(foot);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        function dismiss() {
            document.removeEventListener('keydown', onKey);
            overlay.classList.remove('is-open');
            overlay.classList.add('is-closing');
            setTimeout(function () { overlay.remove(); }, 320);
            if (opener && typeof opener.focus === 'function') opener.focus();
        }
        function snooze() { write('sessionStorage', SNOOZE, latest); dismiss(); }
        function onKey(event) {
            if (event.key === 'Escape') { snooze(); return; }
            if (event.key !== 'Tab') return;
            var focusable = dialog.querySelectorAll('a[href],button');
            var first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
        close.addEventListener('click', snooze);
        later.addEventListener('click', snooze);
        never.addEventListener('click', function () { setModalEnabled(false); dismiss(); });
        overlay.addEventListener('mousedown', function (event) { if (event.target === overlay) snooze(); });
        document.addEventListener('keydown', onKey);

        requestAnimationFrame(function () { requestAnimationFrame(function () { overlay.classList.add('is-open'); }); });
        details.focus();
    }

    function modalWanted() {
        return !skipModal && modalEnabled() && !!latest && read('localStorage', SEEN) !== latest && read('sessionStorage', SNOOZE) !== latest;
    }

    function fetchLatest(wantModal) {
        global.ajaxGet('/ReleaseNote/Published?pageSize=1', function (result) {
            if (!result || !result.success) return;
            var data = result.data;
            latest = data.latestPublishedAtUtc;
            write('sessionStorage', CACHE, JSON.stringify({ at: Date.now(), latest: latest }));
            paint();
            if (wantModal && modalWanted() && data.releases && data.releases.length) showModal(data.releases[0]);
        }, noop).catch(noop);
    }

    var cached = null;
    try { cached = JSON.parse(read('sessionStorage', CACHE)); } catch (e) { }
    if (cached && Date.now() - cached.at < CACHE_MS) {
        latest = cached.latest;
        paint();
        // Cached data holds no items: fetch again only when the modal is actually due.
        if (modalWanted()) fetchLatest(true);
        return;
    }
    fetchLatest(true);
})(window);
