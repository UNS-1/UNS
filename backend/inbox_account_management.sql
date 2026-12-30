create or replace function public.uns_inbox_account_manager()
returns boolean
language sql stable security definer set search_path = ''
as $function$
  select public.uns_inbox_access() and exists (
    select 1 from uns_inbox.team_admins a
    join auth.users u on u.id=a.uid
    join public.profiles p on p.id=u.id
    where u.id=auth.uid() and u.email='teamuns@uns-team.invalid'
      and u.deleted_at is null and p.is_active
  );
$function$;

revoke all on function public.uns_inbox_account_manager() from public, anon, authenticated;
grant execute on function public.uns_inbox_account_manager() to authenticated;

CREATE OR REPLACE FUNCTION public.review_staff(target uuid, expected_email text, approve boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform 1 from public.profiles where id=auth.uid() and role='admin' and is_active and auth.jwt()->>'aal'='aal2' for share;
 if (not found and not (coalesce(auth.jwt()->>'aal'='aal2',false) and public.uns_inbox_account_manager())) or target=auth.uid() then raise insufficient_privilege; end if;
 perform 1 from auth.users where id=target and email=expected_email for update;
 if not found then raise exception 'stale request'; end if;
 perform 1 from public.profiles where id=target and role='caregiver' and is_active for update;
 if not found or not exists(select from public.staff_queue() where applicant=target and address=expected_email)
 then raise exception 'stale request'; end if;
 insert into public.staff_reviews(applicant,reviewer,approved) values(target,auth.uid(),approve);
 if approve then update public.profiles set role='nurse' where id=target; end if;
end $function$;

CREATE OR REPLACE FUNCTION public.staff_queue()
 RETURNS TABLE(applicant uuid, full_name text, address text, submitted timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if not exists(select from public.profiles where id=auth.uid() and role='admin' and is_active and auth.jwt()->>'aal'='aal2') and not (coalesce(auth.jwt()->>'aal'='aal2',false) and public.uns_inbox_account_manager())
 then raise insufficient_privilege; end if;
 return query select u.id,p.display_name::text,u.email::text,u.created_at
 from auth.users u join public.profiles p on p.id=u.id
 where p.role='caregiver' and p.is_active and u.email_confirmed_at is not null and u.email is not null
 and u.raw_user_meta_data->>'requested_role'='nurse' and u.deleted_at is null and coalesce(u.banned_until,now())<=now()
 and not exists(select from public.staff_reviews r where r.applicant=u.id)
 order by u.created_at;
end $function$;

CREATE OR REPLACE FUNCTION public.uns_admin_child_files()
 RETURNS TABLE(child_id uuid, nickname text, linked boolean, collection_allowed boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if (not public.is_admin() and not (coalesce(auth.jwt()->>'aal'='aal2',false) and public.uns_inbox_account_manager())) then raise insufficient_privilege; end if;
 return query
  select c.id,c.nickname,c.user_id is not null,public.has_consent(c.id,'data_collection')
  from public.child_profiles c
  where not c.is_demo
  order by c.created_at desc,c.id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.uns_admin_link_child_account(target_child uuid, verified_email text, verified_relationship boolean, record_authorization boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare account uuid;
begin
 if (not public.is_admin() and not (coalesce(auth.jwt()->>'aal'='aal2',false) and public.uns_inbox_account_manager())) or verified_relationship is distinct from true then
  raise insufficient_privilege;
 end if;
 perform 1 from public.child_profiles where id=target_child and user_id is null and not is_demo for update;
 if not found then raise exception 'child_file_unavailable'; end if;
 select u.id into account
 from auth.users u join public.profiles p on p.id=u.id
 where lower(u.email)=lower(trim(verified_email))
   and u.email_confirmed_at is not null and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<=now())
   and u.raw_user_meta_data->>'requested_role'='child'
   and p.role='caregiver' and p.is_active
 for update of u,p;
 if account is null or exists(select 1 from public.caregiver_relationships where caregiver_id=account)
   or exists(select 1 from public.child_profiles where user_id=account) then
  raise exception 'confirmed_child_request_not_found';
 end if;
 update public.profiles set role='child' where id=account;
 update public.child_profiles set user_id=account where id=target_child;
 if record_authorization is true then
  insert into public.consent_records(child_id,consent_type,granted,granted_by)
   values(target_child,'data_collection',true,auth.uid());
 end if;
 insert into public.audit_logs(actor_id,actor_role,action,child_id)
  values(auth.uid(),'admin','LINK_CHILD_USER',target_child);
end;
$function$;
