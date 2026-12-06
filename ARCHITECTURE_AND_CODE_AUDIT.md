# Architecture & Code Audit Report

## Executive Summary

This report presents the findings of an architectural audit and code review of the `frontend` project (ASP.NET Web Forms "Web Site" on .NET Framework 4.8, Metronic 8 / Bootstrap 5 / jQuery 3.6). The site is a set of static page shells that call `Studio.Api` (`../backend`) over HTTP with a JWT kept in `localStorage`. The audit covers the root `.aspx` pages and `MasPage.Master` (5,864 lines), `Panels/Customer/*`, `Panels/Admin/*`, `App_Code/*`, `Handler.ashx`, `web.config`, `.github/workflows/deploy.yml` and the shared scripts under `assets/js/` (`main.js`, `components/*`, `studio-v2/*`, `studio-v3/*`).

**Overall Assessment:** The move to "API owns all data and authorization" is the right architecture, and the newer `studio-v3` modules follow good practice (IIFE modules, `textContent`, delegated handlers). However, the legacy surface still holds **an anonymous server-side upload endpoint that allows remote code execution**, reflected and stored XSS on public and staff pages, a cracked third-party licence, and a deploy pipeline that never ships JS/CSS changes. Several pages call API routes or Web Forms methods that no longer exist, so their features are silently broken.

**Key Statistics:**
- **3 Critical** issues (remote code execution, reflected XSS on a public page, cracked licence in the repo)
- **13 Major** issues (7 High: stored XSS, unescaped toasts, open redirects, deploy gaps, insecure config, missing routes, dead WebMethods · 6 Medium: API helper defects, data logging, sync-over-async, token storage, HTTP-status assumptions)
- **5 Minor** issues (duplication, dead code, hardcoded currency, synchronous AJAX, incomplete logout)

**Immediate Action Required:** Address FE-CRIT-01 through FE-CRIT-03 before the next deployment. FE-CRIT-01 must also be removed **from the production server by hand**, because CI never deletes server files.

> IDs use the `FE-*` scheme referenced by `CLAUDE.md` and `CRITICAL_FIXES_TRACKER.md`. Major issues keep their High/Medium sub-level in the ID (`FE-HIGH-*`, `FE-MED-*`). The IDs FE-MED-05…08 were not used in this audit. Line numbers are as of 2026-11-15.

> **Update 2026-11-16.** FE-HIGH-06 is resolved. The owner deleted 10 unused pages: `AddEditFactor`, `AddFamilyFromHospital`, `AdminDashboard`, `Calendar_For_Photographer`, `Calendar_For_Videographer`, `OnlineAppointmentSettings`, `Permission`, `PrivateManageCheque`, `Reports` and `RequestStatus`. Findings below that pointed at those pages are marked *Update*. Current status lives in `CRITICAL_FIXES_TRACKER.md` / `TaskList.md`.

---

## Priority 1: Critical Issues

### [FE-CRIT-01] Anonymous Upload Handler Allows Remote Code Execution
- **Priority:** Critical
- **Location:** `Handler.ashx:24-80`, `App_Code/SpecialStudio.cs` (`FilesDirectory`), `Files/` (no `web.config`)
- **Technical Description:** `Handler : HttpTaskAsyncHandler` accepts `Request.Files["file"]` with no authentication or authorization check and no extension or content-type allow-list. It saves the file as `Guid + Path.GetExtension(FileName)` into `Files/{host}/` (or `Files/{host}/Contracts/`), which IIS serves directly. Nothing in `Files/` stops handlers from running, so an uploaded `.aspx`, `.ashx` or `.config` file runs as server code. The response also returns the full public URL of the file. No page references the handler (it is dead), but `aspnet_compiler` compiles it and CI deploys it.
- **Impact:** **Unauthenticated remote code execution** on the web server. Through the hand-maintained `web.config` this exposes every tenant's static files and the API base URL and secrets on that server. The handler also has a disk-fill DoS (1 GB quota per host header, and `GetDirectorySize` walks the whole folder recursively on every request).
- **Proposed Solution:** Delete `Handler.ashx` from the repo **and from the server**. Add `Files/web.config` that removes all handlers except `StaticFileModule` and denies script and config extensions. Send all uploads through the API (`UploadController`). Inspect `Files/**` on the server for unexpected executable files.
- **Update 2026-11-16 — fixed in the repo; server steps pending.** `Handler.ashx` was deleted. `Files/web.config` was added and is uploaded by its own `deploy.yml` step. A local IIS Express test confirmed the risk and the fix: an `.aspx` in `Files/` executed before the change and returns 404 after it. The handler must still be deleted on the server (`/Handler.ashx`, `/bin/handler.ashx.*.compiled`), and the server checked for planted files (see `TaskList.md`).

