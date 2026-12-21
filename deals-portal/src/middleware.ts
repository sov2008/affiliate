import { defineMiddleware } from 'astro:middleware';
import crypto from 'node:crypto';
import { getUsersDb } from './lib/db/users';
import type { UserProfile } from './env';
import { COUPONS_DATA, STORES_DATA } from './data/couponsData';
import { getUniqueCleanStores } from './utils/dealNormalizer';
import { isLegacyRemovedSlug } from './utils/legacySlugs';

const canonicalStores = getUniqueCleanStores(STORES_DATA, COUPONS_DATA);
const storesByAlias = new Map<string, (typeof canonicalStores)[number]>();
for (const store of canonicalStores) {
  for (const alias of [store.slug, store.originalSlug]) {
    if (alias && !storesByAlias.has(alias.toLowerCase())) {
      storesByAlias.set(alias.toLowerCase(), store);
    }
  }
}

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

  const legacyStoreMatch = /^\/store\/([^/]+)$/.exec(url.pathname);
  if (
    legacyStoreMatch &&
    (context.request.method === 'GET' || context.request.method === 'HEAD')
  ) {
    let legacySlug = legacyStoreMatch[1].toLowerCase();
    try {
      legacySlug = decodeURIComponent(legacySlug);
    } catch {
      // Keep the raw path segment; it cannot match a catalog entry.
    }

    const store = storesByAlias.get(legacySlug);
    if (store) {
      return new Response(null, {
        status: 301,
        headers: { Location: `/stores/${encodeURIComponent(store.slug)}/` }
      });
    }

    const removed = isLegacyRemovedSlug(legacySlug);
    const status = removed ? 410 : 404;
    const title = removed ? 'Store page removed' : 'Store not found';
    const message = removed
      ? 'This legacy merchant listing is no longer available.'
      : 'This store is not in the current merchant catalog.';
    const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, ${removed ? 'nofollow' : 'follow'}"><title>${title} | PromoRadar</title></head><body><main><h1>${title}</h1><p>${message}</p><a href="/stores/">Browse current stores</a></main></body></html>`;
    return new Response(body, {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': `noindex, ${removed ? 'nofollow' : 'follow'}`
      }
    });
  }

  const storePageWithoutSlash = /^\/stores\/([^/]+)$/.exec(url.pathname);
  if (
    storePageWithoutSlash &&
    storePageWithoutSlash[1] !== 'directory.json' &&
    (context.request.method === 'GET' || context.request.method === 'HEAD')
  ) {
    let storeSlug = storePageWithoutSlash[1].toLowerCase();
    try {
      storeSlug = decodeURIComponent(storeSlug);
    } catch {
      // Keep the raw path segment; it cannot match a catalog entry.
    }

    const store = storesByAlias.get(storeSlug);
    if (store && !isLegacyRemovedSlug(storeSlug)) {
      return redirect(`/stores/${encodeURIComponent(store.slug)}/${url.search}`, 301);
    }

    const removed = isLegacyRemovedSlug(storeSlug);
    const status = removed ? 410 : 404;
    const title = removed ? 'Store page removed' : 'Store not found';
    const message = removed
      ? 'This legacy merchant listing is no longer available.'
      : 'This store is not in the current merchant catalog.';
    const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, ${removed ? 'nofollow' : 'follow'}"><title>${title} | PromoRadar</title></head><body><main><h1>${title}</h1><p>${message}</p><a href="/stores/">Browse current stores</a></main></body></html>`;
    return new Response(body, {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': `noindex, ${removed ? 'nofollow' : 'follow'}`
      }
    });
  }

  const slashRedirectSafeMethod = context.request.method === 'GET' || context.request.method === 'HEAD';
  const slashRedirectExcludedRoots = ['/api', '/go', '/_astro', '/logos'];
  const isSlashRedirectExcluded =
    slashRedirectExcludedRoots.some(root => url.pathname === root || url.pathname.startsWith(`${root}/`))
    || ['/sitemap.xml', '/robots.txt', '/llms.txt'].includes(url.pathname);

  if (
    slashRedirectSafeMethod &&
    url.pathname !== '/' &&
    !url.pathname.endsWith('/') &&
    !isSlashRedirectExcluded &&
    !/(^|\/)[^/]+\.[^/]+$/.test(url.pathname)
  ) {
    return redirect(`${url.pathname}/${url.search}`, 301);
  }

  const response = await next();

  // Ensure public unauthenticated GET pages are microcacheable by Nginx
  if (
    !locals.user &&
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    url.pathname !== '/sitemap.xml' &&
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

