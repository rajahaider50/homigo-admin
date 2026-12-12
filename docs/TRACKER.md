# Homigo Care project tracker

Status values: `[x]` verified in this session, `[~]` code ready / owner check pending, `[ ]` todo, `NOT VERIFIED` not run or blocked by missing external setup.

## Owner phase plan

- [x] 1. Setup, rules, auto-create, checklist — Vercel production deployment verified
- [~] 2. Firestore migration, `types.ts`, rule tests — typed adapter and contract check added; emulator/live Firebase rules pending
- [~] 3. Server API: bootstrap/seed/reset, health, admin status actions, `/api/review` — routes added; server secrets and live protected calls pending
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
| INF-04 | Vercel server API | [~] | `api/health.ts`, `api/bootstrap.ts`, `api/status.ts`, `api/review.ts`, `api/reset.ts`; public health can deploy, protected routes require Firebase Admin secrets |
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
| QA-03 | Phase 3 health control | [x] | Settings and Integrations call `/api/health`; protected API actions remain NOT VERIFIED until server secrets are present |
| D1-D9 | Professional Android app | [ ] | Kotlin/Compose project not started |
| P1-P12 | Patient Android app | [ ] | Kotlin/Compose project not started |
| QA-01 | Emulator/rules/manual tests | NOT VERIFIED | Firebase emulator and real Android device not run |
| REL-01 | APKs and Vercel URL | [x] / NOT VERIFIED | Vercel production is READY and login shell verified; APKs NOT VERIFIED |

## Delivery gate

Do not start Phase 2 until the owner explicitly confirms that Phase 1 has been deployed/tested and asks to start Phase 2.
