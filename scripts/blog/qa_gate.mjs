import { judgeQuality } from './llm_router.mjs';

const AI_CLICHE_BLACKLIST = [
  "in today's digital landscape",
  "in today's fast-paced world",
  'delve into',
  'game-changer',
  'game changer',
  'unlock the',
  'unleash the',
  'elevate your',
  'rich tapestry',
  'testament to',
  'navigate the complex',
  'look no further',
  'in conclusion',
  'at the end of the day',
  'revolutionize your',
];

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);
}

export function computeTitleExcerptOverlap(title, excerpt) {
  const titleTokens = new Set(tokenize(title));
  const excerptTokens = tokenize(excerpt);
  if (titleTokens.size === 0 || excerptTokens.length === 0) return 0;
  let shared = 0;
  for (const t of excerptTokens) {
    if (titleTokens.has(t)) shared++;
  }
  return shared / excerptTokens.length;
}

export function extractWidgetSlugs(contentMd) {
  const slugs = new Set();
  const re = /\{\{\s*deal_widget:([a-z0-9-]+)\s*\}\}/gi;
  let m;
  while ((m = re.exec(String(contentMd || ''))) !== null) {
    slugs.add(m[1].toLowerCase());
  }
  return Array.from(slugs);
}

/**
 * Runs deterministic QA rules against a generated blog article.
 * @param {object} article
 * @param {object} catalog  result of loadLiveCatalog()
 * @returns {{ pass: boolean, errors: string[] }}
 */
export function runDeterministicChecks(article, catalog) {
  const errors = [];

  const title = String(article?.title || '').trim();
  const excerpt = String(article?.excerpt || '').trim();
  const meta = String(article?.meta_description || '').trim();
  const contentMd = String(article?.content_md || '').trim();
  const featured = Array.isArray(article?.featured_store_slugs) ? article.featured_store_slugs : [];

  if (!title) {
    errors.push('title is missing');
  } else if (title.length > 72) {
    errors.push(`title too long (${title.length} chars > 72 max)`);
  }

  if (!excerpt) {
    errors.push('excerpt is missing');
  } else {
    const overlap = computeTitleExcerptOverlap(title, excerpt);
    if (overlap >= 0.6) {
      errors.push(`excerpt duplicates title (${Math.round(overlap * 100)}% token overlap >= 60%)`);
    }
  }

  if (!meta) {
    errors.push('meta_description is missing');
  } else if (meta.length < 115 || meta.length > 165) {
    errors.push(`meta_description length out of range (${meta.length} chars; must be 115-165)`);
  }

  if (contentMd.length < 300) {
    errors.push(`content_md too short (${contentMd.length} chars)`);
  }

  const hay = `${title}\n${excerpt}\n${meta}\n${contentMd}`.toLowerCase();
  for (const phrase of AI_CLICHE_BLACKLIST) {
    if (hay.includes(phrase)) {
      errors.push(`contains banned AI cliche: "${phrase}"`);
    }
  }

  // Validate all featured_store_slugs exist in live catalog with >0 active deals
  for (const slug of featured) {
    const normalized = String(slug || '').toLowerCase().trim();
    const store = catalog.activeStoresBySlug.get(normalized);
    if (!store || store.activeDealsCount <= 0) {
      errors.push(`featured_store_slug "${normalized}" is missing or has 0 active deals`);
    }
  }

  // Validate all {{deal_widget:slug}} shortcodes exist in live catalog with >0 active deals
  const widgetSlugs = extractWidgetSlugs(contentMd);
  for (const slug of widgetSlugs) {
    const store = catalog.activeStoresBySlug.get(slug);
    if (!store || store.activeDealsCount <= 0) {
      errors.push(`deal_widget slug "${slug}" is missing or has 0 active deals`);
    }
  }

  return { pass: errors.length === 0, errors };
}

/**
 * Full QA gate: deterministic checks + LLM Judge factual verification vs fact_sheet.
 * @returns {Promise<{ pass: boolean, reason: string, stage: string, deterministicErrors?: string[] }>}
 */
export async function runQaGate(article, factSheet, catalog, opts = {}) {
  const det = runDeterministicChecks(article, catalog);
  if (!det.pass) {
    return {
      pass: false,
      stage: 'deterministic',
      reason: det.errors.join('; '),
      deterministicErrors: det.errors,
    };
  }

  if (opts.skipLlmJudge) {
    return { pass: true, stage: 'deterministic-only', reason: 'All deterministic checks passed (LLM judge skipped).' };
  }

  const judgeMessages = [
    {
      role: 'system',
      content:
        'You are a strict fact-checking editor for PromoRadar. Compare the draft article against the JSON fact_sheet. ' +
        'Reject ONLY if the article fabricates a promo code, invents a discount percentage not supported by fact_sheet, ' +
        'or names a fake merchant/deal count contradicting fact_sheet. ' +
        'Respond strictly in JSON: {"pass": boolean, "reason": "short 1-sentence verdict"}.',
    },
    {
      role: 'user',
      content: JSON.stringify({
        fact_sheet: factSheet,
        draft: {
          title: article.title,
          excerpt: article.excerpt,
          meta_description: article.meta_description,
          content_md: String(article.content_md || '').slice(0, 6000),
          featured_store_slugs: article.featured_store_slugs || [],
        },
      }),
    },
  ];

  try {
    const res = await judgeQuality(judgeMessages);
    const verdict = res.data || {};
    const pass = Boolean(verdict.pass);
    const reason = String(verdict.reason || (pass ? 'Factual checks passed.' : 'Rejected by judge model.'));
    return { pass, stage: 'llm_judge', reason, model: res.model };
  } catch (err) {
    return {
      pass: false,
      stage: 'llm_judge_error',
      reason: `Judge error: ${err.message}`,
    };
  }
}

