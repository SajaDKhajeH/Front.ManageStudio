'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
const JS = 'assets/js/survey/survey-app.js';
module.exports = {
  key: 'surveyguide', file: 'SurveyGuide.aspx', title: 'راهنمای نظرسنجی', category: 'ارتباط با مشتری', order: 150,
  summary: 'راهنمای سریع راه‌اندازی نظرسنجی: از روشن کردن ماژول تا ساخت پرسشنامه، قانون ارسال و پیگیری نارضایتی؛ همراه با شرح اینکه مشتری چه صفحه‌ای می‌بیند.',
  prerequisites: [],
  sections: [
    { key: 'full-guide', title: 'راهنمای مصور کامل', html: p('<a href="Guide/SurveyCustomerGuide.html" target="_blank" rel="noopener">راهنمای نظرسنجی برای مشتری (قابل ارائه به مشتری)</a> را در تب جدید باز کنید.') },
    { key: 'setup', title: 'راه‌اندازی در چهار قدم', html: ol(['در ' + go('settings', 'تنظیمات', 'survey') + ' نظرسنجی را روشن کنید.', 'در ' + go('surveysettings', 'تنظیمات نظرسنجی') + ' آستانهٔ نارضایتی و پیگیری را بدهید.', 'در ' + go('surveytemplates', 'پرسشنامه‌ها') + ' پرسشنامه بسازید و منتشر کنید.', 'در ' + go('surveyrules', 'قوانین ارسال') + ' تعیین کنید پس از کدام وضعیت پروژه، چه پرسشنامه‌ای برود.']) },
    { key: 'customer-view', title: 'مشتری چه می‌بیند؟', html: p('مشتری پیامکی با یک لینک یکتا می‌گیرد، بدون ورود به سامانه صفحهٔ پرسشنامه را باز می‌کند، به سؤال‌ها پاسخ می‌دهد و ارسال می‌کند. لینک پس از مدتی (مدت اعتبار) منقضی می‌شود.') },
    { key: 'followup', title: 'پیگیری نارضایتی', html: p('امتیاز کم‌تر یا مساوی آستانه، یک پرونده پیگیری با مسئول و مهلت می‌سازد. آن را در ' + go('surveyresponses', 'پاسخ‌ها و پیگیری') + ' ببینید.') }
  ],
  steps: [{ t: 'sv-app', sel: '#sv-app', title: 'این صفحه', html: p('راهنمای راه‌اندازی نظرسنجی در چهار قدم؛ هر قدم به صفحهٔ مربوط پیوند دارد.') }],
  examples: [{ title: 'مسیر کامل', html: p('از پایان عکاسی تا پیگیری نارضایتی.'), values: [{ field: 'قانون', value: 'پایان عکاسی ← ۲ ساعت ← خانم ← خودکار' }, { field: 'آستانه', value: '۲' }], result: 'مشتری با امتیاز ۱ یا ۲ پرونده پیگیری می‌سازد.' }],
  faq: [{ question: 'از کجا شروع کنم؟', html: p('ابتدا تنظیمات؛ بعد پرسشنامه؛ بعد قانون.') }],
  errors: [],
  nextSteps: [{ text: 'تنظیمات نظرسنجی', linkPage: 'surveysettings' }, { text: 'پرسشنامه‌ها', linkPage: 'surveytemplates' }]
};
