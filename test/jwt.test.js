const { test } = require('node:test');
const assert = require('node:assert');
const { signToken, verifyToken } = require('../jwt');

const secret = 'test-secret';
const now = 1_000_000;
const payload = { login: 'user', iat: now, exp: now + 900 };

test('valid token returns the payload', () => {
  const token = signToken(payload, secret);
  const result = verifyToken(token, secret, now + 10);

  assert.strictEqual(result.login, 'user');
  assert.strictEqual(result.exp, now + 900);
});

test('expired token throws', () => {
  const token = signToken(payload, secret);

  assert.throws(() => verifyToken(token, secret, now + 901));
});

test('token with wrong secret throws', () => {
  const token = signToken(payload, secret);

  assert.throws(() => verifyToken(token, 'other-secret', now + 10));
});

test('malformed token throws', () => {
  assert.throws(() => verifyToken('not-a-jwt', secret, now));
});

test('tampered token throws', () => {
  const token = signToken(payload, secret);
  const [header, body, signature] = token.split('.');
  const fakeBody = Buffer.from(JSON.stringify({ ...payload, login: 'admin' })).toString('base64url');

  assert.throws(() => verifyToken(`${header}.${fakeBody}.${signature}`, secret, now + 10));
});