alter table public.symptom_reports
  add column critical_source text check (critical_source in ('exercise','health','help-card')),
  add column critical_reported_at timestamptz;

create index symptom_reports_critical_by_child
  on public.symptom_reports (child_id, created_at desc)
  where critical_source is not null;

create or replace function uns_guard.critical_session_child(key_text text)
returns uuid
language sql
stable
set search_path to ''
as $$
  select g.child
  from uns_guard.grants g
  join uns_guard.sessions s on s.g=g.id
  where length(key_text)=72
    and s.k=encode(sha256(convert_to(key_text,'UTF8')),'hex')
    and s.expires>now() and g.revoked is null and g.consent is not null
$$;
revoke all on function uns_guard.critical_session_child(text) from public,anon,authenticated;

create or replace function public.uns_submit_breath_alert(target_child uuid, request_id uuid, alert_source text, recorded_at timestamptz, session_key text default null)
returns uuid
language plpgsql
security definer
set search_path to ''
as $$
declare report_time timestamptz := clock_timestamp();
begin
  if target_child is null or request_id is null or alert_source is null
    or alert_source not in ('exercise','health','help-card') then
    raise invalid_parameter_value;
  end if;
  if session_key is not null then
    if uns_guard.critical_session_child(session_key) is distinct from target_child then
      raise insufficient_privilege;
    end if;
    -- Serialize a write with revocation or deletion of this session/grant.
    perform 1 from uns_guard.grants g join uns_guard.sessions s on s.g=g.id
      where s.k=encode(sha256(convert_to(session_key,'UTF8')),'hex')
        and g.child=target_child and s.expires>now() and g.revoked is null and g.consent is not null
      for share of g,s;
    if not found then raise insufficient_privilege; end if;
  elsif not public.is_child_self(target_child) then
    raise insufficient_privilege;
  end if;
  if not public.has_consent(target_child,'data_collection') then
    raise exception 'consent_required';
  end if;
  if recorded_at between report_time-interval '30 minutes' and report_time+interval '5 seconds' then
    report_time := recorded_at;
  end if;
  insert into public.symptom_reports(id,child_id,symptoms,wants,critical_source,critical_reported_at)
    values(request_id,target_child,array['breathing'],array['tell_nurse','tell_parent'],alert_source,report_time)
    on conflict (id) do nothing;
  if not found and not exists (
    select from public.symptom_reports r where r.id=request_id and r.child_id=target_child and r.critical_source=alert_source
  ) then raise insufficient_privilege; end if;
  return request_id;
end $$;

create or replace function public.uns_family_breath_alerts(session_key text)
returns table(report_id uuid, reported_at timestamptz, reviewed boolean)
language plpgsql
stable
security definer
set search_path to ''
as $$
declare linked_child uuid := uns_guard.critical_session_child(session_key);
begin
  if linked_child is null then raise insufficient_privilege; end if;
  if not public.has_consent(linked_child,'data_collection') then
    raise exception 'consent_required';
  end if;
  return query select r.id, coalesce(r.critical_reported_at,r.created_at), exists(
      select from public.report_reviews v where v.report_id=r.id and v.child_id=linked_child and v.report_table='symptom_reports'
    )
    from public.symptom_reports r
    where r.child_id=linked_child and r.critical_source is not null
    order by r.created_at desc,r.id
    limit 30;
end $$;
revoke all on function public.uns_submit_breath_alert(uuid,uuid,text,timestamptz,text) from public,anon,authenticated;
revoke all on function public.uns_family_breath_alerts(text) from public,anon,authenticated;
grant execute on function public.uns_submit_breath_alert(uuid,uuid,text,timestamptz,text) to anon,authenticated;
grant execute on function public.uns_family_breath_alerts(text) to anon,authenticated;
