const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const AWIN_API_TOKEN = process.env.AWIN_API_TOKEN;
const AWIN_PUBLISHER_ID = process.env.AWIN_PUBLISHER_ID || '3148787';
const MANIFEST_PATH = path.join(__dirname, 'awin_pipeline_manifest.json');
const OPPS_PATH = path.join(__dirname, 'awin_top_opportunities.json');
const CHECKED_IDS_PATH = path.join(__dirname, '..', 'artifacts_awin', 'awin_checked_ids.json');

const BANNED_REGIONS = new Set(['RU', 'BY', 'KZ']);
const TIER1_TIER2_REGIONS = new Set(['US', 'GB', 'CA', 'DE', 'FR', 'ES', 'IT', 'NL', 'PL', 'CZ', 'AU', 'AE', 'SA', 'UA', 'BR', 'MX']);

function log(msg) {
  console.log(`[${new Date().toISOString()}] [AWIN-SYNC] ${msg}`);
}

async function fetchAwinJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${AWIN_API_TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Awin API HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

function isBannedProgram(prog) {
  const region = (prog.primaryRegion?.countryCode || '').toUpperCase();
  if (BANNED_REGIONS.has(region)) return true;
  const domain = (prog.displayUrl || prog.clickThroughUrl || '').toLowerCase();
  return /\.(ru|by|su|kz)(\/|$)/i.test(domain);
}

async function runAwinSyncCycle() {
  if (!AWIN_API_TOKEN) {
    log('⚠️ Missing AWIN_API_TOKEN in .env');
    return { newlyOnboarded: 0 };
  }

  log(`🚀 Starting Awin catalog sync for Publisher ${AWIN_PUBLISHER_ID}...`);

  const joined = await fetchAwinJson(
    `https://api.awin.com/publishers/${AWIN_PUBLISHER_ID}/programmes?relationship=joined`
  );

  // Scout top Tier-1/Tier-2 notjoined opportunities for auto-applier
  try {
    const notJoined = await fetchAwinJson(
      `https://api.awin.com/publishers/${AWIN_PUBLISHER_ID}/programmes?relationship=notjoined`
    );
    if (Array.isArray(notJoined)) {
      let checkedIds = new Set();
      try {
        if (fs.existsSync(CHECKED_IDS_PATH)) {
          checkedIds = new Set(JSON.parse(fs.readFileSync(CHECKED_IDS_PATH, 'utf8')));
        }
      } catch {}

      const topOpps = notJoined
        .filter(p => {
          if (checkedIds.has(p.id)) return false;
          const cc = (p.primaryRegion?.countryCode || '').toUpperCase();
          return TIER1_TIER2_REGIONS.has(cc) && !isBannedProgram(p) && p.displayUrl;
        })
        .slice(0, 100)
        .map(p => ({
          id: p.id,
          name: p.name,
          region: p.primaryRegion?.countryCode,
          url: p.displayUrl,
          joinUrl: `https://ui.awin.com/awin/publisher/${AWIN_PUBLISHER_ID}/advertiser/${p.id}/profile`
        }));
      fs.writeFileSync(OPPS_PATH, JSON.stringify(topOpps, null, 2));
      for (const o of topOpps) checkedIds.add(o.id);
      fs.mkdirSync(path.dirname(CHECKED_IDS_PATH), { recursive: true });
      fs.writeFileSync(CHECKED_IDS_PATH, JSON.stringify([...checkedIds], null, 2));
      log(`🎯 Scouted ${topOpps.length} new Tier-1/Tier-2 Awin opportunities (total checked: ${checkedIds.size}) -> ${OPPS_PATH}`);
    }
  } catch (err) {
    log(`⚠️ Could not scout notjoined Awin programmes: ${err.message}`);
  }

  const programs = Array.isArray(joined) ? joined.filter(p => !isBannedProgram(p)) : [];
  log(`✅ Found ${programs.length} joined Awin programmes (excluding RU/BY/KZ).`);

  if (programs.length === 0) {
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify({ updatedAt: new Date().toISOString(), offers: [] }, null, 2));
    log('ℹ️ No joined programmes yet. Approve/join programmes in Awin UI to start ingesting offers.');
    return { newlyOnboarded: 0 };
  }

  const offers = [];
  for (const prog of programs) {
    const slug = (prog.name || `awin-${prog.id}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    offers.push({
      id: `awin-${prog.id}`,
      advertiserId: prog.id,
      storeName: prog.name,
      slug,
      websiteUrl: prog.displayUrl || '',
      trackingUrl: prog.clickThroughUrl || '',
      region: prog.primaryRegion?.countryCode || 'GLOBAL',
      currency: prog.currencyCode || 'USD',
      source: 'awin'
    });

    // Respect Awin API rate limits
    await new Promise(r => setTimeout(r, 400));
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify({
    updatedAt: new Date().toISOString(),
    publisherId: AWIN_PUBLISHER_ID,
    totalJoined: programs.length,
    offers
  }, null, 2));

  log(`💾 Saved ${offers.length} Awin offers to ${MANIFEST_PATH}`);
  return { newlyOnboarded: offers.length };
}

if (require.main === module) {
  runAwinSyncCycle().catch(err => {
    console.error('[AWIN-SYNC] Fatal error:', err.message);
    process.exit(1);
  });
}

module.exports = { runAwinSyncCycle };
