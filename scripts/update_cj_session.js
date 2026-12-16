import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, firefox } = require('playwright');
const dotenv = require('dotenv');
const { Client } = require('ssh2');
const { classifyCjPage } = require('./cj_session_lifecycle.cjs');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ARTIFACTS_DIR = path.join(PROJECT_ROOT, 'artifacts_cj');

function loadEnvironment() {
  dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });
  dotenv.config({ path: path.join(PROJECT_ROOT, 'core', '.env') });
}

function getStateFilePath(env = process.env) {
  return env.CJ_AUTH_STATE_FILE
    ? path.resolve(env.CJ_AUTH_STATE_FILE)
    : path.join(ARTIFACTS_DIR, 'cj_auth_state.json');
}

function getSshConfig(env = process.env) {
  const host = env.SSH_HOST;
  const username = env.SSH_USER || env.SSH_USERNAME;
  const password = env.SSH_PASSWORD || env.SSH_ROOT_PASSWORD;
  const privateKeyPath = env.SSH_KEY_PATH || env.SSH_PRIVATE_KEY_PATH;
  const remoteDir = env.SSH_REMOTE_DIR || env.CJ_REMOTE_DIR;

  if (!host || !username || !remoteDir || (!password && !privateKeyPath)) {
    return null;
  }

  const config = {
    host,
    port: Number(env.SSH_PORT || 22),
    username,
    remoteDir
  };

  if (password) {
    config.password = password;
  } else {
    config.privateKey = fs.readFileSync(path.resolve(privateKeyPath));
  }

  return config;
}

function uploadToServer(localPath, sshConfig) {
  const remotePath = path.posix.join(sshConfig.remoteDir, 'cj_auth_state.json');
  const localSize = fs.statSync(localPath).size;

  return new Promise((resolve, reject) => {
    const connection = new Client();
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      connection.end();
      reject(error);
    };

    connection.once('error', fail);
    connection.once('ready', () => {
      connection.sftp((sftpError, sftp) => {
        if (sftpError) {
          fail(sftpError);
          return;
        }

        sftp.fastPut(localPath, remotePath, (uploadError) => {
          if (uploadError) {
            fail(uploadError);
            return;
          }

          sftp.stat(remotePath, (statError, remoteStats) => {
            if (statError) {
              fail(statError);
              return;
            }

            if (remoteStats.size !== localSize) {
              fail(new Error(`Remote state size ${remoteStats.size} does not match local size ${localSize}.`));
              return;
            }

            settled = true;
            connection.end();
            resolve({ remotePath, localSize, remoteSize: remoteStats.size });
          });
        });
      });
    });

    connection.connect({
      host: sshConfig.host,
      port: sshConfig.port,
      username: sshConfig.username,
      ...(sshConfig.password ? { password: sshConfig.password } : { privateKey: sshConfig.privateKey })
    });
  });
}

function isAuthenticatedUrl(url) {
  const href = String(url || '');
  return href.includes('members.cj.com') &&
    !href.includes('login') &&
    !href.includes('signin.cj.com') &&
    !href.includes('identifier');
}

async function runLogin({ launch, env = process.env } = {}) {
  const stateFile = getStateFilePath(env);
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });

  console.log('Starting CJ Affiliate session update workflow in visible browser mode.');
  console.log(`State file: ${stateFile}`);

  const camoufoxPath = env.CAMOUFOX_EXECUTABLE_PATH;
  const browserType = camoufoxPath ? firefox : chromium;
  const launchOptions = camoufoxPath
    ? { headless: false, executablePath: path.resolve(camoufoxPath) }
    : { headless: false, channel: 'chrome', args: ['--start-maximized'] };

  const browser = launch
    ? await launch(launchOptions)
    : await browserType.launch(launchOptions);
  let context;
  let page;

  try {
    context = await browser.newContext({ viewport: null });
    page = await context.newPage();
    await page.goto('https://members.cj.com/member/publisher/login.cj', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });

    console.log('Complete the CJ login and any required MFA or CAPTCHA manually.');

    if (!isAuthenticatedUrl(page.url())) {
      await page.waitForURL((url) => isAuthenticatedUrl(url.toString()), { timeout: 300000 });
    }

    const bodyText = await page.evaluate(() => document.body?.innerText || '');
    const authStatus = classifyCjPage(page.url(), bodyText);
    if (authStatus !== 'authenticated') {
      throw new Error(authStatus === 'manual_confirmation_required'
        ? 'CJ requires manual MFA/CAPTCHA confirmation before the session can be saved.'
        : 'CJ did not reach an authenticated dashboard; the session was not saved.');
    }

    await page.waitForTimeout(3000);
    await context.storageState({ path: stateFile });
    console.log(`Saved browser storage state to ${stateFile}.`);

    const sshConfig = getSshConfig(env);
    if (sshConfig) {
      const result = await uploadToServer(stateFile, sshConfig);
      console.log(`Uploaded ${result.remoteSize} bytes to ${result.remotePath}.`);
    } else {
      console.log('SSH upload is not configured; keeping the state file local.');
    }

    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, '01_login_success.png'),
      fullPage: true
    });
    return { ok: true, stateFile };
  } catch (error) {
    console.error(`CJ session update failed: ${error.message}`);
    try {
      if (page) {
        await page.screenshot({
          path: path.join(ARTIFACTS_DIR, '01_login_error.png'),
          fullPage: true
        });
      }
    } catch {
      // Preserve the original error when diagnostics cannot be captured.
    }
    return { ok: false, stateFile, error };
  } finally {
    if (context) await context.close();
    await browser.close();
  }
}

const isMainModule = process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMainModule) {
  loadEnvironment();
  runLogin().then((result) => {
    process.exitCode = result.ok ? 0 : 1;
  }).catch((error) => {
    console.error(`CJ session update failed: ${error.message}`);
    process.exitCode = 1;
  });
}

export {
  chromium,
  firefox,
  getStateFilePath,
  getSshConfig,
  isAuthenticatedUrl,
  runLogin,
  uploadToServer
};
