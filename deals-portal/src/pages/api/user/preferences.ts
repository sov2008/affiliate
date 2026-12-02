import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../lib/auth/session';

export const prerender = false;

const PrefSchema = z.object({
  display_name: z.string().min(1).max(60).optional(),
  theme: z.enum(['system', 'light', 'dark']).optional(),
  digest_freq: z.enum(['instant', 'weekly', 'off']).optional()
});

export const PATCH: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) return jsonResponse({ error: 'Invalid origin' }, 403);
  const user = context.locals.user;
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const body = PrefSchema.parse(await context.request.json());
    const db = getUsersDb();

    db.prepare(
      `UPDATE users
       SET display_name = COALESCE(?, display_name),
           theme = COALESCE(?, theme),
           digest_freq = COALESCE(?, digest_freq)
       WHERE id = ?`
    ).run(body.display_name || null, body.theme || null, body.digest_freq || null, user.id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return jsonResponse({ ok: true, user: updated });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Update failed' }, 400);
  }
};
