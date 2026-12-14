// Third-party adapters. All credentials come from the admin-managed config
// (Firestore) with Vercel env fallback. No credential is ever returned to the
// browser, logged, or bundled into the client.
import {createHash, randomBytes} from 'node:crypto';
import {AppError, appError} from './errors.js';
import {getCloudinaryConfig, getEmailConfig, getWhatsAppConfig} from './settings.js';

export type NormalizedPhone = {e164: string; digits: string; masked: string};

export function normalizePhone(input: unknown): NormalizedPhone {
  let digits = String(input ?? '').replace(/\D/g, '');
  if (digits.startsWith('0092')) digits = digits.slice(2);
  let local = '';
  if (digits.startsWith('92')) local = digits.slice(2);
  else if (digits.startsWith('0')) local = digits.slice(1);
  else local = digits;
  if (local.length !== 10 || !/^3\d{9}$/.test(local)) {
    throw appError('PHONE_INVALID', 'Enter a Pakistani mobile number like 03XX-XXXXXXX.', 400);
  }
  return {
    e164: `+92${local}`,
    digits: `92${local}`,
    masked: `+92 3${'•'.repeat(6)}${local.slice(-3)}`,
  };
}

function safeUrl(baseUrl: string, path: string) {
  let url: URL;
  try {
    url = new URL(path.startsWith('/') ? path : `/${path}`, baseUrl);
  } catch {
    throw appError('PROVIDER_URL_INVALID', 'The provider base URL is not valid.', 400);
  }
  if (url.protocol !== 'https:') throw appError('PROVIDER_URL_INSECURE', 'The provider URL must use HTTPS.', 400);
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host === '::1' || host.endsWith('.local') || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
    throw appError('PROVIDER_URL_BLOCKED', 'The provider URL must be a public HTTPS endpoint.', 400);
  }
  return url.toString();
}

type ProviderResult = {ok: boolean; status: number; data: any; text: string};

async function postJson(url: string, body: unknown, headers: Record<string, string>, timeoutMs = 15000): Promise<ProviderResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', ...headers},
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    return {ok: response.ok, status: response.status, data, text};
  } catch (e) {
    const message = e instanceof Error && e.name === 'AbortError' ? 'The provider did not respond in time.' : 'The provider could not be reached.';
    throw appError('PROVIDER_UNREACHABLE', message, 502);
  } finally {
    clearTimeout(timer);
  }
}

function providerMessage(result: ProviderResult) {
  const data = result.data;
  const raw = data && typeof data === 'object'
    ? (data.message || data.detail || data.error || data.reason || data.statusMessage)
    : '';
  return String(raw || result.text || `Provider responded with HTTP ${result.status}.`).replace(/\s+/g, ' ').slice(0, 300);
}

function requestId(result: ProviderResult) {
  const data = result.data;
  if (!data || typeof data !== 'object') return '';
  return String(data.requestId || data.request_id || data.sessionId || data.session_id || data.id || data.data?.requestId || data.data?.id || '');
}

function providerSaysOk(result: ProviderResult) {
  if (!result.ok) return false;
  const data = result.data;
  if (data && typeof data === 'object') {
    for (const key of ['success', 'ok', 'valid', 'verified']) {
      if (typeof data[key] === 'boolean' && data[key] === false) return false;
    }
    const status = String(data.status || data.state || '').toLowerCase();
    if (['error', 'failed', 'failure', 'invalid'].includes(status)) return false;
  }
  const message = providerMessage(result).toLowerCase();
  if (/invalid|expired|incorrect|wrong|not verified|not valid|failed|failure/.test(message)) return false;
  return true;
}

export async function sendWhatsAppOtp(phone: NormalizedPhone) {
  const config = await getWhatsAppConfig();
  if (!config.enabled) throw appError('OTP_DISABLED', 'WhatsApp OTP is disabled in the admin setup.', 503);
  if (!config.baseUrl || !config.apiKey) throw appError('OTP_NOT_CONFIGURED', 'Add the WhatsApp gateway API key in Setup before sending OTP.', 503);
  if (!/^[a-z0-9-]+$/i.test(config.authHeader)) throw appError('WHATSAPP_HEADER_INVALID', 'The WhatsApp auth header name is invalid.', 400);
  const url = safeUrl(config.baseUrl, config.sendPath || '/api/v1/send-otp');
  const result = await postJson(url, {number: phone.digits}, {[config.authHeader]: config.apiKey});
  if (!providerSaysOk(result)) {
    throw appError('WHATSAPP_SEND_FAILED', providerMessage(result) || 'The WhatsApp gateway rejected the OTP request.', 502, {providerStatus: result.status});
  }
  return {requestId: requestId(result), message: 'OTP sent on WhatsApp.'};
}

export async function verifyWhatsAppOtp(phone: NormalizedPhone, otp: string) {
  const config = await getWhatsAppConfig();
  if (!config.enabled) throw appError('OTP_DISABLED', 'WhatsApp OTP is disabled in the admin setup.', 503);
  if (!config.baseUrl || !config.apiKey) throw appError('OTP_NOT_CONFIGURED', 'Add the WhatsApp gateway API key in Setup before verifying OTP.', 503);
  if (!/^[a-z0-9-]+$/i.test(config.authHeader)) throw appError('WHATSAPP_HEADER_INVALID', 'The WhatsApp auth header name is invalid.', 400);
  const url = safeUrl(config.baseUrl, config.verifyPath || '/api/v1/verify-otp');
  const result = await postJson(url, {number: phone.digits, otp}, {[config.authHeader]: config.apiKey});
  return {ok: providerSaysOk(result), message: providerMessage(result)};
}

