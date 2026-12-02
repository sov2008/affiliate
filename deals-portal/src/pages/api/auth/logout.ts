import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import { getUsersDb } from '../../../lib/db/users';
import { jsonResponse, verifyCsrfOrigin } from '../../../lib/auth/session';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }

  const sessionCookie = context.cookies.get('pr_session')?.value;
  if (sessionCookie) {
    const tokenHash = crypto.createHash('sha256').update(sessionCookie).digest('hex');
    const db = getUsersDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  }

  context.cookies.delete('pr_session', { path: '/' });
  return jsonResponse({ ok: true });
};
