// SHOW ME MY RIVAL - the seventh fight played with a thumb, in a real browser.
//
//   node tools/test_taps.js [index.html]
//
// The other tests press keys. A tap that chooses a move once also counted as "skip the scene that follows", so on a phone
// nearly every long scene of fight 7 was over in a tenth of a second. Asserts: a scene that follows a tapped move plays to
// its end, also when the help page was opened and tapped away just before, and a tap made while it plays still skips it.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const URL0 = 'http://game.test/', FILE = process.argv[2] || path.join(__dirname, '..', 'index.html');
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL ' + m); } }

function setup(seed) {                           // a stepped clock and fixed dice
  let q = [], s = seed * 7919 >>> 0, t = 0;
  window.requestAnimationFrame = f => { q.push(f); return q.length; };
  window.__frames = n => { while (n-- > 0) { const a = q; q = []; t += 1000 / 60; a.forEach(f => f(t)); } return t; };
  window.__time = () => t;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  window.AudioContext = window.webkitAudioContext = undefined;
}

function play(o) {
  const R = RIVAL, G = R.Game, f = window.__frames, peek = () => (R.Engine.sceneName === 'duel' && R.Scenes.duel.peek()) || {};
  G.meta.seenTutorial = true;
  const run = G.run = R.Run.create(G.meta, { seed: o.seed, now: 1e12, form: [1, 6, 3, 4], anyBoss: true }), scenes = [];
  for (let i = 0; i < 6; i++) {
    const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0;
    Object.assign(run.seg, { kill: 'SSGSFS'[(i + o.seed) % 6], turns: 8 }); R.Run.endDuel(run, G.meta, 'p', null);
    if (run.offer.doors) R.Run.takeDoor(run, run.offer.doors[0]);
    R.Run.pick(run, run.offer.choices[0], G.meta);
  }
  run.pHp = run.pMaxHp; R.Run.startDuel(run); G.save();
  const create = R.Stage.create;
  let st, live = 0;
  R.Stage.create = function () {                 // notes every long scene: how long it played and whether it was cut short
    const quick = (st = create.apply(this, arguments)).quick;
    st.quick = function* (gen) {
      if (!gen || st.long) { yield* quick(gen); return; }
      const t = window.__time(), it = quick(gen); let r, cut = false;
      live++;
      while (!(r = it.next()).done) { cut = cut || st.skip; yield r.value; }
      live--; scenes.push({ s: (window.__time() - t) / 1000, cut: cut });
    };
    return st;
  };
  R.Engine.go('duel', null, 0);
  function tap(x, y) {
    const c = document.getElementById('game').getBoundingClientRect(), k = c.width / 180;
    for (const t of ['pointerdown', 'pointerup']) {
      window.dispatchEvent(new PointerEvent(t, { pointerId: 1, isPrimary: true, pointerType: 'touch', button: 0, clientX: c.left + x * k, clientY: c.top + y * k, bubbles: true })); f(3);
    }
  }
  const H = R.Engine.H; let n = 0, turn = 0, first;
  while (n++ < 20000 && turn < 12 && !peek().choosing) {
    f(1);
    if (!peek().input) continue;
    f(20); if (turn === 0) { first = scenes.length; scenes.length = 0; }
    if (o.help) { R.Scenes.duel.back(); for (let i = 0; i < 9 && peek().book; i++) tap(90, H / 2); }
    turn++; run.duel.p.hp = 20;
    const L = ['S', 'G', 'F'].filter(x => peek().legal[x]);
    tap({ S: 32, G: 90, F: 148 }[L[(turn * 7 + o.seed) % L.length]], H - 25);
    for (let i = 0; i < 3000 && !peek().input && !peek().choosing; i++) { f(1); if (o.hurry && live && i > 40) { tap(90, H / 2); f(20); } }
  }
  return { turn: turn, first: first, scenes: scenes };
}

(async () => {
  const html = fs.readFileSync(FILE, 'utf8');
  const go = async (o, more = 3) => {             // a fight that is over before any long scene came shows nothing: another one is played, three times at most
    const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 360, height: 660 } });
    page.on('pageerror', e => ok(false, 'page error: ' + e.message));
    await page.addInitScript(setup, o.seed);
    await page.route('**/*', r => r.request().url() === URL0 ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await page.goto(URL0);
    const r = await page.evaluate(play, o); await browser.close();
    console.log(JSON.stringify(o) + ': ' + r.turn + ' turns, scenes ' + r.scenes.map(x => x.s.toFixed(1) + ' s' + (x.cut ? ' (cut)' : '')).join(', '));
    if (!r.scenes.length && more) return go(Object.assign({}, o, { seed: o.seed + 10 }), more - 1);
    ok(r.scenes.length > 0, 'a long scene is seen');
    return r.scenes;
  };
  const jobs = [];                               // each in a browser of its own, three at a time
  for (const seed of [4, 7]) for (const help of [false, true]) jobs.push(async () => ok((await go({ seed, help })).every(x => !x.cut), 'the tap that chooses a move cuts no scene (seed ' + seed + (help ? ', after the help page)' : ')')));
  jobs.push(async () => ok((await go({ seed: 4, hurry: true })).some(x => x.cut), 'a tap while a scene plays goes past it'));
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); }));
  console.log('test_taps: ' + (fails ? 'FAILED ' + fails : 'ALL PASS') + ' - ' + checks + ' checks');
  process.exit(fails ? 1 : 0);
})();
