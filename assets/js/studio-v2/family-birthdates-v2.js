/* Studio V4 — Quick customer birth dates.
 * Keeps family-selector.js, all IDs and /Family/CreateFamilyWithDetails unchanged.
 * Loaded from MasPage.Master. Note: jQuery/date picker load AFTER this file,
 * therefore always resolve them at picker initialization time, not here.
 */
(function (w) {
  'use strict';
  if (typeof w.openNewFamilyPopup !== 'function' ||
      typeof w.saveNewFamily !== 'function') return;

  var originalOpen = w.openNewFamilyPopup;
  var originalSave = w.saveNewFamily;
  var faToEn = function (value) {
    return String(value || '').trim()
      .replace(/[۰-۹]/g, function (x) { return String(x.charCodeAt(0) - 1776); })
      .replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 1632); });
  };

  function makeCalendarInput(input, label) {
    if (!input) return;
    input.classList.add('datepicker', 'selectedDateWithoutInitialValue',
                        'st2-birthdate-picker');
    input.type = 'text';
    input.placeholder = 'انتخاب تاریخ تولد';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', label);
    input.setAttribute('inputmode', 'none');
    // Put the icon inside the input's wrapper without replacing the input/ID.
    if (!input.parentElement.classList.contains('st2-date-input-wrap')) {
      var wrap = document.createElement('div');
      wrap.className = 'st2-date-input-wrap';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      var icon = document.createElement('i');
      icon.className = 'fa-regular fa-calendar-days st2-date-input-icon';
      icon.setAttribute('aria-hidden', 'true');
      wrap.appendChild(icon);
    }
  }

  function addBirthNextToPhone(form, sid, kind) {
    var isMother = kind === 'mother';
    var idPrefix = isMother ? 'Mother' : 'Father';
    var inputId = 'nf' + idPrefix + 'Birth_' + sid;
    var phone = document.getElementById('nf' + idPrefix + 'Phone_' + sid);
    if (!phone || !form.contains(phone)) return;
    var phoneField = phone.closest('.nf-field');
    if (!phoneField) return;

    var row = phoneField.parentElement;
    if (!row.classList.contains('st2-family-contact-row')) {
      row = document.createElement('div');
      row.className = 'nf-fields-row st2-family-contact-row';
      phoneField.parentNode.insertBefore(row, phoneField);
      row.appendChild(phoneField);
    }

    var birth = document.getElementById(inputId);
    if (!birth) {
      var field = document.createElement('div');
      field.className = 'nf-field st2-new-family-birthdate';
      var label = document.createElement('label');
      label.className = 'new-family-label';
      label.htmlFor = inputId;
      label.textContent = 'تاریخ تولد ' + (isMother ? 'خانم' : 'آقا');
      birth = document.createElement('input');
      birth.id = inputId;
      birth.className = 'new-family-input';
      field.appendChild(label);
      field.appendChild(birth);
      row.appendChild(field);
    } else if (birth.closest('.nf-field')?.parentElement !== row) {
      // Safely relocate a field created by an earlier version of the extension.
      row.appendChild(birth.closest('.nf-field'));
    }
    makeCalendarInput(birth, 'تاریخ تولد ' + (isMother ? 'خانم' : 'آقا'));
  }

  function prepareChildBirthdate(form, sid) {
    var input = document.getElementById('nfChildBirth_' + sid);
    if (!input || !form.contains(input)) return;
    makeCalendarInput(input, 'تاریخ تولد فرزند');
  }

  function setupPicker(input) {
    if (!input || input.dataset.st2DateBound === '1') return true;
    // IMPORTANT: MasPage.Master loads jquery and persian-datepicker later.
    var $ = w.jQuery || w.$;
    if (!$ || !$.fn || typeof $.fn.persianDatepicker !== 'function') return false;
    try {
      $(input).persianDatepicker({
        format: 'YYYY/MM/DD',
        initialValue: false,
        autoClose: true,
        responsive: true,
        calendar: { persian: { locale: 'fa' } }
      });
      input.dataset.st2DateBound = '1';
      return true;
    } catch (error) {
      console.error('[Birthdate V4] calendar initialization failed', error);
      return false;
    }
  }

  function initializeFormCalendars(form) {
    var inputs = form.querySelectorAll('.st2-birthdate-picker');
    inputs.forEach(function (input) {
      if (setupPicker(input)) return;
      // Retry only when the user focuses/clicks; no endless polling.
      if (input.dataset.st2DeferredPicker !== '1') {
        input.dataset.st2DeferredPicker = '1';
        ['pointerdown', 'focusin'].forEach(function (eventName) {
          input.addEventListener(eventName, function () { setupPicker(input); }, { passive: true });
        });
      }
    });
  }

  w.openNewFamilyPopup = function (selectorId, prefillText) {
    var ret = originalOpen.apply(this, arguments);
    var form = document.getElementById('inlineAddFamily_' + selectorId);
    if (form) {
      addBirthNextToPhone(form, selectorId, 'mother');
      addBirthNextToPhone(form, selectorId, 'father');
      prepareChildBirthdate(form, selectorId);
      initializeFormCalendars(form);
    }
    return ret;
  };

  // Original family-selector.js does not put parent dates in the POST payload.
  // Extend only this existing request; no API route, IDs or other payload fields change.
  w.saveNewFamily = function (selectorId) {
    var sid = selectorId || w.activeSelectorId;
    if (!sid) {
      var form = document.querySelector('[id^="inlineAddFamily_"]');
      sid = form ? form.id.slice('inlineAddFamily_'.length) : '';
    }
    var originalAjax = w.ajaxAuthCall;
    if (typeof originalAjax !== 'function' || !sid) {
      return originalSave.apply(this, arguments);
    }
    w.ajaxAuthCall = function (method, route, command) {
      if (String(method).toUpperCase() === 'POST' &&
          route === '/Family/CreateFamilyWithDetails' && command) {
        var mother = document.getElementById('nfMotherBirth_' + sid);
        var father = document.getElementById('nfFatherBirth_' + sid);
        var child  = document.getElementById('nfChildBirth_' + sid);
        if (command.mother && mother) command.mother.birthDate = faToEn(mother.value);
        if (command.father && father) command.father.birthDate = faToEn(father.value);
        if (Array.isArray(command.children) && command.children.length && child) {
          command.children[0].birthDate = faToEn(child.value);
        }
      }
      return originalAjax.apply(this, arguments);
    };
    try { return originalSave.apply(this, arguments); }
    finally { w.ajaxAuthCall = originalAjax; }
  };
})(window);
