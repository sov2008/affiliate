import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

export type BlogOgTemplateType = 'daily' | 'weekly' | 'monthly' | 'guide' | 'comparison';

export interface BlogOgCategoryBar {
  label: string;
  avgDiscount: number;
  count?: number;
}

export interface BlogOgPreviewInput {
  slug: string;
  postType: BlogOgTemplateType;
  title: string;
  categoryLabel?: string;
  dateStamp?: string;
  verifiedDrops?: number;
  maxDiscount?: number;
  avgDiscount?: number;
  featuredBrands?: string[];
  categoryBars?: BlogOgCategoryBar[];
}

export interface BlogOgRenderResult {
  slug: string;
  filePath: string;
  publicPath: string;
  bytes: number;
}

type SatoriNode = string | number | boolean | null | undefined | {
  type: string;
  props: Record<string, unknown>;
};

const WIDTH = 1200;
const HEIGHT = 630;
const SLUG_RE = /^[a-z0-9-]+$/;

let cachedFonts: Array<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }> | null = null;

function el(
  type: string,
  style: Record<string, unknown>,
  children?: SatoriNode | SatoriNode[],
  extraProps?: Record<string, unknown>
): SatoriNode {
  const props: Record<string, unknown> = { style, ...extraProps };
  if (children !== undefined) {
    props.children = Array.isArray(children)
      ? children.filter((c) => c !== null && c !== undefined && c !== false)
      : children;
  }
  return { type, props };
}

export function isValidOgSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate',
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, 'core/data')) ||
      fs.existsSync(path.join(dir, 'scripts/blog/pipeline.mjs'))
    ) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

export function getBlogOgDir(): string {
  if (process.env.BLOG_OG_DIR && process.env.BLOG_OG_DIR.trim()) {
    return path.resolve(process.env.BLOG_OG_DIR.trim());
  }
  return path.join(resolveRepoRoot(), 'core/data/blog-og');
}

function findFontFile(filename: string): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'node_modules/@fontsource/inter/files', filename),
    path.resolve(process.cwd(), 'deals-portal/node_modules/@fontsource/inter/files', filename),
    path.resolve(here, '../../node_modules/@fontsource/inter/files', filename),
    path.resolve(here, '../../../node_modules/@fontsource/inter/files', filename),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error(`Inter font file not found: ${filename}. Checked: ${candidates.join(', ')}`);
}

function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const regular = fs.readFileSync(findFontFile('inter-latin-400-normal.woff'));
  const bold = fs.readFileSync(findFontFile('inter-latin-700-normal.woff'));
  cachedFonts = [
    { name: 'Inter', data: regular, weight: 400, style: 'normal' },
    { name: 'Inter', data: bold, weight: 700, style: 'normal' },
  ];
  return cachedFonts;
}

function clampText(text: string, maxChars: number): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return clean.slice(0, maxChars - 1).replace(/\s+\S*$/, '') + '…';
}

function formatMonthYear(input?: string): string {
  if (input && /^[A-Za-z]{3,9}\s+\d{4}$/.test(input.trim())) {
    return input.trim().toUpperCase();
  }
  const d = input ? new Date(input) : new Date();
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  return valid.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}

function formatShortDate(input?: string): string {
  if (input) {
    const trimmed = input.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const d = new Date(trimmed);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
      }
    }
    return trimmed.toUpperCase();
  }
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}

function brandMarkHeader(badgeText: string, accentHex: string): SatoriNode {
  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      alignSelf: 'stretch',
    },
    [
      el(
        'div',
        { display: 'flex', flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
        [
          el(
            'div',
            {
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: accentHex,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0b1120',
              fontSize: '20px',
              fontWeight: 700,
              marginRight: '12px',
            },
            'P'
          ),
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'baseline',
              fontSize: '24px',
              fontWeight: 700,
              color: '#f8fafc',
              letterSpacing: '-0.02em',
            },
            [
              el('span', { color: '#f8fafc' }, 'Promo'),
              el('span', { color: accentHex }, 'Radar'),
            ]
          ),
        ]
      ),
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          padding: '8px 16px',
          borderRadius: '999px',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `1px solid ${accentHex}66`,
          color: accentHex,
          fontSize: '14px',
          fontWeight: 700,
          letterSpacing: '0.07em',
          flexShrink: 0,
        },
        badgeText.toUpperCase()
      ),
    ]
  );
}

