/* AddEditProject.aspx — protects unsaved work: asks before leaving and keeps a local draft to restore. */
(function () {
    'use strict';

    var MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
    var key = null, baseline = null, restored = false, leaving = false, offered = false, timer = null;

    // One draft per user and page; localStorage is already separate per studio (origin).
    function userId() {
        try {
            var login = JSON.parse(getLocalStorage('login'));
            var payload = login.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(atob(payload)).UserId || login.role;
        } catch (e) { return 'unknown'; }
    }
    function draftKey() {
        var query = new URLSearchParams(window.location.search);
        var page = query.get('id') || ['new', query.get('scheduleId'), query.get('familyId'), query.get('date'), query.get('time')].join('|');
        return 'studio:project-draft:' + userId() + ':' + page;
    }

    // The form exactly as it would be saved. The customer's name is left out: the id is enough to restore it.
    function snapshot() {
        try {
            var data = window.readProjectForm();
            delete data.projectTitle;
            return JSON.stringify(data);
        } catch (e) { return null; }
    }

    // The draft holds typed amounts: it is of no use once the studio's money unit changed.
    function unitVersion() { return typeof AppConfig === 'undefined' ? null : AppConfig.unitVersion; }

    function remove() {
        try { localStorage.removeItem(key); } catch (e) { /* storage unavailable */ }
    }
    function read() {
        try {
            var draft = JSON.parse(localStorage.getItem(key));
            if (draft && draft.data && Date.now() - draft.savedAt < MAX_AGE_MS && (!unitVersion() || (draft.unitVersion || '0') === unitVersion())) return draft;
        } catch (e) { /* unreadable draft */ }
        remove();
        return null;
    }

    // Writes or clears the draft and reports whether there is unsaved work.
    function persist() {
        if (baseline === null) return false;
        var now = snapshot();
        if (now === null) return false;
        if (!restored && now === baseline) { remove(); return false; }
        try { localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), unitVersion: unitVersion(), data: JSON.parse(now) })); }
        catch (e) { /* storage full or unavailable: the leave warning still applies */ }
        return true;
    }
    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(persist, 600);
    }

    function offerRestore(draft) {
        var when = new Date(draft.savedAt).toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' });
        window.Swal.fire({
            title: 'اطلاعات ذخیره‌نشده پیدا شد',
            text: 'آخرین تغییرات شما در ' + when + ' ذخیره نشده است. بازیابی شود؟',
            type: 'question', showCancelButton: true, allowOutsideClick: false, allowEscapeKey: false,
            confirmButtonText: 'بازیابی اطلاعات', cancelButtonText: 'صرف‌نظر و حذف'
        }).then(function (result) {
            if (result.value) { // SweetAlert2 7 (loaded by the master page)
                window.applyProjectForm(draft.data);
                restored = true;
                toastr.info('اطلاعات بازیابی شد. برای ثبت نهایی، «ذخیره پروژه» را بزنید.');
            } else {
                remove();
            }
            baseline = snapshot();
            schedule();
        });
    }

    document.addEventListener('project-form:ready', function () {
        key = draftKey();
        // Short pause: a new time card fills its location and hall just after rendering.
        var tries = 0;
        setTimeout(function start() {
            // The settings of the page may still be on their way (a few seconds at most).
            if (!unitVersion() && ++tries < 20) { setTimeout(start, 250); return; }
            var draft = offered ? null : read();
            offered = true;
            leaving = false;
            if (draft && window.Swal) offerRestore(draft);
            else baseline = snapshot();
        }, 500);
    });

    document.addEventListener('project-form:saved', function () {
        clearTimeout(timer);
        if (key) remove();
        baseline = null;
        restored = false;
    });

    // The next project code arrives on its own; it is not a change made by the user.
    document.addEventListener('project-form:autofill', function () {
        if (baseline === null) return;
        var data = JSON.parse(baseline);
        data.projectCode = document.getElementById('project_code').value.trim();
        baseline = JSON.stringify(data);
    });

    window.jQuery(document).on('input change', '#projectRegistrationApp, #videoModal, #equipmentModal', schedule);
    if (window.MutationObserver) {
        // Team members, photo codes, videos, equipment, time cards and the chosen customer.
        var observer = new MutationObserver(schedule);
        observer.observe(document.getElementById('projectTimesContainer'), { childList: true, subtree: true });
        observer.observe(document.getElementById('div_project_family'), { subtree: true, attributes: true, attributeFilter: ['data-id'] });
    }

    window.addEventListener('beforeunload', function (e) {
        if (persist() && !leaving) { e.preventDefault(); e.returnValue = ''; }
    });
    window.addEventListener('pagehide', persist);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') persist(); });

    window.ProjectDraft = {
        // For navigations the page starts itself. Unsaved work stays in the draft.
        hasUnsavedChanges: function () { return persist(); },
        allowLeave: function () { leaving = true; }
    };
})();
