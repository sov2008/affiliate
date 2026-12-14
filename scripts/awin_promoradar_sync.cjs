const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const AWIN_API_TOKEN = process.env.AWIN_API_TOKEN;
const AWIN_PUBLISHER_ID = process.env.AWIN_PUBLISHER_ID || '3148787';
const MANIFEST_PATH = path.join(__dirname, 'awin_pipeline_manifest.json');

const BANNED_REGIONS = new Set(['RU', 'BY', 'KZ']);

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
