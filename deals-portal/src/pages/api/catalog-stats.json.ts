import type { APIRoute } from 'astro';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';
import { buildCleanCatalog } from '../../utils/merchantIdentity';
import { isOfferActive } from '../../utils/offerFilters';

export const prerender = false;

export const GET: APIRoute = async () => {
  const { cleanStores } = buildCleanCatalog(STORES_DATA, COUPONS_DATA);
  const activeOffers = COUPONS_DATA.filter((offer) => isOfferActive(offer));

  return new Response(
    JSON.stringify({
      storesCount: cleanStores.length,
      offersCount: activeOffers.length,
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

