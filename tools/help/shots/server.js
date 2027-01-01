/* Mock API used ONLY by the help screenshot tool (never by the app, never against a database). Returns JSON shaped like the real
   Studio.Api responses (shapes recorded from the API contract), filled with the consistent sample data from dataset.js.
   route(method, pathname, query(URLSearchParams), body) -> JSON value, or undefined when the route is not handled here. */
'use strict';
const D = require('./dataset');
const ok = data => ({ data, success: true, isFailure: false, message: null });
const page = (items, q, one) => {
  const size = +(q.get('pageSize') || q.get('PageSize') || q.get('perPage') || 10) || 10; let idx = +(q.get('pageIndex') ?? q.get('PageIndex') ?? 0) || 0; if (one) idx = Math.max(0, idx - 1);
  const total = items.length, pages = Math.max(1, Math.ceil(total / size));
  return { items: items.slice(idx * size, idx * size + size), pageIndex: one ? idx + 1 : idx, pageSize: size, totalCount: total, totalPages: pages, hasPreviousPage: idx > 0, hasNextPage: idx + 1 < pages };
};
const like = (s, t) => !t || String(s || '').includes(t);
const list = a => a.map(x => ({ id: x.id, title: x.title }));
const byRole = role => D.staff.filter(s => s.role === role);
const latin = s => String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

