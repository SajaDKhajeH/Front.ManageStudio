'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'queuesms', file: 'QueueSMS.aspx', title: 'صف پیامک', category: 'پیامک', order: 10,
  summary: 'پیامک‌هایی که برای ارسال در آینده زمان‌بندی شده‌اند (مثل یادآوری نوبت) را ببینید، فوری بفرستید یا از صف حذف کنید.',
  prerequisites: [{ text: 'پیامک‌ها از نوبت‌دهی، پروژه یا ارسال گروهی به صف می‌آیند.', linkPage: 'sendsms' }],
  sections: [
    { key: 'filters', title: 'فیلتر', html: ul(['جستجو', 'از/تا تاریخ ارسال', 'نوع پیامک']) },
    { key: 'actions', title: 'کار روی صف', html: ul(['ارسال همین الان: پیامک بدون انتظار برای زمان زمان‌بندی‌شده می‌رود', 'حذف پیامک‌های انتخاب‌شده: با تیک «انتخاب همه» یا تیک تک‌تک، از صف حذف می‌شوند و ارسال نخواهند شد']) + p('در پیش‌نمایش، متن نهایی پیامک را قبل از ارسال ببینید.') }
  ],
  steps: [
    { t: 'q-search', sel: '#filterInput', title: 'جستجو', html: p('عنوان یا متن پیامک.') },
    { t: 'q-from', sel: '#filter_From_Date', title: 'تاریخ ارسال', html: p('بازهٔ تاریخ زمان‌بندی.') },
    { t: 'q-type', sel: '#filter_typeId', title: 'نوع پیامک', html: p('مثلاً یادآوری نوبت.') },
    { dyn: true, t: 'q-select-all', sel: '#selectAll', title: 'انتخاب همه', html: p('برای حذف گروهی.') }
  ],
  examples: [{ title: 'ارسال فوری یادآوری', html: p('می‌خواهید پیامک یادآوری فردا را همین حالا بفرستید.'), values: [{ field: 'نوع پیامک', value: 'یادآوری نوبت' }, { field: 'کار', value: 'ارسال همین الان' }], result: 'پیامک از صف خارج و ارسال می‌شود.' }],
  faq: [{ question: 'پیامک حذف‌شده برمی‌گردد؟', html: p('خیر؛ از صف خارج می‌شود و ارسال نمی‌شود.') }],
  errors: [{ message: 'تلاش دوباره', meaning: 'دریافت فهرست ناموفق بود.', fix: 'دکمهٔ «تلاش دوباره» را بزنید.' }],
  nextSteps: [{ text: 'پیامک‌های ارسالی', linkPage: 'sentsms' }, { text: 'ارسال پیامک گروهی', linkPage: 'sendsms' }]
};
