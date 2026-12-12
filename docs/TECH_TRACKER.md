# Homigo Care technology tracker

| Technology | Version used | Project(s) | Purpose | Config location | Verified |
|---|---:|---|---|---|---|
| React | 18.3.1 | admin | Admin UI | `package.json` | Y — `npm run build` |
| TypeScript | 5.6.3 | admin | Strict application code | `tsconfig.json` | Y — `tsc --noEmit` |
| Vite | 5.4.10 | admin | Build/dev server | `vite.config.ts` | Y — `npm run build` |
| Firebase JS SDK | 11.0.2 | admin | Auth and legacy RTDB client | `src/firebase.ts` | Y — live login shell and RTDB data verified |
| Realtime Database | Firebase | admin | Live settings, config, counters and activity | `database.rules.json` | Y — live rules and Phase 3 nodes verified |
| Firestore | Firebase | mobile/backend | App source of truth; 15 collection contracts + indexes | `firebase/firestore.rules`, `firebase/firestore.indexes.json` | Y — live collections, rules and 9 indexes verified |
| Cloudinary | hosted | admin/backend | Media upload | `src/lib.tsx` | ~ — unsigned client path; signed uploads remain Phase 4 |
| EmailJS | hosted | backend | Notifications | Vercel API required | NOT VERIFIED — optional server secrets not supplied |
| WhatsApp server | owner-provided | backend | OTP | `docs/SETUP_CHECKLIST.md` | NOT VERIFIED — adapter not supplied |
| Vercel | hosted | admin/backend | Hosting and serverless API | `vercel.json` | Y — production deployment and deep `/api/health` verified |
| Lucide React | 0.468.0 | admin | Outline icons | `src/` | Y — build |
| Flutter / Dart / Riverpod / go_router / Kotlin | — | mobile | Patient and professional apps | absent | NOT VERIFIED — mobile projects not in repository |
| GitHub Actions | — | mobile | APK fallback | absent | NOT VERIFIED |
