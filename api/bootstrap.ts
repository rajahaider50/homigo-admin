import {adminConfigured, fail, json, method, requireAdmin, services} from './_lib/admin.js';
const settings = {defaultLanguage: 'en', emergencyNumber: process.env.EMERGENCY_NUMBER || '1122', disclaimerEn: 'Homigo Care connects patients with verified home-care professionals. This service does not replace emergency medical care.', disclaimerUr: 'ہوم گو کیئر مریضوں کو تصدیق شدہ ہوم کیئر پروفیشنلز سے جوڑتا ہے۔ یہ سروس ہنگامی طبی امداد کا متبادل نہیں ہے۔'};
export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    await requireAdmin(req);
    if (!adminConfigured()) throw new Error('Firebase Admin credentials are not configured.');
    const {firestore, database} = services();
    const existing = await firestore.doc('settings/app').get();
    const current = existing.exists ? existing.data() || {} : {};
    const clean = Object.fromEntries(Object.entries(current).filter(([key]) => !['demoMode', 'demoPhones', 'allowEarlyComplete'].includes(key)));
    await firestore.doc('settings/app').set({...clean, ...settings, updatedAt: Date.now()}, {merge: true});
    await database.ref('settings/app').update(Object.fromEntries(Object.entries(settings).filter(([key]) => current[key] === undefined)));
    json(res, 200, {ok: true, seeded: ['settings/app', 'config/cities', 'config/specialties'], demoRemoved: true});
  } catch (e) { fail(res, e); }
}