### [FE-CRIT-02] Reflected DOM XSS on Public `PayResult.aspx`
- **Priority:** Critical
- **Location:** `PayResult.aspx:78-160`
- **Technical Description:** The page reads `t` and `Authority` from the query string, posts them to `/PaymentGateway/Result`, and builds the output with template strings (`${t}`, `${a}`, `${res.message}`, `${d.price}`, `${d.refId}`) passed to `$('#divMain').html(html)`. The failure branch runs for any invalid `t`, so a crafted link such as `PayResult.aspx?t=x&Authority=<img src=x onerror=…>` runs script without needing a valid transaction.
- **Impact:** **Script execution on the tenant origin** from a link that anyone can send. Staff, admin and customer JWTs live in `localStorage` on the same origin (`login`, `login-admin`, `login-customer`), so they can be stolen and used to take over sessions.
- **Proposed Solution:** Build the result DOM with `textContent` / `$(el).text()`. Never echo query parameters into HTML. Fix together with FE-MED-10, because this page also assumes HTTP 200.
- **Update 2026-11-16 — resolved.** The page now builds its output from DOM nodes with `textContent` only, and handles failures that arrive as 4xx (FE-MED-10 for this page). A headless browser test with a stub API confirmed both sides. The same crafted link ran script on the old page; on the new page it shows as plain text.

### [FE-CRIT-03] Cracked Stimulsoft Licence Committed and Installed at Runtime
- **Priority:** Critical
- **Location:** `Stimulsoft/license.key`, `Stimulsoft/account.dat`, `Files/Reports/StiCrack/license.key`, `App_Code/AdakStiReport.cs:29-31`
- **Technical Description:** A licence key taken from a folder named `StiCrack` is committed. `AdakStiReport` copies it into `Stimulsoft/license.key` at runtime if it is missing. Report rendering has moved to the API, so this class is otherwise dead.
- **Impact:** **Legal and licensing exposure** for the product owner. Unofficial binaries or keys are also a supply-chain risk. It also breaks the "no licence/crack files in the repo" rule.
- **Proposed Solution:** Delete the key files, `StiCrack/` and `AdakStiReport.cs`, and purge them from git history. Either buy a licence or remove Stimulsoft (DLLs in `Bin/`, binding redirects in `web.config`) if no page still uses it. This needs an owner decision.

---

## Priority 2: Major Issues

### [FE-HIGH-01] No Shared HTML Escaping — Stored XSS Across Staff and Customer Pages
- **Priority:** Major (High)
- **Location:** `MasPage.Master:3207-3231` (`<option>…${item.title}`), `Dashboard.aspx:411,1430,1457,1462`, `Panels/Customer/CustomerPanel.aspx:599,738`, `Panels/Customer/ProjectRules.aspx:176-178`, `r.aspx:236-237`, `Login.aspx:281` (role picker), plus ~500 `.html()` / `innerHTML` / `insertAdjacentHTML` / ``append(`…`)`` sinks (heaviest: `MasPage.Master` 62, `project-registration.js` 41, `DesignerProcessPhoto.aspx` / `DesignerProcessAlbum.aspx` 27 each, `ManageProject.aspx` / `EditorProcessVideo.aspx` / `Dashboard.aspx` 24 each)
- **Technical Description:** Only `assets/js/project-registration.js:223` defines an `escapeHtml`. Everywhere else, strings from the API are interpolated straight into HTML. Family titles and descriptions are created through **anonymous** online booking and customer self-service, so an outside attacker controls them. About 90 inline handlers (`onclick="fn(${…})"`) also build JavaScript from data. Most use numeric IDs, but these handlers block a Content Security Policy.
- **Impact:** **Stored XSS against staff.** An anonymous booking can run script in a receptionist's or admin's browser and steal their JWT from `localStorage`.
- **Proposed Solution:** Add one `escapeHtml` to `main.js` (and delete the copy in `project-registration.js`). Migrate the sinks in this order: public and customer pages, then `MasPage.Master` shared modals, then staff pages. Prefer `textContent`, `new Option(text, value)` and `data-*` attributes with delegated handlers, as the `studio-v3` modules already do.

