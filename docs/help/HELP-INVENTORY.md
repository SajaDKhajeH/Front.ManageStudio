# HELP-INVENTORY — Phase 1 (for owner review)

Status: **Phase 1 draft. Nothing in the app has been changed.** The only files written are this document and a short planning section in each `TaskList.md`. Phase 2 does not start until you answer section 7.

How this was produced: every page under `frontend/` (63 `.aspx`) was scanned by a script that reads the markup and the JS files each page loads, then joined to the backend controllers (`[Authorize]` per action) and `PageSeed.cs`. Part B is that mechanical output, unedited. Part A is my reading of it. Where I could not prove something from code it is marked **(unverified)** or sent to section 7. Nothing here is guessed.

Depth honesty: Part B lists *what exists* on each page (labels, controls, routes, message strings). It does **not** yet explain *what each button does* step by step. That needs a second pass per page (Phase 1b), which I propose to do page by page while writing each tutorial in Phase 3, and to review in batches. Pages in the "core" group (section 2) get that pass first.

---

# PART A — Analysis

## 1. Findings that change the brief (please read first)

1. **There is no `Deploy/` folder.** The site is `frontend/` (Web Forms Web Site, no .csproj). I used `frontend/` everywhere, so new files go to `frontend/assets/js/components/studio-help.js`, `frontend/assets/css/components/studio-help.css`, `frontend/assets/help/…`, `frontend/docs/help/…`. `*.md` is not deployed by CI; `assets/**` is.
2. **A help system already exists.** `MasPage.Master:3821` has a «راهنما» button (`#mahyaPageHelp`) that opens a Bootstrap modal built by `assets/js/components/mahya-workspace.js` from `assets/js/components/mahya-page-guides.js` (38 pages, each: title, intro, 3–6 one-line steps, optional link to `Guide/*.html`). `Guide/` holds 5 static HTML guides (Alert, Loyalty, ProjectTimeLock, Survey, SurveyCustomer). The button is hidden under 576px (`studio-master-navigation.css:97`). Plan: **reuse the same button** (no second «راهنما»), point it at the new drawer, keep the old modal only as the fallback when a page has no tutorial yet, and migrate the 38 existing guides into the seed data. Needs your OK (Q1).
3. **`data-help` is already taken.** `ContractTemplateEditor.aspx` and `InvoiceTemplateEditor.aspx` use `data-help="all|file|map|table"` on sections of their own help drawer, and `data-help-open` / `data-help-close` on buttons (their JS reads these). Reusing the name for tour targets would collide. Proposal: tour targets use **`data-help-target="…"`**; the two editors' attributes stay untouched. If you insist on `data-help`, I must rename the editors' attributes (a behavior-adjacent edit to two JS files). (Q2)
4. **Many pages are empty shells rendered by JS.** `AlertCenter`, `AlertSettings`, `Survey*` (8), `Loyalty*` (7), `Commission*` (3), `PersonnelPerformance`, `CustomerProfile`, `CustomerBalances` are ~1 KB of markup; the real DOM is built in `assets/js/{alerts,survey,loyalty,execution}/*.js` and `studio-v3/*`. Consequences: (a) adding `data-help-target` there means editing those JS modules (small, additive, but it is more than "only add attributes to pages"); (b) the check script cannot verify selectors from markup for these pages — it needs a real browser run (Playwright) or a rendered-DOM fixture. Node is **not on PATH** on this machine and Playwright is not installed (`node`/`npx` not found; `dotnet`, IIS Express present). I need either Node installed or permission to install it (Q8).
5. **Some of your examples do not match what the code contains.** Searched all `.aspx/.js/.cs/.Master` plus both `TaskList.md` for `پکیج`, `پوز`, `کارتخوان`/`کارت‌خوان` (with and without ZWNJ), `POS`, `PcPos`, `ترمینال`, `دستگاه پرداخت`:
   - **No "package" (پکیج) entity.** Priced things are *کالاها* (Products, with group, buy/sell price, stock) and *نوع پروژه* (project types).
   - **No dedicated POS integration was found** (no POS terminal setting, endpoint, or TaskList entry). What exists: the shared payment modal `#m_SetPaidPrice` in `MasPage.Master` has two modes, «پرداخت حضوری» (amount, date, time, **طریقه پرداخت** select, **صندوق / بانک** destination, tracking number, description, and a received-cheques block «مشخصات چک‌های دریافتی») and «لینک پرداخت آنلاین» (SMS with a payment link, rules confirmation, reminders, expiry); «پوز» appears only as a seeded pay-type name in `TenantCreatedSeedData.cs`. My reading: "POS payment" = in-person payment with pay type «پوز» and a bank account. **If you mean a different feature, tell me which page/button** (Q5).
   - The product is not wedding-specific: wording is family/child photography (فرزند, بیمارستان, نوبت) and «عروسی» occurs only in demo/placeholder text (a contract-title placeholder, commented sample rows, mock data) — but it is a normal project type name a studio could define. Worked examples will use real fields and clearly fictional values.
6. **"Refunds in FactorPaids" are display-only there.** FactorPaids shows «عودت وجه به مشتری» rows, a refund total and a breakdown dialog; it can only *delete* a payment (`Pay/Delete`). Refunds are *created* in the shared modal `#stFinCustomerModal` («وضعیت مالی مشتری» → «برگشت اعتبار به مشتری»: amount, date, time, source fund/bank, reason) → `Finance/RefundCredit`, Admin-only (enforced in the handler per the `FinanceController` summary). The tutorials will say so.
   **Shared modals live in `MasPage.Master`, not in the pages.** Payment (`#m_SetPaidPrice`), customer financial status/ledger (`#stFinCustomerModal`, `studio-finance-v3.js`), appointment (`#appointmentModal`), customer add/edit (`#modal_addedit_family`), cancel, invoice (`#modalInvoiceBody/Footer`, `#kt_modal_add_factor`), tracking (5 modals) are inventoried in Part C so no feature is "owned" by a single page.
7. **Roles are not fully derivable from code.** Per-action API rules are in `routes.txt` data (Part B shows them): `Admin,Secretary` = "CoreStaffs" for most pages, `Admin` only for ContractTemplate/InvoiceTemplate save, commission, execution roles, Invoice delete, StudioSettings; `AllStaffs` (+EditTeam, DesignTeam) for kanban/permission/track. But **which role sees which menu item** comes from `base.Permission` rows in each tenant's database, not from code. I can state what the API enforces; I cannot state default menu visibility (Q4).
8. **Pages outside the master get no automatic header button.** 13 of the 63 pages do not use `MasPage.Master`: `Login`, `Logout`, `PayResult`, `r`, `Survey` (1.3 KB, purpose not yet read), `Panels/Admin/*` (5) and `Panels/Customer/*` (3). Six pages keep a code-behind (`CodeFile`): `Logout`, `ManagementReports` and four `Panels/Admin` pages (`ManageTenants`, `NewTenant`, `ReleaseNotesAdmin`, `TenantClub`). Staff tutorials cover the **50** `MasPage.Master` pages; the others get tutorials only if you want them (Q6).
9. **Conflict: "additive SQL scripts" vs repo rule "EF migration".** `backend/CLAUDE.md` mandates EF Core migrations for model changes and says never edit applied ones. A migration is additive (CreateTable only) and EF can also emit an idempotent script (`dotnet ef migrations script --idempotent`). Proposal: EF migration as the source of truth **plus** the generated idempotent `.sql` committed under `backend/docs/help/` for DBAs. Seed rows go in the same migration via insert-if-not-exists, no UPDATE/DELETE/DROP/TRUNCATE. (Q3)
10. **Release-note rule applies.** Both CLAUDE.md files require a draft release note migration for every staff-visible change; the help system counts. I will add one with Phase 2.

---

## 2. Page groups and coverage

Counts are `.aspx` files under `frontend/`. "Shell" = markup ≈1 KB, UI built in JS.

| Group (workflow in Help Center) | Pages | Notes |
|---|---|---|
| شروع کار / نوبت‌دهی | `Dashboard` (booking calendar, 149 KB), `BasicData` (halls, shifts, SMS templates, project types, checklists, tags, execution roles — 161 KB) | core |
| ثبت پروژه | `AddEditProject` (+ `project-registration.js` 149 KB), `ManageProject` (list + kanban), `ManageTracking`, `Follow` (legacy), `Family` (customers), `CustomerProfile` (shell) | core |
| تولید | `DesignerProcessPhoto`, `DesignerProcessAlbum`, `EditorProcessVideo`, `Process_of_Preparing_Photos` (legacy?) | kanban boards |
| مالی و پرداخت | `ManageInvoice`, `FactorPaids`, `ManageCheque`, `CustomerBalances` (shell), `Cost`, `Products` | core |
| قرارداد و چاپ | `ContractTemplateEditor`, `InvoiceTemplateEditor` (both opened from Settings), print via `studio-contract-print.js` / `studio-invoice-template.js` | core, new features |
| پیامک | `SendSms`, `QueueSMS`, `SentSms` | |
| پرسنل و عملکرد | `Personnel`, `PersonnelProfile`, `PersonnelPerformance`, `CommissionRules/Calculation/Settlements` (not in menu, "until commission is implemented") | |
| ارتباط با مشتری | `Loyalty*` (7, shells), `Survey*` (8, shells), `AlertCenter`, `AlertSettings` (shells) | each already has a `Guide/*.html` |
| گزارش‌ها و سیستم | `ManagementReports`, `MyReports`, `LoginAuditLogs`, `ReleaseNotes` | |
| تنظیمات | `Settings` (sections: مالی و پرداخت، پیش‌فرض مدال پرداخت، نوبت‌دهی، ثبت پروژه، ثبت مشتری، قالب‌ها، باشگاه، نظرسنجی) | core |
| Not covered by default (no master) | `Login`, `Logout`, `r`, `PayResult`, `Survey`, `Panels/Customer/*` (3), `Panels/Admin/*` (5) | Q6 |

---

## 3. Dependency map (what must exist first)

Evidence column says where it comes from. **(unverified)** = inferred from labels/ids/existing guide text, to be confirmed in Phase 1b by reading the handler/JS.

| Page / task | Needs first | Evidence |
|---|---|---|
| Any staff page | Staff account with a role; `base.Permission` row for the page | `Permission/GetMenus`; Login role picker |
| `Dashboard` (book an appointment) | Working hours set («تنظیم ساعات کاری» — page shows «ساعت کاری تنظیم نشده» when missing); a customer (`Family`); halls/location in `BasicData` | Dashboard headings; hall-calendar.js (hall setup verified by label only) |
| Deposit payment on a booking | Settings → مالی: deposit amount; «پرداخت بیعانه الزامی باشد؟»; pay type + cash/bank account | Settings labels `مبلغ بیعانه…`, `صندوق / بانک پیش‌فرض`; `Setting/DefaultDepositAmount` |
| `Family` (create customer) | Settings → «ثبت مشتری» form order/priority (optional); BasicData: نحوه آشنایی, بیمارستان (filter options) | Family filters call `BasicData/DiscoveryMethods`, `/Hospitals` |
| `AddEditProject` | A customer; a project type (`projectTypeSelect`, from BasicData); times need working hours/halls; **save the project first** before finance and «اطلاعات بیشتر» (steps 3–4 show «save first» alerts `save-project-alert-step-3/4`) | ids in markup; existing guide `addeditproject` |
| Contract Word download (`btnPrintContract`) | A contract template defined in Settings → قالب‌های قرارداد (`ContractTemplateEditor`, Admin only); project saved | `AddEditProject` button; `ContractTemplateController` is Admin-only (unverified: behavior when no template) |
| Invoice print with studio design | Invoice image template (`InvoiceTemplateEditor`, Admin only); otherwise standard print | TaskList FE-INV-TPL notes; guide `addeditproject` |
| Invoice for a project | Project saved; products (`Products`) for line items; tax % in Settings if tax enabled | `stFinProjectSummary`, `sumTax`; `Setting/TaxPercent` |
| Payment (cash/online/cheque) | An invoice or debt context; pay types and funds/banks from BasicData | `Finance/PaymentContext`; `BasicData/PayTypes`, `FundAndBanks` |
| Cheque status change to cleared | Destination account («حساب مقصد»), cleared date | ManageCheque fields `stcClearedDate`, `stcCashBank` |
| Refund | A receipt to draw from; **Admin** only | `Finance/RefundCredit`; FactorPaids breakdown «از محل این دریافت‌ها» |
| `ManageProject` kanban stage moves | Project statuses/execution roles from BasicData | «نقش‌های اجرایی و ارتباط با وضعیت پروژه» (BasicData) |
| `SendSms` | SMS provider configured on the server (unverified); templates (BasicData) | `Notification*` controllers |
| Survey / Loyalty | Feature switches in Settings («فعال بودن نظرسنجی», «فعال بودن باشگاه مشتریان») | Settings labels; `Setting/LoyaltyClubEnabled` |
| `AlertCenter` rules | Admin or a granted secretary (page 39) | `PageSeed` comment |

---

## 4. Updated plan (includes admin management of tutorials)

Principles carried from the repo rules: markup-only pages, API through `ajaxAuthCall`, DOM built with `textContent` (tutorial HTML from the editor is the one exception — it must be sanitized, see 4.3), v3 module style, UTF-8 **with BOM** on every new frontend file, bump `Constants.Version` after every JS/CSS change, no new `[WebMethod]`/`.ashx`.

### 4.1 Backend (`Studio.Api`) — additive only
- Domain/Application/Persistence under `Features/Help/…`: `HelpPage` (PageKey unique, Title, Category, SortOrder, IsActive), `HelpPageVersion` (PageId, VersionNo, Status Draft/Published, BodyJson with prerequisites/sections/examples/FAQ/errors, CreatedBy, CreatedAt — **versions are append-only; "restore" creates a new version** so history is never overwritten), `HelpTourStep` (VersionId, SortOrder, TargetKey, Title, Text, ImageId), `HelpImage` (stored file path + callouts JSON). Your table list (HelpSection etc.) is folded into `BodyJson` per version to make version history and import/export atomic; if you prefer separate relational tables I can do that at higher cost (Q7).
- Endpoints: `GET Help/Toc`, `GET Help/Page?pageKey=`, `GET Help/Search?q=` (any staff role) — published versions only; admin: `GET Help/Admin/Pages` (status incl. "missing steps / broken selectors" from the last check report), `PUT Help/Admin/Draft`, `POST Help/Admin/Publish`, `POST Help/Admin/Restore`, `POST Help/Admin/Reorder`, `POST Help/Admin/UploadImage` (JPG/PNG, content sniffed, size cap — same pattern as invoice template upload), `GET/POST Help/Admin/Export|Import`.
- Permission: new `Pages` enum value + `PageSeed.cs` row (`HelpAdmin.aspx`, ShowOnMenu) and `[Authorize(Policy = StudioPolicies.Admin)]` — **or** platform-wide `PlatformAdmin` like ReleaseNote (Q3a below). HTML sanitizer allow-list on save (server) and again on render (client).
- Initial seed: the Phase 3 JSON, imported by the migration or by the first Import call (not UPDATE/DELETE).
- Tests: unit tests for sanitizer, versioning, import validation; release-note migration.

