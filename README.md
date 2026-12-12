

## Owner handoff and updated source

The owner-approved handoff is preserved in [`docs/HOMIGO_HANDOFF.md`](docs/HOMIGO_HANDOFF.md). It overrides the older PDF where it changes the technology: Android apps will be Kotlin + Jetpack Compose, Firestore will become the main database in Phase 2, and RTDB remains for presence/live activity until migration.

The updated Phase 1 archive from Google Drive was merged into this checkout. It added `firebase/` rules and indexes plus `src/init.ts` for idempotent creation of missing RTDB config nodes. The archive did not include a lockfile; the existing GitHub `package-lock.json` was retained so clean installs remain reproducible.

Current phase status and the exact delivery gate are in [`docs/TRACKER.md`](docs/TRACKER.md). Do not start Phase 2 until Phase 1 deploy/testing is completed and the owner explicitly asks to start it.
