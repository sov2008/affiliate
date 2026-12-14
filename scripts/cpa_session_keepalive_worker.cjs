const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'cpa_session_keepalive.log');
const DAEMON_MODE = process.argv.includes('--daemon') || process.env.KEEPALIVE_DAEMON === 'true';
const INTERVAL_MS = parseInt(process.env.KEEPALIVE_INTERVAL_MS || String(2 * 60 * 60 * 1000), 10);

const NETWORKS = [
  {
    id: 'cj',
    name: 'CJ Affiliate',
    stateFile: path.resolve(ARTIFACTS_DIR, 'cj_auth_state.json'),
    url: `https://members.cj.com/member/${process.env.CJ_COMPANY_ID || '7793684'}/publisher/home.cj`,
    loginPattern: /signin\.cj\.com|login/i
  },
  {
    id: 'admitad',
    name: 'Admitad',
    stateFile: path.resolve(ARTIFACTS_DIR, 'auth_state.json'),
    url: `https://store.admitad.com/ru/webmaster/websites/${process.env.ADMITAD_WEBSITE_ID || '3012753'}/catalog/`,
    loginPattern: /account\.admitad\.com|\/login/i
  },
  {
    id: 'awin',
    name: 'Awin',
    stateFile: path.resolve(ARTIFACTS_DIR, 'awin_auth_state.json'),
    url: `https://ui.awin.com/awin/publisher/${process.env.AWIN_PUBLISHER_ID || '3148787'}/dashboard`,
    loginPattern: /ui\.awin\.com\/login|idp\.awin\.com/i
  }
];

function log(msg) {
  const line = `[${new Date().toISOString()}] [SESSION-KEEPALIVE] ${msg}`;
  console.log(line);
  try {
    if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {}
}

async function refreshNetworkSession(browser, net) {
  if (!fs.existsSync(net.stateFile)) {
    log(`⚠️ ${net.name}: state file not found (${net.stateFile})`);
    return false;
  }

  let context;
  try {
    context = await browser.newContext({ storageState: net.stateFile });
    const page = await context.newPage();
    await page.goto(net.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    const currentUrl = page.url();
    if (net.loginPattern.test(currentUrl)) {
      log(`❌ ${net.name}: session expired (redirected to ${currentUrl})`);
      return false;
    }

    await context.storageState({ path: net.stateFile });
    log(`✅ ${net.name}: session alive & cookies refreshed (${currentUrl})`);
    return true;
  } catch (err) {
    log(`⚠️ ${net.name}: keepalive error: ${err.message}`);
    return false;
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

async function runOnce() {
  log('Starting CPA session keep-alive cycle...');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const net of NETWORKS) {
      await refreshNetworkSession(browser, net);
    }
  } finally {
    await browser.close().catch(() => {});
  }
  log('Keep-alive cycle complete.');
}

async function main() {
  await runOnce();
  if (DAEMON_MODE) {
    log(`Daemon mode active. Next keep-alive in ${Math.round(INTERVAL_MS / 60000)} min.`);
    setInterval(() => {
      runOnce().catch(err => log(`Cycle error: ${err.message}`));
    }, INTERVAL_MS);
  }
}

main().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});

