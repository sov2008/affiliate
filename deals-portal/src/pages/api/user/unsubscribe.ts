import type { APIRoute } from 'astro';
import { getUsersDb } from '../../../lib/db/users';
import { verifyUnsubscribeToken } from '../../../lib/auth/unsubscribeToken';

export const prerender = false;

function unsubscribeUser(token: string | null): boolean {
  const userId = verifyUnsubscribeToken(token);
  if (!userId) return false;
  const db = getUsersDb();
  const info = db
    .prepare(`UPDATE users SET digest_freq = 'off' WHERE id = ?`)
    .run(userId);
  return info.changes > 0;
}

export const GET: APIRoute = async ({ url }) => {
  const token = url.searchParams.get('token');
  const ok = unsubscribeUser(token);

  if (!ok) {
    return new Response(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Invalid Unsubscribe Link — PromoRadar</title></head><body style="font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;"><div style="max-width:440px;background:#1e293b;border:1px solid #334155;border-radius:16px;padding:32px;text-align:center;"><h1 style="margin:0 0 12px;font-size:20px;">Invalid or Expired Link</h1><p style="color:#94a3b8;font-size:14px;line-height:1.6;margin:0 0 24px;">We could not verify this unsubscribe token. You can manage your email preferences anytime in your PromoRadar account.</p><a href="https://promoradar.store/account/" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;text-decoration:none;padding:10px 20px;border-radius:10px;font-size:14px;">Go to Account</a></div></body></html>`,
      {
        status: 400,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  return new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Unsubscribed — PromoRadar</title></head><body style="font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;"><div style="max-width:440px;background:#1e293b;border:1px solid #334155;border-radius:16px;padding:32px;text-align:center;"><h1 style="margin:0 0 12px;font-size:22px;">You're Unsubscribed</h1><p style="color:#cbd5e1;font-size:14px;line-height:1.6;margin:0 0 24px;">Your Radar Watchlist email digests have been turned off. You can re-enable daily or weekly alerts anytime from your Personal Hub.</p><a href="https://promoradar.store/account/" style="display:inline-block;background:#6366f1;color:#ffffff;font-weight:700;text-decoration:none;padding:10px 20px;border-radius:10px;font-size:14px;">Manage Preferences</a></div></body></html>`,
    {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
};

export const POST: APIRoute = async ({ url }) => {
  const token = url.searchParams.get('token');
  const ok = unsubscribeUser(token);
  return new Response(JSON.stringify({ ok }), {
    status: ok ? 200 : 400,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
};

