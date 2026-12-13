import {clientIp, fail, json, requireAdmin} from '../_lib/admin.js';
import {sendOtp} from '../_lib/otp.js';
import {checkWhatsAppGateway} from '../_lib/providers.js';

export default async function handler(req: any, res: any) {
  try {
    if (req.method === 'GET') {
      await requireAdmin(req);
      const gateway = await checkWhatsAppGateway();
      json(res, 200, {ok: true, gateway});
      return;
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      json(res, 405, {ok: false, error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED'});
      return;
    }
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
