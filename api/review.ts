import {FieldValue} from 'firebase-admin/firestore';
import {fail, json, method, requireAdmin, services} from './_lib/admin.js';
export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const actor = await requireAdmin(req); const {appointmentId, stars, comment = ''} = req.body || {}; const rating = Number(stars);
    if (!appointmentId || !Number.isInteger(rating) || rating < 1 || rating > 5) throw Object.assign(new Error('appointmentId and stars from 1 to 5 are required.'), {status: 400});
    const {firestore} = services(); const appointment = await firestore.collection('appointments').doc(appointmentId).get(); if (!appointment.exists) throw Object.assign(new Error('Appointment not found.'), {status: 404});
    const data = appointment.data() || {}; if (data.status !== 'COMPLETED') throw Object.assign(new Error('Only completed appointments can receive a review.'), {status: 409});
    const reviewRef = firestore.collection('reviews').doc(appointmentId); const proRef = firestore.collection('professionals').doc(String(data.professionalId));
    await firestore.runTransaction(async tx => {
      const old = await tx.get(reviewRef); if (old.exists) throw Object.assign(new Error('This appointment already has a review.'), {status: 409});
      const pro = await tx.get(proRef); if (!pro.exists) throw Object.assign(new Error('Professional not found.'), {status: 404}); const p = pro.data() || {}; const count = Number(p.totalRatings || 0); const average = Number(p.avgRating || 0);
      tx.set(reviewRef, {appointmentId, professionalId: data.professionalId, patientId: data.patientId, stars: rating, comment: String(comment).slice(0, 1000), createdAt: FieldValue.serverTimestamp(), createdBy: actor.uid});
      tx.update(proRef, {avgRating: (average * count + rating) / (count + 1), totalRatings: count + 1, updatedAt: FieldValue.serverTimestamp()});
    });
    json(res, 201, {ok: true, appointmentId, stars: rating});
  } catch (e) { fail(res, e); }
}
