# Homigo Care setup checklist

This repository contains the Admin Panel prototype. It is a school-pitch prototype, not a real medical service. Do not upload real CNICs, patient records, or medical reports.

## Stage 0 — local and Vercel setup

1. Clone the repository and run `npm ci`.
2. Copy `.env.example` to `.env.local` and replace only the Firebase web configuration and client-safe Cloudinary values.
3. Never add `.env`, `.env.local`, service-account JSON, Cloudinary API secrets, EmailJS private keys, WhatsApp tokens, or bootstrap secrets to Git.
4. Run `npm run build` before every deployment.
5. Import the repository into Vercel as a Vite project. The current SPA rewrite is in `vercel.json`.
6. Add the same `VITE_*` values in Vercel Project → Settings → Environment Variables, then redeploy.
7. Add the deployed Vercel domain to Firebase Authentication → Settings → Authorized domains.

## Firebase

1. Create one Firebase project.
2. Create a Web app and copy its client config to the `VITE_*` variables.
3. Enable Authentication → Sign-in method → Email/Password.
4. Create the admin user `admin@homigocare.pk` (or the email in `VITE_ADMIN_EMAIL`). Use a password with at least 8 characters and one number.
5. Create Realtime Database in the nearest supported region and publish `database.rules.json`.
6. Set a custom claim `role=admin` on the admin account through a trusted server/Admin SDK. The browser must never contain a service-account key.
7. Create Firestore, indexes, and production rules for the mobile apps separately; this admin repository currently reads its legacy RTDB paths for compatibility.

## Cloudinary

1. Create a Cloudinary account and configure an upload preset appropriate for the intended environment.
2. Put only the cloud name and preset name in Vercel `VITE_*` variables.
3. Do not put the API secret in the browser. Private document uploads and signed URLs require the Vercel server API from the master prompt; this repository marks that work NOT VERIFIED until the owner provides the server credentials.

## EmailJS / WhatsApp / Vercel API

The Vercel API now provides health, protected bootstrap, protected status actions, protected review writes, and a locked reset endpoint. Add `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_API_SECRET` as Vercel server-only variables before calling protected routes. WhatsApp and EmailJS remain NOT VERIFIED until their provider adapters and secrets are configured.

## Production defaults

- Legacy demo mode, demo OTP and demo phone numbers are removed.
- Emergency number defaults to `1122` and can be changed from Admin Settings.
- Real authentication and server-verified actions are required; do not use fake patient data in a connected production project.

## Verification commands

```bash
npm ci
npm run build
```

`npm audit` currently reports dependency advisories from the installed lockfile; review them before a public launch.
