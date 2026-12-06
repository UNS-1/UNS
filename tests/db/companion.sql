\set ON_ERROR_STOP on
\o /dev/null
\set CG1 '00000000-0000-0000-0000-0000000000e1'
\set CG2 '00000000-0000-0000-0000-0000000000e2'
\set KD  '00000000-0000-0000-0000-0000000000e4'
select id as cid from child_profiles where nickname='Rana' \gset
set role authenticated;
select set_config('request.jwt.claim.sub',:'CG1',false), set_config('request.jwt.claims','{"aal":"aal1"}',false) \gset
-- earlier behaviour is unchanged
update child_preferences set settings='{"challenge":"keep","hints":false}' where child_id=:'cid';
select t_fails(format($$update child_preferences set settings='{"challenge":"turbo"}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"role":"admin"}' where child_id=%L$$,:'cid'));
-- valid companion + progress
update child_preferences set settings='{"challenge":"auto","companion":{"t":"fox","n":"Mimi","c":"#f5a86b","a":"hat","q":"quiet"},"prog":{"tried":["puzzle","memory","acad-3"],"ms":["first"],"last":20400}}' where child_id=:'cid';
update child_preferences set settings=jsonb_build_object('companion',jsonb_build_object('t','star','n','','c','#F7D56A','a','none','q','off')) where child_id=:'cid';
update child_preferences set settings='{"companion":{"t":"owl","n":"بومة صغيرة","c":"#b9a3e8","a":"glasses","q":"normal"}}' where child_id=:'cid';
select t_assert((select settings->'companion'->>'t' from child_preferences where child_id=:'cid')='owl', 'valid companion saved');
\echo PASS 09: valid companion choices (any of 6 characters, hex colour, accessory, name in any language, talk level) and progress are accepted; earlier settings rules unchanged
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"dragon","n":"x","c":"#112233","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"<b>","c":"#112233","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"a\"b","c":"#112233","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"123456789012345","c":"#112233","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"red","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"#11223","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"#112233","a":"sword","q":"normal"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"#112233","a":"hat","q":"loud"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"#112233","a":"hat"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":"x","c":"#112233","a":"hat","q":"normal","extra":1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":"fox"}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"companion":{"t":"fox","n":7,"c":"#112233","a":"hat","q":"normal"}}' where child_id=%L$$,:'cid'));
\echo PASS 09: unknown characters, markup or quotes in the name, names over 14 characters, bad colours, unknown accessories or talk levels, missing or extra fields and wrong types are rejected
select t_fails(format($$update child_preferences set settings=%L::jsonb where child_id=%L$$,(select jsonb_build_object('prog',jsonb_build_object('tried',(select jsonb_agg('a'||g) from generate_series(1,26) g),'ms','[]'::jsonb,'last',1))::text),:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":["<b>"],"ms":[],"last":1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[5],"ms":[],"last":1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":["A"],"ms":[],"last":1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":["Bad Key"],"last":1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings=%L::jsonb where child_id=%L$$,(select jsonb_build_object('prog',jsonb_build_object('tried','[]'::jsonb,'ms',(select jsonb_agg('m'||g) from generate_series(1,13) g),'last',1))::text),:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":[],"last":-1}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":[],"last":2.5}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":[],"last":"x"}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":[],"last":1,"score":99}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings='{"prog":{"tried":[],"ms":[]}}' where child_id=%L$$,:'cid'));
select t_fails(format($$update child_preferences set settings=%L::jsonb where child_id=%L$$,(select jsonb_build_object('companion',jsonb_build_object('t','fox','n','x','c','#112233','a','hat','q','normal'),'challenge','auto','hints',true,'prog',jsonb_build_object('tried',(select jsonb_agg('a-'||g) from generate_series(1,25) g),'ms',(select jsonb_agg('m'||g) from generate_series(1,12) g),'last',5),'pad',repeat('x',7000))::text),:'cid'));
\echo PASS 09: progress lists are capped (25 activities, 12 milestones), ids whitelisted, day-number must be a whole number, no score fields, oversize settings rejected
-- the largest valid settings still fit
update child_preferences set settings=(select jsonb_build_object('challenge','keep','hints',false,'companion',jsonb_build_object('t','cloud','n','12345678901234','c','#aabbcc','a','crown','q','quiet'),'prog',jsonb_build_object('tried',(select jsonb_agg('acad-'||(g%8)||'x'||g) from generate_series(1,25) g where length('acad-'||(g%8)||'x'||g)<=12),'ms',(select jsonb_agg('milestone_'||g) from generate_series(1,12) g),'last',999999))) where child_id=:'cid';
\echo PASS 09: the largest valid companion and progress fit within the size limit
-- who can read it
select set_config('request.jwt.claim.sub',:'KD',false) \gset
update child_preferences set settings='{"companion":{"t":"bunny","n":"Bo","c":"#ece4f5","a":"bow","q":"normal"}}' where child_id=:'cid';
select t_assert((select settings->'companion'->>'n' from child_preferences where child_id=:'cid')='Bo', 'the child saves their own companion');
select set_config('request.jwt.claim.sub',:'CG2',false) \gset
select t_assert((select count(*) from child_preferences where settings ? 'companion')=0, 'an unrelated caregiver sees nothing');
reset role;
\i :migration09
select t_assert((select settings->'companion'->>'n' from child_preferences where child_id=:'cid')='Bo', 'second run changed nothing');
\echo PASS the child and their caregivers read and write it; strangers cannot; migration 09 is safe to run twice
\echo ALL COMPANION DB TESTS PASSED
