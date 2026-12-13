import {fail, json, method, requireAdmin} from '../_lib/admin.js';
import {writeAudit} from '../_lib/audit.js';
import {getAdminConfig, saveAdminConfig, type AdminConfigInput} from '../_lib/settings.js';

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['GET', 'POST'])) return;
  try {
    const actor = await requireAdmin(req);
    if (req.method === 'GET') {
      json(res, 200, await getAdminConfig());
      return;
    }
    const body = (req.body || {}) as AdminConfigInput;
    const saved = await saveAdminConfig(body, actor);
    const config = await getAdminConfig();
    await writeAudit({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      action: 'integration:update',
      targetType: 'integration',
      targetId: 'settings/integrations',
      summary: `Integration settings updated${saved.savedSecrets.length ? `; secrets saved: ${saved.savedSecrets.join(', ')}` : ''}${saved.removedSecrets.length ? `; secrets removed: ${saved.removedSecrets.join(', ')}` : ''}.`,
      type: 'settings',
    });
    json(res, 200, {...config, savedSecrets: saved.savedSecrets, removedSecrets: saved.removedSecrets});
  } catch (e) {
    fail(res, e);
  }
}
