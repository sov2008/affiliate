import { Marked, type Tokens } from 'marked';
import { getLiveStoreSummary, getTopCategoryDeals, ensureSubid } from './blogCatalogAdapter';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedBlogContent {
  html: string;
  toc: TocItem[];
  injectedWidgets: number;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegex(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function slugifyHeading(text: string): string {
  const plain = text
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return plain || 'section';
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function resolveCanonicalSlug(rawSlug: string, canonicalSlugMap?: Map<string, string>): string {
  const key = String(rawSlug || '').trim().toLowerCase();
  if (!key) return '';
  return canonicalSlugMap?.get(key) || rawSlug;
}

function renderDealWidgetHtml(
  storeSlug: string,
  base: string,
  verifiedDate: string,
  canonicalSlugMap?: Map<string, string>
): string {
  const summary = getLiveStoreSummary(storeSlug, 1);
  if (!summary || summary.activeDealsCount === 0) return '';

  const topDeal = summary.topDeals[0];
  const canonicalSlug = resolveCanonicalSlug(summary.slug, canonicalSlugMap);
  const ctaUrl = ensureSubid(topDeal?.affiliateUrl || `${base}/stores/${canonicalSlug}/`);
  const isExternal = /^https?:\/\//i.test(ctaUrl);
  const storePageUrl = `${base}/stores/${encodeURIComponent(canonicalSlug)}/`;
  const logoHtml = summary.logo
    ? `<img src="${escapeHtml(summary.logo)}" alt="${escapeHtml(summary.name)} logo" width="44" height="44" loading="lazy" decoding="async" class="w-11 h-11 rounded-xl object-contain bg-white border border-slate-200 dark:border-slate-700 p-1 shrink-0" />`
    : `<div class="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-sm font-black text-indigo-700 dark:text-indigo-300 shrink-0">${escapeHtml(summary.name.slice(0, 2).toUpperCase())}</div>`;

  const offersLabel =
    summary.activeDealsCount === 1
      ? '1 active offer'
      : `${summary.activeDealsCount} active offers`;

  const verifiedSnippet = verifiedDate
    ? `<span class="text-slate-400 dark:text-slate-500">·</span><span>Verified ${escapeHtml(verifiedDate)}</span>`
    : '';

  const codePill =
    topDeal?.code
      ? `<span class="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 font-mono text-[11px] font-bold text-slate-800 dark:text-slate-200">${escapeHtml(topDeal.code)}</span>`
      : '';

  return `<aside class="not-prose my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div class="flex items-start sm:items-center gap-3.5 min-w-0">
    ${logoHtml}
    <div class="min-w-0 space-y-1">
      <div class="flex flex-wrap items-center gap-2">
        <a href="${escapeHtml(storePageUrl)}" class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate">${escapeHtml(summary.name)}</a>
        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold tracking-wide uppercase">${escapeHtml(summary.bestDiscountBadge)}</span>
        ${codePill}
      </div>
      <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span>${escapeHtml(offersLabel)}</span>
        ${verifiedSnippet}
      </div>
    </div>
  </div>
  <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
    <a href="${escapeHtml(storePageUrl)}" class="min-h-[44px] inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition whitespace-nowrap">Store Page</a>
    <a href="${escapeHtml(ctaUrl)}" ${isExternal ? 'target="_blank" rel="nofollow sponsored noopener"' : ''} data-track-outbound="true" data-store-slug="${escapeHtml(summary.slug)}" data-deal-id="${escapeHtml(topDeal?.id || '')}" data-network="${escapeHtml((topDeal as any)?.network || 'unknown')}" class="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition whitespace-nowrap">Claim Deal ↗</a>
  </div>
</aside>`;
}

function renderTopCategoryTableHtml(
  categorySlug: string,
  base: string,
  canonicalSlugMap?: Map<string, string>
): string {
  const deals = getTopCategoryDeals(categorySlug, 5);
  if (deals.length === 0) return '';

  const label = categorySlug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const rows = deals
    .map((deal) => {
      const canonicalSlug = resolveCanonicalSlug(deal.storeSlug, canonicalSlugMap);
      const storePageUrl = `${base}/stores/${encodeURIComponent(canonicalSlug)}/`;
      const ctaUrl = ensureSubid(deal.affiliateUrl);
      const isExternal = /^https?:\/\//i.test(ctaUrl);
      const logoCell = deal.logo
        ? `<img src="${escapeHtml(deal.logo)}" alt="${escapeHtml(deal.storeName)}" width="28" height="28" loading="lazy" decoding="async" class="w-7 h-7 rounded-lg object-contain bg-white border border-slate-200 dark:border-slate-700 p-0.5 shrink-0" />`
        : `<span class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">${escapeHtml(deal.storeName.slice(0, 2).toUpperCase())}</span>`;
      return `<tr class="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
        <td class="py-3 px-4">
          <a href="${escapeHtml(storePageUrl)}" class="flex items-center gap-2.5 font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition">
            ${logoCell}
            <span class="truncate max-w-[160px]">${escapeHtml(deal.storeName)}</span>
          </a>
        </td>
        <td class="py-3 px-3 text-slate-600 dark:text-slate-300 text-xs max-w-[220px] truncate">${escapeHtml(deal.title)}</td>
        <td class="py-3 px-3 whitespace-nowrap">
          <span class="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold uppercase">${escapeHtml(deal.discountBadge)}</span>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <a href="${escapeHtml(ctaUrl)}" ${isExternal ? 'target="_blank" rel="nofollow sponsored noopener"' : ''} data-track-outbound="true" data-store-slug="${escapeHtml(deal.storeSlug)}" data-deal-id="${escapeHtml((deal as any)?.id || '')}" data-network="${escapeHtml((deal as any)?.network || 'unknown')}" class="inline-flex items-center justify-center min-h-[36px] sm:min-h-[40px] px-3.5 py-1.5 rounded-lg text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition">Get Offer ↗</a>
        </td>
      </tr>`;
    })
    .join('\n');

  return `<div class="not-prose my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
  <div class="px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
    <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">Top Live ${escapeHtml(label)} Deals</h3>
    <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Live catalog snapshot</span>
  </div>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[520px] text-left text-xs border-collapse">
      <thead class="bg-slate-50/50 dark:bg-slate-800/40 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <tr>
          <th class="py-2 px-4 font-bold">Store</th>
          <th class="py-2 px-3 font-bold">Offer</th>
          <th class="py-2 px-3 font-bold">Savings</th>
          <th class="py-2 px-4 font-bold text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </div>
</div>`;
}

/**
 * Auto-links the first plain-text mention of each linked store slug inside HTML
 * without altering existing <a>, <h1-h6>, <code>, <pre>, or <aside> blocks.
 */
function autoLinkStoreMentions(
  html: string,
  storeSlugs: string[],
  base: string,
  canonicalSlugMap?: Map<string, string>
): string {
  const candidates: Array<{ slug: string; name: string }> = [];
  const seen = new Set<string>();
  for (const rawSlug of storeSlugs) {
    const slug = String(rawSlug || '').trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    const summary = getLiveStoreSummary(slug, 0);
    if (!summary || summary.name.length < 3) continue;
    candidates.push({ slug: resolveCanonicalSlug(summary.slug, canonicalSlugMap), name: summary.name });
  }
  if (candidates.length === 0) return html;

  // Longer names first so partial matches don't eat full names
  candidates.sort((a, b) => b.name.length - a.name.length);
  const linked = new Set<string>();

  // Tokenize by HTML tags while tracking skip-context depth
  const skipTags = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'aside', 'table', 'script', 'style']);
  let skipDepth = 0;
  const parts = html.split(/(<[^>]+>)/g);

  return parts
    .map((part) => {
      if (part.startsWith('<')) {
        const tagMatch = part.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)/);
        if (tagMatch) {
          const isClose = tagMatch[1] === '/';
          const tagName = tagMatch[2].toLowerCase();
          if (skipTags.has(tagName) && !part.endsWith('/>')) {
            if (isClose) skipDepth = Math.max(0, skipDepth - 1);
            else skipDepth += 1;
          }
        }
        return part;
      }

      if (skipDepth > 0 || !part.trim()) return part;

      let text = part;
      for (const c of candidates) {
        if (linked.has(c.slug)) continue;
        const re = new RegExp(`(?<![\\w-])${escapeRegex(c.name)}(?![\\w-])`, 'i');
        if (re.test(text)) {
          const href = `${base}/stores/${encodeURIComponent(c.slug)}/`;
          text = text.replace(
            re,
            (match) =>
              `<a href="${escapeHtml(href)}" class="text-indigo-600 dark:text-indigo-400 underline decoration-indigo-300 dark:decoration-indigo-700 underline-offset-2 hover:decoration-indigo-600 font-medium">${match}</a>`
          );
          linked.add(c.slug);
        }
      }
      return text;
    })
    .join('');
}

