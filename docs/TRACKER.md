# Homigo Care project tracker

Status values: `[x]` verified in this session, `[~]` code ready / owner check pending, `[ ]` todo, `NOT VERIFIED` not run or blocked by missing external setup.

## Owner phase plan

- [x] 1. Setup, rules, auto-create, checklist — Vercel production deployment verified
- [x] 2. Firestore collections, indexes and rules — live rules + 9 composite indexes deployed; 15 collection contracts created by Phase 3; legacy demo/test rows cleared (emulator allow/deny tests still NOT VERIFIED)
- [x] 3. Server API: bootstrap/initialize/health/admin actions/`review` — real Phase 3 initializer implemented; live admin claim, Firestore collections, settings/config/counters, RTDB metadata and demo cleanup verified
- [~] 4. OTP + WhatsApp, signed uploads, EmailJS, notify, secrets — all APIs deployed and protected; provider runtime sends pending owner keys
- [~] 5. Admin screens A1-A10 complete — Firestore data layer, status APIs, document viewer and credential setup UI shipped; browser verification running
- [x] 6. Admin live on Vercel — production deployment READY with `/api/health` Phase 4 checks
- [ ] 7. Professional app D1-D4
- [ ] 8. Professional app D5-D9 + APK
- [ ] 9. Patient app P1-P6
- [ ] 10. Patient app P7-P12 + APK
- [ ] 11. Final QA and pitch rehearsal

## Current repository scope

| ID | Feature | Status | Evidence / location |
|---|---|---|---|
| INF-01 | Firebase client config, RTDB rules, Firestore rules/indexes | [x] | `firebase/`, `src/firebase.ts`; live Firestore rules match the repo and 9 composite indexes are deployed |
| INF-02 | Auto-create missing RTDB config nodes | [x] | `src/init.ts` login fallback + `/api/provision` server initializer; live `settings/app`, `config/cities`, `config/specialties` and `meta/setup` verified |
| INF-06 | Global live status/error console and phase health runner | [x] | `src/status.tsx`, mounted in `src/App.tsx`, Settings controls; deep `/api/health` checks for Firestore, RTDB, Auth and the admin claim |
| INF-03 | Firestore migration and shared `types.ts` | [x] | `src/types.ts`, `src/firestore.ts`; admin data layer (`src/lib.tsx`) now reads/writes Firestore collections with Timestamp-safe formatting; RTDB keeps only the `settings/app` and `liveActivity` mirrors |
| INF-07 | Firestore contract verification | [~] | `npm run phase2:check` passed; live rules and 9 indexes deployed; emulator allow/deny tests NOT VERIFIED |
| INF-04 | Vercel server API | [x] | `api/health.ts`, `api/provision.ts`, `api/status.ts`, `api/review.ts`, `api/notify.ts`, `api/otp/*`, `api/upload/sign.ts`, `api/admin/*`; Phase 4 health is live; protected routes return JSON 401 without a token; all routes fit the 12-function limit |
| INF-05 | OTP / WhatsApp adapter | [~] | `api/otp/send.ts`, `api/otp/verify.ts`, `api/_lib/otp.ts`, `api/_lib/providers.ts`; phone validation, hashed sessions, per-phone/IP limits, admin test mode, custom-token flow and a live gateway check (`GET /api/otp/send` → gateway `/api/v1/status`, bots listed) deployed against `whatsapp-otp.bot-keep.xyz`. Real send NOT VERIFIED until the owner saves the gateway key |
| INF-06 | Signed Cloudinary / EmailJS notifications | [~] | `api/upload/sign.ts`, `api/admin/doc-url.ts`, `api/notify.ts`; signing and test-email contracts deployed; unsigned Cloudinary test passed; signed upload and real email NOT VERIFIED until API key/secret and EmailJS credentials are saved |
| A1 | Admin login | [~] | `src/App.tsx`; live app shell rendered with a real admin custom-token session (0 console errors); owner password login NOT VERIFIED |
| A2 | Dashboard | [x] | `src/pages.tsx`; live Firestore reads rendered live counts and recent `auditLogs` activity |
| A3-A5 | Professional queue/detail/status | [~] | `src/pages.tsx`; screen rendered live; status now runs through `/api/admin/professional-status` (Auth disable/revoke, notification, email, appointment flagging, audit). No real professional record was mutated |
| A6 | Patients | [~] | `src/pages.tsx`; screen rendered live; status/delete now runs through `/api/admin/patient-status` (Auth disable/revoke, soft delete, notify, audit). No real patient record was mutated |
| A7 | Appointments | [~] | `src/pages.tsx`; screen rendered live; cancel/delete releases matching `slotLocks`, sends notifications and email events. No real appointment was mutated |
| A8 | Settings | [x] | `src/pages.tsx`; screen rendered live; `settings/app` saves to Firestore and mirrors to RTDB; Phase 4/5 health controls present |
| A9 | Setup & Integrations surface | [x] | `src/integrations.tsx`; browser-verified credential forms, encrypted-secret mask, real OTP test, EmailJS test, Cloudinary signature test, OTP policy, health and Phase 3 initializer. WhatsApp section also links to the gateway admin panel and runs a live gateway/bot status check through `GET /api/otp/send` |
| A10 | Activity log | [x] | `src/pages.tsx`; live `auditLogs` render with actor/type/time, search, type filter and CSV export |
| QA-02 | Settings Phase 1/2 run controls | [x] | `src/pages.tsx`; Phase 1 performs live auth/RTDB/default-node read; Phase 2 reads live Firestore `settings/app` with the signed-in admin |
| QA-03 | Phase 3 health control | [x] | Settings and Integrations call the deep `/api/health`; Firestore, RTDB, Auth, admin claim and optional providers are reported individually; Phase 3 initializer verified live |
| QA-04 | Phase 4 provider control | [~] | Settings Phase 4 check correctly reports `NOT VERIFIED` while `whatsapp`/`emailjs` keys are missing; the Setup tests return explicit configuration errors instead of fake success |
| QA-05 | Phase 5 credential control | [x] | Settings Phase 5 check → `PASS`; live save/read/remove round trip stored AES-256-GCM ciphertext in `secrets/cloudinary_api_key`, returned only `••••5150`, and deleted the document on removal |
| D1-D9 | Professional Android app | [ ] | Kotlin/Compose project not started |
| P1-P12 | Patient Android app | [ ] | Kotlin/Compose project not started |
| QA-01 | Emulator/rules/manual tests | NOT VERIFIED | Firebase emulator and real Android device not run |
| REL-01 | APKs and Vercel URL | [x] / NOT VERIFIED | Vercel production is READY and login shell verified; APKs NOT VERIFIED |

