import type { APIRoute } from 'astro';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';

export const prerender = false;

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      storesCount: STORES_DATA.length,
      offersCount: COUPONS_DATA.length,
      updatedAt: new Date().toISOString()
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60, s-maxage=60'
      }
    }
  );
};
