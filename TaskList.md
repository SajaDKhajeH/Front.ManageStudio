# TaskList — Studio Frontend (Web Forms) Architectural & Code-Quality Audit

Audit date: 2026-11-15 · Scope: `../frontend` (ASP.NET Web Forms Web Site, .NET Framework 4.8) · Standard: `CLAUDE.md` (architectural constitution) + `CRITICAL_FIXES_TRACKER.md`.
Prior work: when this list was written, `ARCHITECTURE_AND_CODE_AUDIT.md` was not in this folder, so every item below was re-verified against the code; the report is now present and uses the same IDs. IDs already referenced in `CLAUDE.md` keep their `FE-*` number; findings not referenced there are marked **NEW**.

This file is the remediation backlog; resolved items carry a **Status** line.

**2026-11-16 — unused pages deleted** (owner): `AddEditFactor`, `AddFamilyFromHospital`, `AdminDashboard`, `Calendar_For_Photographer`, `Calendar_For_Videographer`, `OnlineAppointmentSettings`, `Permission`, `PrivateManageCheque`, `Reports` (`.aspx` + `.aspx.cs`), plus `RequestStatus` (FE-HIGH-06). `aspnet_compiler` still passes. Affected items: FE-HIGH-07 (4 of its pages gone), FE-LOW-02 (follow-ups below). CI does not delete server files (FE-HIGH-04), so these pages stay live on the production server until removed by hand.

## Summary

**18 tasks** — CRITICAL 3 · HIGH 7 · MEDIUM 6 · LOW 2 (no duplicate reports merged — Appendix A).

| Area | CRITICAL | HIGH | MEDIUM | LOW |
|---|---|---|---|---|
| Security | 3 | 3 | 2 | 0 |
| Deploy & Config | 0 | 2 | 0 | 0 |
| API Integration | 0 | 2 | 3 | 0 |
| Server Helpers (`App_Code`) | 0 | 0 | 1 | 0 |
| Architecture | 0 | 0 | 0 | 2 |

Baseline at audit time: ⚠️ `aspnet_compiler` not run (read-only audit) · no automated tests exist · no files changed except `CRITICAL_FIXES_TRACKER.md`.

### Recommended order of work
1. **Stop the bleeding (CRITICAL):** FE-CRIT-01 anonymous upload handler (delete on the server too) → FE-CRIT-02 reflected XSS on `PayResult.aspx` → FE-CRIT-03 cracked Stimulsoft licence (owner decision).
2. **Shared foundations (HIGH):** FE-HIGH-01 shared `escapeHtml` → FE-HIGH-02 toastr `escapeHtml: true` → FE-HIGH-03 `safeRedirect` → FE-HIGH-04 deploy pipeline (`assets/**` is deployed since 2026-12-04) → FE-HIGH-05 `web.config` hardening → FE-HIGH-06 / FE-HIGH-07 broken API / WebMethod calls.
3. **Central helpers & public pages (MEDIUM):** `ajaxAuthCall` (FE-MED-01/02), FE-MED-10 before the backend enables `MapFailuresToHttpStatusCodes=true`, storage expiry (FE-MED-09), logging (FE-MED-03), `SpecialStudio` sync calls (FE-MED-04).
4. **Hygiene (LOW):** duplicated helpers, dead demo assets and code.

For every fix: run `aspnet_compiler -p . -v / ..\frontend-publish` when server-side files change, `node --check` on edited scripts, verify in the browser against a local `Studio.Api` with a tenant origin from `base.Tenant`, bump `Constants.Version` for JS/CSS changes, and record backend counterparts in `../backend/CRITICAL_FIXES_TRACKER.md`.

### Reading a task
IDs: `FE-CRIT-*` critical, `FE-HIGH-*` high, `FE-MED-*` medium, `FE-LOW-*` low. Numbering gaps (FE-MED-05…08) are IDs from the original audit not reproduced in this tracker. **NEW** marks a finding not already referenced in `CLAUDE.md`. "Needs confirmation" marks a finding that depends on production server state not visible in the repo (the production `web.config` and deployed files are hand-maintained).

---

## [CRITICAL]

### Security

- [ ] **[FE-CRIT-01]** (**NEW**): `Handler.ashx` is an anonymous upload endpoint with no extension allow-list → remote code execution
  - **Priority & Layer**: [CRITICAL] — Server (anonymous HTTP handler)
  - **Files & Lines**: `Handler.ashx` (saves `Guid + Path.GetExtension(FileName)` into `Files/{host}/`); `Files/` (no `web.config` blocking handlers); `.github/workflows/deploy.yml` (`dangerous-clean-slate: false`)
  - **Problem Analysis**: CLAUDE.md forbids anonymous server endpoints; uploads must go through the API (`UploadController`). The handler has no auth and accepts any extension into a web-served folder, so uploading `x.aspx` / `x.ashx` executes code on the web server. It is not referenced by any page (dead) but is compiled and deployed by CI, and because CI never deletes server files it **will survive** a redeploy unless removed by hand.
  - **Exact Refactoring Plan**:
    1. Delete `Handler.ashx` from the repo **and** from the production server.
    2. Defense in depth: add `Files/web.config` removing all handlers except `StaticFile`.
    3. Inspect server logs and `Files/**` for unexpected `.aspx` / `.ashx` / `.config` files.
  - **Backend Impact**: None — uploads already exist via `UploadController`.
  - **Status**: ✅ **Repo side done 2026-11-16** · ⚠️ **server steps still required** (the box stays unticked until they are done).
    - `Handler.ashx` deleted (no page referenced it; `aspnet_compiler` exit 0, no longer in the publish output).
    - New `Files/web.config`: clears every handler except `StaticFile` (GET/HEAD), so nothing under `Files/` can execute whatever its extension; request filtering refuses server-code, binary and server-only extensions (`.aspx .ashx .asmx .asax .ascx .axd .svc .master .cshtml .vbhtml .asp .shtml .stm .php .cs .vb .config .dll .exe .bat .cmd .ps1 .vbs .key .dat .mrt`). Each rule is `<remove>` + `<add>`, because IIS already lists some of them and a duplicate is a 500.19 for the whole folder.
    - `deploy.yml`: `Files/**` stays excluded (tenant uploads live there on the server), and a new step uploads exactly `Files/web.config` with `curl` (fails the deploy if missing or if the upload fails).
    - Verified with IIS Express: before — an `.aspx` placed in `Files/localhost/` executed (`EXECUTED-42`); after — `.aspx` / `.ashx` probes 404, a `.txt` containing `<%= %>` is served as plain text, `license.key` / `.mrt` / `web.config` 404, `logo.png` and the `.ttf` fonts 200, `Login.aspx` unaffected.
    - **Server steps (owner, by hand — CI never deletes files):**
      1. Delete `/Handler.ashx` and `/bin/handler.ashx.*.compiled` from the web root (the precompiled handler stays live until both are gone).
      2. Confirm `/Files/web.config` arrived after the next deploy (or copy it by FTP now), then open `https://<tenant>/Files/<host>/Logo/logo.png` (must load) and any `https://<tenant>/Files/x.aspx` (must 404).
      3. Look for planted files: `Get-ChildItem <webroot>\Files -Recurse -File | Where-Object { $_.Extension -match '^\.(aspx|ashx|asmx|asax|ascx|svc|cshtml|config|asp|php|dll|exe|bat|cmd|ps1|vbs)$' -and $_.FullName -notlike '*\Files\web.config' }`, and check the IIS logs for `POST /Handler.ashx`. Treat any hit as a compromise: rotate the server's secrets (`web.config` app settings, FTP credentials).
  - **Related**: FE-HIGH-04, FE-HIGH-05

- [x] **[FE-CRIT-02]** (**NEW**): Reflected DOM XSS on the anonymous `PayResult.aspx` page
  - **Priority & Layer**: [CRITICAL] — Public page (payment result)
  - **Files & Lines**: `PayResult.aspx` — query params `t`, `Authority` and `res.message` rendered into `$('#divMain').html(...)` unescaped
  - **Problem Analysis**: A crafted link reaches the page anonymously; the failure branch runs for any invalid `t`, so attacker-controlled query text is executed as HTML. It runs on the tenant origin, where staff tokens live in `localStorage`, so it can steal sessions.
  - **Exact Refactoring Plan**:
    1. Build the result DOM with `textContent`; never echo query params into HTML.
    2. First consumer of the shared `escapeHtml` (FE-HIGH-01).
    3. Fix together with FE-MED-10 (envelope handling on 4xx).
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-16.** `PayResult.aspx` script rewritten as an IIFE.
    - The result view is built from DOM nodes with `textContent` only (`heading` / `render`). No `.html()`, `innerHTML` or template interpolation is left, so `t`, `Authority`, `res.message` and every `data` field are text.
    - Step 2 did not apply: the page has no HTML strings left to escape, so it needs no `escapeHtml` (FE-HIGH-01 keeps the shared helper for other pages).
    - FE-MED-10 for this page: a Result envelope arriving as 4xx is rendered like a 200 failure; `ValidationProblemDetails` shows its first message; any other error shows an in-page message instead of `alert()`.
    - Verified in headless Edge against IIS Express with a local stub API (no stage traffic), same crafted link (`t` = `<img onerror>`, `Authority` = `<b>`, server message = `<img onerror>`):
      - old page: script ran (`document.title` = `PWNED-message`), 3 injected elements;
      - new page: payloads shown as text, 0 elements, title unchanged — for a 200 failure, a 400 envelope, and a success response with markup in `price` / `refId`.
    - `node --check` OK; `aspnet_compiler` exit 0 on the site without `Back/` (that folder of backup pages without code-behinds broke the build at the time; it has since been removed and the repo compiles again — 2026-11-17).
  - **Related**: FE-HIGH-01, FE-MED-10

- [ ] **[FE-CRIT-03]** (**NEW**): Cracked Stimulsoft licence committed and copied at runtime
  - **Priority & Layer**: [CRITICAL] — Security / Legal
  - **Files & Lines**: `Stimulsoft/license.key`, `Stimulsoft/account.dat`, `Files/Reports/StiCrack/`, `App_Code/AdakStiReport.cs` (copies `Files/Reports/StiCrack/license.key` at runtime)
  - **Problem Analysis**: CLAUDE.md forbids licence/crack files in the repo. `AdakStiReport` is dead code (FE-LOW-02), so the crack provides no value while creating legal exposure.
  - **Exact Refactoring Plan**:
    1. Delete the licence files and the dead report class.
    2. Purge them from git history.
    3. Buy a licence, or drop Stimulsoft if reports are served by the API.
  - **Backend Impact**: Needs confirmation — whether reports are (or should be) rendered by `Studio.Api`.
  - **Status**: ⚠️ **Owner decision** — licence purchase or removal.
  - **Related**: FE-LOW-02

