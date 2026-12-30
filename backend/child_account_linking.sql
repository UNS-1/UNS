-- Verified child-account requests are linked to an existing patient file by an MFA administrator.
create or replace function public.uns_admin_child_files()
returns table(child_id uuid,nickname text,linked boolean,collection_allowed boolean)
language plpgsql stable security definer set search_path=''
as $$
begin
 if not public.is_admin() then raise insufficient_privilege; end if;
 return query
  select c.id,c.nickname,c.user_id is not null,public.has_consent(c.id,'data_collection')
  from public.child_profiles c
  where not c.is_demo
  order by c.created_at desc,c.id;
end;
$$;

create or replace function public.uns_admin_link_child_account(
 target_child uuid, verified_email text, verified_relationship boolean, record_authorization boolean
)
returns void
language plpgsql security definer set search_path=''
as $$
declare account uuid;
begin
 if not public.is_admin() or verified_relationship is distinct from true then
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
$$;
revoke all on function public.uns_admin_child_files(),public.uns_admin_link_child_account(uuid,text,boolean,boolean) from public, anon;
grant execute on function public.uns_admin_child_files(),public.uns_admin_link_child_account(uuid,text,boolean,boolean) to authenticated;
