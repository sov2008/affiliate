import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, firefox } = require('playwright');
const {
  classifyCjPage,
  resolveCjStateFile,
  saveCjStorageState
} = require('../scripts/cj_session_lifecycle.cjs');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function loadEnvironment() {
  const dotenv = require('dotenv');
  dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });
  dotenv.config({ path: path.join(PROJECT_ROOT, 'core', '.env') });
}

async function sendTelegramAlert(text, fetchImpl = globalThis.fetch, env = process.env) {
  const botToken = env.TELEGRAM_BOT_TOKEN || env.BOT_TOKEN;
  const chatId = env.TELEGRAM_ADMIN_CHAT_ID || env.ADMIN_CHAT_ID || env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('Telegram alert skipped because bot credentials are not configured.');
    return false;
  }
  if (typeof fetchImpl !== 'function') {
    console.warn('Telegram alert skipped because fetch is unavailable.');
    return false;
  }

  const response = await fetchImpl(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
  });

  if (!response.ok) {
    throw new Error(`Telegram API returned HTTP ${response.status}.`);
  }
  return true;
}

function getDashboardUrl(env = process.env) {
  const publisherId = env.CJ_PUBLISHER_ID || env.CJ_COMPANY_ID || '8102806';
  return `https://members.cj.com/member/publisher/${encodeURIComponent(publisherId)}/advertiserSearch.cj`;
}

async function validateAndRefreshSession({
  launch,
  stateFile,
  dashboardUrl,
  notify = sendTelegramAlert,
  env = process.env
} = {}) {
  const resolvedStateFile = stateFile || resolveCjStateFile({
    rootDir: PROJECT_ROOT,
    override: env.CJ_AUTH_STATE_FILE || path.join(PROJECT_ROOT, 'artifacts_cj', 'cj_auth_state.json')
  });

  if (!fs.existsSync(resolvedStateFile)) {
    await notify('⚠️ <b>[CJ Keep-Alive]</b> Файл сессии не найден. Требуется ручной вход и сохранение нового cj_auth_state.json.');
    return { ok: false, reason: 'state_missing', stateFile: resolvedStateFile };
  }

  const browserType = env.CAMOUFOX_EXECUTABLE_PATH ? firefox : chromium;
  const launchOptions = {
    headless: true,
    ...(env.CAMOUFOX_EXECUTABLE_PATH
      ? { executablePath: path.resolve(env.CAMOUFOX_EXECUTABLE_PATH) }
      : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  };
  const browser = launch ? await launch(launchOptions) : await browserType.launch(launchOptions);
  let context;

  try {
    context = await browser.newContext({
      storageState: resolvedStateFile,
      viewport: { width: 1600, height: 1000 }
    });
    const page = await context.newPage();
    await page.goto(dashboardUrl || getDashboardUrl(env), {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    const bodyText = await page.evaluate(() => document.body?.innerText || '');
    const status = classifyCjPage(page.url(), bodyText);

    if (status === 'manual_confirmation_required') {
      await notify('🚫 <b>[CJ Keep-Alive]</b> CJ требует ручного подтверждения (MFA/CAPTCHA). Сессия не обновлена.');
      return { ok: false, reason: status, stateFile: resolvedStateFile };
    }
    if (status === 'reauth_required') {
      await notify('🔐 <b>[CJ Keep-Alive]</b> Сессия CJ истекла. Выполните ручной вход и сохраните новый cj_auth_state.json.');
      return { ok: false, reason: status, stateFile: resolvedStateFile };
    }

    await saveCjStorageState(context, resolvedStateFile);
    return { ok: true, reason: 'authenticated', stateFile: resolvedStateFile };
  } finally {
    try {
      if (context) await context.close();
    } finally {
      await browser.close();
    }
  }
}

const isMainModule = process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMainModule) {
  loadEnvironment();
  validateAndRefreshSession().then((result) => {
    if (!result.ok) {
      process.exitCode = 1;
      return;
    }
    console.log(`CJ session refreshed: ${result.stateFile}`);
  }).catch(async (error) => {
    console.error(`CJ keep-alive failed: ${error.message}`);
    try {
      await sendTelegramAlert(`❌ <b>[CJ Keep-Alive]</b> Ошибка проверки сессии: ${error.message}`);
    } catch (notifyError) {
      console.error(`Telegram notification failed: ${notifyError.message}`);
    }
    process.exitCode = 1;
  });
}

export {
  getDashboardUrl,
  sendTelegramAlert,
  validateAndRefreshSession
};
