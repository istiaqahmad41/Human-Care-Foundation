import { getPool } from './_db.mjs';
import { jsonResponse, methodNotAllowed, postFromSameOrigin, readRequestBody } from './_http.mjs';
import { validateContactMessage } from './_validation.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!postFromSameOrigin(event)) return jsonResponse(403, { error: 'Request origin was rejected.' });

  const body = readRequestBody(event);
  if (typeof body?.company_website === 'string' && body.company_website.trim()) {
    return jsonResponse(400, { error: 'Unable to submit this message.' });
  }

  const message = validateContactMessage(body);
  if (!message) {
    return jsonResponse(400, { error: 'Check the name, email, topic, and message fields.' });
  }

  try {
    await getPool().execute(
      'INSERT INTO contact_messages (name, email, topic, message) VALUES (?, ?, ?, ?)',
      [message.name, message.email, message.topic, message.message]
    );
  } catch (error) {
    console.error('Contact message insert failed:', error.code || error.name);
    return jsonResponse(503, { error: 'We could not save your message. Please try again later.' });
  }

  return jsonResponse(201, { message: 'Thanks for your message. Our team will be in touch.' });
}
