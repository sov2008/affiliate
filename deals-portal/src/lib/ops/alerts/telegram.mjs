export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatAlertBatchHtml(events) {
  const lines = ['<b>[PromoRadar Ops]</b>'];
  for (const ev of events) {
    const icon =
      ev.eventType === 'resolved'
        ? '✅'
        : ev.severity === 'critical'
          ? '🚨'
          : '⚠️';
    const label = ev.eventType.toUpperCase();
    lines.push(
      `${icon} <b>${escapeHtml(label)}</b> <code>${escapeHtml(ev.ruleKey)}</code> (${escapeHtml(ev.severity)})\n${escapeHtml(ev.summary)}`
    );
  }
  let text = lines.join('\n\n');
  if (text.length > 4096) {
    text = `${text.slice(0, 4080)}\n...truncated`;
  }
  return text;
}

async function postTelegram(token, chatId, text, disableNotification, fetchImpl = fetch) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const body = JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_notification: disableNotification,
  });

  let res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(5000),
  });

  if (res.status === 429) {
    let retryAfter = 2;
    try {
      const json = await res.json();
      retryAfter = Math.min(Number(json?.parameters?.retry_after || 2), 5);
    } catch {
      retryAfter = 2;
    }
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(5000),
    });
  }

  return res;
}

export async function dispatchTelegramAlerts(db, events, { dryRun = false, noAlerts = false, fetchImpl = fetch } = {}) {
  if (!events.length) return { sent: 0, telegramOk: true };

  if (dryRun || noAlerts) {
    const preview = formatAlertBatchHtml(events);
    console.log('[alerts:dry-run]', preview);
    return { sent: 0, telegramOk: true, dryRun: true };
  }

  const token = process.env.OPS_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.OPS_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID || '';

  const insertHistory = db.prepare(`
    INSERT INTO ops_alert_history (
      created_at_utc, rule_key, event_type, severity, message_summary, telegram_ok, error_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const nowIso = new Date().toISOString();

  if (!token || !chatId) {
    console.log('alerts: not_configured');
    for (const ev of events) {
      insertHistory.run(nowIso, ev.ruleKey, ev.eventType, ev.severity, ev.summary, 0, 'NOT_CONFIGURED');
    }
    return { sent: 0, telegramOk: false, errorCode: 'NOT_CONFIGURED' };
  }

  const hasCritical = events.some(
    (ev) => ev.severity === 'critical' && (ev.eventType === 'firing' || ev.eventType === 'escalated')
  );
  const html = formatAlertBatchHtml(events);

  try {
    const res = await postTelegram(token, chatId, html, !hasCritical, fetchImpl);
    if (!res.ok) {
      const errCode = `HTTP_${res.status}`;
      for (const ev of events) {
        insertHistory.run(nowIso, ev.ruleKey, 'send_failed', ev.severity, ev.summary, 0, errCode);
      }
      return { sent: 0, telegramOk: false, errorCode: errCode };
    }
    for (const ev of events) {
      insertHistory.run(nowIso, ev.ruleKey, ev.eventType, ev.severity, ev.summary, 1, null);
    }
    return { sent: events.length, telegramOk: true };
  } catch (err) {
    const errCode = err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
    for (const ev of events) {
      insertHistory.run(nowIso, ev.ruleKey, 'send_failed', ev.severity, ev.summary, 0, errCode);
    }
    return { sent: 0, telegramOk: false, errorCode: errCode };
  }
}

export async function sendTestAlert({ fetchImpl = fetch } = {}) {
  const token = process.env.OPS_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.OPS_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID || '';
  if (!token || !chatId) {
    return { telegram_ok: false, error_code: 'NOT_CONFIGURED' };
  }
  const html = `<b>[PromoRadar Ops]</b> TEST\n✅ Stateful Telegram Alerting Engine is active (${escapeHtml(new Date().toISOString())})`;
  try {
    const res = await postTelegram(token, chatId, html, true, fetchImpl);
    return { telegram_ok: res.ok, error_code: res.ok ? null : `HTTP_${res.status}` };
  } catch (err) {
    return { telegram_ok: false, error_code: err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR' };
  }
}

