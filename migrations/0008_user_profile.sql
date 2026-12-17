-- The Google profile the header shows after sign-in: the display name and
-- the avatar picture from userinfo. Nullable — rows created before this
-- migration fall back to the email's local part in the header.
ALTER TABLE users ADD COLUMN display_name TEXT;
ALTER TABLE users ADD COLUMN picture_url TEXT;
