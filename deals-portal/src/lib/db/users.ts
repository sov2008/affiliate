import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: Database.Database | null = null;

export function getUsersDb(): Database.Database {
  if (dbInstance) return dbInstance;

  const dbPath = path.resolve(process.cwd(), process.env.USERS_DB_PATH || './data/users.db');
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const db = new Database(dbPath);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  runMigrations(db);
  dbInstance = db;
  return dbInstance;
}

function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      google_id TEXT UNIQUE,
      display_name TEXT,
      avatar_url TEXT,
      theme TEXT DEFAULT 'system',
      digest_freq TEXT DEFAULT 'weekly',
      created_at INTEGER NOT NULL,
      last_login_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_agent TEXT,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      attempts INTEGER DEFAULT 0,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_deals (
      user_id TEXT NOT NULL,
      deal_slug TEXT NOT NULL,
      merchant_slug TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, deal_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS watchlist_stores (
      user_id TEXT NOT NULL,
      merchant_slug TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, merchant_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deal_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      deal_slug TEXT NOT NULL,
      merchant_slug TEXT NOT NULL,
      status TEXT DEFAULT 'clicked',
      updated_at INTEGER NOT NULL,
      UNIQUE (user_id, deal_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS digest_deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      deal_slug TEXT NOT NULL,
      merchant_slug TEXT NOT NULL,
      resend_id TEXT,
      sent_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, deal_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email);
    CREATE INDEX IF NOT EXISTS idx_saved_deals_user ON saved_deals(user_id);
    CREATE INDEX IF NOT EXISTS idx_watchlist_user ON watchlist_stores(user_id);
    CREATE INDEX IF NOT EXISTS idx_history_user ON deal_history(user_id);
    CREATE INDEX IF NOT EXISTS idx_digest_deliveries_user ON digest_deliveries(user_id);
  `);

  const userCols = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>;
  if (!userCols.some((c) => c.name === 'last_digest_sent_at')) {
    db.exec(`ALTER TABLE users ADD COLUMN last_digest_sent_at TEXT;`);
  }
}

