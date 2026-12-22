/* The page a role lands on after sign-in or a role switch (Login.aspx, account-ui-v3.js). Relative to the site root. */
(function (w) {
    'use strict';

    var PAGES = {
        SystemAdmin: 'Panels/Admin/ManageTenants.aspx',
        Admin: 'Dashboard.aspx',
        Photographer: 'Dashboard.aspx',
        Designer: 'DesignerProcessPhoto.aspx',
        DesignSupervisor: 'DesignerProcessPhoto.aspx',
        Editor: 'EditorProcessVideo.aspx',
        EditorSupervisor: 'EditorProcessVideo.aspx'
    };

    // Roles without a page of their own (secretary, videographer, …) land on their own desk.
    w.StudioLanding = function (role) {
        return Object.prototype.hasOwnProperty.call(PAGES, role) ? PAGES[role] : 'PersonnelProfile.aspx';
    };
})(window);
