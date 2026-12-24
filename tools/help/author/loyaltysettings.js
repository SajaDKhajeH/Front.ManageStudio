'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
const JS = 'assets/js/loyalty/loyalty-app.js';
module.exports = {
  key: 'loyaltysettings', file: 'LoyaltySettings.aspx', title: 'تنظیمات باشگاه', category: 'ارتباط با مشتری', order: 40,
  summary: 'قابلیت‌های باشگاه (اعتبار، کوپن، امتیاز، ترکیب تخفیف‌ها)، قوانین عمومی و قالب پیامک‌های باشگاه.',
  prerequisites: [{ text: 'باشگاه در تنظیمات مجموعه روشن باشد.', linkPage: 'settings', linkSection: 'club' }, { text: 'فقط مدیر ذخیره می‌کند.' }],
  sections: [
    { key: 'switches', title: 'قابلیت‌ها', html: ul(['صدور و مصرف اعتبار', 'کوپن تخفیف (درصدی و مبلغی)', 'صدور و تبدیل امتیاز', 'امکان ترکیب تخفیف‌ها', 'فقط پروژه‌های تسویه‌شده', 'ارسال پیامک باشگاه']) },
    { key: 'rules', title: 'قوانین عمومی', html: ul(['مدت اعتبار جایزه (روز)', 'حداقل مبلغ پروژه برای جایزه', 'نسبت امتیاز به مبلغ و ارزش هر امتیاز']) },
    { key: 'sms', title: 'قالب پیامک‌ها', html: p('پیامک صدور جایزه، انقضا و خوش‌آمد؛ تا ۵۰۰ نویسه.') }
  ],
  steps: [
    { t: 'loy-expiry', sel: 'js:assets/js/loyalty/loyalty-app.js|name="defaultExpiry"', title: 'مدت اعتبار جایزه', html: p('چند روز بعد از صدور جایزه منقضی شود (۱ تا ۳۶۵۰).') },
    { t: 'loy-sms-award', sel: 'js:assets/js/loyalty/loyalty-app.js|name="smsAward"', title: 'پیامک صدور جایزه', html: p('متنی که هنگام صدور جایزه به مشتری می‌رود.') },
    { t: 'loy-save-settings', sel: 'js:assets/js/loyalty/loyalty-app.js|id="lc-s-submit"', title: 'ذخیره تنظیمات', html: p('تا ذخیره نکنید اعمال نمی‌شود.') }
  ],
  examples: [{ title: 'جایزهٔ سه‌ماهه', html: p('می‌خواهید جایزه‌ها سه ماه اعتبار داشته باشند.'), values: [{ field: 'مدت اعتبار جایزه', value: '90' }], result: 'جایزه‌های بعدی ۹۰ روز بعد منقضی می‌شوند.' }],
  faq: [{ question: 'چرا نمی‌توانم ذخیره کنم؟', html: p('فقط مدیر مجاز است.') }],
  errors: [{ message: 'دریافت تنظیمات انجام نشد.', meaning: 'تنظیمات بارگذاری نشد.', fix: 'صفحه را تازه کنید.' }],
  nextSteps: [{ text: 'کمپین‌ها', linkPage: 'loyaltycampaigns' }]
};
