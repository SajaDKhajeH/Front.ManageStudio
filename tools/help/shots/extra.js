'use strict';
// Extra mock routes (loyalty, survey, commission, templates, customer panel). Screenshot tool only.
const D = require('./dataset');
const ok = data => ({ data, success: true, isFailure: false, message: null });
const F = id => D.families.find(f => f.id === id).title;
const people = D.staff.filter(s => s.id !== 2).map(s => ({ id: String(s.id), title: s.title }));
const lookups = () => ({
  roles: [{ id: '1', title: 'عکاس' }, { id: '2', title: 'تصویربردار' }, { id: '3', title: 'طراح آلبوم' }, { id: '4', title: 'تدوینگر' }, { id: '5', title: 'روتوشکار' }],
  people, projectTypes: D.projectTypes.map(t => ({ id: String(t.id), title: t.title })),
  branches: [{ id: '1', title: 'شعبه مرکزی' }], statuses: D.statuses.map(s => ({ id: String(s.id), title: s.title }))
});
const perms = { canView: true, canManage: true, canPublish: true, canApprove: true, canSettle: true, canExport: true, financialPolicyReady: true, percentageReady: true };
const roleOf = id => ({ 5: 'عکاس', 6: 'عکاس', 7: 'تصویربردار', 8: 'طراح آلبوم', 9: 'طراح آلبوم', 10: 'تدوینگر', 11: 'تدوینگر' })[id];
const pageOf = (items, extra) => Object.assign({ items, totalCount: items.length, lookups: lookups(), permissions: perms, currency: 'ریال' }, extra || {});

const camp = [
  { id: 1, title: 'جایزه معرفی موفق', event: 'referral_settled', target: 'both', active: true, rewardCredit: 2000000, rewardPoints: 20, rewardCoupon: 5, used: 14, expiry: 90, minAmount: 10000000, budget: 100000000 },
  { id: 2, title: 'هدیه تولد کودک', event: 'birthday', target: 'customer', active: true, rewardCredit: 0, rewardPoints: 10, rewardCoupon: 10, used: 9, expiry: 30, minAmount: 0, budget: 20000000 },
  { id: 3, title: 'بازگشت مشتری قدیمی', event: 'returning', target: 'customer', active: false, rewardCredit: 3000000, rewardPoints: 0, rewardCoupon: 0, used: 3, expiry: 60, minAmount: 15000000, budget: 30000000 },
  { id: 4, title: 'سومین پروژه', event: 'third_project', target: 'customer', active: true, rewardCredit: 5000000, rewardPoints: 50, rewardCoupon: 0, used: 2, expiry: 120, minAmount: 0, budget: 50000000 }
];
const members = [[101, 4500000, 120, 1, 3, 'ABC-1101'], [102, 2000000, 80, 0, 2, 'ABC-1102'], [103, 0, 30, 1, 1, 'ABC-1103'], [104, 6000000, 210, 2, 5, 'ABC-1104'], [105, 1000000, 45, 0, 1, 'ABC-1105'], [106, 2500000, 95, 1, 2, 'ABC-1106'], [107, 0, 15, 0, 0, 'ABC-1107'], [109, 3200000, 140, 1, 4, 'ABC-1109']]
  .map(([id, credit, points, couponCount, referrals, code]) => ({ id, title: F(id), code, credit, points, couponCount, referrals, active: id !== 107 }));
const tx = [
  [101, 'credit', 'award', 2000000, 'جایزه معرفی — خانواده کاظمی', '1405/09/26'], [104, 'points', 'award', 20, 'جایزه معرفی موفق', '1405/09/25'],
  [102, 'coupon', 'issue', 5, 'کوپن معرفی موفق', '1405/09/24'], [101, 'credit', 'redeem', 1000000, 'مصرف اعتبار در فاکتور ۱۰۱۲', '1405/09/22'],
  [106, 'points', 'award', 10, 'هدیه تولد', '1405/09/20'], [109, 'credit', 'adjust', 500000, 'اصلاح مدیریتی — جبران خطای ثبت', '1405/09/18'],
  [105, 'credit', 'award', 1000000, 'بازگشت مشتری قدیمی', '1405/09/15'], [103, 'points', 'redeem', 30, 'تبدیل امتیاز به تخفیف', '1405/09/12']
].map(([f, type, action, value, note, date], i) => ({ id: i + 1, familyId: f, familyTitle: F(f), type, action, value, note, date }));
const refs = [[101, 104, 'rewarded', '1405/09/10'], [102, 106, 'rewarded', '1405/09/02'], [104, 109, 'eligible', '1405/09/20'], [103, 107, 'pending', '1405/09/24'], [105, 108, 'rewarded', '1405/08/21']]
  .map(([a, b, status, date], i) => ({ id: i + 1, referrerTitle: F(a), referredTitle: F(b), status, date }));

