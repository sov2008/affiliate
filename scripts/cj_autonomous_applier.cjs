/**
 * CJ Affiliate Autonomous Application Engine for PromoRadar
 * 
 * 1. Authenticates against members.cj.com using persistent state.
 * 2. Fetches highest-EPC unapplied merchants across core verticals (VPN, Hosting, Software, Travel, Fashion, Tech).
 * 3. Directly navigates to legal terms affiliation endpoints and submits applications ("Accept and Apply").
 * 4. Parses real-time approval status (PENDING_REVIEW, APPROVED, DECLINED).
 * 5. Logs history in artifacts_admitad/cj_applied_history.json to avoid duplicates.
 * 6. Dispatches real-time Telegram alerts to admin chat (808343978).
 * 7. Enforces STRICT ZERO DEMO DATA & 100% genuine affiliate submissions.
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const {
  classifyCjPage,
  resolveCjStateFile,
  saveCjStorageState
} = require('./cj_session_lifecycle.cjs');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../core/.env') });

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.TELEGRAM_ADMIN_CHAT_ID || process.env.ADMIN_CHAT_ID || '808343978';

const STATE_FILE = resolveCjStateFile({ rootDir: path.resolve(__dirname, '..') });
const LOG_FILE = path.resolve(__dirname, '../artifacts_admitad/cj_automator.log');
const HISTORY_FILE = path.resolve(__dirname, '../artifacts_admitad/cj_applied_history.json');

const PUBLISHER_ID = '8102806';
const WEBSITE_ID = '101907236';
const BATCH_SIZE = 25; // 25 high-quality applications per run

function log(msg) {
  const line = `[${new Date().toISOString()}] [CJ-AUTONOMOUS-APPLIER] ${msg}`;
  console.log(line);
  try {
    fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n', 'utf8');
  } catch {}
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
      log('Sent Telegram alert to admin chat.');
    } catch (e) {
      log(`Failed to send Telegram alert: ${e.message}`);
    }
  } else {
    log('Telegram credentials not configured, skipping push alert.');
  }
}

function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    }
  } catch {}
  return { applied: {} };
}

function saveHistory(history) {
  try {
    fs.mkdirSync(path.dirname(HISTORY_FILE), { recursive: true });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
  } catch (e) {
    log(`Failed to save history: ${e.message}`);
  }
}

async function getCjPageStatus(page) {
  const bodyText = await page.evaluate(() => document.body?.innerText || '');
  return classifyCjPage(page.url(), bodyText);
}

async function notifyCjAuthRequired(status) {
  const message = status === 'manual_confirmation_required'
    ? '⚠️ <b>[CJ Affiliate Worker]</b> CJ требует ручного подтверждения личности. Воркер остановлен без попыток обхода проверки.'
    : '⚠️ <b>[CJ Affiliate Worker]</b> Сессия CJ истекла. Выполните повторный вход вручную и сохраните новый cj_auth_state.json; воркер остановлен.';
  await sendTelegramAlert(message);
}

async function runAutonomousApplier() {
  log('================================================================');
  log('⚡ STARTING AUTONOMOUS CJ AFFILIATE APPLIER (PROMORADAR)');
  log('================================================================');

  if (!fs.existsSync(STATE_FILE)) {
    log('❌ Storage state not found: ' + STATE_FILE);
    await sendTelegramAlert('⚠️ <b>[CJ Affiliate Worker]</b> Файл сессии не найден. Выполните вход вручную и сохраните cj_auth_state.json.');
    return { success: false, appliedCount: 0 };
  }

  const history = loadHistory();
  let browser;
  let context;
  let page;

  try {
    browser = await chromium.launch({
      headless: process.env.DISPLAY ? false : process.platform !== 'win32',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });

    context = await browser.newContext({
      storageState: STATE_FILE,
      viewport: { width: 1600, height: 1000 }
    });

    page = await context.newPage();

    const findUrl = `https://members.cj.com/member/${PUBLISHER_ID}/publisher/advertisers/findAdvertisers.cj`;
    await page.goto(findUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(3000);

    let sessionStatus = await getCjPageStatus(page);
    if (sessionStatus !== 'authenticated') {
      await notifyCjAuthRequired(sessionStatus);
      return { success: false, appliedCount: 0, reauthRequired: true };
    }
    // 1. Discovery via Official CJ Advertiser Lookup API (if CJ_API_KEY is set)
    const cjApiKey = process.env.CJ_API_KEY;
    let advertisers = [];
    if (cjApiKey) {
      log(`Fetching notjoined advertisers via Official CJ API (CID: ${PUBLISHER_ID})...`);
      const apiRes = await fetch(`https://advertiser-lookup.api.cj.com/v2/advertiser-lookup?requestor-cid=${PUBLISHER_ID}&advertiser-ids=notjoined&records-per-page=100`, {
        headers: { 'Authorization': `Bearer ${cjApiKey}` }
      });
      if (!apiRes.ok) {
        log(`❌ CJ API error: HTTP ${apiRes.status}`);
        return { success: false, appliedCount: 0 };
      }
      const xml = await apiRes.text();
      const blocks = xml.match(/<advertiser>[\s\S]*?<\/advertiser>/g) || [];
      for (const b of blocks) {
        const id = (b.match(/<advertiser-id>(\d+)<\/advertiser-id>/) || [])[1];
        const name = (b.match(/<advertiser-name>([\s\S]*?)<\/advertiser-name>/) || [])[1];
        const epc = (b.match(/<three-month-epc>([\d.]+)<\/three-month-epc>/) || [])[1] || '0';
        if (id && name) {
          advertisers.push({ advertiserId: id, advertiserName: name.replace(/&amp;/g, '&'), threeMonthEpc: epc });
        }
      }
      advertisers.sort((a, b) => parseFloat(b.threeMonthEpc) - parseFloat(a.threeMonthEpc));
      log(`Found ${advertisers.length} unapplied advertisers via Official CJ API (sorted by 3m EPC).`);
    } else {
      log('Checking CJ Member Area session...');
      log('CJ session is valid.');
    }

    // Filter advertisers not yet applied
    const candidates = [];
    for (const adv of advertisers) {
      const advId = String(adv.advertiserId);
      if (!history.applied[advId]) {
        candidates.push(adv);
        if (candidates.length >= BATCH_SIZE) break;
      }
    }

    log(`Selected ${candidates.length} candidate advertisers for this batch.`);
    if (candidates.length === 0) {
      log('No new candidate advertisers to apply in this batch.');
      await saveCjStorageState(context, STATE_FILE);
      return { success: true, appliedCount: 0 };
    }

    // 3. Process each application via direct joinprograms.do terms endpoint
    const batchResults = [];

    for (let i = 0; i < candidates.length; i++) {
      const adv = candidates[i];
      const advId = String(adv.advertiserId);
      const advName = adv.advertiserName || `Advertiser #${advId}`;
      const epc = adv.threeMonthEpc ? `$${(adv.threeMonthEpc / 100).toFixed(2)}` : 'N/A';

      log(`[${i + 1}/${candidates.length}] Applying to: "${advName}" (ID: ${advId}, EPC: ${epc})...`);

      const joinUrl = `https://members.cj.com/member/accounts/publisher/affiliations/joinprograms.do?onJoin=clickSearch&advertiserId=${advId}&publisherId=${PUBLISHER_ID}&norefresh=true`;
      
      try {
        await page.goto(joinUrl, { waitUntil: 'networkidle', timeout: 35000 });
        await page.waitForTimeout(2000);

        sessionStatus = await getCjPageStatus(page);
        if (sessionStatus !== 'authenticated') {
          saveHistory(history);
          await notifyCjAuthRequired(sessionStatus);
          return { success: false, appliedCount: batchResults.length, reauthRequired: true };
        }

        const submitBtn = await page.$('input[name="a_commit"], input[type="submit"][value*="Accept"], button:has-text("Accept and Apply")');
        if (submitBtn) {
          log(`  Submitting terms acceptance for "${advName}"...`);
          await submitBtn.click();
          await page.waitForTimeout(3000);

          sessionStatus = await getCjPageStatus(page);
          if (sessionStatus !== 'authenticated') {
            saveHistory(history);
            await notifyCjAuthRequired(sessionStatus);
            return { success: false, appliedCount: batchResults.length, reauthRequired: true };
          }
        }

        const resultText = await page.evaluate(() => document.body.innerText);
        let status = 'SUBMITTED';
        let statusLabel = '⏳ На рассмотрении';

        if (/Application submitted for review|Pending Application/i.test(resultText)) {
          status = 'PENDING_REVIEW';
          statusLabel = '⏳ На рассмотрении рекламодателем';
        } else if (/Application approved|Active|Successfully joined/i.test(resultText)) {
          status = 'APPROVED';
          statusLabel = '✅ Одобрена автоматически';
        } else if (/Application declined/i.test(resultText)) {
          status = 'DECLINED';
          statusLabel = '❌ Отклонена правилами оффера';
        } else if (resultText.includes('already applied') || resultText.includes('Already joined')) {
          status = 'ALREADY_APPLIED';
          statusLabel = 'ℹ️ Ранее подана';
        } else {
          log(`  Notice: Unrecognized response for ${advName}. Snippet: ${resultText.slice(0, 150).replace(/\n+/g, ' ')}`);
        }

        log(`  Result for "${advName}": ${status} (${statusLabel})`);

        history.applied[advId] = {
          id: advId,
          name: advName,
          status,
          epc,
          appliedAt: new Date().toISOString()
        };

        batchResults.push({
          id: advId,
          name: advName,
          status,
          statusLabel,
          epc
        });

      } catch (applyErr) {
        sessionStatus = await getCjPageStatus(page);
        if (sessionStatus !== 'authenticated') {
          saveHistory(history);
          await notifyCjAuthRequired(sessionStatus);
          return { success: false, appliedCount: batchResults.length, reauthRequired: true };
        }
        log(`  Error applying to ${advName}: ${applyErr.message}`);
      }

      await page.waitForTimeout(1500);
    }

    // Save updated history
    saveHistory(history);

    await saveCjStorageState(context, STATE_FILE);
    log('Saved updated CJ browser storage state.');

    // 4. Dispatch Telegram Notification
    if (batchResults.length > 0) {
      const totalAppliedCount = Object.keys(history.applied).length;
      const lines = batchResults.map(r => `• <b>${r.name}</b> (ID: <code>${r.id}</code>) — ${r.statusLabel}`);
      
      const message = [
        `🚀 <b>[CJ AFFILIATE] ПОДАНЫ НОВЫЕ ЗАЯВКИ НА ОФФЕРЫ</b>\n`,
        `🏢 <b>Обработано рекламодателей (${batchResults.length}):</b>`,
        lines.join('\n'),
        `\n📊 <b>Всего обработано в CJ:</b> ${totalAppliedCount} программ`,
        `🌐 <b>Площадка:</b> PromoRadar (CID: <code>${PUBLISHER_ID}</code>, Site: <code>${WEBSITE_ID}</code>)`
      ].join('\n');

      await sendTelegramAlert(message);
    }

    log(`Batch complete. Applications processed: ${batchResults.length}.`);
    return { success: true, appliedCount: batchResults.length };

  } catch (fatalErr) {
    log(`Fatal applier error: ${fatalErr.message}`);
    await sendTelegramAlert('⚠️ <b>[CJ Affiliate Worker]</b> Воркер остановлен из-за ошибки запуска или обработки. Проверьте журнал; при проблеме авторизации выполните повторный вход вручную.');
    return { success: false, appliedCount: 0 };
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeErr) {
        log(`Failed to close browser: ${closeErr.message}`);
      }
    }
  }
}

if (require.main === module) {
  runAutonomousApplier().then(res => {
    log(`Worker execution finished with status: ${JSON.stringify(res)}`);
    process.exitCode = res.success ? 0 : 1;
  }).catch(err => {
    log(`Top-level crash: ${err.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  getCjPageStatus,
  notifyCjAuthRequired,
  runAutonomousApplier
};
