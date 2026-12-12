import {FieldValue} from 'firebase-admin/firestore';
import {fail, json, method, requireAdmin, services} from './_lib/admin.js';
const allowedCollections = new Set(['professionals', 'patients', 'appointments']);
const allowedStatuses = new Set(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'DELETED', 'ACTIVE', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'DECLINED']);
export default async function handler(req: any, res: any) {
  if (!method(req, res, ['PATCH'])) return;
  try {
    const actor = await requireAdmin(req); const {collection, id, status, reason = ''} = req.body || {};
    if (!allowedCollections.has(String(collection)) || !id || !allowedStatuses.has(String(status))) throw Object.assign(new Error('Invalid collection, record id or status.'), {status: 400});
    const {firestore} = services(); const target = firestore.collection(collection).doc(id); const snap = await target.get(); if (!snap.exists) throw Object.assign(new Error('Record not found.'), {status: 404});
    await target.update({status, reason: String(reason), updatedAt: FieldValue.serverTimestamp()});
    await firestore.collection('auditLogs').add({actorUid: actor.uid, actorEmail: actor.email || '', action: `status:${status}`, entity: `${collection}/${id}`, reason: String(reason), createdAt: FieldValue.serverTimestamp()});
    json(res, 200, {ok: true, collection, id, status});
  } catch (e) { fail(res, e); }
}
