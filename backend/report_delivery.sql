-- The child sees review state for their own reports, with no staff metadata.
create or replace function public.uns_child_report_status(target_child uuid)
returns table(report_id uuid, report_kind text, sent_at timestamptz, reviewed boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_child_self(target_child) then
    raise insufficient_privilege;
  end if;
  return query
    select item.id, item.kind, item.created_at, exists (
      select from public.report_reviews as r
      where r.child_id = target_child and r.report_id = item.id and r.report_table = item.kind
    )
    from (
      select e.id, 'emotional_checkins'::text as kind, e.created_at
      from public.emotional_checkins as e where e.child_id = target_child
      union all
      select s.id, 'symptom_reports'::text, s.created_at
      from public.symptom_reports as s where s.child_id = target_child
    ) as item
    order by item.created_at desc, item.id
    limit 60;
end;
$$;

-- Review only a report that belongs to the selected file; keep repeat clicks idempotent.
create or replace function public.uns_review_child_report(target_child uuid, target_kind text, target_report uuid)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_nurse_of(target_child) then
    raise insufficient_privilege;
  end if;
  if not (
    (target_kind = 'emotional_checkins' and exists (
      select from public.emotional_checkins where child_id = target_child and id = target_report
    )) or (target_kind = 'symptom_reports' and exists (
      select from public.symptom_reports where child_id = target_child and id = target_report
    ))
  ) then
    raise exception 'Report unavailable' using errcode = 'P0002';
  end if;
  insert into public.report_reviews(child_id,report_table,report_id,nurse_id)
  values(target_child,target_kind,target_report,auth.uid())
  on conflict(report_table,report_id,nurse_id) do nothing;
end;
$$;
revoke all on function public.uns_child_report_status(uuid), public.uns_review_child_report(uuid,text,uuid) from public, anon;
grant execute on function public.uns_child_report_status(uuid), public.uns_review_child_report(uuid,text,uuid) to authenticated;