### [FE-HIGH-02] Toast Notifications Render Server Text as HTML
- **Priority:** Major (High)
- **Location:** `MasPage.Master:3997-4013`, `toastr.options` blocks in `Login.aspx` and `Panels/Customer/*.aspx`; `ajaxAuthCall` validation toasts at `MasPage.Master:4088-4093`
- **Technical Description:** `toastr.options` never sets `escapeHtml: true`. API messages, validation error texts and field names are passed to `toastr.*` unchanged and rendered as HTML.
- **Impact:** Any API message that echoes user input (for example "family X already exists") becomes an XSS vector.
- **Proposed Solution:** Set `escapeHtml: true` in every `toastr.options` block. Do not build SweetAlert `html:` content from API text.

### [FE-HIGH-03] Unvalidated Redirects on Public `r.aspx`
- **Priority:** Major (High)
- **Location:** `r.aspx:233` (`window.location.href = data.redirectUrl`), `r.aspx:422` (`window.location.href = res.data` after `/PaymentGateway/Create`)
- **Technical Description:** The page follows URLs returned by the API without checking the scheme or host. A `javascript:` URL or an attacker-controlled host stored behind a short link is followed blindly.
- **Impact:** Open redirect and phishing from a trusted studio domain. This is especially dangerous on a payment flow, where a fake gateway page can collect card details.
- **Proposed Solution:** Add a shared `safeRedirect(url)` helper that allows only the same origin and configured payment-gateway hosts (`https:` only).

### [FE-HIGH-04] CI Never Deploys JS/CSS and Never Removes Deleted Files
> **Update 2026-12-07:** `assets/**` has been deployed by CI since 2026-12-04 (`f4bcdd0`). The text below is the original audit snapshot; and `main` uses its own FTP secrets; only the FTPS and deleted-file points still apply.
- **Priority:** Major (High)
- **Location:** `.github/workflows/deploy.yml` (`exclude:` list, `protocol: ftp`, `dangerous-clean-slate: false`)
- **Technical Description:** The FTP step excludes `assets/**`, `Files/**`, `Stimulsoft/**` and `web.config`. All client-side code lives in `assets/**` or inline in pages, so only the inline parts deploy. Deleted files are never removed from the server. The upload uses plain FTP, and the workflow uses the `*_Stage` credentials for every branch, including `main`.
- **Impact:** **Client-side security fixes never reach production.** Removed dangerous files (for example `Handler.ashx`) stay live. Credentials and code travel in cleartext.
- **Proposed Solution:** Deploy `assets/**` (keep `Files/**` excluded). Switch to `ftps` and use per-environment secrets. Add an explicit delete list for retired server files. Bump `Constants.Version` (currently `2026.11.02.1`) with every JS or CSS change for cache busting.

### [FE-HIGH-05] Debug Compilation, Detailed Errors and No Security Headers in `web.config`
- **Priority:** Major (High)
- **Location:** `web.config` (`<compilation debug="true">`, `<customErrors mode="Off"/>`, `<httpRuntime maxRequestLength="1048576"/>`, `<requestLimits maxAllowedContentLength="1073741824"/>`)
- **Technical Description:** The committed configuration shows full error pages with stack traces, runs in debug mode, allows 1 GB requests, and sends no `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` or `Referrer-Policy` headers. The production copy is maintained by hand, so its real state is unknown.
- **Impact:** Information disclosure (paths, versions, code), clickjacking of staff pages, MIME sniffing, and request-size DoS (which also makes FE-CRIT-01 worse).
- **Proposed Solution:** Set `debug="false"` and `customErrors mode="RemoteOnly"` with a generic error page. Add security headers under `<httpProtocol><customHeaders>` and reduce the request limits. Verify the server copy and keep a reviewed template (`web.Release.config`) in the repo.

