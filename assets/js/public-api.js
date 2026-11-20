/*
 * Shared helpers for the public (no staff token) pages that POST a token to the API: r.aspx, Panels/Customer/ProjectRules.aspx (FE-MED-10).
 * Requires jQuery and the page's `baseUrl`. Mirrors what ajaxAuthCall does for staff pages:
 *   - a Result envelope that arrives with a 4xx status goes to `success`, exactly like a 200 envelope, so the
 *     backend can switch ApiResponses:MapFailuresToHttpStatusCodes on without changing these flows;
 *   - anything else goes to `error`, and apiErrorMessage() turns it into a safe, user-readable message
 *     (never raw response text, which may be HTML or a stack trace).
 */
(function (w) {
    'use strict';

    function isResultEnvelope(json) {
        return !!json && typeof json === 'object' && json.success === false && typeof json.message === 'string';
    }

    function apiErrorMessage(xhr) {
        var json = xhr && xhr.responseJSON;
        if (json) {
            if (typeof json.message === 'string' && json.message) return json.message;
            if (json.errors && typeof json.errors === 'object') {
                for (var field in json.errors) {
                    var v = json.errors[field];
                    var first = Array.isArray(v) ? v[0] : v;
                    if (typeof first === 'string' && first) return first;
                }
            }
            if (typeof json.detail === 'string' && json.detail) return json.detail;
        }
        if (xhr && xhr.status === 0) return 'ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.';
        return 'خطایی رخ داد. لطفاً دوباره تلاش کنید.';
    }

    function sendRequest(route, token, success, error) {
        $.ajax({
            type: 'POST',
            url: route,
            async: true,
            data: JSON.stringify({ token: token }),
            contentType: 'application/json; charset=utf-8',
            dataType: 'json',
            success: success,
            error: function (xhr) {
                var json = xhr && xhr.responseJSON;
                if (isResultEnvelope(json)) {
                    success(json);
                    return;
                }
                if (error) error(xhr);
            }
        });
    }

    w.isResultEnvelope = w.isResultEnvelope || isResultEnvelope;
    w.apiErrorMessage = apiErrorMessage;
    w.sendRequest = sendRequest;
})(window);
