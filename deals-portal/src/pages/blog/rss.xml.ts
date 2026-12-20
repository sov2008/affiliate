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
  const posts = listPublishedPosts({ limit: 50 })
    .filter((p) => !String(p.robotsMeta || '').toLowerCase().includes('noindex'))
    .slice(0, 25);

  const itemsXml = posts
    .map((post) => {
      const link = `${siteUrl}/blog/${post.slug}/`;
      const pubDate = new Date(post.publishedAt || post.updatedAt || Date.now()).toUTCString();
      const desc = post.metaDescription || post.excerpt || '';
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(post.categorySlug)}</category>
      <description>${escapeXml(desc)}</description>
    </item>`;
    })
    .join('\n');

  const lastBuildDate =
    posts.length > 0
      ? new Date(posts[0].updatedAt || posts[0].publishedAt || Date.now()).toUTCString()
      : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>PromoRadar Blog — Verified Shopping Intelligence</title>
    <link>${siteUrl}/blog/</link>
    <description>Daily deal radar digests, category price benchmarks, and verified buying guides from PromoRadar.</description>
    <language>en</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${siteUrl}/blog/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900',
    },
  });
};

