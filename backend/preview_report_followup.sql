-- Preview migration. Apply only after testing in a separate Supabase environment.
begin;
create table public.report_followups (
 child_id uuid not null references public.child_profiles(id) on delete cascade,
 report_table text not null check(report_table in ('symptom_reports','emotional_checkins')),
 report_id uuid not null,
 stage smallint not null check(stage in (1,2)),
 nurse_id uuid not null default auth.uid() references public.profiles(id),
 logged_at timestamptz not null default now(),
 primary key (child_id,report_table,report_id,stage)
);
alter table public.report_followups enable row level security;
revoke all on public.report_followups from public, anon, authenticated;
grant select,insert(child_id,report_table,report_id,stage) on public.report_followups to authenticated;
create policy read_assigned on public.report_followups for select to authenticated
using ((select auth.jwt()->>'aal')='aal2' and public.is_nurse_of(child_id));
create function public.check_report_followup() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select from public.report_reviews r where r.child_id=new.child_id and r.report_table=new.report_table and r.report_id=new.report_id)
 or (new.stage=2 and not exists(select from public.report_followups f where f.child_id=new.child_id and f.report_table=new.report_table and f.report_id=new.report_id and f.stage=1))
 then raise exception 'Previous step required'; end if;
 return new;
end;
$$;
revoke all on function public.check_report_followup() from public, anon;
create trigger enforce_steps before insert on public.report_followups for each row execute function public.check_report_followup();
create policy write_assigned on public.report_followups for insert to authenticated
with check ((select auth.jwt()->>'aal')='aal2' and nurse_id=(select auth.uid()) and public.is_nurse_of(child_id));
commit;
