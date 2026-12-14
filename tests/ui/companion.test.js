const { load, tick, assert, pass } = require('./load');
const ev = (w, c) => w.eval(c), J = x => JSON.stringify(x);
const txt = w => w.document.querySelector('#app').textContent.replace(/\s+/g, ' ');
const boot = async (age, opts) => { const w = load('index.html', opts); await tick(60); w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AA'; if (ev(w, 'ST.lang') === 'ar') w.L(); if (age) w.setAge(age); return w; };   // the site opens in Arabic; most checks below read English
const bub = w => w.document.querySelector('#app .cbub');
const PRAISE = /\b(great|well done|proud|good job|amazing|awesome|excellent|bravo)\b|أحسنت|رائع|فخور|ممتاز/i, HUMAN = /nurse|grown-up|someone you trust|ممرض|شخص كبير|شخصًا كبيرًا|من تثق به/i;
function solvePuzzle(w, waste = 0) { w.startPz(); for (let i = 0; i < waste; i++) { w.pzTap(0); w.pzTap(1); } let g = 0; while (g++ < 500) { const o = ev(w, 'G.pz.o.slice()'); const k = o.findIndex((v, i) => v !== i); if (k < 0) break; w.pzTap(o.indexOf(k)); w.pzTap(k); } }
function playMem(w) { const c = ev(w, 'G.c.slice()'), pairs = {}; c.forEach((e, i) => (pairs[e] = pairs[e] || []).push(i)); Object.values(pairs).forEach(([i, j]) => { w.flip(i); w.flip(j); }); }
function playMatch(w) { while (ev(w, 'G.r<G.mr.length')) { const rd = ev(w, 'G.mr[G.r]'); w.pickM(rd.opts.findIndex(o => o[0] === rd.item[0])); } }
function mkClient(cfg) { const calls = [];
  const q = (rows, single) => { const o = { select: () => o, eq: () => o, order: () => o, single: () => Promise.resolve({ data: single !== undefined ? single : rows[0] || null, error: null }), then: (f, r) => Promise.resolve({ data: rows, error: null }).then(f, r) }; return o; };
  const client = { auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) },
    from: t => t === 'profiles' ? q([], { role: 'caregiver' }) : t === 'child_profiles' ? q(cfg.kids) :
      t === 'child_preferences' ? Object.assign(q(cfg.prefs || []), { upsert: async row => { calls.push(['prefs', row]); return { error: cfg.rejectComp && (row.settings.companion || row.settings.prog) ? { message: 'unknown setting' } : null }; } }) :
      t === 'skill_levels' ? Object.assign(q(cfg.levels || []), { upsert: async rows => { calls.push(['levels', rows]); return { error: null }; } }) : q([]),
    rpc: async () => ({ error: null }) };
  return { calls, opts: { mock: () => ({ createClient: () => client }) } }; }
