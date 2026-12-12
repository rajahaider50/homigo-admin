# Homigo Care: AI Handoff

This document was supplied by the owner on 12 December 2026 and is authoritative over the older master PDF where they differ.

## Owner preferences

- Reply in Urdu and keep updates short.
- Deliver one phase at a time and update the tracker every time.
- Never claim something works unless it was actually run; use NOT VERIFIED with a reason.
- Use premium UI, animations, icons and assets with real logic and real data connected to the admin panel.

## Technology decisions

- Patient app: Kotlin + Jetpack Compose.
- Professional app: Kotlin + Jetpack Compose.
- Android libraries: Material 3 custom theme, Navigation Compose, ViewModel, Coroutines, Hilt, Retrofit, Coil, Lottie and Lucide.
- Admin: React + TypeScript + Vite; add Tailwind, Recharts, TanStack Table and React Router in Phase 5.
- Auth: admin email/password; apps use OTP then Firebase custom tokens.
- Database: Firestore main; RTDB for presence and live activity. Admin remains on RTDB until Phase 2 migration.
- Server: Vercel serverless API.
- Files: Cloudinary; unsigned preset now, signed uploads in Phase 4.
- Email/OTP: EmailJS and the owner's WhatsApp server; the JS adapter has not yet been supplied.
- Android shared code: a shared Kotlin `core` module replaces the older Dart `shared/homigo_core` and `HomigoNative` plan.

## Android structure

```text
homigo-android/
  core/
  patient/       pk.homigocare.patient
  professional/  pk.homigocare.professional
  .github/workflows/build-apk.yml
```

`google-services.json` and signing keys belong in GitHub Secrets, never in Git.

## Phase tracker

- [~] 1. Setup, rules, auto-create, checklist — source merged; owner verification pending.
- [ ] 2. Firestore migration, `types.ts`, rule tests.
- [ ] 3. Server API: bootstrap/seed/reset, health, admin status actions, `/api/review`.
- [ ] 4. OTP + WhatsApp, signed uploads, EmailJS, notify, secrets.
- [ ] 5. Admin screens A1-A10 complete.
- [ ] 6. Admin live on Vercel.
- [ ] 7. Professional app D1-D4.
- [ ] 8. Professional app D5-D9 + APK.
- [ ] 9. Patient app P1-P6.
- [ ] 10. Patient app P7-P12 + APK.
- [ ] 11. Final QA and pitch rehearsal.

## Current state

- Phase 1 source was supplied as `homigo-admin-phase1.zip` and merged into the GitHub checkout.
- Added from the archive: `firebase/` rules, indexes and config; `src/init.ts` for missing RTDB nodes; source fixes and owner docs.
- The existing repository additions were preserved: A9 Integrations screen, `.env.example`, asset requests, audit, and trackers.
- The final merged checkout was built with `npm run build` in this session.
- NOT VERIFIED: live Firebase rules, live Firestore migration, Vercel deploy, WhatsApp, EmailJS, Cloudinary signed uploads, mobile apps, APKs.
- Existing RTDB test data is demo/test data only; do not migrate it blindly.

## Known issues to carry forward

- Unsuspending a professional leaves `proUnavailable` on appointments.
- Today and the 7-day chart need Asia/Karachi time rather than UTC.
- Cloudinary unsigned preset allows anyone to upload; signed upload belongs in Phase 4.
- Some current RTDB field names differ from the final Firestore contract.
- Admin suspend does not block login and actions are not atomic until the server API exists.
- Ratings must go through `/api/review`; clients must not update `avgRating` directly.
- Proposed: create the professional record on registration submit, not at OTP verify.

## Delivery rule

Do not begin Phase 2 until the owner explicitly says to start it after Phase 1 deploy/testing.
