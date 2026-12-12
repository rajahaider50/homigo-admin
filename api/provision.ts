import {fail, json, method, requireAdminOrSecret} from './_lib/admin.js';
import {runProvisioning} from './_lib/provision.js';

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const actor = await requireAdminOrSecret(req);
    const mode = req.body?.mode === 'reset-demo' ? 'reset-demo' : 'initialize';
    if (mode === 'reset-demo' && String(req.body?.confirm || '').trim().toUpperCase() !== 'RESET DEMO') {
      throw Object.assign(new Error('Type "RESET DEMO" to confirm the legacy demo cleanup.'), {status: 400});
    }
    const result = await runProvisioning({uid: actor.uid, email: actor.email}, mode);
    json(res, result.ok ? 200 : 207, result);
  } catch (e) {
    fail(res, e);
  }
}