## Delivery gate

Phase 1–3 are live and verified. Phase 4 APIs and all Phase 5 admin screens are deployed and browser-verified. The remaining Phase 4 acceptance items are real provider round trips: fix the EmailJS public key/service ID, save the WhatsApp gateway key, and save the Cloudinary API key/secret in **Setup**, then send a real OTP, a test email and a signed upload. Mobile apps remain out of scope until that gate passes.

## Verification log — 12 Dec 2026

Environment: repo `rajahaider50/homigo-admin` (private, `main`), Vercel `homigo-admin`, Firebase `homigo-care-production`.

Commands run and results:

- `npm ci && npm run build` → PASS (`tsc --noEmit` clean, vite 1619 modules, 33s).
- Headless Chromium (Playwright 1.66, Chromium 160) against live https://homigo-admin-three.vercel.app → HTTP 200, login page rendered, email/password inputs + 2 buttons, **0 console errors**.
- `GET /api/health` → 200 `{"ok":true,"service":"homigo-admin-api","phase":3,"firebaseAdminConfigured":true}`.
- `PATCH /api/status` (no token) → 401 `Missing Firebase ID token.`
- `POST /api/bootstrap` / `api/review` / `api/reset` (no token) → 401 JSON.
- `GET /api/status` / `POST /api/status` → 405 `Method not allowed` (PATCH expected).
- Firebase Admin: `homigo-care-production` RTDB `asia-southeast1`, Firestore `asia-south1`, 1 web app, 1 Auth user `admin@gmail.com`.
- RTDB data before cleanup: `professionals` 2, `patients` 6, `settings/app` configured, `config/cities|specialties`; `appointments` node absent.

Fixes shipped in this session:

1. `api/*.ts` relative imports changed to `./_lib/admin.js` (ESM extension) — commit `e420a30`.
2. `firebase-admin` pinned to `^13.10.0` (jwks-rsa 3.2 / jose 4 CJS) because Node 26 runtime cannot `require()` ESM-only jose 6 — commit `797ff75`.
3. Vercel server env vars added (Secret): `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_API_SECRET`.

### Phase 3 initialization — 12 Dec 2026 (late session)

