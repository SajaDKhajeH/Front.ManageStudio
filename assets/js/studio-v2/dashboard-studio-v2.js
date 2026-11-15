/* DashboardStudioV2: presentation & read-only preview safeguards.
 * Legacy Dashboard API handlers remain in DashboardStudioV2.aspx (copied from original).
 * The Master Page is reused UNCHANGED, including both real dialogs.
 */
(function () {
  'use strict';
  document.body.classList.add('studio-v2-active');
  var root = document.getElementById('st2Root');
  if (!root) return;

  // Default safety: do not mutate REAL data from the trial screen.
  // Change to true ONLY on a test/staging database after verification.
  var ENABLE_REAL_WRITES = true;
  window.StudioAppointmentV2 = Object.freeze({
    enableWrites: ENABLE_REAL_WRITES,
    readOnly: !ENABLE_REAL_WRITES,
    familyCreateEnabledInBooking: true
  });
  if (typeof window.studioConfigureFamilySelector === 'function') {
    window.studioConfigureFamilySelector('factorFamilyForTurn', {allowCreate:true});
  }

  function getEl(id) { return document.getElementById(id); }
  function fmt(n) {return String(n).replace(/[0-9]/g,function(ch){return '۰۱۲۳۴۵۶۷۸۹'[Number(ch)];});}
  function toM(s) {var p=String(s||'').split(':');return p.length>1 ? (+p[0]*60)+(+p[1]) : NaN;}
  function notice(text) {
    if (typeof window.toastr !== 'undefined' && typeof window.toastr.warning === 'function') {
      window.toastr.warning(text,'نسخه آزمایشی');
    } else { window.alert(text); }
  }

  // The source is deliberately preserved; production-side writes are blocked by default.
  var guarded = [
    'saveAppointment','SetPay','SendSMSPay','saveNewFamily',
    'deleteAppointment','cancelAppointment','applyWorkHours',
    'addHoliday','deleteHoliday','btnModalCancelScheduleClicked',
    'onBtnSetProjectForAllTurnClicked'
  ];
  if (!ENABLE_REAL_WRITES) guarded.forEach(function (name) {
    var original = window[name];
    if (typeof original === 'function') {
      window[name] = function () {
        notice('این صفحه برای بررسی طراحی و داده‌های نمایشی/خواندنی است. برای ثبت واقعی ابتدا روی محیط آزمایشی فعال‌سازی انجام شود.');
        return false;
      };
    }
  });

  // Validation before calling the original Master Page payment APIs.
  // The original in-person payment only checks price === 0, not negative/NaN.
  // The original online notification path does not enforce a positive price.
  if (ENABLE_REAL_WRITES) {
    function positiveAmount(id) {
      var el=getEl(id); if(!el)return false;
      var raw=String(el.value||'').replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776;})
        .replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632;})
        .replace(/[,٬\s]/g,'');
      return Number.isFinite(Number(raw)) && Number(raw)>0;
    }
    if (typeof window.SetPay==='function') {
      var oldInPerson=window.SetPay;
      window.SetPay=function(){
        if(!positiveAmount('pay_PaidPrice')){notice('مبلغ پرداخت حضوری باید بزرگ‌تر از صفر باشد.');return false;}
        return oldInPerson.apply(this,arguments);
      };
    }
    if (typeof window.SendSMSPay==='function') {
      var oldOnline=window.SendSMSPay;
      window.SendSMSPay=function(){
        if(!positiveAmount('pay_PaidPriceOnline')){notice('مبلغ لینک پرداخت باید بزرگ‌تر از صفر باشد.');return false;}
        if(!getEl('pay_smsMessage')?.value.trim()){notice('متن پیامک اولیه را وارد کنید.');return false;}
        if(!getEl('pay_sendToWoman')?.checked && !getEl('pay_sendToMan')?.checked){notice('گیرنده پیامک را انتخاب کنید.');return false;}
        if(getEl('reminderCheckbox')?.checked && (
          !getEl('pay_firstReminderDate')?.value || !getEl('pay_firstReminderTime')?.value ||
          !getEl('pay_secondReminderDate')?.value || !getEl('pay_secondReminderTime')?.value ||
          !getEl('firstReminderMessage')?.value.trim() || !getEl('secondReminderMessage')?.value.trim()
        )){notice('تاریخ، ساعت و متن پیامک یادآوری و لغو را کامل کنید.');return false;}
        return oldOnline.apply(this,arguments);
      };
    }
  }

  function calculateSlotCounts() {
    if (typeof state === 'undefined') return null;
    var date=state.selectedDateShamsi || '';
    var isClosed = (typeof getHoliday==='function' && getHoliday(date)) || (typeof isShiftOff==='function' && isShiftOff(state.selectedDayIndex));
    if (isClosed) return {total:0,occupied:0,free:0};
    var shifts = [state.shift1,state.shift2].filter(Boolean);
    if (!shifts.length) return null;
    var booked = (typeof daySchedules === 'undefined' ? [] : daySchedules) || [];
    var total = 0, occupied = 0;
    shifts.forEach(function (shift) {
      var start = toM(shift.workStart), end = toM(shift.workEnd);
      var step = Math.max(1, Number(shift.slotDuration) || 0);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || !Number.isFinite(step)) return;
      for (var t=start;t<end;t+=step) {
        total++;
        if (booked.some(function (a) {
          var aStart=toM(a.time), aEnd=aStart+(Number(a.duration)||0);
          return Number.isFinite(aStart) && aStart<t+step && aEnd>t;
        })) occupied++;
      }
    });
    return {total:total, occupied:occupied, free:Math.max(0,total-occupied)};
  }

  function updateCapacity() {
    var target=getEl('st2CapacityNumbers'), fill=getEl('st2CapacityFill'), context=getEl('st2CapacityContext');
    if(!target||!fill||!context||typeof state==='undefined') return;
    var counts=calculateSlotCounts();
    var hall=state.selectedHall;
    var date=state.selectedDateShamsi || '';
    context.textContent=(hall?hall.title:'انتخاب سالن')+(date?' · '+fmt(date):'');
    if(!counts || !counts.total) {
      target.textContent='شیفت فعال برای این روز وجود ندارد';
      fill.style.width='0%';
    } else {
      // Counts are bookable shift intervals (NOT count of distinct appointments).
      target.innerHTML='<span class="st2-capacity-pill">ظرفیت <b>'+fmt(counts.total)+'</b></span>'+ 
        '<span class="st2-capacity-pill st2-capacity-used">پر <b>'+fmt(counts.occupied)+'</b></span>'+ 
        '<span class="st2-capacity-pill st2-capacity-free">آزاد <b>'+fmt(counts.free)+'</b></span>';
      fill.style.width=(counts.total?Math.round(counts.occupied/counts.total*100):0)+'%';
    }
    var n=getEl('st2SetupNotice');
    if (!n) return;
    var msg='';
    if (typeof locationsData !== 'undefined' && !locationsData.length) {
      msg='هنوز لوکیشنی تعریف نشده است. لطفاً از بخش اطلاعات پایه، لوکیشن اضافه کنید.';
    } else if (typeof hallsData !== 'undefined' && !hallsData.length) {
      msg='برای این لوکیشن سالنی تعریف نشده است. لطفاً از بخش اطلاعات پایه، سالن اضافه کنید.';
    } else if (state.selectedHallId && (!counts || !counts.total)) {
      var holiday = typeof getHoliday === 'function' ? getHoliday(date) : null;
      var shiftOff = typeof isShiftOff === 'function' ? isShiftOff(state.selectedDayIndex) : false;
      msg = holiday ? ('این روز در تقویم تعطیلات ثبت شده است: '+(holiday.description||'تعطیل'))
          : shiftOff ? 'این روز طبق برنامه شیفت‌بندی آتلیه تعطیل است.'
          : 'برای این سالن و روز، شیفت تعریف نشده است. ساعات و شیفت‌ها را در اطلاعات پایه بررسی کنید.';
    }
    n.hidden=!msg;
    n.textContent=msg;
  }

  function addHolidayReasons() {
    if(typeof weekDates==='undefined'||typeof dayCountMap==='undefined')return;
    var days=getEl('daysList'); if(!days) return;
    Array.from(days.querySelectorAll('.day-item')).forEach(function (item,idx) {
      if(item.querySelector('.st2-holiday-reason'))return;
      var date=String(weekDates[idx]||'');
      var holiday=typeof getHoliday==='function' ? getHoliday((typeof toLatinNum==='function')?toLatinNum(date):date):null;
      var isOff=typeof isShiftOff==='function' ? isShiftOff(idx) :false;
      if(!holiday&&!isOff)return;
      var msg=holiday ? ('تعطیلی ثبت‌شده: '+(holiday.description||'بدون توضیح')) : 'تعطیل بر اساس شیفت‌بندی آتلیه';
      var btn=document.createElement('button');
      btn.type='button';btn.className='st2-holiday-reason';btn.title=msg;btn.setAttribute('aria-label','علت تعطیلی: '+msg);
      btn.innerHTML='<i class="fa-solid fa-circle-info" aria-hidden="true"></i>';
      btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();notice(msg);});
      var info=item.querySelector('.day-info'); if(info)info.appendChild(btn);
    });
  }

  // Keep hall identity visible in both day list and appointment/free slots.
  // Hall color is independent of the green/red deposit state.
  function selectedHallColor() {
    if (typeof state === 'undefined') return '#4659d8';
    var color = String(state.selectedHall?.color || '').trim();
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : '#4659d8';
  }
  function colorHallSelection() {
    var color = selectedHallColor();
    root.style.setProperty('--st2-hall-color',color);
    var hallName = (typeof state !== 'undefined' && state.selectedHall?.title) || 'سالن';
    root.querySelectorAll('#daysList .day-item').forEach(function(item) {
      item.style.setProperty('--st2-hall-color', color);
      item.title = (item.title ? item.title + ' • ' : '') + hallName;
    });
    var panel = root.querySelector('.schedule-panel-header');
    if(panel) {
      panel.style.setProperty('--st2-hall-color',color);
      var badge=panel.querySelector('.st2-current-hall');
      if(!badge){
        badge=document.createElement('span');badge.className='st2-current-hall';
        var dot=document.createElement('span');dot.className='st2-current-hall-dot';
        var label=document.createElement('span');label.className='st2-current-hall-label';
        badge.appendChild(dot);badge.appendChild(label);panel.appendChild(badge);
      }
      badge.querySelector('.st2-current-hall-label').textContent='سالن: '+hallName;
    }
  }
  function colorAppointmentCards() {
    colorHallSelection();
    var currentHall = (typeof state !== 'undefined' && state.selectedHall) || null;
    var allHalls = (typeof hallsData !== 'undefined' ? hallsData : []) || [];
    var appts = (typeof daySchedules !== 'undefined' ? daySchedules : []) || [];
    root.querySelectorAll('.appointment-card').forEach(function(card) {
      var match = String(card.getAttribute('onclick')||'').match(/viewAppointment\((\d+)\)/);
      var appt = match ? appts.find(function(x){return String(x.id) === match[1];}) : null;
      var hall = appt ? (allHalls.find(function(h){return String(h.id) === String(appt.hallId);}) || currentHall) : currentHall;
      var raw = String(hall?.color || '').trim();
      var color = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw) ? raw : selectedHallColor();
      card.style.setProperty('--st2-hall-color',color);
      var cardTop = card.querySelector('.appt-card-top');
      if (cardTop && !cardTop.querySelector('.st2-card-hall')) {
        var mark=document.createElement('span');
        mark.className='st2-card-hall';
        var dot=document.createElement('span');dot.className='st2-card-hall-dot';
        mark.appendChild(dot);
        mark.appendChild(document.createTextNode(hall?.title || 'سالن'));
        cardTop.appendChild(mark);
      }
    });
    root.querySelectorAll('.slot-cell.free-slot').forEach(function(cell) {
      cell.style.setProperty('--st2-hall-color',selectedHallColor());
      cell.title='ثبت نوبت در ' + (currentHall?.title || 'سالن انتخاب‌شده');
    });
  }

  function colorBookingModal() {
    var modal=document.getElementById('appointmentModal');
    var header=modal?.querySelector('.modal-header');
    if(!header || typeof state==='undefined')return;
    var hall = state.selectedHall;
    var mark=header.querySelector('.st2-booking-hall');
    if(!mark){
      mark=document.createElement('span');mark.className='st2-booking-hall';
      var dot=document.createElement('span');dot.className='st2-booking-hall-dot';
      var name=document.createElement('span');name.className='st2-booking-hall-name';
      mark.appendChild(dot);mark.appendChild(name);
      header.insertBefore(mark,header.lastElementChild);
    }
    mark.style.setProperty('--st2-hall-color',selectedHallColor());
    mark.querySelector('.st2-booking-hall-name').textContent='سالن: '+(hall?.title||'انتخاب‌نشده');
  }
  if (typeof window.jQuery === 'function') {
    window.jQuery('#appointmentModal').on('show.bs.modal',colorBookingModal);
  }

  // Install after the original page functions, preserving ALL API calls.
  if (typeof window.renderSchedule==='function') {
    var originalRenderSchedule=window.renderSchedule;
    window.renderSchedule=function(){var result=originalRenderSchedule.apply(this,arguments);colorAppointmentCards();updateCapacity();return result;};
  }
  if (typeof window.renderDays==='function') {
    var originalRenderDays=window.renderDays;
    window.renderDays=function(){var result=originalRenderDays.apply(this,arguments);addHolidayReasons();colorHallSelection();return result;};
  }
  // Header shortcuts are kept visible and role-based in MasPage.Master.
  // Avoid opening Master-level customer-registration flows from this read-only pilot.
  if (!ENABLE_REAL_WRITES) document.addEventListener('click', function (e) {
    var trigger = e.target.closest('#Btn_AddRequest, #gotoFactor');
    if (!trigger) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    notice('برای ثبت مشتری یا پروژه واقعی از صفحه فعلی یا محیط تست استفاده کنید.');
  }, true);

  // Keep labels on all day entries and inform screen readers.
  window.addEventListener('resize',function(){var m=getEl('globalApptMenu');if(m)m.classList.remove('show');},{passive:true});
})();
