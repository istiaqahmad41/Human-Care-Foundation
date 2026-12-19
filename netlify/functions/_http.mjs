export function jsonResponse(statusCode, body, headers = {}) {
  return {
    statusCode,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    },
    body: JSON.stringify(body)
  };
}

export function readRequestBody(event) {
  if (!event.body) return {};

  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;
  const contentType = event.headers?.['content-type'] || '';

  if (contentType.includes('application/json')) {
    try {
      const body = JSON.parse(rawBody);
      return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
    } catch {
      return null;
    }
  }

  if (contentType.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(rawBody));
  }

  return null;
}

export function methodNotAllowed(allowed) {
  return jsonResponse(405, { error: 'Method not allowed.' }, { Allow: allowed });
}

export function postFromSameOrigin(event) {
  const origin = event.headers?.origin;
  if (!origin) return true;

  const host = event.headers?.['x-forwarded-host'] || event.headers?.host;
  if (!host) return false;

  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