### [FE-HIGH-06] Pages Call API Routes That Do Not Exist
- **Priority:** Major (High)
- **Location:** `MasPage.Master:5813` and `assets/js/components/studio-cheque-v3.js:214` (`/Pay/CreateChequeBatch`), `DesignerProcessAlbum.aspx:704` and `assets/js/studio-v3/designer-process-album-v3.js:202` (`/Project/GetAlbums`), `RequestStatus.aspx:588` (`/RequestTracking/GetInvoices` — no `RequestTrackingController`)
- **Technical Description:** These actions are missing from `../backend/Studio.Api/Controllers`. The cheque component points at a `BACKEND-SPEC.md` contract that was never implemented. The route cross-check was regex-based over about 100 routes, so more mismatches may exist.
- **Impact:** Cheque batch entry, the album list for designers and the request-status invoice view fail at runtime (404 → generic error).
- **Proposed Solution:** Implement the endpoints in the backend first (record them in `../backend/CRITICAL_FIXES_TRACKER.md`) or remove the UI. Add a script that diffs frontend routes against controller actions.
- **Update 2026-11-16 — resolved.** A full scan found 10 missing routes (the cheque screens also called `GetCheques`, `UpdateCheque`, `ChangeChequeStatus`, `DeleteCheque` and `GetChequeHistory`); it now finds none. `/Project/GetAlbums` and a cheque API (migration `AddCheques`) were added to the backend, and `RequestStatus.aspx` was deleted.

### [FE-HIGH-07] Dead Web Forms `[WebMethod]` Calls Leave Features Silently Broken
- **Priority:** Major (High)
- **Location:** `OnlineAppointmentSettings.aspx:230,290,315,390`, `PrivateManageCheque.aspx:308,364,387,494`, `Reports.aspx:76,101,126,151`, `RequestStatus.aspx:380`, `Pay.aspx:79,106`, `Panels/Customer/CustomerOrders.aspx:37` (+ `.aspx.cs:98`), `ManageInvoice.aspx/PrintInvoice|PrintFactor` called from `r.aspx:271`, `AddEditFactor.aspx:434`, `MasPage.Master:5034`, `assets/js/studio-v3/manage-invoice-v3.js:92`
- **Technical Description:** These pages post to `Page.aspx/Method` and read `msg.d`, but the code-behinds are empty or commented out. `CustomerOrders.PayOnline` still exists as a stub that returns `Result = true` without creating a payment. On `r.aspx`, `btnShowInvoice` references the undefined `guid`, `id` and `params`, so the public `?invoice=` link cannot work.
- **Impact:** Online appointment settings, private cheques, reports archive, factor status changes, invoice printing and the customer payment button are broken. The customer is told "wait for the gateway" while nothing happens.
- **Proposed Solution:** Decide per page whether to port it to the API (as a backend task) or delete it, and remove deleted pages' menu entries (`/Permission/GetMenus` and the `newAdminPages` list). Start with invoice printing, because customers use it.
- **Update 2026-11-16 — partially resolved.** `OnlineAppointmentSettings`, `PrivateManageCheque`, `Reports`, `RequestStatus` and `AddEditFactor` were deleted. Remaining: `Pay.aspx:79,106`, `Panels/Customer/CustomerOrders.aspx:37`, and the invoice-print calls at `r.aspx:271`, `MasPage.Master:5090` and `assets/js/studio-v3/manage-invoice-v3.js:92`.
- **Update 2026-11-17 — resolved.** No dead WebMethod calls remain.
  - The customer invoice link (`r?invoice={Guid}`, sent by SMS) and the staff print buttons now use a printable invoice view on `r.aspx`. It is built from the existing anonymous `/Invoice/GetForPrint` endpoint, which gained invoice number, tax and currency fields.
  - `Pay.aspx` and `CustomerOrders.aspx` were deleted: nothing linked to them, and their features exist elsewhere.

### [FE-MED-01] HTTP 403 Logs the User Out
- **Priority:** Major (Medium)
- **Location:** `MasPage.Master:4086-4088`
- **Technical Description:** `ajaxAuthCall` treats any 403 like a 401: it shows "please log in again" and calls `logout()` after one second.
- **Impact:** Once the backend adds policy-based authorization, any forbidden action ends the whole session. Users lose unsaved work, and the real cause is hidden.
- **Proposed Solution:** On 403, show the server message (`getApiErrorMessage`) and keep the session. Only 401 logs out.
- **Update 2026-11-17 — resolved.**
  - On 403 the session is kept and a single «عدم دسترسی» warning appears. It shows the server's reason when there is one, otherwise a Persian message, never the bare English "Forbidden".
  - The shared error logger no longer adds a second toast.
  - 401 still logs out. The backend uses 401 for expired tokens and deactivated users, so nobody is left in a dead session.

