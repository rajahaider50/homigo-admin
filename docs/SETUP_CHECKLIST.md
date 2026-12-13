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
SECRETS_ENCRYPTION_KEY   # optional, recommended; encrypts admin-saved provider keys
```

Optional server-side provider fallbacks (not needed if the owner saves them in **Setup**):

```
WHATSAPP_API_KEY
EMAILJS_PRIVATE_KEY
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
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

## 4. Legacy test rows

The legacy RTDB test rows were cleared once during the Phase 3 cut-over. Backups are stored outside Git at:

```
/root/homigo-inputs/rtdb-backup-2026-12-12.json
/root/homigo-inputs/firestore-backup-2026-12-12.json
```

There is no destructive reset button. Future Phase 3 runs delete only records explicitly flagged `isDemo: true` / `demo: true`; real patients, professionals and appointments are never removed by the initializer.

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
- Firestore is the primary app and admin database. The Realtime Database keeps a best-effort mirror for `settings/app`, `liveActivity` and the initializer metadata; admin screens read Firestore.
- Never expose service-account credentials to the browser. Provisioning and protected actions run only through Vercel with the Firebase Admin SDK.
- Provider keys saved from **Setup** are encrypted with AES-256-GCM into server-only `secrets/*` documents. The browser receives only a masked hint (`••••1234`) and the source (`admin` or `env`).
- Optional providers stay `configured: false` until their credentials are supplied. The API returns a clear `NOT_CONFIGURED` error instead of pretending a message was sent.

## 7. Configure real providers from the admin panel

Open **Setup** and save the credentials there. Empty secret fields keep the currently saved value; the Remove button deletes the encrypted secret.

### WhatsApp OTP gateway

The gateway is the owner's **WhatsApp OTP Pro Bot** (`https://whatsapp-otp.bot-keep.xyz`, source `rajahaider50/WhatsApp-OTP-Pro-Bot`). Homigo talks to it through its documented API (`x-api-key` + `/api/v1/send-otp`, `/api/v1/verify-otp`).

1. Open the gateway admin panel (`<Base URL>/admin.html`) and log in. If no admin password is set, request a verification code and read it from the gateway console / `ADMIN-CODE.txt` on the gateway host.
2. Link at least one WhatsApp bot (QR or pairing code) and confirm it appears online.
3. Open **API Keys → Generate Key**, give it a label (for example `Homigo Care admin`) and an optional daily limit, then copy the key immediately — the full key is shown only once.
4. In Homigo **Setup → WhatsApp OTP gateway**, keep the Base URL, auth header and paths, paste the key into **WhatsApp gateway API key** and click **Save integration settings**.
5. Click **Check gateway status**. The admin API calls the gateway `/api/v1/status` and lists the gateway version plus every bot's online state.
6. Use **Real OTP test**: enter any Pakistani mobile number, click **Send OTP**, enter the code received on WhatsApp and click **Verify OTP**.

Admin test mode never creates a Firebase user. The public app flow (`POST /api/otp/send` with `role: patient|professional`) creates or finds the Auth user and returns a Firebase custom token only after a successful verification. OTP codes are never stored in plaintext, logged or returned in an API response.

### EmailJS

1. Enter the EmailJS **Service ID**, **Template ID**, **Public key** and **Daily email cap**.
2. Save the **EmailJS private key** (required when non-browser API access is enabled in the EmailJS dashboard).
3. Template variables sent by the API: `to_email`, `to_name`, `subject`, `message`, `reply_to`.
4. Click **Send test email** and confirm delivery.

### Cloudinary signed uploads

1. Enter the **Cloud name**; save the **API key** and **API secret**.
2. Click **Test upload signature**. The API returns real signed parameters without uploading a file.
3. Media uploads use `POST /api/upload/sign`; staff documents are uploaded as authenticated assets and opened through a short-lived `GET /api/admin/doc-url` URL.

### OTP policy

Lifetime, resend cooldown, per-number/per-IP hourly caps, wrong-attempt limit and lock duration are all editable in **Setup**. Server-side rate limits are enforced in Firestore transactions (`otpSessions`, `rateLimits`).

## 8. Phase 4 API contract

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/otp/send` | POST | public (rate-limited) or admin for `test:true` | Send a real WhatsApp OTP |
| `/api/otp/send` | GET | admin claim | Live gateway status: `ready`, version and connected bots |
| `/api/otp/verify` | POST | public (rate-limited) or admin for `test:true` | Verify OTP; public flow returns a Firebase custom token |
| `/api/upload/sign` | POST | Firebase ID token | Issue signed Cloudinary upload parameters |
| `/api/upload/sign` | DELETE | Firebase ID token | Delete an uploaded asset |
| `/api/notify` | POST | Firebase ID token | Test email and booking/professional email events |
| `/api/admin/secrets` | GET/POST | admin claim | Read masked config; save/remove encrypted secrets |
| `/api/admin/doc-url` | GET | admin claim | Short-lived signed URL for a private document |
| `/api/admin/professional-status` | POST | admin claim | Approve/reject/suspend/delete a professional |
| `/api/admin/patient-status` | POST | admin claim | Activate/suspend/delete a patient |

Without a Firebase ID token the protected routes return JSON `401`; invalid input returns a typed `400` (`PHONE_INVALID`, `OTP_INVALID`, `NOT_CONFIGURED`, etc.).
