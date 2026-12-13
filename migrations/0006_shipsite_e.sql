-- The measurement kit's record: the platform reads table `shipsite_e` in the
-- D1 bound as DB, so the kit's events (page_view, task_start/complete/error,
-- export, paywall_shown, cta_click, price_view) land there. 0004 created them
-- as site_events, the build's own name; carry any rows over and drop it.
CREATE TABLE IF NOT EXISTS `shipsite_e` (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT '',
  props TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_e_name_time ON `shipsite_e` (name, created_at);
INSERT OR IGNORE INTO `shipsite_e` (id, name, path, sid, props, created_at)
  SELECT id, name, path, sid, props, created_at FROM site_events;
DROP TABLE IF EXISTS site_events;
