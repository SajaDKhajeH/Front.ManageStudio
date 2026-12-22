'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'releasenotes', file: 'ReleaseNotes.aspx', title: 'به‌روزرسانی‌های سامانه', category: 'شروع کار', order: 90,
  summary: 'فهرست تغییرات و ویژگی‌های جدید سامانه که منتشر شده است.',
  prerequisites: [],
  sections: [
    { key: 'filters', title: 'فیلتر', html: p('نوع (امکانات جدید، بهبودها، رفع اشکال)، بخش و جستجو. «نمایش بیشتر» موارد قدیمی‌تر را می‌آورد.') },
    { key: 'popup', title: 'پنجرهٔ خلاصه هنگام ورود', html: p('با تیک «نمایش پنجرهٔ خلاصهٔ به‌روزرسانی هنگام ورود» خلاصهٔ تازه‌ها هنگام ورود نمایش داده می‌شود؛ تیک را بردارید تا نمایش داده نشود.') }
  ],
  steps: [
    { t: 'rn-area', sel: '#rnArea', title: 'بخش', html: p('تغییرات یک بخش را ببینید.') },
    { t: 'rn-search', sel: '#rnSearch', title: 'جستجو', html: p('کلمه‌ای از عنوان یا متن.') },
    { t: 'rn-pref', sel: '#rnModalPref', title: 'پنجرهٔ ورود', html: p('نمایش یا عدم نمایش خلاصه هنگام ورود.') }
  ],
  examples: [{ title: 'دیدن رفع اشکال‌ها', html: p('می‌خواهید بدانید چه اشکالاتی برطرف شده.'), values: [{ field: 'نوع', value: 'رفع اشکال' }], result: 'فقط موارد رفع اشکال.' }],
  faq: [{ question: 'خلاصهٔ هنگام ورود را نمی‌خواهم.', html: p('تیک آن را در همین صفحه بردارید.') }],
  errors: [{ message: 'تلاش دوباره', meaning: 'فهرست بارگذاری نشد.', fix: 'دکمه را بزنید.' }],
  nextSteps: [{ text: 'مرکز راهنما', linkPage: 'help' }]
};
