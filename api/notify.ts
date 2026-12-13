import {fail, json, method, requireAdmin, requireUser, services} from './_lib/admin.js';
import {writeAudit} from './_lib/audit.js';
import {appError} from './_lib/errors.js';
import {sendEmail} from './_lib/providers.js';
import {getEmailConfig} from './_lib/settings.js';

const EVENTS = new Set([
  'professional-approved',
  'professional-rejected',
  'booking-confirmed',
  'booking-cancelled',
  'appointment-declined',
]);

const maskEmail = (email: string) => {
  const [name, domain] = String(email).split('@');
  return `${(name || '').slice(0, 2)}***@${domain || ''}`;
};

const isAdmin = (token: any) => token?.role === 'admin' || String(token?.email || '').toLowerCase() === String(process.env.ADMIN_EMAIL || '').toLowerCase();

async function consumeEmailLimit(cap: number) {
  const firestore = services().firestore;
  const id = `email_day_${new Date().toISOString().slice(0, 10)}`;
  const ref = firestore.doc(`rateLimits/${id}`);
  const now = Date.now();
  await firestore.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const data = (snap.data() || {}) as Record<string, any>;
    const count = Number(data.count || 0);
    if (count >= cap) throw appError('EMAIL_LIMIT', 'The daily email cap has been reached. Raise it in Setup if needed.', 429);
    tx.set(ref, {
      key: id,
      kind: 'email_day',
      count: count + 1,
      windowStart: data.windowStart || now,
      lastSentAt: now,
      expiresAt: now + 48 * 60 * 60 * 1000,
      createdAt: data.createdAt || now,
      updatedAt: now,
    }, {merge: true});
  });
}

function subjectFor(event: string) {
  const map: Record<string, string> = {
    'professional-approved': 'Your Homigo Care profile is approved',
    'professional-rejected': 'Your Homigo Care application needs attention',
    'booking-confirmed': 'Your Homigo Care appointment is confirmed',
    'booking-cancelled': 'Your Homigo Care appointment was cancelled',
    'appointment-declined': 'Your Homigo Care appointment was declined',
  };
  return map[event] || 'Homigo Care notification';
}

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const body = req.body || {};
    const event = String(body.event || '').trim();
    const firestore = services().firestore;
    const config = await getEmailConfig();

    if (event === 'test') {
      const actor = await requireAdmin(req);
      if (!config.enabled) throw appError('EMAIL_DISABLED', 'Enable EmailJS in Setup first.', 503);
      await consumeEmailLimit(config.dailyCap);
      const result = await sendEmail({
        to: body.to,
        toName: body.toName,
        subject: String(body.subject || 'Homigo Care test email').slice(0, 180),
        message: String(body.message || 'This is a test email from the Homigo Care admin panel.').slice(0, 4000),
      });
      await writeAudit({
        actorUid: actor.uid,
        actorEmail: actor.email || '',
        action: 'email:test',
        targetType: 'integration',
        targetId: 'emailjs',
        summary: `EmailJS test sent to ${maskEmail(String(body.to || ''))}.`,
        type: 'settings',
      });
      json(res, 200, {ok: true, test: true, sentTo: maskEmail(String(body.to || '')), message: result.message});
      return;
    }

    if (!EVENTS.has(event)) throw appError('EVENT_INVALID', 'Unknown notification event.', 400);
    const token = await requireUser(req);
    const admin = isAdmin(token);
    const refId = String(body.refId || body.professionalId || body.appointmentId || '').trim();
    if (!refId) throw appError('REF_REQUIRED', 'refId is required.', 400);
    if (!config.enabled) {
      json(res, 200, {ok: true, skipped: true, reason: 'Email notifications are disabled in Setup.'});
      return;
    }

    let recipient = '';
    let recipientName = '';
    let summary = '';
    let reason = '';

    if (event.startsWith('professional-')) {
      if (!admin && token.uid !== refId) throw appError('FORBIDDEN', 'You can only request your own notification.', 403);
      const snap = await firestore.doc(`professionals/${refId}`).get();
      if (!snap.exists) throw appError('RECORD_NOT_FOUND', 'Professional record not found.', 404);
      const data = snap.data() || {};
      recipient = String(data.email || '');
      recipientName = String(data.fullName || 'Professional');
      reason = String(data.rejectionReason || data.reason || body.reason || '');
      summary = event === 'professional-approved'
        ? `Your professional profile is approved. Patients can now find you on Homigo Care.`
        : `Your application needs attention.${reason ? ` Reason: ${reason}` : ''}`;
    } else {
      const snap = await firestore.doc(`appointments/${refId}`).get();
      if (!snap.exists) throw appError('RECORD_NOT_FOUND', 'Appointment not found.', 404);
      const data = snap.data() || {};
      const patientId = String(data.patientId || '');
      const professionalId = String(data.professionalId || '');
      if (!admin && token.uid !== patientId && token.uid !== professionalId) throw appError('FORBIDDEN', 'You are not a party to this appointment.', 403);
      const recipientRole = String(body.recipientRole || (token.uid === professionalId ? 'patient' : 'professional'));
      if (recipientRole === 'patient') {
        const patient = patientId ? await firestore.doc(`patients/${patientId}`).get() : null;
        recipient = String(patient?.data()?.email || '');
        recipientName = String(data.patientName || patient?.data()?.fullName || 'Patient');
      } else {
        const pro = professionalId ? await firestore.doc(`professionals/${professionalId}`).get() : null;
        recipient = String(pro?.data()?.email || '');
        recipientName = String(data.professionalName || pro?.data()?.fullName || 'Professional');
      }
      const when = `${data.date || ''} ${data.slotTime || ''}`.trim();
      summary = `${subjectFor(event)}: ${data.bookingId || refId}${when ? ` on ${when}` : ''}.`;
      reason = String(data.cancelReason || data.declineReason || body.reason || '');
      if (reason) summary += ` Reason: ${reason}`;
    }

    if (!recipient) {
      await writeAudit({
        actorUid: token.uid,
        actorEmail: token.email || '',
        action: `email:${event}:skipped`,
        targetType: event.startsWith('professional-') ? 'professional' : 'appointment',
        targetId: refId,
        summary: `Email skipped for ${event}; no recipient email on file.`,
        type: 'notification',
      });
      json(res, 200, {ok: true, skipped: true, reason: 'No recipient email is stored on this record.'});
      return;
    }

    await consumeEmailLimit(config.dailyCap);
    await sendEmail({to: recipient, toName: recipientName, subject: subjectFor(event), message: summary});
    await writeAudit({
      actorUid: token.uid,
      actorEmail: token.email || '',
      action: `email:${event}`,
      targetType: event.startsWith('professional-') ? 'professional' : 'appointment',
      targetId: refId,
      summary: `${subjectFor(event)} sent to ${maskEmail(recipient)}.`,
      type: 'notification',
    });
    json(res, 200, {ok: true, sentTo: maskEmail(recipient), event, message: 'Email accepted by EmailJS.'});
  } catch (e) {
    fail(res, e);
  }
}