### [FE-MED-02] `ajaxAuthCall` Defects: Missing-Token Crash, GET Body, Blob Errors
- **Priority:** Major (Medium)
- **Location:** `MasPage.Master:4055-4104`
- **Technical Description:** `JSON.parse(getLocalStorage('login'))` followed by `login.token` throws a `TypeError` inside `beforeSend` when no one is logged in. `data: JSON.stringify(null)` sends `"null"` as the body of GET and DELETE requests. With `isFile`, `responseType: 'blob'` means error responses arrive as a Blob, so `responseJSON` is undefined and envelope or validation handling is skipped. The `ajaxGet` / `ajaxPost` wrappers are inconsistent (only `ajaxGet` is `async` and awaited).
- **Impact:** Uncaught exceptions instead of a redirect to login, server messages lost on file exports, and unpredictable behaviour across about 270 call sites.
- **Proposed Solution:** Guard a missing token by calling `logout()`, omit the body when `data == null`, parse Blob error bodies as JSON, and make the wrappers return the Promise consistently.
- **Update 2026-11-18 — resolved.** All four points are done.
  - A missing or corrupt login logs out instead of throwing.
  - GET and DELETE without data send no body.
  - File requests read the server's error text back, and never hand a failure response to the "save file" step. Before, an HTTP 200 failure would have been saved as the Excel file.
  - The three wrappers return the Promise.
  - The backup-export button now shows the server's real reason. Verified with real jQuery in a headless browser.

### [FE-MED-03] Personal Data and Raw Errors Logged to the Console
- **Priority:** Major (Medium)
- **Location:** `Login.aspx:311` (`err.responseText`), `Panels/Customer/CustomerLogin.aspx:430`, `Panels/Customer/CustomerPanel.aspx:819` (`"اطلاعات دریافت شده:", data`)
- **Technical Description:** Committed code logs full API responses, including customer names and mobile numbers, and raw server errors.
- **Impact:** Personal data leaks on shared studio PCs, browser extensions or screen shares, and logs can be captured by error-tracking scripts.
- **Proposed Solution:** Remove the statements. Add a lint rule (`no-console`) for new modules.

### [FE-MED-04] Synchronous API Calls During Page Render (Sync-over-Async)
- **Priority:** Major (Medium)
- **Location:** `App_Code/SpecialStudio.cs:23-82` (`StudioName`, `Enamad`), `App_Code/MyHttpClient.cs` (`GetRawSync` → `.GetAwaiter().GetResult()`, 15 s timeout)
- **Technical Description:** Every page header blocks an ASP.NET thread on an HTTP call to the API. Failures are swallowed by empty `catch` blocks and **not cached**, so while the API is down every render waits up to 15 s again. The `Origin` header sent to the API is built from the client-controlled `Host` header, and the cache key uses it as well.
- **Impact:** Thread-pool starvation and a site-wide outage that follows any API slowdown. Failures are invisible because nothing is logged. Arbitrary Host values create unbounded cache keys.
- **Proposed Solution:** Cache failures for a short time, lower the timeout, and log the errors. Accept only configured hosts. Preferably render these values from the browser, or use async page tasks (`RegisterAsyncTask`).

### [FE-MED-09] Token Storage: Expiry Never Enforced, Tokens Readable by Any Script
- **Priority:** Major (Medium)
- **Location:** `MasPage.Master:4195-4222` (`getLocalStorage` ignores `expire`), copies in `Login.aspx`, `r.aspx`, `Panels/Customer/*`
- **Technical Description:** Stored values are `{data, expire}`, but the expiry check is commented out. `MasPage.Master:4291` checks the JWT `exp` for staff pages, but the other copies do not. All three token types live in `localStorage`.
- **Impact:** Expired sessions linger in the UI, and any XSS (FE-CRIT-02, FE-HIGH-01) leads directly to token theft.
- **Proposed Solution:** Use one shared storage helper that enforces `expire` and the JWT `exp`. In the longer term, move to HttpOnly, SameSite cookies, which needs backend authentication and CORS changes.

