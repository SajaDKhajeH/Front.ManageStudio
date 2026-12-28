# الگوی طراحی سامانه (یک theme برای همهٔ صفحات)

مرجع ظاهر: `PersonnelProfile.aspx`، `SiteRequests.aspx`، `SiteSettings.aspx`. هر صفحهٔ جدید یا تغییر ظاهری باید از همین فایل پیروی کند.
فهرست مشکلاتی که این الگو برطرف کرد در [`DESIGN_AUDIT.md`](DESIGN_AUDIT.md) است.

## ۱. فایل‌ها

| فایل | نقش |
|---|---|
| `assets/css/studio-v3/studio-theme.css` | رنگ‌ها، اندازه‌ها و سایه‌ها (`--st-*`) برای حالت روشن و تیره. **تنها جای تعریف رنگ.** |
| `assets/css/studio-v3/studio-ui.css` | شکل سربرگ، کارت، دکمه، فیلد، برچسب، جدول، پنجره و موبایل. آخرین فایل CSS در `MasPage.Master`. |
| `assets/css/studio-v3/studio-icons.css` | مجموعهٔ آیکن‌های خطی (`st-i`). |
| `assets/css/studio-v3/studio-dark.generated.css` | خروجی `tools/build-dark-theme.js`؛ دستی ویرایش نشود. |
| `assets/css/customer/*` | theme جدای مشتری (`--cp-*`)؛ قواعدش در `CLAUDE.md` بخش Customer Portal است. |

صفحه‌های قدیمی هنوز نام کلاس خودشان را دارند (`f2-*`، `lc-*`، `sv-*` …). `studio-ui.css` همان نام‌ها را به شکل واحد وصل کرده است. صفحهٔ جدید فقط از
کلاس‌های `st-*` استفاده کند و پیشوند جدید نسازد.

## ۲. رنگ

هیچ کد رنگ ثابتی در CSS، در `style="…"` یا در HTML ساخته‌شده با JS نوشته نشود؛ فقط `var(--st-…)`.

| کاربرد | token |
|---|---|
| زمینهٔ صفحه / کارت و فیلد / بلوک داخل کارت / سر جدول | `--st-canvas` / `--st-surface` / `--st-surface-soft` / `--st-surface-2` |
| خط‌ها | `--st-border`، جداکنندهٔ داخلی `--st-border-soft`، خط‌چین `--st-border-strong` |
| متن اصلی / برچسب / توضیح | `--st-ink` / `--st-ink-2` / `--st-muted` |
| رنگ اصلی | `--st-primary` (`#465bdd`) |
| معنا | `success` انجام‌شده · `warning` در انتظار · `danger` خطا، بدهی، حذف · `info` اطلاع · `violet` دستهٔ پنجم در نمودار |

هر رنگ معنادار چهار شکل دارد: خودش برای متن و آیکن، `-fill` برای زمینهٔ پر، `-soft` برای زمینهٔ کم‌رنگ و `-line` برای حاشیهٔ همان زمینه. متن روی `-fill`
همیشه `--st-on-primary` است، نه `#fff`؛ به این شکل حالت تیره خودش درست می‌شود. رنگ به‌تنهایی معنا را نرساند و کنارش نوشته یا آیکن باشد.

استثنا: رنگی که خود آتلیه انتخاب کرده (مرحله‌های پروژه، سالن‌ها) از داده می‌آید. برای رنگ ثابت عمدی، داخل همان قاعدهٔ CSS توضیح `keep-color` بگذارید.

## ۳. اندازه‌ها

| مورد | مقدار |
|---|---|
| فاصلهٔ صفحه از لبه | ۲۴ پیکسل؛ موبایل ۱۲ (`--st-gutter`، از `studio-ui.css` می‌آید و صفحه خودش فاصله نمی‌گذارد) |
| حداکثر عرض محتوا | ۱۶۰۰ |
| فاصلهٔ کارت‌ها / داخل کارت | `--st-gap` ۱۶ / `--st-pad` ۱۸ |
| گردی کارت / بلوک داخلی / دکمه و فیلد / برچسب | ۱۵ / ۱۲ / ۹ / ۷ |
| ارتفاع دکمه و فیلد | `--st-control` ۴۲ |
| نوشته | عنوان صفحه ۲۳ (موبایل ۱۹)، عنوان کارت ۱۶، متن ۱۳، توضیح ۱۲؛ کمتر از ۱۱ استفاده نشود |
| فونت | `ISW`؛ در صفحه فقط `font-family: inherit` |

## ۴. اسکلت صفحه

ترتیب همیشه همین است: سربرگ، فیلتر، خلاصه (اگر لازم است)، فهرست.

