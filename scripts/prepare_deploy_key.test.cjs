const assert = require('node:assert/strict');
const { test } = require('node:test');
const { normalizePrivateKey } = require('./prepare_deploy_key.cjs');

const privateKey = [
  '-----BEGIN OPENSSH PRIVATE KEY-----',
  'cHJpdmF0ZS1rZXktcGF5bG9hZA==',
  '-----END OPENSSH PRIVATE KEY-----'
].join('\n');

test('normalizes literal escaped newlines in an SSH private key secret', () => {
  assert.equal(normalizePrivateKey(privateKey.replace(/\n/g, '\\n')), `${privateKey}\n`);
});

test('preserves multiline private key contents and rejects non-key secrets', () => {
  assert.equal(normalizePrivateKey(Buffer.from(`${privateKey}\r\n`)), `${privateKey}\n`);
  assert.throws(() => normalizePrivateKey('not a private key'), /DO_SSH_KEY must contain/);
});
