/* Page actions of CustomerProfile.aspx that reuse the shared forms of the master page. Load before customer-profile-v2.js. */
(function (w, d) {
  'use strict';
  var actions = w.MahyaCustomerProfileActions = w.MahyaCustomerProfileActions || {};

  actions.edit = function (ctx) {
    var modal = w.jQuery && w.jQuery('#modal_addedit_family');
    if (!modal || !modal.length || typeof w.HideBtnAdd_Family !== 'function') throw new Error('family form is not available');
    function saved() { ctx.refresh(); }
    d.addEventListener('studio:family:saved', saved, { once: true });
    modal.one('hidden.bs.modal', function () { d.removeEventListener('studio:family:saved', saved); });
    modal.modal('show');
    w.HideBtnAdd_Family(String(ctx.familyId));
  };
})(window, document);
