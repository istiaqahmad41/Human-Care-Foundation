import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'hcf_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('AUTH_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

function sign(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSessionToken(email, now = Date.now(), secret = getSecret()) {
  const payload = Buffer.from(JSON.stringify({
    email,
    expiresAt: Math.floor(now / 1000) + SESSION_SECONDS
  })).toString('base64url');

  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(token, now = Date.now(), secret = getSecret()) {
  if (typeof token !== 'string') return null;

  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      typeof data.email !== 'string' ||
      typeof data.expiresAt !== 'number' ||
      data.expiresAt <= Math.floor(now / 1000)
    ) {
      return null;
    }
    return { email: data.email };
  } catch {
    return null;
  }
}

export function sessionEmail(event) {
  const cookies = event.headers?.cookie || '';
  const cookie = cookies.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));

  if (!cookie) return null;
  const token = cookie.slice(COOKIE_NAME.length + 1);
  return verifySessionToken(token)?.email || null;
}

function isSecure(event) {
  return process.env.URL?.startsWith('https://') ||
    event.headers?.['x-forwarded-proto'] === 'https';
}

export function sessionCookie(event, token) {
  const secure = isSecure(event) ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearSessionCookie(event) {
  const secure = isSecure(event) ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
