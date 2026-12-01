const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const AWIN_LOGIN = process.env.AWIN_LOGIN;
const AWIN_PASS = process.env.AWIN_PASS;
const PUBLISHER_ID = process.env.AWIN_PUBLISHER_ID || '1146787';
const STATE_DIR = path.resolve(__dirname, '../artifacts_awin');
const STATE_FILE = path.join(STATE_DIR, 'awin_state.json');

if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });

function log(msg) {
  console.log(`[${new Date().toISOString()}] [AWIN-AUTO-APPLIER] ${msg}`);
}

const BANNED_GEO_REGEX = /\b(RU|BY|KZ|Russia|Belarus|Kazakhstan)\b/i;

async function runAwinAutoApplier() {
  if (!AWIN_LOGIN || !AWIN_PASS) {
    log('❌ AWIN_LOGIN or AWIN_PASS missing in .env');
    process.exit(1);
  }

  log(`🚀 STARTING AWIN AUTO-APPLIER (Publisher: ${PUBLISHER_ID})`);
  const browser = await chromium.launch({ headless: true });

  const contextOptions = {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 }
  };

  if (fs.existsSync(STATE_FILE)) {
    contextOptions.storageState = STATE_FILE;
  }

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  try {
    // 1. Проверка авторизации на странице приглашений
    const invitationsUrl = `https://ui.awin.com/merchant-directory/index/publisherId/${PUBLISHER_ID}/tab/invitations`;
    log(`Navigating to ${invitationsUrl}...`);
    await page.goto(invitationsUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(3000);

    // Если перекинуло на страницу логина
    if (page.url().includes('login') || page.url().includes('idp.awin.com') || (await page.locator('input[type="password"]').count()) > 0) {
      log('🔑 Session expired or not logged in. Logging into Awin...');
      const emailInput = page.locator('input[type="email"], input[name="email"], input[id="email"]').first();
      if (await emailInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await emailInput.fill(AWIN_LOGIN);
      }
      const passInput = page.locator('input[type="password"]').first();
      await passInput.fill(AWIN_PASS);

      const submitBtn = page.locator('button[type="submit"], input[type="submit"], button:has-text("Log in")').first();
      await submitBtn.click();
      await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(4000);

      if (page.url().includes('login') || page.url().includes('2fa') || page.url().includes('mfa')) {
        log(`⚠️ Stopped at URL: ${page.url()} (may require 2FA/captcha verification).`);
        await browser.close();
        return;
      }

      await context.storageState({ path: STATE_FILE });
      log('✅ Logged in and saved Awin session state.');
    } else {
      await context.storageState({ path: STATE_FILE });
      log('✅ Active Awin session confirmed.');
    }

    // 2. Принятие приглашений (Invitations)
    await page.goto(invitationsUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(3000);

    let acceptedInvites = 0;
    const acceptButtons = page.locator('button:has-text("Accept"), a:has-text("Accept")');
    const inviteCount = await acceptButtons.count();
    log(`📩 Found ${inviteCount} invitation Accept buttons.`);

    for (let i = 0; i < Math.min(inviteCount, 10); i++) {
      try {
        const btn = acceptButtons.nth(i);
        if (await btn.isVisible()) {
          await btn.click();
          await page.waitForTimeout(1500);
          // Подтверждение модалки если есть
          const confirmBtn = page.locator('button:has-text("Confirm"), button:has-text("Yes"), button:has-text("Join")').first();
          if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await confirmBtn.click();
            await page.waitForTimeout(1500);
          }
          acceptedInvites++;
        }
      } catch (e) {
        log(`Warning accepting invite ${i}: ${e.message}`);
      }
    }
    log(`✅ Accepted ${acceptedInvites} invitations.`);

    // 3. Подача заявок в Not Joined (максимум 10 за проход)
    const notJoinedUrl = `https://ui.awin.com/merchant-directory/index/publisherId/${PUBLISHER_ID}/tab/notJoined`;
    log(`Navigating to ${notJoinedUrl}...`);
    await page.goto(notJoinedUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(4000);

    let appliedCount = 0;
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    log(`🔍 Scanning ${rowCount} candidate programmes in Not Joined...`);

    for (let i = 0; i < rowCount && appliedCount < 10; i++) {
      try {
        const row = rows.nth(i);
        const rowText = (await row.innerText()).trim();
        if (BANNED_GEO_REGEX.test(rowText)) {
          continue;
        }
        const joinBtn = row.locator('button:has-text("Join"), a:has-text("Join")').first();
        if (await joinBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
          const brandName = rowText.split('\n')[0] || `Row ${i}`;
          await joinBtn.click();
          await page.waitForTimeout(1500);

          // Если открылось окно подтверждения условий
          const confirmBtn = page.locator('button:has-text("Join Programme"), button:has-text("Confirm"), button:has-text("Submit")').first();
          if (await confirmBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
            await confirmBtn.click();
            await page.waitForTimeout(1500);
          }
          appliedCount++;
          log(`⭐ Applied to: ${brandName}`);
        }
      } catch (e) {
        log(`Warning applying row ${i}: ${e.message}`);
      }
    }

    await context.storageState({ path: STATE_FILE });
    log(`🎉 Awin Auto-Applier finished. Accepted invites: ${acceptedInvites}, Applied: ${appliedCount}`);
  } catch (err) {
    log(`❌ Fatal error: ${err.message}`);
  } finally {
    await browser.close();
  }
}

runAwinAutoApplier();

