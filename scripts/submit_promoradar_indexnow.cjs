const fs = require('fs');
const path = require('path');
const https = require('https');

const INDEXNOW_KEY_PATH = path.join(__dirname, '..', 'deals-portal', 'public', 'indexnow-key.txt');
const MAX_BATCH_SIZE = 10000;
const REQUEST_TIMEOUT_MS = 15000;

function loadIndexNowKey() {
  if (process.env.INDEXNOW_KEY && process.env.INDEXNOW_KEY.trim()) {
    return process.env.INDEXNOW_KEY.trim();
  }
  if (fs.existsSync(INDEXNOW_KEY_PATH)) {
    const key = fs.readFileSync(INDEXNOW_KEY_PATH, 'utf8').trim();
    if (key) return key;
  }
  throw new Error(`IndexNow key missing at ${INDEXNOW_KEY_PATH}`);
}

function chunkUrls(urls, batchSize = MAX_BATCH_SIZE) {
  const chunks = [];
  for (let i = 0; i < urls.length; i += batchSize) {
    chunks.push(urls.slice(i, i + batchSize));
  }
  return chunks;
}

async function fetchSitemapUrls(sitemapUrl) {
  return new Promise((resolve) => {
    const req = https.get(sitemapUrl, { timeout: REQUEST_TIMEOUT_MS }, (res) => {
      if (res.statusCode !== 200) {
        console.warn(`Sitemap fetch warning: ${sitemapUrl} returned HTTP ${res.statusCode}`);
        res.resume();
        return resolve([]);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const matches = [...data.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
        resolve(matches);
      });
    });
    req.on('timeout', () => {
      console.warn(`Sitemap fetch timeout: ${sitemapUrl}`);
      req.destroy();
      resolve([]);
    });
    req.on('error', (err) => {
      console.warn(`Sitemap fetch error for ${sitemapUrl}: ${err.message}`);
      resolve([]);
    });
  });
}

async function sendIndexNow(endpoint, payload) {
  return new Promise((resolve) => {
    const url = new URL(endpoint);
    const body = JSON.stringify(payload);
    const req = https.request({
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      timeout: REQUEST_TIMEOUT_MS,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body)
      }
    }, (res) => {
      let respBody = '';
      res.on('data', c => respBody += c);
      res.on('end', () => {
        resolve({ endpoint, status: res.statusCode, count: payload.urlList.length, body: respBody.trim() });
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ endpoint, status: 'TIMEOUT', count: payload.urlList.length, error: 'Request timed out' });
    });

    req.on('error', (err) => {
      resolve({ endpoint, status: 'ERROR', count: payload.urlList.length, error: err.message });
    });

    req.write(body);
    req.end();
  });
}

async function main() {
  const key = loadIndexNowKey();
  const [mainUrls, blogUrls] = await Promise.all([
    fetchSitemapUrls('https://promoradar.store/sitemap.xml'),
    fetchSitemapUrls('https://promoradar.store/blog/sitemap.xml'),
  ]);
  const urls = [...new Set([...mainUrls, ...blogUrls])];
  console.log(`Found ${urls.length} unique PromoRadar URLs to index (${mainUrls.length} main, ${blogUrls.length} blog).`);

  if (urls.length === 0) {
    console.warn('No URLs found in sitemaps; skipping IndexNow submission.');
    return;
  }

  const batches = chunkUrls(urls, MAX_BATCH_SIZE);
  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
    'https://yandex.com/indexnow'
  ];

  for (const ep of endpoints) {
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const payload = {
        host: 'promoradar.store',
        key,
        keyLocation: `https://promoradar.store/${key}.txt`,
        urlList: batch
      };
      console.log(`Submitting batch ${i + 1}/${batches.length} (${batch.length} URLs) to ${ep}...`);
      const res = await sendIndexNow(ep, payload);
      console.log(`Result [${res.status}] (${res.count} URLs): ${res.body || res.error || 'OK'}`);
    }
  }

  console.log('IndexNow instant submission complete!');
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

module.exports = { loadIndexNowKey, chunkUrls, INDEXNOW_KEY_PATH, MAX_BATCH_SIZE };
