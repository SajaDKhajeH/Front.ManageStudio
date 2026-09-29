/*
 * Real tracking workflow integration.
 * Replace the existing tracking script block with this file's content (do not load both).
 * Keeps the original ASP.NET WebMethod names and parameter names.
 */

var familyId_ForTracking = "0";
var trackId = 0;
var trackDetailId = 0;
var trackingFamilyRequestToken = 0;
var trackingCasesRequestToken = 0;
var trackingDetailsRequestToken = 0;
var trackingFinishSourceModal = "";
var myFollowupsRequestToken = 0;
var myFollowupsItems = [];
var myFollowupsFilter = "all";
var myFollowupsReturnAfterSave = false;
var trackingDetailSourceModal = "trackingModal";
var trackingFinishReturnToMyFollowups = false;
/* Parent modal for nested navigation; updated on every modal-to-modal transition. */
var trackingModalParents = {};

/*
 * حالت پیش‌نمایش روشن است. در این حالت تمام عملیات روی داده‌های نمونه انجام می‌شود.
 * برای اتصال API: ابتدا بخش «API ADAPTER» پایین‌تر را از کامنت خارج کنید،
 * سپس TRACKING_DEMO_MODE را false کنید و قرارداد پاسخ‌ها را با WebMethodهای پروژه هماهنگ کنید.
 */

/*
 * حالت پیش‌نمایش: true = داده‌های نمونه در مرورگر و بدون درخواست/ذخیره در سرور.
 * برای اتصال عملیاتی، پس از پیاده‌سازی WebMethod اختصاصی، مقدار را false کنید.
 */
var TRACKING_DEMO_MODE = true;

/*
================================================================================
API ADAPTER - اتصال به WebMethodهای ASP.NET (فعلاً عمداً کامنت است)
================================================================================

پس از اینکه نمونه‌ها و طراحی را بررسی کردید:
1) کل این بلوک را از حالت کامنت خارج کنید.
2) مقدار TRACKING_DEMO_MODE را false کنید.
3) آدرس‌ها، نام پارامترها و قرارداد پاسخ را با متدهای سمت سرور پروژه تطبیق دهید.
4) هویت کاربر برای «پیگیری‌های من» باید فقط از Session/احراز هویت سرور خوانده شود.

نکته: WebMethodهای موجود در پروژه قبلی در بخش‌های موجود مشخص شده‌اند؛
متد مالی جدا، ایجاد/ویرایش جداگانه جزئیات، و فهرست پیگیری‌های کاربر نیاز به پیاده‌سازی/تطبیق سمت سرور دارند.

function trackingApiPost(url, payload) {
    return $.ajax({
        type: "POST",
        url: url,
        data: JSON.stringify(payload || {}),
        contentType: "application/json; charset=utf-8",
        dataType: "json"
    });
}

var trackingApi = {
    // 1) اطلاعات پایه مشتری: آقا، خانم، فرزندان، نحوه آشنایی و برچسب‌ها
    getCustomerProfile: function (payload) {
        return trackingApiPost("Family.aspx/FamilyInfo_For_TrackingModal", payload);
    },

    // 2) اطلاعات مالی مشتری: تعداد فاکتور، جمع فاکتور، تخفیف، هدیه، پرداختی، مانده و وضعیت
    // WebMethod پیشنهادی جدید؛ نام را با متد مالی پروژه جایگزین کنید.
    getCustomerFinancialInfo: function (payload) {
        return trackingApiPost("Family.aspx/FamilyFinancialInfo_For_TrackingModal", payload);
    },

    // 3) فهرست پرونده‌های باز مشتری (WebMethod موجود در نسخه قبلی)
    getOpenCases: function (payload) {
        return trackingApiPost("Follow.aspx/OpenTrackList_ByFamilyId", payload);
    },

    // 4) سوابق پیگیری‌های یک پرونده (WebMethod موجود در نسخه قبلی)
    getCaseTrackings: function (payload) {
        return trackingApiPost("Follow.aspx/TrackDetail_ByTrackId", payload);
    },

    // 5) ایجاد پرونده جدید برای مشتری (WebMethod موجود در نسخه قبلی)
    createCase: function (payload) {
        return trackingApiPost("Follow.aspx/CreateTrack", payload);
    },

    // 6) دریافت اطلاعات یک سابقه برای پرکردن فرم ویرایش (WebMethod موجود در نسخه قبلی)
    getTrackingDetailForEdit: function (payload) {
        return trackingApiPost("Follow.aspx/TrackDetailInfo_ForEdit", payload);
    },

    // 7) ثبت سابقه پیگیری جدید؛ WebMethod پیشنهادی مستقل
    createTrackingDetail: function (payload) {
        return trackingApiPost("Follow.aspx/CreateTrackDetail", payload);
    },

    // 8) ویرایش سابقه پیگیری؛ WebMethod پیشنهادی مستقل
    editTrackingDetail: function (payload) {
        return trackingApiPost("Follow.aspx/EditTrackDetail", payload);
    },

    // 9) حذف سابقه پیگیری (WebMethod موجود در نسخه قبلی)
    deleteTrackingDetail: function (payload) {
        return trackingApiPost("Follow.aspx/TrackDetailDelete", payload);
    },

    // 10) ثبت نتیجه موفق/ناموفق و بستن پرونده (WebMethod موجود در نسخه قبلی)
    finishCase: function (payload) {
        return trackingApiPost("Follow.aspx/FinishedTrack", payload);
    },

    // 11) پیگیری‌های امروز و معوق کاربر جاری؛ WebMethod پیشنهادی/نیازمند تطبیق
    // شناسه کاربر عمداً از payload ارسال نمی‌شود؛ سرور باید آن را از Session بخواند.
    getMyFollowups: function () {
        return trackingApiPost("Follow.aspx/MyFollowupsForCurrentUser", {});
    }
};
*/

