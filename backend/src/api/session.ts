import { getSnapshotMeta, sessionRequestContext } from '../config';
import { createD1MerchantRepo } from '../repositories/merchant.repo';
import type { Env } from '../worker';
import type { SessionResponse } from './dto';
import { jsonError, jsonOk } from './errors';
import { enforceSessionCreateLimit } from './rate-limit';

const COOKIE_NAME = 'moni_sid';
const COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VITE_DEV_ORIGINS = new Set(['http://localhost:5173', 'http://127.0.0.1:5173']);
const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return null;
  const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  try {
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signSessionId(sessionId: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(sessionId));
  return `${sessionId}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifySignedValue(value: string, secret: string): Promise<string | null> {
  const dot = value.indexOf('.');
  if (dot <= 0 || dot !== value.lastIndexOf('.')) return null;
  const sessionId = value.slice(0, dot);
  const sigToken = value.slice(dot + 1);
  if (!UUID_RE.test(sessionId) || !sigToken) return null;
  const sigBytes = fromBase64Url(sigToken);
  if (!sigBytes) return null;
  const key = await importHmacKey(secret);
  const ok = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(sessionId));
  return ok ? sessionId : null;
}

function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    if (trimmed.slice(0, eq).trim() === name) {
      return trimmed.slice(eq + 1).trim();
    }
  }
  return null;
}

export function checkOriginForPost(request: Request, url: URL): boolean {
  const origin = request.headers.get('Origin');
  if (origin !== null) {
    return origin === url.origin || VITE_DEV_ORIGINS.has(origin);
  }
  return request.headers.get('Sec-Fetch-Site') === 'same-origin';
}

export type SessionAuthResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: 'missing' | 'invalid' | 'misconfigured' };

export async function authenticateSession(request: Request, env: Env): Promise<SessionAuthResult> {
  const raw = parseCookieValue(request.headers.get('Cookie'), COOKIE_NAME);
  if (!raw) return { ok: false, reason: 'missing' };
  const secret = env.SESSION_SECRET?.trim();
  if (!secret) return { ok: false, reason: 'misconfigured' };
  const verified = await verifySignedValue(raw, secret);
  if (!verified) return { ok: false, reason: 'invalid' };
  return { ok: true, sessionId: verified };
}

function buildSetCookieHeader(signedValue: string, url: URL): string {
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  const parts = [
    `${COOKIE_NAME}=${signedValue}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${COOKIE_MAX_AGE_SECONDS}`,
  ];
  if (!isLocal) parts.push('Secure');
  return parts.join('; ');
}

export async function handleCreateSession(
  request: Request,
  env: Env,
  url: URL,
  requestId: string,
): Promise<Response> {
  if (!checkOriginForPost(request, url)) {
    return jsonError(403, 'FORBIDDEN_ORIGIN', 'Nguồn yêu cầu không hợp lệ.', false, requestId);
  }
  const secret = env.SESSION_SECRET?.trim();
  if (!secret) {
    return jsonError(
      503,
      'UNAVAILABLE',
      'Hệ thống chưa cấu hình khóa phiên làm việc.',
      false,
      requestId,
    );
  }

  const existing = await authenticateSession(request, env);
  let sessionId: string;
  if (existing.ok) {
    sessionId = existing.sessionId;
  } else {
    const allowed = await enforceSessionCreateLimit(request, env);
    if (!allowed) {
      return jsonError(
        429,
        'RATE_LIMITED',
        'Bạn đã tạo quá nhiều phiên trong giờ qua. Vui lòng thử lại sau.',
        true,
        requestId,
      );
    }
    sessionId = crypto.randomUUID();
  }

  const ctx = sessionRequestContext(env, sessionId);
  const merchant = await createD1MerchantRepo(env.DB).getMerchant(ctx.merchantId);
  if (!merchant) {
    return jsonError(503, 'UNAVAILABLE', 'Không tìm thấy thông tin cửa hàng.', true, requestId);
  }

  const signed = await signSessionId(sessionId, secret);
  const payload: SessionResponse = {
    merchant: {
      displayName: merchant.displayName,
      category: merchant.category,
      openingHour: merchant.openingHour,
      closingHour: merchant.closingHour,
    },
    snapshot: getSnapshotMeta(),
    requestId,
  };

  return jsonOk(payload, 200, {
    'Set-Cookie': buildSetCookieHeader(signed, url),
  });
}
