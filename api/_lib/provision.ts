// Phase 3: idempotent production provisioning for Homigo Care.
// Creates the real Auth admin claim, Firestore collection contracts and RTDB
// configuration nodes. It never seeds fake patients/professionals/appointments.
import {FieldValue} from 'firebase-admin/firestore';
import {adminConfigured, services} from './admin.js';

export const PROVISION_VERSION = 1;

const REAL_DISCLAIMER_EN =
  'Homigo Care connects patients with verified home-care professionals. This service does not replace emergency medical care.';
const REAL_DISCLAIMER_UR =
  'ہوم گو کیئر مریضوں کو تصدیق شدہ ہوم کیئر پروفیشنلز سے جوڑتا ہے۔ یہ سروس ہنگامی طبی امداد کا متبادل نہیں ہے۔';

export const CITIES: Record<string, {en: string; ur: string}> = {
  lahore: {en: 'Lahore', ur: 'لاہور'},
  karachi: {en: 'Karachi', ur: 'کراچی'},
  islamabad: {en: 'Islamabad', ur: 'اسلام آباد'},
  rawalpindi: {en: 'Rawalpindi', ur: 'راولپنڈی'},
};

const spec = (en: string, ur: string, profession: string, icon: string) => ({en, ur, profession, icon});
export const SPECIALTIES: Record<string, {en: string; ur: string; profession: string; icon: string}> = {
  general_physician: spec('General Physician', 'جنرل فزیشن', 'Doctor', 'stethoscope'),
  pediatrician: spec('Pediatrician', 'ماہرِ اطفال', 'Doctor', 'baby'),
  cardiologist: spec('Cardiologist', 'ماہرِ امراضِ قلب', 'Doctor', 'heart-pulse'),
  dermatologist: spec('Dermatologist', 'ماہرِ جلد', 'Doctor', 'scan-face'),
  gynecologist: spec('Gynecologist', 'ماہرِ امراضِ نسواں', 'Doctor', 'flower-2'),
  orthopedic: spec('Orthopedic', 'ماہرِ ہڈی و جوڑ', 'Doctor', 'bone'),
  general_nurse: spec('General Nurse', 'جنرل نرس', 'Nurse', 'hand-heart'),
  home_care_nurse: spec('Home Care Nurse', 'ہوم کیئر نرس', 'Nurse', 'hand-heart'),
  icu_nurse: spec('ICU Nurse', 'آئی سی یو نرس', 'Nurse', 'hand-heart'),
  elderly_care_nurse: spec('Elderly Care Nurse', 'بزرگوں کی نرس', 'Nurse', 'hand-heart'),
  sports_physio: spec('Sports Physio', 'اسپورٹس فزیو', 'Physiotherapist', 'activity'),
  neuro_physio: spec('Neuro Physio', 'نیورو فزیو', 'Physiotherapist', 'activity'),
  ortho_physio: spec('Ortho Physio', 'آرتھو فزیو', 'Physiotherapist', 'activity'),
  geriatric_physio: spec('Geriatric Physio', 'بزرگوں کے فزیو', 'Physiotherapist', 'activity'),
  midwife: spec('Midwife', 'دائی', 'Midwife', 'baby'),
  home_care_assistant: spec('Home Care Assistant', 'ہوم کیئر اسسٹنٹ', 'Home Care Assistant', 'house'),
  lab_assistant: spec('Lab Assistant', 'لیب اسسٹنٹ', 'Other', 'user-round'),
};

const LEGACY_DEMO_FIELDS = ['demoMode', 'demoPhones', 'allowEarlyComplete'];

