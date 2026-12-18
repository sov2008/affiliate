const FALLBACK_FX = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  PLN: 0.25,
  UAH: 0.024,
  CAD: 0.72,
  AUD: 0.65,
  CHF: 1.12,
  SEK: 0.095,
  NOK: 0.093,
  DKK: 0.145,
};

function toAwinUtcString(d) {
  return d.toISOString().slice(0, 19);
}

function toIsoUtc(raw) {
  if (!raw) return new Date().toISOString();
  const s = String(raw).trim();
  const ms = Date.parse(s.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(s) ? s : `${s}Z`);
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

async function fetchWithRetry(url, headers, fetchImpl = fetch) {
  let lastRes = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetchImpl(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(10000),
    });
    lastRes = res;
    if (res.status === 401 || res.status === 403) {
      return res;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 2) {
      let waitMs = (attempt + 1) * 800;
      if (res.status === 429) {
        const ra = Number(res.headers?.get?.('retry-after') || 0);
        if (Number.isFinite(ra) && ra > 0) {
          waitMs = Math.min(ra, 5) * 1000;
        }
      }
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    return res;
  }
  return lastRes;
}

export async function collectAwinTransactions({
  opsDb,
  env = process.env,
  fetchImpl = fetch,
  now = new Date(),
  dryRun = false,
} = {}) {
  const token = env.AWIN_API_TOKEN || env.AWIN_TOKEN || '';
  const publisherId = env.AWIN_PUBLISHER_ID || env.AWIN_ACCOUNT_ID || '';

  if (!token || !publisherId) {
    return {
      source: 'cpa_awin',
      status: 'not_configured',
      recordsUpserted: 0,
      errorCode: 'NO_CREDENTIALS',
      errorMessage: 'Missing AWIN_API_TOKEN or AWIN_PUBLISHER_ID',
    };
  }

  const endMs = now.getTime();
  const d35 = new Date(endMs - 35 * 24 * 60 * 60 * 1000);
  const d18 = new Date(endMs - 18 * 24 * 60 * 60 * 1000);
  const dNow = new Date(endMs);

  const chunks = [
    [toAwinUtcString(d35), toAwinUtcString(d18)],
    [toAwinUtcString(d18), toAwinUtcString(dNow)],
  ];

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };

  const txMap = new Map();

  try {
    for (let i = 0; i < chunks.length; i++) {
      if (i > 0 && !dryRun && fetchImpl === fetch) {
        await new Promise((r) => setTimeout(r, 250));
      }
      const [startDate, endDate] = chunks[i];
      const url = `https://api.awin.com/publishers/${encodeURIComponent(publisherId)}/transactions/?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&timezone=UTC&dateType=transaction`;

      const res = await fetchWithRetry(url, headers, fetchImpl);
      if (res.status === 401 || res.status === 403) {
        return {
          source: 'cpa_awin',
          status: 'error',
          recordsUpserted: 0,
          errorCode: 'AUTH_FAILED',
          errorMessage: 'Awin API authentication failed',
        };
      }
      if (!res.ok) {
        return {
          source: 'cpa_awin',
          status: 'error',
          recordsUpserted: 0,
          errorCode: `HTTP_${res.status}`,
          errorMessage: `Awin API HTTP ${res.status}`,
        };
      }

      let data;
      try {
        data = await res.json();
      } catch {
        return {
          source: 'cpa_awin',
          status: 'error',
          recordsUpserted: 0,
          errorCode: 'INVALID_PAYLOAD',
          errorMessage: 'Invalid JSON from Awin API',
        };
      }

      if (!Array.isArray(data)) {
        return {
          source: 'cpa_awin',
          status: 'error',
          recordsUpserted: 0,
          errorCode: 'INVALID_PAYLOAD',
          errorMessage: 'Awin API response is not an array',
        };
      }

      for (const tx of data) {
        if (tx && tx.id !== undefined && tx.id !== null && String(tx.id) !== '') {
          txMap.set(String(tx.id), tx);
        }
      }
    }

    const findAppName = opsDb.prepare(
      `SELECT advertiser_name FROM ops_applications WHERE network = 'awin' AND advertiser_id = ? LIMIT 1`
    );
    const upsertStmt = opsDb.prepare(`
      INSERT INTO ops_cpa_transactions (
        network, external_tx_id, advertiser_id, advertiser_name, status,
        click_ref, event_at_utc, amount_original, currency, amount_usd,
        commission_original, commission_usd, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(network, external_tx_id) DO UPDATE SET
        status = excluded.status,
        amount_original = excluded.amount_original,
        commission_original = excluded.commission_original,
        amount_usd = excluded.amount_usd,
        commission_usd = excluded.commission_usd,
        currency = excluded.currency,
        advertiser_name = excluded.advertiser_name,
        updated_at_utc = excluded.updated_at_utc
    `);

    const nowIso = new Date().toISOString();
    const byStatus = { approved: 0, pending: 0, declined: 0 };
    let totalCommissionUsd = 0;
    let upserted = 0;

    if (!dryRun) opsDb.exec('BEGIN');
    try {
      for (const [extId, tx] of txMap.entries()) {
        const rawStatus = String(tx.commissionStatus || '').toLowerCase();
        const normStatus =
          rawStatus === 'approved'
            ? 'approved'
            : rawStatus === 'declined' || rawStatus === 'deleted'
              ? 'declined'
              : 'pending';

        const advId = String(tx.advertiserId ?? '');
        let advName = String(tx.advertiserName || tx.siteName || '').trim();
        if (!advName && advId) {
          const row = findAppName.get(advId);
          if (row?.advertiser_name) advName = row.advertiser_name;
        }
        if (!advName) advName = `Advertiser #${advId || 'unknown'}`;

        const saleObj = tx.saleAmount || {};
        const commObj = tx.commissionAmount || {};
        const amountOrig = Number.isFinite(Number(saleObj.amount)) ? Number(saleObj.amount) : 0;
        const commOrig = Number.isFinite(Number(commObj.amount)) ? Number(commObj.amount) : 0;
        const saleCur = String(saleObj.currency || commObj.currency || 'USD').toUpperCase();
        const commCur = String(commObj.currency || saleObj.currency || 'USD').toUpperCase();

        const amountUsd = Number((amountOrig * getFxRate(opsDb, saleCur)).toFixed(4));
        const commUsd = Number((commOrig * getFxRate(opsDb, commCur)).toFixed(4));

        byStatus[normStatus]++;
        totalCommissionUsd += commUsd;

        if (!dryRun) {
          upsertStmt.run(
            'awin',
            extId,
            advId,
            advName,
            normStatus,
            tx.clickRefs?.clickRef || null,
            toIsoUtc(tx.transactionDate || tx.clickDate),
            amountOrig,
            commCur,
            amountUsd,
            commOrig,
            commUsd,
            nowIso
          );
        }
        upserted++;
      }
      if (!dryRun) opsDb.exec('COMMIT');
    } catch (dbErr) {
      if (!dryRun) opsDb.exec('ROLLBACK');
      throw dbErr;
    }

    if (dryRun) {
      console.log('Awin transactions summary:', {
        chunks: chunks.length,
        fetched: txMap.size,
        upserted,
        byStatus,
        totalCommissionUsd: Number(totalCommissionUsd.toFixed(2)),
      });
    }

    return {
      source: 'cpa_awin',
      status: 'ok',
      recordsUpserted: upserted,
    };
  } catch (err) {
    const code = err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
    return {
      source: 'cpa_awin',
      status: 'error',
      recordsUpserted: 0,
      errorCode: code,
      errorMessage: `Awin transactions ${code}`,
    };
  }
}