### [FE-MED-10] Public Pages Assume Failures Arrive as HTTP 200
- **Priority:** Major (Medium)
- **Location:** `PayResult.aspx:87-165`, `r.aspx:222-247,375-430`
- **Technical Description:** Both pages call `$.ajax` directly and handle `res.success === false` only in `success`. If the backend sets `ApiResponses:MapFailuresToHttpStatusCodes=true`, those failures arrive as 4xx and fall into `error`. There PayResult shows only a generic alert, and `r.aspx` shows `alert()` with raw text.
- **Impact:** Blocks the backend's planned status-code mapping, and customers see unhelpful errors on payment pages.
- **Proposed Solution:** Handle envelope 4xx responses in `error` using the shared `isResultEnvelope` / `getApiErrorMessage`. Fix together with FE-CRIT-02 and FE-HIGH-03.

---

## Priority 3: Minor Issues & Code Smells

### [FE-LOW-01] Duplicated Shared Helpers and Monolithic Master Page
- **Priority:** Minor
- **Location:** `MasPage.Master` (5,864 lines; the cheque v3 module is inlined at ~5600 and duplicated in `assets/js/components/studio-cheque-v3.js`), `getLocalStorage` / `ajax` copies in `Login.aspx`, `r.aspx`, `Panels/Customer/*`, `escapeHtml` only in `project-registration.js`
- **Technical Description:** Core helpers exist in several copies that have drifted apart. The master page mixes markup, global modals and business logic.
- **Impact:** Fixes such as FE-MED-01 and FE-MED-09 must be repeated in every copy, and inconsistent behaviour slips through.
- **Proposed Solution:** Move the helpers into `main.js` or a `studio-v3` core module and load it everywhere. Extract the master-page modals into modules one at a time.

### [FE-LOW-02] Dead Code and Demo Assets
- **Priority:** Minor
- **Location:** `assets/js/custom/**`, `assets/new/*`, `App_Code/AdakStiReport.cs`, commented code-behinds (e.g. `Panels/Customer/CustomerOrders.aspx.cs:17-118`), `r.aspx:256-262` (`btnShowInvoice`)
- **Technical Description:** Metronic demo scripts, old copies and commented-out LINQ-to-SQL code are left in the repo.
- **Impact:** Larger attack surface and deploy size, and confusion about which code is live.
- **Proposed Solution:** Delete them after the FE-HIGH-07 decisions are made, together with their menu entries.
- **Update 2026-11-16 — partially done.** 10 unused pages were deleted. Follow-ups:
  - `Login.aspx:351` still sends the `Photographer` role to the deleted `AddFamilyFromHospital.aspx`.
  - The backend menu seed (`Seed/PageSeed.cs`) still lists `AdminDashboard.aspx` and `Reports.aspx`.
  - `GoToAddEditFactor` references remain in `manage-invoice-v3.js`, `Panels/Admin/ManageTenants.aspx` and `Panels/Customer/CustomersFinancialStatus.aspx`.
  - CI keeps deleted files on the server (FE-HIGH-04), so the pages must be removed there by hand.

### [FE-LOW-03] Hardcoded Currency Label «تومان»
- **Priority:** Minor
- **Location:** `MasPage.Master` (13 occurrences), `ManageCheque.aspx` (5), `SendSms.aspx` (2), `Cost.aspx`, `BasicData.aspx` (*Update 2026-11-16:* `AdminDashboard.aspx` (5) was deleted)
- **Technical Description:** The unit is hardcoded instead of read from `AppConfig.currency` / `/Setting/IsToman`.
- **Impact:** Tenants that bill in Rial see wrong labels, so amounts are misread by a factor of 10.
- **Proposed Solution:** Render the label from `AppConfig.currency` everywhere.

### [FE-LOW-04] Synchronous AJAX Calls
- **Priority:** Minor
- **Location:** `MasPage.Master` (10, e.g. `:5035`), `BasicData.aspx` (5), `Products.aspx` (2) (*Update 2026-11-16:* `AddFamilyFromHospital.aspx` (3), `RequestStatus.aspx:386` and `AddEditFactor.aspx:435` were deleted)
- **Technical Description:** `async: false` (or `isAsync = false`) freezes the UI thread, and browsers have deprecated it.
- **Impact:** The UI freezes on slow responses, and browsers will eventually remove support.
- **Proposed Solution:** Convert to Promise-based calls when touching these pages. Most are among the dead WebMethod calls in FE-HIGH-07.

