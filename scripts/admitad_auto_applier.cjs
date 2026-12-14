/**
 * Admitad Autonomous Auto-Applier for PromoRadar (Ad Space ID: 3012753)
 * 
 * Pipeline & Rules:
 * 1. Strictly conforms to AGENTS.md Rule 8 (BAN on RU/BY/KZ) and Rule 9 (GEO-Weighted EPC Scoring).
 * 2. Scans Admitad catalog for high-yield programs across Tier 1 (US, EU, GCC, UK, CA, AU) and Tier 2 (UA, BR, MX).
 * 3. Applies composite opportunity score: (EPC * 0.50 + CR * 20 + Rating * 10) * GeoMultiplier.
 * 4. Verifies candidate programs against active, pending, declined, and cool-down states.
 * 5. Uses authenticated Playwright session to automatically submit applications with tailored PromoRadar description.
 * 6. Dispatches instant Telegram alerts to Admin chat ID (808343978).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { chromium } = require('playwright');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../core/.env') });

const WEBSITE_ID = '3012753'; // PromoRadar
const CLIENT_ID = process.env.ADMITAD_CLIENT_ID || '497e2d7ed310265e6e2fb37cd2a237';
const BASE64_HEADER = process.env.ADMITAD_BASE64_HEADER || 'NDk3ZTJkN2VkMzEwMjY1ZTZlMmZiMzdjZDJhMjM3OmY4MzJlOWU0NWQxOGVlN2E2MTU5ZTg3NDE3ODgyNA==';
const SCOPES = 'advcampaigns advcampaigns_for_website coupons coupons_for_website';
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '808343978';
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const STATE_FILE = path.resolve(ARTIFACTS_DIR, 'auth_state.json');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'admitad_applier.log');
const HISTORY_FILE = path.resolve(ARTIFACTS_DIR, 'applied_programs_history.json');

// Blacklist keywords for microloans / PDL and hyper-local food delivery
const BANNED_OFFER_KEYWORDS = /є-гроші|гроші|кредит|займ|мікрозайм|багатолосося|суші|роллы|доставка їжі|payday loan/i;

function log(msg) {
  const line = `[${new Date().toISOString()}] [ADMITAD-AUTO-APPLIER] ${msg}`;
  console.log(line);
  try {
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n', 'utf8');
  } catch {}
}

function loadHistory() {
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    } catch (e) {
      log(`⚠️ Failed to parse history file, starting fresh: ${e.message}`);
    }
  }
  return { history: {}, last_run: null };
}

function saveHistory(data) {
  try {
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    log(`⚠️ Failed to save history file: ${e.message}`);
  }
}

async function sendTelegramAlert(text) {
  if (BOT_TOKEN && ADMIN_CHAT_ID) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text, parse_mode: 'HTML' })
      });
    } catch (e) {
      log(`Failed to send alert via Telegram: ${e.message}`);
    }
  }
}

async function getAccessToken() {
  const postData = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    scope: SCOPES
  }).toString();

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.admitad.com',
      port: 443,
      path: '/token/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${BASE64_HEADER}`,
        'Content-Length': Buffer.byteLength(postData)
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(d);
          if (json.access_token) resolve(json.access_token);
          else reject(new Error('No access_token: ' + d));
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function apiGet(token, apiPath) {
  return new Promise((resolve, reject) => {
    https.get({
      hostname: 'api.admitad.com',
      port: 443,
      path: apiPath,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        try { resolve(JSON.parse(d)); } catch { resolve(d); }
      });
    }).on('error', reject);
  });
}

/**
 * Rule 8: STRICT BAN ON RU, BY & KZ AFFILIATE PROGRAMS
 */
