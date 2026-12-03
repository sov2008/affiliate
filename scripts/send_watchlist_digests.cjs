#!/usr/bin/env node
/**
 * PromoRadar Watchlist Email Digest Worker (v2.1.0)
 * Matches active catalog deals against users' followed stores in SQLite,
 * enforces Resend free-tier quota protection, idempotency, and RFC 8058 unsubscribe.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// 1. Load /var/lib/promoradar/.env if present
const ENV_PATHS = ['/var/lib/promoradar/.env', path.resolve(__dirname, '../deals-portal/.env')];
for (const envPath of ENV_PATHS) {
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
    break;
  }
}

// Resolve better-sqlite3 from SSR node_modules or local repo
let Database;
for (const modPath of [
  '/var/www/promoradar.store/ssr/node_modules/better-sqlite3',
  path.resolve(__dirname, '../deals-portal/node_modules/better-sqlite3'),
  path.resolve(__dirname, '../node_modules/better-sqlite3'),
]) {
  try {
    Database = require(modPath);
    break;
  } catch {}
}
if (!Database) {
  console.error('❌ Could not load better-sqlite3.');
  process.exit(1);
}

// CLI args
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const onlyEmailArg = args.find((a) => a.startsWith('--only-email='));
const ONLY_EMAIL = onlyEmailArg ? onlyEmailArg.split('=')[1].trim().toLowerCase() : null;
const maxEmailsArg = args.find((a) => a.startsWith('--max-emails='));
const DIGEST_DAILY_CAP = maxEmailsArg
  ? Math.max(1, parseInt(maxEmailsArg.split('=')[1], 10) || 70)
  : Math.max(1, parseInt(process.env.DIGEST_DAILY_CAP || '70', 10) || 70);

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const MAIL_FROM = process.env.MAIL_FROM || 'PromoRadar <noreply@promoradar.store>';
const DB_PATH = process.env.USERS_DB_PATH || '/var/lib/promoradar/data/users.db';

function getSigningSecret() {
  const secret = process.env.SESSION_SECRET || process.env.RESEND_API_KEY || 'promoradar-fallback-dev-secret';
  return crypto.createHash('sha256').update(`unsub:${secret}`).digest('hex');
}

function createUnsubscribeToken(userId) {
  const payload = Buffer.from(userId, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function cleanMerchantDisplayName(name) {
  if (!name) return '';
  return name
    .replace(/\s+(?:ES\s+PT|MX\s+BR|US\s+CA|Many\s+GEOs|UAE|GCC|LATAM|WW|Global|UK|US|CA|DE|FR|ES|PT|IT|NL|PL|CZ|AU|UA|BR|MX|RO|TR|IN|ID|SA|KW|QA)\b(?:\s+(?:ES|PT|MX|BR|US|CA|UK|DE|FR|PL|UAE))?$/i, '')
    .trim();
}

function sanitizeDealDescription(description, code) {
  if (!description) return '';
  const trimmedCode = (code || '').trim();
  if (!trimmedCode || /^(?:none|deal|auto|n\/a)$/i.test(trimmedCode)) return description;
  const escaped = trimmedCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return description
    .replace(new RegExp(`\\b(?:use|enter|apply)\\s+(?:promo\\s+)?code\\s+${escaped}\\b`, 'gi'), 'Apply the verified promo code')
    .replace(new RegExp(`\\b${escaped}\\b`, 'g'), 'this verified code');
}

function loadActiveCoupons() {
  const candidates = [
    path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts'),
    '/var/www/promoradar.store/ssr/data/couponsData.ts',
    path.resolve(__dirname, 'couponsData.ts'),
  ];
  let raw = null;
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      raw = fs.readFileSync(p, 'utf8');
      break;
    }
  }
  if (!raw) throw new Error('couponsData.ts not found');

  const match = raw.match(/export const COUPONS_DATA[^=]*=\s*(\[[\s\S]*?\n\]);/);
  if (!match) throw new Error('Could not parse COUPONS_DATA array');

  const coupons = eval(`(${match[1]})`);
  const today = new Date().toISOString().slice(0, 10);

  return coupons.filter((c) => {
    if (!c || !c.storeSlug || !c.title) return false;
    if (c.expiryDate && c.expiryDate < today) return false;
    return true;
  });
}

function renderEmailHtml(user, deals, unsubUrl) {
  const cardsHtml = deals
    .map((d) => {
      const brand = cleanMerchantDisplayName(d.storeName || d.storeSlug);
      const desc = sanitizeDealDescription(d.description || '', d.code);
      const badge = d.discountBadge || 'VERIFIED DEAL';
      const goUrl = `https://promoradar.store/go/${d.storeSlug}/?src=watchlist_digest`;
      return `
        <tr>
          <td style="padding:0 0 14px 0;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e293b;border:1px solid #334155;border-radius:12px;">
              <tr>
                <td style="padding:18px 20px;">
                  <div style="font-size:12px;font-weight:700;color:#fbbf24;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">
                    ${brand} &bull; ${badge}
                  </div>
                  <div style="font-size:16px;font-weight:700;color:#f8fafc;margin-bottom:8px;line-height:1.35;">
                    ${d.title}
                  </div>
                  <div style="font-size:13px;color:#cbd5e1;line-height:1.5;margin-bottom:14px;">
                    ${desc}
                  </div>
                  <a href="${goUrl}" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;font-size:13px;text-decoration:none;padding:10px 18px;border-radius:8px;">
                    Claim Deal &rarr;
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f172a;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#f8fafc;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">
          <tr>
            <td style="padding:0 0 20px 0;text-align:left;">
              <span style="font-size:20px;font-weight:800;color:#f8fafc;">Promo<span style="color:#f59e0b;">Radar</span></span>
              <span style="font-size:12px;color:#94a3b8;margin-left:8px;">Radar Watchlist Digest</span>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 18px 0;font-size:14px;color:#cbd5e1;line-height:1.5;">
              Fresh verified offers matched to the stores you follow:
            </td>
          </tr>
          ${cardsHtml}
          <tr>
            <td style="padding:18px 0 0 0;border-top:1px solid #1e293b;font-size:12px;color:#64748b;line-height:1.6;text-align:center;">
              <a href="https://promoradar.store/account/" style="color:#94a3b8;text-decoration:underline;">Manage Preferences</a>
              &nbsp;&bull;&nbsp;
              <a href="${unsubUrl}" style="color:#94a3b8;text-decoration:underline;">One-Click Unsubscribe</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function main() {
  if (!fs.existsSync(DB_PATH)) {
    console.log(`ℹ️ Database not found at ${DB_PATH}. Skipping.`);
    return;
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Ensure schema exists even if worker runs before first SSR request
  db.exec(`
    CREATE TABLE IF NOT EXISTS digest_deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      deal_slug TEXT NOT NULL,
      merchant_slug TEXT NOT NULL,
      resend_id TEXT,
      sent_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, deal_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
  const userCols = db.prepare(`PRAGMA table_info(users)`).all();
  if (!userCols.some((c) => c.name === 'last_digest_sent_at')) {
    db.exec(`ALTER TABLE users ADD COLUMN last_digest_sent_at TEXT;`);
  }

  const activeCoupons = loadActiveCoupons();
  const couponsByStore = new Map();
  for (const c of activeCoupons) {
    const slug = c.storeSlug.toLowerCase();
    if (!couponsByStore.has(slug)) couponsByStore.set(slug, []);
    couponsByStore.get(slug).push(c);
  }

  let usersQuery = `
    SELECT id, email, digest_freq, last_digest_sent_at
    FROM users
    WHERE digest_freq IN ('daily', 'weekly')
  `;
  const params = [];
  if (ONLY_EMAIL) {
    usersQuery += ` AND lower(email) = ?`;
    params.push(ONLY_EMAIL);
  }
  const users = db.prepare(usersQuery).all(...params);

  const nowMs = Date.now();
  const DAILY_MS = 20 * 3600 * 1000;
  const WEEKLY_MS = 6.5 * 24 * 3600 * 1000;

  let sentCount = 0;
  let skippedCadence = 0;
  let skippedNoDeals = 0;

  const getWatchlist = db.prepare(`SELECT merchant_slug FROM watchlist_stores WHERE user_id = ?`);
  const getSentDeals = db.prepare(`SELECT deal_slug FROM digest_deliveries WHERE user_id = ?`);
  const insertDelivery = db.prepare(`
    INSERT OR IGNORE INTO digest_deliveries (user_id, deal_slug, merchant_slug, resend_id)
    VALUES (?, ?, ?, ?)
  `);
  const updateLastSent = db.prepare(`UPDATE users SET last_digest_sent_at = datetime('now') WHERE id = ?`);

  for (const user of users) {
    if (sentCount >= DIGEST_DAILY_CAP) {
      console.log(`⚠️ Reached DIGEST_DAILY_CAP (${DIGEST_DAILY_CAP}). Stopping to protect OTP quota.`);
      break;
    }

    if (user.last_digest_sent_at) {
      const lastMs = Date.parse(user.last_digest_sent_at.replace(' ', 'T') + 'Z');
      const minGap = user.digest_freq === 'daily' ? DAILY_MS : WEEKLY_MS;
      if (!Number.isNaN(lastMs) && nowMs - lastMs < minGap) {
        skippedCadence++;
        continue;
      }
    }

    const watched = getWatchlist.all(user.id).map((r) => r.merchant_slug.toLowerCase());
    if (watched.length === 0) {
      skippedNoDeals++;
      continue;
    }

    const alreadySent = new Set(getSentDeals.all(user.id).map((r) => r.deal_slug));
    const candidates = [];
    for (const slug of watched) {
      const storeDeals = couponsByStore.get(slug) || [];
      for (const d of storeDeals) {
        const dealSlug = d.id || `${d.storeSlug}::${d.title.slice(0, 24)}`;
        if (!alreadySent.has(dealSlug)) {
          candidates.push({ ...d, dealSlug });
        }
      }
    }

    if (candidates.length === 0) {
      skippedNoDeals++;
      continue;
    }

    const topDeals = candidates.slice(0, 6);
    const firstBrand = cleanMerchantDisplayName(topDeals[0].storeName || topDeals[0].storeSlug);
    const extraCount = topDeals.length - 1;
    const subject = extraCount > 0
      ? `New deals from ${firstBrand} (+${extraCount} more) — PromoRadar Watchlist`
      : `New verified deal from ${firstBrand} — PromoRadar Watchlist`;

    if (DRY_RUN) {
      console.log(`[DRY-RUN] Would send to ${user.email}: ${topDeals.length} deals (${subject})`);
      sentCount++;
      continue;
    }

    if (!RESEND_API_KEY) {
      console.error('❌ RESEND_API_KEY is not set.');
      process.exit(1);
    }

    const unsubToken = createUnsubscribeToken(user.id);
    const unsubUrl = `https://promoradar.store/api/user/unsubscribe/?token=${encodeURIComponent(unsubToken)}`;
    const html = renderEmailHtml(user, topDeals, unsubUrl);
    const text = topDeals
      .map((d) => `${cleanMerchantDisplayName(d.storeName || d.storeSlug)}: ${d.title} -> https://promoradar.store/go/${d.storeSlug}/?src=watchlist_digest`)
      .join('\n') + `\n\nUnsubscribe: ${unsubUrl}`;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [user.email],
        subject,
        html,
        text,
        headers: {
          'List-Unsubscribe': `<${unsubUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(`❌ Resend error for ${user.email}: HTTP ${res.status}`, data);
      continue;
    }

    const resendId = data.id || 'unknown';
    const tx = db.transaction(() => {
      for (const d of topDeals) {
        insertDelivery.run(user.id, d.dealSlug, d.storeSlug, resendId);
      }
      updateLastSent.run(user.id);
    });
    tx();

    sentCount++;
    console.log(`✅ Sent digest to ${user.email} (${topDeals.length} deals, resend_id=${resendId})`);
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log(`📊 Summary: sent=${sentCount}, skipped_cadence=${skippedCadence}, skipped_no_deals=${skippedNoDeals}, cap=${DIGEST_DAILY_CAP}`);
  db.close();
}

main().catch((err) => {
  console.error('❌ Digest worker failed:', err);
  process.exit(1);
});

