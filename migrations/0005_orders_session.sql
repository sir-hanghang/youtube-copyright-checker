-- The provider's checkout session id alongside the webhook event id, so
-- /api/pay/plan?session_id=… can answer what became of a purchase
-- (owner-accounts.md) without a provider round trip.
ALTER TABLE orders ADD COLUMN checkout_session_id TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_session ON orders(checkout_session_id);
