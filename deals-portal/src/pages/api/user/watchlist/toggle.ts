import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../../lib/auth/session';

export const prerender = false;

const ToggleSchema = z.object({
  merchantSlug: z.string().min(1)
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) return jsonResponse({ error: 'Invalid origin' }, 403);
  const user = context.locals.user;
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const body = ToggleSchema.parse(await context.request.json());
    const db = getUsersDb();

    const existing = db
      .prepare('SELECT 1 FROM watchlist_stores WHERE user_id = ? AND merchant_slug = ?')
      .get(user.id, body.merchantSlug);

    let following = false;
    if (existing) {
      db.prepare('DELETE FROM watchlist_stores WHERE user_id = ? AND merchant_slug = ?').run(user.id, body.merchantSlug);
    } else {
      db.prepare('INSERT INTO watchlist_stores (user_id, merchant_slug, created_at) VALUES (?, ?, ?)').run(
        user.id,
        body.merchantSlug,
        Date.now()
      );
      following = true;
    }

    return jsonResponse({ ok: true, following });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Watchlist toggle failed' }, 400);
  }
};
