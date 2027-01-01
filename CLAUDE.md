# Studio Frontend — Architectural Constitution

ASP.NET **Web Forms "Web Site" project** (no .csproj) · .NET Framework 4.8 · Metronic 8 / Bootstrap 5 / jQuery 3.6 · talks to the
backend **Studio.Api** (`../backend`, ASP.NET Core 8) over HTTP with a JWT. The pages are essentially static shells: the unused
`.aspx.cs` code-behinds were deleted (2026-11-20; only `Logout` and `Panels/Customer/CustomerLogin` keep one, and none
has business logic) — **all data and all authorization live in the API**. New pages are markup-only: no `CodeFile`/`Inherits`.

Remediation work is tracked in `CRITICAL_FIXES_TRACKER.md` (source: `ARCHITECTURE_AND_CODE_AUDIT.md`, IDs `FE-*`).
Backend-side counterparts are tracked in `../backend/CRITICAL_FIXES_TRACKER.md` / `../backend/TaskList.md`.

## Commands

```powershell
# Compile-check the whole site (what CI does; fails on C#/markup errors in .aspx, App_Code, Global.asax):
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\aspnet_compiler.exe" -p . -v / ..\frontend-publish
# Run locally: open the folder in Visual Studio as a Web Site (IIS Express), or point IIS at it.
# API base URL for local runs: web.config appSettings "ApiBaseUrl" (default https://localhost:44393 = Studio.Api in IIS Express).
```
There are no automated tests. Verify changes in the browser against a local Studio.Api (`dotnet run --project ../backend/Studio.Api`),
using a tenant origin that exists in the `base.Tenant` table (the API resolves the tenant from `Origin`).

## Layout

