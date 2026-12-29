/* Sample answers of /StaffPay/* for the help screenshots: one month of the fictional studio of dataset.js. */
'use strict';
const D = require('./dataset');
const today = '1405/10/20', start = '1405/10/01';
const CARDS = { 4: [[1, [1]]], 5: [[1, [1]]], 6: [[1, [1]]], 7: [[3, [2, 1]], [4, [3, 1]]], 8: [[5, [4, 1]]], 9: [[2, [1]]], 10: [[1, [1, 2]]] };
let ruleId = 0;
const rule = (method, rate, more) => ({ id: ++ruleId, userId: null, projectTypeId: null, effectiveFrom: start, method, unit: 1, rate, percentBase: 1, earnWhen: 1, projectStatusId: null, tiers: [], clipAmounts: [], savedBy: D.studio.admin, savedOn: start, ...more });
const RULES = {
  '5-1': [rule(1, 1500000), rule(1, 2500000, { projectTypeId: 3 }), rule(2, 8, { userId: 6 })],
  '6-1': [rule(2, 10)],
  '7-3': [rule(1, 25000, { unit: 2, tiers: [{ above: 300, rate: 30000 }] })],
  '7-4': [rule(1, 80000, { unit: 3 })],
  '8-5': [rule(1, 60000, { unit: 4, clipAmounts: [{ clipTypeId: 1, amount: 700000 }] })],
  '9-2': [rule(1, 100000, { earnWhen: 4 }), rule(1, 120000, { earnWhen: 4, effectiveFrom: '1405/11/01' })]
};
const SALARY = { 4: { 4: 18000000 }, 7: { 9: 10000000 } };
const person = (s, roleId) => ({ userId: s.id, name: s.title, active: true, salaries: SALARY[roleId] && SALARY[roleId][s.id] ? [{ id: s.id, fromMonth: '1405/10', amount: SALARY[roleId][s.id] }] : [] });
const steps = names => names.map((title, i) => ({ id: 100 + i + names.length * 10, title }));
const rates = () => ({
  settings: { startDate: start, photoDoneStepId: 132, videoDoneStepId: 132, albumDoneStepId: 143 }, today, currency: 'تومان',
  roles: D.roles.filter(r => CARDS[r.id]).map(r => ({
    roleId: r.id, title: r.title, hasSalary: !!SALARY[r.id], people: D.staff.filter(s => s.roleId === r.id || (r.id === 9 && s.id === 4)).map(s => person(s, r.id)),
    cards: CARDS[r.id].map(([work, units]) => ({ work, units, rules: RULES[r.id + '-' + work] || [] }))
  })),
  projectTypes: D.projectTypes, photoSteps: steps(['انتخاب عکس', 'روتوش', 'تأیید نهایی']), videoSteps: steps(['تدوین', 'اصلاح', 'تحویل']), albumSteps: steps(['طراحی', 'تأیید مشتری', 'چاپ', 'تحویل']),
  statuses: D.statuses.map(s => ({ id: s.id, title: s.title })), clipTypes: [{ id: 1, title: 'تیزر کوتاه' }, { id: 2, title: 'فیلم کامل' }]
});

