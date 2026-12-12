import {adminConfigured, json, method} from './_lib/admin.js';
export default function handler(req: any, res: any) {
  if (!method(req, res, ['GET'])) return;
  json(res, 200, {ok: true, service: 'homigo-admin-api', phase: 3, time: new Date().toISOString(), firebaseAdminConfigured: adminConfigured(), environment: process.env.VERCEL_ENV || 'local'});
}
