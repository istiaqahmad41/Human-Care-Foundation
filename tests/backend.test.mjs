import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionToken, sessionCookie, verifySessionToken } from '../netlify/functions/_session.mjs';
import { readRequestBody, postFromSameOrigin } from '../netlify/functions/_http.mjs';
import { validateContactMessage, validateRegistration } from '../netlify/functions/_validation.mjs';
import { handler as registerHandler } from '../netlify/functions/auth-register.mjs';
import { handler as loginHandler } from '../netlify/functions/auth-login.mjs';
import { handler as sessionHandler } from '../netlify/functions/auth-session.mjs';
import { handler as contactHandler } from '../netlify/functions/contact-create.mjs';
import { handler as adminMessagesHandler } from '../netlify/functions/admin-messages.mjs';

const secret = 'a-test-secret-that-is-long-enough-to-sign-cookies';

test('session tokens reject tampering and expired sessions', () => {
  const now = Date.UTC(2026, 11, 19);
  const token = createSessionToken('member@example.org', now, secret);

  assert.deepEqual(verifySessionToken(token, now, secret), { email: 'member@example.org' });
  assert.equal(verifySessionToken(`${token}x`, now, secret), null);
  assert.equal(verifySessionToken(token, now + 8 * 24 * 60 * 60 * 1000, secret), null);
});

test('production session cookies are secure and inaccessible to JavaScript', () => {
  const token = createSessionToken('member@example.org', Date.now(), secret);
  const cookie = sessionCookie(
    { headers: { 'x-forwarded-proto': 'https' } },
    token
  );

  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
});

test('contact submissions validate topics and bound user input', () => {
  const valid = {
    name: 'Community Member',
    email: 'member@example.org',
    topic: 'Our programs',
    message: 'Please tell me about your programs.'
  };

  assert.deepEqual(validateContactMessage(valid), valid);
  assert.equal(validateContactMessage({ ...valid, topic: 'Other topic' }), null);
  assert.equal(validateContactMessage({ ...valid, message: 'x'.repeat(10001) }), null);
});

test('registrations require long passwords and normalize email addresses', () => {
  const registration = validateRegistration({
    name: 'New Member',
    email: '  MEMBER@EXAMPLE.ORG ',
    password: 'a-long-password'
  });

  assert.deepEqual(registration, {
    name: 'New Member',
    email: 'member@example.org',
    password: 'a-long-password'
  });
  assert.equal(validateRegistration({
    name: 'New Member',
    email: 'member@example.org',
    password: 'short'
  }), null);
});

test('request parsing rejects malformed JSON and cross-origin credential posts', () => {
  assert.equal(readRequestBody({
    body: '{not json',
    headers: { 'content-type': 'application/json' }
  }), null);
  assert.equal(postFromSameOrigin({
    headers: { origin: 'https://attacker.example', host: 'foundation.netlify.app' }
  }), false);
});

test('public handlers reject invalid methods and form data before database access', async () => {
  const wrongMethod = await contactHandler({ httpMethod: 'GET', headers: {} });
  assert.equal(wrongMethod.statusCode, 405);

  const invalidMessage = await contactHandler({
    httpMethod: 'POST',
    headers: {
      origin: 'https://foundation.netlify.app',
      host: 'foundation.netlify.app',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ name: 'Member', email: 'invalid', topic: 'Other', message: '' })
  });
  assert.equal(invalidMessage.statusCode, 400);

  const invalidRegistration = await registerHandler({
    httpMethod: 'POST',
    headers: {
      origin: 'https://foundation.netlify.app',
      host: 'foundation.netlify.app',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ name: 'Member', email: 'member@example.org', password: 'short' })
  });
  assert.equal(invalidRegistration.statusCode, 400);

  const invalidLogin = await loginHandler({
    httpMethod: 'POST',
    headers: {
      origin: 'https://foundation.netlify.app',
      host: 'foundation.netlify.app',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ email: 'invalid', password: '' })
  });
  assert.equal(invalidLogin.statusCode, 400);
});

test('protected handlers require a signed-in user before querying private data', async () => {
  const event = { httpMethod: 'GET', headers: {} };
  assert.equal((await sessionHandler(event)).statusCode, 401);
  assert.equal((await adminMessagesHandler(event)).statusCode, 401);
});