const q = (id, title, kind, o) => Object.assign({ id, title, kind, required: true }, o || {});
const tplShoot = { id: 1, name: 'تجربه عکاسی و مراسم', projectStatusId: 8, isActive: true, hasUnpublishedChanges: false, draftQuestions: [q('a1', 'رفتار و برخورد پرسنل', 'stars'), q('a2', 'نظم و مدیریت زمان', 'stars'), q('a3', 'کیفیت تجربه عکاسی', 'stars', { isOverall: true }), q('a5', 'پیشنهاد یا انتقاد', 'text', { required: false })] };
const tplDel = { id: 2, name: 'کیفیت و تحویل پروژه', projectStatusId: 11, isActive: true, hasUnpublishedChanges: true, draftQuestions: [q('b1', 'کیفیت عکس‌ها و روتوش', 'stars'), q('b3', 'زمان آماده‌سازی و تحویل', 'stars'), q('b4', 'رضایت کلی از محصول نهایی', 'stars', { isOverall: true }), q('b5', 'توضیحات تکمیلی', 'text', { required: false })] };
[tplShoot, tplDel].forEach(t => { t.publishedVersion = { id: 'v' + t.id, number: 1, name: t.name, projectStatusId: t.projectStatusId, questions: t.draftQuestions, creationTime: '2026-12-01T08:00:00Z' }; });
const rules = [
  { id: 11, name: 'پس از شروع پروژه', projectStatusId: 8, projectTypeIds: [1, 2, 3], templateId: 1, delayHours: 2, receiver: 1, mode: 1, isActive: true, reminder: true },
  { id: 12, name: 'پس از تحویل کامل پروژه', projectStatusId: 11, projectTypeIds: [1, 2, 3, 4], templateId: 2, delayHours: 24, receiver: 1, mode: 2, isActive: true, reminder: true }
];
const surveySettings = { enabled: true, deliveryPolicy: 1, lowThreshold: 2, autoFollowup: true, followupAssigneeUserId: 4, followupWithinHours: 4, reminder: true, reminderHours: 48, expiryDays: 14, consentRequired: true, smsInitialText: 'مشتری عزیز، از همراهی شما سپاسگزاریم. لطفاً نظر خود را ثبت کنید: {SurveyLink}', smsReminderText: 'مشتری گرامی، لطفاً نظرسنجی آتلیه را تکمیل نمایید: {SurveyLink}' };
const wsProjects = [[201, 101, 'عکاسی خانواده', 'رضا کریمی', 'completed'], [202, 102, 'عروسی و عقد', 'مهدی صالحی', 'delivering'], [203, 104, 'عکاسی کودک', 'رضا کریمی', 'completed'], [204, 106, 'پرتره و پرسنلی', 'مهدی صالحی', 'shooting'], [205, 109, 'بارداری', 'رضا کریمی', 'completed']]
  .map(([id, f, kind, ph, stage]) => ({ id, title: F(f), kind, location: 'شعبه مرکزی', photographer: ph, film: id === 202, album: id !== 204, photoDelivered: stage === 'completed', filmDelivered: false, albumDelivered: false, stage }));
const inv = [[301, 201, 1, 'answered', '۱۴۰۵/۰۹/۱۸'], [302, 201, 2, 'answered', '۱۴۰۵/۰۹/۲۴'], [303, 203, 1, 'answered', '۱۴۰۵/۰۹/۲۰'], [304, 205, 2, 'sent', '۱۴۰۵/۰۹/۲۶'], [305, 202, 1, 'sent', '۱۴۰۵/۰۹/۲۷'], [306, 204, 1, 'queued', '']]
  .map(([id, projectId, templateId, status, sentAt]) => ({ id, projectId, templateId, ruleId: templateId === 1 ? 11 : 12, token: 'tok-' + id, status, channel: 'sms', sentAt, recipient: 'مادر', reminderCount: 0, templateVersionId: 'v' + templateId }));