const SCHEMA: Record<string, {description: string; fields: string[]; access: string; serverOnly?: boolean}> = {
  professionals: {
    description: 'Verified home-care professionals. Only APPROVED profiles are public.',
    fields: ['fullName', 'phone', 'email', 'gender', 'age', 'city', 'professionType', 'specialty', 'licenseNo', 'experienceYears', 'workMode', 'feePKR', 'bio', 'availability', 'acceptingBookings', 'documents', 'status', 'statusHistory', 'avgRating', 'totalRatings', 'searchName', 'createdAt', 'updatedAt'],
    access: 'owner + approved professionals + signed-in users (approved only)',
  },
  patients: {
    description: 'Patient profiles. Medical notes are admin/owner only.',
    fields: ['fullName', 'phone', 'age', 'gender', 'city', 'medicalNotes', 'emergencyContact', 'avatarUrl', 'languagePref', 'consents', 'status', 'createdAt', 'updatedAt'],
    access: 'owner only',
  },
  appointments: {
    description: 'Bookings between patients and professionals with an immutable status history.',
    fields: ['bookingId', 'patientId', 'patientName', 'patientAge', 'patientGender', 'medicalNotes', 'professionalId', 'professionalName', 'specialty', 'forWhom', 'familyName', 'date', 'slotTime', 'notes', 'status', 'cancelReason', 'declineReason', 'cancelledBy', 'proUnavailable', 'rating', 'feePKR', 'statusHistory', 'createdAt', 'updatedAt'],
    access: 'parties + owner',
  },
  slotLocks: {
    description: 'Double-booking guard. Document id is professionalId_yyyyMMdd_HHmm.',
    fields: ['professionalId', 'date', 'slotTime', 'appointmentId', 'patientId', 'createdAt'],
    access: 'signed-in parties',
  },
  reviews: {
    description: 'One review per completed appointment.',
    fields: ['appointmentId', 'patientId', 'patientName', 'professionalId', 'stars', 'comment', 'createdAt'],
    access: 'signed-in users + owner',
  },
  notifications: {
    description: 'In-app notifications for patients and professionals.',
    fields: ['toUid', 'toRole', 'fromUid', 'type', 'title', 'body', 'refType', 'refId', 'read', 'createdAt'],
    access: 'recipient + owner',
  },
  admins: {
    description: 'Admin roster. Firebase custom claim role=admin remains the authority.',
    fields: ['name', 'email', 'role', 'createdAt'],
    access: 'owner only',
  },
  auditLogs: {
    description: 'Append-only admin and server audit trail.',
    fields: ['actorUid', 'actorEmail', 'actorRole', 'action', 'targetType', 'targetId', 'summary', 'entity', 'reason', 'meta', 'createdAt'],
    access: 'owner create-only (no update/delete)',
  },
  settings: {
    description: 'Application settings and non-secret integration metadata.',
    fields: ['defaultLanguage', 'emergencyNumber', 'disclaimer', 'maintenanceMessage', 'notifyEmail', 'notifyWhatsapp', 'updatedAt'],
    access: 'signed-in users read; owner write',
  },
  config: {
    description: 'Reference lists for cities and specialties.',
    fields: ['items', 'updatedAt'],
    access: 'signed-in users read; owner write',
  },
  counters: {
    description: 'Cached dashboard counters. Recomputed by Phase 3 provisioning.',
    fields: ['rtdb', 'firestore', 'source', 'updatedAt'],
    access: 'owner only',
  },
  media: {
    description: 'Cloudinary media library links.',
    fields: ['name', 'url', 'publicId', 'type', 'format', 'bytes', 'at', 'createdAt'],
    access: 'owner only',
  },
  secrets: {
    description: 'Server-only secrets. Never readable or writable by clients.',
    fields: ['name', 'value', 'updatedAt'],
    access: 'server only',
    serverOnly: true,
  },
  otpSessions: {
    description: 'Hashed OTP sessions with expiry and attempt counters.',
    fields: ['phone', 'role', 'codeHash', 'attempts', 'expiresAt', 'createdAt'],
    access: 'server only',
    serverOnly: true,
  },
  rateLimits: {
    description: 'OTP and notification rate-limit buckets.',
    fields: ['key', 'count', 'windowStart', 'expiresAt', 'createdAt'],
    access: 'server only',
    serverOnly: true,
  },
};

const DATA_COLLECTIONS = ['professionals', 'patients', 'appointments', 'reviews', 'notifications', 'media'];
const SERVER_COLLECTIONS = ['slotLocks', 'otpSessions', 'rateLimits', 'secrets'];

type StepStatus = 'PASS' | 'SKIPPED' | 'ERROR';
type Step = {id: string; label: string; status: StepStatus; detail: string; count?: number};

