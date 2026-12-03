/**
 * Autonomous IndexNow SEO Pinger for PromoRadar
 * Reads the live SSR sitemap and submits URLs in batches to IndexNow.
 */

const https = require('https');

const SITE_URL = process.env.PROMORADAR_BASE_URL || 'https://promoradar.store';
const HOST = new URL(SITE_URL).hostname;
const KEY = 'e2d6b384a51e44f8b03046f890cf51a2';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = new URL('/sitemap.xml', SITE_URL).href;

function extractUrlsFromXml(xmlContent) {
  const urls = [];
  const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/g;
  let match;
  while ((match = locRegex.exec(xmlContent)) !== null) {
    urls.push(match[1].trim());
  }
  return urls;
}

async function collectAllSitemapUrls() {
  const response = await fetch(SITEMAP_URL, {
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) {
    throw new Error(`Live sitemap returned HTTP ${response.status}: ${SITEMAP_URL}`);
  }

  const urls = [...new Set(extractUrlsFromXml(await response.text()))];
  if (!urls.length) throw new Error('Live sitemap contains no URLs.');
  console.log(`[IndexNow] Read ${urls.length} URLs from ${SITEMAP_URL}`);
  return urls;
}

function postToIndexNow(urlList) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urlList
    });

    const options = {
      hostname: 'api.indexnow.org',
      port: 443,
      path: '/indexnow',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 15000
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // IndexNow returns 200 (OK) or 202 (Accepted)
        if (res.statusCode === 200 || res.statusCode === 202) {
          resolve({ status: res.statusCode, body: data || 'OK' });
        } else {
          resolve({ status: res.statusCode, body: data || `HTTP ${res.statusCode}` });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy(new Error('IndexNow request timeout'));
    });

    req.write(payload);
    req.end();
  });
}

async function pingIndexNow() {
  console.log(`📡 [IndexNow] Starting SEO Index Pinger for ${HOST}...`);
  const urls = await collectAllSitemapUrls();
  console.log(`📊 [IndexNow] Collected ${urls.length} target URLs from sitemaps.`);

  // IndexNow allows up to 10,000 URLs per post
  const BATCH_SIZE = 1000;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    console.log(`🚀 [IndexNow] Submitting batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} URLs)...`);
    try {
      const res = await postToIndexNow(batch);
      console.log(`✅ [IndexNow] Batch submitted successfully! Status: ${res.status}`);
    } catch (err) {
      console.error(`⚠️ [IndexNow] Batch submission failed:`, err.message);
    }
  }

  console.log(`🎉 [IndexNow] Pinging completed.`);
}

if (require.main === module) {
  pingIndexNow().catch(err => {
    console.error('Fatal IndexNow error:', err);
    process.exit(0); // non-blocking
  });
}

module.exports = { pingIndexNow };