export async function sendWhatsAppText(phone: NormalizedPhone, text: string) {
  const config = await getWhatsAppConfig();
  if (!config.enabled || !config.messagePath) throw appError('WHATSAPP_MESSAGE_NOT_CONFIGURED', 'The WhatsApp message endpoint is not configured.', 503);
  if (!config.baseUrl || !config.apiKey) throw appError('OTP_NOT_CONFIGURED', 'The WhatsApp gateway API key is missing.', 503);
  const url = safeUrl(config.baseUrl, config.messagePath);
  const result = await postJson(url, {number: phone.digits, message: text}, {[config.authHeader]: config.apiKey});
  return {ok: providerSaysOk(result), message: providerMessage(result)};
}

export async function checkWhatsAppGateway() {
  const config = await getWhatsAppConfig();
  if (!config.baseUrl) throw appError('WHATSAPP_URL_MISSING', 'Add the WhatsApp gateway base URL in Setup.', 503);
  if (!config.apiKey) throw appError('OTP_NOT_CONFIGURED', 'Add the WhatsApp gateway API key in Setup before checking the gateway.', 503);
  if (!/^[a-z0-9-]+$/i.test(config.authHeader)) throw appError('WHATSAPP_HEADER_INVALID', 'The WhatsApp auth header name is invalid.', 400);
  const url = safeUrl(config.baseUrl, '/api/v1/status');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {headers: {[config.authHeader]: config.apiKey}, signal: controller.signal});
    const text = await response.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!response.ok) {
      throw appError('WHATSAPP_STATUS_FAILED', String(data?.error || `Gateway responded with HTTP ${response.status}.`).slice(0, 300), 502);
    }
    const bots = Array.isArray(data?.bots) ? data.bots : [];
    return {
      ready: Boolean(data?.ready),
      name: String(data?.name || 'WhatsApp OTP gateway'),
      version: String(data?.version || ''),
      bots: bots.slice(0, 10).map((bot: any) => ({id: String(bot?.id || ''), label: String(bot?.label || ''), ready: Boolean(bot?.ready), status: String(bot?.status || '')})),
    };
  } catch (e) {
    if (e instanceof AppError) throw e;
    const message = e instanceof Error && e.name === 'AbortError' ? 'The WhatsApp gateway did not respond in time.' : 'The WhatsApp gateway could not be reached.';
    throw appError('PROVIDER_UNREACHABLE', message, 502);
  } finally {
    clearTimeout(timer);
  }
}

export type EmailInput = {
  to: string;
  toName?: string;
  subject: string;
  message: string;
  templateParams?: Record<string, unknown>;
};

export async function sendEmail(input: EmailInput) {
  const config = await getEmailConfig();
  if (!config.enabled) throw appError('EMAIL_DISABLED', 'Email notifications are disabled in the admin setup.', 503);
  if (!config.serviceId || !config.templateId || !config.publicKey) {
    throw appError('EMAIL_NOT_CONFIGURED', 'Add the EmailJS service ID, template ID and public key in Setup.', 503);
  }
  const to = String(input.to || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw appError('EMAIL_INVALID', 'Enter a valid recipient email address.', 400);
  const body: Record<string, unknown> = {
    service_id: config.serviceId,
    template_id: config.templateId,
    user_id: config.publicKey,
    template_params: {
      to_email: to,
      to_name: input.toName || to,
      subject: input.subject,
      message: input.message,
      reply_to: process.env.ADMIN_EMAIL || '',
      ...(input.templateParams || {}),
    },
  };
  if (config.privateKey) body.accessToken = config.privateKey;
  const result = await postJson('https://api.emailjs.com/api/v1.0/email/send', body, {}, 15000);
  const text = String(result.text || '').trim();
  const ok = result.ok && (!text || /^ok$/i.test(text) || /^ok\b/i.test(text));
  if (!ok) {
    throw appError('EMAIL_SEND_FAILED', text.slice(0, 300) || `EmailJS responded with HTTP ${result.status}.`, 502, {providerStatus: result.status});
  }
  return {ok: true, message: 'Test email accepted by EmailJS.'};
}

export function cloudinarySignature(params: Record<string, string | number>, apiSecret: string) {
  const toSign = Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== '')
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

export function cloudinarySignedUpload(params: Record<string, string | number>, apiSecret: string) {
  return cloudinarySignature(params, apiSecret);
}

export function cloudinaryPrivateDownloadUrl(publicId: string, opts: {resourceType?: string; format?: string; deliveryType?: string; cloudName: string; apiKey: string; apiSecret: string}) {
  const resourceType = ['image', 'video', 'raw'].includes(String(opts.resourceType)) ? String(opts.resourceType) : 'image';
  const deliveryType = ['upload', 'authenticated', 'private'].includes(String(opts.deliveryType)) ? String(opts.deliveryType) : 'upload';
  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = {public_id: publicId, timestamp};
  if (deliveryType !== 'upload') params.type = deliveryType;
  if (opts.format) params.format = opts.format;
  const signature = cloudinarySignature(params, opts.apiSecret);
  const query = new URLSearchParams({public_id: publicId, timestamp: String(timestamp), signature, api_key: opts.apiKey});
  if (opts.format) query.set('format', opts.format);
  if (deliveryType !== 'upload') query.set('type', deliveryType);
  return {
    url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(opts.cloudName)}/${resourceType}/download?${query.toString()}`,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
}

export async function cloudinaryStatus() {
  const config = await getCloudinaryConfig();
  return config;
}

export function randomToken(bytes = 16) {
  return randomBytes(bytes).toString('hex');
}

export {AppError, appError};
