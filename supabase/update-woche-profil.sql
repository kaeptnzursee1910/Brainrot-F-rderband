-- Einmal im SQL Editor ausführen: Wochen-Bestenliste, Profile, Rebirth-Schutz
-- Wochenwertung und Profil (Lieblings-Brainrot, Basis zum Besuchen)
alter table public.leaderboard add column if not exists week_start date;
alter table public.leaderboard add column if not exists week_earned double precision not null default 0;
alter table public.leaderboard add column if not exists fav text;
alter table public.leaderboard add column if not exists base jsonb;
alter table public.leaderboard drop constraint if exists leaderboard_profile_ok;
alter table public.leaderboard add constraint leaderboard_profile_ok check (
  (fav is null or fav ~ '^[a-z]{2,24}$')
  and (base is null or (jsonb_typeof(base) = 'array' and pg_column_size(base) < 4000)));
create index if not exists leaderboard_week_idx on public.leaderboard (week_start, week_earned desc);

-- Bestenliste absichern: keine unpassenden Namen, keine unrealistischen Sprünge.
-- Werte werden nicht abgelehnt, sondern auf ein plausibles Maß begrenzt.
-- Rebirths können nie sinken: bereits erworbene bleiben immer erhalten.
create or replace function public.leaderboard_guard() returns trigger
language plpgsql set search_path = '' as $$
declare
  secs double precision;
  allowed double precision;
  this_week date := (date_trunc('week', now() at time zone 'utc'))::date;
begin
  if public.brainrot_bad_name(new.username) then
    raise exception 'Spielername nicht erlaubt' using errcode = '22023';
  end if;

  if tg_op = 'INSERT' then
    -- Bei "upsert" auf eine vorhandene Zeile übernimmt der UPDATE-Teil die Prüfung
    if exists (select 1 from public.leaderboard l where l.user_id = new.user_id) then
      return new;
    end if;
    new.rebirths := least(new.rebirths, 3);
    new.earned   := least(new.earned, 5e7 * power(8, new.rebirths));
    new.week_earned := 0;
  else
    new.user_id  := old.user_id;
    secs    := greatest(1, least(extract(epoch from (now() - old.updated_at)), 4 * 3600));
    -- höchstens 5 % des bisherigen Verdienstes (+1000) pro Sekunde seit dem letzten Eintrag
    allowed := (old.earned * 0.05 + 1000) * secs;
    new.earned   := greatest(old.earned, least(new.earned, old.earned + allowed));
    new.rebirths := greatest(old.rebirths, least(new.rebirths, old.rebirths + 2));
    new.week_earned := (new.earned - old.earned)
      + case when old.week_start = this_week then old.week_earned else 0 end;
  end if;

  new.week_start := this_week;
  new.discovered := least(new.discovered, 100);
  new.updated_at := now();
  return new;
end;
$$;

