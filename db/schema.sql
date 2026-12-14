-- Youtube Copyright Checker: the whole schema, idempotent (CREATE TABLE IF NOT EXISTS).
-- migrations/ carries the same statements as ordered steps for wrangler d1 migrations apply.
-- Users and sessions: Google sign-in's own tables. Separate rows per
-- environment — the preview Worker binds ycc-preview, production binds
-- ycc-production, so QA's test rows never reach visitors' data.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
-- Orders: one row per payment event, keyed by the provider's event id so
-- webhook replays never double-count. The tier id is the pricing contract's
-- tier id; the webhook also carries shipsite_project_id for revenue counts.
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  stripe_customer_id TEXT,
  stripe_event_id TEXT UNIQUE,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  period_end TEXT,
  amount_usd REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_plan ON orders(plan);
-- Scan usage counters, the scan history (own rows only), and the contact
-- form's messages. The raw submission (submitted_title) is cleared after
-- the retention window; the result row stays.
CREATE TABLE IF NOT EXISTS usage_counters (
  user_id INTEGER NOT NULL REFERENCES users(id),
  period_start TEXT NOT NULL,
  scans_used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period_start)
);

CREATE TABLE IF NOT EXISTS scan_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  submitted_title TEXT,
  matched INTEGER NOT NULL DEFAULT 0,
  title TEXT,
  artist TEXT,
  album TEXT,
  song_link TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scan_history_user_id ON scan_history(user_id);

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contact_ip_created ON shipsite_contact_messages(ip_hash, created_at);
-- The measurement kit's own record: one row per reported event
-- (page_view, task_start/complete/error, export, paywall_shown, cta_click,
-- price_view). Anonymous counts; the kit strips linking ids outside
-- consented "session" mode, so sid is empty for most visitors.
-- Table name `shipsite_e`: the platform reads its events from this table.
-- (0004 created it as site_events; migration 0006 carried rows over and
-- dropped that name — this idempotent schema reflects the same end state.)
CREATE TABLE IF NOT EXISTS `shipsite_e` (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT '',
  props TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_e_name_time ON `shipsite_e` (name, created_at);
