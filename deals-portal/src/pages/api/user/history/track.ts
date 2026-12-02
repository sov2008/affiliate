import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../../lib/auth/session';

export const prerender = false;

const TrackSchema = z.object({
  dealSlug: z.string().min(1),
  merchantSlug: z.string().min(1)
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) return jsonResponse({ error: 'Invalid origin' }, 403);
  const user = context.locals.user;
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const rawText = await context.request.text();
    const body = TrackSchema.parse(JSON.parse(rawText));
    const db = getUsersDb();

    db.prepare(
      `INSERT INTO deal_history (user_id, deal_slug, merchant_slug, status, updated_at)
       VALUES (?, ?, ?, 'clicked', ?)
       ON CONFLICT(user_id, deal_slug) DO UPDATE SET updated_at = excluded.updated_at`
    ).run(user.id, body.dealSlug, body.merchantSlug, Date.now());

    return jsonResponse({ ok: true });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Track failed' }, 400);
  }
};

