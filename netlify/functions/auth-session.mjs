import { jsonResponse, methodNotAllowed } from './_http.mjs';
import { getCurrentUser, publicUser } from './_users.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'GET') return methodNotAllowed('GET');

  const user = await getCurrentUser(event);
  if (!user) return jsonResponse(401, { error: 'Sign in to continue.' });

  return jsonResponse(200, { user: publicUser(user) });
}
