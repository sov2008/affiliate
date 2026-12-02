import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getUsersDb } from '../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../lib/auth/session';

export const prerender = false;

const SyncSchema = z.object({
  savedDeals: z.array(z.object({ dealSlug: z.string().min(1), merchantSlug: z.string().min(1) })).max(500).default([]),
  watchlistStores: z.array(z.string().min(1)).max(500).default([])
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) return jsonResponse({ error: 'Invalid origin' }, 403);
  const user = context.locals.user;
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const body = SyncSchema.parse(await context.request.json());
    const db = getUsersDb();
    const now = Date.now();

    const syncTx = db.transaction(() => {
      const insertDeal = db.prepare(
        `INSERT OR IGNORE INTO saved_deals (user_id, deal_slug, merchant_slug, created_at) VALUES (?, ?, ?, ?)`
      );
      for (const item of body.savedDeals) {
        insertDeal.run(user.id, item.dealSlug, item.merchantSlug, now);
      }

      const insertStore = db.prepare(
        `INSERT OR IGNORE INTO watchlist_stores (user_id, merchant_slug, created_at) VALUES (?, ?, ?)`
      );
      for (const merchantSlug of body.watchlistStores) {
        insertStore.run(user.id, merchantSlug, now);
      }
    });

    syncTx();

    const savedDeals = db.prepare('SELECT deal_slug, merchant_slug, created_at FROM saved_deals WHERE user_id = ?').all(user.id);
    const watchlistStores = db.prepare('SELECT merchant_slug, created_at FROM watchlist_stores WHERE user_id = ?').all(user.id);

    return jsonResponse({ ok: true, savedDeals, watchlistStores });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Sync failed' }, 400);
  }
};
