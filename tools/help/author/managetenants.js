'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'managetenants', file: 'Panels/Admin/ManageTenants.aspx', audience: 1, title: 'مدیریت مشتریان سامانه', category: 'مدیریت سامانه', order: 10,
  summary: 'فهرست آتلیه‌های مشتری سامانه، جست‌وجو و فیلتر، مشاهدهٔ مشخصات و دامنه، شمار معرفی‌ها و خروجی فهرست.',
  prerequisites: [{ text: 'فقط مدیر پلتفرم.' }],
  sections: [
    { key: 'list', title: 'فهرست و فیلتر', html: p('شاخص‌های بالا: کل مشتریان، صفحهٔ فعلی، دامنه‌ها و معرفی‌ها. با جست‌وجو و «اعمال فیلتر» فهرست را محدود کنید و «پاک کردن» آن را برمی‌گرداند.') },
    { key: 'drawer', title: 'پروندهٔ مشتری', html: p('با باز کردن هر ردیف نام، کسب‌وکار، موبایل، دامنه، تلفن، تاریخ تولد مدیر، وب‌سایت، سایت نوبت‌دهی، نشانی و تعداد معرفی‌ها دیده می‌شود.') },
    { key: 'export', title: 'خروجی', html: p('«خروجی صفحهٔ جاری» فهرست نمایش‌داده‌شده را دانلود می‌کند.') }
  ],
  steps: [
    { t: 'mt-new', sel: '#btnNewCustomer', title: 'مشتری جدید', html: p('به فرم افزودن مشتری می‌رود.') },
    { t: 'mt-search', sel: '#filterInput', title: 'جست‌وجو', html: p('نام، کسب‌وکار، موبایل یا دامنه.') },
    { t: 'mt-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتیجه را به‌روز می‌کند.') },
    { t: 'mt-export', sel: '#btnExportCurrent', title: 'خروجی', html: p('فهرست فعلی را دانلود کنید.') }
  ],
  examples: [{ title: 'پیدا کردن مشتری با دامنه', html: p('می‌خواهید آتلیه‌ای را با دامنه‌اش پیدا کنید.'), values: [{ field: 'جست‌وجو', value: 'mahya.ir' }], result: 'فقط ردیف‌های مطابق دیده می‌شوند.' }],
  faq: [{ question: 'برچسب «آزمایشی» چیست؟', html: p('یعنی صفحه با داده‌ٔ نمایشی کار می‌کند و به سرور واقعی وصل نیست.') }],
  errors: [{ message: 'دسترسی ندارید', meaning: 'فقط مدیر پلتفرم.', fix: 'با حساب مدیر پلتفرم وارد شوید.' }],
  nextSteps: [{ text: 'افزودن مشتری', linkPage: 'newtenant' }]
};
