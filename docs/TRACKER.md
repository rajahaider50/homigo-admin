# Homigo Care project tracker

Status values: `[x]` verified in this session, `[~]` code ready / owner check pending, `[ ]` todo, `NOT VERIFIED` not run or blocked by missing external setup.

## Owner phase plan

- [x] 1. Setup, rules, auto-create, checklist — Vercel production deployment verified
- [x] 2. Firestore collections, indexes and rules — live rules + 9 composite indexes deployed; 15 collection contracts created by Phase 3; legacy demo/test rows cleared (emulator allow/deny tests still NOT VERIFIED)
- [x] 3. Server API: bootstrap/initialize/health/admin actions/`review` — real Phase 3 initializer implemented; live admin claim, Firestore collections, settings/config/counters, RTDB metadata and demo cleanup verified
- [ ] 4. OTP + WhatsApp, signed uploads, EmailJS, notify, secrets
- [ ] 5. Admin screens A1-A10 complete
- [ ] 6. Admin live on Vercel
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
| INF-03 | Firestore migration and shared `types.ts` | [~] | `src/types.ts`, `src/firestore.ts`, Firestore client initialized; collection contracts created, but admin screens still read RTDB by design |
| INF-07 | Firestore contract verification | [~] | `npm run phase2:check` passed; live rules and 9 indexes deployed; emulator allow/deny tests NOT VERIFIED |
| INF-04 | Vercel server API | [~] | `api/health.ts`, `api/provision.ts`, `api/bootstrap.ts`, `api/status.ts`, `api/review.ts`, `api/reset.ts`; `/api/health` now performs deep live checks; `/api/provision` + `/api/bootstrap` run the Phase 3 initializer; protected routes return JSON 401 without a token. Live admin-token HTTP success path re-verified after deploy |
| INF-05 | OTP / WhatsApp adapter | NOT VERIFIED | Owner JS adapter not supplied |
| INF-06 | Signed Cloudinary / EmailJS notifications | NOT VERIFIED | Phase 4 |
| A1 | Admin login | [~] | `src/App.tsx`; live auth NOT VERIFIED |
| A2 | Dashboard | [~] | `src/pages.tsx`; live data NOT VERIFIED |
| A3-A5 | Professional queue/detail/status | [~] | `src/pages.tsx`; atomic server action NOT VERIFIED |
| A6 | Patients | [~] | `src/pages.tsx` |
| A7 | Appointments | [~] | `src/pages.tsx`; slot lock migration pending |
| A8 | Settings | [~] | `src/pages.tsx` |
| A9 | Setup & Integrations surface | [~] | `src/integrations.tsx`; one-click Phase 3 initializer, step results, deep service checks, typed demo cleanup; browser run after deploy |
| A10 | Activity log | [~] | `src/pages.tsx` |
| QA-02 | Settings Phase 1/2 run controls | [x] | `src/pages.tsx`; Phase 1 performs live auth/RTDB/default-node read; Phase 2 reads live Firestore `settings/app` with the signed-in admin |
| QA-03 | Phase 3 health control | [x] | Settings and Integrations call the deep `/api/health`; Firestore, RTDB, Auth, admin claim and optional providers are reported individually; Phase 3 initializer verified live |
| D1-D9 | Professional Android app | [ ] | Kotlin/Compose project not started |
| P1-P12 | Patient Android app | [ ] | Kotlin/Compose project not started |
| QA-01 | Emulator/rules/manual tests | NOT VERIFIED | Firebase emulator and real Android device not run |
| REL-01 | APKs and Vercel URL | [x] / NOT VERIFIED | Vercel production is READY and login shell verified; APKs NOT VERIFIED |

## Delivery gate

Phase 1 and Phase 2 infrastructure are live. Phase 3 is implemented and provisioned. Owner sign-off is still required for Phase 4 (OTP/WhatsApp, signed uploads, EmailJS/notify).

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

Still NOT VERIFIED:

- Emulator allow/deny rules tests.
- Full smoke flow for approve/reject/reset, CSV export and live charts.
- Mobile apps and APKs.
