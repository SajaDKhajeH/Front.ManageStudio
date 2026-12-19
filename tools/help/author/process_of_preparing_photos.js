'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'process_of_preparing_photos', file: 'Process_of_Preparing_Photos.aspx', title: 'فرایند آماده‌سازی عکس‌ها (نمای کلی مراحل)', category: 'ثبت پروژه', order: 90,
  summary: 'نمای ستونی از پروژه‌ها در مراحل آماده‌سازی عکس؛ با فیلتر مشتری، ثبت‌کننده و طراح و مرتب‌سازی هر ستون از قدیمی‌ترین یا جدیدترین.',
  prerequisites: [{ text: 'پروژه‌ها با بخش عکس ثبت شده باشند.', linkPage: 'addeditproject' }],
  sections: [
    { key: 'filters', title: 'فیلترها', html: ul(['جستجو', 'مشتری، ثبت‌کننده، طراح', 'روزهای گذشته از آخرین مرحله', 'فقط پروژه‌های فوری']) },
    { key: 'columns', title: 'ستون‌ها', html: p('هر ستون یک مرحله است و کارت‌ها را «قدیمی‌ترین» یا «جدیدترین» مرتب می‌کند.') }
  ],
  steps: [
    { t: 'pp-search', sel: '#filterInput', title: 'جستجو', html: p('کد یا نام مشتری.') },
    { t: 'pp-designer', sel: '#filter_Designer', title: 'طراح', html: p('کارهای یک نفر.') },
    { t: 'pp-days', sel: '#filter_DayPastFromLastStep', title: 'روزهای گذشته', html: p('پروژه‌های متوقف.') },
    { t: 'pp-force', sel: '#filter_ProjectForce', title: 'فوری', html: p('فقط پروژه‌های فوری.') },
    { t: 'pp-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتایج را به‌روز می‌کند.') }
  ],
  examples: [{ title: 'کارهای قدیمی', html: p('می‌خواهید قدیمی‌ترین کارهای هر مرحله را اول ببینید.'), values: [{ field: 'مرتب‌سازی ستون', value: 'قدیمی‌ترین' }], result: 'قدیمی‌ترین کارت‌ها بالای هر ستون.' }],
  faq: [{ question: 'تفاوت با «آماده‌سازی عکس‌های پروژه»؟', html: p('آن صفحه صف کار روتوش‌کار است و این صفحه نمای مرحله‌به‌مرحلهٔ کلی.') }],
  errors: [{ message: 'خطا در ارتباط با سرور', meaning: 'پاسخ نیامد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'آماده‌سازی عکس', linkPage: 'designerprocessphoto' }]
};