/* Live bridge used by UI code. It does not issue requests while preview mode is on. */
function trackingApiReady(methods) {
    if (TRACKING_DEMO_MODE) return false;
    var required = Array.isArray(methods) ? methods : [methods];
    if (typeof trackingApi === "undefined" || !trackingApi) {
        trackingNotifyWarning("بخش API هنوز کامنت است؛ برای اتصال واقعی، بلوک API ADAPTER را فعال کنید.");
        return false;
    }
    var missing = required.filter(function (name) { return typeof trackingApi[name] !== "function"; });
    if (missing.length) {
        trackingNotifyWarning("متدهای API زیر تعریف نشده‌اند: " + missing.join("، "));
        return false;
    }
    return true;
}
function trackingCallApi(method, payload) {
    try {
        return trackingApi[method](payload || {});
    } catch (error) {
        trackingNotifyError("خطا در آماده‌سازی درخواست API: " + method);
        return null;
    }
}
var TRACKING_DEMO_TODAY = "1405/07/06";
var trackingDemoCurrentUser = { id: 17, name: "کاربر واردشده (نمونه)" };
var trackingDemoFamilies = {
    "72": {
        title: "خانواده رضایی",
        FatherFullName: "آرمان رضایی", fatherPhone: "09120001072", fatherBirthDate: "1368/03/12",
        MotherFullName: "نگار محمدی", motherPhone: "09120002072", motherBirthDate: "1371/08/24",
        childrenNames: "پارسا، باران", acquaintanceMethod: "معرفی مشتریان قبلی",
        invoiceCount: "۳ فاکتور", totalInvoices: "۱۸٬۵۰۰٬۰۰۰ تومان", totalDiscount: "۱٬۲۰۰٬۰۰۰ تومان",
        totalGift: "۵۰۰٬۰۰۰ تومان", totalPayment: "۱۲٬۰۰۰٬۰۰۰ تومان", remainingBalance: "۵٬۳۰۰٬۰۰۰ تومان",
        financialStatus: "بدهکار",
        customerTags: [{ Title: "مشتری وفادار", Color: "#167a59" }, { Title: "علاقه‌مند به آلبوم", Color: "#2563eb" }, { Title: "خانواده", Color: "#8b5cf6" }]
    },
    "74": {
        title: "خانواده احمدی", FatherFullName: "سامان احمدی", fatherPhone: "09120001074", fatherBirthDate: "1365/11/02",
        MotherFullName: "مریم کاظمی", motherPhone: "09120002074", motherBirthDate: "1369/04/17",
        childrenNames: "آوا", acquaintanceMethod: "اینستاگرام", invoiceCount: "۲ فاکتور",
        totalInvoices: "۹٬۸۰۰٬۰۰۰ تومان", totalDiscount: "۳۰۰٬۰۰۰ تومان", totalGift: "۰ تومان",
        totalPayment: "۹٬۵۰۰٬۰۰۰ تومان", remainingBalance: "۰ تومان", financialStatus: "تسویه",
        customerTags: [{ Title: "عکاسی عروسی", Color: "#b45309" }, { Title: "تسویه‌شده", Color: "#15803d" }]
    },
    "76": {
        title: "خانواده مرادی", FatherFullName: "پیمان مرادی", fatherPhone: "09120001076", fatherBirthDate: "1367/06/09",
        MotherFullName: "سحر یوسفی", motherPhone: "09120002076", motherBirthDate: "1370/02/21",
        childrenNames: "—", acquaintanceMethod: "عبور از مقابل آتلیه", invoiceCount: "۱ فاکتور",
        totalInvoices: "۶٬۲۰۰٬۰۰۰ تومان", totalDiscount: "۲۰۰٬۰۰۰ تومان", totalGift: "۱۰۰٬۰۰۰ تومان",
        totalPayment: "۷٬۰۰۰٬۰۰۰ تومان", remainingBalance: "۸۰۰٬۰۰۰- تومان", financialStatus: "بستانکار",
        customerTags: [{ Title: "در انتظار قرارداد", Color: "#c2410c" }, { Title: "پیگیری فوری", Color: "#dc2626" }]
    }
};
var trackingDemoCases = [
    {
        TrackId: 315, FamilyId: 72, FamilyTitle: "خانواده رضایی", TypeTitle: "مشاوره آلبوم و چاپ",
        CreationTime: "1405/07/02 - 10:15", CauserName: "کوشا عابدینی", LastTrackDate: "1405/07/05", LastTrackTime: "15:24",
        LastTrackBy: 17, LastTrackByName: "کاربر واردشده", LastTrackDesc: "نمونه آلبوم‌ها ارسال شد؛ منتظر نظر مشتری هستیم.",
        LastTrackNextDate: "1405/07/06", LastTrackNextTime: "09:30", NextDate: "1405/07/06", NextTime: "09:30",
        NextTrackByName: "کاربر واردشده", FatherPhone: "09120001072", IsToday: true, IsOverdue: false,
        IsCompleted: false, IsCaseClosed: false, History: [
            { DetailId: 901, Date: "1405/07/04", Time: "12:10", Desc: "تماس اولیه انجام شد و درباره اندازه آلبوم و تعداد عکس‌ها توضیح داده شد.", TrackByName: "کوشا عابدینی", NextDate: "1405/07/05", NextTime: "15:00", NextTrackByName: "کاربر واردشده", ResponsibleId: 17 },
            { DetailId: 902, Date: "1405/07/05", Time: "15:24", Desc: "نمونه آلبوم‌ها ارسال شد؛ مشتری درخواست کرد فردا برای انتخاب نهایی تماس گرفته شود.", TrackByName: "کاربر واردشده", NextDate: "1405/07/06", NextTime: "09:30", NextTrackByName: "کاربر واردشده", ResponsibleId: 17 }
        ]
    },
    {
        TrackId: 316, FamilyId: 74, FamilyTitle: "خانواده احمدی", TypeTitle: "هماهنگی آلبوم عروسی",
        CreationTime: "1405/07/01 - 11:40", CauserName: "مینا شریفی", LastTrackDate: "1405/07/03", LastTrackTime: "16:05",
        LastTrackBy: 18, LastTrackByName: "مینا شریفی", LastTrackDesc: "مشتری زمان تحویل آلبوم را پیگیری کرد؛ نیاز به هماهنگی با لابراتوار دارد.",
        LastTrackNextDate: "1405/07/04", LastTrackNextTime: "12:00", NextDate: "1405/07/04", NextTime: "12:00",
        NextTrackByName: "کاربر واردشده", FatherPhone: "09120001074", IsToday: false, IsOverdue: true,
        IsCompleted: false, IsCaseClosed: false, History: [
            { DetailId: 903, Date: "1405/07/02", Time: "13:35", Desc: "وضعیت چاپ آلبوم بررسی شد و زمان تقریبی تحویل اعلام شد.", TrackByName: "مینا شریفی", NextDate: "1405/07/03", NextTime: "16:00", NextTrackByName: "مینا شریفی", ResponsibleId: 18 },
            { DetailId: 904, Date: "1405/07/03", Time: "16:05", Desc: "مشتری برای تحویل آلبوم پیگیری داشت؛ هماهنگی نهایی با لابراتوار باقی مانده است.", TrackByName: "مینا شریفی", NextDate: "1405/07/04", NextTime: "12:00", NextTrackByName: "کاربر واردشده", ResponsibleId: 17 }
        ]
    },
    {
        TrackId: 321, FamilyId: 72, FamilyTitle: "خانواده رضایی", TypeTitle: "انتخاب عکس‌های کودک",
        CreationTime: "1405/07/03 - 09:20", CauserName: "کوشا عابدینی", LastTrackDate: "1405/07/05", LastTrackTime: "18:10",
        LastTrackBy: 17, LastTrackByName: "کاربر واردشده", LastTrackDesc: "گالری برای مشتری ارسال شده و منتظر انتخاب عکس‌ها هستیم.",
        LastTrackNextDate: "1405/07/06", LastTrackNextTime: "13:00", NextDate: "1405/07/06", NextTime: "13:00",
        NextTrackByName: "کاربر واردشده", FatherPhone: "09120001072", IsToday: true, IsOverdue: false,
        IsCompleted: false, IsCaseClosed: false, History: [
            { DetailId: 905, Date: "1405/07/05", Time: "18:10", Desc: "لینک گالری عکس‌ها ارسال شد. قرار شد در صورت نیاز، برای انتخاب عکس‌های آلبوم راهنمایی کنیم.", TrackByName: "کاربر واردشده", NextDate: "1405/07/06", NextTime: "13:00", NextTrackByName: "کاربر واردشده", ResponsibleId: 17 }
        ]
    },
    {
        TrackId: 329, FamilyId: 76, FamilyTitle: "خانواده مرادی", TypeTitle: "پیگیری قرارداد تصویربرداری",
        CreationTime: "1405/06/29 - 14:30", CauserName: "مینا شریفی", LastTrackDate: "1405/07/02", LastTrackTime: "11:45",
        LastTrackBy: 18, LastTrackByName: "مینا شریفی", LastTrackDesc: "پیش‌فاکتور ارسال شده؛ منتظر اعلام نظر و تأیید شرایط هستیم.",
        LastTrackNextDate: "1405/07/05", LastTrackNextTime: "10:30", NextDate: "1405/07/05", NextTime: "10:30",
        NextTrackByName: "کاربر واردشده", FatherPhone: "09120001076", IsToday: false, IsOverdue: true,
        IsCompleted: false, IsCaseClosed: false, History: [
            { DetailId: 906, Date: "1405/07/02", Time: "11:45", Desc: "پیش‌فاکتور خدمات تصویربرداری ارسال شد. مشتری درخواست فرصت برای بررسی هزینه‌ها داشت.", TrackByName: "مینا شریفی", NextDate: "1405/07/05", NextTime: "10:30", NextTrackByName: "کاربر واردشده", ResponsibleId: 17 }
        ]
    }
];

function trackingDemoFindCase(caseId) {
    return trackingDemoCases.find(function (item) { return String(item.TrackId) === String(caseId); }) || null;
}
function trackingDemoCurrentItems() {
    return trackingDemoCases.filter(function (item) {
        return !item.IsCaseClosed && !myFollowupsIsCompleted(item) && (myFollowupsGetBucket(item) === "today" || myFollowupsGetBucket(item) === "overdue");
    });
}
function trackingDemoUpdateBucket(item, date) {
    var normalized = trackingEnglishDigits(date || "").replace(/-/g, "/");
    item.IsToday = normalized === TRACKING_DEMO_TODAY;
    item.IsOverdue = !!normalized && normalized < TRACKING_DEMO_TODAY;
    item.Bucket = item.IsToday ? "today" : (item.IsOverdue ? "overdue" : "other");
}
function trackingDemoAddOptions(selector, rows) {
    var $select = $(selector);
    if (!$select.length) return;
    rows.forEach(function (row) {
        if (!$select.find("option").filter(function () { return String(this.value) === String(row.value); }).length) {
            $select.append($("<option>", { value: row.value, "data-demo-option": "true" }).text(row.text));
        }
    });
}
function trackingDemoInitialize() {
    if (!TRACKING_DEMO_MODE) return;
    trackingDemoAddOptions("#trackingCustomerSelect", [
        { value: "72", text: "خانواده رضایی · نمونه" },
        { value: "74", text: "خانواده احمدی · نمونه" },
        { value: "76", text: "خانواده مرادی · نمونه" }
    ]);
    trackingDemoAddOptions("#caseType", [
        { value: "demo-photo-consult", text: "مشاوره عکس و آلبوم · نمونه" },
        { value: "demo-contract", text: "پیگیری قرارداد · نمونه" },
        { value: "demo-delivery", text: "هماهنگی تحویل سفارش · نمونه" }
    ]);
    trackingDemoAddOptions("#td_nextResponsible", [
        { value: "17", text: "کاربر واردشده (نمونه)" },
        { value: "18", text: "مینا شریفی (نمونه)" }
    ]);
    trackingDemoAddOptions("#t_ReasonFailure", [
        { value: "demo-no-response", text: "عدم پاسخ‌گویی مشتری" },
        { value: "demo-budget", text: "عدم توافق بر سر هزینه" },
        { value: "demo-postponed", text: "تعویق تصمیم مشتری" },
        { value: "demo-other", text: "سایر موارد" }
    ]);
    $("#trackingDemoBanner").show();
    $("#myFuPrivacyText").text("حالت پیش‌نمایش فعال است؛ اطلاعات و تغییرات این صفحه فقط نمونه هستند و در سرور ذخیره نمی‌شوند.");
}
function trackingDemoPopulateFamily(familyId) {
    var family = trackingDemoFamilies[String(familyId)];
    if (!family) { trackingClearCustomerInfo(); return; }
    trackingSetText("#tr_familyTitle", family.title);
    trackingSetText("#tr_FatherFullName", family.FatherFullName);
    trackingSetText("#tr_fatherPhone", family.fatherPhone);
    trackingSetText("#tr_fatherBirthDate", family.fatherBirthDate);
    trackingSetText("#tr_MotherFullName", family.MotherFullName);
    trackingSetText("#tr_motherPhone", family.motherPhone);
    trackingSetText("#tr_motherBirthDate", family.motherBirthDate);
    trackingSetText("#tr_childrenNames", family.childrenNames);
    trackingSetText("#tr_acquaintanceMethod", family.acquaintanceMethod);
    trackingSetText("#tr_invoiceCount", family.invoiceCount);
    trackingSetText("#tr_totalInvoices", family.totalInvoices);
    trackingSetText("#tr_totalDiscount", family.totalDiscount);
    trackingSetText("#tr_totalGift", family.totalGift);
    trackingSetText("#tr_totalPayment", family.totalPayment);
    trackingSetText("#tr_remainingBalance", family.remainingBalance);
    trackingSetFinancialStatus(family);
    trackingRenderCustomerTags(family.customerTags);
}
function trackingDemoReopenMyFollowups() {
    myFollowupsItems = trackingDemoCurrentItems();
    myFollowupsSetBadge(myFollowupsItems.length);
    renderMyFollowups(myFollowupsItems);
}
function trackingDemoOpenCasesForFamily(familyId) {
    return trackingDemoCases.filter(function (item) { return String(item.FamilyId) === String(familyId) && !item.IsCaseClosed; });
}
function trackingDemoNextDetailId() {
    var highest = 900;
    trackingDemoCases.forEach(function (item) { (item.History || []).forEach(function (detail) { highest = Math.max(highest, Number(detail.DetailId) || 0); }); });
    return highest + 1;
}
function trackingDemoFormatDetailFromForm(detailId) {
    var responsibleId = $("#td_nextResponsible").val();
    var responsibleText = $("#td_nextResponsible option:selected").text();
    return {
        DetailId: detailId,
        Date: $("#td_Date").val(), Time: $("#td_Time").val(), Desc: $("#td_Desc").val(),
        TrackByName: trackingDemoCurrentUser.name,
        NextDate: $("#td_NextDate").val(), NextTime: $("#td_NextTime").val(),
        NextTrackByName: $("#td_NextDate").val() ? (responsibleText || "کاربر واردشده (نمونه)") : "—",
        ResponsibleId: responsibleId || trackingDemoCurrentUser.id
    };
}
function trackingDemoUpdateCaseFromDetail(item, detail) {
    item.LastTrackDate = detail.Date;
    item.LastTrackTime = detail.Time;
    item.LastTrackBy = trackingDemoCurrentUser.id;
    item.LastTrackByName = trackingDemoCurrentUser.name;
    item.LastTrackDesc = detail.Desc;
    item.LastTrackNextDate = detail.NextDate || "—";
    item.LastTrackNextTime = detail.NextTime || "—";
    item.NextDate = detail.NextDate || "";
    item.NextTime = detail.NextTime || "";
    item.NextTrackByName = detail.NextTrackByName || "—";
    item.ResponsibleId = detail.ResponsibleId;
    item.IsCompleted = !detail.NextDate;
    trackingDemoUpdateBucket(item, detail.NextDate);
}
function trackingDemoShowFormForEdit(detailId) {
    var item = trackingDemoFindCase(trackId);
    if (!item) return false;
    var detail = (item.History || []).find(function (row) { return String(row.DetailId) === String(detailId); });
    if (!detail) return false;
    trackDetailId = detail.DetailId;
    myFollowupsReturnAfterSave = trackingDetailSourceModal === "myFollowupsModal";
    $("#headernewTrackingModal").text("ویرایش پیگیری نمونه");
    $("#td_nextResponsible").val(String(detail.ResponsibleId || 17));
    $("#td_Desc").val(detail.Desc || "");
    $("#td_Date").val(detail.Date || "");
    $("#td_Time").val(detail.Time || "");
    $("#td_NextDate").val(detail.NextDate || "");
    $("#td_NextTime").val(detail.NextTime || "");
    trackingSwitchModal("trackDetailModal", "newTrackingModal");
    return true;
}