function projectDto(p) {
  const f = D.fam(p.familyId), sales = p.final, hall = D.halls.find(h => h.defaultProjectTypeId === p.types[0].id) || D.halls[0];
  return { canViewCustomerProfile: true, designer: p.designerStep ? 'مریم طاهری' : '', designerStep: p.designerStep, editor: p.editorStep ? 'پوریا عباسی' : '', editorStep: p.editorStep, albumDesigner: p.statusId === 19 ? 'کیان فرهادی' : '',
    sumPayments: p.paid, sumInvoices: sales, projectBalance: p.balance, customerDebt: Math.max(p.balance, 0), lastTime: { date: p.date, time: p.time, photoCount: 40, videoType: null, albumType: null, location: { id: 1, title: 'شعبه مرکزی' }, hall: { id: hall.id, title: hall.title }, staffs: [{ id: p.photographerId, name: p.photographer, roleTitle: 'عکاس' }] },
    id: p.id, title: p.title, family: p.family, code: p.code, fatherMobile: f.fatherMobile, motherMobile: f.motherMobile, types: p.types, familyId: p.familyId, urgent: p.urgent, debtAmount: Math.max(p.balance, 0), debt: p.balance > 0,
    creator: p.creator, creationDate: p.creationDate, creationTime: '10:20', statusId: p.statusId, stepTotal: 5, date: p.date };
}
function appointmentsFor(date, hallId) {
  const d = latin(date); const out = [];
  D.projects.filter(p => p.date === d).forEach((p, i) => {
    const hall = D.halls.find(h => h.defaultProjectTypeId === p.types[0].id) || D.halls[0]; if (hallId && hall.id !== +hallId) return;
    out.push({ id: 7000 + p.id, family: { id: p.familyId, title: p.family }, projectType: p.types[0], time: p.time, duration: 90, description: 'جلسهٔ ' + p.title, projectId: p.id, photoTopicId: p.types[0].id, hall: { id: hall.id, title: hall.title },
      photographerId: p.photographerId, scheduleDepositPaidPrice: p.paid, requiredGetDeposit: false, bookingMethodId: 1, minimumPhotoCount: 30, reservationPersonnelId: 4, reservationPersonnelTitle: 'نیلوفر اکبری', isCanceled: false });
  });
  return out;
}
function weekDay(date) { const w = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']; return w; }

function route(method, pathname, q, body) {
  const p = pathname.replace(/^\/+/, ''); const [c, a] = p.split('/'); const key = c + '/' + a; const b = body || {};
  switch (key) {
    // ------------- lookups -------------
    case 'BasicData/ProjectTypes': return D.projectTypes;
    case 'BasicData/Locations': return D.locations;
    case 'BasicData/Halls': return D.halls;
    case 'BasicData/PayTypes': return D.payTypes;
    case 'BasicData/FundAndBanks': return D.fundBanks;
    case 'BasicData/ExpenseTypes': return D.expenseTypes;
    case 'BasicData/ProductGroups': return D.productGroups;
    case 'BasicData/TrackTypes': return D.trackTypes;
    case 'BasicData/TrackFailureReasons': return D.failReasons;
    case 'BasicData/FailedProjectReasons': return D.failReasons;
    case 'BasicData/DiscoveryMethods': return [{ id: 1, title: 'اینستاگرام' }, { id: 2, title: 'معرفی دوستان' }, { id: 3, title: 'جست‌وجوی گوگل' }];
    case 'BasicData/Hospitals': return [{ id: 1, title: 'بیمارستان آرمان' }, { id: 2, title: 'بیمارستان مهر' }, { id: 3, title: 'بیمارستان پارس' }];
    case 'BasicData/AlbumSizes': return [{ id: 1, title: '۲۰×۳۰' }, { id: 2, title: '۳۰×۳۰' }];
    case 'BasicData/AlbumTypes': return [{ id: 1, title: 'لاکچری' }, { id: 2, title: 'دوجلدی' }];
    case 'BasicData/ClipTypes': return [{ id: 1, title: 'تیزر کوتاه' }, { id: 2, title: 'فیلم کامل' }];
    case 'BasicData/ProjectEquipments': return [{ id: 1, title: 'پک نور استودیویی' }, { id: 2, title: 'پس‌زمینهٔ سفید' }];
    case 'BasicData/GetDesignerSteps': return [{ id: 1, title: 'انتخاب عکس', color: '#4f8df5', priority: 1 }, { id: 2, title: 'روتوش', color: '#f5a524', priority: 2 }, { id: 3, title: 'تأیید نهایی', color: '#34b38a', priority: 3 }].map(s => ({ ...s, parentId: null, parentTitle: null, defaultProjectTypeId: null, defaultProjectTypeTitle: null }));
    case 'BasicData/GetEditorSteps': return [{ id: 4, title: 'تدوین', color: '#4f8df5', priority: 1 }, { id: 5, title: 'اصلاح', color: '#f5a524', priority: 2 }, { id: 6, title: 'تحویل', color: '#34b38a', priority: 3 }].map(s => ({ ...s, parentId: null, parentTitle: null, defaultProjectTypeId: null, defaultProjectTypeTitle: null }));
    case 'BasicData/GetAlbumSteps': return [{ id: 7, title: 'طراحی', color: '#4f8df5', priority: 1 }, { id: 8, title: 'تأیید مشتری', color: '#f5a524', priority: 2 }, { id: 9, title: 'چاپ', color: '#9b6bd9', priority: 3 }, { id: 10, title: 'تحویل', color: '#34b38a', priority: 4 }].map(s => ({ ...s, parentId: null, parentTitle: null, defaultProjectTypeId: null, defaultProjectTypeTitle: null }));
    case 'BasicData/GetCategories': return [['پایه', 1], ['انواع پروژه', 2], ['شعبه‌ها', 3], ['سالن‌ها', 4], ['انواع هزینه', 5], ['علت ناموفق', 6], ['انواع پیگیری', 7], ['روش‌های آشنایی', 8], ['بیمارستان‌ها', 9], ['انواع پرداخت', 10]].map(x => ({ id: x[1] * 10, title: x[0], isSystemic: x[1] < 3 }));
    case 'BasicData/GetItems': return page(D.projectTypes.filter(t => like(t.title, q.get('searchText'))).map((t, i) => ({ id: t.id, notificationTemplateId: null, preStepNotificationTemplateId: null, title: t.title, active: true, notificationActive: i === 0, priority: i + 1, color: null })), q);
    case 'ProjectStatus/GetAllProjectStatuses': return D.statuses;
    case 'ProjectWorker/GetDesignerStepsWithDetail': return ok(['انتخاب عکس', 'روتوش', 'تأیید نهایی'].map((t, i) => ({ id: i + 1, title: t, priority: i + 1, color: ['#4f8df5', '#f5a524', '#34b38a'][i] })));
    case 'ProjectWorker/GetEditorStepsWithDetail': return ok(['تدوین', 'اصلاح', 'تحویل'].map((t, i) => ({ id: 4 + i, title: t, priority: i + 1, color: ['#4f8df5', '#f5a524', '#34b38a'][i] })));
    case 'ProjectWorker/GetAlbumDesignerStepsWithDetail': return ok(['طراحی', 'تأیید مشتری', 'چاپ', 'تحویل'].map((t, i) => ({ id: 7 + i, title: t, priority: i + 1, color: ['#4f8df5', '#f5a524', '#9b6bd9', '#34b38a'][i] })));
    case 'ProjectWorker/GetAllProjectsWithDetailForDesigner': case 'ProjectWorker/GetAllProjectsWithDetailForEditor': case 'ProjectWorker/GetAllProjectsWithDetailForAlbumDesigner': case 'ProjectWorker/GetDesignerTimes': case 'ProjectWorker/GetAlbumTimes': case 'ProjectWorker/GetEditorTimes': case 'ProjectWorker/SetDesignerWorkDone': case 'ProjectWorker/SetAlbumWorkDone': case 'ProjectWorker/SetEditorWorkDone': return require('./boards')(a, q, b);
    case 'ProjectReturn/OpenCorrections': case 'ProjectReturn/History': case 'ProjectReturn/Mark': case 'ProjectReturn/Corrected': return require('./returns').route(a, q, b);
    case 'User/GetAllUsers': return D.staff.map(s => ({ id: s.id, title: s.title }));
    case 'User/GetInvoiceCreators': return list([D.staff[0], D.staff[1], D.staff[2], D.staff[3]]);
    case 'User/GetAllUsersForFamilyFilter': return list([D.staff[0], D.staff[1], D.staff[2], D.staff[3]]);
    case 'User/GetAllDesigners': return list(byRole('طراح'));
    case 'User/GetAllEditors': return list(byRole('تدوینگر'));
    case 'User/GetAllPhotographers': return list(byRole('عکاس'));
    case 'User/GetAllVideographers': return list(byRole('تصویربردار'));
    case 'User/GetAllSecretaries': return list(byRole('منشی'));
    case 'User/GetUsers': return page(D.staff.filter(s => like(s.title, q.get('searchText'))).map(s => ({ id: s.id, roles: [{ id: s.roleId, roleId: s.roleId, userId: s.id, title: s.role }], firstName: s.first, lastName: s.last, fullName: s.title, mobile: s.mobile, userName: s.user, active: s.id !== 9, personnelId: 'P-' + s.id, canViewPersonnelProfile: true })), q);
    case 'Role/GetAllRoles': return D.roles.map(r => ({ ...r, hasRole: true, available: true, isTeamColumn: true }));
    case 'User/GetByRole': { const r = D.roles.find(x => x.name === q.get('role')); return list(D.staff.filter(s => r && (s.roleId === r.id || (s.roleId === 4 && r.id > 8)))); }
    case 'Tag/GetAll': case 'Tag/GetAllForFamily': case 'Tag/GetAllForProject': return D.tags;
    case 'Holiday/Official': return [{ date: '1405/09/30', title: 'مناسبت نمونه' }, { date: '1405/10/02', title: 'ولادت امام علی (ع)' }, { date: '1405/10/16', title: 'مبعث پیامبر (ص)' }];
    case 'Holiday/GetAll': return [{ id: 1, date: '1405/10/11', description: 'تعطیلی رسمی' }];
    // ------------- settings / session -------------
    case 'Setting/IsToman': return true;
    case 'Setting/MoneyUnit': return { isToman: true, version: '0' };
    case 'Setting/Features': return [];
    case 'Setting/LoyaltyClubEnabled': return true;
    case 'Setting/SurveyEnabled': return true;
    case 'Setting/WorkingHours': return { startTime: '09:00', endTime: '20:00', slotIntervalMinutes: 30 };
    case 'Setting/CustomerFastRegisterPriority': return [{ name: 'child', priority: 1, isVisible: true, isCollapsed: false }, { name: 'mother', priority: 2, isVisible: true, isCollapsed: false }, { name: 'father', priority: 3, isVisible: true, isCollapsed: true }];
    case 'Setting/DefaultDepositAmount': return 2000000;
    case 'Setting/FormDefaults': return ok({ depositWhenNoDebtAmount: 2000000, defaultPaymentTab: 'inPerson', depositPaymentDefaults: { defaultPaymentTab: 'inPerson', payTypeId: 34, cashBankId: 2 }, debtPaymentDefaults: { defaultPaymentTab: 'inPerson', payTypeId: 34, cashBankId: 2 }, defaultDurationMinutes: 90, requireDepositToBook: true, defaultBookingMethodId: 1, bookingMethods: [{ id: 1, title: 'حضوری' }, { id: 2, title: 'تلفنی' }, { id: 3, title: 'اینستاگرام' }], showMinimumPhotoCount: true, teamRoleOrder: [5, 6, 7, 8, 9, 10, 4], visibleTimeSections: { team: true, photo: true, video: true, album: true, equipment: true }, lockScheduleLinkedTimeFields: false, executionTeamV1: { enabled: false, reservation: null } });
    case 'Setting/StudioSettings': return ok({ settings: { financial: { depositWhenNoDebtAmount: 2000000, invoiceTaxEnabled: true, invoiceTaxRatePercent: 10, defaultPaymentTab: 'inPerson', depositPaymentDefaults: { defaultPaymentTab: 'inPerson', payTypeId: 34, cashBankId: 2 }, debtPaymentDefaults: { defaultPaymentTab: 'inPerson', payTypeId: 34, cashBankId: 2 }, depositReminderDefaults: { reminderEnabled: true, reminderHoursBefore: 3, cancelHoursBefore: 2 } }, appointment: { defaultDurationMinutes: 90, requireDepositToBook: true, showMinimumPhotoCount: true, defaultBookingMethodId: 1 }, customerRegistration: { sectionOrder: ['child', 'mother', 'father'] }, loyaltyClubEnabled: true, surveyEnabled: true, projectRegistration: { teamRoleOrder: [5, 6, 7, 8, 9, 10, 4], visibleTimeSections: { team: true, photo: true, video: true, album: true, equipment: true }, lockScheduleLinkedTimeFields: false, executionTeamEnabled: false, executionTeamOrder: [] } }, version: 'v1', bookingMethods: [{ id: 1, title: 'حضوری' }, { id: 2, title: 'تلفنی' }, { id: 3, title: 'اینستاگرام' }], executionTeamOrderItems: ['عکاس', 'تصویربردار', 'طراح', 'تدوینگر', 'دستیار', 'آرایشگر', 'منشی', 'سرپرست'].map((t, i) => ({ key: 'r' + i, title: t })), features: [] });
    case 'Session/Options': return { enabled: true, passwordRecovery: true, twoFactor: true, accountUi: true, impersonation: false, idleMinutes: 60 };
    case 'TwoFactor/Status': return ok({ available: true, enabled: true, mandatory: false, graceDaysLeft: 0, recoveryCodesLeft: 8 });
    case 'SupportTicket/Config': return ok({ enabled: true, maxFiles: 3, maxFileBytes: 2097152 });
    case 'SupportTicket/UnreadCount': return ok(0);
    case 'SupportTicket/Mine': return ok({ items: [{ id: 31, reporterName: 'نیلوفر اکبری', description: 'در صفحهٔ پرداخت‌ها، دکمهٔ جزئیات سند پاسخ نمی‌داد.', severity: 2, status: 2, createdUtc: '2026-12-16T09:10:00Z', unread: true }, { id: 28, reporterName: 'علیرضا مهتابی', description: 'پیامک یادآوری نوبت دو بار ارسال شد.', severity: 1, status: 3, createdUtc: '2026-12-09T07:40:00Z', unread: false }], totalCount: 2, pageIndex: 0, pageSize: 20 });
    case 'ReleaseNote/Published': return ok(q.get('pageSize') === '1' ? { releases: [], areas: [], totalCount: 0, hasNextPage: false, latestPublishedAtUtc: null } : { releases: [
      { date: '1405/09/27', items: [{ id: 1, category: 1, area: 'عمومی', title: 'راهنمای جدید هر صفحه', description: 'دکمهٔ «راهنما» در بالای صفحه (یا کلید F1) آموزش همان صفحه را نشان می‌دهد.' }, { id: 2, category: 1, area: 'ظاهر', title: 'حالت تاریک', description: 'با دکمهٔ ماه/خورشید بالای صفحه حالت نمایش را عوض کنید.' }] },
      { date: '1405/09/20', items: [{ id: 3, category: 2, area: 'پرداخت‌ها', title: 'بهبود صفحهٔ پرداخت‌ها', description: 'فیلتر نوع پرداخت و جزئیات سند سریع‌تر شد.' }, { id: 4, category: 3, area: 'چک‌ها', title: 'رفع خطای تاریخ وصول', description: 'تاریخ وصول چک پس از ویرایش درست ذخیره می‌شود.' }] },
      { date: '1405/09/05', items: [{ id: 5, category: 1, area: 'پیامک', title: 'ارسال پیامک گروهی', description: 'گیرندگان را با برچسب و روش آشنایی انتخاب کنید.' }] }], areas: ['عمومی', 'ظاهر', 'پرداخت‌ها', 'چک‌ها', 'پیامک'], totalCount: 3, hasNextPage: false, latestPublishedAtUtc: '2026-12-18T08:00:00Z' });
    case 'ReleaseNote/Mode': return { mode: 'Master', isMaster: true };
    case 'Permission/GetPermissions': return [];
    // ------------- people -------------
    case 'Family/GetFamilies': return page(D.families.filter(f => like(f.title + f.mother + f.father + f.motherMobile + f.fatherMobile, q.get('searchText'))).map(f => ({ id: f.id, title: f.title, motherFullName: f.mother, fatherFullName: f.father, motherMobile: f.motherMobile, fatherMobile: f.fatherMobile, creationBy: f.by, creationTime: f.on + '-10:00', active: true, canViewCustomerProfile: true })), q);
    case 'Track/MyFollowupsForCurrentUser': return ok(D.tracks.filter(t => !t.closed).slice(0, 4).map((t, i) => ({ trackId: t.trackId, familyId: t.familyId, familyTitle: t.familyTitle, typeTitle: t.typeTitle, detailId: t.trackId * 10, nextDate: t.nextDate, nextTime: t.nextTime, nextTrackByName: 'نیلوفر اکبری', fatherPhone: D.fam(t.familyId).fatherMobile, desc: t.lastDesc, lastTrackBy: 4, isToday: i < 2, isOverdue: false, isCompleted: false })));
    case 'Track/ForGrid': return page(D.tracks.map(t => ({ trackId: t.trackId, familyTitle: t.familyTitle, typeTitle: t.typeTitle, statusTitle: t.closed ? 'بسته شده' : 'باز', causer: t.causerName, creationDateTime: t.creationTime, lastTrackDateTime: t.creationTime, lastTrackBy: t.causerName, lastTrackById: null, lastTrackDesc: t.lastDesc, isCaseClosed: t.closed })), new URLSearchParams({ pageIndex: (b.page || 1) - 1, pageSize: b.perPage || 10 }));
    case 'Track/ManageGrid': return ok(page(D.tracks.map(t => ({ trackId: t.trackId, familyId: t.familyId, familyTitle: t.familyTitle, canViewCustomerProfile: true, typeId: t.typeId, typeTitle: t.typeTitle, isCaseClosed: t.closed, success: t.closed ? true : null, failureReasonId: null, failureReasonTitle: null, lastTrackDate: t.creationTime.split('-')[0], lastTrackTime: t.creationTime.split('-')[1], lastTrackById: 4, lastTrackByName: t.causerName, lastTrackDesc: t.lastDesc, nextDate: t.nextDate || null, nextTime: t.nextTime || null, causerId: 4, causerName: t.causerName, creationTime: t.creationTime, canDelete: true })), q));
    // ------------- projects -------------
    case 'Project/GetAllProjectsWithDetail': { const sid = +q.get('statusId'); const ps = D.projects.filter(x => x.statusId === sid).map(projectDto); return ok({ projects: ps, count: ps.length }); }
    case 'Project/GetLastProjectCode': return ok('1405-0142');
    case 'Contract/Availability': return ok({ hasActive: true, allTypes: true, projectTypeIds: D.projectTypes.map(t => t.id), projectTypeTitles: D.projectTypes.map(t => t.title) });
    case 'ContractTemplate/List': return ok([{ id: 1, title: 'قرارداد عکاسی خانواده', isActive: true, projectTypeIds: [1], versionNo: 3, updatedAt: '1405/09/10', manualFieldCount: 2 }, { id: 2, title: 'قرارداد عروسی', isActive: true, projectTypeIds: [3], versionNo: 1, updatedAt: '1405/08/02', manualFieldCount: 4 }, { id: 3, title: 'قرارداد کودک', isActive: false, projectTypeIds: [2], versionNo: 2, updatedAt: '1405/07/19', manualFieldCount: 1 }]);
    case 'Dashboard/Locations': return D.locations.map(l => ({ id: l.id, title: l.title, count: 5 }));
    case 'Dashboard/Halls': return D.halls.map(h => ({ id: h.id, title: h.title, color: h.color, priority: h.priority, defaultProjectTypeId: h.defaultProjectTypeId, defaultProjectTypeTitle: h.defaultProjectTypeTitle }));
    case 'Dashboard/DayCounts': { const ds = q.getAll('dates'); return ds.map((d, i) => ({ date: latin(d), count: appointmentsFor(latin(d), q.get('hallId')).length + (i % 3), isOff: i === 6 })); }
    case 'Dashboard/DaySchedules': { const date = latin(q.get('date')); const days = appointmentsFor(date, q.get('hallId')); return ok({ days, shiftInfo: { day: 1, dayName: 'شنبه', dayOfWeekIndex: 0, isOff: false, shiftCount: 2, shift1: { startTime: '09:00', endTime: '14:00', slotDuration: 30, staff: [{ id: 5, name: 'رضا کریمی', roleTitle: 'عکاس', color: null }, { id: 4, name: 'نیلوفر اکبری', roleTitle: 'منشی', color: null }] }, shift2: { startTime: '15:00', endTime: '20:00', slotDuration: 30, staff: [{ id: 6, name: 'مهدی صالحی', roleTitle: 'عکاس', color: null }] } }, canceledSchedules: null }); }
    // ------------- money -------------
    case 'Invoice/GetInvoices': { const t = q.get('searchText'); const fid = q.get('familyId'); return page(D.invoices.filter(i => like(i.familyTitle + i.invoiceNumber, t) && (!fid || i.familyId === +fid)), q); }
    case 'InvoiceTemplate/Get': return ok({ exists: false, template: null });
    case 'Pay/GetPayments': { const t = q.get('searchText'); const fid = q.get('familyId'); const arr = D.payments.filter(x => like(x.family + x.trackingCode, t) && (!fid || x.familyId === +fid)); const sum = arr.reduce((s, x) => s + x.price, 0); return { totalReceived: sum, totalRefunded: 0, totalNet: sum, ...page(arr, q) }; }
    case 'Pay/GetCheques': return ok(page(D.cheques.filter(c => like(c.familyTitle + c.checkNumber + c.ownerName, q.get('search') || q.get('searchText'))), q, true));
    case 'Cost/Projects': return ok(D.projects.filter(p => like(p.family + p.code, q.get('search'))).slice(0, 20).map(p => ({ id: p.id, title: p.family + '، کد ' + p.code, types: p.types.map(t => t.title).join('، '), createdOn: p.creationDate })));
    // answers of the real API for a made-up studio, recorded for 1405/08
    case 'Report/Options': case 'Report/Summary': case 'Report/Finance': case 'Report/Projects': case 'Report/Appointments': case 'Report/Staff': case 'Report/ProjectProfit': case 'Report/Rows': return ok(require('./reports-sample.json')[a]);
    case 'Cost/GetCosts': return page(D.costs.filter(c => like(c.payTo + c.desc, q.get('searchText'))), q);
    case 'Cost/GetCost': { const c = D.costs.find(x => x.id === +q.get('id')) || D.costs[0]; return ok({ expenseTitle: c.expenseType, payFrom: c.payFrom, payFromId: 2, price: c.price, expenseTypeId: D.expenseTypes.find(e => e.title === c.expenseType).id, payTypeId: D.payTypes.find(p => p.title === c.payType).id, date: c.date, trackingCode: c.trackingCode, payToId: null, desc: c.desc }); }
    case 'Product/GetProducts': return page(D.products.filter(x => like(x.title, q.get('searchText')) && (!+q.get('groupId') || D.productGroups.find(g => g.id === +q.get('groupId')).title === x.groupTitle)), q);
    case 'CustomerBalance/Search': { const items = D.invoices.filter(i => i.invoiceBalance !== 0).reduce((m, i) => { m[i.familyId] = (m[i.familyId] || 0) + i.invoiceBalance; return m; }, {}); const rows = Object.keys(items).map(id => { const f = D.fam(+id); return { familyId: +id, customerName: f.title, fatherMobile: f.fatherMobile, motherMobile: f.motherMobile, tags: [], lastScheduleDate: '1405/09/20', lastProjectDate: '1405/09/20', lastPaymentDate: '1405/09/22', lastPaymentAmount: 5000000, status: items[id] > 0 ? 'Debtor' : 'Creditor', balanceAmount: items[id], refundableAmount: 0, canReceive: true, canRefund: false, balanceVersion: 'v' + id }; }).sort((a, b) => b.balanceAmount - a.balanceAmount); return ok({ currency: 'تومان', asOfShamsi: D.TODAY, totalCount: rows.length, summary: { debtTotal: rows.filter(r => r.balanceAmount > 0).reduce((s, r) => s + r.balanceAmount, 0), creditTotal: 0, debtorCount: rows.length, creditorCount: 0 }, permissions: { canSendDebtSms: true }, items: rows }); }
    // ------------- SMS -------------
    case 'Notification/GetNotifications': return page(D.smsList.filter(s => like(s.text + s.mobile, q.get('searchText'))), q);
    case 'NotificationTemplate/GetAllForNotificationSchedule': return [{ id: 1, title: 'یادآوری نوبت' }, { id: 2, title: 'پیگیری بیعانه' }];
    case 'NotificationSchedule/GetNotificationSchedules': return page([['یادآوری نوبت فردا', 'سارا احمدی', '1405/09/29-09:00'], ['پیگیری بیعانه', 'مریم و علی رضایی', '1405/09/29-10:00'], ['یادآوری نوبت فردا', 'سمیرا و بهنام اکبری', '1405/09/29-09:00'], ['یادآوری مانده حساب', 'خانواده کاظمی', '1405/09/30-11:00']].map((r, i) => ({ id: 80 + i, templateTitle: r[0], title: r[0], family: r[1], familyTitle: r[1], text: 'یادآوری برای ' + r[1], sendDateTime: r[2], scheduleDateTime: r[2], status: 1, statusText: 'در صف', mobile: D.families[i].fatherMobile })), q);
    // ------------- audit / reports -------------
    case 'LoginAudit/Summary': return ok({ fromUtc: '2026-11-20T00:00:00Z', toUtc: '2026-12-20T00:00:00Z', securityEventsAvailable: true, total: 412, succeeded: 371, failed: 41, roleSelectionRequired: 9, uniqueUsers: 8, byOutcome: [{ key: 'Success', count: 371 }, { key: 'InvalidPassword', count: 31 }, { key: 'UserNotFound', count: 6 }, { key: 'LockedOut', count: 4 }, { key: 'RoleRequired', count: 9 }, { key: 'TwoFactorRequired', count: 3 }], byMethod: [{ key: 'Password', count: 412 }], daily: Array.from({ length: 31 }, (_, i) => ({ date: '2026-11-' + String(20 + i).padStart(2, '0'), succeeded: 8 + (i * 7) % 9, failed: (i * 5) % 4 })).map((d, i) => i >= 11 ? { ...d, date: '2026-12-' + String(i - 10).padStart(2, '0') } : d), topFailedIpAddresses: [{ value: '185.12.40.17', failedCount: 9 }, { value: '5.119.22.201', failedCount: 6 }, { value: '91.98.140.5', failedCount: 4 }], topFailedIdentifiers: [{ value: 'admin', failedCount: 7 }, { value: 'niloofar', failedCount: 5 }, { value: 'reza.karimi', failedCount: 3 }] });
    case 'LoginAudit/Logs': return ok(page(Array.from({ length: 24 }, (_, i) => { const s = D.staff[1 + (i % 6)]; const okk = i % 5 !== 3; return { id: 9000 - i, occurredAtUtc: '2026-12-' + String(19 - (i % 9)).padStart(2, '0') + 'T0' + (6 + (i % 3)) + ':' + (10 + i) % 60 + ':00Z', method: 'Password', outcome: okk ? 'Success' : 'InvalidPassword', isSuccess: okk, userId: s.id, fullName: s.title, attemptedIdentifier: s.user, role: s.role === 'منشی' ? 'Secretary' : 'Photographer', ipAddress: '5.119.' + (20 + i) + '.' + (30 + i), userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120', eventType: null, actorName: null }; }), q));
    case 'StaffDay/Get': return require('./staff-day')(q);
    case 'PersonnelProfile/Get': return ok({ personnelId: 'P-5', name: 'رضا کریمی', code: 'P-005', branchTitle: 'شعبه مرکزی', employmentStatus: 'فعال', viewer: 'self', roles: [{ id: '5', title: 'عکاس', active: true }, { id: '6', title: 'دستیار', active: true }], branches: [{ id: '1', title: 'شعبه مرکزی' }], sections: { overview: true, tasks: true, completed: true, shifts: true, projects: true, production: true, followups: true, performance: true, finance: true, feedback: true, attendance: true, alerts: true, personal: true, timeline: true }, calendar: { todayShamsi: D.TODAY, tomorrowShamsi: '1405/09/29', next7EndShamsi: '1405/10/05' } });
    case 'PersonnelProfile/Section': return ok({ metrics: [{ label: 'کارهای امروز', value: 3, detail: 'یک مورد موعد امروز دارد', tone: null }, { label: 'تایم‌های هفته', value: 6, detail: 'از شنبه تا جمعه', tone: null }, { label: 'پروژه‌های باز', value: 9, detail: '', tone: null }, { label: 'پیگیری معوق', value: 1, detail: '', tone: 'warn' }, { label: 'رضایت مشتریان', value: 4.7, detail: 'از ۵', tone: 'ok' }, { label: 'پورسانت تأییدشده', value: 18000000, detail: 'تومان', tone: null }], todayShifts: [{ title: 'شیفت صبح', branch: 'شعبه مرکزی', start: '09:00', end: '14:00' }], nextTasks: [{ id: 't1', title: 'جلسهٔ عکاسی سارا احمدی', roleIds: ['5'], status: 'pending', statusTitle: 'در انتظار انجام', detail: 'عکاسی خانواده – سالن خانواده', source: { kind: 'project', id: '201', canOpen: true }, branch: null, date: D.TODAY, due: '10:00', actor: null, type: null, stage: null, start: null, end: null }, { id: 't2', title: 'جلسهٔ مریم و علی رضایی', roleIds: ['5'], status: 'pending', statusTitle: 'در انتظار انجام', detail: 'عروسی و عقد', source: { kind: 'project', id: '202', canOpen: true }, branch: null, date: '1405/09/29', due: '14:30', actor: null, type: null, stage: null, start: null, end: null }], roleMetrics: [], periodLabel: 'هفتهٔ جاری', shiftMessage: null, notices: ['یک پیگیری با موعد امروز دارید.'], personnelId: 'P-5', section: 'overview' });
    case 'Tenant/GetTenants': return page([['علیرضا مهتابی', '09120000002', 'mahtab.example.ir', 'آتلیه مهتاب'], ['سارا رضایی', '09121234567', 'rezaei.example.ir', 'آتلیه رضایی'], ['نیما کاظمی', '09131230001', 'nilo.example.ir', 'آتلیه نیلو'], ['الهام صادقی', '09351230002', 'sepid.example.ir', 'آتلیه سپید'], ['پیمان حسینی', '09191230003', 'hosseini.example.ir', 'استودیو آفتاب'], ['مهسا نوری', '09361230004', 'noori.example.ir', 'آتلیه آرامش']].map((r, i) => ({ id: 1 + i, fullName: r[0], mobile: r[1], websiteUrl: 'https://' + r[2], domainName: r[2], businessName: r[3], address: 'تهران، خیابان ولیعصر', tel: '02188000' + (100 + i), isActive: i !== 4 })), q);
    case 'SupportTicket/Manage': return ok({ items: [{ id: 31, tenantId: 1, tenantName: 'آتلیه مهتاب', reporterName: 'نیلوفر اکبری', description: 'در صفحهٔ پرداخت‌ها، دکمهٔ جزئیات سند پاسخ نمی‌داد.', severity: 2, status: 1, pageUrl: '/FactorPaids.aspx', createdUtc: '2026-12-16T09:10:00Z', attachments: 1, awaitingSupport: true }, { id: 30, tenantId: 2, tenantName: 'آتلیه رضایی', reporterName: 'سارا رضایی', description: 'پیامک یادآوری نوبت ارسال نشد.', severity: 3, status: 2, pageUrl: '/SendSms.aspx', createdUtc: '2026-12-14T15:20:00Z', attachments: 0, awaitingSupport: false }, { id: 28, tenantId: 1, tenantName: 'آتلیه مهتاب', reporterName: 'علیرضا مهتابی', description: 'پیامک یادآوری نوبت دو بار ارسال شد.', severity: 1, status: 3, pageUrl: '/QueueSMS.aspx', createdUtc: '2026-12-09T07:40:00Z', attachments: 2, awaitingSupport: false }], totalCount: 3, newCount: 1, pageIndex: 0, pageSize: 20 });
    case 'SupportTicket/NotificationSetting': return ok({ channel: 1, telegramChatId: '-100123456', eitaaChatId: null, telegramConfigured: true, eitaaConfigured: false, reportingEnabled: true });
    case 'ReleaseNote/Manage': return ok({ releases: [{ date: '1405/09/27', items: [{ id: 1, key: 'k1', category: 1, area: 'عمومی', title: 'راهنمای جدید هر صفحه', description: 'دکمهٔ «راهنما» آموزش همان صفحه را نشان می‌دهد.', status: 0 }, { id: 2, key: 'k2', category: 1, area: 'ظاهر', title: 'حالت تاریک', description: 'حالت نمایش را عوض کنید.', status: 1 }] }, { date: '1405/09/20', items: [{ id: 3, key: 'k3', category: 2, area: 'پرداخت‌ها', title: 'بهبود صفحهٔ پرداخت‌ها', description: 'فیلتر نوع پرداخت سریع‌تر شد.', status: 1 }] }], totalCount: 2, hasNextPage: false });
    case 'Flow/Workspace': case 'Flow/History': return require('./flows')(a);
    case 'StaffPay/Rates': case 'StaffPay/Month': return require('./staff-pay')(a, q);
    default: return require('./extra').route(method, pathname, q, body);
  }
}
module.exports = { route, ok };
