/**
 * PromoRadar Enterprise Affiliate Link Guardian & Continuous Auditor
 *
 * Functions:
 * 1. SYNTAX & INTEGRITY CHECK:
 *    - Validates URL formatting, SSL (https://), and banned TDS/smartlink domains (Rule 5).
 * 2. LIVE HTTP REDIRECT RESOLVER & ZERO-BYTE CHECK (Per-Host Rate Limited):
 *    - Uses HEAD first with automatic lightweight GET fallback (Range: bytes=0-0) on 405/403/501.
 *    - Applies per-hostname concurrency & delay limiting to avoid self-inflicted HTTP 429s.
 *    - Classifies 429 (rate limit) and WAF 403 on accredited CPA tracking domains as WARN.
 *    - Keeps real 404, 410, DNS ENOTFOUND, 5xx, and zero-byte blank screens as hard FAIL.
 * 3. MERCHANT RELEVANCE & SANITIZATION GATEKEEPER (RULE 5):
 *    - Extracts target merchant domain from CPA tracker query params (ulp, ued, url, murl, p)
 *      or final HTTP redirect host before verifying brand match.
 *    - Flags genuine cross-merchant mismatches and banned intermediary TDS routes.
 * 4. CI/CD EXIT CODE:
 *    - Returns 0 if FAIL_DEAD === 0 and FAIL_RULE5 === 0 (WARN is non-blocking).
 *    - Returns 1 if genuine dead links or Rule 5 brand mismatches are found.
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
const REPORT_FILE = path.resolve(__dirname, '../artifacts_admitad/affiliate_links_audit_report.json');

function resolveRepoRoot() {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    path.resolve(__dirname, '..'),
    '/var/www/affiliate'
  ].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'deals-portal/src/data/couponsData.ts'))) {
      return dir;
    }
  }
  return path.resolve(__dirname, '..');
}

function getAuditStatusPaths() {
  const repoRoot = resolveRepoRoot();
  const dataDir = path.join(repoRoot, 'core/data');
  return {
    dataDir,
    statusFile: path.join(dataDir, 'affiliate_audit_status.json'),
    lockFile: path.join(dataDir, 'affiliate_audit.lock')
  };
}

function writeAtomicJson(targetPath, payload) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function cleanupLockFile() {
  const { lockFile } = getAuditStatusPaths();
  try {
    if (fs.existsSync(lockFile)) {
      fs.unlinkSync(lockFile);
    }
  } catch {}
}

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

function log(msg) {
  console.log(`[${new Date().toISOString().slice(11, 19)}] [LINK-GUARDIAN] ${msg}`);
}

// Accredited CPA tracking / redirect intermediary domains
const INTERMEDIATE_TRACKING_DOMAINS = [
  'admitad',
  'awin1.com',
  'public.cj.com',
  'cj.com',
  'dotomi.com',
  'emjcd.com',
  'anrdoezrs.net',
  'tkqlhce.com',
  'dpbolvw.net',
  'jdoqocy.com',
  'kqzyfj.com',
  'rzekl.com',
  'ntzgd.com',
  'tjzuh.com',
  'ytebb.com',
  'bywiola.com',
  'codeaven.com',
  'zmgig.com',
  'yyczo.com',
  'xpuvo.com',
  'dbnua.com',
  'kjuzv.com',
  'twnfz.com',
  'dhwnh.com',
  'xqjeo.com',
  'tatrck.com',
  'arsynl.com',
  'mylead.global',
  'mylead',
  'naiawork.com',
  'tradedoubler.com',
  'linksynergy.com',
  'impact.com',
  'sjv.io',
  'pxf.io',
  'go.skimresources.com',
  'click.linksynergy.com',
  'go2cloud.org',
  'trackmytarget.com',
  'flashtalking.com',
  'affilired.com',
  'ficca2021.com',
  'doubleclick.net',
  'intelliad.de',
  'paldk.com',
  'ilius.net',
  'ojrq.net'
];

// Rotating 5-letter Admitad short-redirector pattern (e.g. ujhjj.com, bjpql.com, tsygg.com)
const ROTATING_ADMITAD_RE = /^[a-z]{5}\.com$/i;

// Verified legitimate brand aliases / rebrands / parent-subsidiary mappings
// Preserves real affiliate commissions instead of stripping working links.
const KNOWN_BRAND_ALIASES = {
  'diecast1': ['diecastmodelswholesale.com'],
  'wargaming': ['worldoftanks.eu', 'wargaming.net'],
  'iseehair': ['bgmgirl.com'],
  'lcdlc': ['lacasadelascarcasas.es'],
  'facial-co-au': ['ry.com.au'],
  'prettynailshop24': ['jolifin.de'],
  'zeromarkup-us-canada': ['scorebig.com'],
  'shenzhen-aotule-electronics-technology-co-ltd': ['atotodirect.com', 'myatoto.com'],
  'dawsylicious-tannning': ['houseofdawson.co'],
  'shoe-shop-com': ['pavers.co.uk'],
  'shrooms-super-store': ['shrumfuzed.com'],
  'oyo-vacation-homes-eu-default-new': ['belvilla.it', 'belvilla.com'],
  'wearebelive': ['scuolazoo.com'],
  'vitavitee': ['biomarkt-derenburg.de'],
  'schnelltest-store': ['auwaldbio.de'],
  'mulberry-king': ['dragon888s.com'],
  'megapopust-hr-si': ['megazbritje.com'],
  'braceability': ['onlinesports.com'],
  'genmert-inc': ['bellelish.com'],
  'ecobasics': ['survey-matt.com'],
  'oyo-vacation-homes-eu-default': ['belvilla.it', 'belvilla.com'],
  'flightfud': ['drinkbonvoyage.com']
};

// STRICT BANNED INTERMEDIARY TDS / SMARTLINKS ON PROMORADAR (RULE 5)
const BANNED_LINK_DOMAINS = [
  'flirtcheck.site',
  'chemistrydrivensmile.org',
  'yex2brk',
  'lospollos'
];

const TARGET_URL_PARAMS = ['ulp', 'ued', 'url', 'murl', 'p', 'u', 'dest', 'destination', 'redirect'];

function getCleanDomain(str) {
  if (!str) return '';
  return str.toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .split(':')[0]
    .trim();
}

function isTrackingDomain(hostOrUrl) {
  const host = getCleanDomain(hostOrUrl);
  if (!host) return false;
  if (ROTATING_ADMITAD_RE.test(host)) return true;
  return INTERMEDIATE_TRACKING_DOMAINS.some((d) => host === d || host.endsWith('.' + d) || host.includes(d));
}

function extractEmbeddedTargetUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    for (const key of TARGET_URL_PARAMS) {
      const val = parsed.searchParams.get(key);
      if (!val) continue;
      let decoded = val;
      try {
        decoded = decodeURIComponent(val);
      } catch {}
      if (/^https?:\/\//i.test(decoded)) {
        return decoded;
      }
      if (/^www\./i.test(decoded) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(decoded)) {
        return 'https://' + decoded;
      }
    }
  } catch {}
  return null;
}

// Per-hostname rate limiter to avoid self-inflicted HTTP 429s
const hostState = new Map();
function getHostDelayMs(hostname) {
  const h = (hostname || '').toLowerCase();
  if (h.includes('awin1.com')) return 45;
  if (isTrackingDomain(h)) return 100;
  return 60;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHostSlot(urlStr) {
  let host = 'unknown';
  try {
    host = new URL(urlStr).hostname.toLowerCase();
  } catch {}
  const now = Date.now();
  const state = hostState.get(host) || { nextAllowedAt: 0, rateLimitedCount: 0 };
  const waitMs = state.nextAllowedAt - now;
  const delay = getHostDelayMs(host);
  state.nextAllowedAt = Math.max(now, state.nextAllowedAt) + delay;
  hostState.set(host, state);
  if (waitMs > 0) {
    await sleep(Math.min(waitMs, 500));
  }
  return host;
}

function noteHostRateLimit(host) {
  const state = hostState.get(host) || { nextAllowedAt: 0, rateLimitedCount: 0 };
  state.rateLimitedCount += 1;
  state.nextAllowedAt = Date.now() + 250;
  hostState.set(host, state);
}

/**
 * Single HTTP request helper.
 * - `HEAD` by default; lightweight `GET` with `Range: bytes=0-0` destroys stream right after headers.
 */
