-- BDR Mission Control Pro — Supabase Schema
-- Run this in the Supabase SQL Editor before first deploy.

CREATE TABLE IF NOT EXISTS aes (
  id              SERIAL PRIMARY KEY,
  name            TEXT NOT NULL UNIQUE,
  avatar_initials TEXT,
  color_accent    TEXT DEFAULT '#00ff88',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts (
  id             SERIAL PRIMARY KEY,
  ae_id          INTEGER NOT NULL REFERENCES aes(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  macro_goal     TEXT,
  priority       TEXT CHECK(priority IN ('HIGH','MEDIUM','LOW')) DEFAULT 'MEDIUM',
  status         TEXT CHECK(status IN ('ACTIVE','NURTURE','STALLED','CLOSED_WON','CLOSED_LOST')) DEFAULT 'ACTIVE',
  next_step      TEXT,
  next_step_date DATE,
  notes          TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stakeholders (
  id              SERIAL PRIMARY KEY,
  account_id      INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  title           TEXT,
  hierarchy_level INTEGER DEFAULT 3,
  status          TEXT CHECK(status IN ('CHAMPION','NEUTRAL','BLOCKER','UNKNOWN')) DEFAULT 'UNKNOWN',
  email           TEXT,
  linkedin_url    TEXT,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_accounts_ae_id        ON accounts(ae_id);
CREATE INDEX IF NOT EXISTS idx_accounts_status       ON accounts(status);
CREATE INDEX IF NOT EXISTS idx_accounts_next_step    ON accounts(next_step_date);
CREATE INDEX IF NOT EXISTS idx_stakeholders_acct     ON stakeholders(account_id);
CREATE INDEX IF NOT EXISTS idx_stakeholders_level    ON stakeholders(hierarchy_level);

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS accounts_updated_at    ON accounts;
DROP TRIGGER IF EXISTS stakeholders_updated_at ON stakeholders;

CREATE TRIGGER accounts_updated_at
  BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER stakeholders_updated_at
  BEFORE UPDATE ON stakeholders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
