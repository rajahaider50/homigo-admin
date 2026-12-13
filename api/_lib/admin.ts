import {cert, getApps, initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {getDatabase} from 'firebase-admin/database';

export function adminConfigured() {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY && process.env.ADMIN_API_SECRET);
}
export function services() {
  if (!adminConfigured()) throw new Error('Server Firebase Admin credentials are not configured.');
  const app = getApps()[0] || initializeApp({credential: cert({projectId: process.env.FIREBASE_PROJECT_ID, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n')}), databaseURL: process.env.FIREBASE_DATABASE_URL});
  return {auth: getAuth(app), firestore: getFirestore(app), database: getDatabase(app)};
}
export async function requireUser(req: any) {
  const header = String(req.headers?.authorization || '');
  if (!header.startsWith('Bearer ')) throw Object.assign(new Error('Missing Firebase ID token.'), {status: 401, code: 'AUTH_REQUIRED'});
  try {
    return await services().auth.verifyIdToken(header.slice(7));
  } catch {
    throw Object.assign(new Error('Your session is invalid or expired. Sign in again.'), {status: 401, code: 'AUTH_INVALID'});
  }
}
export async function requireAdmin(req: any) {
  const token = await requireUser(req);
  const email = String(token.email || '').toLowerCase();
  const allowed = token.role === 'admin' || email === String(process.env.ADMIN_EMAIL || '').toLowerCase();
  if (!allowed) throw Object.assign(new Error('Admin permission required.'), {status: 403, code: 'ADMIN_REQUIRED'});
  return token;
}
export function clientIp(req: any) {
  const forwarded = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || String(req.socket?.remoteAddress || req.connection?.remoteAddress || 'unknown');
}
export async function requireAdminOrSecret(req: any) {
  const supplied = String(req.headers?.['x-bootstrap-secret'] || '');
  const expected = String(process.env.ADMIN_API_SECRET || '');
  if (supplied && expected && supplied === expected) return {uid: 'bootstrap', email: 'bootstrap', role: 'admin'};
  return requireAdmin(req);
}
export function json(res: any, status: number, body: unknown) { res.status(status).setHeader('Content-Type', 'application/json').json(body); }
export function method(req: any, res: any, allowed: string[]) { if (!allowed.includes(req.method)) { res.setHeader('Allow', allowed.join(', ')); json(res, 405, {error: 'Method not allowed'}); return false; } return true; }
export function fail(res: any, error: any) {
  const status = Number(error?.status || 500);
  const body: Record<string, unknown> = {
    error: status === 500 ? 'Server request failed.' : error.message,
    code: error?.code || undefined,
  };
  if (error?.details && typeof error.details === 'object') Object.assign(body, error.details);
  if (process.env.NODE_ENV !== 'production' || status !== 500) body.detail = error?.message;
  json(res, status, body);
}
