'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'commissionsettlements', file: 'CommissionSettlements.aspx', title: 'تسویه پورسانت پرسنل', category: 'پرسنل', order: 50,
  summary: 'پورسانت‌های تأییدشده را به هر نفر پرداخت و با ثبت سند مالی تسویه کنید؛ سوابق پرداخت هم همین‌جاست.',
  prerequisites: [{ text: 'پورسانت محاسبه و تأیید شده باشد.', linkPage: 'commissioncalculation' }, { text: 'صندوق یا بانک پرداخت در اطلاعات پایه تعریف شده باشد.', linkPage: 'basicdata' }],
  sections: [
    { key: 'payables', title: 'مانده‌های قابل پرداخت', html: p('برای هر نفر: مبلغ تأییدشده، پرداخت‌شده و مانده. با «پرداخت» مبلغ، تاریخ، صندوق/بانک و مرجع را بدهید.') },
    { key: 'history', title: 'سوابق تسویه', html: p('تاریخ پرداخت، مبلغ، صندوق/بانک، مرجع و وضعیت ثبت هر پرداخت.') }
  ],
  steps: [{ t: 'er-workspace', sel: '#erWorkspace', title: 'تسویه پورسانت', html: p('مانده‌ها و سوابق پرداخت.') }],
  examples: [{ title: 'پرداخت پورسانت', html: p('۴,۰۰۰,۰۰۰ از مانده رضا کریمی را پرداخت می‌کنید.'), values: [{ field: 'مبلغ', value: '4,000,000' }, { field: 'صندوق / بانک', value: 'بانک ملت' }, { field: 'مرجع', value: '482910' }], result: 'سند مالی ثبت و از مانده کم می‌شود.' }],
  faq: [{ question: 'پرداخت را اشتباه ثبت کردم.', html: p('با مدیر هماهنگ کنید؛ سند مالی ثبت شده است.') }],
  errors: [{ message: 'مجوز مشاهده این صفحه را ندارید.', meaning: 'نقش شما دسترسی ندارد.', fix: 'از مدیر بخواهید.' }],
  nextSteps: [{ text: 'عملکرد پرسنل', linkPage: 'personnelperformance' }]
};
