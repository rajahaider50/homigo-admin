import {fail, json, method, requireUser} from '../_lib/admin.js';
import {appError} from '../_lib/errors.js';
import {cloudinarySignedUpload, randomToken} from '../_lib/providers.js';
import {getCloudinaryConfig} from '../_lib/settings.js';

const MAX = {photo: 500 * 1024, doc: 2 * 1024 * 1024, media: 25 * 1024 * 1024};
const IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DOC = new Set(['image/jpeg', 'image/png', 'application/pdf']);

const isAdmin = (token: any) => token?.role === 'admin' || String(token?.email || '').toLowerCase() === String(process.env.ADMIN_EMAIL || '').toLowerCase();
const clean = (v: unknown, max = 100) => String(v || '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, max);

export default async function handler(req: any, res: any) {
  if (!method(req, res, ['POST'])) return;
  try {
    const token = await requireUser(req);
    const body = req.body || {};
    const purpose = String(body.purpose || 'admin');
    const contentType = String(body.contentType || '').toLowerCase();
    const size = Math.max(0, Number(body.size) || 0);
    const uid = String(token.uid || '');
    const admin = isAdmin(token);

    let folder = '';
    let max = MAX.media;
    let deliveryType = 'upload';
    let publicPrefix = 'media';
    if (purpose === 'professional-photo') {
      if (!admin && token.role !== 'professional') throw appError('ROLE_REQUIRED', 'Professional access is required.', 403);
      folder = `homigo/professionals/${uid}/photo`;
      max = MAX.photo;
      publicPrefix = 'photo';
      if (contentType && !IMAGE.has(contentType)) throw appError('FILE_TYPE_INVALID', 'Use a JPEG, PNG or WebP photo.', 400);
    } else if (purpose === 'patient-avatar') {
      if (!admin && token.role !== 'patient') throw appError('ROLE_REQUIRED', 'Patient access is required.', 403);
      folder = `homigo/patients/${uid}/avatar`;
      max = MAX.photo;
      publicPrefix = 'avatar';
      if (contentType && !IMAGE.has(contentType)) throw appError('FILE_TYPE_INVALID', 'Use a JPEG, PNG or WebP photo.', 400);
    } else if (purpose === 'professional-doc') {
      if (!admin && token.role !== 'professional') throw appError('ROLE_REQUIRED', 'Professional access is required.', 403);
      const docType = clean(body.docType || 'document', 30) || 'document';
      folder = `homigo/docs/${uid}/${docType}`;
      max = MAX.doc;
      deliveryType = 'authenticated';
      publicPrefix = `doc-${docType}`;
      if (contentType && !DOC.has(contentType)) throw appError('FILE_TYPE_INVALID', 'Documents must be JPEG, PNG or PDF.', 400);
    } else if (purpose === 'media' || purpose === 'admin') {
      if (!admin) throw appError('ADMIN_REQUIRED', 'Admin access is required for the media library.', 403);
      folder = 'homigo/ui';
      max = MAX.media;
      publicPrefix = 'media';
    } else {
      throw appError('PURPOSE_INVALID', 'Unknown upload purpose.', 400);
    }

    if (size > max) throw appError('FILE_TOO_LARGE', `The file is too large. Maximum ${Math.round(max / 1024)} KB.`, 413);

    const config = await getCloudinaryConfig();
    if (!config.enabled || !config.cloudName) throw appError('CLOUDINARY_NOT_CONFIGURED', 'Add the Cloudinary cloud name in Setup first.', 503);
    const publicId = `${publicPrefix}-${Date.now().toString(36)}-${randomToken(4)}`;
    const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/auto/upload`;

    if (config.apiKey && config.apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const params: Record<string, string | number> = {timestamp, folder, public_id: publicId};
      if (deliveryType === 'authenticated') params.type = 'authenticated';
      const signature = cloudinarySignedUpload(params, config.apiSecret);
      json(res, 200, {
        ok: true,
        signed: true,
        cloudName: config.cloudName,
        apiKey: config.apiKey,
        uploadUrl,
        folder,
        publicId,
        deliveryType,
        resourceType: 'auto',
        upload: {...params, api_key: config.apiKey, signature},
      });
      return;
    }

    if (config.uploadPreset) {
      json(res, 200, {
        ok: true,
        signed: false,
        cloudName: config.cloudName,
        uploadUrl,
        folder,
        publicId,
        deliveryType,
        resourceType: 'auto',
        upload: {upload_preset: config.uploadPreset, folder, public_id: publicId, ...(deliveryType === 'authenticated' ? {type: 'authenticated'} : {})},
        warning: 'This cloud is using an unsigned preset. Add an API key and secret in Setup to enable signed uploads.',
      });
      return;
    }

    throw appError('CLOUDINARY_NOT_CONFIGURED', 'Add a Cloudinary API key and secret, or an upload preset, in Setup.', 503);
  } catch (e) {
    fail(res, e);
  }
}
