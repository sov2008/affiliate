const fs = require('fs');
const path = require('path');
const https = require('https');

const INDEXNOW_KEY_PATH = path.join(__dirname, '..', 'deals-portal', 'public', 'indexnow-key.txt');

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

async function fetchSitemapUrls(sitemapUrl) {
  return new Promise((resolve, reject) => {
    https.get(sitemapUrl, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return resolve([]);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const matches = [...data.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
        resolve(matches);
      });
    }).on('error', reject);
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
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body)
      }
    }, (res) => {
      let respBody = '';
      res.on('data', c => respBody += c);
      res.on('end', () => {
        resolve({ endpoint, status: res.statusCode, body: respBody });
      });
    });

    req.on('error', (err) => {
      resolve({ endpoint, status: 'ERROR', error: err.message });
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

  const payload = {
    host: 'promoradar.store',
    key,
    keyLocation: `https://promoradar.store/${key}.txt`,
    urlList: urls
  };

  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
    'https://yandex.com/indexnow'
  ];

  for (const ep of endpoints) {
    console.log(`Submitting ${urls.length} URLs to ${ep}...`);
    const res = await sendIndexNow(ep, payload);
    console.log(`Status [${res.status}]: ${res.body || 'OK'}`);
  }

  console.log('IndexNow instant submission complete!');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { loadIndexNowKey, INDEXNOW_KEY_PATH };
