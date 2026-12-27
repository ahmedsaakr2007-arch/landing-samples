-- Ladies Shop dashboard: failed sign-in counters.
-- Keyed by account + IP together so one wifi cannot lock the shop out and one
-- account cannot be locked out from everywhere.
CREATE TABLE IF NOT EXISTS auth_attempts (
  key          TEXT PRIMARY KEY,
  fails        INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  last_fail    INTEGER NOT NULL DEFAULT 0
);
-- Second counter, per IP only: adds delay to a spraying address, never locks the account.
CREATE TABLE IF NOT EXISTS ip_attempts (
  ip        TEXT PRIMARY KEY,
  fails     INTEGER NOT NULL DEFAULT 0,
  last_fail INTEGER NOT NULL DEFAULT 0
);