const ans = [{ id: 401, invitationId: 301, ratings: { a1: 5, a2: 4, a3: 5 }, responses: { a1: 5, a2: 4, a3: 5, a5: 'همه‌چیز عالی بود، ممنون از تیم عکاسی.' }, comment: 'همه‌چیز عالی بود، ممنون از تیم عکاسی.', date: '۱۴۰۵/۰۹/۱۸' },
  { id: 402, invitationId: 302, ratings: { b1: 4, b3: 2, b4: 2 }, responses: { b1: 4, b3: 2, b4: 2, b5: 'زمان تحویل بیشتر از توافق اولیه شد.' }, comment: 'زمان تحویل بیشتر از توافق اولیه شد.', date: '۱۴۰۵/۰۹/۲۵' },
  { id: 403, invitationId: 303, ratings: { a1: 4, a2: 5, a3: 4 }, responses: { a1: 4, a2: 5, a3: 4 }, comment: '', date: '۱۴۰۵/۰۹/۲۰' }];

function route(method, pathname, qs, body) {
  const p = String(pathname).replace(/^\/+/, '');
  switch (p) {
    case 'Session/Roles': return ok(['Admin']);
    // ---- loyalty
    case 'Loyalty/Dashboard': return ok({ memberCount: 38, successfulReferrals: 14, totalCredit: 46500000, awardsIssued: 62, campaigns: camp.map(c => ({ title: c.title, used: c.used })), recentActivity: tx.slice(0, 5).map(x => ({ familyTitle: x.familyTitle, note: x.note, type: x.type, action: x.action, value: x.value })) });
    case 'Loyalty/Members': { const s = qs.get('search') || ''; const it = members.filter(m => !s || m.title.includes(s) || m.code.includes(s)); return ok({ items: it, totalCount: it.length }); }
    case 'Loyalty/Member': { const m = members.find(x => x.id === +qs.get('familyId')) || members[0]; return ok(Object.assign({}, m, { mobile: '09123456789', referrerTitle: F(104), coupons: ['کوپن ۵٪ معرفی'], transactions: tx.filter(x => x.familyId === m.id).concat(tx.slice(0, 2)).slice(0, 4) })); }
    case 'Loyalty/Campaigns': return ok(camp);
    case 'Loyalty/Transactions': return ok({ items: tx, totalCount: tx.length });
    case 'Loyalty/Referrals': return ok({ items: refs, totalCount: refs.length });
    case 'Loyalty/Settings': return ok({ credit: true, coupon: true, points: true, stacking: false, onlySettled: true, smsEnabled: true, defaultExpiry: 90, minAmount: 10000000, pointRatio: 1000000, pointValue: 50000, smsAward: 'سلام {name}، جایزه باشگاه برای شما صادر شد. موجودی: {balance}', smsExpire: '{name} عزیز، اعتبار شما تا تاریخ {date} معتبر است.', smsWelcome: '{name} عزیز، به باشگاه مشتریان آتلیه مهتاب خوش آمدید. کد معرف شما: {code}' });
    case 'Loyalty/EligibleReferrers': return ok(members.slice(0, 5).map(m => ({ id: m.id, title: m.title })));
    // ---- survey
    case 'SurveySetting/Get': return ok(surveySettings);
    case 'SurveyTemplate/GetAll': return ok([tplShoot, tplDel]);
    case 'SurveyRule/GetAll': return ok(rules);
    case 'SurveyWorkspace/Get': return ok({ settings: surveySettings, templates: [tplShoot, tplDel], rules, projects: wsProjects, invitations: inv, answers: ans, followups: [{ id: 501, answerId: 402, projectId: 201, status: 'open', assignee: 'نیلوفر اکبری', note: 'تماس با خانواده و بررسی علت تأخیر', due: '۱۴۰۵/۰۹/۲۸' }], sms: inv.map((i, k) => ({ id: k + 1, inviteId: i.id, status: i.status === 'queued' ? 'queued' : i.status === 'sent' ? 'sent' : 'delivered', message: i.templateId === 1 ? 'درخواست نظرسنجی تجربه عکاسی' : 'درخواست نظرسنجی تحویل پروژه', date: i.sentAt || '۱۴۰۵/۰۹/۲۸' })), statuses: D.statuses.map(s => ({ id: s.id, title: s.title })) });
    // ---- commission / execution
    case 'ExecutionRole/GetAll': return ok(pageOf(lookups().roles.map((r, i) => ({ id: r.id, title: r.title, active: true, required: i < 3, commissionEligible: true, displayOrder: i })), {}));
    case 'ExecutionPerformance/Grid': {
      const rows = [[5, 'عکاس', 201, 'confirmed'], [6, 'عکاس', 202, 'confirmed'], [7, 'تصویربردار', 202, 'confirmed'], [8, 'طراح آلبوم', 203, 'confirmed'], [10, 'تدوینگر', 202, 'assigned'], [5, 'عکاس', 203, 'confirmed'], [9, 'طراح آلبوم', 205, 'unconfirmed'], [6, 'عکاس', 204, 'confirmed']];
      const items = rows.map(([pid, role, proj, state], i) => ({ id: 'a' + i, personnelTitle: D.staff.find(s => s.id === pid).title, roleTitle: role, projectTitle: 'پروژه ' + F(D.projects.find(x => x.id === proj) ? D.projects.find(x => x.id === proj).familyId : 101), timeTitle: 'تایم ' + (i % 3 + 1), completedAtShamsi: '1405/09/' + (20 + i), actorTitle: 'نیلوفر اکبری', state, stateTitle: { confirmed: 'انجام تأییدشده', assigned: 'تخصیص بدون تأیید', unconfirmed: 'انجام بدون تأیید مسئول' }[state] }));
      return ok(pageOf(items, { summary: { confirmedCount: 6, distinctTimeCount: 7, distinctProjectCount: 5, unconfirmedCount: 1 } }));
    }
    case 'CommissionRule/GetAll': return ok(pageOf([
      { id: 'r1', title: 'پورسانت عکاس — هر تایم', roleTitle: 'عکاس', calculationMode: 'time', formulaType: 'fixed', formulaTitle: 'مبلغ ثابت ۸٬۰۰۰٬۰۰۰', effectiveFrom: '1405/01/01', effectiveTo: null, versionLabel: 'نسخه ۲ — منتشرشده', state: 'published' },
      { id: 'r2', title: 'پورسانت طراح آلبوم', roleTitle: 'طراح آلبوم', calculationMode: 'person', formulaType: 'percent', formulaTitle: '۵٪ از مبلغ پروژه', effectiveFrom: '1405/03/01', effectiveTo: null, versionLabel: 'نسخه ۱ — منتشرشده', state: 'published' },
      { id: 'r3', title: 'پورسانت تدوینگر', roleTitle: 'تدوینگر', calculationMode: 'pool', formulaType: 'fixed', formulaTitle: 'مبلغ ثابت ۶٬۰۰۰٬۰۰۰', effectiveFrom: '1405/10/01', effectiveTo: null, versionLabel: 'پیش‌نویس', state: 'draft' }]));
    case 'Commission/CalculationContext': return ok({ permissions: perms, lookups: lookups(), currency: 'ریال' });
    case 'Commission/Preview': return ok({ previewId: 'p1', version: 1, currency: 'ریال', totalAmount: 38000000, eligibleCount: 6, expiresAtLabel: 'تا ۳۰ دقیقه دیگر', excluded: [{ title: 'تایم ۲ — خانواده قاسمی', reason: 'مسئول اجرا تأیید نشده است' }],
      lines: [['رضا کریمی', 'عکاس', 'خانواده احمدی', 'time', 8000000], ['مهدی صالحی', 'عکاس', 'عروسی رضایی', 'time', 16000000], ['مریم طاهری', 'طراح آلبوم', 'خانواده کاظمی', 'person', 6000000], ['پوریا عباسی', 'تدوینگر', 'عروسی رضایی', 'pool', 8000000]].map(([n, r, pr, m, amt], i) => ({ id: 'l' + i, personnelTitle: n, roleTitle: r, projectTitle: pr, timeIds: [i + 1], basisLabel: 'تایم‌های انجام‌شده', rateLabel: 'نرخ پایه', calculationMode: m, amount: amt, approvable: true })) });
    case 'Commission/Payables': return ok(pageOf([['رضا کریمی', 'عکاس', 'خانواده احمدی', 8000000, 0], ['مهدی صالحی', 'عکاس', 'عروسی رضایی', 16000000, 6000000], ['مریم طاهری', 'طراح آلبوم', 'خانواده کاظمی', 6000000, 0], ['پوریا عباسی', 'تدوینگر', 'عروسی رضایی', 8000000, 8000000]].map(([n, r, pr, a, paid], i) => ({ id: 'y' + i, personnelTitle: n, roleTitle: r, projectTitle: pr, approvedAmount: a, paidAmount: paid, remainingAmount: a - paid })), { summary: { approvedAmount: 38000000, paidAmount: 14000000, payableAmount: 24000000, personnelCount: 4 } }));
    case 'Commission/Settlements': return ok(pageOf([{ personnelTitle: 'پوریا عباسی', dateShamsi: '1405/09/25', amount: 8000000, cashBankTitle: 'بانک ملت – حساب آتلیه', reference: '7731205', statusTitle: 'ثبت‌شده' }]));
    // ---- templates & customer panel
    case 'ContractTemplate/Fields': return ok([{ key: 'CustomerName', title: 'نام مشتری' }, { key: 'ProjectTitle', title: 'عنوان پروژه' }, { key: 'FinalPrice', title: 'مبلغ نهایی' }, { key: 'Date', title: 'تاریخ' }]);
    case 'InvoiceTemplate/Fields': return ok([{ key: 'InvoiceNumber', title: 'شماره فاکتور' }, { key: 'CustomerName', title: 'نام مشتری' }, { key: 'FinalPrice', title: 'مبلغ نهایی' }, { key: 'Date', title: 'تاریخ' }]);
    case 'InvoiceTemplate/PrintData': return ok({ invoiceNumber: '1012', date: '1405/09/26', customerName: 'سارا احمدی', items: [{ title: 'عکاسی خانواده — ۲ ساعت', quantity: 1, price: 8000000 }, { title: 'آلبوم ۳۰×۳۰', quantity: 1, price: 3000000 }], finalPrice: 11000000, paid: 5000000, balance: 6000000 });
    case 'Project/GetCustomerProjects': { const pics = (n, base) => Array.from({ length: n }, (_, i) => ({ id: base + i, title: String(base + i), codes: String(1000 + base + i).padStart(6, '0'), url: '', hasFeedback: i < 2, isApproved: i === 0, rejectionReason: '' })); return ok({ customerName: 'سارا احمدی', debitPrice: 6000000, projects: [{ id: 201, title: 'عکاسی خانواده', statusTitle: 'در حال انجام', statusColor: '#119bee', deliverDate: '1405/10/10', pictures: pics(12, 1) }, { id: 207, title: 'عکاسی کودک', statusTitle: 'موفق', statusColor: '#14956f', deliverDate: '1405/07/20', pictures: pics(6, 40) }] }); }
    case 'Help/Toc': { const fs = require('fs'), pth = require('path'); const dir = pth.resolve(__dirname, '..', '..', '..', 'assets/help'); return ok(fs.readdirSync(dir).filter(n => n.endsWith('.json') && !n.startsWith('_')).map(n => JSON.parse(fs.readFileSync(pth.join(dir, n), 'utf8').replace(/^\uFEFF/, ''))).filter(d => d.audience === 0).map(d => ({ pageKey: d.pageKey, title: d.title, category: d.category, snippet: d.content.summary }))); }
    case 'Help/Search': return ok([]);
    case 'ShortUrl/Click': return ok({ title: 'عکاسی خانواده', text: '<ol><li>تأخیر بیش از ۱۵ دقیقه در حضور، از زمان تایم کسر می‌شود.</li><li>تغییر زمان نوبت تا ۴۸ ساعت قبل ممکن است.</li><li>تحویل عکس‌ها در موعد مقرر در قرارداد انجام می‌شود.</li></ol>' });
    case 'CustomerProfile/Get': return ok({ familyId: +(qs.get('familyId') || 101), title: 'سارا احمدی', code: '101', active: true, registeredDate: '1405/06/12', acquisitionSource: 'معرفی دوستان', tags: ['مشتری ویژه', 'عکاسی خانواده'], allowedSections: ['overview', 'family', 'projects', 'finance'], currencyUnit: 'ریال', actions: { edit: true, booking: true, project: true, followup: true, sms: true, backToFamilies: true }, summary: { netSales: 24000000, balanceStatus: 'debtor', balanceAmount: 6000000, projectCount: 3, openProjects: 1, satisfaction: 4.5, surveyCount: 2 } });
    case 'CustomerProfile/Section': { const s = qs.get('section'); const fid = qs.get('familyId') || 101; if (s === 'overview') return ok({ familyId: +fid, section: 'overview', contacts: [{ label: 'موبایل مادر', value: '09123456789' }, { label: 'موبایل پدر', value: '09121000101' }], nextActions: [{ section: 'projects', title: 'تحویل آلبوم', description: 'آلبوم خانواده در مرحله طراحی است', date: '1405/10/10' }], recentEvents: [{ section: 'finance', title: 'دریافت ۵٬۰۰۰٬۰۰۰ ریال', description: 'پرداخت حضوری با کارت‌خوان', date: '1405/09/26' }, { section: 'projects', title: 'ثبت پروژه عکاسی خانواده', description: 'کد پروژه 1405-0141', date: '1405/06/12' }], insights: [] }); return ok({ familyId: +fid, section: s, groups: [], rows: [], totalCount: 0 }); }    default: return undefined;
  }
}
module.exports = { route };