/* ---------- UI utilities ---------- */
function trackingNotifySuccess(message, title) {
    if (window.toastr && typeof toastr.success === "function") toastr.success(message, title || "موفق");
    else if (typeof alert === "function") alert(message);
}
function trackingNotifyError(message, title) {
    if (typeof ShowError === "function") ShowError(message);
    else if (window.toastr && typeof toastr.error === "function") toastr.error(message, title || "خطا");
    else if (typeof alert === "function") alert(message);
}
function trackingNotifyWarning(message) {
    if (window.toastr && typeof toastr.warning === "function") toastr.warning(message, "توجه");
    else trackingNotifyError(message, "توجه");
}
function trackingResult(msg) {
    var result = msg && Object.prototype.hasOwnProperty.call(msg, "d") ? msg.d : msg;
    if (typeof result === "string") {
        try { result = JSON.parse(result); } catch (ignore) { /* keep raw string */ }
    }
    return result;
}
function trackingText(value, fallback) {
    if (value === undefined || value === null || String(value).trim() === "") return fallback || "—";
    return String(value);
}
function trackingAppendText(parent, tagName, className, text) {
    var $el = $("<" + tagName + ">");
    if (className) $el.addClass(className);
    $el.text(trackingText(text));
    $(parent).append($el);
    return $el;
}
function trackingGetFirstValue(source, keys) {
    if (!source) return null;
    for (var i = 0; i < keys.length; i++) {
        var value = source[keys[i]];
        if (value !== undefined && value !== null && String(value).trim() !== "") return value;
    }
    return null;
}
function trackingEnglishDigits(value) {
    return String(value == null ? "" : value)
        .replace(/[۰-۹]/g, function (digit) { return String(digit.charCodeAt(0) - 1776); })
        .replace(/[٠-٩]/g, function (digit) { return String(digit.charCodeAt(0) - 1632); });
}
function trackingParseMoney(value) {
    if (value === undefined || value === null || String(value).trim() === "") return null;
    var normalized = trackingEnglishDigits(value).replace(/[٬،,\s]/g, "").replace(/[^0-9.\-]/g, "");
    if (!normalized || normalized === "-" || normalized === ".") return null;
    var numberValue = Number(normalized);
    return isNaN(numberValue) ? null : numberValue;
}
function trackingModalShow(modalId) {
    var element = document.getElementById(modalId);
    if (!element) { trackingNotifyError("مودال «" + modalId + "» در صفحه پیدا نشد."); return; }
    if (window.bootstrap && bootstrap.Modal) {
        var instance = bootstrap.Modal.getInstance(element) || new bootstrap.Modal(element);
        instance.show();
    } else if (window.jQuery && $.fn && typeof $.fn.modal === "function") {
        $(element).modal("show");
    } else {
        trackingNotifyError("کتابخانه مودال Bootstrap بارگذاری نشده است.");
    }
}
function trackingModalHide(modalId, afterHidden) {
    var element = document.getElementById(modalId);
    if (!element) { if (typeof afterHidden === "function") afterHidden(); return; }
    var completed = false;
    function done() {
        if (completed) return;
        completed = true;
        if (typeof afterHidden === "function") afterHidden();
    }
    if (window.bootstrap && bootstrap.Modal) {
        element.addEventListener("hidden.bs.modal", done, { once: true });
        var instance = bootstrap.Modal.getInstance(element) || new bootstrap.Modal(element);
        if (!element.classList.contains("show")) { element.removeEventListener("hidden.bs.modal", done); done(); }
        else instance.hide();
    } else if (window.jQuery && $.fn && typeof $.fn.modal === "function") {
        if (!$(element).hasClass("show") && !$(element).is(":visible")) { done(); return; }
        $(element).one("hidden.bs.modal.tracking", done).modal("hide");
    } else {
        element.classList.remove("show");
        element.style.display = "none";
        done();
    }
}
function trackingSyncBackButton(modalId) {
    var parentId = trackingModalParents[modalId] || "";
    var $button = $(".tracking-back-button[data-tracking-back-for='" + modalId + "']");
    if (!$button.length) return;
    if (parentId && document.getElementById(parentId)) {
        var labels = {
            trackingModal: "پرونده‌ها و اطلاعات مشتری",
            trackDetailModal: "جزئیات پیگیری",
            newTrackingModal: "ثبت پیگیری",
            FinishedTrackingModal: "بستن پرونده",
            myFollowupsModal: "پیگیری‌های من"
        };
        $button.attr("title", "بازگشت به " + (labels[parentId] || "مرحله قبل")).show();
    } else {
        $button.hide();
    }
}

function trackingSwitchModal(fromModalId, toModalId, afterShow) {
    /* Remember the exact source so the child modal can return to it. */
    if (fromModalId && toModalId && fromModalId !== toModalId) {
        trackingModalParents[toModalId] = fromModalId;
        trackingSyncBackButton(toModalId);
    }
    var openNext = function () {
        trackingModalShow(toModalId);
        if (typeof afterShow === "function") afterShow();
    };
    var source = fromModalId ? document.getElementById(fromModalId) : null;
    if (source && (source.classList.contains("show") || $(source).is(":visible"))) trackingModalHide(fromModalId, openNext);
    else openNext();
}

/* Return to the modal that launched the current one, preserving the existing workflow. */
function trackingModalGoBack(currentModalId) {
    var previousModalId = trackingModalParents[currentModalId] || "";
    if (!previousModalId || !document.getElementById(previousModalId)) {
        trackingModalHide(currentModalId);
        return;
    }
    /* Clear this child link after using it; a future opening records its new parent. */
    delete trackingModalParents[currentModalId];
    trackingSyncBackButton(currentModalId);
    trackingModalHide(currentModalId, function () {
        if (previousModalId === "trackDetailModal") {
            GetTrackDetails(trackId);
        } else if (previousModalId === "myFollowupsModal") {
            loadMyFollowups(false);
        } else if (previousModalId === "trackingModal" && familyId_ForTracking && String(familyId_ForTracking) !== "0") {
            loadOpenCases(familyId_ForTracking);
        }
        trackingModalShow(previousModalId);
    });
}
function trackingSetButtonBusy($button, isBusy, busyText) {
    if (!$button || !$button.length) return;
    if (isBusy) {
        $button.data("tracking-original-html", $button.html());
        $button.prop("disabled", true).addClass("tracking-is-loading");
        if (busyText) $button.text(busyText);
    } else {
        var original = $button.data("tracking-original-html");
        if (original !== undefined) $button.html(original);
        $button.prop("disabled", false).removeClass("tracking-is-loading");
    }
}
function trackingClearCustomerInfo() {
    $("#trackingOpenCasesCount").text("۰ پرونده");
    ["#tr_familyTitle", "#tr_FatherFullName", "#tr_fatherPhone", "#tr_fatherBirthDate",
        "#tr_MotherFullName", "#tr_motherPhone", "#tr_motherBirthDate", "#tr_childrenNames",
        "#tr_acquaintanceMethod", "#tr_invoiceCount", "#tr_totalInvoices", "#tr_totalDiscount",
        "#tr_totalGift", "#tr_totalPayment", "#tr_remainingBalance"].forEach(function (selector) {
            $(selector).text("—");
        });
    trackingSetFinancialStatus({});
    trackingRenderCustomerTags([]);
    $("#openCasesContainer").empty().append(
        $("<div>", { "class": "col-12" }).append(
            $("<div>", { "class": "tracking-empty-state" }).append(
                $("<i>", { "class": "la la-user", "aria-hidden": "true" }),
                $("<span>", { "text": "ابتدا مشتری را انتخاب کنید." })
            )
        )
    );
}
function trackingClearFollowupForm() {
    trackDetailId = 0;
    $("#td_Desc").val("");
    $("#td_Date").val(TRACKING_DEMO_MODE ? TRACKING_DEMO_TODAY : (typeof currentDateFor_Track !== "undefined" ? currentDateFor_Track : ""));
    $("#td_Time").val(TRACKING_DEMO_MODE ? "09:30" : (typeof currentTimeFor_Track !== "undefined" ? currentTimeFor_Track : ""));
    $("#td_NextDate").val("");
    $("#td_NextTime").val("");
    $("#td_nextResponsible").val(TRACKING_DEMO_MODE ? String(trackingDemoCurrentUser.id) : (typeof currentUserLogined !== "undefined" ? currentUserLogined : ""));
    $("#headernewTrackingModal").text("ثبت پیگیری جدید");
}
function trackingMaybeRefreshFollowTable() {
    if (TRACKING_DEMO_MODE) return;
    if (typeof loadTableDataFollow === "function") loadTableDataFollow();
}

