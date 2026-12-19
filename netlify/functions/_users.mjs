import { getPool } from './_db.mjs';
import { sessionEmail } from './_session.mjs';

export async function findUserByEmail(email) {
  const [rows] = await getPool().execute(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

export async function getCurrentUser(event) {
  const email = sessionEmail(event);
  if (!email) return null;

  const [rows] = await getPool().execute(
    'SELECT id, name, email, role FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
