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

1. Create a free Cloudinary account and an unsigned upload preset for the prototype only.
2. Put only the cloud name and preset name in Vercel `VITE_*` variables.
3. Do not put the API secret in the browser. Private document uploads and signed URLs require the Vercel server API from the master prompt; this repository marks that work NOT VERIFIED until the owner provides the server credentials.

## EmailJS / WhatsApp / Vercel API

The master prompt requires a server-only Vercel API for OTP, signed uploads, notifications, bootstrap and admin-only actions. The repository currently has no server credentials or owner WhatsApp adapter snippet, so Demo Mode and these server flows remain NOT VERIFIED. Provide the owner answers from §17 of the master prompt before wiring live WhatsApp.

## Demo defaults

- Demo Mode: ON.
- Demo OTP: `123456`.
- Demo phones: `0300-1234567`, `0301-7654321`, `0302-1112223`.
- Emergency number: `1122`.
- All people, prices, documents, portraits and reviews must be fictional and visibly marked DEMO.

## Verification commands

```bash
npm ci
npm run build
```

`npm audit` currently reports dependency advisories from the installed lockfile; review them before a public launch.
