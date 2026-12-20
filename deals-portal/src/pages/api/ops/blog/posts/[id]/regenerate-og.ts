import type { APIRoute } from 'astro';
import { getBlogDb, type BlogPostRow } from '../../../../../../lib/blogDb';
import { renderBlogPreview } from '../../../../../../lib/blogOgRenderer';
import {
  buildOgInputFromRow,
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
  const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id) as BlogPostRow | undefined;
  if (!row) return opsError('Post not found', 404);

  const storeSlugs = getStoreSlugsByPostId(id);
  const input = buildOgInputFromRow(row, storeSlugs);
  const result = await renderBlogPreview(input);
  const nowIso = new Date().toISOString();

  db.prepare('UPDATE blog_posts SET og_image_path = ?, updated_at = ? WHERE id = ?').run(
    result.publicPath,
    nowIso,
    id
  );

  return opsJson({
    id,
    slug: row.slug,
    og_image_path: result.publicPath,
    bytes: result.bytes,
    updated_at: nowIso,
  });
};