const nowIso = () => new Date().toISOString();
const isLegacyText = (value: unknown) => /prototype|school|demo|پروٹوٹائپ|اسکول/i.test(String(value || ''));
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export type ProvisionActor = {uid: string; email?: string};
export type ProvisionMode = 'initialize' | 'reset-demo';

export async function runProvisioning(actor: ProvisionActor, mode: ProvisionMode = 'initialize') {
  if (!adminConfigured()) throw Object.assign(new Error('Firebase Admin credentials are not configured on the server.'), {status: 503});
  const {auth, firestore, database} = services();
  const steps: Step[] = [];
  const startedAt = nowIso();
  const runId = `setup-${Date.now().toString(36)}`;
  const adminEmail = String(process.env.ADMIN_EMAIL || actor.email || 'admin@gmail.com').toLowerCase();

  const step = (id: string, label: string, status: StepStatus, detail: string, count?: number) => {
    steps.push({id, label, status, detail, count});
    return status;
  };

  // 1. Admin auth user + role=admin custom claim.
  let adminUid = actor.uid;
  let adminCreated = false;
  let claimSet = false;
  try {
    let user;
    try {
      user = await auth.getUserByEmail(adminEmail);
    } catch (e: any) {
      if (e?.code !== 'auth/user-not-found') throw e;
      user = await auth.createUser({email: adminEmail, emailVerified: false, disabled: false});
      adminCreated = true;
    }
    adminUid = user.uid;
    const current = (user.customClaims || {}) as Record<string, unknown>;
    if (current.role !== 'admin') {
      await auth.setCustomUserClaims(user.uid, {...current, role: 'admin'});
      claimSet = true;
    }
    await firestore.doc(`admins/${user.uid}`).set({id: user.uid, name: user.displayName || '', email: adminEmail, role: 'ADMIN', updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp()}, {merge: true});
    step('auth', 'Admin account and role=admin claim', 'PASS', adminCreated ? 'Admin user created and claim set.' : claimSet ? 'role=admin claim set.' : 'Admin user already had role=admin.', 1);
  } catch (e) {
    step('auth', 'Admin account and role=admin claim', 'ERROR', errorText(e));
  }

  // 2. Reset legacy demo data when explicitly requested.
  let legacyDeleted = 0;
  if (mode === 'reset-demo') {
    try {
      const rtdbDeleted = await resetLegacyRtdb(database);
      const firestoreDeleted = await resetLegacyFirestore(firestore);
      legacyDeleted = rtdbDeleted + firestoreDeleted;
      step('legacy-reset', 'Remove legacy demo/test records', 'PASS', `Removed ${rtdbDeleted} RTDB record(s) and ${firestoreDeleted} Firestore record(s). Schema documents were preserved.`, legacyDeleted);
    } catch (e) {
      step('legacy-reset', 'Remove legacy demo/test records', 'ERROR', errorText(e));
    }
  }

  // 3. Firestore application settings + integration metadata.
  try {
    const appRef = firestore.doc('settings/app');
    const existing = (await appRef.get()).data() || {};
    const en = typeof existing.disclaimerEn === 'string' && existing.disclaimerEn && !isLegacyText(existing.disclaimerEn) ? existing.disclaimerEn : REAL_DISCLAIMER_EN;
    const ur = typeof existing.disclaimerUr === 'string' && existing.disclaimerUr && !isLegacyText(existing.disclaimerUr) ? existing.disclaimerUr : REAL_DISCLAIMER_UR;
    const patch: Record<string, unknown> = {
      defaultLanguage: existing.defaultLanguage || 'en',
      emergencyNumber: existing.emergencyNumber || process.env.EMERGENCY_NUMBER || '1122',
      disclaimerEn: en,
      disclaimerUr: ur,
      disclaimer: {en, ur},
      notifyEmail: typeof existing.notifyEmail === 'boolean' ? existing.notifyEmail : false,
      notifyWhatsapp: typeof existing.notifyWhatsapp === 'boolean' ? existing.notifyWhatsapp : false,
      updatedAt: FieldValue.serverTimestamp(),
    };
    for (const key of LEGACY_DEMO_FIELDS) patch[key] = FieldValue.delete();
    await appRef.set(patch, {merge: true});

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
    const preset = process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
    const integrations = {
      firebase: {projectId: process.env.FIREBASE_PROJECT_ID || '', databaseURL: process.env.FIREBASE_DATABASE_URL || ''},
      cloudinary: {cloudName, presets: preset ? [preset] : [], uploadMode: 'unsigned'},
      emailjs: {configured: Boolean(process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID && process.env.EMAILJS_PUBLIC_KEY), serviceId: process.env.EMAILJS_SERVICE_ID || '', templateId: process.env.EMAILJS_TEMPLATE_ID || '', publicKey: process.env.EMAILJS_PUBLIC_KEY || '', dailyCap: 50},
      whatsapp: {configured: Boolean(process.env.WHATSAPP_BASE_URL && process.env.WHATSAPP_TOKEN), senderNumber: process.env.WHATSAPP_SENDER || ''},
      updatedAt: FieldValue.serverTimestamp(),
    };
    await firestore.doc('settings/integrations').set(integrations, {merge: true});
    step('firestore-settings', 'Firestore settings documents', 'PASS', 'settings/app and settings/integrations written; legacy demo keys removed.', 2);
  } catch (e) {
    step('firestore-settings', 'Firestore settings documents', 'ERROR', errorText(e));
  }

  // 4. Reference config.
  try {
    const cityItems = Object.entries(CITIES).map(([id, v]) => ({id, ...v}));
    const specialtyItems = Object.entries(SPECIALTIES).map(([id, v]) => ({id, ...v}));
    await firestore.doc('config/cities').set({items: cityItems, updatedAt: FieldValue.serverTimestamp()}, {merge: true});
    await firestore.doc('config/specialties').set({items: specialtyItems, updatedAt: FieldValue.serverTimestamp()}, {merge: true});
    step('firestore-config', 'Firestore config/cities + config/specialties', 'PASS', `${cityItems.length} cities and ${specialtyItems.length} specialties registered.`, cityItems.length + specialtyItems.length);
  } catch (e) {
    step('firestore-config', 'Firestore config/cities + config/specialties', 'ERROR', errorText(e));
  }

  // 5. Create every collection contract so the collections exist before the first real record.
  try {
    let created = 0;
    for (const [name, meta] of Object.entries(SCHEMA)) {
      await firestore.collection(name).doc('_schema').set({
        __reserved: true,
        collection: name,
        description: meta.description,
        fields: meta.fields,
        access: meta.access,
        serverOnly: Boolean(meta.serverOnly),
        provisioningVersion: PROVISION_VERSION,
        updatedAt: FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
      }, {merge: true});
      created += 1;
    }
    await firestore.doc('_meta/schema').set({version: PROVISION_VERSION, collections: Object.keys(SCHEMA), updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp()}, {merge: true});
    step('firestore-collections', 'Firestore collection contracts', 'PASS', `${created} collections prepared and registered in _meta/schema.`, created);
  } catch (e) {
    step('firestore-collections', 'Firestore collection contracts', 'ERROR', errorText(e));
  }

  // 6. Clean any records explicitly flagged as demo, wherever they are.
  let demoFirestore = 0;
  let demoRtdb = 0;
  let demoFields: string[] = [];
  try {
    for (const name of [...DATA_COLLECTIONS, ...SERVER_COLLECTIONS]) {
      demoFirestore += await deleteFlaggedFirestoreDemo(firestore, name);
    }
    const settingsSnap = await firestore.doc('settings/app').get();
    const settingsData = settingsSnap.data() || {};
    demoFields = LEGACY_DEMO_FIELDS.filter(k => k in settingsData);
    if (demoFields.length) {
      const clean: Record<string, unknown> = {};
      for (const k of demoFields) clean[k] = FieldValue.delete();
      await firestore.doc('settings/app').set(clean, {merge: true});
    }
    demoRtdb = await deleteFlaggedRtdbDemo(database, ['professionals', 'patients', 'appointments', 'notifications', 'media', 'reviews', 'activity']);
    step('demo-cleanup', 'Remove explicitly flagged demo records', 'PASS', `${demoFirestore + demoRtdb} flagged record(s) removed; ${demoFields.length} legacy demo setting(s) cleared.`, demoFirestore + demoRtdb);
  } catch (e) {
    step('demo-cleanup', 'Remove explicitly flagged demo records', 'ERROR', errorText(e));
  }

  // 7. RTDB settings, reference config and metadata.
  try {
    const rtdbApp = database.ref('settings/app');
    const current = (await rtdbApp.get()).val() || {};
    const patch: Record<string, unknown> = {};
    if (!current.defaultLanguage) patch.defaultLanguage = 'en';
    if (!current.emergencyNumber) patch.emergencyNumber = process.env.EMERGENCY_NUMBER || '1122';
    if (!current.disclaimerEn || isLegacyText(current.disclaimerEn)) patch.disclaimerEn = REAL_DISCLAIMER_EN;
    if (!current.disclaimerUr || isLegacyText(current.disclaimerUr)) patch.disclaimerUr = REAL_DISCLAIMER_UR;
    patch.disclaimer = {en: patch.disclaimerEn || current.disclaimerEn, ur: patch.disclaimerUr || current.disclaimerUr};
    if (typeof current.notifyEmail !== 'boolean') patch.notifyEmail = false;
    if (typeof current.notifyWhatsapp !== 'boolean') patch.notifyWhatsapp = false;
    for (const key of LEGACY_DEMO_FIELDS) patch[key] = null;
    await rtdbApp.update(patch);

    await database.ref('config/cities').update(CITIES);
    await database.ref('config/specialties').update(SPECIALTIES);
    await database.ref('meta/setup').update({
      provisioningVersion: PROVISION_VERSION,
      projectId: process.env.FIREBASE_PROJECT_ID || '',
      databaseURL: process.env.FIREBASE_DATABASE_URL || '',
      initializedAt: nowIso(),
      initializedBy: adminEmail,
      runId,
      liveNodes: ['presence/{uid}', 'liveActivity/{pushId}'],
    });
    step('rtdb', 'Realtime Database settings + config + meta', 'PASS', 'settings/app, config/cities, config/specialties and meta/setup are ready.', 4);
  } catch (e) {
    step('rtdb', 'Realtime Database settings + config + meta', 'ERROR', errorText(e));
  }

  // 8. Counters from the real database contents.
  let stats: Record<string, unknown> = {};
  try {
    stats = await computeStats(firestore, database);
    await firestore.doc('counters/stats').set(stats, {merge: true});
    await database.ref('counters/stats').set({...stats, updatedAt: Date.now()});
    step('counters', 'Dashboard counters', 'PASS', 'counters/stats recomputed from live records.', 1);
  } catch (e) {
    step('counters', 'Dashboard counters', 'ERROR', errorText(e));
  }

  // 9. Audit trail + live activity.
  try {
    await firestore.collection('auditLogs').add({
      actorUid: adminUid,
      actorEmail: adminEmail,
      actorRole: 'ADMIN',
      action: mode === 'reset-demo' ? 'system:reset-demo' : 'system:initialize',
      targetType: 'system',
      targetId: 'phase-3',
      summary: mode === 'reset-demo' ? 'Phase 3 setup ran and legacy demo/test records were removed.' : 'Phase 3 system initialization completed.',
      entity: 'system/phase-3',
      runId,
      createdAt: FieldValue.serverTimestamp(),
    });
    await database.ref('liveActivity').push({text: mode === 'reset-demo' ? 'Phase 3 setup: legacy demo data removed' : 'Phase 3 system initialized', type: 'settings', at: Date.now(), by: adminEmail});
    step('audit', 'Audit log + live activity', 'PASS', 'Setup recorded in auditLogs and liveActivity.', 2);
  } catch (e) {
    step('audit', 'Audit log + live activity', 'ERROR', errorText(e));
  }

  // 10. Record the run.
  try {
    await firestore.doc('_meta/provisioning').set({
      lastRunId: runId,
      lastMode: mode,
      lastStartedAt: startedAt,
      lastFinishedAt: nowIso(),
      lastActor: adminEmail,
      steps,
      demo: {firestoreDeleted: demoFirestore, rtdbDeleted: demoRtdb, settingsFieldsRemoved: demoFields, legacyDeleted},
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    }, {merge: true});
  } catch {
    // The run metadata is non-critical; individual steps already report errors.
  }

  const errors = steps.filter(s => s.status === 'ERROR');
  return {
    ok: errors.length === 0,
    runId,
    mode,
    startedAt,
    finishedAt: nowIso(),
    admin: {uid: adminUid, email: adminEmail, created: adminCreated, claimSet},
    demo: {firestoreDeleted: demoFirestore, rtdbDeleted: demoRtdb, settingsFieldsRemoved: demoFields, legacyDeleted},
    stats,
    steps,
  };
}

