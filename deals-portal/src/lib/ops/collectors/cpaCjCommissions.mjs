const CJ_GQL_ENDPOINT = 'https://commissions.api.cj.com/query';

const QUERY = `
query($cid: [String!]!, $since: String!, $before: String!, $cursor: String) {
  publisherCommissions(
    forPublishers: $cid,
    sincePostingDate: $since,
    beforePostingDate: $before,
    sinceCommissionId: $cursor
  ) {
    count
    payloadComplete
    maxCommissionId
    records {
      commissionId
      actionStatus
      actionType
      eventDate
      postingDate
      advertiserId
      advertiserName
      sid
      saleAmountPubCurrency
      pubCommissionAmountPubCurrency
      saleAmountUsd
      pubCommissionAmountUsd
    }
  }
}
`;

export function normalizeCjStatus(actionStatus) {
  const s = String(actionStatus || '').toLowerCase().trim();
  if (s === 'locked' || s === 'closed' || s === 'approved') return 'approved';
  if (s === 'void' || s === 'reversed' || s === 'declined') return 'declined';
  return 'pending';
}

export function buildCjDateIntervals(nowMs = Date.now()) {
  const dayMs = 24 * 60 * 60 * 1000;
  const d35 = new Date(nowMs - 35 * dayMs).toISOString();
  const d18 = new Date(nowMs - 18 * dayMs).toISOString();
  const dNow = new Date(nowMs).toISOString();
  return [
    { since: d35, before: d18 },
    { since: d18, before: dNow }
  ];
}

function sanitizeMsg(msg) {
  return String(msg || '')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .slice(0, 200);
}

async function fetchWithRetry(fetchFn, url, options, maxRetries = 2) {
  let attempt = 0;
  while (true) {
    const res = await fetchFn(url, { ...options, signal: AbortSignal.timeout(10000) });
    if (res.status === 401 || res.status === 403) {
      return { res, authFailed: true };
    }
    if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
      attempt++;
      await new Promise((r) => setTimeout(r, 300 * Math.pow(2, attempt)));
      continue;
    }
    return { res, authFailed: false };
  }
}

export async function collectCjCommissions({
  opsDb,
  token = process.env.CJ_PERSONAL_ACCESS_TOKEN || process.env.CJ_API_TOKEN || process.env.CJ_DEV_KEY || process.env.CJ_API_KEY,
  cid = process.env.CJ_CID || process.env.CJ_COMPANY_ID || process.env.CJ_PUBLISHER_ID,
  pubCurrency = process.env.CJ_PUB_CURRENCY || 'USD',
  dryRun = false,
  fetchFn = fetch
} = {}) {
  if (!token || !cid) {
    const missingVars = [];
    if (!token) missingVars.push('CJ_PERSONAL_ACCESS_TOKEN|CJ_API_TOKEN|CJ_DEV_KEY|CJ_API_KEY');
    if (!cid) missingVars.push('CJ_CID|CJ_COMPANY_ID|CJ_PUBLISHER_ID');
    return {
      source: 'cpa_cj',
      status: 'not_configured',
      recordsUpserted: 0,
      errorCode: 'NO_CREDENTIALS',
      missingVars,
      errorMessage: `Missing env: ${missingVars.join(', ')}`
    };
  }

  let upserted = 0;
  const intervals = buildCjDateIntervals();
  const stmt = !dryRun && opsDb
    ? opsDb.prepare(`
        INSERT INTO ops_cpa_transactions (
          network, external_tx_id, advertiser_id, advertiser_name, status,
          click_ref, event_at_utc, amount_original, currency, amount_usd,
          commission_original, commission_usd, updated_at_utc
        ) VALUES ('cj', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(network, external_tx_id) DO UPDATE SET
          status = excluded.status,
          amount_usd = excluded.amount_usd,
          commission_usd = excluded.commission_usd,
          updated_at_utc = excluded.updated_at_utc
      `)
    : null;

  try {
    const nowIso = new Date().toISOString();
    for (const interval of intervals) {
      let cursor = null;
      let page = 0;
      while (page < 20) {
        page++;
        const { res, authFailed } = await fetchWithRetry(fetchFn, CJ_GQL_ENDPOINT, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            query: QUERY,
            variables: {
              cid: [String(cid)],
              since: interval.since,
              before: interval.before,
              cursor
            }
          })
        });

        if (authFailed) {
          return {
            source: 'cpa_cj',
            status: 'error',
            recordsUpserted: upserted,
            errorCode: 'AUTH_FAILED',
            errorMessage: `CJ API HTTP ${res.status}`
          };
        }

        if (!res.ok) {
          return {
            source: 'cpa_cj',
            status: 'error',
            recordsUpserted: upserted,
            errorCode: `HTTP_${res.status}`,
            errorMessage: `CJ GraphQL HTTP ${res.status}`
          };
        }

        const json = await res.json();
        if (Array.isArray(json.errors) && json.errors.length > 0) {
          return {
            source: 'cpa_cj',
            status: 'error',
            recordsUpserted: upserted,
            errorCode: 'GQL_ERROR',
            errorMessage: sanitizeMsg(json.errors[0]?.message || 'GraphQL error')
          };
        }

        const payload = json?.data?.publisherCommissions;
        const records = Array.isArray(payload?.records) ? payload.records : [];
        for (const r of records) {
          if (stmt) {
            stmt.run(
              String(r.commissionId),
              r.advertiserId ? String(r.advertiserId) : null,
              r.advertiserName ? String(r.advertiserName) : null,
              normalizeCjStatus(r.actionStatus),
              r.sid ? String(r.sid) : null,
              String(r.eventDate || r.postingDate || nowIso),
              Number(r.saleAmountPubCurrency ?? 0),
              pubCurrency,
              Number(r.saleAmountUsd ?? 0),
              Number(r.pubCommissionAmountPubCurrency ?? 0),
              Number(r.pubCommissionAmountUsd ?? 0),
              nowIso
            );
          }
          upserted++;
        }

        if (payload?.payloadComplete !== false || !payload?.maxCommissionId || payload.maxCommissionId === cursor) {
          break;
        }
        cursor = payload.maxCommissionId;
      }
    }

    return {
      source: 'cpa_cj',
      status: 'ok',
      recordsUpserted: upserted
    };
  } catch (err) {
    return {
      source: 'cpa_cj',
      status: 'error',
      recordsUpserted: upserted,
      errorCode: 'CJ_GQL_ERR',
      errorMessage: sanitizeMsg(err?.message || err)
    };
  }
}

