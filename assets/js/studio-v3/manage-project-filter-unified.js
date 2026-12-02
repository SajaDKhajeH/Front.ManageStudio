/* UI-only: mobile expand/collapse for project filters. No API, ID or data mutation. */
(function () {
  'use strict';
  function init() {
    var toggle = document.getElementById('pmv3FilterToggle');
    var panel = document.getElementById('pmv3Advanced');
    if (!toggle || !panel) return;
    toggle.addEventListener('click', function () {
      var open = !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
