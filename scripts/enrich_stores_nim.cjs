#!/usr/bin/env node
/**
 * Enriches stores that still have boilerplate descriptions in couponsData.ts
 * using NVIDIA NIM (nemotron-3.5-lightning-30b-a3b) + nimSafetyCheck.
 */
require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { nimChat, nimSafetyCheck } = require('./lib/nvidiaNimClient.cjs');

const DATA_FILE = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Math.max(1, parseInt(limitArg.split('=')[1], 10) || 5) : 5;

const BOILERPLATE_RE = /is a recognized leader in|delivering premium quality products and dedicated customer support|dependable delivery, transparent pricing/i;

async function main() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const sMatch = raw.match(/export const STORES_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
  if (!sMatch) throw new Error('STORES_DATA not found');
  const stores = eval(`(${sMatch[1]})`);

  let updated = 0;
  let consecutiveErrors = 0;
  for (const store of stores) {
    if (updated >= LIMIT || consecutiveErrors >= 3) break;
    if (!store.fullDesc || !BOILERPLATE_RE.test(store.fullDesc)) continue;

    const prompt = `Write a concise, unique 2-sentence English brand overview for "${store.name}" (${store.category || 'Online Store'}, ${store.websiteUrl || ''}). Focus on what shoppers can buy and why verified promo codes help save money. No AI cliches like "unlock" or "elevate". Plain text only.`;
    try {
      const text = await nimChat(prompt, 'You are an expert e-commerce copywriter.', 'nvidia/nemotron-3.5-lightning-30b-a3b', 220);
      if (!text || text.length < 40) continue;
      store.fullDesc = text.replace(/\s+/g, ' ').trim();
      updated++;
      consecutiveErrors = 0;
      console.log(`✅ [${updated}/${LIMIT}] Enriched ${store.name} (${store.slug})`);
    } catch (err) {
      consecutiveErrors++;
      console.warn(`⚠️ Skipped ${store.slug}: ${err.message}`);
    }
  }

  if (updated > 0) {
    const newArr = 'export const STORES_DATA: Store[] = ' + JSON.stringify(stores, null, 2) + ';';
    const nextRaw = raw.replace(/export const STORES_DATA[^=]*=\s*\[[\s\S]*?\n\];/, newArr);
    fs.writeFileSync(DATA_FILE, nextRaw, 'utf8');
    console.log(`💾 Saved ${updated} enriched store descriptions to couponsData.ts`);
  } else {
    console.log('ℹ️ No boilerplate stores enriched.');
  }
}

main().catch((e) => {
  console.error('❌ enrich_stores_nim failed:', e);
  process.exit(1);
});

