/* The page a role lands on after sign-in or a role switch (Login.aspx, account-ui-v3.js). Relative to the site root. */
(function (w) {
    'use strict';

    var PAGES = {
        SystemAdmin: 'Panels/Admin/ManageTenants.aspx',
        Admin: 'Dashboard.aspx',
        Photographer: 'MyDesk.aspx',
        Videographer: 'MyDesk.aspx',
        Designer: 'DesignerProcessPhoto.aspx',
        Editor: 'EditorProcessVideo.aspx'
    };

    // Roles without a page of their own (secretary, …) land on their own desk.
    w.StudioLanding = function (role) {
        return Object.prototype.hasOwnProperty.call(PAGES, role) ? PAGES[role] : 'PersonnelProfile.aspx';
    };

    // After a sign-in: the administrator of a studio whose first setup is incomplete gets GettingStarted.aspx. Anything
    // but a clear answer within three seconds (older API, network) means the usual page, so it never holds up a sign-in.
    w.StudioLanding.afterSignIn = function (role, token, apiBase, go) {
        var usual = w.StudioLanding(role);
        if (role !== 'Admin') { go(usual); return; }
        w.jQuery.ajax({
            type: 'GET', url: apiBase + '/Onboarding/Status', headers: { Authorization: 'Bearer ' + token }, timeout: 3000
        }).then(function (res) {
            go(res && res.success && res.data && res.data.autoOpen ? 'GettingStarted.aspx' : usual);
        }, function () { go(usual); });
    };
})(window);