- Firebase custom claim: `admin@gmail.com` now has `role=admin` (verified with Auth Admin).
- Firestore collections created: `professionals`, `patients`, `appointments`, `slotLocks`, `reviews`, `notifications`, `admins`, `auditLogs`, `settings`, `config`, `counters`, `media`, `secrets`, `otpSessions`, `rateLimits` (15 contracts in `_meta/schema`).
- Firestore documents: `settings/app`, `settings/integrations`, `config/cities` (4), `config/specialties` (17), `counters/stats`, `admins/{uid}`, `auditLogs`, `_meta/schema`, `_meta/provisioning`.
- RTDB nodes: `settings/app`, `config/cities`, `config/specialties`, `meta/setup`, `counters/stats`, `liveActivity`.
- Legacy demo/test data removed: `professionals` 2, `patients` 6, `activity` 9, plus the old WhatsApp/prototype disclaimer text. Local backups saved outside Git.
- Destructive `RESET DEMO` mode and its button were removed after the cut-over. Provisioning now deletes only records explicitly flagged `isDemo` / `demo`; the initializer cannot wipe real records.
- Firestore composite indexes: 9 live (verified with `firebase firestore:indexes`).
- Live Firestore rules match `firebase/firestore.rules`; live RTDB rules match `firebase/database.rules.json`.
- `runProvisioning` executed twice (idempotent); second run reported `Admin user already had role=admin` and all steps PASS.

### Phase 3 production verification — 12 Dec 2026 (deployed)

- Commit `16c4d05` deployed to Vercel production; `/api/health` reports `environment: production`, 15 collections, and a 1.5 s cold check.
- `GET /api/health` → **200** `ready: true`; `firestore`, `rtdb`, `auth`, `adminClaim`, `cloudinary` all `ok: true`; EmailJS/WhatsApp remain optional and `false`.
- `POST /api/provision` without a token → **401** JSON (`Missing Firebase ID token.`).
- `POST /api/provision` with a real admin ID token (custom token from the service account, exchanged through the Firebase Web API) → **200**, `ok: true`, admin `role=admin` already present, all 8 steps PASS.
- Browser run (Playwright Chromium, custom-token session): dashboard loaded, **Setup → Run Phase 3 setup now** returned `PASS` with a Run ID, 0 console errors, and **0** destructive reset buttons. Screenshot `/tmp/homigo-phase3-final.png`.
- `_meta/provisioning` records the HTTP run; `auditLogs` contains the matching `system:initialize` entry; RTDB `meta/setup` and `settings/app` match.

### Phase 5 admin screens — 13 Dec 2026

Browser run (Playwright 1.66 full Chromium, real admin custom-token session) against https://homigo-admin-three.vercel.app:

- Signed-in shell loaded with `admin@gmail.com`; **0 console errors** on the dashboard.
- All eight screens rendered with live data bindings: Dashboard, Professionals, Patients, Appointments, Media Library, Activity Log, Setup, Settings.
- Setup showed the real credential forms, encrypted-secret rows, OTP policy, **Real OTP test**, **Test email**, **Cloudinary signing test** and the Phase 3 initializer.
- Settings showed five phase controls. Results:
  - **Phase 4 → `NOT VERIFIED`**: "Phase 4 APIs are live; real provider runtime tests are pending. Not configured: whatsapp, emailjs."
  - **Phase 5 → `PASS`**: "Admin credential storage, integration settings and OTP policy are reachable."
- Setup live tests (expected configuration guards, no fake success):
  - Send OTP to `03001234567` → "Send failed: Add the WhatsApp gateway API key in Setup before sending OTP." (HTTP 503 `NOT_CONFIGURED`).
  - Send test email → "Email test failed: Add the EmailJS service ID, template ID and public key in Setup." (HTTP 503 `NOT_CONFIGURED`).
  - Test upload signature → "Unsigned preset path in use. This cloud is using an unsigned preset. Add an API key and secret in Setup to enable signed uploads."
- Encrypted secret round trip with the real admin ID token:
  - SAVE `cloudinaryApiKey` → HTTP 200, response contained only `••••5150`, `source: admin`, and **no plaintext**.
  - Firestore `secrets/cloudinary_api_key` contained `ciphertext`, `hint`, `version`, `updatedAt`; ciphertext did **not** contain the test value.
  - GET → same masked hint, no plaintext.
  - REMOVE → secret reported `configured: false` / `source: missing` and the Firestore document was deleted.
- Screenshot: `/tmp/homigo-phase5.png` and `/tmp/homigo-phase5-actions.png`.

### Phase 4 API deployment — 13 Dec 2026

- Commit `84b21f7` deployed to Vercel production: status **READY**.
- `GET /api/health` → **200**, `phase: 4`, `ready: true`, `integrationsReady: false`; `firebaseAdmin`, `firestore`, `rtdb`, `auth`, `adminClaim`, `cloudinary` all `ok: true`; `whatsapp` and `emailjs` correctly report `false` until the owner supplies keys.
- Unauthenticated contract checks:
  - `POST /api/otp/send` and `/api/otp/verify` with a short phone → **400** `PHONE_INVALID`.
  - `GET /api/admin/secrets`, `POST /api/upload/sign`, `GET /api/admin/doc-url`, `POST /api/admin/professional-status`, `POST /api/admin/patient-status` → **401** `AUTH_REQUIRED`.
  - `POST /api/notify` without a valid event → **400** `EVENT_INVALID`.
