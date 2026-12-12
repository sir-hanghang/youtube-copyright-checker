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
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contact_ip_created ON shipsite_contact_messages(ip_hash, created_at);
