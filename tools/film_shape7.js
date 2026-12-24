// Dev-only: films the shapes of the Thief as a contact sheet, from the real stage.
//   node tools/film_shape7.js <path> [every] [scale] [from] [to]
//   path: r he hides first, p only you do; then where the one who hides stands and where the cut goes, one pair a cut (S window, G door, F stairs): r:SG.SS.GF.FS
//   x at the end: the last one is his (or your) last. OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['game/scenes7.js', 'scenes/scene7_places.js', 'scenes/scene7_places2.js', 'scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'game/shape7.js', 'scenes/scene7_shape.js', 'scenes/_stage7.js']);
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
    st.setAct(3, { souls: 40, k: +(STAGE_K) || 0.55 });
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, 180 * s, L.arenaH * s, 0, 0, o.width, o.height); return o; };
    let lab = '', done = false, k = 0, t0 = 0; const fr = [], marks = [], [op, rest] = seq.split(':');
    const c = { hit() { lab += '*'; }, fall() { lab += '!'; }, hurt() { lab += 'X'; } }, mark = n => { marks.push(n + ' ' + ((k - t0) / 60).toFixed(2) + 's'); t0 = k; };
    E.co(function* () {
      const T = st.shape; T.vary = VARY; const k7 = { half: 0, n: 0, gone: '', at: '' }, L = rest.replace('x', '').split('.'); let i;
      lab = 'open'; if (op === 'r') { yield* T.open(); mark('open'); } else { k7.half = 1; T.freeze(k7); yield* T.swap(); mark('swap'); }
      for (i = 0; i < L.length; i++) {
        if (!L[i]) continue; const o = { hides: k7.half ? 'p' : 'r', half: k7.half, i: k7.n, place: L[i][0], cut: L[i][1], step: !!k7.at && k7.at !== L[i][0] }; o.found = o.place === o.cut; o.came = !o.found && k7.n === 1; o.done = o.found || o.came;
        if (k7.n) { lab = 'dark'; yield* T.between(k7.half ? false : o.step); mark('dark'); }
        T.freeze(k7); T.show(L[i][2] || o.place, k7.half); lab = 'POSE ' + i; yield 0.6; t0 = k;
        c.dead = i === L.length - 1 && /x/.test(rest) ? (o.found ? (k7.half ? 'r' : 'p') : (k7.half ? 'p' : 'r')) : null; c.kneel = true;
        lab = L[i]; yield* T.cut(o, c); mark(L[i]); if (c.dead) break;
        if (!o.done) { k7.n = 1; k7.gone = o.cut; k7.at = o.place; } else if (!k7.half && i < L.length - 1) { k7.half = 1; k7.n = 0; k7.gone = k7.at = ''; lab = 'swap'; yield* T.swap(); mark('swap'); }
      }
      if (!c.dead) { lab = 'rise'; yield* T.rise(); mark('rise'); } yield 0.3; done = true;
    });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) fr.push([pic(S), k + ' ' + lab]); k++; }
    if (!done) marks.push('NEVER ENDED');
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '12px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#fd8'; g.fillText(l, x + 4, y + 13); });
    return [o.toDataURL('image/jpeg', 0.85), marks.join(' | '), o.width + 'x' + o.height];
  }, [a[0] || 'r:SG.SS.GF.FS', +a[1] || 8, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, +process.env.K || 0, +process.env.VARY || 0]);
  const f = path.join(out, 'shape_' + (a[0] || 'r:SG.SS.GF.FS').replace(/\W/g, '') + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
