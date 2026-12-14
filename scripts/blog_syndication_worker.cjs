const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const ARTIFACTS_DIR = path.resolve(__dirname, '../artifacts_admitad');
const STATE_FILE = path.resolve(ARTIFACTS_DIR, 'blog_syndication_state.json');
const LOG_FILE = path.resolve(ARTIFACTS_DIR, 'blog_syndication_worker.log');
const BLOG_TS_PATH = path.resolve(__dirname, '../deals-portal/src/data/blogArticles.ts');
const BASE_URL = 'https://promoradar.store';

const DEVTO_API_KEY = process.env.DEVTO_API_KEY;
const HASHNODE_TOKEN = process.env.HASHNODE_TOKEN;
const HASHNODE_PUBLICATION_ID = process.env.HASHNODE_PUBLICATION_ID;
const MAX_PER_RUN = parseInt(process.env.SYNDICATION_BATCH_SIZE || '2', 10);
const DAEMON_MODE = process.argv.includes('--daemon') || process.env.SYNDICATION_DAEMON === 'true';
const DAEMON_INTERVAL_MS = parseInt(process.env.SYNDICATION_INTERVAL_MS || String(6 * 60 * 60 * 1000), 10);
const DISCOVERED_PLATFORMS_FILE = path.resolve(ARTIFACTS_DIR, 'discovered_publishing_platforms.json');

