// Admin-managed integration configuration.
// - Non-secret values live in Firestore `settings/integrations`.
// - Secrets are encrypted into server-only `secrets/{key}` documents.
// - Every getter falls back to Vercel environment variables, so an owner can
//   configure everything from the admin panel or keep using env vars.
import {FieldValue} from 'firebase-admin/firestore';
import {services} from './admin.js';
import {decryptSecret, encryptSecret, secretHint} from './crypto.js';

export const SECRET_KEYS = ['whatsappApiKey', 'emailjsPrivateKey', 'cloudinaryApiKey', 'cloudinaryApiSecret'] as const;
export type SecretKey = typeof SECRET_KEYS[number];

const SECRET_DOC: Record<SecretKey, string> = {
  whatsappApiKey: 'whatsapp_api_key',
  emailjsPrivateKey: 'emailjs_private_key',
  cloudinaryApiKey: 'cloudinary_api_key',
  cloudinaryApiSecret: 'cloudinary_api_secret',
};

const ENV: Record<SecretKey, string[]> = {
  whatsappApiKey: ['WHATSAPP_API_KEY', 'WHATSAPP_TOKEN'],
  emailjsPrivateKey: ['EMAILJS_PRIVATE_KEY', 'EMAILJS_ACCESS_TOKEN'],
  cloudinaryApiKey: ['CLOUDINARY_API_KEY'],
  cloudinaryApiSecret: ['CLOUDINARY_API_SECRET'],
};

export type OtpPolicy = {
  lifetimeSeconds: number;
  resendCooldownSeconds: number;
  maxPerHour: number;
  maxPerIpHour: number;
  maxAttempts: number;
  lockMinutes: number;
};

export type WhatsAppConfig = {
  enabled: boolean;
  baseUrl: string;
  senderNumber: string;
  sendPath: string;
  verifyPath: string;
  authHeader: string;
  messagePath: string;
  apiKey: string;
};

export type EmailConfig = {
  enabled: boolean;
  serviceId: string;
  templateId: string;
  publicKey: string;
  privateKey: string;
  dailyCap: number;
};

export type CloudinaryConfig = {
  enabled: boolean;
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  uploadPreset: string;
};

const env = (...names: string[]) => names.map(name => process.env[name]).find(Boolean) || '';
const str = (v: unknown, max = 512) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
const int = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

function rawDoc() {
  return services().firestore.doc('settings/integrations');
}

async function readRaw(): Promise<Record<string, any>> {
  const snap = await rawDoc().get();
  return (snap.data() || {}) as Record<string, any>;
}

function normalize(raw: Record<string, any>) {
  const wa = (raw.whatsapp || {}) as Record<string, any>;
  const em = (raw.emailjs || {}) as Record<string, any>;
  const cl = (raw.cloudinary || {}) as Record<string, any>;
  const otp = (raw.otp || {}) as Record<string, any>;
  return {
    whatsapp: {
      enabled: bool(wa.enabled, true),
      baseUrl: str(wa.baseUrl) || env('WHATSAPP_BASE_URL') || 'https://whatsapp-otp.bot-keep.xyz',
      senderNumber: str(wa.senderNumber) || env('WHATSAPP_SENDER'),
      sendPath: str(wa.sendPath) || env('WHATSAPP_SEND_PATH') || '/api/v1/send-otp',
      verifyPath: str(wa.verifyPath) || env('WHATSAPP_VERIFY_PATH') || '/api/v1/verify-otp',
      authHeader: str(wa.authHeader) || env('WHATSAPP_AUTH_HEADER') || 'x-api-key',
      messagePath: str(wa.messagePath) || env('WHATSAPP_MESSAGE_PATH'),
    },
    emailjs: {
      enabled: bool(em.enabled, true),
      serviceId: str(em.serviceId) || env('EMAILJS_SERVICE_ID'),
      templateId: str(em.templateId) || env('EMAILJS_TEMPLATE_ID'),
      publicKey: str(em.publicKey) || env('EMAILJS_PUBLIC_KEY'),
      dailyCap: int(em.dailyCap, 50, 1, 1000),
    },
    cloudinary: {
      enabled: bool(cl.enabled, true),
      cloudName: str(cl.cloudName) || env('CLOUDINARY_CLOUD_NAME', 'VITE_CLOUDINARY_CLOUD_NAME'),
      uploadPreset: str(cl.uploadPreset) || env('CLOUDINARY_UPLOAD_PRESET', 'VITE_CLOUDINARY_UPLOAD_PRESET'),
    },
    otp: {
      lifetimeSeconds: int(otp.lifetimeSeconds, 300, 60, 1800),
      resendCooldownSeconds: int(otp.resendCooldownSeconds, 30, 10, 600),
      maxPerHour: int(otp.maxPerHour, 5, 1, 50),
      maxPerIpHour: int(otp.maxPerIpHour, 15, 1, 100),
      maxAttempts: int(otp.maxAttempts, 5, 1, 10),
      lockMinutes: int(otp.lockMinutes, 15, 1, 120),
    },
  };
}