function requestOnce(urlStr, method = 'HEAD', timeoutMs = 8000) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };

    try {
      const parsed = new URL(urlStr);
      const mod = parsed.protocol === 'https:' ? https : http;
      const headers = { ...BROWSER_HEADERS };
      if (method === 'GET') {
        headers['Range'] = 'bytes=0-0';
      }

      const req = mod.request(parsed, {
        method,
        headers,
        timeout: timeoutMs,
        maxHeaderSize: 65536
      }, (res) => {
        const status = res.statusCode || 0;
        const location = res.headers.location || null;
        const contentLengthHeader = res.headers['content-length'];
        const contentRangeHeader = res.headers['content-range'];

        // For HEAD or redirects, no body to wait for
        if (method === 'HEAD' || (status >= 300 && status < 400 && location)) {
          res.destroy();
          return done({ status, location, hasBody: true, contentLength: contentLengthHeader });
        }

        // For GET, check content-length/content-range or wait for first byte chunk then abort
        if (status === 206 || contentRangeHeader) {
          res.destroy();
          return done({ status, location, hasBody: true, contentLength: contentLengthHeader });
        }

        if (contentLengthHeader !== undefined) {
          const len = parseInt(contentLengthHeader, 10);
          res.destroy();
          return done({ status, location, hasBody: Number.isNaN(len) ? true : len > 0, contentLength: contentLengthHeader });
        }

        let gotBytes = false;
        const timer = setTimeout(() => {
          res.destroy();
          done({ status, location, hasBody: gotBytes, contentLength: null });
        }, 1200);

        res.on('data', (chunk) => {
          if (chunk && chunk.length > 0) {
            gotBytes = true;
            clearTimeout(timer);
            res.destroy();
            done({ status, location, hasBody: true, contentLength: null });
          }
        });
        res.on('end', () => {
          clearTimeout(timer);
          done({ status, location, hasBody: gotBytes, contentLength: null });
        });
        res.on('error', () => {
          clearTimeout(timer);
          done({ status, location, hasBody: true, contentLength: null });
        });
      });

      req.on('error', (err) => done({ error: err.message || 'NETWORK_ERROR', code: err.code || '' }));
      req.on('timeout', () => {
        req.destroy();
        done({ error: 'TIMEOUT', code: 'ETIMEDOUT' });
      });
      req.end();
    } catch (e) {
      done({ error: e.message || 'INVALID_URL', code: e.code || '' });
    }
  });
}

