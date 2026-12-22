/*
 * Studio theme switcher (light / dark) for staff pages (MasPage.Master).
 * The first paint is decided by the inline bootstrap script in the master <head>; this module owns the runtime toggle.
 * Preference lives in localStorage['studio-theme'] ('light' | 'dark'); light is the default.
 */
(function () {
  'use strict';
  var KEY = 'studio-theme';
  var root = document.documentElement;
  var BUNDLES = {
    'studio-bundle-plugins': { light: 'assets/plugins/global/plugins.bundle.rtl.css', dark: 'assets/plugins/global/plugins.dark.bundle.rtl.css' },
    'studio-bundle-style': { light: 'assets/css/style.bundle.rtl.css', dark: 'assets/css/style.dark.bundle.rtl.css' }
  };
  var busy = false;

  function stored() {
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function syncButton() {
    var dark = current() === 'dark';
    var btn = document.getElementById('studioThemeToggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var label = dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  // Replace one bundle <link> without a flash: the new sheet is inserted first, the old one removed once it has loaded.
  function swapBundle(id, theme) {
    return new Promise(function (resolve) {
      var old = document.getElementById(id);
      var href = BUNDLES[id][theme];
      if (!old || (old.getAttribute('href') || '').indexOf(href) === 0) { resolve(); return; }
      var next = old.cloneNode(false);
      next.removeAttribute('id');
      next.setAttribute('href', href);
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        if (old.parentNode) old.parentNode.removeChild(old);
        next.id = id;
        resolve();
      }
      next.addEventListener('load', finish);
      next.addEventListener('error', finish);
      setTimeout(finish, 4000);
      old.parentNode.insertBefore(next, old.nextSibling);
    });
  }

  function apply(theme) {
    if (busy) return Promise.resolve();
    busy = true;
    return Promise.all(Object.keys(BUNDLES).map(function (id) { return swapBundle(id, theme); })).then(function () {
      root.setAttribute('data-theme', theme);
      root.style.colorScheme = theme;
      busy = false;
      syncButton();
      try { document.dispatchEvent(new CustomEvent('studio:themechange', { detail: { theme: theme } })); } catch (e) { /* old browser */ }
    });
  }

  function set(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, theme); } catch (e) { /* storage unavailable: applies to this page only */ }
    return apply(theme);
  }

  window.StudioTheme = {
    get: current,
    set: set,
    toggle: function () { return set(current() === 'dark' ? 'light' : 'dark'); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    syncButton();
    var btn = document.getElementById('studioThemeToggle');
    if (btn) btn.addEventListener('click', function () { window.StudioTheme.toggle(); });
  });
  // another tab changed the preference
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && stored() !== current()) apply(stored());
  });
})();
