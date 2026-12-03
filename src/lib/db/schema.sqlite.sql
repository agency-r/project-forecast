-- SQLite mirror of supabase/migrations/0001_init.sql.
-- Booleans are integers. JSON documents are text. Timestamps are ISO-8601 UTC.

pragma foreign_keys = on;

create table if not exists users (
  id text primary key,
  handle text not null unique,
  email text,
  alias text,
  role text not null default 'player' check (role in ('player', 'admin')),
  is_demo integer not null default 0,
  created_at text not null
);

create table if not exists questions (
  id text primary key,
  slug text not null unique,
  title text not null,
  rule_text text not null,
  category text,
  status text not null check (status in ('DRAFT', 'APPROVED', 'OPEN', 'LOCKED', 'RESOLVED', 'VOID')),
  drop_on text not null,
  open_at text,
  close_at text not null,
  resolved_outcome text check (resolved_outcome in ('YES', 'NO')),
  market_pubkey text,
  paused integer not null default 0,
  disputed integer not null default 0,
  is_demo integer not null default 0,
  forecast_count integer not null default 0 check (forecast_count >= 0),
  created_at text not null,
  updated_at text not null
);

create table if not exists forecasts (
  id text primary key,
  user_id text not null references users (id),
  question_id text not null references questions (id),
  p real not null check (p >= 0.05 and p <= 0.95),
  percent integer not null check (percent between 5 and 95),
  created_at text not null,
  unique (user_id, question_id)
);

create table if not exists squads (
  id text primary key,
  name text not null,
  owner_id text not null references users (id),
  is_demo integer not null default 0,
  created_at text not null
);

create table if not exists memberships (
  id text primary key,
  squad_id text not null references squads (id),
  user_id text not null references users (id),
  role text not null check (role in ('owner', 'member')),
  created_at text not null,
  unique (squad_id, user_id)
);

create table if not exists invites (
  id text primary key,
  squad_id text not null references squads (id),
  token_hash text not null unique,
  created_by text not null references users (id),
  expires_at text not null,
  revoked_at text,
  use_count integer not null default 0 check (use_count >= 0),
  created_at text not null
);

create table if not exists receipts (
  id text primary key,
  forecast_id text not null unique references forecasts (id),
  user_id text not null references users (id),
  question_id text not null references questions (id),
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  public_alias text,
  show_chain_link integer not null default 0,
  created_at text not null
);

create table if not exists resolutions (
  id text primary key,
  question_id text not null unique references questions (id),
  outcome text not null check (outcome in ('YES', 'NO')),
  evidence_url text not null,
  approved_by text references users (id),
  notes text,
  created_at text not null
);

create table if not exists scores (
  id text primary key,
  forecast_id text not null unique references forecasts (id),
  question_id text not null references questions (id),
  user_id text not null references users (id),
  points real not null,
  brier real not null,
  week_start text not null,
  is_demo integer not null default 0,
  created_at text not null
);

create table if not exists chain_tx (
  id text primary key,
  signature text not null unique,
  cluster text not null,
  program_id text not null,
  market text not null,
  signer text not null,
  instruction text not null,
  status text not null,
  slot integer,
  user_id text references users (id),
  question_id text references questions (id),
  created_at text not null
);

create table if not exists events (
  id text primary key,
  name text not null,
  user_id text references users (id),
  question_id text references questions (id),
  source text not null check (source in ('demo', 'live')),
  payload text not null default '{}',
  created_at text not null
);

create table if not exists audit_logs (
  id text primary key,
  actor_id text references users (id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  detail text not null default '{}',
  created_at text not null
);

create index if not exists forecasts_question_idx on forecasts (question_id);
create index if not exists scores_user_week_idx on scores (user_id, week_start);
create index if not exists scores_question_idx on scores (question_id);
create index if not exists questions_drop_idx on questions (drop_on, status);
create index if not exists events_source_idx on events (source, created_at);
create index if not exists audit_entity_idx on audit_logs (entity_type, entity_id);
create index if not exists chain_tx_question_idx on chain_tx (question_id, user_id);
create index if not exists memberships_user_idx on memberships (user_id);
