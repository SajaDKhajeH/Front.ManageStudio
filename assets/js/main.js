function toEnglishDigits(str) {
    const fa = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(str).replace(/[۰-۹]/g, d => fa.indexOf(d));
}
function PersianCurrencyFormatted(amount) {
    return convertEnglishToPersianNumbers((new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount)).toString())
};
function convertPersianToEnglishNumbers(persianNumber) {
    const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const englishDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

    let englishNumber = persianNumber;

    // جایگزینی اعداد فارسی با معادل انگلیسی
    for (let i = 0; i < persianDigits.length; i++) {
        const regex = new RegExp(persianDigits[i], 'g');
        englishNumber = englishNumber.replace(regex, englishDigits[i]);
    }

    return englishNumber;
};
function convertEnglishToPersianNumbers(englishNumber) {
    if (englishNumber == null) return '';

    return String(englishNumber).replace(
        /[0-9]/g,
        function (digit) {
            return '۰۱۲۳۴۵۶۷۸۹'[digit];
        }
    );
}

/*
 * Shared HTML escape (FE-HIGH-01). Use it for every API / user value that goes into an HTML string
 * (.html(), innerHTML, insertAdjacentHTML, '<option>…'). Safe in element text and quoted attribute values,
 * never inside inline event handlers (onclick="…") — use data-* attributes there.
 */
function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"'`]/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[ch];
    });
}
function escapeAttr(value) { return escapeHtml(value); }









function generateGUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}







function formatPopoverText(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');
}







function CurrencyFormatted(number) {
    // تبدیل عدد به فرمت 3 رقم 3 رقم جداشده با کاما
    return Number(number).toLocaleString("en-US", { maximumFractionDigits: 0 });
}





function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    const shamsiDate = jalaali.toJalaali(year, month, day);

    const formattedYear = shamsiDate.jy;
    const formattedMonth = String(shamsiDate.jm).padStart(2, '0');
    const formattedDay = String(shamsiDate.jd).padStart(2, '0');

    return `${formattedYear}/${formattedMonth}/${formattedDay}`;
}
function getPersianMonthAndDay(date, spliter) {
    date = convertPersianToEnglishNumbers(date);
    const parts = date.split(spliter);
    const persianMonths = [
        'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
        'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
    ];
    var month = parseInt(parts[1]);
    var day = parseInt(parts[2]);
    // ماه‌ها و روز‌ها به صورت شمسی نمایش داده می‌شوند
    const persianMonth = persianMonths[month - 1]; // ماه‌ها از 1 شروع می‌شوند
    const persianDay = day; // روز شمسی

    return `${persianDay} ${persianMonth}`;
}

// ═══════════════════════════════════════════════
// DATE HELPER (نمایشی - در پروژه واقعی از تبدیل شمسی واقعی استفاده شود)
// ═══════════════════════════════════════════════
function toPersianDateDisplay(isoDate) {
    // isoDate: 'yyyy-mm-dd' (میلادی از input type=date)
    // در نسخه نهایی باید با یک لایبرری واقعی (مثل jalaali-js) به شمسی تبدیل شود
    return isoDate;
}
// ===== فرمت کردن خودکار ورودی ساعت =====
function formatTimeInput(input) {
    let value = input.value.replace(/[^0-9]/g, ''); // فقط اعداد

    if (value.length >= 3) {
        value = value.substring(0, 2) + ':' + value.substring(2, 4);
    }

    input.value = value;

    // اعتبارسنجی ساعت
    if (value.length === 5) {
        const [hour, minute] = value.split(':');
        const h = parseInt(hour);
        const m = parseInt(minute);

        if (h > 23 || m > 59) {
            input.classList.add('is-invalid');
            return;
        }

        input.classList.remove('is-invalid');

        if (typeof updateTimeData === 'function') {
            // به‌روزرسانی داده
            const timeId = input.dataset.timeId;
            updateTimeData(timeId, 'time', value);
        }
  
    }
}

/* A customer tag as shown outside its group: «شغل آقا: مهندس». Two groups may hold the same tag title. */
function tagWithGroup(title, groupTitle) {
    title = String(title == null ? '' : title);
    return groupTitle ? groupTitle + ': ' + title : title;
}

/* The columns of the project team out of /Role/GetAllRoles, in the order used until the studio chooses its own (Settings.aspx):
   the people who shoot first, then the designer, the editor and the manager. */
function teamRolesInDefaultOrder(roles) {
    const last = ['Designer', 'Editor', 'PhotographerInHospital', 'Admin'];
    return (roles || []).filter(role => role.isTeamColumn === true)
        .sort((a, b) => last.indexOf(a.name) - last.indexOf(b.name) || a.id - b.id);
}
