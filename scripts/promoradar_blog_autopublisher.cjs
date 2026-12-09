const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const BLOG_FILE = path.resolve(__dirname, '../deals-portal/src/data/blogArticles.ts');

const TOPIC_POOL = [
  {
    slug: 'best-vpn-deals-and-long-term-subscription-savings-2026',
    topic: 'How to Save Up to 80% on Premium VPN Subscriptions in 2026 Without Falling for Renewal Traps',
    category: 'VPN & Security',
    relatedStores: [
      { slug: 'expressvpn', name: 'ExpressVPN', discountBadge: '81% OFF', note: 'Multi-year plan savings' },
      { slug: 'nordvpn', name: 'NordVPN', discountBadge: '74% OFF', note: 'Verified bundle offer' },
      { slug: 'surfshark', name: 'Surfshark', discountBadge: '82% OFF', note: 'Unlimited devices' }
    ]
  },
  {
    slug: 'web-hosting-promo-codes-how-to-avoid-renewal-price-hikes-2026',
    topic: 'Web Hosting Promo Codes 2026: Locking Low Intro Rates & Free Domains',
    category: 'Hosting & Tech',
    relatedStores: [
      { slug: 'hostinger', name: 'Hostinger', discountBadge: '75% OFF', note: 'Free domain + SSL' }
    ]
  },
  {
    slug: 'esim-vs-roaming-travel-savings-guide-2026',
    topic: 'eSIM vs Carrier Roaming in 2026: How Travelers Cut Mobile Data Costs by 70%',
    category: 'Travel & eSIM',
    relatedStores: [
      { slug: 'airalo-esim', name: 'Airalo eSIM', discountBadge: '15% OFF', note: 'Global data packs' },
      { slug: 'trip-com', name: 'Trip.com', discountBadge: 'DEAL', note: 'Flight & hotel bundles' }
    ]
  },
  {
    slug: 'smart-checkout-stacking-verified-coupons-and-cashback-2026',
    topic: 'Smart Checkout Stacking: Combining Verified Store Coupons with Seasonal Markdowns',
    category: 'Shopping Hacks',
    relatedStores: [
      { slug: 'aliexpress', name: 'AliExpress', discountBadge: 'CODE', note: 'Verified cart codes' },
      { slug: 'dhgate', name: 'DHgate', discountBadge: 'DEAL', note: 'Wholesale tiers' }
    ]
  }
];

async function generateArticleWithNim(candidate) {
  if (!NVIDIA_API_KEY) throw new Error('NVIDIA_API_KEY is missing');

  const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'nvidia/nemotron-3.5-lightning-30b-a3b',
      messages: [
        {
          role: 'system',
          content: 'You are an expert consumer savings editor for PromoRadar. Write a practical, 500-word SEO guide in clean Markdown. Start with a single `# Title` line, then a 1-sentence summary paragraph, then `##` sections with actionable tips. Avoid AI cliches (unlock, unleash, elevate, game-changer).'
        },
        {
          role: 'user',
          content: `Write an SEO guide on: "${candidate.topic}". Category: ${candidate.category}.`
        }
      ],
      temperature: 0.4,
      max_tokens: 2000
    })
  });

  if (!res.ok) {
    throw new Error(`NVIDIA NIM HTTP ${res.status}`);
  }

  const data = await res.json();
  const raw = (data.choices?.[0]?.message?.content || '').trim();
  const lines = raw.split('\n');
  const titleLine = lines.find((l) => l.startsWith('# ')) || `# ${candidate.topic}`;
  const title = titleLine.replace(/^#\s+/, '').trim();
  const body = raw.replace(titleLine, '').trim();
  const firstPara = body.split('\n\n').find((p) => p && !p.startsWith('#')) || candidate.topic;
  const description = firstPara.replace(/[*_`#]/g, '').slice(0, 155).trim();

  return {
    title,
    seoTitle: title.slice(0, 60),
    description,
    readingTime: '5 min read',
    targetKeywords: [candidate.category, 'verified promo codes', 'discount guide 2026'],
    content: body,
    faqs: [
      {
        question: `How can I verify ${candidate.category} promo codes on PromoRadar?`,
        answer: 'All listed offers are checked against active partner feeds and updated automatically.'
      }
    ]
  };
}

async function main() {
  const fileContent = fs.readFileSync(BLOG_FILE, 'utf8');
  const candidate = TOPIC_POOL.find((t) => !fileContent.includes(`"${t.slug}"`));

  if (!candidate) {
    console.log('ℹ️ All queued blog topics are already published.');
    return;
  }

  console.log(`🤖 Generating SEO blog article via NVIDIA NIM: ${candidate.slug}`);
  const generated = await generateArticleWithNim(candidate);
  const today = new Date().toISOString().slice(0, 10);

  const newEntry = {
    slug: candidate.slug,
    title: generated.title,
    seoTitle: generated.seoTitle || generated.title.slice(0, 60),
    description: generated.description,
    category: candidate.category,
    readingTime: generated.readingTime || '5 min read',
    publishedAt: today,
    updatedAt: today,
    author: {
      name: 'PromoRadar Editorial Desk',
      role: 'Consumer Savings & Deal Verification'
    },
    featuredImage: '/og-default.png',
    featuredImageAlt: generated.title,
    targetKeywords: generated.targetKeywords || [candidate.category, 'verified promo codes'],
    relatedStores: candidate.relatedStores,
    content: generated.content,
    faqs: generated.faqs || []
  };

  const marker = 'export const BLOG_ARTICLES: BlogArticle[] = [';
  if (!fileContent.includes(marker)) {
    throw new Error('Could not find BLOG_ARTICLES array in blogArticles.ts');
  }

  const updated = fileContent.replace(
    marker,
    `${marker}\n  ${JSON.stringify(newEntry, null, 2)},`
  );

  fs.writeFileSync(BLOG_FILE, updated, 'utf8');
  console.log(`✅ Published new SEO article to blogArticles.ts: ${candidate.slug}`);
}

main().catch((err) => {
  console.error('❌ Blog autopublisher failed:', err.message);
  process.exit(1);
});
