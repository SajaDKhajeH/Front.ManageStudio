'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'tenantclub', file: 'Panels/Admin/TenantClub.aspx', audience: 1, title: 'باشگاه مشتریان سامانه', category: 'مدیریت سامانه', order: 50,
  summary: 'مدیریت برنامهٔ معرفی و پاداش آتلیه‌ها: معرفی‌ها، پاداش‌ها، گزارش و سیاست.',
  prerequisites: [{ text: 'فقط مدیر پلتفرم.' }],
  sections: [
    { key: 'tabs', title: 'تب‌ها', html: ul(['معرفی‌ها: ثبت و تأیید معرفی آتلیه‌ها', 'پاداش‌ها: پاداش‌های ثبت‌شده', 'گزارش‌ها: تعداد، واجد شرایط، نرخ و پیشرفت؛ با «خروجی»', 'سیاست: شرط، پاداش پیش‌فرض و سقف درصد']) }
  ],
  steps: [
    { t: 'tc-add-ref', sel: '#clubAddReferral', title: 'افزودن معرفی', html: p('معرف و معرفی‌شده را ثبت کنید.') },
    { dyn: true, t: 'tc-add-reward', sel: '#clubAddReward', title: 'افزودن پاداش', html: p('پاداشی برای یک معرف ثبت کنید.') },
    { dyn: true, t: 'tc-export', sel: '#clubExport', title: 'خروجی', html: p('گزارش را دانلود کنید.') },
    { dyn: true, t: 'tc-save-policy', sel: '#clubSavePolicy', title: 'ذخیرهٔ سیاست', html: p('شرط و پاداش پیش‌فرض اعمال می‌شود.') }
  ],
  examples: [{ title: 'ثبت یک معرفی', html: p('آتلیه‌ای توسط مشتری قدیمی معرفی شده.'), values: [{ field: 'معرف', value: 'آتلیه مهتاب' }, { field: 'معرفی‌شده', value: 'آتلیه نیلوفر' }], result: 'در تب معرفی‌ها با وضعیت در انتظار دیده می‌شود.' }],
  faq: [{ question: 'برچسب حالت آزمایشی؟', html: p('بخش‌هایی از این صفحه ممکن است هنوز به سرور وصل نباشد.') }],
  errors: [{ message: 'دسترسی ندارید', meaning: 'فقط مدیر پلتفرم.', fix: 'با حساب مدیر پلتفرم وارد شوید.' }],
  nextSteps: [{ text: 'مدیریت مشتریان', linkPage: 'managetenants' }]
};