/* ---------- Main customer modal ---------- */
function closeModaltracking() { trackingModalHide("trackingModal"); }
function closeModalTrackDetail() { trackingModalHide("trackDetailModal"); }
function closeModalTrackDetailAddEdit() { trackingModalHide("newTrackingModal"); }
function closeModalFinishedTrackingModal() { trackingModalHide("FinishedTrackingModal"); }

/* ---------- Explicit sample-data loader (restored; non-persistent) ---------- */
function trackingLoadSampleData() {
    if (!TRACKING_DEMO_MODE) {
        trackingNotifyWarning("حالت پیش‌نمایش غیرفعال است؛ برای دیدن داده نمونه، TRACKING_DEMO_MODE را true کنید.");
        return;
    }
    var sampleFamilyId = "72";
    var family = trackingDemoFamilies && trackingDemoFamilies[sampleFamilyId];
    if (!family) {
        trackingNotifyError("اطلاعات نمونه در اسکریپت پیدا نشد.");
        return;
    }
    var select = document.getElementById("factorFamilyForTrackingDisplay");
    if (!select) {
        trackingNotifyError("فیلد انتخاب مشتری در مودال پیدا نشد.");
        return;
    }
    //var hasOption = Array.prototype.some.call(select.options, function (option) {
    //    return String(option.value) === sampleFamilyId;
    //});
    //if (!hasOption) {
    //    var option = document.createElement("option");
    //    option.value = sampleFamilyId;
    //    option.setAttribute("data-demo-option", "true");
    //    option.textContent = family.title + " · نمونه";
    //    select.appendChild(option);
    //}
    /* Invalidate pending requests so a stale response cannot replace the preview. */
    trackingFamilyRequestToken++;
    trackingCasesRequestToken++;
    trackingDetailsRequestToken++;
    trackId = 0;
    trackDetailId = 0;
    select.value = sampleFamilyId;
    TrackingCustomerSelectionChanged(select);
    trackingNotifySuccess("اطلاعات خانواده و پرونده‌های نمونه نمایش داده شد؛ چیزی در سرور ذخیره نمی‌شود.");
}

function TrackingCustomerSelectionChanged(selectElement) {
    var $select = $(selectElement);
    var familyId = $select.val();
    if (!familyId) {
        familyId_ForTracking = "0";
        trackingClearCustomerInfo();
        return;
    }
    var $option = $select.find("option:selected");
    var familyTitle = $option.attr("data-family-title") || $option.text().trim();
    GetFamilyInfo_For_TrackingModal(familyId, familyTitle);
}
function GetFamilyInfo_For_TrackingModal(id, familyTitle) {
    familyId_ForTracking = id;
    $("#headertrackingModal").text("پرونده پیگیری " + trackingText(familyTitle, "مشتری"));
    $("#headernewTrackingModal").text("خانواده " + trackingText(familyTitle, "مشتری"));
    if ($("#trackingCustomerSelect option").filter(function () { return String(this.value) === String(id); }).length) {
        $("#trackingCustomerSelect").val(String(id));
    }
    loadFamilyData(id);
    loadOpenCases(id);
}
function loadFamilyData(familyId) {
    if (TRACKING_DEMO_MODE) { trackingDemoPopulateFamily(familyId); return; }
    if (!trackingApiReady(["getCustomerProfile", "getCustomerFinancialInfo"])) return;

    var requestToken = ++trackingFamilyRequestToken;
    var payload = { familyId: familyId };
    var profileRequest = trackingCallApi("getCustomerProfile", payload);
    var financialRequest = trackingCallApi("getCustomerFinancialInfo", payload);
    if (!profileRequest || !financialRequest) return;

    profileRequest.done(function (msg) {
        if (requestToken !== trackingFamilyRequestToken || String(familyId) !== String(familyId_ForTracking)) return;
        var result = trackingResult(msg) || {};
        var profile = result.Profile || result.CustomerInfo || result.FamilyInfo || result;
        trackingSetText("#tr_familyTitle", trackingGetFirstValue(profile, ["title", "Title", "FamilyTitle"]));
        trackingSetText("#tr_fatherPhone", trackingGetFirstValue(profile, ["fatherPhone", "FatherPhone"]));
        trackingSetText("#tr_FatherFullName", trackingGetFirstValue(profile, ["FatherFullName", "fatherFullName"]));
        trackingSetText("#tr_MotherFullName", trackingGetFirstValue(profile, ["MotherFullName", "motherFullName"]));
        trackingSetText("#tr_motherPhone", trackingGetFirstValue(profile, ["motherPhone", "MotherPhone"]));
        trackingSetText("#tr_childrenNames", trackingGetFirstValue(profile, ["childrenNames", "ChildrenNames", "Children"]));
        trackingSetText("#tr_fatherBirthDate", trackingGetFirstValue(profile, ["fatherBirthDate", "FatherBirthDate", "fatherDateOfBirth", "FatherDateOfBirth"]));
        trackingSetText("#tr_motherBirthDate", trackingGetFirstValue(profile, ["motherBirthDate", "MotherBirthDate", "motherDateOfBirth", "MotherDateOfBirth"]));
        trackingSetText("#tr_acquaintanceMethod", trackingGetFirstValue(profile, ["acquaintanceMethod", "AcquaintanceMethod", "acquaintanceTitle", "AcquaintanceTitle"]));
        trackingRenderCustomerTags(trackingGetFirstValue(profile, ["customerTags", "CustomerTags", "tags", "Tags"]));
    }).fail(function () {
        if (requestToken !== trackingFamilyRequestToken) return;
        trackingNotifyError("دریافت اطلاعات پایه مشتری با خطا مواجه شد.");
    });

    financialRequest.done(function (msg) {
        if (requestToken !== trackingFamilyRequestToken || String(familyId) !== String(familyId_ForTracking)) return;
        var result = trackingResult(msg) || {};
        var finance = result.FinancialInfo || result.FinanceInfo || result;
        trackingSetText("#tr_invoiceCount", trackingGetFirstValue(finance, ["invoiceCount", "InvoiceCount"]));
        trackingSetText("#tr_totalInvoices", trackingGetFirstValue(finance, ["totalInvoices", "TotalInvoices"]));
        trackingSetText("#tr_totalDiscount", trackingGetFirstValue(finance, ["totalDiscount", "TotalDiscount"]));
        trackingSetText("#tr_totalGift", trackingGetFirstValue(finance, ["totalGift", "TotalGift"]));
        trackingSetText("#tr_totalPayment", trackingGetFirstValue(finance, ["totalPayment", "TotalPayment"]));
        trackingSetText("#tr_remainingBalance", trackingGetFirstValue(finance, ["remainingBalance", "RemainingBalance"]));
        trackingSetFinancialStatus(finance);
    }).fail(function () {
        if (requestToken !== trackingFamilyRequestToken) return;
        trackingNotifyError("دریافت اطلاعات مالی مشتری با خطا مواجه شد.");
    });
}

function trackingSetText(selector, value) { $(selector).text(trackingText(value)); }
function trackingSetFinancialStatus(family) {
    var status = trackingGetFirstValue(family, ["financialStatus", "FinancialStatus", "currentFinancialStatus", "CurrentFinancialStatus"]);
    var balance = trackingGetFirstValue(family, ["remainingBalance", "RemainingBalance"]);
    var statusText = status == null ? "" : String(status).trim();
    var statusClass = "is-neutral";
    if (!statusText) {
        // قرارداد fallback: مانده مثبت=بدهکار، منفی=بستانکار، صفر=تسویه؛ در صورت تفاوت، وضعیت را از سرور ارسال کنید.
        var amount = trackingParseMoney(balance);
        if (amount !== null) statusText = amount === 0 ? "تسویه" : (amount > 0 ? "بدهکار" : "بستانکار");
    }
    if (/تسویه|تسویه\s*شده|settled|paid/i.test(statusText)) statusClass = "is-settled";
    else if (/بدهکار|مدیون|debtor|debit/i.test(statusText)) statusClass = "is-debtor";
    else if (/بستانکار|طلبکار|creditor|credit/i.test(statusText)) statusClass = "is-creditor";
    $("#tr_financialStatus").removeClass("is-settled is-debtor is-creditor is-neutral").addClass(statusClass).text(statusText || "نامشخص");
}
function trackingRenderCustomerTags(tags) {
    var $container = $("#tr_customerTags").empty();
    var tagList = Array.isArray(tags) ? tags : [];
    if (!tagList.length) {
        trackingAppendText($container, "span", "tracking-tags-empty", "بدون برچسب ثبت‌شده");
        return;
    }
    tagList.forEach(function (tag) {
        var name = typeof tag === "string" ? tag : trackingGetFirstValue(tag, ["Title", "Name", "TagTitle", "title", "name"]);
        if (name == null || String(name).trim() === "") return;
        var $chip = $("<span>", { "class": "customer-tag-chip" }).text(String(name).trim());
        var color = tag && typeof tag === "object" ? trackingGetFirstValue(tag, ["Color", "HexColor", "color", "hexColor"]) : null;
        if (typeof color === "string" && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(color.trim())) {
            $chip.css({ "background-color": color.trim(), "border-color": color.trim(), "color": "#fff" });
        }
        $container.append($chip);
    });
    if (!$container.children().length) trackingAppendText($container, "span", "tracking-tags-empty", "بدون برچسب ثبت‌شده");
}