const name = id => D.staff.find(s => s.id === id).title;
const line = (roleId, work, projectId, title, day, earnedOn, kind, unit, segments, amount, more) => ({
  source: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }[work], sourceId: projectId * 10 + work, roleId, roleTitle: D.roles.find(r => r.id === roleId).title, work, projectId, title, day, earnedOn, dayUnknown: false, kind, unit,
  quantity: segments.reduce((s, x) => s + x[0], 0), segments: segments.map(x => ({ quantity: x[0], rate: x[1], amount: x[0] * x[1] })), amount, ruleText: D.roles.find(r => r.id === roleId).title + ' · از ' + start, invoiceNumber: null, sharedBy: 1, received: 0, reason: null, ...more
});
const wait = (roleId, work, projectId, title, day, reason, estimate) => ({ source: work, sourceId: projectId * 10 + work, roleTitle: D.roles.find(r => r.id === roleId).title, work, projectId, title, day, reason, estimate });
const who = (id, salary, lines, pending, issueCount) => {
  const commission = lines.reduce((s, x) => s + x.amount, 0), role = D.staff.find(s => s.id === id).role;
  return { userId: id, name: name(id), active: true, roles: [...new Set([...(salary ? [role] : []), ...lines.map(x => x.roleTitle)])], salary, commission, total: salary + commission, issueCount: issueCount || 0,
    salaries: salary ? [{ roleTitle: role, amount: salary, fromMonth: '1405/10' }] : [], lines, pending: pending || [] };
};
const month = m => ({
  configured: true, month: m || '1405/10', monthTitle: 'دی ۱۴۰۵', firstMonth: '1405/10', currentMonth: '1405/10', currency: 'تومان', warnings: [],
  people: [
    who(4, 18000000, [
      line(9, 2, 3001, 'سارا احمدی', '1405/10/08', '1405/10/02', 1, 1, [[1, 100000]], 100000), line(9, 2, 3002, 'مریم و علی رضایی', '1405/10/14', '1405/10/05', 1, 1, [[1, 100000]], 100000)],
      [wait(9, 2, 3006, 'فاطمه نوری', '1405/10/25', 5, 100000)]),
    who(8, 0, [
      line(7, 3, 3001, 'سارا احمدی', '1405/10/03', '1405/10/09', 1, 2, [[180, 25000]], 4500000), line(7, 3, 3002, 'مریم و علی رضایی', '1405/10/06', '1405/10/15', 1, 2, [[120, 25000], [60, 30000]], 4800000),
      line(7, 4, 3001, 'سارا احمدی', '1405/10/03', '1405/10/18', 1, 3, [[20, 80000]], 1600000)], [wait(7, 3, 3004, 'خانواده کاظمی', '1405/10/12', 2, 2000000)], 1),
    who(9, 10000000, []),
    who(5, 0, [
      line(5, 1, 3001, 'سارا احمدی', '1405/10/03', '1405/10/03', 1, 1, [[1, 1500000]], 1500000), line(5, 1, 3002, 'مریم و علی رضایی', '1405/10/06', '1405/10/06', 1, 1, [[1, 2500000]], 2500000, { ruleText: 'عکاس، عروسی و عقد · از ' + start }),
      line(5, 1, 3003, 'نرگس حسینی', '1405/10/11', '1405/10/11', 3, 1, [], 2000000, { ruleText: null })], [wait(5, 1, 3007, 'خانواده قاسمی', '1405/10/24', 1, 1500000)]),
    who(7, 0, [line(6, 1, 3002, 'مریم و علی رضایی', '1405/10/06', '1405/10/16', 2, 1, [[24000000, 10]], 2400000, { invoiceNumber: '118', received: 24000000 })], [wait(6, 1, 3002, 'مریم و علی رضایی', '1405/10/06', 6, 1600000)]),
    who(10, 0, [line(8, 5, 3002, 'مریم و علی رضایی', '1405/10/06', '1405/10/17', 1, 4, [[35, 60000]], 2100000)], [], 1)
  ],
  issues: [
    { code: 2, source: 3, sourceId: 5, userId: 8, person: name(8), roleId: 7, roleTitle: 'طراح', work: 3, projectId: 3003, title: 'نرگس حسینی', day: '1405/10/11', canFill: true },
    { code: 4, source: 5, sourceId: 6, userId: 10, person: name(10), roleId: 8, roleTitle: 'تدوینگر', work: 5, projectId: 3003, title: 'نرگس حسینی', day: '1405/10/11', canFill: true },
    { code: 5, source: 3, sourceId: 7, userId: null, person: null, roleId: 7, roleTitle: 'طراح', work: 3, projectId: 3005, title: 'زهرا موسوی', day: '1405/10/13', canFill: false }
  ],
  noSalary: []
});

module.exports = (action, q) => {
  const data = action === 'Rates' ? rates() : action === 'Month' ? month(q.get('month')) : null;
  return { success: true, message: null, data, errorType: 0 };
};
