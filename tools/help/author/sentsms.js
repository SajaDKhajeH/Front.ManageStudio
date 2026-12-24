'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'sentsms', file: 'SentSms.aspx', title: 'پیامک‌های ارسالی', category: 'پیامک', order: 30,
  summary: 'همهٔ پیامک‌های ارسالی را با وضعیت (موفق/ناموفق) ببینید و پیامک‌های ناموفق را دوباره بفرستید.',
  prerequisites: [{ text: 'پیامکی ارسال شده باشد.', linkPage: 'sendsms' }],
  sections: [
    { key: 'filters', title: 'فیلتر', html: ul(['جستجو', 'از/تا تاریخ ثبت', 'مشتری', 'ثبت‌کننده', 'فقط پیامک‌های در صف/ناموفق']) },
    { key: 'retry', title: 'ارسال مجدد', html: p('پیامک ناموفق را تک‌تک «ارسال مجدد» کنید، یا چند مورد را انتخاب و «تلاش مجدد انتخاب‌شده‌ها»، یا «تلاش مجدد همه پیامک‌های ناموفق». متن خطای ارسال در پنجرهٔ جزئیات دیده می‌شود.') }
  ],
  steps: [
    { t: 'ss-search', sel: '#filterInput', title: 'جستجو', html: p('شماره یا متن.') },
    { t: 'ss-customer', sel: '#selector_familyDisplay', title: 'مشتری', html: p('پیامک‌های یک مشتری.') },
    { t: 'ss-only-queued', sel: '#filter_OnlyQueued', title: 'پیامک‌های ناموفق', html: p('فقط پیامک‌هایی که ارسال نشده‌اند.') },
    { t: 'ss-select', sel: '#ssSelectAll', title: 'انتخاب', html: p('برای ارسال مجدد گروهی.') }
  ],
  examples: [{ title: 'ارسال مجدد ناموفق‌ها', html: p('پیامک‌های دیروز به دلیل قطعی ارسال نشدند.'), values: [{ field: 'فیلتر', value: 'پیامک‌های ناموفق' }, { field: 'کار', value: 'تلاش مجدد همه' }], result: 'پیامک‌ها دوباره در صف ارسال قرار می‌گیرند.' }],
  faq: [{ question: 'چرا پیامک ناموفق شد؟', html: p('متن خطا را در جزئیات ببینید؛ معمولاً شمارهٔ نامعتبر یا مشکل سرویس پیامک است.') }],
  errors: [{ message: 'پیامکی پیدا نشد', meaning: 'با فیلتر فعلی چیزی نیست.', fix: 'فیلترها را بردارید.' }],
  nextSteps: [{ text: 'صف پیامک', linkPage: 'queuesms' }]
};
