'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
const JS = 'assets/js/loyalty/loyalty-app.js';
module.exports = {
  key: 'loyaltyreferrals', file: 'LoyaltyReferrals.aspx', title: 'گزارش معرفی‌ها', category: 'ارتباط با مشتری', order: 60,
  summary: 'این صفحه جابه‌جا شده است: گزارش معرفی‌ها اکنون پایین صفحهٔ «تراکنش‌ها و گزارش‌های باشگاه» است.',
  prerequisites: [{ text: 'باشگاه روشن باشد.', linkPage: 'settings', linkSection: 'club' }],
  sections: [{ key: 'moved', title: 'کجا بروم؟', html: p('دکمهٔ «مشاهده گزارش معرفی‌ها» شما را به ' + go('loyaltytransactions', 'تراکنش‌ها') + ' می‌برد؛ گزارش معرفی در همان صفحه است.') }],
  steps: [],
  examples: [{ title: 'دیدن معرفی‌ها', html: p('می‌خواهید بدانید چه کسی چند نفر را معرفی کرده.'), values: [{ field: 'مسیر', value: 'باشگاه ← تراکنش‌ها ← گزارش معرفی مشتریان' }], result: 'فهرست معرف و مشتری معرفی‌شده.' }],
  faq: [{ question: 'چرا این صفحه خالی است؟', html: p('فقط به صفحهٔ جدید هدایت می‌کند.') }],
  errors: [],
  nextSteps: [{ text: 'تراکنش‌ها و گزارش معرفی', linkPage: 'loyaltytransactions' }]
};
