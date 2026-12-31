/* Sample answers of /Flow/* for the screenshots of the «روندها» tutorial. */
'use strict';
const D = require('./dataset');
const ok = data => ({ data, success: true, isFailure: false, message: null });
const board = (work, titles, from) => titles.map((title, i) => ({ id: from + i, title, work, first: i === 0, last: i === titles.length - 1 }));
const steps = [...board(1, ['انتخاب عکس', 'روتوش', 'آمادهٔ انتخاب', 'تأیید نهایی'], 1), ...board(2, ['تدوین', 'اصلاح', 'آمادهٔ تحویل'], 5), ...board(3, ['طراحی', 'تأیید مشتری', 'چاپ'], 8)];
const statuses = [[11, 'در حال انجام'], [12, 'آمادهٔ تحویل'], [13, 'موفق', false, true], [14, 'ناموفق', true]].map(x => ({ id: x[0], title: x[1], failed: !!x[2], success: !!x[3] }));
const action = (kind, more) => Object.assign({ kind, statusId: null, reasonId: null, text: null, toFather: false, toMother: false, toManagers: false, toSecretaries: false, toWorkers: false, userIds: [], repeat: false }, more);
const flow = (id, title, trigger, more, actions) => Object.assign({ id, title, enabled: true, trigger, stepId: null, statusId: null, minDeposit: null, projectTypeIds: [], currentStatusIds: [], actions, problem: null, recentRuns: 6, lastRunAtUtc: '2026-12-19T08:20:00Z' }, more);
const flows = [
  flow(1, 'پایان آماده‌سازی', 2, {}, [action(2, { statusId: 12 }), action(4, { text: 'کارهای {{عنوان خانواده}} آماده است؛ برای تحویل هماهنگ کنید.', toSecretaries: true })]),
  flow(2, 'ساخت پروژه بعد از بیعانه', 4, { minDeposit: 5000000, recentRuns: 11 }, [action(1)]),
  flow(3, 'پیامک آماده شدن عکس‌ها', 1, { stepId: 3, projectTypeIds: [D.projectTypes[0].id], enabled: false, recentRuns: 0, lastRunAtUtc: null }, [action(5, { text: '{{عنوان خانواده}} عزیز، عکس‌های شما آمادهٔ انتخاب است.', toFather: true, toMother: true })])
];
const run = (id, i, title, state, reason, results, more) => { const p = D.projects[i]; return Object.assign({ id, flowTitle: title, reason, state, atUtc: `2026-12-${19 - i}T08:${20 + i}:00Z`, undoneAtUtc: null, by: 'نیلوفر اکبری', family: p.family, projectId: p.id, projectCode: p.code, scheduleDate: null, results }, more); };
const runs = [
  run(4, 0, 'پایان آماده‌سازی', 1, 'همهٔ کارهای پروژه به مرحلهٔ آخر رسید', [{ kind: 2, done: true, text: 'وضعیت پروژه از «در حال انجام» به «آمادهٔ تحویل» تغییر کرد' }, { kind: 4, done: true, text: 'هشدار ثبت شد' }]),
  run(3, 1, 'ساخت پروژه بعد از بیعانه', 1, 'بیعانهٔ نوبت پرداخت شد', [{ kind: 1, done: true, text: 'پروژه از روی نوبت ساخته شد و بیعانه به آن وصل شد' }], { scheduleDate: '1405/10/20' }),
  run(2, 2, 'پایان آماده‌سازی', 2, 'همهٔ کارهای پروژه به مرحلهٔ آخر رسید', [{ kind: 2, done: true, text: 'وضعیت پروژه از «در حال انجام» به «آمادهٔ تحویل» تغییر کرد' }, { kind: 4, done: false, text: 'هشدار داده نشد: مرکز هشدارها خاموش است' }]),
  run(1, 3, 'پایان آماده‌سازی', 3, 'همهٔ کارهای پروژه به مرحلهٔ آخر رسید', [{ kind: 2, done: true, text: 'کار فیلم به مرحلهٔ قبل برگشت؛ وضعیت پروژه به «در حال انجام» برگشت' }], { undoneAtUtc: '2026-12-16T11:05:00Z' })
];
module.exports = action => ({
  Workspace: () => ok({ flows, alertsOn: true, currency: 'تومان', smsDelayMinutes: 10,
    lookups: { steps, statuses, projectTypes: D.projectTypes.map(t => ({ id: t.id, title: t.title })), failReasons: [{ id: 21, title: 'کنسل شدن نوبت' }], users: D.staff.map(s => ({ id: s.id, title: s.title, seesAlerts: true })) } }),
  History: () => ok({ items: runs, pageIndex: 0, pageSize: 20, totalCount: runs.length })
}[action] || (() => ok(null)))();