export async function getOtpPolicy(): Promise<OtpPolicy> {
  const raw = await readRaw().catch(() => ({}));
  return normalize(raw).otp;
}

async function secretValue(key: SecretKey): Promise<{value: string; source: 'admin' | 'env' | 'missing'; hint: string; updatedAt?: number}> {
  const snap = await services().firestore.doc(`secrets/${SECRET_DOC[key]}`).get().catch(() => null);
  if (snap?.exists) {
    const data = snap.data() || {};
    if (typeof data.ciphertext === 'string' && data.ciphertext) {
      try {
        const value = decryptSecret(data.ciphertext);
        return {value, source: 'admin', hint: String(data.hint || secretHint(value)), updatedAt: data.updatedAt?.toMillis?.() || Number(data.updatedAt) || undefined};
      } catch {
        // A rotated encryption key makes the old ciphertext unreadable. Fall
        // through to env instead of crashing the whole integration.
      }
    }
  }
  const value = env(...ENV[key]);
  return {value, source: value ? 'env' : 'missing', hint: value ? secretHint(value) : ''};
}

async function allSecrets() {
  const entries = await Promise.all(SECRET_KEYS.map(async key => [key, await secretValue(key)] as const));
  return Object.fromEntries(entries) as Record<SecretKey, Awaited<ReturnType<typeof secretValue>>>;
}

export async function getWhatsAppConfig(): Promise<WhatsAppConfig> {
  const raw = await readRaw().catch(() => ({}));
  const settings = normalize(raw).whatsapp;
  const apiKey = (await secretValue('whatsappApiKey')).value;
  return {...settings, apiKey};
}

export async function getEmailConfig(): Promise<EmailConfig> {
  const raw = await readRaw().catch(() => ({}));
  const settings = normalize(raw).emailjs;
  const privateKey = (await secretValue('emailjsPrivateKey')).value;
  return {...settings, privateKey};
}

export async function getCloudinaryConfig(): Promise<CloudinaryConfig> {
  const raw = await readRaw().catch(() => ({}));
  const settings = normalize(raw).cloudinary;
  const [apiKey, apiSecret] = await Promise.all([secretValue('cloudinaryApiKey'), secretValue('cloudinaryApiSecret')]);
  return {...settings, apiKey: apiKey.value, apiSecret: apiSecret.value};
}

export async function getAdminConfig() {
  const raw = await readRaw().catch((): Record<string, any> => ({}));
  const settings = normalize(raw);
  const secrets = await allSecrets();
  const ready = {
    whatsapp: settings.whatsapp.enabled && Boolean(settings.whatsapp.baseUrl && secrets.whatsappApiKey.value),
    emailjs: settings.emailjs.enabled && Boolean(settings.emailjs.serviceId && settings.emailjs.templateId && settings.emailjs.publicKey && secrets.emailjsPrivateKey.value),
    cloudinarySigned: settings.cloudinary.enabled && Boolean(settings.cloudinary.cloudName && secrets.cloudinaryApiKey.value && secrets.cloudinaryApiSecret.value),
    cloudinaryUnsigned: settings.cloudinary.enabled && Boolean(settings.cloudinary.cloudName && settings.cloudinary.uploadPreset),
  };
  return {
    ok: true,
    settings,
    secrets: Object.fromEntries(SECRET_KEYS.map(key => [key, {
      configured: Boolean(secrets[key].value),
      source: secrets[key].source,
      hint: secrets[key].hint,
      updatedAt: secrets[key].updatedAt || null,
    }])),
    ready,
    updatedAt: raw.updatedAt?.toMillis?.() || null,
    updatedBy: raw.updatedBy || '',
  };
}

