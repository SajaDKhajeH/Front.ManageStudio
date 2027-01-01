# Critical Fixes Tracker

Source: audit of `../frontend` (2026-11-15). IDs follow the `FE-*` scheme referenced by `CLAUDE.md` and `ARCHITECTURE_AND_CODE_AUDIT.md` (not present when this tracker was written, so every row below was re-verified against the code). Findings not already referenced in `CLAUDE.md` are marked **NEW**.
Update 2026-11-16: unused pages deleted by the owner — `AddEditFactor`, `AddFamilyFromHospital`, `AdminDashboard`, `Calendar_For_Photographer`, `Calendar_For_Videographer`, `OnlineAppointmentSettings`, `Permission`, `PrivateManageCheque`, `Reports`, plus `RequestStatus` (FE-HIGH-06). Rows FE-HIGH-07 and FE-LOW-02 updated; follow-ups in `TaskList.md` FE-LOW-02.
Rules: see `CLAUDE.md`. Baseline build (2026-11-15): ⚠️ `aspnet_compiler` not run in this audit (read-only), no automated tests exist.

Ordering: actively exploitable anonymous-surface issues first (server upload handler, public pages), then shared foundations (escape helper, toastr, API helper, deploy pipeline), then the page-by-page fixes built on top of them.

| Order | ID | Category | Issue Summary | Architectural Impact | Target File(s) | Status | Resolution Notes |
|---|---|---|---|---|---|---|---|
| 0 | FE-CRIT-01 (**NEW**) | Security | `Handler.ashx` is an **anonymous** upload endpoint: no auth, no extension allow-list (`Guid + Path.GetExtension(FileName)`), saves into the web-served `Files/{host}/` folder. Uploading `x.aspx` / `x.ashx` = **remote code execution** on the web server. Not referenced by any page (dead), but compiled and deployed by CI. | Violates "no anonymous server endpoints". Uploads must go through the API (`UploadController`) only. | `Handler.ashx`, `Files/` (no `web.config` blocking handlers) | Repo done 2026-11-16 · ⚠️ server steps | `Handler.ashx` deleted; `Files/web.config` (static handler only + extension deny list) added and uploaded by a dedicated `deploy.yml` step; verified in IIS Express (an `.aspx` in `Files/` executed before, 404 after; logo/fonts still served). **Owner:** delete `/Handler.ashx` and `/bin/handler.ashx.*.compiled` on the server, check `Files/**` and IIS logs for planted files (commands in `TaskList.md` FE-CRIT-01). |
| 1 | FE-CRIT-02 (**NEW**) | Security | `PayResult.aspx` renders the query params `t` and `Authority` and `res.message` into `$('#divMain').html(...)` unescaped → **reflected DOM XSS** on an anonymous page reachable by a crafted link (failure branch runs for any invalid `t`). Runs on the tenant origin, where staff tokens live in `localStorage`. | First consumer of the shared `escapeHtml` (FE-HIGH-01); rewrite with `textContent`. | `PayResult.aspx` | ✅ Done 2026-11-16 | Result DOM built with `textContent` only; 4xx envelopes handled (FE-MED-10 for this page); `alert()` replaced by an in-page message. Verified in headless Edge with a stub API: the old page ran the injected script, the new page shows the payload as text. |
| 2 | FE-CRIT-03 (**NEW**) | Security / Legal | Cracked Stimulsoft licence committed: `Stimulsoft/license.key`, `Stimulsoft/account.dat`, and `AdakStiReport.cs` copies `Files/Reports/StiCrack/license.key` at runtime. | Violates "no licence/crack files in the repo". `AdakStiReport` is dead (see FE-LOW-02). | `Stimulsoft/*`, `Files/Reports/StiCrack/`, `App_Code/AdakStiReport.cs` | Pending | Proposed: delete the files and the dead report class; purge from git history; buy a licence or drop Stimulsoft if reports are served by the API. Owner decision needed. |
| 3 | FE-HIGH-01 | Security | No shared `escapeHtml`; API data is interpolated into `.html()` / `innerHTML` / `<option>` strings across the app (~500 sinks; heaviest: `MasPage.Master` 62, `project-registration.js` 41, `DesignerProcessPhoto/Album` 27 each, `ManageProject`/`EditorProcessVideo`/`Dashboard` 24). Family titles/descriptions come from **anonymous** online booking → **stored XSS** against staff. Examples: `MasPage.Master:3207-3231` (`${item.title}` in options), `Dashboard.aspx:1430,1457`, `CustomerPanel.aspx:599,738`, `ProjectRules.aspx:176-178`, `r.aspx:236-237`. | Foundation for every page fix: one `escapeHtml` in `main.js`, then migrate sinks page by page (v3 modules already use `textContent`). | `assets/js/main.js` + all pages listed | Pending | Proposed: add `escapeHtml` to `main.js` (move the copy from `project-registration.js:223`), fix public/customer pages first, then `MasPage.Master` shared modals, then staff pages. | ✅ Done 2026-11-20 |
| 4 | FE-HIGH-02 | Security | `toastr.options` never sets `escapeHtml: true`; server messages (`res.message`, validation errors) are shown as HTML. `alert(res.message)` used on `r.aspx`. | Single global setting in `MasPage.Master`, `Login.aspx`, customer pages. | `MasPage.Master:3997`, `Login.aspx`, `Panels/Customer/*.aspx` | ✅ Done 2026-11-18 | Set `escapeHtml: true` in `MasPage.Master` (all staff pages and modules), `Login.aspx` and `CustomerLogin.aspx`, the only pages using toastr. Verified in headless Edge: markup in a toast shows as text. |
| 5 | FE-HIGH-03 (**NEW**) | Security | Unvalidated redirects on public pages: `r.aspx:233` follows `data.redirectUrl`, `r.aspx:422` follows `res.data` (payment gateway URL) without checking same-origin / known gateway hosts. | Shared `safeRedirect(url)` helper with gateway allow-list. | `r.aspx` | Resolved | ✅ 2026-11-20: shared `assets/js/safe-redirect.js` (same origin, or https on `shaparak.ir` / `zarinpal.com`); `r.aspx` short-link and payment redirects use it. |
| 6 | FE-HIGH-04 | Deploy | CI (`deploy.yml`) used to exclude `assets/**`, so JS/CSS fixes were never deployed (**fixed 2026-12-04**, `f4bcdd0`). Still open: FTP (not FTPS), `dangerous-clean-slate: false` → deleted files (e.g. `Handler.ashx`) stay on the server. `web.config` is excluded on purpose (hand-maintained). | Removed dangerous files survive on the server. | `.github/workflows/deploy.yml` | Partial | ✅ `assets/**` deployed. ✅ per-branch secrets (`main` has its own). Pending: `ftps`, explicit cleanup step for removed files. Bump `Constants.Version` with each JS change. |
| 7 | FE-HIGH-05 (**NEW**) | Security / Config | Committed `web.config` has `compilation debug="true"` and `customErrors mode="Off"` (YSOD stack traces), no security headers (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), `maxRequestLength` 1 GB. | Server is hand-maintained, so production state is unknown — needs verification. | `web.config` | Repo fixed | ✅ 2026-11-20 repo side: `debug=false`, `RemoteOnly`, security headers, 10 MB limits. ⚠️ Apply the same to the hand-maintained production `web.config` and verify headers. Full CSP / HSTS intentionally not added. |
| 8 | FE-HIGH-06 | Tech / Logic | Pages call API routes that do not exist in `Studio.Api`: `/Pay/CreateChequeBatch` (`MasPage.Master:5813`, `studio-cheque-v3.js:214`), `/Project/GetAlbums` (`DesignerProcessAlbum.aspx:704`, `designer-process-album-v3.js:202`), `/RequestTracking/GetInvoices` (`RequestStatus.aspx:588` — no controller). | Backend task first (CLAUDE.md: don't change contracts from the frontend side). | listed pages + `../backend` | ✅ Done 2026-11-16 | Full route scan: 10 unresolved → 0. `GetAlbums` added; cheque backend built (6 `Pay/*` routes, migration `AddCheques`); `RequestStatus.aspx` deleted. Details in `TaskList.md` FE-HIGH-06. |
| 9 | FE-HIGH-07 (**NEW**) | Tech | Dead Web Forms `[WebMethod]` calls (`Page.aspx/Method`, `msg.d`) — features silently broken. Remaining: `Pay.aspx` (GoToPayment/SendSMS_PayLink), `CustomerOrders` (PayOnline stub returns success without paying), `ManageInvoice.aspx/PrintInvoice|PrintFactor` (`r.aspx:271`, `MasPage.Master:5090`, `manage-invoice-v3.js:92`). `r.aspx?invoice=` link is broken; `btnShowInvoice` uses undefined `guid`/`id`. Deleted 2026-11-16: `OnlineAppointmentSettings`, `PrivateManageCheque`, `Reports`, `RequestStatus`, `AddEditFactor`. | Port each to the API or delete the page and its menu entry (`/Permission/GetMenus` + `newAdminPages`). | `Pay.aspx`, `CustomerOrders.aspx`, invoice-print callers | ✅ Done 2026-11-17 | No WebMethod calls left. Invoice print: `r.aspx?invoice={guid}` renders a printable invoice from `/Invoice/GetForPrint` (textContent only); staff `PrintFactor` opens it by Guid; `GetForPrint` gained invoice number, tax and currency fields. `Pay.aspx` and `CustomerOrders.aspx` deleted (owner decision). Verified in headless Edge with a stub API. |
| 10 | FE-MED-01 | UX / Security | `ajaxAuthCall` logs the user out on any 403 (`MasPage.Master:4086`), so a policy-protected action ends the session instead of showing "forbidden". | Central helper change; affects ~270 call sites. | `MasPage.Master:4055-4104` | ✅ Done 2026-11-17 | 403 → one «عدم دسترسی» warning with the server's reason (`getForbiddenMessage`), session kept; `ajaxCallErrorLog` doesn't toast it twice. 401 (expired / deactivated session) still logs out. Verified by running the real helpers in Node against stubbed responses. |
| 11 | FE-MED-02 (**NEW**) | Tech | `ajaxAuthCall` dereferences `login.token` without a null check (throws `TypeError` when `login` is missing), sends `"null"` body for GET, and `isFile` sets `responseType: 'blob'` which breaks JSON error envelopes. | Central helper. | `MasPage.Master:4055` | ✅ Done 2026-11-18 | Missing/corrupt login → logout (no `TypeError`); no body / content type when `data` is null; file requests parse Blob error bodies and never pass a failure envelope to the save-file callback; wrappers return the Promise; `Tenant/ExportData` shows the server's reason. Verified with real jQuery in headless Edge. |
| 12 | FE-MED-03 (**NEW**) | Security / Privacy | `console.log` of raw errors and personal data in committed code: `Login.aspx:311` (`err.responseText`), `CustomerLogin.aspx:430`, `CustomerPanel.aspx:819` (customer data). | — | listed files | ✅ Done 2026-11-18 | Removed the listed calls, plus the `MasPage.Master` `ajaxCallErrorLog` `responseText` log, a schedule debug log, and the `Dashboard.aspx` dump of appointments and families. |
| 13 | FE-MED-04 (**NEW**) | Tech / Perf | `SpecialStudio.StudioName` / `Enamad` call the API synchronously (`GetRawSync` → `.GetAwaiter().GetResult()`, 15 s timeout) during page render; failures are swallowed by empty `catch`, and failures are not cached → every render retries while the API is down (thread-pool starvation). `Origin` is built from the client `Host` header. | Server helper pattern used by every page header. | `App_Code/SpecialStudio.cs`, `App_Code/MyHttpClient.cs` | Resolved | ✅ 2026-11-20: 2 min negative cache (was: failures cached 30 min / not cached), 5 s per-call timeout + logging, `AllowedHosts` allow-list. ⚠️ Add `AllowedHosts` to the production `web.config`. |
| 14 | FE-MED-09 | Security | Stored `{data, expire}` expiry is never enforced (`getLocalStorage` ignores `expire`); tokens in `localStorage` are exposed to any XSS (FE-HIGH-01). Staff page guard uses `isJwtExpired` (good) but `r.aspx`/customer pages keep their own copies. | One shared storage helper; long-term: HttpOnly cookie (backend change). | `MasPage.Master:4195`, `Login.aspx`, `r.aspx`, `Panels/Customer/*` | Resolved | ✅ 2026-11-20: shared `assets/js/studio-storage.js` honours `expire` + JWT `exp` for the auth keys; per-page copies removed. HttpOnly-cookie migration stays deferred (backend change). |
| 15 | FE-MED-10 | Tech | `PayResult.aspx` and `r.aspx` use raw `$.ajax` and assume HTTP 200 envelopes; with backend `MapFailuresToHttpStatusCodes=true` they fall into the generic `error` branch (PayResult shows only "error loading payment info"). | Blocks enabling the backend flag. | `PayResult.aspx`, `r.aspx` | Resolved (code) | ✅ 2026-11-20: shared `assets/js/public-api.js` (`sendRequest` routes 4xx envelopes to success; safe messages) used by `r.aspx` + `ProjectRules.aspx`; all other raw callers audited. Browser-verify login / short link / payment result / rules acceptance with the flag on before enabling it in production. |
| 16 | FE-LOW-01 | Arch | Duplicated helpers: `getLocalStorage`/`ajax` copies in `Login.aspx`, `r.aspx`, customer pages; `escapeHtml` only in `project-registration.js`; `MasPage.Master` is 5,864 lines with inline modules (cheque v3 duplicated in `studio-cheque-v3.js`). | One shared helper set in `main.js` / a v3 module. | `MasPage.Master`, `main.js`, pages | Pending | Incremental, after FE-HIGH-01. |
| 17 | FE-LOW-02 | Arch | Dead code/assets: Metronic demo under `assets/custom/**`, `assets/new/*`, `AdakStiReport.cs`, empty/commented code-behinds (deleted 2026-11-20; 3 trivial ones remain), `CustomerOrders.aspx.cs` legacy code. | Reduces attack surface and confusion. | listed | Partial | ✅ 2026-11-20: Photographer landing page → `Dashboard.aspx`; dead `GoToAddEditFactor` refs removed; backend migration `HideDeletedFrontendPages` hides menu rows 12/20. Still open: Metronic demo assets, `AdakStiReport.cs`, server-side file deletion. | 10 unused pages deleted 2026-11-16. Open: `Login.aspx:351` sends `Photographer` to the deleted `AddFamilyFromHospital.aspx` (404); backend `PageSeed.cs` still seeds `AdminDashboard.aspx` / `Reports.aspx` menu entries; dead `GoToAddEditFactor` references; delete the pages from the server by hand (FE-HIGH-04); demo assets / `AdakStiReport.cs` / commented code-behinds. |

## Deferred (non-critical, tracked for later)
FE-LOW-01, FE-LOW-02; moving tokens from `localStorage` to HttpOnly cookies (needs backend auth change); full CSP (blocked by inline scripts/handlers — ~90 inline `onclick="…${…}"` handlers in `project-registration.js` 23, `ManageProject` 13, `BasicData` 12, `Dashboard` 6, …; numeric-id cases are low risk but block CSP).

## Owner decisions (2026-11-15)
- Decided: `OnlineAppointmentSettings`, `PrivateManageCheque`, `Reports`, `RequestStatus` deleted (2026-11-16); `Pay.aspx`, `CustomerOrders.aspx` deleted (2026-11-17) — FE-HIGH-07 closed.
- Pending: landing page for the `Photographer` role (its old page `AddFamilyFromHospital.aspx` was deleted).
- Pending: Stimulsoft — licence purchase or removal (FE-CRIT-03).
- `assets/**` is deployed by CI since 2026-12-04. Pending: the rest of FE-HIGH-04 and verifying the hand-maintained production `web.config` (FE-HIGH-05).

## New critical findings (2026-11-15, audit session)
| ID | Category | Issue | Status | Resolution Notes |
|---|---|---|---|---|
| FE-CRIT-01 | Security | Anonymous `Handler.ashx` accepts any file type into a web-served folder → RCE. | ⚠️ **Server steps pending** | Repo fixed 2026-11-16 (see Order 0). Delete the file **on the server** too (CI won't remove it). Inspect `Files/**` for planted scripts. |
| FE-CRIT-02 | Security | Reflected XSS in `PayResult.aspx` via `t` / `Authority` query params. | ✅ Done 2026-11-16 | See Order 1. |
| FE-CRIT-03 | Legal / Security | Cracked Stimulsoft licence files in the repo and copied at runtime. | ⚠️ **Owner decision** | See Order 2. |
| FE-HIGH-03 | Security | Unchecked redirects on `r.aspx`. | ✅ Resolved 2026-11-20 | See Order 5. |
| FE-HIGH-05 | Config | `debug="true"`, `customErrors Off`, no security headers in committed `web.config`. | ✅ Repo fixed 2026-11-20 · ⚠️ **Verify server** | See Order 7. |
| FE-HIGH-07 | Tech | 20+ dead `Page.aspx/Method` calls; invoice print link on `r.aspx` broken; `CustomerOrders.PayOnline` fakes success. | ✅ Done 2026-11-17 | Invoice print rebuilt on `r.aspx`; remaining dead pages deleted; see Order 9. |

## Testing
No automated tests. Verification for each fix: `aspnet_compiler -p . -v / ..\frontend-publish` for server-side changes, `node --check` on edited scripts, and manual browser checks against a local `Studio.Api` with a tenant origin from `base.Tenant`. XSS fixes: test with a family title such as `<img src=x onerror=alert(1)>` created via anonymous online booking.

## Backend compatibility (`../backend`)
- FE-HIGH-06 (done): `/Project/GetAlbums` and the cheque API (`/Pay/CreateChequeBatch`, `GetCheques`, `UpdateCheque`, `ChangeChequeStatus`, `DeleteCheque`, `GetChequeHistory`; migration `AddCheques`) implemented; `/RequestTracking/GetInvoices` removed with `RequestStatus.aspx`.
- ✅ Done 2026-11-20 (backend migration `HideDeletedFrontendPages`): deleted pages appeared in the backend menu seed (`Seed/PageSeed.cs`: `AdminDashboard.aspx`, `Reports.aspx`) — hide them with a backend migration (FE-LOW-02).
- FE-MED-10 (code) and FE-MED-01 are both done (2026-11-20); the backend can enable `ApiResponses:MapFailuresToHttpStatusCodes=true` after a browser pass over login, short link, payment result and rules acceptance.
- FE-HIGH-07 (done): invoice print uses the existing anonymous `/Invoice/GetForPrint` (DTO extended additively with invoice number, tax and `currencyTitle`); no other port was needed.
- Moving tokens to HttpOnly cookies (Deferred) needs backend auth + CORS-credentials changes.

---

## Audit Reconciliation — `FE-*` IDs referenced in `CLAUDE.md` + new findings (3 Critical / 7 High / 6 Medium / 2 Low)

Status per item. "Done" = fixed in code and verified by `aspnet_compiler` + browser check.

| Audit ID | Title | Status | Where / How |
|---|---|---|---|
| FE-CRIT-01 | Anonymous upload handler → RCE | **Repo done · server pending** | `Handler.ashx` deleted, `Files/web.config` + deploy step; server deletion by owner |
| FE-CRIT-02 | Reflected XSS on `PayResult.aspx` | **Done** | `textContent` rendering + 4xx envelope handling |
| FE-CRIT-03 | Cracked Stimulsoft licence | **Pending** | Owner decision |
| FE-HIGH-01 | No shared escape helper / stored XSS | **Pending** | `main.js` `escapeHtml` + page migration |
| FE-HIGH-02 | toastr renders HTML | **Done** | `escapeHtml: true` in `MasPage.Master`, `Login.aspx`, `CustomerLogin.aspx` |
| FE-HIGH-03 | Open redirects on `r.aspx` | **Resolved 2026-11-20** | Allow-list helper |
| FE-HIGH-04 | FTP deploy: no FTPS, deleted files stay (`assets/**` fixed 2026-12-04) | **Partial** | `deploy.yml` |
| FE-HIGH-05 | Debug / customErrors / headers | **Repo fixed 2026-11-20** | `web.config` done; server check pending |
| FE-HIGH-06 | Calls to non-existent API routes | **Done** | `GetAlbums`, cheque backend, `RequestStatus.aspx` deleted |
| FE-HIGH-07 | Dead WebMethod calls | **Done** | Invoice print on `r.aspx` via `/Invoice/GetForPrint`; dead pages deleted |
| FE-MED-01 | 403 logs out | **Done** | `ajaxAuthCall` + `getForbiddenMessage` |
| FE-MED-02 | `ajaxAuthCall` null token / GET body / blob errors | **Done** | `ajaxAuthCall` + `readBlobAsJson` |
| FE-MED-03 | `console.log` of personal data | **Done** | Calls removed |
| FE-MED-04 | Sync-over-async API calls in page render | **Resolved 2026-11-20** | `SpecialStudio` / `MyHttpClient`; add `AllowedHosts` on the server |
| FE-MED-09 | Storage expiry not enforced | **Resolved 2026-11-20** | Shared storage helper (`studio-storage.js`) |
| FE-MED-10 | Public pages assume HTTP 200 | **Resolved (code) 2026-11-20** | `public-api.js`; browser check pending |
| FE-LOW-01 | Duplicated helpers | **Pending** | Deferred |
| FE-LOW-02 | Dead demo assets / code | **Partial** | 10 pages deleted; follow-ups in `TaskList.md` |

---

## Final Summary Report

### Fixed (7 of 18)
- **Critical (1):** FE-CRIT-02 (2026-11-16).
- **High (3):** FE-HIGH-02 (2026-11-18), FE-HIGH-06 (2026-11-16), FE-HIGH-07 (2026-11-17).
- **Medium (3):** FE-MED-01 (2026-11-17), FE-MED-02 (2026-11-18), FE-MED-03 (2026-11-18).

### Partially done (3 of 18)
- FE-CRIT-01 (repo fixed 2026-11-16; server deletion pending), FE-MED-10 (code done 2026-11-20; browser check before enabling the backend flag), FE-LOW-02 (12 unused pages deleted; follow-ups done 2026-11-20, demo assets / server cleanup open).

### Pending (5 of 18 — FE-HIGH-03, FE-MED-04, FE-MED-09 done 2026-11-20)
- **Critical (1):** FE-CRIT-03
- **High (3):** FE-HIGH-01 (resolved in `TaskList.md` 2026-11-20 — row here is stale), FE-HIGH-04, FE-HIGH-05 (repo fixed; production `web.config` pending)
- **Low (1):** FE-LOW-01 (deferred)

### Still required from the owner before deploying
Delete `/Handler.ashx` and `/bin/handler.ashx.*.compiled` from the production server now and check `Files/**` and the IIS logs for planted files (FE-CRIT-01); decide on Stimulsoft (FE-CRIT-03); verify the production `web.config` (FE-HIGH-05); keep backend `MapFailuresToHttpStatusCodes=false` until FE-MED-10 is done; delete the 12 removed pages (incl. `Pay.aspx`, `Panels/Customer/CustomerOrders.aspx`) from the production server by hand (CI keeps deleted files); pick a landing page for `Photographer` (FE-LOW-02); apply backend migration `AddCheques` (FE-HIGH-06).

Verification (2026-11-16): `aspnet_compiler` exit 0 after the page deletion; backend build 0 errors, 330/330 unit tests (FE-HIGH-06).


## Release notes feature (2026-12-07)
`ReleaseNotes.aspx` (all staff, header icon), `Panels/Admin/ReleaseNotesAdmin.aspx` (items are written there by hand since 2026-12-08; no CI job) and tenant create/edit in `Panels/Admin/` (platform accounts, `Login.aspx?admin=1`). `aspnet_compiler` clean; layouts checked with stubbed data. Pending: browser check in a real session (incl. the header icon on a phone). Deploy the backend first.

## ManageProject.aspx performance (2026-12-08)
Board columns load in parallel (were one after another); the list view pages on the server (`skip`/`take`, needs the backend change of
the same date) instead of downloading up to 500 projects per status.
Date filters got their Jalali picker; the «بدون مسئول» filter is now sent to the API (`missingAssignment`).

## Settings.aspx new options wired (2026-12-08)
Appointment modal reads booking methods / minimum photo count visibility from `/Setting/FormDefaults` only (the fallback to
the admin-only `/Setting/StudioSettings` showed non-admins an access warning on each open). Project times hide the sections
switched off in Settings (display only, data is kept). Needs the backend change of the same date. Not yet checked in a browser.

## Preparation boards performance (2026-12-09)
`DesignerProcessPhoto`, `DesignerProcessAlbum`, `EditorProcessVideo`: filters and steps load in parallel; each column receives only
the cards it shows (`assets/js/studio-v3/process-board-paging.js`, needs the backend change of the same date, works without it as
before). Also fixed: a page-local `escapeHtml` threw on numeric ids, leaving the creator / retoucher / editor filters empty; double
"apply filter" could duplicate cards; search text is now URL-encoded.

## Customer profile, phase 1 (2026-12-13)
`CustomerProfile.aspx` wired up; the customer name links to it in the family, project, invoice and tracking lists when the API sends
`canViewCustomerProfile` (needs the backend of the same date; without it the lists look as before). "Edit customer" on the profile
reuses the master family form (`studio-v3/customer-profile-actions.js`, event `studio:family:saved`). Phase 2: booking, refund,
follow-up and SMS buttons, links on the other pages.

## Staff password rules (2026-12-14, SEC-A08)
The change-password dialog (`MasPage.Master`) asks for the current password and sends `currentPassword` (an older API ignores it). `Personnel.aspx` allows up to 64 characters (was 10); tenant staff passwords need at least 8. After deploying, turn on `Authentication:Passwords:RequireCurrentPassword` on the API. Verified: `aspnet_compiler` only, not exercised in a browser.

## Login captcha (2026-12-14, AUTH 0-3)
`Login.aspx` shows a captcha when the API answers `captchaRequired` and sends `captchaId` / `captchaCode` (an older API never asks). `LoginAuditLogs` knows the `Throttled` outcome. After deploying, set `Authentication:LoginThrottle:Enforce=true` on the API. Verified: `aspnet_compiler` and a script syntax check, not exercised in a browser.

## Staff sessions (2026-12-14, AUTH 1)
`assets/js/studio-v3/auth-session-v3.js` (`StudioAuth`): stores the session, refreshes before expiry and once on a 401, one refresh
across tabs (`navigator.locks`; without it the API's 30 s grace), only while someone is using the browser, sign-out on the server.
`ajaxAuthCall` and the two designer upload pages go through it; `studio-storage.js` keeps a `login` entry that has a refresh token.
`Login.aspx`: "remember me" (shown only when `Session/Options` says sessions are on) and role choice with the login ticket. With an
older API, or the flag off, the token is used as before. FE-HIGH-01 still matters: an XSS can read the refresh token.
Verified: `aspnet_compiler`, and the two JS files run in Node against a local API. **Not tested in a browser.**

## Two-factor sign-in (2026-12-14, AUTH 2)
Inert until the backend flag `Authentication:TwoFactor:Enabled` is on. Optional for Admins too since 2026-12-27: the sign-in reminder,
the forced setup and the enrolment card show only where the backend sets `Authentication:TwoFactor:MandatoryForAdmin`. `Login.aspx` code step and forced setup
(`auth-two-factor-v3.js`), «امنیت حساب» card on `PersonnelProfile.aspx` (`account-security-v3.js`), Admin reset on
`Personnel.aspx`, platform reset in tenant management. `PersonnelProfile.aspx` got a UTF-8 BOM (its Persian markup was
read with the system code page). Checked in headless Edge against a local API; not checked with a real authenticator app.
Seen while testing, not from this change: `custom/authentication/sign-in/general.js` throws on `Login.aspx` (no such form).

## Password recovery and forced change (2026-12-15, AUTH 3)
`Login.aspx`: a three-step recovery (code countdown, live rules) when `Session/Options` says `passwordRecovery`, and a new-password
step when `Login` answers `passwordChangeRequired` (`assets/js/studio-v3/auth-password-v3.js`). With an older API or the backend
flag off, recovery and sign-in behave as before. `LoginAuditLogs.aspx` names the new outcome. `Constants.Version` 2026.12.15.1.
Verified: `aspnet_compiler`, headless Edge at 1440px and 390px against a local API.

## Account UI (2026-12-15, AUTH 4)
On only while `Session/Options` says `accountUi`; with an older API or the backend flag off, pages behave as before.
- `Login.aspx`: inline errors, Caps Lock hint, role cards inside the card, no fixed 2 s delay.
- Account menu: role switch (`account-ui-v3.js`; role landing pages now in `auth-landing-v3.js`).
- Session: warning five minutes before the end; an ended session opens `Login.aspx?reauth=1` over the page instead of
  leaving it. A refusal well before the expected end (signed out elsewhere, deactivated) still leaves the page; a role or
  account change in another tab blocks the page until reload. **The server's `web.config` must allow same-origin framing** (the committed one does); otherwise only the
  "new tab" link in that dialog works.
- `PersonnelProfile.aspx`: «امنیت حساب» tab with password, 2FA, devices and recent sign-ins (`account-center-v3.js`).
- Not behind the flag: `lang="fa"`, removal of the Metronic metadata and of the failing `general.js` on `Login.aspx`.
- `Constants.Version` 2026.12.15.2. Verified: `aspnet_compiler`, headless Edge at 390px and 1440px, flag on and off.
  Not checked: Caps Lock by hand, two-factor and captcha inside the sign-in-again frame.

## Security events in the login report (2026-12-15, AUTH 5)
`LoginAuditLogs.aspx` gets a «نوع رویداد» filter (sign-ins by default, all, security events, one event), Persian event names and
the acting person's name. The filter shows only when `LoginAudit/Summary` says `securityEventsAvailable` (flag on, new API), so
either deploy order works. `Constants.Version` 2026.12.15.3. Verified: `aspnet_compiler`, headless Edge at 1440px and 390px
with the flag on and off. At 390px the page is 9px wider than the screen because of the shared off-canvas menu, not this page.

## Support impersonation (2026-12-17, `../IMPERSONATION_PLAN.md`)
- ManageTenants «ورود به‌جای کاربر», `Login.aspx` (`#impersonate=`, platform authenticator code), warning bar
  `assets/js/studio-v3/impersonation-v3.js`; `Constants.Version` 2026.12.17.9.
- Needs the backend of the same change (`Tenant/StartImpersonation`, `Session/ExchangeImpersonation`, `Session/EndImpersonation`).

## Customer error reports, phase 1 (2026-12-17, `../ERROR_REPORTING_PLAN.md`)
- Header button «گزارش خطا» and form (`assets/js/studio-v3/support-ticket-v3.js`), recent-error buffer
  (`error-capture-v3.js`, fed by a `studio:api-error` event from `ajaxAuthCall`), platform page `Panels/Admin/SupportTickets.aspx`.
  `Constants.Version` 2026.12.17.10.
- Deliberate deviation: the form posts through `StudioAuth.ajax`, not `ajaxAuthCall`, which JSON-encodes bodies and cannot send
  `FormData`.
- Deploy the backend first; the button stays hidden until `SupportTicket/Config` says the feature is on.

## Customer error reports, phase 2 (2026-12-17, `../ERROR_REPORTING_PLAN.md`)
- `MyReports.aspx` (+ `my-reports-v3.js/.css`), profile-menu link and unread badge; conversation and internal notes on
  `Panels/Admin/SupportTickets.aspx`; «گزارش این خطا» toast for network failures, 5xx and this site's script errors, at most once a
  minute (`support-ticket-v3.js`, `window.StudioSupport`). `studio:api-error` now carries `aborted`. `Constants.Version` 2026.12.17.11.
- Needs the backend of the same change: deploy it first.

## Requests of the studio's own website (2026-12-24, backend `POST api/site/leads`)
- `Follow.aspx` put customer title, type, names and the last follow-up text into the grid as HTML. They now go through `escapeHtml`
  (leftover of FE-HIGH-01), because the text can come from an anonymous website visitor; line breaks of the text show. Checked in
  headless Chromium with a script payload. No other page needed a change: «پیگیری‌های من» and `ManageTracking.aspx` already escape.

## Products of a reopened group in the invoice dialog (2026-12-28)
- `MasPage.Master` `toggleChildButtons`: closing a product group and opening it again left buttons that did nothing, so a customer could not
  get past four invoice items. The page cached the button elements, and jQuery's `empty()` removes their click handlers. It now caches the
  products and builds the buttons each time. Checked in headless Chromium with a stubbed API (old code stays at 4 items, new code passes).

## Amounts of the project edit page after an invoice change (2026-12-26)
- `project-registration.js`: saving or deleting an invoice or payment reloaded only its own list, so «مانده بدهکاری» and the finance
  summary kept the old numbers. All of them now go through `refreshFinancialsAsync`. «مانده بدهکاری» also no longer depends on which
  of the two parallel lists arrives first. Checked in headless Chromium with a stubbed API (old code fails, new code passes).

## Quick-add («ثبت سریع») beside lists fed by Basic Data (2026-12-28)
- `assets/js/studio-v3/quick-add-v1.js`: `<select data-quick-add="TYPE">` gets the button (types: `TYPES` in the file). Markup built later
  needs `StudioQuickAdd.decorate(root)`. Every save raises `studio:quick-add` on `document`; a page that caches a list listens to it.
  Entry forms only, never filters or reports. The button follows the Basic Data menu entry; the API refuses the write (403) on its own.
- Left out on purpose: photo, film and album steps, project status, message texts (they need the full Basic Data form).
- `AddEditProject.aspx`: the label «تعداد کلیپ» of the clip type list is now «نوع کلیپ».
- Checked in headless Chromium with a stubbed API at 1440px and 390px. Not checked: a real API, stage.

## Greeting SMS: wedding anniversary and "days before" (2026-12-28)
- `BasicData.aspx`, message texts: the days box follows `maxSendDaysToEvent` of `NotificationTemplate/Get` (limit, label, hint, check before
  saving). An older backend does not send the field, so the box then behaves as before. Backend: "Greeting SMS" in its tracker; deploy it first.
- Checked in headless Chromium with a stubbed API at 1440px and 390px. Not checked: a real API, stage.

## Group name beside a customer tag (2026-12-28)
- `tagWithGroup(title, groupTitle)` in `main.js` writes «شغل آقا: مهندس» wherever a tag is shown outside its group: SMS filter, customer
  balances (filter and rows), customer profile, tracking modal, family selector. Without `groupTitle` (old API) only the title is shown.
- `MasPage.Master` now loads `main.js` with `?v=`; before, browsers could keep an old copy after a release.
- Checked in headless Chromium with a stubbed API at 1440px and 390px. Not checked: a real API, stage.
- `studio-theme.css`: in dark mode a selected tag in the customer and project forms was white on white; fixed.

## FAQ in the panel and questions to support (2026-12-29)
- Header button «سوالی دارید؟» (also on phones) opens the drawer with the questions of this page, everyday-language search, the tutorial, and «از پشتیبانی بپرسید». Needs the backend change of the same date (`FaqController`, migration `Faq`): deploy the backend first. Until then the drawer shows a retry message above the tutorial.
- The ask button is shown only where `GET /SupportTicket/...` says support is enabled. A question is a support ticket of kind Question (`Q-n`) and its answer arrives in `MyReports.aspx`.
- `Panels/Admin/FaqAdmin.aspx`: users' questions (answer, or polish and add to the FAQ), questions, categories. Link in all platform admin pages.
- Tutorials changed: `help`, `myreports`, `supporttickets`, `loyaltyguide`, new `faqadmin`; import `assets/help/_seed-import.json` in `HelpAdmin.aspx` after deploy.
- Not done: the automatic suggestion for a user who wanders between pages (stage two). Found: `openHolidaysModal()` of the dashboard has no button that calls it.

## Times of a project on the preparation boards (2026-12-29)
- `DesignerProcessPhoto`, `DesignerProcessAlbum`, `EditorProcessVideo`: the card shows how many times the project has and how many are done; one
  button opens a block per time with its own details and «انجام شد» / «برگرداندن». Shared module `studio-v3/process-times-v1.js` (`ProcessTimes.use(kind)`)
  and `process-times-v1.css`. The old per-page readers of `Project/GetPhotos|GetVideos|GetAlbums` on these cards are gone.
- The delivery date and «تحویل گذشته» come from the API now (`deliveryDate`, `onlyOverdue`, `sortBy=nearDeadline`); the "not in the API" notes are removed.
- Needs the backend change of the same date: **deploy the backend first**. An older backend answers without `timeCount`, so the summary stays hidden and the button shows an error with «تلاش دوباره».
- Tutorials changed: `designerprocessphoto`, `designerprocessalbum`, `editorprocessvideo`, `staffpayrates`; import them in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium with a stubbed API (`tools/help/shots/boards.js`) at 1440px and 390px, light and dark. Not checked: a real API, stage.

## Customer panel, stage one: appointments, projects, finance (2026-12-29)
- `Panels/Customer/CustomerPanel.aspx` was rebuilt on `GET /CustomerPanel/Overview`: balance and online payment, upcoming and earlier appointments, projects, invoices and
  payments. The photo section shows only when a project has photos. `?demo=1` shows sample data without the API.
- New short address `/panel` (`panel.aspx`), used by the SMS keyword «لینک پنل مشتری» of `BasicData.aspx`; links to the panel in `r.aspx` and `PayResult.aspx`.
- Studio name and logo on the sign-in page and the panel (`customer-brand.js`). Logout revokes the sign-in on the server.
- Needs the backend change of the same date: **deploy the backend first**.
- Tutorial changed: `customerpanel`; import it in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium at 1440px and 390px, and against a real API and SQL Server. Not checked: stage, a real gateway.

## Customer panel, stage two: project photos (2026-12-29)
- `ManageTenants.aspx`: «آپلود عکس پروژه» in the features of a studio, with «فضای عکس» (`tenant-storage.js`): FTP host, space, size per photo, tested before it is saved.
- `AddEditProject.aspx`: «عکس‌های پروژه برای تأیید مشتری» (`studio-v3/project-photos-v1.js`, `.css`). The browser makes a light JPEG and a thumbnail; the original is not sent. Shown only when the
  studio has the feature (or already has photos).
- `CustomerPanel.aspx`: gallery with a large view, approval, change request with the customer's own words. Images are fetched with the token, never by address.
- SweetAlert2 on the master is version 7: `type` and `answer.value`, not `icon` and `isConfirmed`. `removePhotoFile` in
  `project-registration.js` tests `isConfirmed` and so never goes on (found here, not changed). `voidPayment` had the same fault; it had no
  button any more and was removed on 2026-12-29 (payments are only refunded or deleted).
- Needs the backend change of the same date: **deploy the backend first**.
- Tutorials changed: `customerpanel`, `addeditproject`, `managetenants`; import them in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium at 1440px and 390px (staff also dark) against a real API, SQL Server and a local FTPS server. Not checked: stage, a real phone.

## Album details on the album board cards (2026-12-29)
- `DesignerProcessAlbum.aspx`: each card shows the album of every time (type, size, sheets, extra sheets, designer, note) without opening «تایم‌ها و آلبوم‌ها» (`designer-process-album-v3.js` `albumDetails`, classes `al-*`).
- Reads the new `albums` of `ProjectWorker/GetAllProjectsWithDetailForAlbumDesigner`; without it (older API) the block stays hidden. Deploy the backend first.
- Tutorial changed: `designerprocessalbum`; import it in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium with a stubbed API at 1440px and 390px, light and dark. Not checked: stage.

## Preparation work that goes back to an earlier step (2026-12-29)
Asked by the owner, for the three preparation boards (photo, album, film) only: the project list and the project form move a project back without a question.
Backend part: `../backend/CRITICAL_FIXES_TRACKER.md`, same title; deploy the backend first.
- `studio-v3/project-returns-v1.js` (`window.ProjectReturns`, loaded by the master) is the only place for this: the question before a move back (`askIfBack`), the mark on
  the cards (`paint`), the history and the header button `#projectReturnsBtn`.
- Admin and Secretary write the reason and say whether it is a correction; a designer or editor writes only the reason. The API applies the same rule.
- The boards send `return` with `ProjectWorker/Change*Step` when the move goes back; `null` from `askIfBack` = the person cancelled.
- The header button is hidden while nothing waits. On phones the bug button gives its place to it (it is in the user menu there).
- Checked in a browser against a local API with real data: the three boards as secretary, admin, designer and editor, two of them also at 390px; the project list moves back without a question. Not checked: stage.

## Cards of the preparation boards by time (2026-12-29)
Asked by the owner: the customer's name once at the top, below it only the times that have the work of that board, each with its own details, nothing crowded.
- The card of the three boards is now one piece of code: `ProcessTimes.card` in `studio-v3/process-times-v1.js` with `process-times-v1.css`. The `dp3-card-*`, `ev3-card-*`, `*-kv` and `al-*` rules are gone.
- 2026-12-30, asked by the owner: the designer's or editor's name stands in the header of each time, under the date, for Admin and Secretary; «بدون طراح» / «بدون تدوینگر» in the warning colour for everybody. Inside, only films of one time with different editors still name their own.
- A time is closed at first and shows only its place, date and hour (owner's decision); its button opens the details. What was opened stays open while the page is open.
- Order: code and tags (late, urgent), customer, project types, the return/correction mark, the times, then the registration line and «یادداشت و لاگ» (the page's `logsModal`).
- Photo codes, notes and the less used numbers (`جزئیات بیشتر`) open in place with a button; what a person opened stays open when the card is drawn again.
- The designer's or editor's name is written for Admin and Secretary only; for the others only «تعیین نشده» is written.
- Removed from the photo card: the read-only dialog «توضیحات طراح» (`photoV3NotesModal`); the same notes are in «یادداشت و لاگ». «توضیحات طراح» on the card is now the note of that time.
- 2026-12-30, asked by the owner: «توضیحات طراح» belongs to each time (the note of the project form). It is always a line inside the time on the photo board, opened with a button like the photo codes, «ثبت نشده» when empty.
- Reads the new `times`, `otherTimes` and `types` of the board lists: **deploy the backend first**. With an older backend the times part stays hidden.
- Tutorials changed: `designerprocessphoto`, `designerprocessalbum`, `editorprocessvideo`; import them in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium with a stubbed API at 1440px and 390px, light and dark, as office and as designer/editor: mark, undo, a refused mark, notes, corrections. Not checked: stage.

## Customer SMS of a preparation step (2026-12-30)
- `BasicData.aspx`, lists of the photo, film and album steps: the envelope button opens the window of `studio-v3/step-sms-v1.js` (`step-sms-v1.css`): when the SMS goes, on/off, text with a preview, recipients,
  repeat. The first step (`row.isFirstStep`) has no button. The old `#kt_modal_message` stays for the other types.
- Needs `NotificationTemplate/GetStepSms|SaveStepSms`: **deploy the backend first** (it switches every step SMS off once).
- Tutorial changed: `basicdata`; import it in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium against the real API at 1440px and 390px, light and dark. Not checked: stage.

## One tick per step on the preparation boards (2026-12-30)
- `Personnel.aspx`, access window: the columns «جابجایی به ستون جلوتر / عقب‌تر» are gone; «مشاهده» of a step is the only tick (owner's decision). The tab «وضعیت پروژه» is gone too, because the API never read its ticks.
- The three boards and `mahya-kanban-mobile.js` no longer check a move right of their own: every column a person sees can be moved from; the API decides.
- **Deploy the backend first** (rule: `StepAccess`). Tutorial changed: `personnel`; import it in `HelpAdmin.aspx` after deploy.

## Alert Center for every studio (2026-12-30)
- `alert-config.js` is `live` by default; no `web.config` edit is needed (`AlertCenterMode` = `disabled`/`demo` still overrides). The center itself is off until the studio's manager presses «روشن کردن».
- Off: the page says so and shows the ready-made rules; the header icon stays for the manager only, the dashboard panel is hidden and nothing is polled.
- Two rules wait for a choice (project type, "ready" step) and open their form instead of switching on. Designers and editors see «هشدارهای فعال» and «تاریخچه» of their own work.
- **Deploy the backend first.** Tutorials changed: `alertcenter`, `alertsettings` (import them in `HelpAdmin.aspx` after deploy) and `Guide/AlertGuide.html`.
- Checked in headless Chromium against the real API and worker as admin, secretary, designer and editor, 1440px and 390px, light and dark. Not checked: stage.

## Money unit of a studio in the customer management (2026-12-31)
- `Panels/Admin/NewTenant.aspx`, new and edit: «واحد پول سامانه» (toman or rial). Saving a changed unit asks for confirmation and changes no number. Owner's decision: no such setting in the studio's own panel.
- «تبدیل مبلغ‌های ثبت‌شده» (`TenantCRM/tenant-money.js`, edit only): lists what was recorded in the old unit with counts, then converts all of it at once; the rules are the API's.
- Browser: the API signs the staff out on both actions. `Login.aspx` drops `localStorage.setting`; `AppConfig` reads `/Setting/MoneyUnit` and keeps `unitVersion`; a project draft of another version is discarded; a tab left open asks to be reloaded (`account-ui-v3.js`).
- **Deploy the backend first**: without `/Setting/MoneyUnit` the staff pages do not get their settings. Tutorial changed: `newtenant`; import it in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium with a stubbed API: the window at 1440px and 390px (list, refusal, done), and on the real master page + `AddEditProject.aspx` the kept, then discarded draft, the reload notice of an open tab and the cleared setting at sign-in. Not checked: stage.

## Flows: what happens by itself (2026-12-31)
- New page `Flows.aspx` («روندها», `studio-v3/flows-v1.js`, `flows-v1.css`), menu group «مدیریت سامانه»; the entry comes from `/Permission/GetMenus` (page 50). Tabs: the studio's flows with ready samples, and the history of every run with the reason of what could not be done.
- The step SMS moved there: `step-sms-v1.js/css` are deleted and the envelope button of a step in `BasicData.aspx` opens `Flows.aspx?step=<id>` (its flow, or a new one filled in). CI leaves the two old files on the server; they are not loaded any more.
- **Deploy the backend first, this right after it**: the old window calls endpoints that are gone.
- Tutorials: new `flows` with pictures; changed `basicdata`, `alertcenter`, `queuesms`, `manageproject`. Import `assets/help/_seed-import.json` in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium against the real API and worker, 1440px and 390px, light and dark. `aspnet_compiler` runs in CI only. Not checked: stage, a real SMS.

## Calendar window of a hall (2027-01-01)
- Backend fix: `Dashboard/DayCounts` marks a day closed only for the hall it was asked about (see the backend tracker).
- `hall-calendar.js`: a late answer of the previous hall or month no longer lands in the open calendar (it could be saved there); saving is off until the month has been read, so a failed read cannot be overwritten by the default plan; the staff picker of the monthly pattern is bound once, not at every opening (every second opening it did nothing).
- `Dashboard.aspx`, «تنظیم ساعات کاری»: says that these hours are for every hall without a shift on that day, with a link to the calendar of a hall.
- **Verified:** the real modal markup with a fake API in Chromium, before and after; the dashboard window at 1440px light and 390px dark. Not verified: `aspnet_compiler` (Linux), stage.

## Project type filter of the preparation boards and customer name links (2027-01-01)

- `DesignerProcessPhoto`, `DesignerProcessAlbum`, `EditorProcessVideo`: «نوع پروژه» in the filters (`ProcessBoard.fillTypes/typeQuery` in `process-board-paging.js`).
- `customer-profile-link.js`: `anchor(id, name, canView)` for rows that carry the API's answer, `node/markup(id, name)` elsewhere (asks `GET /CustomerProfile/Access` once per page). Never a link unless the signed-in role is Admin or Secretary. A click on the name does not trigger the card or row around it, and the name cannot start a drag.
- Linked now: dashboard (calendar, canceled, day projects), the three boards, open corrections, payments and details, cheques, customer balances, follow-ups, website request, flow history, alerts, loyalty, surveys, bulk SMS list, management reports.
- Left as text on purpose: print views, names inside a longer text (SMS queue and sent SMS, staff pay titles, personnel pages), rows that are themselves a button (website request list, project list of the report: the link is in the detail), form inputs.
- **Deploy the backend first.** Tutorials changed: `designerprocessphoto`, `designerprocessalbum`, `editorprocessvideo`, `customerprofile`. Import `assets/help/_seed-import.json` in `HelpAdmin.aspx` after deploy.
- Checked in headless Chromium with sample data, 1440px and 390px: the filter; the links as Admin, Secretary, Secretary without the page, Designer, Editor and Photographer. `aspnet_compiler` runs in CI only. Not checked: stage.
