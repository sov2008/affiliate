import type { APIRoute } from 'astro';
import { listPublishedPosts } from '../../lib/blogDb';

export const prerender = false;

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const siteUrl = 'https://promoradar.store';
  const posts = listPublishedPosts({ limit: 500 }).filter(
    (p) => !String(p.robotsMeta || '').toLowerCase().includes('noindex')
  );

  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${siteUrl}/blog/`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: `${siteUrl}/blog/daily-radar/`, lastmod: today, changefreq: 'daily', priority: '0.8' },
  ];

  for (const post of posts) {
    const lastmod = String(post.updatedAt || post.publishedAt || today).slice(0, 10);
    const changefreq = post.postType === 'daily' ? 'daily' : 'weekly';
    const priority = post.postType === 'guide' || post.postType === 'comparison' ? '0.8' : '0.7';
    urls.push({
      loc: `${siteUrl}/blog/${post.slug}/`,
      lastmod,
      changefreq,
      priority,
    });
  }

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900',
    },
  });
};

