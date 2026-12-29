/* Iran's official holidays (GET /Holiday/Official, one list for every studio) as a small label on calendar days.
   Display only: it never closes a day. Closing is the hall calendar's job. A failed request only means no labels. */
(function () {
  'use strict';
  if (window.StudioOfficialHolidays) return;

  var titles = new Map(); // 'yyyy/MM/dd' (Latin digits) -> occasion
  var request = null;

  function key(date) {
    return convertPersianToEnglishNumbers(String(date || '')).split('/')
      .map(function (part) { return part.trim().padStart(2, '0'); }).join('/');
  }

  function load() {
    if (request) return request;
    request = new Promise(function (resolve) {
      ajaxGet('/Holiday/Official', function (items) {
        (Array.isArray(items) ? items : []).forEach(function (item) { titles.set(key(item.date), item.title); });
        resolve();
      }, function () {
        request = null; // try again next time
        resolve();
      }).catch(function () { /* handled above */ });
    });
    return request;
  }

  function title(date) { return titles.get(key(date)) || ''; }

  function label(text) {
    var node = document.createElement('span');
    node.className = 'st-official-holiday';
    node.title = 'تعطیل رسمی: ' + text;
    node.textContent = text;
    return node;
  }

  /** The label of a day, or null when it is not an official holiday. */
  function labelFor(date) {
    var text = title(date);
    return text ? label(text) : null;
  }

  window.StudioOfficialHolidays = { load: load, title: title, label: label, labelFor: labelFor };
})();
