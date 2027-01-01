-- No learner rows are touched during deployment. Retire the old sync key only on redemption.
CREATE TABLE career_resets (
  token_hash TEXT PRIMARY KEY,
  address_hash TEXT NOT NULL REFERENCES career_accounts(address_hash),
  issued_at INTEGER NOT NULL,
  used_at INTEGER
);
CREATE INDEX career_resets_address ON career_resets(address_hash, issued_at);

-- A retired key must never silently create an empty second learner.
CREATE TABLE retired_sync_keys (
  key_hash TEXT PRIMARY KEY
);
