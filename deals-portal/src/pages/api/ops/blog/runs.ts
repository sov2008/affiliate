import type { APIRoute } from 'astro';
import { getBlogDb } from '../../../../lib/blogDb';
import { opsJson, requireOpsJsonAuth } from '../../../../lib/opsBlogHelpers';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  const db = getBlogDb();
  const runs = db
    .prepare(
      `SELECT r.id, r.run_type, r.model, r.status, r.post_id, r.reject_reason,
              r.prompt_tokens, r.completion_tokens, r.duration_ms, r.created_at, r.finished_at,
              p.slug AS post_slug, p.title AS post_title
       FROM blog_runs r
       LEFT JOIN blog_posts p ON p.id = r.post_id
       ORDER BY r.id DESC
       LIMIT 30`
    )
    .all() as Array<Record<string, unknown>>;

  const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const hasRunning = runs.some(
    (r) => r.status === 'running' && String(r.created_at || '') > tenMinAgo
  );

  return opsJson({ runs, hasRunning });
};

