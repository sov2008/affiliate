import { defineMiddleware } from 'astro:middleware';
import crypto from 'node:crypto';
import { getUsersDb } from './lib/db/users';
import type { UserProfile } from './env';

export const onRequest = defineMiddleware(async (context, next) => {
  const { cookies, locals, url, redirect } = context;
  const sessionCookie = cookies.get('pr_session')?.value;

  // Fast-path: zero DB overhead for unauthenticated bots/guests
  if (!sessionCookie) {
    locals.user = null;
  } else {
    try {
      const tokenHash = crypto.createHash('sha256').update(sessionCookie).digest('hex');
      const db = getUsersDb();
      const now = Date.now();

      const row = db
        .prepare(
          `SELECT u.* FROM sessions s
           JOIN users u ON u.id = s.user_id
           WHERE s.token_hash = ? AND s.expires_at > ?`
        )
        .get(tokenHash, now) as UserProfile | undefined;

      if (row) {
        locals.user = row;
      } else {
        locals.user = null;
        cookies.delete('pr_session', { path: '/' });
      }
    } catch {
      locals.user = null;
    }
  }

  // Protect /account and /api/user/*
  if (url.pathname.startsWith('/account') && !locals.user) {
    return redirect('/?auth=required', 302);
  }

  if (url.pathname.startsWith('/api/user') && !locals.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const response = await next();

  // Ensure public unauthenticated GET pages are microcacheable by Nginx
  if (
    !locals.user &&
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    !url.pathname.startsWith('/account') &&
    !url.pathname.startsWith('/api/') &&
    !url.pathname.startsWith('/go/') &&
    response.status === 200
  ) {
    response.headers.set('Cache-Control', 'public, max-age=60');
  } else if (url.pathname.startsWith('/account') || url.pathname.startsWith('/api/') || locals.user) {
    response.headers.set('Cache-Control', 'private, no-store');
  }

  return response;
});

