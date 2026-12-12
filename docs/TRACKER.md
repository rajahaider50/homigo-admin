# Homigo Care project tracker

Status values: `[x]` verified in this session, `[~]` code ready / owner check pending, `[ ]` todo, `NOT VERIFIED` not run or blocked by missing external setup.

## Owner phase plan

- [x] 1. Setup, rules, auto-create, checklist — Vercel production deployment verified
- [~] 2. Firestore migration, `types.ts`, rule tests — typed adapter and contract check added; emulator/live Firebase rules pending
- [~] 3. Server API: bootstrap/seed/reset, health, admin status actions, `/api/review` — LIVE: `/api/health` 200 `firebaseAdminConfigured:true`; protected routes return JSON 401 without a token; admin-token success path NOT VERIFIED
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
| INF-01 | Firebase client config, RTDB rules, Firestore rules/indexes | [~] | `firebase/`, `src/firebase.ts`; live rules NOT VERIFIED |
| INF-02 | Auto-create missing RTDB config nodes | [~] | `src/init.ts`; live Firebase NOT VERIFIED |
| INF-06 | Global live status/error console and phase health runner | [x] | `src/status.tsx`, mounted in `src/App.tsx`, Settings controls; build verified, live Firebase check owner-run |
| INF-03 | Firestore migration and shared `types.ts` | [~] | `src/types.ts`, `src/firestore.ts`, Firestore client initialized; existing screens remain RTDB until controlled data migration |
| INF-07 | Firestore contract verification | [~] | `npm run phase2:check` passed: 9 rule sections and 9 indexes; emulator allow/deny tests NOT VERIFIED |
| INF-04 | Vercel server API | [~] | `api/health.ts`, `api/bootstrap.ts`, `api/status.ts`, `api/review.ts`, `api/reset.ts`; LIVE `GET /api/health` → 200 `{firebaseAdminConfigured:true}`; PATCH `/api/status`, POST `/api/bootstrap`, `/api/review`, `/api/reset` → 401 JSON without token; admin-token success path NOT VERIFIED |
| INF-05 | OTP / WhatsApp adapter | NOT VERIFIED | Owner JS adapter not supplied |
| INF-06 | Signed Cloudinary / EmailJS notifications | NOT VERIFIED | Phase 4 |
| A1 | Admin login | [~] | `src/App.tsx`; live auth NOT VERIFIED |
| A2 | Dashboard | [~] | `src/pages.tsx`; live data NOT VERIFIED |
| A3-A5 | Professional queue/detail/status | [~] | `src/pages.tsx`; atomic server action NOT VERIFIED |
| A6 | Patients | [~] | `src/pages.tsx` |
| A7 | Appointments | [~] | `src/pages.tsx`; slot lock migration pending |
| A8 | Settings | [~] | `src/pages.tsx` |
| A9 | Integrations and setup surface | [~] | `src/integrations.tsx` |
| A10 | Activity log | [~] | `src/pages.tsx` |
| QA-02 | Settings Phase 1/2 run controls | [x] | `src/pages.tsx`; Phase 1 performs live auth/RTDB/default-node read; Phase 2 intentionally remains NOT VERIFIED until gate |
| QA-03 | Phase 3 health control | [x] | Settings and Integrations call `/api/health`; LIVE health returns 200 with Admin SDK configured. Protected API success actions remain NOT VERIFIED (no admin session token used) |
| D1-D9 | Professional Android app | [ ] | Kotlin/Compose project not started |
| P1-P12 | Patient Android app | [ ] | Kotlin/Compose project not started |
| QA-01 | Emulator/rules/manual tests | NOT VERIFIED | Firebase emulator and real Android device not run |
| REL-01 | APKs and Vercel URL | [x] / NOT VERIFIED | Vercel production is READY and login shell verified; APKs NOT VERIFIED |

## Delivery gate

Do not start Phase 2 until the owner explicitly confirms that Phase 1 has been deployed/tested and asks to start Phase 2.

## Verification log — 12 Dec 2026

Environment: repo `rajahaider50/homigo-admin` (private, `main`), Vercel `homigo-admin`, Firebase `homigo-care-production`.

Commands run and results:

- `npm ci && npm run build` → PASS (`tsc --noEmit` clean, vite 1619 modules, 33s).
- Headless Chromium (Playwright 1.66, Chromium 160) against live https://homigo-admin-three.vercel.app → HTTP 200, login page rendered, email/password inputs + 2 buttons, **0 console errors**.
- `GET /api/health` → 200 `{"ok":true,"service":"homigo-admin-api","phase":3,"firebaseAdminConfigured":true}`.
- `PATCH /api/status` (no token) → 401 `Missing Firebase ID token.`
- `POST /api/bootstrap` / `api/review` / `api/reset` (no token) → 401 JSON.
- `GET /api/status` / `POST /api/status` → 405 `Method not allowed` (PATCH expected).
- Firebase Admin: `homigo-care-production` RTDB `asia-southeast1`, Firestore `asia-south1`, 1 web app, 1 Auth user `admin@gmail.com` (no `role=admin` claim yet).
- RTDB data: `professionals` 2, `patients` 6, `settings/app` configured, `config/cities|specialties`; `appointments` node absent.

Fixes shipped in this session:

1. `api/*.ts` relative imports changed to `./_lib/admin.js` (ESM extension) — commit `e420a30`.
2. `firebase-admin` pinned to `^13.10.0` (jwks-rsa 3.2 / jose 4 CJS) because Node 26 runtime cannot `require()` ESM-only jose 6 — commit `797ff75`.
3. Vercel server env vars added (Secret): `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_API_SECRET`.

Still NOT VERIFIED:

- Protected API success path (approve/bootstrap/reset) with a real admin ID token.
- Firebase Security Rules deployed state (live DB/Firestore rules).
- Admin login end-to-end in the browser (password not shared).
- Emulator rules tests, Playwright smoke flow, CSV export, live charts.