function log(msg) {
  const line = `[${new Date().toISOString()}] [BLOG-SYNDICATION] ${msg}`;
  console.log(line);
  try {
    if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {}
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {}
  return { telegraphToken: null, articles: {} };
}

function saveState(state) {
  if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function loadBlogArticles() {
  const esbuildPath = path.resolve(__dirname, '../deals-portal/node_modules/esbuild');
  const esbuild = require(esbuildPath);
  const res = esbuild.buildSync({
    entryPoints: [BLOG_TS_PATH],
    bundle: false,
    write: false,
    format: 'cjs',
    platform: 'node'
  });
  const code = res.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', code);
  fn(mod.exports, require, mod);
  return mod.exports.BLOG_ARTICLES || [];
}

async function ensureTelegraphToken(state) {
  if (state.telegraphToken) return state.telegraphToken;
  const res = await fetch('https://api.telegra.ph/createAccount?short_name=PromoRadar&author_name=PromoRadar%20Editorial&author_url=https://promoradar.store');
  const data = await res.json();
  if (data.ok && data.result?.access_token) {
    state.telegraphToken = data.result.access_token;
    saveState(state);
    return state.telegraphToken;
  }
  throw new Error('Failed to create Telegraph account');
}

function articleToPlainParagraphs(article) {
  const raw = (article.content || article.excerpt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const canonical = `${BASE_URL}/blog/${article.slug}/`;
  const nodes = [
    { tag: 'p', children: [article.excerpt || raw.slice(0, 280)] },
    { tag: 'p', children: [raw.slice(0, 1800)] },
    {
      tag: 'p',
      children: [
        'Read the full verified guide and active promo codes on ',
        { tag: 'a', attrs: { href: canonical }, children: ['PromoRadar'] },
        '.'
      ]
    }
  ];
  return nodes;
}

async function publishToTelegraph(token, article) {
  const content = articleToPlainParagraphs(article);
  const res = await fetch('https://api.telegra.ph/createPage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      access_token: token,
      title: article.title,
      author_name: 'PromoRadar Editorial',
      author_url: `${BASE_URL}/blog/${article.slug}/`,
      content,
      return_content: false
    })
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Telegraph error');
  return data.result.url;
}

async function publishToDevTo(article) {
  if (!DEVTO_API_KEY) return null;
  const canonical = `${BASE_URL}/blog/${article.slug}/`;
  const bodyMarkdown = `${article.excerpt || ''}\n\n${(article.content || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 3000)}\n\n---\n*Originally published on [PromoRadar](${canonical}).*`;
  const res = await fetch('https://dev.to/api/articles', {
    method: 'POST',
    headers: {
      'api-key': DEVTO_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      article: {
        title: article.title,
        published: true,
        body_markdown: bodyMarkdown,
        canonical_url: canonical,
        tags: ['deals', 'saas', 'productivity', 'webdev']
      }
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Dev.to HTTP ${res.status}`);
  return data.url;
}

async function publishToHashnode(article) {
  if (!HASHNODE_TOKEN || !HASHNODE_PUBLICATION_ID) return null;
  const canonical = `${BASE_URL}/blog/${article.slug}/`;
  const contentMarkdown = `${article.excerpt || ''}\n\n${(article.content || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 3000)}\n\n*Originally published on [PromoRadar](${canonical}).*`;
  const res = await fetch('https://gql.hashnode.com', {
    method: 'POST',
    headers: {
      'Authorization': HASHNODE_TOKEN,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      query: `mutation PublishPost($input: PublishPostInput!) { publishPost(input: $input) { post { url } } }`,
      variables: {
        input: {
          title: article.title,
          publicationId: HASHNODE_PUBLICATION_ID,
          contentMarkdown,
          originalArticleURL: canonical
        }
      }
    })
  });
  const data = await res.json();
  if (data.errors) throw new Error(data.errors[0].message);
  return data?.data?.publishPost?.post?.url;
}

async function publishToWriteAs(article) {
  const canonical = `${BASE_URL}/blog/${article.slug}/`;
  const body = `${article.excerpt || ''}\n\n${(article.content || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 3000)}\n\n---\n*Originally published on [PromoRadar](${canonical}).*`;
  const res = await fetch('https://write.as/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: article.title,
      body,
      font: 'sans'
    })
  });
  if (!res.ok) throw new Error(`Write.as HTTP ${res.status}`);
  const data = await res.json();
  const id = data?.data?.id;
  if (!id) throw new Error('Write.as missing post id');
  return `https://write.as/${id}`;
}

async function discoverNewPublishingPlatforms() {
  try {
    const res = await fetch('https://api.github.com/search/repositories?q=topic:blogging-platform+topic:api&sort=stars&order=desc&per_page=10', {
      headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'PromoRadar-Syndication-Worker' }
    });
    if (!res.ok) return;
    const data = await res.json();
    const list = (data.items || []).map(r => ({
      name: r.full_name,
      url: r.html_url,
      homepage: r.homepage,
      stars: r.stargazers_count,
      description: r.description
    }));
    fs.writeFileSync(DISCOVERED_PLATFORMS_FILE, JSON.stringify({ updatedAt: new Date().toISOString(), platforms: list }, null, 2), 'utf8');
    log(`Discovered ${list.length} publishing platforms -> ${DISCOVERED_PLATFORMS_FILE}`);
  } catch (e) {
    log(`Platform discovery failed: ${e.message}`);
  }
}

async function runOnce() {
  log('Starting blog syndication cycle...');
  await discoverNewPublishingPlatforms();
  const articles = loadBlogArticles();
  log(`Loaded ${articles.length} articles from blogArticles.ts`);
  const state = loadState();
  const telegraphToken = await ensureTelegraphToken(state);

  let processed = 0;
  for (const article of articles) {
    if (processed >= MAX_PER_RUN) break;
    if (!article.slug || !article.title) continue;

    state.articles[article.slug] = state.articles[article.slug] || {};
    const entry = state.articles[article.slug];

    let changed = false;
    if (!entry.telegraph) {
      try {
        const url = await publishToTelegraph(telegraphToken, article);
        entry.telegraph = { url, publishedAt: new Date().toISOString() };
        log(`Published to Telegraph: ${url}`);
        changed = true;
      } catch (e) {
        log(`Telegraph failed for ${article.slug}: ${e.message}`);
      }
    }

    if (!entry.writeas) {
      try {
        const url = await publishToWriteAs(article);
        entry.writeas = { url, publishedAt: new Date().toISOString() };
        log(`Published to Write.as: ${url}`);
        changed = true;
      } catch (e) {
        log(`Write.as failed for ${article.slug}: ${e.message}`);
      }
    }

    if (DEVTO_API_KEY && !entry.devto) {
      try {
        const url = await publishToDevTo(article);
        if (url) {
          entry.devto = { url, publishedAt: new Date().toISOString() };
          log(`Published to Dev.to: ${url}`);
          changed = true;
        }
      } catch (e) {
        log(`Dev.to failed for ${article.slug}: ${e.message}`);
      }
    }

    if (HASHNODE_TOKEN && HASHNODE_PUBLICATION_ID && !entry.hashnode) {
      try {
        const url = await publishToHashnode(article);
        if (url) {
          entry.hashnode = { url, publishedAt: new Date().toISOString() };
          log(`Published to Hashnode: ${url}`);
          changed = true;
        }
      } catch (e) {
        log(`Hashnode failed for ${article.slug}: ${e.message}`);
      }
    }

    if (changed) {
      saveState(state);
      processed++;
    }
  }

  log(`Done. Processed ${processed} articles in this run.`);
}

async function main() {
  await runOnce();
  if (DAEMON_MODE) {
    log(`Daemon mode active. Next run in ${Math.round(DAEMON_INTERVAL_MS / 60000)} min.`);
    setInterval(() => {
      runOnce().catch(err => log(`Cycle error: ${err.message}`));
    }, DAEMON_INTERVAL_MS);
  }
}

main().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});

