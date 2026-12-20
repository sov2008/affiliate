import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { getBlogDb, type BlogPostRow } from '../../../../../lib/blogDb';
import { getBlogOgDir, isValidOgSlug } from '../../../../../lib/blogOgRenderer';
import {
  estimateReadTime,
  getStoreSlugsByPostId,
  mapAdminPostRow,
  opsError,
  opsJson,
  requireOpsJsonAuth,
  slugifyBlog,
  VALID_POST_STATUSES,
  VALID_POST_TYPES,
} from '../../../../../lib/opsBlogHelpers';

export const prerender = false;

function parseId(raw: string | undefined): number | null {
  const n = parseInt(String(raw || ''), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export const GET: APIRoute = async ({ request, params }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const id = parseId(params.id);
  if (!id) return opsError('Invalid post ID', 400);

  const db = getBlogDb();
  const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id) as BlogPostRow | undefined;
  if (!row) return opsError('Post not found', 404);

  return opsJson({ post: mapAdminPostRow(row, getStoreSlugsByPostId(id)) });
};

export const PATCH: APIRoute = async ({ request, params }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const id = parseId(params.id);
  if (!id) return opsError('Invalid post ID', 400);

  const db = getBlogDb();
  const current = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id) as BlogPostRow | undefined;
  if (!current) return opsError('Post not found', 404);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return opsError('Invalid JSON body', 400);
  }

  const nextTitle = body.title !== undefined ? String(body.title).trim() : current.title;
  const nextExcerpt = body.excerpt !== undefined ? String(body.excerpt).trim() : current.excerpt;
  const nextSlug = body.slug !== undefined ? slugifyBlog(String(body.slug)) : current.slug;
  const nextSeoTitle = body.seo_title !== undefined ? String(body.seo_title).trim() : (current.seo_title || nextTitle);
  const nextMetaDesc = body.meta_description !== undefined ? String(body.meta_description).trim() : (current.meta_description || nextExcerpt);
  const nextCategory = body.category_slug !== undefined ? slugifyBlog(String(body.category_slug)) || current.category_slug : current.category_slug;
  const nextContent = body.content_md !== undefined ? String(body.content_md) : current.content_md;
  const nextRobots = body.robots_meta !== undefined ? String(body.robots_meta).trim() : current.robots_meta;

  let nextType = current.post_type;
  if (body.post_type !== undefined) {
    const candidate = String(body.post_type).toLowerCase().trim();
    if (!VALID_POST_TYPES.has(candidate)) return opsError('Invalid post_type', 400);
    nextType = candidate as BlogPostRow['post_type'];
  }

  let nextStatus = current.status;
  if (body.status !== undefined) {
    const candidate = String(body.status).toLowerCase().trim();
    if (!VALID_POST_STATUSES.has(candidate)) return opsError('Invalid status', 400);
    nextStatus = candidate as BlogPostRow['status'];
  }

  if (!nextTitle) return opsError('Title cannot be empty');
  if (!nextSlug) return opsError('Slug cannot be empty');
  if (!nextExcerpt) return opsError('Excerpt cannot be empty');
  if (nextExcerpt.toLowerCase() === nextTitle.toLowerCase()) {
    return opsError('Excerpt must not equal title', 400);
  }

  if (nextSlug !== current.slug) {
    const conflict = db.prepare('SELECT id FROM blog_posts WHERE slug = ? AND id != ?').get(nextSlug, id);
    if (conflict) return opsError(`Slug "${nextSlug}" is already in use`, 409);
  }

  const nowIso = new Date().toISOString();
  const nextPublishedAt =
    nextStatus === 'published' ? (current.published_at || nowIso) : current.published_at;
  const nextReadTime = estimateReadTime(nextContent);

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE blog_posts
       SET slug = ?, post_type = ?, category_slug = ?, title = ?, seo_title = ?,
           excerpt = ?, meta_description = ?, content_md = ?, read_time_min = ?,
           status = ?, robots_meta = ?, published_at = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextSlug,
      nextType,
      nextCategory,
      nextTitle,
      nextSeoTitle,
      nextExcerpt,
      nextMetaDesc,
      nextContent,
      nextReadTime,
      nextStatus,
      nextRobots,
      nextPublishedAt,
      nowIso,
      id
    );

    if (body.store_slugs !== undefined) {
      const rawStores = Array.isArray(body.store_slugs)
        ? body.store_slugs
        : typeof body.store_slugs === 'string'
          ? body.store_slugs.split(',')
          : [];
      const uniqueSlugs = Array.from(
        new Set(rawStores.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))
      );
      db.prepare('DELETE FROM blog_post_stores WHERE post_id = ?').run(id);
      const ins = db.prepare(
        'INSERT OR IGNORE INTO blog_post_stores (post_id, store_slug, sort_order) VALUES (?, ?, ?)'
      );
      uniqueSlugs.forEach((s, idx) => ins.run(id, s, idx));
    }
  });
  tx();

  const updated = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id) as BlogPostRow;
  return opsJson({ post: mapAdminPostRow(updated, getStoreSlugsByPostId(id)) });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const id = parseId(params.id);
  if (!id) return opsError('Invalid post ID', 400);

  const db = getBlogDb();
  const row = db.prepare('SELECT id, slug, og_image_path FROM blog_posts WHERE id = ?').get(id) as
    | { id: number; slug: string; og_image_path: string | null }
    | undefined;
  if (!row) return opsError('Post not found', 404);

  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(id);

  let removedOg = false;
  if (isValidOgSlug(row.slug)) {
    const filePath = path.join(getBlogOgDir(), `${row.slug}.webp`);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        removedOg = true;
      } catch (err) {
        console.error('[ops/blog/delete] Failed removing WebP:', err);
      }
    }
  }

  return opsJson({ deleted: true, id, slug: row.slug, removedOg });
};

