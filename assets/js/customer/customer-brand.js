/*
 * Shows the studio's logo (Files/{host}/Logo/logo.png) in the header of the customer pages. A studio may not have uploaded
 * one, so the generic mark stays until the picture has really loaded.
 */
(function () {
    'use strict';
    document.querySelectorAll('img[data-studio-logo]').forEach(function (img) {
        function show() {
            if (!img.naturalWidth) return;
            img.hidden = false;
            img.parentElement.classList.add('has-logo');
        }
        if (img.complete) show(); else img.addEventListener('load', show);
    });
})();
