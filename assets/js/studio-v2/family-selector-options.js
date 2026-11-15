/* Optional create mode for the SHARED family selector.
   Loaded only by pages which opt in. No changes to the existing family-selector.js.
   Usage before setupFamilySelector:
      studioConfigureFamilySelector('factorFamilyForTurn', {allowCreate:true});
      setupFamilySelector('factorFamilyForTurn','0', onChanged);
   For a lookup-only page:
      studioConfigureFamilySelector('myFamily', {allowCreate:false});
      setupFamilySelector('myFamily','0', onChanged);
   Or pass 4th argument: setupFamilySelector(prefix,id,callback,{allowCreate:false});
*/
(function (w) {
  'use strict';
  var opts = Object.create(null);
  w.studioConfigureFamilySelector = function (selectorId, options) {
    opts[String(selectorId)] = Object.assign({ allowCreate: true }, options || {});
  };
  var previousOpen = w.openNewFamilyPopup;
  if (typeof previousOpen === 'function') {
    w.openNewFamilyPopup = function (selectorId, text) {
      if (opts[String(selectorId)] && opts[String(selectorId)].allowCreate === false) {
        var box = document.getElementById(selectorId + 'popupBox');
        var list = document.getElementById(selectorId + 'List');
        if (box) box.style.display = 'none';
        if (list) list.innerHTML = '';
        return; // no match: neither add button nor modal
      }
      return previousOpen.apply(this, arguments);
    };
  }
  var previousSetup = w.setupFamilySelector;
  if (typeof previousSetup === 'function') {
    w.setupFamilySelector = function (selectorId, currentItemId, cb, options) {
      if (options && typeof options === 'object') w.studioConfigureFamilySelector(selectorId, options);
      return previousSetup.call(this, selectorId, currentItemId, cb);
    };
  }
})(window);