/* ---------- Open cases ---------- */
function loadOpenCases(familyId) {
    if (TRACKING_DEMO_MODE) { renderOpenCases(trackingDemoOpenCasesForFamily(familyId)); return; }
    if (!trackingApiReady("getOpenCases")) return;
    var requestToken = ++trackingCasesRequestToken;
    var request = trackingCallApi("getOpenCases", { familyId: familyId });
    if (!request) return;
    request.done(function (msg) {
        if (requestToken !== trackingCasesRequestToken || String(familyId) !== String(familyId_ForTracking)) return;
        var result = trackingResult(msg);
        var cases = Array.isArray(result) ? result : (result && (result.Items || result.Cases || result.Data)) || [];
        renderOpenCases(Array.isArray(cases) ? cases : []);
    }).fail(function () {
        if (requestToken !== trackingCasesRequestToken) return;
        $("#openCasesContainer").empty().append($("<div>", { "class": "col-12" }).append(
            $("<div>", { "class": "tracking-empty-state" }).append(
                $("<i>", { "class": "la la-exclamation-circle", "aria-hidden": "true" }),
                $("<span>", { "text": "دریافت پرونده‌های باز با خطا مواجه شد." })
            )
        ));
        trackingNotifyError("دریافت پرونده‌های باز با خطا مواجه شد.");
    });
}

function renderOpenCases(cases) {
    var $container = $("#openCasesContainer").empty();
    var caseRows = Array.isArray(cases) ? cases : [];
    $("#trackingOpenCasesCount").text(trackingEnglishDigits(String(caseRows.length)) + " پرونده");
    if (!Array.isArray(cases) || cases.length === 0) {
        $container.append($("<div>", { "class": "col-12" }).append(
            $("<div>", { "class": "tracking-empty-state" }).append(
                $("<i>", { "class": "la la-folder-open", "aria-hidden": "true" }),
                $("<span>", { "text": "برای این مشتری پرونده پیگیری بازی وجود ندارد." })
            )
        ));
        return;
    }
    cases.forEach(function (caseItem) {
        var caseId = caseItem.TrackId;
        var lastTrackBy = caseItem.LastTrackBy;
        var $col = $("<div>", { "class": "col-xl-6 col-lg-6 col-md-12 col-sm-12" });
        var $card = $("<article>", { "class": "tracking-case-card" });
        var $header = $("<div>", { "class": "tracking-case-card-header" });
        trackingAppendText($header, "strong", "tracking-case-card-title", trackingText(caseItem.TypeTitle, "پرونده پیگیری"));
        trackingAppendText($header, "span", "tracking-case-id", "پرونده " + trackingText(caseId, "—"));
        var $body = $("<div>", { "class": "tracking-case-card-body" });
        var $grid = $("<div>", { "class": "tracking-case-meta-grid" });
        function meta(label, value, wide) {
            var $item = $("<div>", { "class": "tracking-case-meta" + (wide ? " tracking-case-meta--wide" : "") });
            trackingAppendText($item, "span", "", label);
            trackingAppendText($item, "strong", "", value);
            $grid.append($item);
        }
        meta("تاریخ ایجاد", caseItem.CreationTime);
        meta("ثبت‌کننده", caseItem.CauserName);
        meta("آخرین پیگیری", [trackingText(caseItem.LastTrackDate, "—"), trackingText(caseItem.LastTrackTime, "—")].join(" - "));
        meta("مسئول آخرین پیگیری", caseItem.LastTrackByName || caseItem.LastTrackByNameTitle);
        meta("توضیحات آخرین پیگیری", caseItem.LastTrackDesc, true);
        meta("پیگیری بعدی", [trackingText(caseItem.LastTrackNextDate, "—"), trackingText(caseItem.LastTrackNextTime, "—")].join(" - "), true);
        $body.append($grid);
        var $footer = $("<div>", { "class": "tracking-case-card-footer" });
        var $details = $("<button>", { type: "button", "class": "btn tracking-action-button tracking-action-details" });
        $details.append($("<i>", { "class": "la la-list-alt", "aria-hidden": "true" }), document.createTextNode(" جزئیات پیگیری"));
        $details.on("click", function () { loadCaseDetails(caseId, lastTrackBy); });
        var $finish = $("<button>", { type: "button", "class": "btn tracking-action-button tracking-action-finish" });
        $finish.append($("<i>", { "class": "la la-check-circle", "aria-hidden": "true" }), document.createTextNode(" بستن پرونده"));
        $finish.on("click", function () { OpenFinishedModal(caseId, lastTrackBy, "trackingModal"); });
        $footer.append($details, $finish);
        $card.append($header, $body, $footer);
        $col.append($card);
        $container.append($col);
    });
}

/* ---------- Detail modal and history cards ---------- */
function loadCaseDetails(caseId, lastTrackBy, sourceModalId) {
    trackId = caseId;
    var source = sourceModalId || "trackingModal";
    trackingDetailSourceModal = source;
    myFollowupsReturnAfterSave = (source === "myFollowupsModal");
    trackingClearFollowupForm();
    $("#trackingDetailCaseTitle").text("سوابق پیگیری پرونده شماره " + trackingText(caseId, "—"));
    $("#trackingDetailCaseBadge").text("در حال پیگیری");
    if (String(lastTrackBy) === "0" || lastTrackBy == null || lastTrackBy === "") {
        trackingNotifyWarning("برای این پرونده هنوز پیگیری ثبت نشده است؛ می‌توانید اولین پیگیری را ثبت کنید.");
        trackingSwitchModal(source, "newTrackingModal");
        return;
    }
    trackingSwitchModal(source, "trackDetailModal", function () { GetTrackDetails(trackId); });
}
function GetTrackDetails(currentTrackId) {
    if (currentTrackId !== undefined && currentTrackId !== null) trackId = currentTrackId;
    if (TRACKING_DEMO_MODE) {
        var demoCase = trackingDemoFindCase(trackId);
        renderCaseTrackings(demoCase ? (demoCase.History || []) : []);
        return;
    }
    if (!trackingApiReady("getCaseTrackings")) return;
    var requestedTrackId = trackId;
    var requestToken = ++trackingDetailsRequestToken;
    $("#caseTrackingContainer").empty().append($("<div>", { "class": "col-12" }).append(
        $("<div>", { "class": "tracking-empty-state" }).append(
            $("<i>", { "class": "la la-spinner la-spin", "aria-hidden": "true" }),
            $("<span>", { "text": "در حال دریافت سوابق پیگیری..." })
        )
    ));
    var request = trackingCallApi("getCaseTrackings", { trackId: trackId });
    if (!request) return;
    request.done(function (msg) {
        if (requestToken !== trackingDetailsRequestToken || String(trackId) !== String(requestedTrackId)) return;
        var result = trackingResult(msg);
        var rows = Array.isArray(result) ? result : (result && (result.Items || result.Trackings || result.History || result.Data)) || [];
        renderCaseTrackings(Array.isArray(rows) ? rows : []);
    }).fail(function () {
        if (requestToken !== trackingDetailsRequestToken || String(trackId) !== String(requestedTrackId)) return;
        $("#caseTrackingContainer").empty().append($("<div>", { "class": "col-12" }).append(
            $("<div>", { "class": "tracking-empty-state" }).append(
                $("<i>", { "class": "la la-exclamation-circle", "aria-hidden": "true" }),
                $("<span>", { "text": "دریافت سوابق پیگیری با خطا مواجه شد." })
            )
        ));
        trackingNotifyError("دریافت سوابق پیگیری با خطا مواجه شد.");
    });
}

function renderCaseTrackings(trackings) {
    var $container = $("#caseTrackingContainer").empty();
    var rows = Array.isArray(trackings) ? trackings : [];
    $("#trackingDetailCount").text(String(rows.length));
    if (!rows.length) {
        $container.append($("<div>", { "class": "col-12" }).append(
            $("<div>", { "class": "tracking-empty-state" }).append(
                $("<i>", { "class": "la la-history", "aria-hidden": "true" }),
                $("<span>", { "text": "برای این پرونده سابقه پیگیری ثبت نشده است." })
            )
        ));
        return;
    }
    rows.forEach(function (tracking) {
        var $col = $("<div>", { "class": "col-lg-6 col-md-6 col-sm-12" });
        var $card = $("<article>", { "class": "tracking-detail-card" });
        var $header = $("<div>", { "class": "tracking-detail-card-header" });
        $header.append($("<i>", { "class": "la la-calendar-check", "aria-hidden": "true" }));
        $header.append(document.createTextNode(" پیگیری در " + trackingText(tracking.Date, "—") + " - " + trackingText(tracking.Time, "—")));
        var $body = $("<div>", { "class": "tracking-detail-card-body" });
        function p(label, value) {
            var $p = $("<p>");
            $p.append($("<strong>").text(label + ": "));
            $p.append(document.createTextNode(trackingText(value)));
            $body.append($p);
        }
        p("توضیحات", tracking.Desc);
        p("ثبت‌کننده", tracking.TrackByName);
        p("پیگیری بعدی", [trackingText(tracking.NextDate, "—"), trackingText(tracking.NextTime, "—")].join(" - "));
        p("مسئول بعدی", tracking.NextTrackByName);
        var $footer = $("<div>", { "class": "tracking-detail-card-footer" });
        var $edit = $("<button>", { type: "button", "class": "btn tracking-detail-action tracking-detail-action-edit NotShowWhenFinishedTrack" });
        $edit.append($("<i>", { "class": "la la-edit", "aria-hidden": "true" }), document.createTextNode(" ویرایش"));
        $edit.on("click", function () { TrackDetailInfo_ForEdit(tracking.DetailId); });
        var $delete = $("<button>", { type: "button", "class": "btn tracking-detail-action tracking-detail-action-delete NotShowWhenFinishedTrack" });
        $delete.append($("<i>", { "class": "la la-trash", "aria-hidden": "true" }), document.createTextNode(" حذف"));
        $delete.on("click", function () { TrackDetailDelete(tracking.DetailId); });
        $footer.append($edit, $delete);
        $card.append($header, $body, $footer);
        $col.append($card);
        $container.append($col);
    });
}
function openNewTrackingFromDetail() {
    trackingClearFollowupForm();
    myFollowupsReturnAfterSave = (trackingDetailSourceModal === "myFollowupsModal");
    $("#headernewTrackingModal").text("ثبت پیگیری جدید");
    trackingSwitchModal("trackDetailModal", "newTrackingModal");
}
function TrackDetailInfo_ForEdit(detailId) {
    trackDetailId = detailId;
    if (TRACKING_DEMO_MODE) { if (!trackingDemoShowFormForEdit(detailId)) trackingNotifyWarning("سابقه نمونه پیدا نشد."); return; }
    if (!trackingApiReady("getTrackingDetailForEdit")) return;
    myFollowupsReturnAfterSave = (trackingDetailSourceModal === "myFollowupsModal");
    var request = trackingCallApi("getTrackingDetailForEdit", { detailId: detailId });
    if (!request) return;
    request.done(function (msg) {
        var result = trackingResult(msg) || {};
        if (result.Result === false) { trackingNotifyError(result.Message || "دریافت اطلاعات پیگیری برای ویرایش انجام نشد."); return; }
        var detail = result.DetailInfo || result.TrackingDetail || result;
        $("#headernewTrackingModal").text("ویرایش پیگیری");
        $("#td_nextResponsible").val(result.ResponsibleId == null ? (detail.ResponsibleId == null ? "" : String(detail.ResponsibleId)) : String(result.ResponsibleId));
        $("#td_Desc").val(detail.Desc || detail.Description || "");
        $("#td_Date").val(detail.Date || "");
        $("#td_Time").val(detail.Time || "");
        $("#td_NextTime").val(detail.NextTime || "");
        $("#td_NextDate").val(detail.NextDate || "");
        trackingSwitchModal("trackDetailModal", "newTrackingModal");
    }).fail(function () { trackingNotifyError("دریافت اطلاعات پیگیری برای ویرایش با خطا مواجه شد."); });
}