function isBannedRuByKz(camp = {}) {
  const name = String(camp.name || '').trim();
  const site = String(camp.site_url || camp.websiteUrl || '').trim();
  const desc = String(camp.description || camp.raw_description || '').trim();
  const regs = Array.isArray(camp.regions) ? camp.regions.map(r => typeof r === 'string' ? r : (r.region || '')) : [];

  // TLD check (.ru, .by, .kz, .su, .рф, .бел)
  if (/\.(ru|by|kz|su|xn--p1ai)(\/|$)/i.test(site)) return true;

  // Name patterns
  if (/\b(BY|RU|KZ|RUS|BLR|KAZ|Belarus|Russia|Kazakhstan|Беларусь|Россия|Казахстан)\b/i.test(name) && !/\b(BUY|TRUST|RUBY)\b/i.test(name)) return true;

  // Specific brands based in or targeting RU / BY / KZ
  if (/mark\s*formelle/i.test(name) || /meshnology/i.test(name) || name.includes('Офистон') || name.includes('НА СВЯЗИ')) return true;
  if (/tengebai|doctorslon|skillbox.*kz|ya-man.*kz/i.test(name)) return true;

  // Exclusive targeting of BY, RU or KZ
  if (regs.length > 0 && regs.every(r => r === 'BY' || r === 'RU' || r === 'KZ')) return true;

  return false;
}

/**
 * Rule 9: GEO-WEIGHTED EPC & AFFILIATE PROGRAM SCORING
 * Score = (EPC * 0.50 + CR * 20 + Rating * 10) * GeoMultiplier
 */
