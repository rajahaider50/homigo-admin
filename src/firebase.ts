import {initializeApp} from 'firebase/app';import {getAuth} from 'firebase/auth';import {getDatabase} from 'firebase/database';import {getFirestore} from 'firebase/firestore';
const e = import.meta.env;
// >>> All values come from .env (local) or Vercel Environment Variables. See README.
export const firebaseReady = Boolean(e.VITE_FIREBASE_API_KEY && e.VITE_FIREBASE_DATABASE_URL);
const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY || 'missing',
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: e.VITE_FIREBASE_DATABASE_URL || 'https://missing-default-rtdb.firebaseio.com',
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  appId: e.VITE_FIREBASE_APP_ID,
});
export const auth = getAuth(app);
export const db = getDatabase(app);
export const firestore = getFirestore(app);
export const firestoreReady = Boolean(e.VITE_FIREBASE_PROJECT_ID && firebaseReady);
export const ADMIN_EMAIL: string = (e.VITE_ADMIN_EMAIL || 'admin@gmail.com').toLowerCase();
export const CLOUD = {name: e.VITE_CLOUDINARY_CLOUD_NAME as string | undefined, preset: e.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined};