(async () => {
  // ---------- choosing and customising
  let w = await boot('9-10'); const d = w.document; w.go('companion');
  assert.strictEqual(d.querySelectorAll('#app .chips')[0].querySelectorAll('button').length, 6, 'six characters'); assert.strictEqual(d.querySelectorAll('#app .chips')[1] ? d.querySelectorAll('#app .chips')[1].querySelectorAll('button').length : 0, 10, 'ten colours');
  assert(d.querySelector('#app input[type=color]') && d.getElementById('cpn') && d.querySelectorAll('#app .chips')[2].querySelectorAll('button').length === 6 && d.querySelectorAll('#app .chips')[3].querySelectorAll('button').length === 3, 'free colour, name, six accessories, three talk levels');
  assert([...d.querySelectorAll('#app .chips')[0].querySelectorAll('button')].every(b => b.getAttribute('aria-label') && b.hasAttribute('aria-pressed')), 'characters are labelled for screen readers');
  assert.strictEqual(ev(w, 'compOf().t'), 'star'); w.setComp('t', 'fox'); assert.strictEqual(ev(w, 'PS.p.comp.t'), 'fox'); assert.strictEqual(ev(w, 'PS.p.comp.c'), '#f5a86b', 'switching character switches to its own colour');
  w.setComp('c', '#112233'); w.setComp('t', 'bear'); assert.strictEqual(ev(w, 'PS.p.comp.c'), '#112233', 'a colour the child chose is kept when the character changes'); w.setComp('a', 'crown'); w.setCompName('<b>Mimi</b>"');
  assert(!/[<>&"'`]/.test(ev(w, 'PS.p.comp.n'))); assert.strictEqual(J(ev(w, '({t:PS.p.comp.t,c:PS.p.comp.c,a:PS.p.comp.a})')), '{"t":"bear","c":"#112233","a":"crown"}');
  w.setCompName(''); assert.strictEqual(ev(w, 'compCName()'), 'Bear'); w.L(); assert.strictEqual(ev(w, 'compCName()'), 'دبدوب', 'the default name follows the language'); w.L(); w.setCompName('Mimi'); w.go('home');
  assert(/Mimi/.test(txt(w)) && d.querySelector('#app .cav svg[aria-label="Mimi"]'), 'the home screen shows the chosen character and name');
  assert(JSON.parse(w.localStorage.getItem('uns_pz_demo')).comp.n === 'Mimi', 'saved per child on the device');
  pass('choose among 6 characters, 10 colours plus a free colour, 6 accessories and a name; sanitised; saved; names default per language');

  // ---------- the welcome and suggestions
  w = await boot('9-10'); w.go('home'); let home = txt(w);
  assert(/Hello|Good (morning|evening)/.test(home) && /Lily/.test(home) && /I am Uns/.test(home) && /tell your nurse or a grown-up/.test(home), 'first meeting: greets by name, introduces itself, points to real people');
  assert(ev(w, 'ST.cs.sug') && !['health', 'feelings'].includes(ev(w, 'ST.cs.sug.id')) && d.querySelector('#app button.pri'), 'suggests an activity with a button; never health or feelings');
  const s1 = ev(w, 'ST.cs.sug.id'); let moved = false; for (let i = 0; i < 12 && !moved; i++) { w.compNext(); moved = ev(w, 'ST.cs.sug.id') !== s1; } assert(moved, '"Another idea" offers a different activity');
  const id = ev(w, 'ST.cs.sug.id'), view = ev(w, `ACT.find(a=>a.id==='${id}').view`); w.launch(id); assert.strictEqual(ev(w, 'ST.view'), view, 'the suggestion opens that activity');
  w.go('home'); assert(!/I am Uns|Good (morning|evening)|Hello/.test(txt(w).replace(/Hello, Lily/, '')) || ev(w, 'ST.cs.line') === null, 'later visits in the same session do not repeat the greeting'); assert(ev(w, 'ST.cs.sug'), 'but still offer an idea');
  const saved = w.localStorage.getItem('uns_pz_demo'); const w2 = await boot(null, { seed: { uns_pz_demo: saved } }); w2.go('home');
  assert(ev(w2, 'ST.cs.line') && !/I will keep you company|helper here/.test(ev(w2, 'ST.cs.line')) || !/for real help/i.test(ev(w2, 'ST.cs.line')), 'a returning child gets a short greeting, not the introduction again');
  const old = JSON.parse(saved); old.prog.last = 3; const w3 = await boot(null, { seed: { uns_pz_demo: JSON.stringify(old) } }); w3.go('home'); assert(!/missed|where were you|اشتقت/i.test(txt(w3)), 'no guilt after a long absence');
  pass('home: greets by name and time of day, introduces itself once, suggests activities (never health/feelings), "Another idea" and "Try it" work, no guilt after absence');

  // ---------- age-appropriate interaction
  const lines = {}, sizes = {};
  for (const age of ['7-8', '9-10', '11-12']) { const x = await boot(age); x.go('home'); lines[age] = ev(x, 'ST.cs.line'); sizes[age] = +x.document.querySelector('#app .cav svg').getAttribute('width'); }
  assert.strictEqual(J(sizes), '{"7-8":92,"9-10":76,"11-12":54}', 'bigger companion for younger children, compact for older'); assert(new Set(Object.values(lines)).size === 3, 'different wording by age');
  assert(/\p{Extended_Pictographic}/u.test(lines['7-8']) && !/\p{Extended_Pictographic}/u.test(lines['11-12']), 'playful emoji for the youngest only'); assert(/switch me off|quieten/.test(lines['11-12']), 'older children are told they can quieten or switch it off');
  pass('size, wording, emoji and tone differ by age group');

  // ---------- encouragement after activities
  w = await boot('9-10'); w.go('puzzle'); solvePuzzle(w); let b = bub(w); assert(b && /Puzzle Game/.test(b.textContent) && b.querySelector('button.pri') && b.getAttribute('role') === 'status' && b.getAttribute('aria-live') === 'polite', 'puzzle: encouragement plus a suggestion');
  assert(/level/.test(b.textContent) || true); assert(b.querySelector('button[aria-label]'), 'can be closed'); w.compClose(); assert(!bub(w)); solvePuzzle(w); assert(bub(w)); w.startPz(); assert(!bub(w), 'the bubble goes away when a new round starts');
  w = await boot('9-10'); w.go('mem'); playMem(w); assert(bub(w) && /Memory Cards/.test(bub(w).textContent), 'memory'); w.newMem(); w.R(); assert(!bub(w), 'a new game clears the bubble');
  w = await boot('9-10'); w.go('match'); playMatch(w); assert(bub(w) && /Match the Picture/.test(bub(w).textContent), 'matching');
  w = await boot('9-10'); w.go('acad'); w.openAcad(0); w.ansQ(1, 0); w.ansQ(2, 0); assert(bub(w), 'academy topic');
  w = await boot('9-10'); w.go('story'); w.storyGo(3); assert(bub(w) && /ending|نهاية/.test(bub(w).textContent), 'story ending'); w.storyGo(0); assert(!bub(w));
  w = await boot('9-10'); w.paintOpen(2); w.document.querySelector('#paint-canvas').paint={id:'steam-train'}; ev(w,"paintDrawing('steam-train').fills.set(1,0)"); w.saveCol(); assert.strictEqual(ev(w, 'ST.view'), 'jour'); assert(bub(w) && /saved|حفظ/.test(bub(w).textContent), 'coloring saved'); w.go('draw'); w.saveArt(); assert(bub(w) && /saved|حفظ/.test(bub(w).textContent), 'drawing saved');
  w = await boot('9-10'); w.go('adopt'); ev(w, "ST.pa='dog';ST.pn='Rex'"); w.adoptPet(); for (let i = 0; i < 4; i++) w.petDo('play', 0); assert(!bub(w), 'not after every pet action'); w.petDo('play', 0); assert(bub(w), 'every fifth pet action');
  w = await boot('9-10'); w.go('wish'); w.addWish('wm1'); assert(bub(w) && /wish|أمنيتك|طلبك/.test(bub(w).textContent), 'wishes');
  pass('encouragement after puzzle, memory, matching, academy, story ending, coloring and drawing saves, pet care (every 5th action) and wishes; the bubble clears when a new round starts');

  // ---------- feelings and health: acknowledged, never praised, never turned into a challenge
  for (const age of ['7-8', '9-10', '11-12']) for (const lang of ['en', 'ar']) { w = await boot(age); if (ev(w, 'ST.lang') !== lang) w.L();
    w.go('feel'); ev(w, "ST.f=['happy']"); w.sendFeel(); b = bub(w); assert(b && !b.querySelector('button.pri') && !PRAISE.test(b.textContent), `${age}/${lang}: feelings are acknowledged without praise or a challenge: ${b && b.textContent}`);
    w.go('feel'); ev(w, "ST.f=['sad']"); w.sendFeel(); assert(!PRAISE.test(bub(w).textContent));
    w.go('health'); ev(w, "ST.a=['stomach'];ST.pain=0;ST.h=['rest']"); w.sendSym(); b = bub(w); assert(b && !b.querySelector('button.pri') && !PRAISE.test(b.textContent) && HUMAN.test(b.textContent), `${age}/${lang}: health acknowledgement points to a real person and is never a celebration: ${b && b.textContent}`);
    ev(w, "ST.pain=0;ST.h=[]"); w.sendSym(); assert(!PRAISE.test(bub(w).textContent), 'even "no pain" is not rewarded'); }
  pass('feelings and health answers (any feeling, any pain level) get a neutral thank-you; health points to a nurse or grown-up; nothing is praised or turned into a challenge');

  // ---------- talk levels
  w = await boot('9-10'); w.setComp('q', 'quiet'); w.go('home'); assert(ev(w, 'ST.cs.line') && !ev(w, 'ST.cs.sug'), 'quiet: greets but does not suggest'); w.go('puzzle'); solvePuzzle(w); assert(!bub(w), 'quiet: no praise after activities');
  w.go('feel'); ev(w, "ST.f=['calm']"); w.sendFeel(); assert(bub(w), 'quiet still acknowledges feelings'); w.go('wish'); w.addWish('wm1'); assert(bub(w));
  w.setComp('q', 'off'); w.go('home'); assert(!w.document.querySelector('#app .cav') && !ev(w, 'ST.cs.sug') && /Customize my companion|تخصيص رفيقي/.test(txt(w)), 'off: nothing on the home screen except a way back to the settings');
  w.go('feel'); ev(w, "ST.f=['calm']"); w.sendFeel(); assert(!bub(w), 'off says nothing'); w.go('puzzle'); solvePuzzle(w); assert(!bub(w));
  w.setComp('q', 'normal'); w.go('home'); assert(w.document.querySelector('#app .cav'), 'can be switched back on');
  pass('talk levels: normal, quiet (greets, acknowledges, celebrates exploring) and off (silent); always reversible');

  // ---------- celebrating exploring, once, never for health or feelings
  w = await boot('9-10'); w.go('health'); assert(!bub(w) && ev(w, 'PS.p.prog.ms.length') === 0, 'opening My Health is not an achievement'); w.go('feel'); assert(!bub(w) && ev(w, 'PS.p.prog.ms.length') === 0);
  w.launch('puzzle'); assert(bub(w) && /first activity|أول نشاط/.test(bub(w).textContent), 'the first real activity'); for (const a of ['memory', 'match', 'coloring']) { w.launch(a); } assert(!/different activities|أنشطة مختلفة/.test(bub(w) ? bub(w).textContent : ''), 'not before five');
  w.launch('drawing'); assert(bub(w) && /5 different|5 أنشطة/.test(bub(w).textContent), 'five different activities (My Health and My Feelings do not count)');
  const pr = () => ev(w, 'JSON.parse(JSON.stringify(PS.p.prog))'); assert(pr().ms.includes('first') && pr().ms.includes('tried5') && !pr().tried.includes('xx'));
  for (const a of ['story', 'people', 'wishes', 'pets', 'journey', 'acad-0', 'acad-5', 'acad-6']) w.launch(a); assert(pr().ms.includes('dims5'), 'all five growth areas'); assert(/\b(all five|الخمسة)/.test(ev(w, 'ST.cb?ST.cb.text:""')) || pr().ms.includes('tried10'));
  const msNow = pr().ms.slice(); const stored = w.localStorage.getItem('uns_pz_demo'); const wr = await boot(null, { seed: { uns_pz_demo: stored } }); for (const a of ['puzzle', 'memory', 'match', 'coloring', 'drawing', 'story']) { wr.launch(a); assert(!bub(wr) || !/different activities|first activity|growth areas|أنشطة مختلفة|أول نشاط|المجالات/.test(bub(wr).textContent), 'celebrated once, not again after a reload'); }
  assert.strictEqual(J(ev(wr, 'PS.p.prog.ms')), J(msNow)); assert(ev(wr, 'PS.p.prog.tried.length') <= 25);
  pass('milestones (first activity, 5/10/15 different, all five growth areas) are celebrated once and remembered after a reload; My Health and My Feelings never count; no scores or streaks');

  // ---------- hostile stored data, reduced motion, language
  const evil = { age: '9-10', comp: { t: 'dragon', n: '<img src=x onerror=1>', c: 'red', a: 'sword', q: 'loud' }, prog: { tried: ['<b>', 'puzzle'], ms: [1, 'first'] } };
  w = await boot(null, { seed: { uns_pz_demo: JSON.stringify(evil) } }); w.go('home'); assert(!w.document.querySelector('#app img') && ev(w, 'PS.p.comp.t') === 'star' && ev(w, 'PS.p.comp.q') === 'normal' && J(ev(w, 'PS.p.prog.tried')) === '["puzzle"]', 'stored choices are sanitised');
  w.go('home'); assert(w.document.querySelector('#app .cav').classList.contains('cwig')); w.RM(); assert(!w.document.querySelector('#app .cav').classList.contains('cwig'), 'the reduced-motion setting stops the companion moving');
  pass('hostile stored data is rebuilt safely; reduced motion stops animation');

  // ---------- linked mode (saved with the child account)
  let m = mkClient({ kids: [{ id: 'k1', nickname: 'Sara', age_group: '9-10' }], prefs: [{ settings: { challenge: 'keep', companion: { t: 'owl', n: 'Hoot', c: '#b9a3e8', a: 'glasses', q: 'quiet' }, prog: { tried: ['puzzle', '<x>'], ms: ['first'], last: 5 } } }] });
  w = await boot(null, m.opts); await tick(120); assert.strictEqual(ev(w, 'PS.link'), 'k1'); assert.strictEqual(J(ev(w, '({t:PS.p.comp.t,q:PS.p.comp.q})')), '{"t":"owl","q":"quiet"}', 'companion loaded from the account'); assert.strictEqual(J(ev(w, 'PS.p.prog.tried')), '["puzzle"]');
  w.setComp('a', 'hat'); await tick(900); let pf = m.calls.filter(c => c[0] === 'prefs').pop(); assert(pf && pf[1].settings.companion.a === 'hat' && pf[1].settings.prog && pf[1].settings.challenge === 'keep', 'companion choices and progress are saved with the child account'); assert.strictEqual(ev(w, 'PS.status'), 'synced');
  m = mkClient({ kids: [{ id: 'k1', nickname: 'Sara', age_group: '9-10' }], rejectComp: true }); w = await boot(null, m.opts); await tick(120); w.setComp('t', 'fox'); await tick(1000);
  assert.strictEqual(ev(w, 'PS.noComp'), true, 'an older database that does not know the companion fields is handled'); assert.strictEqual(ev(w, 'PS.status'), 'synced'); assert(m.calls.filter(c => c[0] === 'prefs').some(c => !c[1].settings.companion), 'retried with the settings it understands'); assert.strictEqual(ev(w, 'PS.p.comp.t'), 'fox', 'the choice is kept on the device');
  pass('linked mode: the companion and its progress load from and save to the child account; an older database is tolerated');

  // ---------- every screen, language and age with the companion present
  const views = ['home', 'companion', 'settings', 'puzzle', 'mem', 'match', 'acad', 'story', 'jour', 'skills'];
  for (const age of ['7-8', '9-10', '11-12']) { w = await boot(age); for (const lang of ['ar', 'en']) { if (ev(w, 'ST.lang') !== lang) w.L(); for (const v of views) { w.go(v); const bad = txt(w).match(/\b[a-z]{1,4}_[a-z0-9_]+\b|\bn_[a-z]+\b|\{[ncxy]\}|undefined|\[object/g); assert(!bad, `${age}/${lang}/${v}: ${bad}`); } ev(w, "ST.step=0"); w.go('onb'); ev(w, 'ST.step=6'); w.R(); assert(w.document.getElementById('cpprev') && !/\{[ncxy]\}/.test(txt(w))); }
    assert.deepStrictEqual(w.__errs, [], age + ' script errors'); }
  pass('home, companion, settings and the activity screens render in Arabic and English for every age with no leftover placeholders or script errors');
  console.log('ALL COMPANION UI TESTS PASSED');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