/* ---------- Create / save / delete ---------- */
function CreateTrack() {
    var caseType = $("#caseType").val();
    if (!familyId_ForTracking || String(familyId_ForTracking) === "0") { trackingNotifyWarning("ابتدا مشتری را انتخاب کنید."); return; }
    if (!caseType) { trackingNotifyWarning("لطفاً نوع پیگیری را انتخاب کنید."); $("#caseType").trigger("focus"); return; }
    if (TRACKING_DEMO_MODE) {
        var nextId = trackingDemoCases.reduce(function (maxId, item) { return Math.max(maxId, Number(item.TrackId) || 0); }, 300) + 1;
        var family = trackingDemoFamilies[String(familyId_ForTracking)] || {};
        var typeTitle = $("#caseType option:selected").text();
        trackingDemoCases.unshift({
            TrackId: nextId, FamilyId: Number(familyId_ForTracking), FamilyTitle: family.title || "مشتری نمونه",
            TypeTitle: typeTitle, CreationTime: TRACKING_DEMO_TODAY + " - 09:00", CauserName: trackingDemoCurrentUser.name,
            LastTrackDate: "—", LastTrackTime: "—", LastTrackBy: 0, LastTrackByName: "—", LastTrackDesc: "هنوز پیگیری‌ای ثبت نشده است.",
            LastTrackNextDate: "—", LastTrackNextTime: "—", NextDate: "", NextTime: "", NextTrackByName: "—",
            FatherPhone: family.fatherPhone || "", IsToday: false, IsOverdue: false, IsCompleted: false, IsCaseClosed: false, History: []
        });
        $("#caseType").val("");
        renderOpenCases(trackingDemoOpenCasesForFamily(familyId_ForTracking));
        trackingNotifySuccess("پرونده نمونه ایجاد شد؛ برای ثبت اولین پیگیری، جزئیات پرونده را باز کنید.");
        return;
    }
    if (!trackingApiReady("createCase")) return;
    var $button = $(".tracking-create-button");
    trackingSetButtonBusy($button, true, "در حال ایجاد پرونده...");
    var request = trackingCallApi("createCase", { familyId: familyId_ForTracking, caseType: caseType });
    if (!request) { trackingSetButtonBusy($button, false); return; }
    request.done(function (msg) {
        var result = trackingResult(msg) || {};
        if (result.Result === false) trackingNotifyError(result.Message || "ایجاد پرونده انجام نشد.");
        else {
            trackingNotifySuccess(result.Message || "پرونده با موفقیت ایجاد شد.");
            $("#caseType").val("");
            loadOpenCases(familyId_ForTracking);
            trackingMaybeRefreshFollowTable();
        }
    }).fail(function () { trackingNotifyError("ایجاد پرونده با خطا مواجه شد."); })
        .always(function () { trackingSetButtonBusy($button, false); });
}

function AddEdittrackDetail(finished) {
    var td_nextResponsible = $("#td_nextResponsible").val();
    var td_Desc = $("#td_Desc").val();
    var td_Date = $("#td_Date").val();
    var td_Time = $("#td_Time").val();
    var td_NextTime = $("#td_NextTime").val();
    var td_NextDate = $("#td_NextDate").val();
    if (!String(td_Desc || "").trim()) { trackingNotifyWarning("لطفاً توضیحات پیگیری را وارد کنید."); $("#td_Desc").trigger("focus"); return; }
    if (!td_Date) { trackingNotifyWarning("لطفاً تاریخ پیگیری را مشخص کنید."); $("#td_Date").trigger("focus"); return; }
    if (!td_Time) { trackingNotifyWarning("لطفاً ساعت پیگیری را مشخص کنید."); $("#td_Time").trigger("focus"); return; }
    if ((td_NextDate && !td_NextTime) || (!td_NextDate && td_NextTime)) { trackingNotifyWarning("برای پیگیری بعدی، تاریخ و ساعت را با هم وارد کنید."); return; }
    if (td_NextDate && !td_nextResponsible) { trackingNotifyWarning("لطفاً مسئول پیگیری بعدی را انتخاب کنید."); $("#td_nextResponsible").trigger("focus"); return; }
    if (!trackId || String(trackId) === "0") { trackingNotifyWarning("شناسه پرونده معتبر نیست."); return; }

    if (TRACKING_DEMO_MODE) {
        var demoCase = trackingDemoFindCase(trackId);
        if (!demoCase) { trackingNotifyWarning("پرونده نمونه انتخاب‌شده پیدا نشد."); return; }
        demoCase.History = demoCase.History || [];
        var existingDetail = trackDetailId ? demoCase.History.find(function (row) { return String(row.DetailId) === String(trackDetailId); }) : null;
        var demoDetail = trackingDemoFormatDetailFromForm(existingDetail ? existingDetail.DetailId : trackingDemoNextDetailId());
        if (existingDetail) Object.assign(existingDetail, demoDetail); else demoCase.History.push(demoDetail);
        trackingDemoUpdateCaseFromDetail(demoCase, demoDetail);
        var demoWasEdit = !!existingDetail;
        trackDetailId = 0;
        trackingNotifySuccess(demoWasEdit ? "پیگیری نمونه ویرایش شد." : "پیگیری نمونه ثبت شد.");
        var returnToMyFollowups = myFollowupsReturnAfterSave || trackingDetailSourceModal === "myFollowupsModal";
        myFollowupsReturnAfterSave = false;
        trackingDemoReopenMyFollowups();
        if (finished) {
            trackingFinishReturnToMyFollowups = returnToMyFollowups;
            OpenFinishedModal(trackId, 1, "newTrackingModal");
        } else if (returnToMyFollowups) {
            trackingModalHide("newTrackingModal", function () { trackingModalShow("myFollowupsModal"); trackingDemoReopenMyFollowups(); });
        } else {
            trackingModalHide("newTrackingModal", function () { trackingModalShow("trackDetailModal"); GetTrackDetails(trackId); });
        }
        return;
    }

    var isEdit = trackDetailId !== 0 && trackDetailId !== "0" && trackDetailId != null;
    var apiMethod = isEdit ? "editTrackingDetail" : "createTrackingDetail";
    if (!trackingApiReady(apiMethod)) return;
    var payload = {
        trackId: trackId,
        trackDetailId: trackDetailId,
        detailId: trackDetailId,
        td_Desc: td_Desc,
        td_Date: td_Date,
        td_Time: td_Time,
        td_NextDate: td_NextDate,
        td_NextTime: td_NextTime,
        td_nextResponsible: td_nextResponsible
    };
    var $button = $(finished ? ".tracking-close-case-button" : ".tracking-form-actions .tracking-primary-button");
    trackingSetButtonBusy($button, true, isEdit ? "در حال ویرایش..." : "در حال ثبت...");
    var request = trackingCallApi(apiMethod, payload);
    if (!request) { trackingSetButtonBusy($button, false); return; }
    request.done(function (msg) {
        var result = trackingResult(msg) || {};
        if (result.Result === false) { trackingNotifyError(result.Message || "ثبت پیگیری انجام نشد."); return; }
        trackDetailId = 0;
        trackingNotifySuccess(result.Message || (isEdit ? "پیگیری با موفقیت ویرایش شد." : "پیگیری با موفقیت ثبت شد."));
        trackingMaybeRefreshFollowTable();
        refreshMyFollowupsBadge(true);
        var returnToMyFollowups = myFollowupsReturnAfterSave || trackingDetailSourceModal === "myFollowupsModal";
        myFollowupsReturnAfterSave = false;
        if (finished) {
            trackingFinishReturnToMyFollowups = returnToMyFollowups;
            OpenFinishedModal(trackId, 1, "newTrackingModal");
        } else if (returnToMyFollowups) {
            trackingModalHide("newTrackingModal", function () { trackingModalShow("myFollowupsModal"); loadMyFollowups(false); });
        } else {
            trackingModalHide("newTrackingModal", function () { trackingModalShow("trackDetailModal"); GetTrackDetails(trackId); });
        }
    }).fail(function () { trackingNotifyError(isEdit ? "ویرایش پیگیری با خطا مواجه شد." : "ثبت پیگیری با خطا مواجه شد."); })
        .always(function () { trackingSetButtonBusy($button, false); });
}

