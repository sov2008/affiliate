import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { buildFactSheet, loadLiveCatalog } from './aggregator.mjs';
import { generateJson, createEmbedding, cosineSimilarity, loadBlogSettings, loadDotEnv } from './llm_router.mjs';
import { runQaGate } from './qa_gate.mjs';
import { renderBlogPreviewsBatch, renderSingleBlogPreview } from './render_og.mjs';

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
const QUEUE_DB_PATH = process.env.CONTENT_QUEUE_DB_PATH
  ? path.resolve(process.env.CONTENT_QUEUE_DB_PATH)
  : path.join(ROOT, 'core/data/content_queue.sqlite');
const BLOG_OG_DIR = process.env.BLOG_OG_DIR && process.env.BLOG_OG_DIR.trim()
  ? path.resolve(process.env.BLOG_OG_DIR.trim())
  : path.join(ROOT, 'core/data/blog-og');
const INDEXNOW_SCRIPT = path.join(ROOT, 'scripts/submit_promoradar_indexnow.cjs');

const VALID_TYPES = new Set(['daily', 'weekly', 'monthly', 'guide', 'comparison']);

function parseArgs(argv) {
  const opts = {
    type: 'daily',
    topic: '',
    category: '',
    stores: [],
    publish: 'auto',
    dryRun: false,
    runId: null,
    backfillOg: false,
    force: false,
  };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--backfill-og') opts.backfillOg = true;
    else if (arg === '--force') opts.force = true;
    else if (arg.startsWith('--type=')) opts.type = arg.slice('--type='.length).toLowerCase().trim();
    else if (arg.startsWith('--topic=')) opts.topic = arg.slice('--topic='.length).trim();
    else if (arg.startsWith('--category=')) opts.category = arg.slice('--category='.length).trim();
    else if (arg.startsWith('--stores=')) {
      opts.stores = arg.slice('--stores='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--publish=')) opts.publish = arg.slice('--publish='.length).toLowerCase().trim();
    else if (arg.startsWith('--run-id=')) {
      const n = parseInt(arg.slice('--run-id='.length), 10);
      if (Number.isFinite(n) && n > 0) opts.runId = n;
    }
  }
  return opts;
}

function openBlogDb() {
  fs.mkdirSync(path.dirname(BLOG_DB_PATH), { recursive: true });
  const db = new Database(BLOG_DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 15000');
  return db;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function estimateReadTimeMin(contentMd) {
  const words = String(contentMd || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 210));
}

function normalizeTokenSet(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

function jaccardSimilarity(a, b) {
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const tok of a) {
    if (b.has(tok)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function buildWriterMessages(type, factSheet, opts, retryReason = '') {
  const system = [
    'You are the lead editor of PromoRadar, a verified coupon and deals intelligence desk.',
    'Write crisp, human, direct-response English copy backed STRICTLY by the provided fact_sheet JSON.',
    'RULES:',
    '- NEVER invent promo codes, discount percentages, store names, or deal counts not in fact_sheet.',
    '- Title MUST be <= 72 characters.',
    '- Excerpt must summarize the buyer payoff without duplicating title wording (<60% token overlap).',
    '- meta_description MUST be 115-165 characters.',
    '- Avoid AI cliches (no "in today\'s digital landscape", "delve into", "game-changer", "unlock", "unleash", "elevate").',
    '- Embed live store cards using {{deal_widget:store_slug}} shortcodes ONLY for slugs present in fact_sheet.',
    '- Return a SINGLE valid JSON object with exact keys:',
    '  title, seo_title, slug, excerpt, meta_description, category_slug, content_md, faqs (array of {question,answer}),',
    '  target_keywords (string[]), featured_store_slugs (string[]), social_posts ({x, bluesky, mastodon}).',
  ].join('\n');

  const userPayload = {
    post_type: type,
    topic: opts.topic || undefined,
    requested_category: opts.category || undefined,
    fact_sheet: factSheet,
  };
  if (retryReason) {
    userPayload.qa_fix_required = `Previous draft failed QA: ${retryReason}. Fix every issue while keeping facts strictly aligned with fact_sheet.`;
  }

  return [
    { role: 'system', content: system },
    { role: 'user', content: JSON.stringify(userPayload) },
  ];
}

function buildOgInputFromArticle(postType, article, factSheet) {
  const featuredNames = (article.featured_store_slugs || [])
    .map((slug) => {
      const fsMatch = (factSheet.featuredStores || []).find((f) => f.slug === slug);
      return fsMatch ? fsMatch.name : slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    })
    .slice(0, 4);

  const categoryBars = Array.isArray(factSheet.categories)
    ? factSheet.categories.slice(0, 5).map((c) => ({
        label: c.category,
        avgDiscount: c.avgDiscount || 0,
        count: c.deals || 0,
      }))
    : undefined;

  return {
    slug: article.slug,
    postType,
    title: article.title,
    categoryLabel: article.category_slug || postType,
    dateStamp: factSheet.dateStamp,
    verifiedDrops: factSheet.metrics?.activeDeals || 0,
    maxDiscount: factSheet.metrics?.maxDiscount || 0,
    avgDiscount: factSheet.metrics?.avgDiscount || 0,
    featuredBrands: featuredNames,
    categoryBars,
  };
}

function determinePublishStatus(db, opts, settings) {
  if (opts.dryRun) return 'draft';
  if (opts.publish === 'draft') return 'draft';
  if (opts.publish === 'published') return 'published';

  // auto mode: enforce settings + daily_post_limit
  const isDailyFamily = opts.type === 'daily' || opts.type === 'weekly' || opts.type === 'monthly';
  const autoAllowed = isDailyFamily ? Boolean(settings.auto_publish_daily) : Boolean(settings.auto_publish_guides);
  if (!autoAllowed) return 'draft';

  const limit = Number(settings.daily_post_limit) || 3;
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const row = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM blog_posts
       WHERE status = 'published' AND substr(COALESCE(published_at, updated_at), 1, 10) = ?`
    )
    .get(todayPrefix);
  const publishedToday = Number(row?.cnt || 0);
  return publishedToday < limit ? 'published' : 'draft';
}

function runDailyRollingNoindex(db) {
  const cutoff = new Date(Date.now() - 14 * 86400000).toISOString();
  const res = db
    .prepare(
      `UPDATE blog_posts
       SET robots_meta = 'noindex, follow', updated_at = ?
       WHERE post_type = 'daily'
         AND COALESCE(published_at, updated_at) < ?
         AND robots_meta != 'noindex, follow'`
    )
    .run(new Date().toISOString(), cutoff);
  return res.changes || 0;
}

function enqueueXPost(article, publicSlug) {
  const xText = String(article?.social_posts?.x || '').trim();
  if (!xText || !fs.existsSync(QUEUE_DB_PATH)) return { enqueued: false, reason: 'no_x_copy_or_queue_db' };

  let qdb;
  try {
    qdb = new Database(QUEUE_DB_PATH);
    const hasTable = qdb
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='content_queue_v2'")
      .get();
    if (!hasTable) return { enqueued: false, reason: 'missing_content_queue_v2' };

    const nowSec = Math.floor(Date.now() / 1000);
    const id = `blog_${crypto.createHash('sha1').update(`${publicSlug}:${nowSec}`).digest('hex').slice(0, 12)}`;
    const targetUrl = `https://promoradar.org/blog/${publicSlug}/?utm_source=x&utm_medium=social&subid=promoradar_hub`;

    qdb
      .prepare(
        `INSERT INTO content_queue_v2
         (id, campaign_id, network, target_platform, platform, target_url, hook, body, payload, tracking_url, risk_score, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        `blog_${publicSlug}`,
        'promoradar_blog',
        'x',
        'x',
        targetUrl,
        String(article.title || '').slice(0, 120),
        xText,
        JSON.stringify({ social_posts: article.social_posts || {}, slug: publicSlug }),
        targetUrl,
        10,
        'pending',
        nowSec,
        nowSec
      );
    return { enqueued: true, id };
  } catch (err) {
    return { enqueued: false, reason: err.message };
  } finally {
    try { qdb?.close(); } catch {}
  }
}

function triggerIndexNow() {
  if (!fs.existsSync(INDEXNOW_SCRIPT)) return { ok: false, reason: 'script_missing' };
  try {
    execFileSync(process.execPath, [INDEXNOW_SCRIPT], {
      cwd: ROOT,
      stdio: 'pipe',
      timeout: 30000,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err.message.slice(0, 160) };
  }
}

async function runBackfillOg(force = false) {
  const db = openBlogDb();
  const rows = db
    .prepare('SELECT id, slug, post_type, category_slug, title, published_at, updated_at FROM blog_posts ORDER BY id ASC')
    .all();

  if (rows.length === 0) {
    console.log('[backfill-og] No blog_posts rows found.');
    db.close();
    return;
  }

  fs.mkdirSync(BLOG_OG_DIR, { recursive: true });
  const pendingRows = force
    ? rows
    : rows.filter((row) => !fs.existsSync(path.join(BLOG_OG_DIR, `${row.slug}.webp`)));

  if (pendingRows.length === 0) {
    console.log(`[backfill-og] All ${rows.length} WebP previews already exist in ${BLOG_OG_DIR} (use --force to regenerate).`);
    db.close();
    return;
  }

  console.log(`[backfill-og] Rendering ${pendingRows.length}/${rows.length} missing WebP previews (force=${force})...`);
  const catalog = loadLiveCatalog();
  const getStores = db.prepare('SELECT store_slug FROM blog_post_stores WHERE post_id = ? ORDER BY sort_order ASC');
  const items = pendingRows.map((row) => {
    const storeRows = getStores.all(row.id);
    let maxDiscount = 0;
    let verifiedDrops = 0;
    const featuredBrands = [];
    for (const sr of storeRows) {
      const store = catalog.activeStoresBySlug.get(sr.store_slug);
      if (store) {
        featuredBrands.push(store.name);
        verifiedDrops += store.activeDealsCount;
        if (store.maxDiscount > maxDiscount) maxDiscount = store.maxDiscount;
      } else {
        featuredBrands.push(sr.store_slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
      }
    }
    return {
      id: row.id,
      slug: row.slug,
      postType: row.post_type || 'guide',
      title: row.title,
      categoryLabel: row.category_slug || 'guides',
      dateStamp: row.published_at || row.updated_at || new Date().toISOString(),
      verifiedDrops: verifiedDrops > 0 ? verifiedDrops : catalog.totalActiveDeals,
      maxDiscount,
      featuredBrands: featuredBrands.slice(0, 4),
    };
  });

  const results = renderBlogPreviewsBatch(items.map(({ id, ...rest }) => rest));
  const updateStmt = db.prepare('UPDATE blog_posts SET og_image_path = ?, updated_at = ? WHERE id = ?');
  const nowIso = new Date().toISOString();
  for (let i = 0; i < results.length; i++) {
    updateStmt.run(results[i].publicPath, nowIso, items[i].id);
    console.log(`[backfill-og] ${results[i].slug}.webp -> ${(results[i].bytes / 1024).toFixed(1)} KB (${results[i].publicPath})`);
  }
  db.close();
}

function startOrAttachRun(db, opts) {
  if (opts.dryRun) return null;
  const nowIso = new Date().toISOString();
  if (opts.runId) {
    db.prepare("UPDATE blog_runs SET status = 'running', run_type = ? WHERE id = ?").run(opts.type, opts.runId);
    return opts.runId;
  }
  const info = db
    .prepare("INSERT INTO blog_runs (run_type, status, created_at) VALUES (?, 'running', ?)")
    .run(opts.type, nowIso);
  return Number(info.lastInsertRowid);
}

function finishRun(db, runId, fields) {
  if (!runId) return;
  db.prepare(
    `UPDATE blog_runs
     SET status = ?, model = COALESCE(?, model), post_id = COALESCE(?, post_id),
         reject_reason = ?, prompt_tokens = ?, completion_tokens = ?, duration_ms = ?, finished_at = ?
     WHERE id = ?`
  ).run(
    fields.status,
    fields.model ?? null,
    fields.postId ?? null,
    fields.rejectReason ?? null,
    fields.promptTokens ?? null,
    fields.completionTokens ?? null,
    fields.durationMs ?? null,
    new Date().toISOString(),
    runId
  );
}

async function main() {
  loadDotEnv();
  const opts = parseArgs(process.argv.slice(2));

  if (opts.backfillOg) {
    await runBackfillOg(opts.force);
    return;
  }

  if (!VALID_TYPES.has(opts.type)) {
    throw new Error(`Invalid --type=${opts.type}. Expected one of: ${Array.from(VALID_TYPES).join(', ')}`);
  }

  const startedAt = Date.now();
  const settings = loadBlogSettings(BLOG_DB_PATH);
  const db = openBlogDb();
  const runId = startOrAttachRun(db, opts);

  let usedModel = null;
  let totalPromptTokens = 0;
  let totalCompletionTokens = 0;

  try {
    const catalog = loadLiveCatalog();
    const factSheet = buildFactSheet({
      type: opts.type,
      category: opts.category,
      topic: opts.topic,
      stores: opts.stores,
    });

    console.log(
      `[pipeline] type=${opts.type} dryRun=${opts.dryRun} activeStores=${factSheet.metrics.activeStores} activeDeals=${factSheet.metrics.activeDeals} maxDiscount=${factSheet.metrics.maxDiscount}%`
    );

    // Optional embedding dedup check with local token Jaccard fallback for guide/comparison
    let candidateEmbedding = null;
    if (opts.type === 'guide' || opts.type === 'comparison') {
      const seedText = `${opts.topic || opts.category || opts.type} ${(factSheet.featuredStores || []).map((s) => s.name).join(' ')}`;
      const embedModel = String(settings.nim_embed_model || '').trim();
      candidateEmbedding = embedModel ? await createEmbedding(seedText) : null;
      const threshold = Number(settings.dedup_threshold) || 0.75;

      if (candidateEmbedding) {
        const existing = db
          .prepare("SELECT id, slug, title, embedding_json FROM blog_posts WHERE post_type IN ('guide','comparison') AND embedding_json IS NOT NULL")
          .all();
        for (const row of existing) {
          try {
            const vec = JSON.parse(row.embedding_json);
            const sim = cosineSimilarity(candidateEmbedding, vec);
            if (sim > threshold) {
              const reason = `Duplicate of #${row.id} (${row.slug}), cosine=${sim.toFixed(3)} > ${threshold}`;
              console.log(`[pipeline] SKIP: ${reason}`);
              finishRun(db, runId, { status: 'rejected', rejectReason: reason, durationMs: Date.now() - startedAt });
              db.close();
              return;
            }
          } catch {}
        }
      } else {
        const jaccardThreshold = Number(settings.dedup_threshold) || 0.75;
        const candidateTokens = normalizeTokenSet(`${opts.topic || ''} ${opts.category || ''} ${(opts.stores || []).join(' ')}`);
        if (candidateTokens.size > 0) {
          const existing = db
            .prepare("SELECT id, slug, title FROM blog_posts WHERE post_type IN ('guide','comparison')")
            .all();
          for (const row of existing) {
            const existingTokens = normalizeTokenSet(`${row.title || ''} ${String(row.slug || '').replace(/-/g, ' ')}`);
            const sim = jaccardSimilarity(candidateTokens, existingTokens);
            if (sim >= jaccardThreshold) {
              const reason = `Duplicate (local Jaccard) of #${row.id} (${row.slug}), jaccard=${sim.toFixed(3)} >= ${jaccardThreshold}`;
              console.log(`[pipeline] SKIP: ${reason}`);
              finishRun(db, runId, { status: 'rejected', rejectReason: reason, durationMs: Date.now() - startedAt });
              db.close();
              return;
            }
          }
        }
      }
    }

    // Generate Mega-JSON with max 1 QA retry
    let article = null;
    let qaResult = null;
    let retryReason = '';

    for (let attempt = 0; attempt < 2; attempt++) {
      const messages = buildWriterMessages(opts.type, factSheet, opts, retryReason);
      const llmRes = await generateJson(messages, { model: settings.nim_writer_model });
      usedModel = llmRes.model;
      totalPromptTokens += Number(llmRes.promptTokens || 0);
      totalCompletionTokens += Number(llmRes.completionTokens || 0);
      article = llmRes.data || {};
      article.slug = slugify(article.slug || article.title || `${opts.type}-${factSheet.dateStamp}`);

      qaResult = await runQaGate(article, factSheet, catalog);
      if (qaResult.pass) break;
      retryReason = qaResult.reason;
      console.warn(`[pipeline] QA failed (attempt ${attempt + 1}/2, stage=${qaResult.stage}): ${retryReason}`);
    }

    if (!qaResult?.pass) {
      finishRun(db, runId, {
        status: 'rejected',
        model: usedModel,
        rejectReason: qaResult?.reason || 'QA rejected',
        promptTokens: totalPromptTokens || null,
        completionTokens: totalCompletionTokens || null,
        durationMs: Date.now() - startedAt,
      });
      db.close();
      process.exitCode = 1;
      return;
    }

    const ogInput = buildOgInputFromArticle(opts.type, article, factSheet);
    if (opts.dryRun) {
      console.log(
        JSON.stringify(
          {
            dryRun: true,
            model: usedModel,
            qa: qaResult,
            slug: article.slug,
            title: article.title,
            category_slug: article.category_slug,
            featured_store_slugs: article.featured_store_slugs,
            ogPreviewInput: ogInput,
          },
          null,
          2
        )
      );
      db.close();
      return;
    }

    const ogResult = renderSingleBlogPreview(ogInput);
    const status = determinePublishStatus(db, opts, settings);
    const nowIso = new Date().toISOString();
    const publishedAt = status === 'published' ? nowIso : null;
    const readTimeMin = estimateReadTimeMin(article.content_md);
    const storeSlugs = Array.isArray(article.featured_store_slugs)
      ? Array.from(new Set(article.featured_store_slugs.map((s) => String(s).toLowerCase().trim()).filter(Boolean)))
      : [];

    const existingPost = db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(article.slug);
    let postId;
    if (existingPost) {
      postId = existingPost.id;
      db.prepare(
        `UPDATE blog_posts
         SET post_type = ?, category_slug = ?, title = ?, seo_title = ?, excerpt = ?, meta_description = ?,
             content_md = ?, metrics_json = ?, og_image_path = ?, read_time_min = ?, faqs_json = ?,
             target_keywords_json = ?, status = ?, embedding_json = COALESCE(?, embedding_json),
             period_start = ?, period_end = ?, published_at = COALESCE(published_at, ?),
             updated_at = ?, verified_at = ?
         WHERE id = ?`
      ).run(
        opts.type,
        String(article.category_slug || opts.category || 'deals'),
        String(article.title),
        article.seo_title ? String(article.seo_title) : null,
        String(article.excerpt),
        article.meta_description ? String(article.meta_description) : null,
        String(article.content_md),
        JSON.stringify(factSheet.metrics),
        ogResult.publicPath,
        readTimeMin,
        JSON.stringify(article.faqs || []),
        JSON.stringify(article.target_keywords || []),
        status,
        candidateEmbedding ? JSON.stringify(candidateEmbedding) : null,
        factSheet.periodStart || null,
        factSheet.periodEnd || null,
        publishedAt,
        nowIso,
        nowIso,
        postId
      );
    } else {
      const info = db
        .prepare(
          `INSERT INTO blog_posts
           (slug, post_type, category_slug, title, seo_title, excerpt, meta_description, content_md,
            metrics_json, og_image_path, read_time_min, faqs_json, target_keywords_json, status,
            robots_meta, embedding_json, period_start, period_end, published_at, updated_at, verified_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'index, follow', ?, ?, ?, ?, ?, ?)`
        )
        .run(
          article.slug,
          opts.type,
          String(article.category_slug || opts.category || 'deals'),
          String(article.title),
          article.seo_title ? String(article.seo_title) : null,
          String(article.excerpt),
          article.meta_description ? String(article.meta_description) : null,
          String(article.content_md),
          JSON.stringify(factSheet.metrics),
          ogResult.publicPath,
          readTimeMin,
          JSON.stringify(article.faqs || []),
          JSON.stringify(article.target_keywords || []),
          status,
          candidateEmbedding ? JSON.stringify(candidateEmbedding) : null,
          factSheet.periodStart || null,
          factSheet.periodEnd || null,
          publishedAt,
          nowIso,
          nowIso
        );
      postId = Number(info.lastInsertRowid);
    }

    db.prepare('DELETE FROM blog_post_stores WHERE post_id = ?').run(postId);
    const insStore = db.prepare('INSERT OR IGNORE INTO blog_post_stores (post_id, store_slug, sort_order) VALUES (?, ?, ?)');
    storeSlugs.forEach((slug, idx) => insStore.run(postId, slug, idx));

    let noindexedCount = 0;
    if (opts.type === 'daily') {
      noindexedCount = runDailyRollingNoindex(db);
    }

    let xQueueResult = null;
    let indexNowResult = null;
    if (status === 'published') {
      xQueueResult = enqueueXPost(article, article.slug);
      indexNowResult = triggerIndexNow();
    }

    finishRun(db, runId, {
      status: 'ok',
      model: usedModel,
      postId,
      promptTokens: totalPromptTokens || null,
      completionTokens: totalCompletionTokens || null,
      durationMs: Date.now() - startedAt,
    });

    console.log(
      JSON.stringify({
        ok: true,
        postId,
        slug: article.slug,
        status,
        ogImage: ogResult.publicPath,
        ogBytes: ogResult.bytes,
        noindexedOldDaily: noindexedCount,
        xQueue: xQueueResult,
        indexNow: indexNowResult,
      })
    );
  } catch (err) {
    const msg = err?.message || String(err);
    finishRun(db, runId, {
      status: 'failed',
      model: usedModel,
      rejectReason: msg.slice(0, 500),
      promptTokens: totalPromptTokens || null,
      completionTokens: totalCompletionTokens || null,
      durationMs: Date.now() - startedAt,
    });
    if (opts.dryRun && err?.code === 'MISSING_LLM_KEY') {
      console.warn(`[pipeline] Graceful dry-run exit: ${msg}`);
      db.close();
      return;
    }
    console.error(`[pipeline] ERROR: ${msg}`);
    db.close();
    process.exitCode = 1;
    return;
  }

  db.close();
}

main();

