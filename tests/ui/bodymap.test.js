const { load, tick, assert, pass } = require('./load');
const ev = (w, source) => w.eval(source);
const plain = value => JSON.parse(JSON.stringify(value));
const app = w => w.document.querySelector('#app');
const choice = (w, key) => app(w).querySelector('[data-hj-focus="' + key + '"]');
const marks = w => plain(ev(w, 'ST.bm'));

async function boot(age, lang = 'ar') {
  const w = load('index.html', { fullScripts: true });
  await tick();
  ev(w, `ST.ab=${JSON.stringify(age)}; ST.lang=${JSON.stringify(lang)}; enter('health')`);
  return w;
}

function svg(w) {
  const body = w.document.querySelector('#bmsvg');
  body.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 400 });
  return body;
}

function gesture(w, points) {
  const body = svg(w);
  const send = (type, [x, y]) => body.dispatchEvent(new w.MouseEvent(type, {
    clientX: x, clientY: y, bubbles: true, cancelable: true
  }));
  send('pointerdown', points[0]);
  for (const point of points.slice(1)) send('pointermove', point);
  send('pointerup', points.at(-1));
}

function key(w, name) {
  svg(w).dispatchEvent(new w.KeyboardEvent('keydown', { key: name, bubbles: true }));
}

function advance(w) {
  app(w).querySelector('.hj-actions .hj-primary').click();
}

(async () => {
  for (const age of ['7-8', '9-10', '11-12']) {
    for (const character of ['boy', 'girl']) {
      const w = await boot(age, character === 'boy' ? 'ar' : 'en');
      assert.equal(app(w).querySelectorAll('.hj-zone-option').length, 7);
      assert(app(w).querySelector('.hj-zone-privacy') && app(w).querySelector('.hj-safety'));
      choice(w, 'hj-character-' + character).click();
      const expected = side => `health-art/map-${age}-${character}-${side}.webp`;
      assert.equal(app(w).querySelector('.hj-zone-art image').getAttribute('href'), expected('front'));
      choice(w, 'zone-pin-stomach-0').click();
      choice(w, 'zone-pin-chest-0').click();
      choice(w, 'zone-pin-arms-1').click();
      assert.equal(choice(w, 'zone-pin-arms-0').getAttribute('aria-pressed'), 'true');
      assert.deepStrictEqual(plain(ev(w, 'ST.a')), ['stomach','chest','arms']);
      choice(w, 'zone-back').click();
      assert.equal(app(w).querySelector('.hj-zone-art image').getAttribute('href'), expected('back'));
      assert.equal(choice(w, 'zone-pin-stomach-0'), null);
      choice(w, 'zone-pin-back-0').click();
      advance(w);
      assert.equal(ev(w, 'ST.step'), 1);
      assert.equal(svg(w).querySelector('image').getAttribute('href'), expected('back'));
      assert.equal(svg(w).querySelectorAll('.hj-area-ring').length, 3);
      assert.equal(marks(w).tool, age === '7-8' ? 'dot' : 'draw');
      w.bmView('front');
      assert.equal(svg(w).querySelectorAll('.hj-area-ring').length, 4);
      assert.equal(app(w).querySelectorAll('.hj-map-areas li').length, 4);
      assert.deepStrictEqual(w.__errs, []);
      w.close();
    }
  }
  pass('every age and character uses the correct artwork, accessible zones and side-specific marks');

  const w = await boot('11-12');
  choice(w, 'stomach').click();
  advance(w);
  gesture(w, [[100, 200], [100.5, 200.2], [110, 210], [140, 240]]);
  assert.deepStrictEqual(marks(w).front, [[[500, 500], [550, 525], [700, 600]]]);
  assert(svg(w).querySelector('#bmst polyline'));
  w.bmTool('dot');
  gesture(w, [[50, 50]]);
  gesture(w, [[-40, 900]]);
  assert.deepStrictEqual(marks(w).front.slice(1), [[[250, 125]], [[0, 1000]]]);
  w.bmView('back');
  gesture(w, [[90, 140]]);
  assert.equal(marks(w).back.length, 1);
  w.bmUndo();
  assert.equal(marks(w).back.length, 0);
  svg(w).dispatchEvent(new w.Event('focus'));
  assert.equal(w.document.getElementById('bmcur').style.display, 'block');
  key(w, 'ArrowRight');
  key(w, 'ArrowRight');
  key(w, 'Enter');
  assert.deepStrictEqual(marks(w).back, [[[530, 500]]]);
  key(w, ' ');
  for (let i = 0; i < 3; i++) key(w, 'ArrowDown');
  key(w, ' ');
  assert.deepStrictEqual(marks(w).back[1].at(-1), [530, 545]);
  advance(w);
  assert.equal(app(w).querySelectorAll('.hj-pain button').length, 6);
  choice(w, 'pain4').click();
  while (ev(w, 'ST.step') < 6) advance(w);
  const report = plain(ev(w, 'D.reports.at(-1)'));
  assert.deepStrictEqual(report.a, ['stomach']);
  assert.equal(report.bm.fig, '11-12');
  assert.equal(report.pain, 4);
  assert.equal(report.bm.front.length, 3);
  assert.equal(report.bm.back.length, 2);
  assert.deepStrictEqual(w.__errs, []);
  w.close();
  pass('touch and keyboard marks remain on their original side and are saved with the report');
})().catch(error => { console.error(error); process.exitCode = 1; });
