'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
const JS = 'assets/js/loyalty/loyalty-app.js';
module.exports = {
  key: 'loyaltytransactions', file: 'LoyaltyTransactions.aspx', title: 'تراکنش‌ها و گزارش‌های باشگاه', category: 'ارتباط با مشتری', order: 50,
  summary: 'دفتر رویدادهای باشگاه (صدور، مصرف، انقضا، اصلاح) و گزارش معرفی مشتریان؛ اصلاح دستی موجودی با دلیل ثبت‌شده.',
  prerequisites: [{ text: 'باشگاه روشن باشد.', linkPage: 'settings', linkSection: 'club' }],
  sections: [
    { key: 'ledger', title: 'دفتر تراکنش‌ها', html: p('این دفتر تغییرناپذیر است: حذف و ویرایش مجاز نیست و اصلاحات با رویداد جبرانی ثبت می‌شوند. هر ردیف: نوع (اعتبار، امتیاز، کوپن)، رویداد (صدور، ایجاد، مصرف، اصلاح مدیریتی، برگشت، انقضا)، مقدار، توضیحات و تاریخ.') },
    { key: 'adjust', title: 'اصلاح موجودی (مدیر)', html: ol(['«اصلاح موجودی» را بزنید.', 'خانواده را جستجو (حداقل دو حرف) و انتخاب کنید.', 'مقدار (مثبت یا منفی) و دلیل اصلاح (اجباری، حداقل ۸ حرف) را بنویسید.', '«ثبت اصلاح» را بزنید.']) },
    { key: 'referrals', title: 'گزارش معرفی مشتریان', html: p('پایین صفحه: معرف و مشتریِ معرفی‌شده. معرف هنگام ثبت مشتری در فرم ثبت وارد می‌شود. گزارش قدیمی «معرفی‌ها» اکنون همین‌جاست.') }
  ],
  steps: [
    { t: 'loy-new-adjust', title: 'اصلاح موجودی', html: p('فقط مدیر؛ مقدار و دلیل اجباری است.') },
    { t: 'loy-search', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-search"', title: 'جست‌وجو', html: p('نام خانواده یا توضیحات.') },
    { t: 'loy-filter', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-filter"', title: 'نوع', html: p('اعتبار، امتیاز یا کوپن.') },
    { t: 'loy-referrals-report', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-referrals-report"', title: 'گزارش معرفی مشتریان', html: p('چه کسی چه کسی را معرفی کرده است.') }
  ],
  examples: [{ title: 'اصلاح اعتبار', html: p('اعتبار خانواده به‌خاطر خطای ثبت ۵۰,۰۰۰ کم‌تر است.'), values: [{ field: 'خانواده', value: 'احمدی' }, { field: 'مقدار', value: '50000' }, { field: 'دلیل', value: 'اصلاح خطای ثبت جایزه معرفی' }], result: 'یک رویداد «اصلاح مدیریتی» در دفتر ثبت می‌شود.' }],
  faq: [{ question: 'اصلاح را اشتباه زدم؛ حذف کنم؟', html: p('حذف ممکن نیست؛ یک اصلاح با مقدار مخالف ثبت کنید.') }],
  errors: [{ message: 'مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.', meaning: 'مقدار صفر/غیرعدد یا دلیل کوتاه است.', fix: 'عدد صحیح غیرصفر و دلیل ۸ حرفی یا بیشتر بنویسید.' }, { message: 'ابتدا خانواده را انتخاب کنید.', meaning: 'خانواده‌ای انتخاب نشده.', fix: 'از نتایج جستجو انتخاب کنید.' }, { message: 'دریافت تراکنش‌ها انجام نشد.', meaning: 'پاسخ سرور نیامد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'اعضای باشگاه', linkPage: 'loyaltymembers' }]
};
