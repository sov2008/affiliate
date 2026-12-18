const FALLBACK_FX = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  PLN: 0.25,
  UAH: 0.024,
  RUB: 0.01,
};

function formatDateDdMmYyyy(d) {
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function toIsoUtc(rawDate) {
  if (!rawDate) return new Date().toISOString();
  const s = String(rawDate).trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    return `${s.replace(' ', 'T')}Z`;
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : new Date().toISOString();
}

function getFxRate(db, currency) {
  const cur = String(currency || 'USD').toUpperCase();
  if (cur === 'USD') return 1;
  try {
    const row = db
      .prepare(`SELECT rate_to_usd FROM ops_fx_rates WHERE currency = ? LIMIT 1`)
      .get(cur);
    if (row && Number(row.rate_to_usd) > 0) return Number(row.rate_to_usd);
  } catch {
    // fallback below
  }
  return FALLBACK_FX[cur] ?? 1;
}

async function fetchWithRetry(url, opts, fetchImpl = fetch) {
  let lastRes = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetchImpl(url, { ...opts, signal: AbortSignal.timeout(10000) });
    lastRes = res;
    if (res.status === 429 || res.status >= 500) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, (attempt + 1) * 800));
        continue;
      }
    }
    return res;
  }
  return lastRes;
}

export async function getAdmitadAccessToken({
  preferredScope = 'statistics advcampaigns_for_website',
  fallbackScope = 'statistics',
  fetchImpl = fetch,
} = {}) {
  const clientId = process.env.ADMITAD_CLIENT_ID || '';
  const clientSecret = process.env.ADMITAD_CLIENT_SECRET || '';
  const base64Header = process.env.ADMITAD_BASE64_HEADER || '';

  const authB64 =
    base64Header ||
    (clientId && clientSecret ? Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64') : '');

  if (!authB64 || !clientId) {
    return { status: 'not_configured', errorCode: 'NO_CREDENTIALS', errorMessage: 'Missing ADMITAD_CLIENT_ID/SECRET' };
  }

  const requestToken = async (scope) => {
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      scope,
    });
    return fetchImpl('https://api.admitad.com/token/', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authB64}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
      signal: AbortSignal.timeout(10000),
    });
  };

  try {
    let res = await requestToken(preferredScope);
    if (res.status === 400 && fallbackScope && fallbackScope !== preferredScope) {
      const text = await res.text().catch(() => '');
      if (text.includes('invalid_scope')) {
        res = await requestToken(fallbackScope);
      } else {
        return { status: 'error', errorCode: 'HTTP_400', errorMessage: 'Admitad token HTTP 400' };
      }
    }

    if (res.status === 401 || res.status === 403) {
      return { status: 'error', errorCode: 'AUTH_FAILED', errorMessage: `Admitad token HTTP ${res.status}` };
    }
    if (!res.ok) {
      return { status: 'error', errorCode: `HTTP_${res.status}`, errorMessage: `Admitad token HTTP ${res.status}` };
    }
    const data = await res.json();
    if (!data?.access_token) {
      return { status: 'error', errorCode: 'INVALID_TOKEN_RESPONSE', errorMessage: 'No access_token in response' };
    }
    return { status: 'ok', accessToken: data.access_token };
  } catch (err) {
    const code = err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
    return { status: 'error', errorCode: code, errorMessage: `Admitad token ${code}` };
  }
}

export async function collectAdmitadCommissions({ opsDb, dryRun = false, fetchImpl = fetch } = {}) {
  const tokenRes = await getAdmitadAccessToken({
    preferredScope: 'statistics advcampaigns_for_website',
    fallbackScope: 'statistics',
    fetchImpl,
  });
  if (tokenRes.status !== 'ok') {
    return {
      source: 'cpa_admitad',
      status: tokenRes.status,
      recordsUpserted: 0,
      errorCode: tokenRes.errorCode,
      errorMessage: tokenRes.errorMessage,
    };
  }

  const now = new Date();
  const start = new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000);
  const dateStart = formatDateDdMmYyyy(start);
  const dateEnd = formatDateDdMmYyyy(now);
  const websiteId = process.env.ADMITAD_WEBSITE_ID || '';

  const upsertStmt = opsDb.prepare(`
    INSERT INTO ops_cpa_transactions (
      network, external_tx_id, advertiser_id, advertiser_name, status,
      click_ref, event_at_utc, amount_original, currency, amount_usd,
      commission_original, commission_usd, updated_at_utc
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(network, external_tx_id) DO UPDATE SET
      status = excluded.status,
      amount_original = excluded.amount_original,
      amount_usd = excluded.amount_usd,
      commission_original = excluded.commission_original,
      commission_usd = excluded.commission_usd,
      updated_at_utc = excluded.updated_at_utc
  `);

  let offset = 0;
  const limit = 500;
  let upserted = 0;
  const nowIso = now.toISOString();

  try {
    for (let page = 0; page < 20; page++) {
      const params = new URLSearchParams({
        date_start: dateStart,
        date_end: dateEnd,
        limit: String(limit),
        offset: String(offset),
      });
      if (websiteId) params.set('website', websiteId);

      const res = await fetchWithRetry(
        `https://api.admitad.com/statistics/actions/?${params.toString()}`,
        { headers: { Authorization: `Bearer ${tokenRes.accessToken}` } },
        fetchImpl
      );
      if (res.status === 401 || res.status === 403) {
        return { source: 'cpa_admitad', status: 'error', recordsUpserted: upserted, errorCode: 'AUTH_FAILED', errorMessage: `HTTP ${res.status}` };
      }
      if (!res.ok) {
        return { source: 'cpa_admitad', status: 'error', recordsUpserted: upserted, errorCode: `HTTP_${res.status}`, errorMessage: `HTTP ${res.status}` };
      }

      const json = await res.json();
      const results = Array.isArray(json?.results) ? json.results : [];
      const totalCount = Number(json?._meta?.count ?? results.length);

      for (const row of results) {
        const extId = String(row.action_id || row.id || '');
        if (!extId) continue;
        const rawStatus = String(row.status || '').toLowerCase();
        const normStatus =
          rawStatus === 'approved' || rawStatus === 'approved_but_stalled'
            ? 'approved'
            : rawStatus === 'declined'
              ? 'declined'
              : 'pending';

        const currency = String(row.currency || 'USD').toUpperCase();
        const fx = getFxRate(opsDb, currency);
        const amountOrig = Number(row.cart ?? 0);
        const commOrig = Number(row.payment ?? 0);

        if (!dryRun) {
          upsertStmt.run(
            'admitad',
            extId,
            String(row.advcampaign_id || ''),
            String(row.advcampaign_name || 'Unknown'),
            normStatus,
            row.subid || row.subid1 || null,
            toIsoUtc(row.action_date),
            amountOrig,
            currency,
            Number((amountOrig * fx).toFixed(4)),
            commOrig,
            Number((commOrig * fx).toFixed(4)),
            nowIso
          );
        }
        upserted++;
      }

      offset += results.length;
      if (results.length === 0 || offset >= totalCount) break;
    }
    return { source: 'cpa_admitad', status: 'ok', recordsUpserted: upserted };
  } catch (err) {
    const code = err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
    return { source: 'cpa_admitad', status: 'error', recordsUpserted: upserted, errorCode: code, errorMessage: `Admitad actions ${code}` };
  }
}

