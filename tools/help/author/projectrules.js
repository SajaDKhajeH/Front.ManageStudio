'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'projectrules', file: 'Panels/Customer/ProjectRules.aspx', audience: 2, title: 'قوانین پروژه', category: 'پنل مشتری', order: 20,
  summary: 'قوانین و شرایط پروژهٔ شما؛ متن را بخوانید، در صورت نیاز دانلود کنید و بپذیرید یا نپذیرید.',
  prerequisites: [{ text: 'لینک قوانین از طرف آتلیه برای شما ارسال شده باشد.' }],
  sections: [{ key: 'accept', title: 'پذیرش', html: p('پس از خواندن متن، تیک «شرایط را خوانده‌ام و می‌پذیرم» را بزنید و «تأیید» را انتخاب کنید. در صورت عدم پذیرش «رد» را بزنید و با آتلیه صحبت کنید.') }],
  steps: [
    { dyn: true, t: 'pr-rules', sel: '#rulesText', title: 'متن قوانین', html: p('متن را کامل بخوانید.') },
    { dyn: true, t: 'pr-download', sel: '#downloadBtn', title: 'دانلود', html: p('نسخهٔ قابل ذخیره.') },
    { dyn: true, t: 'pr-accept', sel: '#acceptBtn', title: 'تأیید', html: p('پذیرش ثبت می‌شود.') }
  ],
  examples: [{ title: 'پذیرش', html: p('قوانین را خوانده‌اید.'), values: [{ field: 'کار', value: 'خواندن ← تیک پذیرش ← تأیید' }], result: 'پذیرش شما ثبت می‌شود.' }],
  faq: [{ question: 'پذیرش را ثبت نکردم؟', html: p('با همان لینک دوباره وارد شوید.') }],
  errors: [],
  nextSteps: []
};
