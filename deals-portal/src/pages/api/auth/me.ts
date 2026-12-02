import type { APIRoute } from 'astro';
import { getUsersDb } from '../../../lib/db/users';
import { jsonResponse } from '../../../lib/auth/session';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const user = context.locals.user;
  if (!user) {
    return jsonResponse({ user: null, savedCount: 0, watchlistCount: 0 });
  }

  const db = getUsersDb();
  const savedCount = (db.prepare('SELECT COUNT(*) as cnt FROM saved_deals WHERE user_id = ?').get(user.id) as { cnt: number }).cnt;
  const watchlistCount = (db.prepare('SELECT COUNT(*) as cnt FROM watchlist_stores WHERE user_id = ?').get(user.id) as { cnt: number }).cnt;

  return jsonResponse({ user, savedCount, watchlistCount });
};
