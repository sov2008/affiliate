import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

function sha256(v) {
  return crypto.createHash('sha256').update(v, 'utf8').digest();
}

test('timingSafeEqual compares fixed-length SHA-256 digests without length leak', () => {
  const token = 'super-secret-ops-token-24-chars-plus';
  assert.equal(crypto.timingSafeEqual(sha256(token), sha256(token)), true);
  assert.equal(crypto.timingSafeEqual(sha256('short'), sha256(token)), false);
});

test('Basic auth header decodes user:token correctly', () => {
  const encoded = Buffer.from('admin:my-secret-token-1234567890').toString('base64');
  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  const [user, pass] = decoded.split(':');
  assert.equal(user, 'admin');
  assert.equal(pass, 'my-secret-token-1234567890');
});

