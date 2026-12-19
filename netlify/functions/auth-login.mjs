import bcrypt from 'bcryptjs';
import { createHash, timingSafeEqual } from 'node:crypto';
import { getPool } from './_db.mjs';
import { jsonResponse, methodNotAllowed, postFromSameOrigin, readRequestBody } from './_http.mjs';
import { clearLoginFailures, isLoginBlocked, recordFailedLogin } from './_login-limit.mjs';
import { createSessionToken, sessionCookie } from './_session.mjs';
import { findUserByEmail, publicUser } from './_users.mjs';
import { normalizeEmail } from './_validation.mjs';

function matchesLegacyMd5(password, passwordHash) {
  if (!/^[a-f\d]{32}$/i.test(passwordHash)) return false;
  const expected = Buffer.from(passwordHash, 'hex');
  const actual = createHash('md5').update(password).digest();
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function passwordMatches(password, passwordHash) {
  if (/^[a-f\d]{32}$/i.test(passwordHash)) {
    return matchesLegacyMd5(password, passwordHash);
  }
  return bcrypt.compare(password, passwordHash);
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!postFromSameOrigin(event)) return jsonResponse(403, { error: 'Request origin was rejected.' });

  const body = readRequestBody(event);
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password || Buffer.byteLength(password, 'utf8') > 1024) {
    return jsonResponse(400, { error: 'Enter your email address and password.' });
  }

  const attempt = await isLoginBlocked(email, event);
  if (attempt.blocked) {
    return jsonResponse(429, { error: 'Too many sign-in attempts. Try again in 15 minutes.' });
  }

  const user = await findUserByEmail(email);
  if (!user || !(await passwordMatches(password, user.password_hash))) {
    await recordFailedLogin(attempt.key);
    return jsonResponse(401, { error: 'Email or password is incorrect.' });
  }

  if (!/^[a-f\d]{32}$/i.test(user.password_hash) && Buffer.byteLength(password, 'utf8') > 72) {
    return jsonResponse(401, { error: 'Email or password is incorrect.' });
  }

  const token = createSessionToken(user.email);
  if (/^[a-f\d]{32}$/i.test(user.password_hash)) {
    const upgradedHash = await bcrypt.hash(password, 12);
    await getPool().execute(
      'UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?',
      [upgradedHash, user.id, user.password_hash]
    );
  }

  await clearLoginFailures(attempt.key);
  return jsonResponse(200, { user: publicUser(user) }, {
    'Set-Cookie': sessionCookie(event, token)
  });
}
