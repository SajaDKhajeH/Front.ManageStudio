'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'loyaltyguide', file: 'LoyaltyGuide.aspx', title: 'راهنمای آموزشی باشگاه مشتریان', category: 'ارتباط با مشتری', order: 70,
  summary: 'راهنمای مصور و کامل باشگاه مشتریان در همین صفحه نمایش داده می‌شود (فایل راهنمای قبلی).',
  prerequisites: [{ text: 'باشگاه در تنظیمات روشن باشد.', linkPage: 'settings', linkSection: 'club' }],
  sections: [{ key: 'about', title: 'این صفحه', html: p('راهنمای کامل داخل کادر همین صفحه است. برای آموزش گام‌به‌گام هر صفحه از دکمهٔ «سوالی دارید؟» همان صفحه استفاده کنید: ' + go('loyaltydashboard', 'داشبورد') + '، ' + go('loyaltycampaigns', 'کمپین‌ها') + '، ' + go('loyaltymembers', 'اعضا') + '، ' + go('loyaltytransactions', 'تراکنش‌ها') + ' و ' + go('loyaltysettings', 'تنظیمات') + '.') }],
  steps: [{ t: 'loy-guide', sel: '~class="lc-doc-frame"', title: 'راهنمای باشگاه', html: p('راهنمای کامل باشگاه مشتریان در این کادر است.') }],
  examples: [{ title: 'شروع کار با باشگاه', html: p('اولین‌بار باشگاه را راه‌اندازی می‌کنید.'), values: [{ field: 'مسیر', value: 'تنظیمات ← روشن‌کردن باشگاه ← کمپین جدید' }], result: 'باشگاه آماده می‌شود.' }],
  faq: [{ question: 'کادر خالی است؟', html: p('صفحه را تازه کنید.') }],
  errors: [],
  nextSteps: [{ text: 'داشبورد باشگاه', linkPage: 'loyaltydashboard' }]
};
