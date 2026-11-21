# Studio Frontend — Architectural Constitution

ASP.NET **Web Forms "Web Site" project** (no .csproj) · .NET Framework 4.8 · Metronic 8 / Bootstrap 5 / jQuery 3.6 · talks to the
backend **Studio.Api** (`../backend`, ASP.NET Core 8) over HTTP with a JWT. The pages are essentially static shells: the unused
`.aspx.cs` code-behinds were deleted (2026-11-20; only `Logout`, `ManagementReports` and `Panels/Customer/CustomerLogin` keep one, and none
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
| `MasPage.Master` (5.9k lines) | Shared shell for staff pages: CSS, nav (`/Permission/GetMenus`), **API helpers**, global modals (schedule, cancel, payment/cheque, family, invoice, change password), role-based view toggles. |
| `*.aspx` (root) | Staff pages. Markup + large inline `<script>` blocks. Most have no code-behind (deleted 2026-11-20); a page that still has one must keep `CodeFile` pointing at an existing `.aspx.cs`, or the `aspnet_compiler` check fails. |
| `Login.aspx` | Staff login (has its own copies of the storage/ajax helpers). |
| `r.aspx`, `PayResult.aspx`, `Panels/Customer/*` | **Public / customer surface**: short links, printable invoice (`r.aspx?invoice={guid}` ← `/Invoice/GetForPrint`, also opened by the staff `PrintFactor(guid)`), payment result, rules acceptance, customer OTP login and panel. Highest risk. |
| `Panels/Admin/*` | SystemAdmin tenant provisioning (`ManageTenants`, `NewTenant`). |
| `assets/js/studio-v2/*`, `assets/js/studio-v3/*` | Newer refactors. v2 = overlays that wrap/monkey-patch legacy globals; v3 = page rewrites (IIFE modules, `textContent`, delegated `data-action` handlers, request serials). **New code goes here (or a new module), not inline.** |
| `assets/js/components/*` | Shared widgets (family-selector, tag-selector, tracking-modals, studio-invoice-v2). |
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
- **Cache busting**: `?v=<%=Constants.Version%>` (bump `Constants.Version` when JS/CSS changes).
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
- CI (`deploy.yml`) compiles with `aspnet_compiler` and FTPs the output. `web.config`, `assets/**`, `Files/**` and `Stimulsoft/**`
  are **excluded**, so JS/CSS changes are not deployed automatically today (FE-HIGH-04). Mention this in the PR or commit until it
  is fixed.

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

## Theme & UI Conventions (derived from existing code — build new pages from this, don't re-inspect)

**Reference implementation: `QueueSMS.aspx` + `assets/css/studio-v3/queue-sms-v3.css` + `assets/js/studio-v3/queue-sms-v3.js`; newest example: `LoginAuditLogs.aspx` + `assets/css/studio-v3/login-audit-v3.css` + `assets/js/studio-v3/login-audit-v3.js` (adds KPI cards, bar lists, a CSS chart).**
Other filter+grid pages to copy from: `ManageCheque.aspx` (`f2-*` shared system), `FactorPaids.aspx`, `ManageTracking.aspx`. Report/KPI precedent: `assets/css/studio-v3/studio-reports-v1.css` (`.sr-kpi*`).

- **Layout shell** (`MasPage.Master`): Metronic 8 RTL (`plugins.bundle.rtl.css`, `style.bundle.rtl.css`), header with page-title `<h1 id="master_PageTitle">` (set it in JS: `$('#master_PageTitle').text('…')`), content in `#kt_content > #kt_post`.
  A page is markup-only with three placeholders: `Head` (CSS links), `ContentPlaceHolder1` (body), `End` (scripts, after `main.js`, jQuery, toastr, persian-datepicker are loaded).
  Page body = `<div id="kt_content_container"><main id="…App" class="xx-page" dir="rtl">` (`<%@ Page … MasterPageFile="~/MasPage.Master" AutoEventWireup="true" ResponseEncoding="utf-8" %>`, no code-behind).
- **Page order**: titlebar (`xx-titlebar`: 44px rounded icon tile + `h1` 20px/800 + 12px muted subtitle + optional status chip) → filter panel → (summary) → list panel. Panels are white, `1px solid #e2e8f3`, radius 16px, shadow `0 5px 20px rgba(27,49,88,.045)`, padding 20px (18px list), 15px gap.
  Section heading = 34px icon tile + `h2` 14px/800 + 11px muted line; right side holds a pill count-badge or a small text action.
- **Tokens** (hard-coded per page, scoped under the page class — never global): primary `#465bdd` (hover `#3348d1`), border `#e2e8f3`, ink `#1b2c4d`, muted `#8290aa`, soft-blue tiles `#eef1ff/#eff2ff`, table head `#f0f4fa`, zebra `#fafbfe`, hover row `#f5f8ff`, success `#14956f`/`#11906b`, danger `#dc4760`, warning `#c98512`.
  The shared alternative is `assets/css/studio-v3/studio-admin.css` (`.studio-admin`, `--f2-blue:#4659d8`, `f2-*` classes; used by Cost, FactorPaids, Family, ManageCheque, ManageInvoice, ManageTracking, Personnel).
- **Typography**: font `ISW` (IRANSans, `assets/Fonts/IRANSANSWEB.TTF`, set on the master) → pages use `font-family:inherit`. Sizes: body/table 12px, labels 11px/750, headings 14–20px/800, notes 10–11px.
- **Spacing / controls**: page padding `20px clamp(12px,2vw,30px) 32px`; inputs/selects 42px high, 9px radius, `1px solid #dce5f3`, focus `border #6878e9` + `0 0 0 3px #455bdd14`; buttons 40px, 9px radius, 12px/800 (`primary`, `light`, `danger`); icons are inline SVG (`stroke="currentColor" stroke-width="1.8"`, 18px) — Font Awesome (`fas fa-*`) only in the nav.
- **Filter panel**: CSS grid of `.xx-field` (label + control), apply button in the last cell, reset text-action in the heading, and a dashed-border "applied filters" line (`aria-live="polite"`) under the grid. Search = input with icon, Enter applies. Reset returns to defaults and reloads.
- **Date inputs**: `<input class="form-control datepicker">` + `$('#id').persianDatepicker({format:'YYYY/MM/DD', initialValue:false, autoClose:true, calendar:{persian:{locale:'fa'}}})` (plugin loaded by the master: `assets/js/persian-date.min.js`, `assets/plugins/global/persian-datepicker.min.js`). Normalize digits with `convertPersianToEnglishNumbers` (main.js); show digits with `convertEnglishToPersianNumbers` (main.js).
- **Jalali helper — there is NO single shared one.** Each v3 module formats with `new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {timeZone:'Asia/Tehran', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(date)` (e.g. `designer-process-album-v3.js`, `manage-cheque-v3.js`, `login-audit-v3.js`). `jalaali-js` (`assets/js/cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js`, global `jalaali.toJalaali/toGregorian/isValidJalaaliDate`) is **not** on the master — add the `<script>` in the page's `End` placeholder when you need Jalali→Gregorian (`ManageProject.aspx`, `LoginAuditLogs.aspx` do). Server-side lists usually return ready Jalali strings (`…Date`); raw UTC instants (audit log) are converted client-side. Iran has had no DST since 2022 (`+03:30`).
- **Grid**: `.xx-table-wrap` (border 1px `#e5ebf4`, radius 11px, `overflow-x:auto`) → `table` (`min-width` set, head 11px/750 on `#f0f4fa`, 12–14px cell padding, zebra + hover). ≤600px the table is hidden and a parallel `.xx-mobile-cards` list is rendered from the same rows. Status = pill badge with a 6px dot (`ok/bad/warn/info` tones). Numbers/IPs: `direction:ltr; unicode-bidi:isolate; text-align:right`.
- **Pagination**: `.xx-pagination` = prev button · «صفحه n از N / تعداد کل رکوردها» · page-size `select` · next button. Server paging; legacy lists use `pageIndex` 0-based `pageSize` and `{items,totalCount,hasNextPage,hasPreviousPage}` (QueueSMS); Loyalty uses 1-based pages; the **LoginAudit** endpoints return `Result<{items,pageIndex,pageSize,totalCount,totalPages,hasPreviousPage,hasNextPage}>` (read `res.success`, then `res.data`).
- **States** (all inside the page panel, toggled with `hidden`): loading = `.xx-loading` spinner row + text; empty = `.xx-empty` (icon tile, bold title, muted hint); error = `.xx-alert` (red, message + «تلاش دوباره» retry button). Hide the table while loading/error/empty; re-enable buttons in every callback; `toastr.error/warning` only for validation feedback (`toastr.options.escapeHtml` stays on).
- **JS module pattern** (`assets/js/studio-v3/<page>-v3.js`): one IIFE, early `return` if the root element is missing, `byId` helper, DOM built with `createElement` + `textContent` (never `innerHTML` with API data), delegated listeners, request serial per list (`const seq = ++state.seq; … if (seq !== state.seq) return;`), `ajaxGet(url, onSuccess, onError)` with query strings built via `URLSearchParams`. A Result envelope with `success:false` arrives in `onSuccess` (also on 4xx) — always test it; `onError` is for transport errors / 401 / 403. Set the title in `DOMContentLoaded`. Cache-bust with `?v=N` on the page's own CSS/JS links.
- **Navigation**: `MasPage.Master` inline script "Studio navigation V4". Items come from `/Permission/GetMenus` (`base.Page` seeded in `../backend/Studio.Infrastructure.Persistence/Seed/PageSeed.cs`). Shortcuts for pages not yet seeded: `newAdminPages` (**Admin only**) and `coreStaffPages` (**Admin + Secretary**) — add `{name:'X.aspx', title, icon:'<span class="menu-icon"><i class="fas fa-…"></i></span>'}`. Group is chosen by `groupOf()` from the page name/title (a title containing «گزارش» lands in «گزارش‌ها و تحلیل»; names starting `loyalty` → loyalty group). Role checks in the nav and `isLoginedUserStaffTeam()` are cosmetic; the API enforces (`[Authorize(Roles = CoreStaffs)]` = Admin + Secretary).
- **API-adapter pages (ManagementReports)**: the page engine (`assets/js/studio-v3/studio-reports-v1.js`) is data-agnostic and talks only to `window.StudioReportsAPI` (`assets/js/studio-v3/studio-reports-api-v1.js`): `loadReport(req)` → `{kpis:[{key,value}], trend:{labels,values,label}, breakdown:[{label,value}], rows:[one page], total}`, optional `getLookups`, `exportReport` (returns a Blob; build it with `window.StudioReportsEngine.buildXlsx`) and `availability(reportId)` (`ok | notConnected | forbidden`). To connect another report: add its backend endpoint (`../backend/Studio.Api/Controllers/ReportController.cs`), then its route and filter-key → query-name map in the adapter (`ROUTES` / `FILTER_PARAMS`); the report definitions (columns, filter option texts) live in the engine, and the backend compares the fixed option texts as literals (a backend unit test checks them against the engine file). Money units come from `getCurrency()`, never a literal.

## Context & Navigation
- For deep architectural questions, complex refactoring, or dependency analysis, refer to `../graphify-out/GRAPH_REPORT.md`.
- Use the map defined in `GRAPH_REPORT.md` to identify which files or modules are relevant to your current task before reading the full codebase.
