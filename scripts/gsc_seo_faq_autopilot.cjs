const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { GoogleAuth } = require('google-auth-library');

const FILTERS = [
  { id: 1, name: 'Long-tail (4+ words)', regex: /^(?:\S+\s+){3,}\S+$/i },
  { id: 2, name: 'Very specific (8+ words)', regex: /^(?:\S+\s+){7,}\S+$/i },
  { id: 3, name: 'Highly detailed (10+ words)', regex: /^(?:\S+\s+){9,}\S+$/i },
  { id: 4, name: 'Real search questions', regex: /^(who|what|why|when|where|how|which)\b/i },
  { id: 5, name: 'AI-style prompt queries', regex: /^(give me|show me|help me|explain|list)\b/i },
  { id: 6, name: 'How-to and guides', regex: /\b(how to|guide|tutorial|step by step)\b/i },
  { id: 7, name: 'Learning & explainers', regex: /\b(learn|help|explain|understand)\b/i },
  { id: 8, name: 'Definitions & glossary', regex: /\b(meaning of|definition|define|means?)\b/i },
  { id: 9, name: 'FAQ-style questions', regex: /^(can|could|should|would|will|do|does|did|is|are|was|were|has|have)\b/i },
  { id: 10, name: 'Troubleshooting', regex: /\b(problem|issue|fix|error|not working)\b/i },
  { id: 11, name: 'Comparison (vs/alternative)', regex: /\b(vs|versus|compare|alternative)\b/i },
  { id: 12, name: 'Pricing & cost', regex: /\b(price|pricing|cost|costs)\b/i },
  { id: 13, name: 'Reviews & ratings', regex: /\b(review|reviews|rating|ratings)\b/i },
  { id: 14, name: 'Best / Top / Cheapest', regex: /\b(best|top|better|cheapest|recommended)\b/i },
  { id: 15, name: 'Transactional (buy/deal/discount)', regex: /\b(buy|purchase|deal|discount|promo|coupon|code)\b/i },
  { id: 16, name: 'Freshness (2026/2027/latest)', regex: /\b(latest|new|updated|recent|2026|2027)\b/i },
  { id: 17, name: 'Support / Warranty / Legit', regex: /\b(support|warranty|refund|legit)\b/i },
  { id: 18, name: 'Features & specs', regex: /\b(features|specifications|options)\b/i },
  { id: 19, name: 'Software / Tool / App', regex: /\b(tool|software|app|platform)\b/i },
  { id: 20, name: 'Availability & local', regex: /\b(available|online|near me|in stock)\b/i }
];

async function run() {
  const keyFile = path.resolve(__dirname, '../ga-credentials.json');
  if (!fs.existsSync(keyFile)) {
    console.error('❌ ga-credentials.json not found');
    process.exit(1);
  }

  const auth = new GoogleAuth({
    keyFile,
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly']
  });
  const client = await auth.getClient();

  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0];

  let md = `# GSC 20-Filter SEO Opportunities Report\n\n> Generated: \`${new Date().toISOString()}\` | Window: \`${startDate}\` to \`${endDate}\`\n\n`;

  for (const siteUrl of ['sc-domain:promoradar.store', 'sc-domain:flirtcheck.site']) {
    md += `## ${siteUrl}\n\n`;
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
    const res = await client.request({
      url,
      method: 'POST',
      data: { startDate, endDate, dimensions: ['query', 'page'], rowLimit: 1000 }
    });
    const rows = res.data.rows || [];
    md += `- **Total query+page pairs:** ${rows.length}\n\n`;

    for (const f of FILTERS) {
      const matches = rows.filter(r => f.regex.test(r.keys[0]));
      if (matches.length > 0) {
        matches.sort((a, b) => b.impressions - a.impressions);
        md += `### [${f.id}] ${f.name} (${matches.length})\n`;
        matches.slice(0, 10).forEach(m => {
          md += `- \`${m.keys[0]}\` — Impr: **${m.impressions}**, Clicks: ${m.clicks}, Pos: ${m.position.toFixed(1)} ➔ ${m.keys[1]}\n`;
        });
        md += `\n`;
      }
    }
  }

  const outPath = path.resolve(__dirname, '../GSC_SEO_OPPORTUNITIES.md');
  fs.writeFileSync(outPath, md, 'utf8');
  console.log(`✅ Generated ${outPath}`);
}

run().catch(e => { console.error('❌ Error:', e.message); process.exit(1); });