| Path | What it is |
|---|---|
| `MasPage.Master` (5.9k lines) | Shared shell for staff pages: CSS, nav (`/Permission/GetMenus`), **API helpers**, global modals (schedule, cancel, payment/cheque, family, invoice), role-based view toggles. |
| `*.aspx` (root) | Staff pages. Markup + large inline `<script>` blocks. Most have no code-behind (deleted 2026-11-20); a page that still has one must keep `CodeFile` pointing at an existing `.aspx.cs`, or the `aspnet_compiler` check fails. |
| `Login.aspx` | Staff login (has its own copies of the storage/ajax helpers). |
| `r.aspx`, `PayResult.aspx`, `Panels/Customer/*` | **Public / customer surface**: short links, printable invoice (`r.aspx?invoice={guid}` ← `/Invoice/GetForPrint`, also opened by the staff `PrintFactor(guid)`), payment result, rules acceptance, customer OTP login and panel. Highest risk. |
| `Panels/Customer/CustomerPanel.aspx`, `panel.aspx` | Customer panel (`customer-dashboard.js`, `GET /CustomerPanel/Overview`): appointments, projects, photos to approve, finance, online payment. Photos are fetched with the token (`/CustomerPanel/Photo`), never linked by address. `/panel` is its short address and is printed in SMS texts: do not rename it. Never show a customer their tags or staff notes. |
| `GettingStarted.aspx` | First setup of a new studio (Admin only, `getting-started-v1.js`). Status comes from `GET /Onboarding/Status`; texts and links are in the script by step key. `StudioLanding.afterSignIn` opens it until the essentials are done. `BasicData.aspx?type=<category id>` opens a list directly. |
| `Flows.aspx` | Flows (روندها), page 50, `flows-v1.js/css` (`st-flow-*`): «وقتی / اگر / آن‌وقت», ready samples and the history, over `/Flow/{Workspace\|Save\|SetEnabled\|Delete\|History}`. The enum numbers in the script are those of the backend's `FlowEnums.cs`; what may go together and which flows contradict is refused by the API and its text is shown. The customer SMS of a preparation step is an action of a flow: `BasicData.aspx` links to `Flows.aspx?step=<id>`. `#history` opens the history. |
| `MyDesk.aspx` | The only page of photographers and videographers (standalone, no master page; `my-desk-v1.js/css`). `MasPage.Master` redirects them there; the API refuses them everything else. |
| `StaffPayRates.aspx`, `StaffPay.aspx` | Staff pay (Admin only, feature `staff-pay`): rates per role, and the trial month. `studio-v3/staff-pay-{common,rates}-v1.js`, `staff-pay-v1.js`, `staff-pay-v1.css`. Dates, money and digits go through `window.StudioPay`; the amounts are computed by the API, never in the page. |
| `Panels/Admin/*` | SystemAdmin tenant provisioning (`ManageTenants`, `NewTenant`). Staff roles: `Roles.aspx` (`TenantCRM/roles-admin.js`) adds a role and picks its studios; the window «نقش‌ها و تیم اجرایی» of one studio (its roles, and which of them are columns of the project team) is `tenant-roles.js`. Roles are never in the «امکانات» list. |
| `assets/js/studio-v2/*`, `assets/js/studio-v3/*` | Newer refactors. v2 = overlays that wrap/monkey-patch legacy globals; v3 = page rewrites (IIFE modules, `textContent`, delegated `data-action` handlers, request serials). **New code goes here (or a new module), not inline.** |
| `assets/js/studio-v3/customer-profile-link.js` | A customer's name as a link to `CustomerProfile.aspx`, on every staff page (loaded by the master). `MahyaCustomerProfileLink.node(familyId, name)` / `.markup(…)`; `.anchor(familyId, name, row.canViewCustomerProfile)` when the row has the API's answer. Only Admin and Secretary ever get the link (owner's rule): show a customer's name through it, never with an own `<a>`. |
| `assets/js/components/*` | Shared widgets (family-selector, tag-selector, tracking-modals, studio-invoice-v2). |
| `assets/js/components/studio-faq.js`, `studio-help.js`, `Help.aspx` | The «سوالی دارید؟» button (F1): FAQ (`/Faq/*`), search, «ask support», then the page's tutorial. A link in an answer may end with `?show=<data-help-target>`: the page opens and that element pulses. Questions and answers are edited in `Panels/Admin/FaqAdmin.aspx` (`Panels/Admin/TenantCRM/faq-admin.js`), never in code; renaming a `data-help-target` can break an answer's link. |
| `assets/js/main.js` | Shared helpers (`convertPersianToEnglishNumbers`, `CurrencyFormatted`, …). |
| `assets/js/custom/**`, `assets/new/*` | Mostly unused Metronic demo / old copies (see FE-LOW-02). |
| `App_Code/` | Server helpers compiled at runtime (C# 6): `Constants`, `MyHttpClient` (static HttpClient), `SpecialStudio` (studio name / Enamad / per-host files), `AdakStiReport` (Stimulsoft, dead), models. |
| `Files/{host}/` | Per-tenant static files (logo, uploads). `Files/Reports/*.mrt` report definitions. `Files/web.config` makes the whole folder static-only (FE-CRIT-01). |
| `.github/workflows/deploy.yml` | Build with `aspnet_compiler` + FTP deploy + Telegram notification. |

## Runtime architecture (facts to build on)

- **API base URL**: `web.config` → `appSettings:ApiBaseUrl` → `Constants.BaseApiUrl` → rendered into JS as
  `let baseUrl = '<%=Constants.BaseApiUrl%>'` (MasPage.Master, Login.aspx). Production `web.config` is maintained **by hand on the
  server** (CI excludes it) — never assume the committed one is what runs.
- **API helpers** (MasPage.Master ~4020–4104):
  - `ajaxAuthCall(method, route, data, onSuccess, onError, isAsync = true, isFile = false)` → Promise.
    - Adds `Authorization: Bearer <login.token>`; no stored login/token → handled as a 401 (logout), no request sent.
    - Sends a JSON body only when `data` is given — pass `null` for GET/DELETE (no `"null"` body); pass `{}` for an empty POST.
    - A Result envelope arriving with a 4xx status is passed to `onSuccess`, the same as a 200 envelope — **except for
      `isFile` requests**: there any failure (4xx, or a 200 JSON envelope with `success:false`) goes to `onError`, with the
      Blob body parsed into `err.responseJSON`, and `onSuccess` only ever receives the file Blob (FE-MED-02).
    - `401` triggers logout (expired token, or a user/role deactivated since login).
    - `403` keeps the session and shows a «عدم دسترسی» warning with the server's reason (`getForbiddenMessage`); `ajaxCallErrorLog`
      does not toast it again (FE-MED-01). A role-hidden button is still UX only — the API decides.
    - `400 ValidationProblemDetails` shows one toast per field.
  - Wrappers: `ajaxGet`, `ajaxPost`, `ajaxDelete` — all return the `ajaxAuthCall` Promise.
  - Other helpers: `isResultEnvelope`, `getApiErrorMessage`, `isJwtExpired`, `ShowError`, `ajaxCallErrorLog`.
- **Backend contract**:
  - Commands return `{ success, message, data, errorType }`. Failures currently arrive as **HTTP 200**, because the backend has
    `ApiResponses:MapFailuresToHttpStatusCodes=false`.
  - Paged lists return `{ items, totalCount, hasNextPage, hasPreviousPage }`.
  - Lookups often return bare arrays.
  - Every page now accepts a Result envelope on a 4xx as well as on HTTP 200 (FE-MED-10, 2026-11-20): staff pages via `ajaxAuthCall`, public
    token pages via `assets/js/public-api.js` (`sendRequest`, `apiErrorMessage`). New public calls must use it (or the same rule). Before the
    backend flips `MapFailuresToHttpStatusCodes=true`, exercise login, short link, payment result and rules acceptance in a browser (FE-MED-10 follow-up).
- **Auth**:
  - Staff log in via `POST /Authentication/Login {username,password,selectedRole}`.
  - Multi-role users get a role picker, then log in again with `selectedRole`. A token is issued only for exactly one role.
  - Customers log in via captcha → `SendCustomerOTP` → `VerifyOTP`.
  - Tokens live in **localStorage**:
    - `login` — staff
    - `login-admin` — SystemAdmin
    - `login-customer` — customers
  - Stored shape: `{data, expire}`. The `expire` field is currently never enforced (FE-MED-09).
  - Role → landing page is decided in `Login.aspx` `redirectPageByRole`.
  - Menus come from `/Permission/GetMenus`. Role checks in JS (`setViewByRole`, `getLoginRole`) are **cosmetic only**.
- **Tenancy**:
  - The API resolves the tenant from the browser `Origin`.
  - Server-side calls (`SpecialStudio`) build `Origin` from `Request.Url.Host` and cache results 30 min in `HttpRuntime.Cache`.
  - Per-tenant files live under `Files/{host-without-www}/`.
- **Cache busting**: `?v=<%=Constants.Version%>`. **After every change to any JS or CSS file, always bump `Constants.Version`**
  (`App_Code/Constants.cs`, format `yyyy.MM.dd.n`) in the same task, without being asked, so browsers don't load the old cached files.
  Pages that hard-code `?v=N` on their own links (e.g. `FactorPaids.aspx`) should use `<%=Constants.Version%>` instead; if you
  touch such a link, switch it over.
- **Dates and numbers**:
  - Jalali dates are strings (`yyyy/MM/dd`). Times are `HH:mm`; the API rejects anything else and requires duration > 0 ending by midnight.
  - Normalize Persian/Arabic digits before sending: `convertPersianToEnglishNumbers` in main.js. Do not add another converter.
- **Money**: amounts are in the tenant's unit. Read `IsToman` (`/Setting/IsToman`, cached in `AppConfig`) and never hard-code «تومان».
  Invoice totals are computed by the server (`SumPrice` from items) — do not send or trust a client total.

## Guardrails (non-negotiable)

### Security
- **Never put API or user data into HTML unescaped.** Use `textContent`, `$(el).text(v)`, `new Option(text, value)` or the shared
  `escapeHtml` (to be created in `main.js`, FE-HIGH-01).
  - No `${value}` inside `.html()`, `innerHTML`, `insertAdjacentHTML` or `append('<…>')` unless the value is escaped.
  - Treat **every** string from the API as attacker-controlled. Family titles and descriptions come from **anonymous** online
    booking and customer self-service.
- **No data inside inline event handlers** (`onclick="fn('${x}')"`). HTML-escaping does not make a value safe inside a
  JS-in-attribute context. Use `data-*` attributes plus `addEventListener` or delegated handlers.
- `toastr.options.escapeHtml = true` must stay on once set (FE-HIGH-02). Don't build toast or SweetAlert messages from raw API text
  with HTML enabled.
- Authorization is the API's job. Hiding a button by role is UX only. Anything that must be restricted (exports, discounts,
  admin data) needs a backend policy; record it in the backend tracker.
- Never `console.log` tokens, API responses with personal data (mobiles, names, birth dates) or raw errors in committed code.
- No secrets, licence/crack files, or connection strings in the repo. No new anonymous server endpoints (`.ashx`, `[WebMethod]`).
- `Files/` is data, never code. Keep `Files/web.config` (static handler only + extension deny list) and its dedicated upload
  step in `deploy.yml`; never add a handler there or put server code under `Files/`. Uploads go through the API.
- Encode every dynamic URL part: `encodeURIComponent` / `URLSearchParams`.
- Follow redirect URLs from the API only after checking them: same origin, or the known payment-gateway hosts.

### Architecture
- **No new Web Forms server code.** No `[WebMethod]`, `Page.aspx/Method` calls, or `msg.d` responses — none are left (FE-HIGH-07, 2026-11-17); use the API.
- Call the API only through `ajaxAuthCall` and its wrappers. File uploads go through `ajaxAuthCall(..., isFile)` or a shared upload
  helper. Do not re-read the token or redefine `baseUrl` per page.
- New or reworked page logic goes in `assets/js/studio-v3/<page>-v3.js` (IIFE module):
  - Expose at most the globals the markup needs.
  - Don't monkey-patch shared globals (`window.ajaxGet`, `saveNewFamily`). Add a hook or event instead.
- Lists:
  - Empty and re-render **inside** the response callback.
  - Guard with a request serial: `const seq = ++state.seq; … if (seq !== state.seq) return;`.
  - Page and filter on the server.
- Submits: disable the button until the response arrives, act on `res.success`, show `res.message`, and always handle the error
  callback. Never "fire and forget" with a fixed success toast.
- Shared code lives once. Use one Excel writer, one escape helper and one digit converter (FE-LOW-01).
- Before calling an endpoint, check that it exists: `../backend/Studio.Api/Controllers/*Controller.cs` and the command/DTO in
  `../backend/Studio.Application/Features`. Every route the pages call exists as of 2026-11-16 (FE-HIGH-06); keep it that way.

### Deploy
- CI (`deploy.yml`) runs on push to `main` / `stage`, compiles with `aspnet_compiler` and FTPs the output. **`assets/**` is deployed**
  (since 2026-12-04, commit `f4bcdd0`) — never tell the user to upload JS/CSS by hand. Not deployed: `web.config`, `Files/**` (except
  `Files/web.config`), `Stimulsoft/**`, `*.md`, solution files and the listed `bin/*` DLLs. Deleted files stay on the server (rest of FE-HIGH-04).
  `deploy.yml` is the same on `main` and `stage`: the branch picks the GitHub Environment (`main` = `production`), whose own
  `FTP_USERNAME`/`FTP_PASSWORD` secrets and `FTP_SERVER` variable decide the target.
- Before saying anything about what gets deployed, read the `exclude:` list in `.github/workflows/deploy.yml`; this summary and the
  trackers can lag behind it. Update them in the same change when the workflow changes.

## Release notes («به‌روزرسانی‌ها») — after every task
After any change that studio staff can see, add a draft release note as a migration in `../backend`, without being asked: follow
"Release notes" in `../backend/CLAUDE.md`. Platform admins review and publish on `Panels/Admin/ReleaseNotesAdmin.aspx`; staff read
`ReleaseNotes.aspx`.

## Working rules for agents
- Read only the files related to the current tracker item (`grep` first; MasPage.Master and the big pages are huge).
- After each fix:
  - Run the `aspnet_compiler` check if any server-side file changed.
  - Exercise the page against a local API.
  - Update the tracker row (Status plus Resolution Notes).
- A fix that needs a backend change: do the backend part in `../backend` following its CLAUDE.md, and record it in both trackers.
- Don't change API contracts from the frontend side. If the UI needs a new field or endpoint, it is a backend task first.
- When deleting a page:
  - Remove its menu entry. Menus come from the `base.Page` table (seeded in `../backend/Studio.Infrastructure.Persistence/Seed/PageSeed.cs`,
    changed only through a backend migration) and from the client-side `newAdminPages` list in MasPage.Master.
  - `grep` for links and redirects to it, including the role → landing page map in `Login.aspx` `redirectPageByRole`.
  - Run the `aspnet_compiler` check.
  - Note in the PR that the file must also be deleted on the production server, because CI never removes files (FE-HIGH-04).

## Theme & UI Conventions (one theme for every page — mandatory)

**`DESIGN_SYSTEM.md` is the design spec: read it before adding or restyling any page.** Reference look: `PersonnelProfile.aspx`, `SiteRequests.aspx`, `SiteSettings.aspx`.
- Colours, sizes, radii and shadows come only from the `--st-*` tokens in `assets/css/studio-v3/studio-theme.css`. No hex values in CSS, inline `style` or JS-built markup.
- Shapes (page frame, header, card, button, field, chip, table, dialog, mobile rules) live only in `assets/css/studio-v3/studio-ui.css`, loaded last by the master. New pages use its `st-*` classes and
  icons from `studio-icons.css` (`<span class="st-i st-i-NAME" aria-hidden="true"></span>`); do not invent a new page prefix. Older prefixes (`f2-*`, `lc-*`, `sv-*`, …) are mapped to the same look there.
- A page never sets its own outer padding or margin: the gutter (24px, 12px on phones) belongs to `studio-ui.css`. Never put a margin on `body`.
- Expand/collapse arrows are `.st-expander` / `.st-chevron` or an inline SVG, never a text glyph.
- After a style change: `node tools/unify-colors.js --check` (must print 0), `node tools/build-dark-theme.js`, bump `Constants.Version`, look at the page at 1440px and 390px, light and dark.

**Light / dark theme (staff pages, added 2026-12-18).** Default is light; the header button (`#studioThemeToggle`) stores `localStorage['studio-theme']`.
`MasPage.Master` sets `<html data-theme>` in a blocking script and writes the light or dark Metronic bundles (`style[.dark].bundle.rtl.css`, `plugins[.dark].bundle.rtl.css`); `assets/js/studio-v3/studio-theme-v1.js` swaps them at runtime.
- Text on a primary/danger fill uses `--st-on-primary` (white in light, dark ink in dark — the dark primary is light), never `#fff`.
- Existing per-page hex colours are remapped for dark by `assets/css/studio-v3/studio-dark.generated.css`, **generated** by `node tools/build-dark-theme.js` from every app stylesheet and the `<style>` blocks of the staff pages. Never edit it by hand: after changing any of those sources, re-run the script and bump `Constants.Version`. Hand-written dark fixes go in `studio-theme.css`.
- Colours set in inline `style="…"` attributes or built in JS are not covered; use a class or a token. `Login.aspx`, `r.aspx`, `PayResult.aspx` and `Panels/Customer/*` stay light on purpose; print is always light.

Behaviour examples (filter + grid + paging logic): `queue-sms-v3.js`, `login-audit-v3.js` (KPI cards, CSS chart), `manage-cheque-v3.js`.

- **Layout shell** (`MasPage.Master`): Metronic 8 RTL (`plugins.bundle.rtl.css`, `style.bundle.rtl.css`).
  A page is markup-only with three placeholders: `Head` (CSS links), `ContentPlaceHolder1` (body), `End` (scripts, after `main.js`, jQuery, toastr, persian-datepicker are loaded).
  Page body = `<div id="kt_content_container"><main id="…App" class="st-page" dir="rtl">` (`<%@ Page … MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>`, no code-behind).
- **Page order**: `st-header` → filter card → (summary) → list card. Markup, sizes and typography: `DESIGN_SYSTEM.md` §3–5.
- **Filter panel**: `st-filter-grid` of `st-field` (label + control), primary apply button in the last cell, reset text-action (`st-link`) in the heading, and a dashed-border "applied filters" line (`aria-live="polite"`) under the grid. Search = input with icon, Enter applies. Reset returns to defaults and reloads.
- **Date inputs**: `<input class="form-control datepicker">` + `$('#id').persianDatepicker({format:'YYYY/MM/DD', initialValue:false, autoClose:true, calendar:{persian:{locale:'fa'}}})` (plugin loaded by the master: `assets/js/persian-date.min.js`, `assets/plugins/global/persian-datepicker.min.js`). Normalize digits with `convertPersianToEnglishNumbers` (main.js); show digits with `convertEnglishToPersianNumbers` (main.js).
- **Jalali helper — there is NO single shared one.** Each v3 module formats with `new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {timeZone:'Asia/Tehran', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(date)` (e.g. `designer-process-album-v3.js`, `manage-cheque-v3.js`, `login-audit-v3.js`). `jalaali-js` (`assets/js/cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js`, global `jalaali.toJalaali/toGregorian/isValidJalaaliDate`) is **not** on the master — add the `<script>` in the page's `End` placeholder when you need Jalali→Gregorian (`ManageProject.aspx`, `LoginAuditLogs.aspx` do). Server-side lists usually return ready Jalali strings (`…Date`); raw UTC instants (audit log) are converted client-side. Iran has had no DST since 2022 (`+03:30`).
- **Grid**: `st-table-wrap` → `table` (`min-width` set); row buttons in one line inside `st-row-actions`. On phones the table is hidden and a parallel card list is rendered from the same rows. Status = `st-chip` in a tone colour. Numbers/IPs: `direction:ltr; unicode-bidi:isolate; text-align:right`.
- **Pagination**: `st-paging` = prev button · «صفحه n از N / تعداد کل رکوردها» · page-size `select` · next button. Server paging; legacy lists use `pageIndex` 0-based `pageSize` and `{items,totalCount,hasNextPage,hasPreviousPage}` (QueueSMS); Loyalty uses 1-based pages; the **LoginAudit** endpoints return `Result<{items,pageIndex,pageSize,totalCount,totalPages,hasPreviousPage,hasNextPage}>` (read `res.success`, then `res.data`).
- **States** (all inside the page panel, toggled with `hidden`): loading = spinner row + text; empty = `st-empty` (bold title, muted hint); error = danger-soft alert (message + «تلاش دوباره» retry button). Hide the table while loading/error/empty; re-enable buttons in every callback; `toastr.error/warning` only for validation feedback (`toastr.options.escapeHtml` stays on).
- **JS module pattern** (`assets/js/studio-v3/<page>-v3.js`): one IIFE, early `return` if the root element is missing, `byId` helper, DOM built with `createElement` + `textContent` (never `innerHTML` with API data), delegated listeners, request serial per list (`const seq = ++state.seq; … if (seq !== state.seq) return;`), `ajaxGet(url, onSuccess, onError)` with query strings built via `URLSearchParams`. A Result envelope with `success:false` arrives in `onSuccess` (also on 4xx) — always test it; `onError` is for transport errors / 401 / 403. Set the title in `DOMContentLoaded`. Cache-bust with `?v=<%=Constants.Version%>` on the page's own CSS/JS links.
- **Navigation**: `MasPage.Master` inline script "Studio navigation V4". «میز کار من» (`PersonnelProfile.aspx`) is pushed for every staff role in `renderNav`, and roles the API gives no menus (photographer, videographer, …) still get the nav with it. Items come from `/Permission/GetMenus` (`base.Page` seeded in `../backend/Studio.Infrastructure.Persistence/Seed/PageSeed.cs`). Shortcuts for pages not yet seeded: `newAdminPages` (**Admin only**) and `coreStaffPages` (**Admin + Secretary**) — add `{name:'X.aspx', title, icon:'<span class="menu-icon"><i class="fas fa-…"></i></span>'}`. Group is chosen by `groupOf()` from the page name/title (a title containing «گزارش» lands in «گزارش‌ها و تحلیل»; names starting `loyalty` → loyalty group). Role checks in the nav and `isLoginedUserStaffTeam()` are cosmetic; the API enforces (`[Authorize(Roles = CoreStaffs)]` = Admin + Secretary).
- **Management reports**: `ManagementReports.aspx` + `assets/js/studio-v3/management-reports-v1.js` (`st-rep-*` in `management-reports-v1.css`). Five tabs (`#finance`, `#projects`, …) over one period, `GET /Report/{Options|Summary|Finance|Projects|Appointments|Staff|Rows|ProjectProfit|Export}`. Every sum is computed by the API and every figure opens its own list (`Rows`, ids in `LIST` = the backend's `ReportList`). Access is the page's tick in the staff menu access; whoever has it sees all of it (owner's decision), so nothing is hidden by role. Its menu entry comes from `/Permission/GetMenus`, not from the client-side lists. `Cost.aspx` has the optional project of an expense (`/Cost/Projects?search=`).

## Context & Navigation
- For deep architectural questions, complex refactoring, or dependency analysis, refer to `../graphify-out/GRAPH_REPORT.md`.
- Use the map defined in `GRAPH_REPORT.md` to identify which files or modules are relevant to your current task before reading the full codebase.

## Customer Portal Theme

Customer-facing pages live under `Panels/Customer/` (plus the public token pages `r.aspx` and `PayResult.aspx`, which share `assets/css/customer/customer-public.css`) but use a standalone responsive shell (no staff `MasPage.Master`). Shared customer styles belong in `assets/css/customer/` and behavior in `assets/js/customer/`; keep ASPX markup presentational and call the API directly through the existing public API conventions. Do not restore the deleted legacy customer pages wholesale.

- **Visual direction:** calm, editorial photography studio; premium and personal rather than dashboard-like. Use generous whitespace, restrained borders, subtle shadows and clear Persian copy. RTL by default and mobile-first; keep important actions reachable above mobile safe-area insets.
- **Palette:** deep ink `#172f4b`, blue-teal `#244d68` / `#36737a`, warm champagne accent `#e2c99d`, page background `#f5f7fb`, surface `#ffffff`, primary text `#202b3c`, muted text `#8994a4`, border `#e1e7ed`, success `#327b5c`, error `#a84943`. Keep colors scoped to customer styles; do not change staff theme tokens.
- **Typography:** use the locally bundled Vazirmatn variable font (`assets/Fonts/Vazirmatn[wght].woff2`, SIL Open Font License recorded beside it); no remote font dependency. Body copy 11–13px, labels 11px bold, page heading 20–24px / 800.
- **Controls:** 48–52px touch targets, 11–12px corner radius, visible keyboard focus, disabled/loading states, accessible labels and `aria-live` feedback. Use inline SVG icons with `currentColor`; avoid emoji as interface icons.
- **Images:** protect original image URLs and only render media returned by customer-authorized API endpoints. Use `textContent`/DOM APIs for all API-provided text; never interpolate it into HTML. Customer API calls must use the authenticated customer token only where required, and must rely on server-side ownership checks.
- **Login flow:** `Authentication/GenerateCaptcha` → `SendCustomerOTP` → `VerifyOTP`; use asynchronous `fetch`/`async` requests only (never synchronous XHR), handle both 2xx and 4xx Result envelopes, and keep submit controls disabled until completion. Never reveal whether an unregistered number exists. Keep captcha single-use, normalize Persian/Arabic digits, respect the API rate limit, and store the customer token only via `studio-storage.js` under `login-customer`. Refreshing a single-use captcha after validation failure must preserve the validation message until the customer dismisses it or starts a new action.

### Customer Portal Visual System — Required for Every New Customer Page

The customer sign-in page (`Panels/Customer/CustomerLogin.aspx` + `assets/css/customer/customer-auth.css`) is the visual reference. New pages should feel like the next screen in the same private photography experience, not like a staff administration page.

#### Brand and Color Tokens

Use these scoped CSS custom properties (define them on the customer page root or `:root` only on standalone customer pages). Do not introduce a new accent color per screen:

```css
--cp-ink: #172f4b;          /* dark brand / hero */
--cp-blue: #244d68;         /* primary blue */
--cp-teal: #36737a;         /* primary action / teal */
--cp-champagne: #e2c99d;    /* restrained warm highlight */
--cp-page: #f5f7fb;         /* page canvas */
--cp-surface: #ffffff;      /* cards and dialogs */
--cp-text: #202b3c;         /* primary text */
--cp-muted: #8994a4;        /* secondary text */
--cp-border: #e1e7ed;       /* separators and controls */
--cp-success: #327b5c;
--cp-error: #a84943;
--cp-info: #426d80;
```

Use deep ink for large branded areas, blue/teal for the main action, and champagne only for small decorative emphasis. Keep the main canvas light. Cards are white with a fine border and a soft, broad shadow; avoid heavy dark shadows, saturated gradients across content, neon colors, and repeated colored panels. Status colors communicate state and must always be paired with text or an icon.

#### Type and RTL

- Load the bundled variable font from `assets/Fonts/Vazirmatn[wght].woff2`; its SIL OFL license is `assets/Fonts/Vazirmatn-OFL.txt`. Define `font-weight: 100 900` and `font-display: swap`. No remote font imports.
- Set `lang="fa"` and `dir="rtl"` on the document. Align Persian copy right; isolate Latin identifiers, phone numbers, OTPs, amounts, and codes with `dir="ltr"` or `unicode-bidi: isolate`.
- Use a clear hierarchy: page title 20–24px / 750–800; section title 15–18px / 700–800; body 12–14px / 400–500; labels 11–12px / 650–750; helper text 10–11px. Prefer line-height 1.8–2 for Persian body text.
- Use normal sentence case and concise, human Persian copy. Avoid all-caps labels, English-only errors, overly small legal/help copy, and decorative type that reduces readability.

#### Page Composition and Spacing

- Standalone customer pages do not use `MasPage.Master`. Use a centered content column with a comfortable maximum width (typically 1120–1240px for gallery pages; 420–480px for focused forms), a page gutter of 16–24px, and vertical section gaps of 20–28px.
- Use a simple page rhythm: compact brand/header → page title and one-line context → primary content → persistent but quiet support/security note. On gallery/detail pages, keep project identity and navigation visible without letting the header dominate the photos.
- Cards/panels use 16–24px radius, 18–24px internal padding, 1px `--cp-border`, and a restrained shadow (for example `0 16px 48px rgba(23,47,75,.07)`). Avoid nesting card inside card unless the inner surface has a distinct interaction.
- The sign-in page's desktop split composition is intentional: dark editorial photography panel and a light form panel. At ≤900px hide the editorial panel and show the compact brand above the form; at ≤480px the form becomes a full-height, edge-to-edge mobile surface with safe-area padding. Reuse this breakpoint behavior only for focused authentication flows, not for every content page.

#### Controls and Feedback

- Inputs are 48–52px high, white, 1px `--cp-border`, 10–12px radius, with clear labels above. Focus uses a teal border plus a soft 3px ring; never remove the browser focus indicator without an equally visible replacement.
- Primary buttons are full-width for authentication and narrow to content width for desktop page actions where appropriate; minimum height 48px, radius 11–12px, bold Vazirmatn label, blue-to-teal treatment, and a clear disabled/loading state. Secondary actions are text or outlined buttons; destructive actions use `--cp-error` and require an explicit confirmation when irreversible.
- Every async interaction has loading, success, validation/error, and empty states. Put feedback next to the affected content, use `role="status"`/`aria-live="polite"` for dynamic messages, and preserve entered data after recoverable failures. Errors use plain text, never raw HTML or exception text.
- Make touch targets at least 44×44px, preserve visible hover/focus/pressed/disabled states, label icon-only controls, and support keyboard operation. Respect `prefers-reduced-motion`; transitions are subtle (roughly 150–220ms) and never required to understand state.

#### Photography and Gallery Components

- Photography is the primary visual content: use a quiet neutral surface and consistent image ratios; never stretch an image. Preserve aspect ratio with `object-fit: cover` only for deliberate thumbnail crops and offer a full preview for the original composition.
- Gallery grids should be responsive and image-led (desktop 3–5 columns depending on available width, tablet 2–3, mobile 2); keep selection, favorite, feedback, and status controls legible over both light and dark areas with a solid/blurred backing surface.
- Show photo code as a distinct compact LTR chip; preserve its raw string including leading zeroes. Selection/approval states need both visible styling and text/icon labels. Keep bulk actions separate from per-photo actions and announce selection counts.
- Use skeletons or a restrained spinner while loading, a helpful empty state when no photos exist, and an inline retry state on failure. Lazy-load gallery thumbnails and do not download full-resolution originals until the user opens or requests them.
- Crop/print controls must show an actual image crop preview, not only a size label. Explain quality warnings in plain language and never imply an unsupported print quality is guaranteed.

#### Customer-Specific Implementation Rules

- Put shared customer tokens and reusable layout primitives in `assets/css/customer/`; page-specific styles use a page prefix and must not leak into staff screens. Keep behavior in `assets/js/customer/<page>.js` as an IIFE.
- Build dynamic UI with DOM APIs and `textContent`; treat project, photo, customer, and designer text as untrusted. Do not put data in inline event attributes or HTML templates.
- Customer page API authorization is enforced by backend policies and project/family ownership checks. A hidden button is never an authorization boundary. Never expose staff-only endpoints or public storage paths to make a customer screen work.
- Keep the customer token in the existing `login-customer` storage entry through `studio-storage.js`; send it only to authenticated API calls. A 401 clears the customer session and returns to login. Do not log tokens, OTPs, personal data, or API payloads.
- Validate visual changes at 390px and 1440px at minimum, plus keyboard focus and a reduced-motion preference. Keep generated/edited pages consistent with the sign-in reference and this section; update these rules only when the product owner/designer changes the shared visual direction.

## Booking website pages (branch `feature/booking-website`)
`SiteRequests.aspx` (inbox, `site-requests-v3.js`) and `SiteSettings.aspx` (checklist, catalog, payment, SMS; `site-settings-v3.js`) call `/SiteRequests/*` and `/SiteAdmin/*`; menu group «وب‌سایت نوبت‌دهی» in `MasPage.Master` is shown only when `StudioTenantFeatures.isEnabled('booking-website')`. Plan and decisions: `../BOOKING_WEBSITE_PLAN.md`, `../AUTONOMOUS_RUN_LOG.md`.
  Both pages share one look (header card, side menu, tone chips, «در این بخش چه کنیم؟» steps) and one guidance rule: anything that must be entered on another page gets a box with «رفتن به …» plus «راهنمای آن صفحه» (`<Page>.aspx?help=<section>`, opens that page's tutorial at the section). Tutorials: `tools/help/author/sitesettings.js`, `siterequests.js`; section keys are referenced from the JS, keep them in step.