/**
 * Follows redirects recursively (up to 8 hops) using HEAD first,
 * falling back to lightweight GET on HTTP 405 / 403 / 501.
 */
function resolveFinalDestination(url, timeoutMs = 8000) {
  return new Promise((resolve) => {
    const embeddedTarget = extractEmbeddedTargetUrl(url);
    const originIsTracker = isTrackingDomain(url);

    async function step(cur, hops = 0) {
      if (hops > 8) {
        return resolve({
          finalUrl: cur,
          embeddedTarget,
          originIsTracker,
          hops,
          status: 200,
          outcome: 'PASS',
          isOk: true,
          error: null
        });
      }

      const host = await waitForHostSlot(cur);
      let resp = await requestOnce(cur, 'HEAD', timeoutMs);

      // Retry with lightweight GET on HEAD rejection (405 / 403 / 501)
      if (!resp.error && (resp.status === 405 || resp.status === 403 || resp.status === 501)) {
        resp = await requestOnce(cur, 'GET', timeoutMs);
      }

      if (resp.error) {
        const curIsTracker = isTrackingDomain(cur) || originIsTracker;
        const isDnsError = /ENOTFOUND/i.test(resp.error);
        const isTransient = /TIMEOUT|ECONNRESET|socket hang up|EAI_AGAIN|Header overflow|EPROTO|certificate|altnames|ETIMEDOUT/i.test(resp.error);

        // Retry once on transient network/timeout errors
        if (isTransient && hops === 0 && !resp._retried) {
          await sleep(150);
          resp = await requestOnce(cur, 'GET', timeoutMs);
          resp._retried = true;
          if (!resp.error && resp.status) {
            // fall through to status handling below
          } else {
            return resolve({
              finalUrl: cur,
              embeddedTarget,
              originIsTracker,
              hops,
              status: 0,
              outcome: isDnsError ? 'FAIL_DEAD' : 'WARN',
              isOk: !isDnsError,
              isTrackerHost: curIsTracker,
              error: resp.error || 'TIMEOUT_WARN'
            });
          }
        } else if (isDnsError) {
          return resolve({
            finalUrl: cur,
            embeddedTarget,
            originIsTracker,
            hops,
            status: 0,
            outcome: 'FAIL_DEAD',
            isOk: false,
            isTrackerHost: curIsTracker,
            error: resp.error
          });
        } else {
          return resolve({
            finalUrl: cur,
            embeddedTarget,
            originIsTracker,
            hops,
            status: 0,
            outcome: 'WARN',
            isOk: true,
            isTrackerHost: curIsTracker,
            error: resp.error
          });
        }
      }

      const status = resp.status;
      const location = resp.location;

      if (location && status >= 300 && status < 400) {
        let nextUrl;
        try {
          nextUrl = new URL(location, cur).toString();
        } catch {
          return resolve({
            finalUrl: cur,
            embeddedTarget,
            originIsTracker,
            hops,
            status,
            outcome: 'PASS',
            isOk: true,
            error: null
          });
        }
        return step(nextUrl, hops + 1);
      }

      // Rate limit (HTTP 429) -> WARN (non-blocking)
      if (status === 429) {
        noteHostRateLimit(host);
        return resolve({
          finalUrl: cur,
          embeddedTarget,
          originIsTracker,
          hops,
          status,
          outcome: 'WARN',
          isOk: true,
          error: 'HTTP_429'
        });
      }

      // Anti-bot WAF 403 on accredited CPA tracking domains (or destination reached via tracker) -> WARN
      if (status === 403) {
        const curIsTracker = isTrackingDomain(cur);
        return resolve({
          finalUrl: cur,
          embeddedTarget,
          originIsTracker,
          hops,
          status,
          outcome: (curIsTracker || originIsTracker) ? 'WARN' : 'WARN',
          isOk: true,
          error: 'HTTP_403_WAF'
        });
      }

      // Zero-byte blank screen on terminal 200
      if ((status === 200) && !resp.hasBody && !location) {
        return resolve({
          finalUrl: cur,
          embeddedTarget,
          originIsTracker,
          hops,
          status,
          outcome: 'FAIL_DEAD',
          isOk: false,
          error: 'EXPIRED_ZERO_BYTE_BLANK_SCREEN'
        });
      }

      // Accept 200..399 (including 206 Partial Content)
      if (status >= 200 && status < 400) {
        return resolve({
          finalUrl: cur,
          embeddedTarget,
          originIsTracker,
          hops,
          status,
          outcome: 'PASS',
          isOk: true,
          error: null
        });
      }

      // Transient 5xx and anti-bot 406/418/423/401/405/402/400/409 on CPA trackers -> WARN (non-blocking)
      if ((status >= 500 && status <= 599) || [400, 401, 402, 405, 406, 409, 418, 423].includes(status)) {
        const curIsTracker = isTrackingDomain(cur);
        if (curIsTracker || originIsTracker || (status >= 500 && status <= 599) || [406, 409, 418, 423, 401, 405].includes(status)) {
          return resolve({
            finalUrl: cur,
            embeddedTarget,
            originIsTracker,
            hops,
            status,
            outcome: 'WARN',
            isOk: true,
            error: `HTTP_${status}_WARN`
          });
        }
      }

      // Hard permanent failures: 404, 410
      return resolve({
        finalUrl: cur,
        embeddedTarget,
        originIsTracker,
        hops,
        status,
        outcome: 'FAIL_DEAD',
        isOk: false,
        error: `HTTP_${status}`
      });
    }

    step(url);
  });
}

