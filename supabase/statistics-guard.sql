-- Applied to production as migration "batasi_statistik_dan_izin" (2026-12-30).
-- Statistik: isi harus masuk akal, dan jumlahnya dibatasi per pengirim dan per hari. Kelebihannya dibuang diam-diam.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.event_salt (id boolean primary key default true check (id), salt text not null);
insert into private.event_salt (salt) values (gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
-- pengirim = sidik acak dari alamat internet, dihapus begitu hari berganti; alamat aslinya tidak disimpan
create table if not exists private.event_quota (hari date not null, pengirim text not null, n integer not null default 1, primary key (hari, pengirim));
alter table private.event_salt enable row level security;
alter table private.event_quota enable row level security;
create or replace function private.jaga_event() returns trigger
language plpgsql security definer set search_path to '' as $$
declare h jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  hari_ini date := (now() at time zone 'UTC')::date; ip text; jml integer; total integer;
begin
  new.created_at := now();
  if new.slug is not null and not exists (select 1 from public.projects p where p.slug = new.slug) then return null; end if;
  if new.label is not null and new.label !~ '^[a-z0-9_-]{1,60}$' then return null; end if;
  ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '-');
  delete from private.event_quota q where q.hari < hari_ini;
  insert into private.event_quota as q (hari, pengirim)
    values (hari_ini, encode(sha256(convert_to((select s.salt from private.event_salt s) || hari_ini || ip, 'UTF8')), 'hex'))
    on conflict (hari, pengirim) do update set n = q.n + 1 returning n into jml;
  if jml > 150 then return null; end if;
  insert into private.event_quota as q (hari, pengirim) values (hari_ini, 'semua')
    on conflict (hari, pengirim) do update set n = q.n + 1 returning n into total;
  if total > 5000 then return null; end if;
  return new;
end $$;
revoke all on function private.jaga_event() from public, anon, authenticated;
drop trigger if exists jaga_event on public.events;
create trigger jaga_event before insert on public.events for each row execute function private.jaga_event();
-- izin sisa yang tidak dipakai situs
revoke truncate, trigger, references on public.events, public.projects from anon, authenticated;
