// Server-authoritative patient status changes and soft delete. Disabling the
// patient's Auth account blocks sign-in while booking history is preserved.
import {FieldValue} from 'firebase-admin/firestore';
import {fail, json, method, requireAdmin, services} from '../_lib/admin.js';
import {writeAudit} from '../_lib/audit.js';
import {appError} from '../_lib/errors.js';

const ALLOWED = new Set(['ACTIVE', 'SUSPENDED', 'DELETED']);

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const actor = await requireAdmin(req);
    const body = req.body || {};
    const uid = String(body.uid || body.id || '').trim();
    const status = String(body.status || '').toUpperCase();
    const reason = String(body.reason || '').trim().slice(0, 600);
    if (!uid) throw appError('UID_REQUIRED', 'Patient uid is required.', 400);
    if (!ALLOWED.has(status)) throw appError('STATUS_INVALID', 'Invalid patient status.', 400);
    if (status === 'DELETED' && !reason) throw appError('REASON_REQUIRED', 'A reason is required to delete a patient.', 400);

    const {auth, firestore} = services();
    const ref = firestore.doc(`patients/${uid}`);
    const snap = await ref.get();
    if (!snap.exists) throw appError('RECORD_NOT_FOUND', 'Patient record not found.', 404);
    const record = snap.data() || {};

    const patch: Record<string, any> = {
      status,
      statusHistory: FieldValue.arrayUnion({status, at: Date.now(), by: actor.email || actor.uid, reason}),
      updatedAt: FieldValue.serverTimestamp(),
      statusUpdatedAt: FieldValue.serverTimestamp(),
    };
    if (status === 'SUSPENDED') patch.suspendReason = reason;
    if (status === 'DELETED') patch.deletedAt = FieldValue.serverTimestamp();
    await ref.set(patch, {merge: true});

    let authUpdated = false;
    try {
      await auth.updateUser(uid, {disabled: status !== 'ACTIVE'});
      if (status !== 'ACTIVE') await auth.revokeRefreshTokens(uid);
      authUpdated = true;
    } catch (e: any) {
      if (e?.code !== 'auth/user-not-found') authUpdated = false;
    }

    const title = status === 'ACTIVE' ? 'Account restored' : status === 'SUSPENDED' ? 'Account suspended' : 'Account removed';
    const text = status === 'ACTIVE'
      ? 'Your account is active again. You can book home healthcare visits.'
      : status === 'SUSPENDED'
        ? `Your account is suspended.${reason ? ` Reason: ${reason}` : ''}`
        : 'Your account was removed by the admin.';
    await firestore.collection('notifications').add({
      toUid: uid,
      toRole: 'patient',
      fromUid: actor.uid,
      type: `PATIENT_${status}`,
      title,
      body: text,
      refType: 'patient',
      refId: uid,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    await writeAudit({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      action: `patient:${status}`,
      targetType: 'patient',
      targetId: uid,
      summary: `${String(record.fullName || uid)} marked ${status}${reason ? ` (${reason})` : ''}.`,
      reason,
      type: 'patient',
      meta: {authUpdated},
    });

    json(res, 200, {ok: true, uid, status, authUpdated});
  } catch (e) {
    fail(res, e);
  }
}