function buildDailyWeeklyTemplate(input: BlogOgPreviewInput): SatoriNode {
  const accent = input.postType === 'weekly' ? '#38bdf8' : '#10b981';
  const accentBg = input.postType === 'weekly' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(16, 185, 129, 0.14)';
  const label = input.postType === 'weekly' ? 'WEEKLY DEAL RADAR' : 'DAILY DEAL RADAR';
  const stamp = formatShortDate(input.dateStamp);
  const dropsText =
    typeof input.verifiedDrops === 'number' && input.verifiedDrops > 0
      ? `${input.verifiedDrops.toLocaleString('en-US')} Verified Drops`
      : 'Live Verified Feed';
  const maxDiscText =
    typeof input.maxDiscount === 'number' && input.maxDiscount > 0
      ? `Up to ${Math.round(input.maxDiscount)}% OFF`
      : 'Verified Codes';
  const brands = (input.featuredBrands || [])
    .map((b) => String(b || '').trim())
    .filter(Boolean)
    .slice(0, 4);

  return el(
    'div',
    {
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '48px 56px',
      boxSizing: 'border-box',
      backgroundColor: '#0b1120',
      backgroundImage:
        'radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.18), transparent 42%), radial-gradient(circle at 12% 88%, rgba(56, 189, 248, 0.14), transparent 45%)',
      color: '#f8fafc',
      fontFamily: 'Inter',
    },
    [
      brandMarkHeader(`${label} • ${stamp}`, accent),
      el(
        'div',
        { display: 'flex', flexDirection: 'column', gap: '20px', alignSelf: 'stretch' },
        [
          el(
            'div',
            {
              display: 'flex',
              fontSize: '46px',
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: '-0.03em',
              color: '#f8fafc',
            },
            clampText(input.title, 88)
          ),
          el(
            'div',
            { display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'center' },
            [
              el(
                'div',
                {
                  display: 'flex',
                  padding: '12px 22px',
                  borderRadius: '12px',
                  backgroundColor: accentBg,
                  border: `1px solid ${accent}88`,
                  color: accent,
                  fontSize: '22px',
                  fontWeight: 700,
                },
                dropsText
              ),
              el(
                'div',
                {
                  display: 'flex',
                  padding: '12px 22px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.55)',
                  color: '#fbbf24',
                  fontSize: '22px',
                  fontWeight: 700,
                },
                maxDiscText
              ),
              ...(typeof input.avgDiscount === 'number' && input.avgDiscount > 0
                ? [
                    el(
                      'div',
                      {
                        display: 'flex',
                        padding: '12px 22px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(148, 163, 184, 0.12)',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        color: '#cbd5e1',
                        fontSize: '22px',
                        fontWeight: 700,
                      },
                      `Avg ${Math.round(input.avgDiscount)}%`
                    ),
                  ]
                : []),
            ]
          ),
        ]
      ),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '24px',
          borderTop: '1px solid rgba(148, 163, 184, 0.2)',
        },
        [
          el(
            'div',
            { display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'center' },
            brands.length > 0
              ? brands.map((brand) =>
                  el(
                    'div',
                    {
                      display: 'flex',
                      padding: '10px 18px',
                      borderRadius: '10px',
                      backgroundColor: '#131d33',
                      border: '1px solid rgba(148, 163, 184, 0.28)',
                      color: '#e2e8f0',
                      fontSize: '18px',
                      fontWeight: 700,
                    },
                    clampText(brand, 20)
                  )
                )
              : [
                  el(
                    'div',
                    {
                      display: 'flex',
                      color: '#94a3b8',
                      fontSize: '18px',
                      fontWeight: 400,
                    },
                    'Verified partner offers • Real-time catalog audit'
                  ),
                ]
          ),
          el(
            'div',
            {
              display: 'flex',
              color: '#94a3b8',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.06em',
            },
            'PROMORADAR.ORG'
          ),
        ]
      ),
    ]
  );
}

