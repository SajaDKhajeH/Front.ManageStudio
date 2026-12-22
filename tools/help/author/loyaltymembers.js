'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
const JS = 'assets/js/loyalty/loyalty-app.js';
module.exports = {
  key: 'loyaltymembers', file: 'LoyaltyMembers.aspx', title: 'اعضای باشگاه', category: 'ارتباط با مشتری', order: 30,
  summary: 'پروندهٔ وفاداری هر خانواده: اعتبار، امتیاز، کوپن‌های فعال، کد معرف و تراکنش‌های اخیر.',
  prerequisites: [{ text: 'باشگاه روشن باشد.', linkPage: 'settings', linkSection: 'club' }],
  sections: [
    { key: 'list', title: 'فهرست', html: p('جستجو با عنوان خانواده، کد معرف یا موبایل؛ فیلتر وضعیت (همه، فعال، غیرفعال). هر ردیف کد معرف و تعداد معرفی را نشان می‌دهد؛ «مشاهده پرونده» جزئیات را باز می‌کند.') },
    { key: 'file', title: 'پروندهٔ عضو', html: ul(['اعتبار قابل استفاده و امتیاز باشگاه', 'معرف این خانواده (یا «بدون معرف ثبت‌شده»)', 'کوپن‌های فعال', 'تراکنش‌های اخیر', 'دکمهٔ «اصلاح موجودی» (مدیر) و «مشاهده مشتری»']) }
  ],
  steps: [
    { t: 'loy-search', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-search"', title: 'جستجوی اعضا', html: p('عنوان خانواده، کد معرف یا موبایل.') },
    { t: 'loy-filter', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-filter"', title: 'وضعیت', html: p('همه اعضا، فعال یا غیرفعال.') }
  ],
  examples: [{ title: 'پیدا کردن عضو با کد معرف', html: p('مشتری می‌گوید کد معرفش را به دوستش داده است.'), values: [{ field: 'جستجو', value: 'کد معرف مشتری' }], result: 'خانوادهٔ مربوط با کد معرف و تعداد معرفی‌ها نمایش داده می‌شود.' }],
  faq: [{ question: 'مشتری پیدا نشد؟', html: p('«مشتری مطابق جست‌وجوی شما پیدا نشد» یعنی عبارت را کوتاه‌تر کنید یا وضعیت را «همه» بگذارید.') }],
  errors: [{ message: 'دریافت اعضا انجام نشد.', meaning: 'پاسخ سرور نیامد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'تراکنش‌ها', linkPage: 'loyaltytransactions' }, { text: 'مشتریان', linkPage: 'family' }]
};
