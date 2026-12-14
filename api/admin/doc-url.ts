import {fail, json, method, requireAdmin} from '../_lib/admin.js';
import {appError} from '../_lib/errors.js';
import {cloudinaryPrivateDownloadUrl} from '../_lib/providers.js';
import {getCloudinaryConfig} from '../_lib/settings.js';

const q = (value: unknown) => String(Array.isArray(value) ? value[0] : value || '');

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['GET'])) return;
  try {
    await requireAdmin(req);
    const publicId = q(req.query?.publicId || req.query?.public_id).slice(0, 500);
    if (!publicId) throw appError('PUBLIC_ID_REQUIRED', 'publicId is required.', 400);
    const config = await getCloudinaryConfig();
    if (!config.cloudName || !config.apiKey || !config.apiSecret) {
      throw appError('CLOUDINARY_SIGNING_NOT_CONFIGURED', 'Add the Cloudinary API key and secret in Setup to open private documents.', 503);
    }
    const signed = cloudinaryPrivateDownloadUrl(publicId, {
      cloudName: config.cloudName,
      apiKey: config.apiKey,
      apiSecret: config.apiSecret,
      resourceType: q(req.query?.resourceType || req.query?.resource_type || 'image'),
      format: q(req.query?.format),
      deliveryType: q(req.query?.deliveryType || req.query?.type || 'upload') || 'upload',
    });
    json(res, 200, {ok: true, publicId, url: signed.url, expiresAt: signed.expiresAt});
  } catch (e) {
    fail(res, e);
  }
}
