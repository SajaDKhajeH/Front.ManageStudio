/*
 * Staff session (AUTH 1): keeps the short access token fresh and signs out on the server.
 * Needs studio-storage.js, jQuery and the page's `baseUrl`.
 *
 * A `login` entry without `refreshToken` (sessions switched off, or an older API) behaves as before: its token is used
 * until the API refuses it.
 */
(function (w, $) {
    'use strict';

    var ACTIVITY_KEY = 'studio-activity';
    var LOCK_NAME = 'studio-auth-refresh';
    var EXPIRY_MARGIN_MS = 30000;
    var pending = null;
    var recorded = 0;

    function read() {
        try { return JSON.parse(w.getLocalStorage('login') || 'null'); } catch (e) { return null; }
    }

    // Seconds the JWT lives, from its own claims, so a wrong client clock does not matter.
    function lifetimeMs(token) {
        try {
            var payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return (payload.exp - payload.nbf) * 1000;
        } catch (e) {
            return 0;
        }
    }

    /** Stores a sign-in or refresh answer: { token, role, fullName, refreshToken, refreshExpiresInSeconds }. */
    function save(session) {
        var now = Date.now();
        w.saveLocalStorage('login', JSON.stringify({
            token: session.token,
            role: session.role,
            fullName: session.fullName,
            refreshToken: session.refreshToken,
            impersonation: session.impersonation, // support session only (impersonation-v3.js)
            issuedAt: now,
            accessExpiresAt: now + lifetimeMs(session.token)
        }), session.refreshExpiresInSeconds);
    }

    function isStale(login) {
        return !login.accessExpiresAt || Date.now() >= login.accessExpiresAt - EXPIRY_MARGIN_MS;
    }

    // ---------- activity: only a person at the screen keeps a session alive ----------

    function markActive() {
        var now = Date.now();
        if (now - recorded < 2000) return;
        recorded = now;
        try { localStorage.setItem(ACTIVITY_KEY, String(now)); } catch (e) { /* storage unavailable */ }
    }

    function activeSince(time) {
        var last = 0;
        try { last = Number(localStorage.getItem(ACTIVITY_KEY)) || 0; } catch (e) { last = recorded; }
        return last >= (time || 0);
    }

    // Resolves at once while someone is using any tab; otherwise when they come back.
    function whenActive() {
        return new Promise(function (resolve) {
            (function check() {
                var login = read();
                if (!login || activeSince(login.issuedAt)) resolve();
                else setTimeout(check, 1000);
            })();
        });
    }

    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (name) {
        w.addEventListener(name, markActive, { capture: true, passive: true });
    });
    markActive(); // opening a page is activity

    // ---------- refresh ----------

    function withLock(work) {
        // navigator.locks needs a secure context; without it the server's grace time covers parallel tabs.
        return w.navigator.locks ? w.navigator.locks.request(LOCK_NAME, work) : work();
    }

    function transient(status) {
        return {
            status: status,
            responseJSON: { title: 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' },
            responseText: ''
        };
    }

    // Resolves to a usable token, or null when the session is over. Rejects when the server could not be asked.
    function refresh(rejected) {
        return withLock(function () {
            var login = read();
            if (!login) return Promise.resolve(null);
            // Another tab may have refreshed while this one waited.
            if (!login.refreshToken || (login.token !== rejected && !isStale(login))) return Promise.resolve(login.token);

            return fetch(baseUrl + '/Session/Refresh', {
                method: 'POST',
                credentials: 'omit',
                cache: 'no-store',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: login.refreshToken })
            }).then(function (response) {
                if (response.status === 429 || response.status >= 500) throw transient(response.status);
                return response.json().catch(function () { throw transient(response.status); });
            }, function () {
                throw transient(0);
            }).then(function (result) {
                var current = read();
                if (!current) return null; // signed out meanwhile
                if (!result || !result.success || !result.data) {
                    return current.refreshToken !== login.refreshToken ? current.token : null;
                }
                var data = result.data;
                save({
                    token: data.token,
                    role: data.role || current.role,
                    fullName: data.fullName || current.fullName,
                    // None when another request already got the newer one: keep what is stored.
                    refreshToken: data.refreshToken || current.refreshToken,
                    refreshExpiresInSeconds: data.refreshExpiresInSeconds
                });
                return data.token;
            });
        });
    }

    /** @param {string} [rejected] a token the API has just refused. */
    function ensureToken(rejected) {
        var login = read();
        if (!login) return Promise.resolve(null);
        if (!login.refreshToken) return Promise.resolve(login.token === rejected ? null : login.token);
        if (login.token !== rejected && !isStale(login)) return Promise.resolve(login.token);

        if (!pending) {
            pending = whenActive()
                .then(function () { return refresh(rejected); })
                .then(function (token) { pending = null; return token; },
                    function (error) { pending = null; throw error; });
        }
        return pending;
    }

    /**
     * $.ajax with the staff token: refreshes it when due, and once more on a 401.
     * `settings.error` also receives { status: 401 } when the session is over.
     */
    function ajax(settings) {
        var onError = settings.error || function () { };

        function fail(error) { onError(error); }

        function send(token, retried) {
            $.ajax($.extend({}, settings, {
                beforeSend: function (request) { request.setRequestHeader('Authorization', 'Bearer ' + token); },
                error: function (error) {
                    var login = read();
                    if (error.status !== 401 || retried || !login || !login.refreshToken) {
                        fail(error);
                        return;
                    }
                    ensureToken(token).then(function (next) {
                        if (next) send(next, true);
                        else fail(error);
                    }, fail);
                }
            }));
        }

        function ended() { fail({ status: 401, statusText: 'No session', responseText: '' }); }

        var login = read();
        if (!login || !login.token) ended();
        else if (!login.refreshToken || !isStale(login)) send(login.token, false);
        else ensureToken().then(function (token) {
            if (token) send(token, false);
            else ended();
        }, fail);
    }

    /** Ends the session on the server and forgets it here. Never rejects, and waits at most a moment. */
    function logout() {
        var login = read();
        try { localStorage.removeItem('login'); } catch (e) { /* storage unavailable */ }
        if (!login || (!login.refreshToken && !login.impersonation)) return Promise.resolve();

        // A support session has no refresh token: its access token ends it.
        var headers = { 'Content-Type': 'application/json' };
        if (login.impersonation) headers.Authorization = 'Bearer ' + login.token;

        var request = fetch(baseUrl + (login.impersonation ? '/Session/EndImpersonation' : '/Session/Logout'), {
            method: 'POST',
            credentials: 'omit',
            keepalive: true,
            headers: headers,
            body: JSON.stringify(login.impersonation ? {} : { refreshToken: login.refreshToken })
        }).catch(function () { /* the session still ends by its own limit */ });

        return Promise.race([request, new Promise(function (resolve) { setTimeout(resolve, 1500); })]);
    }

    // Someone filling a long form makes no requests; keep their session from idling out under them.
    setInterval(function () {
        var login = read();
        if (login && login.refreshToken && isStale(login) && activeSince(login.issuedAt)) {
            ensureToken().catch(function () { /* the next request tries again */ });
        }
    }, 60000);

    w.StudioAuth = { read: read, save: save, ensureToken: ensureToken, ajax: ajax, logout: logout };
})(window, window.jQuery);
