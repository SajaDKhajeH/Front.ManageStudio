'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'editorprocessvideo', file: 'EditorProcessVideo.aspx', title: 'آماده‌سازی فیلم‌های پروژه (تدوین)', category: 'ثبت پروژه', order: 80,
  summary: 'صف کار تدوینگر: پروژه‌های دارای فیلم، مرحلهٔ تدوین/تحویل و تأخیرها.',
  prerequisites: [{ text: 'پروژه با بخش «فیلم» و تدوینگر تعیین‌شده ثبت شده باشد.', linkPage: 'addeditproject' }],
  sections: [
    { key: 'filters', title: 'فیلترها', html: ul(['جستجو با کد پروژه یا عنوان مشتری', 'مشتری، ثبت‌کننده و تدوینگر', 'روزهای سپری‌شده از آخرین مرحله', 'فقط فوری‌ها و فقط دارای تأخیر']) },
    { key: 'work', title: 'کار روی هر پروژه', html: p('مرحلهٔ فیلم را پس از انجام واقعی کار جلو ببرید و توضیحات و مدارک ثبت کنید.') }
  ],
  steps: [
    { t: 'ev-search', sel: '#filterInput', title: 'جستجو', html: p('کد پروژه یا عنوان مشتری.') },
    { t: 'ev-editor', sel: '#filter_Editor', title: 'تدوینگر', html: p('کارهای یک تدوینگر.') },
    { t: 'ev-days', sel: '#filter_DayPastFromLastStep', title: 'روزهای سپری‌شده', html: p('پروژه‌های متوقف.') },
    { t: 'ev-overdue', sel: '#ev3-only-overdue', title: 'فقط دارای تأخیر', html: p('پروژه‌های دیر.') },
    { t: 'ev-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتایج را به‌روز می‌کند.') }
  ],
  examples: [{ title: 'فیلم‌های یک تدوینگر', html: p('می‌خواهید بار کاری یک نفر را ببینید.'), values: [{ field: 'تدوینگر', value: 'انتخاب نام' }], result: 'فقط پروژه‌های او.' }],
  faq: [{ question: 'تدوینگر را از کجا تعیین کنم؟', html: p('در ' + go('addeditproject', 'ثبت و ویرایش پروژه') + '، بخش فیلم.') }],
  errors: [{ message: 'عنوان فیلم را وارد کنید', meaning: 'عنوان فیلم خالی است.', fix: 'عنوان را بنویسید.' }, { message: 'تدوینگر را انتخاب کنید', meaning: 'تدوینگر انتخاب نشده.', fix: 'یک تدوینگر انتخاب کنید.' }],
  nextSteps: [{ text: 'آماده‌سازی عکس', linkPage: 'designerprocessphoto' }]
};
