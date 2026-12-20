import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { getBlogOgDir, isValidOgSlug } from '../../../lib/blogOgRenderer';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const slug = String(params.slug || '');
  if (!isValidOgSlug(slug)) {
    return new Response('Invalid slug', { status: 404 });
  }

  const ogDir = getBlogOgDir();
  const filePath = path.join(ogDir, `${slug}.webp`);
  if (!fs.existsSync(filePath)) {
    return new Response('Not found', { status: 404 });
  }

  const bytes = fs.readFileSync(filePath);
  return new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=604800, immutable',
      'Content-Length': String(bytes.byteLength),
    },
  });
};

