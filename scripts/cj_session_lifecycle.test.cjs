const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  classifyCjPage,
  resolveCjStateFile,
  saveCjStorageState
} = require('./cj_session_lifecycle.cjs');

test('classifies a CJ sign-in redirect as requiring reauthentication', () => {
  assert.equal(
    classifyCjPage('https://signin.cj.com/login', ''),
    'reauth_required'
  );
});

test('classifies an account verification challenge as requiring manual confirmation', () => {
  assert.equal(
    classifyCjPage('https://members.cj.com/member', 'Verify you are human to continue'),
    'manual_confirmation_required'
  );
});

test('does not classify a regular member page as an expired session', () => {
  assert.equal(
    classifyCjPage('https://members.cj.com/member/8102806/publisher/advertisers/findAdvertisers.cj', 'Advertisers'),
    'authenticated'
  );
});

test('prefers the requested artifacts_cj state file and retains the legacy fallback', () => {
  const rootDir = path.resolve('test-workspace');
  const cjPath = path.join(rootDir, 'artifacts_cj', 'cj_auth_state.json');
  const legacyPath = path.join(rootDir, 'artifacts_admitad', 'cj_auth_state.json');

  assert.equal(
    resolveCjStateFile({ rootDir, override: '', existsSync: (candidate) => candidate === cjPath }),
    cjPath
  );
  assert.equal(
    resolveCjStateFile({ rootDir, override: '', existsSync: () => false }),
    legacyPath
  );
});

test('allows an explicit state path override', () => {
  const override = path.resolve('custom-cj-state.json');
  assert.equal(resolveCjStateFile({ rootDir: process.cwd(), override }), override);
});

test('persists the complete browser storage state through the context API', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cj-session-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const statePath = path.join(directory, 'state.json');
  const expectedState = { cookies: [], origins: [{ origin: 'https://members.cj.com', localStorage: [] }] };

  await saveCjStorageState({
    async storageState(options) {
      assert.equal(options.path, statePath);
      fs.writeFileSync(options.path, JSON.stringify(expectedState));
    }
  }, statePath);

  assert.deepEqual(JSON.parse(fs.readFileSync(statePath, 'utf8')), expectedState);
});
