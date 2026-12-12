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
export async function requireAdmin(req: any) {
  const header = String(req.headers?.authorization || '');
  if (!header.startsWith('Bearer ')) throw Object.assign(new Error('Missing Firebase ID token.'), {status: 401});
  const token = await services().auth.verifyIdToken(header.slice(7));
  const email = String(token.email || '').toLowerCase();
  const allowed = token.role === 'admin' || email === String(process.env.ADMIN_EMAIL || '').toLowerCase();
  if (!allowed) throw Object.assign(new Error('Admin permission required.'), {status: 403});
  return token;
}
export async function requireAdminOrSecret(req: any) {
  const supplied = String(req.headers?.['x-bootstrap-secret'] || '');
  const expected = String(process.env.ADMIN_API_SECRET || '');
  if (supplied && expected && supplied === expected) return {uid: 'bootstrap', email: 'bootstrap', role: 'admin'};
  return requireAdmin(req);
}
export function json(res: any, status: number, body: unknown) { res.status(status).setHeader('Content-Type', 'application/json').json(body); }
export function method(req: any, res: any, allowed: string[]) { if (!allowed.includes(req.method)) { res.setHeader('Allow', allowed.join(', ')); json(res, 405, {error: 'Method not allowed'}); return false; } return true; }
export function fail(res: any, error: any) { const status = Number(error?.status || 500); json(res, status, {error: status === 500 ? 'Server request failed.' : error.message, detail: process.env.NODE_ENV === 'production' && status === 500 ? undefined : error.message}); }
