# Homigo Care technology tracker

| Technology | Version used | Project(s) | Purpose | Config location | Verified |
|---|---:|---|---|---|---|
| React | 18.3.1 | admin | Admin UI | `package.json` | Y — `npm run build` |
| TypeScript | 5.6.3 | admin | Strict application code | `tsconfig.json` | Y — `tsc --noEmit` |
| Vite | 5.4.10 | admin | Build/dev server | `vite.config.ts` | Y — `npm run build` |
| Firebase JS SDK | 11.0.2 | admin | Auth and legacy RTDB client | `src/firebase.ts` | Y — build; live credentials NOT VERIFIED |
| Realtime Database | Firebase | admin | Existing prototype data paths | `database.rules.json` | NOT VERIFIED — no project credentials in session |
| Firestore | Firebase | mobile/backend | Required source of truth in master prompt | not present | NOT VERIFIED |
| Cloudinary | hosted | admin/backend | Prototype media upload | `src/lib.tsx` | NOT VERIFIED — unsigned client path only |
| EmailJS | hosted | backend | Notifications | Vercel API required | NOT VERIFIED |
| WhatsApp server | owner-provided | backend | OTP | `docs/SETUP_CHECKLIST.md` | NOT VERIFIED — adapter not supplied |
| Vercel | hosted | admin/backend | Hosting and serverless API | `vercel.json` | NOT VERIFIED — no deployment run |
| Lucide React | 0.468.0 | admin | Outline icons | `src/` | Y — build |
| Flutter / Dart / Riverpod / go_router / Kotlin | — | mobile | Patient and professional apps | absent | NOT VERIFIED — mobile projects not in repository |
| GitHub Actions | — | mobile | APK fallback | absent | NOT VERIFIED |
