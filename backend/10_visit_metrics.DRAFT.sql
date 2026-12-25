-- Draft / staging first. Requires approval before execution on the live project.
-- Aggregate browser-tab visits by Amman calendar day. No IP, visitor ID, user ID,
-- path, referrer, demographic or health information is stored in these tables.
begin;
create table if not exists public.uns_visit_metrics_meta (
  singleton boolean primary key default true check (singleton),
  enabled_at timestamptz not null default now()
);
insert into public.uns_visit_metrics_meta(singleton) values (true) on conflict do nothing;
create table if not exists public.uns_visit_metrics_daily (
  visit_day date primary key,
  visits bigint not null default 0 check (visits >= 0),
  first_browsers bigint not null default 0 check (first_browsers >= 0 and first_browsers <= visits)
);
alter table public.uns_visit_metrics_meta enable row level security;
alter table public.uns_visit_metrics_daily enable row level security;
revoke all on public.uns_visit_metrics_meta, public.uns_visit_metrics_daily from public, anon, authenticated;

create or replace function public.uns_record_visit(is_first_browser boolean) returns void
language plpgsql security definer set search_path = pg_catalog, public as $$
begin
  insert into public.uns_visit_metrics_daily(visit_day, visits, first_browsers)
  values ((clock_timestamp() at time zone 'Asia/Amman')::date, 1, case when is_first_browser then 1 else 0 end)
  on conflict (visit_day) do update
  set visits = public.uns_visit_metrics_daily.visits + 1,
      first_browsers = public.uns_visit_metrics_daily.first_browsers + excluded.first_browsers;
end;
$$;
revoke all on function public.uns_record_visit(boolean) from public, anon, authenticated;
grant execute on function public.uns_record_visit(boolean) to anon, authenticated;

create or replace function public.uns_visit_summary_data() returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, public as $$
declare
  today date := (now() at time zone 'Asia/Amman')::date;
  enabled timestamptz;
  result jsonb;
begin
  select enabled_at into enabled from public.uns_visit_metrics_meta where singleton;
  select jsonb_build_object(
    'enabled_at', enabled,
    'today', coalesce(sum(visits) filter (where visit_day = today), 0),
    'last7', coalesce(sum(visits) filter (where visit_day between today-6 and today), 0),
    'last30', coalesce(sum(visits) filter (where visit_day between today-29 and today), 0),
    'total', coalesce(sum(visits), 0),
    'browsers', coalesce(sum(first_browsers), 0),
    'days', coalesce((
      select jsonb_agg(jsonb_build_object('day', d.day::date, 'visits', coalesce(v.visits, 0)) order by d.day)
      from generate_series(greatest(today-29,(enabled at time zone 'Asia/Amman')::date)::timestamp,
                           today::timestamp, interval '1 day') d(day)
      left join public.uns_visit_metrics_daily v on v.visit_day = d.day::date
    ), '[]'::jsonb)
  ) into result from public.uns_visit_metrics_daily;
  return result;
end;
$$;
-- Internal aggregate calculation, never callable by browser roles.
revoke all on function public.uns_visit_summary_data() from public, anon, authenticated;

create or replace function public.uns_visit_summary() returns jsonb
language plpgsql stable security definer set search_path = pg_catalog, public as $$
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false)
      or coalesce(auth.jwt()->>'aal', '') <> 'aal2' then
    raise exception 'Administrator authenticator required' using errcode = '42501';
  end if;
  return public.uns_visit_summary_data();
end;
$$;
revoke all on function public.uns_visit_summary() from public, anon, authenticated;
grant execute on function public.uns_visit_summary() to authenticated;

-- Used by the existing team inbox. Validate the live roster function signature
-- and its owner semantics before applying this draft to production.
create or replace function public.uns_team_visit_summary() returns jsonb
language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  access_info jsonb;
begin
  if auth.uid() is null then
    raise exception 'Team owner required' using errcode = '42501';
  end if;
  select to_jsonb(public.uns_mail_roster(task => 'list')) into access_info;
  if access_info->'owner' is distinct from 'true'::jsonb then
    raise exception 'Team owner required' using errcode = '42501';
  end if;
  return public.uns_visit_summary_data();
end;
$$;
revoke all on function public.uns_team_visit_summary() from public, anon, authenticated;
grant execute on function public.uns_team_visit_summary() to authenticated;
-- Public menu displays only the aggregate total, never other metrics or rows.
create or replace function public.uns_visit_total() returns bigint
language sql stable security definer set search_path = pg_catalog, public as $$
 select coalesce(sum(visits),0)::bigint from public.uns_visit_metrics_daily
$$;
revoke all on function public.uns_visit_total() from public, anon, authenticated;
grant execute on function public.uns_visit_total() to anon, authenticated;
commit;
