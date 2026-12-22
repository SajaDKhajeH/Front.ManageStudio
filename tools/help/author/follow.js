'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'follow', file: 'Follow.aspx', title: 'پیگیری‌ها (ادامهٔ پیگیری)', category: 'ثبت پروژه', order: 50,
  summary: 'فهرست پیگیری‌های باز: مشتری، نوع، وضعیت، آخرین پیگیری و توضیحات؛ برای هر مورد می‌توانید «ادامه پیگیری» بزنید یا آن را حذف کنید.',
  prerequisites: [{ text: 'ابتدا پیگیری از پروفایل مشتری یا پروژه ثبت شده باشد.', linkPage: 'managetracking' }],
  sections: [
    { key: 'filters', title: 'فیلتر', html: ul(['جستجو', 'از/تا تاریخ', 'نوع', 'مشتری', 'آخرین پیگیری‌کننده', 'علت عدم موفقیت']) },
    { key: 'continue', title: 'ادامهٔ پیگیری', html: p('با «ادامه پیگیری» نتیجهٔ تماس بعدی را ثبت کنید؛ تاریخ آخرین پیگیری و توضیحات به‌روز می‌شود.') }
  ],
  steps: [
    { t: 'fol-search', sel: '#filterInput', title: 'جستجو', html: p('عبارت را بنویسید.') },
    { t: 'fol-from', sel: '#filter_From_Date', title: 'از تاریخ', html: p('بازهٔ تاریخ ایجاد پیگیری.') },
    { t: 'fol-type', sel: '#filter_Type', title: 'نوع', html: p('نوع پیگیری.') },
    { t: 'fol-last', sel: '#filter_LastTrackBy', title: 'آخرین پیگیری‌کننده', html: p('چه کسی آخرین بار پیگیری کرده است.') },
    { t: 'fol-reason', sel: '#filter_ReasonFailure', title: 'علت عدم موفقیت', html: p('بر اساس علت.') }
  ],
  examples: [{ title: 'پیگیری‌های یک ماه اخیر', html: p('می‌خواهید پیگیری‌های ایجادشده در یک ماه را ببینید.'), values: [{ field: 'از تاریخ', value: '1405/09/12' }, { field: 'تا تاریخ', value: '1405/10/12' }], result: 'فقط پیگیری‌های ایجادشده در آن بازه.' }],
  faq: [{ question: 'تفاوت با «مدیریت پیگیری‌ها»؟', html: p('آن صفحه پرونده‌ها و نتیجهٔ نهایی را مدیریت می‌کند؛ این صفحه ادامهٔ پیگیری‌های جاری است.') }],
  errors: [{ message: 'خطا در ارتباط با سرور', meaning: 'پاسخ از سرور نیامد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'مدیریت پیگیری‌ها', linkPage: 'managetracking' }]
};
