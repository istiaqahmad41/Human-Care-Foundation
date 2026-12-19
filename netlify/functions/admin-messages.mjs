import { getPool } from './_db.mjs';
import { jsonResponse, methodNotAllowed } from './_http.mjs';
import { getCurrentUser } from './_users.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'GET') return methodNotAllowed('GET');

  const user = await getCurrentUser(event);
  if (!user) return jsonResponse(401, { error: 'Sign in to continue.' });
  if (user.role !== 'admin') return jsonResponse(403, { error: 'Administrator access is required.' });

  const [messages] = await getPool().execute(
    `SELECT id, name, email, topic, message, created_at
     FROM contact_messages
     ORDER BY created_at DESC
     LIMIT 100`
  );

  return jsonResponse(200, { messages });
}
