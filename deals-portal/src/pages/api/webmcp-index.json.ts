import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import { COUPONS_DATA } from '../../data/couponsData';
import { getOrSetSwr } from '../../lib/serverCache';

export const prerender = false;

const BANNED_TLD_REGEX = /\.(ru|by|kz|su|xn--p1ai|xn--90ais)(\/|$|\?)/i;
const BANNED_GEO_REGEX = /\b(BY|RU|KZ|RUS|BLR|KAZ|Belarus|Russia|Kazakhstan|Беларусь|Белоруссия|Россия|Казахстан|РФ)\b/i;
const BANNED_CURRENCY_REGEX = /\b(RUB|BYN|KZT)\b|[\u20BD\u20B8]|руб|рубл|копе|тенге/i;

export interface CompactWebMCPDeal {
  s: string;
  b: string;
  t: string;
  d: string;
  c: string;
  e: string;
}

export const GET: APIRoute = async ({ request }) => {
  const cachedRes = await getOrSetSwr(
    'webmcp-index',
    async () => {
      const todayStr = new Date().toISOString().slice(0, 10);
      const validDeals = COUPONS_DATA.filter((d) => {
        if (!d.isEvergreen && d.expiryDate && d.expiryDate < todayStr) return false;
        const textToScan = `${d.storeName || ''} ${d.title || ''} ${d.description || ''} ${d.affiliateUrl || ''}`;
        if (BANNED_TLD_REGEX.test(textToScan) || BANNED_GEO_REGEX.test(textToScan) || BANNED_CURRENCY_REGEX.test(textToScan)) {
          return false;
        }
        return true;
      });
      const compactIndex: CompactWebMCPDeal[] = validDeals.slice(0, 1500).map((d) => ({
        s: d.storeSlug,
        b: d.storeName,
        t: d.title,
        d: d.discountBadge,
        c: d.storeCategory,
        e: d.expiryDate || ''
      }));
      const body = JSON.stringify(compactIndex);
      const etag = `W/"${crypto.createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
      return { body, etag };
    },
    { ttlMs: 900_000, staleWhileRevalidateMs: 3_600_000 }
  );

  const ifNoneMatch = request.headers.get('if-none-match');
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
    ETag: cachedRes.data.etag
  };

  if (ifNoneMatch && ifNoneMatch === cachedRes.data.etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(cachedRes.data.body, { status: 200, headers });
};