function TrackDetailDelete(detailId) {
    if (!window.confirm("از حذف این سابقه پیگیری مطمئن هستید؟")) return;
    if (TRACKING_DEMO_MODE) {
        var demoCase = trackingDemoFindCase(trackId);
        if (!demoCase) { trackingNotifyWarning("پرونده نمونه پیدا نشد."); return; }
        demoCase.History = (demoCase.History || []).filter(function (row) { return String(row.DetailId) !== String(detailId); });
        if (demoCase.History.length) trackingDemoUpdateCaseFromDetail(demoCase, demoCase.History[demoCase.History.length - 1]);
        else {
            demoCase.LastTrackBy = 0; demoCase.LastTrackByName = "—"; demoCase.LastTrackDesc = "هنوز پیگیری‌ای ثبت نشده است.";
            demoCase.LastTrackDate = "—"; demoCase.LastTrackTime = "—"; demoCase.NextDate = ""; demoCase.NextTime = "";
            demoCase.LastTrackNextDate = "—"; demoCase.LastTrackNextTime = "—"; demoCase.NextTrackByName = "—"; demoCase.IsCompleted = false;
        }
        trackingNotifySuccess("سابقه نمونه حذف شد.");
        GetTrackDetails(trackId); trackingDemoReopenMyFollowups();
        return;
    }
    if (!trackingApiReady("deleteTrackingDetail")) return;
    var request = trackingCallApi("deleteTrackingDetail", { detailId: detailId });
    if (!request) return;
    request.done(function (msg) {
        var result = trackingResult(msg) || {};
        if (result.Result === false) trackingNotifyError(result.Message || "حذف پیگیری انجام نشد.");
        else {
            trackingNotifySuccess(result.Message || "سابقه پیگیری حذف شد.");
            GetTrackDetails(trackId);
            trackingMaybeRefreshFollowTable();
            refreshMyFollowupsBadge(true);
        }
    }).fail(function () { trackingNotifyError("حذف پیگیری با خطا مواجه شد."); });
}

/* ---------- Finish case ---------- */
function ShowDiv_ReasonFailure() {
    var failed = $("#t_Failed").prop("checked");
    $("#div_ReasonFailure").toggle(!!failed);
    $("#t_ReasonFailure").prop("required", !!failed);
    $(".tracking-outcome-option").removeClass("is-selected");
    if ($("#t_Success").prop("checked")) $("#t_Success").closest(".tracking-outcome-option").addClass("is-selected");
    if (failed) $("#t_Failed").closest(".tracking-outcome-option").addClass("is-selected");
}
function OpenFinishedModal(tId, lastTrackBy, sourceModalId) {
    trackId = tId;
    if (String(lastTrackBy) === "0" || lastTrackBy == null || lastTrackBy === "") {
        trackingNotifyWarning("برای این پرونده هنوز پیگیری ثبت نشده است؛ ابتدا یک پیگیری ثبت کنید.");
        return;
    }
    trackingFinishSourceModal = sourceModalId || "";
    $("#t_Success, #t_Failed").prop("checked", false);
    $("#t_ReasonFailure").val("").prop("required", false);
    $("#div_ReasonFailure").hide();
    $(".tracking-outcome-option").removeClass("is-selected");
    trackingSwitchModal(trackingFinishSourceModal, "FinishedTrackingModal");
}
function FinishedTrack() {
    var failed = $("#t_Failed").prop("checked");
    var success = $("#t_Success").prop("checked");
    var reson = $("#t_ReasonFailure").val();
    if (!success && !failed) { trackingNotifyWarning("لطفاً نتیجه پرونده را مشخص کنید."); return; }
    if (failed && !reson) { trackingNotifyWarning("لطفاً علت عدم موفقیت را انتخاب کنید."); $("#t_ReasonFailure").trigger("focus"); return; }
    if (!trackId || String(trackId) === "0") { trackingNotifyWarning("شناسه پرونده معتبر نیست."); return; }
    if (TRACKING_DEMO_MODE) {
        var demoCase = trackingDemoFindCase(trackId);
        if (!demoCase) { trackingNotifyWarning("پرونده نمونه پیدا نشد."); return; }
        demoCase.IsCaseClosed = true; demoCase.IsCompleted = true; demoCase.HasPendingFollowup = false;
        demoCase.CloseSuccess = !!success;
        demoCase.CloseReason = failed ? $("#t_ReasonFailure option:selected").text() : "موفق";
        trackingNotifySuccess("پرونده نمونه با نتیجه " + (success ? "موفق" : "ناموفق") + " بسته شد.");
        var returnToMyFollowups = trackingFinishReturnToMyFollowups || trackingFinishSourceModal === "myFollowupsModal";
        trackingFinishReturnToMyFollowups = false;
        trackingDemoReopenMyFollowups();
        trackingModalHide("FinishedTrackingModal", function () {
            if (returnToMyFollowups) { trackingModalShow("myFollowupsModal"); trackingDemoReopenMyFollowups(); }
            else if (familyId_ForTracking && String(familyId_ForTracking) !== "0") { renderOpenCases(trackingDemoOpenCasesForFamily(familyId_ForTracking)); trackingModalShow("trackingModal"); }
        });
        return;
    }
    if (!trackingApiReady("finishCase")) return;
    var $button = $("#FinishedTrackingModal .tracking-finish-submit");
    trackingSetButtonBusy($button, true, "در حال ثبت نتیجه...");
    var request = trackingCallApi("finishCase", { trackId: trackId, success: success, reson: reson });
    if (!request) { trackingSetButtonBusy($button, false); return; }
    request.done(function (msg) {
        var result = trackingResult(msg) || {};
        if (result.Result === false) { trackingNotifyError(result.Message || "بستن پرونده انجام نشد."); return; }
        trackingNotifySuccess(result.Message || "پرونده با موفقیت بسته شد.");
        var returnToMyFollowups = trackingFinishReturnToMyFollowups || trackingFinishSourceModal === "myFollowupsModal";
        trackingFinishReturnToMyFollowups = false;
        trackingModalHide("FinishedTrackingModal", function () {
            if (returnToMyFollowups) { trackingModalShow("myFollowupsModal"); loadMyFollowups(false); }
            else if (familyId_ForTracking && String(familyId_ForTracking) !== "0") { loadOpenCases(familyId_ForTracking); trackingModalShow("trackingModal"); }
            trackingMaybeRefreshFollowTable();
            refreshMyFollowupsBadge(true);
        });
    }).fail(function () { trackingNotifyError("ثبت نتیجه و بستن پرونده با خطا مواجه شد."); })
        .always(function () { trackingSetButtonBusy($button, false); });
}

/* ---------- My follow-ups modal (today + overdue assigned to the logged-in user) ---------- */
function openMyFollowupsModal() {
    trackingModalShow("myFollowupsModal");
    loadMyFollowups(false);
}

function myFollowupsSetBadge(count) {
    var $badge = $("#myFuBadge");
    var $button = $("#btnMyFollowups");
    var safeCount = Math.max(0, parseInt(count, 10) || 0);
    if (!$badge.length) return;
    $badge.text(safeCount > 99 ? "99+" : String(safeCount));
    $badge.attr("aria-label", safeCount + " پیگیری انجام‌نشده");
    $button.attr("aria-label", "پیگیری‌های من؛ " + safeCount + " مورد انجام‌نشده");
    if (safeCount > 0) $badge.show();
    else $badge.hide();
}

function myFollowupsIsCompleted(item) {
    var explicit = trackingGetFirstValue(item, ["IsCompleted", "isCompleted", "Completed", "completed", "IsClosed", "isClosed", "Closed", "closed"]);
    if (explicit === true || explicit === 1 || explicit === "1" || String(explicit).toLowerCase() === "true") return true;
    var status = trackingGetFirstValue(item, ["Status", "status", "State", "state", "StatusTitle", "StatusName"]);
    return status != null && /بسته|انجام\s*شده|تکمیل|مختومه|closed|complete|done/i.test(String(status));
}

function myFollowupsGetBucket(item) {
    var bucket = trackingGetFirstValue(item, ["Bucket", "bucket", "FollowupBucket", "followupBucket", "DueGroup", "dueGroup"]);
    if (bucket != null) {
        var b = String(bucket).toLowerCase();
        if (/overdue|past|late|گذشته|عقب|معوق/.test(b)) return "overdue";
        if (/today|امروز/.test(b)) return "today";
    }
    var overdue = trackingGetFirstValue(item, ["IsOverdue", "isOverdue", "Overdue"]);
    if (overdue === true || overdue === 1 || overdue === "1" || String(overdue).toLowerCase() === "true") return "overdue";
    var today = trackingGetFirstValue(item, ["IsToday", "isToday", "Today"]);
    if (today === true || today === 1 || today === "1" || String(today).toLowerCase() === "true") return "today";
    return "other";
}

function myFollowupsExtractItems(result) {
    if (Array.isArray(result)) return result;
    if (!result || typeof result !== "object") return [];
    var items = trackingGetFirstValue(result, ["Items", "items", "Followups", "followups", "MyFollowups", "myFollowups", "Data", "data"]);
    return Array.isArray(items) ? items : [];
}

function myFollowupsShowMessage(message, iconClass) {
    var $container = $("#myFollowupsContainer").empty();
    var $state = $("<div>", { "class": "tracking-empty-state tracking-myfu-empty" });
    $state.append($("<i>", { "class": iconClass || "la la-info-circle", "aria-hidden": "true" }));
    $state.append($("<span>").text(message));
    $container.append($("<div>", { "class": "col-12" }).append($state));
}

function loadMyFollowups(silent) {
    if (TRACKING_DEMO_MODE) {
        myFollowupsItems = trackingDemoCurrentItems();
        myFollowupsSetBadge(myFollowupsItems.length);
        renderMyFollowups(myFollowupsItems);
        return;
    }
    if (!trackingApiReady("getMyFollowups")) return;
    var requestToken = ++myFollowupsRequestToken;
    if (!silent) myFollowupsShowMessage("در حال دریافت پیگیری‌های امروز و معوق...", "la la-spinner la-spin");
    var request = trackingCallApi("getMyFollowups", {});
    if (!request) return;
    request.done(function (msg) {
        if (requestToken !== myFollowupsRequestToken) return;
        var result = trackingResult(msg);
        if (result && result.Result === false) {
            if (!silent) myFollowupsShowMessage(result.Message || "دریافت پیگیری‌های شما انجام نشد.", "la la-exclamation-circle");
            if (!silent) trackingNotifyError(result.Message || "دریافت پیگیری‌های شما انجام نشد.");
            return;
        }
        var items = myFollowupsExtractItems(result).filter(function (item) { return item && !myFollowupsIsCompleted(item); });
        myFollowupsItems = items;
        var pendingCount = trackingGetFirstValue(result, ["PendingCount", "pendingCount", "UncompletedCount", "uncompletedCount"]);
        myFollowupsSetBadge(pendingCount == null ? items.length : pendingCount);
        var modal = document.getElementById("myFollowupsModal");
        if (!silent || (modal && (modal.classList.contains("show") || $(modal).is(":visible")))) renderMyFollowups(myFollowupsItems);
    }).fail(function () {
        if (requestToken !== myFollowupsRequestToken) return;
        if (!silent) {
            myFollowupsShowMessage("اتصال به سرویس پیگیری‌های من برقرار نشد. تنظیم WebMethod را بررسی کنید.", "la la-exclamation-triangle");
            trackingNotifyError("دریافت پیگیری‌های من با خطا مواجه شد. نام WebMethod و پاسخ سرور را بررسی کنید.");
        }
    });
}

