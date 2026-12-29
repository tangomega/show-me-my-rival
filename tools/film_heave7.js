// Dev-only: films the house of the Toll as a contact sheet, from the real stage.
//   node tools/film_heave7.js <path> [every] [scale] [from] [to]
//   path: who struck when the bell fell, then how hard you push and how hard he does, one pair a pass: p:21.33.12.23   x at the end: the last one is his (or your) last. VARY=0|1 OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['game/scenes7.js', 'scenes/scene7_places.js', 'scenes/scene7_places2.js', 'scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'game/heave7.js', 'scenes/scene7_heave.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 2; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([seq, every, S, from, to, flip, STAGE_K, VARY]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st;
    E.scene('demo', { enter() { st = R.Stage.create({ sfx() {}, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(5, { souls: 40, k: +(STAGE_K) || 0.55 });
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, 180 * s, L.arenaH * s, 0, 0, o.width, o.height); return o; };
    let lab = '', done = false, k = 0, t0 = 0; const fr = [], marks = [], [op, rest] = seq.split(':');
    const c = { hit() { lab += '*'; }, fall() { lab += '!'; }, hurt() { lab += 'X'; } }, mark = n => { marks.push(n + ' ' + ((k - t0) / 60).toFixed(2) + 's'); t0 = k; };
    E.co(function* () {
      if (op === 'scene') { const s = R.Scenes7.get(rest), q = s.cell[0]; lab = rest; yield* st.exchange({ pm: q, rm: q, clash: true, winner: null, dmgP: 0, dmgR: 0, tension: 1, tensionBefore: 0 }, { pm: q, rm: q, act: 5, hit() { lab += '*'; }, scene: { id: s.id, fn: s.fn } }); mark(rest); yield 0.3; done = true; return; }
      const T = st.heave, L = rest.replace('x', '').split('.'), kn = { n: 0 }; T.vary = +VARY; let carry = 0, i; c.count = (a, b) => { lab += ' ' + a + '-' + b; }; c.stays = () => { lab += '='; };
      lab = 'open'; yield* T.open(op[0]); mark('open');
      for (i = 0; i < L.length; i++) {
        const a = +L[i][0], b = +L[i][1], w = a > b ? 'p' : a < b ? 'r' : null, q = { a, b, winner: w, n: w ? 3 + carry : 0 }; carry = w ? 0 : 3 + carry; c.dead = i === L.length - 1 && /x/.test(rest) ? (w === 'p' ? 'p' : 'r') : null; c.kneel = true;
        if (i < 3) { kn.n = i; T.freeze(kn); T.show('SGF'[b - 1]); lab = 'POSE ' + i; yield 0.5; t0 = k; }
        lab = i + '.'; yield* T.pass(i, q, c, i === 3); mark(L[i]); if (c.dead) break; if (i < L.length - 1) { lab = 'back'; yield* T.again(i + 1); mark('back'); }
      }
      if (!c.dead) { lab = 'rise'; yield* T.rise(); mark('rise'); } yield 0.3; done = true;
    });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) fr.push([pic(S), k + ' ' + lab]); k++; }
    if (!done) marks.push('NEVER ENDED');
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '12px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#fd8'; g.fillText(l, x + 4, y + 13); });
    return [o.toDataURL('image/jpeg', 0.85), marks.join(' | '), o.width + 'x' + o.height];
  }, [a[0] || 'p:21.33.12.23', +a[1] || 8, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, +process.env.K || 0, +process.env.VARY || 0]);
  const f = path.join(out, 'heave_' + (a[0] || 'p:21.33.12.23').replace(/\W/g, '') + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
