-- DRAFT: optional name fields. Do not apply before owner approval and staging tests.
begin;
alter table public.uns_feedback add column if not exists sender_name text;
alter table public.uns_feedback add constraint uns_feedback_sender_name_length check (sender_name is null or char_length(sender_name) between 1 and 40);
create or replace function uns_inbox.normalize_feedback_name(input_name text) returns text
language plpgsql immutable set search_path='' as $$
declare cleaned text:=btrim(regexp_replace(coalesce(input_name,''),'[[:space:]]+',' ','g'));
begin
 if char_length(cleaned) not between 1 and 40 or cleaned !~ '^[[:alpha:] ء-يً-ْ’''-]+$' then raise exception 'Invalid name' using errcode='22023'; end if;
 return cleaned;
end;
$$;
revoke all on function uns_inbox.normalize_feedback_name(text) from public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.uns_write_named_letter(body text, sender_name text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare verdict text:=uns_inbox.check_letter(body); cleaned_name text:=uns_inbox.normalize_feedback_name(sender_name);
begin
 if verdict not in ('ok','language') then return verdict; end if;
 if verdict='ok' and lower(body) ~ '(مات|كره|غبي|تنمر|سخيف|وجع|مرض|اضرب|خايف|احمق|قرف|كذاب|مخيف|بشع|سخاف|سوء|فشل|ازعاج|غلط|عنف|موت|سخيف|وحش|بشعه|death|hurt|bad|hate|kill|bully|loser|scared|terrible|idiot|shame|ugly)' then verdict:='language'; end if;
 perform pg_advisory_xact_lock(66009027);
 if (select count(*) from public.uns_feedback where created_at>now()-interval '60 seconds')>=60 then return 'slow';end if;
 if exists(select from public.uns_feedback where created_at>now()-interval '10 minutes' and sharing and message=btrim(body)) then return 'duplicate';end if;
 insert into public.uns_feedback(mood,topic,message,sharing,published,review,sender_name) values('','thanks',btrim(body),true,false,'pending',cleaned_name);
 return 'pending';
end $function$
;
CREATE OR REPLACE FUNCTION public.uns_offer_named_thanks(body text, sender_name text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cleaned_name text:=uns_inbox.normalize_feedback_name(sender_name);
begin
 if not exists(select from unnest(array['شكرًا لكل من ينشر الفرح','إلى كل طفل يقرأ رسالتي','إلى كل عائلة هنا','إلى فريق التمريض','إلى فريق الرعاية الصحية','إلى فريق أُنس','أحببت عالم أُنس','أحببت سهولة التعبير عن مشاعري','استمتعت بالألعاب مع عائلتي','أحببت الرسم والتلوين','أحببت رفيقي في أُنس','أحببت بيت الشجرة','أحببت الفيديوهات','أحببت ألوان أُنس']) a,unnest(array['أرسل لكم قلبًا مليئًا بالمحبّة','أتمنى لكم يومًا لطيفًا','شكرًا لأنكم هنا','أهديكم نجمة وابتسامة','كل خطوة صغيرة تستحق الفرح','صوتكم مهمّ','وجودكم يصنع فرقًا','أتمنى لكم وقتًا ممتعًا معًا','شكرًا على اهتمامكم','أتمنى لكم لحظة هدوء وفرح','أرسل لكم ابتسامة من قلبي','شكرًا على كل كلمة لطيفة','أتمنى أن تجدوا ما يريحكم اليوم','معكم تصير اللحظات الصعبة أخف']) b where body=a||'، '||b||'!') then raise exception 'Choose a community card'; end if;
 perform pg_advisory_xact_lock(66009027);
 if (select count(*) from public.uns_feedback where created_at>now()-interval '60 seconds')>=60 then raise exception 'Please try later'; end if;
 insert into public.uns_feedback(mood,topic,message,sharing,published,review,sender_name) values('','thanks',body,true,false,'pending',cleaned_name);
 return 'pending';
end $function$
;
CREATE OR REPLACE FUNCTION public.uns_send_named_private_with_receipt(mood text, topic text, message text, sender_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  new_id uuid;
  code uuid;
  cleaned_name text:=uns_inbox.normalize_feedback_name(sender_name);
begin
  perform pg_catalog.pg_advisory_xact_lock(66009027);
  if (select count(*) from public.uns_feedback where created_at > now() - interval '60 seconds') >= 60 then
    raise exception 'Please try later';
  end if;
  insert into public.uns_feedback(mood,topic,message,sharing,published,sender_name)
  values ($1,$2,btrim($3),false,false,cleaned_name)
  returning id into new_id;

  insert into uns_inbox.feedback_receipts(feedback_id) values (new_id)
  returning receipt into code;
  return code;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.uns_wall_named_reviewed(visitor_id uuid)
 RETURNS TABLE(letter_id uuid, body text, stars bigint, starred boolean, reviewed_by text, sender_name text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select w.*,f.reviewed_by,f.sender_name from public.uns_wall(visitor_id) w
 join public.uns_feedback f on f.id=w.letter_id where f.sharing and f.published
$function$
;
revoke all on function public.uns_write_named_letter(text,text) from public, anon, authenticated;
grant execute on function public.uns_write_named_letter(text,text) to anon, authenticated;
revoke all on function public.uns_offer_named_thanks(text,text) from public, anon, authenticated;
grant execute on function public.uns_offer_named_thanks(text,text) to anon, authenticated;
revoke all on function public.uns_send_named_private_with_receipt(text,text,text,text) from public, anon, authenticated;
grant execute on function public.uns_send_named_private_with_receipt(text,text,text,text) to anon, authenticated;
revoke all on function public.uns_wall_named_reviewed(uuid) from public, anon, authenticated;
grant execute on function public.uns_wall_named_reviewed(uuid) to anon, authenticated;
commit;

