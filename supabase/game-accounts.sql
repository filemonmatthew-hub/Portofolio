-- Google accounts and leaderboards shared by all games.
-- A game never sees the Google session: it keeps a random token, and only its SHA-256 is stored here.
create table public.arcade_players (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (name ~ '^[A-Za-z0-9][A-Za-z0-9 _.-]{1,12}[A-Za-z0-9]$'),
  name_key text generated always as (lower(regexp_replace(name, '[ _.-]', '', 'g'))) stored unique,
  banned boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.arcade_devices (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  player uuid not null references public.arcade_players (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_submit timestamptz
);
create index arcade_devices_player on public.arcade_devices (player, created_at);
create table public.arcade_best (
  player uuid not null references public.arcade_players (id) on delete cascade,
  game text not null,
  score integer not null,
  achieved_at timestamptz not null default now(),
  primary key (player, game)
);
create index arcade_best_rank on public.arcade_best (game, score desc, achieved_at);
alter table public.arcade_players enable row level security;
alter table public.arcade_devices enable row level security;
alter table public.arcade_best enable row level security;
revoke all on public.arcade_players, public.arcade_devices, public.arcade_best from anon, authenticated;

create function public.arcade_score_ok(p_game text, p_score integer) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(case p_game
    when 'last-sorter' then p_score between 10 and 7200
    when 'kang-parkir' then p_score between 1 and 5000
    when 'warung-madura' then p_score between 1000 and 100000000
    when 'awas-ketipu' then p_score between 1 and 10000000
    when 'penjaga-kos' then p_score between 5 and 14400
    when 'bengkel-kenangan' then p_score between 1 and 200000
    else false end, false)
$$;

create function public.arcade_player_of(p_token text) returns uuid
language sql stable security definer set search_path = '' as $$
  select d.player from public.arcade_devices d
  where d.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
$$;

-- Called by the games -------------------------------------------------------
create function public.arcade_me(p_token text) returns table (name text, banned boolean)
language sql stable security definer set search_path = '' as $$
  select p.name, p.banned from public.arcade_players p where p.id = public.arcade_player_of(p_token)
$$;

create function public.arcade_board(p_game text, p_token text default '')
returns table (pos bigint, name text, score integer, me boolean)
language sql stable security definer set search_path = '' as $$
  with who as (select public.arcade_player_of(p_token) as id), ranked as (
    select row_number() over (order by b.score desc, b.achieved_at, b.player) as pos, p.name, b.score,
           coalesce(b.player = (select id from who), false) as me
    from public.arcade_best b join public.arcade_players p on p.id = b.player
    where b.game = p_game and not p.banned
  )
  select r.pos, r.name, r.score, r.me from ranked r where r.pos <= 20 or r.me order by r.pos
$$;

create function public.arcade_submit(p_token text, p_game text, p_score integer)
returns table (pos bigint, best integer)
language plpgsql security definer set search_path = '' as $$
declare v_player uuid; v_banned boolean; v_hash text := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
begin
  if not public.arcade_score_ok(p_game, p_score) then raise exception 'bad_score'; end if;
  select d.player, p.banned into v_player, v_banned
    from public.arcade_devices d join public.arcade_players p on p.id = d.player where d.token_hash = v_hash;
  if v_player is null then raise exception 'not_linked'; end if;
  if v_banned then raise exception 'banned'; end if;
  update public.arcade_devices d set last_submit = now()
    where d.token_hash = v_hash and (d.last_submit is null or d.last_submit < now() - interval '2 seconds');
  if not found then raise exception 'too_fast'; end if;
  insert into public.arcade_best as b (player, game, score) values (v_player, p_game, p_score)
    on conflict (player, game) do update set score = excluded.score, achieved_at = now() where excluded.score > b.score;
  return query select t.pos, t.score from public.arcade_board(p_game, p_token) t where t.me;
end $$;

create function public.arcade_unlink(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.arcade_devices d where d.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
$$;

-- Called by the /masuk page with a Google session ----------------------------
create function public.arcade_uid() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := auth.uid();
begin
  if v is null or not exists (select 1 from auth.identities i where i.user_id = v and i.provider = 'google') then
    raise exception 'google_only';
  end if;
  return v;
end $$;

create function public.arcade_profile() returns table (name text, banned boolean, devices bigint)
language sql stable security definer set search_path = '' as $$
  select p.name, p.banned, (select count(*) from public.arcade_devices d where d.player = p.id)
  from public.arcade_players p where p.id = public.arcade_uid()
$$;

create function public.arcade_register(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare v uuid := public.arcade_uid(); n text := regexp_replace(btrim(p_name), ' +', ' ', 'g'); k text;
begin
  if exists (select 1 from public.arcade_players p where p.id = v) then raise exception 'name_locked'; end if;
  if n is null or n !~ '^[A-Za-z0-9][A-Za-z0-9 _.-]{1,12}[A-Za-z0-9]$' then raise exception 'name_invalid'; end if;
  k := translate(lower(regexp_replace(n, '[ _.-]', '', 'g')), '013457', 'oieast');
  if k ~ '(kontol|memek|ngentot|ngewe|pepek|jembut|bangsat|bajingan|anjing|perek|lonte|pelacur|fuck|nigg|cunt|bitch|porn|hitler|nazi)'
     or k in ('admin', 'administrator', 'moderator', 'google', 'claude') then raise exception 'name_blocked'; end if;
  begin
    insert into public.arcade_players (id, name) values (v, n);
  exception when unique_violation then raise exception 'name_taken';
  end;
  return n;
end $$;

create function public.arcade_link(p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := public.arcade_uid(); v_banned boolean;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception 'bad_key'; end if;
  select p.banned into v_banned from public.arcade_players p where p.id = v;
  if v_banned is null then raise exception 'no_player'; end if;
  if v_banned then raise exception 'banned'; end if;
  insert into public.arcade_devices (token_hash, player) values (p_key, v) on conflict (token_hash) do nothing;
  if not exists (select 1 from public.arcade_devices d where d.token_hash = p_key and d.player = v) then raise exception 'key_used'; end if;
  delete from public.arcade_devices d where d.player = v and d.token_hash in (
    select x.token_hash from public.arcade_devices x where x.player = v order by x.created_at desc, x.token_hash offset 30);
end $$;

-- Deletes the player, scores and devices. The login itself goes too, unless it is also used elsewhere (the site admin).
create function public.arcade_delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := public.arcade_uid();
begin
  if exists (select 1 from public.arcade_players p where p.id = v and p.banned) then raise exception 'banned'; end if;
  delete from public.arcade_players p where p.id = v;
  if not exists (select 1 from auth.identities i where i.user_id = v and i.provider <> 'google') then
    delete from auth.users u where u.id = v;
  end if;
end $$;

revoke execute on function public.arcade_score_ok(text, integer), public.arcade_player_of(text), public.arcade_uid(),
  public.arcade_me(text), public.arcade_board(text, text), public.arcade_submit(text, text, integer), public.arcade_unlink(text),
  public.arcade_profile(), public.arcade_register(text), public.arcade_link(text), public.arcade_delete_me()
  from public, anon, authenticated;
grant execute on function public.arcade_me(text), public.arcade_board(text, text), public.arcade_submit(text, text, integer),
  public.arcade_unlink(text) to anon, authenticated;
grant execute on function public.arcade_profile(), public.arcade_register(text), public.arcade_link(text), public.arcade_delete_me() to authenticated;
