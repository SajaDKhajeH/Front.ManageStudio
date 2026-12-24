'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'family', file: 'Family.aspx', title: 'مدیریت مشتریان', category: 'شروع کار', order: 30,
  summary: 'فهرست خانواده‌های مشتری را جستجو و فیلتر کنید، خروجی اکسل بگیرید و به پروفایل و وضعیت مالی هر مشتری بروید.',
  prerequisites: [{ text: 'مشتری هنگام ثبت نوبت/پروژه هم ساخته می‌شود؛ اینجا فهرست کامل را می‌بینید.' }],
  sections: [
    { key: 'filters', title: 'فیلترها', html: ul(['جستجو: عنوان مشتری، نام یا شمارهٔ همراه', 'از/تا تاریخ ثبت', 'نحوهٔ آشنایی', 'ثبت‌کننده', 'بیمارستان', 'فقط افراد غیرفعال (بایگانی‌شده‌ها)']) },
    { key: 'columns', title: 'ستون‌ها', html: p('عنوان مشتری، نام کامل خانم و آقا، موبایل هر دو، تاریخ و ساعت ثبت، وضعیت و عملیات.') },
    { key: 'add', title: 'مشتری جدید', html: p('مشتری جدید از پنجرهٔ «خانواده» هنگام ثبت نوبت یا پروژه ساخته می‌شود. فرم ثبت مشتری را از ' + go('settings', 'تنظیمات', 'customer') + ' می‌توانید مرتب کنید.') },
    { key: 'export', title: 'خروجی اکسل', html: p('دو حالت: «خروجی صفحهٔ فعلی» یا «تمام نتایج فیلترشده».') }
  ],
  steps: [
    { t: 'fam-search', sel: '#filterInput', title: 'جستجو', html: p('عنوان، نام یا شمارهٔ همراه.') },
    { t: 'fam-more', sel: '#familyV2ExpandFilters', title: 'فیلترهای بیشتر', html: p('تاریخ ثبت، آشنایی، ثبت‌کننده، بیمارستان.') },
    { t: 'fam-archive', sel: '#filter_Archive', title: 'مشتریان غیرفعال', html: p('برای دیدن بایگانی‌شده‌ها روشن کنید.') },
    { t: 'fam-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتایج را به‌روز می‌کند.') },
    { t: 'fam-export', sel: '#familyV2ExportBtn', title: 'خروجی اکسل', html: p('صفحهٔ فعلی یا همهٔ نتایج.') },
    { t: 'fam-chips', sel: '#familyV2FilterChips', title: 'فیلترهای فعال', html: p('با «پاک‌کردن همه» برداشته می‌شوند.') }
  ],
  examples: [{ title: 'پیدا کردن مشتری با موبایل', html: p('مشتری فقط شمارهٔ خود را گفته است.'), values: [{ field: 'جستجو', value: '09123456789' }], result: 'خانوادهٔ دارای این شماره نمایش داده می‌شود.' }],
  faq: [{ question: 'مشتری‌ای پیدا نشد؟', html: p('فیلترها را پاک کنید؛ شاید مشتری غیرفعال باشد.') }],
  errors: [{ message: 'مشتری‌ای پیدا نشد', meaning: 'نتیجه‌ای برای فیلتر نیست.', fix: 'فیلترها را بردارید.' }],
  nextSteps: [{ text: 'پروفایل مشتری', linkPage: 'customerprofile' }, { text: 'وضعیت مالی مشتریان', linkPage: 'customerbalances' }]
};