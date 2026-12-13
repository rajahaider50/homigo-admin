// Server-authoritative professional status changes. The browser never writes
// status directly: Auth disable/enable, refresh-token revocation, notification,
// open-appointment flagging and audit logging all happen here.
import {FieldValue} from 'firebase-admin/firestore';
import {fail, json, method, requireAdmin, services} from '../_lib/admin.js';
import {writeAudit} from '../_lib/audit.js';
import {appError} from '../_lib/errors.js';
import {sendEmail} from '../_lib/providers.js';
import {getEmailConfig} from '../_lib/settings.js';

const ALLOWED = new Set(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'DELETED']);
const REASON_REQUIRED = new Set(['REJECTED', 'SUSPENDED', 'DELETED']);
const TITLE: Record<string, string> = {
  APPROVED: 'You are live',
  REJECTED: 'Application rejected',
  SUSPENDED: 'Account suspended',
  PENDING: 'Under review',
  DELETED: 'Account removed',
};

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const actor = await requireAdmin(req);
    const body = req.body || {};
    const uid = String(body.uid || body.id || '').trim();
    const status = String(body.status || '').toUpperCase();
    const reason = String(body.reason || '').trim().slice(0, 600);
    if (!uid) throw appError('UID_REQUIRED', 'Professional uid is required.', 400);
    if (!ALLOWED.has(status)) throw appError('STATUS_INVALID', 'Invalid professional status.', 400);
    if (REASON_REQUIRED.has(status) && !reason) throw appError('REASON_REQUIRED', 'A reason is required for this status.', 400);

    const {auth, firestore} = services();
    const ref = firestore.doc(`professionals/${uid}`);
    const snap = await ref.get();
    if (!snap.exists) throw appError('RECORD_NOT_FOUND', 'Professional record not found.', 404);
    const record = snap.data() || {};
    const at = Date.now();
    const email = String(record.email || '');

    const patch: Record<string, any> = {
      status,
      reason: reason || '',
      statusHistory: FieldValue.arrayUnion({status, at, by: actor.email || actor.uid, reason}),
      updatedAt: FieldValue.serverTimestamp(),
      statusUpdatedAt: FieldValue.serverTimestamp(),
    };
    if (status === 'REJECTED') patch.rejectionReason = reason;
    if (status === 'SUSPENDED') patch.suspendReason = reason;
    if (status === 'DELETED') patch.deletedAt = FieldValue.serverTimestamp();
    if (status === 'APPROVED') patch.acceptingBookings = true;
    await ref.set(patch, {merge: true});

    const disabled = status === 'SUSPENDED' || status === 'DELETED';
    let authUpdated = false;
    try {
      await auth.updateUser(uid, {disabled});
      if (disabled) await auth.revokeRefreshTokens(uid);
      if (!disabled) {
        const user = await auth.getUser(uid);
        const claims = (user.customClaims || {}) as Record<string, unknown>;
        if (claims.role !== 'admin' && claims.role !== 'professional') {
          await auth.setCustomUserClaims(uid, {...claims, role: 'professional'});
        }
      }
      authUpdated = true;
    } catch (e: any) {
      // Admin-created records may not have an Auth user yet; the database
      // status change is still valid.
      if (e?.code !== 'auth/user-not-found') authUpdated = false;
    }

    const title = TITLE[status] || 'Profile updated';
    const bodyText = status === 'APPROVED'
      ? 'Your profile is approved. Patients can now find you on Homigo Care.'
      : status === 'REJECTED'
        ? `Your application was rejected. Reason: ${reason}`
        : status === 'SUSPENDED'
          ? `Your account is suspended. Reason: ${reason}`
          : status === 'DELETED'
            ? 'Your account was removed by the admin.'
            : 'Your profile is back in the review queue.';
    await firestore.collection('notifications').add({
      toUid: uid,
      toRole: 'professional',
      fromUid: actor.uid,
      type: `PRO_${status}`,
      title,
      body: bodyText,
      refType: 'professional',
      refId: uid,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    let flaggedAppointments = 0;
    if (disabled) {
      const open = await firestore.collection('appointments').where('professionalId', '==', uid).get();
      const rows = open.docs.filter(d => ['PENDING', 'CONFIRMED'].includes(String(d.data().status || '')));
      for (let i = 0; i < rows.length; i += 400) {
        const batch = firestore.batch();
        rows.slice(i, i + 400).forEach(d => batch.set(d.ref, {proUnavailable: true, updatedAt: FieldValue.serverTimestamp()}, {merge: true}));
        await batch.commit();
      }
      const notes = firestore.batch();
      rows.forEach(d => {
        const data = d.data();
        if (data.patientId) {
          notes.set(firestore.collection('notifications').doc(), {
            toUid: data.patientId,
            toRole: 'patient',
            fromUid: actor.uid,
            type: 'BOOKING_CANCELLED',
            title: 'Professional unavailable',
            body: 'Your professional is no longer available. Please rebook.',
            refType: 'appointment',
            refId: d.id,
            read: false,
            createdAt: FieldValue.serverTimestamp(),
          });
        }
      });
      if (rows.length) await notes.commit();
      flaggedAppointments = rows.length;
    }

    let emailResult = 'skipped';
    const emailConfig = await getEmailConfig().catch(() => null);
    if (email && emailConfig?.enabled && (status === 'APPROVED' || status === 'REJECTED')) {
      try {
        await sendEmail({to: email, toName: String(record.fullName || 'Professional'), subject: title, message: bodyText});
        emailResult = 'sent';
      } catch (e) {
        emailResult = 'failed';
      }
    }

    await writeAudit({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      action: `professional:${status}`,
      targetType: 'professional',
      targetId: uid,
      summary: `${String(record.fullName || uid)} marked ${status}${reason ? ` (${reason})` : ''}.`,
      reason,
      type: 'professional',
      meta: {flaggedAppointments, disabled, authUpdated, email: emailResult},
    });

    json(res, 200, {ok: true, uid, status, disabled, authUpdated, flaggedAppointments, email: emailResult});
  } catch (e) {
    fail(res, e);
  }
}
