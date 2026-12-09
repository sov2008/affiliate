const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || process.env.ADMIN_CHAT_ID;

if (!BOT_TOKEN || !CHAT_ID) {
  console.error('❌ Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
  process.exit(1);
}

function getCatalogStats() {
  const statePath = path.resolve(__dirname, '../artifacts_admitad/promoradar_sync_state.json');
  let storesCount = 0;
  let dealsCount = 0;
  let lastSync = 'n/a';

  if (fs.existsSync(statePath)) {
    try {
      const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      storesCount = state.storesCount || state.totalStores || 0;
      dealsCount = state.dealsCount || state.totalDeals || 0;
      lastSync = state.lastSyncAt || state.updatedAt || 'n/a';
    } catch {}
  }

  if (!storesCount || !dealsCount) {
    const couponsPath = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
    if (fs.existsSync(couponsPath)) {
      const content = fs.readFileSync(couponsPath, 'utf8');
      const storeMatches = content.match(/"slug":\s*"/g);
      const dealMatches = content.match(/"dealId":\s*"|"id":\s*"/g);
      if (storeMatches) storesCount = storeMatches.length;
      if (dealMatches) dealsCount = dealMatches.length;
    }
  }

  return { storesCount, dealsCount, lastSync };
}

function getPm2Status() {
  try {
    const raw = execSync('pm2 jlist', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const list = JSON.parse(raw);
    const online = list.filter((p) => p.pm2_env?.status === 'online').length;
    const errored = list.filter((p) => p.pm2_env?.status !== 'online').map((p) => p.name);
    const ssr = list.find((p) => p.name === 'promoradar-ssr');
    const ssrMemMb = ssr?.monit?.memory ? Math.round(ssr.monit.memory / 1024 / 1024) : 0;
    return { total: list.length, online, errored, ssrMemMb };
  } catch {
    return { total: 0, online: 0, errored: ['pm2_unavailable'], ssrMemMb: 0 };
  }
}

async function main() {
  const catalog = getCatalogStats();
  const pm2 = getPm2Status();

  const pm2Line = pm2.errored.length === 0
    ? `✅ PM2: ${pm2.online}/${pm2.total} online (promoradar-ssr: ${pm2.ssrMemMb} MB)`
    : `⚠️ PM2: ${pm2.online}/${pm2.total} online | Сбой: ${pm2.errored.join(', ')}`;

  const text = [
    `📊 <b>PromoRadar — Ежедневная сводка</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `🏪 <b>Магазинов в каталоге:</b> ${catalog.storesCount}`,
    `🎟️ <b>Активных купонов и акций:</b> ${catalog.dealsCount}`,
    `🕒 <b>Последняя синхронизация:</b> <code>${catalog.lastSync}</code>`,
    ``,
    `🖥️ <b>Состояние сервера:</b>`,
    pm2Line,
  ].join('\n');

  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  const data = await res.json();
  if (!data.ok) {
    console.error('❌ Telegram error:', data);
    process.exit(1);
  }
  console.log('✅ Daily digest sent to Telegram.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

