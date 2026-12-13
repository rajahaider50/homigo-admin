import {adminConfigured, json, method, services} from './_lib/admin.js';
import {getIntegrationStatuses} from './_lib/settings.js';

type Check = {ok: boolean; detail: string};

const withTimeout = async <T>(promise: Promise<T>, ms = 5000): Promise<T> => {
  let timer: any;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['GET'])) return;
  const started = Date.now();
  const base = {
    ok: true,
    service: 'homigo-admin-api',
    phase: 4,
    time: new Date().toISOString(),
    firebaseAdminConfigured: adminConfigured(),
    environment: process.env.VERCEL_ENV || 'local',
  };
  if (!adminConfigured()) {
    json(res, 200, {...base, ready: false, checks: {firebaseAdmin: {ok: false, detail: 'Server Firebase Admin credentials are missing.'}}});
    return;
  }

  const checks: Record<string, Check> = {firebaseAdmin: {ok: true, detail: 'Service account is configured.'}};
  let firestoreCollections: string[] = [];

  try {
    const {auth, firestore, database} = services();
    const [firestoreCheck, rtdbCheck, authCheck] = await Promise.allSettled([
      (async () => {
        const snap = await withTimeout(firestore.doc('_meta/schema').get());
        if (snap.exists) firestoreCollections = (snap.data()?.collections || []) as string[];
        return snap.exists ? `Schema v${snap.data()?.version || 1} found; ${firestoreCollections.length} collections registered.` : 'Firestore reachable, but Phase 3 has not been initialized yet.';
      })(),
      (async () => {
        const snap = await withTimeout(database.ref('meta/setup').get());
        return snap.exists() ? 'RTDB setup metadata found.' : 'RTDB reachable, but meta/setup has not been written yet.';
      })(),
      (async () => {
        const email = String(process.env.ADMIN_EMAIL || 'admin@gmail.com').toLowerCase();
        const user = await withTimeout(auth.getUserByEmail(email));
        const claim = (user.customClaims || {}).role === 'admin';
        return claim ? 'Admin user exists with role=admin.' : 'Admin user exists but role=admin claim is missing.';
      })(),
    ]);

    if (firestoreCheck.status === 'fulfilled') {
      checks.firestore = {ok: firestoreCollections.length > 0, detail: firestoreCheck.value};
    } else {
      checks.firestore = {ok: false, detail: message(firestoreCheck.reason)};
    }
    if (rtdbCheck.status === 'fulfilled') {
      const provisioned = rtdbCheck.value.startsWith('RTDB setup metadata');
      checks.rtdb = {ok: provisioned, detail: rtdbCheck.value};
    } else {
      checks.rtdb = {ok: false, detail: message(rtdbCheck.reason)};
    }
    if (authCheck.status === 'fulfilled') {
      checks.auth = {ok: true, detail: 'Auth Admin is reachable.'};
      checks.adminClaim = {ok: authCheck.value.startsWith('Admin user exists with'), detail: authCheck.value};
    } else {
      checks.auth = {ok: false, detail: message(authCheck.reason)};
      checks.adminClaim = {ok: false, detail: 'Admin claim could not be verified.'};
    }
  } catch (e) {
    checks.services = {ok: false, detail: message(e)};
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

  try {
    const integrations = await getIntegrationStatuses();
    checks.whatsapp = integrations.whatsapp;
    checks.emailjs = integrations.emailjs;
    checks.cloudinary = integrations.cloudinary;
  } catch (e) {
    const detail = message(e);
    checks.whatsapp = {ok: false, detail};
    checks.emailjs = {ok: false, detail};
    checks.cloudinary = {ok: Boolean(cloudName), detail: cloudName ? `Cloudinary cloud ${cloudName} configured; admin integration settings could not be read.` : detail};
  }

  const required = ['firebaseAdmin', 'firestore', 'rtdb', 'auth', 'adminClaim'];
  const ready = required.every(key => checks[key]?.ok);
  const integrationsReady = ['whatsapp', 'emailjs', 'cloudinary'].every(key => checks[key]?.ok);
  json(res, 200, {...base, ready, integrationsReady, collections: firestoreCollections, checks, latencyMs: Date.now() - started});
}
