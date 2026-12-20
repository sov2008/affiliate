/**
 * PromoRadar Safe Catalog Audit Failure Cleanup Script
 *
 * Reads:  artifacts_admitad/affiliate_links_audit_report.json
 * Target: deals-portal/src/data/couponsData.ts (ONLY when --apply is explicitly passed)
 *
 * Usage:
 *   node scripts/fix_catalog_audit_failures.cjs           # --dry-run (default, safe)
 *   node scripts/fix_catalog_audit_failures.cjs --dry-run # explicit dry-run
 *   node scripts/fix_catalog_audit_failures.cjs --apply   # apply safe UTM fallbacks & approved fixes
 *
 * Guarantees:
 * - Idempotent: running twice produces zero additional changes.
 * - Never touches RU/BY/KZ ban filters.
 * - Preserves subid=promoradar_hub on valid tracking links.
 * - Only replaces confirmed dead links (404/410/DNS/5xx/400/blank) with official websiteUrl + PromoRadar UTM.
 */

const fs = require('fs');
const path = require('path');

const REPORT_FILE = path.resolve(__dirname, '../artifacts_admitad/affiliate_links_audit_report.json');
const DATA_FILE = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');

const APPLY_MODE = process.argv.includes('--apply');

const SYNTHETIC_SLUG_RE = /(^\d+-|-\d+$|default-payout|affiliate-program|rs-s2s|standard-\d|^base-\d|^financial-hub|customers-.*avg-order)/i;
const ROTATING_TRACKER_RE = /^([a-z]{5}\.com|.*go2cloud\.org|.*trackmytarget\.com)$/i;
const KNOWN_DEAD_CODES = /^(HTTP_404|HTTP_410|HTTP_400|HTTP_5\d\d|EXPIRED_ZERO_BYTE_BLANK_SCREEN|getaddrinfo ENOTFOUND)/;
const TRANSIENT_RE = /^(TIMEOUT|socket hang up|read ECONNRESET|getaddrinfo EAI_AGAIN)/;

