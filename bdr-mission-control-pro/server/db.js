const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'mission.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);

    // Enable WAL mode for safe concurrent reads and crash resilience
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    db.pragma('foreign_keys = ON');
    db.pragma('cache_size = -16000'); // 16MB cache

    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS aes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL UNIQUE,
      avatar_initials TEXT,
      color_accent TEXT DEFAULT '#00ff88',
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      ae_id         INTEGER NOT NULL REFERENCES aes(id) ON DELETE CASCADE,
      name          TEXT NOT NULL,
      macro_goal    TEXT,
      priority      TEXT CHECK(priority IN ('HIGH','MEDIUM','LOW')) DEFAULT 'MEDIUM',
      status        TEXT CHECK(status IN ('ACTIVE','NURTURE','STALLED','CLOSED_WON','CLOSED_LOST')) DEFAULT 'ACTIVE',
      next_step     TEXT,
      next_step_date TEXT,
      notes         TEXT,
      created_at    TEXT DEFAULT (datetime('now')),
      updated_at    TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS stakeholders (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id      INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      name            TEXT NOT NULL,
      title           TEXT,
      hierarchy_level INTEGER DEFAULT 3,
      status          TEXT CHECK(status IN ('CHAMPION','NEUTRAL','BLOCKER','UNKNOWN')) DEFAULT 'UNKNOWN',
      email           TEXT,
      linkedin_url    TEXT,
      notes           TEXT,
      created_at      TEXT DEFAULT (datetime('now')),
      updated_at      TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_accounts_ae_id ON accounts(ae_id);
    CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(status);
    CREATE INDEX IF NOT EXISTS idx_accounts_next_step_date ON accounts(next_step_date);
    CREATE INDEX IF NOT EXISTS idx_stakeholders_account_id ON stakeholders(account_id);
    CREATE INDEX IF NOT EXISTS idx_stakeholders_level ON stakeholders(hierarchy_level);
  `);
}

// Wrap operations in WAL-safe transactions
function withTransaction(fn) {
  const run = db.transaction(fn);
  return run;
}

module.exports = { getDb, withTransaction };
