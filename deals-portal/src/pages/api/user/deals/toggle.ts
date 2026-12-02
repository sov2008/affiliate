import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../../lib/auth/session';

export const prerender = false;

const ToggleSchema = z.object({
  dealSlug: z.string().min(1),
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
      .prepare('SELECT 1 FROM saved_deals WHERE user_id = ? AND deal_slug = ?')
      .get(user.id, body.dealSlug);

    let saved = false;
    if (existing) {
      db.prepare('DELETE FROM saved_deals WHERE user_id = ? AND deal_slug = ?').run(user.id, body.dealSlug);
    } else {
      db.prepare('INSERT INTO saved_deals (user_id, deal_slug, merchant_slug, created_at) VALUES (?, ?, ?, ?)').run(
        user.id,
        body.dealSlug,
        body.merchantSlug,
        Date.now()
      );
      saved = true;
    }

    return jsonResponse({ ok: true, saved });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Toggle failed' }, 400);
  }
};
