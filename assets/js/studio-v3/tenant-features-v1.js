/* Optional modules the platform switched on for this studio (GET /Setting/Features). Menu visibility only:
   the API refuses the endpoints of a module the studio does not have. */
(function (w, d) {
  'use strict';
  if (w.StudioTenantFeatures) return;
  let enabled = [];
  w.StudioTenantFeatures = { isEnabled: function (key) { return enabled.indexOf(key) !== -1; } };
  function load() {
    if (typeof w.ajaxGet !== 'function') return;
    // Fail closed: until the answer arrives, and when it fails, the modules stay hidden.
    w.ajaxGet('/Setting/Features', function (res) {
      enabled = Array.isArray(res) ? res : [];
      if (typeof w.showMenusAsync === 'function') w.showMenusAsync();
    }, function () {}).catch(function () {});
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', load, { once: true }); else load();
})(window, document);