function buildMonthlyTemplate(input: BlogOgPreviewInput): SatoriNode {
  const accent = '#38bdf8';
  const monthLabel = formatMonthYear(input.dateStamp);
  const bars = (input.categoryBars || []).slice(0, 5);
  const fallbackBars: BlogOgCategoryBar[] =
    bars.length > 0
      ? bars
      : [
          { label: 'Active Index', avgDiscount: input.avgDiscount || 25 },
        ];
  const maxVal = Math.max(10, ...fallbackBars.map((b) => b.avgDiscount || 0));

  const barWidth = 56;
  const barGap = 28;
  const chartW = fallbackBars.length * barWidth + Math.max(0, fallbackBars.length - 1) * barGap;
  const chartH = 180;

  return el(
    'div',
    {
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '48px 56px',
      boxSizing: 'border-box',
      backgroundColor: '#090f1d',
      backgroundImage:
        'radial-gradient(circle at 80% 30%, rgba(56, 189, 248, 0.2), transparent 46%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.14), transparent 42%)',
      color: '#f8fafc',
      fontFamily: 'Inter',
    },
    [
      brandMarkHeader(`MARKET INDEX • ${monthLabel}`, accent),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '40px',
        },
        [
          el(
            'div',
            { display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 },
            [
              el(
                'div',
                {
                  display: 'flex',
                  fontSize: '46px',
                  fontWeight: 700,
                  lineHeight: 1.12,
                  letterSpacing: '-0.03em',
                  color: '#f8fafc',
                },
                clampText(input.title, 78)
              ),
              el(
                'div',
                { display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'center' },
                [
                  el(
                    'div',
                    {
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      backgroundColor: '#131d33',
                      border: '1px solid rgba(56, 189, 248, 0.4)',
                    },
                    [
                      el('span', { fontSize: '13px', color: '#94a3b8', letterSpacing: '0.06em' }, 'VERIFIED DEALS'),
                      el(
                        'span',
                        { fontSize: '28px', fontWeight: 700, color: '#38bdf8' },
                        typeof input.verifiedDrops === 'number' && input.verifiedDrops > 0
                          ? input.verifiedDrops.toLocaleString('en-US')
                          : 'LIVE'
                      ),
                    ]
                  ),
                  el(
                    'div',
                    {
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      backgroundColor: '#131d33',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                    },
                    [
                      el('span', { fontSize: '13px', color: '#94a3b8', letterSpacing: '0.06em' }, 'TOP DISCOUNT'),
                      el(
                        'span',
                        { fontSize: '28px', fontWeight: 700, color: '#10b981' },
                        typeof input.maxDiscount === 'number' && input.maxDiscount > 0
                          ? `${Math.round(input.maxDiscount)}%`
                          : '—'
                      ),
                    ]
                  ),
                ]
              ),
            ]
          ),
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              padding: '24px 28px',
              borderRadius: '16px',
              backgroundColor: 'rgba(19, 29, 51, 0.92)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              gap: '14px',
              minWidth: '420px',
            },
            [
              el(
                'div',
                { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
                [
                  el('span', { fontSize: '13px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.08em' }, 'AVG DISCOUNT BY CATEGORY'),
                  el('span', { fontSize: '13px', fontWeight: 700, color: '#38bdf8' }, monthLabel),
                ]
              ),
              el(
                'div',
                {
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  height: `${chartH}px`,
                  gap: `${barGap}px`,
                  paddingTop: '12px',
                },
                fallbackBars.map((bar, idx) => {
                  const pct = Math.max(12, Math.round(((bar.avgDiscount || 0) / maxVal) * 125));
                  const barColor = idx % 2 === 0 ? '#38bdf8' : '#10b981';
                  return el(
                    'div',
                    {
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      width: `${barWidth}px`,
                      gap: '6px',
                    },
                    [
                      el(
                        'span',
                        { fontSize: '15px', fontWeight: 700, color: '#e2e8f0' },
                        `${Math.round(bar.avgDiscount || 0)}%`
                      ),
                      el('div', {
                        width: `${barWidth}px`,
                        height: `${pct}px`,
                        borderRadius: '8px 8px 4px 4px',
                        backgroundColor: barColor,
                      }),
                      el(
                        'span',
                        { fontSize: '12px', color: '#94a3b8', textAlign: 'center' },
                        clampText(bar.label.split(/\s+/)[0] || bar.label, 8)
                      ),
                    ]
                  );
                })
              ),
              el(
                'div',
                { display: 'flex', justifyContent: 'flex-end', fontSize: '12px', color: '#64748b' },
                `Index width: ${chartW}px`
              ),
            ]
          ),
        ]
      ),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '20px',
          borderTop: '1px solid rgba(148, 163, 184, 0.2)',
          color: '#94a3b8',
          fontSize: '16px',
          fontWeight: 700,
          letterSpacing: '0.06em',
        },
        [
          el('span', {}, `LIVE CATALOG BENCHMARK • ${monthLabel}`),
          el('span', {}, 'PROMORADAR.ORG'),
        ]
      ),
    ]
  );
}

