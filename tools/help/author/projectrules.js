'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'projectrules', file: 'Panels/Customer/ProjectRules.aspx', audience: 2, title: 'قوانین پروژه', category: 'پنل مشتری', order: 20,
  summary: 'قوانین و شرایط پروژهٔ شما؛ متن را بخوانید و اگر موافقید بپذیرید.',
  prerequisites: [{ text: 'لینک قوانین از طرف آتلیه برای شما ارسال شده باشد.' }],
  sections: [{ key: 'accept', title: 'پذیرش', html: p('پس از خواندن متن، تیک «قوانین را مطالعه کردم و می‌پذیرم» را بزنید و «تایید و ادامه» را انتخاب کنید. اگر با متن موافق نیستید، صفحه را ببندید و با آتلیه صحبت کنید.') }],
  steps: [
    { dyn: true, t: 'pr-rules', sel: '#rulesText', title: 'متن قوانین', html: p('متن را کامل بخوانید.') },
    { dyn: true, t: 'pr-accept', sel: '#acceptBtn', title: 'تأیید', html: p('پذیرش ثبت می‌شود.') }
  ],
  examples: [{ title: 'پذیرش', html: p('قوانین را خوانده‌اید.'), values: [{ field: 'کار', value: 'خواندن ← تیک پذیرش ← تأیید' }], result: 'پذیرش شما ثبت می‌شود.' }],
  faq: [{ question: 'پذیرش را ثبت نکردم؟', html: p('با همان لینک دوباره وارد شوید.') }],
  errors: [],
  nextSteps: []
};