export function renderBlogContent(
  contentMd: string,
  options: {
    storeSlugs?: string[];
    base?: string;
    verifiedDate?: string;
    canonicalSlugMap?: Map<string, string>;
  } = {}
): RenderedBlogContent {
  const base = (options.base || '').replace(/\/$/, '');
  const verifiedDate = (options.verifiedDate || '').slice(0, 10);
  const storeSlugs = options.storeSlugs || [];
  const canonicalSlugMap = options.canonicalSlugMap;
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  // Replace shortcodes with inert HTML comment tokens before markdown parsing
  const widgetMap = new Map<string, string>();
  let injectedWidgets = 0;

  let prepped = String(contentMd || '').replace(
    /\{\{\s*(deal_widget|top_category_table)\s*:\s*([a-zA-Z0-9_-]+)\s*\}\}/g,
    (_full, kind: string, arg: string) => {
      const token = `PRWIDGET${injectedWidgets++}TOKEN`;
      const rendered =
        kind === 'deal_widget'
          ? renderDealWidgetHtml(arg, base, verifiedDate, canonicalSlugMap)
          : renderTopCategoryTableHtml(arg, base, canonicalSlugMap);
      widgetMap.set(token, rendered);
      return `\n\n${token}\n\n`;
    }
  );

  // Guard against raw <script> / inline event handlers in markdown
  prepped = prepped.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(this: any, token: Tokens.Heading) {
        const inner = this.parser.parseInline(token.tokens);
        const plain = stripTags(inner);
        const depth = token.depth === 1 ? 2 : token.depth;
        if (depth === 2 || depth === 3) {
          const baseId = slugifyHeading(plain);
          const count = (usedIds.get(baseId) || 0) + 1;
          usedIds.set(baseId, count);
          const id = count === 1 ? baseId : `${baseId}-${count}`;
          toc.push({ id, text: plain, level: depth });
          return `<h${depth} id="${escapeHtml(id)}" class="scroll-mt-24">${inner}</h${depth}>\n`;
        }
        return `<h${depth}>${inner}</h${depth}>\n`;
      },
      link(this: any, token: Tokens.Link) {
        const inner = this.parser.parseInline(token.tokens);
        const rawHref = token.href || '';
        const isSafe =
          rawHref.startsWith('/') ||
          rawHref.startsWith('#') ||
          /^https?:\/\//i.test(rawHref);
        const href = isSafe ? rawHref : '#';
        const isExternal = /^https?:\/\//i.test(href) && !href.includes('promoradar.store');
        const attrs = isExternal
          ? ' target="_blank" rel="nofollow sponsored noopener"'
          : '';
        const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
        return `<a href="${escapeHtml(href)}"${titleAttr}${attrs}>${inner}</a>`;
      },
    },
  });

  let html = marked.parse(prepped) as string;

  // Auto-link first plain-text store mentions BEFORE injecting widget HTML
  html = autoLinkStoreMentions(html, storeSlugs, base, canonicalSlugMap);

  // Swap widget tokens back (handling <p>TOKEN</p> wrappers created by marked)
  for (const [token, widgetHtml] of widgetMap.entries()) {
    const pWrapped = new RegExp(`<p>\\s*${token}\\s*<\\/p>`, 'g');
    if (pWrapped.test(html)) {
      html = html.replace(pWrapped, widgetHtml);
    } else {
      html = html.replace(token, widgetHtml);
    }
  }

  return { html, toc, injectedWidgets };
}