async function computeStats(firestore: any, database: any) {
  const count = async (collection: string) => {
    try {
      const total = (await firestore.collection(collection).count().get()).data().count as number;
      const reserved = await firestore.collection(collection).doc('_schema').get();
      return Math.max(0, total - (reserved.exists ? 1 : 0));
    } catch {
      const snap = await firestore.collection(collection).get();
      return Math.max(0, snap.size - (snap.docs.some((d: any) => d.id === '_schema') ? 1 : 0));
    }
  };
  const firestoreCounts = {
    professionals: await count('professionals'),
    patients: await count('patients'),
    appointments: await count('appointments'),
    reviews: await count('reviews'),
    notifications: await count('notifications'),
    auditLogs: await count('auditLogs'),
  };
  const root = (await database.ref('/').get()).val() || {};
  const group = (node: string, statusKey = 'status') => {
    const rows = Object.values(root[node] || {}) as Record<string, unknown>[];
    const out: Record<string, number> = {total: rows.length};
    for (const row of rows) {
      const key = String(row[statusKey] || 'UNKNOWN');
      out[key] = (out[key] || 0) + 1;
    }
    return out;
  };
  const rtdbCounts = {
    professionals: group('professionals'),
    patients: group('patients'),
    appointments: group('appointments'),
    media: group('media'),
    activity: group('activity'),
  };
  return {source: 'firestore+rtdb', firestore: firestoreCounts, rtdb: rtdbCounts, updatedAt: FieldValue.serverTimestamp()};
}

