import { createHmac } from 'node:crypto';
import { getPool } from './_db.mjs';

function getAttemptKey(email, event) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('AUTH_SECRET must contain at least 32 bytes.');
  }

  const clientIp = event.headers?.['x-nf-client-connection-ip'] || 'unknown';
  return createHmac('sha256', secret).update(`${email}|${clientIp}`).digest('hex');
}

export async function isLoginBlocked(email, event) {
  const key = getAttemptKey(email, event);
  const [rows] = await getPool().execute(
    'SELECT locked_until FROM auth_login_attempts WHERE attempt_key = ? LIMIT 1',
    [key]
  );
  return { key, blocked: Boolean(rows[0]?.locked_until && new Date(rows[0].locked_until) > new Date()) };
}

export async function recordFailedLogin(key) {
  const pool = getPool();
  await pool.execute(
    `INSERT INTO auth_login_attempts (attempt_key, failure_count, window_started_at, locked_until)
     VALUES (?, 1, UTC_TIMESTAMP(), NULL)
     ON DUPLICATE KEY UPDATE
       failure_count = IF(window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), 1, failure_count + 1),
       locked_until = IF(
         window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE),
         NULL,
         IF(failure_count >= 5, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), locked_until)
       ),
       window_started_at = IF(
         window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE),
         UTC_TIMESTAMP(),
         window_started_at
       )`,
    [key]
  );
}

export async function clearLoginFailures(key) {
  await getPool().execute('DELETE FROM auth_login_attempts WHERE attempt_key = ?', [key]);
}
