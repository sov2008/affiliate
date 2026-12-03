const DEFAULT_BASE_URL = 'https://promoradar.store';
const SITEMAP_ROOT = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
const MIN_SITEMAP_URLS = Number(process.env.PROMORADAR_MIN_SITEMAP_URLS || 40);
const baseUrl = new URL(process.env.PROMORADAR_BASE_URL || DEFAULT_BASE_URL);

function decodeXmlText(value) {
  if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(value)) {
    throw new Error('Sitemap contains an invalid XML entity.');
  }

  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, code) => {
    if (code[0] !== '#') {
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[code.toLowerCase()];
    }

    return code[1].toLowerCase() === 'x'
      ? String.fromCodePoint(parseInt(code.slice(2), 16))
      : String.fromCodePoint(parseInt(code.slice(1), 10));
  });
}

function parseSitemapXml(xml) {
  const document = xml.trim();
  const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
  if (!document.startsWith(declaration)) throw new Error('Missing XML declaration.');

  const sitemap = document.slice(declaration.length).trim();
  if (!sitemap.startsWith(SITEMAP_ROOT) || !sitemap.endsWith('</urlset>')) {
    throw new Error('Expected a sitemap urlset root element.');
  }

  const body = sitemap.slice(SITEMAP_ROOT.length, -'</urlset>'.length);
  const entryPattern = /<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g;
  const entries = [...body.matchAll(entryPattern)];
  if (!entries.length || body.replace(entryPattern, '').trim()) {
    throw new Error('Sitemap contains malformed or unsupported url entries.');
  }

  const urls = entries.map((entry) => {
    const url = new URL(decodeXmlText(entry[1]));
    if (url.protocol !== 'https:') throw new Error(`Non-HTTPS sitemap URL: ${url.href}`);
    return url.href;
  });

  return urls;
}

async function request(pathname) {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(10000)
  });

  if (response.status !== 200) {
    throw new Error(`${url.pathname} returned HTTP ${response.status}`);
  }

  return response;
}

async function checkSitemap() {
  const response = await request('/sitemap.xml');
  const contentType = response.headers.get('content-type') || '';
  if (!/\bxml\b/i.test(contentType)) {
    throw new Error(`Unexpected sitemap content type: ${contentType || 'missing'}`);
  }

  const urls = parseSitemapXml(await response.text());
  if (!Number.isInteger(MIN_SITEMAP_URLS) || MIN_SITEMAP_URLS < 1) {
    throw new Error('PROMORADAR_MIN_SITEMAP_URLS must be a positive integer.');
  }
  if (urls.length < MIN_SITEMAP_URLS) {
    throw new Error(`Sitemap has ${urls.length} URLs; minimum is ${MIN_SITEMAP_URLS}.`);
  }

  return `HTTP 200; valid XML; ${urls.length} URLs (minimum ${MIN_SITEMAP_URLS})`;
}

async function checkRoute(pathname) {
  const response = await request(pathname);
  if (pathname === '/api/auth/me') {
    const payload = await response.json();
    if (!payload || typeof payload !== 'object' || !Object.hasOwn(payload, 'user')) {
      throw new Error('/api/auth/me returned an unexpected JSON response.');
    }
  }

  return `HTTP ${response.status}`;
}

async function main() {
  if (!['http:', 'https:'].includes(baseUrl.protocol)) {
    throw new Error('PROMORADAR_BASE_URL must use HTTP or HTTPS.');
  }

  const checks = [
    ['sitemap.xml', checkSitemap()],
    ...['/', '/stores/', '/blog/', '/faq/', '/api/auth/me'].map((pathname) => [
      pathname,
      checkRoute(pathname)
    ])
  ];

  const results = await Promise.all(checks.map(async ([name, promise]) => {
    try {
      return { name, ok: true, detail: await promise };
    } catch (error) {
      return { name, ok: false, detail: error.message };
    }
  }));

  for (const result of results) {
    console.log(`${result.ok ? 'PASS' : 'FAIL'} ${result.name}: ${result.detail}`);
  }

  if (results.some(result => !result.ok)) process.exitCode = 1;
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Health check failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { parseSitemapXml };
