const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const STATE_FILE = path.resolve(ARTIFACTS_DIR, 'directory_submissions.json');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'directory_submission_worker.log');

const SITE_INFO = {
  name: 'PromoRadar',
  url: 'https://promoradar.store',
  category: 'Coupons, Deals & Affiliate Aggregator',
  features: [
    'Verified promo codes and merchant-direct deals',
    'Multi-region geo-targeted offers (US, UK, EU, GCC, UA, LATAM)',
    'AI-curated editorial deal guides and brand alternatives',
    'Clean, fast Astro-powered interface without pop-up spam'
  ]
};

const DIRECTORIES = [
  {
    id: 'producthunt',
    name: 'Product Hunt',
    submitUrl: 'https://www.producthunt.com/posts/new',
    taglineLimit: 60,
    descriptionLimit: 260,
    requiresAuthOrCaptcha: true
  },
  {
    id: 'saashub',
    name: 'SaaSHub',
    submitUrl: 'https://www.saashub.com/submit',
    taglineLimit: 80,
    descriptionLimit: 500,
    requiresAuthOrCaptcha: true
  },
  {
    id: 'alternativeto',
    name: 'AlternativeTo',
    submitUrl: 'https://alternativeto.net/manage-app/',
    taglineLimit: 100,
    descriptionLimit: 600,
    requiresAuthOrCaptcha: true
  },
  {
    id: 'betalist',
    name: 'BetaList',
    submitUrl: 'https://betalist.com/submit',
    taglineLimit: 80,
    descriptionLimit: 400,
    requiresAuthOrCaptcha: true
  },
  {
    id: 'startupstash',
    name: 'Startup Stash',
    submitUrl: 'https://startupstash.com/add-listing/',
    taglineLimit: 100,
    descriptionLimit: 500,
    requiresAuthOrCaptcha: true
  }
];

function log(msg) {
  const line = `[${new Date().toISOString()}] [DIRECTORY-WORKER] ${msg}`;
  console.log(line);
  try {
    if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {}
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    }
  } catch {}
  return { submissions: {} };
}

function saveState(state) {
  if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

async function generateDirectoryCopy(dir) {
  const fallback = {
    tagline: 'Verified promo codes and direct brand deals worldwide.',
    description: `${SITE_INFO.name} (${SITE_INFO.url}) aggregates verified promo codes, seasonal discounts, and direct merchant offers across SaaS, hosting, travel, and retail.`,
    tags: ['coupons', 'deals', 'savings', 'ecommerce', 'saas']
  };

  if (!NVIDIA_API_KEY) {
    log(`NVIDIA_API_KEY not set, using fallback copy for ${dir.name}`);
    return fallback;
  }

  const prompt = `Write a unique, human-sounding directory listing in English for ${SITE_INFO.name} (${SITE_INFO.url}) tailored for ${dir.name}.
Site details:
- Category: ${SITE_INFO.category}
- Key features: ${SITE_INFO.features.join('; ')}

Strict constraints:
- tagline: max ${dir.taglineLimit} characters.
- description: max ${dir.descriptionLimit} characters.
- tags: array of 4-5 relevant lowercase tags.
- NO AI clichés (do not use: unlock, unleash, elevate, game-changer, revolutionize, seamless, in today's fast-paced world).
- Return ONLY valid JSON with keys: "tagline", "description", "tags".`;

  try {
    const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-70b-instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.6,
        max_tokens: 400
      })
    });

    if (!res.ok) {
      log(`NIM API error for ${dir.name}: HTTP ${res.status}`);
      return fallback;
    }

    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      tagline: String(parsed.tagline || fallback.tagline).slice(0, dir.taglineLimit),
      description: String(parsed.description || fallback.description).slice(0, dir.descriptionLimit),
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : fallback.tags
    };
  } catch (err) {
    log(`NIM generation failed for ${dir.name}: ${err.message}`);
    return fallback;
  }
}

async function pingWebSubHub(feedUrl) {
  try {
    const body = new URLSearchParams({
      'hub.mode': 'publish',
      'hub.url': feedUrl
    });
    const res = await fetch('https://pubsubhubbub.appspot.com/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    log(`WebSub Hub ping (${feedUrl}): HTTP ${res.status}`);
    return res.ok;
  } catch (err) {
    log(`WebSub Hub ping failed: ${err.message}`);
    return false;
  }
}

async function run() {
  log('Starting directory submission worker...');
  await pingWebSubHub(`${SITE_INFO.url}/sitemap.xml`);
  const state = loadState();
  let updated = 0;

  for (const dir of DIRECTORIES) {
    const existing = state.submissions[dir.id];
    if (existing && (existing.status === 'submitted' || existing.status === 'ready_for_manual_submit')) {
      log(`Skipping ${dir.name} (status: ${existing.status})`);
      continue;
    }

    log(`Generating tailored listing copy for ${dir.name}...`);
    const copy = await generateDirectoryCopy(dir);

    state.submissions[dir.id] = {
      id: dir.id,
      name: dir.name,
      submitUrl: dir.submitUrl,
      status: dir.requiresAuthOrCaptcha ? 'ready_for_manual_submit' : 'pending',
      generatedAt: new Date().toISOString(),
      copy
    };
    updated++;
    log(`Prepared ${dir.name}: "${copy.tagline}"`);
  }

  if (updated > 0) {
    saveState(state);
    log(`Saved ${updated} new/updated directory packages to ${STATE_FILE}`);
  } else {
    log('All directories already processed.');
  }
}

run().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});