### [FE-LOW-05] Logout Is Incomplete
- **Priority:** Minor
- **Location:** `MasPage.Master:4223-4229` (`logout()`), `Logout.aspx.cs:5-8`
- **Technical Description:** `logout()` removes only `login`. `login-admin`, `login-customer` and the cached `setting` stay in `localStorage`. `Logout.aspx` only expires an unused `Authorization` cookie, and the token is not revoked on the server.
- **Impact:** On shared PCs the next user can reuse an admin or customer session left in the browser.
- **Proposed Solution:** Clear all token keys and cached tenant data on logout. Call a backend session-revocation endpoint once one exists.

---

## Action Checklist

| # | Issue ID | Title | Est. Effort | Dependencies |
|---|----------|-------|-------------|--------------|
| 1 | FE-CRIT-01 | **DELETE** `Handler.ashx` (repo + server), lock down `Files/` — repo done 2026-11-16, server pending | 0.5 day | FE-HIGH-04 (server cleanup) |
| 2 | FE-CRIT-02 | Escape `PayResult.aspx` output — **done 2026-11-16** | 0.5 day | FE-HIGH-01 |
| 3 | FE-CRIT-03 | Remove cracked Stimulsoft licence + dead report class | 0.5 day | Owner decision |
| 4 | FE-HIGH-01 | Shared `escapeHtml` + sink migration (public → master → staff) | 5 days | - |
| 5 | FE-HIGH-02 | `toastr.options.escapeHtml = true` everywhere | 0.5 day | - |
| 6 | FE-HIGH-03 | `safeRedirect` allow-list on `r.aspx` | 0.5 day | - |
| 7 | FE-HIGH-04 | Deploy `assets/**`, FTPS, per-env secrets, server cleanup | 1 day | - |
| 8 | FE-HIGH-05 | Harden `web.config` + verify server copy | 0.5 day | - |
| 9 | FE-HIGH-06 | Implement or remove missing API routes — **done 2026-11-16** | 2 days | Backend |
| 10 | FE-HIGH-07 | Port or delete dead WebMethod pages — **done 2026-11-17** | 4 days | Backend, owner decision |
| 11 | FE-MED-01 | 403 shows message, no logout — **done 2026-11-17** | 0.5 day | - |
| 12 | FE-MED-02 | Fix `ajaxAuthCall` token guard / GET body / blob errors — **done 2026-11-18** | 1 day | FE-MED-01 |
| 13 | FE-MED-03 | Remove `console.log` of personal data | 0.5 day | - |
| 14 | FE-MED-04 | Negative-cache + log `SpecialStudio` calls | 1 day | - |
| 15 | FE-MED-09 | Shared storage helper enforcing expiry | 1 day | FE-LOW-01 |
| 16 | FE-MED-10 | Envelope-aware error handling on public pages | 0.5 day | FE-CRIT-02 |
| 17 | FE-LOW-01 | Consolidate shared helpers | 2 days | FE-HIGH-01 |
| 18 | FE-LOW-02 | Delete dead code and demo assets | 1 day | FE-HIGH-07 |
| 19 | FE-LOW-03 | Currency label from `AppConfig` | 0.5 day | - |
| 20 | FE-LOW-04 | Remove synchronous AJAX | 0.5 day | FE-HIGH-07 |
| 21 | FE-LOW-05 | Complete logout | 0.5 day | FE-MED-09 |

**Total Estimated Effort:** ~24 days (single developer)

---

## Recommendations Summary

1. **Immediate (Week 1):** FE-CRIT-01 (including server-side deletion), FE-CRIT-02, FE-CRIT-03, FE-HIGH-04, FE-HIGH-05
2. **Short-term (Week 2-3):** FE-HIGH-02, FE-HIGH-03, FE-MED-10, FE-MED-01, FE-MED-02, FE-MED-03, then FE-HIGH-01 on public and customer pages
3. **Medium-term (Month 1):** FE-HIGH-01 (staff pages), FE-HIGH-06, FE-HIGH-07, FE-MED-04, FE-MED-09
4. **Ongoing:** FE-LOW issues as part of regular refactoring. Write new page logic only in `assets/js/studio-v3/` modules.
