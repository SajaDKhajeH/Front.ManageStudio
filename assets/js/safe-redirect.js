/*
 * Shared redirect guard (FE-HIGH-03). Every redirect target that comes from the API (short-link `redirectUrl`,
 * payment-gateway URL, …) must go through safeRedirect()/isSafeRedirectUrl() — never `location.href = apiValue`.
 *
 * Allowed: same origin (any relative URL resolves to it), or https on a known payment-gateway host
 * (exact host or a subdomain of it). Everything else — javascript:/data: URLs, other origins, scheme-relative
 * `//evil`, URLs with credentials (`https://zarinpal.com@evil.com`) — is refused.
 * Add a gateway here only together with its backend adapter (Studio.Infrastructure/Services/Payments).
 */
(function (w) {
    'use strict';

    var GATEWAY_HOSTS = ['shaparak.ir', 'zarinpal.com'];

    function isGatewayHost(host) {
        host = String(host || '').toLowerCase();
        return GATEWAY_HOSTS.some(function (g) { return host === g || host.slice(-(g.length + 1)) === '.' + g; });
    }

    /** Returns the normalized absolute URL when allowed, otherwise null. */
    function resolveSafeRedirect(url) {
        if (typeof url !== 'string' || !url.trim()) return null;
        var parsed;
        try { parsed = new URL(url.trim(), w.location.href); } catch (e) { return null; }
        if (parsed.username || parsed.password) return null;
        if (parsed.origin === w.location.origin && (parsed.protocol === 'https:' || parsed.protocol === 'http:')) return parsed.href;
        if (parsed.protocol === 'https:' && isGatewayHost(parsed.hostname)) return parsed.href;
        return null;
    }

    function isSafeRedirectUrl(url) { return resolveSafeRedirect(url) !== null; }

    /** Navigates when the URL is allowed. Returns true on navigation, false (and does nothing) otherwise. */
    function safeRedirect(url) {
        var target = resolveSafeRedirect(url);
        if (!target) return false;
        w.location.href = target;
        return true;
    }

    w.resolveSafeRedirect = resolveSafeRedirect;
    w.isSafeRedirectUrl = isSafeRedirectUrl;
    w.safeRedirect = safeRedirect;
})(window);
