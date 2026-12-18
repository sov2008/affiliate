PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;

CREATE TABLE IF NOT EXISTS ops_collector_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ok', 'partial', 'error', 'not_configured')),
  started_at_utc TEXT NOT NULL,
  finished_at_utc TEXT NOT NULL,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  records_upserted INTEGER NOT NULL DEFAULT 0,
  error_code TEXT,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_ops_collector_runs_source_time
  ON ops_collector_runs(source, finished_at_utc DESC);

CREATE TABLE IF NOT EXISTS ops_cpa_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  network TEXT NOT NULL,
  external_tx_id TEXT NOT NULL,
  advertiser_id TEXT,
  advertiser_name TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'declined')),
  click_ref TEXT,
  event_at_utc TEXT NOT NULL,
  amount_original REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  amount_usd REAL NOT NULL DEFAULT 0,
  commission_original REAL NOT NULL DEFAULT 0,
  commission_usd REAL NOT NULL DEFAULT 0,
  updated_at_utc TEXT NOT NULL,
  UNIQUE(network, external_tx_id)
);

CREATE TABLE IF NOT EXISTS ops_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  network TEXT NOT NULL,
  advertiser_id TEXT NOT NULL,
  advertiser_name TEXT,
  status TEXT NOT NULL CHECK(status IN ('queued', 'applied', 'pending', 'approved', 'rejected', 'paused')),
  applied_at_utc TEXT,
  decision_at_utc TEXT,
  source_method TEXT NOT NULL DEFAULT 'api_sync' CHECK(source_method IN ('auto_applier', 'manual', 'api_sync')),
  rejection_reason TEXT,
  last_checked_at_utc TEXT NOT NULL,
  UNIQUE(network, advertiser_id)
);

CREATE TABLE IF NOT EXISTS ops_traffic_hourly (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hour_bucket_utc TEXT NOT NULL,
  source_channel TEXT NOT NULL CHECK(source_channel IN ('organic', 'direct', 'social', 'referral', 'unknown')),
  store_slug TEXT NOT NULL DEFAULT '',
  network TEXT NOT NULL DEFAULT '',
  raw_clicks INTEGER NOT NULL DEFAULT 0,
  clean_clicks INTEGER NOT NULL DEFAULT 0,
  code_copies INTEGER NOT NULL DEFAULT 0,
  store_follows INTEGER NOT NULL DEFAULT 0,
  unique_sessions INTEGER NOT NULL DEFAULT 0,
  UNIQUE(hour_bucket_utc, source_channel, store_slug, network)
);

CREATE TABLE IF NOT EXISTS ops_catalog_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  captured_at_utc TEXT NOT NULL,
  network TEXT NOT NULL DEFAULT 'all',
  total_stores INTEGER NOT NULL DEFAULT 0,
  stores_with_active_offers INTEGER NOT NULL DEFAULT 0,
  active_offers INTEGER NOT NULL DEFAULT 0,
  expired_offers INTEGER NOT NULL DEFAULT 0,
  fallback_offers INTEGER NOT NULL DEFAULT 0,
  added_24h INTEGER NOT NULL DEFAULT 0,
  removed_24h INTEGER NOT NULL DEFAULT 0,
  broken_links_count INTEGER NOT NULL DEFAULT 0,
  sync_status TEXT NOT NULL DEFAULT 'ok'
);

CREATE TABLE IF NOT EXISTS ops_infra_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  captured_at_utc TEXT NOT NULL,
  pm2_summary_json TEXT NOT NULL DEFAULT '[]',
  disk_used_pct REAL NOT NULL DEFAULT 0,
  mem_used_pct REAL NOT NULL DEFAULT 0,
  sqlite_wal_bytes INTEGER NOT NULL DEFAULT 0,
  indexnow_sent_24h INTEGER NOT NULL DEFAULT 0,
  indexnow_failed_24h INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ops_fx_rates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rate_date TEXT NOT NULL,
  currency TEXT NOT NULL,
  rate_to_usd REAL NOT NULL,
  UNIQUE(rate_date, currency)
);


CREATE TABLE IF NOT EXISTS ops_outbound_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at_utc TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK(event_type IN ('outbound_click', 'code_copy', 'store_follow')),
  store_slug TEXT NOT NULL,
  deal_id TEXT,
  network TEXT NOT NULL DEFAULT 'unknown',
  page_path TEXT NOT NULL,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  user_agent TEXT,
  visitor_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ops_outbound_created
  ON ops_outbound_events(created_at_utc);

CREATE TABLE IF NOT EXISTS ops_alert_state (
  rule_key TEXT PRIMARY KEY,
  state TEXT NOT NULL CHECK(state IN ('ok', 'firing')),
  severity TEXT NOT NULL CHECK(severity IN ('warning', 'critical')),
  fingerprint TEXT,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  first_fired_at_utc TEXT,
  last_notified_at_utc TEXT,
  last_resolved_at_utc TEXT,
  muted_until_utc TEXT,
  last_summary TEXT,
  updated_at_utc TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ops_alert_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at_utc TEXT NOT NULL,
  rule_key TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK(event_type IN ('firing', 'reminder', 'escalated', 'resolved', 'suppressed_cooldown', 'suppressed_muted', 'send_failed')),
  severity TEXT NOT NULL,
  message_summary TEXT NOT NULL,
  telegram_ok INTEGER NOT NULL DEFAULT 0,
  error_code TEXT
);
CREATE INDEX IF NOT EXISTS idx_ops_alert_history_created
  ON ops_alert_history(created_at_utc);
