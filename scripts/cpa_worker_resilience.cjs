const fs = require('fs');
const path = require('path');

const BACKOFF_FILE = path.resolve(__dirname, '../artifacts_admitad/cpa_worker_backoff.json');

const ERROR_TYPES = {
  REAUTH_REQUIRED: 'REAUTH_REQUIRED',
  INSUFFICIENT_OAUTH_SCOPE: 'INSUFFICIENT_OAUTH_SCOPE',
  SELECTOR_CHANGED: 'SELECTOR_CHANGED',
  NETWORK_TRANSIENT: 'NETWORK_TRANSIENT',
  UNKNOWN: 'UNKNOWN'
};

function classifyCpaError(errOrMsg) {
  const msg = String(errOrMsg?.message || errOrMsg || '').toLowerCase();
  if (msg.includes('reauth') || msg.includes('login') || msg.includes('session') || msg.includes('401')) {
    return ERROR_TYPES.REAUTH_REQUIRED;
  }
  if (msg.includes('insufficient_scope') || msg.includes('manage_advcampaigns') || msg.includes('403')) {
    return ERROR_TYPES.INSUFFICIENT_OAUTH_SCOPE;
  }
  if (msg.includes('selector') || msg.includes('not visible') || msg.includes('no join button') || msg.includes('waiting for locator')) {
    return ERROR_TYPES.SELECTOR_CHANGED;
  }
  if (msg.includes('timeout') || msg.includes('econnreset') || msg.includes('etimedout') || msg.includes('502') || msg.includes('503')) {
    return ERROR_TYPES.NETWORK_TRANSIENT;
  }
  return ERROR_TYPES.UNKNOWN;
}

function getActionHint(errorType, network) {
  switch (errorType) {
    case ERROR_TYPES.REAUTH_REQUIRED:
      return `Обновите сессию ${network} (например, cj_login_headed.cjs / auth_state.json).`;
    case ERROR_TYPES.INSUFFICIENT_OAUTH_SCOPE:
      return `Перевыпустите OAuth-токен ${network} со скоупом manage_advcampaigns.`;
    case ERROR_TYPES.SELECTOR_CHANGED:
      return `Проверьте UI-селекторы ${network} в scripts/cpa_ui_selectors.json.`;
    case ERROR_TYPES.NETWORK_TRANSIENT:
      return `Временная сетевая ошибка ${network}; повтор после backoff-паузы.`;
    default:
      return `Проверьте логи воркера ${network}.`;
  }
}

function shouldSkipDueToBackoff(workerKey) {
  try {
    if (!fs.existsSync(BACKOFF_FILE)) return false;
    const data = JSON.parse(fs.readFileSync(BACKOFF_FILE, 'utf8'));
    const entry = data[workerKey];
    if (!entry || !entry.nextAllowedAt) return false;
    return Date.now() < entry.nextAllowedAt;
  } catch {
    return false;
  }
}

function recordWorkerFailure(workerKey, errorType) {
  let data = {};
  try {
    if (fs.existsSync(BACKOFF_FILE)) {
      data = JSON.parse(fs.readFileSync(BACKOFF_FILE, 'utf8'));
    }
  } catch {}
  const prevCount = data[workerKey]?.failCount || 0;
  const failCount = prevCount + 1;
  // Exponential backoff: 15m, 30m, 60m, max 4h
  const delayMs = Math.min(4 * 60 * 60 * 1000, 15 * 60 * 1000 * Math.pow(2, Math.min(failCount - 1, 4)));
  data[workerKey] = {
    failCount,
    errorType,
    lastFailureAt: new Date().toISOString(),
    nextAllowedAt: Date.now() + delayMs
  };
  fs.mkdirSync(path.dirname(BACKOFF_FILE), { recursive: true });
  fs.writeFileSync(BACKOFF_FILE, JSON.stringify(data, null, 2), 'utf8');
  return delayMs;
}

function resetWorkerBackoff(workerKey) {
  try {
    if (!fs.existsSync(BACKOFF_FILE)) return;
    const data = JSON.parse(fs.readFileSync(BACKOFF_FILE, 'utf8'));
    if (data[workerKey]) {
      delete data[workerKey];
      fs.writeFileSync(BACKOFF_FILE, JSON.stringify(data, null, 2), 'utf8');
    }
  } catch {}
}

async function notifyTelegramCpaIssue(network, errorType, details) {
  const token = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID || process.env.ADMIN_CHAT_ID || '808343978';
  if (!token || !chatId) return false;
  const hint = getActionHint(errorType, network);
  const text = `⚠️ <b>CPA Worker Alert (${network})</b>\nТип: <code>${errorType}</code>\nДействие: ${hint}\nДетали: ${String(details || '').slice(0, 300)}`;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
    });
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  ERROR_TYPES,
  classifyCpaError,
  getActionHint,
  shouldSkipDueToBackoff,
  recordWorkerFailure,
  resetWorkerBackoff,
  notifyTelegramCpaIssue
};