function withUtm(url) {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`);
    if (!u.searchParams.has('utm_source')) u.searchParams.set('utm_source', 'promoradar');
    if (!u.searchParams.has('utm_medium')) u.searchParams.set('utm_medium', 'affiliate');
    return u.toString();
  } catch {
    return null;
  }
}

function isRealWebsiteUrl(url, store) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    if (!host || !host.includes('.')) return false;
    if (/(awin1|anrdoezrs|tkqlhce|dpbolvw|jdoqocy|kqzyfj|admitad|rzekl|tjzuh|mylead|cj\.com)/i.test(host)) return false;
    if (store && SYNTHETIC_SLUG_RE.test(host.split('.')[0])) return false;
    if (host.includes('-default-') || host.includes('-terms') || host.includes('-affiliate-program')) return false;
    return true;
  } catch {
    return false;
  }
}

function main() {
  if (!fs.existsSync(REPORT_FILE)) {
    console.error(`Report not found: ${REPORT_FILE}`);
    process.exit(1);
  }
  if (!fs.existsSync(DATA_FILE)) {
    console.error(`Data file not found: ${DATA_FILE}`);
    process.exit(1);
  }

  const report = JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'));
  const content = fs.readFileSync(DATA_FILE, 'utf8');

  const storesMatch = content.match(/export const STORES_DATA(?:\s*:\s*[^=]+)?\s*=\s*(\[[\s\S]*?\n\];)/);
  if (!storesMatch) throw new Error('Failed to parse STORES_DATA');
  const stores = new Function('return ' + storesMatch[1].replace(/;$/, ''))();

  const storeMap = new Map();
  for (const s of stores) storeMap.set(s.slug, s);

  const actions = {
    FIX_DEAD_FALLBACK_UTM: [],
    FLAG_DEAD_NO_REAL_WEBSITE: [],
    REVIEW_TRANSIENT_TIMEOUT: [],
    REVIEW_DEAD_OTHER: [],
    REVIEW_RULE5_ROTATING_TRACKER: [],
    FLAG_RULE5_SYNTHETIC_METADATA: [],
    FIX_RULE5_FALLBACK_UTM: [],
    FLAG_RULE5_MANUAL_REVIEW: []
  };

  // 1. Classify dead links
  const deadDetails = Array.isArray(report.deadLinkDetails) ? report.deadLinkDetails : [];
  for (const d of deadDetails) {
    const slugList = d.stores || (d.storeSlug ? [d.storeSlug] : []);
    const reason = String(d.reason || '');

    if (TRANSIENT_RE.test(reason)) {
      actions.REVIEW_TRANSIENT_TIMEOUT.push({ stores: slugList, url: d.url, reason });
      continue;
    }

    if (KNOWN_DEAD_CODES.test(reason)) {
      for (const slug of slugList) {
        const store = storeMap.get(slug);
        if (!store) continue;
        if (isRealWebsiteUrl(store.websiteUrl, store)) {
          const fallbackUrl = withUtm(store.websiteUrl);
          if (fallbackUrl && store.primaryAffiliateUrl !== fallbackUrl) {
            actions.FIX_DEAD_FALLBACK_UTM.push({
              storeSlug: slug,
              reason,
              from: store.primaryAffiliateUrl,
              to: fallbackUrl
            });
          }
        } else {
          actions.FLAG_DEAD_NO_REAL_WEBSITE.push({
            storeSlug: slug,
            reason,
            url: d.url,
            websiteUrl: store.websiteUrl || ''
          });
        }
      }
      continue;
    }

    actions.REVIEW_DEAD_OTHER.push({ stores: slugList, url: d.url, reason });
  }

  // 2. Classify Rule 5 mismatches
  const rule5Details = Array.isArray(report.rule5Details) ? report.rule5Details : [];
  for (const m of rule5Details) {
    const store = storeMap.get(m.storeSlug);
    const got = String(m.merchantDomain || '').toLowerCase();

    if (m.reason === 'BANNED_TDS_DOMAIN') {
      const fallbackUrl = store && isRealWebsiteUrl(store.websiteUrl, store) ? withUtm(store.websiteUrl) : null;
      if (fallbackUrl) {
        actions.FIX_RULE5_FALLBACK_UTM.push({
          storeSlug: m.storeSlug,
          reason: 'BANNED_TDS_DOMAIN',
          from: m.url,
          to: fallbackUrl
        });
      } else {
        actions.FLAG_RULE5_MANUAL_REVIEW.push({ storeSlug: m.storeSlug, reason: 'BANNED_TDS_DOMAIN', got });
      }
      continue;
    }

    if (ROTATING_TRACKER_RE.test(got)) {
      actions.REVIEW_RULE5_ROTATING_TRACKER.push({
        storeSlug: m.storeSlug,
        cleanDomain: m.cleanDomain,
        got
      });
      continue;
    }

    if (SYNTHETIC_SLUG_RE.test(m.storeSlug) || SYNTHETIC_SLUG_RE.test(m.cleanDomain || '')) {
      actions.FLAG_RULE5_SYNTHETIC_METADATA.push({
        storeSlug: m.storeSlug,
        storeName: m.storeName,
        cleanDomain: m.cleanDomain,
        got
      });
      continue;
    }

    if (store && isRealWebsiteUrl(store.websiteUrl, store)) {
      actions.FIX_RULE5_FALLBACK_UTM.push({
        storeSlug: m.storeSlug,
        reason: `MISMATCH:${got}`,
        from: m.url,
        to: withUtm(store.websiteUrl)
      });
    } else {
      actions.FLAG_RULE5_MANUAL_REVIEW.push({
        storeSlug: m.storeSlug,
        cleanDomain: m.cleanDomain,
        got
      });
    }
  }

  console.log('================================================================');
  console.log(`MODE: ${APPLY_MODE ? 'APPLY (MUTATING)' : 'DRY-RUN (NO WRITES)'}`);
  console.log('================================================================');
  for (const [k, list] of Object.entries(actions)) {
    console.log(`  ${k}: ${list.length}`);
  }

  const samples = [
    ...actions.FIX_DEAD_FALLBACK_UTM.slice(0, 5).map((x) => ({ action: 'FIX_DEAD_FALLBACK_UTM', ...x })),
    ...actions.FLAG_DEAD_NO_REAL_WEBSITE.slice(0, 3).map((x) => ({ action: 'FLAG_DEAD_NO_REAL_WEBSITE', ...x })),
    ...actions.FLAG_RULE5_SYNTHETIC_METADATA.slice(0, 4).map((x) => ({ action: 'FLAG_RULE5_SYNTHETIC_METADATA', ...x })),
    ...actions.FIX_RULE5_FALLBACK_UTM.slice(0, 3).map((x) => ({ action: 'FIX_RULE5_FALLBACK_UTM', ...x }))
  ].slice(0, 15);

  console.log('\n--- SAMPLES (<= 15) ---');
  for (const s of samples) {
    console.log(JSON.stringify(s));
  }

  if (!APPLY_MODE) {
    console.log('\n[DRY-RUN] No files modified. Re-run with --apply only after review.');
    return;
  }

  // Apply safe string replacements in couponsData.ts for FIX_DEAD_FALLBACK_UTM and FIX_RULE5_FALLBACK_UTM
  const replacements = [...actions.FIX_DEAD_FALLBACK_UTM, ...actions.FIX_RULE5_FALLBACK_UTM]
    .filter((r) => r.from && r.to && r.from !== r.to);

  let updated = content;
  let appliedCount = 0;
  for (const r of replacements) {
    if (updated.includes(r.from)) {
      updated = updated.split(r.from).join(r.to);
      appliedCount++;
    }
  }

  if (appliedCount > 0) {
    fs.writeFileSync(DATA_FILE, updated, 'utf8');
    console.log(`\n[APPLY] Updated ${appliedCount} unique affiliate URLs in ${DATA_FILE}.`);
  } else {
    console.log('\n[APPLY] Already clean / idempotent (0 changes needed).');
  }
}

main();

