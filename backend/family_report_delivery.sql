-- Keep status visibility scoped to the individual guardian grant.
create table uns_guard.report_receipts (
  report_id uuid primary key,
  grant_id uuid not null references uns_guard.grants(id) on delete cascade,
  kind text not null check (kind in ('emotional_checkins','symptom_reports')),
  sent_at timestamptz not null default now()
);
create index on uns_guard.report_receipts(grant_id,sent_at desc);
alter table uns_guard.report_receipts enable row level security;
revoke all on uns_guard.report_receipts from public,anon,authenticated;

create function public.uns_issue_with_consent(c uuid, label_in text, verified boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  if public.is_nurse_of(c) is not true or verified is not true then raise insufficient_privilege; end if;
  result:=public.uns_guard_staff(c,'issue',label_in,null,true);
  if result->>'code' is null then raise exception 'issue failed'; end if;
  insert into public.consent_records(child_id,consent_type,granted,granted_by)
    values(c,'data_collection',true,auth.uid());
  return result;
end $$;

create function public.uns_family_report(session_key text, report_kind text, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  access_row uns_guard.grants;
  rid uuid;
  emotion public.emotional_checkins;
  symptom public.symptom_reports;
begin
  if length(session_key) is distinct from 72 or report_kind is null or
     report_kind not in ('emotional_checkins','symptom_reports') then raise insufficient_privilege; end if;
  select g.* into access_row from uns_guard.grants g join uns_guard.sessions s on s.g=g.id
   where s.k=encode(sha256(convert_to(session_key,'UTF8')),'hex') and s.expires>now()
    and g.revoked is null and g.consent is not null for share of g;
  if not found then raise insufficient_privilege; end if;
  if not public.has_consent(access_row.child,'data_collection') then raise exception 'consent_required'; end if;
  if payload is null then
    return (select coalesce(jsonb_agg(to_jsonb(t) order by t.sent_at desc),'[]'::jsonb) from (
      select a.report_id,a.kind report_kind,a.sent_at,exists(
        select from public.report_reviews r where r.child_id=access_row.child and
          r.report_table=a.kind and r.report_id=a.report_id) reviewed
      from uns_guard.report_receipts a where a.grant_id=access_row.id and a.kind=report_kind
      order by a.sent_at desc limit 5) t);
  end if;
  if (payload->>'child_id')::uuid is distinct from access_row.child or octet_length(payload::text)>8192
     then raise insufficient_privilege; end if;
  rid:=(payload->>'id')::uuid;
  insert into uns_guard.report_receipts(report_id,grant_id,kind) values(rid,access_row.id,report_kind)
    on conflict do nothing;
  if not found then
    if not exists(select from uns_guard.report_receipts where report_id=rid and grant_id=access_row.id and kind=report_kind)
      then raise insufficient_privilege; end if;
    return 'true'::jsonb;
  end if;
  if report_kind='emotional_checkins' then
    emotion:=jsonb_populate_record(null::public.emotional_checkins,payload);
    insert into public.emotional_checkins(id,child_id,feelings,free_text,wanted_support,asked_to_talk)
      values(rid,access_row.child,emotion.feelings,emotion.free_text,emotion.wanted_support,emotion.asked_to_talk);
  else
    symptom:=jsonb_populate_record(null::public.symptom_reports,payload);
    insert into public.symptom_reports(id,child_id,body_areas,quality,pain_score,pain_unable,symptoms,wants)
      values(rid,access_row.child,symptom.body_areas,symptom.quality,symptom.pain_score,symptom.pain_unable,symptom.symptoms,symptom.wants);
  end if;
  return 'true'::jsonb;
end $$;
revoke all on function public.uns_issue_with_consent(uuid,text,boolean),public.uns_family_report(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.uns_issue_with_consent(uuid,text,boolean) to authenticated;
grant execute on function public.uns_family_report(text,text,jsonb) to anon,authenticated;
revoke execute on function public.uns_admin_child_files(),public.uns_admin_link_child_account(uuid,text,boolean,boolean) from public,anon,authenticated;
