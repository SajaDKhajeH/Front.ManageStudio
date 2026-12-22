'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'customerpanel', file: 'Panels/Customer/CustomerPanel.aspx', audience: 2, title: 'پنل مشتری', category: 'پنل مشتری', order: 10,
  summary: 'پنل شخصی شما: پروژه‌ها، تعداد عکس‌ها، مانده حساب و انتخاب عکس‌ها برای ارسال نظر به آتلیه.',
  prerequisites: [{ text: 'با شمارهٔ موبایل ثبت‌شده در آتلیه و کد پیامکی وارد شده باشید.' }],
  sections: [
    { key: 'summary', title: 'خلاصه', html: p('تعداد پروژه‌ها، تعداد عکس‌ها و مانده حساب شما بالای صفحه است.') },
    { key: 'gallery', title: 'عکس‌ها', html: p('پروژه را از فهرست باز کنید تا عکس‌ها را ببینید، آن‌ها را انتخاب کنید و «ارسال نظر» را بزنید. کد هر عکس همان است که آتلیه می‌بیند.') }
  ],
  steps: [
    { dyn: true, t: 'cu-projects', sel: '#projectList', title: 'پروژه‌ها', html: p('پروژه‌های شما اینجاست.') },
    { t: 'cu-logout', sel: '#logoutButton', title: 'خروج', html: p('پایان کار و خروج امن.') }
  ],
  examples: [{ title: 'انتخاب عکس', html: p('می‌خواهید عکس‌هایتان را انتخاب کنید.'), values: [{ field: 'کار', value: 'باز کردن پروژه ← انتخاب عکس‌ها ← ارسال نظر' }], result: 'انتخاب شما برای آتلیه ثبت می‌شود.' }],
  faq: [{ question: 'پروژه‌ای نمی‌بینم.', html: p('پروژه‌ای برای شمارهٔ شما ثبت نشده یا هنوز آماده نیست؛ با آتلیه تماس بگیرید.') }],
  errors: [{ message: 'دریافت اطلاعات انجام نشد', meaning: 'ارتباط با سرور برقرار نشد.', fix: '«تلاش دوباره» را بزنید.' }],
  nextSteps: []
};
