#!/usr/bin/env node
/**
 * Automated Brand Logo Harvester for PromoRadar
 * Ensures 100% of active deal brands have a valid local logo in deals-portal/public/logos/
 */
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
const DOMAINS_FILE = path.resolve(__dirname, '../deals-portal/src/data/storeDomains.ts');
const LOGOS_DIR = path.resolve(__dirname, '../deals-portal/public/logos');

if (!fs.existsSync(LOGOS_DIR)) fs.mkdirSync(LOGOS_DIR, { recursive: true });

function loadCouponsAndStores() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const cMatch = raw.match(/export const COUPONS_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
  const coupons = cMatch ? eval(`(${cMatch[1]})`) : [];
  const today = new Date().toISOString().slice(0, 10);
  const activeCoupons = coupons.filter((c) => c && c.storeSlug && (!c.expiryDate || c.expiryDate >= today));

  const domRaw = fs.existsSync(DOMAINS_FILE) ? fs.readFileSync(DOMAINS_FILE, 'utf8') : '';
  const domMatch = domRaw.match(/export const STORE_DOMAINS_MAP[^=]*=\s*(\{[\s\S]*?\n\});/);
  const domainsMap = domMatch ? eval(`(${domMatch[1]})`) : {};

  return { activeCoupons, domainsMap };
}

function hasLocalLogo(slug) {
  for (const ext of ['png', 'svg', 'webp', 'jpg']) {
    const p = path.join(LOGOS_DIR, `${slug}.${ext}`);
    if (fs.existsSync(p) && fs.statSync(p).size > 100) return true;
  }
  return false;
}

async function fetchLogoForDomain(domain) {
  const urls = [
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('image')) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      // Skip tiny/generic placeholder favicons (< 300 bytes)
      if (buf.length < 300) continue;
      return buf;
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  const { activeCoupons, domainsMap } = loadCouponsAndStores();
  const slugToDomain = new Map();

  for (const c of activeCoupons) {
    const slug = (c.storeSlug || '').toLowerCase();
    if (!slug) continue;
    if (!slugToDomain.has(slug)) {
      let domain = domainsMap[slug] || '';
      if (!domain && c.affiliateUrl) {
        try {
          const u = new URL(c.affiliateUrl);
          if (!u.hostname.includes('admitad') && !u.hostname.includes('cj.com') && !u.hostname.includes('awin')) {
            domain = u.hostname.replace(/^www\./, '');
          }
        } catch {}
      }
      if (!domain) domain = `${slug.replace(/-/g, '')}.com`;
      slugToDomain.set(slug, domain);
    }
  }

  const missing = [];
  for (const [slug, domain] of slugToDomain.entries()) {
    if (!hasLocalLogo(slug)) missing.push({ slug, domain });
  }

  console.log(`🔍 Active deal brands: ${slugToDomain.size}, missing local logos: ${missing.length}`);

  let harvested = 0;
  let failed = 0;
  const CONCURRENCY = 8;

  for (let i = 0; i < missing.length; i += CONCURRENCY) {
    const batch = missing.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async ({ slug, domain }) => {
        const buf = await fetchLogoForDomain(domain);
        if (buf) {
          fs.writeFileSync(path.join(LOGOS_DIR, `${slug}.png`), buf);
          harvested++;
        } else {
          failed++;
        }
      })
    );
  }

  console.log(`✅ Logo harvest complete: harvested=${harvested}, failed=${failed}, total_active=${slugToDomain.size}`);
}

main().catch((e) => {
  console.error('❌ sync_brand_logos failed:', e);
  process.exit(1);
});

