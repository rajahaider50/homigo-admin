import {fail, json, method, requireAdmin} from '../_lib/admin.js';
import {verifyOtp} from '../_lib/otp.js';

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const body = req.body || {};
    const test = body.test === true;
    const actor = test ? await requireAdmin(req) : null;
    const result = await verifyOtp({
      phone: body.phone,
      otp: body.otp,
      role: String(body.role || '').toLowerCase(),
      test,
      actor,
    });
    json(res, 200, result);
  } catch (e) {
    fail(res, e);
  }
}
