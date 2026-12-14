-- The contact inbox record: one row per form submission, in the shape the
-- platform's probe reads (id "msg_" + 16 hex, path, payload JSON with name,
-- email and message, created_at). The earlier flat table (integer id, email
-- and message columns) is carried over: each legacy row becomes a payload
-- row with an empty name, so the owner's inbox history survives the change.
ALTER TABLE shipsite_contact_messages RENAME TO shipsite_contact_messages_legacy;
CREATE TABLE shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO shipsite_contact_messages (id, path, payload, ip_hash, created_at)
SELECT 'msg_' || lower(hex(randomblob(8))), '/contact/',
       json_object('name', '', 'email', email, 'message', message),
       ip_hash, created_at
FROM shipsite_contact_messages_legacy;
DROP TABLE shipsite_contact_messages_legacy;
CREATE INDEX IF NOT EXISTS idx_contact_ip_created ON shipsite_contact_messages(ip_hash, created_at);