### 4.2 Frontend
- `studio-help.js` / `studio-help.css` loaded once by `MasPage.Master`; drawer reads from `Help/Page` (cached in `sessionStorage`, key includes version), on API failure shows an error panel with retry, **no fallback to invented content** (the old `MahyaPageGuides` modal is only used if the API says "no tutorial for this page", and is labeled as short guide).
- Tour engine: spotlight + tooltip, Next/Back/Skip, progress, focus trap, Esc, F1/`?` (not while typing in a field), `localStorage` for completion and the first-visit hint, `?help=<section>` deep links, "show me" pulse.
- Help Center `Help.aspx` (markup-only) with TOC by workflow and search.
- Admin page `HelpAdmin.aspx`: page list with status, per-page editor (rich text RTL, tour step list with a dropdown of the page's `data-help-target` keys, image upload + numbered callouts, examples, FAQ), live preview using the same engine, draft/publish, history + restore, last editor/date, export/import.
- Rich text: no CDN allowed, so I need a self-hosted editor. Options: a small contenteditable editor I write (bold/italic/lists/links/headings/RTL), or a vendored library already in `assets/plugins` (checking for Quill/CKEditor/TinyMCE is part of Phase 2 start). (Q7)
- "Broken selectors" status needs a source of truth: Playwright run against a rendered page → report JSON uploaded to `Help/Admin/CheckReport`, or a client-side check in the admin preview that loads the target page in an iframe. I recommend the first (CI/CLI) plus an on-demand iframe check.

### 4.3 Content
- Seed JSON per page in `frontend/assets/help/<PageName>.json` (+ `docs/help/README-FA.md`), then loaded to the DB. Screenshots via Playwright if Node can be installed; otherwise named placeholders + TODO list.
- Check script: for static pages, a PowerShell/Node script that maps each `targetKey` to `data-help-target="…"` in the page markup or the JS that renders it; for JS-rendered pages, a Playwright run.

### 4.4 Task list updates
Both `TaskList.md` files get a `[FEATURE] In-app help system` section with the unchecked tasks below (already appended with this review):
- frontend: Phase 2 engine, Help.aspx, HelpAdmin.aspx, `data-help-target` rollout, tutorials (50 staff pages + any pages you add in Q6/Q9), check script, README-FA, zip.
- backend: Help tables + migration (+ idempotent script), endpoints, permission seed, sanitizer, tests, release note.

---

## 5. Risks

- **Scale.** 63 pages, ~1.3 MB markup and ~830 KB of v3 JS plus `project-registration.js`. Tutorials written from a mechanical scan alone would be shallow; I will read each page's handlers before writing its tutorial, in batches you can review.
- **XSS surface.** Admin-authored HTML rendered to all staff users. Mitigation: server + client sanitizer allow-list, no inline handlers, images only from the Help image endpoint.
- **Selector drift.** Pages change often (this repo is active); the checker must run in CI (`deploy.yml` change) or tours silently break. Needs your OK to touch `deploy.yml` (Q8).
- **Stale tenant data.** Menu visibility and some defaults are per-tenant DB data; tutorials must say "if you do not see this page, ask your admin to grant access" instead of promising visibility.

---

## 6. What Phase 1 did not do (gaps, stated plainly)
- **No per-button behavior descriptions yet** (see "Depth honesty"). Parts B/C list what exists, not what each action does.
- **Error messages:** Part B shows only strings found in each page's frontend code (capped at 40 per page, filtered by keywords like «نیست/باید/الزام/نامعتبر/…», so some are missed). Part D lists the 614 Persian messages found in backend validators/handlers (`WithMessage`, `Result.Invalid/Conflict/Forbidden/NotFound/…`), grouped by feature area, **not yet mapped to individual pages/fields**. Messages built with interpolation or defined in constants/resources may be missing. The mapping "page → message" happens per page in Phase 3.
- Shell pages (Alert, Survey, Loyalty, Commission, CustomerBalances, CustomerProfile, PersonnelPerformance): fields are listed as raw Persian string literals from their JS, unclassified; some are demo data.
- Did not run the app (no local API/DB in this session, Node absent), so nothing was observed in a browser.
- Authorization is read from `[Authorize]` attributes plus the **fallback policy = any signed-in staff** (`StudioPolicies.cs:45-46`: `RequireAuthenticatedUser` + not Customer/SystemAdmin). Per-handler checks (like refund = Admin) are known only where a controller comment says so.

---

## 7. Questions for owner (answer before Phase 2)

- **Q1.** Replace the existing header «راهنما» modal with the new drawer (keeping the 38 old guides as seed content), or run both? I recommend replace + migrate.
- **Q2.** Use `data-help-target` (recommended) or literally `data-help` (requires renaming the template editors' own `data-help` attributes)?
- **Q3.** Who edits tutorials? (a) Platform **SystemAdmin** — one set of content for all studios, page under `Panels/Admin/`, no `PageSeed` row, same model as release notes (my recommendation); or (b) each studio's **Admin** — content per tenant, `PageSeed` + `Pages` enum row as you wrote, menu item «مدیریت آموزش‌ها» inside the staff app. Your text mixes "system admin" and `PageSeed.cs`, which are the two different mechanisms. Also confirm EF migration (+ generated idempotent SQL) instead of hand-written scripts (finding 9).
- **Q4.** Menu visibility per role lives in tenant DB (`base.Permission`). Should tutorials show a "who can use this page" line based only on API authorization (Admin / Admin+Secretary / all staff), with the sentence "if the page is missing from your menu, ask the admin"?
- **Q5.** No package entity and no dedicated POS feature were found (finding 5). Is "POS payment" = «پرداخت حضوری» with pay type «پوز»? If it is something else, which page/button? For examples, may I use real flows (project type + products + in-person/online/cheque) with clearly fictional values?
- **Q6.** Include tutorials for `Panels/Admin/*` (tenants, release notes, support tickets, club) and the customer pages (`CustomerLogin`, `CustomerPanel`, `ProjectRules`)? Default plan: staff pages only.
- **Q7.** Rich-text editor: write a minimal self-hosted one, or is there a vendored editor you already approve? And one `BodyJson` per version (my plan) vs separate relational tables.
- **Q8.** May I install Node + Playwright locally (screenshots, selector check) and add the check to `deploy.yml`? Without it screenshots are placeholders and JS-rendered pages cannot be verified.
- 2026-12-28: `CommissionRules/Calculation/Settlements` were deleted; `StaffPayRates.aspx` and `StaffPay.aspx` replace them.
- **Q9.** Legacy/unclear pages: `Follow.aspx` (marked «legacy» in its own guide), `Process_of_Preparing_Photos.aspx` (no base.Page row, 35 KB, likely replaced by the three process boards), `MyReports`, `CommissionRules/Calculation/Settlements` (not in menu). Write tutorials for them or skip?
- **Q10.** 31 pages have no row in `PageSeed.cs` (Part B says so per page). 13 of them are not staff pages. Of the other 18, 13 are named in `MasPage.Master` (the `newAdminPages` / `coreStaffPages` lists or the nav: AddEditProject, Follow, LoginAuditLogs, Loyalty ×6 except Referrals, ManageCheque, ManagementReports, ManageTracking, MyReports, PersonnelProfile, ReleaseNotes, Settings) and `Settings` also sits in the `Init` migration. **Not referenced anywhere I searched** (master or migrations): `LoyaltyReferrals.aspx`, `Process_of_Preparing_Photos.aspx`, `Survey.aspx`. Are these three live, or leftovers (then no tutorial)? (`Cost.aspx` *is* seeded, id 8.)
- **Q11 — answered from code, please just confirm.** `StudioPolicies.cs:45-46` sets `FallbackPolicy` = authenticated **staff** (any staff role, not Customer, not SystemAdmin). So actions without an attribute (`BasicData/*`, `Dashboard/*`, `Project/*` writes, …) are open to **every signed-in staff role** including photographers/designers/editors, unless the handler checks. Tutorials will say "all staff" for those, and I will not claim a restriction the API does not enforce. If you consider any of these a security gap, it is a backend tracker item, not a help-content item.

---

# PART B — Page-by-page mechanical inventory (63 pages)

Generated from markup + the JS each page loads + controller attributes. "fallback policy: any signed-in staff" means the action/controller has no `[Authorize]`/`[AllowAnonymous]`, so the global fallback applies (see Q11). Labels and message strings are verbatim; strings built with template literals may be partial. Modal and script content that comes from `MasPage.Master` is **not** repeated per page: see Part C. Backend messages are in Part D.

### AddEditProject.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 47.8 KB markup; JS: add-edit-project-form-v3.js (4KB), add-edit-project-draft-v3.js (5KB), execution-team-v1.js (10KB), studio-invoice-template.js (23KB), project-registration.js (151KB), studio-contract-print.js (15KB)
- **Headings:** ثبت پروژه جدید / ثبت لاگ
- **Static labels/buttons/columns:** دانلود فایل Word قرارداد / وضعیت پروژه / آماده‌سازی عکس / آماده‌سازی فیلم / آماده‌سازی آلبوم / ثبت جزئیات پروژه / مشتری / جستجو / نوع خدمات / کد پروژه / تحویل فوری / توضیحات کلی پروژه / افزودن تایم جدید / افزودن اولین تایم / فاکتور جدید / ثبت پرداخت / ثبت لاگ / ذخیره پروژه / عنوان فیلم * / توضیحات / فیلم بردار * / ذخیره / تجهیزات * / هزینه / توضیحات تکمیلی / ثبت / {{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}} / ارسال به آقا / ارسال به خانم / بستن / ارسال / انصراف / ثبت در حال ثبت... / بررسی صحت اطلاعات / لغو
- **Placeholders:** نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید / نام مشتری را بنویسید... / انتخاب کنید... / فقط عدد / توضیحات پروژه... / متن پیامک را وارد کنید... / توضیحات خود را وارد کنید...
- **Controls (id[type]):** project_familyDisplay[input:text], projectTypeSelect[select], project_code[input:text], urgentCheckbox[input:checkbox], ProjectDescription[textarea maxlength=500], txt-video-code[input:text required], txt-video-desc[textarea], cmb-videographer[select], cmb-material[select], txt-material-expense[input:text], txt-material-desc[textarea], logDesc[textarea required], txtMessageText[textarea], chkFather[input:checkbox], chkMother[input:checkbox], logText[textarea required], item1[input:checkbox]
- **API routes called (HTTP verb; authorization):** InvoiceTemplate/Get (GET; Roles = CoreStaffs); InvoiceTemplate/Image (GET; Roles = CoreStaffs); InvoiceTemplate/PrintData (GET; Roles = CoreStaffs); Project/GetLastProjectCode (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Update (PUT; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Create (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/CreateLog (POST; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/Locations (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/Halls (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/AlbumSizes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/AlbumTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/ProjectEquipments (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/ClipTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Role/GetAllRoles (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllEditors (GET; Roles = $"{CoreStaffs},{EditTeam}"); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllVideographers (GET; Roles = CoreStaffs); User/GetAllSecretaries (GET; Roles = CoreStaffs); User/GetAllHelishots (GET; Roles = CoreStaffs); User/GetAllCranes (GET; Roles = CoreStaffs); Schedule/SchedulesOfProject (GET; Roles = CoreStaffs); Invoice/InvoicesOfProject (GET; Roles = CoreStaffs); Pay/PaymentsOfProject (GET; Roles = CoreStaffs); Invoice/Get (GET; Roles = CoreStaffs); Invoice/Delete (DELETE; Policy = policy:Admin); Pay/Delete (DELETE; Roles = CoreStaffs); Project/Get (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetLogs (GET; Roles = Admin); Project/GetSms (GET; Roles = CoreStaffs); Project/ChangeStatus (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); ProjectWorker/GetDesignerStepsWithDetail (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetEditorStepsWithDetail (GET; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/GetAlbumDesignerStepsWithDetail (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeDesignerStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeEditorStep (PATCH; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/ChangeAlbumStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/DesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/EditorSetCheckListDone (PUT; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/AlbumDesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); Contract/TemplatesForProject (GET; Roles = CoreStaffs); Contract/ManualFields (GET; Roles = CoreStaffs); Contract/Render (POST; Roles = CoreStaffs); Contract/File (GET; Roles = CoreStaffs); Contract/Availability (GET; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - انتخاب کنید...
  - متن پیامک را وارد کنید...
  - توضیحات خود را وارد کنید...
  - انتخاب کنید…
  - فقط مسئولیت‌های انتخاب‌شده منتقل می‌شوند؛ انجام کار یا پورسانت منتقل نمی‌شود.
  - نقش و تایم مقصد را انتخاب کنید.
  - قرارداد نقش‌های اجرایی معتبر نیست. صفحه را دوباره بارگذاری کنید.
  - پاسخ سرور نامعتبر است.
  - حجم فایل بیشتر از حد مجاز است.
  - خطای سرور؛ کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید.
  - خطا در ارتباط با سرور
  - این تایم به نوبت متصل است و اطلاعات زمانی آن طبق تنظیمات مجموعه قابل ویرایش نیست.
  - نوع پروژه را انتخاب کنید
  - اعضای تیم را انتخاب کنید
  - تایم متصل به نوبت طبق تنظیمات مجموعه قابل حذف نیست
  - تاریخ را انتخاب کنید
  - ساعت را کامل وارد کنید، مانند 16:30
  - ساعت را وارد کنید
  - لوکیشن را انتخاب کنید
  - سالن را انتخاب کنید
  - نوع تجهیزات را انتخاب کنید
  - عنوان فیلم را وارد کنید
  - تدوینگر را انتخاب کنید
  - مشتری را جستجو و انتخاب کنید
  - نوع خدمات را انتخاب کنید
  - کد پروژه را وارد کنید
  - حداقل یک تایم برای پروژه ثبت کنید
  - خطا در ذخیره پروژه
  - این کد عکس قبلاً انتخاب شده است
  - این فرد قبلاً انتخاب شده است
  - لطفاً فقط فایل تصویری انتخاب کنید
  - حجم فایل نباید بیشتر از 5 مگابایت باشد
  - خطا در خواندن فایل. لطفاً دوباره تلاش کنید
  - خطا در ثبت لاگ
  - جزئیات فاکتور دریافت نشد. لطفاً دوباره تلاش کنید.
  - مشتری را انتخاب کنید

### AlertCenter.aspx

- **Title attr:** مرکز هشدارهای هوشمند | **Menu:** in menu (base.Page seed)
- **Size/JS:** 1.1 KB markup; JS: alert-engine.js (17KB), alert-app.js (32KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** مالی و مطالبات / مدیریت پروژه / آماده‌سازی عکس / آماده‌سازی فیلم / آماده‌سازی آلبوم / پیگیری مشتریان / نوبت‌ها و جلسات / مسئولیت و عملکرد پرسنل / مشتری بدهکار پس از آخرین پروژه / مدت گذشته از ثبت آخرین پروژه / بدهی مشتری بیش از حد تعیین‌شده / پروژه تحویل‌شده و تسویه‌نشده / مدت گذشته از تحویل نهایی / قسط عقب‌افتاده / مهلت پس از سررسید قسط / تأخیر تحویل پروژه / مهلت پس از موعد تحویل / نزدیک موعد تحویل / مدت مانده به موعد تحویل / ماندن طولانی در وضعیت پروژه / مدت ماندن در وضعیت / پروژه بدون فعالیت / مدت گذشته از آخرین فعالیت مؤثر / پروژه بدون مسئول / پروژه بدون موعد تحویل / پروژه آماده تحویل / مدت انتظار در وضعیت آماده تحویل / تأخیر مرحله تولید (قانون قدیمی) / مهلت پس از موعد مرحله / ماندن طولانی در مرحله / حداکثر مدت ماندن در مرحله / تأخیر نسبت به موعد مرحله / مرحله بدون پیشرفت / مدت گذشته از آخرین فعالیت مؤثر مرحله / مرحله بدون مسئول / پیگیری عقب‌افتاده / مهلت پس از موعد اقدام بعدی / نزدیک موعد پیگیری / مدت مانده به موعد اقدام بعدی / پرونده بدون فعالیت / مدت گذشته از آخرین اقدام مؤثر / پرونده بدون مسئول / پرونده بدون اقدام بعدی / نارضایتی رسیدگی‌نشده / مدت گذشته از آخرین اقدام مؤثر یا ثبت نارضایتی / نوبت نزدیک / مدت مانده به شروع نوبت / نوبت انجام‌شده بدون پروژه / مدت گذشته از پایان واقعی جلسه / بیعانه الزامی پرداخت‌نشده / مدت گذشته از مهلت پرداخت بیعانه / مسئولیت الزامی بدون مسئول / مدت گذشته از موعد تعیین مسئول / فعالیت انجام‌شده بدون تأیید مسئول / مدت گذشته از ثبت انجام فعالیت / ثبت پروژه / عکاسی / انتخاب عکس / آماده تحویل / تحویل شده / عروسی / کودک / ژورنال / استعلام قیمت / هماهنگی تحویل / نارضایتی مشتری / باز / در حال پیگیری / مدیر مجموعه / منشی / مسئول تولید / ادیت / روتوش / چاپ / تدوین / اصلاحات / تأیید نهایی / طراحی / تأیید مشتری / چاپ آلبوم / خانواده احمدی / خانواده رضایی / خانواده کریمی / خانواده حسینی / خانواده محمدی / خانواده اکبری / خانواده موسوی
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)
- **Validation / error / feedback strings found in code:**
  - حداکثر مدت ماندن در مرحله
  - بیعانه الزامی پرداخت‌نشده
  - مسئولیت الزامی بدون مسئول
  - منبع واقعی فعالیت پرسنل هنوز متصل نیست.
  - شرط دیگر برقرار نیست
  - مسئول مجاز
  - دسترسی مرکز هشدار برای نقش فعلی فعال نیست.
  - · حداقل بدهی:
  - خلاصه روزانه برای کارکنان مجاز
  - سوابق مجاز
  - حداقل بدهی (
  - پیامک به کارکنان مجاز
  - مهلت معتبر وارد کنید
  - ، حداقل بدهی
  - عنوان و حداقل یک گیرنده را مشخص کنید.
  - زمان‌ها باید عدد صحیح معتبر باشند (حداکثر ۳۶۵ روز)؛ برای نزدیک موعد مقدار مثبت لازم است.
  - مبلغ باید عدد صحیح نامنفی باشد.
  - حداقل یک وضعیت پروژه انتخاب کنید.
  - شرط هنوز پشتیبانی نمی‌شود.
  - سرویس نسخه ۲ یا قرارداد اطلاعات هنوز آماده نیست.
  - اطلاعات پایه قوانین کامل نیست.
  - خطای دریافت اطلاعات
  - درخواست ذخیره ارسال شد اما دریافت وضعیت جدید ناموفق بود؛ قبل از تکرار عملیات، صفحه را به‌روزرسانی کنید.
  - زمان خلاصه معتبر نیست.

### AlertSettings.aspx

- **Title attr:** تنظیمات و قوانین هشدار | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 1.1 KB markup; JS: alert-engine.js (17KB), alert-app.js (32KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** مالی و مطالبات / مدیریت پروژه / آماده‌سازی عکس / آماده‌سازی فیلم / آماده‌سازی آلبوم / پیگیری مشتریان / نوبت‌ها و جلسات / مسئولیت و عملکرد پرسنل / مشتری بدهکار پس از آخرین پروژه / مدت گذشته از ثبت آخرین پروژه / بدهی مشتری بیش از حد تعیین‌شده / پروژه تحویل‌شده و تسویه‌نشده / مدت گذشته از تحویل نهایی / قسط عقب‌افتاده / مهلت پس از سررسید قسط / تأخیر تحویل پروژه / مهلت پس از موعد تحویل / نزدیک موعد تحویل / مدت مانده به موعد تحویل / ماندن طولانی در وضعیت پروژه / مدت ماندن در وضعیت / پروژه بدون فعالیت / مدت گذشته از آخرین فعالیت مؤثر / پروژه بدون مسئول / پروژه بدون موعد تحویل / پروژه آماده تحویل / مدت انتظار در وضعیت آماده تحویل / تأخیر مرحله تولید (قانون قدیمی) / مهلت پس از موعد مرحله / ماندن طولانی در مرحله / حداکثر مدت ماندن در مرحله / تأخیر نسبت به موعد مرحله / مرحله بدون پیشرفت / مدت گذشته از آخرین فعالیت مؤثر مرحله / مرحله بدون مسئول / پیگیری عقب‌افتاده / مهلت پس از موعد اقدام بعدی / نزدیک موعد پیگیری / مدت مانده به موعد اقدام بعدی / پرونده بدون فعالیت / مدت گذشته از آخرین اقدام مؤثر / پرونده بدون مسئول / پرونده بدون اقدام بعدی / نارضایتی رسیدگی‌نشده / مدت گذشته از آخرین اقدام مؤثر یا ثبت نارضایتی / نوبت نزدیک / مدت مانده به شروع نوبت / نوبت انجام‌شده بدون پروژه / مدت گذشته از پایان واقعی جلسه / بیعانه الزامی پرداخت‌نشده / مدت گذشته از مهلت پرداخت بیعانه / مسئولیت الزامی بدون مسئول / مدت گذشته از موعد تعیین مسئول / فعالیت انجام‌شده بدون تأیید مسئول / مدت گذشته از ثبت انجام فعالیت / ثبت پروژه / عکاسی / انتخاب عکس / آماده تحویل / تحویل شده / عروسی / کودک / ژورنال / استعلام قیمت / هماهنگی تحویل / نارضایتی مشتری / باز / در حال پیگیری / مدیر مجموعه / منشی / مسئول تولید / ادیت / روتوش / چاپ / تدوین / اصلاحات / تأیید نهایی / طراحی / تأیید مشتری / چاپ آلبوم / خانواده احمدی / خانواده رضایی / خانواده کریمی / خانواده حسینی / خانواده محمدی / خانواده اکبری / خانواده موسوی
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)
- **Validation / error / feedback strings found in code:**
  - حداکثر مدت ماندن در مرحله
  - بیعانه الزامی پرداخت‌نشده
  - مسئولیت الزامی بدون مسئول
  - منبع واقعی فعالیت پرسنل هنوز متصل نیست.
  - شرط دیگر برقرار نیست
  - مسئول مجاز
  - دسترسی مرکز هشدار برای نقش فعلی فعال نیست.
  - · حداقل بدهی:
  - خلاصه روزانه برای کارکنان مجاز
  - سوابق مجاز
  - حداقل بدهی (
  - پیامک به کارکنان مجاز
  - مهلت معتبر وارد کنید
  - ، حداقل بدهی
  - عنوان و حداقل یک گیرنده را مشخص کنید.
  - زمان‌ها باید عدد صحیح معتبر باشند (حداکثر ۳۶۵ روز)؛ برای نزدیک موعد مقدار مثبت لازم است.
  - مبلغ باید عدد صحیح نامنفی باشد.
  - حداقل یک وضعیت پروژه انتخاب کنید.
  - شرط هنوز پشتیبانی نمی‌شود.
  - سرویس نسخه ۲ یا قرارداد اطلاعات هنوز آماده نیست.
  - اطلاعات پایه قوانین کامل نیست.
  - خطای دریافت اطلاعات
  - درخواست ذخیره ارسال شد اما دریافت وضعیت جدید ناموفق بود؛ قبل از تکرار عملیات، صفحه را به‌روزرسانی کنید.
  - زمان خلاصه معتبر نیست.

### BasicData.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 161.4 KB markup; JS: booking-patterns-config.js (0KB), booking-patterns.js (25KB), hall-calendar.js (39KB), basicdata-v3.js (8KB), execution-workspace-v2.js (28KB)
- **Headings:** مدیریت اطلاعات پایه / افزودن اطلاعات / افزودن موارد چک‌لیست / ارسال پیامک به مشتری / تنظیمات پیامک نوبت‌دهی / یادآوری نوبت / تنظیم تقویم و شیفت‌های کاری سالن
- **Static labels/buttons/columns:** ＋ افزودن اطلاعات / نقش‌های اجرایی و ارتباط با وضعیت پروژه / نوع اطلاعات پایه / جستجو در عنوان / گروه تگ / عنوان / اولویت نمایش / وضعیت / عملیات / صفحه قبل / نمایش / صفحه بعد / انتخاب نوع / گروه تگ برای پروژه / گروه تگ برای خانواده / تأیید مشتری / انتخاب رنگ / لوکیشن / نوع پروژه پیش‌فرض / انتخاب رنگ گروه تگ / متن پیش فرض / ارسال به آقا / ارسال به خانم / توضیحات برای کاربر / ثبت اطلاعات / انصراف / ➕ افزودن / ارسال پیامک فعال شود؟ / متن پیامک اطلاع‌رسانی * / متن کامل قوانین نوع پروژه * / ذخیره قوانین / لغو / نوع پروژه / هر دو / خانم / آقا / زمان ارسال یادآوری / متن پیامک / بستن / ذخیره تنظیمات / ذخیره پیام‌ها / سال / ماه / تعطیلی تمام جمعه‌ها / تک شیفت / ۲ شیفت / پرسنل شیفت ۱ ۰ نفر / پرسنل شیفت ۲ ۰ نفر / روی روزهای تعطیل هم اعمال شود / اعمال الگو روی تمام روزها / ثبت و ذخیره تقویم
- **Placeholders:** عنوان اطلاعات موردنظر را وارد کنید… / اولویت / مدت زمان / عنوان / لطفاً متن پیامک را وارد کنید. مثال: پروژه {نوع پروژه} در تاریخ {تاریخ پروژه} ثبت شد. / قوانین خاص این پروژه را در این قسمت وارد کنید. / متن پیامک را بنویسید و با کلیدواژه‌ها شخصی‌سازی کنید...
- **Controls (id[type]):** filter_typeId[select], filterInput[input:search], filter_tagGroupId[select], s_pageSize[select], d_Typeid[select], tagSelectRadioForProject[input:radio], tagSelectRadioForFamily[input:radio], d_title[input:text], d_active[input:checkbox], d_customer_agreement[input:checkbox], d_pariority[input:text], cmbProjectStatusSteps[select], colorPicker[input:color], d_hall_location[select], d_hall_projecttype[select], tagColorPicker[input:color], d_tagGroupId[select], d_defaultsms[textarea:text], d_SendForMen[input:checkbox], d_SendForWomen[input:checkbox], d_DurationForSend[input:number maxlength=365], d_DescForUser[textarea], message_active[input:checkbox], txt_message[textarea:text], cmb_select_personel[select], chkFather[input:checkbox], chkMother[input:checkbox], smsTemplate[textarea], txt_desc[textarea], stmProjectSelect[select], stmEnabled[input:checkbox], stmSendHours[input:number min=0], stmMessageText[textarea], scheduleYearSelect[select], scheduleMonthSelect[select], inlineShift1Start[input:time], inlineShift1End[input:time], inlineShift2Start[input:time], inlineShift2End[input:time], inlineApplyToHolidays[input:checkbox]
- **API routes called (HTTP verb; authorization):** NotificationTemplate/Update (PUT; Roles = CoreStaffs); ProjectStatus/Create (POST; Roles = CoreStaffs); ProjectStatus/Update (PUT; Roles = CoreStaffs); TagGroup/Create (POST; any authenticated); TagGroup/Update (PUT; any authenticated); Tag/Create (POST; any authenticated); Tag/Update (PUT; any authenticated); BasicData/Create (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/Update (PUT; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectStatus/Delete (DELETE; Roles = CoreStaffs); TagGroup/Delete (DELETE; any authenticated); Tag/Delete (DELETE; any authenticated); BasicData/Delete (DELETE; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); TagGroup/Get (GET; any authenticated); NotificationTemplate/Get (GET; Roles = CoreStaffs); ProjectStatus/Get (GET; Roles = CoreStaffs); BasicData/Get (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); TagGroup/GetAll (GET; any authenticated); BasicData/Locations (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/GetCategories (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); NotificationTemplate/GetTemplates (GET; Roles = CoreStaffs); ProjectStatus/GetProjectStatuses (GET; Roles = CoreStaffs); BasicData/GetItems (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Tag/GetAll (GET; any authenticated); BasicData/CreateSubItems (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/GetSubItems (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/UpdateDesc (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); NotificationTemplate/UpdateText (PATCH; Roles = CoreStaffs); NotificationTemplate/GetProjectTypeTemplates (GET; Roles = CoreStaffs); NotificationTemplate/SaveProjectTypeTemplates (PUT; Roles = CoreStaffs); User/GetAllUsersWithRole (GET; Roles = CoreStaffs); ShiftSchedule/GetMonthSchedule (GET; Roles = CoreStaffs); ShiftSchedule/SaveMonthSchedule (POST; Roles = CoreStaffs); ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - عنوان اطلاعات موردنظر را وارد کنید…
  - قوانین خاص این پروژه را در این قسمت وارد کنید.
  - کلیدواژه‌های مجاز این پیامک
  - لطفاً منتظر بمانید ...
  - لطفاً عنوان را مشخص کنید
  - لطفاً اولویت را مشخص کنید
  - لطفاً گروه تگ را انتخاب کنید
  - لطفاً لوکیشن را انتخاب کنید
  - خطا در دریافت اطلاعات
  - لطفاً شخص دریافت کننده پیام را انتخاب کنید
  - خطا در ارتباط با سرور
  - لطفاً ۱۵ دقیقه زودتر تشریف بیاورید.
  - پیش از زمان نوبت (برای نوبت گذشته ارسال نمی‌شود)
  - پس از ثبت نوبت؛ فقط برای نوبت آینده‌ای که پرداخت بیعانه برایش الزامی است ارسال می‌شود
  - دریافت تنظیمات با خطا روبه‌رو شد. لطفاً دوباره تلاش کنید.
  - تعداد ساعت یادآوری نوبت را به‌صورت عدد (۰ تا ۷۲۰) وارد کنید.
  - خطای نامشخص
  - موضوع به سالن متصل نیست
  - انتخاب کنید
  - نام، نام خانوادگی و تاریخ تولد شمسی معتبر را وارد کنید.
  - شماره همراه ۱۱ رقمی معتبر وارد کنید.
  - کد آزمایشی ۱۲۳۴ را وارد کنید.
  - عنوان غیرتکراری وارد کنید.
  - خطا در ذخیره‌سازی داده‌ها.
  - خطای ارتباط با سرور.
  - تگ‌ها به گروه تگ وابسته‌اند؛ برای فیلتر کردن می‌توانید گروه را انتخاب کنید.
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی

### CommissionCalculation.aspx

- **Title attr:** محاسبه و تأیید پورسانت | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 0.7 KB markup; JS: execution-workspace-v2.js (28KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** به ازای هر تایم واجد شرایط / یک بار برای هر شخص در پروژه / یک مبلغ برای کل پروژه (تقسیم متناسب با تایم) / قرارداد فهرست نقش‌ها کامل نیست. / ویرایش نقش اجرایی / تعریف نقش اجرایی / عنوان / نقش فعال باشد / تعیین مسئول الزامی باشد / نمایش در تیم اجرایی / مشمول پورسانت / نوع پروژه (بدون انتخاب = همه) / پرسنل مجاز (انتخاب صریح) / عنوان و ترتیب معتبر وارد کنید. / قرارداد تنظیم وضعیت کامل نیست. / ارتباط وضعیت پروژه با فعالیت / تأیید انجام‌دهنده الزامی / نوع پروژه (خالی = همه) / مجوز مشاهده نقش‌ها وجود ندارد. / تنظیم ارتباط با وضعیت پروژه / وضعیت / اجباری / پورسانت / عملیات / فعال / غیرفعال / بله / خیر / ویرایش / بستن / انتخاب وضعیت پروژه / وضعیت مقصد / وضعیت پروژه را انتخاب کنید. / شناسه کاربر معتبر نیست. / مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست. / مسئولیت‌های اجرایی — / نقش‌های قابل انجام / مسئولیت‌ها ذخیره شدند. / گزارش عملکرد پرسنل / تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست. / قوانین پورسانت پرسنل / تعریف نسخه و روش محاسبه برای هر نقش اجرایی / محاسبه و تأیید پورسانت / محاسبه اولیه، بررسی ریز فعالیت‌ها و تأیید مدیر / تسویه پورسانت پرسنل / پرداخت مبالغ تأییدشده با ثبت سند مالی / ساختار پاسخ سرویس با قرارداد صفحه مطابقت ندارد. / مجوز مشاهده این صفحه را ندارید. / نقش اجرایی / همه نقش‌ها / پرسنل / همه پرسنل / نوع پروژه / همه انواع / شعبه / همه شعب مجاز / وضعیت فعالیت / انجام تأییدشده / تخصیص بدون تأیید / انجام بدون تأیید مسئول / همه وضعیت‌ها / محاسبه اولیه / اعمال فیلتر / پاک کردن / بازه تاریخ شمسی معتبر وارد کنید. / برای محاسبه هر دو تاریخ الزامی‌اند. / فعالیت تأییدشده / تایم‌های یکتا / پروژه‌های یکتا / بدون تأیید / تأیید شده / پرداخت شده / مانده قابل پرداخت / تعداد پرسنل / صفحه قبل / صفحه بعد / خروجی اکسل / نقش / پروژه / تایم / زمان انجام / تعیین نشده / قانون جدید
- **API routes called (HTTP verb; authorization):** ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### CommissionRules.aspx

- **Title attr:** قوانین پورسانت پرسنل | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 0.7 KB markup; JS: execution-workspace-v2.js (28KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** به ازای هر تایم واجد شرایط / یک بار برای هر شخص در پروژه / یک مبلغ برای کل پروژه (تقسیم متناسب با تایم) / قرارداد فهرست نقش‌ها کامل نیست. / ویرایش نقش اجرایی / تعریف نقش اجرایی / عنوان / نقش فعال باشد / تعیین مسئول الزامی باشد / نمایش در تیم اجرایی / مشمول پورسانت / نوع پروژه (بدون انتخاب = همه) / پرسنل مجاز (انتخاب صریح) / عنوان و ترتیب معتبر وارد کنید. / قرارداد تنظیم وضعیت کامل نیست. / ارتباط وضعیت پروژه با فعالیت / تأیید انجام‌دهنده الزامی / نوع پروژه (خالی = همه) / مجوز مشاهده نقش‌ها وجود ندارد. / تنظیم ارتباط با وضعیت پروژه / وضعیت / اجباری / پورسانت / عملیات / فعال / غیرفعال / بله / خیر / ویرایش / بستن / انتخاب وضعیت پروژه / وضعیت مقصد / وضعیت پروژه را انتخاب کنید. / شناسه کاربر معتبر نیست. / مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست. / مسئولیت‌های اجرایی — / نقش‌های قابل انجام / مسئولیت‌ها ذخیره شدند. / گزارش عملکرد پرسنل / تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست. / قوانین پورسانت پرسنل / تعریف نسخه و روش محاسبه برای هر نقش اجرایی / محاسبه و تأیید پورسانت / محاسبه اولیه، بررسی ریز فعالیت‌ها و تأیید مدیر / تسویه پورسانت پرسنل / پرداخت مبالغ تأییدشده با ثبت سند مالی / ساختار پاسخ سرویس با قرارداد صفحه مطابقت ندارد. / مجوز مشاهده این صفحه را ندارید. / نقش اجرایی / همه نقش‌ها / پرسنل / همه پرسنل / نوع پروژه / همه انواع / شعبه / همه شعب مجاز / وضعیت فعالیت / انجام تأییدشده / تخصیص بدون تأیید / انجام بدون تأیید مسئول / همه وضعیت‌ها / محاسبه اولیه / اعمال فیلتر / پاک کردن / بازه تاریخ شمسی معتبر وارد کنید. / برای محاسبه هر دو تاریخ الزامی‌اند. / فعالیت تأییدشده / تایم‌های یکتا / پروژه‌های یکتا / بدون تأیید / تأیید شده / پرداخت شده / مانده قابل پرداخت / تعداد پرسنل / صفحه قبل / صفحه بعد / خروجی اکسل / نقش / پروژه / تایم / زمان انجام / تعیین نشده / قانون جدید
- **API routes called (HTTP verb; authorization):** ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### CommissionSettlements.aspx

- **Title attr:** تسویه پورسانت پرسنل | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 0.7 KB markup; JS: execution-workspace-v2.js (28KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** به ازای هر تایم واجد شرایط / یک بار برای هر شخص در پروژه / یک مبلغ برای کل پروژه (تقسیم متناسب با تایم) / قرارداد فهرست نقش‌ها کامل نیست. / ویرایش نقش اجرایی / تعریف نقش اجرایی / عنوان / نقش فعال باشد / تعیین مسئول الزامی باشد / نمایش در تیم اجرایی / مشمول پورسانت / نوع پروژه (بدون انتخاب = همه) / پرسنل مجاز (انتخاب صریح) / عنوان و ترتیب معتبر وارد کنید. / قرارداد تنظیم وضعیت کامل نیست. / ارتباط وضعیت پروژه با فعالیت / تأیید انجام‌دهنده الزامی / نوع پروژه (خالی = همه) / مجوز مشاهده نقش‌ها وجود ندارد. / تنظیم ارتباط با وضعیت پروژه / وضعیت / اجباری / پورسانت / عملیات / فعال / غیرفعال / بله / خیر / ویرایش / بستن / انتخاب وضعیت پروژه / وضعیت مقصد / وضعیت پروژه را انتخاب کنید. / شناسه کاربر معتبر نیست. / مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست. / مسئولیت‌های اجرایی — / نقش‌های قابل انجام / مسئولیت‌ها ذخیره شدند. / گزارش عملکرد پرسنل / تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست. / قوانین پورسانت پرسنل / تعریف نسخه و روش محاسبه برای هر نقش اجرایی / محاسبه و تأیید پورسانت / محاسبه اولیه، بررسی ریز فعالیت‌ها و تأیید مدیر / تسویه پورسانت پرسنل / پرداخت مبالغ تأییدشده با ثبت سند مالی / ساختار پاسخ سرویس با قرارداد صفحه مطابقت ندارد. / مجوز مشاهده این صفحه را ندارید. / نقش اجرایی / همه نقش‌ها / پرسنل / همه پرسنل / نوع پروژه / همه انواع / شعبه / همه شعب مجاز / وضعیت فعالیت / انجام تأییدشده / تخصیص بدون تأیید / انجام بدون تأیید مسئول / همه وضعیت‌ها / محاسبه اولیه / اعمال فیلتر / پاک کردن / بازه تاریخ شمسی معتبر وارد کنید. / برای محاسبه هر دو تاریخ الزامی‌اند. / فعالیت تأییدشده / تایم‌های یکتا / پروژه‌های یکتا / بدون تأیید / تأیید شده / پرداخت شده / مانده قابل پرداخت / تعداد پرسنل / صفحه قبل / صفحه بعد / خروجی اکسل / نقش / پروژه / تایم / زمان انجام / تعیین نشده / قانون جدید
- **API routes called (HTTP verb; authorization):** ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### ContractTemplateEditor.aspx

- **Title attr:** قالب قرارداد | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 21.6 KB markup; JS: studio-contract-print.js (15KB), contract-template-editor-v1.js (43KB)
- **Headings:** قالب قرارداد جدید / چطور کار می‌کند؟ فقط ۳ کار ساده / این قرارداد برای چه پروژه‌هایی است؟ / فایل Word قرارداد را بارگذاری کنید / بگویید در هر جای خالی چه چیزی نوشته شود / ذخیره کنید و نتیجه را روی یک پروژه واقعی ببینید / راهنمای قالب قرارداد / این بخش چه کاری می‌کند؟ / فایل Word باید چطور باشد؟ / رنگ‌ها یعنی چه؟ / عروس و داماد را از کجا می‌فهمد؟ / شغل، تحصیلات و چیزهایی که در سامانه نیست / خروجی قرارداد چیست؟ / بعد از ذخیره چه می‌شود؟
- **Static labels/buttons/columns:** ؟ راهنمای کامل / شروع کنیم / راهنمای کامل را ببینم / ۱ نام و نوع پروژه این قرارداد برای چیست؟ / ۲ فایل Word بارگذاری قرارداد / ۳ جاهای خالی بررسی و تأیید / ۴ امتحان و ذخیره دیدن نتیجه / نام قالب * / مرحله بعد: فایل Word ← / فایل من چه شرایطی باید داشته باشد؟ / → مرحله قبل / مرحله بعد: جاهای خالی ← / راهنمای این مرحله / نیاز به بررسی ۰ / همه ۰ / ✓ همه حدس‌های سامانه درست است / برای کاربران حرفه‌ای: نوشتن برچسب مستقیم در Word / مرحله بعد: امتحان و ذخیره ← / ذخیره قالب / دانلود فایل Word قرارداد / ✕ بستن
- **Placeholders:** مثلاً: قرارداد عکاسی و فیلمبرداری عروسی / جستجو، مثلاً: تلفن / کد پروژه
- **Controls (id[type]):** sctTitle[input:text maxlength=120], sctFile[input:file], sctHelpSearch[input:text], sctPreviewProject[input:text]
- **API routes called (HTTP verb; authorization):** Contract/TemplatesForProject (GET; Roles = CoreStaffs); Contract/ManualFields (GET; Roles = CoreStaffs); Contract/Render (POST; Roles = CoreStaffs); Contract/File (GET; Roles = CoreStaffs); Contract/Availability (GET; Roles = CoreStaffs); ContractTemplate/Fields (GET; Policy = policy:Admin); Tag/GetAllForFamily (GET; any authenticated); Tag/GetAllForProject (GET; any authenticated); ContractTemplate/Analyze (POST; Policy = policy:Admin); ContractTemplate/Save (POST; Policy = policy:Admin); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ContractTemplate/Get (GET; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - خطای ناشناخته
  - خطای سرور؛ کار انجام نشد. کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید و دوباره تلاش کنید.
  - خطا در ارتباط با سرور
  - فاکتورها در قرارداد نمی‌آیند
  - فایل PDF قابل استفاده نیست. فایل Word همین قرارداد را بارگذاری کنید (راهنمای پایین کادر).
  - حجم فایل بیشتر از ۵ مگابایت است. عکس‌های داخل فایل را کوچک کنید.
  - در این فایل هیچ جای خالی پیدا نشد. جاهای خالی باید نقطه‌چین (حداقل ۴ نقطه) یا خط زیر (____) باشند.

### Cost.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 13.5 KB markup; JS: forcmb.js (2KB), costs-excel-v3.js (6KB), cost-v3.js (23KB)
- **Headings:** مدیریت هزینه‌ها / فیلتر هزینه‌ها / فهرست هزینه‌ها / هزینه‌ای پیدا نشد / ثبت هزینه / اطلاعات پرداخت / جزئیات تکمیلی
- **Static labels/buttons/columns:** خروجی اکسل / صفحه فعلی / تمام نتایج فیلترشده / افزودن هزینه / فیلترهای بیشتر ⌄ / جستجو / اعمال فیلتر / از تاریخ پرداخت / تا تاریخ پرداخت / ثبت‌کننده / پرداخت‌کننده / دریافت‌کننده / نوع هزینه / روش پرداخت / پاک‌کردن فیلترها / تاریخ پرداخت / بابت / مبلغ / توضیحات / زمان ثبت / عملیات / صفحه قبل / نمایش / صفحه بعد / شخص پرداخت‌کننده * / مبلغ * تومان / روش پرداخت * / تاریخ پرداخت * / شماره پیگیری / انصراف / ثبت اطلاعات
- **Placeholders:** هزینه، نام شخص یا شماره پیگیری / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰ / مثلاً ۱٬۵۰۰٬۰۰۰ / ۱۴۰۵/۰۸/۲۲ / در صورت وجود / توضیحی درباره این هزینه…
- **Controls (id[type]):** filterInput[input:search], filter_From_Date[input:text], filter_To_Date[input:text], filter_CauserId[select], filter_PaidFrom[select], filter_PaidTo[select], filter_CostType[select], filter_PaidType[select], s_pageSize[select], co_PaidFrom[select required], co_PaidPrice[input:text required], co_PaidType[select required], co_PaidDate[input:text required], co_CostType[select], co_PaidTo[select], co_RefNumber[input:text], co_desc[textarea]
- **API routes called (HTTP verb; authorization):** User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetInvoiceCreators (GET; Roles = AllStaffs); Cost/Update (PUT; Roles = CoreStaffs); Cost/Create (POST; Roles = CoreStaffs); Cost/GetCost (GET; Roles = CoreStaffs); Cost/Delete (DELETE; Roles = CoreStaffs); User/GetAllUsers (GET; Roles = AllStaffs); BasicData/ExpenseTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/PayTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Cost/GetCosts (GET; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - خطا در ارتباط با سرور
  - خطا در دریافت هزینه
  - خطا در حذف هزینه
  - پاسخ سرویس هزینه‌ها معتبر نیست.
  - هزینه‌ای در صفحه فعلی نیست
  - نامعتبر است
  - تعداد صفحات بیش از حد مجاز برای خروجی مرورگر است
  - خطا در خروجی اکسل

### CustomerBalances.aspx

- **Title attr:** بدهکاران و بستانکاران | **Menu:** in menu (base.Page seed)
- **Size/JS:** 13.4 KB markup; JS: customer-balances-v1.js (31KB)
- **Headings:** بدهکاران و بستانکاران / فیلتر مشتریان / فهرست حساب مشتریان — / ارسال پیامک بدهی / پیش‌نمایش و بررسی گیرندگان / پرداخت به مشتری
- **Static labels/buttons/columns:** بررسی پرداخت در انتظار / ↻ به‌روزرسانی / ارسال پیامک بدهی ۰ / فیلترهای بیشتر ⌃ / جستجوی متنی / اعمال فیلتر / پاک کردن فیلترها / انتخاب مشتری / از تاریخ ثبت مشتری / تا تاریخ ثبت مشتری / تگ‌های مشتری / همه تگ‌ها ⌄ / مبلغ بدهی بیش از / مرتب‌سازی / همه / بدهکاران / بستانکاران / انتخاب همه این صفحه / انتخاب همه نتایج / لغو انتخاب‌ها / انتخاب ✓ / اسم مشتری / همراه آقا / همراه خانم / تگ‌ها / تاریخ آخرین نوبت / تاریخ آخرین پروژه / تاریخ آخرین پرداختی / مبلغ آخرین پرداختی / وضعیت مالی / مانده / عملیات / ‹ صفحه قبل / تعداد نمایش 10 20 50 100 / صفحه بعد › / متن پیامک / + اسم مشتری / + مبلغ بدهی / + نام آقا / + نام خانم / + نام آتلیه / + واحد پول / گیرندگان پیامک / شماره آقا / شماره خانم / انصراف / بستن / بررسی و پیش‌نمایش / تأیید و ارسال پیامک / مبلغ برگشتی * / صندوق / بانک * / تاریخ پرداخت * / ساعت پرداخت * / دلیل برگشت وجه * / اطلاعات پرداخت را بررسی و تأیید کردم. / ثبت پرداخت به مشتری
- **Placeholders:** نام مشتری، نام آقا یا خانم، شماره همراه... / جستجو و انتخاب مشتری / ۱۴۰۵/۰۱/۰۱ / ۱۴۰۵/۰۹/۲۰ / مثلاً ۵۰۰٬۰۰۰ / مثلاً اضافه‌پرداخت پروژه
- **Controls (id[type]):** cbSearch[input:search], cbCustomerSearch[input:search], cbFrom[input maxlength=10], cbTo[input maxlength=10], cbMinDebt[input maxlength=22], cbSort[select], cbSelectPage[input:checkbox], cbPageSize[select], cbSmsText[textarea maxlength=1000], cbFather[input:checkbox], cbMother[input:checkbox], cbRefundAmount[input maxlength=22], cbRefundCash[select], cbRefundDate[input maxlength=10], cbRefundTime[input:time], cbRefundReason[textarea required maxlength=450], cbRefundConfirm[input:checkbox]
- **API routes called (HTTP verb; authorization):** CustomerBalance/Search (POST; Roles = CoreStaffs); CustomerBalance/Customers (GET; Roles = CoreStaffs); CustomerBalance/Get (GET; Roles = CoreStaffs); CustomerBalance/Select (POST; Roles = CoreStaffs); CustomerBalance/Refund (POST; Roles = CoreStaffs); CustomerBalance/PreviewDebtSms (POST; Roles = CoreStaffs); CustomerBalance/SendDebtSms (POST; Roles = CoreStaffs); Tag/GetAll (GET; any authenticated); BasicData/FundAndBanks (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - پاسخ سرور کامل یا معتبر نیست.
  - ارتباط با API سامانه در دسترس نیست.
  - مبلغ باید عدد صحیح و نامنفی باشد.
  - تاریخ را به صورت سال/ماه/روز شمسی وارد کنید.
  - تاریخ شمسی معتبر نیست.
  - دریافت اطلاعات ناموفق بود:
  - تاریخ شروع نباید بعد از تاریخ پایان باشد.
  - مشتری را از فهرست انتخاب کنید یا کادر را پاک کنید.
  - دریافت تگ‌ها ناموفق بود؛ صفحه را دوباره بارگذاری کنید.
  - برای انتخاب همه نتایج، فیلتر را به حداکثر
  - فهرست انتخاب همه کامل نیست؛ فیلتر را دوباره اعمال کنید.
  - مشتری انتخاب شده؛ بدهکاران و شماره‌های مجاز پیش از ارسال بررسی می‌شوند.
  - متن پیامک را وارد کنید.
  - حداقل یک گیرنده را انتخاب کنید.
  - مشتری ارسال نمی‌شود؛ اطلاعات آن‌ها را اصلاح کنید:
  - — ثبت در صف به معنی تحویل قطعی پیامک نیست.
  - نتیجه ارسال مشخص نیست. برای بررسی یا تکرار امن همان درخواست، همین دکمه را دوباره بزنید؛ درخواست جدید نسازید.
  - انتخاب کنید
  - مبلغ باید مثبت و حداکثر برابر اعتبار قابل برگشت باشد.
  - صندوق / بانک را انتخاب کنید.
  - تاریخ پرداخت را وارد کنید.
  - ساعت پرداخت را وارد کنید.
  - دلیل برگشت وجه را وارد کنید.
  - پاسخ ثبت سند کامل نیست.
  - نتیجه ثبت مشخص نیست. همین درخواست را دوباره بررسی کنید؛ پرداخت جدید ثبت نکنید.
  - مدال مالی مشترک یا واحد پول آماده نیست.
  - مدال پرداخت مشترک در دسترس نیست.
  - فیلترهای بیشتر

### CustomerProfile.aspx

- **Title attr:** پرونده مشتری | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 1.2 KB markup; JS: customer-profile-actions.js (1KB), customer-profile-v2.js (27KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** نمای کلی / اطلاعات خانواده / مناسبت‌های خانوادگی / شناخت مشتری و معرفی‌ها / نوبت‌ها و جلسات / آماده‌سازی و تحویل / مالی و حسابداری / باشگاه مشتریان / هشدارها / اسناد و فایل‌ها / خط زمانی مشتری / تاریخ و ساعت / نوع نوبت / شعبه / سالن / رزرواسیون / مسئول / بیعانه / وضعیت / عنوان / کد پروژه / تاریخ ثبت / نوع پروژه / موعد تحویل / پروژه / تایم / نوع آماده‌سازی / مرحله فعلی / ورود به مرحله / مسئول / تاریخ / نوع سند / شرح / شماره / مبلغ / مانده سند / عنوان پرونده / نوع پیگیری / آخرین اقدام / اقدام بعدی / نوع پیام / گیرنده / متن پیام / نوع تراکنش / شرح / مقدار / اعتبار تا / پرسشنامه / پروژه / مرحله / امتیاز / ایجاد / شرح هشدار / دسته / عنوان سند / فایل / پروژه مرتبط / زمان / نوع رویداد / مسیر نامعتبر / ارتباط با سامانه برقرار نیست. / پاسخ سرویس معتبر نیست. / ساختار پرونده مشتری معتبر نیست. / پاسخ بخش با پرونده مطابقت ندارد. / ساختار اطلاعات خانواده معتبر نیست. / ساختار مناسبت‌ها معتبر نیست. / ساختار شناخت مشتری معتبر نیست. / ساختار فهرست معتبر نیست. / ویرایش مشتری / ثبت نوبت / ثبت پروژه / دریافت بدهی / پرداخت به مشتری / ثبت پیگیری / ارسال پیامک / مدیریت مشتریان / فعال / غیرفعال
- **API routes called (HTTP verb; authorization):** CustomerProfile/Section (GET; Roles = CoreStaffs); CustomerProfile/Get (GET; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - مسیر نامعتبر
  - ارتباط با سامانه برقرار نیست.
  - پاسخ سرویس معتبر نیست.
  - ساختار پرونده مشتری معتبر نیست.
  - ساختار اطلاعات خانواده معتبر نیست.
  - ساختار مناسبت‌ها معتبر نیست.
  - ساختار شناخت مشتری معتبر نیست.
  - ساختار فهرست معتبر نیست.
  - ثبت نشده / در دسترس نیست
  - پرونده قابل نمایش نیست
  - شناسه مشتری معتبر نیست. از فهرست مشتریان وارد شوید.
  - سند قابل نمایش نیست
  - بازه تاریخ نامعتبر

### Dashboard.aspx

- **Title attr:** نوبت‌دهی - نسخه جدید | **Menu:** in menu (base.Page seed)
- **Size/JS:** 148.8 KB markup; JS: family-selector-options.js (2KB), family-title-priority.js (6KB), dashboard-studio-v2.js (14KB), dashboard-booking-actions.js (31KB)
- **Headings:** مدیریت نوبت‌دهی / روزهای هفته / تنظیم ساعات کاری / مدیریت تعطیلات / پروژه‌های نوبت‌های روز / ثبت پروژه نوبت / ساعت کاری تنظیم نشده / نوبتی ثبت نشده / روز تعطیل
- **Static labels/buttons/columns:** تنظیم ساعات کاری / نوبت جدید / ثبت پروژه برای همه نوبت‌ها / برو به تاریخ / برو / برو به امروز / انصراف از عملیات / همه نوبت‌ها / فقط نوبت‌های خالی / نوبت‌های کنسل‌شده / به‌روزرسانی / بازه ساعات کاری / مدت زمان هر اسلات (دقیقه) / 5 دقیقه / 15 دقیقه / 30 دقیقه / 1 ساعت / 1.5 ساعت / 2 ساعت / 2.5 ساعت / 3 ساعت / انصراف / اعمال / افزودن تعطیلی / افزودن / لیست تعطیلات / بستن / فقط نوبت‌های فاقد پروژه / ثبت گروهی پروژه‌ها / بررسی مجدد / تأیید و ادامه / تنظیم ساعات / ویرایش / انتقال نوبت / ثبت نوبت مشابه / ثبت پروژه / پرداخت بیعانه / کنسل کردن / حذف / ساعت نوبت / مدت زمان / نام مشتری / نام فرزند / شماره آقا / شماره خانم / سن فرزند / مبلغ بیعانه / توضیحات / کاربر ثبت‌کننده / مشاهده پروژه / نحوه ثبت پروژه برای این مشتری / ثبت پروژه جدید این نوبت در یک پروژه مستقل ثبت شود.
- **Placeholders:** ۱۴۰۵/۰۴/۱۴ / ۱۴۰۵/۰۴/۱۵ / توضیحات (اختیاری)
- **Controls (id[type]):** gotoDateInput[input:text maxlength=10], workStart[input:time], workEnd[input:time], holidayDate[input:text maxlength=10], holidayDesc[input:text], st2DayProjectsOnlyMissing[input:checkbox]
- **API routes called (HTTP verb; authorization):** Setting/DefaultDepositAmount (GET; any authenticated); Schedule/Delete (DELETE; Roles = CoreStaffs); Setting/WorkingHours (PUT; any authenticated); Dashboard/Locations (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Dashboard/Halls (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Dashboard/DayCounts (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Dashboard/DaySchedules (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Holiday/GetAll (GET; Roles = CoreStaffs); Dashboard/GetScheduleFamilyInfo (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Holiday/Create (POST; Roles = CoreStaffs); Holiday/Delete (DELETE; Roles = CoreStaffs); Project/CreateGroupedProjectsForDaySchedules (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetAppointmentProjectOptions (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/AttachScheduleToProject (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Family/CreateFamilyWithDetails (POST; Roles = CoreStaffs); Schedule/Cancel (PATCH; Roles = CoreStaffs); Schedule/Update (PUT; Roles = CoreStaffs); Schedule/Create (POST; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - دریافت آمار ناموفق بود
  - ساعت شروع و پایان را وارد کنید.
  - ساعت شروع باید قبل از ساعت پایان باشد.
  - ابتدا یک سالن را انتخاب کنید
  - تاریخ تعطیلی را به شکل صحیح وارد کنید
  - سالن انتخابی در فهرست سالن‌های مجاز موجود نیست.
  - ناموفق بود.
  - ابتدا یک روز و سالن را انتخاب کنید.
  - اطلاعات قابل نمایش نیست
  - خطا در دریافت نوبت‌ها
  - پاسخ ثبت موفق بود؛ دریافت وضعیت نهایی نوبت‌ها ناموفق بود.
  - پاسخ بررسی پروژه‌های مشتری معتبر نیست.
  - فهرست پروژه‌های موجود معتبر نیست.
  - بررسی پروژه‌های مشتری ناموفق بود. لطفاً دوباره تلاش کنید.
  - اتصال نوبت ناموفق بود. وضعیت دوباره بررسی می‌شود.
  - اتصال ثبت شد، اما تازه‌سازی داشبورد ناموفق بود.
  - برای جلوگیری از ثبت تکراری، ابتدا وضعیت نوبت را دوباره بررسی کنید.
  - لطفاً حداقل یک فیلد را تکمیل کنید.
  - خطا در ارتباط با سرور
  - مبلغ پرداخت حضوری باید بزرگ‌تر از صفر باشد.
  - مبلغ لینک پرداخت باید بزرگ‌تر از صفر باشد.
  - متن پیامک اولیه را وارد کنید.
  - گیرنده پیامک را انتخاب کنید.
  - هنوز لوکیشنی تعریف نشده است. لطفاً از بخش اطلاعات پایه، لوکیشن اضافه کنید.
  - برای این لوکیشن سالنی تعریف نشده است. لطفاً از بخش اطلاعات پایه، سالن اضافه کنید.
  - دریافت نوبت‌ها ناموفق بود.
  - دریافت ناموفق
  - دریافت نوبت‌های کنسل‌شده ناموفق بود.
  - نوبت دیگر در فهرست کنسلی نیست؛ فهرست را به‌روز کنید.
  - روز یا سالن تغییر کرده است؛ دوباره انتخاب کنید.
  - اطلاعات زمان نوبت معتبر نیست.
  - این ساعت با یک نوبت فعال تداخل دارد؛ بازگردانی ممکن نیست.
  - بازگردانی انجام شد، اما دریافت مجدد تقویم ناموفق بود.
  - اطلاعات روز و سالن انتخابی هنوز آماده نیست.
  - روز تعطیل است یا اطلاعات معتبر در دسترس نیست.
  - برای همان مشتری نوبت جدید ثبت می‌شود و نوبت قبلی تغییر نمی‌کند.
  - در حال دریافت اطلاعات تقویم؛ پس از بارگذاری دوباره انتخاب کنید.
  - اطلاعات نوبت کامل نیست؛ صفحه را به‌روز کنید.
  - سالن یا روز تغییر کرده است؛ دوباره نوبت را انتخاب کنید.
  - ابتدا یک ساعت خالی مقصد را انتخاب کنید.

### DesignerProcessAlbum.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 64 KB markup; JS: forcmb.js (2KB), process-family-filter-v4.js (9KB), process-board-paging.js (4KB), designer-process-album-v3.js (17KB), mahya-kanban-mobile.js (16KB)
- **Headings:** آماده‌سازی آلبوم‌های پروژه
- **Static labels/buttons/columns:** فیلترهای بیشتر / جستجو / مشتری / ✓ اعمال فیلتر / ثبت‌کننده / طراح آلبوم / روزهای سپری‌شده در مرحله فعلی / وضعیت پروژه / زمان تحویل / {{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}} / ارسال به آقا / ارسال به خانم / بستن / ارسال / کد آلبوم / توضیحات / پیش‌نمایش / تاریخ/ساعت / ثبت لاگ جدید: / افزودن / بررسی صحت اطلاعات / لغو / ثبت / انصراف / مشاهده آلبوم‌ها / ارسال پیامک / حذف / آپلود / مشاهده کامل
- **Placeholders:** کد پروژه یا عنوان مشتری را وارد کنید / نام یا شماره موبایل مشتری... / مثلاً ۵ روز / متن پیامک را وارد کنید... / توضیحات طراحی آلبوم یا اقدام انجام‌شده را ثبت کنید... / لطفاً علت بازگشت پروژه را وارد کنید...
- **Controls (id[type]):** filterInput[input:search], photoProcess_familyDisplay[input:text], photoProcess_familysearchBox[input:text], filter_Causer[select], filter_Designer[select], filter_DayPastFromLastStep[input:number min=0], filter_ProjectForce[input:checkbox], ev3-only-overdue[input:checkbox], txtMessageText[textarea], chkFather[input:checkbox], chkMother[input:checkbox], newLogText[textarea], item1[input:checkbox], reasonInput[textarea], photo_selector-${index}[input:file], ${item.itemId}[input:checkbox]
- **API routes called (HTTP verb; authorization):** Project/SendSms (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetAlbums (GET; Roles = $"{CoreStaffs},{DesignTeam}"); Upload/CreateDesignerPhotoForProject (POST; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/AlbumDesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetAlbumDesignerStepsWithDetail (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetAllProjectsWithDetailForAlbumDesigner (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeAlbumStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetAllWorkerDesc (GET; Roles = AllStaffs); ProjectWorker/CreateWorkerDesc (POST; Roles = AllStaffs); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetInvoiceCreators (GET; Roles = AllStaffs); Family/GetAllFamilies (GET; Roles = AllStaffs); Project/ChangeStatus (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectWorker/ChangeDesignerStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/DesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeEditorStep (PATCH; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/EditorSetCheckListDone (PUT; Roles = $"{CoreStaffs},{EditTeam}"); BasicData/FailedProjectReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Failed (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - کد پروژه یا عنوان مشتری را وارد کنید
  - متن پیامک را وارد کنید...
  - لطفاً علت بازگشت پروژه را وارد کنید...
  - لطفاً متن پیام را وارد کنید
  - لطفاً منتظر بمانید ...
  - هنگام آپلود خطایی رخ داد
  - خطایی در ارسال درخواست رخ داده!
  - لطفاً توضیح را وارد کنید
  - خطا در دریافت مشتریان. دوباره جستجو کنید.
  - دریافت پروژه‌ها ناموفق بود.
  - فیلد تاریخ تحویل آلبوم در پاسخ لیست پروژه‌ها قابل تشخیص نیست؛ فیلتر تحویل‌گذشته اعمال نشد و پروژه‌ها پنهان نشده‌اند. برای فیلتر دقیق باید این داده در API لیست وجود داشته باشد.
  - دریافت اطلاعات آلبوم ممکن نیست.
  - بستن فیلترهای بیشتر
  - فیلترهای بیشتر
  - مرحله مجاز دیگری برای انتقال وجود ندارد
  - مرحله مقصد را انتخاب کنید. پروژه تا تأیید و ثبت موفق در مرحله فعلی می‌ماند.
  - فهرست علت‌های عدم موفقیت قابل دریافت نیست.
  - علت عدم موفقیت را انتخاب کنید
  - انتقال در سرور ثبت شد، اما دریافت مجدد برد ناموفق بود. صفحه را تازه‌سازی کنید.
  - پروژه یا مجوز انتقال تغییر کرده است. انصراف بزنید و دوباره انتخاب کنید.
  - سرویس تأیید مسئولیت در دسترس نیست.

### DesignerProcessPhoto.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 65.4 KB markup; JS: forcmb.js (2KB), process-family-filter-v4.js (9KB), process-board-paging.js (4KB), designer-process-photo-v3.js (16KB), mahya-kanban-mobile.js (16KB)
- **Headings:** آماده‌سازی عکس‌های پروژه
- **Static labels/buttons/columns:** فیلترهای بیشتر / جستجو / مشتری / ✓ اعمال فیلتر / ثبت‌کننده / طراح / روتوش‌کار / روزهای سپری‌شده در مرحله فعلی / وضعیت پروژه / زمان تحویل / بستن / {{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}} / ارسال به آقا / ارسال به خانم / ارسال / کد عکس / توضیحات / پیش‌نمایش / تاریخ/ساعت / افزودن توضیح جدید: / افزودن / بررسی صحت اطلاعات / تایید نهایی توسط سرپرست / بارگذاری مدارک مرتبط / لغو / ثبت / انصراف / مشاهده عکس‌ها / ارسال پیامک / حذف / آپلود / مشاهده کامل
- **Placeholders:** کد پروژه یا عنوان مشتری را وارد کنید / نام یا شماره موبایل مشتری... / مثلاً ۵ روز / متن پیامک را وارد کنید... / توضیح جدید را وارد کنید... / لطفاً علت بازگشت پروژه را وارد کنید...
- **Controls (id[type]):** filterInput[input:search], photoProcess_familyDisplay[input:text], photoProcess_familysearchBox[input:text], filter_Causer[select], filter_Designer[select], filter_DayPastFromLastStep[input:number min=0], filter_ProjectForce[input:checkbox], dp3-only-overdue[input:checkbox], filter_Family[select], txtMessageText[textarea], chkFather[input:checkbox], chkMother[input:checkbox], newLogText[textarea], item1[input:checkbox], item2[input:checkbox], item3[input:checkbox], reasonInput[textarea], photo_selector-${index}[input:file], ${item.itemId}[input:checkbox]
- **API routes called (HTTP verb; authorization):** Project/SendSms (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetPhotos (GET; Roles = $"{CoreStaffs},{DesignTeam}"); Upload/CreateDesignerPhotoForProject (POST; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/DesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetDesignerStepsWithDetail (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetAllProjectsWithDetailForDesigner (GET; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeDesignerStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/GetAllWorkerDesc (GET; Roles = AllStaffs); ProjectWorker/CreateWorkerDesc (POST; Roles = AllStaffs); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetInvoiceCreators (GET; Roles = AllStaffs); Family/GetAllFamilies (GET; Roles = AllStaffs); Project/ChangeStatus (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectWorker/ChangeEditorStep (PATCH; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/EditorSetCheckListDone (PUT; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/ChangeAlbumStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/AlbumDesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); BasicData/FailedProjectReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Failed (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - کد پروژه یا عنوان مشتری را وارد کنید
  - متن پیامک را وارد کنید...
  - توضیح جدید را وارد کنید...
  - لطفاً علت بازگشت پروژه را وارد کنید...
  - لطفاً متن پیام را وارد کنید
  - لطفاً منتظر بمانید ...
  - هنگام آپلود خطایی رخ داد
  - خطایی در ارسال درخواست رخ داده!
  - لطفاً توضیح را وارد کنید
  - خطا در دریافت مشتریان. دوباره جستجو کنید.
  - پروژه‌ای در این مرحله نیست
  - دریافت پروژه‌ها ناموفق بود.
  - مشخص نیست
  - تاریخ تحویل عکس در پاسخ فعلی API پروژه‌ها موجود نیست یا قابل تشخیص نیست؛ فیلتر «تحویل‌گذشته» بدون این اطلاعات نمی‌تواند نتیجه قطعی بدهد.
  - دریافت کد عکس‌ها ناموفق بود.
  - خطا در دریافت توضیحات
  - خطا در ارتباط با سرویس توضیحات.
  - بستن فیلترهای بیشتر
  - فیلترهای بیشتر
  - مرحله مجاز دیگری برای انتقال وجود ندارد
  - مرحله مقصد را انتخاب کنید. پروژه تا تأیید و ثبت موفق در مرحله فعلی می‌ماند.
  - فهرست علت‌های عدم موفقیت قابل دریافت نیست.
  - علت عدم موفقیت را انتخاب کنید
  - انتقال در سرور ثبت شد، اما دریافت مجدد برد ناموفق بود. صفحه را تازه‌سازی کنید.
  - پروژه یا مجوز انتقال تغییر کرده است. انصراف بزنید و دوباره انتخاب کنید.
  - سرویس تأیید مسئولیت در دسترس نیست.

### EditorProcessVideo.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 59 KB markup; JS: forcmb.js (2KB), process-family-filter-v4.js (9KB), process-board-paging.js (4KB), editor-process-video-v3.js (16KB), mahya-kanban-mobile.js (16KB)
- **Headings:** آماده‌سازی فیلم‌های پروژه
- **Static labels/buttons/columns:** فیلترهای بیشتر / جستجو / مشتری / ✓ اعمال فیلتر / ثبت‌کننده / تدوینگر / روزهای سپری‌شده در مرحله فعلی / وضعیت پروژه / زمان تحویل / {{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}} / ارسال به آقا / ارسال به خانم / بستن / ارسال / کد فیلم / توضیحات / تاریخ/ساعت / ثبت لاگ جدید: / افزودن / بررسی صحت اطلاعات / تایید نهایی توسط سرپرست / بارگذاری مدارک مرتبط / لغو / ثبت / انصراف / مشاهده فیلم ها / ارسال پیامک / // حذف // / مشاهده کامل
- **Placeholders:** کد پروژه یا عنوان مشتری را وارد کنید / نام یا شماره موبایل مشتری... / مثلاً ۵ روز / متن پیامک را وارد کنید... / توضیح تدوینگر یا اقدام انجام‌شده را بنویسید... / لطفاً علت بازگشت پروژه را وارد کنید...
- **Controls (id[type]):** filterInput[input:search], videoProcess_familyDisplay[input:text], videoProcess_familysearchBox[input:text], filter_Causer[select], filter_Editor[select], filter_DayPastFromLastStep[input:number min=0], filter_ProjectForce[input:checkbox], ev3-only-overdue[input:checkbox], txtMessageText[textarea], chkFather[input:checkbox], chkMother[input:checkbox], newLogText[textarea], item1[input:checkbox], item2[input:checkbox], item3[input:checkbox], reasonInput[textarea], ${item.itemId}[input:checkbox]
- **API routes called (HTTP verb; authorization):** Project/SendSms (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetVideos (GET; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/EditorSetCheckListDone (PUT; Roles = $"{CoreStaffs},{EditTeam}"); User/GetAllEditors (GET; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/GetEditorStepsWithDetail (GET; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/GetAllProjectsWithDetailForEditor (GET; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/ChangeEditorStep (PATCH; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/GetAllWorkerDesc (GET; Roles = AllStaffs); ProjectWorker/CreateWorkerDesc (POST; Roles = AllStaffs); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetInvoiceCreators (GET; Roles = AllStaffs); Family/GetAllFamilies (GET; Roles = AllStaffs); Project/ChangeStatus (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectWorker/ChangeDesignerStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/DesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeAlbumStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/AlbumDesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); BasicData/FailedProjectReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Failed (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - کد پروژه یا عنوان مشتری را وارد کنید
  - متن پیامک را وارد کنید...
  - لطفاً علت بازگشت پروژه را وارد کنید...
  - لطفاً متن پیام را وارد کنید
  - لطفاً منتظر بمانید ...
  - خطایی در ارسال درخواست رخ داده!
  - لطفاً توضیح را وارد کنید
  - خطا در دریافت مشتریان. دوباره جستجو کنید.
  - دریافت پروژه‌ها ناموفق بود.
  - مشخص نیست
  - تاریخ تحویل فیلم در پاسخ فعلی API لیست پروژه‌ها وجود ندارد یا قابل تشخیص نیست. فیلتر تحویل‌گذشته اجرا نشد و تمام پروژه‌ها نمایش داده شدند. تاریخ تحویل داخل جزئیات فیلم ممکن است موجود باشد.
  - خطا در ارتباط با سرویس فیلم‌های پروژه.
  - بستن فیلترهای بیشتر
  - فیلترهای بیشتر
  - مرحله مجاز دیگری برای انتقال وجود ندارد
  - مرحله مقصد را انتخاب کنید. پروژه تا تأیید و ثبت موفق در مرحله فعلی می‌ماند.
  - فهرست علت‌های عدم موفقیت قابل دریافت نیست.
  - علت عدم موفقیت را انتخاب کنید
  - انتقال در سرور ثبت شد، اما دریافت مجدد برد ناموفق بود. صفحه را تازه‌سازی کنید.
  - پروژه یا مجوز انتقال تغییر کرده است. انصراف بزنید و دوباره انتخاب کنید.
  - سرویس تأیید مسئولیت در دسترس نیست.

### FactorPaids.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 9.8 KB markup; JS: payments-excel-v3.js (6KB), factor-paids-v3.js (25KB)
- **Headings:** مدیریت پرداختی‌ها / فیلتر پرداختی‌ها / فهرست پرداختی‌ها / تراکنشی پیدا نشد
- **Static labels/buttons/columns:** خروجی اکسل / خروجی صفحه فعلی / تمام نتایج فیلترشده / فیلترهای بیشتر ⌄ / نوع تراکنش / جستجو / اعمال فیلتر / از تاریخ / تا تاریخ / روش پرداخت / مشتری / پاک کردن همه / ردیف / عنوان مشتری / مبلغ / شماره پیگیری / صندوق / بانک / تاریخ و ساعت تراکنش / ثبت‌کننده / تاریخ و ساعت ثبت / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد
- **Placeholders:** عبارت جستجو یا شماره پیگیری / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰ / نام، عنوان یا شماره همراه مشتری
- **Controls (id[type]):** filter_PaymentKind[select], filterInput[input:search], filter_From_Date[input], filter_To_Date[input], filter_PaidType[select], selector_familyDisplay[input:text], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** Pay/GetPayments (GET; Roles = CoreStaffs); Pay/GetPaymentBreakdown (GET; Roles = CoreStaffs); Pay/Delete (DELETE; Roles = CoreStaffs); BasicData/PayTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - پاسخ API پرداختی‌ها نامعتبر است
  - این پرداخت باطل شده است (حذف سند یا برگشت چک) و مبلغی از آن قابل استفاده نیست.
  - خطا در حذف پرداخت
  - خطا در ارتباط با سرور هنگام حذف
  - تعداد نتایج بیشتر از حد ایمن خروجی مرورگر است. فیلتر را محدودتر کنید.

### Family.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 8.3 KB markup; JS: family-excel-v2.js (6KB), family-v2.js (16KB)
- **Headings:** مدیریت مشتریان / فیلتر مشتریان / فهرست مشتریان / مشتری‌ای پیدا نشد
- **Static labels/buttons/columns:** خروجی اکسل / خروجی صفحه فعلی / تمام نتایج فیلترشده / فیلترهای بیشتر ⌄ / جستجو / اعمال فیلتر / از تاریخ ثبت / تا تاریخ ثبت / نحوه آشنایی / ثبت‌کننده / بیمارستان / فقط افراد غیرفعال نمایش مشتریان غیرفعال / پاک‌کردن همه / عنوان مشتری / نام کامل خانم / نام کامل آقا / موبایل خانم / موبایل آقا / تاریخ و ساعت ثبت / وضعیت / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد
- **Placeholders:** عنوان مشتری، نام یا شماره همراه / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰
- **Controls (id[type]):** filterInput[input:search], filter_From_Date[input:text], filter_To_Date[input:text], filter_InviteType[select], filter_Causer[select], filter_Hospital[select], filter_Archive[input:checkbox], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** Family/GetFamilies (GET; Roles = CoreStaffs); Family/Delete (DELETE; Roles = CoreStaffs); User/GetAllUsersForFamilyFilter (GET; Roles = CoreStaffs); BasicData/DiscoveryMethods (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/Hospitals (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - خطا در دریافت اطلاعات مشتریان
  - خطا در حذف مشتری
  - خطا در ارتباط با سرور
  - دریافت گزینه‌های فیلتر با خطا مواجه شد
  - خطا در تهیه خروجی اکسل.

### Follow.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 14.9 KB markup; JS: (inline only / none)
- **Static labels/buttons/columns:** اعمال فیلتر / انتخاب / خانواده / نوع / وضعیت / ثبت کننده / تاریخ و ساعت ایجاد / تاریخ آخرین پیگیری / آخرین پیگیری توسط / توضیحات آخرین پیگیری / عملیات / صفحه قبل / صفحه بعد / ادامه پیگیری / حذف
- **Placeholders:** جستجو... / آخرین پیگیری از تاریخ / آخرین پیگیری تا تاریخ / جستجوی خانواده...
- **Controls (id[type]):** filterInput[input:text], filter_From_Date[input], filter_To_Date[input], filter_Type[select], filterFollow_familysearchBox[input:text], filter_LastTrackBy[select], filter_ReasonFailure[select], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** Track/TrackDelete (POST; Roles = AllStaffs); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllUsers (GET; Roles = AllStaffs); BasicData/TrackFailureReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Track/ForGrid (POST; Roles = AllStaffs)
- **Validation / error / feedback strings found in code:**
  - خطا در دریافت داده‌ها

### InvoiceTemplateEditor.aspx

- **Title attr:** قالب فاکتور | **Menu:** NOT in menu (base.Page seed, ShowOnMenu=false)
- **Size/JS:** 18.2 KB markup; JS: studio-invoice-template.js (23KB), invoice-template-editor-v1.js (33KB)
- **Headings:** قالب فاکتور / چطور کار می‌کند؟ ۴ قدم ساده / طرح فاکتور / تنظیم فیلد / اطلاعاتی که می‌توان روی فاکتور گذاشت / جدول اقلام / ذخیره و امتحان / راهنمای قالب فاکتور / این بخش چه کاری می‌کند؟ / ۱. آپلود طرح / ۲. قرار دادن اطلاعات / ۳. جدول اقلام / ۴. ذخیره و امتحان
- **Static labels/buttons/columns:** ؟ راهنمای کامل / شروع کنیم / راهنمای کامل را ببینم / ۱ آپلود طرح تصویر و اندازه کاغذ / ۲ قرار دادن اطلاعات هر چیز کجا چاپ شود / ۳ جدول اقلام ردیف‌ها و ستون‌ها / ۴ ذخیره و امتحان دیدن خروجی / تلاش دوباره / اندازه کاغذ / جهت کاغذ / انتخاب تصویر (JPG / PNG) / حذف قالب / اندازه قلم / رنگ / چینش راست وسط چپ / پررنگ / واحد پول واحد سامانه تومان ریال / جداکننده هزارگان / نوشتن «تومان/ریال» / متن ثابت (مثلاً «امضای مشتری») / حذف این فیلد از طرح / رسم محدوده جدول / حداکثر ردیف در هر صفحه / حذف جدول / ذخیره قالب / دانلود PDF آزمایشی / دانلود PNG آزمایشی / پیش‌نمایش زنده با اطلاعات یک فاکتور واقعی / → مرحله قبل / مرحله بعد ← / ✕ بستن
- **Placeholders:** جستجوی مشتری یا شماره فاکتور
- **Controls (id[type]):** itpPaper[select], itpOrientation[select], itpFile[input:file], itpMaxRows[input:number min=1], itpSampleSearch[input:search], itpSample[select]
- **API routes called (HTTP verb; authorization):** InvoiceTemplate/Get (GET; Roles = CoreStaffs); InvoiceTemplate/Image (GET; Roles = CoreStaffs); InvoiceTemplate/PrintData (GET; Roles = CoreStaffs); Invoice/GetInvoices (GET; Roles = CoreStaffs); InvoiceTemplate/Save (POST; Policy = policy:Admin); InvoiceTemplate/Delete (DELETE; Policy = policy:Admin); InvoiceTemplate/Fields (GET; Policy = policy:Admin); Tag/GetAllForFamily (GET; any authenticated)
- **Validation / error / feedback strings found in code:**
  - پاسخ سرور نامعتبر است.
  - حجم فایل بیشتر از حد مجاز است.
  - خطای سرور؛ کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید.
  - خطا در ارتباط با سرور
  - اول تصویر طرح فاکتور را انتخاب کنید.
  - جدول حداقل یک ستون می‌خواهد.
  - نسبت ابعاد تصویر با کاغذ انتخاب‌شده یکی نیست و تصویر کشیده می‌شود. اندازه و جهت کاغذ را بررسی کنید.
  - حجم تصویر بیشتر از ۸ مگابایت است. آن را با فرمت JPG و کیفیت حدود ۹۰ ذخیره کنید.
  - طرح فعلی با تصویر جدید جایگزین شود؟ جای فیلدها و جدول حفظ می‌شود و تا وقتی ذخیره نکنید چیزی در سامانه عوض نمی‌شود.
  - این فایل تصویر سالمی نیست.
  - پاسخ فهرست فاکتورها نامعتبر است.
  - جدول اقلام تعریف نشده است؛ اقلام فاکتور چاپ نمی‌شوند.
  - جدول اقلام تعریف نشده و اقلام فاکتور چاپ نمی‌شوند. ذخیره شود؟
  - برای خروجی آزمایشی، یک فاکتور را از بالای پیش‌نمایش انتخاب کنید.

### Login.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 40.6 KB markup; JS: auth-session-v3.js (9KB), two-factor-ui-v3.js (6KB), auth-two-factor-v3.js (8KB), auth-password-v3.js (5KB), auth-landing-v3.js (1KB), studio-maintenance-v1.js (11KB), forgot-password.config.js (1KB), forgot-password.js (14KB)
- **Headings:** به سامانه مدیریت آتلیه خوش آمدید / ورود به سامانه / بازیابی رمز عبور
- **Static labels/buttons/columns:** نام کاربری / رمز عبور / کد امنیتی / کد جدید / کد برنامه تأیید هویت / مرا به خاطر بسپار (روی کامپیوتر مشترک فعال نکنید) / رمز عبورم را فراموش کرده‌ام / ورود به پنل / انصراف / شماره موبایل / ارسال کد تأیید / کد تأیید / تأیید و ارسال رمز موقت / ارسال مجدد کد / ویرایش شماره / رمز عبور جدید / تکرار رمز عبور جدید / ذخیرهٔ رمز جدید / بازگشت به کد / بستن
- **Placeholders:** نام کاربری خود را وارد کنید / رمز عبور خود را وارد کنید / کد داخل تصویر را وارد کنید / کد ۶ رقمی / کد تأیید
- **Controls (id[type]):** username[input:text], password[input:password], captcha-code[input:text maxlength=6], platform-code[input:text maxlength=7], remember-me[input:checkbox], recovery-mobile[input:tel maxlength=13], recovery-code[input:text maxlength=8], recovery-password[input:password maxlength=64], recovery-password-confirm[input:password maxlength=64]
- **API routes called (HTTP verb; authorization):** Authentication/SelectRole (POST; [AllowAnonymous]); Authentication/Login (POST; [AllowAnonymous]); Authentication/GenerateCaptcha (POST; [AllowAnonymous]); Setting/StudioName (GET; [AllowAnonymous]); Session/Options (GET; [AllowAnonymous]); Session/ExchangeImpersonation (POST; [AllowAnonymous]); Session/Refresh (POST; [AllowAnonymous]); Session/EndImpersonation (POST; any authenticated); Session/Logout (POST; [AllowAnonymous]); Authentication/SendResetPasswordOTP (POST; [AllowAnonymous]); Authentication/ResetPasswordByOTP (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - نام کاربری خود را وارد کنید
  - رمز عبور خود را وارد کنید
  - کد داخل تصویر را وارد کنید
  - لطفاً نام کاربری را وارد نمایید
  - لطفاً کلمه عبور را وارد نمایید
  - لطفاً کد امنیتی را وارد نمایید
  - نقش خود را انتخاب کنید
  - برای حساب مدیر الزامی می‌شود.
  - خطایی در ارسال درخواست رخ داده. لحظاتی دیگر تلاش کنید
  - این کد را با برنامهٔ تأیید هویت (مثل Google Authenticator) اسکن کنید، سپس کد ۶ رقمی را وارد کنید.
  - اگر اسکن ممکن نیست، این کلید را دستی وارد کنید:
  - کد ۶ رقمی را وارد کنید.
  - کدهای پشتیبان را همین حالا ذخیره کنید. دیگر نمایش داده نمی‌شوند.
  - کپی در این مرورگر ممکن نیست؛ کدها را دانلود کنید.
  - یکی از کدهای پشتیبان استفاده‌نشده را وارد کنید.
  - کد ۶ رقمی برنامهٔ تأیید هویت را وارد کنید.
  - کد را کامل وارد کنید.
  - ورود دومرحله‌ای برای حساب مدیر الزامی است.
  - یک نویسهٔ تکراری نباشد
  - ، برقرار نیست
  - رمز عبور شما باید تغییر کند. برای ادامه رمز دلخواه خودتان را بگذارید.
  - این مورد برقرار نیست:
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.
  - در انجام درخواست مشکلی رخ داد. لطفاً دوباره تلاش کنید.
  - شماره موبایل باید به صورت 09 و شامل 11 رقم باشد.
  - لطفاً 30 ثانیه صبر کنید …
  - ارسال کد انجام نشد. لطفاً دوباره تلاش کنید.
  - تنظیمات API بازیابی کامل نیست.
  - کد تایید معتبر را وارد کنید.
  - کد تایید صحیح نیست یا اعتبار آن تمام شده است.

### LoginAuditLogs.aspx

- **Title attr:** گزارش ورود کاربران | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 16.4 KB markup; JS: login-audit-v3.js (24KB)
- **Headings:** گزارش ورود کاربران / فیلتر گزارش / خلاصه وضعیت ورود / روند روزانه / به تفکیک نتیجه / به تفکیک روش ورود / IPهای با بیشترین تلاش ناموفق / نام کاربری/موبایل با بیشترین تلاش ناموفق / فهرست ورودها و رویدادها
- **Static labels/buttons/columns:** بازنشانی (۳۰ روز اخیر) / از تاریخ / تا تاریخ / نوع رویداد / روش ورود / نتیجه / وضعیت دقیق / جستجو / آدرس IP دقیق / اعمال / اعمال فیلتر / تلاش دوباره / زمان / کاربر / روش / نتیجه / رویداد / سمت / آدرس IP / مرورگر / دستگاه / صفحه قبل / تعداد نمایش ۱۰ ۲۰ ۵۰ ۱۰۰ / صفحه بعد
- **Placeholders:** انتخاب تاریخ شروع / انتخاب تاریخ پایان / نام کاربری، موبایل یا آدرس IP ... / مثلاً 203.0.113.7
- **Controls (id[type]):** lalFromDate[input:text], lalToDate[input:text], lalCategory[select], lalMethod[select], lalResult[select], lalOutcome[select], lalSearch[input:search maxlength=100], lalIp[input:text maxlength=45], lalPageSize[select]
- **API routes called (HTTP verb; authorization):** LoginAudit/Logs (GET; Roles = CoreStaffs); LoginAudit/Summary (GET; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - نمودار روزانه ورود موفق و ناموفق
  - سمت نامعتبر
  - کد یکبار مصرف نامعتبر
  - تاریخ شروع معتبر نیست (مثال: ۱۴۰۵/۰۹/۰۱).
  - تاریخ پایان معتبر نیست (مثال: ۱۴۰۵/۰۹/۳۰).
  - تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.
  - بازه گزارش نمی‌تواند بیشتر از
  - فقط ناموفق
  - دریافت گزارش با خطا مواجه شد.
  - پاسخ سرویس گزارش ورود معتبر نیست.
  - دریافت گزارش ورود با خطا مواجه شد. لطفاً دوباره تلاش کنید.
  - دریافت خلاصه گزارش با خطا مواجه شد.
  - داده‌ای نیست
  - تلاش ناموفقی ثبت نشده است
  - ، ناموفق:

### Logout.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.3 KB markup; JS: (inline only / none)
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### LoyaltyCampaigns.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.8 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), loyalty-app.js (41KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** داشبورد باشگاه / اعضای باشگاه / کمپین‌ها و آفرها / تراکنش‌ها و گزارش‌ها / تنظیمات باشگاه / راهنمای آموزشی / آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه / ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز / پرونده وفاداری و پاداش‌های هر خانواده / قوانین باشگاه و پیامک‌ها / تاریخچه کامل عملیات باشگاه / آموزش / در انتظار / واجد شرایط / پاداش صادر شده / رد شده / برگشت خورده / اعتبار / امتیاز / کوپن / صدور / ایجاد / مصرف / اصلاح مدیریتی / برگشت / انقضا / اولین پروژه تسویه‌شده مشتری معرفی‌شده / تکمیل سومین پروژه / بازگشت مشتری غیرفعال / مناسبت و تولد / اختصاص دستی / هر دو طرف / معرف / مشتری / ارتباط با سرور در دسترس نیست. / عملیات انجام نشد. / ارتباط با سرور برقرار نشد. / باشگاه مشتریان / ✦ کمپین جدید / صفحات باشگاه / تلاش دوباره / قبلی / بعدی / خانواده‌های ثبت‌شده / معرفی‌های موفق / پس از تأیید شرایط / اعتبار قابل مصرف / جمع موجودی اعضا / جوایز صادرشده / اعتبار، امتیاز و کوپن / دریافت اطلاعات انجام نشد. / جست‌وجوی اعضا / عنوان خانواده، کد معرف یا موبایل / وضعیت / خانواده / فعال / غیرفعال / جزئیات / کد معرف / مشاهده پرونده / دریافت اعضا انجام نشد. / بستن / اصلاح موجودی / دریافت کمپین‌ها انجام نشد. / ＋ کمپین جدید / مشاهده جزئیات / تعریف کمپین / گیرندگان / نوع جایزه / بازبینی / کمپین بدون عنوان / انصراف / مرحله قبل / ثبت کمپین / مرحله بعد / عنوان کمپین را وارد کنید. / حداقل یک جایزه معتبر مشخص کنید. / محدودیت‌ها معتبر نیستند. / کمپین ثبت شد. / وضعیت کمپین تغییر کرد. / ＋ اصلاح موجودی
- **API routes called (HTTP verb; authorization):** Setting/LoyaltyClubEnabled (GET; any authenticated); Loyalty/CreateCampaign (POST; Policy = policy:Admin); Loyalty/SetCampaignActive (PUT; Policy = policy:Admin); Loyalty/AdjustBalance (POST; Policy = policy:Admin); Loyalty/Settings (PUT; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - ارتباط با سرور در دسترس نیست.
  - عنوان کمپین را وارد کنید.
  - حداقل یک جایزه معتبر مشخص کنید.
  - محدودیت‌ها معتبر نیستند.
  - جست‌وجوی خانواده (حداقل دو حرف)
  - علت اصلاح را وارد کنید
  - ابتدا خانواده را انتخاب کنید.
  - مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.
  - مقادیر عددی تنظیمات معتبر نیستند.

### LoyaltyDashboard.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.8 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), loyalty-app.js (41KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** داشبورد باشگاه / اعضای باشگاه / کمپین‌ها و آفرها / تراکنش‌ها و گزارش‌ها / تنظیمات باشگاه / راهنمای آموزشی / آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه / ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز / پرونده وفاداری و پاداش‌های هر خانواده / قوانین باشگاه و پیامک‌ها / تاریخچه کامل عملیات باشگاه / آموزش / در انتظار / واجد شرایط / پاداش صادر شده / رد شده / برگشت خورده / اعتبار / امتیاز / کوپن / صدور / ایجاد / مصرف / اصلاح مدیریتی / برگشت / انقضا / اولین پروژه تسویه‌شده مشتری معرفی‌شده / تکمیل سومین پروژه / بازگشت مشتری غیرفعال / مناسبت و تولد / اختصاص دستی / هر دو طرف / معرف / مشتری / ارتباط با سرور در دسترس نیست. / عملیات انجام نشد. / ارتباط با سرور برقرار نشد. / باشگاه مشتریان / ✦ کمپین جدید / صفحات باشگاه / تلاش دوباره / قبلی / بعدی / خانواده‌های ثبت‌شده / معرفی‌های موفق / پس از تأیید شرایط / اعتبار قابل مصرف / جمع موجودی اعضا / جوایز صادرشده / اعتبار، امتیاز و کوپن / دریافت اطلاعات انجام نشد. / جست‌وجوی اعضا / عنوان خانواده، کد معرف یا موبایل / وضعیت / خانواده / فعال / غیرفعال / جزئیات / کد معرف / مشاهده پرونده / دریافت اعضا انجام نشد. / بستن / اصلاح موجودی / دریافت کمپین‌ها انجام نشد. / ＋ کمپین جدید / مشاهده جزئیات / تعریف کمپین / گیرندگان / نوع جایزه / بازبینی / کمپین بدون عنوان / انصراف / مرحله قبل / ثبت کمپین / مرحله بعد / عنوان کمپین را وارد کنید. / حداقل یک جایزه معتبر مشخص کنید. / محدودیت‌ها معتبر نیستند. / کمپین ثبت شد. / وضعیت کمپین تغییر کرد. / ＋ اصلاح موجودی
- **API routes called (HTTP verb; authorization):** Setting/LoyaltyClubEnabled (GET; any authenticated); Loyalty/CreateCampaign (POST; Policy = policy:Admin); Loyalty/SetCampaignActive (PUT; Policy = policy:Admin); Loyalty/AdjustBalance (POST; Policy = policy:Admin); Loyalty/Settings (PUT; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - ارتباط با سرور در دسترس نیست.
  - عنوان کمپین را وارد کنید.
  - حداقل یک جایزه معتبر مشخص کنید.
  - محدودیت‌ها معتبر نیستند.
  - جست‌وجوی خانواده (حداقل دو حرف)
  - علت اصلاح را وارد کنید
  - ابتدا خانواده را انتخاب کنید.
  - مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.
  - مقادیر عددی تنظیمات معتبر نیستند.

### LoyaltyGuide.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.7 KB markup; JS: (inline only / none)
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### LoyaltyMembers.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.8 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), loyalty-app.js (41KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** داشبورد باشگاه / اعضای باشگاه / کمپین‌ها و آفرها / تراکنش‌ها و گزارش‌ها / تنظیمات باشگاه / راهنمای آموزشی / آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه / ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز / پرونده وفاداری و پاداش‌های هر خانواده / قوانین باشگاه و پیامک‌ها / تاریخچه کامل عملیات باشگاه / آموزش / در انتظار / واجد شرایط / پاداش صادر شده / رد شده / برگشت خورده / اعتبار / امتیاز / کوپن / صدور / ایجاد / مصرف / اصلاح مدیریتی / برگشت / انقضا / اولین پروژه تسویه‌شده مشتری معرفی‌شده / تکمیل سومین پروژه / بازگشت مشتری غیرفعال / مناسبت و تولد / اختصاص دستی / هر دو طرف / معرف / مشتری / ارتباط با سرور در دسترس نیست. / عملیات انجام نشد. / ارتباط با سرور برقرار نشد. / باشگاه مشتریان / ✦ کمپین جدید / صفحات باشگاه / تلاش دوباره / قبلی / بعدی / خانواده‌های ثبت‌شده / معرفی‌های موفق / پس از تأیید شرایط / اعتبار قابل مصرف / جمع موجودی اعضا / جوایز صادرشده / اعتبار، امتیاز و کوپن / دریافت اطلاعات انجام نشد. / جست‌وجوی اعضا / عنوان خانواده، کد معرف یا موبایل / وضعیت / خانواده / فعال / غیرفعال / جزئیات / کد معرف / مشاهده پرونده / دریافت اعضا انجام نشد. / بستن / اصلاح موجودی / دریافت کمپین‌ها انجام نشد. / ＋ کمپین جدید / مشاهده جزئیات / تعریف کمپین / گیرندگان / نوع جایزه / بازبینی / کمپین بدون عنوان / انصراف / مرحله قبل / ثبت کمپین / مرحله بعد / عنوان کمپین را وارد کنید. / حداقل یک جایزه معتبر مشخص کنید. / محدودیت‌ها معتبر نیستند. / کمپین ثبت شد. / وضعیت کمپین تغییر کرد. / ＋ اصلاح موجودی
- **API routes called (HTTP verb; authorization):** Setting/LoyaltyClubEnabled (GET; any authenticated); Loyalty/CreateCampaign (POST; Policy = policy:Admin); Loyalty/SetCampaignActive (PUT; Policy = policy:Admin); Loyalty/AdjustBalance (POST; Policy = policy:Admin); Loyalty/Settings (PUT; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - ارتباط با سرور در دسترس نیست.
  - عنوان کمپین را وارد کنید.
  - حداقل یک جایزه معتبر مشخص کنید.
  - محدودیت‌ها معتبر نیستند.
  - جست‌وجوی خانواده (حداقل دو حرف)
  - علت اصلاح را وارد کنید
  - ابتدا خانواده را انتخاب کنید.
  - مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.
  - مقادیر عددی تنظیمات معتبر نیستند.

### LoyaltyReferrals.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.9 KB markup; JS: (inline only / none)
- **Headings:** گزارش معرفی‌ها جابه‌جا شده است
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### LoyaltySettings.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.8 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), loyalty-app.js (41KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** داشبورد باشگاه / اعضای باشگاه / کمپین‌ها و آفرها / تراکنش‌ها و گزارش‌ها / تنظیمات باشگاه / راهنمای آموزشی / آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه / ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز / پرونده وفاداری و پاداش‌های هر خانواده / قوانین باشگاه و پیامک‌ها / تاریخچه کامل عملیات باشگاه / آموزش / در انتظار / واجد شرایط / پاداش صادر شده / رد شده / برگشت خورده / اعتبار / امتیاز / کوپن / صدور / ایجاد / مصرف / اصلاح مدیریتی / برگشت / انقضا / اولین پروژه تسویه‌شده مشتری معرفی‌شده / تکمیل سومین پروژه / بازگشت مشتری غیرفعال / مناسبت و تولد / اختصاص دستی / هر دو طرف / معرف / مشتری / ارتباط با سرور در دسترس نیست. / عملیات انجام نشد. / ارتباط با سرور برقرار نشد. / باشگاه مشتریان / ✦ کمپین جدید / صفحات باشگاه / تلاش دوباره / قبلی / بعدی / خانواده‌های ثبت‌شده / معرفی‌های موفق / پس از تأیید شرایط / اعتبار قابل مصرف / جمع موجودی اعضا / جوایز صادرشده / اعتبار، امتیاز و کوپن / دریافت اطلاعات انجام نشد. / جست‌وجوی اعضا / عنوان خانواده، کد معرف یا موبایل / وضعیت / خانواده / فعال / غیرفعال / جزئیات / کد معرف / مشاهده پرونده / دریافت اعضا انجام نشد. / بستن / اصلاح موجودی / دریافت کمپین‌ها انجام نشد. / ＋ کمپین جدید / مشاهده جزئیات / تعریف کمپین / گیرندگان / نوع جایزه / بازبینی / کمپین بدون عنوان / انصراف / مرحله قبل / ثبت کمپین / مرحله بعد / عنوان کمپین را وارد کنید. / حداقل یک جایزه معتبر مشخص کنید. / محدودیت‌ها معتبر نیستند. / کمپین ثبت شد. / وضعیت کمپین تغییر کرد. / ＋ اصلاح موجودی
- **API routes called (HTTP verb; authorization):** Setting/LoyaltyClubEnabled (GET; any authenticated); Loyalty/CreateCampaign (POST; Policy = policy:Admin); Loyalty/SetCampaignActive (PUT; Policy = policy:Admin); Loyalty/AdjustBalance (POST; Policy = policy:Admin); Loyalty/Settings (PUT; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - ارتباط با سرور در دسترس نیست.
  - عنوان کمپین را وارد کنید.
  - حداقل یک جایزه معتبر مشخص کنید.
  - محدودیت‌ها معتبر نیستند.
  - جست‌وجوی خانواده (حداقل دو حرف)
  - علت اصلاح را وارد کنید
  - ابتدا خانواده را انتخاب کنید.
  - مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.
  - مقادیر عددی تنظیمات معتبر نیستند.

### LoyaltyTransactions.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 0.8 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), loyalty-app.js (41KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** داشبورد باشگاه / اعضای باشگاه / کمپین‌ها و آفرها / تراکنش‌ها و گزارش‌ها / تنظیمات باشگاه / راهنمای آموزشی / آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه / ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز / پرونده وفاداری و پاداش‌های هر خانواده / قوانین باشگاه و پیامک‌ها / تاریخچه کامل عملیات باشگاه / آموزش / در انتظار / واجد شرایط / پاداش صادر شده / رد شده / برگشت خورده / اعتبار / امتیاز / کوپن / صدور / ایجاد / مصرف / اصلاح مدیریتی / برگشت / انقضا / اولین پروژه تسویه‌شده مشتری معرفی‌شده / تکمیل سومین پروژه / بازگشت مشتری غیرفعال / مناسبت و تولد / اختصاص دستی / هر دو طرف / معرف / مشتری / ارتباط با سرور در دسترس نیست. / عملیات انجام نشد. / ارتباط با سرور برقرار نشد. / باشگاه مشتریان / ✦ کمپین جدید / صفحات باشگاه / تلاش دوباره / قبلی / بعدی / خانواده‌های ثبت‌شده / معرفی‌های موفق / پس از تأیید شرایط / اعتبار قابل مصرف / جمع موجودی اعضا / جوایز صادرشده / اعتبار، امتیاز و کوپن / دریافت اطلاعات انجام نشد. / جست‌وجوی اعضا / عنوان خانواده، کد معرف یا موبایل / وضعیت / خانواده / فعال / غیرفعال / جزئیات / کد معرف / مشاهده پرونده / دریافت اعضا انجام نشد. / بستن / اصلاح موجودی / دریافت کمپین‌ها انجام نشد. / ＋ کمپین جدید / مشاهده جزئیات / تعریف کمپین / گیرندگان / نوع جایزه / بازبینی / کمپین بدون عنوان / انصراف / مرحله قبل / ثبت کمپین / مرحله بعد / عنوان کمپین را وارد کنید. / حداقل یک جایزه معتبر مشخص کنید. / محدودیت‌ها معتبر نیستند. / کمپین ثبت شد. / وضعیت کمپین تغییر کرد. / ＋ اصلاح موجودی
- **API routes called (HTTP verb; authorization):** Setting/LoyaltyClubEnabled (GET; any authenticated); Loyalty/CreateCampaign (POST; Policy = policy:Admin); Loyalty/SetCampaignActive (PUT; Policy = policy:Admin); Loyalty/AdjustBalance (POST; Policy = policy:Admin); Loyalty/Settings (PUT; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - ارتباط با سرور در دسترس نیست.
  - عنوان کمپین را وارد کنید.
  - حداقل یک جایزه معتبر مشخص کنید.
  - محدودیت‌ها معتبر نیستند.
  - جست‌وجوی خانواده (حداقل دو حرف)
  - علت اصلاح را وارد کنید
  - ابتدا خانواده را انتخاب کنید.
  - مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.
  - مقادیر عددی تنظیمات معتبر نیستند.

### ManageCheque.aspx

- **Title attr:** مدیریت چک‌ها | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 12.3 KB markup; JS: manage-cheque-excel.js (6KB), manage-cheque-v3.js (29KB)
- **Headings:** مدیریت چک‌ها / فیلتر چک‌ها / فهرست چک‌های دریافتی / چکی پیدا نشد / مدیریت چک
- **Static labels/buttons/columns:** خروجی اکسل / خروجی صفحه فعلی / تمام نتایج فیلترشده / فیلترهای بیشتر ⌄ / جستجو / اعمال فیلتر / مشتری / سررسید از تاریخ / سررسید تا تاریخ / وضعیت چک / حداقل مبلغ ( ریال ) / حداکثر مبلغ ( ریال ) / پاک‌کردن همه / مبلغ ( ریال ) / صاحب چک / شماره چک / تاریخ سررسید / وضعیت / تاریخ و ساعت ثبت / ثبت‌کننده / کد پروژه / عملیات / صفحه قبل / تعداد نمایش ۵ ۱۰ ۲۰ ۵۰ / صفحه بعد / مبلغ ( ریال ) * / صاحب چک * / بانک * / شعبه بانک / شماره چک * / تاریخ سررسید شمسی * / توضیحات / وضعیت جدید * / تاریخ وصول * / حساب مقصد * / علت تغییر وضعیت * / دلیل حذف * / انصراف / ذخیره تغییرات
- **Placeholders:** شماره چک، صاحب چک، مشتری یا کد پروژه / نام یا شماره موبایل مشتری / ۱۴۰۵/۰۸/۰۱ / ۱۴۰۵/۰۸/۳۰ / از مبلغ / تا مبلغ / ۱۴۰۵/۰۹/۲۰ / دلیل تغییر وضعیت را بنویسید
- **Controls (id[type]):** stcSearch[input:search], stcCustomerInput[input:text], stcDueFrom[input:text maxlength=10], stcDueTo[input:text maxlength=10], stcStatus[select], stcAmountMin[input:text], stcAmountMax[input:text], stcPageSize[select], stcEditAmount[input required], stcEditOwner[input required maxlength=200], stcEditBank[input required maxlength=120], stcEditBranch[input maxlength=150], stcEditNumber[input required maxlength=64], stcEditDueDate[input required maxlength=10], stcEditDesc[textarea maxlength=1000], stcNewStatus[select required], stcClearedDate[input maxlength=10], stcCashBank[select], stcStatusNote[textarea maxlength=1000], stcDeleteReason[textarea maxlength=1000]
- **API routes called (HTTP verb; authorization):** Pay/GetCheques (GET; Roles = CoreStaffs); Pay/UpdateCheque (POST; Roles = CoreStaffs); Pay/ChangeChequeStatus (POST; Roles = CoreStaffs); Pay/DeleteCheque (POST; Roles = CoreStaffs); Pay/GetChequeHistory (GET; Roles = CoreStaffs); Family/GetAllFamilies (GET; Roles = AllStaffs); BasicData/FundAndBanks (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - تابع ajaxGet در Master موجود نیست.
  - تابع ajaxPost در Master موجود نیست.
  - درخواست ناموفق بود.
  - تعداد کل نتایج نامعتبر است.
  - تاریخ شروع سررسید معتبر نیست.
  - تاریخ پایان سررسید معتبر نیست.
  - مبلغ فیلتر باید عدد صحیح معتبر باشد.
  - حداقل مبلغ نباید از حداکثر بیشتر باشد.
  - حداقل مبلغ
  - حداکثر مبلغ
  - خطای ارتباط با سرور
  - فهرست حساب‌های مقصد دریافت نشد؛ ثبت وضعیت پاس‌شده ممکن نیست.
  - مبلغ چک باید عدد صحیح بزرگ‌تر از صفر باشد.
  - تاریخ سررسید معتبر نیست.
  - صاحب چک، بانک و شماره چک الزامی هستند.
  - دلیل تغییر وضعیت الزامی است.
  - این تغییر وضعیت مجاز نیست.
  - برای وصول چک، تاریخ وصول و حساب مقصد الزامی هستند.
  - دلیل حذف چک الزامی است.
  - دریافت تاریخچه ناموفق بود:
  - خطای ارتباط
  - دسترسی خروجی اکسل فقط برای مدیریت مجاز است.
  - حجم نتایج از حد مجاز خروجی سمت مرورگر بیشتر است؛ خروجی سمت سرور نیاز است.
  - صفحه‌بندی API در خروجی اکسل نامعتبر است.

### ManageInvoice.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 9.8 KB markup; JS: forcmb.js (1KB), forcmb.js (2KB), invoice-excel-v3.js (6KB), studio-invoice-template.js (23KB), manage-invoice-v3.js (18KB)
- **Headings:** مدیریت فاکتورها / فیلتر فاکتورها / فهرست فاکتورها / فاکتوری پیدا نشد
- **Static labels/buttons/columns:** خروجی اکسل / خروجی صفحه فعلی / تمام نتایج فیلترشده / فیلترهای بیشتر ⌄ / جستجوی فاکتور / اعمال فیلتر / از تاریخ ثبت / تا تاریخ ثبت / ثبت‌کننده / مشتری / جستجو / پاک‌کردن همه / شماره فاکتور / عنوان مشتری / تاریخ ثبت / مجموع فاکتور / مجموع تخفیف / مبلغ قابل پرداخت / مانده بدهی فاکتور / مانده بدهی پروژه / مانده بدهی کل / وضعیت مالی / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد
- **Placeholders:** شماره فاکتور یا عبارت جستجو / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰ / نام یا شماره همراه مشتری
- **Controls (id[type]):** filterInput[input:search], filter_From_Date[input], filter_To_Date[input], filter_Causer[select], selector_familyDisplay[input:text], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** BasicData/Hospitals (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetInvoiceCreators (GET; Roles = AllStaffs); InvoiceTemplate/Get (GET; Roles = CoreStaffs); InvoiceTemplate/Image (GET; Roles = CoreStaffs); InvoiceTemplate/PrintData (GET; Roles = CoreStaffs); Invoice/GetInvoices (GET; Roles = CoreStaffs); Invoice/Delete (DELETE; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - پاسخ سرور نامعتبر است.
  - حجم فایل بیشتر از حد مجاز است.
  - خطای سرور؛ کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید.
  - خطا در ارتباط با سرور
  - پاسخ API فاکتورها نامعتبر است
  - خطا در دریافت اطلاعات فاکتورها
  - خطا در حذف فاکتور
  - شناسه فاکتور برای چاپ معتبر نیست
  - تعداد نتایج از سقف ایمن خروجی مرورگر بیشتر است؛ فیلتر را محدودتر کنید.

### ManagementReports.aspx

- **Title attr:** گزارش‌های مدیریتی آتلیه | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 9.5 KB markup; JS: studio-reports-config-v1.js (1KB), studio-reports-api-v1.js (6KB), studio-reports-v1.js (54KB), execution-workspace-v2.js (28KB)
- **Headings:** گزارش‌های مدیریتی / نمای کلی عملکرد آتلیه / فیلترهای این گزارش / روند تغییرات / ترکیب عملکرد / جزئیات گزارش
- **Static labels/buttons/columns:** چاپ گزارش / خروجی اکسل / سال گزارش / ماه / پاک کردن فیلترها / جستجو / اعمال فیلتر / روند / میله‌ای / جدول / کارت‌ها / اکسل / نمایش 10 20 50 ردیف
- **Placeholders:** جستجو در اطلاعات گزارش...
- **Controls (id[type]):** srYear[select], srMonth[select], srSearch[input:search], srPageSize[select]
- **API routes called (HTTP verb; authorization):** Report/Invoices (GET; Roles = CoreStaffs); Report/Payments (GET; Roles = CoreStaffs); Report/Expenses (GET; Policy = policy:Admin); Report/Appointments (GET; Roles = CoreStaffs); Report/Production (GET; Roles = CoreStaffs); Report/Cheques (GET; Policy = policy:Admin); Report/Tracking (GET; Roles = CoreStaffs); Report/Lookups (GET; Roles = CoreStaffs); ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - انتخاب عکس بالاتر از حداقل
  - انتخاب بالاتر از حداقل
  - توزیع تعداد انتخابی بیش از حداقل براساس مدت نوبت و پلکان پرداخت مربوطه
  - پروژه‌های بالاتر از حداقل
  - بیشترین هزینه
  - پرونده‌های باز، بسته، موفق و ناموفق به تفکیک نوع پیگیری و مسئول
  - اطلاعات موجود نیست
  - برای این گزارش هنوز داده‌ای موجود نیست
  - +(/ناموفق|بدهکار|سررسید|بله|برگشت/.test(t)?
  - دسترسی به این گزارش مجاز نیست
  - این گزارش هنوز به داده‌های سامانه متصل نشده است؛ قواعد محاسبه آن باید ابتدا مشخص و در بک‌اند پیاده‌سازی شود.
  - انتساب مبلغ فاکتور به سالن باید طبق قانون گزارش‌گیری توافق‌شده انجام شود.
  - ساختار داده گزارش معتبر نیست
  - اتصال سرور، دسترسی کاربر و پاسخ API را بررسی کنید. در صفحه خطای فنی خام نمایش داده نمی‌شود.
  - خروجی کامل اکسل از سرور دریافت نشد. لطفاً بعداً تلاش کنید.
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### ManageProject.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 77.5 KB markup; JS: forcmb.js (2KB), studio-contract-print.js (15KB), manage-project-v2.js (19KB), manage-project-filter-unified.js (1KB), mahya-kanban-mobile.js (16KB), manage-project-payment-refresh-v3.js (3KB)
- **Headings:** مدیریت پروژه‌ها / فیلتر پروژه‌ها
- **Static labels/buttons/columns:** فیلترهای بیشتر ⌄ / جستجو / اعمال فیلتر / از تاریخ / تا تاریخ / مشتری / ثبت‌کننده / نوع پروژه / مرحله آماده‌سازی عکس / مرحله آماده‌سازی فیلم / مرحله آماده‌سازی آلبوم / روتوش‌کار / تدوینگر / طراح آلبوم / پروژه‌های نیازمند تخصیص نیرو / بدهکار / فوری / عدم تأیید قوانین / عدم ارسال پیامک / برد کانبان / نمای لیستی / ارسال پیامک / {{عنوان خانواده}}-{{مبلغ بدهی}}-{{لینک پرداخت}} / ارسال به آقا / ارسال به خانم / بستن / ارسال / انصراف / ثبت علت و انتقال / لغو / ثبت / علت: / توضیحات تکمیلی: / تایید / چک لیست / ${item.debt ? `پرداختی بدهی` : `بیعانه`} / ثبت فاکتور / رفرش ستون
- **Placeholders:** کد پروژه، عنوان یا نام مشتری (Enter) / از تاریخ / تا تاریخ / نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید / متن پیامک را وارد کنید... / لطفاً علت عدم موفقیت پروژه را وارد کنید...
- **Controls (id[type]):** filterInput[input:text], filter_From_Date[input], filter_To_Date[input], mProject_familyDisplay[input:text], filter_Causer[select], filter_ProjectType[select], filter_StepPic[select], filter_StepVideo[select], filter_StepAlbum[select], filter_StepDesignerPic[select], filter_StepEditorVideo[select], filter_StepDesignerAlbum[select], pmv2MissingAssign[select], filter_Bedehkar[input:checkbox], filter_ProjectForce[input:checkbox], filter_RulesNotAgreed[input:checkbox], filter_RulesSmsNotSent[input:checkbox], txtMessageText[textarea], chkFather[input:checkbox], chkMother[input:checkbox], failureReasonInput[textarea], failureProjectInfo[input:hidden], failedReasonSelect[select required], reasonText[textarea], ${item.itemId}[input:checkbox]
- **API routes called (HTTP verb; authorization):** Project/GetAllProjectsWithDetail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/SendSms (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/GetCheckList (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/ChangeStatus (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/FailedProjectReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); Project/Failed (PATCH; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/Delete (DELETE; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllEditors (GET; Roles = $"{CoreStaffs},{EditTeam}"); BasicData/GetEditorSteps (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); BasicData/GetDesignerSteps (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/GetAlbumSteps (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Project/SetCheckListDone (PUT; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetInvoiceCreators (GET; Roles = AllStaffs); Contract/TemplatesForProject (GET; Roles = CoreStaffs); Contract/ManualFields (GET; Roles = CoreStaffs); Contract/Render (POST; Roles = CoreStaffs); Contract/File (GET; Roles = CoreStaffs); Contract/Availability (GET; Roles = CoreStaffs); ProjectWorker/ChangeDesignerStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/DesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/ChangeEditorStep (PATCH; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/EditorSetCheckListDone (PUT; Roles = $"{CoreStaffs},{EditTeam}"); ProjectWorker/ChangeAlbumStep (PATCH; Roles = $"{CoreStaffs},{DesignTeam}"); ProjectWorker/AlbumDesignerSetCheckListDone (PUT; Roles = $"{CoreStaffs},{DesignTeam}")
- **Validation / error / feedback strings found in code:**
  - متن پیامک را وارد کنید...
  - لطفاً علت عدم موفقیت پروژه را وارد کنید...
  - لطفاً متن پیام را وارد کنید
  - لطفاً منتظر بمانید ...
  - خطا در دریافت اطلاعات
  - سرویس تأیید مسئولیت در دسترس نیست.
  - لطفاً علت را وارد کنید
  - لطفاً علت علت عدم موفقیت پروژه را انتخاب کنید
  - خطا در حذف اطلاعات
  - لطفاً ابتدا پروژه را ثبت کنید
  - خطای ناشناخته
  - خطای سرور؛ کار انجام نشد. کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید و دوباره تلاش کنید.
  - خطا در ارتباط با سرور
  - مرحله مجاز دیگری برای انتقال وجود ندارد
  - مرحله مقصد را انتخاب کنید. پروژه تا تأیید و ثبت موفق در مرحله فعلی می‌ماند.
  - فهرست علت‌های عدم موفقیت قابل دریافت نیست.
  - علت عدم موفقیت را انتخاب کنید
  - انتقال در سرور ثبت شد، اما دریافت مجدد برد ناموفق بود. صفحه را تازه‌سازی کنید.
  - پروژه یا مجوز انتقال تغییر کرده است. انصراف بزنید و دوباره انتخاب کنید.

### ManageTracking.aspx

- **Title attr:** مدیریت پیگیری‌ها | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 9.7 KB markup; JS: manage-tracking-excel.js (6KB), manage-tracking-v3.js (28KB)
- **Headings:** مدیریت پیگیری‌ها / فیلتر پیگیری‌ها / فهرست پرونده‌های پیگیری / پیگیری‌ای یافت نشد / حذف پرونده پیگیری
- **Static labels/buttons/columns:** خروجی اکسل / خروجی صفحه فعلی / تمام نتایج فیلترشده / فیلترهای بیشتر ⌄ / جستجو / اعمال فیلتر / مشتری / نوع پیگیری / ثبت‌کننده پیگیری / پیگیری بعدی از تاریخ / پیگیری بعدی تا تاریخ / علت عدم موفقیت / فقط پیگیری‌های انجام‌نشده پرونده‌های باز که هنوز بسته نشده‌اند / حذف همه فیلترها / تلاش دوباره / وضعیت پرونده / نتیجه و علت عدم موفقیت / آخرین پیگیری / آخرین پیگیری‌کننده / پیگیری بعدی / ثبت‌کننده / تاریخ و ساعت ثبت / عملیات / صفحه قبل / تعداد نمایش ۵ ۱۰ ۲۰ ۵۰ / صفحه بعد / تأیید می‌کنم که قصد حذف این پرونده را دارم. / انصراف / حذف پرونده
- **Placeholders:** مشتری، نوع پیگیری، شماره پرونده یا توضیحات / نام یا موبایل مشتری / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰
- **Controls (id[type]):** mtSearch[input:search], mtCustomerInput[input:text], mtType[select], mtCreator[select], mtNextFrom[input:text maxlength=10], mtNextTo[input:text maxlength=10], mtFailureReason[select], mtPendingOnly[input:checkbox], mtPageSize[select], mtDeleteConfirm[input:checkbox]
- **API routes called (HTTP verb; authorization):** Track/ManageGrid (GET; Roles = AllStaffs); Track/ManageDelete (POST; Roles = CoreStaffs); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); User/GetAllUsers (GET; Roles = AllStaffs); BasicData/TrackFailureReasons (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Family/GetAllFamilies (GET; Roles = AllStaffs)
- **Validation / error / feedback strings found in code:**
  - پاسخ API معتبر نیست.
  - تعداد کل رکوردهای سرویس نامعتبر است.
  - سرویس نمایش فهرست پرونده‌های پیگیری هنوز متصل نشده است. برای نمایش اطلاعات، مسیر معتبر API سراسری پیگیری‌ها باید توسط توسعه‌دهنده تنظیم شود.
  - تاریخ شروع پیگیری بعدی صحیح نیست.
  - تاریخ پایان پیگیری بعدی صحیح نیست.
  - تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.
  - علت ناموفق
  - نام یا شماره موبایل مشتری را وارد کنید.
  - خطا در جستجوی مشتری.
  - برای حذف، API واقعی حذف پرونده و مجوز CanDelete باید توسط سرور تأیید شده باشد.
  - نتایج بیش از ۲۰٬۰۰۰ مورد است؛ خروجی باید سمت سرور انجام شود.

### MyReports.aspx

- **Title attr:** گزارش‌های من | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 3.4 KB markup; JS: my-reports-v3.js (11KB)
- **Headings:** گزارش‌های خطا
- **Static labels/buttons/columns:** گزارش‌های من / همه‌ی گزارش‌های آتلیه / تلاش دوباره / قبلی / بعدی / بازگشت به فهرست / پیام شما / ارسال
- **Controls (id[type]):** mrText[textarea maxlength=4000]
- **API routes called (HTTP verb; authorization):** SupportTicket/Attachment (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SupportTicket/MarkRead (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SupportTicket/Reply (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - دریافت گزارش‌ها ناموفق بود.
  - دریافت تصویر ناموفق بود.
  - دریافت گزارش ناموفق بود.
  - در نشست پشتیبانی پاسخ ثبت نمی‌شود.

### Panels\Admin\ManageTenants.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 11.5 KB markup; JS: (inline only / none)
- **Headings:** مدیریت مشتریان سامانه / جست‌وجو و فیلتر مشتریان / فهرست مشتریان / باشگاه مشتریان
- **Static labels/buttons/columns:** ＋ ثبت مشتری جدید / نام مشتری، مجموعه، دامنه یا موبایل / تعداد در هر صفحه / ⌕ اعمال فیلتر / پاک‌کردن / ⇩ خروجی CSV صفحه جاری / نام مشتری / آتلیه / مجموعه / دامنه / شماره موبایل / معرف / عملیات / صفحه قبل / صفحه بعد / رمز عبور جدید (حداقل ۸ نویسه) / تکرار رمز عبور جدید / نمایش رمز / ذخیره رمز جدید / ساخت رمز تصادفی / انصراف / دلیل ورود (مثلاً شماره تیکت یا شرح خطا) / با کدام سمت / ورود در تب جدید / کپی لینک برای پنجرهٔ خصوصی / نام / نام کاربری / موبایل / سمت
- **Placeholders:** مثلاً نام آتلیه یا شماره موبایل؛ برای جست‌وجو Enter بزنید
- **Controls (id[type]):** filterInput[input], s_pageSize[select], staffPassword[input:password maxlength=64], staffPasswordConfirm[input:password maxlength=64], staffPasswordShow[input:checkbox], supportReason[input maxlength=300], supportRole[select], supportWrite[input:checkbox]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### Panels\Admin\NewTenant.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 7.7 KB markup; JS: (inline only / none)
- **Headings:** افزودن مشتری جدید / ۱. اطلاعات مدیر و ارتباط / ۲. اطلاعات آتلیه / ۳. وضعیت اشتراک / ۳. معرف مشتری (اختیاری) / پیش‌نمایش پرونده مشتری
- **Static labels/buttons/columns:** نام و نام خانوادگی مشتری * / شماره موبایل * / تلفن مجموعه / نام آتلیه / مجموعه * / دامنه سامانه * / آدرس وب‌سایت / استان / شهر / کد پستی / نشانی مجموعه / مجموعه فعال است / جست‌وجوی معرف از مشتریان موجود / پاک‌کردن / ثبت مشتری جدید
- **Placeholders:** مثلاً مریم رضایی / شماره ثابت / مثلاً آتلیه ماهور / آدرس کامل مجموعه / نام آتلیه یا نام معرف
- **Controls (id[type]):** txtFullName[input maxlength=110], txtMobile[input:tel maxlength=11], txtTel[input maxlength=32], txtBusinessName[input maxlength=110], txtDomain[input maxlength=59], txtWebsite[input maxlength=59], txtState[input maxlength=32], txtCity[input maxlength=32], txtPostalCode[input maxlength=32], txtAddress[textarea maxlength=4000], chkActive[input:checkbox], referrerSearch[input], referrerId[input:hidden]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### Panels\Admin\ReleaseNotesAdmin.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 6.9 KB markup; JS: (inline only / none)
- **Headings:** مدیریت به‌روزرسانی‌ها / مورد جدید
- **Static labels/buttons/columns:** همگام‌سازی همین حالا / عنوان / دسته امکانات جدید بهبودها رفع اشکال / بخش / توضیح (اختیاری) / ذخیره پیش‌نویس / انتشار / دارای پیش‌نویس / دارای منتشرشده / دارای مخفی / همه / تلاش دوباره / قبلی / بعدی
- **Placeholders:** مثلاً امکان تنظیم ساعت ارسال پیامک یادآوری
- **Controls (id[type]):** rnaNewTitle[input:text maxlength=200], rnaNewCategory[select], rnaNewArea[input:text maxlength=50], rnaNewDescription[textarea maxlength=2000]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### Panels\Admin\SupportTickets.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 5.6 KB markup; JS: (inline only / none)
- **Headings:** گزارش‌های خطا / اطلاع‌رسانی گزارش جدید / گزارش‌ها
- **Static labels/buttons/columns:** کانال فعال خاموش تلگرام ایتا / شناسه‌ی مقصد تلگرام / شناسه‌ی مقصد ایتا / پیام آزمایشی تلگرام / پیام آزمایشی ایتا / ذخیره / وضعیت همه / شدت همه / تازه‌سازی / کد / آتلیه / گزارش‌دهنده / شرح / شدت / وضعیت / زمان / قبلی / بعدی / پیام / یادداشت داخلی (آتلیه آن را نمی‌بیند) / ارسال پیام / بستن پنجره / ثبت وضعیت
- **Placeholders:** -1001234567890 یا @channel / شناسه‌ی کانال در ایتایار
- **Controls (id[type]):** stChannel[select], stTelegramChat[input:text maxlength=64], stEitaaChat[input:text maxlength=64], stFilterStatus[select], stFilterSeverity[select], stReply[textarea maxlength=4000], stInternal[input:checkbox], stStatus[select], stNote[textarea maxlength=1000]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### Panels\Admin\TenantClub.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 11.2 KB markup; JS: (inline only / none)
- **Headings:** باشگاه مشتریان سامانه / مدیریت باشگاه و پاداش‌ها / لیست معرفی مشتریان / پاداش و تخفیف مشتریان / خلاصه گزارش معرفی‌ها / روند تبدیل معرفی / اقدام‌های پیشنهادی / تنظیمات پیشنهادی باشگاه / ثبت رابطه معرفی / اعطای پاداش به مشتری
- **Static labels/buttons/columns:** معرفی‌ها / جوایز و تخفیف‌ها / گزارش‌ها / قوانین باشگاه / ＋ ثبت معرفی / معرف / مشتری معرفی‌شده / تاریخ ثبت / وضعیت / عملیات / ＋ اعطای پاداش / مشتری دریافت‌کننده / نوع پاداش / مقدار / دلیل / تاریخ / ⇩ خروجی CSV دمو / زمان استحقاق جایزه / روش پاداش پیش‌فرض / حداکثر تخفیف درصدی / ذخیره تنظیمات آزمایشی / مشتری معرف * / مشتری معرفی‌شده * / ثبت رابطه در دمو / انصراف / دریافت‌کننده پاداش / نوع جایزه / مقدار جایزه / دلیل پاداش / صدور آزمایشی پاداش
- **Placeholders:** مثلاً 200000
- **Controls (id[type]):** clubCondition[select], clubDefaultReward[select], clubMaxPercent[input:number min=0], clubReferrer[select], clubReferred[select], clubRewardTenant[select], clubRewardType[select], clubRewardValue[input:number min=1], clubRewardReason[input maxlength=150]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)

### Panels\Customer\CustomerLogin.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 6.8 KB markup; JS: customer-auth.js (8KB), studio-maintenance-v1.js (11KB)
- **Headings:** خاطره‌هایتان، همیشه نزدیک. / ورود به پنل مشتری
- **Static labels/buttons/columns:** شماره موبایل / کد امنیتی تصویر را وارد کنید / دریافت کد ورود / کد تأیید شش‌رقمی / تأیید و ورود / ارسال دوباره کد / تغییر شماره
- **Placeholders:** ۰۹۱۲۱۲۳۴۵۶۷ / کد داخل تصویر / ــــــ
- **Controls (id[type]):** mobile[input:tel required maxlength=15], captchaCode[input:text required maxlength=8], otpCode[input:text required maxlength=6]
- **API routes called (HTTP verb; authorization):** Authentication/GenerateCaptcha (POST; [AllowAnonymous]); Authentication/SendCustomerOTP (POST; [AllowAnonymous]); Authentication/VerifyOTP (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - خطایی رخ داد. دوباره تلاش کنید.
  - بارگذاری کپچا ناموفق بود
  - کد ورود را وارد کنید
  - کد پیامک‌شده را وارد کنید تا وارد فضای اختصاصی خود شوید.
  - شماره موبایلی که هنگام ثبت پروژه اعلام کردید وارد کنید.
  - شماره موبایل معتبر وارد کنید؛ مانند ۰۹۱۲۱۲۳۴۵۶۷.
  - کد امنیتی تصویر را وارد کنید.
  - کد تأیید شش‌رقمی را وارد کنید.
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.

### Panels\Customer\CustomerPanel.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 5.9 KB markup; JS: customer-dashboard.js (17KB), studio-maintenance-v1.js (11KB)
- **Headings:** در حال آماده‌سازی پنل… / پروژه‌های شما / عکس‌های پروژه / هنوز پروژه‌ای برای نمایش ندارید
- **Static labels/buttons/columns:** خروج / تلاش دوباره / ثبت بازخورد
- **API routes called (HTTP verb; authorization):** Project/GetCustomerProjects (GET; Policy = policy:Customer); Setting/IsToman (GET; Policy = policy:StaffOrCustomer); Project/SaveCustomerReactions (POST; Policy = policy:Customer)
- **Validation / error / feedback strings found in code:**
  - لطفاً نور این عکس کمی اصلاح شود.
  - هنوز عکسی برای این پروژه آماده مشاهده نیست.
  - برای ثبت نظر، یکی از گزینه‌ها را انتخاب کنید.
  - لطفاً برای این عکس اصلاح انجام شود.
  - حالت پیش‌نمایش: بازخورد نمونه ثبت یا به سرور ارسال نمی‌شود.
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.

### Panels\Customer\ProjectRules.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 8.5 KB markup; JS: studio-maintenance-v1.js (11KB)
- **Headings:** شرایط عمومی
- **Static labels/buttons/columns:** دانلود PDF قوانین / عدم پذیرش / تایید و ادامه
- **Controls (id[type]):** agree[input:checkbox]
- **API routes called (HTTP verb; authorization):** ShortUrl/Click (POST; [AllowAnonymous] // public short link (r.aspx, ProjectRules.aspx)); ProjectRules/Create (POST; [AllowAnonymous] // customer accepts rules from the public link (ProjectRules.aspx))
- **Validation / error / feedback strings found in code:**
  - شما قوانین را نپذیرفتید. فرآیند ادامه نمی‌یابد.
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.

### PayResult.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 6.5 KB markup; JS: (inline only / none)
- **API routes called (HTTP verb; authorization):** PaymentGateway/Result (POST; [AllowAnonymous] // gateway return page (PayResult.aspx))
- **Validation / error / feedback strings found in code:**
  - خطا در دریافت اطلاعات پرداخت. لطفاً با آتلیه تماس بگیرید.

### Personnel.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 67.4 KB markup; JS: execution-workspace-v2.js (28KB), personnel-profile-link.js (1KB), personnel-two-factor-v3.js (1KB)
- **Headings:** مدیریت پرسنل / فیلتر پرسنل / فهرست پرسنل / ثبت پرسنل / اطلاعات هویتی / اطلاعات ورود / نقش‌ها و توضیحات
- **Static labels/buttons/columns:** افزودن پرسنل / جستجو / اعمال فیلتر / نام و نام خانوادگی / نقش‌ها / موبایل / نام کاربری / وضعیت / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد / نام * / نام خانوادگی * / آقا / خانم / فعال — امکان ورود به سامانه / شماره همراه / تلفن ثابت / رمز عبور / توضیحات / آدرس / ثبت اطلاعات / انصراف / جستجوی عنوان صفحه / عنوان منو / مشاهده / مرحله / جابجایی به ستون جلوتر / جابجایی به ستون عقب تر / نوع / حداکثر درصد مجاز برای تخفیف / ذخیره تغییرات / بستن
- **Placeholders:** نام، شماره همراه یا نام کاربری / نام پرسنل / نام خانوادگی / شماره تلفن / مثلاً mahdiye / حداقل ۸ نویسه / توضیحات اختیاری / آدرس اختیاری / مثلاً نظرسنجی یا هشدار / درصد تخفیف
- **Controls (id[type]):** filterInput[input:search], s_pageSize[select], p_firstname[input maxlength=20], p_lastname[input maxlength=30], p_sex[input:checkbox], p_active[input:checkbox], p_mobile[input maxlength=11], p_phone[input maxlength=15], p_username[input maxlength=10], p_pass[input:password maxlength=64], p_desc[textarea], p_address[textarea], p_maxdiscount[input:hidden], mahyaPermissionSearch[input:search]
- **API routes called (HTTP verb; authorization):** User/Create (POST; Roles = CoreStaffs); User/Update (PUT; Roles = CoreStaffs); User/Delete (DELETE; Roles = CoreStaffs); User/GetUser (GET; Roles = CoreStaffs); User/GetUsers (GET; Roles = CoreStaffs); Role/GetAllRoles (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Permission/GetPermissions (GET; Roles = CoreStaffs); Role/Assign (POST; Roles = CoreStaffs); Permission/CreatePermission (POST; Roles = CoreStaffs); ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin); Session/Options (GET; [AllowAnonymous]); TwoFactor/Reset (POST; any authenticated)
- **Validation / error / feedback strings found in code:**
  - حداقل ۸ نویسه
  - دسترسی به حساب مدیریت مجاز نیست
  - لطفاً منتظر بمانید ...
  - شماره همراه را بدرستی وارد کنید
  - لطفاً نام را وارد نمایید
  - لطفاً نام خانوادگی را وارد نمایید
  - خطا در دریافت اطلاعات
  - لطفاً شکیبا باشید
  - حداقل یک نقش انتخاب کنید
  - ابتدا فهرست مجوزهای منو باید کامل دریافت شود.
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### PersonnelPerformance.aspx

- **Title attr:** عملکرد پرسنل | **Menu:** in menu (base.Page seed)
- **Size/JS:** 0.7 KB markup; JS: execution-workspace-v2.js (28KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** به ازای هر تایم واجد شرایط / یک بار برای هر شخص در پروژه / یک مبلغ برای کل پروژه (تقسیم متناسب با تایم) / قرارداد فهرست نقش‌ها کامل نیست. / ویرایش نقش اجرایی / تعریف نقش اجرایی / عنوان / نقش فعال باشد / تعیین مسئول الزامی باشد / نمایش در تیم اجرایی / مشمول پورسانت / نوع پروژه (بدون انتخاب = همه) / پرسنل مجاز (انتخاب صریح) / عنوان و ترتیب معتبر وارد کنید. / قرارداد تنظیم وضعیت کامل نیست. / ارتباط وضعیت پروژه با فعالیت / تأیید انجام‌دهنده الزامی / نوع پروژه (خالی = همه) / مجوز مشاهده نقش‌ها وجود ندارد. / تنظیم ارتباط با وضعیت پروژه / وضعیت / اجباری / پورسانت / عملیات / فعال / غیرفعال / بله / خیر / ویرایش / بستن / انتخاب وضعیت پروژه / وضعیت مقصد / وضعیت پروژه را انتخاب کنید. / شناسه کاربر معتبر نیست. / مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست. / مسئولیت‌های اجرایی — / نقش‌های قابل انجام / مسئولیت‌ها ذخیره شدند. / گزارش عملکرد پرسنل / تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست. / قوانین پورسانت پرسنل / تعریف نسخه و روش محاسبه برای هر نقش اجرایی / محاسبه و تأیید پورسانت / محاسبه اولیه، بررسی ریز فعالیت‌ها و تأیید مدیر / تسویه پورسانت پرسنل / پرداخت مبالغ تأییدشده با ثبت سند مالی / ساختار پاسخ سرویس با قرارداد صفحه مطابقت ندارد. / مجوز مشاهده این صفحه را ندارید. / نقش اجرایی / همه نقش‌ها / پرسنل / همه پرسنل / نوع پروژه / همه انواع / شعبه / همه شعب مجاز / وضعیت فعالیت / انجام تأییدشده / تخصیص بدون تأیید / انجام بدون تأیید مسئول / همه وضعیت‌ها / محاسبه اولیه / اعمال فیلتر / پاک کردن / بازه تاریخ شمسی معتبر وارد کنید. / برای محاسبه هر دو تاریخ الزامی‌اند. / فعالیت تأییدشده / تایم‌های یکتا / پروژه‌های یکتا / بدون تأیید / تأیید شده / پرداخت شده / مانده قابل پرداخت / تعداد پرسنل / صفحه قبل / صفحه بعد / خروجی اکسل / نقش / پروژه / تایم / زمان انجام / تعیین نشده / قانون جدید
- **API routes called (HTTP verb; authorization):** ExecutionRole/GetAll (GET; Policy = policy:Admin); ExecutionPerformance/Grid (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/GetAll (GET; Policy = policy:Admin); Commission/Payables (GET; Policy = policy:Admin); ExecutionRole/Save (POST; Policy = policy:Admin); ExecutionRole/StatusMappings (PUT; Policy = policy:Admin); ExecutionRole/PersonnelEligibility (PUT; Policy = policy:Admin); Commission/CalculationContext (GET; Policy = policy:Admin); Commission/Settlements (GET; Policy = policy:Admin); CommissionRule/SaveDraft (POST; Policy = policy:Admin); Commission/Settle (POST; Policy = policy:Admin); ExecutionPerformance/Detail (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ExecutionPerformance/Correct (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Commission/Preview (POST; Policy = policy:Admin); Commission/Approve (POST; Policy = policy:Admin); ExecutionPerformance/Export (POST; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); CommissionRule/Publish (POST; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - قرارداد فهرست نقش‌ها کامل نیست.
  - تعیین مسئول الزامی باشد
  - پرسنل مجاز (انتخاب صریح)
  - عنوان و ترتیب معتبر وارد کنید.
  - قرارداد تنظیم وضعیت کامل نیست.
  - تأیید انجام‌دهنده الزامی
  - وضعیت پروژه را انتخاب کنید.
  - شناسه کاربر معتبر نیست.
  - مجوز یا اطلاعات مسئولیت‌های این پرسنل در دسترس نیست.
  - تخصیص مسئولیت با انجام واقعی فعالیت یکسان نیست.
  - همه شعب مجاز
  - بازه تاریخ شمسی معتبر وارد کنید.
  - برای محاسبه هر دو تاریخ الزامی‌اند.
  - انتخاب همه ردیف‌های مجاز
  - اطلاعات قانون کامل نیست.
  - نتیجه پرداخت قطعی نیست؛ قبل از درخواست جدید وضعیت را بررسی کنید.
  - جزئیات فعالیت کامل نیست.
  - انجام‌دهنده و دلیل اصلاح الزامی است.
  - حداقل یک ردیف مجاز انتخاب کنید.
  - نتیجه تأیید کامل نیست؛ وضعیت را دوباره بررسی کنید.

### PersonnelProfile.aspx

- **Title attr:** پرونده پرسنل | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 5.5 KB markup; JS: personnel-profile-link.js (1KB), personnel-profile-v1.js (22KB), two-factor-ui-v3.js (6KB), auth-password-v3.js (5KB), account-center-v3.js (13KB), account-security-v3.js (11KB), account-2fa-coach-v3.js (3KB)
- **Headings:** امنیت حساب / حساب کاربری شما / تغییر رمز عبور / ورود دومرحله‌ای / دستگاه‌های فعال / ورودهای اخیر
- **Static labels/buttons/columns:** پرونده من / امنیت حساب / تغییر رمز عبور / ورود دومرحله‌ای / دستگاه‌های فعال / ورودهای اخیر
- **API routes called (HTTP verb; authorization):** PersonnelProfile/Get (GET; any authenticated); PersonnelProfile/Section (GET; any authenticated); Authentication/ChangePassword (PATCH; any authenticated); Session/List (GET; any authenticated); Session/Revoke (POST; any authenticated); Session/RevokeAll (POST; any authenticated); Session/RecentSignIns (GET; any authenticated); Session/Options (GET; [AllowAnonymous]); TwoFactor/Status (GET; any authenticated); TwoFactor/Setup (POST; any authenticated); TwoFactor/Confirm (POST; any authenticated); TwoFactor/RegenerateRecoveryCodes (POST; any authenticated); TwoFactor/Disable (POST; any authenticated)
- **Validation / error / feedback strings found in code:**
  - شیفتی برای نمایش موجود نیست.
  - ارتباط با سرویس سامانه در دسترس نیست.
  - پاسخ سرویس معتبر نیست.
  - شناسه پرسنل معتبر نیست.
  - اطلاعات پرونده قابل پردازش نیست.
  - دریافت پرونده ناموفق بود.
  - پاسخ بخش معتبر نیست.
  - اطلاعات فهرست معتبر نیست.
  - اطلاعات نمای کلی معتبر نیست.
  - اطلاعات عملکرد معتبر نیست.
  - اطلاعات پرسنلی معتبر نیست.
  - دریافت اطلاعات ناموفق بود.
  - بازه تاریخ شمسی را به صورت ۱۴۰۵/۰۹/۰۱ و با ترتیب صحیح وارد کنید.
  - این کد را با برنامهٔ تأیید هویت (مثل Google Authenticator) اسکن کنید، سپس کد ۶ رقمی را وارد کنید.
  - اگر اسکن ممکن نیست، این کلید را دستی وارد کنید:
  - کد ۶ رقمی را وارد کنید.
  - کدهای پشتیبان را همین حالا ذخیره کنید. دیگر نمایش داده نمی‌شوند.
  - کپی در این مرورگر ممکن نیست؛ کدها را دانلود کنید.
  - یک نویسهٔ تکراری نباشد
  - ، برقرار نیست
  - رمز عبور شما باید تغییر کند. برای ادامه رمز دلخواه خودتان را بگذارید.
  - این مورد برقرار نیست:
  - رمز فعلی را وارد کنید.
  - مهلت تمام شده؛ در ورود بعدی الزامی است
  - برای حساب مدیر الزامی است. با فعال‌سازی، حتی اگر رمز عبور شما لو برود، کسی بدون گوشی‌تان وارد نمی‌شود.
  - کد را اسکن کنید و عدد ۶ رقمی را وارد کنید.
  - کدها را برای روزی که گوشی در دسترس نیست نگه دارید.
  - ورود دومرحله‌ای فعال نیست.

### Process_of_Preparing_Photos.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 33.8 KB markup; JS: (inline only / none)
- **Static labels/buttons/columns:** اعمال فیلتر / انجام فوری / بستن / ارسال / کد عکس / توضیحات / آپلود / پیش‌نمایش / عملیات / ثبت‌کننده / تاریخ/ساعت / افزودن توضیح جدید: / افزودن / بررسی صحت اطلاعات / تایید نهایی توسط سرپرست / بارگذاری مدارک مرتبط / لغو / ثبت / انصراف / مشاهده عکس‌ها / حذف / مشاهده کامل
- **Placeholders:** جستجو... / انتخاب مشتری / روز گذشته از آخرین مرحله / متن پیامک را وارد کنید... / توضیح جدید را وارد کنید... / لطفاً علت بازگشت پروژه را وارد کنید...
- **Controls (id[type]):** filterInput[input:text], filter_Family[select], filter_Causer[select], filter_Designer[select], filter_DayPastFromLastStep[input:text], filter_ProjectForce[input:checkbox], newLogText[textarea], item1[input:checkbox], item2[input:checkbox], item3[input:checkbox], reasonInput[textarea]
- **API routes called:** none detected statically (JS-rendered shell or a call style the scanner missed; verify)
- **Validation / error / feedback strings found in code:**
  - متن پیامک را وارد کنید...
  - توضیح جدید را وارد کنید...
  - لطفاً علت بازگشت پروژه را وارد کنید...
  - لطفاً توضیح را وارد کنید

### Products.aspx

- **Title attr:** مدیریت کالاها | **Menu:** in menu (base.Page seed)
- **Size/JS:** 15.6 KB markup; JS: products-v3.js (14KB)
- **Headings:** مدیریت کالاها / جستجو و فیلتر / فهرست کالاها / ثبت کالا / اطلاعات اصلی / قیمت‌گذاری / موجودی و توضیحات
- **Static labels/buttons/columns:** افزودن کالا / بستن فیلترها ⌃ / جستجو / گروه کالا / اعمال فیلتر / پاک کردن فیلترها / عنوان / قیمت خرید / قیمت فروش / کنترل موجودی / موجودی / وضعیت / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد / انتخاب گروه کالا: / نوع تغییر قیمت: / افزایش قیمت / کاهش قیمت / مشخص کنید تغییر قیمت به صورت: / درصدی / مبلغی / محاسبه قیمت جدید / قیمت جدید در بازه تاریخ: / از تاریخ: / تا تاریخ: / قیمت فروش قدیم / قیمت فروش جدید / حذف / لغو / ذخیره تغییرات / گروه کالا * / عنوان کالا * / ترتیب نمایش در گروه / کالای فعال قابل استفاده در سامانه / کنترل موجودی کالا موجودی کالا بررسی شود / موجودی کالا / توضیحات / انصراف / ذخیره کالا
- **Placeholders:** عنوان کالا یا عبارت جستجو / مقدار تغییر (عدد) / مثلاً چاپ عکس ۳۰×۴۰ / ترتیب نمایش / ۰ / توضیحات تکمیلی کالا
- **Controls (id[type]):** filterInput[input:search], filter_productgroup[select], s_pageSize[select], groupProducts[select], changeValue[input:number], startDate[input:date], endDate[input:date], p_productgroup[select], p_Title[input maxlength=59], p_pariority[input:number], p_active[input:checkbox], p_buyPrice[input:text maxlength=59], p_salePrice[input:text maxlength=59], p_checkInventory[input:checkbox], p_Inventory[input:number], p_desc[textarea]
- **API routes called (HTTP verb; authorization):** Product/GetProducts (GET; Roles = CoreStaffs); BasicData/ProductGroups (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Product/GetLastPriority (GET; Roles = CoreStaffs); Product/GetProduct (GET; Roles = CoreStaffs); Product/Update (PUT; Roles = CoreStaffs); Product/Create (POST; Roles = CoreStaffs); Product/Delete (DELETE; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - خطا در ارتباط با سرور؛ دوباره تلاش کنید.
  - پاسخ فهرست کالاها معتبر نیست.
  - تعداد کالاها نامعتبر است.
  - ترتیب پیش‌فرض دریافت نشد؛ می‌توانید ترتیب را دستی وارد کنید.
  - گروه کالا را انتخاب کنید.
  - عنوان کالا را وارد کنید.
  - قیمت خرید معتبر نیست.
  - قیمت فروش معتبر نیست.
  - موجودی باید عدد صحیح باشد.
  - ترتیب نمایش باید عدد صحیح باشد.

### QueueSMS.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 11 KB markup; JS: forcmb.js (2KB), queue-sms-v3.js (25KB)
- **Headings:** مدیریت صف پیامک / فیلتر پیامک‌ها / فهرست پیامک‌های در صف / پیش‌نمایش ارسال پیامک
- **Static labels/buttons/columns:** پاک‌کردن فیلترها / جستجو / از تاریخ ارسال / تا تاریخ ارسال / نوع پیامک / اعمال / اعمال فیلتر / حذف پیامک‌های انتخاب‌شده / تلاش دوباره / عنوان پیامک / تاریخ ارسال / تاریخ ثبت / عملیات / صفحه قبل / تعداد نمایش / صفحه بعد / ارسال همین الان / بستن
- **Placeholders:** جستجوی عنوان پیامک ... / انتخاب تاریخ شروع / انتخاب تاریخ پایان
- **Controls (id[type]):** filterInput[input:search], filter_From_Date[input:text], filter_To_Date[input:text], filter_typeId[select], selectAll[input:checkbox], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetInvoiceCreators (GET; Roles = AllStaffs); NotificationSchedule/GetNotificationSchedules (GET; Roles = CoreStaffs); NotificationTemplate/GetAllForNotificationSchedule (GET; Roles = CoreStaffs); NotificationSchedule/Delete (DELETE; Roles = CoreStaffs); NotificationSchedule/GetPreview (GET; Roles = CoreStaffs); NotificationSchedule/SendNow (POST; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.
  - پاسخ سرویس صف پیامک معتبر نیست. لطفاً دوباره تلاش کنید.
  - دریافت پیامک‌های صف با خطا مواجه شد. لطفاً دوباره تلاش کنید.
  - خطا در ارتباط با سرویس حذف پیامک.
  - لطفاً ابتدا پیامک موردنظر را انتخاب کنید.
  - ارسالی انجام نمی‌شود
  - قبلاً ارسال شده
  - خطا در ارتباط با سرویس. لطفاً دوباره تلاش کنید.
  - این پیامک همین الان برای گیرندگان نمایش‌داده‌شده ارسال شود؟\nاین کار قابل بازگشت نیست.
  - خطا در ارتباط با سرویس.

### r.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 21.3 KB markup; JS: safe-redirect.js (2KB), studio-maintenance-v1.js (11KB)
- **Static labels/buttons/columns:** پرداخت / شرح / تعداد / مبلغ واحد / مبلغ کل / چاپ فاکتور
- **API routes called (HTTP verb; authorization):** ShortUrl/Click (POST; [AllowAnonymous] // public short link (r.aspx, ProjectRules.aspx)); Invoice/GetForPrint (GET; [AllowAnonymous]); PaymentGateway/Create (POST; [AllowAnonymous] // paid from the public short link (r.aspx))
- **Validation / error / feedback strings found in code:**
  - آدرس بازگشتی معتبر نیست.
  - فاکتور یافت نشد. لطفاً لینک را بررسی کنید یا با آتلیه تماس بگیرید.
  - لطفاً منتظر بمانید ...
  - آدرس درگاه پرداخت معتبر نیست.
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.

### ReleaseNotes.aspx

- **Title attr:** به‌روزرسانی‌های سامانه | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 5 KB markup; JS: release-notes-v3.js (8KB)
- **Headings:** به‌روزرسانی‌های سامانه / فیلتر
- **Static labels/buttons/columns:** همه / امکانات جدید / بهبودها / رفع اشکال / بخش / جستجو / نمایش پنجرهٔ خلاصهٔ به‌روزرسانی هنگام ورود / تلاش دوباره / نمایش بیشتر
- **Placeholders:** مثلاً پیامک
- **Controls (id[type]):** rnArea[select], rnSearch[input:search maxlength=100], rnModalPref[input:checkbox]
- **API routes called (HTTP verb; authorization):** ReleaseNote/Published (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - دریافت اطلاعات ناموفق بود.

### SendSms.aspx

- **Title attr:** ارسال پیامک | **Menu:** in menu (base.Page seed)
- **Size/JS:** 11.2 KB markup; JS: send-sms-v3.js (24KB)
- **Headings:** ارسال پیامک گروهی / انتخاب مشتریان / فیلتر مشتریان / فهرست مشتریان / تنظیم پیامک / درج اطلاعات مشتری در متن / گیرندگان پیامک
- **Static labels/buttons/columns:** فیلترها ⌄ / پاک‌کردن فیلترها / از تاریخ ثبت / تا تاریخ ثبت / نحوه آشنایی / تگ مشتری / مجموع فاکتورها از ( ریال ) / مجموع فاکتورها تا ( ریال ) / فقط مشتریان بدهکار فقط کسانی که مانده بدهی دارند / اعمال فیلتر / نوشتن پیام ↓ / انتخاب همه در همین صفحه / حذف انتخاب‌ها / انتخاب / عنوان مشتری / قبلی / نمایش / بعدی / متن پیام / عنوان مشتری ＋ / نام کامل آقا ＋ / نام کامل خانم ＋ / ارسال به آقا شماره همراه آقا ✓ / ارسال به خانم شماره همراه خانم ✓ / ارسال پیامک به مشتریان انتخاب‌شده
- **Placeholders:** مثلاً ۱۴۰۵/۰۱/۰۱ / مثلاً ۱۴۰۵/۱۲/۲۹ / حداقل مبلغ / حداکثر مبلغ / متن پیام خود را اینجا بنویسید...
- **Controls (id[type]):** filter_From_Date[input:text maxlength=10], filter_To_Date[input:text maxlength=10], filter_Hospital[select], filter_Tag[select], filter_InvoiceMin[input:text], filter_InvoiceMax[input:text], filter_BedFamily[input:checkbox], selectAll[input:checkbox], s_pageSize[select], messageText[textarea], sendToFather[input:checkbox], sendToMother[input:checkbox]
- **API routes called (HTTP verb; authorization):** Tag/GetAllForFamily (GET; any authenticated); Family/GetFamilies (GET; Roles = CoreStaffs); Notification/CreateGeneral (POST; Roles = CoreStaffs); BasicData/DiscoveryMethods (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy))
- **Validation / error / feedback strings found in code:**
  - حداقل مبلغ
  - حداکثر مبلغ
  - تاریخ را به‌شکل ۱۴۰۵/۰۸/۲۲ وارد کنید.
  - تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.
  - رنج مبلغ فقط باید شامل عدد باشد.
  - مبلغ شروع نباید از مبلغ پایان بیشتر باشد.
  - فیلتر مبلغ مجموع فاکتورهای مشتری نیازمند پشتیبانی API سرور است. لطفاً قرارداد موجود در راهنمای پکیج را متصل کنید.
  - فیلتر تگ مشتری باید توسط API سراسری لیست مشتریان اعمال شود و در حال حاضر تأیید نشده است.
  - دریافت مشتریان با خطا مواجه شد. اتصال یا پاسخ API را بررسی کنید.
  - ابتدا حداقل یک مشتری را از لیست انتخاب کنید.
  - متن پیامک را وارد کنید.
  - حداقل یکی از گیرندگان «آقا» یا «خانم» را مشخص کنید.
  - برخی شناسه‌های انتخاب‌شده معتبر نیستند. لطفاً انتخاب‌ها را بررسی کنید.
  - خطا در ثبت درخواست ارسال؛ مجدد تلاش کنید.
  - خطا در ثبت پیامک.
  - اتصال ارسال پیامک برقرار نیست.

### SentSms.aspx

- **Title attr:**  | **Menu:** in menu (base.Page seed)
- **Size/JS:** 15 KB markup; JS: forcmb.js (2KB), sent-sms-v3.js (37KB)
- **Headings:** پیامک‌های ارسالی / فیلتر پیامک‌ها / فهرست پیامک‌ها / پیامکی پیدا نشد / تلاش مجدد پیامک‌های ناموفق / متن خطای ارسال
- **Static labels/buttons/columns:** نمایش فیلترها / جستجو / اعمال فیلتر / از تاریخ ثبت / تا تاریخ ثبت / مشتری / ثبت‌کننده / پیامک‌های ناموفق فیلتر پیامک‌های ناموفق مطابق API فعلی / پاک‌کردن فیلترها / تلاش مجدد همه پیامک‌های ناموفق / انتخاب همه موارد مجاز این صفحه / تلاش مجدد انتخاب‌شده‌ها / حذف انتخاب‌شده‌ها / انتخاب / شماره همراه / متن پیامک / زمان ثبت / وضعیت ارسال / زمان ارسال / صفحه قبل / تعداد نمایش / صفحه بعد / بستن / ارسال مجدد
- **Placeholders:** شماره موبایل، متن پیامک یا سایر اطلاعات قابل جستجو / مثلاً ۱۴۰۵/۰۸/۰۱ / مثلاً ۱۴۰۵/۰۸/۳۰ / نام یا شماره موبایل مشتری را بنویسید و Enter را بزنید
- **Controls (id[type]):** filterInput[input:search], filter_From_Date[input:text maxlength=10], filter_To_Date[input:text maxlength=10], selector_familyDisplay[input:text], filter_Causer[select], filter_OnlyQueued[input:checkbox], ssSelectAll[input:checkbox], s_pageSize[select]
- **API routes called (HTTP verb; authorization):** User/GetAllPhotographers (GET; Roles = CoreStaffs); User/GetAllDesigners (GET; Roles = $"{CoreStaffs},{DesignTeam}"); User/GetInvoiceCreators (GET; Roles = AllStaffs); Notification/Delete (DELETE; Roles = CoreStaffs); Notification/GetNotifications (GET; Roles = CoreStaffs); Notification/RetrySend (POST; Roles = CoreStaffs)
- **Validation / error / feedback strings found in code:**
  - امکان تلاش مجدد در این صفحه فراهم نیست.
  - پیامک ناموفقِ انتخاب‌شده دوباره ارسال می‌شود.
  - پیامک انتخاب‌شده ناموفق نیست و ارسال نمی‌شود.
  - مسیر حذف پیامک در بک‌اند در دسترس نیست.
  - خطا در ارتباط با سرویس حذف.
  - سرویس حذف در این صفحه در دسترس نیست.
  - پیامک انتخاب‌شده اطمینان دارید؟\nاین عملیات قابل بازگشت نیست.
  - مشاهده متن خطا
  - مشاهده متن خطای پیامک به شماره
  - متن خطایی برای این پیامک ثبت نشده است.
  - این پیامک قابل حذف نیست
  - مشتری را جستجو کنید (Enter) و از فهرست نتایج انتخاب کنید، یا کادر مشتری را خالی بگذارید.
  - تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.
  - پیامک‌های ناموفق
  - خطا در دریافت پیامک‌ها؛ اتصال اینترنت یا سرور را بررسی کنید و دوباره تلاش کنید.
  - شناسه پیامک برای تلاش مجدد معتبر نیست.
  - پیامک ناموفقی مطابق فیلترهای فعلی وجود ندارد.
  - پیامک‌های ناموفقِ مطابق فیلترهای فعلی دوباره ارسال می‌شوند:
  - پیامک‌هایی که دیگر معتبر نباشند (مثلاً نوبت لغوشده) توسط سرور ارسال نمی‌شوند.
  - در حال بررسی پیامک‌های ناموفق...
  - دریافت فهرست پیامک‌های ناموفق انجام نشد. دوباره تلاش کنید.
  - خطا در ارتباط با سرور.

### Settings.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 38.7 KB markup; JS: loyalty-config.js (0KB), loyalty-feature.js (2KB), execution-settings-v2.js (4KB), studio-settings.js (52KB), studio-contract-print.js (15KB), contract-settings-v1.js (4KB)
- **Headings:** تنظیمات مجموعه ⚙ / تنظیمات مالی و پرداخت / پیش‌فرض‌های مدال پرداخت / پرداخت بیعانه / پرداخت بدهی / تنظیمات ثبت نوبت / تنظیمات ثبت و ویرایش پروژه / بخش‌های قابل نمایش در تایم‌های پروژه / کنترل ویرایش اطلاعات تایم پروژه / ترتیب نمایش تیم اجرایی / تنظیمات ثبت مشتری جدید / ترتیب فرم‌های اطلاعات / قالب‌های قرارداد / قالب فاکتور
- **Static labels/buttons/columns:** ﷼ مالی و پرداخت ‹ / ▤ پیش‌فرض مدال پرداخت ‹ / ◷ نوبت‌دهی ‹ / ▦ ثبت پروژه ‹ / ♧ ثبت مشتری ‹ / ✎ قالب‌های قرارداد / ▥ قالب فاکتور / ✦ باشگاه مشتریان ‹ / ★ نظرسنجی › / مبلغ بیعانه در حالت بدون بدهی / محاسبه مالیات روی فاکتور / فعال / درصد مالیات / تب پیش‌فرض پرداخت / تب پیش‌فرض پرداخت بیعانه / پرداخت آنلاین / پرداخت حضوری / طریقه پرداخت پیش‌فرض / صندوق / بانک پیش‌فرض / پاک کردن روش و حساب / تب پیش‌فرض پرداخت بدهی / یادآوری لینک بیعانه فعال باشد / غیرفعال / ارسال یادآوری، چند ساعت مانده به نوبت / لغو نوبت پرداخت‌نشده، چند ساعت مانده به نوبت / مدت زمان پیش‌فرض نوبت / طریقه نوبت‌گیری پیش‌فرض / پرداخت بیعانه الزامی باشد؟ / نمایش فیلد حداقل تعداد عکس / مخفی / تیم اجرایی / نمایش / عکس‌ها / فیلم‌ها / اطلاعات آلبوم / تجهیزات استفاده شده / نمایش همه بخش‌ها / قفل ویرایش اطلاعات تایم‌های متصل به نوبت / بازگشت به ترتیب پیش‌فرض سامانه / فعال بودن باشگاه مشتریان / در حال بررسی... / اعمال در پیش‌نمایش آزمایشی / فعال بودن نظرسنجی / انصراف / ذخیره تنظیمات
- **Placeholders:** مثلاً 500000
- **Controls (id[type]):** ssDepositAmount[input:text], ssTaxEnabled[input:checkbox], ssTaxRate[input:text], ssDepositOnline[input:radio], ssDepositInPerson[input:radio], ssDepositPayType[select], ssDepositCashBank[select], ssDebtOnline[input:radio], ssDebtInPerson[input:radio], ssDebtPayType[select], ssDebtCashBank[select], ssDepositReminderEnabled[input:checkbox], ssDepositRemindHours[input:number min=2], ssDepositCancelHours[input:number min=1], ssDefaultDuration[select], ssBookingMethod[select], ssRequireDeposit[input:checkbox], ssShowMinimumPhotoCount[input:checkbox], ssShowProjectTeam[input:checkbox], ssShowProjectPhoto[input:checkbox], ssShowProjectVideo[input:checkbox], ssShowProjectAlbum[input:checkbox], ssShowProjectEquipment[input:checkbox], ssLockScheduleLinkedTimeFields[input:checkbox], ssLoyaltyEnabled[input:checkbox], ssSurveyEnabled[input:checkbox]
- **API routes called (HTTP verb; authorization):** Setting/StudioSettings (PUT; Policy = policy:Admin); Setting/LoyaltyClubEnabled (GET; any authenticated); BasicData/PayTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/FundAndBanks (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Role/GetAllRoles (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); Contract/TemplatesForProject (GET; Roles = CoreStaffs); Contract/ManualFields (GET; Roles = CoreStaffs); Contract/Render (POST; Roles = CoreStaffs); Contract/File (GET; Roles = CoreStaffs); Contract/Availability (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); ContractTemplate/List (GET; Policy = policy:Admin); ContractTemplate/SetActive (POST; Policy = policy:Admin); ContractTemplate/Download (GET; Policy = policy:Admin)
- **Validation / error / feedback strings found in code:**
  - مقدار قبلی (در فهرست فعلی موجود نیست)
  - API فعلی هنوز پیش‌فرض مستقل بیعانه و بدهی را برنمی‌گرداند. پس از تکمیل بک‌اند، این تنظیمات قابل تغییر می‌شوند؛ سایر تنظیمات همچنان قابل ذخیره‌اند.
  - دریافت نوع پرداخت یا صندوق / بانک ناموفق بود. پیش‌فرض‌های ذخیره‌شده حفظ شده‌اند؛ صفحه را دوباره بارگذاری کنید.
  - API تنظیمات هنوز از این گزینه پشتیبانی نمی‌کند؛ امکان تغییر و ذخیره آن وجود ندارد.
  - هیچ‌یک از بخش‌های اختیاری نمایش داده نمی‌شود.
  - API تنظیمات هنوز از این گزینه پشتیبانی نمی‌کند؛ پیش‌فرض مخفی است.
  - برای ذخیره این گزینه‌ها، API باید از هر پنج تنظیم نمایش پشتیبانی کند. سایر تنظیمات قابل ذخیره هستند.
  - API تنظیمات هنوز از طریقه نوبت‌گیری پشتیبانی نمی‌کند.
  - دریافت نقش‌ها ناموفق بود. تنظیمات قبلی حفظ شده‌اند.
  - دریافت نقش‌ها ناموفق بود؛ ترتیب قبلی حفظ شد.
  - API تنظیمات هنوز از ذخیره ترتیب نقش‌ها پشتیبانی نمی‌کند.
  - مبلغ بیعانه باید یک عدد صحیح و نامنفی باشد.
  - درصد مالیات باید عددی بین ۰ تا ۱۰۰، با حداکثر دو رقم اعشار باشد.
  - تب پیش‌فرض پرداخت معتبر نیست.
  - ساعت یادآوری و لغو باید عدد صحیح بین ۱ تا ۷۲۰ باشد و یادآوری پیش از لغو انجام شود.
  - مدت زمان پیش‌فرض باید یکی از گزینه‌های مجاز باشد.
  - ترتیب فرم‌های ثبت مشتری معتبر نیست.
  - پیش‌نمایش: این کلید فقط همین نشست مرورگر را تغییر می‌دهد و در دیتابیس ذخیره نمی‌شود.
  - API فعلی فیلد loyaltyClubEnabled ندارد؛ فعال‌سازی واقعی تا توسعه بک‌اند در دسترس نیست.
  - API تنظیمات هنوز فیلد surveyEnabled را تأیید نکرده است؛ این گزینه قابل تغییر نیست.
  - در دسترس نیست
  - خطای سرور:
  - پاسخ API قابل پردازش نیست.
  - حالت پیش‌نمایش: صفحه قابل بررسی است، اما هنوز به API تنظیمات مجموعه متصل نشده و هیچ تغییری ذخیره نمی‌شود.
  - دریافت تنظیمات ناموفق بود:
  - پاسخ ذخیره‌سازی کامل نیست؛ برای جلوگیری از اختلاف، صفحه را مجدداً بارگذاری کنید.
  - خطا در ذخیره
  - خطای ناشناخته
  - خطای سرور؛ کار انجام نشد. کمی بعد دوباره تلاش کنید.
  - خطا در ارتباط با سرور؛ اینترنت را بررسی کنید و دوباره تلاش کنید.
  - خطا در ارتباط با سرور

### Survey.aspx

- **Title attr:**  | **Menu:** no base.Page seed row found (public / platform-admin / helper page?)
- **Size/JS:** 1.3 KB markup; JS: survey-api.js (4KB), survey-public.js (8KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / با همراهی شما بهتر می‌شویم / پیش‌نمایش آزمایشی — هیچ اطلاعاتی به سرور ارسال نمی‌شود. / نظرسنجی مشتریان • محیا / از همراهی شما سپاسگزاریم / اعتبار لینک پایان یافته است / برای دریافت راهنمایی با آتلیه تماس بگیرید. / این دعوت‌نامه دیگر فعال نیست / در صورت نیاز با آتلیه تماس بگیرید. / لینک نظرسنجی معتبر نیست / لطفاً لینک کامل ارسال‌شده در پیامک را باز کنید. / ارتباط با سامانه برقرار نشد / اتصال اینترنت را بررسی کنید و دوباره تلاش کنید. / در حال بررسی لینک / لطفاً چند لحظه منتظر بمانید. / نظر شما ثبت شد / از اینکه برای بهتر شدن خدمات ما وقت گذاشتید، سپاسگزاریم. / تلاش مجدد / نظر شما برای ما ارزشمند است / تعداد پاسخ‌ها / پاسخ / الزامی / نظر یا پیشنهاد شما… / بسیار ناراضی / کاملاً راضی / پاک کردن پاسخ / ثبت نهایی نظر / لطفاً به سؤال « / » پاسخ دهید. / در حال ثبت…
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پیش‌نمایش آزمایشی — هیچ اطلاعاتی به سرور ارسال نمی‌شود.
  - پاسخ این نظرسنجی قبلاً ثبت شده است. نیازی به ارسال دوباره نیست.
  - این دعوت‌نامه دیگر فعال نیست
  - لینک نظرسنجی معتبر نیست
  - لطفاً لینک کامل ارسال‌شده در پیامک را باز کنید.
  - لطفاً چند لحظه منتظر بمانید.
  - لطفاً تجربه خود را با ما در میان بگذارید. ثبت نظر نیاز به ورود به سامانه ندارد.
  - لطفاً به سؤال «
  - ثبت پاسخ تأیید نشد. پاسخ‌های شما حفظ شده‌اند؛ لطفاً دوباره تلاش کنید.

### SurveyDashboard.aspx

- **Title attr:** داشبورد نظرسنجی | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveyGuide.aspx

- **Title attr:** راهنمای نظرسنجی | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveyReports.aspx

- **Title attr:** گزارش رضایت مشتریان | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveyResponses.aspx

- **Title attr:** پاسخ‌ها و پرونده‌های پیگیری | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveyRules.aspx

- **Title attr:** قوانین ارسال بر اساس وضعیت پروژه | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveySettings.aspx

- **Title attr:** تنظیمات نظرسنجی | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «

### SurveyTemplates.aspx

- **Title attr:** تعریف پرسشنامه‌ها | **Menu:** seeded (menu flag unclear)
- **Size/JS:** 1.4 KB markup; JS: survey-config.js (0KB), survey-api.js (4KB), survey-engine.js (8KB), survey-app.js (89KB)
- **UI built in JS (markup is an empty shell); Persian string literals from its JS, unclassified, may include data/demo text:** ajaxAuthCall در دسترس نیست / پایان عکاسی / پایان جلسه / تحویل کامل / تحویل عکس / تحویل فیلم / تحویل آلبوم / ثبت پروژه / در حال عکاسی / اتمام عکاسی / انتخاب عکس / در حال آماده‌سازی / آماده تحویل / تحویل شده / رسیدگی به نارضایتی مشتری / پیگیری تحویل پروژه / خانواده آزمایشی ژورنال / ژورنال / خانواده آزمایشی بدون رضایت پیامک / عکاسی خانواده / تجربه انتخاب عکس / رضایت کلی از فرایند انتخاب عکس / توضیح یا پیشنهاد / بعد از انتخاب عکس / پروژه و وضعیت معتبر را انتخاب کنید. / پروژه از قبل در همین وضعیت است. / وضعیت ثبت شد؛ ماژول غیرفعال است. / وضعیت ثبت شد؛ رضایت دریافت پیامک وجود ندارد. / برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است. / قوانین هم‌پوشان هستند؛ ارسال متوقف شد. / قانون فعال برای این نوع پروژه و وضعیت وجود ندارد. / خانم / آقا / انتخاب نشده / یک دعوت‌نامه مستقل برای وضعیت / ساخته شد. / [لینک آزمایشی] / داشبورد / قوانین ارسال / پاسخ‌ها و پیگیری / تنظیمات / راهنما / مدیر مجموعه / تجربه عکاسی و مراسم / رفتار و برخورد پرسنل / نظم و مدیریت زمان / کیفیت تجربه عکاسی / رضایت کلی شما / پیشنهاد یا انتقاد / کیفیت و تحویل پروژه / کیفیت عکس‌ها و روتوش / کیفیت فیلم و تدوین (در صورت وجود) / زمان آماده‌سازی و تحویل / رضایت کلی از محصول نهایی / توضیحات تکمیلی / پس از اتمام عکاسی / پس از تحویل کامل پروژه / خانواده رضایی / شعبه مرکزی / مریم احمدی / خانواده کریمی / عروسی / شعبه ۲ / رضا نوری / خانواده محمدی / نوزاد / همه چیز عالی بود، ممنون از تیم عکاسی. / زمان تحویل بیشتر از توافق اولیه شد. / تماس با خانواده و بررسی علت تأخیر / درخواست نظرسنجی تجربه عکاسی / درخواست نظرسنجی تحویل پروژه / پروژه نامشخص / نسخه اولیه / نسخه / نسخه نامشخص / منتشرشده: نسخه / منتشرنشده / حذف
- **API routes called (HTTP verb; authorization):** SurveySetting/Get (GET; Roles = CoreStaffs); SurveySetting/Save (PUT; Roles = Admin); User/GetAllUsers (GET; Roles = AllStaffs); SurveyTemplate/GetAll (GET; Roles = CoreStaffs); SurveyTemplate/GetVersions (GET; Roles = CoreStaffs); SurveyTemplate/SaveDraft (POST; Roles = CoreStaffs); SurveyTemplate/Publish (POST; Roles = CoreStaffs); SurveyTemplate/SetActive (PUT; Roles = CoreStaffs); SurveyRule/GetAll (GET; Roles = CoreStaffs); SurveyRule/Save (POST; Roles = CoreStaffs); ProjectStatus/GetAllProjectStatuses (GET; Roles = CoreStaffs); BasicData/ProjectTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); BasicData/TrackTypes (GET; fallback policy: any signed-in staff (StudioPolicies.FallbackPolicy)); SurveyWorkspace/Get (GET; Roles = CoreStaffs); SurveyInvitation/Approve (POST; Roles = CoreStaffs); SurveyInvitation/GetLink (GET; Roles = CoreStaffs); SurveyPublic/Get (POST; [AllowAnonymous]); SurveyPublic/Submit (POST; [AllowAnonymous])
- **Validation / error / feedback strings found in code:**
  - ajaxAuthCall در دسترس نیست
  - پروژه و وضعیت معتبر را انتخاب کنید.
  - برای این پروژه و وضعیت قبلاً دعوت‌نامه صادر شده است.
  - زمان تحویل بیشتر از توافق اولیه شد.
  - کتابخانه مدال مسترپیج در دسترس نیست.
  - انتخاب کنید
  - از دعوت‌های ارسال‌شده؛ برای فیلتر پاسخ/تاریخ محاسبه نمی‌شود
  - نوع پرونده پیگیری موجود و آستانه نارضایتی را در تنظیمات انتخاب کنید.
  - را وارد کنید.
  - فقط عدد صحیح وارد کنید.
  - باید بین
  - نوع پرونده پیگیری را از اطلاعات پایه انتخاب کنید.
  - مسئول رسیدگی به نارضایتی را انتخاب کنید.
  - حداکثر ۵۰۰ نویسه باشد.
  - عنوان پرسشنامه را وارد کنید.
  - عنوان پرسشنامه حداکثر ۱۰۰ نویسه باشد.
  - وضعیت پروژه را انتخاب کنید.
  - وضعیت انتخاب‌شده معتبر نیست.
  - وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ برای وضعیت دیگر پرسشنامهٔ جدید بسازید.
  - حداقل یک سؤال لازم است.
  - متن سؤال حداکثر ۲۵۰ نویسه باشد.
  - سؤال گزینه‌ای حداقل دو گزینه لازم دارد (هر گزینه در یک خط).
  - گزینه‌ها نباید تکراری باشند.
  - هر گزینه حداکثر ۱۰۰ نویسه باشد.
  - عنوان قانون را وارد کنید.
  - عنوان قانون حداکثر ۱۰۰ نویسه باشد.
  - حداقل یک نوع پروژه انتخاب کنید یا گزینهٔ «همه انواع پروژه» را فعال کنید.
  - پرسشنامهٔ منتشرشدهٔ این وضعیت را انتخاب کنید. اگر موردی نیست، ابتدا پرسشنامه را منتشر کنید.
  - ابتدا وضعیت پروژه را انتخاب کنید.
  - فاصله تا ارسال را وارد کنید (۰ برای ارسال بدون تأخیر).
  - فقط عدد صحیح و غیرمنفی وارد کنید.
  - فاصله تا ارسال حداکثر ۷۲۰ ساعت (۳۰ روز) است.
  - گیرنده را انتخاب کنید.
  - نحوهٔ ارسال را انتخاب کنید.
  - نسخه پرسشنامه این پاسخ موجود نیست. داده را بررسی کنید.
  - لطفاً امتیاز «


# PART C — Shared modals and scripts loaded by MasPage.Master (available on all 50 staff pages)

Modal blocks found in `MasPage.Master` (by `class="modal"` + id). These host the payment, cheque, invoice, family, schedule and cancel flows that several pages open. Fields/labels are verbatim; the line number is where the block starts.

### Modal #m_SetPaidPrice (MasPage.Master line 3861)
- **Labels/buttons/text:** ثبت پرداختی / نحوه دریافت وجه / روش پرداخت را انتخاب کنید / پرداخت حضوری / لینک پرداخت آنلاین / جزئیات پرداخت حضوری / مبلغ، زمان و حساب مقصد را ثبت کنید / مبلغ پرداختی ( ریال ) * / تاریخ * / ساعت * / طریقه پرداخت * / انتخاب روش پرداخت / صندوق / بانک * / انتخاب حساب مقصد / شماره پیگیری اختیاری / توضیحات اختیاری / مشخصات چک‌های دریافتی / افزودن چک دیگر / جمع مبالغ چک‌ها / ۰ فقره چک / ۰ ریال / لغو پیامک / تنظیم لینک پرداخت / لینک پرداخت همراه پیامک برای مشتری ارسال می‌شود / متن پیامک اولیه * / {{لینک}} / {{مبلغ}} / {{عنوان خانواده}} / ارسال پیامک به * / خانم / آقا / قوانین و یادآوری‌ها / کنترل تأیید قوانین و زمان پایان لینک / تأیید قوانین قبل از پرداخت مشتری ابتدا قوانین پروژه را تأیید کند / ارسال پیامک یادآوری در صورت پرداخت‌نشدن لینک، پیامک یادآوری و لغو ارسال شود / یادآوری اول / تاریخ و ساعت ارسال یادآوری / متن پیامک یادآوری / پایان مهلت پرداخت و پیامک لغو / تاریخ و ساعت پایان مهلت پرداخت / متن پیامک لغو / انصراف / ثبت پرداخت حضوری / ارسال پیامک پرداخت
- **Controls:** payInPerson[input:radio], payOnline[input:radio], pay_PaidPrice[input:text], pay_Date[input], pay_Time[input:time], pay_PaidType[select], pay_Cash_A_Bank[select], pay_RefNumber[input:text], pay_desc[input:text], pay_PaidPriceOnline[input:text], pay_smsMessage[textarea], pay_sendToWoman[input:radio], pay_sendToMan[input:radio], termsCheckbox[input:checkbox], reminderCheckbox[input:checkbox], pay_firstReminderDate[input], pay_firstReminderTime[input:time], firstReminderMessage[textarea], pay_secondReminderDate[input], pay_secondReminderTime[input:time], secondReminderMessage[textarea]

### Modal #stFinCustomerModal (MasPage.Master line 4042)
- **Labels/buttons/text:** وضعیت مالی مشتری / دریافت وجه / برگشت اعتبار به مشتری / هیچ، بخشی یا همه‌ی اعتبار آزاد را می‌توانید برگردانید. / مبلغ برگشتی * / تاریخ * / ساعت * / پرداخت از صندوق / بانک * / دلیل برگشت * / برگشت وجه در دفتر حساب و لاگ مالی ثبت می‌شود. / انصراف / ثبت برگشت وجه
- **Controls:** stFinRefundAmount[input:text], stFinRefundDate[input:text], stFinRefundTime[input:time], stFinRefundCash[select], stFinRefundReason[input:text]

### Modal #appointmentModal (MasPage.Master line 4078)
- **Labels/buttons/text:** ثبت نوبت / جستجو / تاریخ / ساعت / خدمات / مدت زمان / انتخاب زمان / 15 دقیقه / 30 دقیقه / 45 دقیقه / 60 دقیقه / 75 دقیقه / 90 دقیقه / 105 دقیقه / 120 دقیقه / 135 دقیقه / 150 دقیقه / 165 دقیقه / 180 دقیقه / پروژه / پرداخت بیعانه الزامی است؟ / طریقه نوبت‌گیری / انتخاب کنید... / مسئول واقعی رزرواسیون / تعیین نشده / حداقل تعداد عکس / توضیحات / ثبت و پرداخت بیعانه / بستن
- **Controls:** factorFamilyForTurnDisplay[input:text], turn_Date[input], turn_Time[input:text], turn_Time[input:time], turn_Type[select], turn_Duration[select], turn_project[select], turn_RequiredGetDeposit[input:checkbox], turn_BookingMethod[select], erReservation[select], turn_MinimumPhotoCount[select], turn_desc[textarea]

### Modal #modal_addedit_family (MasPage.Master line 4219)
- **Labels/buttons/text:** ثبت مشتری / اطلاعات اصلی مشتری / عنوان مشتری * / شماره منزل / تاریخ ازدواج / اطلاعات والدین / زوجین / اطلاعات خانم / نام خانم / نام خانوادگی خانم / شماره همراه خانم / تاریخ تولد / اطلاعات آقا / نام آقا / نام خانوادگی آقا / شماره همراه آقا / فرزندان / افزودن فرزند / نام فرزند / جنسیت / بیمارستان / عملیات / اطلاعات تکمیلی / نحوه آشنایی / آدرس منزل / توضیحات / مشتری فعال وضعیت فعال‌بودن مشتری / تسویه قبل از تأیید فایل‌ها تأیید عکس و فیلم در پنل مشتری تنها پس از تسویه انجام شود / معرف مشتری / جست‌وجوی معرف با عنوان خانواده یا شماره همراه / پاک کردن معرف انتخاب‌شده / برچسب‌های مشتری
- **Controls:** f_title[input:text required], f_phone[input], f_MarriageDate[input], m_name[input], m_lastname[input], m_mobile[input], m_BirthDate[input], f_name[input], f_lastname[input], f_mobile[input], f_BirthDate[input], f_InviteType[select], f_address[input:text], f_desc[textarea], f_archive[input:checkbox], f_ClearingBed_WhenAccpetFromPanel[input:checkbox], lcFamilyReferrerSearch[input:search], lcFamilyReferrerId[input:hidden]

### Modal #div_btnAddFamily (MasPage.Master line 4363)
- **Labels/buttons/text:** ثبت اطلاعات / انصراف

### Modal #modalCancel (MasPage.Master line 4372)
- **Labels/buttons/text:** علت کنسلی نوبت / علت کنسلی / توضیحات (حداقل ۵ کلمه) / تأیید کنسلی
- **Controls:** cmb-cancel-reason[select], cancelReasonDesc[textarea required]

### Modal #kt_modal_add_factor (MasPage.Master line 4401)
- **Labels/buttons/text:** ثبت فاکتور

### Modal #modalInvoiceBody (MasPage.Master line 4415)
- **Labels/buttons/text:** اطلاعات فاکتور / تاریخ و توضیحات فاکتور / تاریخ فاکتور / توضیحات فاکتور اختیاری / مالیات روی فاکتور / محاسبه مالیات / اقلام فاکتور / ابتدا گروه را انتخاب کن، سپس محصول را به فاکتور اضافه کن / گروه‌ها و محصولات / محصولات انتخاب‌شده / عنوان کالا / تعداد / فی / توضیحات / حذف / تخفیف و مبلغ نهایی / مبلغ‌ها براساس اقلام انتخاب‌شده محاسبه می‌شوند / نوع تخفیف / درصدی / مبلغی / درصد تخفیف / مبلغ تخفیف
- **Controls:** factor_Date[input], factor_Desc[input:text], chkTax[input:checkbox], discountTypePercent[input:radio], discountTypeAmount[input:radio], factor_discountPercent[input:number], factor_discountAmount[input:number]

### Modal #modalInvoiceFooter (MasPage.Master line 4524)
- **Labels/buttons/text:** انصراف / ذخیره فاکتور

### Modal #trackingModal (MasPage.Master line 4544)
- **Labels/buttons/text:** پرونده پیگیری / انتخاب مشتری / جستجو / با انتخاب مشتری، اطلاعات خانواده و پرونده‌های باز او نمایش داده می‌شود. / اطلاعات خانواده / اطلاعات آقا / مشخصات پدر خانواده / اطلاعات خانم / مشخصات مادر خانواده / وضعیت مالی / نامشخص / پرونده‌های پیگیری باز / ایجاد پرونده جدید / نوع پیگیری / انتخاب نوع پیگیری... / بستن / باز کردن جزئیات پیگیری / باز کردن ثبت پیگیری / باز کردن مدال بستن
- **Controls:** factorFamilyForTrackingDisplay[input:text], caseType[select]

### Modal #trackDetailModal (MasPage.Master line 4783)
- **Labels/buttons/text:** جزئیات پرونده پیگیری

### Modal #trackingDetailCaseTitle (MasPage.Master line 4792)
- **Labels/buttons/text:** در حال پیگیری / پیگیری‌های انجام‌شده / ثبت پیگیری جدید / بازگشت به مرحله قبل / بستن

### Modal #newTrackingModal (MasPage.Master line 4833)
- **Labels/buttons/text:** ثبت پیگیری جدید / توضیحات پیگیری * / توضیحات به‌عنوان سابقه پرونده ذخیره می‌شود. / پیگیری انجام‌شده / تاریخ و ساعت تماس یا اقدام فعلی / تاریخ پیگیری * / ساعت پیگیری * / پیگیری بعدی (اختیاری) / برای یادآوری و ارجاع کار به مسئول بعدی / تاریخ پیگیری بعدی / ساعت پیگیری بعدی / مسئول پیگیری بعدی / انتخاب مسئول... / ثبت پیگیری / ثبت پیگیری و بستن پرونده / بازگشت به مرحله قبل / بستن
- **Controls:** td_Desc[textarea], td_Date[input:text], td_Time[input:text], td_NextDate[input:text], td_NextTime[input:text], td_nextResponsible[select]

### Modal #FinishedTrackingModal (MasPage.Master line 4913)
- **Labels/buttons/text:** بستن پرونده پیگیری / موفق نتیجه مورد انتظار حاصل شده است. / ناموفق علت عدم موفقیت را ثبت کنید. / علت عدم موفقیت * / انتخاب علت... / انتخاب علت برای بستن ناموفق پرونده الزامی است. / ثبت نتیجه و بستن پرونده / بازگشت به مرحله قبل / انصراف
- **Controls:** t_Success[input:radio], t_Failed[input:radio], t_ReasonFailure[select]

### Modal #myFollowupsModal (MasPage.Master line 4964)
- **Labels/buttons/text:** پیگیری‌های من / پیش‌نمایش تعاملی: / ۰ / فهرست کارهای نیازمند اقدام / همه / امروز / عقب‌افتاده / بستن / تازه‌سازی

### Scripts loaded by the master

#### assets/js/studio-v3/error-capture-v3.js (2KB)

#### assets/js/studio-v3/customer-profile-link.js (1KB)

#### assets/js/studio-v3/studio-theme-v1.js (3KB)

#### assets/js/studio-v3/studio-maintenance-v1.js (11KB)
- **Messages:**
  - نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.

#### assets/js/alerts/alert-config.js (0KB)

#### assets/js/alerts/alert-api.js (1KB)
- **Routes:** Alert/Summary (GET; Roles = CoreStaffs); Alert/Workspace (GET; Roles = CoreStaffs); Alert/SaveRule (POST; Roles = CoreStaffs); Alert/SaveSettings (PUT; Roles = CoreStaffs); Alert/Action (POST; Roles = CoreStaffs); Alert/Lookups (GET; Roles = CoreStaffs)
- **Messages:**
  - سرویس عملیاتی فعال نیست
  - دسترسی انجام این عملیات را ندارید.
  - ارتباط با سرور ناموفق بود؛ دوباره تلاش کنید.

#### assets/js/studio-v3/execution-common-v2.js (8KB)
- **Routes:** Project/PrepareStatusTransition (POST; fallback policy: any signed-in staff)
- **Messages:**
  - سرویس مشترک مسترپیج در دسترس نیست.
  - پاسخ سرویس معتبر نیست.
  - انتخاب کنید
  - دریافت تنظیمات پروژه ناموفق بود. تغییر وضعیت انجام نشد.
  - اطلاعات فعالیت‌های قابل تأیید کامل نیست.
  - اطلاعات تایم یا پرسنل معتبر نیست.
  - تأیید الزامی
  - اطلاعات مسئول رزرواسیون یا مجوز تغییر در دسترس نیست؛ مقدار قبلی حفظ می‌شود.
  - مسئول قبلی خارج از فهرست مجاز است؛ بدون تغییر حفظ می‌شود.
  - ؛ انجام‌دهنده واقعی را انتخاب کنید.

#### assets/js/components/mahya-page-guides.js (13KB)
- **Messages:**
  - سالن و هفته موردنظر را انتخاب کنید.
  - با بستن فیلترها، مقادیر انتخابی و نتایج حذف نمی‌شوند.
  - مشتری، نوع خدمات، کد پروژه و توضیحات را وارد کنید.
  - ابتدا پروژه را ذخیره کنید تا بخش‌های وابسته مانند مالی و اطلاعات بیشتر فعال شوند.
  - راهنمای اولیه؛ کاربرد عملی این صفحه قدیمی باید با مدیر سامانه تأیید شود.
  - مشتری را با جستجو و فیلترهای بیشتر پیدا کنید.
  - فیلترها را برای فضای بیشتر روی موبایل ببندید.
  - راهنمای اولیه؛ کاربرد عملی نسخه قدیمی باید تأیید شود.
  - پرداخت‌ها و مانده را از عملیات مجاز صفحه بررسی کنید.
  - خروجی را در صورت داشتن دسترسی دریافت کنید.
  - گروه کالا و عبارت جستجو را انتخاب کنید.
  - برای ثبت کالا عنوان، گروه، قیمت و اطلاعات لازم را وارد کنید.
  - برای ثبت، اطلاعات هویتی، ورود و نقش‌های مجاز را تعیین کنید.
  - رمز عبور را امن نگه دارید و دسترسی‌ها را متناسب با وظیفه تنظیم کنید.
  - نوع اطلاعات پایه مانند وضعیت پروژه، نوع پروژه یا نوع پیگیری را انتخاب کنید.
  - مدت پیش‌فرض نوبت و الزام بیعانه را مشخص کنید.
  - گزارش را از فهرست انتخاب کنید.
  - تفاوت ورود موفق و ناموفق را در جزئیات بررسی کنید.
  - اصلاح موجودی فقط برای نقش مجاز و با دلیل معتبر انجام شود.
  - این صفحه در منوی فعلی مستقل نیست؛ مسیر تراکنش‌ها را بررسی کنید.
  - وضعیت پروژه را از اطلاعات پایه انتخاب کنید.
  - نسخه را منتشر کنید؛ پاسخ‌های قبلی تغییر نمی‌کنند.
  - وضعیت و چند نوع پروژه را انتخاب کنید.
  - خواندن یا پذیرش به معنای رفع مشکل نیست.

#### assets/js/components/mahya-workspace.js (8KB)
- **Messages:**
  - بستن فیلترهای بیشتر
  - باز کردن فیلترهای بیشتر
  - عملیات قابل مشاهده بر اساس سطح دسترسی شماست.
  - مرکز هشدارها؛ دریافت تعداد ناموفق

#### assets/js/components/studio-payment-defaults.js (4KB)
- **Routes:** BasicData/PayTypes (GET; fallback policy: any signed-in staff); BasicData/FundAndBanks (GET; fallback policy: any signed-in staff)

#### assets/js/studio-v3/studio-finance-v3.js (37KB)
- **Routes:** Finance/PaymentContext (GET; Roles = CoreStaffs); Finance/ApplyCredit (POST; Roles = CoreStaffs); Finance/RefundCredit (POST; Roles = CoreStaffs); Finance/ProjectSummary (GET; Roles = CoreStaffs); Finance/InvoiceStatus (GET; Roles = CoreStaffs); Finance/AvailableCredit (GET; Roles = CoreStaffs); Finance/CustomerStatement (GET; Roles = CoreStaffs); Pay/Void (POST; Roles = CoreStaffs)
- **Messages:**
  - لطفاً منتظر بمانید ...
  - به هیچ پروژه‌ای وصل نیست
  - این پرداخت بابت پروژه یا فاکتوری نیست، پس به‌عنوان بیعانه در اعتبار آزاد مشتری ثبت می‌شود.
  - تقسیم مبلغ قابل پیش‌نمایش نیست؛ سرور طبق قوانین تخصیص می‌دهد.
  - مبلغ از مانده‌ی این فاکتور بیشتر است؛ اضافه‌ی آن خودکار به فاکتورهای بعدی همین پروژه می‌رود.
  - بیشتر از بدهی
  - مبلغ از بدهی این پروژه بیشتر است. مشخص کنید مبلغ اضافه بابت کدام پروژه است یا در اعتبار آزاد بماند.
  - مبلغ جدید از مبلغ پرداخت‌شده کمتر است.
  - مبلغ برگشتی را وارد کنید.
  - مبلغ برگشتی نمی‌تواند از اعتبار آزاد (
  - ) بیشتر باشد.
  - دلیل برگشت وجه الزامی است.
  - ابطال پرداخت
  - دلیل ابطال (الزامی)
  - مثلاً ثبت تکراری
  - دلیل ابطال را بنویسید.
  - ابطال انجام نشد.

#### assets/js/studio-v3/support-ticket-v3.js (13KB)
- **Routes:** SupportTicket/UnreadCount (GET; fallback policy: any signed-in staff); SupportTicket/Config (GET; fallback policy: any signed-in staff); SupportTicket/Create (POST; fallback policy: any signed-in staff)
- **Messages:**
  - گزارش خطا به پشتیبانی
  - نشانی صفحه، مشخصات مرورگر و خطاهای اخیر همراه گزارش ارسال می‌شود. اگر تصویر اطلاعات مشتری دارد، فقط در صورت لزوم بفرستید.
  - این فایل به‌عنوان تصویر قابل استفاده نیست یا بیش از حد بزرگ است.
  - خطای غیرمنتظره
  - گزارش این خطا

#### assets/js/components/release-notes-badge.js (9KB)
- **Routes:** ReleaseNote/Published (GET; fallback policy: any signed-in staff)

#### assets/js/studio-v3/auth-landing-v3.js (1KB)

#### assets/js/studio-v3/account-ui-v3.js (12KB)
- **Routes:** Session/Roles (GET; ); Session/SwitchRole (POST; ); Session/Options (GET; [AllowAnonymous])
- **Messages:**
  - برای ادامه صفحه باید دوباره بارگذاری شود و اطلاعات ذخیره‌نشده از بین می‌رود.

#### Inline scripts in MasPage.Master (validation/feedback strings, first 80 unique)
  - گزارش خطا به پشتیبانی
  - متن پیامک یادآوری اول را وارد کنید...
  - متن پیامک لغو نوبت را وارد کنید...
  - فرم ثبت چک آماده نیست. فایل JavaScript مربوط به چک را بررسی کنید.
  - لطفاً مبلغ بیعانه را مشخص کنید
  - لطفاً طریقه پرداخت را مشخص کنید
  - لطفاً صندوق/بانک را مشخص کنید
  - لطفاً تاریخ دریافت بیعانه را مشخص کنید
  - لطفاً ساعت دریافت بیعانه را مشخص کنید
  - لطفاً منتظر بمانید ...
  - خطا: یکی از المان‌ها پیدا نشد!
  - انتخاب کنید...
  - مقدار قبلی قابل تغییر نیست تا اطلاعات معتبر دریافت شود.
  - حداقل تعداد عکس باید بین ۱ تا ۵۰ باشد.
  - لطفاً ابتدا مشتری را مشخص کنید
  - لطفاً ابتدا موضوع را مشخص کنید
  - باید با هم تکمیل شوند.
  - برای ثبت اطلاعات این فرزند، نام او را وارد کنید.
  - لطفاً عنوان مشتری را وارد کنید
  - خطا در فرمت کردن مقدار:
  - شما دسترسی لازم برای انجام این عملیات را ندارید.
  - عدم دسترسی
  - لطفاً ابتدا علت کنسلی را مشخص نمایید
  - لطفاً برای کنسلی توضیحات کامل وارد نمایید
  - مبلغ پرداخت آنلاین باید بزرگتر از صفر باشد
  - متن پیامک را وارد کنید
  - گیرنده پیامک را انتخاب کنید
  - خطایی در ارسال درخواست رخ داده. لحظاتی دیگر تلاش کنید
  - شناسه فاکتور برای چاپ معتبر نیست
  - درصد تخفیف نباید منفی باشد
  - مبلغ تخفیف نباید منفی باشد
  - لطفاً تاریخ فاکتور را مشخص کنید
  - لطفاً اقلام فاکتور را مشخص کنید
  - مقدار تخفیف باید بین صفر و محدوده مجاز باشد.
  - تخفیف مبلغی نمی‌تواند از جمع اقلام بیشتر باشد.
  - سقف تخفیف منشی از تنظیمات دسترسی دریافت نشده است؛ برای اعمال تخفیف ابتدا آن را مشخص کنید.
  - تخفیف واردشده بیشتر از سقف درصدی مجاز شماست.
  - تخفیف واردشده بیشتر از سقف مبلغی مجاز شماست.
  - حداقل یک فقره چک اضافه کنید.
  - را وارد کنید.
  - معتبر نیست؛ نمونه: ۱۴۰۵/۰۹/۲۰
  - باید بزرگ‌تر از صفر باشد.
  - شماره چک تکراری برای یک بانک مجاز نیست.
  - جمع مبالغ چک‌ها بیش از محدوده مجاز است.
  - تاریخ و ساعت دریافت چک الزامی هستند.
  - نوع پرداخت را انتخاب کنید.
  - این چک باید به مشتری، نوبت، فاکتور یا پروژه مربوط باشد.
  - ارتباط با سرور برقرار نشد یا ثبت چک ناموفق بود.


# PART D — Backend messages (validators and handlers), grouped by feature area

Extracted from ackend/Studio.Application/Features/** (WithMessage(...) and Result.*(...) literals containing Persian). Format: [Command/Query name] message. Not yet mapped to pages; the page tutorials in Phase 3 will pick the ones each page can raise.

#### Alerts (7)
  - [AlertActionCommand] شما اجازه استفاده از مرکز هشدار را ندارید
  - [AlertActionCommand] عملیات نامعتبر است
  - [AlertActionCommand] مدت تعویق باید بین ۱ تا ۱۶۸ ساعت باشد
  - [AlertActionCommand] هشدار یافت نشد
  - [AlertActionCommand] این هشدار دیگر فعال نیست
  - [AlertActionCommand] این هشدار قبلاً توسط {alert.AcceptedByName} پذیرفته شده است
  - [AlertQueries] پارامترهای درخواست معتبر نیست

#### Authentication (34)
  - [ChangePasswordCommand] کاربری با این شناسه یافت نشد!
  - [ChangePasswordCommand] حساب کاربری شما غیرفعال است!
  - [ChangePasswordCommand] رمز عبور فعلی نادرست است
  - [ChangePasswordCommand] رمز عبور فعلی را وارد کنید
  - [ChangePasswordCommand] کلمه عبور جاری شما همین است!
  - [ChangePassword] لطفا کلمه عبور را وارد کنید
  - [ResetPasswordByOTP] لطفا شماره موبایل را وارد کنید
  - [ResetPasswordByOTP] لطفا شماره موبایل معتبر وارد کنید
  - [ResetPasswordByOTP] لطفا کد تأیید را وارد کنید
  - [SendCustomerOTPCommand] لطفا شماره موبایل معتبر وارد کنید
  - [SendCustomerOTP] لطفا شماره موبایل را وارد کنید
  - [SendCustomerOTP] لطفا شماره موبایل معتبر وارد کنید
  - [SendResetPasswordOTPCommand] لطفا شماره موبایل معتبر وارد کنید
  - [SendResetPasswordOTP] لطفا شماره موبایل را وارد کنید
  - [SendResetPasswordOTP] لطفا شماره موبایل معتبر وارد کنید
  - [ValidateCaptchaCommand] کد امنیتی نامعتبر یا منقضی شده است. لطفاً کد امنیتی جدید دریافت کنید.
  - [EndImpersonationCommand] این نشست، نشست پشتیبانی نیست
  - [StartImpersonationCommand] دلیل ورود را بنویسید
  - [StartImpersonationCommand] ورود به‌جای کاربر روی این سرور فعال نیست
  - [StartImpersonationCommand] حساب مدیر سامانه معتبر نیست
  - [StartImpersonationCommand] برای این کار حساب مدیر سامانه باید ورود دومرحله‌ای داشته باشد. پس از تنظیم آن، دوباره وارد شوید.
  - [StartImpersonationCommand] مشتری فعالی با این شناسه یافت نشد
  - [StartImpersonationCommand] دامنه‌ی این مشتری درست ثبت نشده است
  - [StartImpersonationCommand] کاربر فعالی با نام کاربری یافت نشد
  - [StartImpersonationCommand] سمت کاربر را انتخاب کنید
  - [AuthenticationQuery] نقش انتخاب‌شده معتبر نیست!
  - [AuthenticationQuery] حساب کاربری شما غیرفعال شده!
  - [AuthenticationQuery] هیچ سمتی برای شما در سیستم تعریف نشده!
  - [ManageSessions] نشست یافت نشد
  - [ManageSessions] فقط مدیر سیستم می‌تواند نشست دیگران را مدیریت کند
  - [SelectRoleCommand] نقش انتخاب‌شده معتبر نیست!
  - [SwitchRoleCommand] این نقش برای شما تعریف نشده است
  - [ManageTwoFactor] ورود دومرحله‌ای برای مدیر سیستم الزامی است و غیرفعال نمی‌شود
  - [ManageTwoFactor] فقط مدیر سیستم می‌تواند ورود دومرحله‌ای دیگران را بازنشانی کند

#### BasicInfo (7)
  - [DeleteItemCommand] شناسه ارسالی یافت نشد!
  - [DeleteItemCommand] این مورد در اطلاعات ثبت‌شده استفاده شده است و امکان حذف آن وجود ندارد. می‌توانید آن را غیرفعال کنید.
  - [DeleteItemCommand] برای این نوع هزینه اطلاعات ثبت شده است امکان حذف وجود ندارد!
  - [DeleteItemCommand] برای این طریقه پرداخت در هزینه ها اطلاعات ثبت شده است امکان حذف وجود ندارد!
  - [DeleteItemCommand] این علت لغو نوبت برای نوبت های ثبت شده استفاده شده
  - [DeleteItemCommand] این سالن برای نوبت های ثبت شده استفاده شده
  - [DeleteItemCommand] این لوکیشن برای نوبت های ثبت شده استفاده شده

#### Cheques (39)
  - [ChequePayments] پرداخت مرتبط با این چک یافت نشد؛ برگشت پرداخت ممکن نیست
  - [ChangeChequeStatusCommand] نسخه چک مشخص نیست؛ فهرست را بارگذاری مجدد کنید
  - [ChangeChequeStatusCommand] وضعیت جدید معتبر نیست
  - [ChangeChequeStatusCommand] دلیل تغییر وضعیت الزامی است
  - [ChangeChequeStatusCommand] تاریخ وصول معتبر نیست
  - [ChangeChequeStatusCommand] وضعیت جدید با وضعیت فعلی یکسان است
  - [ChangeChequeStatusCommand] پرداخت فعالی برای این چک ثبت نشده است؛ وصول ممکن نیست
  - [ChangeChequeStatusCommand] پرداخت این چک قبلاً ثبت شده است
  - [CreateChequeBatchCommand] حداقل یک چک وارد کنید
  - [CreateChequeBatchCommand] حداکثر {ChequeRules.MaxChequesPerBatch} چک در هر ثبت مجاز است
  - [CreateChequeBatchCommand] تاریخ دریافت چک الزامی است
  - [CreateChequeBatchCommand] ساعت دریافت چک الزامی است
  - [CreateChequeBatchCommand] ساعت دریافت چک معتبر نیست
  - [CreateChequeBatchCommand] صندوق یا حساب مقصد را مشخص کنید
  - [CreateChequeBatchCommand] نوع پرداخت را انتخاب کنید
  - [CreateChequeBatchCommand] این چک باید به مشتری، نوبت، فاکتور یا پروژه مربوط باشد
  - [CreateChequeBatchCommand] جمع مبالغ چک‌ها با مبلغ پرداخت برابر نیست
  - [CreateChequeBatchCommand] مبلغ چک باید بزرگ‌تر از صفر باشد
  - [CreateChequeBatchCommand] مبلغ چک بیش از حد مجاز است
  - [CreateChequeBatchCommand] مبلغ چک باید عدد صحیح باشد
  - [CreateChequeBatchCommand] شماره چک الزامی است
  - [CreateChequeBatchCommand] بانک صادرکننده الزامی است
  - [CreateChequeBatchCommand] صاحب چک الزامی است
  - [CreateChequeBatchCommand] تاریخ سررسید چک معتبر نیست
  - [CreateChequeBatchCommand] تاریخ دریافت چک معتبر نیست
  - [CreateChequeBatchCommand] مشتری این چک یافت نشد
  - [DeleteChequeCommand] نسخه چک مشخص نیست؛ فهرست را بارگذاری مجدد کنید
  - [DeleteChequeCommand] دلیل حذف چک الزامی است
  - [DeleteChequeCommand] چک وصول‌شده قابل حذف نیست؛ برای برگشت مبلغ از سند مالی استفاده کنید
  - [UpdateChequeCommand] نسخه چک مشخص نیست؛ فهرست را بارگذاری مجدد کنید
  - [UpdateChequeCommand] مبلغ چک باید بزرگ‌تر از صفر باشد
  - [UpdateChequeCommand] مبلغ چک بیش از حد مجاز است
  - [UpdateChequeCommand] مبلغ چک باید عدد صحیح باشد
  - [UpdateChequeCommand] شماره چک الزامی است
  - [UpdateChequeCommand] بانک الزامی است
  - [UpdateChequeCommand] صاحب چک الزامی است
  - [UpdateChequeCommand] تاریخ سررسید معتبر نیست
  - [UpdateChequeCommand] مبلغ چک پس از ثبت پرداخت قابل ویرایش نیست؛ چک را حذف و با مبلغ صحیح دوباره ثبت کنید
  - [UpdateChequeCommand] تغییری در اطلاعات چک داده نشده است

#### Contracts (18)
  - [ContractPrintFeatures] قالب یافت نشد
  - [ContractPrintFeatures] پروژه یافت نشد
  - [ContractPrintFeatures] خروجی PDF حذف شده است؛ صفحه را دوباره بارگذاری کنید و فایل Word را دانلود کنید
  - [ContractPrintFeatures] پروژه مشخص نشده است
  - [ContractPrintFeatures] این قالب غیرفعال است
  - [ContractPrintFeatures] این قالب برای نوع این پروژه تعریف نشده است
  - [ContractPrintFeatures] فایل قرارداد یافت نشد
  - [ContractTemplateFeatures] قالب یافت نشد
  - [ContractTemplateFeatures] فقط فایل Word با پسوند docx پذیرفته می‌شود
  - [ContractTemplateFeatures] حجم فایل بیشتر از ۵ مگابایت است
  - [ContractTemplateFeatures] فایل ارسال‌شده معتبر نیست
  - [ContractTemplateFeatures] نام قالب را بنویسید (حداکثر ۱۲۰ حرف)
  - [ContractTemplateFeatures] نوع پروژه انتخاب‌شده معتبر نیست
  - [ContractTemplateFeatures] فایل بارگذاری‌شده منقضی شده است؛ دوباره بارگذاری کنید
  - [ContractTemplateFeatures] ابتدا فایل Word قرارداد را بارگذاری کنید
  - [ContractTemplateFeatures] نگاشت ارسال‌شده با فایل جور نیست؛ صفحه را دوباره باز کنید
  - [ContractTemplateFeatures] ستون انتخاب‌شده برای جدول معتبر نیست
  - [ContractTemplateFeatures] یکی از فیلدهای انتخاب‌شده معتبر نیست

#### Costs (5)
  - [CreateCost] مبلغ نمیتونه صفر باشه
  - [CreateCost] طریقه پرداخت را مشخص کنید
  - [CreateCost] موضوع پرداخت را مشخص کنید
  - [CreateCost] شخص پرداخت کننده را مشخص کنید
  - [CreateCost] لطفا تاریخ معتبر وارد کنید

#### CustomerBalances (17)
  - [CustomerBalanceModels] وضعیت نامعتبر است
  - [CustomerBalanceModels] مرتب‌سازی نامعتبر است
  - [CustomerBalanceModels] متن جستجو بیش از حد طولانی است
  - [CustomerBalanceModels] مشتری نامعتبر است
  - [CustomerBalanceModels] برچسب‌های انتخاب‌شده نامعتبر است
  - [CustomerBalanceModels] حداقل بدهی باید عدد صحیح و نامنفی باشد
  - [CustomerBalanceModels] تاریخ ثبت‌نام معتبر نیست
  - [CustomerBalanceModels] بازه‌ی تاریخ ثبت‌نام معتبر نیست
  - [CustomerBalanceQueries] صفحه‌بندی نامعتبر است
  - [CustomerBalanceQueries] مشتری نامعتبر است
  - [CustomerBalanceQueries] این مشتری دیگر بدهکار یا بستانکار نیست یا یافت نشد
  - [CustomerBalanceQueries] تعداد نتایج بیش از {CustomerBalanceRules.MaxSelection} مشتری است؛ فیلتر را محدودتر کنید
  - [CustomerBalanceQueries] متن جستجو بیش از حد طولانی است
  - [DebtSms] متن پیامک را بنویسید
  - [DebtSms] متن پیامک نباید بیش از {MaxLength} نویسه باشد
  - [DebtSms] کلیدواژه‌ی «{m.Value}» معتبر نیست
  - [DebtSms] کلیدواژه‌ها باید کامل و به شکل {{...}} باشند

#### CustomerProfile (5)
  - [CustomerProfileQueries] دسترسی به پرونده مشتری ندارید
  - [CustomerProfileSection] دسترسی به پرونده مشتری ندارید
  - [CustomerProfileSection] بخش درخواستی معتبر نیست
  - [CustomerProfileSection] این بخش برای شما فعال نیست
  - [CustomerProfileSection] صفحه‌بندی نامعتبر است

#### DataPermission (4)
  - [AssignDataPermission] نقش کاربر نامعتبر است
  - [AssignDataPermission] اطلاعات دسترسی ارسال نشده است
  - [AssignDataPermission] شناسه ردیف نامعتبر است
  - [AssignDataPermission] درصد تخفیف وارد شده نامعتبر است!

#### Execution (23)
  - [ExecutionAssignments] تایم {i + 1}: نقش اجرایی انتخاب‌شده برای این پروژه قابل استفاده نیست
  - [ExecutionAssignments] تایم {i + 1}: فرد انتخاب‌شده برای «{role.Title}» مجاز نیست
  - [ExecutionAssignments] تایم {i + 1}: مسئول «{role.Title}» را مشخص کنید
  - [ExecutionCatalog] عنوان و ترتیب نقش را درست وارد کنید
  - [ExecutionCatalog] نقش الزامی باید در تیم اجرایی نمایش داده شود
  - [ExecutionCatalog] نقش اجرایی یافت نشد
  - [ExecutionCatalog] نقشی با این عنوان وجود دارد
  - [ExecutionCatalog] نوع پروژه انتخاب‌شده معتبر نیست
  - [ExecutionCatalog] پرسنل انتخاب‌شده معتبر یا فعال نیست
  - [ExecutionCatalog] پرسنل یافت نشد
  - [ExecutionCatalog] نقش اجرایی انتخاب‌شده معتبر نیست
  - [ExecutionCatalog] این وضعیت برای تأیید فعالیت قابل استفاده نیست
  - [ExecutionCatalog] برای هر نقش فقط یک ردیف ثبت کنید
  - [ExecutionPerformance] فعالیت یافت نشد
  - [ExecutionPerformance] اصلاح انجام‌دهنده فقط برای مدیر مجاز است
  - [ExecutionPerformance] انجام‌دهنده و دلیل اصلاح الزامی است
  - [ExecutionPerformance] فرد انتخاب‌شده برای این نقش مجاز نیست
  - [ExecutionPerformance] تغییری در انجام‌دهنده ثبت نشده است
  - [ExecutionTransition] مجوز تأیید انجام‌دهنده را ندارید
  - [ExecutionTransition] تأیید فعالیت‌ها معتبر نیست؛ دوباره تلاش کنید
  - [ExecutionTransition] انجام‌دهنده «{missing.RoleTitle}» در {missing.TimeTitle} را مشخص کنید
  - [PrepareStatusTransition] پروژه‌ای با این شناسه یافت نشد
  - [PrepareStatusTransition] وضعیت انتخاب‌شده یافت نشد

#### Families (18)
  - [CreateFamilyWithDetailsCommand] معرف انتخاب‌شده پیدا نشد
  - [CreateFamilyWithDetailsCommand] شماره موبایل پدر قبلا در سیستم ذخیره شده!
  - [CreateFamilyWithDetailsCommand] شماره موبایل مادر قبلا در سیستم ذخیره شده!
  - [FamilyUpsert] لطفاً تاریخ تولد پدر را بدرستی وارد نمایید
  - [FamilyUpsert] لطفا شماره همراه پدر را بدرستی وارد کنید
  - [FamilyUpsert] لطفاً تاریخ تولد مادر را بدرستی وارد نمایید
  - [FamilyUpsert] لطفا شماره همراه مادر را بدرستی وارد کنید
  - [FamilyUpsert] لطفاً تاریخ تولد فرزند را بدرستی وارد نمایید
  - [UpdateFamilyWithDetailsCommand] خانواده ای با این شناسه یافت نشد
  - [UpdateFamilyWithDetailsCommand] پدر ارسال‌شده متعلق به این خانواده نیست
  - [UpdateFamilyWithDetailsCommand] مادر ارسال‌شده متعلق به این خانواده نیست
  - [UpdateFamilyWithDetailsCommand] شماره موبایل پدر قبلا در سیستم ذخیره شده!
  - [UpdateFamilyWithDetailsCommand] شماره موبایل مادر قبلا در سیستم ذخیره شده!
  - [GetFamilies] حداقل مبلغ فاکتورها نمی‌تواند منفی باشد
  - [GetFamilies] حداکثر مبلغ فاکتورها نمی‌تواند منفی باشد
  - [GetFamilies] مبلغ شروع نباید از مبلغ پایان بیشتر باشد
  - [GetFamilyNotificationQuery] نوبت یافت نشد!
  - [GetFamilyNotificationQuery] قالب پیامک یافت نشد!

#### Finance (34)
  - [FinanceSession] پرداخت متعلق به این مشتری نیست
  - [FinanceSession] بخشی از این پرداخت به مشتری برگشت داده شده است؛ ابتدا برگشت وجه مربوط را باطل کنید
  - [FinanceCommands] مبلغ باید بزرگ‌تر از صفر باشد
  - [FinanceCommands] مبلغ باید عدد صحیح باشد
  - [FinanceCommands] پروژه یا فاکتور مقصد مشخص نیست
  - [FinanceCommands] مشتری مشخص نیست
  - [FinanceCommands] مبلغ برگشتی باید بزرگ‌تر از صفر باشد
  - [FinanceCommands] تاریخ را مشخص کنید
  - [FinanceCommands] ساعت را مشخص کنید
  - [FinanceCommands] ساعت معتبر نیست
  - [FinanceCommands] صندوق / بانک مبدأ را مشخص کنید
  - [FinanceCommands] دلیل برگشت وجه الزامی است
  - [FinanceCommands] برگشت وجه به مشتری فقط توسط مدیر سیستم امکان‌پذیر است
  - [FinanceCommands] تاریخ وارد شده معتبر نمی باشد
  - [FinanceCommands] مشتری یافت نشد
  - [FinanceCommands] صندوق / بانک انتخاب‌شده معتبر نیست
  - [FinanceCommands] دلیل ابطال الزامی است
  - [FinanceCommands] ابطال پرداخت فقط توسط مدیر سیستم امکان‌پذیر است
  - [FinanceCommands] پرداخت یافت نشد
  - [FinanceCommands] این پرداخت مربوط به یک چک است؛ برگشت یا حذف آن را از صفحه مدیریت چک‌ها انجام دهید
  - [FinanceCommands] این پرداخت قبلاً باطل شده است
  - [FinanceCommands] این ردیف مربوط به فاکتور است و فقط از طریق ویرایش یا حذف فاکتور تغییر می‌کند
  - [FinanceCommands] پرداخت آنلاین تأییدشده توسط درگاه قابل ابطال نیست؛ برای پس دادن مبلغ از «برگشت اعتبار به مشتری» استفاده کنید
  - [FinanceCommands] این ردیف قابل ابطال نیست
  - [FinanceCommands] فاکتور یافت نشد
  - [FinanceCommands] فاکتور متعلق به این مشتری/پروژه نیست
  - [FinanceCommands] پروژه یافت نشد
  - [FinanceCommands] پروژه متعلق به این مشتری نیست
  - [FinanceQueries] فاکتور یافت نشد
  - [FinanceQueries] فاکتور متعلق به این مشتری نیست
  - [FinanceQueries] نوبت یافت نشد
  - [FinanceQueries] نوبت متعلق به این مشتری نیست
  - [FinanceQueries] پروژه یافت نشد
  - [FinanceQueries] پروژه متعلق به این مشتری نیست

#### Invoices (21)
  - [InvoiceDiscountPolicy] درصد تخفیف باید بین 0 تا 100 باشد
  - [InvoiceDiscountPolicy] مبلغ تخفیف نمی تواند کمتر از صفر باشد
  - [InvoiceDiscountPolicy] مبلغ تخفیف نمی‌تواند بیشتر از جمع فاکتور باشد
  - [InvoiceDiscountPolicy] حداکثر اعمال تخفیف مجاز برای شما {maxAllowedPercent:0.##}% می باشد
  - [InvoiceDiscountPolicy] شما مجوز ثبت تخفیف برای این نوع پروژه را ندارید!
  - [CreateInvoiceCommand] فاکتور باید حداقل یک قلم داشته باشد
  - [CreateInvoiceCommand] پروژه این فاکتور متعلق به این مشتری نیست
  - [CreateInvoice] مبلغ تخفیف نمی تواند کمتر از صفر باشد
  - [CreateInvoice] درصد تخفیف باید بین 0 تا 100 باشد
  - [UpdateInvoiceCommand] فاکتور باید حداقل یک قلم داشته باشد
  - [UpdateInvoiceCommand] فاکتور یافت نشد!
  - [UpdateInvoiceCommand] خانواده یافت نشد!
  - [UpdateInvoiceCommand] برای این فاکتور پرداخت ثبت شده است؛ تغییر خانواده امکان‌پذیر نیست
  - [GetInvoiceForPrintQuery] فاکتور یافت نشد
  - [InvoiceTemplateFeatures] قالب فاکتور تعریف نشده است
  - [InvoiceTemplateFeatures] فاکتور یافت نشد
  - [InvoiceTemplateFeatures] اندازه کاغذ را انتخاب کنید
  - [InvoiceTemplateFeatures] فایل ارسال‌شده معتبر نیست
  - [InvoiceTemplateFeatures] فقط تصویر JPG یا PNG پذیرفته می‌شود
  - [InvoiceTemplateFeatures] ابعاد تصویر بیش از حد بزرگ است (حداکثر ۱۰٬۰۰۰ پیکسل)
  - [InvoiceTemplateFeatures] ابتدا تصویر طرح فاکتور را بارگذاری کنید

#### LoginAudit (5)
  - [GetLoginAuditLogs] تاریخ پایان باید بعد از تاریخ شروع باشد
  - [GetLoginAuditSummaryQuery] تاریخ پایان باید بعد از تاریخ شروع باشد
  - [GetLoginAuditSummaryQuery] بازه گزارش نمی‌تواند بیشتر از {LoginAuditRules.MaxSummaryDays} روز باشد
  - [GetLoginAuditSummary] تاریخ پایان باید بعد از تاریخ شروع باشد
  - [GetLoginAuditSummary] بازه گزارش نمی‌تواند بیشتر از {LoginAuditRules.MaxSummaryDays} روز باشد

#### Loyalty (29)
  - [AdjustLoyaltyBalanceCommand] خانواده را انتخاب کنید
  - [AdjustLoyaltyBalanceCommand] نوع اصلاح معتبر نیست
  - [AdjustLoyaltyBalanceCommand] مقدار اصلاح نمی‌تواند صفر باشد
  - [AdjustLoyaltyBalanceCommand] مقدار اصلاح معتبر نیست
  - [AdjustLoyaltyBalanceCommand] مقدار باید عدد صحیح باشد
  - [AdjustLoyaltyBalanceCommand] تعداد امتیاز معتبر نیست
  - [AdjustLoyaltyBalanceCommand] دلیل اصلاح الزامی است
  - [AdjustLoyaltyBalanceCommand] دلیل اصلاح باید حداقل ۸ حرف باشد
  - [AdjustLoyaltyBalanceCommand] خانواده پیدا نشد
  - [CreateLoyaltyCampaignCommand] عنوان کمپین را وارد کنید
  - [CreateLoyaltyCampaignCommand] رویداد کمپین معتبر نیست
  - [CreateLoyaltyCampaignCommand] گیرنده پاداش معتبر نیست
  - [CreateLoyaltyCampaignCommand] مبلغ اعتبار معتبر نیست
  - [CreateLoyaltyCampaignCommand] تعداد امتیاز معتبر نیست
  - [CreateLoyaltyCampaignCommand] درصد کوپن باید بین ۰ تا ۱۰۰ باشد
  - [CreateLoyaltyCampaignCommand] حداقل یک جایزه معتبر مشخص کنید
  - [CreateLoyaltyCampaignCommand] مدت اعتبار باید بین ۱ تا ۳۶۵۰ روز باشد
  - [CreateLoyaltyCampaignCommand] حداقل مبلغ معتبر نیست
  - [CreateLoyaltyCampaignCommand] سقف بودجه معتبر نیست
  - [SaveLoyaltySettingsCommand] تنظیمات ارسال نشده است
  - [SaveLoyaltySettingsCommand] مدت اعتبار باید بین ۱ تا ۳۶۵۰ روز باشد
  - [SaveLoyaltySettingsCommand] حداقل مبلغ معتبر نیست
  - [SaveLoyaltySettingsCommand] نسبت امتیاز باید حداقل ۱ باشد
  - [SaveLoyaltySettingsCommand] ارزش هر امتیاز معتبر نیست
  - [SaveLoyaltySettingsCommand] قالب پیامک صدور جایزه معتبر نیست
  - [SaveLoyaltySettingsCommand] قالب پیامک انقضا معتبر نیست
  - [SaveLoyaltySettingsCommand] قالب پیام خوشامدگویی معتبر نیست
  - [SetLoyaltyCampaignActiveCommand] کمپین پیدا نشد
  - [GetLoyaltyMemberQuery] خانواده پیدا نشد

#### Notification (18)
  - [CreateNotification] لطفا متن پیام را وارد کنید
  - [CreateNotification] شخصی برای ارسال پیام انتخاب نشده، لطفاً خانم یا آقا را انتخاب کنید
  - [CreateNotification] خانواده ای برای ارسال پیام انتخاب نشده،لطفاً خانواده(های) مورد نظر را انتخاب کنید
  - [CreateNotification] حداکثر {CreateNotificationCommandHandler.MaxFamilies} خانواده در هر ارسال قابل انتخاب است
  - [CreateNotification] متن پیام حداکثر {CreateNotificationCommandHandler.MaxTextLength} کاراکتر است
  - [CreatePaymentNotification] نوبت یافت نشد!
  - [CreatePaymentNotification] خانواده با نوبت مطابقت ندارد!
  - [CreatePaymentNotification] پروژه متعلق به این مشتری نیست
  - [CreatePaymentNotification] فاکتور متعلق به این مشتری نیست
  - [CreatePaymentNotification] نوبت تغییر کرده یا لغو شده است؛ اطلاعات را دوباره بارگذاری کنید
  - [CreatePaymentNotification] لطفا متن پیام را وارد کنید
  - [CreatePaymentNotification] لطفا مبلغ معتبر وارد کنید
  - [CreatePaymentNotification] شخصی برای ارسال پیام انتخاب نشده، لطفاً خانم یا آقا را انتخاب کنید
  - [DeleteNotificationCommand] شناسه پیامک معتبر نیست
  - [DeleteNotificationCommand] پیامک یافت نشد
  - [DeleteNotificationCommand] فقط پیامک‌های ناموفق یا ارسال‌نشده قابل حذف هستند
  - [RetrySendNotificationCommand] کار صف قدیمی معتبر نیست و نیاز به بررسی دارد
  - [RetrySendNotificationCommand] پیام نوبت قدیمی یا نامعتبر است و ارسال مجدد نمی‌شود

#### NotificationSchedules (8)
  - [SendNotificationScheduleNowCommand] شناسه پیامک معتبر نیست
  - [SendNotificationScheduleNowCommand] پیامکی با این شناسه یافت نشد!
  - [SendNotificationScheduleNowCommand] این پیامک قبلاً پردازش شده است.
  - [SendNotificationScheduleNowCommand] این پیامک لغو شده و قابل ارسال نیست.
  - [SendNotificationScheduleNowCommand] پیام درصف ارسال است و به زودی ارسال خواهد شد
  - [SendNotificationScheduleNowCommand] زمان یادآوری نوبت بر اساس زمان نوبت محاسبه می‌شود و امکان ارسال فوری آن وجود ندارد.
  - [GetNotificationSchedulePreviewQuery] شناسه پیامک معتبر نیست
  - [GetNotificationSchedulePreviewQuery] پیامکی با این شناسه یافت نشد!

#### NotificationTemplates (9)
  - [SaveProjectTypeTemplatesCommand] نوع پروژه یافت نشد!
  - [SaveProjectTypeTemplates] نوع پروژه مشخص نشده است.
  - [SaveProjectTypeTemplates] هیچ پیامکی برای ذخیره ارسال نشده است.
  - [SaveProjectTypeTemplates] هر پیامک فقط یک بار می‌تواند ارسال شود.
  - [SaveProjectTypeTemplates] متن پیامک نباید بیشتر از {MaxTextLength} کاراکتر باشد.
  - [SaveProjectTypeTemplates] فاصله ارسال یادآوری باید بین ۰ تا {MaxReminderHours} ساعت باشد.
  - [SaveProjectTypeTemplates] متن پیامک فعال نمی‌تواند خالی باشد.
  - [SaveProjectTypeTemplates] برای پیامک فعال حداقل یک گیرنده انتخاب کنید.
  - [GetProjectTypeTemplatesQuery] نوع پروژه یافت نشد!

#### Permissions (1)
  - [CreatePermissionCommand] برخی از صفحات انتخاب شده معتبر نیستند

#### PersonnelProfile (2)
  - [PersonnelProfileSection] بخش درخواستی معتبر نیست
  - [PersonnelProfileSection] این بخش برای شما فعال نیست

#### Products (3)
  - [ProductUpsert] لطفاً عنوان را وارد نمایید
  - [ProductUpsert] عنوان باید کمتر از 255 کاراکتر باشد
  - [ProductUpsert] قیمت فروش کالا باید از قیمت خرید بیشتر باشد

#### Projects (54)
  - [ProjectAccess] پروژه یافت نشد
  - [AttachScheduleToProjectCommand] نوبت انتخاب‌شده یافت نشد!
  - [AttachScheduleToProjectCommand] این نوبت قبلاً به پروژه دیگری متصل شده است
  - [AttachScheduleToProjectCommand] نوبت انتخاب‌شده لغو شده است
  - [AttachScheduleToProjectCommand] نوبت انتخاب‌شده متعلق به مشتری این پروژه نیست
  - [AttachScheduleToProjectCommand] این پروژه ناموفق ثبت شده است
  - [AttachScheduleToProjectCommand] برای اتصال نوبت به پروژه، سالن و لوکیشن نوبت باید مشخص باشد
  - [AttachScheduleToProjectCommand] این نوبت هنوز به تایمی در پروژه‌ی دیگری متصل است و طبق تنظیمات مجموعه قابل انتقال نیست.
  - [ChangeProjectStatusCommand] پروژه‌ای با این شناسه یافت نشد
  - [ChangeProjectStatusCommand] وضعیت انتخاب‌شده یافت نشد
  - [CreateGroupedProjectsForDaySchedulesCommand] تاریخ معتبر نیست!
  - [CreateGroupedProjectsForDaySchedulesCommand] لوکیشن معتبر نیست
  - [CreateGroupedProjectsForDaySchedulesCommand] گروه‌بندی نوبت‌ها معتبر نیست
  - [CreateGroupedProjectsForDaySchedulesCommand] یکی از نوبت‌ها یافت نشد؛ فهرست را به‌روز کنید
  - [CreateGroupedProjectsForDaySchedulesCommand] برای یکی از نوبت‌ها قبلاً پروژه ثبت شده است؛ فهرست را به‌روز کنید
  - [CreateGroupedProjectsForDaySchedulesCommand] یکی از نوبت‌ها لغو شده است؛ فهرست را به‌روز کنید
  - [CreateGroupedProjectsForDaySchedulesCommand] نوبت‌های یک گروه باید متعلق به همان مشتری و همان روز باشند
  - [CreateGroupedProjectsForDaySchedulesCommand] سالن یکی از نوبت‌ها در لوکیشن انتخاب‌شده نیست
  - [CreateProjectCommand] نوبت انتخاب‌شده یافت نشد!
  - [CreateProjectCommand] برای این نوبت قبلاً پروژه ثبت شده است
  - [CreateProjectCommand] نوبت انتخاب‌شده لغو شده است
  - [CreateProjectCommand] نوبت انتخاب‌شده متعلق به این خانواده نیست
  - [CreateProjectCommand] سالن یا لوکیشن نوبت مشخص نیست
  - [CreateProjectsForDaySchedulesCommand] نوبت‌های این روز همزمان به پروژه متصل شدند؛ لطفاً صفحه را بارگذاری مجدد کنید.
  - [FailedProjectComnand] پروژه ای با این شناسه یافت نشد
  - [FailedProjectComnand] لطفاً ابتدا وضعیت های پروژه را تعریف کنید!
  - [FailedProjectComnand] بازگرداندن این پروژه نیاز به تأیید انجام‌دهنده دارد؛ از تغییر وضعیت پروژه استفاده کنید
  - [FailedProjectComnand] لطفاً ابتدا علت عدم موفقیت پروژه را مشخص کنید
  - [FailedProjectComnand] وضعیت «پایان ناموفق» برای پروژه‌ها تعریف نشده است
  - [SaveCustomerReactionsCommand] کاربر احراز هویت نشده است
  - [SaveCustomerReactionsCommand] پروژه یافت نشد
  - [SaveCustomerReactionsCommand] پیش از بررسی تصاویر، لطفاً بدهی خود را تسویه کنید
  - [SaveCustomerReactions] شناسه پروژه معتبر نیست
  - [SaveCustomerReactions] لطفاً حداقل یک فایل را بررسی کنید
  - [SaveCustomerReactions] هر فایل فقط یک بار و فقط در یکی از دو فهرست تأیید یا رد قرار گیرد
  - [SaveCustomerReactions] توضیحات کلی نباید بیشتر از 1000 کاراکتر باشد
  - [SaveCustomerReactions] شناسه فایل معتبر نیست
  - [SaveCustomerReactions] دلیل رد نباید بیشتر از 500 کاراکتر باشد
  - [ProjectSendMessage] شخصی برای ارسال پیام انتخاب نشده!
  - [ProjectUpsert] کد پروژه باید فقط شامل اعداد باشد
  - [ProjectUpsert] کد پروژه معتبر نیست!
  - [ProjectUpsert] لطفاً مطمئن شوید تاریخ قرارداد و شماره قرارداد را صحیح وارد کردید
  - [ProjectUpsert] تاریخ معتبر نیست
  - [ProjectUpsert] ساعت معتبر نیست
  - [ProjectUpsert] لوکیشن باید مشخص شود
  - [ProjectUpsert] لوکیشن معتبر نیست
  - [ProjectUpsert] سالن باید مشخص شود
  - [ProjectUpsert] سالن معتبر نیست
  - [ProjectUpsert] تدوینگر باید مشخص شود
  - [ProjectUpsert] تدوینگر معتبر نیست
  - [UpdateProjectCommand] زمان پروژه ارسال شده متعلق به این پروژه نیست
  - [GetAllProjectsWithDetailQuery] تاریخ فیلتر نامعتبر است؛ نمونه درست: 1405/04/15
  - [GetAppointmentProjectOptionsQuery] نوبت انتخاب‌شده یافت نشد!
  - [GetAppointmentProjectOptionsQuery] نوبت انتخاب‌شده لغو شده است

#### ProjectWorker (11)
  - [ProjectStepTransition] مرحله مقصد نامعتبر است یا به آن دسترسی ندارید
  - [ProjectStepTransition] شما به مرحله فعلی پروژه دسترسی ندارید
  - [ProjectStepTransition] ثبت چک لیست فقط برای رفتن به مرحله بعد است
  - [ProjectStepTransition] شما مجوز رفتن به مرحله بعد را ندارید
  - [ProjectStepTransition] شما مجوز رفتن به مرحله بعد از {blocked.Title} را ندارید
  - [CreateWorkerDesc] لطفاً متن توضیحات را وارد کنید
  - [WorkerCheckListDoneCommand] پروژه ای با این شناسه یافت نشد
  - [WorkerCheckListDoneCommand] نوع مرحله نامعتبر است
  - [WorkerCheckListDoneCommand] مرحله پروژه تغییر کرده است. لطفاً صفحه را دوباره بارگذاری کنید.
  - [WorkerCheckListDoneCommand] شخص دیگری به عنوان مسئول کار بر روی این پروژه انتخاب شده
  - [WorkerCheckListDoneCommand] وضعیت همه موارد چک لیست باید ارسال شود

#### ReleaseNotes (13)
  - [CreateReleaseNoteItemCommand] دسته‌بندی معتبر نیست
  - [CreateReleaseNoteItemCommand] بخش را وارد کنید
  - [CreateReleaseNoteItemCommand] عنوان را وارد کنید
  - [SetReleaseNoteStatusCommand] موردی انتخاب نشده است
  - [SetReleaseNoteStatusCommand] وضعیت معتبر نیست
  - [SetReleaseNoteStatusCommand] برخی موارد پیدا نشدند؛ صفحه را مجدداً بارگذاری کنید
  - [UpdateReleaseNoteItemCommand] دسته‌بندی معتبر نیست
  - [UpdateReleaseNoteItemCommand] بخش را وارد کنید
  - [UpdateReleaseNoteItemCommand] عنوان را وارد کنید
  - [UpdateReleaseNoteItemCommand] ترتیب معتبر نیست
  - [UpdateReleaseNoteItemCommand] مورد پیدا نشد
  - [GetPublishedReleaseNotesQuery] تاریخ معتبر نیست
  - [ReleaseNoteSync] این محیط به‌روزرسانی‌ها را از جای دیگری دریافت نمی‌کند

#### Reports (2)
  - [Reports] سال گزارش معتبر نیست
  - [Reports] ماه گزارش معتبر نیست

#### Roles (2)
  - [AssignRole] نقشی انتخاب نشده!
  - [AssignRole] نقش ها معتبر نیستند!

#### Schedules (31)
  - [ScheduleAvailability] سالن در این تاریخ تعطیل می‌باشد
  - [ScheduleAvailability] ساعت انتخابی خارج از بازه شیفت‌های کاری تعریف‌شده برای این سالن است
  - [ScheduleAvailability] مدت زمان انتخابی باید مضربی از {matchedShift.SlotDuration} دقیقه باشد
  - [ScheduleAvailability] ساعت انتخابی خارج از بازه کاری است
  - [ScheduleAvailability] مدت زمان نوبت باید مضربی از {slotMinutes} دقیقه باشد
  - [CancelScheduleCommand] لطفاً ابتدا علت لغو را مشخص کنید
  - [CancelScheduleCommand] نوبتی با این شناسه یافت نشد
  - [CancelScheduleCommand] این نوبت قبلاً لغو شده
  - [CancelScheduleCommand] این نوبت لغو نشده است
  - [CancelScheduleCommand] این تاریخ و ساعت برای خانواده ای دیگری رزرو شده است
  - [CancelScheduleCommand] برای این خانواده در این بازه زمانی، نوبت دیگری ثبت شده!
  - [CreateApointment] این تاریخ و ساعت برای خانواده ای دیگری رزرو شده است
  - [CreateApointment] برای این خانواده در این بازه زمانی، نوبت دیگری ثبت شده!
  - [CreateApointment] لطفا شماره همراه را بدرستی وارد کنید
  - [CreateScheduleCommand] ساعت نوبت معتبر نیست
  - [CreateScheduleCommand] امکان ثبت نوبتی که پایان آن در روز جاری نباشد، وجود ندارد
  - [CreateScheduleCommand] این تاریخ و ساعت برای خانواده دیگری رزرو شده است
  - [CreateScheduleCommand] برای این خانواده در این بازه زمانی، نوبت دیگری ثبت شده!
  - [CreateSchedule] تاریخ معتبر نیست!
  - [CreateSchedule] مدت زمان نوبت معتبر نیست
  - [CreateSchedule] حداقل تعداد عکس باید بین ۱ تا ۵۰ باشد
  - [CreateSchedule] ساعت نوبت معتبر نیست (قالب HH:mm)
  - [CreateSchedule] مدت زمان نوبت باید بیشتر از صفر باشد و نوبت تا پایان همان روز تمام شود
  - [DeleteScheduleCommand] پیش‌پرداخت این نوبت مربوط به یک چک است و قابل حذف نیست؛ ابتدا از صفحه مدیریت چک‌ها اقدام کنید
  - [UpdateScheduleCommand] نوبتی با این شناسه یافت نشد
  - [UpdateScheduleCommand] ساعت نوبت معتبر نیست
  - [UpdateScheduleCommand] این تاریخ و ساعت برای خانواده ای دیگری رزرو شده است
  - [UpdateScheduleCommand] برای این خانواده در این بازه زمانی، نوبت دیگری ثبت شده!
  - [UpdateScheduleCommand] این نوبت به تایمی در پروژه متصل است و طبق تنظیمات مجموعه، تغییر پروژه‌ی آن امکان‌پذیر نیست.
  - [UpdateScheduleCommand] برای اتصال نوبت به پروژه، سالن نوبت باید مشخص باشد
  - [UpdateScheduleCommand] لوکیشنی برای سالن این نوبت یافت نشد!

#### Settings (17)
  - [SaveStudioSettingsCommand] تنظیمات ارسال نشده است
  - [SaveStudioSettingsCommand] نسخه تنظیمات مشخص نیست؛ صفحه را مجدداً بارگذاری کنید
  - [SaveStudioSettingsCommand] تنظیمات مالی ارسال نشده است
  - [SaveStudioSettingsCommand] تنظیمات نوبت‌دهی ارسال نشده است
  - [SaveStudioSettingsCommand] تنظیمات ثبت مشتری ارسال نشده است
  - [SaveStudioSettingsCommand] مبلغ بیعانه باید یک عدد صحیح و نامنفی باشد
  - [SaveStudioSettingsCommand] درصد مالیات باید عدد صحیحی بین ۰ تا ۱۰۰ باشد
  - [SaveStudioSettingsCommand] تب پیش‌فرض پرداخت معتبر نیست
  - [SaveStudioSettingsCommand] پیش‌فرض پرداخت بیعانه معتبر نیست
  - [SaveStudioSettingsCommand] پیش‌فرض پرداخت بدهی معتبر نیست
  - [SaveStudioSettingsCommand] ساعت یادآوری و لغو باید بین ۱ تا {DepositReminderDefaultsDto.MaxHours} باشد و یادآوری پیش از لغو انجام شود
  - [SaveStudioSettingsCommand] مدت زمان پیش‌فرض باید یکی از گزینه‌های مجاز باشد
  - [SaveStudioSettingsCommand] طریقه نوبت‌گیری پیش‌فرض معتبر نیست
  - [SaveStudioSettingsCommand] ترتیب نقش‌های تیم اجرایی معتبر نیست
  - [SaveStudioSettingsCommand] ترتیب نقش‌های اجرایی معتبر نیست
  - [SaveStudioSettingsCommand] ترتیب فرم‌های ثبت مشتری معتبر نیست
  - [SaveStudioSettingsCommand] طریقه پرداخت، صندوق / بانک یا طریقه نوبت‌گیری انتخاب‌شده معتبر یا فعال نیست؛ صفحه را مجدداً بارگذاری کنید

#### SupportTickets (25)
  - [CreateSupportTicketCommand] ثبت گزارش خطا فعال نیست
  - [CreateSupportTicketCommand] در نشست پشتیبانی گزارش ثبت نمی‌شود
  - [CreateSupportTicketCommand] شرح مشکل را بنویسید
  - [CreateSupportTicketCommand] متن گزارش بیش از حد طولانی است
  - [CreateSupportTicketCommand] شدت مشکل را انتخاب کنید
  - [CreateSupportTicketCommand] درخواست نامعتبر است؛ صفحه را تازه کنید
  - [CreateSupportTicketCommand] حداکثر {SupportTicketRules.MaxFiles} تصویر پیوست کنید
  - [CreateSupportTicketCommand] حجم هر تصویر باید کمتر از ۲ مگابایت باشد
  - [CreateSupportTicketCommand] فقط تصویر PNG، JPEG یا WebP پذیرفته می‌شود
  - [CreateSupportTicketCommand] تعداد گزارش‌های شما زیاد است؛ چند دقیقه‌ی دیگر دوباره تلاش کنید
  - [SupportTicketAdmin] گزارش یافت نشد
  - [SupportTicketAdmin] وضعیت نامعتبر است
  - [SupportTicketAdmin] برای «رد شد» یا «تکراری» توضیح لازم است
  - [SupportTicketAdmin] توضیح بیش از حد طولانی است
  - [SupportTicketAdmin] کانال نامعتبر است
  - [SupportTicketAdmin] شناسه‌ی مقصد نامعتبر است (عدد گفتگو یا ‎@نام کانال)
  - [SupportTicketAdmin] توکن این کانال در تنظیمات سرور ثبت نشده است
  - [SupportTicketAdmin] شناسه‌ی مقصد این کانال را وارد کنید
  - [SupportTicketAdmin] شناسه‌ی مقصد را درست وارد کنید
  - [SupportTicketConversation] گزارش یافت نشد
  - [SupportTicketConversation] در نشست پشتیبانی پاسخ‌ها خوانده‌شده نمی‌شوند
  - [SupportTicketConversation] ثبت گزارش خطا فعال نیست
  - [SupportTicketConversation] در نشست پشتیبانی پاسخ ثبت نمی‌شود
  - [SupportTicketConversation] این گزارش بسته شده است؛ اگر مشکل ادامه دارد گزارش تازه بفرستید
  - [SupportTicketConversation] تعداد پیام‌های شما زیاد است؛ چند دقیقه‌ی دیگر دوباره تلاش کنید

#### Surveys (49)
  - [SurveyQuestionDto] متن سؤال الزامی است
  - [SurveyQuestionDto] متن سؤال نباید بیشتر از 250 کاراکتر باشد
  - [SurveyQuestionDto] نوع سؤال نامعتبر است
  - [SurveyQuestionDto] سؤال گزینه‌ای باید حداقل دو گزینه متفاوت (حداکثر 100 کاراکتر) داشته باشد
  - [SurveyQuestionDto] حداقل یک سؤال لازم است
  - [SurveyQuestionDto] حداکثر {MaxQuestions} سؤال مجاز است
  - [SurveyQuestionDto] شناسه سؤال‌ها تکراری است
  - [SurveyQuestionDto] حداکثر یک سؤال می‌تواند معیار رضایت کلی باشد
  - [SurveyRules] عنوان قانون الزامی است
  - [SurveyRules] عنوان قانون نباید بیشتر از 100 کاراکتر باشد
  - [SurveyRules] رویداد قانون باید تغییر وضعیت پروژه باشد
  - [SurveyRules] وضعیت پروژه الزامی است
  - [SurveyRules] نوع پروژه نامعتبر است
  - [SurveyRules] پرسشنامه الزامی است
  - [SurveyRules] تاخیر مجاز بین صفر تا ۷۲۰ ساعت است
  - [SurveyRules] پرسشنامه یافت نشد
  - [SurveyRules] برای قانون فعال، پرسشنامه باید منتشر و فعال باشد
  - [SurveyRules] وضعیت قانون باید با وضعیت پرسشنامه یکسان باشد
  - [SurveyRules] قانون فعال «{clash.Name}» برای همین وضعیت و نوع پروژه وجود دارد
  - [SurveyRules] قانون یافت نشد
  - [SurveyInvitationCommands] دعوت‌نامه یافت نشد
  - [SurveyInvitationCommands] گیرندهٔ نامعتبر
  - [SurveyInvitationCommands] این دعوت‌نامه دیگر قابل تأیید نیست
  - [SurveyInvitationCommands] نظرسنجی غیرفعال است
  - [SurveyInvitationCommands] گیرندهٔ پیامک را انتخاب کنید
  - [SurveyInvitationCommands] پروژه دیگر معتبر نیست
  - [SurveyInvitationCommands] گیرنده دریافت پیامک نظرسنجی را غیرفعال کرده است
  - [SurveyInvitationCommands] شمارهٔ موبایل گیرندهٔ انتخاب‌شده ثبت نشده یا نامعتبر است
  - [SurveyInvitationCommands] لینکی برای این دعوت‌نامه در دسترس نیست
  - [SurveyInvitationCommands] آدرس عمومی نظرسنجی تنظیم نشده است
  - [SurveyWorkspace] صفحه نامعتبر است
  - [SurveySettings] آستانه نارضایتی باید بین ۱ تا ۳ باشد
  - [SurveySettings] مدت اعتبار لینک باید بین ۱ تا ۹۰ روز باشد
  - [SurveySettings] فاصله یادآوری باید بین ۱ تا ۷۲۰ ساعت باشد
  - [SurveySettings] مهلت رسیدگی باید بین ۱ تا ۱۶۸ ساعت باشد
  - [SurveySettings] متن پیامک اولیه باید شامل {SurveyLink} باشد
  - [SurveySettings] متن پیامک یادآوری باید شامل {SurveyLink} باشد
  - [SurveySettings] کاربر انتخاب‌شده برای رسیدگی یافت نشد
  - [SurveySettings] نوع پیگیری انتخاب‌شده یافت نشد
  - [SurveyTemplates] عنوان پرسشنامه الزامی است
  - [SurveyTemplates] عنوان پرسشنامه نباید بیشتر از 100 کاراکتر باشد
  - [SurveyTemplates] وضعیت پروژه الزامی است
  - [SurveyTemplates] وضعیت پروژه معتبر نیست
  - [SurveyTemplates] پرسشنامه یافت نشد
  - [SurveyTemplates] وضعیت پرسشنامهٔ منتشرشده قابل تغییر نیست؛ پرسشنامهٔ جدید بسازید
  - [SurveyTemplates] ابتدا وضعیت پروژه پرسشنامه را مشخص کنید
  - [SurveyTemplates] پرسشنامه برای انتشار معتبر نیست
  - [SurveyTemplates] پرسشنامه تغییری برای انتشار ندارد
  - [SurveyTemplates] ابتدا پرسشنامه را منتشر کنید

#### Tags (14)
  - [CreateTagGroup] عنوان گروه تگ الزامی است
  - [CreateTagGroup] عنوان گروه تگ نباید بیشتر از 255 کاراکتر باشد
  - [CreateTagGroup] رنگ نباید بیشتر از 8 کاراکتر باشد
  - [UpdateTagGroup] شناسه گروه تگ نامعتبر است
  - [UpdateTagGroup] عنوان گروه تگ الزامی است
  - [UpdateTagGroup] عنوان گروه تگ نباید بیشتر از 255 کاراکتر باشد
  - [UpdateTagGroup] رنگ نباید بیشتر از 8 کاراکتر باشد
  - [CreateTag] عنوان تگ الزامی است
  - [CreateTag] عنوان تگ نباید بیشتر از 255 کاراکتر باشد
  - [CreateTag] گروه تگ الزامی است
  - [UpdateTag] شناسه تگ نامعتبر است
  - [UpdateTag] عنوان تگ الزامی است
  - [UpdateTag] عنوان تگ نباید بیشتر از 255 کاراکتر باشد
  - [UpdateTag] گروه تگ الزامی است

#### TenantFeatures (2)
  - [SetTenantFeatureCommand] امکان انتخاب‌شده شناخته‌شده نیست
  - [SetTenantFeatureCommand] مشتری یافت نشد

#### Tenants (14)
  - [CreateTenantCommand] دامنه وارد شده معتبر نیست
  - [CreateTenantCommand] این دامنه قبلاً برای مستأجر دیگری ثبت شده است
  - [ResetTenantUserTwoFactorCommand] مشتری یافت نشد
  - [ResetTenantUserTwoFactorCommand] این کاربر در مجموعه انتخاب‌شده یافت نشد
  - [SetTenantUserPasswordCommand] مشتری یافت نشد
  - [SetTenantUserPasswordCommand] این کاربر در مجموعه انتخاب‌شده یافت نشد
  - [SetTenantUserPasswordCommand] این فرد نام کاربری ندارد و نمی‌تواند وارد سامانه شود
  - [SetTenantUserPassword] رمز عبور جدید را وارد کنید
  - [SetTenantUserPassword] رمز عبور باید بین {PasswordPolicy.MinLength} تا {PasswordPolicy.MaxLength} نویسه باشد
  - [UpdateTenantCommand] دامنه وارد شده معتبر نیست
  - [UpdateTenantCommand] مشتری یافت نشد
  - [UpdateTenantCommand] دامنه و وضعیت مجموعه‌ای که از طریق آن وارد شده‌اید قابل تغییر نیست
  - [UpdateTenantCommand] این دامنه قبلاً برای مستأجر دیگری ثبت شده است
  - [GetTenantQuery] مشتری یافت نشد

#### Tracks (40)
  - [CreateTrack] شناسه خانواده ضروری است
  - [CreateTrack] شناسه خانواده معتبر نیست
  - [CreateTrack] نوع پیگیری ضروری است
  - [CreateTrack] نوع پیگیری معتبر نیست
  - [CreateTrackDetail] شناسه پرونده معتبر نیست
  - [CreateTrackDetail] توضیحات پیگیری ضروری است
  - [CreateTrackDetail] توضیحات پیگیری نباید بیشتر از ۴۰۰۰ نویسه باشد
  - [CreateTrackDetail] تاریخ پیگیری ضروری است
  - [CreateTrackDetail] تاریخ پیگیری معتبر نیست
  - [CreateTrackDetail] ساعت پیگیری ضروری است
  - [CreateTrackDetail] ساعت پیگیری معتبر نیست
  - [CreateTrackDetail] برای پیگیری بعدی، تاریخ و ساعت را با هم وارد کنید
  - [CreateTrackDetail] تاریخ پیگیری بعدی معتبر نیست
  - [CreateTrackDetail] ساعت پیگیری بعدی معتبر نیست
  - [CreateTrackDetail] مسئول پیگیری بعدی معتبر نیست
  - [CreateTrackDetail] مسئول پیگیری بعدی ضروری است
  - [DeleteTrack] شناسه پرونده معتبر نیست
  - [DeleteTrackDetail] شناسه سابقه پیگیری معتبر نیست
  - [EditTrackDetail] شناسه پرونده معتبر نیست
  - [EditTrackDetail] شناسه سابقه پیگیری معتبر نیست
  - [EditTrackDetail] توضیحات پیگیری ضروری است
  - [EditTrackDetail] توضیحات پیگیری نباید بیشتر از ۴۰۰۰ نویسه باشد
  - [EditTrackDetail] تاریخ پیگیری ضروری است
  - [EditTrackDetail] تاریخ پیگیری معتبر نیست
  - [EditTrackDetail] ساعت پیگیری ضروری است
  - [EditTrackDetail] ساعت پیگیری معتبر نیست
  - [EditTrackDetail] برای پیگیری بعدی، تاریخ و ساعت را با هم وارد کنید
  - [EditTrackDetail] تاریخ پیگیری بعدی معتبر نیست
  - [EditTrackDetail] ساعت پیگیری بعدی معتبر نیست
  - [EditTrackDetail] مسئول پیگیری بعدی معتبر نیست
  - [EditTrackDetail] مسئول پیگیری بعدی ضروری است
  - [FinishedTrack] شناسه پرونده معتبر نیست
  - [FinishedTrack] علت عدم موفقیت معتبر نیست
  - [FinishedTrack] علت عدم موفقیت برای بستن ناموفق پرونده ضروری است
  - [GetTrackManageGrid] شماره صفحه معتبر نیست
  - [GetTrackManageGrid] تعداد نمایش باید بین ۱ تا {MaxPageSize} باشد
  - [GetTrackManageGrid] متن جستجو حداکثر ۱۰۰ کاراکتر است
  - [GetTrackManageGrid] تاریخ شروع پیگیری بعدی صحیح نیست
  - [GetTrackManageGrid] تاریخ پایان پیگیری بعدی صحیح نیست
  - [GetTrackManageGrid] تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد

#### Transactions (19)
  - [CreatePayment] مبلغ نمیتونه صفر باشه
  - [CreatePayment] لطفاً تاریخ را وارد کنید
  - [CreatePayment] لطفاً ساعت را وارد کنید
  - [PaymentBuilder] تاریخ وارد شده معتبر نمی باشد
  - [PaymentBuilder] ساعت وارد شده معتبر نمی باشد
  - [PaymentBuilder] برای دریافت هزینه باید خانواده یا پروژه مشخص باشد
  - [PaymentBuilder] مشتری یافت نشد
  - [PaymentBuilder] پروژه این پرداخت متعلق به این مشتری نیست
  - [PaymentBuilder] فاکتور این پرداخت متعلق به این مشتری نیست
  - [PaymentBuilder] نوبت این پرداخت متعلق به این مشتری نیست
  - [DeletePaymentCommand] پرداخت یافت نشد
  - [DeletePaymentCommand] این پرداخت مربوط به یک چک است و قابل حذف نیست؛ وضعیت یا حذف چک را از صفحه مدیریت چک‌ها انجام دهید
  - [DeletePaymentCommand] این ردیف باطل شده و قابل حذف نیست
  - [DeletePaymentCommand] حذف پرداخت فقط توسط مدیر سیستم امکان‌پذیر است
  - [DeletePaymentCommand] این ردیف مربوط به فاکتور است و فقط از طریق ویرایش یا حذف فاکتور تغییر می‌کند
  - [DeletePaymentCommand] پرداخت آنلاین تأییدشده توسط درگاه قابل حذف نیست؛ برای اصلاح، ردیف اصلاحی ثبت کنید
  - [OnlinePaymentSetResultCommand] شناسه تراکنش نامعتبر است
  - [OnlinePaymentSetResultCommand] تراکنش یافت نشد
  - [GetPaymentBreakdownQuery] پرداخت پیدا نشد

#### UploadFiles (1)
  - [UploadFile] پسوند فایل نامعتبر است!

#### Users (13)
  - [CreateUser] لطفا شماره همراه را بدرستی وارد کنید
  - [DeleteUserCommand] کاربر با این شناسه یافت نشد!
  - [UpdateUserCommand] در نشست پشتیبانی نمی‌توان رمز عبور تعیین کرد
  - [UpdateUserCommand] برای تغییر رمز خودتان از «امنیت حساب» در منوی حساب استفاده کنید
  - [UpdateUser] لطفا شماره همراه را بدرستی وارد کنید
  - [StaffManagementGuard] کاربر با این شناسه یافت نشد!
  - [StaffManagementGuard] نقش کاربر یافت نشد
  - [StaffManagementRules] امکان تغییر نقش، دسترسی یا وضعیت حساب خودتان وجود ندارد
  - [StaffManagementRules] فقط مدیر سیستم می‌تواند حساب مدیر یا منشی را مدیریت کند
  - [StaffManagementRules] فقط مدیر سیستم می‌تواند نقش مدیر یا منشی را اعطا کند
  - [StaffManagementRules] حداقل یک مدیر فعال باید در سیستم باقی بماند
  - [StaffManagementRules] شما فقط صفحاتی را می‌توانید اعطا کنید که خودتان به آن‌ها دسترسی دارید
  - [StaffManagementRules] حداکثر درصد تخفیفی که می‌توانید اعطا کنید {actorDiscount ?? 0}% است



---
## Decisions taken (2026-12-19) — supersede the options and the refund section above
1. The old «راهنما» modal is replaced by the new drawer; the 38 old guides are migrated (assets/help/*.json), to be expanded, not dropped.
2. Tour targets use `data-help-target`; the template editors' `data-help` is untouched.
3. Only the platform SystemAdmin edits tutorials (Panels/Admin/HelpAdmin.aspx); one content set for all studios; studio admins only read. No PageSeed.cs row: platform admins have no DB role/permission rows (config-based), so a row would grant nothing.
4. "Package" (subscription) is out of scope. "POS" = in-person card payment (تب پرداخت حضوری، نوع پرداخت پوز).
5. Refund is out of the plan as instructed. NOTE: the code still has `Finance/RefundCredit`, a refund UI in `#stFinCustomerModal` and «عودت وجه» in FactorPaids; only deleting a recorded payment is to be documented. Please confirm.
6. Node/Playwright installed locally (portable, outside the repo); `tools/help/check-help-targets.js` runs in deploy.yml.
7. DB: EF migrations + idempotent script. Release note: ReleaseNotes_20261219_HelpDrawer.
8. Help buttons: master pages via #mahyaPageHelp; admin/customer pages get a floating «؟ راهنما» button from the engine (login/logout/payresult excluded).
9. Unclear pages (Follow, Process_of_Preparing_Photos, Survey, LoyaltyReferrals, MyReports, Commission*) are treated as live and need the owner's confirmation.
Remaining Q's: own minimal rich-text editor; one sanitized JSON per version; page key = lower-case file name; audience (Staff/Platform/Customer) derived from the token.