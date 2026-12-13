
## Owner handoff and updated source

The owner-approved handoff is preserved in [`docs/HOMIGO_HANDOFF.md`](docs/HOMIGO_HANDOFF.md). It overrides the older PDF where it changes the technology: Android apps will be Kotlin + Jetpack Compose, Firestore is the main database, and RTDB remains only for the `settings` mirror and live activity.

The updated Phase 1 archive from Google Drive was merged into this checkout. It added `firebase/` rules and indexes plus `src/init.ts` for idempotent creation of missing RTDB config nodes. The archive did not include a lockfile; the existing GitHub `package-lock.json` was retained so clean installs remain reproducible.

## Live production

| Item | Value |
|---|---|
| Admin panel | https://homigo-admin-three.vercel.app |
| Vercel project | `homigo-admin`, `main` → production |
| Firebase project | `homigo-care-production` |
| Firestore | 15 collection contracts, 9 composite indexes, live rules |
| Admin claim | `role=admin` on the owner account |

Phase 3 is live: the owner can re-run the idempotent initializer from **Setup** (or protected `POST /api/provision`). Phase 4 APIs are deployed: real WhatsApp OTP send/verify, EmailJS notifications, signed Cloudinary uploads, private document URLs, encrypted admin-managed secrets and server-side professional/patient status actions. Phase 5 admin screens read Firestore directly and are browser-verified with zero console errors.

The one open acceptance item is provider credentials. Open **Setup** in the admin panel and save:

1. The WhatsApp OTP gateway API key → then use **Check gateway status** (live bots) and **Real OTP test** to send and verify a code on any number.
2. EmailJS service ID, template ID, public key and private key → then **Send test email**.
3. Cloudinary API key and secret → then **Test upload signature**.

Provider keys are encrypted with AES-256-GCM into server-only Firestore `secrets/*` documents; the browser receives only a masked hint. No key is hardcoded or bundled into the app. Until the keys are saved, the API returns an explicit `NOT_CONFIGURED` error instead of pretending to send.

Current phase status, evidence and NOT VERIFIED items are in [`docs/TRACKER.md`](docs/TRACKER.md). Step-by-step production setup is in [`docs/SETUP_CHECKLIST.md`](docs/SETUP_CHECKLIST.md). Mobile apps and APKs remain out of scope until the provider acceptance tests pass.
