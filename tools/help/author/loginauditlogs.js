'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'loginauditlogs', file: 'LoginAuditLogs.aspx', title: 'گزارش ورود کاربران', category: 'گزارش‌ها', order: 20,
  summary: 'ورودها و تلاش‌های ناموفق به سامانه را ببینید: چه کسی، با چه روشی، از کدام IP و با چه نتیجه‌ای؛ برای تشخیص تلاش‌های مشکوک.',
  prerequisites: [{ text: 'فقط مدیر این گزارش را می‌بیند.' }],
  sections: [
    { key: 'summary', title: 'خلاصه', html: p('بالای صفحه خلاصهٔ وضعیت ورود، روند روزانه، تفکیک نتیجه و روش ورود، و فهرست IPها و نام کاربری‌ها با بیشترین تلاش ناموفق آمده است. پیش‌فرض ۳۰ روز اخیر است.') },
    { key: 'filters', title: 'فیلتر', html: ul(['از/تا تاریخ', 'نوع رویداد', 'روش ورود', 'نتیجه و وضعیت دقیق', 'جستجو (نام کاربری/موبایل)', 'آدرس IP دقیق']) }
  ],
  steps: [
    { t: 'lal-from', sel: '#lalFromDate', title: 'بازهٔ تاریخ', html: p('پیش‌فرض ۳۰ روز اخیر.') },
    { t: 'lal-result', sel: '#lalResult', title: 'نتیجه', html: p('موفق یا ناموفق.') },
    { t: 'lal-search', sel: '#lalSearch', title: 'جستجو', html: p('نام کاربری یا موبایل.') },
    { t: 'lal-ip', sel: '#lalIp', title: 'آدرس IP', html: p('IP دقیق را بنویسید.') },
    { t: 'lal-page', sel: '#lalPageSize', title: 'تعداد نمایش', html: p('ردیف‌ها در هر صفحه.') }
  ],
  examples: [{ title: 'بررسی تلاش‌های ناموفق مشکوک', html: p('چند ورود ناموفق پشت‌سرهم مشاهده کرده‌اید.'), values: [{ field: 'نتیجه', value: 'ناموفق' }, { field: 'بازه', value: '۷ روز اخیر' }], result: 'IPها و نام‌های کاربری با بیشترین تلاش ناموفق در بالا نمایش داده می‌شوند.' }],
  faq: [{ question: 'آدرس IP چه کمکی می‌کند؟', html: p('اگر یک IP بارها ناموفق وارد شده، احتمالاً حدس رمز است؛ با پشتیبانی تماس بگیرید.') }],
  errors: [{ message: 'تلاش دوباره', meaning: 'گزارش بارگذاری نشد.', fix: 'دکمهٔ «تلاش دوباره» را بزنید.' }],
  nextSteps: [{ text: 'مدیریت پرسنل', linkPage: 'personnel' }]
};
