create or replace function public.uns_review_staff_with_code(
  target uuid,
  expected_email text,
  approve boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  staff_code text;
begin
  -- The existing review enforces active administrator status, MFA and a verified pending request.
  perform public.review_staff(target, expected_email, approve);

  if approve is true then
    select p.nurse_code into staff_code
    from public.profiles p
    where p.id = target and p.role = 'nurse' and p.is_active;

    if nullif(staff_code, '') is null then
      raise exception 'staff code unavailable';
    end if;
  end if;

  return staff_code;
end;
$function$;

revoke all on function public.uns_review_staff_with_code(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.uns_review_staff_with_code(uuid, text, boolean) to authenticated;