function buildGuideComparisonTemplate(input: BlogOgPreviewInput): SatoriNode {
  const accent = input.postType === 'comparison' ? '#a78bfa' : '#10b981';
  const catLabel = (input.categoryLabel || (input.postType === 'comparison' ? 'COMPARISON' : 'SAVINGS GUIDE'))
    .replace(/-/g, ' ')
    .toUpperCase();
  const verifiedMonth = formatMonthYear(input.dateStamp);
  const maxDisc =
    typeof input.maxDiscount === 'number' && input.maxDiscount > 0
      ? `UP TO ${Math.round(input.maxDiscount)}% OFF`
      : null;
  const brands = (input.featuredBrands || [])
    .map((b) => String(b || '').trim())
    .filter(Boolean)
    .slice(0, 4);

  return el(
    'div',
    {
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '48px 56px',
      boxSizing: 'border-box',
      backgroundColor: '#0f172a',
      backgroundImage:
        input.postType === 'comparison'
          ? 'radial-gradient(circle at 88% 18%, rgba(167, 139, 250, 0.22), transparent 44%), radial-gradient(circle at 12% 88%, rgba(56, 189, 248, 0.14), transparent 45%)'
          : 'radial-gradient(circle at 88% 18%, rgba(16, 185, 129, 0.22), transparent 44%), radial-gradient(circle at 12% 88%, rgba(245, 158, 11, 0.12), transparent 45%)',
      color: '#f8fafc',
      fontFamily: 'Inter',
    },
    [
      brandMarkHeader(catLabel, accent),
      el(
        'div',
        { display: 'flex', flexDirection: 'column', gap: '20px', alignSelf: 'stretch' },
        [
          maxDisc
            ? el(
                'div',
                {
                  display: 'flex',
                  alignSelf: 'flex-start',
                  padding: '8px 18px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(16, 185, 129, 0.6)',
                  color: '#34d399',
                  fontSize: '18px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                },
                maxDisc
              )
            : null,
          el(
            'div',
            {
              display: 'flex',
              fontSize: '44px',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: '#f8fafc',
            },
            clampText(input.title, 102)
          ),
        ]
      ),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '24px',
          borderTop: '1px solid rgba(148, 163, 184, 0.22)',
        },
        [
          el(
            'div',
            { display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'center' },
            brands.map((brand) =>
              el(
                'div',
                {
                  display: 'flex',
                  padding: '10px 18px',
                  borderRadius: '999px',
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  color: '#e2e8f0',
                  fontSize: '17px',
                  fontWeight: 700,
                },
                clampText(brand, 22)
              )
            )
          ),
          el(
            'div',
            {
              display: 'flex',
              color: '#94a3b8',
              fontSize: '16px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            },
            `VERIFIED ${verifiedMonth}`
          ),
        ]
      ),
    ]
  );
}

export async function renderBlogPreview(input: BlogOgPreviewInput): Promise<BlogOgRenderResult> {
  if (!isValidOgSlug(input.slug)) {
    throw new Error(`Invalid OG slug "${input.slug}". Must match ^[a-z0-9-]+$.`);
  }

  const fonts = loadFonts();
  let tree: SatoriNode;
  if (input.postType === 'daily' || input.postType === 'weekly') {
    tree = buildDailyWeeklyTemplate(input);
  } else if (input.postType === 'monthly') {
    tree = buildMonthlyTemplate(input);
  } else {
    tree = buildGuideComparisonTemplate(input);
  }

  const svg = await satori(tree as any, {
    width: WIDTH,
    height: HEIGHT,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: WIDTH },
  });
  const pngBuffer = resvg.render().asPng();

  const webpBuffer = await sharp(pngBuffer)
    .webp({ quality: 82, effort: 4 })
    .toBuffer();

  const outDir = getBlogOgDir();
  fs.mkdirSync(outDir, { recursive: true });
  const filePath = path.join(outDir, `${input.slug}.webp`);
  fs.writeFileSync(filePath, webpBuffer);

  return {
    slug: input.slug,
    filePath,
    publicPath: `/og/blog/${input.slug}.webp`,
    bytes: webpBuffer.byteLength,
  };
}
