# Homigo Care technology tracker

| Technology | Version used | Project(s) | Purpose | Config location | Verified |
|---|---:|---|---|---|---|
| React | 18.3.1 | admin | Admin UI | `package.json` | Y — `npm run build` |
| TypeScript | 5.6.3 | admin | Strict application code | `tsconfig.json` | Y — `tsc --noEmit` |
| Vite | 5.4.10 | admin | Build/dev server | `vite.config.ts` | Y — `npm run build` |
| Firebase JS SDK | 11.0.2 | admin | Auth, Firestore reads/writes and RTDB live mirror | `src/firebase.ts`, `src/lib.tsx` | Y — live login shell, Firestore reads and Phase 4 screens verified |
| Realtime Database | Firebase | admin | Live settings/settings mirror only | `database.rules.json` | Y — live rules and mirror writes verified |
| Firestore | Firebase | admin/backend | App source of truth; 15 collection contracts + indexes | `firebase/firestore.rules`, `firebase/firestore.indexes.json` | Y — live collections, rules and 9 indexes verified |
| Cloudinary | hosted | admin/backend | Signed uploads and private document URLs | `api/upload/sign.ts`, `api/admin/doc-url.ts`, `src/lib.tsx` | Y — server signing path deployed; real upload NOT VERIFIED until API key/secret supplied |
| EmailJS | hosted | backend | Transactional notifications | `api/notify.ts`, `api/_lib/providers.ts` | Y — adapter deployed and returns `NOT_CONFIGURED`; real send NOT VERIFIED until credentials supplied |
| WhatsApp server | owner-provided | backend | OTP send/verify | `api/otp/send.ts`, `api/otp/verify.ts`, `api/_lib/providers.ts` | Y — adapter deployed with phone/PIN validation; real send NOT VERIFIED until gateway key supplied |
| AES-256-GCM secrets | Node crypto | backend | Encrypted admin-managed provider keys | `api/_lib/crypto.ts`, `api/_lib/settings.ts` | Y — save/mask/remove contract deployed behind admin auth |
| Vercel | hosted | admin/backend | Hosting and serverless API | `vercel.json` | Y — production deployment and deep `/api/health` verified |
| Lucide React | 0.468.0 | admin | Outline icons | `src/` | Y — build |
| Flutter / Dart / Riverpod / go_router / Kotlin | — | mobile | Patient and professional apps | absent | NOT VERIFIED — mobile projects not in repository |
| GitHub Actions | — | mobile | APK fallback | absent | NOT VERIFIED |
