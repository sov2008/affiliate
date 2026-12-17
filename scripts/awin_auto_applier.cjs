const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const AWIN_LOGIN = process.env.AWIN_LOGIN;
const AWIN_PASS = process.env.AWIN_PASS;
const PUBLISHER_ID = process.env.AWIN_PUBLISHER_ID || '3148787';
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
  const launchOpts = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  };
  if (process.platform === 'win32') {
    launchOpts.channel = 'chrome';
  }
  const browser = await chromium.launch(launchOpts);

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
    // 1. Проверка авторизации на актуальной странице My Programmes
    const myProgrammesUrl = `https://ui.awin.com/awin/publisher/${PUBLISHER_ID}/advertisers/my-programmes`;
    log(`Navigating to ${myProgrammesUrl}...`);
    await page.goto(myProgrammesUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(3000);

    // Если перекинуло на страницу логина
    if (page.url().includes('login') || page.url().includes('idp') || (await page.locator('input[type="password"]').count()) > 0) {
      log('🔑 Session expired or not logged in. Logging into Awin...');
      const emailInput = page.locator('input[type="email"], input[name="email"], input[id="email"]').first();
      if (await emailInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await emailInput.fill(AWIN_LOGIN);
        const nextBtn = page.locator('button[type="submit"], button:has-text("Next"), button:has-text("Continue")').first();
        if (await nextBtn.isVisible({ timeout: 2000 }).catch(() => false) && (await page.locator('input[type="password"]').count()) === 0) {
          await nextBtn.click();
          await page.waitForTimeout(2000);
        }
      }
      const passInput = page.locator('input[type="password"]').first();
      if (await passInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await passInput.fill(AWIN_PASS);
        const submitBtn = page.locator('button[type="submit"], input[type="submit"], button:has-text("Log in")').first();
        await submitBtn.click();
        await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(4000);
      }

      if (page.url().includes('login') || page.url().includes('2fa') || page.url().includes('mfa') || page.url().includes('idp')) {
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

    // 1.5 Переключение на профиль PromoRadar Media (3148787), если выбран User Dashboard
    const userDashBtn = page.locator('button:has-text("User Dashboard"), a:has-text("User Dashboard"), [aria-label*="User Dashboard"]').first();
    if (await userDashBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      log('🔄 Switching from User Dashboard to PromoRadar Media...');
      await userDashBtn.click();
      await page.waitForTimeout(1500);
      const promoOption = page.locator('text=PromoRadar Media, text=3148787').first();
      if (await promoOption.isVisible({ timeout: 3000 }).catch(() => false)) {
        await promoOption.click();
        await page.waitForTimeout(3000);
        await context.storageState({ path: STATE_FILE });
        log('✅ Switched to PromoRadar Media (3148787).');
      }
    }

    // 2. Принятие приглашений (Invitations)
    const invTab = page.locator('a:has-text("Invitations"), button:has-text("Invitations")').first();
    if (await invTab.isVisible({ timeout: 5000 }).catch(() => false)) {
      await invTab.click();
      await page.waitForTimeout(3000);
    }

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

    // 3. Подача заявок на дашборде PromoRadar Media (3148787)
    await page.goto(`https://ui.awin.com/awin/publisher/${PUBLISHER_ID}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(4000);
    log(`📍 Dashboard URL: ${page.url()}`);
    if ((await page.locator('button:has-text("Join"), a:has-text("Join")').count()) === 0) {
      const dirLink = page.locator('a:has-text("View Advertiser Directory")').first();
      if (await dirLink.isVisible({ timeout: 4000 }).catch(() => false)) {
        await dirLink.click();
        await page.waitForTimeout(4000);
        log(`📍 Clicked Directory URL: ${page.url()}`);
      }
    }

    await page.waitForSelector('a:has-text("Join"), button:has-text("Join")', { timeout: 8000 }).catch(() => {});
    let appliedCount = 0;
    const joinButtons = page.locator('a:has-text("Join"), button:has-text("Join")');
    const joinBtnCount = await joinButtons.count();
    log(`🔍 Scanning ${joinBtnCount} Join buttons on Dashboard...`);

    if (joinBtnCount === 0) {
      const oppsFile = path.join(__dirname, 'awin_top_opportunities.json');
      if (fs.existsSync(oppsFile)) {
        const opps = JSON.parse(fs.readFileSync(oppsFile, 'utf8')).slice(0, 20);
        log(`📋 Applying via ${opps.length} direct profile URLs from awin_top_opportunities.json...`);
        for (const opp of opps) {
          try {
            const targetUrl = String(opp.joinUrl || '').replace(/\/awin\/publisher\/\d+\/advertiser\/(\d+)\/profile/, '/merchant-profile/$1');
            await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
            await page.waitForTimeout(2500);
            const btn = page.locator('button:has-text("Join Programme"):not(:has-text("Sign-up")), a:has-text("Join Programme"):not(:has-text("Sign-up")), button:has-text("Apply")').first();
            if (await btn.isVisible({ timeout: 4000 }).catch(() => false)) {
              await btn.click();
              await page.waitForTimeout(1500);
              if (page.url().includes('publisher-signup')) {
                log(`⚠️ Redirected to publisher-signup for ${opp.name} — skipping (not logged in on merchant-profile).`);
                continue;
              }
              const confirmBtn = page.locator('button:has-text("Join Programme"), button:has-text("Confirm"), button:has-text("Submit"), button:has-text("Accept")').first();
              if (await confirmBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
                await confirmBtn.click();
                await page.waitForTimeout(1500);
                appliedCount++;
                log(`⭐ Applied to ${opp.name} (#${appliedCount})`);
              } else {
                log(`ℹ️ Confirm button not found for ${opp.name} after clicking Join.`);
              }
            } else {
              const title = await page.title().catch(() => '');
              log(`ℹ️ No authenticated Join button for ${opp.name} (url: ${page.url()}, title: ${title})`);
            }
          } catch (e) {
            log(`Warning applying to ${opp.name}: ${e.message}`);
          }
        }
      }
    }

    for (let i = 0; i < joinBtnCount && appliedCount < 25; i++) {
      try {
        const joinBtn = joinButtons.nth(i);
        if (await joinBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
          await joinBtn.click();
          await page.waitForTimeout(1500);

          const confirmBtn = page.locator('button:has-text("Join Programme"), button:has-text("Confirm"), button:has-text("Submit"), button:has-text("Accept")').first();
          if (await confirmBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
            await confirmBtn.click();
            await page.waitForTimeout(1500);
          }
          appliedCount++;
          log(`⭐ Applied to programme #${appliedCount}`);
        }
      } catch (e) {
        log(`Warning applying #${i}: ${e.message}`);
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

