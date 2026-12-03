import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyCsrfOrigin } from './session';
import { createUnsubscribeToken } from './unsubscribeToken';

test('CSRF origin validation compares normalized origins exactly', () => {
  assert.equal(verifyCsrfOrigin(new Request('https://promoradar.store/api', {
    headers: { origin: 'https://promoradar.store' }
  })), true);
  assert.equal(verifyCsrfOrigin(new Request('https://promoradar.store/api', {
    headers: { origin: 'https://promoradar.store.attacker.invalid' }
  })), false);
  assert.equal(verifyCsrfOrigin(new Request('https://promoradar.store/api', {
    headers: { referer: 'https://promoradar.store.attacker.invalid/page' }
  })), false);
});

test('production unsubscribe tokens require an environment secret', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalSessionSecret = process.env.SESSION_SECRET;
  const originalResendKey = process.env.RESEND_API_KEY;
  process.env.NODE_ENV = 'production';
  delete process.env.SESSION_SECRET;
  delete process.env.RESEND_API_KEY;

  try {
    assert.throws(() => createUnsubscribeToken('user-123'), /SESSION_SECRET or RESEND_API_KEY/);
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalSessionSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSessionSecret;
    if (originalResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalResendKey;
  }
});
