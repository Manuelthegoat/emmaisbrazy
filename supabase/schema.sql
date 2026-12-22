-- Run this in Supabase → SQL Editor.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;
grant insert on public.messages to anon;

-- Visitors can only INSERT. Nobody can read through the public key;
-- read your messages in the Supabase dashboard (Table Editor).
drop policy if exists "anyone can send a message" on public.messages;
create policy "anyone can send a message"
  on public.messages for insert
  to anon
  with check (true);

-- ── Stacked leaderboard ────────────────────────────────────
-- One row per player. Each browser holds a private player_key; the public can
-- read names and scores but never the key, and can only write through
-- stack_save(), which keeps a player's best score (all time and today).

-- Replaces the first version (one row per game). It never accepted a score,
-- because the anon role had no grant on it, so it is empty.
drop table if exists public.stack_scores;

create table if not exists public.stack_players (
  id bigint generated always as identity primary key,
  player_key uuid not null unique,
  name text not null check (char_length(name) between 1 and 16),
  best int not null default 0 check (best between 0 and 999),
  best_at timestamptz not null default now(),
  day date not null default (now() at time zone 'utc')::date,
  day_best int not null default 0 check (day_best between 0 and 999),
  created_at timestamptz not null default now()
);

-- Names are unique, ignoring case, so nobody can pose as someone else.
create unique index if not exists stack_players_name_key on public.stack_players (lower(name));
create index if not exists stack_players_best_idx on public.stack_players (best desc, best_at);
create index if not exists stack_players_day_idx on public.stack_players (day, day_best desc);

alter table public.stack_players enable row level security;

-- Read only, and only these columns: player_key stays private.
revoke all on public.stack_players from anon, authenticated;
grant select (id, name, best, best_at, day, day_best) on public.stack_players to anon, authenticated;

drop policy if exists "anyone can read the board" on public.stack_players;
create policy "anyone can read the board"
  on public.stack_players for select
  to anon, authenticated
  using (true);

-- Join (key + name + score), rename (key + name, score 0) or record a game
-- (key + score). A new game only ever raises a player's best.
create or replace function public.stack_save(p_key uuid, p_name text default null, p_score int default 0)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := nullif(btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g')), '');
  v_score int := coalesce(p_score, 0);
  v_today date := (now() at time zone 'utc')::date;
  r public.stack_players;
begin
  if p_key is null then raise exception 'player key required'; end if;
  if v_score < 0 or v_score > 999 then raise exception 'invalid score'; end if;
  if v_name is not null and char_length(v_name) > 16 then raise exception 'invalid name'; end if;

  update public.stack_players set
    name     = coalesce(v_name, name),
    best_at  = case when v_score > best then now() else best_at end,
    best     = greatest(best, v_score),
    day_best = case when day = v_today then greatest(day_best, v_score) else v_score end,
    day      = v_today
  where player_key = p_key
  returning * into r;

  if not found then
    if v_name is null then raise exception 'name required'; end if;
    insert into public.stack_players (player_key, name, best, day_best)
    values (p_key, v_name, v_score, v_score)
    returning * into r;
  end if;

  return json_build_object(
    'id', r.id,
    'name', r.name,
    'best', r.best,
    'rank', (select count(*) + 1 from public.stack_players where best > r.best)
  );
end;
$$;

revoke all on function public.stack_save(uuid, text, int) from public;
grant execute on function public.stack_save(uuid, text, int) to anon, authenticated;
