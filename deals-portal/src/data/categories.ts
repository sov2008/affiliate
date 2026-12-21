export interface CategoryDef {
  slug: string;
  name: string;
  categoryName: string;
  icon: string;
  desc: string;
}

export const CATEGORIES_DEF: readonly CategoryDef[] = [
  {
    slug: 'privacy-security',
    name: 'Privacy, VPN & Cybersecurity',
    categoryName: 'Privacy & Security',
    icon: '🛡️',
    desc: 'Compare verified VPN services, password managers, parental controls, and online privacy tools with direct partner offers.',
  },
  {
    slug: 'gaming-software',
    name: 'Gaming, Media & Software',
    categoryName: 'Gaming, Media & Software',
    icon: '🎮',
    desc: 'Software licenses, PC gaming keys, streaming media subscriptions, audio tools, and productivity utilities from official partner feeds.',
  },
  {
    slug: 'home-living',
    name: 'Home, Furniture & Living',
    categoryName: 'Home & Living',
    icon: '🛋️',
    desc: 'Smart furniture, home organizers, lighting, and interior decor direct from verified retail partners.',
  },
  {
    slug: 'fashion-apparel',
    name: 'Fashion & Apparel',
    categoryName: 'Fashion & Apparel',
    icon: '👗',
    desc: 'Seasonal apparel, footwear, activewear, and accessories from global fashion merchants with active offers.',
  },
  {
    slug: 'travel-tours',
    name: 'Travel, Stays & Global Tours',
    categoryName: 'Travel & Tours',
    icon: '✈️',
    desc: 'Hotel bookings, guided tours, eSIMs, airport transfers, and travel attractions with live merchant deals.',
  },
  {
    slug: 'auto-mobility',
    name: 'Auto, Dashcams & Mobility',
    categoryName: 'Auto, Dashcams & Mobility',
    icon: '🚗',
    desc: 'Car accessories, dashcams, wireless CarPlay adapters, and mobility gear from partner stores.',
  },
  {
    slug: 'food-nutrition',
    name: 'Food, Beverage & Nutrition',
    categoryName: 'Food, Beverage & Nutrition',
    icon: '☕',
    desc: 'Specialty coffee, pantry staples, protein, and nutrition products from verified direct-to-consumer brands.',
  },
  {
    slug: 'ecommerce-wholesale',
    name: 'E-Commerce & Department Stores',
    categoryName: 'E-Commerce & Wholesale',
    icon: '📦',
    desc: 'Multi-category marketplaces, B2B sourcing platforms, and department stores with active partner promotions.',
  },
  {
    slug: 'electronics-gadgets',
    name: 'Electronics, Solar & Hardware',
    categoryName: 'Electronics & Gadgets',
    icon: '⚡',
    desc: 'Portable power stations, solar gear, audio devices, chargers, and PC peripherals from official merchants.',
  },
  {
    slug: 'dating-lifestyle',
    name: 'Dating & Lifestyle Services',
    categoryName: 'Dating & Lifestyle',
    icon: '💬',
    desc: 'Online dating and lifestyle platforms with verified partner offers and current plan promotions.',
  },
  {
    slug: 'education-learning',
    name: 'Online Education & Coding',
    categoryName: 'Education & Learning',
    icon: '🎓',
    desc: 'Interactive coding programs, language lessons, and digital skills courses with current partner offers.',
  },
  {
    slug: 'eyewear-health',
    name: 'Eyewear & Optical Health',
    categoryName: 'Eyewear & Health',
    icon: '👓',
    desc: 'Prescription frames, blue-light lenses, sunglasses, and optical care from direct-to-consumer retailers.',
  },
  {
    slug: 'kids-toys',
    name: 'Kids & Toys',
    categoryName: 'Kids & Toys',
    icon: '🧸',
    desc: 'Educational toys, family board games, and kids gift collections from verified partner stores.',
  },
  {
    slug: 'beauty-fragrances',
    name: 'Beauty, Fragrances & Oud',
    categoryName: 'Beauty & Fragrances',
    icon: '✨',
    desc: 'Skincare, perfumes, niche fragrances, and cosmetics sourced from official merchant programs.',
  },
  {
    slug: 'insurance-finance',
    name: 'Insurance & Financial Services',
    categoryName: 'Insurance & Finance',
    icon: '💼',
    desc: 'Travel insurance, auto policies, fintech tools, and financial comparison services with active partner offers.',
  },
  {
    slug: 'web-hosting-domains',
    name: 'Web Hosting, Servers & Cloud',
    categoryName: 'Web Hosting & Domains',
    icon: '🌐',
    desc: 'NVMe cloud hosting, VPS servers, domain registrations, and WordPress stacks from verified hosting providers.',
  },
];

export const CATEGORY_SLUGS: string[] = CATEGORIES_DEF.map((c) => c.slug);

export function findCategoryBySlug(slug: string): CategoryDef | undefined {
  const norm = String(slug || '').trim().toLowerCase();
  return CATEGORIES_DEF.find((c) => c.slug === norm);
}

