'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'newtenant', file: 'Panels/Admin/NewTenant.aspx', audience: 1, title: 'افزودن مشتری جدید', category: 'مدیریت سامانه', order: 20,
  summary: 'ثبت آتلیهٔ جدید در سامانه با اطلاعات مدیر، کسب‌وکار، دامنه و آدرس، و در صورت وجود، معرف آن.',
  prerequisites: [{ text: 'فقط مدیر پلتفرم.' }, { text: 'دامنهٔ آتلیه از قبل مشخص و به سامانه متصل شده باشد.' }],
  sections: [
    { key: 'fields', title: 'فیلدها', html: ul(['اطلاعات مدیر و ارتباط: نام کامل، موبایل، تلفن', 'اطلاعات کسب‌وکار: نام، دامنه، وب‌سایت', 'آدرس: استان، شهر، کد پستی، نشانی', 'وضعیت: فعال یا غیرفعال', 'معرف: جست‌وجو و انتخاب مشتری معرف (اختیاری)']) + p('پیش‌نمایش سمت چپ همزمان با تایپ به‌روز می‌شود.') }
  ],
  steps: [
    { t: 'nt-name', sel: '#txtFullName', title: 'نام مدیر', html: p('نام کامل مدیر آتلیه.') },
    { t: 'nt-mobile', sel: '#txtMobile', title: 'موبایل', html: p('شمارهٔ موبایل مدیر.') },
    { t: 'nt-business', sel: '#txtBusinessName', title: 'نام کسب‌وکار', html: p('نام آتلیه.') },
    { t: 'nt-domain', sel: '#txtDomain', title: 'دامنه', html: p('دامنه‌ای که آتلیه با آن وارد می‌شود؛ سامانه آتلیه را از روی آن تشخیص می‌دهد.') },
    { t: 'nt-referrer', sel: '#referrerSearch', title: 'معرف', html: p('اگر آتلیه توسط مشتری دیگری معرفی شده، اینجا انتخاب کنید.') }
  ],
  examples: [{ title: 'آتلیهٔ تازه', html: p('آتلیه‌ای با دامنهٔ خودش ثبت می‌شود.'), values: [{ field: 'نام کامل', value: 'سارا رضایی' }, { field: 'موبایل', value: '09121234567' }, { field: 'کسب‌وکار', value: 'آتلیه مهتاب' }, { field: 'دامنه', value: 'mahtab.example.ir' }], result: 'آتلیه ثبت و در فهرست مشتریان دیده می‌شود.' }],
  faq: [{ question: 'دامنه تکراری است؟', html: p('هر دامنه فقط به یک آتلیه تعلق دارد.') }],
  errors: [{ message: 'دسترسی ندارید', meaning: 'فقط مدیر پلتفرم.', fix: 'با حساب مدیر پلتفرم وارد شوید.' }],
  nextSteps: [{ text: 'مدیریت مشتریان', linkPage: 'managetenants' }]
};