export async function getIntegrationStatuses() {
  const config = await getAdminConfig();
  return {
    whatsapp: config.ready.whatsapp
      ? {ok: true, detail: 'WhatsApp OTP provider is configured from the admin panel.'}
      : {ok: false, detail: 'Add the WhatsApp gateway API key in Setup to enable live OTP.'},
    emailjs: config.ready.emailjs
      ? {ok: true, detail: 'EmailJS service, template and private key are configured.'}
      : {ok: false, detail: 'Add the EmailJS service, template, public key and private key in Setup.'},
    cloudinary: config.ready.cloudinarySigned
      ? {ok: true, detail: 'Cloudinary signed uploads are configured.'}
      : config.ready.cloudinaryUnsigned
        ? {ok: true, detail: 'Cloudinary unsigned upload preset is configured. Add an API key and secret for signed uploads.'}
        : {ok: false, detail: 'Cloudinary cloud name and upload credentials are missing.'},
  };
}

export type AdminConfigInput = {
  settings?: Record<string, any>;
  secrets?: Record<string, string>;
  removeSecrets?: string[];
};

export async function saveAdminConfig(input: AdminConfigInput, actor: {uid: string; email?: string}) {
  const firestore = services().firestore;
  const current = await readRaw();
  const next: Record<string, any> = {...current};
  const incoming = input.settings || {};
  for (const section of ['whatsapp', 'emailjs', 'cloudinary', 'otp'] as const) {
    const value = incoming[section];
    if (!value || typeof value !== 'object') continue;
    next[section] = {...(current[section] || {}), ...sanitizeSection(section, value)};
  }
  next.updatedAt = FieldValue.serverTimestamp();
  next.updatedBy = actor.email || actor.uid;

  const batch = firestore.batch();
  batch.set(rawDoc(), next, {merge: true});

  const savedKeys: string[] = [];
  for (const key of SECRET_KEYS) {
    const value = input.secrets?.[key];
    if (typeof value !== 'string' || !value.trim()) continue;
    if (value.length > 8192) throw Object.assign(new Error(`${key} is too long.`), {status: 400, code: 'SECRET_TOO_LONG'});
    batch.set(firestore.doc(`secrets/${SECRET_DOC[key]}`), {
      key: SECRET_DOC[key],
      ciphertext: encryptSecret(value.trim()),
      hint: secretHint(value.trim()),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: actor.uid,
      updatedByEmail: actor.email || '',
      version: 1,
    }, {merge: true});
    savedKeys.push(key);
  }

  const removed: string[] = [];
  for (const key of input.removeSecrets || []) {
    if ((SECRET_KEYS as readonly string[]).includes(key)) {
      batch.delete(firestore.doc(`secrets/${SECRET_DOC[key as SecretKey]}`));
      removed.push(key);
    }
  }

  await batch.commit();
  return {savedSecrets: savedKeys, removedSecrets: removed};
}

function sanitizeSection(section: string, value: Record<string, any>) {
  if (section === 'whatsapp') {
    return {
      enabled: bool(value.enabled, true),
      baseUrl: str(value.baseUrl, 500),
      senderNumber: str(value.senderNumber, 40),
      sendPath: str(value.sendPath, 300),
      verifyPath: str(value.verifyPath, 300),
      authHeader: str(value.authHeader, 80),
      messagePath: str(value.messagePath, 300),
    };
  }
  if (section === 'emailjs') {
    return {
      enabled: bool(value.enabled, true),
      serviceId: str(value.serviceId, 200),
      templateId: str(value.templateId, 200),
      publicKey: str(value.publicKey, 300),
      dailyCap: int(value.dailyCap, 50, 1, 1000),
    };
  }
  if (section === 'cloudinary') {
    return {
      enabled: bool(value.enabled, true),
      cloudName: str(value.cloudName, 200),
      uploadPreset: str(value.uploadPreset, 200),
    };
  }
  return {
    lifetimeSeconds: int(value.lifetimeSeconds, 300, 60, 1800),
    resendCooldownSeconds: int(value.resendCooldownSeconds, 30, 10, 600),
    maxPerHour: int(value.maxPerHour, 5, 1, 50),
    maxPerIpHour: int(value.maxPerIpHour, 15, 1, 100),
    maxAttempts: int(value.maxAttempts, 5, 1, 10),
    lockMinutes: int(value.lockMinutes, 15, 1, 120),
  };
}