export async function collectAdmitadApps({ opsDb, dryRun = false, fetchImpl = fetch } = {}) {
  const tokenRes = await getAdmitadAccessToken({
    preferredScope: 'statistics advcampaigns_for_website',
    fallbackScope: 'advcampaigns_for_website',
    fetchImpl,
  });
  if (tokenRes.status !== 'ok') {
    return {
      source: 'apps_admitad',
      status: tokenRes.status,
      recordsUpserted: 0,
      errorCode: tokenRes.errorCode,
      errorMessage: tokenRes.errorMessage,
    };
  }

  let websiteId = process.env.ADMITAD_WEBSITE_ID || '';
  if (!websiteId) {
    try {
      const wRes = await fetchWithRetry(
        'https://api.admitad.com/websites/?limit=10',
        { headers: { Authorization: `Bearer ${tokenRes.accessToken}` } },
        fetchImpl
      );
      if (wRes.ok) {
        const wJson = await wRes.json();
        const first = Array.isArray(wJson?.results) ? wJson.results.find((w) => w.status === 'active') || wJson.results[0] : null;
        if (first?.id) websiteId = String(first.id);
      }
    } catch {
      // ignore
    }
  }

  if (!websiteId) {
    return { source: 'apps_admitad', status: 'not_configured', recordsUpserted: 0, errorCode: 'NO_WEBSITE_ID', errorMessage: 'Missing ADMITAD_WEBSITE_ID' };
  }

  const upsertApp = opsDb.prepare(`
    INSERT INTO ops_applications (
      network, advertiser_id, advertiser_name, status, source_method, last_checked_at_utc
    ) VALUES (?, ?, ?, ?, 'api_sync', ?)
    ON CONFLICT(network, advertiser_id) DO UPDATE SET
      advertiser_name = excluded.advertiser_name,
      status = excluded.status,
      last_checked_at_utc = excluded.last_checked_at_utc
  `);

  const statusMap = [
    ['active', 'approved'],
    ['pending', 'pending'],
    ['declined', 'rejected'],
  ];

  let upserted = 0;
  const nowIso = new Date().toISOString();

  try {
    for (const [connStatus, normStatus] of statusMap) {
      let offset = 0;
      const limit = 500;
      for (let page = 0; page < 10; page++) {
        const params = new URLSearchParams({
          connection_status: connStatus,
          limit: String(limit),
          offset: String(offset),
        });
        const res = await fetchWithRetry(
          `https://api.admitad.com/advcampaigns/website/${websiteId}/?${params.toString()}`,
          { headers: { Authorization: `Bearer ${tokenRes.accessToken}` } },
          fetchImpl
        );
        if (res.status === 401 || res.status === 403) {
          return { source: 'apps_admitad', status: 'error', recordsUpserted: upserted, errorCode: 'AUTH_FAILED', errorMessage: `HTTP ${res.status}` };
        }
        if (!res.ok) {
          return { source: 'apps_admitad', status: 'error', recordsUpserted: upserted, errorCode: `HTTP_${res.status}`, errorMessage: `HTTP ${res.status}` };
        }
        const json = await res.json();
        const results = Array.isArray(json?.results) ? json.results : [];
        const totalCount = Number(json?._meta?.count ?? results.length);

        for (const row of results) {
          const advId = String(row.id || '');
          if (!advId) continue;
          if (!dryRun) {
            upsertApp.run('admitad', advId, String(row.name || 'Unknown'), normStatus, nowIso);
          }
          upserted++;
        }

        offset += results.length;
        if (results.length === 0 || offset >= totalCount) break;
      }
    }
    return { source: 'apps_admitad', status: 'ok', recordsUpserted: upserted };
  } catch (err) {
    const code = err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
    return { source: 'apps_admitad', status: 'error', recordsUpserted: upserted, errorCode: code, errorMessage: `Admitad apps ${code}` };
  }
}
