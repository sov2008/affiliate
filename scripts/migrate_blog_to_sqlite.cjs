const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BLOG_TS_PATH = path.resolve(ROOT, 'deals-portal/src/data/blogArticles.ts');
const DB_PATH = process.env.BLOG_DB_PATH
  ? path.resolve(process.env.BLOG_DB_PATH)
  : path.resolve(ROOT, 'core/data/blog.sqlite');

function requireProdPkg(pkg) {
  const candidates = [
    process.env.PROMORADAR_NODE_MODULES ? path.join(process.env.PROMORADAR_NODE_MODULES, pkg) : '',
    path.join('/var/www/promoradar.store/ssr/node_modules', pkg),
    path.resolve(ROOT, 'deals-portal/node_modules', pkg),
    pkg,
  ].filter(Boolean);
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  return require(pkg);
}

const esbuild = requireProdPkg('esbuild');
const Database = requireProdPkg('better-sqlite3');

const DEFAULT_SETTINGS = {
  auto_publish_daily: true,
  auto_publish_guides: false,
  daily_post_limit: 3,
  dedup_threshold: 0.85,
  nim_writer_model: 'deepseek-ai/deepseek-v4.1-flash',
  nim_judge_model: 'nvidia/nemotron-3.5-decision-8b',
  nim_embed_model: 'nvidia/nemotron-3.5-embed-1b',
};

function loadBlogArticles() {
  const res = esbuild.buildSync({
    entryPoints: [BLOG_TS_PATH],
    bundle: false,
    write: false,
    format: 'cjs',
    platform: 'node',
  });
  const code = res.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', code);
  fn(mod.exports, require, mod);
  return mod.exports.BLOG_ARTICLES || [];
}