- Vercel's 12-function limit forced consolidation: the legacy `api/reset.ts` route was removed (destructive reset is not a product feature) and `api/bootstrap.ts` is now a `vercel.json` rewrite to `/api/provision`.
- Real API functions live: `health`, `provision`, `notify`, `review`, `status`, `otp/send`, `otp/verify`, `upload/sign`, `admin/secrets`, `admin/doc-url`, `admin/professional-status`, `admin/patient-status`.

### Authenticated provider check — 13 Dec 2026

- Minted a real admin ID token with the service account and called production with it.
- `GET /api/otp/send` → **503** `OTP_NOT_CONFIGURED` `"Add the WhatsApp gateway API key in Setup before checking the gateway."` — the new gateway-status route is deployed, authenticated and correctly refuses to fake a gateway check without the key.
- `GET /api/admin/secrets` → **200**; WhatsApp base URL/paths are the live gateway; `whatsappApiKey` is `configured:false`; Cloudinary key/secret are `configured:false` (only the unsigned preset is configured).
- EmailJS settings are now saved (`serviceId` starts with `servic_…`, template and public key present, private key `••••t91I`), but a real `POST /api/notify` test email returned **502** `EMAIL_SEND_FAILED` with provider status **400**: `"The Public Key is invalid."` So EmailJS is **not** working yet. The service ID also looks malformed (`servic_` instead of the usual `service_`); both values need rechecking in the EmailJS dashboard.

### Phase 4 provider configuration

Admin-managed secrets are stored as AES-256-GCM ciphertext in server-only Firestore `secrets/*` documents. Non-secret integration settings live in `settings/integrations`. Every getter falls back to `WHATSAPP_API_KEY`, `EMAILJS_PRIVATE_KEY`, `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`. The browser only receives `configured`, `source`, a masked hint and `updatedAt`.

### WhatsApp OTP Pro Bot integration — 13 Dec 2026

- Source reviewed: `github.com/rajahaider50/WhatsApp-OTP-Pro-Bot` (`server.js`, `GUIDE.md`). Public API contract used by Homigo: `POST /api/v1/send-otp`, `POST /api/v1/verify-otp`, `GET /api/v1/status`, all with the `x-api-key` header. Admin APIs (`/api/admin/keys/generate`, `/api/admin/state`) require an admin session and were not called.
- Gateway reachability: `GET https://whatsapp-otp.bot-keep.xyz/` → **200**; `POST /api/v1/send-otp` without a key → **401** `{"ok":false,"error":"Missing x-api-key header."}`. The gateway is live and enforcing keys.
- New admin capability: `GET /api/otp/send` (admin claim) calls the gateway `/api/v1/status` and returns `ready`, name, version and connected bots. The Setup screen links to `<Base URL>/admin.html` and shows the bot list with online/offline pills.
- `esbuild` checks for `api/otp/send.ts` and `api/_lib/providers.ts` → PASS; `npm run build` → PASS.
- 12-function Vercel limit preserved (no new route; the existing OTP route accepts GET for status).
- Still NOT VERIFIED: an authenticated gateway status response and a real OTP round trip, because the gateway API key has not been generated yet. The key is created in the bot's admin panel (**API Keys → Generate Key**) and has to be pasted into Homigo **Setup**.

### Cloudinary MCP servers (agent tooling)

- Added remote MCP servers `cloudinary-assets`, `cloudinary-config`, `cloudinary-metadata` and `cloudinary-analysis` to the OpenCode global config (`https://*.mcp.cloudinary.com/mcp`).
- Remote Cloudinary MCP supports OAuth2 or API-key headers (`cloudinary-url: cloudinary://api_key:api_secret@cloud_name`). Authentication is pending Cloudinary credentials; no Cloudinary API key/secret exists in the repo or Vercel env (only cloud name `dv3auxvfg` and unsigned preset `HOMIGO`).
- Until credentials are supplied, the MCP servers remain configured but unauthenticated. Once the owner provides the API key/secret, the same values will be saved in Homigo **Setup** and used for the MCP headers.

Still NOT VERIFIED in Phase 4:

- A real WhatsApp OTP send/verify round trip (gateway API key not supplied; authenticated gateway status returns `OTP_NOT_CONFIGURED`).
- A real EmailJS delivery (saved public key rejected by EmailJS with `The Public Key is invalid`; service ID appears malformed).
- A real signed Cloudinary upload (API key/secret not supplied).
- Emulator allow/deny rules tests and the full approve/reject/reset smoke flow.
- Mobile apps and APKs (explicitly out of scope until the admin panel and backend are complete).
