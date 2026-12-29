create table seasons (
  id text primary key,
  name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'active',
  winner_firm_id text,
  created_at timestamptz not null default now()
);

create table firms (
  id text primary key,
  season_id text references seasons (id),
  account_id text,
  name text not null,
  is_bot boolean not null default false,
  bot_type text,
  session_token text unique,
  source text,
  capital bigint not null,
  junior_analyst integer not null default 0,
  senior_analyst integer not null default 0,
  junior_trader integer not null default 0,
  risk_manager integer not null default 0,
  morale real not null,
  turns integer not null,
  active_package text,
  black_box_stake bigint not null default 0,
  updated_at timestamptz not null,
  shield_until timestamptz,
  bot_next_raid_at timestamptz,
  created_at timestamptz not null default now()
);

create index firms_is_bot_idx on firms (is_bot);
create index firms_season_idx on firms (season_id);

create table tombstones (
  id bigserial primary key,
  account_id text not null,
  tombstone_id text not null,
  season_id text not null references seasons (id),
  metadata jsonb not null default '{}',
  awarded_at timestamptz not null default now(),
  unique (account_id, tombstone_id, season_id)
);

create index tombstones_account_idx on tombstones (account_id);

create table tournaments (
  id text primary key,
  season_id text not null references seasons (id),
  name text not null,
  market_event text not null default 'neutral',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table tournament_entries (
  tournament_id text not null references tournaments (id),
  firm_id text not null references firms (id),
  track_id text not null,
  desk_count integer not null,
  package_id text,
  final_score integer,
  rank integer,
  prize_capital bigint not null default 0,
  created_at timestamptz not null default now(),
  primary key (tournament_id, firm_id)
);

create table raid_cooldowns (
  attacker_id text not null references firms (id),
  defender_id text not null references firms (id),
  raided_at timestamptz not null,
  primary key (attacker_id, defender_id)
);

create table raids (
  id bigserial primary key,
  attacker_id text not null references firms (id),
  defender_id text not null references firms (id),
  won boolean not null,
  attack_power real not null,
  defence_power real not null,
  loot bigint not null,
  attacker_traders_lost integer not null,
  defender_traders_lost integer not null,
  created_at timestamptz not null default now()
);

create index raids_defender_idx on raids (defender_id, created_at);
create index raids_attacker_idx on raids (attacker_id, created_at);

create table events (
  id bigserial primary key,
  firm_id text not null references firms (id),
  name text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index events_firm_idx on events (firm_id, created_at);
create index events_name_idx on events (name, created_at);
