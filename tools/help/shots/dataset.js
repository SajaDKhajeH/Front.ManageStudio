/* Synthetic sample data for the help screenshots: one fictional studio, ~10 customers, their projects, invoices, payments,
   cheques, follow-ups, SMS ... All of it is invented (names, numbers) and consistent across pages: the same customer appears in
   its project, invoice, payments and follow-up. It lives ONLY inside tools/help/shots (never in the app or in any database). */
'use strict';
const P = '۰۱۲۳۴۵۶۷۸۹';
const fa = v => String(v).replace(/\d/g, d => P[d]);
const money = n => fa(Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
const TODAY = '1405/09/28';

const studio = { name: 'آتلیه مهتاب', admin: 'علیرضا مهتابی' };

// staff (GetAllUsers etc.)
const staff = [
  { id: 2, title: 'علیرضا مهتابی', first: 'علیرضا', last: 'مهتابی', mobile: '09120000002', user: 'admin', role: 'مدیر', roleId: 3 },
  { id: 4, title: 'نیلوفر اکبری', first: 'نیلوفر', last: 'اکبری', mobile: '09120000004', user: 'niloofar', role: 'منشی', roleId: 4 },
  { id: 5, title: 'رضا کریمی', first: 'رضا', last: 'کریمی', mobile: '09120000005', user: 'reza.karimi', role: 'عکاس', roleId: 5 },
  { id: 6, title: 'مهدی صالحی', first: 'مهدی', last: 'صالحی', mobile: '09120000006', user: 'mahdi', role: 'عکاس', roleId: 5 },
  { id: 7, title: 'آرش نیک‌پور', first: 'آرش', last: 'نیک‌پور', mobile: '09120000007', user: 'arash', role: 'تصویربردار', roleId: 6 },
  { id: 8, title: 'مریم طاهری', first: 'مریم', last: 'طاهری', mobile: '09120000008', user: 'maryam.t', role: 'طراح', roleId: 7 },
  { id: 9, title: 'کیان فرهادی', first: 'کیان', last: 'فرهادی', mobile: '09120000009', user: 'kian', role: 'طراح', roleId: 7 },
  { id: 10, title: 'پوریا عباسی', first: 'پوریا', last: 'عباسی', mobile: '09120000010', user: 'pooria', role: 'تدوینگر', roleId: 8 },
  { id: 11, title: 'ندا شریفی', first: 'ندا', last: 'شریفی', mobile: '09120000011', user: 'neda', role: 'تدوینگر', roleId: 8 }
];
const roles = [
  { id: 3, name: 'Admin', title: 'مدیر' }, { id: 4, name: 'Secretary', title: 'منشی' }, { id: 5, name: 'Photographer', title: 'عکاس' },
  { id: 6, name: 'Videographer', title: 'تصویربردار' }, { id: 7, name: 'Designer', title: 'طراح' }, { id: 8, name: 'Editor', title: 'تدوینگر' },
  { id: 9, name: 'Reservation', title: 'رزرواسیون' }, { id: 10, name: 'PhotoSelection', title: 'انتخاب عکس' }
];

// customers (families): [id, title, mother, father, motherMobile, fatherMobile, createdBy, createdOn]
const families = [
  [101, 'سارا احمدی', 'سارا احمدی', 'امیر موسوی', '09123456789', '09121000101', 'نیلوفر اکبری', '1405/06/12'],
  [102, 'مریم و علی رضایی', 'مریم کریمی', 'علی رضایی', '09121000102', '09351000102', 'نیلوفر اکبری', '1405/07/03'],
  [103, 'نرگس حسینی', 'نرگس حسینی', 'محمد حسینی', '09131000103', '09131000113', 'علیرضا مهتابی', '1405/07/21'],
  [104, 'خانواده کاظمی', 'الهه شریفی', 'محمدرضا کاظمی', '09151000104', '09151000114', 'نیلوفر اکبری', '1405/08/02'],
  [105, 'زهرا موسوی', 'زهرا موسوی', 'پیمان صادقی', '09121000105', '09191000115', 'نیلوفر اکبری', '1405/08/15'],
  [106, 'پریسا و امیر صادقی', 'پریسا قنبری', 'امیر صادقی', '09351000106', '09121000116', 'علیرضا مهتابی', '1405/08/29'],
  [107, 'فاطمه نوری', 'فاطمه نوری', 'سعید نوری', '09191000107', '09191000117', 'نیلوفر اکبری', '1405/09/04'],
  [108, 'خانواده قاسمی', 'لیلا بهرامی', 'حسین قاسمی', '09121000108', '09121000118', 'نیلوفر اکبری', '1405/09/10'],
  [109, 'الهام رحیمی', 'الهام رحیمی', 'کامران رحیمی', '09361000109', '09361000119', 'علیرضا مهتابی', '1405/09/17'],
  [110, 'سمیرا و بهنام اکبری', 'سمیرا دانشور', 'بهنام اکبری', '09121000110', '09121000120', 'نیلوفر اکبری', '1405/09/22']
].map(a => ({ id: a[0], title: a[1], mother: a[2], father: a[3], motherMobile: a[4], fatherMobile: a[5], by: a[6], on: a[7] }));
const fam = id => families.find(f => f.id === id);

const projectTypes = [{ id: 1, title: 'عکاسی خانواده' }, { id: 2, title: 'عکاسی کودک' }, { id: 3, title: 'عروسی و عقد' }, { id: 4, title: 'پرتره و پرسنلی' }, { id: 5, title: 'بارداری' }];
const statuses = [
  { id: 7, title: 'شروع نشده', priority: 1, color: '#06f9ed', active: false, failed: false, isSuccess: false },
  { id: 8, title: 'در حال انجام', priority: 2, color: '#119bee', active: false, failed: false, isSuccess: false },
  { id: 9, title: 'در انتظار تسویه', priority: 3, color: '#eff50a', active: false, failed: false, isSuccess: false },
  { id: 10, title: 'آماده برای طراحی و تدوین', priority: 4, color: '#1003fc', active: false, failed: false, isSuccess: false },
  { id: 19, title: 'طراحی آلبوم', priority: 6, color: '#fd0202', active: false, failed: false, isSuccess: false },
  { id: 11, title: 'موفق', priority: 7, color: '#00ff06', active: false, failed: false, isSuccess: true },
  { id: 12, title: 'ناموفق', priority: 8, color: '#fd0202', active: false, failed: true, isSuccess: false }
];
const locations = [{ id: 1, title: 'شعبه مرکزی' }];
const halls = [
  { id: 11, title: 'سالن کودک', color: '#f5c542', priority: 1, parentId: 1, parentTitle: 'شعبه مرکزی', defaultProjectTypeId: 2, defaultProjectTypeTitle: 'عکاسی کودک' },
  { id: 12, title: 'سالن خانواده', color: '#4f8df5', priority: 2, parentId: 1, parentTitle: 'شعبه مرکزی', defaultProjectTypeId: 1, defaultProjectTypeTitle: 'عکاسی خانواده' },
  { id: 13, title: 'سالن پرتره', color: '#e0668c', priority: 3, parentId: 1, parentTitle: 'شعبه مرکزی', defaultProjectTypeId: 4, defaultProjectTypeTitle: 'پرتره و پرسنلی' },
  { id: 14, title: 'سالن بارداری', color: '#34b38a', priority: 4, parentId: 1, parentTitle: 'شعبه مرکزی', defaultProjectTypeId: 5, defaultProjectTypeTitle: 'بارداری' }
];
const payTypes = [{ id: 32, title: 'نقدی' }, { id: 33, title: 'کارت به کارت' }, { id: 34, title: 'پوز' }, { id: 35, title: 'چک' }, { id: 36, title: 'تنخواه' }, { id: 37, title: 'بدهی' }, { id: 38, title: 'تخفیف' }];
const pt = id => payTypes.find(p => p.id === id).title;
const fundBanks = [{ id: 1, title: 'صندوق آتلیه' }, { id: 2, title: 'بانک ملت – حساب آتلیه' }, { id: 3, title: 'بانک ملی – حساب جاری' }];

// projects: [id, code, familyId, typeIds, statusId, photographerId, date, lastTime, urgent, designerStep, editorStep]
const projectRows = [
  [201, '1405-0141', 101, [1], 8, 5, '1405/09/28', '10:00', false, '', ''],
  [202, '1405-0140', 102, [3, 2], 8, 6, '1405/09/29', '14:30', false, '', ''],
  [203, '1405-0139', 103, [2], 9, 5, '1405/09/21', '11:00', false, '', ''],
  [204, '1405-0138', 104, [1], 10, 6, '1405/09/17', '16:00', true, 'انتخاب عکس', ''],
  [205, '1405-0137', 105, [5], 10, 5, '1405/09/14', '10:30', false, 'روتوش', ''],
  [206, '1405-0136', 106, [3], 19, 6, '1405/09/02', '09:00', false, 'تأیید نهایی', 'تدوین'],
  [207, '1405-0135', 107, [4], 11, 5, '1405/08/25', '17:00', false, '', ''],
  [208, '1405-0134', 108, [1, 2], 9, 6, '1405/09/24', '15:00', false, '', ''],
  [209, '1405-0133', 109, [5], 7, 5, '1405/10/04', '11:30', false, '', ''],
  [210, '1405-0132', 110, [2], 8, 6, '1405/09/30', '16:30', false, '', ''],
  [211, '1405-0131', 101, [2], 11, 5, '1405/07/10', '10:00', false, '', ''],
  [212, '1405-0130', 102, [4], 12, 6, '1405/07/18', '12:00', false, '', '']
];
const typeById = id => projectTypes.find(t => t.id === id);

// invoices: [number, projectId, date, sum, discount, paid]
const invRows = [
  [1012, 201, '1405/09/26', 12000000, 1000000, 5000000],
  [1011, 202, '1405/09/22', 48000000, 3000000, 15000000],
  [1010, 203, '1405/09/18', 9500000, 0, 9500000],
  [1009, 204, '1405/09/12', 14000000, 500000, 8000000],
  [1008, 205, '1405/09/10', 11000000, 0, 11000000],
  [1007, 206, '1405/08/30', 62000000, 4000000, 58000000],
  [1006, 207, '1405/08/20', 7500000, 0, 7500000],
  [1005, 208, '1405/09/20', 16500000, 1500000, 6000000],
  [1004, 209, '1405/09/24', 10000000, 0, 3000000],
  [1003, 210, '1405/09/25', 9000000, 0, 2000000],
  [1002, 211, '1405/07/09', 8000000, 0, 8000000],
  [1001, 212, '1405/07/17', 5500000, 0, 5500000]
];
const projects = projectRows.map(r => {
  const inv = invRows.find(i => i[1] === r[0]);
  const f = fam(r[2]); const st = statuses.find(s => s.id === r[4]); const ph = staff.find(s => s.id === r[5]);
  const final = inv ? inv[3] - inv[4] : 0; const paid = inv ? inv[5] : 0;
  return { id: r[0], code: r[1], familyId: r[2], family: f.title, types: r[3].map(typeById), statusId: r[4], status: st.title, photographer: ph.title, photographerId: r[5],
    date: r[6], time: r[7], urgent: r[8], designerStep: r[9], editorStep: r[10], invoiceNo: inv && inv[0], final, paid, balance: final - paid, creator: f.by,
    creationDate: f.on, title: r[3].map(t => typeById(t).title).join(' و ') };
});
const invoices = invRows.map(r => {
  const pj = projects.find(p => p.id === r[1]); const f = fam(pj.familyId); const final = r[3] - r[4]; const bal = final - r[5];
  const st = bal > 0 ? money(bal) + ' بدهکار' : bal < 0 ? money(-bal) + ' بستانکار' : 'تسویه شده';
  return { id: r[0] - 976, guid: '00000000-0000-4000-8000-' + String(r[0]).padStart(12, '0'), invoiceNumber: r[0], projectId: r[1], familyId: f.id, familyTitle: f.title,
    canViewCustomerProfile: true, date: r[2], sumPrice: r[3], sumDiscount: r[4], finalPrice: final, statusPriority: bal > 0 ? 1 : 0, finanStatus: st, debitPrice: Math.max(bal, 0),
    invoiceBalance: bal, projectBalance: bal, totalBalance: bal };
});

// payments: [id, familyId, amount, payTypeId, tracking, fundBank, desc, by, date, time]
const payRows = [
  [120, 101, 5000000, 34, '482910', 'بانک ملت – حساب آتلیه', 'بیعانهٔ عکاسی خانواده', 'نیلوفر اکبری', '1405/09/26', '16:45'],
  [119, 102, 15000000, 33, '7731205', 'بانک ملی – حساب جاری', 'بیعانه عروسی', 'نیلوفر اکبری', '1405/09/22', '12:10'],
  [118, 103, 9500000, 34, '482877', 'بانک ملت – حساب آتلیه', 'تسویه کامل', 'نیلوفر اکبری', '1405/09/21', '11:40'],
  [117, 104, 8000000, 32, '', 'صندوق آتلیه', 'پیش‌پرداخت', 'علیرضا مهتابی', '1405/09/17', '16:20'],
  [116, 105, 11000000, 34, '482655', 'بانک ملت – حساب آتلیه', 'تسویه', 'نیلوفر اکبری', '1405/09/14', '11:05'],
  [115, 108, 6000000, 33, '7728841', 'بانک ملی – حساب جاری', 'بیعانه', 'نیلوفر اکبری', '1405/09/20', '15:30'],
  [114, 106, 20000000, 35, '', 'بانک ملت – حساب آتلیه', 'چک ۳۳۱۲۴۵ (وصول ۱۴۰۵/۰۹/۲۰)', 'علیرضا مهتابی', '1405/09/20', '10:15'],
  [113, 110, 2000000, 32, '', 'صندوق آتلیه', 'بیعانه', 'نیلوفر اکبری', '1405/09/25', '17:00'],
  [112, 109, 3000000, 33, '7722019', 'بانک ملی – حساب جاری', 'بیعانه بارداری', 'نیلوفر اکبری', '1405/09/24', '13:20'],
  [111, 107, 7500000, 34, '482311', 'بانک ملت – حساب آتلیه', 'تسویه', 'نیلوفر اکبری', '1405/08/20', '17:25'],
  [110, 106, 38000000, 34, '481990', 'بانک ملت – حساب آتلیه', 'پرداخت مرحله‌ای', 'علیرضا مهتابی', '1405/08/30', '14:00'],
  [109, 101, 8000000, 32, '', 'صندوق آتلیه', 'تسویه پروژه قبلی', 'نیلوفر اکبری', '1405/07/09', '10:40']
];
const payments = payRows.map(r => ({ id: r[0], family: fam(r[1]).title, familyId: r[1], price: r[2], payType: pt(r[3]), trackingCode: r[4], fundAndBank: r[5], desc: r[6], createdBy: r[7],
  creationTime: r[8] + '-' + r[9], dateTime: r[8] + '-' + r[9], kind: 'Received', signedAmount: r[2], isVoided: false, isReversal: false }));

// cheques
const cheques = [
  [11, 106, 20000000, 'پریسا قنبری', '331245', 'بانک ملت', 'شعبه ولیعصر', '1405/09/20', 'Cleared', '1405/09/20', 'وصول در شعبه'],
  [10, 102, 12000000, 'علی رضایی', '508812', 'بانک ملی', 'شعبه سعادت‌آباد', '1405/10/05', 'Pending', null, 'چک بیعانه عروسی'],
  [9, 108, 8000000, 'حسین قاسمی', '720341', 'بانک پاسارگاد', 'شعبه مطهری', '1405/09/25', 'Overdue', null, 'سررسید گذشته'],
  [8, 104, 6000000, 'محمدرضا کاظمی', '190027', 'بانک صادرات', 'شعبه پاسداران', '1405/10/12', 'Pending', null, ''],
  [7, 103, 4500000, 'محمد حسینی', '654433', 'بانک تجارت', 'شعبه گیشا', '1405/09/10', 'Bounced', null, 'برگشت به علت عدم موجودی'],
  [6, 110, 3000000, 'بهنام اکبری', '410096', 'بانک سامان', 'شعبه ظفر', '1405/10/20', 'Pending', null, ''],
  [5, 105, 5000000, 'پیمان صادقی', '288510', 'بانک ملی', 'شعبه شریعتی', '1405/08/28', 'Returned', null, 'عودت به مشتری']
].map(c => ({ id: c[0], familyId: c[1], familyTitle: fam(c[1]).title, amount: c[2], ownerName: c[3], checkNumber: c[4], bankName: c[5], branchName: c[6], dueDate: c[7],
  status: c[8] === 'Overdue' ? 'Pending' : c[8], uiStatus: c[8], allowedStatuses: c[8] === 'Cleared' ? ['Returned'] : c[8] === 'Pending' || c[8] === 'Overdue' ? ['Cleared', 'Bounced', 'Returned'] : ['Pending', 'Returned'],
  canEdit: c[8] !== 'Cleared', canDelete: true, createdAt: c[7].replace(/\d\d$/, '01') + ' - 11:18', createdBy: 'نیلوفر اکبری', projectId: null, projectCode: null, invoiceId: null,
  description: c[10], clearedDate: c[9], version: 1 }));

const costs = [
  [8, 'صندوق آتلیه', '1405/09/25', 'تجهیزات', 45000000, 'کارت به کارت', '7712009', 'فروشگاه نوین‌عکس', 'علیرضا مهتابی', 'خرید لنز ۸۵ میلی‌متر'],
  [7, 'بانک ملت – حساب آتلیه', '1405/09/22', 'اجاره', 60000000, 'کارت به کارت', '7706644', 'موجر ساختمان', 'علیرضا مهتابی', 'اجارهٔ آذر'],
  [6, 'صندوق آتلیه', '1405/09/20', 'چاپ و قاب', 8200000, 'نقدی', '', 'چاپخانه آرمان', 'نیلوفر اکبری', 'چاپ آلبوم‌های هفته'],
  [5, 'بانک ملت – حساب آتلیه', '1405/09/15', 'حقوق و دستمزد', 22000000, 'کارت به کارت', '7699812', 'رضا کریمی', 'علیرضا مهتابی', 'علی‌الحساب آذر'],
  [4, 'صندوق آتلیه', '1405/09/12', 'تبلیغات', 6500000, 'نقدی', '', 'کانال تبلیغاتی', 'نیلوفر اکبری', 'تبلیغ اینستاگرام'],
  [3, 'صندوق آتلیه', '1405/09/08', 'قبوض', 3100000, 'نقدی', '', 'شرکت برق', 'نیلوفر اکبری', 'قبض برق'],
  [2, 'بانک ملت – حساب آتلیه', '1405/09/03', 'نرم‌افزار', 4800000, 'پوز', '482001', 'شرکت ابری', 'علیرضا مهتابی', 'اشتراک فضای ابری'],
  [1, 'صندوق آتلیه', '1405/08/28', 'پذیرایی', 1200000, 'نقدی', '', 'شیرینی‌پزی', 'نیلوفر اکبری', 'پذیرایی مشتریان']
].map(c => ({ id: c[0], payFrom: c[1], date: c[2], expenseType: c[3], price: c[4], payType: c[5], trackingCode: c[6], payTo: c[7], createdBy: c[8], creationTime: c[2] + '-10:15', desc: c[9] }));
const expenseTypes = ['تجهیزات', 'اجاره', 'چاپ و قاب', 'حقوق و دستمزد', 'تبلیغات', 'قبوض', 'نرم‌افزار', 'پذیرایی', 'حمل‌ونقل', 'تعمیرات', 'سایر'].map((t, i) => ({ id: i + 1, title: t }));

const productGroups = ['قاب', 'آلبوم', 'چاپ', 'فایل دیجیتال', 'ژورنال و فتوبوک', 'هدیه', 'خدمات'].map((t, i) => ({ id: i + 1, title: t }));
const products = [
  ['قاب ۳۰×۴۰ چوب', 'قاب', 1500000, 800000, true, 10], ['قاب ۵۰×۷۰ چوب', 'قاب', 3200000, 1700000, true, 6], ['آلبوم ۲۰×۳۰ لاکچری', 'آلبوم', 9500000, 5200000, true, 4],
  ['آلبوم ۳۰×۳۰ دوجلدی', 'آلبوم', 14500000, 8000000, true, 3], ['چاپ ۱۵×۲۱ (هر برگ)', 'چاپ', 80000, 30000, false, 0], ['چاپ ۲۰×۳۰ (هر برگ)', 'چاپ', 160000, 60000, false, 0],
  ['فایل دیجیتال ویرایش‌شده', 'فایل دیجیتال', 4000000, 0, false, 0], ['فتوبوک ۲۰ صفحه', 'ژورنال و فتوبوک', 6800000, 3900000, true, 8], ['ماگ و گلدان سفارشی', 'هدیه', 650000, 280000, true, 25],
  ['ساعت دیواری عکس', 'هدیه', 1100000, 520000, true, 12]
].map((p, i) => ({ id: 301 + i, title: p[0], groupTitle: p[1], salePrice: p[2], buyPrice: p[3], checkInventory: p[4], inventory: p[5], active: true }));

const tags = [['VIP', 'نوع مشتری', '#e0a020'], ['عروسی', 'مناسبت', '#e0668c'], ['معرفی‌شده', 'منبع آشنایی', '#4f8df5'], ['بدحساب', 'مالی', '#d9534f'], ['وفادار', 'نوع مشتری', '#34b38a'], ['کودک', 'مناسبت', '#9b6bd9'], ['بارداری', 'مناسبت', '#34b3b3']]
  .map((t, i) => ({ id: i + 1, title: t[0], priority: i + 1, groupId: 1 + (i % 3), groupTitle: t[1], groupColor: t[2] }));

const trackTypes = [{ id: 1, title: 'تماس تلفنی' }, { id: 2, title: 'پیگیری حضوری' }, { id: 3, title: 'پیام در واتس‌اپ' }];
const failReasons = [{ id: 1, title: 'قیمت بالا' }, { id: 2, title: 'تاریخ مناسب نبود' }, { id: 3, title: 'انصراف مشتری' }];
const tracks = [
  [501, 102, 'پیگیری عروسی', 1, 'نیلوفر اکبری', '1405/09/22-12:30', '1405/09/27', '10:00', 'تماس گرفته شد؛ مشتری قرارداد را مرور می‌کند.', false],
  [502, 103, 'تحویل آلبوم', 2, 'رضا کریمی', '1405/09/21-11:50', '1405/09/29', '16:00', 'آلبوم آماده است، هماهنگی تحویل.', false],
  [503, 104, 'پیگیری تسویه', 1, 'نیلوفر اکبری', '1405/09/17-16:40', '1405/09/28', '11:00', 'مانده حساب ۶٬۰۰۰٬۰۰۰ تومان.', false],
  [504, 105, 'نظرسنجی پس از تحویل', 3, 'علیرضا مهتابی', '1405/09/14-11:30', '1405/09/30', '12:00', '', false],
  [505, 108, 'پیگیری چک برگشتی', 1, 'علیرضا مهتابی', '1405/09/25-15:00', '1405/09/28', '14:00', 'چک سررسید گذشته.', false],
  [506, 109, 'هماهنگی جلسهٔ بارداری', 2, 'نیلوفر اکبری', '1405/09/24-13:25', '1405/10/03', '10:00', 'جلسه هفتهٔ آینده.', false],
  [507, 107, 'گرفتن نظر مشتری', 3, 'نیلوفر اکبری', '1405/08/21-09:00', '', '', 'نظر مثبت ثبت شد.', true]
].map(r => ({ trackId: r[0], familyId: r[1], familyTitle: fam(r[1]).title, typeTitle: trackTypes.find(t => t.id === r[3]).title, typeId: r[3], title: r[2], causerName: r[4], creationTime: r[5],
  nextDate: r[6], nextTime: r[7], lastDesc: r[8], closed: r[9] }));

const smsList = [
  ['سلام سارا جان، جلسهٔ عکاسی شما فردا ساعت ۱۰ در آتلیه مهتاب است. لطفاً ۱۵ دقیقه زودتر تشریف بیاورید.', '09123456789', 'ارسال شده', 2, '1405/09/27-09:00'],
  ['خانم رضایی عزیز، بیعانهٔ شما با موفقیت ثبت شد. از اعتماد شما سپاسگزاریم. آتلیه مهتاب', '09121000102', 'ارسال شده', 2, '1405/09/22-12:15'],
  ['نرگس جان، آلبوم شما آماده تحویل است. منتظر شما هستیم.', '09131000103', 'ارسال شده', 2, '1405/09/26-10:30'],
  ['یادآوری: مانده حساب پروژه شما ۶٬۰۰۰٬۰۰۰ تومان است. لینک پرداخت: pay.mahtab.example/k7Xq', '09151000104', 'ارسال شده', 2, '1405/09/25-11:00'],
  ['زهرا جان، نظر شما برایمان ارزشمند است؛ لطفاً به این پرسشنامهٔ کوتاه پاسخ دهید.', '09121000105', 'در صف ارسال', 1, ''],
  ['سلام فاطمه عزیز، تخفیف ویژهٔ شما در ماه جدید فعال شد.', '09191000107', 'ناموفق', 3, '1405/09/24-14:00'],
  ['خانم رحیمی، جلسهٔ بارداری شما برای ۱۴۰۵/۱۰/۰۴ ساعت ۱۱:۳۰ ثبت شد.', '09361000109', 'ارسال شده', 2, '1405/09/24-13:22'],
  ['اکبری عزیز، بیعانه شما ثبت شد و جلسه برای ۱۴۰۵/۰۹/۳۰ تأیید است.', '09121000110', 'ارسال شده', 2, '1405/09/25-17:02']
].map((r, i) => ({ id: 900 - i, title: null, text: r[0], mobile: r[1], creationDateTime: r[4] || '1405/09/28-08:00', creator: 'سیستم', sendDateTime: r[4], status: r[3], failedText: r[3] === 3 ? 'شماره در لیست سیاه اپراتور است' : '', statusText: r[2] }));

module.exports = { P, fa, money, TODAY, studio, staff, roles, families, fam, projectTypes, statuses, locations, halls, payTypes, fundBanks, projects, invoices, payments, cheques, costs, expenseTypes,
  productGroups, products, tags, trackTypes, failReasons, tracks, smsList };
