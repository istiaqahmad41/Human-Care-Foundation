export function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function textLength(value) {
  return [...value].length;
}

export function validateContactMessage(data) {
  if (!data || typeof data !== 'object') return null;

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = normalizeEmail(data.email);
  const topic = typeof data.topic === 'string' ? data.topic : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  const topics = ['Our programs', 'Volunteering', 'Partnerships', 'Something else'];

  if (
    !name ||
    textLength(name) > 120 ||
    !email ||
    !topics.includes(topic) ||
    !message ||
    textLength(message) > 10000
  ) {
    return null;
  }

  return { name, email, topic, message };
}

export function validateRegistration(data) {
  if (!data || typeof data !== 'object') return null;

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = normalizeEmail(data.email);
  const password = typeof data.password === 'string' ? data.password : '';

  if (
    !name ||
    textLength(name) > 120 ||
    !email ||
    textLength(password) < 12 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return null;
  }

  return { name, email, password };
}
