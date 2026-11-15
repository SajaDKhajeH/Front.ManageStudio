/* Studio Payment V2: visuals only. No endpoint, original ID, or existing function overridden. */
(function () {
  'use strict';
  var modal = document.getElementById('m_SetPaidPrice');
  if (!modal || modal.dataset.stPayInitialized === '1') return;
  modal.dataset.stPayInitialized = '1';
  var onsite = document.getElementById('payInPerson');
  var online = document.getElementById('payOnline');
  var onsiteButton = document.getElementById('btn_SetPaid');
  var onlineButton = document.getElementById('btn_SendSMSPay');
  var smsWrap = document.getElementById('sendSMSDepositDiv');
  var sms = document.getElementById('pay_smsMessage');

  function visible(el) {
    return !!el && getComputedStyle(el).display !== 'none';
  }
  function syncUi() {
    var isOnline = !!online && online.checked;
    var canSend = visible(smsWrap);
    modal.setAttribute('data-st-pay-mode', isOnline ? 'online' : 'onsite');
    if (onsiteButton) onsiteButton.style.display = isOnline ? 'none' : 'inline-flex';
    if (onlineButton) onlineButton.style.display = isOnline && canSend ? 'inline-flex' : 'none';
  }
  function syncTokens() {
    var value = sms ? sms.value : '';
    modal.querySelectorAll('.st-pay-token[data-st-pay-token]').forEach(function (button) {
      var active = value.includes(button.dataset.stPayToken);
      button.classList.toggle('is-present', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  modal.querySelectorAll('.st-pay-token[data-st-pay-token]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (!sms) return;
      var token = button.dataset.stPayToken;
      var value = sms.value;
      if (value.includes(token)) {
        sms.value = value.split(token).join('').replace(/ {2,}/g, ' ').trim();
      } else {
        var start = sms.selectionStart == null ? value.length : sms.selectionStart;
        var end = sms.selectionEnd == null ? value.length : sms.selectionEnd;
        var left = value.slice(0, start);
        var right = value.slice(end);
        var inserted = (left && !/\s$/.test(left) ? ' ' : '') + token + (right && !/^\s/.test(right) ? ' ' : '');
        sms.value = left + inserted + right;
        try { sms.setSelectionRange(left.length + inserted.length, left.length + inserted.length); } catch (_) {}
      }
      sms.dispatchEvent(new Event('input', { bubbles: true }));
      sms.focus();
    });
  });
  if (sms) sms.addEventListener('input', syncTokens);
  if (onsite) onsite.addEventListener('change', syncUi);
  if (online) online.addEventListener('change', syncUi);
  modal.addEventListener('shown.bs.modal', function () { syncUi(); syncTokens(); });
  if (smsWrap && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncUi).observe(smsWrap, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  syncUi(); syncTokens();
})();
