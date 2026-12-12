import {fail, json, method, requireAdmin, services} from './_lib/admin.js';
export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    await requireAdmin(req);
    if (process.env.ALLOW_DESTRUCTIVE_ADMIN_ACTIONS !== 'true') throw Object.assign(new Error('Destructive reset is disabled in production.'), {status: 403});
    if (req.headers['x-reset-confirm'] !== 'HOMIGO_RESET') throw Object.assign(new Error('Missing reset confirmation header.'), {status: 400});
    const collections = Array.isArray(req.body?.collections) ? req.body.collections.filter((x: unknown) => ['professionals', 'patients', 'appointments', 'notifications', 'reviews', 'activity'].includes(String(x))) : [];
    if (!collections.length) throw Object.assign(new Error('Provide an explicit collection list.'), {status: 400});
    const {firestore} = services(); let deleted = 0;
    for (const name of collections) { const snap = await firestore.collection(name).get(); const batch = firestore.batch(); snap.docs.forEach(d => batch.delete(d.ref)); if (!snap.empty) await batch.commit(); deleted += snap.size; }
    json(res, 200, {ok: true, collections, deleted});
  } catch (e) { fail(res, e); }
}
