-- Project Forecast — Postgres / Supabase schema
-- Authorization is enforced in the Next.js server. Row level security is
-- defense in depth for the Supabase anon and authenticated roles.
-- The table owner and Supabase service_role bypass RLS. A non-superuser
-- connection used by the app sets `app.role = service` on checkout.

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key,
  handle text not null unique,
  email text,
  alias text,
  role text not null default 'player' check (role in ('player', 'admin')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists questions (
  id uuid primary key,
  slug text not null unique,
  title text not null,
  rule_text text not null,
  category text,
  status text not null check (status in ('DRAFT', 'APPROVED', 'OPEN', 'LOCKED', 'RESOLVED', 'VOID')),
  drop_on date not null,
  open_at timestamptz,
  close_at timestamptz not null,
  resolved_outcome text check (resolved_outcome in ('YES', 'NO')),
  market_pubkey text,
  paused boolean not null default false,
  disputed boolean not null default false,
  is_demo boolean not null default false,
  forecast_count integer not null default 0 check (forecast_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists forecasts (
  id uuid primary key,
  user_id uuid not null references users (id),
  question_id uuid not null references questions (id),
  p double precision not null check (p >= 0.05 and p <= 0.95),
  percent integer not null check (percent between 5 and 95),
  created_at timestamptz not null,
  unique (user_id, question_id)
);

create table if not exists squads (
  id uuid primary key,
  name text not null,
  owner_id uuid not null references users (id),
  is_demo boolean not null default false,
  created_at timestamptz not null
);

create table if not exists memberships (
  id uuid primary key,
  squad_id uuid not null references squads (id),
  user_id uuid not null references users (id),
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null,
  unique (squad_id, user_id)
);

create table if not exists invites (
  id uuid primary key,
  squad_id uuid not null references squads (id),
  token_hash text not null unique,
  created_by uuid not null references users (id),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  use_count integer not null default 0 check (use_count >= 0),
  created_at timestamptz not null
);

create table if not exists receipts (
  id uuid primary key,
  forecast_id uuid not null unique references forecasts (id),
  user_id uuid not null references users (id),
  question_id uuid not null references questions (id),
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  public_alias text,
  show_chain_link boolean not null default false,
  created_at timestamptz not null
);

create table if not exists resolutions (
  id uuid primary key,
  question_id uuid not null unique references questions (id),
  outcome text not null check (outcome in ('YES', 'NO')),
  evidence_url text not null,
  approved_by uuid references users (id),
  notes text,
  created_at timestamptz not null
);

create table if not exists scores (
  id uuid primary key,
  forecast_id uuid not null unique references forecasts (id),
  question_id uuid not null references questions (id),
  user_id uuid not null references users (id),
  points double precision not null,
  brier double precision not null,
  week_start date not null,
  is_demo boolean not null default false,
  created_at timestamptz not null
);

create table if not exists chain_tx (
  id uuid primary key,
  signature text not null unique,
  cluster text not null,
  program_id text not null,
  market text not null,
  signer text not null,
  instruction text not null,
  status text not null,
  slot bigint,
  user_id uuid references users (id),
  question_id uuid references questions (id),
  created_at timestamptz not null
);

create table if not exists events (
  id uuid primary key,
  name text not null,
  user_id uuid references users (id),
  question_id uuid references questions (id),
  source text not null check (source in ('demo', 'live')),
  payload text not null default '{}',
  created_at timestamptz not null
);

create table if not exists audit_logs (
  id uuid primary key,
  actor_id uuid references users (id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  detail text not null default '{}',
  created_at timestamptz not null
);

create index if not exists forecasts_question_idx on forecasts (question_id);
create index if not exists scores_user_week_idx on scores (user_id, week_start);
create index if not exists scores_question_idx on scores (question_id);
create index if not exists questions_drop_idx on questions (drop_on, status);
create index if not exists events_source_idx on events (source, created_at);
create index if not exists audit_entity_idx on audit_logs (entity_type, entity_id);
create index if not exists chain_tx_question_idx on chain_tx (question_id, user_id);
create index if not exists memberships_user_idx on memberships (user_id);

alter table users enable row level security;
alter table questions enable row level security;
alter table forecasts enable row level security;
alter table squads enable row level security;
alter table memberships enable row level security;
alter table invites enable row level security;
alter table receipts enable row level security;
alter table resolutions enable row level security;
alter table scores enable row level security;
alter table chain_tx enable row level security;
alter table events enable row level security;
alter table audit_logs enable row level security;

alter table users force row level security;
alter table questions force row level security;
alter table forecasts force row level security;
alter table squads force row level security;
alter table memberships force row level security;
alter table invites force row level security;
alter table receipts force row level security;
alter table resolutions force row level security;
alter table scores force row level security;
alter table chain_tx force row level security;
alter table events force row level security;
alter table audit_logs force row level security;

-- Public read: published questions, and receipts the author marked public.
drop policy if exists questions_public_read on questions;
create policy questions_public_read on questions
  for select using (status in ('OPEN', 'LOCKED', 'RESOLVED', 'VOID'));

drop policy if exists receipts_public_read on receipts;
create policy receipts_public_read on receipts
  for select using (visibility = 'public');

-- Owners can read their own rows when the connection sets app.user_id.
drop policy if exists users_self_read on users;
create policy users_self_read on users
  for select using (id::text = current_setting('app.user_id', true));

drop policy if exists forecasts_self_read on forecasts;
create policy forecasts_self_read on forecasts
  for select using (user_id::text = current_setting('app.user_id', true));

drop policy if exists receipts_self_read on receipts;
create policy receipts_self_read on receipts
  for select using (user_id::text = current_setting('app.user_id', true));

-- App server (non-superuser) sets app.role = service per checkout.
drop policy if exists users_service_all on users;
create policy users_service_all on users
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists questions_service_all on questions;
create policy questions_service_all on questions
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists forecasts_service_all on forecasts;
create policy forecasts_service_all on forecasts
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists squads_service_all on squads;
create policy squads_service_all on squads
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists memberships_service_all on memberships;
create policy memberships_service_all on memberships
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists invites_service_all on invites;
create policy invites_service_all on invites
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists receipts_service_all on receipts;
create policy receipts_service_all on receipts
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists resolutions_service_all on resolutions;
create policy resolutions_service_all on resolutions
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists scores_service_all on scores;
create policy scores_service_all on scores
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists chain_tx_service_all on chain_tx;
create policy chain_tx_service_all on chain_tx
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists events_service_all on events;
create policy events_service_all on events
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

drop policy if exists audit_service_all on audit_logs;
create policy audit_service_all on audit_logs
  for all using (current_setting('app.role', true) = 'service')
  with check (current_setting('app.role', true) = 'service');

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    grant usage on schema public to anon, authenticated;
    grant select on questions, receipts to anon, authenticated;
  end if;
end $$;