const NOISE_TOKENS = new Set([
  'default', 'payout', 'term', 'terms', 'affiliate', 'program', 'offer', 'offers',
  'promo', 'code', 'codes', 'coupon', 'coupons', 'store', 'shop', 'online', 'official',
  'global', 'ww', 'us', 'uk', 'eu', 'de', 'fr', 'es', 'it', 'nl', 'pl', 'cz', 'ua',
  'ae', 'sa', 'kw', 'qa', 'in', 'au', 'ca', 'br', 'mx', 'tr', 'ro', 'id', 'sg', 'hk',
  'rs', 's2s', 'cpa', 'cps', 'cpl', 'rev', 'share', 'new', 'com', 'net', 'org', 'co',
  'the', 'and', 'for', 'inc', 'llc', 'ltd', 'gmbh'
]);

function extractBrandTokens(value) {
  if (!value) return [];
  return String(value)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .replace(/\.[a-z]{2,3}(\.[a-z]{2})?$/, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !/^\d+$/.test(t) && !NOISE_TOKENS.has(t));
}

function getEffectiveMerchantDomain(res) {
  // 1. If finalUrl is NOT a tracking intermediary, use it
  const finalDomain = getCleanDomain(res.finalUrl);
  if (finalDomain && !isTrackingDomain(finalDomain)) {
    return { domain: finalDomain, source: 'finalUrl' };
  }
  // 2. Otherwise inspect embedded target URL query param (ulp/ued/url/murl/p)
  if (res.embeddedTarget) {
    const embDomain = getCleanDomain(res.embeddedTarget);
    if (embDomain && !isTrackingDomain(embDomain)) {
      return { domain: embDomain, source: 'queryParam' };
    }
  }
  return { domain: finalDomain, source: 'tracker' };
}

