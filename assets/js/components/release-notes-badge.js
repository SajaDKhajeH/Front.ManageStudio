/* Header "تازه‌ها" mark: a dot while something was published after the user last opened the release-notes page. */
(function (global) {
    'use strict';
    var SEEN = 'releaseNotesSeen', CACHE = 'releaseNotesLatest', CACHE_MS = 10 * 60 * 1000;
    var dot = document.getElementById('releaseNotesDot');
    var latest = null;

    function noop() { }
    // Storage may be unavailable (private mode); the mark is cosmetic, so failures are ignored.
    function read(storage, key) { try { return global[storage].getItem(key); } catch (e) { return null; } }
    function write(storage, key, value) { try { global[storage].setItem(key, value); } catch (e) { } }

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

    global.StudioReleaseNotesBadge = { markSeen: markSeen };

    // The release-notes page loads the same data itself and calls markSeen.
    if (!dot || document.getElementById('releaseNotesApp') || typeof global.ajaxGet !== 'function') return;

    var cached = null;
    try { cached = JSON.parse(read('sessionStorage', CACHE)); } catch (e) { }
    if (cached && Date.now() - cached.at < CACHE_MS) {
        latest = cached.latest;
        paint();
        return;
    }

    global.ajaxGet('/ReleaseNote/Published?pageSize=1', function (result) {
        if (!result || !result.success) return;
        latest = result.data.latestPublishedAtUtc;
        write('sessionStorage', CACHE, JSON.stringify({ at: Date.now(), latest: latest }));
        paint();
    }, noop).catch(noop);
})(window);
