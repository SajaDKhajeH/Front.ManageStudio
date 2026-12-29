'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'supporttickets', file: 'Panels/Admin/SupportTickets.aspx', audience: 1, title: 'گزارش‌های خطا', category: 'مدیریت سامانه', order: 40,
  summary: 'گزارش‌های خطای ارسال‌شده توسط کارکنان آتلیه‌ها را ببینید، پاسخ دهید، یادداشت داخلی بگذارید و وضعیت را تغییر دهید.',
  prerequisites: [{ text: 'فقط مدیر پلتفرم.' }, { text: 'برای اعلان گزارش جدید، کانال و شناسهٔ گفت‌وگو را تنظیم کنید.' }],
  sections: [
    { key: 'notify', title: 'اطلاع‌رسانی گزارش جدید', html: p('کانال (تلگرام یا ایتا) و شناسهٔ گفت‌وگو را بدهید و «ذخیره» بزنید.') },
    { key: 'list', title: 'فهرست', html: p('با فیلتر وضعیت و شدت، گزارش‌ها را ببینید؛ هر گزارش جزئیات، تصاویر و رشتهٔ گفت‌وگو دارد.') },
    { key: 'questions', title: 'سوال‌های کاربران', html: p('سوال‌هایی که کارکنان می‌پرسند (کد Q) اینجا نیستند؛ آن‌ها را در ' + go('faqadmin', 'سوالات متداول') + ' ببینید و جواب بدهید.') },
    { key: 'reply', title: 'پاسخ و یادداشت', html: p('پاسخ برای کاربر ارسال می‌شود؛ گزینهٔ «داخلی» فقط برای تیم پشتیبانی دیده می‌شود.') }
  ],
  steps: [
    { t: 'st-channel', sel: '#stChannel', title: 'کانال اعلان', html: p('تلگرام یا ایتا.') },
    { t: 'st-save', sel: '#stSaveNotify', title: 'ذخیرهٔ اعلان', html: p('تنظیم اعلان را ذخیره می‌کند.') },
    { t: 'st-status', sel: '#stFilterStatus', title: 'فیلتر وضعیت', html: p('جدید، در حال بررسی، حل‌شده.') },
    { t: 'st-severity', sel: '#stFilterSeverity', title: 'فیلتر شدت', html: p('خطاهای مهم‌تر را اول ببینید.') },
    { t: 'st-refresh', sel: '#stRefresh', title: 'تازه‌سازی', html: p('فهرست را دوباره بارگیری می‌کند.') }
  ],
  examples: [{ title: 'رسیدگی به یک گزارش', html: p('کاربری خطای ثبت پرداخت را گزارش کرده است.'), values: [{ field: 'کار', value: 'باز کردن گزارش ← پاسخ ← تغییر وضعیت به حل‌شده' }], result: 'کاربر پاسخ را می‌بیند و گزارش بسته می‌شود.' }],
  faq: [{ question: 'یادداشت داخلی را کاربر هم می‌بیند؟', html: p('خیر.') }],
  errors: [{ message: 'دریافت اطلاعات انجام نشد', meaning: 'ارتباط با سرور برقرار نشد.', fix: 'دوباره تلاش کنید.' }],
  nextSteps: [{ text: 'سوالات متداول', linkPage: 'faqadmin' }, { text: 'مدیریت مشتریان', linkPage: 'managetenants' }]
};
