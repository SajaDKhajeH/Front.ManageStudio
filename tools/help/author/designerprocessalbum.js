'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'designerprocessalbum', file: 'DesignerProcessAlbum.aspx', title: 'آماده‌سازی آلبوم‌های پروژه', category: 'ثبت پروژه', order: 70,
  summary: 'صف کار طراح آلبوم: پروژه‌هایی که آلبوم دارند، مرحلهٔ طراحی و تحویل آن‌ها و تأخیرها.',
  prerequisites: [{ text: 'پروژه با بخش «آلبوم» و طراح آلبوم تعیین‌شده ثبت شده باشد.', linkPage: 'addeditproject' }],
  sections: [
    { key: 'filters', title: 'فیلترها', html: ul(['جستجو با کد پروژه یا عنوان مشتری', 'مشتری، ثبت‌کننده و طراح آلبوم', 'روزهای سپری‌شده از آخرین مرحله', 'فقط فوری‌ها و فقط دارای تأخیر']) },
    { key: 'work', title: 'کار روی هر پروژه', html: p('مرحلهٔ آلبوم را پس از انجام واقعی کار جلو ببرید، توضیح و مدارک اضافه کنید و در صورت نیاز به مشتری پیامک بزنید.') }
  ],
  steps: [
    { t: 'da-search', sel: '#filterInput', title: 'جستجو', html: p('کد پروژه یا عنوان مشتری.') },
    { t: 'da-designer', sel: '#filter_Designer', title: 'طراح آلبوم', html: p('کارهای یک طراح.') },
    { t: 'da-days', sel: '#filter_DayPastFromLastStep', title: 'روزهای سپری‌شده', html: p('پروژه‌های متوقف.') },
    { t: 'da-overdue', sel: '#ev3-only-overdue', title: 'فقط دارای تأخیر', html: p('پروژه‌های دیر.') },
    { t: 'da-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتایج را به‌روز می‌کند.') }
  ],
  examples: [{ title: 'آلبوم‌های فوری', html: p('می‌خواهید آلبوم‌های فوری را اول انجام دهید.'), values: [{ field: 'فقط فوری‌ها', value: 'روشن' }], result: 'فقط پروژه‌های فوری.' }],
  faq: [{ question: 'پروژه‌ام در فهرست نیست.', html: p('بخش آلبوم برای پروژه ثبت نشده یا طراحی تعیین نشده است.') }],
  errors: [{ message: 'خطا در ارتباط با سرور', meaning: 'پاسخ نیامد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'آماده‌سازی عکس', linkPage: 'designerprocessphoto' }]
};
