# Homigo Care production setup checklist

This is the real setup guide for the admin panel and Firebase backend. No demo OTP, fake seed data or prototype mode is used. Phase 3 creates the production baseline; real patients, professionals and appointments are added only through the apps or the admin panel.

## 1. Prerequisites (already live for this project)

| Item | Value |
|---|---|
| Firebase project | `homigo-care-production` |
| Realtime Database | `asia-southeast1`, already ACTIVE |
| Firestore | `asia-south1`, `(default)` database |
| Auth | Email/Password enabled; admin `admin@gmail.com` |
| Vercel project | `homigo-admin`, production https://homigo-admin-three.vercel.app |
| GitHub | `rajahaider50/homigo-admin`, branch `main` → auto production deploy |
| Cloudinary | cloud `dv3auxvfg`, unsigned preset `HOMIGO` |

Server-only Vercel variables (Project → Settings → Environment Variables):

```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
FIREBASE_DATABASE_URL
ADMIN_EMAIL
ADMIN_API_SECRET
```

Public Vercel variables:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_DATABASE_URL
VITE_ADMIN_EMAIL
VITE_CLOUDINARY_CLOUD_NAME
VITE_CLOUDINARY_UPLOAD_PRESET
```

Never commit `.env.local`, service-account JSON, private keys or provider tokens.

## 2. Deploy Firebase rules and indexes

From the repository root:

```bash
cd firebase
firebase deploy --only firestore:rules,firestore:indexes,database --project homigo-care-production
```

Expected: Firestore rules match `firebase/firestore.rules`, Realtime Database rules match `firebase/database.rules.json`, and all 9 composite indexes exist (`firebase firestore:indexes --project homigo-care-production`).

## 3. Run Phase 3 from the admin panel

1. Sign in at https://homigo-admin-three.vercel.app as `admin@gmail.com`.
2. Open **Setup** (formerly Integrations).
3. Click **Run Phase 3 setup now**.
4. Confirm every step shows `PASS`.

The initializer is idempotent and safe to run again. It performs these real operations:

- Finds or creates the Auth admin user and sets the `role=admin` custom claim.
- Writes `settings/app` and `settings/integrations` (non-secret metadata only).
- Writes `config/cities` (4) and `config/specialties` (17).
- Creates the schema contract document for all 15 Firestore collections, so the collections exist before the first real record: `professionals`, `patients`, `appointments`, `slotLocks`, `reviews`, `notifications`, `admins`, `auditLogs`, `settings`, `config`, `counters`, `media`, `secrets`, `otpSessions`, `rateLimits`.
- Writes `counters/stats` from the live database contents.
- Writes RTDB `settings/app`, `config/cities`, `config/specialties`, `meta/setup` and a real `liveActivity` event.
- Removes only records explicitly flagged `isDemo: true` / `demo: true`, and removes legacy `demoMode`, `demoPhones` and `allowEarlyComplete` settings keys.
- Appends an `auditLogs` entry and stores the run summary in `_meta/provisioning`.

## 4. Remove legacy test/demo rows once

The old RTDB rows were test data, not production records. From **Setup → Legacy demo/test cleanup**, type `RESET DEMO` and confirm. This clears the legacy RTDB `professionals`, `patients`, `appointments`, `notifications`, `media`, `reviews`, `slotLocks` and `activity` rows, plus any Firestore document flagged as demo. Settings, config, schema contracts and real records are preserved.

Take a backup before running it if the project contains anything you may need later.

## 5. Verify

```bash
curl -s https://homigo-admin-three.vercel.app/api/health
```

Expected: HTTP 200 with `"ready": true` and `checks.firestore`, `checks.rtdb`, `checks.auth`, `checks.adminClaim` all `ok: true`.

Protected routes without a token must return JSON 401, not 500:

```bash
curl -s -X POST https://homigo-admin-three.vercel.app/api/provision -H 'Content-Type: application/json' -d '{}'
```

Build check before every deploy:

```bash
npm ci
npm run build
```

## 6. Production rules

- `settings/app` is the source of app content: emergency number, disclaimer EN/UR, notification toggles and maintenance message. Admin Settings writes both the flat `disclaimerEn` / `disclaimerUr` fields and the contract `disclaimer {en, ur}` object.
- Firestore is the long-term app database; the admin screens still read the legacy RTDB paths until the controlled Phase 2 data migration is completed.
- Never expose service-account credentials to the browser. Provisioning and protected actions run only through Vercel with the Firebase Admin SDK.
- Optional providers (EmailJS, WhatsApp OTP, signed Cloudinary uploads) stay `configured: false` until their server secrets are added. They are not required for Phase 3.
