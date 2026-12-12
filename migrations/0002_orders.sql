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