function calculateGeoOpportunityScore(camp = {}) {
  const regs = Array.isArray(camp.regions) ? camp.regions.map(r => (typeof r === 'string' ? r : (r.region || '')).toUpperCase()) : [];
  
  let multiplier = 1.0;
  const isTier1 = regs.some(r => ['US', 'CA', 'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'PL', 'CZ', 'AU', 'AE', 'SA', 'KW', 'QA', 'WW'].includes(r));
  const isTier2 = regs.some(r => ['UA', 'BR', 'MX'].includes(r));

  if (isTier1) multiplier = 1.5;
  else if (isTier2) multiplier = 1.2;

  const epc = parseFloat(camp.epc || 0);
  const cr = parseFloat(camp.cr || 0);
  const rating = parseFloat(camp.rating || 0);

  return (epc * 0.50 + cr * 20 + rating * 10) * multiplier;
}

async function dismissOverlays(page) {
  try {
    const okayBtn = await page.$('button:has-text("OKAY"), button:has-text("Accept"), button:has-text("Принять"), #cmpwelcomebtnyes');
    if (okayBtn && await okayBtn.isVisible()) {
      await okayBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(500);
    }
    await page.evaluate(() => {
      const banner = document.getElementById('cmpwrapper');
      if (banner) banner.remove();
      const overlays = document.querySelectorAll('.cmpwrapper, .modal-backdrop');
      overlays.forEach(o => o.remove());
    }).catch(() => {});
  } catch {}
}

async function runAutoApplier(maxApplications = 200) {
  log('================================================================');
  log(`🚀 STARTING GEO-WEIGHTED ADMITAD AUTO-APPLIER (WEBSITE: ${WEBSITE_ID})`);
  log('================================================================');

  if (!fs.existsSync(STATE_FILE)) {
    log(`❌ Session state file not found: ${STATE_FILE}`);
    return;
  }

  const token = await getAccessToken();

  // 1. Get existing programs connected/pending for PromoRadar
  const [activeRes, pendingRes, declinedRes] = await Promise.all([
    apiGet(token, `/advcampaigns/website/${WEBSITE_ID}/?connection_status=active&limit=500`),
    apiGet(token, `/advcampaigns/website/${WEBSITE_ID}/?connection_status=pending&limit=100`),
    apiGet(token, `/advcampaigns/website/${WEBSITE_ID}/?connection_status=declined&limit=500`).catch(() => ({ results: [] }))
  ]);

  const activeIds = new Set((activeRes.results || []).map(r => r.id));
  const pendingIds = new Set((pendingRes.results || []).map(r => r.id));
  const declinedIds = new Set((declinedRes.results || []).map(r => r.id));

  log(`Current state for PromoRadar (${WEBSITE_ID}): Active=${activeIds.size}, Pending=${pendingIds.size}, Declined=${declinedIds.size}`);

  const excludeSet = new Set([...activeIds, ...pendingIds, ...declinedIds]);

  // Sync API state to persistent history
  const historyData = loadHistory();
  const history = historyData.history || {};

  for (const r of (activeRes.results || [])) {
    history[String(r.id)] = {
      id: r.id,
      name: r.name,
      website_id: WEBSITE_ID,
      status: 'active',
      updated_at: new Date().toISOString()
    };
  }
  for (const r of (pendingRes.results || [])) {
    history[String(r.id)] = {
      id: r.id,
      name: r.name,
      website_id: WEBSITE_ID,
      status: 'pending',
      updated_at: new Date().toISOString()
    };
  }
  for (const r of (declinedRes.results || [])) {
    history[String(r.id)] = {
      id: r.id,
      name: r.name,
      website_id: WEBSITE_ID,
      status: 'declined',
      updated_at: new Date().toISOString()
    };
  }
  saveHistory(historyData);

  // 2. Query high-performing campaigns from catalog across 200 offers
  const catalogRes = await apiGet(token, `/advcampaigns/?limit=200&has_moderation=1`);
  const candidates = (catalogRes.results || []).filter(c => {
    const cid = String(c.id);
    if (excludeSet.has(c.id)) return false;
    if (c.status !== 'active') return false;
    if (isBannedRuByKz(c)) return false;
    if (BANNED_OFFER_KEYWORDS.test(c.name || '')) return false;

    // Check persistent history and cooldowns
    const record = history[cid];
    if (record) {
      if (record.status === 'active' || record.status === 'pending') {
        return false;
      }
      if (record.status === 'declined') {
        const lastTime = new Date(record.updated_at || record.applied_at || 0).getTime();
        if (Date.now() - lastTime < 90 * 24 * 60 * 60 * 1000) return false; // 90 days cooldown
      }
      if (record.status === 'submitted') {
        const lastTime = new Date(record.applied_at || 0).getTime();
        if (Date.now() - lastTime < 30 * 24 * 60 * 60 * 1000) return false; // 30 days cooldown for submitted
      }
      if (record.status === 'failed' && (record.attempts || 0) >= 3) {
        const lastTime = new Date(record.last_attempt_at || 0).getTime();
        if (Date.now() - lastTime < 14 * 24 * 60 * 60 * 1000) return false; // 14 days cooldown for repeated failures
      }
    }

    // Must have commercial viability (CR > 0 or EPC > 0 or Rating >= 1)
    return (parseFloat(c.cr || 0) > 0 || parseFloat(c.epc || 0) > 0 || parseFloat(c.rating || 0) >= 1);
  });

  log(`Discovered ${candidates.length} qualified candidate programs matching Target GEO & conversion criteria.`);

  if (candidates.length === 0) {
    log('No new candidate programs to apply to at this time.');
    return;
  }

  // Filter out recently attempted IDs so we never get stuck on the same 5 pending offers
  const attemptedFile = path.resolve(__dirname, '../artifacts_admitad/attempted_applications.json');
  let attemptedIds = new Set();
  if (fs.existsSync(attemptedFile)) {
    try { attemptedIds = new Set(JSON.parse(fs.readFileSync(attemptedFile, 'utf8'))); } catch {}
  }
  const freshCandidates = candidates.filter(c => !attemptedIds.has(String(c.id)));
  const pool = freshCandidates.length > 0 ? freshCandidates : candidates;

  // Sort by Rule 9 Composite Opportunity Score descending
  pool.sort((a, b) => calculateGeoOpportunityScore(b) - calculateGeoOpportunityScore(a));

  const batch = pool.slice(0, maxApplications);
  batch.forEach(b => attemptedIds.add(String(b.id)));
  try {
    fs.mkdirSync(path.dirname(attemptedFile), { recursive: true });
    fs.writeFileSync(attemptedFile, JSON.stringify(Array.from(attemptedIds), null, 2));
  } catch {}
  log(`Selected top ${batch.length} campaigns for application:`);
  batch.forEach(b => {
    const score = calculateGeoOpportunityScore(b).toFixed(1);
    const regs = (b.regions || []).map(r => r.region || r).slice(0, 4).join(',');
    log(`  ⭐ ${b.name} (ID: ${b.id}) | Score: ${score} | CR: ${b.cr}% | EPC: ${b.epc} | Regs: [${regs}]`);
  });

  // 2.5 Fast API-first application pass (POST /advcampaigns/{id}/attach/{website_id}/)
  let appliedSuccessCount = 0;
  const remainingForBrowser = [];
  for (const camp of batch) {
    const cid = String(camp.id);
    history[cid] = history[cid] || { id: camp.id, name: camp.name, website_id: WEBSITE_ID, attempts: 0 };
    history[cid].attempts = (history[cid].attempts || 0) + 1;
    history[cid].last_attempt_at = new Date().toISOString();
    try {
      const attachUrl = `https://api.admitad.com/advcampaigns/${camp.id}/attach/${WEBSITE_ID}/`;
      const res = await fetch(attachUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          comment: 'PromoRadar verified affiliate coupon & deal portal (organic SEO, comparison hubs, and direct merchant traffic).'
        })
      });
      if (res.ok) {
        log(`✅ [API] Applied to ${camp.name} (ID: ${camp.id})`);
        history[cid].status = 'applied_api';
        history[cid].updated_at = new Date().toISOString();
        appliedSuccessCount++;
        saveHistory(historyData);
      } else {
        const errText = await res.text().catch(() => '');
        log(`ℹ️ [API] ${camp.name} (ID: ${camp.id}) returned HTTP ${res.status}: ${errText.slice(0, 120)}`);
        remainingForBrowser.push(camp);
      }
    } catch (e) {
      log(`⚠️ [API] Error for ${camp.name} (ID: ${camp.id}): ${e.message}`);
      remainingForBrowser.push(camp);
    }
  }

  if (remainingForBrowser.length === 0) {
    log(`🎉 All ${appliedSuccessCount} applications completed via Admitad REST API without launching browser!`);
    return;
  }

  // 3. Launch Playwright only for remaining programs
  const launchOpts = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  };
  if (process.platform === 'win32' && fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')) {
    launchOpts.executablePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  }

  const browser = await chromium.launch(launchOpts);
  const context = await browser.newContext({
    storageState: STATE_FILE,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();

  for (const camp of remainingForBrowser) {
    const cid = String(camp.id);
    const offerUrl = `https://store.admitad.com/ru/webmaster/websites/${WEBSITE_ID}/offers/${camp.id}/`;
    log(`Navigating to program page: ${camp.name} (ID: ${camp.id}) -> ${offerUrl}`);

    history[cid] = history[cid] || { id: camp.id, name: camp.name, website_id: WEBSITE_ID, attempts: 0 };
    history[cid].attempts = (history[cid].attempts || 0) + 1;
    history[cid].last_attempt_at = new Date().toISOString();

    try {
      await page.goto(offerUrl, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await page.waitForTimeout(3000);
      await dismissOverlays(page);

      // Check if button "Подать заявку" / "Подключиться" / join_dialog exists
      const joinBtn = page.locator('button.join_dialog, button:has-text("Подать заявку"), button:has-text("Подключиться")').first();
      
      const isVisible = await joinBtn.isVisible({ timeout: 5000 }).catch(() => false);
      if (!isVisible) {
        log(`ℹ️ Join button not visible for ${camp.name} (ID: ${camp.id}). May already be pending/joined.`);
        history[cid].status = 'pending_or_joined';
        history[cid].updated_at = new Date().toISOString();
        saveHistory(historyData);
        continue;
      }

      log(`👉 Clicking Join button for ${camp.name}...`);
      await joinBtn.click({ force: true });
      await page.waitForTimeout(2000);

      const dialog = page.locator('.advcampaign-join-dialog, .modal, [role="dialog"]').first();
      if (!(await dialog.isVisible({ timeout: 4000 }).catch(() => false))) {
        log(`⚠️ Join dialog did not appear for ${camp.name}`);
        history[cid].status = 'failed';
        history[cid].last_error = 'dialog_not_opened';
        saveHistory(historyData);
        continue;
      }

      // If traffic description textarea exists, fill it with professional conversion copy
      const textarea = dialog.locator('textarea').first();
      if (await textarea.isVisible().catch(() => false)) {
        const promoDesc = `PromoRadar (https://promoradar.store) is an automated coupon, promo codes, and deals curation portal. We drive high-intent, targeted buyer traffic to promotional discounts, vouchers, and seasonal sales.`;
        await textarea.fill(promoDesc);
        log('Filled traffic source description in dialog.');
        await page.waitForTimeout(500);
      }

      // Check all visible unchecked checkboxes in dialog
      const checkboxes = dialog.locator('input[type="checkbox"]');
      const cbCount = await checkboxes.count().catch(() => 0);
      for (let ci = 0; ci < cbCount; ci++) {
        const cb = checkboxes.nth(ci);
        if (await cb.isVisible().catch(() => false)) {
          const isChecked = await cb.isChecked().catch(() => false);
          if (!isChecked) {
            await cb.check({ force: true }).catch(() => {});
            await page.waitForTimeout(300);
          }
        }
      }

      // Trigger submit via AngularJS connectWebsite or native click
      log(`Submitting application for ${camp.name}...`);
      const submitResult = await page.evaluate(() => {
        const btn = document.querySelector('.mod-rules__cta_primary, button.ga-join-btn, .advcampaign-join-dialog button.mod-rules__cta_primary') ||
                    Array.from(document.querySelectorAll('.advcampaign-join-dialog button, [role="dialog"] button')).find(b => {
                      const t = (b.innerText || '').trim();
                      return t === 'Принять' || t === 'Подать заявку' || t === 'Подключиться' || t === 'Согласен';
                    });
        if (!btn) return { error: 'No submit button found' };

        if (window.angular) {
          try {
            const scope = window.angular.element(btn).scope();
            if (scope && typeof scope.connectWebsite === 'function') {
              scope.$apply(() => { scope.connectWebsite(); });
              return { success: true, method: 'angular_connectWebsite' };
            }
          } catch (e) {
            // fallback to click
          }
        }

        btn.click();
        return { success: true, method: 'dom_click' };
      });

      await page.waitForTimeout(3000);

      // Verify that dialog closed (removed or hidden) or success toast appeared
      const isClosed = await page.waitForFunction(() => {
        const d = document.querySelector('.advcampaign-join-dialog, .modal, [role="dialog"]');
        const toast = document.querySelector('.notification-success, .alert-success, [class*="success"]');
        const isHidden = !d || d.offsetParent === null || getComputedStyle(d).display === 'none';
        return isHidden || !!toast;
      }, { timeout: 6000 }).catch(() => false);

      if (isClosed) {
        log(`✅ Successfully submitted application for ${camp.name}! (method: ${submitResult?.method || 'direct'})`);
        appliedSuccessCount++;
        history[cid].status = 'submitted';
        history[cid].applied_at = new Date().toISOString();
        history[cid].updated_at = new Date().toISOString();
        saveHistory(historyData);

        // Alert via Telegram to Administrator chat
        const score = calculateGeoOpportunityScore(camp).toFixed(1);
        const alertMsg = `
🚀 <b>[ADMITAD: ПОДАНА НОВАЯ ЗАЯВКА НА ОФФЕР]</b>
━━━━━━━━━━━━━━━━━━
💼 <b>Программа:</b> ${camp.name} (ID: <code>${camp.id}</code>)
🌐 <b>Сайт рекламодателя:</b> <a href="${camp.site_url}">${camp.site_url}</a>
⭐ <b>Рейтинг:</b> ${camp.rating || 'N/A'}★ | <b>CR:</b> ${camp.cr || 0}% | <b>EPC:</b> ${camp.epc || 0}
🎯 <b>GEO-Weighted Score:</b> <code>${score}</code> (Tier 1/2)
Площадка: PromoRadar (ID: <code>${WEBSITE_ID}</code>)
━━━━━━━━━━━━━━━━━━
⚡ <i>Заявка успешно отправлена на модерацию в Admitad!</i>
        `.trim();
        await sendTelegramAlert(alertMsg);
      } else {
        log(`⚠️ Dialog remained open after click for ${camp.name}. Submission not confirmed.`);
        history[cid].status = 'failed';
        history[cid].last_error = 'dialog_not_closed';
        history[cid].last_attempt_at = new Date().toISOString();
        history[cid].attempts = (history[cid].attempts || 0) + 3; // Put immediately into cooldown to prevent repeating every cycle
        saveHistory(historyData);
        await page.keyboard.press('Escape');
      }

    } catch (err) {
      log(`Error applying to ${camp.name} (${camp.id}): ${err.message}`);
      history[cid].status = 'error';
      history[cid].last_error = err.message;
      saveHistory(historyData);
    }

    await page.waitForTimeout(2000);
  }

  await browser.close();
  historyData.last_run = new Date().toISOString();
  saveHistory(historyData);
  log(`🎉 Application batch complete. Successfully applied to ${appliedSuccessCount} programs.`);
  return { appliedCount: appliedSuccessCount };
}

if (require.main === module) {
  runAutoApplier().catch(err => {
    console.error('Fatal error in auto applier:', err);
    process.exit(1);
  });
}

module.exports = { runAutoApplier, calculateGeoOpportunityScore, isBannedRuByKz };
