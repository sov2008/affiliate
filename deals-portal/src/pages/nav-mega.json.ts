import type { APIRoute } from 'astro';
import { STORES_DATA } from '../data/couponsData';
import { getUniqueCleanStores } from '../utils/dealNormalizer';

export const prerender = false;

const MEGA_CATEGORIES = [
  { name: 'Popular', key: 'popular' },
  { name: 'Beauty & Fragrances', key: 'beauty' },
  { name: 'Fashion & Apparel', key: 'fashion' },
  { name: 'Travel & Tours', key: 'travel' },
  { name: 'E-Commerce & Wholesale', key: 'ecommerce' },
  { name: 'Electronics & Gadgets', key: 'electronics' },
  { name: 'Privacy & Security', key: 'privacy' },
  { name: 'Web Hosting & Domains', key: 'hosting' },
  { name: 'Home & Living', key: 'home' },
  { name: 'Gaming & Software', key: 'software' },
  { name: 'Kids & Toys', key: 'kids' },
  { name: 'Insurance & Finance', key: 'finance' },
  { name: 'Education & Learning', key: 'education' },
  { name: 'Food & Nutrition', key: 'food' },
  { name: 'Auto & Mobility', key: 'auto' },
  { name: 'Sports & Outdoors', key: 'sports' },
  { name: 'Health & Pharmacy', key: 'health' },
];

const SMART_CATEGORIES = [
  {
    slug: 'privacy-security',
    name: 'Privacy, VPN & Security',
    key: 'privacy',
    desc: 'Military-grade VPNs, encrypted zero-knowledge password vaults & proxies.',
    discountBadge: 'Up to 82% OFF',
    featuredStores: ['ExpressVPN', 'NordVPN', 'Surfshark'],
  },
  {
    slug: 'electronics-gadgets',
    name: 'Electronics & Portable Power',
    key: 'electronics',
    desc: 'Power stations, solar generators, audio devices & smart accessories.',
    discountBadge: 'Up to 45% OFF',
    featuredStores: ['EcoFlow', 'Jackery', 'Bluetti', 'Baseus'],
  },
  {
    slug: 'fashion-apparel',
    name: 'Fashion & Designer Apparel',
    key: 'fashion',
    desc: 'Worldwide on-trend designer fashion, footwear, denim & luxury jewelry.',
    discountBadge: 'Up to 60% OFF',
    featuredStores: ['SHEIN', 'ChicMe', 'Zaful', 'ASOS'],
  },
  {
    slug: 'travel-tours',
    name: 'Travel, Flights & Desert Safaris',
    key: 'travel',
    desc: 'Boutique hotel bookings, desert tours, Burj Khalifa tickets & flights.',
    discountBadge: 'Up to 25% OFF',
    featuredStores: ['Viator', 'Trip.com', 'Agoda', 'Klook'],
  },
  {
    slug: 'gaming-software',
    name: 'Gaming & Digital Software',
    key: 'software',
    desc: 'Software licenses, PC gaming keys, streaming media & AI tools.',
    discountBadge: 'Up to 70% OFF',
    featuredStores: ['G2A', 'Kinguin', 'Eneba', 'Hostinger'],
  },
  {
    slug: 'home-living',
    name: 'Home, Furniture & 3D Print',
    key: 'home',
    desc: 'Smart furniture, 3D printing equipment, modern organizers & decor.',
    discountBadge: 'Up to 40% OFF',
    featuredStores: ['Anycubic', 'Elegoo', 'Wayfair', 'Costway'],
  },
  {
    slug: 'ecommerce-wholesale',
    name: 'E-Commerce & Wholesale Hubs',
    key: 'ecommerce',
    desc: 'Global B2B wholesale platforms, factory-direct sourcing & department stores.',
    discountBadge: 'Up to $30 OFF',
    featuredStores: ['AliExpress', 'DHgate', 'Temu', 'Target'],
  },
  {
    slug: 'auto-mobility',
    name: 'Auto & 4K Dashcams',
    key: 'auto',
    desc: 'Wireless CarPlay adapters, 4K night-vision dashcams & accessories.',
    discountBadge: 'Up to 35% OFF',
    featuredStores: ['VIOFO', 'Carlinkit', '70mai', 'Rexing'],
  },
];

let cachedPayload: string | null = null;

function buildPayload(): string {
  if (cachedPayload) return cachedPayload;

  const uniqueStores = getUniqueCleanStores(STORES_DATA);
  const popularSlugs = ['expressvpn', 'nordvpn', 'surfshark', 'target', 'walmart', 'best-buy', 'aliexpress', 'dhgate', 'temu', 'hostinger', 'namecheap', 'shein', 'wayfair', 'viator', 'qvc', 'macys'];
  const popularStores = uniqueStores.filter((s) =>
    popularSlugs.some((slug) => (s.slug || '').toLowerCase().includes(slug)) ||
    (s.rating && s.rating >= 4.8)
  );

  const filterCat = (fn: (cat: string) => boolean) =>
    uniqueStores.filter((s) => fn((s.category || '').toLowerCase()));

  const byKey: Record<string, typeof uniqueStores> = {
    popular: popularStores.length > 0 ? popularStores : uniqueStores,
    beauty: filterCat((c) => c.includes('beauty') || c.includes('fragrance')),
    hosting: filterCat((c) => c.includes('hosting') || c.includes('domain')),
    kids: filterCat((c) => c.includes('kid') || c.includes('toy')),
    finance: filterCat((c) => c.includes('insurance') || c.includes('finance')),
    education: filterCat((c) => c.includes('education') || c.includes('learning')),
    sports: filterCat((c) => c.includes('sport') || c.includes('outdoor')),
    health: filterCat((c) => c.includes('health') || c.includes('pharmacy')),
    privacy: filterCat((c) => c.includes('privacy') || c.includes('security')),
    electronics: filterCat((c) => c.includes('electronic') || c.includes('gadget')),
    home: filterCat((c) => c.includes('home') || c.includes('living')),
    fashion: filterCat((c) => c.includes('fashion') || c.includes('apparel')),
    travel: filterCat((c) => c.includes('travel') || c.includes('tour')),
    software: filterCat((c) => c.includes('software') || c.includes('gaming')),
    food: filterCat((c) => c.includes('food') || c.includes('nutrition') || c.includes('beverage')),
    auto: filterCat((c) => c.includes('auto') || c.includes('mobility')),
    ecommerce: filterCat((c) => c.includes('commerce') || c.includes('wholesale') || c.includes('department')),
  };

  cachedPayload = JSON.stringify({
    storesCount: uniqueStores.length,
    megaCategories: MEGA_CATEGORIES.map((cat) => {
      const list = byKey[cat.key] || [];
      return {
        k: cat.key,
        n: cat.name,
        t: list.length,
        s: list.slice(0, 14).map((st) => [st.slug, st.name]),
      };
    }),
    smartCategories: SMART_CATEGORIES,
  });

  return cachedPayload;
}

export const GET: APIRoute = async () => {
  return new Response(buildPayload(), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
};

