const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'nim_adaptive_worker.log');

// Modular CPA Network Registry — add new networks here
const CPA_NETWORKS = [
  {
    id: 'admitad',
    name: 'Admitad',
    enabled: true,
    stateFile: path.resolve(ARTIFACTS_DIR, 'auth_state.json'),
    directoryUrl: `https://store.admitad.com/ru/webmaster/websites/${process.env.ADMITAD_WEBSITE_ID || '3012753'}/offers/`,
    defaultSelectors: ['button.join_dialog', 'button:has-text("Подать заявку")', 'button:has-text("Подключиться")'],
    goal: 'Find the button to join/apply to an affiliate program on Admitad.'
  },
  {
    id: 'awin',
    name: 'Awin',
    enabled: true,
    stateFile: path.resolve(ARTIFACTS_DIR, 'awin_auth_state.json'),
    directoryUrl: `https://ui.awin.com/awin/affiliate/${process.env.AWIN_PUBLISHER_ID || '3148787'}/merchant-directory/index/tab/notJoined/page/1`,
    defaultSelectors: ['a:has-text("Join")', 'button:has-text("Join")'],
    goal: 'Find the button or link to join/apply to an unjoined advertiser program in Awin.'
  },
  {
    id: 'cj',
    name: 'CJ Affiliate',
    enabled: true,
    stateFile: path.resolve(ARTIFACTS_DIR, 'cj_auth_state.json'),
    directoryUrl: `https://members.cj.com/member/${process.env.CJ_COMPANY_ID || '7793684'}/publisher/advertisers/findAdvertisers.cj`,
    defaultSelectors: ['button:has-text("Apply")', 'a:has-text("Apply to Program")', 'button:has-text("Join Program")'],
    goal: 'Find the button or link to apply/join an advertiser program in CJ Affiliate.'
  }
];

function log(msg) {
  const line = `[${new Date().toISOString()}] [NIM-ADAPTIVE-WORKER] ${msg}`;
  console.log(line);
  try {
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {}
}

async function askNimForSelector(goal, elementsSnippet) {
  if (!NVIDIA_API_KEY) return null;
  try {
    const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-70b-instruct',
        messages: [
          {
            role: 'system',
            content: 'You are a Playwright DOM selector assistant. Return ONLY a valid CSS or Playwright text selector string (no markdown, no explanation), or NONE if no matching element exists.'
          },
          {
            role: 'user',
            content: `Goal: ${goal}\nVisible interactive elements:\n${JSON.stringify(elementsSnippet.slice(0, 40))}`
          }
        ],
        temperature: 0.1,
        max_tokens: 60
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const answer = (data.choices?.[0]?.message?.content || '').trim().replace(/^`|`$/g, '');
    return answer && answer !== 'NONE' ? answer : null;
  } catch {
    return null;
  }
}

async function processNetwork(browser, net) {
  log(`━━━ Processing ${net.name} ━━━`);
  if (!fs.existsSync(net.stateFile)) {
    log(`⚠️ Session file missing for ${net.name}: ${net.stateFile}`);
    return { network: net.id, status: 'missing_session', applied: 0 };
  }

  const context = await browser.newContext({
    storageState: net.stateFile,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  try {
    await page.goto(net.directoryUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    let currentUrl = page.url();
    if (currentUrl.includes('signin.cj.com') && process.env.CJ_LOGIN && (process.env.CJ_PASSWORD || process.env.CJ_PASS)) {
      log('🔄 Attempting automatic CJ Auth0 login to refresh cj_auth_state.json...');
      try {
        await page.fill('input[name="username"], input[type="email"]', process.env.CJ_LOGIN);
        await page.click('button[type="submit"]');
        await page.waitForSelector('input[type="password"]', { timeout: 10000 });
        await page.fill('input[type="password"]', process.env.CJ_PASSWORD || process.env.CJ_PASS);
        await page.click('button[type="submit"]');
        await page.waitForURL('**/members.cj.com/**', { timeout: 20000 });
        await context.storageState({ path: net.stateFile });
        log('✅ CJ session refreshed and saved automatically!');
        await page.goto(net.directoryUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        currentUrl = page.url();
      } catch (loginErr) {
        log(`⚠️ CJ auto-login failed: ${loginErr.message}`);
      }
    }
    if (currentUrl.includes('login') || currentUrl.includes('signin')) {
      log(`⚠️ ${net.name} session expired (redirected to ${currentUrl}).`);
      await context.close();
      return { network: net.id, status: 'session_expired', applied: 0 };
    }

    let matchedSelector = null;
    for (const sel of net.defaultSelectors) {
      const count = await page.locator(sel).count().catch(() => 0);
      if (count > 0) {
        matchedSelector = sel;
        break;
      }
    }

    if (!matchedSelector && NVIDIA_API_KEY) {
      log(`🤖 Default selectors found 0 elements on ${net.name}. Asking NVIDIA NIM to inspect DOM...`);
      const elements = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('button, a, [role="button"]'))
          .filter((el) => el.offsetParent !== null)
          .map((el) => ({
            tag: el.tagName.toLowerCase(),
            text: (el.innerText || '').trim().slice(0, 50),
            cls: (el.className || '').toString().slice(0, 60)
          }))
          .filter((x) => x.text.length > 0);
      });
      matchedSelector = await askNimForSelector(net.goal, elements);
      if (matchedSelector) {
        log(`✨ NVIDIA NIM suggested selector for ${net.name}: ${matchedSelector}`);
      }
    }

    const foundCount = matchedSelector ? await page.locator(matchedSelector).count().catch(() => 0) : 0;
    let appliedCount = 0;
    if (foundCount > 0 && matchedSelector) {
      const maxClicks = Math.min(foundCount, 50);
      for (let i = 0; i < maxClicks; i++) {
        try {
          const btn = page.locator(matchedSelector).nth(i);
          if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await btn.click({ force: true });
            await page.waitForTimeout(1500);
            const confirmBtn = page.locator('button:has-text("Confirm"), button:has-text("Yes"), button:has-text("Submit"), button:has-text("Accept"), button:has-text("Join")').first();
            if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
              await confirmBtn.click({ force: true });
              await page.waitForTimeout(1500);
            }
            appliedCount++;
          }
        } catch {}
      }
    }
    await context.storageState({ path: net.stateFile });
    log(`✅ ${net.name} ready | URL: ${currentUrl} | Matching action elements: ${foundCount} | Applied: ${appliedCount}`);
    await context.close();
    return { network: net.id, status: 'ok', foundCount, appliedCount };
  } catch (err) {
    log(`❌ Error processing ${net.name}: ${err.message}`);
    await context.close().catch(() => {});
    return { network: net.id, status: 'error', error: err.message };
  }
}

async function main() {
  log('🚀 Starting NVIDIA NIM Adaptive CPA Worker...');
  if (!NVIDIA_API_KEY) {
    log('⚠️ NVIDIA_API_KEY not set — running with deterministic selectors only.');
  } else {
    log('✅ NVIDIA NIM API key detected — adaptive DOM intelligence enabled.');
  }

  const launchOpts = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  };
  if (process.platform === 'win32' && fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')) {
    launchOpts.executablePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  }

  const browser = await chromium.launch(launchOpts);
  const results = [];
  for (const net of CPA_NETWORKS) {
    if (!net.enabled) continue;
    results.push(await processNetwork(browser, net));
  }
  await browser.close();
  log(`🏁 Adaptive Worker cycle finished: ${JSON.stringify(results)}`);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

