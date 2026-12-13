// AES-256-GCM helpers for admin-configured credentials.
// The encryption key never reaches the browser and is derived from a server-only
// environment variable. Ciphertext is stored in Firestore's server-only
// `secrets/{key}` documents.
import {createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual} from 'node:crypto';

const PREFIX = 'v1';

export function encryptionSecret() {
  const value = String(process.env.SECRETS_ENCRYPTION_KEY || process.env.ADMIN_API_SECRET || '');
  if (value.length < 16) {
    throw Object.assign(new Error('SECRETS_ENCRYPTION_KEY (or ADMIN_API_SECRET) is not configured with at least 16 characters.'), {status: 503, code: 'ENCRYPTION_KEY_MISSING'});
  }
  return value;
}

function key() {
  return createHash('sha256').update(encryptionSecret()).digest();
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [PREFIX, iv.toString('base64url'), tag.toString('base64url'), data.toString('base64url')].join('.');
}

export function decryptSecret(value: string): string {
  const parts = String(value || '').split('.');
  if (parts.length !== 4 || parts[0] !== PREFIX) throw new Error('Unsupported encrypted secret format.');
  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const data = Buffer.from(parts[3], 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

export function secretHint(plain: string): string {
  const value = String(plain || '');
  if (!value) return '';
  return value.length <= 4 ? '••••' : `••••${value.slice(-4)}`;
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}
