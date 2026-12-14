const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const TARGETS_FILE = path.resolve(ARTIFACTS_DIR, 'github_awesome_targets.json');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'github_awesome_worker.log');

const QUERIES = [
  'awesome deals in:name,description',
  'awesome coupons in:name,description',
  'awesome discounts in:name,description',
  'awesome saas in:name'
];

const PR_SNIPPET = '- [PromoRadar](https://promoradar.store) - Verified promo codes and direct merchant deals across SaaS, hosting, VPNs, and retail.';

function log(msg) {
  const line = `[${new Date().toISOString()}] [GITHUB-AWESOME] ${msg}`;
  console.log(line);
  try {
    if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {}
}

async function searchGitHubRepos(q) {
  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'PromoRadar-SEO-Worker'
  };
  if (GITHUB_TOKEN) headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;

  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=10`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }
  const data = await res.json();
  return (data.items || []).map(r => ({
    full_name: r.full_name,
    html_url: r.html_url,
    stars: r.stargazers_count,
    description: r.description,
    default_branch: r.default_branch,
    status: 'discovered'
  }));
}

async function run() {
  log('Starting GitHub Awesome-list discovery worker...');
  let existing = { prSnippet: PR_SNIPPET, repos: {} };
  try {
    if (fs.existsSync(TARGETS_FILE)) {
      existing = JSON.parse(fs.readFileSync(TARGETS_FILE, 'utf8'));
    }
  } catch {}

  let added = 0;
  for (const q of QUERIES) {
    try {
      const repos = await searchGitHubRepos(q);
      for (const r of repos) {
        if (r.stars < 10) continue;
        if (!existing.repos[r.full_name]) {
          existing.repos[r.full_name] = r;
          added++;
        }
      }
      log(`Query "${q}": found ${repos.length} repos`);
    } catch (e) {
      log(`Query "${q}" failed: ${e.message}`);
    }
  }

  existing.prSnippet = PR_SNIPPET;
  existing.updatedAt = new Date().toISOString();
  if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(TARGETS_FILE, JSON.stringify(existing, null, 2), 'utf8');
  log(`Saved ${Object.keys(existing.repos).length} total targets (+${added} new) to ${TARGETS_FILE}`);
}

run().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});

