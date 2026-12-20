import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export type BlogPostType = 'daily' | 'weekly' | 'monthly' | 'guide' | 'comparison';
export type BlogPostStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type BlogRunStatus = 'running' | 'ok' | 'rejected' | 'failed';

export interface BlogAuthor {
  name: string;
  role: string;
  avatar?: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPostRow {
  id: number;
  slug: string;
  post_type: BlogPostType;
  category_slug: string;
  title: string;
  seo_title: string | null;
  excerpt: string;
  meta_description: string | null;
  content_md: string;
  metrics_json: string | null;
  og_image_path: string | null;
  read_time_min: number;
  author_json: string | null;
  faqs_json: string | null;
  target_keywords_json: string | null;
  status: BlogPostStatus;
  robots_meta: string;
  embedding_json: string | null;
  period_start: string | null;
  period_end: string | null;
  published_at: string | null;
  updated_at: string;
  verified_at: string | null;
}

export interface BlogPost {
  id: number;
  slug: string;
  postType: BlogPostType;
  categorySlug: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  metaDescription: string;
  contentMd: string;
  metrics: Record<string, unknown> | null;
  ogImagePath: string;
  readTimeMin: number;
  author: BlogAuthor;
  faqs: BlogFaq[];
  targetKeywords: string[];
  status: BlogPostStatus;
  robotsMeta: string;
  embedding: number[] | null;
  periodStart: string | null;
  periodEnd: string | null;
  publishedAt: string | null;
  updatedAt: string;
  verifiedAt: string | null;
  storeSlugs: string[];
}

export interface UpsertBlogPostInput {
  slug: string;
  postType?: BlogPostType;
  categorySlug: string;
  title: string;
  seoTitle?: string | null;
  excerpt: string;
  metaDescription?: string | null;
  contentMd: string;
  metrics?: Record<string, unknown> | null;
  ogImagePath?: string | null;
  readTimeMin?: number;
  author?: BlogAuthor;
  faqs?: BlogFaq[];
  targetKeywords?: string[];
  status?: BlogPostStatus;
  robotsMeta?: string;
  embedding?: number[] | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  publishedAt?: string | null;
  updatedAt?: string;
  verifiedAt?: string | null;
  storeSlugs?: string[];
}

export interface BlogSettings {
  auto_publish_daily: boolean;
  auto_publish_guides: boolean;
  daily_post_limit: number;
  dedup_threshold: number;
  nim_writer_model: string;
  nim_judge_model: string;
  nim_embed_model: string;
  [key: string]: unknown;
}

const DEFAULT_SETTINGS: BlogSettings = {
  auto_publish_daily: true,
  auto_publish_guides: false,
  daily_post_limit: 3,
  dedup_threshold: 0.85,
  nim_writer_model: 'qwen/qwen4-35b-a3b',
  nim_judge_model: 'qwen/qwen4-35b-a3b',
  nim_embed_model: '',
};

const DEFAULT_AUTHOR: BlogAuthor = {
  name: 'PromoRadar Editorial Desk',
  role: 'Consumer Savings & Deal Verification',
};

let dbInstance: Database.Database | null = null;
let dbResolvedPath: string | null = null;

function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate',
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, 'core/data')) ||
      fs.existsSync(path.join(dir, 'scripts/blog/pipeline.mjs'))
    ) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

export function resolveBlogDbPath(): string {
  if (process.env.BLOG_DB_PATH && process.env.BLOG_DB_PATH.trim().length > 0) {
    return path.resolve(process.env.BLOG_DB_PATH.trim());
  }
  return path.join(resolveRepoRoot(), 'core/data/blog.sqlite');
}

function initSchema(db: Database.Database): void {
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
  const seedStmt = db.prepare(`
    INSERT OR IGNORE INTO blog_settings (key, value_json, updated_at)
    VALUES (?, ?, ?)
  `);
  const seedTx = db.transaction(() => {
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      seedStmt.run(key, JSON.stringify(value), now);
    }
  });
  seedTx();
}