function slugifyCategory(cat) {
  return String(cat || 'guides')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseReadTimeMin(raw) {
  const m = String(raw || '').match(/(\d+)/);
  return m ? Math.max(1, parseInt(m[1], 10)) : 5;
}

function stripMarkdown(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFirstCleanParagraph(content, fallbackTitle) {
  const blocks = String(content || '')
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  for (const block of blocks) {
    if (block.startsWith('#')) continue;
    if (block.startsWith('---') || block.startsWith('***')) continue;
    if (/^[-*+]\s+/.test(block) && block.split('\n').length > 2) continue;
    const clean = stripMarkdown(block);
    if (clean.length >= 40 && clean.toLowerCase() !== String(fallbackTitle || '').trim().toLowerCase()) {
      return clean.length > 220 ? clean.slice(0, 217).replace(/\s+\S*$/, '') + '...' : clean;
    }
  }
  return stripMarkdown(fallbackTitle);
}

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 15000;

    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      post_type TEXT NOT NULL DEFAULT 'guide' CHECK (post_type IN ('daily','weekly','monthly','guide','comparison')),
      category_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      seo_title TEXT,
      excerpt TEXT NOT NULL,
      meta_description TEXT,
      content_md TEXT NOT NULL,
      metrics_json TEXT,
      og_image_path TEXT,
      read_time_min INTEGER NOT NULL DEFAULT 5,
      author_json TEXT,
      faqs_json TEXT,
      target_keywords_json TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','published','archived')),
      robots_meta TEXT NOT NULL DEFAULT 'index, follow',
      embedding_json TEXT,
      period_start TEXT,
      period_end TEXT,
      published_at TEXT,
      updated_at TEXT NOT NULL,
      verified_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_blog_type_date
      ON blog_posts(post_type, status, published_at DESC);

    CREATE TABLE IF NOT EXISTS blog_post_stores (
      post_id INTEGER NOT NULL,
      store_slug TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (post_id, store_slug),
      FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS blog_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_type TEXT NOT NULL,
      model TEXT,
      status TEXT NOT NULL CHECK (status IN ('running','ok','rejected','failed')),
      post_id INTEGER,
      reject_reason TEXT,
      prompt_tokens INTEGER,
      completion_tokens INTEGER,
      duration_ms INTEGER,
      created_at TEXT NOT NULL,
      finished_at TEXT,
      FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS blog_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  const seed = db.prepare('INSERT OR IGNORE INTO blog_settings (key, value_json, updated_at) VALUES (?, ?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    seed.run(k, JSON.stringify(v), now);
  }
}

function main() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const articles = loadBlogArticles();
  const db = new Database(DB_PATH);
  initSchema(db);

  const checkExisting = db.prepare('SELECT id, excerpt, title FROM blog_posts WHERE slug = ?');
  const insertPost = db.prepare(`
    INSERT INTO blog_posts (
      slug, post_type, category_slug, title, seo_title, excerpt, meta_description,
      content_md, metrics_json, og_image_path, read_time_min, author_json, faqs_json,
      target_keywords_json, status, robots_meta, embedding_json,
      period_start, period_end, published_at, updated_at, verified_at
    ) VALUES (
      @slug, @post_type, @category_slug, @title, @seo_title, @excerpt, @meta_description,
      @content_md, NULL, @og_image_path, @read_time_min, @author_json, @faqs_json,
      @target_keywords_json, 'published', 'index, follow', NULL,
      NULL, NULL, @published_at, @updated_at, @verified_at
    )
  `);
  const insertStore = db.prepare(
    'INSERT OR IGNORE INTO blog_post_stores (post_id, store_slug, sort_order) VALUES (?, ?, ?)'
  );
  const updateExcerpt = db.prepare(
    'UPDATE blog_posts SET excerpt = ?, meta_description = ?, updated_at = ? WHERE id = ?'
  );

  let inserted = 0;
  let skipped = 0;
  let fixedExcerpts = 0;

  const tx = db.transaction(() => {
    for (const article of articles) {
      const title = String(article.title || '').trim();
      let excerpt = String(article.description || '').trim();
      if (!excerpt || excerpt.toLowerCase() === title.toLowerCase()) {
        excerpt = extractFirstCleanParagraph(article.content, title);
        fixedExcerpts++;
      }

      const existing = checkExisting.get(article.slug);
      if (existing) {
        if (existing.excerpt && existing.excerpt.trim().toLowerCase() === String(existing.title || '').trim().toLowerCase()) {
          updateExcerpt.run(excerpt, excerpt, new Date().toISOString(), existing.id);
        }
        skipped++;
        continue;
      }

      const publishedAt = article.publishedAt || new Date().toISOString().slice(0, 10);
      const updatedAt = article.updatedAt || publishedAt;
      const info = insertPost.run({
        slug: article.slug,
        post_type: 'guide',
        category_slug: slugifyCategory(article.category),
        title,
        seo_title: article.seoTitle || title.slice(0, 65),
        excerpt,
        meta_description: excerpt,
        content_md: String(article.content || ''),
        og_image_path: article.featuredImage || '/og-default.png',
        read_time_min: parseReadTimeMin(article.readingTime),
        author_json: JSON.stringify(
          article.author || { name: 'PromoRadar Editorial Desk', role: 'Consumer Savings & Deal Verification' }
        ),
        faqs_json: JSON.stringify(Array.isArray(article.faqs) ? article.faqs : []),
        target_keywords_json: JSON.stringify(Array.isArray(article.targetKeywords) ? article.targetKeywords : []),
        published_at: publishedAt,
        updated_at: updatedAt,
        verified_at: updatedAt,
      });

      const postId = Number(info.lastInsertRowid);
      const related = Array.isArray(article.relatedStores) ? article.relatedStores : [];
      related.forEach((store, idx) => {
        if (store && store.slug) {
          insertStore.run(postId, String(store.slug).trim(), idx);
        }
      });

      inserted++;
    }
  });

  tx();
  db.close();

  console.log(
    JSON.stringify({
      dbPath: DB_PATH,
      sourceArticles: articles.length,
      inserted,
      skipped,
      fixedExcerpts,
    })
  );
}

main();

