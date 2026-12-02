import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../../lib/auth/session';

export const prerender = false;

const VoteSchema = z.object({
  dealSlug: z.string().min(1),
  merchantSlug: z.string().min(1),
  status: z.enum(['worked', 'expired'])
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) return jsonResponse({ error: 'Invalid origin' }, 403);
  const user = context.locals.user;
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const body = VoteSchema.parse(await context.request.json());
    const db = getUsersDb();

    db.prepare(
      `INSERT INTO deal_history (user_id, deal_slug, merchant_slug, status, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, deal_slug) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`
    ).run(user.id, body.dealSlug, body.merchantSlug, body.status, Date.now());

    return jsonResponse({ ok: true, status: body.status });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Vote failed' }, 400);
  }
};
