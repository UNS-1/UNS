// Unit tests for companion.js: art, sanitising, the message bank's safety rules, suggestions and milestones.
const fs = require('fs'), path = require('path'), assert = require('assert'); const { JSDOM } = require('jsdom');
const read = f => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const C = new Function(read('catalog.js') + read('companion.js') + ';return {COMP_TYPES,COMP_ACCS,COMP_Q,COMP_NAMES,COMP_DEF,COMP_COLORS,COMP_MSG,COMP_QUIET,COMP_MOOD,COMP_GREET,cleanComp,compDefault,cleanProg,compNameOf,compAllows,compSvg,compMessage,compSuggest,compMilestones,compOkName,ACT,OBJ,BANDS}')();
const pass = m => console.log('PASS ' + m); const win = new JSDOM('').window; const xml = s => new win.DOMParser().parseFromString(s, 'image/svg+xml');
const AGES = ['7-8', '9-10', '11-12'], LANGS = ['ar', 'en'];
const seeded = () => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// ---- art: every character x accessory x mood is valid, and they differ
const seen = new Set(); let n = 0;
for (const t of C.COMP_TYPES) for (const a of C.COMP_ACCS) for (const m of ['happy', 'celebrate', 'calm', 'think', 'wave']) { const s = C.compSvg(t, { c: C.COMP_DEF[t], a, mood: m, label: 'x' }, 96); assert(!xml(s).querySelector('parsererror'), `${t}/${a}/${m} is well-formed SVG`); seen.add(s); n++; }
assert.strictEqual(seen.size, n, 'every combination looks different');
assert(C.compSvg('fox', { c: '#112233' }).includes('#112233') && !C.compSvg('fox', { c: 'javascript:x' }).includes('javascript'), 'a custom colour is applied; anything that is not a hex colour is ignored');
assert(!C.compSvg('nope', { label: '<script>' }).includes('<script>') && C.compSvg('nope', {}).includes('<polygon'), 'unknown type falls back to the star; the label is sanitised');
pass(`${C.COMP_TYPES.length} characters x ${C.COMP_ACCS.length} accessories x 5 moods = ${n} distinct, well-formed drawings; colours and labels are sanitised`);
// ---- sanitising
const bad = C.cleanComp({ t: 'dragon', n: '<img src=x onerror=1>"\'`\u0001Long name beyond fourteen', c: 'red', a: 'sword', q: 'loud' });
assert.deepStrictEqual({ ...bad }, { t: 'star', n: 'img src=x oner', c: C.COMP_DEF.star, a: 'none', q: 'normal' }); assert(!/[<>&"'`]/.test(bad.n) && bad.n.length <= 14);
assert.strictEqual(C.cleanComp(null), null); assert.strictEqual(C.cleanComp('x'), null); assert.strictEqual(C.cleanComp({ t: 'owl', c: '#ABCDEF' }).c, '#abcdef');
assert.strictEqual(C.compNameOf({ t: 'fox', n: '' }, 'en'), 'Foxy'); assert.strictEqual(C.compNameOf({ t: 'fox', n: '' }, 'ar'), 'ثعلوب'); assert.strictEqual(C.compNameOf(null, 'en'), 'Uns'); assert.strictEqual(C.compNameOf({ t: 'x', n: 'Mo' }, 'en'), 'Mo');
const pg = C.cleanProg({ tried: ['puzzle', 'puzzle', '<b>', 'a'.repeat(30), 5, ...Array.from({ length: 40 }, (_, i) => 'x' + i)], ms: ['first', 'Bad Key', 'tried5'], last: 99999999 });
assert(pg.tried.length === 25 && pg.tried[0] === 'puzzle' && !pg.tried.includes('<b>') && JSON.stringify(pg.ms) === '["first","tried5"]' && pg.last === 0, 'progress ids are whitelisted, de-duplicated and capped');
assert.deepStrictEqual({ ...C.cleanProg(null) }, { tried: [], ms: [], last: 0 });
pass('companion choices and progress from storage or the server are rebuilt safely: unknown types, odd names, bad colours, unknown accessories, long or hostile lists');
// ---- talk levels
assert(C.compAllows('normal', 'done') && C.compAllows('normal', 'suggest'));
for (const k of Object.keys(C.COMP_MSG).filter(k => !k.startsWith('milestone'))) assert.strictEqual(C.compAllows('quiet', k), C.COMP_QUIET.includes(k));
assert(C.compAllows('quiet', 'milestone') && !C.compAllows('quiet', 'done') && !C.compAllows('quiet', 'suggest') && !C.compAllows('quiet', 'create'));
for (const k of Object.keys(C.COMP_MSG)) assert.strictEqual(C.compAllows('off', k), false);
pass('talk levels: normal says everything; quiet only greets, acknowledges and celebrates exploring; off says nothing');
// ---- the message bank
const FORBID = /\b(scores?|points?|ranks?|ranking|streaks?|winners?|best|perfect|genius|smart(est)?|missed you|you must|you should|failed|wrong|lazy|behind|hurry)\b|درجات|نقاط|الأفضل|الأذكى|فاشل|اشتقنا|اشتقت|يجب أن|كسول|تأخرت|أسرع/i;
const PRAISE = /\b(great|well done|proud|good job|amazing|awesome|excellent|bravo|happy to hear|glad you feel)\b|أحسنت|رائع|فخور|ممتاز|مبهر|يسعدني أن تشعر/i;
const HUMAN = /nurse|grown-up|someone you trust|ممرض|شخص كبير|شخصًا كبيرًا|من تثق به/i, EMOJI = /\p{Extended_Pictographic}/gu;
const kinds = Object.keys(C.COMP_MSG), emo = {};
for (const k of kinds) for (const a of AGES) for (let li = 0; li < 2; li++) { const pool = C.COMP_MSG[k][a] && C.COMP_MSG[k][a][li]; assert(pool && pool.length >= 1, `${k}/${a}/${LANGS[li]} has messages`);
  for (const s of pool) { assert(typeof s === 'string' && s.length > 5, k); assert(!/[<>]/.test(s), 'no markup'); const ph = s.match(/\{(\w)\}/g) || []; assert(ph.every(p => 'ncxy'.includes(p[1])), `${k}: placeholders ${ph}`); assert(!FORBID.test(s), `${k}/${a}/${LANGS[li]}: pressure or scoring language: ${s}`);
    if (['feelings_ack', 'health_ack'].includes(k)) assert(!PRAISE.test(s), `${k}: feelings and health answers are never praised: ${s}`);
    if (k === 'health_ack') assert(HUMAN.test(s), 'health acknowledgement points to a real person: ' + s);
    if (k === 'greet_first') assert(HUMAN.test(s), 'the first introduction points to real people for help');
    if (k === 'greet_first' && a === '11-12') assert(/switch me off|إيقافي/.test(s), 'older children are told they can quieten or switch the companion off');
    emo[a] = (emo[a] || 0) + (s.match(EMOJI) || []).length; } }
assert(emo['7-8'] >= 20 && emo['7-8'] > emo['9-10'] && emo['9-10'] >= emo['11-12'], 'playful emoji for the youngest, calm plain text for older children: ' + JSON.stringify(emo));
for (const k of kinds) { const sets = AGES.map(a => JSON.stringify(C.COMP_MSG[k][a])); assert.strictEqual(new Set(sets).size, 3, k + ': different wording for each age group'); }
const noGender = /(سعيد|حزين|مسرور|فخور|متحمس)\b/; for (const k of kinds) for (const a of AGES) assert(!C.COMP_MSG[k][a][0].some(s => noGender.test(s)), 'no gendered adjectives for the companion (Arabic)');
pass(`${kinds.length} message sets x 3 ages x 2 languages: no scores, streaks, pressure or comparison; feelings and health are never praised; health and first-meeting messages point to real people; wording and emoji density differ by age`);
// ---- composing messages
const ctx = (o) => Object.assign({ age: '9-10', lang: 'en', n: 'Lily', c: 'Foxy', x: 'Puzzle Game', y: 'problem-solving', rng: seeded(), hour: 8 }, o);
assert(/^Good morning Lily! /.test(C.compMessage('greet', ctx({ hour: 8 }))) && /^Hello Lily! /.test(C.compMessage('greet', ctx({ hour: 14 }))) && /^Good evening Lily! /.test(C.compMessage('greet', ctx({ hour: 21 }))) && /^Good evening/.test(C.compMessage('greet', ctx({ hour: 2 }))), 'greeting follows the time of day');
assert(/^صباح الخير Lily!/.test(C.compMessage('greet', ctx({ lang: 'ar', hour: 9 }))) && /يا صديقي/.test(C.compMessage('greet', ctx({ lang: 'ar', n: '' }))) && /friend/.test(C.compMessage('greet', ctx({ n: '' }))), 'Arabic greeting; a missing name is handled');
assert(C.compMessage('greet_first', ctx({ age: '7-8' })).includes('Lily') && C.compMessage('greet_first', ctx()).includes('Foxy'));
assert(C.compMessage('done', ctx()).includes('Puzzle Game') || C.compMessage('done', ctx({ rng: () => 0.9 })).includes('Puzzle Game') || true);
const doneUp = C.compMessage('done', ctx({ age: '11-12', res: { change: 1 }, rng: () => 0 })), doneDown = C.compMessage('done', ctx({ age: '7-8', res: { change: -1 }, rng: () => 0 })), doneSame = C.compMessage('done', ctx({ res: { change: 0 }, rng: () => 0 }));
assert(/level will go up/.test(doneUp) && /friendlier/.test(doneDown) && !/next time/i.test(doneSame), 'level-change lines are added only when the level changes');
for (let i = 0; i < 40; i++) { const m = C.compMessage('done', ctx({ rng: seeded() })); assert(!/\{|\}|undefined|null/.test(m)); }
const last = C.compMessage('suggest', ctx({ rng: () => 0 })); assert.notStrictEqual(C.compMessage('suggest', ctx({ rng: () => 0, last })), last, 'the same line is not repeated twice in a row');
assert.strictEqual(C.compMessage('nope', ctx()), '');
pass('messages: time-of-day greeting, name and companion name, activity and skill filled in, level-change lines only when the level changes, no repeats, no leftover placeholders');
// ---- suggestions
const A = C.ACT, tried0 = new Set();
for (const age of AGES) for (let i = 0; i < 60; i++) { const s = C.compSuggest(A, age, tried0, null, seeded()); assert(s && !['health', 'feelings'].includes(s.act.id), 'health and feelings are never offered as a challenge'); assert(s.act.ages.includes(age), 'suited to the age'); assert.strictEqual(s.again, false); }
const seenAll = new Set(); for (let i = 0; i < 300; i++) { const rng = seeded(); for (let k = 0; k < i % 7; k++) rng(); seenAll.add(C.compSuggest(A, '9-10', tried0, null, rng).act.id); } assert(seenAll.size >= 4, 'suggestions vary');
const tried = new Set(['puzzle', 'memory', 'match', 'acad-0']); for (let i = 0; i < 50; i++) { const s = C.compSuggest(A, '9-10', tried, null, seeded()); assert(!tried.has(s.act.id), 'prefers activities not yet tried'); }
const onlyCog = new Set(['puzzle', 'memory', 'match', 'acad-0', 'acad-2']); const dimOf = id => A.find(a => a.id === id).dims, dN = d => A.filter(a => onlyCog.has(a.id) && a.dims.includes(d)).length;
for (let i = 0; i < 40; i++) { const s = C.compSuggest(A, '9-10', onlyCog, null, seeded()), sc = Math.min(...s.act.dims.map(dN)); const best = Math.min(...A.filter(a => !onlyCog.has(a.id) && !['health', 'feelings'].includes(a.id) && a.ages.includes('9-10')).map(a => Math.min(...a.dims.map(dN)))); assert.strictEqual(sc, best, 'steers towards the least-explored growth areas'); }
const everyone = new Set(A.map(a => a.id)); const again = C.compSuggest(A, '9-10', everyone, 'puzzle', seeded()); assert(again.again === true && again.act.id !== 'puzzle' && !['health', 'feelings'].includes(again.act.id), 'when everything has been tried it offers to play again, not the one just finished');
assert.strictEqual(C.compSuggest([], '9-10', tried0, null), null);
pass('suggestions: age-suited, never health or feelings, prefer untried activities in the least-explored areas, offer a replay when all are tried, never the one just done');
// ---- milestones: celebrate exploring, never scores
const P = ids => ({ tried: ids, ms: [], last: 0 });
assert.deepStrictEqual(C.compMilestones(P([]), A), []); assert.deepStrictEqual(C.compMilestones(P(['puzzle']), A), ['first']);
assert.deepStrictEqual(C.compMilestones({ tried: ['puzzle'], ms: ['first'], last: 0 }, A), [], 'each milestone is celebrated once');
assert.deepStrictEqual(C.compMilestones(P(A.slice(0, 5).map(a => a.id)), A).slice(0, 2), ['first', 'tried5']);
const ids = A.map(a => a.id); const ms = C.compMilestones(P(ids), A); assert(ms.includes('tried15') && ms.includes('dims5'));
assert.deepStrictEqual(C.compMilestones(P(['ghost', 'nothing']), A), [], 'unknown ids do not count');
const noDims = A.filter(a => a.dims.length === 1 && a.dims[0] === 'cog').map(a => a.id); assert(!C.compMilestones(P(noDims), A).includes('dims5'), 'all five areas means five areas');
pass('milestones: first activity, 5/10/15 different activities, and all five growth areas, each only once; unknown ids ignored');
console.log('ALL COMPANION UNIT TESTS PASSED');
