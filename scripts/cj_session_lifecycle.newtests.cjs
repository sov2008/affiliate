const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const lifecycle = require('./cj_session_lifecycle.cjs');
const keepAlivePromise = import('../artifacts_cj/keep_alive.js');
const updateSessionPromise = import('./update_cj_session.js');

test('update_cj_session.js passes node --check', () => {
  execFileSync(process.execPath, ['--check', path.join('scripts', 'update_cj_session.js')], { cwd: projectRoot });
});

test('keep_alive.js passes node --check', () => {
  execFileSync(process.execPath, ['--check', path.join('artifacts_cj', 'keep_alive.js')], { cwd: projectRoot });
});

test('keep_alive reports a missing state file without launching a browser', async () => {
  const keepAlive = await keepAlivePromise;
  let launchCalled = false;
  const result = await keepAlive.validateAndRefreshSession({
    stateFile: path.join(os.tmpdir(), `missing-cj-state-${Date.now()}.json`),
    launch: async () => {
      launchCalled = true;
      throw new Error('browser must not launch');
    },
    notify: async () => true
  });

  assert.deepEqual(result.reason, 'state_missing');
  assert.equal(result.ok, false);
  assert.equal(launchCalled, false);
});

test('keep_alive refreshes storage state for an authenticated page', async () => {
  const keepAlive = await keepAlivePromise;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cj-keep-alive-'));
  const stateFile = path.join(directory, 'cj_auth_state.json');
  fs.writeFileSync(stateFile, JSON.stringify({ cookies: [], origins: [] }));

  let stateSavePath;
  let browserClosed = false;
  let contextClosed = false;
  const context = {
    async newPage() {
      return {
        url: () => 'https://members.cj.com/member/publisher/8102806/advertiserSearch.cj',
        async goto() {},
        async evaluate() { return 'Advertisers'; }
      };
    },
    async storageState(options) {
      stateSavePath = options.path;
    },
    async close() {
      contextClosed = true;
    }
  };
  const browser = {
    async newContext() { return context; },
    async close() { browserClosed = true; }
  };

  try {
    const result = await keepAlive.validateAndRefreshSession({
      stateFile,
      launch: async () => browser,
      notify: async () => {
        throw new Error('notify must not run for an authenticated page');
      }
    });

    assert.equal(result.ok, true);
    assert.equal(stateSavePath, stateFile);
    assert.equal(contextClosed, true);
    assert.equal(browserClosed, true);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('keep_alive notifies and does not save state after a sign-in redirect', async () => {
  const keepAlive = await keepAlivePromise;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cj-keep-alive-'));
  const stateFile = path.join(directory, 'cj_auth_state.json');
  fs.writeFileSync(stateFile, JSON.stringify({ cookies: [], origins: [] }));
  let notified = false;
  let saved = false;

  const context = {
    async newPage() {
      return {
        url: () => 'https://signin.cj.com/login',
        async goto() {},
        async evaluate() { return 'Sign in to your account'; }
      };
    },
    async storageState() { saved = true; },
    async close() {}
  };
  const browser = {
    async newContext() { return context; },
    async close() {}
  };

  try {
    const result = await keepAlive.validateAndRefreshSession({
      stateFile,
      launch: async () => browser,
      notify: async () => { notified = true; }
    });

    assert.equal(result.ok, false);
    assert.equal(result.reason, 'reauth_required');
    assert.equal(notified, true);
    assert.equal(saved, false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('session utility exports remain compatible', async () => {
  assert.equal(lifecycle.classifyCjPage('https://signin.cj.com/login'), 'reauth_required');
  assert.equal(lifecycle.classifyCjPage('https://members.cj.com/member', 'Verify you are human'), 'manual_confirmation_required');
  assert.equal(lifecycle.classifyCjPage('https://members.cj.com/member', 'Advertisers'), 'authenticated');
});

test('update script helpers resolve default state path and validate dashboard URLs', async () => {
  const updateSession = await updateSessionPromise;
  assert.equal(
    updateSession.getStateFilePath({}).endsWith(path.join('artifacts_cj', 'cj_auth_state.json')),
    true
  );
  assert.equal(updateSession.isAuthenticatedUrl('https://members.cj.com/member/dashboard'), true);
  assert.equal(updateSession.isAuthenticatedUrl('https://signin.cj.com/login'), false);
});

test('update script does not save a state file for a sign-in redirect', async () => {
  const updateSession = await updateSessionPromise;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cj-login-test-'));
  let storageStateSaved = false;
  let closed = false;
  const mockPage = {
    url: () => 'https://signin.cj.com/login',
    async goto() {},
    async waitForURL() {},
    async evaluate() { return 'Sign in to your account'; },
    async screenshot() {}
  };
  const mockContext = {
    async newPage() { return mockPage; },
    async storageState() { storageStateSaved = true; },
    async close() { closed = true; }
  };
  const mockBrowser = {
    async newContext() { return mockContext; },
    async close() {}
  };

  try {
    const result = await updateSession.runLogin({
      env: { CJ_AUTH_STATE_FILE: path.join(directory, 'state.json') },
      launch: async () => mockBrowser
    });
    assert.equal(result.ok, false);
    assert.equal(storageStateSaved, false);
    assert.equal(closed, true);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