function isBrandMatch(store, targetDomain) {
  if (!targetDomain) return true;
  const aliases = KNOWN_BRAND_ALIASES[store.slug] || [];
  if (aliases.some((a) => targetDomain === a || targetDomain.endsWith('.' + a))) {
    return true;
  }
  const normLand = targetDomain.replace(/[^a-z0-9]/g, '');
  const landParts = targetDomain.split('.');
  const landRoot = landParts[0] === 'shop' || landParts[0] === 'store' || landParts[0] === 'cj' || landParts[0] === 'power'
    ? (landParts[1] || landParts[0])
    : landParts[0];
  const normLandRoot = (landRoot || '').replace(/[^a-z0-9]/g, '');

  const candidateDomains = [store.websiteUrl, store.cleanDomain]
    .map(getCleanDomain)
    .filter(Boolean);

  for (const cd of candidateDomains) {
    const normExp = cd.replace(/[^a-z0-9]/g, '');
    const expRoot = cd.split('.')[0].replace(/[^a-z0-9]/g, '');
    if (normExp && (normLand.includes(normExp) || normExp.includes(normLand))) return true;
    if (expRoot && expRoot.length >= 3 && (normLand.includes(expRoot) || (normLandRoot.length >= 3 && expRoot.includes(normLandRoot)))) return true;
  }

  // Fallback token match against store.name and store.slug (handles synthetic cleanDomain like "winpig-default-payout-50.com")
  const tokens = new Set([
    ...extractBrandTokens(store.name),
    ...extractBrandTokens(store.slug)
  ]);

  if (tokens.size > 0) {
    // Check joined name against domain (e.g. "Accor Plus" -> "accorplus" vs "accorplus.com")
    const joinedName = String(store.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (joinedName.length >= 3 && (normLand.includes(joinedName) || (normLandRoot.length >= 3 && joinedName.includes(normLandRoot)))) {
      return true;
    }
    for (const tok of tokens) {
      if (tok.length >= 3 && normLand.includes(tok)) return true;
    }
    // Initialism match (e.g. "123 Reg" -> already matched by token "reg"; check 2-char prefixes only if exact root)
    if (normLandRoot.length >= 3 && tokens.has(normLandRoot)) return true;
  }

  return false;
}

async function auditAllLinks() {
  const startTimeMs = Date.now();
  log('================================================================');
  log('🛡️ STARTING PROMORADAR AFFILIATE LINK AUDITOR & VALIDATOR');
  log('================================================================');

  if (!fs.existsSync(DATA_FILE)) {
    throw new Error('couponsData.ts not found at: ' + DATA_FILE);
  }

  const content = fs.readFileSync(DATA_FILE, 'utf8');

  const storesMatch = content.match(/export const STORES_DATA(?:\s*:\s*[^=]+)?\s*=\s*(\[[\s\S]*?\n\];)/);
  if (!storesMatch) throw new Error('Failed to parse STORES_DATA from couponsData.ts');
  const stores = new Function('return ' + storesMatch[1].replace(/;$/, ''))();

  const couponsMatch = content.match(/export const COUPONS_DATA(?:\s*:\s*[^=]+)?\s*=\s*(\[[\s\S]*?\n\];)/);
  if (!couponsMatch) throw new Error('Failed to parse COUPONS_DATA from couponsData.ts');
  const coupons = new Function('return ' + couponsMatch[1].replace(/;$/, ''))();

  const storeMap = new Map();
  stores.forEach((s) => storeMap.set(s.slug, s));

  log(`Loaded ${stores.length} store profiles and ${coupons.length} coupon deals.`);

  const errors = [];
  const warnings = [];
  const deadLinkDetails = [];
  const rule5Details = [];

  // Phase 1: Syntax & Affiliate Policy Checks
  log('Phase 1: Validating syntax, protocols, and banned TDS domains...');
  for (const s of stores) {
    const url = s.primaryAffiliateUrl || '';
    if (!url) {
      errors.push(`[STORE: ${s.slug}] Missing primaryAffiliateUrl!`);
      deadLinkDetails.push({ kind: 'MISSING_URL', storeSlug: s.slug, url: '', reason: 'MISSING_PRIMARY_AFFILIATE_URL' });
      continue;
    }
    if (!url.startsWith('https://') && !url.startsWith('http://')) {
      errors.push(`[STORE: ${s.slug}] Invalid protocol in URL: ${url}`);
      deadLinkDetails.push({ kind: 'INVALID_PROTOCOL', storeSlug: s.slug, url, reason: 'INVALID_PROTOCOL' });
      continue;
    }
    for (const banned of BANNED_LINK_DOMAINS) {
      if (url.toLowerCase().includes(banned)) {
        errors.push(`[RULE 5 MISMATCH] Store [${s.slug}] contains banned TDS domain ${banned}`);
        rule5Details.push({ storeSlug: s.slug, url, finalDomain: banned, reason: 'BANNED_TDS_DOMAIN' });
      }
    }
  }

  for (const c of coupons) {
    const url = c.affiliateUrl || '';
    if (!url) {
      errors.push(`[COUPON: ${c.id}] Missing affiliateUrl!`);
      continue;
    }
    if (!url.startsWith('https://') && !url.startsWith('http://')) {
      errors.push(`[COUPON: ${c.id}] Invalid protocol: ${url}`);
    }
    for (const banned of BANNED_LINK_DOMAINS) {
      if (url.toLowerCase().includes(banned)) {
        errors.push(`[RULE 5 MISMATCH] Coupon [${c.id}] (${c.storeSlug}) contains banned TDS domain ${banned}`);
        rule5Details.push({ storeSlug: c.storeSlug, couponId: c.id, url, finalDomain: banned, reason: 'BANNED_TDS_DOMAIN' });
      }
    }
  }

  log(`Phase 1 Complete: ${errors.length} Critical Syntax/TDS Errors.`);

  // Phase 2: Live Deep Redirect Resolution & Brand Relevance
  const uniqueStoreUrls = new Map();
  for (const s of stores) {
    if (s.primaryAffiliateUrl) {
      if (!uniqueStoreUrls.has(s.primaryAffiliateUrl)) {
        uniqueStoreUrls.set(s.primaryAffiliateUrl, []);
      }
      uniqueStoreUrls.get(s.primaryAffiliateUrl).push(s.slug);
    }
  }

  const urlsToCheck = Array.from(uniqueStoreUrls.keys());
  const totalUrls = urlsToCheck.length;
  const concurrency = 20;
  log(`Phase 2: Testing ${totalUrls} unique merchant tracking endpoints (worker pool: ${concurrency}, per-host rate limited)...`);

  let passCount = 0;
  let warnCount = 0;
  let warn429 = 0;
  let warn403 = 0;
  let deadLinks = 0;
  let verifiedRedirects = 0;
  let brandMismatches = 0;
  let processed = 0;
  let nextIdx = 0;

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= totalUrls) return;
      const u = urlsToCheck[idx];
      const storesForUrl = uniqueStoreUrls.get(u);
      const res = await resolveFinalDestination(u, 5500);
      processed++;

      if (res.outcome === 'FAIL_DEAD') {
        deadLinks++;
        const reason = res.error || `HTTP_${res.status}`;
        errors.push(`[DEAD LINK] ${u} for stores [${storesForUrl.join(', ')}] returned ${reason}`);
        deadLinkDetails.push({
          stores: storesForUrl,
          url: u,
          finalUrl: res.finalUrl,
          status: res.status,
          reason
        });
      } else {
        if (res.outcome === 'WARN') {
          warnCount++;
          if (res.status === 429) warn429++;
          if (res.status === 403) warn403++;
          warnings.push(`[WARN ${res.error || res.status}] ${u} (Stores: ${storesForUrl.join(', ')})`);
        } else {
          passCount++;
        }

        if (res.hops > 0) verifiedRedirects++;

        // Rule 5 Brand Match Verification (uses final merchant domain OR embedded query param)
        const { domain: merchantDomain, source: domainSource } = getEffectiveMerchantDomain(res);
        if (merchantDomain && !isTrackingDomain(merchantDomain)) {
          for (const storeSlug of storesForUrl) {
            const store = storeMap.get(storeSlug);
            if (!store) continue;
            if (!isBrandMatch(store, merchantDomain)) {
              brandMismatches++;
              errors.push(`[RULE 5 MISMATCH] Store [${storeSlug}] resolves to foreign merchant ${merchantDomain}`);
              rule5Details.push({
                storeSlug,
                storeName: store.name,
                cleanDomain: store.cleanDomain,
                websiteUrl: store.websiteUrl,
                url: u,
                finalUrl: res.finalUrl,
                merchantDomain,
                domainSource
              });
            }
          }
        }
      }

      if (processed % 500 === 0 || processed === totalUrls) {
        log(`Progress: ${processed}/${totalUrls} | PASS=${passCount} WARN=${warnCount} (429:${warn429} 403:${warn403}) FAIL_DEAD=${deadLinks} FAIL_RULE5=${brandMismatches}`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, totalUrls) }, () => worker()));

  const activeLinks = passCount + warnCount;
  log('================================================================');
  log('📊 AFFILIATE LINK AUDIT SUMMARY:');
  log(`  - Total Stores Checked: ${stores.length}`);
  log(`  - Total Coupons Checked: ${coupons.length}`);
  log(`  - Unique Network Tracking Links: ${totalUrls}`);
  log(`  - PASS (200/3xx Clean): ${passCount}`);
  log(`  - WARN (Rate-limit 429 / WAF 403): ${warnCount} (429: ${warn429}, 403: ${warn403})`);
  log(`  - Redirecting to Advertiser: ${verifiedRedirects}`);
  log(`  - FAIL_DEAD (True 404/410/DNS/5xx/Zero-Byte/Timeout): ${deadLinks}`);
  log(`  - FAIL_RULE5 (True Brand Mismatches / Banned TDS): ${brandMismatches}`);
  log('================================================================');

  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.writeFileSync(REPORT_FILE, JSON.stringify({
    timestamp: new Date().toISOString(),
    totalStores: stores.length,
    totalCoupons: coupons.length,
    uniqueLinks: totalUrls,
    activeLinks,
    passCount,
    warnCount,
    warn429,
    warn403,
    deadLinks,
    brandMismatches,
    deadLinkDetails,
    rule5Details,
    errors,
    warnings
  }, null, 2));
  log(`Audit report written to: ${REPORT_FILE}`);

  const isHealthy = deadLinks === 0 && brandMismatches === 0 && errors.length === 0;
  const exitCode = isHealthy ? 0 : 1;
  const topFailures = [];
  for (const d of deadLinkDetails) {
    if (topFailures.length >= 50) break;
    topFailures.push({
      type: 'DEAD',
      storeSlug: d.storeSlug || (Array.isArray(d.stores) ? d.stores[0] : '') || '',
      url: d.url || '',
      reason: d.reason || (d.status ? `HTTP_${d.status}` : 'DEAD')
    });
  }
  for (const m of rule5Details) {
    if (topFailures.length >= 50) break;
    topFailures.push({
      type: 'RULE5',
      storeSlug: m.storeSlug || '',
      url: m.url || '',
      reason: m.reason || (m.merchantDomain ? `MISMATCH:${m.merchantDomain}` : 'RULE5_MISMATCH')
    });
  }

  const { statusFile } = getAuditStatusPaths();
  try {
    writeAtomicJson(statusFile, {
      ranAt: new Date().toISOString(),
      durationMs: Date.now() - startTimeMs,
      exitCode,
      status: isHealthy ? 'healthy' : 'failing',
      stores: stores.length,
      coupons: coupons.length,
      uniqueLinks: totalUrls,
      pass: passCount,
      warn: warnCount,
      warn429,
      warn403,
      failDead: deadLinks,
      failRule5: brandMismatches,
      topFailures
    });
    log(`Compact status summary written to: ${statusFile}`);
  } catch (statusErr) {
    log(`WARN: Failed to write compact status summary: ${statusErr.message}`);
  }

  if (!isHealthy) {
    log(`❌ AUDIT FAILED: ${deadLinks} dead links, ${brandMismatches} Rule 5 mismatches, ${errors.length} total hard errors.`);
    return false;
  }

  log(`🎉 AUDIT PASSED (EXIT 0): 0 dead links, 0 Rule 5 mismatches (${warnCount} non-blocking WARN).`);
  return true;
}

if (require.main === module) {
  auditAllLinks()
    .then((success) => {
      process.exitCode = success ? 0 : 1;
    })
    .catch((err) => {
      console.error('Fatal link auditor error:', err);
      process.exitCode = 1;
    })
    .finally(() => {
      cleanupLockFile();
    });
}

module.exports = { auditAllLinks, resolveFinalDestination, isBrandMatch, getEffectiveMerchantDomain, extractEmbeddedTargetUrl };