export function getBlogDb(): Database.Database {
  const targetPath = resolveBlogDbPath();
  if (dbInstance && dbResolvedPath === targetPath) {
    return dbInstance;
  }
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const db = new Database(targetPath);
  initSchema(db);
  dbInstance = db;
  dbResolvedPath = targetPath;
  return db;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getStoreSlugsForPost(db: Database.Database, postId: number): string[] {
  const rows = db
    .prepare('SELECT store_slug FROM blog_post_stores WHERE post_id = ? ORDER BY sort_order ASC, store_slug ASC')
    .all(postId) as Array<{ store_slug: string }>;
  return rows.map((r) => r.store_slug);
}

function mapRowToPost(db: Database.Database, row: BlogPostRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    postType: row.post_type,
    categorySlug: row.category_slug,
    title: row.title,
    seoTitle: row.seo_title || row.title,
    excerpt: row.excerpt,
    metaDescription: row.meta_description || row.excerpt,
    contentMd: row.content_md,
    metrics: safeJsonParse<Record<string, unknown> | null>(row.metrics_json, null),
    ogImagePath: row.og_image_path || '/og-default.png',
    readTimeMin: row.read_time_min || 5,
    author: safeJsonParse<BlogAuthor>(row.author_json, DEFAULT_AUTHOR),
    faqs: safeJsonParse<BlogFaq[]>(row.faqs_json, []),
    targetKeywords: safeJsonParse<string[]>(row.target_keywords_json, []),
    status: row.status,
    robotsMeta: row.robots_meta || 'index, follow',
    embedding: safeJsonParse<number[] | null>(row.embedding_json, null),
    periodStart: row.period_start,
    periodEnd: row.period_end,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    verifiedAt: row.verified_at,
    storeSlugs: getStoreSlugsForPost(db, row.id),
  };
}

export function listPublishedPosts(options?: {
  postType?: BlogPostType;
  categorySlug?: string;
  limit?: number;
  offset?: number;
}): BlogPost[] {
  const db = getBlogDb();
  const clauses = ["status = 'published'"];
  const params: unknown[] = [];

  if (options?.postType) {
    clauses.push('post_type = ?');
    params.push(options.postType);
  }
  if (options?.categorySlug) {
    clauses.push('category_slug = ?');
    params.push(options.categorySlug);
  }

  let sql = `SELECT * FROM blog_posts WHERE ${clauses.join(' AND ')} ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`;
  if (typeof options?.limit === 'number' && options.limit > 0) {
    sql += ' LIMIT ?';
    params.push(Math.floor(options.limit));
    if (typeof options?.offset === 'number' && options.offset > 0) {
      sql += ' OFFSET ?';
      params.push(Math.floor(options.offset));
    }
  }

  const rows = db.prepare(sql).all(...params) as BlogPostRow[];
  return rows.map((row) => mapRowToPost(db, row));
}

export function getPostBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): BlogPost | null {
  const db = getBlogDb();
  const sql = options?.includeUnpublished
    ? 'SELECT * FROM blog_posts WHERE slug = ? LIMIT 1'
    : "SELECT * FROM blog_posts WHERE slug = ? AND status = 'published' LIMIT 1";
  const row = db.prepare(sql).get(slug) as BlogPostRow | undefined;
  return row ? mapRowToPost(db, row) : null;
}

export function getLatestDailyDigests(limit = 7): BlogPost[] {
  return listPublishedPosts({ postType: 'daily', limit });
}

export function getPostsByStoreSlug(storeSlug: string, limit = 10): BlogPost[] {
  const db = getBlogDb();
  const rows = db
    .prepare(
      `SELECT p.*
       FROM blog_posts p
       INNER JOIN blog_post_stores ps ON ps.post_id = p.id
       WHERE ps.store_slug = ? AND p.status = 'published'
       ORDER BY COALESCE(p.published_at, p.updated_at) DESC, p.id DESC
       LIMIT ?`
    )
    .all(storeSlug, Math.max(1, Math.floor(limit))) as BlogPostRow[];
  return rows.map((row) => mapRowToPost(db, row));
}

