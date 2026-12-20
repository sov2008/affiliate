import { checkOpsAuth, getOpsSecurityHeaders } from './opsAuth';
import { getBlogDb, type BlogPostRow, type BlogPostType } from './blogDb';
import { getLiveStoreSummary } from './blogCatalogAdapter';
import type { BlogOgPreviewInput, BlogOgTemplateType } from './blogOgRenderer';

export const VALID_POST_TYPES = new Set<string>(['daily', 'weekly', 'monthly', 'guide', 'comparison']);
export const VALID_POST_STATUSES = new Set<string>(['draft', 'scheduled', 'published', 'archived']);

export function opsJsonHeaders(): Record<string, string> {
  return {
    ...getOpsSecurityHeaders('json'),
    'Cache-Control': 'private, no-store',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

export function requireOpsJsonAuth(request: Request): Response | null {
  const denied = checkOpsAuth(request, 'json');
  if (!denied) return null;
  const headers = new Headers(denied.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  headers.set('Cache-Control', 'private, no-store');
  return new Response(denied.body, {
    status: denied.status,
    statusText: denied.statusText,
    headers,
  });
}

export function opsJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: opsJsonHeaders(),
  });
}

export function opsError(message: string, status = 400): Response {
  return opsJson({ error: message }, status);
}

export function slugifyBlog(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function normalizeTokens(text: string): Set<string> {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

export function computeTokenOverlap(a: string, b: string): number {
  const setA = normalizeTokens(a);
  const setB = normalizeTokens(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let shared = 0;
  for (const t of setA) {
    if (setB.has(t)) shared++;
  }
  return shared / Math.min(setA.size, setB.size);
}

export function estimateReadTime(contentMd: string): number {
  const words = String(contentMd || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 210));
}

export function getStoreSlugsByPostId(postId: number): string[] {
  const db = getBlogDb();
  const rows = db
    .prepare('SELECT store_slug FROM blog_post_stores WHERE post_id = ? ORDER BY sort_order ASC, store_slug ASC')
    .all(postId) as Array<{ store_slug: string }>;
  return rows.map((r) => r.store_slug);
}

export function mapAdminPostRow(row: BlogPostRow, storeSlugs: string[]) {
  return {
    id: row.id,
    slug: row.slug,
    post_type: row.post_type,
    category_slug: row.category_slug,
    title: row.title,
    seo_title: row.seo_title || row.title,
    excerpt: row.excerpt,
    meta_description: row.meta_description || row.excerpt,
    content_md: row.content_md,
    og_image_path: row.og_image_path || '',
    read_time_min: row.read_time_min || 5,
    status: row.status,
    robots_meta: row.robots_meta || 'index, follow',
    period_start: row.period_start,
    period_end: row.period_end,
    published_at: row.published_at,
    updated_at: row.updated_at,
    verified_at: row.verified_at,
    store_slugs: storeSlugs,
  };
}

export function buildOgInputFromRow(row: {
  slug: string;
  post_type: BlogPostType | string;
  title: string;
  category_slug: string;
  published_at?: string | null;
  updated_at?: string | null;
}, storeSlugs: string[]): BlogOgPreviewInput {
  let maxDiscount = 0;
  let verifiedDrops = 0;
  const featuredBrands: string[] = [];

  for (const s of storeSlugs.slice(0, 4)) {
    const summary = getLiveStoreSummary(s, 3);
    if (summary) {
      featuredBrands.push(summary.name);
      verifiedDrops += summary.activeDealsCount;
      const pct = summary.bestDiscountBadge.match(/(\d{1,2})\s*%/);
      if (pct) {
        const val = parseInt(pct[1], 10);
        if (val > maxDiscount) maxDiscount = val;
      }
    } else {
      featuredBrands.push(s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }

  const postType: BlogOgTemplateType = VALID_POST_TYPES.has(row.post_type)
    ? (row.post_type as BlogOgTemplateType)
    : 'guide';

  return {
    slug: row.slug,
    postType,
    title: row.title,
    categoryLabel: row.category_slug || postType,
    dateStamp: row.published_at || row.updated_at || new Date().toISOString(),
    verifiedDrops,
    maxDiscount,
    featuredBrands,
  };
}

