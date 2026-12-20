import type { APIRoute } from 'astro';
import { getBlogDb, upsertPost, type BlogPostRow, type BlogPostStatus, type BlogPostType } from '../../../../lib/blogDb';
import { renderBlogPreview } from '../../../../lib/blogOgRenderer';
import {
  buildOgInputFromRow,
  computeTokenOverlap,
  estimateReadTime,
  getStoreSlugsByPostId,
  mapAdminPostRow,
  opsError,
  opsJson,
  requireOpsJsonAuth,
  slugifyBlog,
  VALID_POST_STATUSES,
  VALID_POST_TYPES,
} from '../../../../lib/opsBlogHelpers';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const db = getBlogDb();
  const typeFilter = (url.searchParams.get('type') || '').trim().toLowerCase();
  const statusFilter = (url.searchParams.get('status') || '').trim().toLowerCase();
  const search = (url.searchParams.get('search') || '').trim().toLowerCase();

  const clauses: string[] = [];
  const params: unknown[] = [];

  if (typeFilter && typeFilter !== 'all' && VALID_POST_TYPES.has(typeFilter)) {
    clauses.push('post_type = ?');
    params.push(typeFilter);
  }
  if (statusFilter && statusFilter !== 'all' && VALID_POST_STATUSES.has(statusFilter)) {
    clauses.push('status = ?');
    params.push(statusFilter);
  }
  if (search) {
    clauses.push('(LOWER(title) LIKE ? OR LOWER(slug) LIKE ? OR LOWER(category_slug) LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT * FROM blog_posts ${whereSql}
       ORDER BY COALESCE(published_at, updated_at) DESC, id DESC
       LIMIT 300`
    )
    .all(...params) as BlogPostRow[];

  const posts = rows.map((row) => mapAdminPostRow(row, getStoreSlugsByPostId(row.id)));

  // Live overview counters
  const countRows = db
    .prepare(`SELECT status, post_type, COUNT(*) AS cnt FROM blog_posts GROUP BY status, post_type`)
    .all() as Array<{ status: string; post_type: string; cnt: number }>;

  const counts = {
    total: 0,
    published: 0,
    draft: 0,
    scheduled: 0,
    archived: 0,
    daily: 0,
    weekly: 0,
    monthly: 0,
    guide: 0,
    comparison: 0,
    stale_14d: 0,
  };
  for (const r of countRows) {
    const n = Number(r.cnt || 0);
    counts.total += n;
    if (r.status in counts) (counts as Record<string, number>)[r.status] += n;
    if (r.post_type in counts) (counts as Record<string, number>)[r.post_type] += n;
  }

  const staleCutoff = new Date(Date.now() - 14 * 86400000).toISOString();
  const staleRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM blog_posts
       WHERE status = 'published'
         AND (verified_at IS NULL OR verified_at < ?)`
    )
    .get(staleCutoff) as { cnt: number };
  counts.stale_14d = Number(staleRow?.cnt || 0);

  return opsJson({ posts, counts });
};

export const POST: APIRoute = async ({ request }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return opsError('Invalid JSON body', 400);
  }

  const title = String(body.title || '').trim();
  const slug = slugifyBlog(String(body.slug || title));
  const excerpt = String(body.excerpt || '').trim();
  const contentMd = String(body.content_md || body.contentMd || '').trim();
  const categorySlug = slugifyBlog(String(body.category_slug || body.categorySlug || 'guides')) || 'guides';
  const rawType = String(body.post_type || body.postType || 'guide').toLowerCase().trim();
  const postType: BlogPostType = VALID_POST_TYPES.has(rawType) ? (rawType as BlogPostType) : 'guide';
  const rawStatus = String(body.status || 'draft').toLowerCase().trim();
  const status: BlogPostStatus = VALID_POST_STATUSES.has(rawStatus) ? (rawStatus as BlogPostStatus) : 'draft';
  const seoTitle = String(body.seo_title || body.seoTitle || title).trim().slice(0, 72);
  const metaDescription = String(body.meta_description || body.metaDescription || excerpt).trim().slice(0, 170);
  const robotsMeta = String(body.robots_meta || body.robotsMeta || 'index, follow').trim();
  const rawStores = Array.isArray(body.store_slugs)
    ? body.store_slugs
    : typeof body.store_slugs === 'string'
      ? body.store_slugs.split(',')
      : [];
  const storeSlugs = Array.from(
    new Set(rawStores.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))
  );

  if (!title) return opsError('Title is required');
  if (!slug) return opsError('Valid slug is required');
  if (!excerpt) return opsError('Excerpt is required');
  if (!contentMd) return opsError('Content markdown is required');
  if (excerpt.toLowerCase() === title.toLowerCase()) {
    return opsError('Excerpt must not duplicate title');
  }
  if (computeTokenOverlap(title, excerpt) > 0.85) {
    return opsError('Excerpt overlaps too heavily with title');
  }

  const db = getBlogDb();
  const existing = db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(slug) as { id: number } | undefined;
  if (existing) {
    return opsError(`Post with slug "${slug}" already exists`, 409);
  }

  const nowIso = new Date().toISOString();
  let ogImagePath = '/og-default.png';
  try {
    const ogInput = buildOgInputFromRow(
      { slug, post_type: postType, title, category_slug: categorySlug, published_at: nowIso, updated_at: nowIso },
      storeSlugs
    );
    const ogRes = await renderBlogPreview(ogInput);
    ogImagePath = ogRes.publicPath;
  } catch (err) {
    console.error('[ops/blog/posts] OG render failed:', err);
  }

  const saved = upsertPost({
    slug,
    postType,
    categorySlug,
    title,
    seoTitle,
    excerpt,
    metaDescription,
    contentMd,
    ogImagePath,
    readTimeMin: estimateReadTime(contentMd),
    status,
    robotsMeta,
    publishedAt: status === 'published' ? nowIso : null,
    updatedAt: nowIso,
    verifiedAt: storeSlugs.length > 0 ? nowIso : null,
    storeSlugs,
  });

  const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(saved.id) as BlogPostRow;
  return opsJson({ post: mapAdminPostRow(row, saved.storeSlugs) }, 201);
};