function refreshMyFollowupsBadge() { loadMyFollowups(true); }

function renderMyFollowups(items) {
    var $container = $("#myFollowupsContainer").empty();
    var rows = Array.isArray(items) ? items : [];
    var todayCount = rows.filter(function (item) { return myFollowupsGetBucket(item) === "today"; }).length;
    var overdueCount = rows.filter(function (item) { return myFollowupsGetBucket(item) === "overdue"; }).length;
    $("#myFuTodayCount").text(String(todayCount));
    $("#myFuOverdueCount").text(String(overdueCount));
    $("#myFuTotalCount").text(String(rows.length));

    var filtered = rows.filter(function (item) {
        return myFollowupsFilter === "all" || myFollowupsGetBucket(item) === myFollowupsFilter;
    });
    if (!filtered.length) {
        var emptyMessage = rows.length ? "در این دسته پیگیری انجام‌نشده‌ای وجود ندارد." : "در حال حاضر پیگیری امروز یا معوقی برای شما ثبت نشده است.";
        myFollowupsShowMessage(emptyMessage, rows.length ? "la la-check-circle" : "la la-calendar-check");
        return;
    }
    filtered.forEach(function (item) {
        var bucket = myFollowupsGetBucket(item);
        var trackIdValue = trackingGetFirstValue(item, ["TrackId", "trackId", "CaseId", "caseId"]);
        var detailId = trackingGetFirstValue(item, ["DetailId", "detailId", "TrackDetailId", "trackDetailId"]);
        var familyId = trackingGetFirstValue(item, ["FamilyId", "familyId"]);
        var familyTitle = trackingGetFirstValue(item, ["FamilyTitle", "familyTitle", "FamilyName", "familyName", "Title", "title"]);
        var typeTitle = trackingGetFirstValue(item, ["TypeTitle", "typeTitle", "CaseTypeTitle", "caseTypeTitle"]);
        var dueDate = trackingGetFirstValue(item, ["NextDate", "nextDate", "ScheduledDate", "scheduledDate", "FollowupDate", "followupDate", "Date", "date"]);
        var dueTime = trackingGetFirstValue(item, ["NextTime", "nextTime", "ScheduledTime", "scheduledTime", "FollowupTime", "followupTime", "Time", "time"]);
        var note = trackingGetFirstValue(item, ["Desc", "desc", "LastTrackDesc", "lastTrackDesc", "Description", "description", "Notes", "notes"]);
        var responsible = trackingGetFirstValue(item, ["NextTrackByName", "nextTrackByName", "ResponsibleName", "responsibleName", "AssignedToName", "assignedToName"]);
        var phone = trackingGetFirstValue(item, ["FatherPhone", "fatherPhone", "Phone", "phone", "Mobile", "mobile"]);
        var lastTrackBy = trackingGetFirstValue(item, ["LastTrackBy", "lastTrackBy", "TrackBy", "trackBy", "ResponsibleId", "responsibleId"]);

        var $col = $("<div>", { "class": "col-12", "role": "listitem" });
        var $card = $("<article>", { "class": "tracking-myfu-card" });
        var $head = $("<div>", { "class": "tracking-myfu-card-head" });
        var $identity = $("<div>", { "class": "tracking-myfu-identity" });
        $identity.append($("<strong>", { "class": "tracking-myfu-family" }).text(trackingText(familyTitle, "مشتری بدون عنوان")));
        $identity.append($("<span>", { "class": "tracking-myfu-case" }).text(trackingText(typeTitle, "پرونده پیگیری") + " · پرونده " + trackingText(trackIdValue, "—")));
        var badgeText = bucket === "overdue" ? "عقب‌افتاده" : (bucket === "today" ? "موعد امروز" : "در انتظار اقدام");
        var $badge = $("<span>", { "class": "tracking-myfu-status " + (bucket === "overdue" ? "is-overdue" : (bucket === "today" ? "is-today" : "is-other")) }).text(badgeText);
        $head.append($identity, $badge);

        var $meta = $("<div>", { "class": "tracking-myfu-meta-grid" });
        function meta(label, value, iconClass, dir) {
            var $item = $("<div>", { "class": "tracking-myfu-meta" });
            var $label = $("<span>", { "class": "tracking-myfu-meta-label" });
            $label.append($("<i>", { "class": iconClass, "aria-hidden": "true" }), document.createTextNode(" " + label));
            var $value = $("<strong>").text(trackingText(value));
            if (dir) $value.attr("dir", dir);
            $item.append($label, $value);
            $meta.append($item);
        }
        meta("زمان مقرر", [trackingText(dueDate, "تعیین نشده"), trackingText(dueTime, "ساعت نامشخص")].join(" · "), "la la-calendar", "auto");
        meta("مسئول", responsible || "شما", "la la-user-check");
        if (phone) meta("شماره تماس", phone, "la la-phone", "ltr");
        if (detailId != null) meta("شناسه سابقه", detailId, "la la-hashtag", "ltr");

        var $note = $("<div>", { "class": "tracking-myfu-note" });
        $note.append($("<span>", { "class": "tracking-myfu-note-label" }).text("یادداشت پیگیری قبلی"));
        $note.append($("<p>").text(trackingText(note, "برای این پیگیری توضیح قبلی ثبت نشده است.")));

        var $actions = $("<div>", { "class": "tracking-myfu-actions" });
        var $details = $("<button>", { type: "button", "class": "btn tracking-myfu-action tracking-myfu-action--details" });
        $details.append($("<i>", { "class": "la la-folder-open", "aria-hidden": "true" }), document.createTextNode(" جزئیات پرونده"));
        $details.on("click", function () { openMyFollowupDetails(item); });
        var $continue = $("<button>", { type: "button", "class": "btn tracking-myfu-action tracking-myfu-action--continue" });
        $continue.append($("<i>", { "class": "la la-phone", "aria-hidden": "true" }), document.createTextNode(" ادامه پیگیری"));
        $continue.on("click", function () { openMyFollowupContinue(item); });
        var $finish = $("<button>", { type: "button", "class": "btn tracking-myfu-action tracking-myfu-action--finish" });
        $finish.append($("<i>", { "class": "la la-check-circle", "aria-hidden": "true" }), document.createTextNode(" بستن پرونده"));
        $finish.on("click", function () { OpenFinishedModal(trackIdValue, lastTrackBy, "myFollowupsModal"); });
        $actions.append($details, $continue, $finish);
        $card.append($head, $meta, $note, $actions);
        $col.append($card);
        $container.append($col);
    });
}

function openMyFollowupDetails(item) {
    if (!item) return;
    var caseId = trackingGetFirstValue(item, ["TrackId", "trackId", "CaseId", "caseId"]);
    var lastTrackBy = trackingGetFirstValue(item, ["LastTrackBy", "lastTrackBy", "TrackBy", "trackBy", "ResponsibleId", "responsibleId"]);
    if (caseId == null) { trackingNotifyWarning("شناسه پرونده در پاسخ سرویس وجود ندارد."); return; }
    loadCaseDetails(caseId, lastTrackBy, "myFollowupsModal");
}

function openMyFollowupContinue(item) {
    if (!item) return;
    var caseId = trackingGetFirstValue(item, ["TrackId", "trackId", "CaseId", "caseId"]);
    var familyId = trackingGetFirstValue(item, ["FamilyId", "familyId"]);
    var familyTitle = trackingGetFirstValue(item, ["FamilyTitle", "familyTitle", "FamilyName", "familyName", "Title", "title"]);
    if (caseId == null) { trackingNotifyWarning("شناسه پرونده در پاسخ سرویس وجود ندارد."); return; }
    trackId = caseId;
    if (familyId != null) familyId_ForTracking = String(familyId);
    trackingClearFollowupForm();
    myFollowupsReturnAfterSave = true;
    $("#headernewTrackingModal").text("ثبت نتیجه پیگیری · " + trackingText(familyTitle, "پرونده شماره " + caseId));
    trackingSwitchModal("myFollowupsModal", "newTrackingModal");
}

function initializeMyFollowups() {
    $(document).off("click.trackingMyFollowups", "[data-myfu-filter]").on("click.trackingMyFollowups", "[data-myfu-filter]", function () {
        myFollowupsFilter = $(this).attr("data-myfu-filter") || "all";
        $("[data-myfu-filter]").removeClass("is-active").attr("aria-pressed", "false");
        $(this).addClass("is-active").attr("aria-pressed", "true");
        renderMyFollowups(myFollowupsItems);
    });
    refreshMyFollowupsBadge();
}

/* ---------- Date/time widgets: initialize once, only when flatpickr is available ---------- */
function initializeTrackingTimePickers() {
    if (typeof flatpickr !== "function") return;
    ["#td_Time", "#td_NextTime"].forEach(function (selector) {
        var element = document.querySelector(selector);
        if (!element || element._flatpickr) return;
        flatpickr(element, { enableTime: true, noCalendar: true, dateFormat: "H:i", time_24hr: true, allowInput: true });
    });
}
function initializeTrackingModals() {
    setupFamilySelector(
        'factorFamilyForTracking',
        null,
        null
    );
    trackingDemoInitialize();
    initializeTrackingTimePickers();
    initializeMyFollowups();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializeTrackingModals);
else initializeTrackingModals();
