# Homigo Care Admin (Firebase Auth + Realtime DB + Cloudinary)

## 1. Firebase (Console)
1. Build > Authentication > Sign-in method > enable Email/Password. Create the approved administrator account in Firebase Authentication; never store its password in the repository.
2. Build > Realtime Database > Create database. Rules tab > paste database.rules.json > Publish.
3. Project settings > General > Your apps > add Web app. Copy config values.

## 2. Cloudinary
Settings > Upload > Add upload preset > Signing mode: Unsigned. Note cloud name + preset name.

## 3. Where to put the keys
Local: copy .env.example to .env and fill. Vercel: Project > Settings > Environment Variables, add the same names, then redeploy.
Firebase keys live ONLY in src/firebase.ts via these env vars (nothing is hardcoded).

## 4. Run / deploy
`npm install && npm run dev` | `npm run build`. Push to GitHub, import in Vercel (Framework: Vite). Add your Vercel domain in Firebase Authentication > Settings > Authorized domains.

## Brand assets
All logos and icons come from your HomigoCare_Android_Assets.zip and are in public/ (logo-horizontal, logo-stacked, logo-icon, favicon, app-icon-512, wordmark).

## Database layout (Realtime Database)
professionals, patients, appointments, notifications, media, activity, settings/app. The mobile apps must write to the same paths and field names (fullName, status, photoUrl, specialty, city, date, slotTime, patientId, professionalId ...).
Publish database.rules.json again after pulling this version (adds notifications and settings).

## Deploy to the existing Vercel project (homigo-admin)
Environment variables are already set in Vercel (checked). From this folder:
1. `npm install`
2. `npm run build` (must finish with no errors)
3. `npx vercel link` -> pick team "rajahaider50's projects", project "homigo-admin"
4. `npx vercel --prod`
The folder HomigoCare_Android_Assets is excluded from the upload by .vercelignore.

## Web asset kit
HomigoCare_Android_Assets/web/ : layers, letters, sprites, textures, hero, social, favicons, logos, animations (see animations/ANIMATION_GUIDE.md).
The app uses the same files from public/brand/.

## Browser zoom / large screens
useScale() in src/cinema.tsx scales the UI when the window is wider than 1920 px, so zooming out or using a 4K monitor keeps laptop proportions.

## Animated characters (Professionals page)
Images: public/brand/characters/web (WebP 1x/2x) and /avatar (256 px head shots). Full-resolution transparent PNGs for editing or the Android app: HomigoCare_Android_Assets/web/characters/ (not deployed).
Code: src/characters.tsx + src/characters.css. `Character` (pop-in, breathing, sway, shadow, hover hop), `ProBanner` (changes with the status tab), `Celebrate` (toast with sparkles after Approve), `proAvatar()` (profession head shot when a professional has no photo), `emptyArt` on DataTable (searching doctor).
Mapping: Doctor, Nurse, Physiotherapist, Midwife; Home Care Assistant and Other use the care-assistant character. All motion is skipped when the browser asks for reduced motion.

## v4 changes (logo animation + family characters)
**Dashboard logo animation (src/brand/ + .logo-stage in styles.css)**
- Layers are now wrapped (`span[data-slot] > img[data-layer]`): the image carries intro + loops, the wrapper carries mouse parallax. Before, parallax and cradle/roof-breathe animated the same x/y and fought each other (the jerky look).
- All offsets are percentages of the logo size, so motion looks the same at any size. `AnimatedLogo` without `size` fills its parent (always square).
- Hero, scroll story and login use one shared `.logo-stage` (fluid `--s` size, glow centred on the logo). The old duplicated `.heartimg/.sheart/.lheart/.halo` rules were removed; the hero glow no longer sits off-centre.
- The intro plays when the logo is actually on screen (the story logo used to finish its intro while hidden). Loops pause when the logo scrolls out of view and resume on return. Cleanup uses gsap.context().revert(), so nothing stays half-animated after navigating away.
- Parallax only on devices with a mouse (`hover: hover`); scroll-scrub tilt on hero/story reduced (rotate 14 -> 5 deg, rotateY 30 -> 18 deg).

**Family characters (Patient app art, background removed)**
- Files: public/brand/characters/web/{boy,girl,father,mother,grandfather,grandmother,family,mother-pause,father-app,grandfather-secure}@1x/@2x.webp, avatar/{6 people}.webp (256 px), full-size PNGs in HomigoCare_Android_Assets/web/characters/full_transparent_png/.
- Code: `familyChar()`, `familyAvatar()`, `PatBanner` in src/characters.tsx. Patients page: banner that changes with the status filter, head-shot placeholders by gender/age (and by relation for family members), empty state. Appointments empty state = father with the app, Media empty state and Settings card = grandfather with the locked folder.


## Master prompt alignment (current repository scope)

The Admin Panel now includes an **Integrations & Setup** screen for A9, Demo Mode controls, a deploy health checklist, the required `.env.example`, and Stage 1 documentation under `docs/`. Admin sign-in accepts only the configured admin email **and** a Firebase custom claim `role=admin`; set that claim from a trusted Admin SDK environment, never from the browser.

This checkout is the existing Admin Panel source only. It does not contain the `/patient`, `/professional`, `/shared` Flutter projects or the Vercel server-only API required for live WhatsApp OTP, Firestore transactions, signed Cloudinary documents, EmailJS, bootstrap/seed, or APK builds. Those items are explicitly marked **NOT VERIFIED** in `docs/AUDIT_STAGE_1.md` instead of being claimed as complete.

See [`docs/SETUP_CHECKLIST.md`](docs/SETUP_CHECKLIST.md), [`docs/TRACKER.md`](docs/TRACKER.md), [`docs/TECH_TRACKER.md`](docs/TECH_TRACKER.md), [`docs/ASSET_REQUESTS.md`](docs/ASSET_REQUESTS.md), and [`docs/AUDIT_STAGE_1.md`](docs/AUDIT_STAGE_1.md) before connecting real services.