async function deleteFlaggedFirestoreDemo(firestore: any, collection: string) {
  let removed = 0;
  for (const field of ['isDemo', 'demo']) {
    const snap = await firestore.collection(collection).where(field, '==', true).get();
    const docs = snap.docs.filter((d: any) => d.id !== '_schema');
    for (let i = 0; i < docs.length; i += 400) {
      const batch = firestore.batch();
      docs.slice(i, i + 400).forEach((d: any) => batch.delete(d.ref));
      await batch.commit();
    }
    removed += docs.length;
  }
  return removed;
}

async function deleteFlaggedRtdbDemo(database: any, nodes: string[]) {
  let removed = 0;
  for (const node of nodes) {
    const snap = await database.ref(node).get();
    const value = snap.val();
    if (!value || typeof value !== 'object') continue;
    const hits: string[] = [];
    for (const [id, row] of Object.entries(value as Record<string, any>)) {
      if (row && typeof row === 'object' && (row.isDemo === true || row.demo === true || row.source === 'demo')) hits.push(`${node}/${id}`);
    }
    for (const path of hits) {
      await database.ref(path).remove();
      removed += 1;
    }
  }
  return removed;
}

async function resetLegacyRtdb(database: any) {
  const nodes = ['professionals', 'patients', 'appointments', 'notifications', 'media', 'reviews', 'slotLocks', 'activity'];
  let removed = 0;
  for (const node of nodes) {
    const snap = await database.ref(node).get();
    if (!snap.exists()) continue;
    const value = snap.val();
    removed += value && typeof value === 'object' ? Object.keys(value).length : 1;
    await database.ref(node).remove();
  }
  return removed;
}

async function resetLegacyFirestore(firestore: any) {
  const collections = [...DATA_COLLECTIONS, ...SERVER_COLLECTIONS];
  let removed = 0;
  for (const name of collections) {
    const snap = await firestore.collection(name).get();
    const docs = snap.docs.filter((d: any) => d.id !== '_schema');
    for (let i = 0; i < docs.length; i += 400) {
      const batch = firestore.batch();
      docs.slice(i, i + 400).forEach((d: any) => batch.delete(d.ref));
      await batch.commit();
    }
    removed += docs.length;
  }
  return removed;
}
