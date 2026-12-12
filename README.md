

## Owner handoff and updated source

The owner-approved handoff is preserved in [`docs/HOMIGO_HANDOFF.md`](docs/HOMIGO_HANDOFF.md). It overrides the older PDF where it changes the technology: Android apps will be Kotlin + Jetpack Compose, Firestore will become the main database in Phase 2, and RTDB remains for presence/live activity until migration.

The updated Phase 1 archive from Google Drive was merged into this checkout. It added `firebase/` rules and indexes plus `src/init.ts` for idempotent creation of missing RTDB config nodes. The archive did not include a lockfile; the existing GitHub `package-lock.json` was retained so clean installs remain reproducible.

Phase 3 is live: Firebase Auth has the `role=admin` claim, Firestore has 15 registered collection contracts, 9 composite indexes are deployed, and the Realtime Database has real `settings`, `config`, `meta` and `counters` nodes. The owner can re-run the idempotent initializer from **Setup** in the admin panel; the same operation is available as protected `POST /api/provision`.

Current phase status and the exact delivery gate are in [`docs/TRACKER.md`](docs/TRACKER.md). The next gate is Phase 4 (OTP/WhatsApp, signed uploads, EmailJS/notify) after the owner signs off on the deployed Phase 3 setup.
