import {fail, json, method, requireAdminOrSecret} from './_lib/admin.js';
import {runProvisioning} from './_lib/provision.js';

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const actor = await requireAdminOrSecret(req);
    const result = await runProvisioning({uid: actor.uid, email: actor.email});
    json(res, result.ok ? 200 : 207, result);
  } catch (e) {
    fail(res, e);
  }
}
