/*
 * Shared browser-storage helper (FE-MED-09). One implementation for every page — do not define another
 * getLocalStorage / saveLocalStorage / isJwtExpired inline.
 *
 * Stored shape: { data, expire }. Reads honour `expire`; the auth keys (`login`, `login-admin`, `login-customer`)
 * additionally require a JWT whose `exp` is still in the future — except an entry with a `refreshToken` (staff
 * session, studio-v3/auth-session-v3.js), which lasts until its `expire`. Expired or unreadable entries are removed
 * and read as null, so callers treat them exactly like "not logged in".
 *
 * Tokens still live in localStorage (readable by any XSS) — moving them to an HttpOnly cookie is the long-term fix
 * and needs backend auth + CORS-credentials work (see backend tracker).
 */
(function (w) {
    'use strict';

    var AUTH_KEYS = { 'login': true, 'login-admin': true, 'login-customer': true };

    // True when a JWT's exp claim is in the past (or the token is unreadable).
    function isJwtExpired(token) {
        try {
            var payload = JSON.parse(atob(String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return !payload.exp || payload.exp * 1000 <= Date.now();
        } catch (e) {
            return true;
        }
    }

    function removeLocalStorage(key) {
        try { localStorage.removeItem(key); } catch (e) { /* storage unavailable */ }
    }

    function readEntry(key) {
        try {
            var raw = localStorage.getItem(key);
            if (raw == null) return null;
            var entry = JSON.parse(raw);
            return entry && typeof entry === 'object' ? entry : null;
        } catch (e) {
            return null;
        }
    }

    // An entry without `expire` never expires by time; one with an unreadable `expire` is treated as expired.
    function isEntryExpired(entry) {
        if (entry.expire == null) return false;
        var at = new Date(entry.expire).getTime();
        return isNaN(at) || at <= Date.now();
    }

    function getLocalStorage(key) {
        var entry = readEntry(key);
        if (!entry) return null;

        if (isEntryExpired(entry)) {
            removeLocalStorage(key);
            return null;
        }

        if (AUTH_KEYS[key]) {
            var login = null;
            try { login = JSON.parse(entry.data || 'null'); } catch (e) { login = null; }
            if (!login || !login.token || (!login.refreshToken && isJwtExpired(login.token))) {
                removeLocalStorage(key);
                return null;
            }
        }
        return entry.data;
    }

    function saveLocalStorage(key, data, expireAfterSec) {
        var expireDate = new Date();
        if (!expireAfterSec) expireAfterSec = 90;
        expireDate.setSeconds(expireDate.getSeconds() + expireAfterSec);
        try {
            localStorage.setItem(key, JSON.stringify({ data: data, expire: expireDate.toUTCString() }));
        } catch (e) { /* storage full or unavailable: behave as not stored */ }
    }

    w.isJwtExpired = isJwtExpired;
    w.getLocalStorage = getLocalStorage;
    w.saveLocalStorage = saveLocalStorage;
    w.removeLocalStorage = removeLocalStorage;
})(window);
