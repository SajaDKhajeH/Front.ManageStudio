/* Sample answer of GET /StaffDay/Get for the help screenshots: one working day of a made-up studio. */
'use strict';
const item = (time, kind, key, title, detail, customer, familyId, projectId, projectCode, changes) => ({ time, kind, key, title, detail: detail || null, customer: customer || null, familyId: familyId || null, projectId: projectId || null, projectCode: projectCode || null, bySupport: false, changes: changes || [] });
const change = (label, from, to) => ({ label, from, to });
const roles = [{ id: 1, title: 'مدیر' }, { id: 3, title: 'طراح' }, { id: 4, title: 'عکاس' }, { id: 5, title: 'منشی' }, { id: 7, title: 'تدوینگر' }];
const people = [
  { id: 4, name: 'نیلوفر اکبری', roles: [roles[3]], signIn: '09:04', openSince: null, lastAt: '17:42',
    counts: [{ key: 'edit', title: 'ویرایش', count: 3 }, { key: 'delete', title: 'حذف', count: 1 }, { key: 'cancel', title: 'لغو نوبت', count: 1 }, { key: 'appointment', title: 'نوبت', count: 1 }, { key: 'followup', title: 'پیگیری', count: 1 }, { key: 'receipt', title: 'دریافت وجه', count: 1 }],
    items: [
      item('17:42', 'work', 'followup', 'پیگیری ثبت کرد', 'فروش، تماس برای انتخاب عکس، پیگیری بعدی: 1405/09/30', 'خانواده رضایی', 1),
      item('16:50', 'edit', 'edit', 'فاکتور 1042 را ویرایش کرد', null, 'خانواده مرادی', 2, 12, '1405-0131', [change('قلم آلبوم ۳۰×۳۰', '1 عدد، 3,500,000 تومان', '2 عدد، 7,000,000 تومان'), change('تخفیف', '0 تومان', '500,000 تومان'), change('مبلغ نهایی', '8,500,000 تومان', '11,500,000 تومان')]),
      item('16:15', 'work', 'appointment', 'نوبت ثبت کرد', 'نوزاد، 1405/10/18، ساعت 10:00، سالن ۱', 'خانواده کریمی', 3),
      item('15:30', 'edit', 'edit', 'نوبت 1405/10/12 11:00 را ویرایش کرد', null, 'خانواده شریفی', 4, null, null, [change('تاریخ', '1405/10/12', '1405/10/15'), change('ساعت', '11:00', '16:00'), change('سالن', 'سالن ۱', 'سالن ۲'), change('توضیحات', null, 'با مادربزرگ می‌آیند')]),
      item('13:05', 'cancel', 'cancel', 'نوبت را لغو کرد', 'تولد، 1405/10/03، ساعت 12:00، علت: بیماری کودک', 'خانواده یزدی', 5),
      item('12:10', 'work', 'receipt', 'بیعانه ثبت کرد', '2,000,000 تومان، کارت‌خوان', 'خانواده کریمی', 3),
      item('11:20', 'delete', 'delete', 'هزینه لوازم دکور را حذف کرد', 'مبلغ: 800,000 تومان، تاریخ: 1405/09/27'),
      item('09:30', 'edit', 'edit', 'اطلاعات مشتری را ویرایش کرد', null, 'خانواده فتحی', 6, null, null, [change('موبایل (مادر)', '09120000001', '09120000002'), change('تلفن', '02100000000', null)])] },
  { id: 7, name: 'مریم طاهری', roles: [roles[1]], signIn: '10:12', openSince: null, lastAt: '18:05', counts: [{ key: 'edit', title: 'ویرایش', count: 1 }, { key: 'done', title: 'کار تمام‌شده', count: 1 }, { key: 'step', title: 'تغییر مرحله', count: 1 }, { key: 'return', title: 'برگشت کار', count: 1 }],
    items: [
      item('18:05', 'done', 'done', 'کار عکس را تمام کرد', 'تایم 1405/09/12', 'خانواده رضایی', 1, 11, '1405-0128'),
      item('16:30', 'work', 'step', 'کار عکس را به مرحله بعد برد', 'از «انتخاب عکس» به «روتوش»', 'خانواده مرادی', 2, 12, '1405-0131'),
      item('14:00', 'work', 'return', 'کار آلبوم را برای اصلاح برگرداند', 'از «چاپ» به «طراحی»، علت: مشتری عکس جلد را عوض کرد', 'خانواده یزدی', 5, 15, '1405-0119'),
      item('13:45', 'edit', 'edit', 'پروژه 1405-0125 را ویرایش کرد', null, 'خانواده فتحی', 6, 16, '1405-0125', [change('تحویل عکس (1405/09/20 10:00)', '1405/10/05', '1405/10/12')])] },
  { id: 8, name: 'پوریا عباسی', roles: [roles[4]], signIn: null, openSince: '1405/09/27', lastAt: '15:20', counts: [{ key: 'step', title: 'تغییر مرحله', count: 1 }],
    items: [item('15:20', 'work', 'step', 'کار فیلم را شروع کرد', 'به «تدوین»', 'خانواده کریمی', 3, 13, '1405-0133')] },
  { id: 5, name: 'رضا کریمی', roles: [roles[2]], signIn: '09:40', openSince: null, lastAt: null, counts: [{ key: 'session', title: 'نوبت در برنامهٔ روز', count: 2 }],
    items: [item('10:00', 'plan', 'session', 'نوبت داشت', 'عکاس، سالن ۱', 'خانواده امینی', 7, 17, '1405-0135'), item('12:00', 'plan', 'session', 'نوبت داشت', 'نوزاد، سالن ۱، در شیفت', 'خانواده فتحی', 6)] },
  { id: 1, name: 'علیرضا مهتابی', roles: [roles[0]], signIn: '08:55', openSince: null, lastAt: null, counts: [], items: [] }
];
module.exports = q => {
  const role = +(q.get('roleId') || 0), list = role ? people.filter(p => p.roles.some(r => r.id === role)) : people, sum = key => list.reduce((n, p) => n + p.counts.filter(c => key.includes(c.key)).reduce((m, c) => m + c.count, 0), 0);
  const gone = role && role !== 3 ? [] : [{ id: 9, name: 'کیان فرهادی', roles: [roles[1]], lastSignIn: '1405/09/27 09:15' }];
  return { data: { date: '1405/09/28', title: 'پنجشنبه 28 آذر 1405', today: '1405/09/28', previous: '1405/09/27', next: null, now: '18:10', editsSince: '1405/09/01',
    totals: { signedIn: list.length, staff: list.length + gone.length, edits: sum(['edit', 'delete', 'cancel']), done: sum(['done']), appointments: sum(['appointment']), followups: sum(['followup']), receipts: sum(['receipt']) }, roles, people: list, absent: gone }, success: true, isFailure: false, message: null };
};
