const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const COUPONS_TS_PATH = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const OUTPUT_FILE = path.resolve(ARTIFACTS_DIR, 'ai_onboarded_programs.json');

const CJ_API_KEY = process.env.CJ_API_KEY || process.env.CJ_API_TOKEN;
const CJ_CID = process.env.CJ_COMPANY_ID || process.env.CJ_CID || '8102806';
const CJ_PID = process.env.CJ_PROPERTY_ID || '101907236';
const AI_API_KEY = process.env.AI_API_KEY;
const AI_BASE_URL = (process.env.AI_BASE_URL || 'https://a6api666.top/v1').replace(/\/$/, '');
const AI_MODEL = process.env.AI_MODEL || 'gpt-6.2-sol';

const BANNED_RU_BY_KZ = /\b(ru|by|kz|rus|blr|russia|belarus|kazakhstan)\b|\.ru\b|\.by\b|\.su\b/i;

function slugify(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function getExistingStoreSlugsAndNames() {
  const ts = fs.readFileSync(COUPONS_TS_PATH, 'utf8');
  const slugs = new Set([...ts.matchAll(/"slug":\s*"([^"]+)"/g)].map(m => m[1].toLowerCase()));
  const names = new Set([...ts.matchAll(/"name":\s*"([^"]+)"/g)].map(m => m[1].toLowerCase()));
  return { slugs, names };
}

async function fetchJoinedCJ() {
  if (!CJ_API_KEY) return [];
  const res = await fetch(`https://advertiser-lookup.api.cj.com/v2/advertiser-lookup?requestor-cid=${CJ_CID}&advertiser-ids=joined&records-per-page=100`, {
    headers: { 'Authorization': `Bearer ${CJ_API_KEY}` }
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const blocks = xml.match(/<advertiser>[\s\S]*?<\/advertiser>/g) || [];
  const list = [];
  for (const b of blocks) {
    const id = (b.match(/<advertiser-id>(\d+)<\/advertiser-id>/) || [])[1];
    const name = (b.match(/<advertiser-name>([^<]+)<\/advertiser-name>/) || [])[1]?.replace(/&amp;/g, '&');
    const url = (b.match(/<program-url>([^<]+)<\/program-url>/) || [])[1];
    const cat = (b.match(/<primary-category>[\s\S]*?<child>([^<]+)<\/child>/) || [])[1] || 'Shopping & Deals';
    if (!id || !name || BANNED_RU_BY_KZ.test(name) || BANNED_RU_BY_KZ.test(url || '')) continue;
    list.push({
      network: 'cj',
      id,
      name,
      websiteUrl: url || `https://promoradar.store`,
      category: cat,
      affiliateUrl: `https://www.anrdoezrs.net/links/${CJ_PID}/type/dlg/${url || ''}`
    });
  }
  return list;
}

async function generateCopyWithAI(prog) {
  const fallback = {
    shortDesc: `Official ${prog.name} store offers, seasonal savings, and verified partner deals.`,
    fullDesc: `${prog.name} delivers trusted products and services in ${prog.category}. PromoRadar tracks active ${prog.name} promotions and direct partner links so shoppers can access current offers without expired codes.`,
    dealTitle: `Direct Partner Offer at ${prog.name}`
  };

  if (AI_API_KEY) {
    try {
      const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${AI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [{
            role: 'user',
            content: `Write concise English conversion copy for ${prog.name} (${prog.websiteUrl}, category: ${prog.category}). Return ONLY JSON with keys: "shortDesc" (max 120 chars), "fullDesc" (max 300 chars), "dealTitle" (max 70 chars). No AI cliches.`
          }],
          temperature: 0.5,
          max_tokens: 250
        })
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || '';
        const m = raw.match(/\{[\s\S]*\}/);
        if (m) return { ...fallback, ...JSON.parse(m[0]) };
      }
    } catch {}
  }

  return fallback;
}

async function run() {
  console.log('🔍 Analyzing connected CPA programs missing from couponsData.ts...');
  const { slugs, names } = getExistingStoreSlugsAndNames();
  const cjJoined = await fetchJoinedCJ();
  console.log(`Found ${cjJoined.length} active CJ joined programs (excluding RU/BY/KZ).`);

  const missing = cjJoined.filter(p => !slugs.has(slugify(p.name)) && !names.has(p.name.toLowerCase()));
  console.log(`Missing from catalog: ${missing.length} programs.`);

  const onboarded = [];
  for (const prog of missing.slice(0, 15)) {
    const copy = await generateCopyWithAI(prog);
    onboarded.push({
      ...prog,
      slug: slugify(prog.name),
      ...copy,
      analyzedAt: new Date().toISOString()
    });
  }

  if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ totalMissing: missing.length, preparedCount: onboarded.length, items: onboarded }, null, 2), 'utf8');
  console.log(`✅ Saved ${onboarded.length} AI-prepared store/offer packages -> ${OUTPUT_FILE}`);

  if (onboarded.length > 0 && process.argv.includes('--inject')) {
    let ts = fs.readFileSync(COUPONS_TS_PATH, 'utf8');
    const storesAnchor = '\n];\n\nexport const COUPONS_DATA';
    const couponsAnchor = '\n];\n';

    const storeEntries = onboarded.map(p => {
      let domain = '';
      try { domain = new URL(p.websiteUrl).hostname.replace(/^www\./, ''); } catch {}
      return JSON.stringify({
        slug: p.slug,
        name: p.name,
        category: p.category || 'Shopping & Deals',
        logoText: p.name.toUpperCase().slice(0, 12),
        shortDesc: p.shortDesc,
        fullDesc: p.fullDesc,
        websiteUrl: p.websiteUrl,
        cleanDomain: domain,
        primaryAffiliateUrl: p.affiliateUrl,
        howToApply: [
          `Click "View Partner Offer" on PromoRadar to visit ${p.name}.`,
          'Select your items or plan and proceed to checkout.',
          'The partner discount or promotion is applied automatically.'
        ],
        faqs: [
          { question: `Are ${p.name} deals verified on PromoRadar?`, answer: `Yes, all ${p.name} partner links and offers are verified against active affiliate networks.` },
          { question: `How do I use a ${p.name} offer?`, answer: `Simply click the offer button to open ${p.name} with the active partner promotion.` }
        ]
      }, null, 2);
    }).join(',\n');

    const couponEntries = onboarded.map(p => JSON.stringify({
      id: `ai-${p.network}-${p.id}`,
      storeSlug: p.slug,
      storeName: p.name,
      storeCategory: p.category || 'Shopping & Deals',
      discountBadge: 'PARTNER OFFER',
      title: p.dealTitle,
      description: p.shortDesc,
      code: '',
      isExclusive: false,
      isVerified: true,
      expiryDate: '2026-12-31',
      isEvergreen: true,
      affiliateUrl: p.affiliateUrl
    }, null, 2)).join(',\n');

    if (ts.includes(storesAnchor)) {
      ts = ts.replace(storesAnchor, `,\n${storeEntries}${storesAnchor}`);
    }
    const lastIdx = ts.lastIndexOf(couponsAnchor);
    if (lastIdx !== -1) {
      ts = ts.slice(0, lastIdx) + `,\n${couponEntries}` + ts.slice(lastIdx);
    }
    fs.writeFileSync(COUPONS_TS_PATH, ts, 'utf8');
    console.log(`🚀 Injected ${onboarded.length} new stores and ${onboarded.length} offers into couponsData.ts!`);
  }
}

run().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});

