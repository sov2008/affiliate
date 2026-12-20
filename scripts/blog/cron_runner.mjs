import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadBlogSettings, loadDotEnv } from './llm_router.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const PROMORADAR_ROOT = process.env.PROMORADAR_ROOT ? path.resolve(process.env.PROMORADAR_ROOT) : ROOT;
const require = createRequire(import.meta.url);

// Load .env from repo root before reading process.env.* paths/keys
loadDotEnv(path.join(PROMORADAR_ROOT, '.env'));
if (PROMORADAR_ROOT !== '/var/www/affiliate') {
  loadDotEnv('/var/www/affiliate/.env');
}

function requireProdPkg(pkg) {
  const candidates = [
    process.env.PROMORADAR_NODE_MODULES ? path.join(process.env.PROMORADAR_NODE_MODULES, pkg) : '',
    path.join('/var/www/promoradar.store/ssr/node_modules', pkg),
    path.join(ROOT, 'deals-portal/node_modules', pkg),
    pkg,
  ].filter(Boolean);
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  return require(pkg);
}

const Database = requireProdPkg('better-sqlite3');

const BLOG_DB_PATH = process.env.BLOG_DB_PATH
  ? path.resolve(process.env.BLOG_DB_PATH)
  : path.join(ROOT, 'core/data/blog.sqlite');
const PIPELINE_PATH = path.join(__dirname, 'pipeline.mjs');

const VALID_SLOTS = new Set(['daily', 'weekly', 'monthly', 'guide']);

function parseArgs(argv) {
  let slot = 'daily';
  let force = false;
  for (const arg of argv) {
    if (arg.startsWith('--slot=')) {
      slot = arg.slice('--slot='.length).trim().toLowerCase();
    } else if (arg === '--force') {
      force = true;
    }
  }
  return { slot, force };
}

function hasRecentPostForSlot(db, slot) {
  const now = new Date();
  if (slot === 'daily') {
    const todayPrefix = now.toISOString().slice(0, 10);
    return db
      .prepare(
        `SELECT id, slug, status, COALESCE(published_at, updated_at) AS ts
         FROM blog_posts
         WHERE post_type = 'daily' AND status != 'archived'
           AND substr(COALESCE(published_at, updated_at), 1, 10) = ?
         LIMIT 1`
      )
      .get(todayPrefix);
  }
  if (slot === 'weekly') {
    const cutoff = new Date(now.getTime() - 6 * 86400_000).toISOString();
    return db
      .prepare(
        `SELECT id, slug, status, COALESCE(published_at, updated_at) AS ts
         FROM blog_posts
         WHERE post_type = 'weekly' AND status != 'archived'
           AND COALESCE(published_at, updated_at) >= ?
         LIMIT 1`
      )
      .get(cutoff);
  }
  if (slot === 'monthly') {
    const monthPrefix = now.toISOString().slice(0, 7);
    return db
      .prepare(
        `SELECT id, slug, status, COALESCE(published_at, updated_at) AS ts
         FROM blog_posts
         WHERE post_type = 'monthly' AND status != 'archived'
           AND substr(COALESCE(published_at, updated_at), 1, 7) = ?
         LIMIT 1`
      )
      .get(monthPrefix);
  }
  if (slot === 'guide') {
    const cutoff = new Date(now.getTime() - 2 * 86400_000).toISOString();
    return db
      .prepare(
        `SELECT id, slug, status, COALESCE(published_at, updated_at) AS ts
         FROM blog_posts
         WHERE post_type = 'guide' AND status != 'archived'
           AND COALESCE(published_at, updated_at) >= ?
         LIMIT 1`
      )
      .get(cutoff);
  }
  return null;
}

function getToggleForSlot(settings, slot) {
  if (slot === 'daily') return Boolean(settings.auto_publish_daily);
  if (slot === 'weekly') return settings.auto_publish_weekly !== undefined ? Boolean(settings.auto_publish_weekly) : Boolean(settings.auto_publish_daily);
  if (slot === 'monthly') return settings.auto_publish_monthly !== undefined ? Boolean(settings.auto_publish_monthly) : Boolean(settings.auto_publish_daily);
  return Boolean(settings.auto_publish_guides);
}

function main() {
  loadDotEnv();
  const { slot, force } = parseArgs(process.argv.slice(2));
  if (!VALID_SLOTS.has(slot)) {
    console.error(`[cron_runner] Invalid --slot=${slot}`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(BLOG_DB_PATH), { recursive: true });
  const settings = loadBlogSettings(BLOG_DB_PATH);
  const autoEnabled = getToggleForSlot(settings, slot);
  if (!autoEnabled) {
    console.log(`[cron_runner] SKIP: slot "${slot}" is toggled off in blog_settings.`);
    process.exit(0);
  }
  const publishMode = 'auto';

  const db = new Database(BLOG_DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('busy_timeout = 15000');

  let shouldRun = true;
  try {
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const running = db
      .prepare("SELECT id, created_at FROM blog_runs WHERE run_type = ? AND status = 'running' AND created_at > ? LIMIT 1")
      .get(slot, tenMinAgo);
    if (running) {
      console.log(`[cron_runner] SKIP: "${slot}" run #${running.id} already running since ${running.created_at}`);
      shouldRun = false;
      return;
    }

    if (!force) {
      const existing = hasRecentPostForSlot(db, slot);
      if (existing) {
        console.log(`[cron_runner] SKIP: "${slot}" idempotent guard hit (post #${existing.id} "${existing.slug}" at ${existing.ts}). Pass --force to override.`);
        shouldRun = false;
        return;
      }
    }

    const dailyLimit = Number(settings.daily_post_limit ?? 3);
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todayRow = db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM blog_posts
         WHERE status = 'published' AND substr(COALESCE(published_at, updated_at), 1, 10) = ?`
      )
      .get(todayPrefix);
    const publishedToday = Number(todayRow?.cnt || 0);

    if (autoEnabled && publishedToday >= dailyLimit) {
      console.log(`[cron_runner] SKIP: daily_post_limit reached (${publishedToday}/${dailyLimit})`);
      shouldRun = false;
      return;
    }

    console.log(`[cron_runner] Executing slot=${slot} publish=${publishMode} force=${force} publishedToday=${publishedToday}/${dailyLimit}`);
  } finally {
    try {
      db.close();
    } catch {}
  }

  if (!shouldRun) {
    process.exit(0);
  }

  execFileSync(process.execPath, [PIPELINE_PATH, `--type=${slot}`, `--publish=${publishMode}`], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env },
  });
  process.exit(0);
}

main();

