import { clearSessionCookie } from './_session.mjs';
import { jsonResponse, methodNotAllowed, postFromSameOrigin } from './_http.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!postFromSameOrigin(event)) return jsonResponse(403, { error: 'Request origin was rejected.' });

  return jsonResponse(200, { success: true }, {
    'Set-Cookie': clearSessionCookie(event)
  });
}
