# Homigo Care feature tracker

Status values: TODO · WIP · DONE · VERIFIED · NOT VERIFIED.

| ID | Feature | Project | Status | Done in file / evidence |
|---|---|---|---|---|
| INF-01 | Firebase client config and RTDB rules | admin/firebase | WIP | `src/firebase.ts`, `database.rules.json`; emulator rules NOT VERIFIED |
| INF-02 | Initialize system + seed + reset | admin/api | TODO | Requires server-only Admin SDK |
| INF-03 | OTP send/verify + custom token | admin/api | TODO | Requires Vercel server function |
| INF-04 | WhatsApp adapter | admin/api | NOT VERIFIED | Owner API/snippet not supplied; Demo Mode documented |
| INF-05 | Signed Cloudinary uploads/private URLs | admin/api | NOT VERIFIED | Current admin media upload is unsigned prototype path |
| INF-06 | EmailJS notifications | admin/api | NOT VERIFIED | Credentials and server adapter not supplied |
| INF-07 | Health endpoint + setup wizard | admin | WIP | `src/pages.tsx` Integrations page; external checks are informational |
| INF-08 | Vercel config and env checklist | admin | DONE | `vercel.json`, `.env.example`, `docs/SETUP_CHECKLIST.md` |
| INF-09 | Shared tokens/i18n/native bridge | shared/mobile | TODO | Mobile projects are not present in this repository |
| A1 | Admin login | admin | WIP | `src/App.tsx`; email gate and lockout; custom claim check added |
| A2 | Dashboard | admin | DONE | `src/pages.tsx` |
| A3-A5 | Professional queue/detail/status | admin | DONE | `src/pages.tsx` |
| A6 | Patients | admin | DONE | `src/pages.tsx` |
| A7 | Appointments | admin | DONE | `src/pages.tsx` |
| A8 | Settings | admin | WIP | `src/pages.tsx`; app content persists to RTDB |
| A9 | Integrations/setup | admin | WIP | `src/pages.tsx`; live service actions NOT VERIFIED |
| A10 | Activity log | admin | DONE | `src/pages.tsx` |
| D1-D9 | Professional app | mobile | TODO | Not part of the checked-out admin repository |
| P1-P12 | Patient app | mobile | TODO | Not part of the checked-out admin repository |
| QA-01 | Rules/unit/manual tests | all | NOT VERIFIED | No Firebase emulator, Android SDK, or mobile source in this repo |
| REL-01 | APKs + admin URL | all | NOT VERIFIED | Flutter projects and deployment credentials unavailable in this session |
