import bcrypt from 'bcryptjs';
import { getPool } from './_db.mjs';
import { jsonResponse, methodNotAllowed, postFromSameOrigin, readRequestBody } from './_http.mjs';
import { createSessionToken, sessionCookie } from './_session.mjs';
import { publicUser } from './_users.mjs';
import { validateRegistration } from './_validation.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!postFromSameOrigin(event)) return jsonResponse(403, { error: 'Request origin was rejected.' });

  const body = readRequestBody(event);
  const registration = validateRegistration(body);
  if (!registration || body.confirmPassword !== registration.password) {
    return jsonResponse(400, {
      error: 'Enter a valid name and email, use a password of 12–72 bytes, and make both passwords match.'
    });
  }

  const token = createSessionToken(registration.email);
  const passwordHash = await bcrypt.hash(registration.password, 12);
  let result;
  try {
    [result] = await getPool().execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [registration.name, registration.email, passwordHash, 'member']
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return jsonResponse(409, { error: 'An account already exists for that email address.' });
    }
    throw error;
  }

  const user = {
    id: result.insertId,
    name: registration.name,
    email: registration.email,
    role: 'member'
  };
  return jsonResponse(201, { user: publicUser(user) }, {
    'Set-Cookie': sessionCookie(event, token)
  });
}