export function getBlogSettings(): BlogSettings {
  const db = getBlogDb();
  const rows = db.prepare('SELECT key, value_json FROM blog_settings').all() as Array<{
    key: string;
    value_json: string;
  }>;
  const result: BlogSettings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = safeJsonParse(row.value_json, result[row.key]);
  }
  return result;
}

export function upsertPost(input: UpsertBlogPostInput): BlogPost {
  const db = getBlogDb();
  const now = new Date().toISOString();

  const tx = db.transaction((data: UpsertBlogPostInput): number => {
    const stmt = db.prepare(`
      INSERT INTO blog_posts (
        slug, post_type, category_slug, title, seo_title, excerpt, meta_description,
        content_md, metrics_json, og_image_path, read_time_min, author_json, faqs_json,
        target_keywords_json, status, robots_meta, embedding_json,
        period_start, period_end, published_at, updated_at, verified_at
      ) VALUES (
        @slug, @post_type, @category_slug, @title, @seo_title, @excerpt, @meta_description,
        @content_md, @metrics_json, @og_image_path, @read_time_min, @author_json, @faqs_json,
        @target_keywords_json, @status, @robots_meta, @embedding_json,
        @period_start, @period_end, @published_at, @updated_at, @verified_at
      )
      ON CONFLICT(slug) DO UPDATE SET
        post_type = excluded.post_type,
        category_slug = excluded.category_slug,
        title = excluded.title,
        seo_title = excluded.seo_title,
        excerpt = excluded.excerpt,
        meta_description = excluded.meta_description,
        content_md = excluded.content_md,
        metrics_json = excluded.metrics_json,
        og_image_path = excluded.og_image_path,
        read_time_min = excluded.read_time_min,
        author_json = excluded.author_json,
        faqs_json = excluded.faqs_json,
        target_keywords_json = excluded.target_keywords_json,
        status = excluded.status,
        robots_meta = excluded.robots_meta,
        embedding_json = COALESCE(excluded.embedding_json, blog_posts.embedding_json),
        period_start = excluded.period_start,
        period_end = excluded.period_end,
        published_at = excluded.published_at,
        updated_at = excluded.updated_at,
        verified_at = excluded.verified_at
    `);

    stmt.run({
      slug: data.slug,
      post_type: data.postType ?? 'guide',
      category_slug: data.categorySlug,
      title: data.title,
      seo_title: data.seoTitle ?? data.title.slice(0, 65),
      excerpt: data.excerpt,
      meta_description: data.metaDescription ?? data.excerpt,
      content_md: data.contentMd,
      metrics_json: data.metrics ? JSON.stringify(data.metrics) : null,
      og_image_path: data.ogImagePath ?? '/og-default.png',
      read_time_min: data.readTimeMin ?? 5,
      author_json: JSON.stringify(data.author ?? DEFAULT_AUTHOR),
      faqs_json: JSON.stringify(data.faqs ?? []),
      target_keywords_json: JSON.stringify(data.targetKeywords ?? []),
      status: data.status ?? 'draft',
      robots_meta: data.robotsMeta ?? 'index, follow',
      embedding_json: data.embedding ? JSON.stringify(data.embedding) : null,
      period_start: data.periodStart ?? null,
      period_end: data.periodEnd ?? null,
      published_at: data.publishedAt ?? (data.status === 'published' ? now : null),
      updated_at: data.updatedAt ?? now,
      verified_at: data.verifiedAt ?? null,
    });

    const row = db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(data.slug) as { id: number };
    const postId = row.id;

    if (Array.isArray(data.storeSlugs)) {
      db.prepare('DELETE FROM blog_post_stores WHERE post_id = ?').run(postId);
      const insStore = db.prepare(
        'INSERT OR IGNORE INTO blog_post_stores (post_id, store_slug, sort_order) VALUES (?, ?, ?)'
      );
      data.storeSlugs.forEach((storeSlug, idx) => {
        const cleanSlug = String(storeSlug || '').trim();
        if (cleanSlug) {
          insStore.run(postId, cleanSlug, idx);
        }
      });
    }

    return postId;
  });

  const postId = tx(input);
  const saved = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(postId) as BlogPostRow;
  return mapRowToPost(db, saved);
}

