-- The measurement kit's own record: one row per reported event
-- (page_view, task_start/complete/error, export, paywall_shown, cta_click,
-- price_view). Anonymous counts; the kit strips linking ids outside
-- consented "session" mode, so sid is empty for most visitors.
CREATE TABLE IF NOT EXISTS site_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT '',
  props TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_site_events_name_time ON site_events (name, created_at);
