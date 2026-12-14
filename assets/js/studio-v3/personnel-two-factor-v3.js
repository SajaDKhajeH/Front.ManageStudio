/*
 * Personnel.aspx (AUTH 2): an Admin turns off another user's two-factor after a lost phone. The row buttons stay hidden
 * until the API says the feature is on; the API also enforces who may do it.
 */
(function (w, d, $) {
    'use strict';

    var root = d.getElementById('studioPersonnelV3');
    if (!root) return;

    $.getJSON(baseUrl + '/Session/Options').done(function (res) {
        root.classList.toggle('tf-available', !!(res && res.twoFactor));
    });

    root.addEventListener('click', function (e) {
        var button = e.target.closest('[data-tf-reset]');
        if (!button || button.disabled) return;
        if (!w.confirm('ورود دومرحله‌ای این کاربر غیرفعال و از همهٔ دستگاه‌ها خارج می‌شود. ادامه می‌دهید؟')) return;
        button.disabled = true;
        function done() { button.disabled = false; }
        w.ajaxPost('/TwoFactor/Reset', { userId: Number(button.dataset.tfReset) }, function (res) {
            done();
            if (res.success) w.toastr.success(res.message);
            else w.toastr.error(res.message);
        }, done);
    });
})(window, document, jQuery);
