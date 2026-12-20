import type { APIRoute } from 'astro';
import { getBlogDb, type BlogPostRow } from '../../../../../../lib/blogDb';
import { getLiveStoreSummary } from '../../../../../../lib/blogCatalogAdapter';
import {
  getStoreSlugsByPostId,
  opsError,
  opsJson,
  requireOpsJsonAuth,
} from '../../../../../../lib/opsBlogHelpers';

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const id = parseInt(String(params.id || ''), 10);
  if (!Number.isFinite(id) || id <= 0) return opsError('Invalid post ID', 400);

  const db = getBlogDb();
  const row = db.prepare('SELECT id, slug FROM blog_posts WHERE id = ?').get(id) as
    | Pick<BlogPostRow, 'id' | 'slug'>
    | undefined;
  if (!row) return opsError('Post not found', 404);

  const currentSlugs = getStoreSlugsByPostId(id);
  const kept: string[] = [];
  const dropped: string[] = [];

  for (const slug of currentSlugs) {
    const summary = getLiveStoreSummary(slug, 1);
    if (summary && summary.activeDealsCount > 0) {
      kept.push(slug);
    } else {
      dropped.push(slug);
    }
  }

  const nowIso = new Date().toISOString();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM blog_post_stores WHERE post_id = ?').run(id);
    const ins = db.prepare(
      'INSERT OR IGNORE INTO blog_post_stores (post_id, store_slug, sort_order) VALUES (?, ?, ?)'
    );
    kept.forEach((s, idx) => ins.run(id, s, idx));
    db.prepare('UPDATE blog_posts SET verified_at = ?, updated_at = ? WHERE id = ?').run(
      nowIso,
      nowIso,
      id
    );
  });
  tx();

  return opsJson({
    id,
    slug: row.slug,
    verified_at: nowIso,
    kept_count: kept.length,
    dropped_count: dropped.length,
    kept_stores: kept,
    dropped_stores: dropped,
  });
};

