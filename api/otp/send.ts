import {clientIp, fail, json, method, requireAdmin} from '../_lib/admin.js';
import {sendOtp} from '../_lib/otp.js';

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const body = req.body || {};
    const test = body.test === true;
    const actor = test ? await requireAdmin(req) : null;
    const result = await sendOtp({
      phone: body.phone,
      role: String(body.role || '').toLowerCase(),
      ip: clientIp(req),
      test,
      actor,
    });
    json(res, 200, result);
  } catch (e) {
    fail(res, e);
  }
}
