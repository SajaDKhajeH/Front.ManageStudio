/* Studio Cheque V3 — additive only; original Pay/Create and all existing IDs unchanged.
   Pending cheques MUST NOT be counted as collected payments before clearance.
   New backend contract: POST /Pay/CreateChequeBatch (see BACKEND-SPEC.md).
*/
(function (global) {
  'use strict';
  var modal = document.getElementById('m_SetPaidPrice');
  var panel = document.getElementById('stChequePanel');
  var list = document.getElementById('stChequeList');
  var addButton = document.getElementById('stChequeAdd');
  var payType = document.getElementById('pay_PaidType');
  var payAmount = document.getElementById('pay_PaidPrice');
  var submitButton = document.getElementById('btn_SetPaid');
  var totalText = document.getElementById('stChequeTotal');
  var countText = document.getElementById('stChequeCount');
  var message = document.getElementById('stChequeMessage');
  if (!modal || !panel || !list || !payType || !payAmount || !submitButton) return;

  var nextId = 0;
  var maxCheques = 20;
  var busy = false;
  var currentRequestKey = null;
  var initialSubmitHTML = submitButton.innerHTML;
  var wasCheque = false;
  var numberFormatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 });

  function digits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 1776); })
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); });
  }
  function integerAmount(value) {
    var normalized = digits(value).replace(/[\s,،٬]/g, '');
    if (!/^\d+$/.test(normalized)) return NaN;
    var v = Number(normalized);
    return Number.isSafeInteger(v) ? v : NaN;
  }
  function formatInput(input) {
    var text = digits(input.value).replace(/\D/g, '').slice(0, 15);
    input.value = text ? Number(text).toLocaleString('en-US') : '';
  }
  function chequeTitle(text) {
    return digits(text).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, '').trim();
  }
  function isChequeTypeSelected() {
    var option = payType.options[payType.selectedIndex];
    if (!option || !option.value) return false;
    // Do NOT depend on a guessed database ID.
    return /چک/.test(chequeTitle(option.textContent || option.label || ''));
  }
  function isActive() {
    return !!document.getElementById('payInPerson')?.checked && isChequeTypeSelected();
  }
  function error(text) {
    if (message) { message.textContent = text || ''; message.hidden = !text; }
    if (text && global.toastr && typeof global.toastr.warning === 'function') global.toastr.warning(text);
    else if (text) console.warn('[Studio Cheque]', text);
  }
  function formatTotal(amount) { return numberFormatter.format(amount || 0) + ' ' + (typeof getCurrency === 'function' ? getCurrency() : ''); }
  function rows() { return Array.prototype.slice.call(list.querySelectorAll('.st-cheque-card')); }
  function sumRows() {
    return rows().reduce(function (sum, row) {
      var value = integerAmount(row.querySelector('[data-field="amount"]').value);
      return sum + (Number.isSafeInteger(value) ? value : 0);
    }, 0);
  }
  function updateTotal() {
    var items = rows();
    var sum = sumRows();
    if (totalText) totalText.textContent = formatTotal(sum);
    if (countText) countText.textContent = numberFormatter.format(items.length) + ' فقره چک';
    if (isActive()) {
      payAmount.value = sum > 0 ? sum.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '0';
      payAmount.readOnly = true;
      payAmount.setAttribute('aria-readonly', 'true');
    }
    if (addButton) addButton.disabled = busy || items.length >= maxCheques;
  }
  function initializePersianDate(input) {
    // Dynamically added date inputs do not participate in the Master's document-ready initializer.
    if (global.jQuery && global.jQuery.fn && typeof global.jQuery.fn.persianDatepicker === 'function') {
      try {
        global.jQuery(input).persianDatepicker({
          format: 'YYYY/MM/DD', initialValue: false, autoClose: true, responsive: true,
          calendar: { persian: { locale: 'fa' } }
        });
      } catch (err) { console.warn('Cheque datepicker initialization:', err); }
    }
  }
  function addCheque() {
    if (busy || rows().length >= maxCheques) return;
    var n = ++nextId;
    var row = document.createElement('section');
    row.className = 'st-cheque-card';
    row.setAttribute('data-cheque-row', String(n));
    row.innerHTML =
      '<header class="st-cheque-card-head"><span class="st-cheque-card-title"><i class="fa-regular fa-file-lines" aria-hidden="true"></i> <span data-cheque-label></span></span>' +
      '<button type="button" class="st-cheque-remove" data-remove-cheque aria-label="حذف چک"><i class="fa-solid fa-trash-can" aria-hidden="true"></i> حذف</button></header>' +
      '<div class="st-cheque-fields">' +
      '<div class="st-cheque-field"><label for="stChequeNumber_' + n + '">شماره چک <span>*</span></label><input id="stChequeNumber_' + n + '" data-field="number" class="form-control" type="text" inputmode="numeric" maxlength="64" autocomplete="off" placeholder="شماره درج‌شده روی چک"></div>' +
      '<div class="st-cheque-field"><label for="stChequeDueDate_' + n + '">تاریخ سررسید شمسی <span>*</span></label><input id="stChequeDueDate_' + n + '" data-field="dueDate" class="form-control" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="۱۴۰۵/۰۹/۲۰"></div>' +
      '<div class="st-cheque-field"><label for="stChequeBank_' + n + '">بانک صادرکننده <span>*</span></label><input id="stChequeBank_' + n + '" data-field="bankName" class="form-control" type="text" maxlength="120" autocomplete="off" placeholder="مثلاً بانک ملت"></div>' +
      '<div class="st-cheque-field"><label for="stChequeOwner_' + n + '">صاحب چک <span>*</span></label><input id="stChequeOwner_' + n + '" data-field="ownerName" class="form-control" type="text" maxlength="200" autocomplete="off" placeholder="نام صاحب حساب"></div>' +
      '<div class="st-cheque-field"><label for="stChequeAmount_' + n + '">مبلغ چک (' + (typeof getCurrency === 'function' ? getCurrency() : '') + ') <span>*</span></label><div class="st-cheque-money"><input id="stChequeAmount_' + n + '" data-field="amount" class="form-control" type="text" inputmode="numeric" maxlength="18" autocomplete="off" placeholder="مبلغ هر فقره"><small>' + (typeof getCurrency === 'function' ? getCurrency() : '') + '</small></div></div>' +
      '<div class="st-cheque-field st-cheque-description"><label for="stChequeDescription_' + n + '">توضیحات <em>اختیاری</em></label><input id="stChequeDescription_' + n + '" data-field="description" class="form-control" type="text" maxlength="1000" autocomplete="off" placeholder="توضیح این چک"></div>' +
      '</div>';
    list.appendChild(row);
    initializePersianDate(row.querySelector('[data-field="dueDate"]'));
    updateLabels(); updateTotal(); error('');
    return row;
  }
  function updateLabels() {
    rows().forEach(function (r, i) {
      r.querySelector('[data-cheque-label]').textContent = 'چک شماره ' + numberFormatter.format(i + 1);
    });
  }
  function selectMode() {
    var active = isActive();
    panel.hidden = !active;
    if (active && !wasCheque) {
      payAmount.dataset.stChequePreviousValue = payAmount.value;
    }
    if (active && !rows().length) addCheque();
    if (!active && wasCheque) {
      payAmount.readOnly = false;
      payAmount.removeAttribute('aria-readonly');
      payAmount.value = payAmount.dataset.stChequePreviousValue || '';
      submitButton.innerHTML = initialSubmitHTML;
      error('');
    }
    if (active) submitButton.innerHTML = '<i class="fa-solid fa-file-circle-check" aria-hidden="true"></i> ثبت چک‌ها (در انتظار وصول)';
    wasCheque = active;
    updateTotal();
  }
  function normalizeJalali(raw) {
    return digits(raw).replace(/[-.]/g, '/').replace(/\s+/g, '');
  }
  function collectValidated() {
    var cards = rows();
    if (!cards.length) throw new Error('حداقل یک فقره چک اضافه کنید.');
    var seen = new Set();
    var sum = 0;
    var cheques = cards.map(function (r, i) {
      var no = digits(r.querySelector('[data-field="number"]').value).trim();
      var date = normalizeJalali(r.querySelector('[data-field="dueDate"]').value);
      var bank = r.querySelector('[data-field="bankName"]').value.trim();
      var owner = r.querySelector('[data-field="ownerName"]').value.trim();
      var desc = r.querySelector('[data-field="description"]').value.trim();
      var amount = integerAmount(r.querySelector('[data-field="amount"]').value);
      var label = 'چک ' + (i + 1);
      if (!no) throw new Error('شماره ' + label + ' را وارد کنید.');
      if (!/^\d{4}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(date)) throw new Error('تاریخ سررسید ' + label + ' معتبر نیست؛ نمونه: ۱۴۰۵/۰۹/۲۰');
      if (!bank) throw new Error('بانک صادرکننده ' + label + ' را مشخص کنید.');
      if (!owner) throw new Error('صاحب ' + label + ' را مشخص کنید.');
      if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('مبلغ ' + label + ' باید بزرگ‌تر از صفر باشد.');
      var key = bank.toLocaleLowerCase('fa-IR') + '|' + no;
      if (seen.has(key)) throw new Error('شماره چک تکراری برای یک بانک مجاز نیست.');
      seen.add(key);
      sum += amount;
      if (!Number.isSafeInteger(sum)) throw new Error('جمع مبالغ چک‌ها بیش از محدوده مجاز است.');
      return { checkNumber: no, dueDate: date, bankName: bank, ownerName: owner, amount: amount, description: desc };
    });
    return { cheques: cheques, total: sum };
  }
  function contextId(attribute) {
    var v = modal.getAttribute(attribute);
    return !v || v === '0' || v === 'null' ? null : v;
  }
  function makeKey() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') return global.crypto.randomUUID();
    return 'cheque-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  }
  function submit(button) {
    if (!isActive()) return false;
    if (busy) return false;
    var detail;
    try { detail = collectValidated(); } catch (e) { error(e.message); return false; }
    var date = normalizeJalali(document.getElementById('pay_Date').value);
    var time = digits(document.getElementById('pay_Time').value || '').trim();
    var typeId = payType.value;
    var cashBankId = document.getElementById('pay_Cash_A_Bank').value;
    if (!date || !time) { error('تاریخ و ساعت دریافت چک الزامی هستند.'); return false; }
    if (!cashBankId) { error('صندوق یا حساب مقصد را مشخص کنید.'); return false; }
    if (!typeId) { error('نوع پرداخت را انتخاب کنید.'); return false; }
    if (!contextId('familyId') && !contextId('projectId') && !contextId('invoiceId') && !contextId('scheduleId')) {
      error('این چک باید به مشتری، نوبت، فاکتور یا پروژه مربوط باشد.'); return false;
    }
    if (typeof global.ajaxPost !== 'function') { error('تابع ajaxPost در صفحه بارگذاری نشده است.'); return false; }
    if (!currentRequestKey) currentRequestKey = makeKey();
    // New endpoint intentionally DOES NOT call Pay/Create for uncollected cheques.
    var command = {
      familyId: contextId('familyId'),
      projectId: contextId('projectId'),
      invoiceId: contextId('invoiceId'),
      scheduleId: contextId('scheduleId'),
      cashBankId: cashBankId,
      payTypeId: typeId,
      price: detail.total,
      date: date,
      time: time,
      desc: document.getElementById('pay_desc').value.trim(),
      trackingCode: document.getElementById('pay_RefNumber').value.trim(),
      shortUrlPaymentType: typeof global.getShortUrlPaymentType === 'function' ? global.getShortUrlPaymentType() : null,
      idempotencyKey: currentRequestKey,
      checks: detail.cheques,
      // Finance V3: same «بابت» rule as /Pay/Create (null = server default).
      allocation: global.StudioFinanceV3 ? global.StudioFinanceV3.getAllocation() : null
    };
    busy = true; button.disabled = true; button.dataset.previousHtml = button.innerHTML;
    button.textContent = 'در حال ثبت چک‌ها…'; updateTotal(); error('');
    function release() {
      busy = false; button.disabled = false;
      if (button.dataset.previousHtml) button.innerHTML = button.dataset.previousHtml;
      updateTotal();
    }
    global.ajaxPost('/Pay/CreateChequeBatch', command, function (res) {
      release();
      if (res && res.success) {
        if (global.toastr && typeof global.toastr.success === 'function') global.toastr.success('چک‌ها در وضعیت «در انتظار وصول» ثبت شدند.');
        if (typeof global.CloseModalPayFactor === 'function') global.CloseModalPayFactor();
        try { global.dispatchEvent(new CustomEvent('studio:cheques:created', { detail: { batch: res.data, source: command } })); } catch (_) { }
        // Do NOT invoke _actionAfterBeianePaySubmit or mark appointment as paid while pending.
        if (String(global.location?.pathname || '').includes('Dashboard') && typeof global.loadAppointments === 'function') global.loadAppointments(0);
      } else { error((res && res.message) || 'ثبت چک انجام نشد.'); }
    }, function (err) {
      release();
      if (typeof global.ajaxCallErrorLog === 'function') global.ajaxCallErrorLog(err);
      error('ارتباط با سرور برقرار نشد یا ثبت چک ناموفق بود.');
    });
    return false;
  }
  function reset() {
    busy = false; currentRequestKey = null; nextId = 0; wasCheque = false;
    list.innerHTML = ''; error(''); payAmount.readOnly = false; payAmount.removeAttribute('aria-readonly');
    submitButton.innerHTML = initialSubmitHTML; submitButton.disabled = false;
    selectMode();
  }
  list.addEventListener('input', function (ev) {
    if (ev.target.matches('[data-field="amount"]')) formatInput(ev.target);
    updateTotal(); if (message && !message.hidden) error('');
  });
  list.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-remove-cheque]');
    if (!target) return;
    if (busy) return;
    target.closest('.st-cheque-card').remove();
    updateLabels(); updateTotal(); error('');
  });
  addButton.addEventListener('click', addCheque);
  payType.addEventListener('change', selectMode);
  document.getElementById('payInPerson').addEventListener('change', selectMode);
  document.getElementById('payOnline').addEventListener('change', selectMode);
  if (global.jQuery) {
    global.jQuery(payType).on('change.studioCheque', selectMode);
    global.jQuery(modal).on('show.bs.modal', reset);
    global.jQuery(modal).on('shown.bs.modal', selectMode);
  }
  // Master asynchronously repopulates options via ajaxGet; update conditional UI after options change.
  new MutationObserver(selectMode).observe(payType, { childList: true });
  selectMode();
  global.StudioChequeV3 = { isActive: isActive, addCheque: addCheque, submit: submit, reset: reset, collectValidated: collectValidated };
})(window);
