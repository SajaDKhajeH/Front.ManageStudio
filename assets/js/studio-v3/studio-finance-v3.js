/* Studio Finance V3: per-entity financial status (customer / project / invoice).
 * - Payment modal (#m_SetPaidPrice): balance strip + «بابت» section, excess-amount rule, free-credit use.
 * - Invoice modal (#kt_modal_add_factor): invoice status (edit) and «اعتبار قابل استفاده» (create).
 * - Project edit stage «مالی»: per-project summary.
 * - Customer finance modal (#stFinCustomerModal): summary, per-project status, ledger, refund of free credit.
 * Rules: requirements in /financial-status/Financial-Status-Ledger-Spec.md. The server is authoritative:
 * the split across invoices (oldest first) is only PREVIEWED here; the API applies it.
 * API data is always written with textContent. No fake data: a failed call shows an error state.
 */
(function (w, $) {
  'use strict';
  if (!w || !$ || w.StudioFinanceV3) return;

  var API = {
    context: '/Finance/PaymentContext',
    applyCredit: '/Finance/ApplyCredit',
    refund: '/Finance/RefundCredit',
    projectSummary: '/Finance/ProjectSummary',
    invoiceStatus: '/Finance/InvoiceStatus',
    availableCredit: '/Finance/AvailableCredit',
    customer: '/Finance/CustomerStatement',
    voidPay: '/Pay/Void'
  };

  // ── helpers ────────────────────────────────────────────────────────────
  function byId(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }
  function num(v) {
    if (v == null) return 0;
    var s = String(v);
    if (typeof w.convertPersianToEnglishNumbers === 'function') s = w.convertPersianToEnglishNumbers(s);
    s = s.replace(/[^0-9.\-]/g, '');
    var n = Number(s);
    return Number.isFinite(n) ? n : 0;
  }
  function id(v) { var n = parseInt(v, 10); return Number.isFinite(n) && n > 0 ? n : null; }
  function cur() { return typeof w.getCurrency === 'function' ? w.getCurrency() : ''; }
  function fmt(n) {
    var s = typeof w.CurrencyFormatted === 'function' ? w.CurrencyFormatted(Math.abs(n)) : Math.abs(n).toLocaleString('en-US');
    if (typeof w.convertEnglishToPersianNumbers === 'function') s = w.convertEnglishToPersianNumbers(s);
    return s;
  }
  function money(n) { var c = cur(); return fmt(n) + (c ? ' ' + c : ''); }
  function fa(s) { s = s == null ? '' : String(s); return typeof w.convertEnglishToPersianNumbers === 'function' ? w.convertEnglishToPersianNumbers(s) : s; }
  function toast(kind, msg) { if (w.toastr && typeof w.toastr[kind] === 'function') w.toastr[kind](msg); }
  function query(obj) {
    var p = new URLSearchParams();
    Object.keys(obj).forEach(function (k) { if (obj[k] != null && obj[k] !== '') p.append(k, obj[k]); });
    return '?' + p.toString();
  }
  function get(route, params) {
    return new Promise(function (resolve, reject) {
      if (typeof w.ajaxGet !== 'function') { reject(new Error('ajaxGet')); return; }
      w.ajaxGet(route + query(params || {}), function (res) {
        if (res && res.success === false) { reject(new Error(res.message || '')); return; }
        resolve(res && Object.prototype.hasOwnProperty.call(res, 'data') && res.success !== undefined ? res.data : res);
      }, function (err) { reject(err || new Error('network')); });
    });
  }
  function post(route, body) {
    return new Promise(function (resolve, reject) {
      if (typeof w.ajaxPost !== 'function') { reject(new Error('ajaxPost')); return; }
      w.ajaxPost(route, body, function (res) { resolve(res || {}); }, function (err) {
        if (typeof w.ajaxCallErrorLog === 'function') w.ajaxCallErrorLog(err);
        reject(err || new Error('network'));
      });
    });
  }
  function changed(detail) {
    try { w.dispatchEvent(new CustomEvent('studio:finance:changed', { detail: detail || {} })); } catch (_) { }
  }
  function byOldest(a, b) {
    var da = String(a.date || ''), db = String(b.date || '');
    if (da !== db) return da < db ? -1 : 1;
    return (a.id || 0) - (b.id || 0);
  }
  function chip(text, tone) { return el('span', 'st-fin-chip st-fin-chip-' + (tone || 'muted'), text); }
  function balanceTone(b) { return b > 0 ? 'debt' : (b < 0 ? 'credit' : 'ok'); }
  function balanceText(b, settledText) { return b > 0 ? money(b) : (b < 0 ? money(-b) : (settledText || 'تسویه')); }
  function setBusy(btn, busy, text) {
    if (!btn) return;
    if (busy) { btn.dataset.stFinText = btn.textContent; btn.disabled = true; btn.textContent = text || 'لطفاً منتظر بمانید ...'; }
    else { btn.disabled = false; if (btn.dataset.stFinText) btn.textContent = btn.dataset.stFinText; }
  }
  function stateBox(cls, text) { return el('div', 'st-fin-state ' + cls, text); }

  // ── payment modal ──────────────────────────────────────────────────────
  var pay = { seq: 0, ctx: null, failed: false, touched: false, choice: null, mode: 'deposit', open: false };

  function payAttr(name) { return $('#m_SetPaidPrice').attr(name); }
  function payAmount() {
    var online = byId('payOnline') && byId('payOnline').checked;
    return num($(online ? '#pay_PaidPriceOnline' : '#pay_PaidPrice').val());
  }
  function payContext() {
    return {
      familyId: id(payAttr('familyId')),
      projectId: id(payAttr('projectId')),
      invoiceId: id(payAttr('invoiceId')),
      scheduleId: id(payAttr('scheduleId')),
      isScheduleDeposit: payAttr('isScheduleDeposit') === 'true'
    };
  }
  function resolveMode(c) {
    if (c.isScheduleDeposit) return 'deposit';
    if (c.invoiceId) return 'invoice';
    if (c.projectId) return 'project';
    return 'deposit';
  }

  // Preview of the server rule: target invoices first (oldest first), excess handled by §3.2/§3.3.
  function preview(amount) {
    var ctx = pay.ctx, out = { rows: [], excess: 0, otherProjects: [], noInvoices: false, sameProjectUsed: false };
    if (!ctx || pay.mode === 'deposit') return out;
    var open = (Array.isArray(ctx.openInvoices) ? ctx.openInvoices : []).filter(function (i) { return num(i.balance) > 0; });
    var projectId = ctx.project ? ctx.project.id : null;
    var list = [];
    if (pay.mode === 'invoice' && ctx.invoice) {
      var inv = open.filter(function (i) { return i.id === ctx.invoice.id; });
      var rest = open.filter(function (i) { return i.id !== ctx.invoice.id && projectId && i.projectId === projectId; }).sort(byOldest);
      list = inv.concat(rest);
    } else {
      list = open.filter(function (i) { return projectId && i.projectId === projectId; }).sort(byOldest);
      out.noInvoices = list.length === 0;
    }
    var left = amount;
    list.forEach(function (i, idx) {
      var bal = num(i.balance), take = Math.max(0, Math.min(bal, left));
      left -= take;
      if (take > 0 || idx === 0) {
        out.rows.push({ inv: i, take: take, after: bal - take });
        if (pay.mode === 'invoice' && idx > 0 && take > 0) out.sameProjectUsed = true;
      }
    });
    if (out.noInvoices) left = 0; // whole amount = project prepayment
    out.excess = Math.max(0, left);
    if (out.excess > 0) {
      out.otherProjects = (Array.isArray(ctx.projects) ? ctx.projects : []).filter(function (p) {
        return p.id !== projectId && num(p.balance) > 0;
      });
    }
    return out;
  }

  function renderStrip() {
    var box = byId('stFinStrip');
    if (!box) return;
    box.replaceChildren();
    box.hidden = false;
    if (pay.failed) { box.appendChild(stateBox('st-fin-state-error', 'وضعیت مالی دریافت نشد. پرداخت با روال فعلی ثبت می‌شود.')); return; }
    if (!pay.ctx) { box.appendChild(stateBox('st-fin-state-loading', 'در حال دریافت وضعیت مالی...')); return; }
    var ctx = pay.ctx, cells = [];
    if (ctx.invoice) cells.push(['این فاکتور', num(ctx.invoice.balance), 'مانده فاکتور #' + fa(ctx.invoice.code || ctx.invoice.id)]);
    if (ctx.project) cells.push(['این پروژه', num(ctx.project.balance), 'پروژه #' + fa(ctx.project.code || ctx.project.id)]);
    if (ctx.customer) cells.push(['کل مشتری', num(ctx.customer.totalDebt), 'بدهی همه‌ی پروژه‌ها']);
    if (ctx.customer) cells.push(['اعتبار آزاد', -Math.abs(num(ctx.customer.freeCredit)), 'به هیچ پروژه‌ای وصل نیست', true]);
    cells.forEach(function (c) {
      var cell = el('div', 'st-fin-cell');
      cell.appendChild(el('small', '', c[0]));
      var tone = c[3] ? (c[1] < 0 ? 'credit' : 'muted') : balanceTone(c[1]);
      var val = c[3] ? money(-c[1]) : (c[1] < 0 ? 'پیش‌پرداخت ' + money(-c[1]) : balanceText(c[1], c[0] === 'کل مشتری' ? 'بدون بدهی' : 'تسویه'));
      cell.appendChild(el('strong', 'st-fin-' + tone, val));
      cell.appendChild(el('span', '', c[2]));
      box.appendChild(cell);
    });
  }

  function babatTitle(text, sub) {
    var h = el('div', 'st-pay-section-title');
    h.appendChild(el('span', 'st-pay-step', '۳'));
    var d = el('div'); d.appendChild(el('strong', '', text)); d.appendChild(el('small', '', sub)); h.appendChild(d);
    return h;
  }

  function renderBabat() {
    var box = byId('stFinBabat');
    if (!box) return;
    box.replaceChildren();
    box.hidden = false;
    var c = payContext();
    if (pay.mode === 'deposit') {
      box.appendChild(babatTitle('بابت', 'بدون فاکتور'));
      var msg = el('div', 'st-fin-note st-fin-note-ok');
      msg.appendChild(chip('بیعانه', 'okfill'));
      var t = el('div');
      t.appendChild(el('span', '', c.projectId
        ? 'این پرداخت به‌عنوان بیعانه ثبت و به پروژه‌ی همین نوبت وصل می‌شود (پیش‌پرداخت پروژه).'
        : 'این پرداخت بابت پروژه یا فاکتوری نیست، پس به‌عنوان بیعانه در اعتبار آزاد مشتری ثبت می‌شود.'));
      if (c.scheduleId && !c.projectId) t.appendChild(el('small', '', 'اگر بعداً برای این نوبت پروژه ثبت شود، بیعانه خودکار به همان پروژه وصل می‌شود.'));
      msg.appendChild(t);
      box.appendChild(msg);
      return;
    }
    var sub = pay.mode === 'invoice' ? 'فاکتور انتخاب‌شده و در صورت اضافه، بقیه‌ی فاکتورهای همین پروژه' : 'فقط فاکتورهای بدهکار همین پروژه';
    box.appendChild(babatTitle('بابت', sub));
    if (pay.failed) { box.appendChild(stateBox('st-fin-state-error', 'تقسیم مبلغ قابل پیش‌نمایش نیست؛ سرور طبق قوانین تخصیص می‌دهد.')); return; }
    if (!pay.ctx) { box.appendChild(stateBox('st-fin-state-loading', 'در حال دریافت فاکتورهای بدهکار...')); return; }

    var amount = payAmount(), pv = preview(amount);
    if (pv.noInvoices) {
      box.appendChild(el('div', 'st-fin-note st-fin-note-info', 'این پروژه هنوز فاکتور بدهکار ندارد. مبلغ به‌عنوان پیش‌پرداخت همین پروژه ثبت می‌شود و هنگام ثبت فاکتور استفاده می‌شود.'));
    } else {
      var wrap = el('div', 'st-fin-table-wrap'), table = el('table', 'st-fin-table');
      var thead = el('thead'), hr = el('tr');
      ['فاکتور', 'تاریخ', 'مانده', 'از این پرداخت', 'وضعیت بعد'].forEach(function (h) { hr.appendChild(el('th', '', h)); });
      thead.appendChild(hr); table.appendChild(thead);
      var tb = el('tbody');
      pv.rows.forEach(function (r) {
        var tr = el('tr'), td0 = el('td');
        td0.appendChild(el('b', '', '#' + fa(r.inv.code || r.inv.id)));
        if (r.inv.projectCode) td0.appendChild(el('small', 'st-fin-sub', 'پروژه #' + fa(r.inv.projectCode)));
        tr.appendChild(td0);
        tr.appendChild(el('td', '', fa(r.inv.date || '')));
        tr.appendChild(el('td', '', fmt(num(r.inv.balance))));
        tr.appendChild(el('td', 'st-fin-take', fmt(r.take)));
        var td4 = el('td'); td4.appendChild(r.after <= 0 ? chip('تسویه', 'ok') : chip('مانده ' + fmt(r.after), r.take > 0 ? 'part' : 'debt'));
        tr.appendChild(td4); tb.appendChild(tr);
      });
      table.appendChild(tb); wrap.appendChild(table); box.appendChild(wrap);
      box.appendChild(el('div', 'st-fin-hint', 'تقسیم بین فاکتورها خودکار و از قدیمی‌ترین فاکتور انجام می‌شود.'));
      if (pv.sameProjectUsed) box.appendChild(el('div', 'st-fin-note st-fin-note-info', 'مبلغ از مانده‌ی این فاکتور بیشتر است؛ اضافه‌ی آن خودکار به فاکتورهای بعدی همین پروژه می‌رود.'));
    }

    // free credit (§3.4)
    var ctx = pay.ctx, credit = ctx.customer ? num(ctx.customer.freeCredit) : 0;
    var target = pay.mode === 'invoice' && ctx.invoice ? num(ctx.invoice.balance) : (ctx.project ? num(ctx.project.balance) : 0);
    if (credit > 0 && target > 0) {
      var cc = el('div', 'st-fin-creditbox');
      var txt = el('div');
      txt.appendChild(el('b', '', 'مشتری ' + money(credit) + ' اعتبار آزاد دارد'));
      txt.appendChild(el('small', '', 'می‌توانید بدون پرداخت جدید، از آن برای همین بدهی استفاده کنید.'));
      cc.appendChild(txt);
      var useBtn = el('button', 'st-fin-btn st-fin-btn-primary', 'استفاده از ' + money(Math.min(credit, target)));
      useBtn.type = 'button';
      useBtn.addEventListener('click', function () { applyCredit(useBtn, Math.min(credit, target)); });
      cc.appendChild(useBtn);
      box.appendChild(cc);
    }

    // excess (§3.2 step 4)
    if (pv.excess > 0) {
      if (pv.otherProjects.length) {
        var ex = el('div', 'st-fin-excess');
        ex.appendChild(el('b', '', 'مبلغ ' + money(pv.excess) + ' بیشتر از بدهی ' + (pay.mode === 'invoice' ? 'این فاکتور و پروژه' : 'این پروژه') + ' است.'));
        ex.appendChild(el('small', '', 'مشتری بابت پروژه‌ی دیگری هم بدهکار است. مشخص کنید مبلغ اضافه بابت چیست:'));
        pv.otherProjects.forEach(function (p) {
          ex.appendChild(option('project:' + p.id, 'پروژه #' + fa(p.code || p.id) + (p.title ? ' · ' + p.title : ''), 'مانده ' + money(num(p.balance)) + ' · فاکتورهایش از قدیمی‌ترین تسویه می‌شوند'));
        });
        ex.appendChild(option('credit', 'اعتبار آزاد مشتری', 'بعداً می‌توانید به پروژه وصل کنید یا به مشتری برگردانید'));
        box.appendChild(ex);
      } else {
        pay.choice = null;
        box.appendChild(el('div', 'st-fin-note st-fin-note-info', 'مشتری بدهی دیگری ندارد. ' + money(pv.excess) + ' به‌عنوان اعتبار آزاد مشتری ثبت می‌شود.'));
      }
    } else {
      pay.choice = null;
    }
    syncSubmit();
  }

  function option(value, title, sub) {
    var b = el('button', 'st-fin-opt' + (pay.choice === value ? ' is-on' : ''));
    b.type = 'button';
    b.setAttribute('aria-pressed', pay.choice === value ? 'true' : 'false');
    b.appendChild(el('span', 'st-fin-radio'));
    var t = el('span', 'st-fin-opt-text'); t.appendChild(el('b', '', title)); t.appendChild(el('small', '', sub)); b.appendChild(t);
    b.addEventListener('click', function () { pay.choice = value; renderBabat(); });
    return b;
  }

  function needsChoice() {
    if (pay.mode === 'deposit' || !pay.ctx) return false;
    var pv = preview(payAmount());
    return pv.excess > 0 && pv.otherProjects.length > 0 && !pay.choice;
  }
  function syncSubmit() {
    var block = needsChoice();
    ['btn_SetPaid', 'btn_SendSMSPay'].forEach(function (bid) {
      var b = byId(bid); if (!b) return;
      b.classList.toggle('st-fin-blocked', block);
      if (block) b.setAttribute('aria-describedby', 'stFinBabat'); else b.removeAttribute('aria-describedby');
    });
  }

  function loadPayContext() {
    var c = payContext(), seq = ++pay.seq;
    pay.ctx = null; pay.failed = false; pay.choice = null; pay.mode = resolveMode(c);
    renderStrip(); renderBabat();
    if (!c.familyId && !c.projectId && !c.invoiceId && !c.scheduleId) { pay.failed = true; renderStrip(); renderBabat(); return; }
    get(API.context, c).then(function (data) {
      if (seq !== pay.seq) return;
      pay.ctx = data || {};
      // The opener passes the customer-wide debt; when untouched, suggest the target's own balance instead.
      if (!pay.touched && pay.mode !== 'deposit') {
        var t = pay.mode === 'invoice' && pay.ctx.invoice ? num(pay.ctx.invoice.balance) : (pay.ctx.project ? num(pay.ctx.project.balance) : null);
        if (t != null && t >= 0) { $('#pay_PaidPrice').val(t).change(); $('#pay_PaidPriceOnline').val(t).change(); pay.touched = false; }
      }
      renderStrip(); renderBabat();
    }).catch(function () {
      if (seq !== pay.seq) return;
      pay.failed = true; renderStrip(); renderBabat();
    });
  }

  function applyCredit(btn, amount) {
    var c = payContext();
    setBusy(btn, true);
    post(API.applyCredit, { familyId: c.familyId, projectId: c.projectId, invoiceId: c.invoiceId, amount: amount }).then(function (res) {
      setBusy(btn, false);
      if (res.success) { toast('success', res.message || 'اعتبار آزاد برای این بدهی استفاده شد.'); changed(c); loadPayContext(); }
      else if (typeof w.ShowError === 'function') w.ShowError(res.message || 'استفاده از اعتبار انجام نشد.');
    }).catch(function () { setBusy(btn, false); });
  }

  /** Called by SetPay / SendSMSPay / cheque submit before posting. false = stop. */
  function validatePayment() {
    if (!needsChoice()) return true;
    toast('warning', 'مبلغ از بدهی این پروژه بیشتر است. مشخص کنید مبلغ اضافه بابت کدام پروژه است یا در اعتبار آزاد بماند.');
    var box = byId('stFinBabat'); if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }
  /** Extra field for the payment commands. null = server default (context unavailable). */
  function getAllocation() {
    if (!pay.ctx) return null;
    var pv = preview(payAmount()), a = { mode: pay.mode, excessTarget: null, excessProjectId: null };
    if (pay.mode !== 'deposit' && pv.excess > 0) {
      if (pay.choice && pay.choice.indexOf('project:') === 0) { a.excessTarget = 'project'; a.excessProjectId = id(pay.choice.split(':')[1]); }
      else a.excessTarget = 'credit';
    }
    return a;
  }

  // ── invoice modal ──────────────────────────────────────────────────────
  var inv = { seq: 0, status: null, credits: [], picked: {}, observer: null };

  function invAttr(name) { return id($('#btn_SetFactor').attr(name)); }
  function invoicePayable() {
    var withTax = $('#payableAmountWithTax').closest('.divTax');
    var useTax = withTax.length && !withTax.prop('hidden') && withTax.is(':visible');
    return num($(useTax ? '#payableAmountWithTax' : '#payableAmount').text());
  }
  function renderInvoiceStatus() {
    var box = byId('stFinInvoiceStatus');
    if (!box) return;
    box.replaceChildren();
    var invoiceId = invAttr('invoiceId');
    box.hidden = !invoiceId;
    if (!invoiceId) return;
    var head = el('div', 'invoice-v2-section-heading');
    head.appendChild(el('span', 'invoice-v2-step', '₪'));
    var hd = el('div'); hd.appendChild(el('strong', '', 'وضعیت این فاکتور')); hd.appendChild(el('small', '', 'فقط همین فاکتور، نه کل پروژه یا مشتری')); head.appendChild(hd);
    box.appendChild(head);
    if (inv.status === 'error') { box.appendChild(stateBox('st-fin-state-error', 'وضعیت مالی فاکتور دریافت نشد.')); return; }
    if (!inv.status) { box.appendChild(stateBox('st-fin-state-loading', 'در حال دریافت وضعیت فاکتور...')); return; }
    var s = inv.status, grid = el('div', 'st-fin-kpis st-fin-kpis-3');
    [['مبلغ فاکتور', num(s.payable), ''], ['پرداخت‌شده', num(s.paid), 'ok'], ['مانده', num(s.balance), num(s.balance) > 0 ? 'debt' : 'ok']].forEach(function (k) {
      var c = el('div', 'st-fin-kpi' + (k[2] ? ' st-fin-kpi-' + k[2] : '')); c.appendChild(el('small', '', k[0])); c.appendChild(el('strong', '', money(k[1]))); grid.appendChild(c);
    });
    box.appendChild(grid);
    var pays = Array.isArray(s.payments) ? s.payments : [];
    var list = el('div', 'st-fin-list');
    list.appendChild(el('div', 'st-fin-list-title', 'پرداخت‌های این فاکتور'));
    if (!pays.length) list.appendChild(el('div', 'st-fin-empty', 'هنوز پرداختی روی این فاکتور ثبت نشده.'));
    pays.forEach(function (p) {
      var row = el('div', 'st-fin-row' + (p.isVoided ? ' is-void' : ''));
      var left = [fa(p.date || ''), p.payType || '', p.kind === 'deposit' ? 'بیعانه' : ''].filter(Boolean).join(' · ');
      row.appendChild(el('span', '', left + (p.isVoided ? ' · باطل‌شده' : '') + (num(p.totalAmount) > num(p.amount) ? ' (بخشی از ' + fmt(num(p.totalAmount)) + ')' : '')));
      row.appendChild(el('b', '', fmt(num(p.amount))));
      list.appendChild(row);
    });
    box.appendChild(list);
    var warn = el('div', 'st-fin-excess'); warn.id = 'stFinInvoiceDecrease'; warn.hidden = true; box.appendChild(warn);
    checkDecrease();
  }
  function checkDecrease() {
    var warn = byId('stFinInvoiceDecrease');
    if (!warn || !inv.status || inv.status === 'error') return;
    var paid = num(inv.status.paid), payable = invoicePayable(), freed = paid - payable;
    warn.replaceChildren();
    warn.hidden = !(payable > 0 && freed > 0);
    if (warn.hidden) return;
    warn.appendChild(el('b', '', 'مبلغ جدید از مبلغ پرداخت‌شده کمتر است.'));
    warn.appendChild(el('small', '', money(freed) + ' آزاد می‌شود و خودکار به قدیمی‌ترین فاکتور بدهکار همین پروژه می‌رود؛ اگر فاکتور بدهکاری نبود، اعتبار آزاد مشتری می‌شود.'));
  }
  function renderInvoiceCredit() {
    var box = byId('stFinInvoiceCredit');
    if (!box) return;
    box.replaceChildren();
    var isNew = !invAttr('invoiceId'), familyId = invAttr('familyId');
    box.hidden = !(isNew && familyId);
    if (box.hidden) return;
    var head = el('div', 'invoice-v2-section-heading');
    head.appendChild(el('span', 'invoice-v2-step', '۰۴'));
    var hd = el('div'); hd.appendChild(el('strong', '', 'اعتبار قابل استفاده')); hd.appendChild(el('small', '', 'بیعانه، پیش‌پرداخت پروژه و اضافه‌پرداخت‌های همین مشتری')); head.appendChild(hd);
    box.appendChild(head);
    if (inv.credits === 'error') { box.appendChild(stateBox('st-fin-state-error', 'اعتبار مشتری دریافت نشد. فاکتور بدون استفاده از اعتبار ذخیره می‌شود.')); return; }
    if (inv.credits === null) { box.appendChild(stateBox('st-fin-state-loading', 'در حال دریافت اعتبار مشتری...')); return; }
    if (!inv.credits.length) { box.appendChild(el('div', 'st-fin-empty', 'این مشتری اعتبار آزاد یا پیش‌پرداختی ندارد.')); return; }
    var total = 0;
    inv.credits.forEach(function (c) {
      var key = String(c.paymentId), on = !!inv.picked[key];
      if (on) total += num(c.amount);
      var b = el('button', 'st-fin-credit-row' + (on ? ' is-on' : ''));
      b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.appendChild(el('span', 'st-fin-check'));
      var t = el('span', 'st-fin-opt-text');
      t.appendChild(el('b', '', c.title || 'اعتبار'));
      t.appendChild(el('small', '', [fa(c.date || ''), c.isSuggested ? 'وصل به همین پروژه' : ''].filter(Boolean).join(' · ')));
      b.appendChild(t);
      b.appendChild(el('strong', '', fmt(num(c.amount))));
      b.addEventListener('click', function () { if (inv.picked[key]) delete inv.picked[key]; else inv.picked[key] = true; renderInvoiceCredit(); });
      box.appendChild(b);
    });
    var payable = invoicePayable(), sum = el('div', 'st-fin-sum');
    sum.appendChild(el('span', '', 'مبلغ نهایی ' + fmt(payable) + ' − اعتبار ' + fmt(Math.min(total, payable))));
    sum.appendChild(el('b', payable - total > 0 ? 'st-fin-debt' : 'st-fin-ok', 'مانده فاکتور: ' + money(Math.max(0, payable - total))));
    box.appendChild(sum);
  }
  function loadInvoiceExtras() {
    var seq = ++inv.seq, invoiceId = invAttr('invoiceId'), familyId = invAttr('familyId'), projectId = invAttr('projectId');
    inv.status = null; inv.credits = null; inv.picked = {};
    renderInvoiceStatus(); renderInvoiceCredit();
    if (invoiceId) {
      get(API.invoiceStatus, { invoiceId: invoiceId }).then(function (d) { if (seq === inv.seq) { inv.status = d || {}; renderInvoiceStatus(); } })
        .catch(function () { if (seq === inv.seq) { inv.status = 'error'; renderInvoiceStatus(); } });
    } else if (familyId) {
      get(API.availableCredit, { familyId: familyId, projectId: projectId }).then(function (d) {
        if (seq !== inv.seq) return;
        inv.credits = Array.isArray(d) ? d : [];
        inv.credits.forEach(function (c) { if (c.isSuggested) inv.picked[String(c.paymentId)] = true; });
        renderInvoiceCredit();
      }).catch(function () { if (seq === inv.seq) { inv.credits = 'error'; renderInvoiceCredit(); } });
    }
  }
  /** Extra field for /Invoice/Create: [{ paymentId, amount }]. Empty when nothing is picked. */
  function getInvoiceCredits() {
    if (!Array.isArray(inv.credits) || invAttr('invoiceId')) return [];
    return inv.credits.filter(function (c) { return inv.picked[String(c.paymentId)]; })
      .map(function (c) { return { paymentId: c.paymentId, amount: num(c.amount) }; });
  }

  // ── project edit «مالی» summary ────────────────────────────────────────
  var proj = { seq: 0 };
  function loadProjectSummary(projectId, familyId, familyTitle) {
    var box = byId('stFinProjectSummary');
    if (!box) return Promise.resolve();
    var seq = ++proj.seq;
    box.hidden = false; box.replaceChildren(stateBox('st-fin-state-loading', 'در حال دریافت وضعیت مالی پروژه...'));
    if (!id(projectId)) { box.hidden = true; return Promise.resolve(); }
    return get(API.projectSummary, { projectId: projectId }).then(function (s) {
      if (seq !== proj.seq) return;
      s = s || {};
      box.replaceChildren();
      var grid = el('div', 'st-fin-kpis st-fin-kpis-5');
      [['جمع فاکتورها', num(s.invoicesTotal), ''], ['تخفیف', num(s.discount), ''], ['قابل پرداخت', num(s.payable), ''], ['پرداخت‌شده', num(s.paid), 'ok'],
        [num(s.balance) < 0 ? 'پیش‌پرداخت این پروژه' : 'مانده این پروژه', Math.abs(num(s.balance)), num(s.balance) > 0 ? 'debt' : (num(s.balance) < 0 ? 'credit' : 'ok')]].forEach(function (k) {
        var c = el('div', 'st-fin-kpi' + (k[2] ? ' st-fin-kpi-' + k[2] : '')); c.appendChild(el('small', '', k[0])); c.appendChild(el('strong', '', money(k[1]))); grid.appendChild(c);
      });
      box.appendChild(grid);
      var credit = num(s.freeCredit);
      var bar = el('div', 'st-fin-creditbox');
      var t = el('div');
      t.appendChild(el('b', '', credit > 0 ? 'مشتری ' + money(credit) + ' اعتبار آزاد دارد' : 'مشتری اعتبار آزاد ندارد'));
      t.appendChild(el('small', '', 'کل بدهی مشتری: ' + (num(s.customerDebt) > 0 ? money(num(s.customerDebt)) : 'بدون بدهی')));
      bar.appendChild(t);
      var actions = el('div', 'st-fin-actions');
      if (credit > 0 && num(s.balance) > 0) {
        var use = el('button', 'st-fin-btn st-fin-btn-primary', 'استفاده برای این پروژه'); use.type = 'button';
        use.addEventListener('click', function () {
          setBusy(use, true);
          post(API.applyCredit, { familyId: id(familyId), projectId: id(projectId), invoiceId: null, amount: Math.min(credit, num(s.balance)) }).then(function (res) {
            setBusy(use, false);
            if (res.success) { toast('success', res.message || 'اعتبار برای این پروژه استفاده شد.'); changed({ projectId: id(projectId) }); }
            else if (typeof w.ShowError === 'function') w.ShowError(res.message || 'انجام نشد.');
          }).catch(function () { setBusy(use, false); });
        });
        actions.appendChild(use);
      }
      var open = el('button', 'st-fin-btn', 'وضعیت مالی مشتری'); open.type = 'button';
      open.addEventListener('click', function () { openCustomer(familyId, familyTitle); });
      actions.appendChild(open);
      bar.appendChild(actions);
      box.appendChild(bar);
    }).catch(function () {
      if (seq !== proj.seq) return;
      box.replaceChildren(stateBox('st-fin-state-error', 'وضعیت مالی این پروژه دریافت نشد.'));
    });
  }

  // ── customer finance modal (+ refund) ──────────────────────────────────
  var cust = { seq: 0, familyId: null, data: null };
  function openCustomer(familyId, title) {
    var m = byId('stFinCustomerModal');
    if (!m || !id(familyId)) return;
    cust.familyId = id(familyId);
    byId('stFinCustomerTitle').textContent = 'وضعیت مالی مشتری' + (title ? ' · ' + title : '');
    byId('stFinRefundForm').hidden = true;
    $(m).modal('show');
    loadCustomer();
  }
  function loadCustomer() {
    var seq = ++cust.seq, body = byId('stFinCustomerBody');
    body.replaceChildren(stateBox('st-fin-state-loading', 'در حال دریافت وضعیت مالی مشتری...'));
    get(API.customer, { familyId: cust.familyId }).then(function (d) {
      if (seq !== cust.seq) return;
      cust.data = d || {};
      renderCustomer();
    }).catch(function () {
      if (seq !== cust.seq) return;
      body.replaceChildren(stateBox('st-fin-state-error', 'وضعیت مالی مشتری دریافت نشد.'));
    });
  }
  function renderCustomer() {
    var d = cust.data, body = byId('stFinCustomerBody');
    body.replaceChildren();
    var grid = el('div', 'st-fin-kpis st-fin-kpis-5');
    [['قابل پرداخت همه‌ی پروژه‌ها', num(d.totalPayable), ''], ['کل پرداختی', num(d.totalPaid), 'ok'], ['بدهی پروژه‌ها', num(d.projectsDebt), 'debt'],
      ['پیش‌پرداخت + اعتبار آزاد', num(d.prepaymentAndCredit), 'credit'], ['خالص وضعیت مشتری', num(d.net), num(d.net) > 0 ? 'debt' : (num(d.net) < 0 ? 'credit' : 'ok')]].forEach(function (k) {
      var c = el('div', 'st-fin-kpi' + (k[2] ? ' st-fin-kpi-' + k[2] : '')); c.appendChild(el('small', '', k[0]));
      c.appendChild(el('strong', '', k[0] === 'خالص وضعیت مشتری' ? (k[1] > 0 ? money(k[1]) + ' بدهکار' : (k[1] < 0 ? money(-k[1]) + ' بستانکار' : 'تسویه')) : money(k[1])));
      grid.appendChild(c);
    });
    body.appendChild(grid);
    var refundBtn = byId('stFinRefundOpen');
    if (refundBtn) refundBtn.disabled = !(num(d.freeCredit) > 0);

    body.appendChild(el('h3', 'st-fin-h3', 'وضعیت هر پروژه'));
    var t1 = table(['پروژه', 'قابل پرداخت', 'پرداخت‌شده', 'مانده', 'وضعیت']);
    (Array.isArray(d.projects) ? d.projects : []).forEach(function (p) {
      var b = num(p.balance), tr = el('tr');
      tr.appendChild(el('td', '', '#' + fa(p.code || p.id) + (p.title ? ' · ' + p.title : '')));
      tr.appendChild(el('td', '', fmt(num(p.payable)))); tr.appendChild(el('td', '', fmt(num(p.paid))));
      tr.appendChild(el('td', 'st-fin-' + balanceTone(b), b < 0 ? '−' + fmt(-b) : fmt(b)));
      var td = el('td'); td.appendChild(chip(b > 0 ? (num(p.paid) > 0 ? 'پرداخت ناقص' : 'بدهکار') : (b < 0 ? 'پیش‌پرداخت' : 'تسویه'), b > 0 ? (num(p.paid) > 0 ? 'part' : 'debt') : (b < 0 ? 'credit' : 'ok')));
      tr.appendChild(td); t1.tb.appendChild(tr);
    });
    var cr = el('tr', 'st-fin-tr-soft'), crTd = el('td'); crTd.colSpan = 3; crTd.appendChild(el('b', '', 'اعتبار آزاد مشتری')); crTd.appendChild(el('small', 'st-fin-sub', 'به هیچ پروژه‌ای وصل نیست'));
    cr.appendChild(crTd); cr.appendChild(el('td', 'st-fin-credit', fmt(num(d.freeCredit)))); var crS = el('td'); crS.appendChild(chip('قابل استفاده یا برگشت', 'credit')); cr.appendChild(crS); t1.tb.appendChild(cr);
    body.appendChild(t1.wrap);

    body.appendChild(el('h3', 'st-fin-h3', 'دفتر حساب مشتری'));
    var t2 = table(['تاریخ', 'شرح', 'بابت', 'بدهکار', 'بستانکار', 'مانده']);
    var ledger = Array.isArray(d.ledger) ? d.ledger : [];
    if (!ledger.length) { var er = el('tr'), etd = el('td', 'st-fin-empty', 'سندی ثبت نشده.'); etd.colSpan = 6; er.appendChild(etd); t2.tb.appendChild(er); }
    ledger.forEach(function (r) {
      var tr = el('tr', r.isVoided ? 'is-void' : ''), b = num(r.balance);
      tr.appendChild(el('td', '', fa(r.date || ''))); tr.appendChild(el('td', '', (r.title || '') + (r.isVoided ? ' (باطل‌شده)' : ''))); tr.appendChild(el('td', '', r.target || ''));
      tr.appendChild(el('td', '', num(r.debit) ? fmt(num(r.debit)) : '')); tr.appendChild(el('td', '', num(r.credit) ? fmt(num(r.credit)) : ''));
      tr.appendChild(el('td', 'st-fin-' + balanceTone(b), r.isVoided ? 'بدون اثر' : (b > 0 ? fmt(b) + ' بد' : (b < 0 ? fmt(-b) + ' بس' : '۰'))));
      t2.tb.appendChild(tr);
    });
    body.appendChild(t2.wrap);
  }
  function table(heads) {
    var wrap = el('div', 'st-fin-table-wrap'), t = el('table', 'st-fin-table'), th = el('thead'), tr = el('tr'), tb = el('tbody');
    heads.forEach(function (h) { tr.appendChild(el('th', '', h)); });
    th.appendChild(tr); t.appendChild(th); t.appendChild(tb); wrap.appendChild(t);
    return { wrap: wrap, tb: tb };
  }
  function openRefund() {
    var f = byId('stFinRefundForm');
    if (!f || !cust.data) return;
    var credit = num(cust.data.freeCredit);
    byId('stFinRefundMax').textContent = 'حداکثر ' + money(credit);
    byId('stFinRefundAmount').value = '';
    byId('stFinRefundReason').value = '';
    if (typeof w.toJalaliDate === 'function') byId('stFinRefundDate').value = w.toJalaliDate(new Date());
    byId('stFinRefundTime').value = new Date().toTimeString().slice(0, 5);
    var src = byId('pay_Cash_A_Bank'), dst = byId('stFinRefundCash');
    dst.replaceChildren();
    if (src) Array.prototype.forEach.call(src.options, function (o) { dst.appendChild(new Option(o.text, o.value)); });
    f.hidden = false;
    byId('stFinRefundAmount').focus();
  }
  function submitRefund(btn) {
    var credit = cust.data ? num(cust.data.freeCredit) : 0;
    var amount = num(byId('stFinRefundAmount').value), reason = byId('stFinRefundReason').value.trim();
    var date = byId('stFinRefundDate').value, time = byId('stFinRefundTime').value, cashBankId = byId('stFinRefundCash').value;
    if (typeof w.convertPersianToEnglishNumbers === 'function') { date = w.convertPersianToEnglishNumbers(date); time = w.convertPersianToEnglishNumbers(time); }
    if (!(amount > 0)) { toast('warning', 'مبلغ برگشتی را وارد کنید.'); return; }
    if (amount > credit) { toast('warning', 'مبلغ برگشتی نمی‌تواند از اعتبار آزاد (' + money(credit) + ') بیشتر باشد.'); return; }
    if (!date || !time) { toast('warning', 'تاریخ و ساعت را مشخص کنید.'); return; }
    if (!cashBankId) { toast('warning', 'صندوق / بانک مبدأ را مشخص کنید.'); return; }
    if (!reason) { toast('warning', 'دلیل برگشت وجه الزامی است.'); return; }
    setBusy(btn, true);
    post(API.refund, { familyId: cust.familyId, amount: amount, date: date, time: time, cashBankId: cashBankId, reason: reason }).then(function (res) {
      setBusy(btn, false);
      if (res.success) { toast('success', res.message || 'برگشت وجه ثبت شد.'); byId('stFinRefundForm').hidden = true; changed({ familyId: cust.familyId }); loadCustomer(); }
      else if (typeof w.ShowError === 'function') w.ShowError(res.message || 'ثبت برگشت وجه انجام نشد.');
    }).catch(function () { setBusy(btn, false); });
  }

  // ── void instead of delete ─────────────────────────────────────────────
  function voidPayment(paymentId, onDone) {
    if (!id(paymentId) || !w.Swal) return;
    w.Swal.fire({
      title: 'ابطال پرداخت', input: 'text', inputLabel: 'دلیل ابطال (الزامی)', inputPlaceholder: 'مثلاً ثبت تکراری',
      showCancelButton: true, confirmButtonText: 'ابطال پرداخت', cancelButtonText: 'انصراف',
      inputValidator: function (v) { return (v || '').trim() ? undefined : 'دلیل ابطال را بنویسید.'; }
    }).then(function (r) {
      if (!r.isConfirmed) return;
      post(API.voidPay, { id: id(paymentId), reason: String(r.value).trim() }).then(function (res) {
        if (res.success) { toast('success', res.message || 'پرداخت باطل شد.'); changed({ paymentId: id(paymentId) }); if (typeof onDone === 'function') onDone(); }
        else if (typeof w.ShowError === 'function') w.ShowError(res.message || 'ابطال انجام نشد.');
      });
    });
  }

  // ── wiring ─────────────────────────────────────────────────────────────
  function init() {
    var payModal = byId('m_SetPaidPrice');
    if (payModal) {
      $(payModal).on('show.bs.modal', function () { pay.open = true; pay.touched = false; setTimeout(loadPayContext, 0); });
      $(payModal).on('hidden.bs.modal', function () { pay.open = false; pay.seq++; });
      $(document).on('input', '#pay_PaidPrice, #pay_PaidPriceOnline', function (e) { if (e.originalEvent && e.originalEvent.isTrusted) pay.touched = true; if (pay.open) renderBabat(); });
      $(document).on('change', '#pay_PaidPrice, #pay_PaidPriceOnline, #payInPerson, #payOnline', function () { if (pay.open) renderBabat(); });
    }
    var invModal = byId('kt_modal_add_factor');
    if (invModal) {
      $(invModal).on('shown.bs.modal', function () { setTimeout(loadInvoiceExtras, 0); });
      $(invModal).on('hidden.bs.modal', function () { inv.seq++; });
      ['payableAmount', 'payableAmountWithTax'].forEach(function (pid) {
        var n = byId(pid);
        if (n && w.MutationObserver) new MutationObserver(function () { checkDecrease(); if (Array.isArray(inv.credits) && inv.credits.length) renderInvoiceCredit(); })
          .observe(n, { childList: true, characterData: true, subtree: true });
      });
    }
    var refundOpen = byId('stFinRefundOpen'), refundSave = byId('stFinRefundSave'), refundCancel = byId('stFinRefundCancel');
    if (refundOpen) refundOpen.addEventListener('click', openRefund);
    if (refundSave) refundSave.addEventListener('click', function () { submitRefund(refundSave); });
    if (refundCancel) refundCancel.addEventListener('click', function () { byId('stFinRefundForm').hidden = true; });
    var payFromCustomer = byId('stFinCustomerPay');
    if (payFromCustomer) payFromCustomer.addEventListener('click', function () {
      if (!cust.familyId || typeof w.showModalBeiane !== 'function') return;
      $('#stFinCustomerModal').modal('hide');
      w.showModalBeiane(cust.familyId, 0, 0, 0, byId('stFinCustomerTitle').textContent.replace('وضعیت مالی مشتری · ', 'دریافت وجه از '));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  w.StudioFinanceV3 = Object.freeze({
    validatePayment: validatePayment,
    getAllocation: getAllocation,
    getInvoiceCredits: getInvoiceCredits,
    loadProjectSummary: loadProjectSummary,
    openCustomer: openCustomer,
    voidPayment: voidPayment,
    format: { money: money, number: fmt }
  });
})(window, window.jQuery);
