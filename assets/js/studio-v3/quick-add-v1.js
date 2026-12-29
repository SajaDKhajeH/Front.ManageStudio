/* Quick-add («ثبت سریع»): a small window that adds a Basic Data item without leaving the form.
 *
 *   StudioQuickAdd.canAdd()               → Promise<boolean>: may this person open «اطلاعات پایه»? (the API checks it again)
 *   StudioQuickAdd.open(type, options)    → Promise<{ id, title, type } | null>: null when the window is closed without saving.
 *                                           options: { locationId } for a hall, { tagGroupType: 1 project | 2 customer } for a tag.
 *                                           The result of a hall also has parentId; that of a tag has group and tagGroupType.
 *   StudioQuickAdd.decorate(root)         → adds the button to every <select data-quick-add="type"> inside root that has none yet;
 *                                           data-quick-add-parent = id of the location list a hall list depends on
 *   StudioQuickAdd.button(type, options)  → the same button for a place that is not a list; the page listens to the event below
 *
 * After each save `document` gets the event 'studio:quick-add' (detail = the same object), so pages can refresh lists they keep.
 */
(function (w, d) {
  'use strict';
  if (w.StudioQuickAdd) return;

  var TYPES = {
    discoveryMethod: { category: 10, label: 'نحوه آشنایی', example: 'مثلاً معرفی دوستان' },
    payType: { category: 20, label: 'طریقه پرداخت', example: 'مثلاً کارت به کارت' },
    clipType: { category: 30, label: 'نوع کلیپ', example: 'مثلاً تیزر کوتاه' },
    hospital: { category: 40, label: 'بیمارستان محل تولد', example: 'نام بیمارستان' },
    expenseType: { category: 50, label: 'نوع هزینه', example: 'مثلاً اجاره' },
    location: { category: 60, label: 'لوکیشن', example: 'مثلاً شعبه مرکزی' },
    hall: { category: 65, label: 'سالن', example: 'مثلاً سالن کودک', note: 'روزها و ساعت‌های کاری سالن را بعداً در «اطلاعات پایه» تنظیم کنید.' },
    fundBank: { category: 70, label: 'صندوق / بانک', example: 'مثلاً صندوق نقدی' },
    projectType: { category: 80, label: 'نوع پروژه', example: 'مثلاً عکاسی بارداری', note: 'قوانین و متن پیامک‌های این نوع را بعداً در «اطلاعات پایه» کامل کنید.' },
    productGroup: { category: 85, label: 'گروه محصول', example: 'مثلاً شاسی و قاب' },
    equipment: { category: 90, label: 'تجهیزات پروژه', example: 'مثلاً پک نور' },
    cancelReason: { category: 100, label: 'علت لغو نوبت', example: 'مثلاً بیماری کودک' },
    failedReason: { category: 110, label: 'علت عدم موفقیت پروژه', example: 'مثلاً انصراف مشتری', note: 'متن پیامک این علت را بعداً در «اطلاعات پایه» تنظیم کنید.' },
    albumSize: { category: 150, label: 'سایز آلبوم', example: 'مثلاً ۳۰×۳۰' },
    albumType: { category: 160, label: 'نوع آلبوم', example: 'مثلاً لاکچری' },
    trackType: { category: 170, label: 'نوع پیگیری', example: 'مثلاً یادآوری تولد' },
    trackFailureReason: { category: 180, label: 'علت عدم موفقیت پیگیری', example: 'مثلاً پاسخ نداد' },
    bookingMethod: { category: 190, label: 'طریقه نوبت‌گیری', example: 'مثلاً اینستاگرام' },
    tag: { label: 'تگ', example: 'مثلاً مشتری وفادار' }
  };
  var NEW = 'new'; // value of the «… جدید» choice in a parent list
  var GENERIC_ERROR = 'ثبت انجام نشد. اتصال را بررسی و دوباره تلاش کنید.';
  var allowed = null, current = null;

  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ── access ─────────────────────────────────────────────────────────────
  // The menu the API granted is the page permission; an admin is always given every page.
  function canAdd() {
    if (!allowed) allowed = new Promise(function (resolve) {
      function answer() { resolve(!!(w.MahyaGrantedMenuKeys && w.MahyaGrantedMenuKeys.has('basicdata'))); }
      if (w.MahyaMenuAccessReady) answer();
      else d.addEventListener('mahya-menu-access-ready', answer, { once: true });
    });
    return allowed;
  }

  // ── API ────────────────────────────────────────────────────────────────
  function post(route, body) {
    return w.ajaxAuthCall('POST', route, body).then(function (res) {
      if (!res || !res.success) throw new Error((res && res.message) || GENERIC_ERROR);
      return res.data;
    }, function (err) {
      throw new Error((typeof w.getApiErrorMessage === 'function' && w.getApiErrorMessage(err)) || GENERIC_ERROR);
    });
  }
  function lookup(route) {
    return w.ajaxGet(route).then(function (items) { return Array.isArray(items) ? items : []; });
  }
  function createItem(category, title, extra) {
    return post('/BasicData/Create', Object.assign({
      title: title, categoryId: category, active: true, priority: 0, color: null, customerAgreement: false, appendLast: true
    }, extra || {}));
  }
  function announce(detail) {
    d.dispatchEvent(new CustomEvent('studio:quick-add', { detail: detail }));
    return detail;
  }
  // <input type=color> needs a plain hex value; the theme's primary colour is the starting point.
  function startColor() {
    var v = getComputedStyle(d.documentElement).getPropertyValue('--st-primary-fill').trim();
    return /^#[0-9a-f]{6}$/i.test(v) ? v : '';
  }

  // ── window ─────────────────────────────────────────────────────────────
  function field(id, text, control, optional) {
    var box = el('div', 'st-quick-field'), label = el('label', '', text);
    control.id = id; label.htmlFor = id;
    if (optional) label.append(' ', el('small', '', '(اختیاری)'));
    box.append(label, control);
    return box;
  }
  function textInput(max, placeholder) {
    var i = el('input', 'form-control');
    i.type = 'text'; i.maxLength = max; i.autocomplete = 'off'; i.placeholder = placeholder || '';
    return i;
  }
  /* A required parent list (location of a hall, group of a tag) that can also create the parent. */
  function parentPicker(id, text, newText, max) {
    var select = el('select', 'form-select'), input = textInput(max, newText), box = field(id, text, select);
    input.setAttribute('aria-label', newText);
    input.hidden = true;
    select.disabled = true;
    select.add(new Option('در حال دریافت…', ''));
    box.append(input);
    function sync(focus) { input.hidden = select.value !== NEW; if (focus && !input.hidden) input.focus(); }
    select.addEventListener('change', function () { sync(true); });
    return {
      box: box, input: input, select: select,
      fill: function (items, selected) {
        select.replaceChildren();
        if (items.length > 1) select.add(new Option('انتخاب کنید', ''));
        items.forEach(function (x) { select.add(new Option(x.title, x.id)); });
        select.add(new Option('+ ' + newText, NEW));
        if (selected && items.some(function (x) { return String(x.id) === String(selected); })) select.value = String(selected);
        select.disabled = false;
        sync(false);
      },
      // The parent was saved: a second try after a failure must not create it again.
      keep: function (item) { var o = new Option(item.title, item.id); select.insertBefore(o, select.lastChild); select.value = String(item.id); input.value = ''; sync(false); }
    };
  }

  function invalid(message, control) { var e = new Error(message); e.control = control; return e; }

  /* Fields and save of a type with more than a title: { nodes, load(), save(title) → Promise<{ id, … }> } */
  function hallForm(options) {
    var location = parentPicker('stQuickLocation', 'لوکیشن', 'لوکیشن جدید', 100);
    var color = el('input', 'form-control'), type = el('select', 'form-select');
    color.type = 'color'; color.value = startColor();
    type.add(new Option('ندارد', ''));
    return {
      nodes: [location.box, field('stQuickColor', 'رنگ در تقویم', color), field('stQuickProjectType', 'نوع پروژه پیش‌فرض', type, true)],
      load: function () {
        return Promise.all([lookup('/BasicData/Locations'), lookup('/BasicData/ProjectTypes')]).then(function (r) {
          location.fill(r[0], options.locationId);
          r[1].forEach(function (x) { type.add(new Option(x.title, x.id)); });
        });
      },
      save: function (title) {
        return resolveParent(location, 'لوکیشن سالن را انتخاب کنید.', function (name) { return createItem(TYPES.location.category, name); }, 'location').then(function (parentId) {
          return createItem(TYPES.hall.category, title, { parentId: parentId, color: color.value, defaultProjectTypeId: type.value ? Number(type.value) : null })
            .then(function (id) { return { id: id, parentId: parentId }; });
        });
      }
    };
  }
  function tagForm(options) {
    var group = parentPicker('stQuickTagGroup', 'گروه تگ', 'گروه جدید', 100), kind = Number(options.tagGroupType) || 2, color = startColor(), groups = [];
    return {
      nodes: [group.box],
      load: function () {
        return lookup('/TagGroup/GetAll').then(function (items) {
          groups = items.filter(function (x) { return x.tagGroupType === kind; });
          group.fill(groups);
        });
      },
      save: function (title) {
        return resolveParent(group, 'گروه تگ را انتخاب کنید.', function (name) {
          return post('/TagGroup/Create', { title: name, color: color, priority: 0, tagGroupType: kind })
            .then(function (id) { groups.push({ id: id, title: name, color: color }); return id; });
        }, 'tagGroup').then(function (groupId) {
          return post('/Tag/Create', { title: title, priority: 0, groupId: groupId }).then(function (id) {
            return { id: id, tagGroupType: kind, group: groups.filter(function (g) { return g.id === groupId; })[0] };
          });
        });
      }
    };
  }
  function resolveParent(picker, message, create, type) {
    if (picker.select.value !== NEW) {
      var id = Number(picker.select.value);
      return id ? Promise.resolve(id) : Promise.reject(invalid(message, picker.select));
    }
    var name = picker.input.value.trim();
    if (!name) return Promise.reject(invalid(message, picker.input));
    return create(name).then(function (newId) {
      picker.keep({ id: newId, title: name });
      announce({ id: newId, title: name, type: type });
      return newId;
    });
  }

  function open(type, options) {
    var spec = TYPES[type];
    if (!spec || current) return Promise.resolve(null);
    var extra = type === 'hall' ? hallForm(options || {}) : type === 'tag' ? tagForm(options || {}) : null;

    return new Promise(function (resolve) {
      var dialog = el('dialog', 'st-quick'), form = el('form'), head = el('h2', '', 'ثبت سریع ' + spec.label);
      var title = textInput(100, spec.example), error = el('p', 'st-quick-error'), foot = el('div', 'st-quick-foot');
      var save = el('button', 'st-quick-btn is-primary', 'ثبت و انتخاب'), cancel = el('button', 'st-quick-btn', 'انصراف');
      var busy = false, result = null;

      dialog.dir = 'rtl';
      head.id = 'stQuickTitle'; dialog.setAttribute('aria-labelledby', head.id);
      form.noValidate = true;
      error.setAttribute('role', 'alert'); error.hidden = true;
      save.type = 'submit'; cancel.type = 'button';
      foot.append(save, cancel);
      form.append(head, field('stQuickName', 'عنوان', title));
      if (extra) form.append.apply(form, extra.nodes);
      if (spec.note) form.append(el('p', 'st-quick-note', spec.note));
      form.append(error, foot);
      dialog.append(form);

      function fail(message, control) { error.textContent = message; error.hidden = false; if (control) control.focus(); }
      function setBusy(on) { busy = on; save.disabled = cancel.disabled = on; save.textContent = on ? 'در حال ثبت…' : 'ثبت و انتخاب'; }

      cancel.addEventListener('click', function () { dialog.close(); });
      // Escape while saving would hide a save that still goes through.
      dialog.addEventListener('cancel', function (e) { if (busy) e.preventDefault(); });
      // Pages close their own layer on Escape or on an outside click: these belong to this window alone.
      ['keydown', 'mousedown', 'click'].forEach(function (name) { dialog.addEventListener(name, function (e) { e.stopPropagation(); }); });
      dialog.addEventListener('close', function () { current = null; dialog.remove(); resolve(result); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy) return;
        error.hidden = true;
        var name = title.value.trim();
        if (!name) { fail('عنوان را وارد کنید.', title); return; }
        setBusy(true);
        (extra ? extra.save(name) : createItem(spec.category, name).then(function (id) { return { id: id }; })).then(function (saved) {
          result = Object.assign({ title: name, type: type }, saved);
          announce(result);
          dialog.close();
        }, function (err) {
          setBusy(false);
          fail(err.message || GENERIC_ERROR, err.control);
        });
      });

      current = dialog;
      d.body.append(dialog);
      dialog.showModal();
      title.focus();
      if (extra) {
        save.disabled = true;
        extra.load().then(function () { save.disabled = false; }, function () { fail('فهرست‌ها دریافت نشد. پنجره را ببندید و دوباره باز کنید.'); });
      }
    });
  }

  // ── the button beside a list ───────────────────────────────────────────
  function addOption(select, item) {
    if (!Array.from(select.options).some(function (o) { return o.value === String(item.id); })) select.add(new Option(item.title, item.id));
  }
  function change(select, value) {
    if (select.multiple) Array.from(select.options).forEach(function (o) { if (o.value === String(value)) o.selected = true; });
    else select.value = String(value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function button(type, options, after) {
    var b = el('button', 'st-quick-open'), icon = el('span', 'st-i st-i-plus');
    b.type = 'button';
    icon.setAttribute('aria-hidden', 'true');
    b.append(icon, 'ثبت سریع');
    b.setAttribute('aria-label', 'ثبت سریع ' + TYPES[type].label);
    b.addEventListener('click', function (e) {
      e.preventDefault(); // inside a <label> the click must not reach the list
      open(type, typeof options === 'function' ? options() : options).then(function (item) {
        if (item && after) after(item);
        b.focus();
      });
    });
    return b;
  }
  function decorateOne(select) {
    var type = select.dataset.quickAdd;
    if (!TYPES[type] || select.dataset.quickAddReady) return;
    select.dataset.quickAddReady = '1';
    var parent = select.dataset.quickAddParent && d.getElementById(select.dataset.quickAddParent);
    select.parentElement.classList.add('st-quick-host');
    select.parentElement.append(button(type, function () { return { locationId: parent && parent.value }; }, function (item) {
      // A hall made for another location: move the form to that location first, which refills this list.
      if (parent && item.parentId && parent.value !== String(item.parentId)) change(parent, item.parentId);
      addOption(select, item);
      change(select, item.id);
    }));
  }
  function decorate(root) {
    return canAdd().then(function (ok) {
      if (ok) (root || d).querySelectorAll('select[data-quick-add]').forEach(decorateOne);
    });
  }
  // The same list on other open forms gets the item too; a list of halls belongs to one location, so its page decides.
  d.addEventListener('studio:quick-add', function (e) {
    if (e.detail.type === 'hall') return;
    d.querySelectorAll('select[data-quick-add="' + e.detail.type + '"]').forEach(function (s) { addOption(s, e.detail); });
  });

  w.StudioQuickAdd = { open: open, canAdd: canAdd, decorate: decorate, button: button };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { decorate(); });
  else decorate();
  // «برچسب‌های مشتری» of the customer dialog is not a <select>.
  var tagsHint = d.getElementById('sfTagsHint');
  if (tagsHint) canAdd().then(function (ok) { if (ok) tagsHint.replaceWith(button('tag', { tagGroupType: 2 })); });
})(window, document);