---

## [HIGH]

### Security

- [x] **[FE-HIGH-01]**: No shared `escapeHtml`; API data is interpolated into HTML across the app → stored XSS against staff
  - **Priority & Layer**: [HIGH] — Client (all pages)
  - **Files & Lines**: `assets/js/main.js` (helper missing; copy lives in `project-registration.js:223`); ~500 sinks — heaviest: `MasPage.Master` 62, `project-registration.js` 41, `DesignerProcessPhoto` / `DesignerProcessAlbum` 27 each, `ManageProject` / `EditorProcessVideo` / `Dashboard` 24. Examples: `MasPage.Master:3207-3231` (`${item.title}` in options), `Dashboard.aspx:1430,1457`, `CustomerPanel.aspx:599,738`, `ProjectRules.aspx:176-178`, `r.aspx:236-237`.
  - **Problem Analysis**: CLAUDE.md requires every API string to be treated as attacker-controlled. Family titles and descriptions come from **anonymous** online booking, so they are rendered as HTML in staff pages (stored XSS) via `.html()`, `innerHTML` and `<option>` strings. v3 modules already use `textContent`.
  - **Exact Refactoring Plan**:
    1. Add one `escapeHtml` to `main.js` (move the copy from `project-registration.js:223`).
    2. Fix public / customer pages first.
    3. Then the `MasPage.Master` shared modals.
    4. Then staff pages, page by page.
  - **Backend Impact**: None (backend output stays raw; escaping is the renderer's job).
  - **Status**: ✅ **Resolved 2026-11-20.**
  - **Related**: FE-CRIT-02, FE-LOW-01

- [x] **[FE-HIGH-02]**: `toastr` renders server messages as HTML
  - **Priority & Layer**: [HIGH] — Client (global notification settings)
  - **Files & Lines**: `MasPage.Master:3997`, `Login.aspx`, `Panels/Customer/*.aspx` (`toastr.options` never sets `escapeHtml: true`); `r.aspx` (`alert(res.message)`)
  - **Problem Analysis**: `res.message` and validation errors are shown as HTML, so any server message containing user data becomes an XSS sink.
  - **Exact Refactoring Plan**:
    1. Set `escapeHtml: true` in every `toastr.options` block.
    2. Keep it on permanently (CLAUDE.md guardrail).
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-18.**
    - `MasPage.Master` `toastr.options` now sets `"escapeHtml": true`. That covers every staff page and every v2/v3 module, because they all load through the master page.
    - `Login.aspx` and `Panels/Customer/CustomerLogin.aspx` are the only other pages that use toastr. Both now set `toastr.options.escapeHtml = true` at the top of their script.
    - No toast relies on HTML markup: a scan for `toastr.*(` calls with tags or template strings found none, so nothing renders differently except injected markup.
    - `r.aspx` `alert(res.message)` is plain text, so it is not an HTML sink; it is replaced with in-page messages under FE-MED-10.
    - Verified in headless Edge with the bundled toastr 2.1.4: a message and title containing `<img onerror>` / `<b>` are shown as text, with 0 injected elements. `aspnet_compiler` exit 0.
  - **Related**: FE-HIGH-01

- [x] **[FE-HIGH-03]** (**NEW**): Unvalidated redirects on the public `r.aspx` page
  - **Priority & Layer**: [HIGH] — Public page (short links / payment)
  - **Files & Lines**: `r.aspx:233` (follows `data.redirectUrl`), `r.aspx:422` (follows `res.data`, the payment gateway URL)
  - **Problem Analysis**: CLAUDE.md requires redirect URLs from the API to be checked (same origin or known payment-gateway hosts). Neither redirect is checked → open redirect / phishing on the tenant origin.
  - **Exact Refactoring Plan**:
    1. Add a shared `safeRedirect(url)` helper with a gateway allow-list.
    2. Allow only same origin + configured gateway hosts.
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-20.** New shared `assets/js/safe-redirect.js` (`safeRedirect`, `isSafeRedirectUrl`, `resolveSafeRedirect`): same origin, or https on `shaparak.ir` / `zarinpal.com` (exact or subdomain); rejects `javascript:`/`data:`, other origins, `//host`, credentials-in-URL and lookalike hosts (node-tested: 5 allowed / 13 blocked cases). `r.aspx` short-link `redirectUrl` and payment `res.data` now go through it and alert when refused. Adding a gateway means adding its host to `GATEWAY_HOSTS`. Deploy note: `assets/**` is not deployed by CI (FE-HIGH-04) — copy `safe-redirect.js` by hand.

### Deploy & Config

- [ ] **[FE-HIGH-04]**: FTP deploy keeps deleted files and uses plain FTP (`assets/**` now deployed)
  - **Priority & Layer**: [HIGH] — Deploy (CI/CD)
  - **Files & Lines**: `.github/workflows/deploy.yml` (excludes `Files/**`, `Stimulsoft/**`, `web.config`; FTP not FTPS; `dangerous-clean-slate: false`)
  - **Problem Analysis**: Production `web.config` is hand-maintained; plain FTP exposes credentials; deleted files (e.g. `Handler.ashx`) stay on the server.
  - **Exact Refactoring Plan**:
    1. ~~Deploy `assets/**` (keep `Files/**` excluded).~~ Done 2026-12-04 (`f4bcdd0`).
    2. Switch to `ftps`.
    3. Add an explicit cleanup step for removed server files.
    4. Bump `Constants.Version` (currently `2026.11.02.1`) with each JS change.
  - **Backend Impact**: None.
  - **Status**: ⚠️ **Partial** — `assets/**` deployed since 2026-12-04; steps 2–3 still open (`main` already uses its own secrets). Older "copy by hand" notes below that cite FE-HIGH-04 for JS/CSS are obsolete (notes about **deleting** server files still apply).
  - **Related**: FE-CRIT-01

- [ ] **[FE-HIGH-05]** (**NEW**): Committed `web.config` runs in debug with stack traces and no security headers
  - **Priority & Layer**: [HIGH] — Config (`web.config`)
  - **Files & Lines**: `web.config` (`compilation debug="true"`, `customErrors mode="Off"`, no CSP / `X-Content-Type-Options` / `X-Frame-Options` / `Referrer-Policy`, `maxRequestLength` 1 GB)
  - **Problem Analysis**: YSOD stack traces leak internals; missing headers allow framing and MIME sniffing; 1 GB request limit invites resource abuse. Needs confirmation: the server copy is hand-maintained, so the production state is unknown.
  - **Exact Refactoring Plan**:
    1. Set `debug="false"` and `customErrors mode="RemoteOnly"`.
    2. Add `<httpProtocol><customHeaders>` with the security headers.
    3. Reduce `maxRequestLength`.
    4. Verify the production server copy.
  - **Backend Impact**: None.
  - **Status**: ✅ **Repo side done 2026-11-20** · ⚠️ **server step still required** (box stays unticked until done). Committed `web.config`: `debug="false"`, `customErrors="RemoteOnly"`, `enableVersionHeader="false"`, `maxRequestLength` 10 MB (+ `maxAllowedContentLength` 10 MB; uploads go through the API, `Handler.ashx` is gone), `X-Powered-By` removed, headers `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy: frame-ancestors 'self'`. **Not done on purpose:** a full script CSP (pages rely on inline `<script>` blocks — needs a nonce/refactor first) and HSTS (enable in IIS/host once HTTPS-only is confirmed). **Server step:** `web.config` is excluded from CI, so apply the same values to the hand-maintained production copy (keep its real `ApiBaseUrl`) and confirm with a response-header check.

### API Integration

- [x] **[FE-HIGH-06]**: Pages call API routes that do not exist in `Studio.Api`
  - **Priority & Layer**: [HIGH] — Client ↔ API contract
  - **Files & Lines**: `/Pay/CreateChequeBatch` (`MasPage.Master:5813`, `studio-cheque-v3.js:214`); `/Project/GetAlbums` (`DesignerProcessAlbum.aspx:704`, `designer-process-album-v3.js:202`); `/RequestTracking/GetInvoices` (`RequestStatus.aspx:588` — no controller)
  - **Problem Analysis**: The features silently fail. CLAUDE.md forbids changing contracts from the frontend side, so this is a backend task first. The route check was regex-based over ~100 routes; a full scan may find more.
  - **Exact Refactoring Plan**:
    1. Per route: implement in the backend (record in the backend tracker) or remove the UI.
    2. Run a full route scan against `../backend/Studio.Api/Controllers/*Controller.cs`.
  - **Backend Impact**: `Breaking Change` (additive) — new endpoints `/Pay/CreateChequeBatch`, `/Project/GetAlbums`, `/RequestTracking/GetInvoices`, recorded in `../backend/CRITICAL_FIXES_TRACKER.md`.
  - **Status**: ✅ **Resolved 2026-11-16.** Full scan (every `'/Controller/Action'` literal in `*.aspx`, `*.Master`, `assets/js/**` vs. every `[Http*]` action of `Studio.Api/Controllers`) found 10 unresolved calls, not 3; now **0 unresolved** (287 calls / 235 routes).
    - `/Project/GetAlbums` → new `ProjectController.GetAlbums` (CoreStaffs + DesignTeam, same as the album board) over the existing `GetFilesQuery` album branch; `GetFilesDto` gained album fields (`sizeTitle`, `typeTitle`, `pageCount`, `extraPageCount`, `deliveryDate`, `designerDescription`, `designerName`) read by `designer-process-album-v3.js`; a project without albums returns an empty list instead of a failure. The legacy `showPhotos` table in `DesignerProcessAlbum.aspx` is unreachable (v3 overrides `createCard`).
    - Cheques (owner decision: build) — `/Pay/CreateChequeBatch` plus the 5 ManageCheque routes the first scan missed (`GetCheques`, `UpdateCheque`, `ChangeChequeStatus`, `DeleteCheque`, `GetChequeHistory`), all on `PayController` (Admin + Secretary). New `Cheque` + `ChequeHistory` tables (migration `AddCheques`, additive). Pending cheques are not payments; clearing records the payment through `PaymentBuilder` (shared with `Pay/Create`) in the same save and sends the payment SMS after commit; Cleared/Returned are final; cleared cheques cannot be edited/deleted, and `Pay/Delete` refuses a cheque's payment. Writes carry `expectedVersion` (Conflict on a stale read), batch create is idempotent per `idempotencyKey`, every change is in the history.
    - `/RequestTracking/GetInvoices` (owner decision: delete) — `RequestStatus.aspx` (+ `.cs`) deleted: not in any menu, expected server-rendered HTML, every other call was a dead WebMethod (FE-HIGH-07). Its branch in `MasPage.Master` payment-success handler removed.
    - Verification: backend build 0 errors, 330/330 unit tests; `aspnet_compiler` exit 0. Not exercised against a running API/DB.

- [x] **[FE-HIGH-07]** (**NEW**): Dead Web Forms `[WebMethod]` calls leave features silently broken
  - **Priority & Layer**: [HIGH] — Client (legacy `Page.aspx/Method` calls)
  - **Files & Lines** (remaining, rescanned 2026-11-16): `Pay.aspx:79,106` (`GoToPayment`, `SendSMS_PayLink`), `Panels/Customer/CustomerOrders.aspx:37` (`PayOnline` stub returns success without paying), `ManageInvoice.aspx/PrintInvoice|PrintFactor` (`r.aspx:271`, `MasPage.Master:5090`, `assets/js/studio-v3/manage-invoice-v3.js:92`)
    - Removed by the 2026-11-16 page deletion: `OnlineAppointmentSettings` (AddEdit/Delete/Edit/ForGrid), `PrivateManageCheque` (all CRUD — replaced by `ManageCheque.aspx` + the cheque API, FE-HIGH-06), `Reports` (Report/ChangeArchive), `RequestStatus` (ChangeFactorStatus), and the `AddEditFactor.aspx:434` print call.
  - **Problem Analysis**: All `[WebMethod]` / `msg.d` code is dead (CLAUDE.md). The `r.aspx?invoice=` customer link is broken; `btnShowInvoice` uses undefined `guid` / `id`; `CustomerOrders.PayOnline` fakes success.
  - **Exact Refactoring Plan**:
    1. Invoice print first (customer-facing link): an API print endpoint, then replace the three `ManageInvoice.aspx/Print*` callers.
    2. `Pay.aspx` and `CustomerOrders.aspx`: port to the API or delete the page and its menu entry (`/Permission/GetMenus` + `newAdminPages`).
  - **Backend Impact**: Port targets need matching API commands (invoice print, pay link / SMS, customer online payment).
  - **Status**: ✅ **Resolved 2026-11-17.** Rescan finds **no** `Page.aspx/Method` call or `[WebMethod]` left (the only `msg.d` is a compatibility parser in `tracking-modals.js`).
    - **Invoice printing** (customer SMS link `r?invoice={Guid}` from invoice create/update, plus the staff print buttons):
      - `r.aspx?invoice={guid}` now renders a printable invoice (`#invoiceView`, print CSS, «چاپ فاکتور» button → `window.print()`) from the existing anonymous `GET /Invoice/GetForPrint?guid=`; the unguessable Guid is the access key.
      - Every value is written with `textContent` (FE-HIGH-01), the Guid is validated before any request, and a 4xx envelope (e.g. 404 not found) shows its message (FE-MED-10).
      - `MasPage.Master` `PrintFactor` and `manage-invoice-v3.js` `PrintFactor` take the invoice **Guid** and open `r.aspx?invoice=` in a new tab; `Panels/Customer/CustomersFinancialStatus.aspx` now passes `row.guid` instead of `row.id`. The broken `btnShowInvoice` and the missing `#invoice-container` references are gone.
    - **Backend** (`GetInvoiceForPrintQueryHandler`, additive DTO change):
      - `AsNoTracking`; adds `invoiceNumber`, `invoiceDate`, `taxPrice`, `taxPercent`, `currencyTitle` (tenant `IsToman`, so the page does not hard-code «تومان»).
      - `finalPrice` is spelled out as `SumPrice + TaxPrice − SumDiscount`, because `Invoice.FinalPrice` is a C# computed property EF cannot translate (the endpoint had no caller until now). Not-found is `Result.NotFound` with a Persian message.
    - **Deleted** (owner decision): `Pay.aspx` and `Panels/Customer/CustomerOrders.aspx` (+ `.cs`) — no page, menu or backend-generated link pointed to them; payment links are `r.aspx` short links and customers use `CustomerPanel.aspx`.
    - **Verification**:
      - headless Edge against IIS Express with a stub API (no stage traffic): a valid Guid renders the invoice with tax line and «تومان» totals, and markup in the family name / product description shows as text (0 injected elements); an unknown Guid shows the API's «فاکتور یافت نشد»; a non-Guid value is rejected without a request.
      - `node --check` on the edited script blocks; `aspnet_compiler` exit 0 on the site without `Back/`; backend build 0 errors, 330/330 unit tests.
      - `GetForPrint` was not run against a real database.
  - **Related**: FE-LOW-02

---

## [MEDIUM]

### Security

- [x] **[FE-MED-03]** (**NEW**): `console.log` of raw errors and personal data in committed code
  - **Priority & Layer**: MEDIUM — Client (logging / privacy)
  - **Files & Lines**: `Login.aspx:311` (`err.responseText`), `CustomerLogin.aspx:430`, `CustomerPanel.aspx:819` (customer data)
  - **Problem Analysis**: CLAUDE.md forbids logging tokens, personal data or raw errors.
  - **Exact Refactoring Plan**:
    1. Remove the calls.
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-18.**
    - Removed the three listed calls: `Login.aspx` `ajaxCallErrorLog` (`err.responseText`), `CustomerLogin.aspx` (raw XHR), and `CustomerPanel.aspx` (customer data).
    - Also removed the same pattern elsewhere: `MasPage.Master` `ajaxCallErrorLog` (`err.responseText` on every failed staff call), the schedule time debug log, and the `Dashboard.aspx` debug block that dumped appointments, families and shifts.
    - Remaining `console.*` calls log only fixed developer messages or caught client-side exceptions, not tokens or API payloads.
    - `aspnet_compiler` exit 0.

- [x] **[FE-MED-09]**: Stored token expiry is never enforced; tokens in `localStorage` are exposed to XSS
  - **Priority & Layer**: MEDIUM — Client (auth storage)
  - **Files & Lines**: `MasPage.Master:4195` (`getLocalStorage` ignores `expire`), `Login.aspx`, `r.aspx`, `Panels/Customer/*` (own copies of the helper)
  - **Problem Analysis**: `{data, expire}` is stored but `expire` is never checked. Staff page guard uses `isJwtExpired` (good), but `r.aspx` and customer pages keep their own copies. Any XSS (FE-HIGH-01) can read the tokens.
  - **Exact Refactoring Plan**:
    1. One shared storage helper honouring `expire` / JWT `exp` everywhere.
    2. Long term: HttpOnly cookie (Deferred).
  - **Backend Impact**: Cookie migration needs backend auth + CORS-credentials changes — record in the backend tracker.
  - **Status**: ✅ **Resolved 2026-11-20** (`aspnet_compiler` exit 0; inline scripts syntax-checked; helper unit-tested with 14 cases). New shared `assets/js/studio-storage.js` (`getLocalStorage`, `saveLocalStorage`, `removeLocalStorage`, `isJwtExpired`) replaces the copies in `MasPage.Master`, `Login.aspx`, `r.aspx`, `Panels/Customer/{CustomerLogin,CustomerPanel}.aspx`, `Panels/Admin/{ManageTenants,NewTenant}.aspx`. Reads now honour `expire` (expired/unreadable → removed + `null`); the auth keys `login`, `login-admin`, `login-customer` also require a JWT whose `exp` is in the future. Existing TTLs are safe (staff 25 h, customer 30 min, caches minutes). Removed the `MasPage` settings-cache special case and the dead `cachePreKey`. **Deferred (as planned):** HttpOnly-cookie tokens — needs backend auth + CORS-credentials work. Deploy note: `assets/**` is not deployed by CI (FE-HIGH-04) — copy `studio-storage.js` by hand **before** deploying the `.aspx`/`.Master` files, or those pages will have no `getLocalStorage`.
  - **Related**: FE-HIGH-01, FE-LOW-01

### API Integration

- [x] **[FE-MED-01]**: `ajaxAuthCall` logs the user out on any 403
  - **Priority & Layer**: MEDIUM — Client (central API helper; UX / Security)
  - **Files & Lines**: `MasPage.Master:4055-4104` (logout at `:4086`)
  - **Problem Analysis**: A policy-protected action ends the session instead of showing "forbidden". Central helper change affecting ~270 call sites.
  - **Exact Refactoring Plan**:
    1. 403 → toast with the server message, no logout.
  - **Backend Impact**: Must be done before the backend enables `ApiResponses:MapFailuresToHttpStatusCodes=true`.
  - **Status**: ✅ **Resolved 2026-11-17.**
    - `ajaxAuthCall` (`MasPage.Master`) on 403 now shows one «عدم دسترسی» warning and keeps the session.
      - The text comes from new `getForbiddenMessage(err)`: the server's `message` / `detail` when present, else «شما دسترسی لازم برای انجام این عملیات را ندارید.» — never the English ProblemDetails `title` "Forbidden".
      - The error callback still runs, so pages re-enable their buttons as before.
      - `ajaxCallErrorLog` skips 403 (as it already did for 400) so the user doesn't get a second, generic toast.
    - Safe because the backend sends **401**, not 403, for expired tokens and for users/roles deactivated since login (`UserValidationMiddleware`), so those still log out.
    - A `Result.Forbidden` envelope is unchanged: it still reaches the page's success callback with `res.success === false`.
    - `CLAUDE.md` runtime notes and the `project-registration.js` comment updated.
    - Verified by running the real `ajaxAuthCall` / `getForbiddenMessage` / `ajaxCallErrorLog` from `MasPage.Master` in Node against a stubbed `$.ajax`:
      - 403 with bare ProblemDetails, with `detail`, and with no body → one warning, no logout;
      - 403 envelope → page callback;
      - 401 → logout;
      - 500 → one error toast.
    - `node --check` OK; `aspnet_compiler` exit 0.
  - **Related**: FE-MED-02, FE-MED-10

- [x] **[FE-MED-02]** (**NEW**): `ajaxAuthCall` null-token crash, `"null"` GET body, and broken blob errors
  - **Priority & Layer**: MEDIUM — Client (central API helper)
  - **Files & Lines**: `MasPage.Master:4055`
  - **Problem Analysis**: Dereferences `login.token` without a null check (`TypeError` when `login` is missing); sends a `"null"` body for GET; `isFile` sets `responseType: 'blob'`, which breaks JSON error envelopes.
  - **Exact Refactoring Plan**:
    1. Guard a missing token → `logout()`.
    2. Skip the body on GET.
    3. Parse blob error responses as JSON.
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-18** (`MasPage.Master` `ajaxAuthCall` rewritten; behaviour of every other path unchanged).
    1. **Missing / corrupt login** (`getLocalStorage('login')` absent, unparsable, or without `token`) → handled like a 401: `logout()`, Promise rejected, error callback called; no request sent, no `TypeError`.
    2. **Body only when `data` is given**: `null` / `undefined` → no body and no JSON `Content-Type`, so GET/DELETE stop sending `"null"`; `{}` and objects are still sent as JSON. Checked: the only no-data POST (`tracking-modals.js`, `/Track/MyFollowupsForCurrentUser`) sends `{}`.
    3. **File requests (`isFile`)**:
       - the native XHR is captured (`xhr:` option) and a Blob error body is parsed back into `err.responseJSON` / `err.responseText` (new `readBlobAsJson`); a plain JSON string body (`BadRequest("…")`) becomes `{ message }`;
       - a failure envelope — 4xx, or HTTP 200 with `success:false` while the backend keeps `MapFailuresToHttpStatusCodes=false` — goes to the **error** callback, never to the "save the file" callback (before, a 200 envelope would have been saved as the `.xlsx`).
       - The `Tenant/ExportData` button now shows the server's reason instead of always assuming «امروز یکبار خروجی گرفته‌اید».
    4. **Wrappers**: `ajaxGet` / `ajaxPost` / `ajaxDelete` all `return` the Promise (only `ajaxGet` awaited it before).
    - Unchanged: non-file 4xx envelopes still reach the success callback; 401 → logout; 403 → warning without logout (FE-MED-01); 400 validation → one toast per field.
    - **Verification**:
      - Node: the real helpers against a stubbed `$.ajax`, 15/15.
      - Headless Edge with **real jQuery 3.6** against a local echo server, 7/7: GET/DELETE arrive with no body and no content type; POST arrives with a JSON body; the xlsx Blob reaches the success callback; the export's 400 string body is parsed; a 200 envelope on a file request goes to the error callback.
      - `node --check` OK; `aspnet_compiler` exit 0.
  - **Related**: FE-MED-01

- [x] **[FE-MED-10]**: Public pages use raw `$.ajax` and assume HTTP 200 envelopes
  - **Priority & Layer**: MEDIUM — Public pages
  - **Files & Lines**: `PayResult.aspx`, `r.aspx`
  - **Problem Analysis**: With backend `MapFailuresToHttpStatusCodes=true`, failures fall into the generic `error` branch (`PayResult` shows only "error loading payment info"). Blocks enabling the backend flag.
  - **Exact Refactoring Plan**:
    1. Handle envelope 4xx in `error` (reuse `isResultEnvelope`).
    2. Fix together with FE-CRIT-02.
  - **Backend Impact**: Keep `ApiResponses:MapFailuresToHttpStatusCodes=false` until this is done.
  - **Status**: ✅ **Code resolved 2026-11-20** (`aspnet_compiler` exit 0; helper tested with a mocked `$.ajax`). `PayResult.aspx` (2026-11-16) and the `r.aspx` invoice view (2026-11-17) were already envelope-safe. Now also: new shared `assets/js/public-api.js` — `sendRequest` routes a 4xx Result envelope to `success` (as `ajaxAuthCall` does) and `apiErrorMessage` shows the envelope message / first validation error / a Persian fallback instead of raw `responseText` or the English ProblemDetails `title`; used by the `r.aspx` short-link + payment-gateway flow and `Panels/Customer/ProjectRules.aspx` (both had identical inline copies, removed). Audit of every other raw caller: `Login.aspx`, `CustomerLogin.aspx` (`apiErrorMessage`), `CustomerPanel.aspx` (`isApiEnvelope`), `ManageTenants.aspx` and `NewTenant.aspx` already show the envelope `message` on 4xx. **Still open:** exercise the flows in a browser with a local `Studio.Api` that has `MapFailuresToHttpStatusCodes=true` (login failure, expired short link, payment result, rules acceptance) before flipping the flag in production. Deploy note: `assets/**` is not deployed by CI (FE-HIGH-04) — copy `public-api.js` by hand.
  - **Related**: FE-CRIT-02, FE-MED-01

### Server Helpers (`App_Code`)

- [x] **[FE-MED-04]** (**NEW**): Sync-over-async API calls during page render, uncached failures, `Origin` from client `Host`
  - **Priority & Layer**: MEDIUM — Server helpers (Tech / Perf)
  - **Files & Lines**: `App_Code/SpecialStudio.cs` (`StudioName`, `Enamad`), `App_Code/MyHttpClient.cs` (`GetRawSync` → `.GetAwaiter().GetResult()`, 15 s timeout)
  - **Problem Analysis**: Every page header calls the API synchronously; failures are swallowed by an empty `catch` and not cached, so every render retries while the API is down (thread-pool starvation). `Origin` is built from the client-controlled `Host` header.
  - **Exact Refactoring Plan**:
    1. Negative-cache failures.
    2. Short timeout; log the error.
    3. Accept only configured hosts.
  - **Backend Impact**: None.
  - **Status**: ✅ **Resolved 2026-11-20** (`aspnet_compiler` exit 0). `SpecialStudio`: failures are negative-cached for 2 min (success 30 min) — previously a failed lookup returned `""` and was cached for the full 30 min; Enamad failures were not cached at all. `MyHttpClient.GetRawSync` takes a per-call timeout (5 s for the header lookups, was 15 s) and logs route + exception type via `Trace` (no bodies). Host is validated by `SpecialStudio.IsAllowedHost`: new `appSettings` key `AllowedHosts` (comma list, `*.domain` wildcard); disallowed hosts never reach the API and are not cached. **Server step:** the production `web.config` is hand-maintained — add `AllowedHosts` with the real tenant hosts; until then it falls back to a plain-DNS-name check (so nothing breaks, but the allow-list is not enforced). The blocking `.GetAwaiter().GetResult()` remains (header properties are synchronous) but is now bounded by the 5 s timeout and the cache.

---

## [LOW]

### Architecture

- [ ] **[FE-LOW-01]**: Duplicated helpers and a 5,864-line master page
  - **Priority & Layer**: LOW — Client (shared code)
  - **Files & Lines**: `getLocalStorage` / `ajax` copies in `Login.aspx`, `r.aspx`, customer pages; `escapeHtml` only in `project-registration.js`; `MasPage.Master` (5,864 lines, inline modules; cheque v3 duplicated in `studio-cheque-v3.js`); `main.js`
  - **Problem Analysis**: CLAUDE.md requires shared code to live once (one escape helper, one digit converter, one Excel writer).
  - **Exact Refactoring Plan**:
    1. One shared helper set in `main.js` / a v3 module.
    2. Incremental, after FE-HIGH-01.
  - **Backend Impact**: None.
  - **Status**: Deferred.
  - **Related**: FE-HIGH-01, FE-MED-09

- [ ] **[FE-LOW-02]**: Dead code and demo assets
  - **Priority & Layer**: LOW — Client / Server (dead code)
  - **Files & Lines**: Metronic demo under `assets/custom/**`, `assets/new/*`, `App_Code/AdakStiReport.cs`, empty / commented code-behinds, `CustomerOrders.aspx.cs` legacy code
  - **Problem Analysis**: Increases attack surface and confusion.
  - **Exact Refactoring Plan**:
    1. Delete after the FE-HIGH-07 decisions.
    2. Remove menu entries for deleted pages.
  - **Backend Impact**: `base.Page` menu rows (seeded by `../backend/Studio.Infrastructure.Persistence/Seed/PageSeed.cs`, served by `/Permission/GetMenus`) still list deleted pages — needs a backend migration.
  - **Status**: Partially done 2026-11-16 — 10 unused pages deleted (see the note at the top). Open follow-ups from that deletion:
    - ✅ **Fixed 2026-11-20 — broken login redirect:** `Login.aspx:351` sends the `Photographer` role to the deleted `AddFamilyFromHospital.aspx` (404 after login). Now sends `Photographer` to `Dashboard.aspx` (the default staff landing page; the role needs the Dashboard permission). Same change in `r.aspx:349` and `Panels/Customer/CustomerLogin.aspx:379` (not reachable by staff; FE-LOW-01).
    - ✅ **Fixed 2026-11-20 (backend repo, migration `HideDeletedFrontendPages`) — menu links to deleted pages:** `PageSeed.cs` still seeds `AdminDashboard.aspx` and `Reports.aspx` (`ShowOnMenu = true`), so roles with those pages get 404 menu entries. Rows 20 and 12 now have `ShowOnMenu = false` (rows + permissions kept). Apply the migration on every environment.
    - ✅ **Fixed 2026-11-20 — dead references** (removed): `GoToAddEditFactor` → `AddEditFactor.aspx` in `assets/js/studio-v3/manage-invoice-v3.js:95` (exported, no caller), `Panels/Admin/ManageTenants.aspx:328` (copy), and `Panels/Customer/CustomersFinancialStatus.aspx:246` (calls a function the page never defines). `aspnet_compiler` exit 0.
    - Delete the 10 pages from the production server by hand (FE-HIGH-04).
    - ✅ 2026-11-20 (owner): unused `.aspx.cs` code-behinds deleted. Verified: no `.aspx` references a missing `CodeFile`; three remain (`Logout.aspx.cs` cookie clear + redirect, `ManagementReports.aspx.cs` UTF-8 response setup, `Panels/Customer/CustomerLogin.aspx.cs` Enamad info) — real but trivial server code. Delete the removed `.cs` files on the production server too (FE-HIGH-04).
    - Still open (the box stays unticked): Metronic demo assets under `assets/custom/**` / `assets/new/*` (not deleted here: unused-by-grep ≠ safe to delete without a browser pass over every page), `AdakStiReport.cs` (FE-CRIT-03, owner decision), and deleting the removed pages / code-behinds on the production server by hand (FE-HIGH-04). (`CustomerOrders.aspx` + `.cs` and `Pay.aspx` deleted 2026-11-17 with FE-HIGH-07; delete them on the server too.)
  - **Related**: FE-CRIT-03, FE-HIGH-04, FE-HIGH-07

---

## Appendix A — Duplicate reports merged

| Reported as | Merged into |
|---|---|
| — | — |

None. The tracker's "New critical findings" table repeats FE-CRIT-01/02/03 and FE-HIGH-03/05/07 as a summary; those rows are the same tasks as above. Deferred, not tracked as tasks: moving tokens from `localStorage` to HttpOnly cookies (needs backend auth change); full CSP (blocked by inline scripts and ~90 inline `onclick="…${…}"` handlers — `project-registration.js` 23, `ManageProject` 13, `BasicData` 12, `Dashboard` 6, …; numeric-id cases are low risk but block CSP).

## Appendix B — Audit coverage

Source: `CRITICAL_FIXES_TRACKER.md` (audit of `../frontend`, 2026-11-15), every row re-verified against the code (`ARCHITECTURE_AND_CODE_AUDIT.md` was not present at the time; it now is). Scope per area:

- Security: public / customer surface (`r.aspx`, `PayResult.aspx`, `Panels/Customer/*`), `Handler.ashx`, `Stimulsoft/*`, XSS sink count across `*.aspx`, `MasPage.Master`, `assets/js/**`
- Deploy & Config: `.github/workflows/deploy.yml`, committed `web.config` (production copy not visible — Needs confirmation)
- API Integration: `ajaxAuthCall` and wrappers in `MasPage.Master`, regex route check of page calls against ~100 `Studio.Api` routes, `Page.aspx/Method` WebMethod calls
- Server Helpers: `App_Code/SpecialStudio.cs`, `App_Code/MyHttpClient.cs`
- Architecture: duplicated helpers, dead assets / code-behinds
- Build/test baseline: `aspnet_compiler` not run (read-only audit); no automated tests. XSS fixes: test with a family title such as `<img src=x onerror=alert(1)>` created via anonymous online booking.

---

## [FEATURE] Customer Loyalty Club pages wired to the API (2026-11-20)

Backend counterpart: `../backend/TaskList.md` **LOY-01…LOY-07**.

- [x] **[FE-LOY-01]** `assets/js/loyalty/loyalty-app.js` rewritten: no sample data / `localStorage`; Dashboard, Members (search/filter/paging + member file), Campaigns (list, wizard create, activate/deactivate), Transactions (ledger + referral report, admin balance adjustment with family search), Settings (load/save) all call `/Loyalty/*` through `ajaxAuthCall`. Request serials on lists, buttons disabled while submitting, API text escaped, delegated `data-action` handlers, currency unit from `getCurrency()`. Admin-only buttons are UX only (API enforces).
- [x] **[FE-LOY-02]** `loyalty-config.js` → `demo:false`; `loyalty-feature.js` reads `GET /Setting/LoyaltyClubEnabled` (any staff role) instead of the Admin-only `/Setting/StudioSettings`.
- [x] **[FE-LOY-03]** `loyalty-family.js`: referrer search → `GET /Loyalty/EligibleReferrers` (debounced, serial-guarded); MasPage already sends `referredByFamilyId` on create when the club is on.
- [x] **[FE-LOY-04]** `Settings.aspx` switch now persists `settings.loyaltyClubEnabled` via `/Setting/StudioSettings` (no frontend change needed; verified against the backend contract).
- [x] Cache busting: `loyalty-*.js?v=3`, CSS `v=2` (Loyalty pages + MasPage), `Constants.Version` → `2026.11.20.1`. `node --check` passes on all loyalty scripts.
- [ ] **[FE-LOY-05]** Browser verification against a local `Studio.Api` with the migration applied (not yet done: owner to run pages as Admin and Secretary, create/activate a campaign, adjust a balance, register a family with a referrer).
- [ ] **[FE-LOY-06]** Deferred with LOY-06: invoice/payment credit redemption UI (bridge links stay read-only), coupon display beyond the member file.
- [ ] **[FE-LOY-07]** `Guide/LoyaltyGuide.html` still says "نسخه آزمایشی"; update wording once the reward engine ships.

## [FEATURE] Customer Survey pages wired to the API (started 2026-11-20)

Backend counterpart: `../backend/TaskList.md` **SVY-01…SVY-05** (phase 1) and **SVY-P2-\*/SVY-P3-\*** (not started).

### Phase 1 — Settings, Templates (draft → publish → history), Rules — DONE

- [x] **[FE-SVY-01]** New `assets/js/survey/survey-api.js` (`window.StudioSurveyApi`): thin wrapper over `ajaxAuthCall` for `/SurveySetting/*`, `/SurveyTemplate/*`, `/SurveyRule/*` and `/User/GetAllUsers`; numeric-enum ⇄ UI-key maps; mutations always send a JSON body (`{}` when empty — the API consumes `application/json` only).
- [x] **[FE-SVY-02]** `survey-app.js` live mode (`demo:false`): `SurveyTemplates`, `SurveyRules`, `SurveySettings` load from the API (serial-guarded loader, loading and retry states), adapt DTOs to the existing view shape, and submit through the API with the button disabled until the response; failures show the server `message`. Demo mode is unchanged. Live state starts empty (never `fresh()` demo data).
- [x] **[FE-SVY-03]** Settings: follow-up assignee is now a real staff `<select>` (`/User/GetAllUsers`) and saves `followupAssigneeUserId`; client check now also requires `{SurveyLink}` in the reminder text. Version history loads on demand (`GET /SurveyTemplate/GetVersions`). Demo-only controls (invitation tables, «تست گردش‌کار», invitation counts) are hidden in live mode.
- [x] **[FE-SVY-04]** Pages `Survey{Dashboard,Guide,Reports,Responses,Rules,Settings,Templates}.aspx` load `survey-api.js`; cache bust `survey-*.js?v=3`. `node --check` passes on both scripts.
- [x] Pages not yet backed by an API (`SurveyDashboard`, `SurveyResponses`, `SurveyReports`) keep the «اتصال API انجام نشده» placeholder — live mode blocks their actions instead of showing demo data.
- [x] **[FE-SVY-V6-VAL]** Rule modal («تعریف قانون نظرسنجی»): inline per-field validation (name trimmed/≤100, status, project types, published template of that status, delay integer 0–720, receiver, mode) with `aria-invalid`, error text under each field, focus on the first invalid field, errors clear on edit; overlap conflict shown under the status field. Same pattern added to the template modal (name, status, per-question text/options/overall) and the settings page (expiry, reminder/follow-up hours, assignee, track type, both SMS texts with `{SurveyLink}`, ≤500). Not browser-verified.
- [ ] **[FE-SVY-05]** Browser verification against a local `Studio.Api` with migrations `AddSurveyConfiguration` + `AddSurveyPages` applied, as Admin and Secretary (Secretary must get 403 on Settings save): create template → edit draft → publish → history → create rule → save settings. **Not done — no browser/DB run in this session.**
- [ ] **[FE-SVY-06]** Grant the new survey pages to roles (permissions screen) so the menu entries appear; `aspnet_compiler` check not run (only `.aspx` script tags changed).

### Phase 2 / 3 — NOT STARTED (blocked on backend SVY-P2/P3)

- [ ] **[FE-SVY-P2-01]** Wire `SurveyDashboard`, `SurveyResponses` (invitations, approve, show link, follow-ups, answer detail) and the public `Survey.aspx?token=` form (`ajax` without the staff token — needs a public-call helper; do not reuse the staff `ajaxAuthCall`). Remove the demo-only simulate / process-queue buttons.
- [ ] **[FE-SVY-P3-01]** Wire `SurveyReports` (server-side filters + CSV via `isFile` download).

## [FEATURE] Login Audit Log — report page (2026-11-21)

Frontend for the backend feature `LAL-01…05` (`../backend/TaskList.md`): staff and customer sign-in attempts, read-only. Endpoints used (both exist, `[Authorize(Roles = CoreStaffs)]` = Admin + Secretary): `GET /LoginAudit/Logs` and `GET /LoginAudit/Summary`. No backend change was made.

- [x] **[FE-LAL-01]** Page `LoginAuditLogs.aspx` (markup-only, no code-behind), `assets/css/studio-v3/login-audit-v3.css`, `assets/js/studio-v3/login-audit-v3.js` (IIFE, `textContent`/DOM only, request serial per request, shared `ajaxGet`, `convertPersianToEnglishNumbers`/`convertEnglishToPersianNumbers`). Layout follows `QueueSMS` (titlebar → filter panel → summary → grid). Filters: Jalali from/to (persian datepicker; default last 30 days, sent as `…T00:00:00+03:30`, `to` = next midnight because the API's `to` is exclusive), method, succeeded/failed, exact outcome, search (identifier / IP), exact IP. Summary: 4 KPI cards, CSS daily chart (success/fail), by-outcome and by-method bars, top failing IPs and identifiers, the period actually used. Grid: Jalali date + Tehran time, user (name + typed identifier), method, outcome badge, role, IP, browser/OS (full User-Agent in the tooltip), mobile cards ≤600px, server paging (10/20/50/100). Loading / empty / error (with retry) states for the summary and the grid independently; client-side guards (inverted range, > 366 days, invalid Jalali date) mirror the API's validators.
- [x] **[FE-LAL-02]** Navigation: new `coreStaffPages` list in `MasPage.Master` ("Studio navigation V4") shows «گزارش ورود کاربران» to **Admin and Secretary** (lands in the «گزارش‌ها و تحلیل» group by its title). Owner decision: client-side shortcut instead of a `base.Page` row (no backend change). The page itself also shows an access message to non-staff roles without calling the API; the API remains the only enforcement.
- [x] **[FE-LAL-03]** `CLAUDE.md`: new «Theme & UI Conventions» section (shell, tokens, typography, filter/grid/pagination/states, date inputs + Jalali helpers, JS module pattern, navigation) so later pages need no re-inspection.
- [x] Verification: `node --check`; a jsdom harness (outside the repo) ran the **real** `.aspx` markup and module against mocked backend-shaped JSON — 32 checks: request URLs/params for default range, paging, every filter, summary params; Jalali date and Tehran time rendering; XSS (HTML in name / identifier / IP strings stays text); empty, envelope-failure, 403 and non-staff states; stale-response guard; validation blocks; reset. `jalaali-js` + `Intl` round trip checked (Jalali ⇄ Gregorian ⇄ Tehran midnight). `aspnet_compiler -p . -v /` exits 0 and emits `LoginAuditLogs.aspx`. **Not done:** a run in a real browser against a live `Studio.Api` (visual check, real model binding of `DateTimeOffset`/enum query strings, real `/Permission/GetMenus` + Secretary menu) — please smoke-test once.
- [ ] **[FE-LAL-04] Follow-ups:** (a) seed the page in `base.Page` (+ permissions) via a backend migration so the menu comes from `/Permission/GetMenus` for every role, then drop `coreStaffPages`; (b) clicking a user/IP in the grid to filter by it (`userId` is supported by the API, no UI yet); (c) day buckets are UTC (API) — add a timezone option in the API before relabelling the chart in Tehran time; (e) `Constants.Version` was not bumped (the page links use `?v=1`).

## [FEATURE] ManagementReports.aspx — live data for the 7 supplementary reports (2026-11-21)

The page was a finished UI that ran on **no data** (`window.StudioReportsAPI` did not exist). It is now connected to the new backend `ReportController` (`../backend/TaskList.md` RPT-01…04). Owner decisions: backend Reports API (not browser-side aggregation), the 7 «گزارش‌های تکمیلی» first, **restricted (expenses, cheques) = Admin only, the rest = Admin + Secretary**.

- [x] **[FE-RPT-01]** `assets/js/studio-v3/studio-reports-api-v1.js` implements the engine's integration hook: `loadReport` (page → `pageIndex`, filters → API names, month `all` omitted), `getLookups` (tenant items/users/banks → the page's filter selects), `exportReport` (pulls **all** pages of the current filter, 500 per call, cap 20 000 rows, and builds the workbook with the engine's own XLSX writer — no second writer), and `availability(reportId)` = `ok | notConnected | forbidden`. All calls through `ajaxGet`; no token / baseUrl handling.
- [x] **[FE-RPT-02]** Engine `studio-reports-v1.js` (v2.1.0), minimal and asserted patches: per-report availability drives the badge («متصل به داده‌های سامانه» / «هنوز متصل نشده» / «بدون دسترسی»), the empty-state text, lookups and export (the 9 unconnected reports now say why instead of showing a fake "connected" state; a Secretary opening a restricted report makes no request); **currency comes from `getCurrency()`** (AppConfig / `IsToman`) instead of the hard-coded «تومان» (also in the chart legend); `buildXlsx` split from the download and exposed as `window.StudioReportsEngine`; the export filter sheet shows option **labels**, not ids.
- [x] **[FE-RPT-03]** `ManagementReports.aspx` loads the adapter between config and engine; `MasPage.Master`: the menu entry moved from `newAdminPages` (Admin) to `coreStaffPages` (**Admin + Secretary**).
- [x] Verification: a jsdom harness (outside the repo) ran the **real** page markup + config + adapter + patched engine against mocked, backend-shaped responses — 30 checks: unconnected report makes no call and explains why; request URLs (year, month, paging, every filter mapping, reset); server `total`/KPIs/trend/breakdown rendered; HTML in row strings stays text; currency from `getCurrency`; lookup selects (id values, label text); next page; **export fetches 3 × 500 pages for 1 200 rows** and the workbook contains them with option labels in the filter sheet; HTTP error and `success:false` states; Secretary forbidden state (no request, export blocked); export > 20 000 refused with an explanation. `node --check` on every changed script. **Not done:** a run in a real browser against a live `Studio.Api` (visual check, real Secretary menu, real data volumes) — please smoke-test once; `aspnet_compiler -p . -v /` exits 0 after the change.
- [x] **[FE-RPT-04] Superseded 2026-12-30 (page rewritten, see the end of this file). Was:** the 9 unconnected reports (blocked on RPT-04 definitions); the engine still contains the demo-data generator for standalone preview (`data-mode="demo"`), unused in production.

## [BUGFIX] Personnel.aspx — role save button stuck after an API failure (2026-11-22)

`btnSubmitRoles` («ذخیره تغییرات», `POST /Role/Assign`) stayed disabled on «لطفاً منتظر بمانید ...» with no message after a failed call, until the page was reloaded.

- [x] **[FE-PER-01]** ⚠️ **Corrected 2026-11-22 — the first diagnosis below was only a secondary issue; the real cause is FE-PER-02.** Root cause (secondary): the error callback of `btnSaveUserRoles` passed a **string** to the shared logger (`ajaxCallErrorLog(err.responseText)`), but `ajaxCallErrorLog(err)` reads `err.status` / `err.responseJSON`. When the request fails at transport level (API unreachable, certificate or CORS failure, status 0) `responseText` is `undefined`, so `undefined.status` threw a `TypeError` **before** `setEnable()` ran: no toast and the button was never restored. For HTTP errors with a text body it only lost the server's message (generic toast). Fix in `Personnel.aspx`: the callback now passes the whole `err` object (same call as every other page) and calls `setEnable()` **first** in both the success and the error callbacks, so neither a throwing logger nor a throwing success handler (`modal('hide')`, grid reload) can strand the button. `setEnable()` is already deferred 256 ms, so the modal/toast flow is unchanged. Errors show through `ajaxCallErrorLog` (toastr; server message, per-field 400 toasts and the 403 warning stay owned by `ajaxAuthCall`); a `success:false` envelope still shows `ShowError(res.message)`.
- [x] Shared-pattern check: `ajaxCallErrorLog` has 31 call sites in 14 files; this was the **only** one passing something other than the error object. No other button needs a change and the shared helpers (`ajaxAuthCall`, `ajaxCallErrorLog`) were **not** modified. Not touched (unrelated, noted only): `btnSaveUserPermissions` logs failures with `console.log(err)` in a `try/catch` (button is restored; `saveUserPermissions` shows its own messages).
- [x] Verification: code review of the helper contract (`ajaxAuthCall` → `fail()` → `errorCallback(err)`). **Not done:** a run in a real browser against a live `Studio.Api` (stop the API or break the URL, click «ذخیره تغییرات», expect the error toast and the button back to «ذخیره تغییرات») — please smoke-test once. The script is inline in `Personnel.aspx` (deployed by CI; not under the excluded `assets/**`), so no `Constants.Version` bump or manual asset copy is needed; no server-side code changed.
- [x] **[FE-PER-02]** Real root cause (shared helper, owner-approved): `Role/Assign` answered **HTTP 400 `ValidationProblemDetails`**, whose `errors` maps each field to an **array** of messages. `ajaxAuthCall.fail()` (`MasPage.Master`, 400 branch) passed that array to `toastr.warning(errors[field], field)`; with `toastr.options.escapeHtml = true` toastr calls `.replace()` on the message → `TypeError: e.replace is not a function`, thrown **before** `reject(err)` and `errorCallback(err)`. So no page callback ran: no message, and every submit button using the helper stayed disabled. Fix: the 400 branch joins each field's messages into one string (`[].concat(...).filter(string).join('
')`) and toasts only when non-empty; one toast per field is kept, `reject`/`errorCallback` now always run. Affects every page that goes through `ajaxAuthCall` on a 400 with `errors` (previously all broken the same way). `Constants.Version` was **not** bumped (the code is inline in `MasPage.Master`). **Not done:** browser re-test — repeat the `btnSubmitRoles` request; expect the warning toast(s) plus the button back to «ذخیره تغییرات». Note: the 400 body of `Role/Assign` (which rule failed) is a backend matter; nothing changed there.
- [x] **[FE-PER-03]** The API error itself (backend `Role/Assign`, found 2026-11-22): `AssignRoleCommandValidator` (SEC-A03) accepts only defined role **names** — numeric strings are rejected on purpose (`StaffManagementRulesTests.Assign_role_validator_accepts_only_defined_role_names`, `"1"` → invalid) — but `Personnel.aspx` posted the checkbox ids (`{"roleIds":["9","11"],"userId":"33"}`), so every save returned `400 «نقش ها معتبر نیستند!»` (an `errors` array → the FE-PER-02 crash hid it). Fix (frontend only, backend contract and tests unchanged): the role checkboxes carry `data-role-name` (the `name` from `GET /Role/GetAllRoles`, escaped) and `btnSaveUserRoles` posts those names (`{"roleIds":["EditorSupervisor","Crane"],"userId":"33"}`); the numeric id stays for the Secretary/Admin UI checks. Verify in the browser: tick roles → save → success toast and the grid reloads.

## [BUGFIX] Dashboard.aspx — `turn_project` sometimes empty when editing an appointment that has a project (2026-11-22)

- [x] **[FE-DSH-01]** `MasPage.Master` `fillTurnProjects` (used by `openModalTurn` / `updateTurn`, i.e. every page that opens `appointmentModal`): `openModalTurn` loads the project list twice — directly, and again when `setupFamilySelector` auto-selects the appointment's family (`searchFamilies` → `match.click()` → `fillTurnProjects`). The first load reset `selected-id` to 0 when it finished, so a second load that started after it preselected nothing, and whichever response arrived last overwrote the list (timing-dependent → "sometimes"). Fix: a request serial (`turnProjectsSeq`, stale responses ignored, per the CLAUDE.md list rule), no more reset of `selected-id` after a load (`openModalTurn` sets it on every open), and `familyId` is `encodeURIComponent`-ed. **Not done:** browser check — open «ویرایش» on an appointment with a project several times (also with a throttled network): the project must always be preselected. Shared helper change (all openers of the modal); `Constants.Version` not bumped (inline in `MasPage.Master`).

## [BUGFIX] Settings.aspx — `Setting/StudioSettings` sent to the frontend origin (2026-11-22)

- [x] **[FE-SET-01]** `assets/js/studio-settings.js` called the API with a raw `fetch(buildUrl(endpoint))`; `buildUrl` prefixed `config.apiBaseUrl`, which `Settings.aspx` never sets (nor `buildHeaders`), so `/Setting/StudioSettings` resolved against the **frontend** site and carried no bearer token (the page comment already said it goes through `ajaxAuthCall`). Fix: `request()` now uses the shared `ajaxAuthCall` (backend `baseUrl`, `Authorization`, 401 → logout, 403/400 toasts), keeps the same GET/PUT contract (`GET`/`PUT /Setting/StudioSettings`, Admin policy, `{settings, version}`) and the same error messages (`getApiErrorMessage`); `buildUrl` and the unused `apiBaseUrl`/`buildHeaders` hooks removed. Backend untouched. `Constants.Version` bumped to `2026.11.22.1`; copy `assets/js/studio-settings.js` to the server by hand (FE-HIGH-04). **Not done:** browser check — load Settings.aspx as Admin (GET goes to the API origin with the token), save (PUT, version conflict message), and as a Secretary (403 warning).

## [FEATURE] Tracking modal — default date/time for new follow-up (2026-11-24)

- [x] **[FE-TRK-01]** `assets/js/components/tracking-modals.js`: `trackingClearFollowupForm()` filled `td_Date`/`td_Time` from the globals `currentDateFor_Track`/`currentTimeFor_Track`, which are defined nowhere, so the «ثبت پیگیری جدید» fields opened empty. New `trackingGetNowParts()` returns the current Tehran Jalali date (`yyyy/MM/dd`, `Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn')`, the same pattern as the v3 modules) and time (`HH:mm`, 24h); `trackingClearFollowupForm()` (called by every open/reset path for a new follow-up) now sets both fields and syncs the `td_Time` flatpickr instance. Edit mode (`TrackDetailInfo_ForEdit`) still overwrites with the saved values. `MasPage.Master` unchanged (markup needs nothing). `Constants.Version` bumped to `2026.11.24.1`; `assets/**` is not deployed by CI (FE-HIGH-04) — copy `tracking-modals.js` to the server by hand. `node --check` passes. **Not done:** browser check — open «ثبت پیگیری جدید» (fields show now), close and reopen (refreshes), edit an existing follow-up (shows saved values).
- [x] **[FE-TRK-02]** `trackingModal` customer picker: the new `.family-search-row` (input + «جستجو» button) was overridden by `tracking.css` (`#factorFamilyForTrackingDisplay { width:100% !important; display:block !important }`), so the input ignored flex sizing and the row/parent grew tall. Added scoped rules in `assets/css/components/tracking.css` (row = nowrap flex, auto height; input `flex:1 1 auto; width:1%`; button static, 42px). `Constants.Version` → `2026.11.24.2`; copy `tracking.css` to the server by hand (FE-HIGH-04). **Not done:** browser check at 390px and 1440px.
- [x] **[FE-PRJ-01]** `AddEditProject.aspx` invoice summary: new row «مجموع مالیات» (`sumTaxRow`/`sumTax`) under «تخفیف‌ها», shown only when the sum of `tax` from `/Invoice/InvoicesOfProject` (already in `InvoicesOfProjectDto`) is > 0 (`renderInvoices` in `assets/js/project-registration.js`). Frontend only. `Constants.Version` → `2026.11.24.3`; copy the JS by hand (FE-HIGH-04). **Not done:** browser check with a taxed and an untaxed project.

## [FEATURE] ManageTracking — connected to the API (2026-11-28)

- [x] **[FE-TRK-03]** `ManageTracking.aspx` + `assets/js/studio-v3/manage-tracking-v3.js` were wired to no server routes (list/delete `null`, request shape guessed). Now: list `GET /Track/ManageGrid` (query built by `toQuery`: `SearchText, FamilyId, TypeId, CreatorId, FailureReasonId, PendingOnly, NextFrom, NextTo, PageIndex` (page − 1), `PageSize`); delete `POST /Track/ManageDelete {trackId}`; `normalize` also reads `lastTrackById`. Delete enabled only when the server sends `canDelete` (Admin + Secretary). Errors: `errMsg` shows the envelope message, 400 field errors or a 403 text instead of a generic one; list failure shows the alert with a new «تلاش دوباره» button (`#mtRetry`); lookup (types / creators / failure reasons) failures now show an alert instead of an unhandled rejection; «پیگیری بعدی از/تا» inputs get the persian datepicker. Empty state, request serial, paging clamp and the 200-row export loop were already in place and are unchanged. Backend part recorded as **TRK-MGR-01** (`../backend/TaskList.md`). `manage-tracking-v3.js` link `?v=3.2`; `assets/**` is not deployed by CI (FE-HIGH-04) — copy the JS by hand. `node --check` passes. **Not done:** browser check against a local `Studio.Api` — list, each filter, paging/page size, empty result, export (page / all), open case modal then reload on close, delete as Admin and as Designer (button disabled), error state with the API stopped.

## [FEATURE] SendSms — customer filters connected (2026-11-28)

- [x] **[FE-SMS-01]** `SendSms.aspx` filter panel: «فقط مشتریان بدهکار», «مجموع فاکتورها از/تا» and «تگ مشتری» were blocked by the page itself (`supportedFilters` all `false`, no tag endpoint), so applying them showed a warning and nothing else. `assets/js/studio-v3/send-sms-v3.js` now enables them with the backend params `onlyDebtors`, `minInvoiceTotal`, `maxInvoiceTotal`, `tagId` (backend **SMS-FLT-01**) and loads tags from `GET /Tag/GetAllForFamily`. Date range and «نحوه آشنایی» already worked and are unchanged. Link `?v=4.2`; `assets/**` is not deployed by CI (FE-HIGH-04) — copy the JS by hand. `node --check` passes. **Not done:** browser check — each filter alone and combined, reset, paging with a filter, selection-clear confirm on filter change, empty result. The money labels still say «تومان» literally (pre-existing; should follow `IsToman`).

## [FEATURE] Dashboard — projects from appointments (2026-12-08)

- [x] **[FE-DASH-01]** The dashboard's grouped registration, attach-to-existing-project and canceled-appointment panel now have their API routes (backend **DASH-PRJ-01**); no page change was needed. **Not done:** browser check (desktop and portrait phone): both grouping modes, attach, "new project" choice, restore a canceled appointment, open each created project.

## [PERF] Photo / video / album preparation boards (2026-12-09)

- [x] **[FE-PERF-01]** See `CRITICAL_FIXES_TRACKER.md` (backend **PERF-BRD-01**). Checked in headless Edge with a stubbed API: load, sort, page size, card move, double reload, old API. **Not done:** check in a real session, including drag and checklist, and the phone move dialog.

## [FEATURE] Finance V3 — per-entity financial status (2026-12-09)

- [x] **[FE-FIN-V3-01]** `assets/js/studio-v3/studio-finance-v3.js` + `assets/css/studio-v3/studio-finance-v3.css` (as described in `finan-dev-doc/TASKLIST-ENTRY.md`): payment modal «بابت» and excess rule, invoice credits, kanban project balance, project «مالی» status, customer finance modal. Backend counterpart **FIN-V3-01** now provides every route and field the module calls (checked against the module; no frontend change was needed). **Not done:** `aspnet_compiler` check and a browser check against a local Studio.Api (payment with excess, cheque batch, payment link, invoice with credits, void, refund).

## [FEATURE] Execution team V2 (2026-12-13)

- [x] **[FE-TR-V2-01]** Backend phase 1 for the pages of commit `0221707` exists (backend **TR-V2-01**); no page or script change was needed.
  `aspnet_compiler` passes. **Not done:** browser check against the real API (project form, booking modal, status change on desktop and
  phone, BasicData / Personnel / Settings, performance report). Commission pages open empty until backend **TR-V2-02**.

## [FEATURE] Project invoices in the contract (2026-12-16)

- [x] **[FE-CTR-INV-01]** Editor change of commit `b45c7cd` (service-table mapping, invoice placement) has its backend (see `../backend/TaskList.md`); no page or script change was needed. `Constants.Version` bumped to `2026.12.16.1` because that commit changed JS/CSS without it. `aspnet_compiler` passes. **Not done:** browser check against a local Studio.Api (upload a contract with a service table, map columns, save, reopen, print PDF and Word).


## [FEATURE] Refunds on the Payments Management page (2026-12-17)

- [x] **[FE-PAY-REF-01]** `FactorPaids.aspx`: filter «نوع تراکنش» (همه / دریافت از مشتری / عودت وجه به مشتری, default «همه»; the old list showed receipts only), type column with badge and arrow, signed green/red amount, mark on voided and reversal rows, server totals (received / refunded / net) for all filtered rows, refund details and delete text, type and status in Excel, «نوع پرداخت» renamed to «روش پرداخت». Actions column widened so three buttons fit. `Constants.Version` = `2026.12.17.1`. Needs backend `Pay/GetPayments?type=` (see `../backend/TaskList.md`).
  Tested: `aspnet_compiler` passes; the real page script in headless Edge with a **stubbed API** (default, type filter, chips, paging URL, clear all, page export, delete confirm, refund dialog, old-API response shows «—»); screenshots at desktop and narrow width.
  **Not done:** browser check against a local Studio.Api with a real login; «all results» export; date and customer pickers in the browser.
  Notes: the page has no project filter, column sorting or print action, so none was added. Refunds have no payment method, so choosing one hides them.

## [FEATURE] Contract output is a Word file only (2026-12-17)

- [x] **[FE-CTR-DOCX-01]** The contract modal (`studio-contract-print.js`) has one action, «دانلود فایل Word قرارداد» (`#sctPrintDocx`); the PDF button (`#sctPrintPdf`) and the preview tab are gone, also in the template editor's preview. Empty or failed files show a Persian error. Labels on `AddEditProject.aspx`, `Settings.aspx` and `ContractTemplateEditor.aspx` updated, with a help section on editing the file and saving PDF from Word. `Constants.Version` = `2026.12.17.2`. Backend: `../backend/TaskList.md` (CTR-DOCX-01); deploy the backend first.
  - Tested: `aspnet_compiler` passes; headless Edge with a stubbed API (success, server failure, HTTP 500, empty file: one button, no new tab, server file name, Persian errors). **Not done:** real login against a deployed API. The template editor preview was also run with a stubbed API (sends `docx`, saves the server file name, no tab).

## [FEATURE] Invoice print template from an image (2026-12-17)

- [x] **[FE-INV-TPL-01]** New `InvoiceTemplateEditor.aspx` (+ `assets/js/studio-v3/invoice-template-editor-v1.js`, `assets/css/studio-v3/invoice-template-editor.css`), linked from `Settings.aspx` «قالب فاکتور»; intro, four steps and Persian help panel. Shared renderer and print button `assets/js/components/studio-invoice-template.js`, used by `ManageInvoice.aspx` and by a new print button on each invoice in `AddEditProject.aspx`: with a template it offers PDF / PNG / print, without one it opens `r.aspx` as before. `Constants.Version` = `2026.12.17.3`. Backend: `../backend/TaskList.md` (INV-TPL-01); deploy the backend first.
  - «حذف قالب» in the editor removes the template and restores the standard print (asks first). `Constants.Version` = `2026.12.17.4`. Checked in headless Edge with the stubbed API.
  - Persian help: the drawer in the editor, and one step each for ManageInvoice and AddEditProject in `mahya-page-guides.js`.
  - Output is drawn on a canvas at 300 dpi (PDF = one image per page). Extra items continue on new pages; the money fields print on the last page only. The customer's SMS link still shows the standard invoice page.
  - Tested: `aspnet_compiler` passes; headless Edge with a **stubbed API** (upload, drag fields, move, draw table, save, two-page print, PDF structure, no-template fallback, load failure).
  - **Not done:** browser check against a local Studio.Api with a real login; the print buttons inside the real ManageInvoice and AddEditProject pages; the Settings entry; a real studio design and logo; phone/touch; paper print.
- [x] **[FE-INV-TPL-02]** Persian text on the editor was mojibake: the new files had no UTF-8 BOM, so the CI compile (Windows-1252 default) misread `InvoiceTemplateEditor.aspx`. BOM added to the .aspx/.js/.css files, `charset="utf-8"` on the editor's script tags, `Constants.Version` = `2026.12.17.5`. Checked in IIS Express with `fileEncoding=windows-1252`: all 672 Persian words in the page body match the source. **Not done:** check on stage.


## [FEATURE] In-app help system — tutorials, guided tours, admin editor (planned 2026-12-19, Phase 1 inventory done)

Plan and open questions: `docs/help/HELP-INVENTORY.md`. Nothing below is started; Phase 2 waits for the owner's answers (section 7 of the inventory).

- [x] **[FE-HELP-01]** Phase 1 inventory of all 63 `.aspx` pages (`docs/help/HELP-INVENTORY.md`, `docs/help/api-authorization-map.txt`). Not done: per-button behavior descriptions (Phase 1b, done page by page with each tutorial).
- [x] **[FE-HELP-02]** `assets/js/components/studio-help.js` + `assets/css/components/studio-help.css`: drawer, tour (spotlight/tooltip/progress), "show me", search, `?help=` deep links, F1 / `?`, focus trap, Esc, localStorage completion + first-visit hint. Reuse the existing `#mahyaPageHelp` button; reads tutorials from the API (sessionStorage cache), shows an error, never invented content. UTF-8 BOM, bump `Constants.Version`. — DONE 2026-12-19: engine + CSS, wired in MasPage.Master/mahya-workspace.js; verified in Chrome with a mocked API.
- [x] **[FE-HELP-03]** Tour targets: `data-help-target` attributes on the 50 `MasPage.Master` pages (and in the JS modules of the shell pages Alert/Survey/Loyalty/Commission/CustomerBalances/CustomerProfile). `data-help` is already used by the two template editors (decision Q2). **Done 2026-12-19:** `data-help-target` added to the pages and JS modules; `tools/help/check-help-targets.js` (static, runs in deploy.yml) and `tools/help/render-check.js` (Playwright + IIS Express + mocked API) verify every tour target: 215 checked, 0 broken, 198 rendered, the rest are marked `dyn` (appear only after data loads). Script-built buttons that get their attribute from a computed name are declared with a `/* help-targets: … */` comment in the script.
- [x] **[FE-HELP-04]** `Help.aspx` Help Center (TOC by workflow, search, getting-started path). — DONE 2026-12-19: Help.aspx + help-center-v3.js (menu entry «مرکز راهنما»).
- [x] **[FE-HELP-05]** Admin page «مدیریت آموزش‌ها» (page list + status, editor, tour steps, image upload + callouts, live preview, draft/publish, version history/restore, export/import). Placement depends on Q3 (platform `Panels/Admin/` vs studio Admin menu). — DONE 2026-12-19: Panels/Admin/HelpAdmin.aspx + TenantCRM/help-admin.js/.css, nav link on all admin pages. Not yet exercised against a live API.
- [x] **[FE-HELP-06]** Tutorials in Persian for every in-scope page (seed JSON in `assets/help/`), screenshots (Playwright, needs Node), `docs/help/README-FA.md`. **Done 2026-12-19:** 59 pages authored in `tools/help/author/*.js` (built by `build-authored.js` into `assets/help/*.json` + `_seed-import.json`). Tutorials were written from the code and need an owner review. Screenshots: page captures with the mocked API are in `docs/help/screenshots` (reference only, NOT uploaded as tutorial images) - upload real annotated images through the admin editor.
- [x] **[FE-HELP-07]** Selector check script (static for markup pages, Playwright for JS-rendered pages) + optional `deploy.yml` step (needs approval). — DONE 2026-12-19 (static scan only; Playwright pass for JS-rendered pages still to do): tools/help/check-help-targets.js + deploy.yml step.
- [x] **[FE-HELP-08]** Migrate the 38 guides in `mahya-page-guides.js` (and link the 5 `Guide/*.html`) into seed content; retire the old modal once every page has a tutorial. — PARTLY: 38 guides converted to assets/help/*.json (tools/help/migrate-old-guides.js); old modal bypassed when StudioHelp loaded; mahya-page-guides.js kept until tutorials are expanded.
- [x] **[FE-HELP-09]** Deploy-ready zip + list of changed files. **Done 2026-12-19:** see the final summary / `help-system-deploy.zip`.

- [ ] **[FE-DEAD-REFUND]** Review/remove legacy refund UI (owner: unused, not to be documented in tutorials): `#stFinCustomerModal` refund section, FactorPaids «عودت وجه» display, calls to `Finance/RefundCredit`. Do not delete without a separate review.

## نقش‌های کاربری به‌جای نقش‌های اجرایی، مرحله ۱ – 2026-12-28 (انجام شد، منتظر stage)
- [x] ذخیره پروژه ردیف تیمِ فرد غیرفعال یا نقشِ بدون ستون را حفظ می‌کند. فرم این افراد را با برچسب «غیرفعال در این نقش» نشان می‌دهد و فقط ردیف‌های حذف‌شده را در `removedTeamIds` می‌فرستد.
- [x] ستون‌های تیم از `isTeamColumn` در `/Role/GetAllRoles` و افراد از `/User/GetByRole`. نقشی که برای آتلیه خاموش است فقط در تایمی که ردیف قبلی دارد ستون می‌گیرد، بدون امکان افزودن.
- [x] حذف پرسش «چه کسی انجام داد؟» و رابط نقش‌های اجرایی (`execution-team-v1.js/css`، `execution-settings-v2.js`، پنجره‌های اطلاعات پایه و پرسنل). صفحه‌های پورسانت و `PersonnelPerformance.aspx` مانده‌اند؛ لینک گزارش عملکرد برداشته شد.
- [x] `MyDesk.aspx` (بدون master؛ `my-desk-v1.js/css`) برای عکاس و فیلمبردار؛ `MasPage.Master` این دو نقش را به آن می‌فرستد.
- [x] آموزش‌ها: `personnel`، `addeditproject`، `managetenants`، `basicdata`، `personnelperformance`؛ باید در HelpAdmin وارد و منتشر شوند.
- بررسی: Playwright با داده نمونه (فرم پروژه، تنظیمات، پرسنل، اطلاعات پایه، گزارش‌ها، MyDesk). **انجام نشده:** ورود واقعی با API واقعی؛ `aspnet_compiler` را CI اجرا می‌کند. فایل‌های حذف‌شده روی سرور می‌مانند (FE-HIGH-04).

## حقوق و پورسانت پرسنل، مرحله ۱ و ۲ – 2026-12-28 (منتظر stage)
- [x] `StaffPayRates.aspx` و `StaffPay.aspx` (فقط مدیر، با امکان `staff-pay`). دکمه‌های «راهنما» همان بخش آموزش را باز می‌کنند.
- [x] فرم پروژه: «بدون دستمزد»، پنهان بودن مبلغ از طراح و تدوینگر، ماندن شناسهٔ آلبوم و نام طراح غیرفعال.
- [x] آموزش `staffpayrates` و `staffpay` (با تور و تصویر)، به‌روزرسانی `addeditproject`، `managetenants`، `personnel`. باید در HelpAdmin وارد و منتشر شوند.
- [x] حذف `CommissionRules/Calculation/Settlements.aspx` و آموزش‌هایشان. فایل‌ها روی سرور می‌مانند و باید دستی پاک شوند (FE-HIGH-04).
- بررسی: Playwright با دادهٔ نمونه (1440 و 390، روشن و تاریک، تور و پنجره‌ها). **انجام نشده:** API واقعی در مرورگر؛ `aspnet_compiler` را CI اجرا می‌کند.
- [ ] شاخه‌های پورسانت در `execution-workspace-v2.js` دیگر استفاده نمی‌شوند؛ با بازنویسی `PersonnelPerformance` حذف شوند.

## گزارش‌های مدیریتی، بازنویسی – 2026-12-30 (منتظر stage)
- [x] `ManagementReports.aspx` از نو: `management-reports-v1.js/css`. فایل‌های `studio-reports-{config,api,}-v1.js`، `studio-reports-v1.css` و `ManagementReports.aspx.cs` حذف شدند؛ روی سرور می‌مانند و باید دستی پاک شوند (FE-HIGH-04).
- [x] میان‌بر صفحه از `coreStaffPages` در `MasPage.Master` برداشته شد؛ منو از `/Permission/GetMenus` می‌آید، پس منشی بدون تیک آن را نمی‌بیند.
- [x] `Cost.aspx`: «پروژهٔ مربوط» در فرم، فهرست، کارت موبایل و اکسل. اصلاح کنار آن: واحد پول در بار اول «ریال» نشان داده می‌شد و روی رقم مبلغ می‌افتاد.
- [x] آموزش `managementreports` (کامل) و `cost`، با تصویر. باید در HelpAdmin وارد و منتشر شوند.
- گزارش پیگیری‌ها در این صفحه نیست؛ در `ManageTracking.aspx` است.
- بررسی: Playwright با API واقعی و دادهٔ نمونهٔ یک‌ساله (1440 و 390، روشن و تاریک، فهرست‌ها، بازهٔ دلخواه، اکسل، 403، دادن دسترسی به منشی، ثبت و ویرایش هزینه). `aspnet_compiler` را CI اجرا می‌کند.
