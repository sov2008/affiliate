import { getStoreAllowedRegions, isDealAllowedInRegion } from '../utils/regionFilter';

export interface RegionDef {
  slug: string;
  code: 'US' | 'GLOBAL' | 'EU' | 'GCC' | 'UA';
  name: string;
  shortName: string;
  flag: string;
  currency: string;
  titleGeo: string;
  heading: string;
  desc: string;
}

const BANNED_REGION_SLUGS = new Set([
  'ru',
  'rus',
  'russia',
  'by',
  'blr',
  'belarus',
  'kz',
  'kaz',
  'kazakhstan',
]);

export const REGIONS_DEF: readonly RegionDef[] = [
  {
    slug: 'us',
    code: 'US',
    name: 'United States',
    shortName: 'US',
    flag: '🇺🇸',
    currency: 'USD',
    titleGeo: 'US & North America',
    heading: 'United States Promo Codes & Deals',
    desc: 'Browse verified partner offers available for US shoppers. Eligibility, shipping, and checkout terms are set directly by each merchant.',
  },
  {
    slug: 'worldwide',
    code: 'GLOBAL',
    name: 'Worldwide',
    shortName: 'Global',
    flag: '🌐',
    currency: 'USD',
    titleGeo: 'Worldwide & International',
    heading: 'Worldwide Promo Codes & Global Deals',
    desc: 'Compare international promo codes, software licenses, and cross-border retail offers from verified global partner feeds.',
  },
  {
    slug: 'eu',
    code: 'EU',
    name: 'Europe',
    shortName: 'EU',
    flag: '🇪🇺',
    currency: 'EUR',
    titleGeo: 'Europe & UK',
    heading: 'Europe & UK Promo Codes & Deals',
    desc: 'Browse verified merchant offers and promo codes supporting shoppers across Europe and the United Kingdom.',
  },
  {
    slug: 'uae',
    code: 'GCC',
    name: 'UAE & GCC',
    shortName: 'GCC',
    flag: '🇦🇪',
    currency: 'AED',
    titleGeo: 'UAE & Middle East',
    heading: 'UAE & GCC Promo Codes & Deals',
    desc: 'Compare active promo codes and partner offers serving Dubai, Abu Dhabi, Saudi Arabia, and the wider Gulf region.',
  },
  {
    slug: 'ua',
    code: 'UA',
    name: 'Ukraine',
    shortName: 'UA',
    flag: '🇺🇦',
    currency: 'UAH',
    titleGeo: 'Ukraine',
    heading: 'Ukraine Promo Codes & Deals',
    desc: 'Browse active partner offers and verified promo codes available to shoppers in Ukraine.',
  },
];

export function isBannedRegionSlug(rawSlug?: string): boolean {
  const slug = String(rawSlug || '').trim().toLowerCase();
  return BANNED_REGION_SLUGS.has(slug);
}

export function findRegionBySlug(rawSlug?: string): RegionDef | undefined {
  const slug = String(rawSlug || '').trim().toLowerCase();
  if (!slug || isBannedRegionSlug(slug)) return undefined;
  return REGIONS_DEF.find((r) => r.slug === slug);
}

export function doesStoreMatchRegion(
  storeSlug = '',
  brandName = '',
  regionCode: RegionDef['code'] | string = 'GLOBAL'
): boolean {
  const allowed = getStoreAllowedRegions(storeSlug, brandName);
  if (allowed.length === 0) return false;
  return isDealAllowedInRegion(allowed, regionCode);
}

