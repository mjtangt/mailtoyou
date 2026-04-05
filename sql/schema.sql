CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS domains (
  id SERIAL PRIMARY KEY,
  domain TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mailboxes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  view_token TEXT NOT NULL UNIQUE,
  local_part TEXT NOT NULL,
  domain TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  client_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  CHECK (expires_at > created_at)
);

COMMENT ON COLUMN mailboxes.view_token IS 'Secret token required to read mailbox messages. Separate from mailbox token to prevent unauthorized access.';
COMMENT ON COLUMN mailboxes.client_key IS 'Client fingerprint (IP + UA + headers) for rate limiting and abuse prevention';

CREATE UNIQUE INDEX IF NOT EXISTS mailboxes_address_idx
  ON mailboxes (local_part, domain);

CREATE INDEX IF NOT EXISTS mailboxes_expires_idx
  ON mailboxes (expires_at);

CREATE INDEX IF NOT EXISTS mailboxes_view_token_idx
  ON mailboxes (view_token);

CREATE INDEX IF NOT EXISTS mailboxes_client_key_idx
  ON mailboxes (client_key, created_at);

CREATE TABLE IF NOT EXISTS emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mailbox_id UUID NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
  from_addr TEXT NOT NULL,
  subject TEXT,
  text_body TEXT,
  html_body TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  CHECK (expires_at > received_at)
);

CREATE INDEX IF NOT EXISTS emails_mailbox_idx
  ON emails (mailbox_id, received_at DESC);

CREATE INDEX IF NOT EXISTS emails_expires_idx
  ON emails (expires_at);

