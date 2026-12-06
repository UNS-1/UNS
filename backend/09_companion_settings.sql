-- UNS backend, part 9: the digital companion's choices and its (minimal) progress, saved with the child's settings.
-- Additive: replaces ONE validation function so child_preferences.settings may also hold 'companion' and 'prog'. No data is changed. Safe to run twice.
-- Order: after 07 (it also works if 07's trigger is missing: this file re-creates it). Back up first.
-- companion = what the child chose: {t type, n name (<=14 chars, no markup), c colour #rrggbb, a accessory, q talk level}.
-- prog      = which activities were opened and which exploring milestones were already celebrated (so they are not repeated):
--             {tried [<=25 ids], ms [<=12 keys], last day-number}. It is not a score, a rating or an assessment.
alter table child_preferences add column if not exists settings jsonb not null default '{}';
create or replace function validate_child_settings() returns trigger language plpgsql as $$
declare c jsonb; p jsonb; e jsonb;
begin
  if jsonb_typeof(new.settings) <> 'object' or pg_column_size(new.settings) > 6000 then raise exception 'invalid settings'; end if;
  if exists (select 1 from jsonb_object_keys(new.settings) k where k not in ('challenge','hints','companion','prog')) then raise exception 'unknown setting'; end if;
  if new.settings ? 'challenge' and new.settings->>'challenge' not in ('auto','keep') then raise exception 'invalid challenge setting'; end if;
  if new.settings ? 'hints' and jsonb_typeof(new.settings->'hints') not in ('boolean','null') then raise exception 'invalid hints setting'; end if;
  if new.settings ? 'companion' then
    c := new.settings->'companion';
    if jsonb_typeof(c) <> 'object' or exists (select 1 from jsonb_object_keys(c) k where k not in ('t','n','c','a','q'))
       or not (c ?& array['t','n','c','a','q']) then raise exception 'invalid companion'; end if;
    if jsonb_typeof(c->'t') <> 'string' or c->>'t' not in ('star','fox','bunny','bear','owl','cloud','butterfly','whale','dino','robot')
       or jsonb_typeof(c->'n') <> 'string' or char_length(c->>'n') > 14 or c->>'n' ~ '[<>&"''`[:cntrl:]]'
       or jsonb_typeof(c->'c') <> 'string' or c->>'c' !~ '^#[0-9a-fA-F]{6}$'
       or jsonb_typeof(c->'a') <> 'string' or c->>'a' not in ('none','hat','bow','glasses','scarf','crown')
       or jsonb_typeof(c->'q') <> 'string' or c->>'q' not in ('normal','quiet','off') then raise exception 'invalid companion'; end if;
  end if;
  if new.settings ? 'prog' then
    p := new.settings->'prog';
    if jsonb_typeof(p) <> 'object' or exists (select 1 from jsonb_object_keys(p) k where k not in ('tried','ms','last'))
       or coalesce(jsonb_typeof(p->'tried'),'') <> 'array' or jsonb_array_length(p->'tried') > 25
       or coalesce(jsonb_typeof(p->'ms'),'') <> 'array' or jsonb_array_length(p->'ms') > 12
       or coalesce(jsonb_typeof(p->'last'),'') <> 'number' or (p->>'last')::numeric not between 0 and 999999 or (p->>'last')::numeric <> trunc((p->>'last')::numeric)
       then raise exception 'invalid progress'; end if;
    for e in select x from jsonb_array_elements(p->'tried') x loop
      if jsonb_typeof(e) <> 'string' or (e #>> '{}') !~ '^[a-z0-9-]{1,12}$' then raise exception 'invalid progress'; end if; end loop;
    for e in select x from jsonb_array_elements(p->'ms') x loop
      if jsonb_typeof(e) <> 'string' or (e #>> '{}') !~ '^[a-z0-9_]{1,24}$' then raise exception 'invalid progress'; end if; end loop;
  end if;
  return new;
end $$;
drop trigger if exists t_child_settings on child_preferences;
create trigger t_child_settings before insert or update on child_preferences for each row execute function validate_child_settings();