```html
<div id="kt_content_container"><main id="xApp" class="st-page" dir="rtl">

  <header class="st-header">
    <div class="st-header-title">
      <span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-wallet"></span></span>
      <div><p class="st-crumb">مالی و حسابداری / هزینه‌ها</p><h1>مدیریت هزینه‌ها</h1><p>یک جملهٔ کوتاه دربارهٔ کار صفحه</p></div>
    </div>
    <div class="st-actions">
      <button type="button" class="st-btn">خروجی اکسل</button>
      <button type="button" class="st-btn is-primary">افزودن هزینه</button>
    </div>
  </header>

  <section class="st-card" aria-labelledby="xFilterTitle">
    <div class="st-card-head">
      <span class="st-tile" aria-hidden="true"><span class="st-i st-i-sliders"></span></span>
      <div><h2 id="xFilterTitle">فیلتر هزینه‌ها</h2><p>شرایط را انتخاب و اعمال کنید.</p></div>
      <button type="button" class="st-btn is-soft st-expander" aria-expanded="false" aria-controls="xMore">فیلترهای بیشتر</button>
    </div>
    <div class="st-filter-grid" id="xMore">
      <div class="st-field is-wide"><label for="xText">جستجو</label><input id="xText" class="form-control"></div>
      <label class="st-switch-field"><span>فقط ثبت‌نشده‌ها</span><input type="checkbox" role="switch" id="xOnly"></label>
      <div class="st-field"><button type="button" class="st-btn is-primary">اعمال فیلتر</button></div>
    </div>
  </section>

  <section class="st-card">
    <div class="st-card-head">… <span class="st-chip">۱۲ مورد</span></div>
    <div class="st-table-wrap"><table>…</table></div>
    <div class="st-paging">…</div>
    <div class="st-empty" hidden>موردی پیدا نشد.</div>
  </section>

</main></div>
```

## ۵. اجزا

- **دکمه** `st-btn`: ساده (پیش‌فرض)، `is-primary`، `is-soft`، `is-ghost`، `is-danger`، کوچک `is-small`. در هر بخش فقط یک دکمهٔ اصلی. «اعمال فیلتر»، «ذخیره» و «ثبت» همیشه
  `is-primary` هستند؛ سبز، زرد و فیروزه‌ای برای دکمه استفاده نمی‌شود. متن دکمه خود کار را بگوید.
- **فلش بازشو**: `st-expander` روی دکمه یا `st-chevron` تنها. فلش هیچ‌وقت نویسهٔ متنی (`⌄`، `▼`) نیست.
- **آیکن**: `<span class="st-i st-i-NAME" aria-hidden="true"></span>`؛ رنگ را از متن می‌گیرد. ایموجی و نویسه به‌جای آیکن نه.
- **برچسب** `st-chip`: برای شمارنده و وضعیت، با یکی از رنگ‌های معنادار.
- **منوی داخل صفحه** `st-nav`: ستون کنار در دسکتاپ، نوار افقی در موبایل. تب‌ها: `st-tabs` با `aria-selected`.
- **فهرست کارها** `st-steps` با ردیف‌های `st-step` (انجام‌شده: `is-done`) و نوار پیشرفت `<progress class="st-progress">`؛ نمونه: `GettingStarted.aspx`. رنگ برچسب: `is-success`، `is-warning`، `is-danger`، `is-neutral`.
- **جدول**: دکمه‌های هر ردیف داخل `st-row-actions` و در یک خط. در موبایل کارت نمایش داده شود یا فقط خود جدول پیمایش افقی داشته باشد.
- **پنجره (modal)**: سربرگ سفید با عنوان تیره؛ دکمهٔ اصلی آبی و «انصراف» ساده. سربرگ رنگی نه.
- **حالت‌ها**: هر فهرست حالت در حال دریافت، خالی (`st-empty`) و خطا با «تلاش دوباره» دارد. فرم ویرایش هم تا رسیدن پاسخ، به‌جای مقدارهای قبلی، جای‌نگهدار `st-skeleton` همراه با متن انتظار نشان می‌دهد.

## ۶. موبایل

با عرض ۳۹۰ بررسی شود: فاصلهٔ کنار ۱۲، بدون پیمایش افقی صفحه، دکمه‌های سربرگ زیر عنوان، فیلدها تک‌ستونی با نوشتهٔ ۱۶ پیکسل (وگرنه آیفون صفحه را بزرگ می‌کند)،
هدف لمسی حداقل ۴۰ پیکسل. هر صفحهٔ مستقل (بدون `MasPage.Master`) باید `<meta name="viewport" …>` داشته باشد.

## ۷. قبل از تمام‌کردن کار

1. `node tools/unify-colors.js --check` باید صفر باشد (بدون `--check` رنگ‌های ثابت را به token تبدیل می‌کند).
2. `node tools/build-dark-theme.js`
3. افزایش `Constants.Version` در `App_Code/Constants.cs`
4. نگاه به صفحه در دسکتاپ و موبایل، روشن و تیره.

نکتهٔ CSS: در `studio-ui.css` قاعده‌ها با `html[data-theme] #kt_post :is(…)` شروع می‌شوند. داخل `:is()` فقط یک کلاس ساده بنویسید؛ `#id` یا انتخابگر چندبخشی اولویت کل فهرست را بالا می‌برد، پس آن را در
`:where()` بگذارید.

## ۸. صفحه‌های بیرون از قاب پرسنل

- `Panels/Admin/*` (مدیر سامانه): همین tokenها با `Panels/Admin/TenantCRM/tenant-crm.css`.
- `Login.aspx`: همان رنگ اصلی، همیشه روشن.
- `Panels/Customer/*`، `r.aspx`، `PayResult.aspx`: theme مشتری. صفحه‌های لینک عمومی از `assets/css/customer/customer-public.css` استفاده می‌کنند.
