// Dev-only: films the scene of the ruthless as a contact sheet, from the real stage.
//   node tools/film_red7.js <path> [every] [scale] [from] [to]
//   path: who opens it and with what, then one step a link: pS:pS.rG.c.pF   pS = you win with S, rG = he wins with G, c = a clash, o = out (let it fall, or give way),
//   a ! behind a step: it falls at once and kills.   K=0.55 how far the place has come   OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/scene7_red.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 2; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([seq, every, S, from, to, flip, STAGE_K]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st;
    E.scene('demo', { enter() { st = R.Stage.create({ sfx() {}, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    const ka = { heat: 0, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] }; st.setAct(8, { souls: 40, k: +(STAGE_K) || 0.55, karma: ka }); if (flip) { st.p.x = 150; st.r.x = 220; } for (let i = 0; i < 90; i++) tick(16);
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, 180 * s, L.arenaH * s, 0, 0, o.width, o.height); return o; };
    let lab = '', done = false, k = 0, t0 = 0; const fr = [], marks = [], [op, rest] = seq.split(':');
    const c = { hit() { lab += '*'; }, fall() { lab += '!'; }, hurt() { lab += 'X'; } }, mark = n => { marks.push(n + ' ' + ((k - t0) / 60).toFixed(2) + 's'); t0 = k; };
    E.co(function* () {
      let i = 0, side = op[0], x, q; lab = 'open ' + op; const T = st.red; const time = n => { ka.time = n > 2 ? 0.2 : 1 - n / 4; ka.heat = side === 'r' ? 3 : 1; };
      c.mark = n => { lab += n; }; time(0); yield* T.open(side, op[1], c); mark('open'); T.freeze(0, side, op[1]); lab = 'POSE 0' + side; yield 0.5; t0 = k;
      for (x of (rest || '').split('.').filter(Boolean)) {
        lab = i + ' ' + x;
        if (x === 'o') { if (side === 'p') yield* T.fall(i, 'r', c); else yield* T.give(i, c); mark(lab); break; }
        q = side; if (x !== 'c') side = x[0]; yield* T.link(i, side, x === 'c' ? null : x[1], q, c); mark(lab); i++;
        if (i > 3 || x[2] === '!') { t0 = k; lab = 'fall'; c.dead = x[2] === '!'; yield* T.fall(-1, side === 'p' ? 'r' : 'p', c); mark('fall'); break; }
        time(i); T.freeze(i, side); lab = 'POSE ' + i + side; yield 0.5; t0 = k;
      }
      yield 0.3; done = true;
    });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) fr.push([pic(S), k + ' ' + lab]); k++; }
    if (!done) marks.push('NEVER ENDED');
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '12px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#fd8'; g.fillText(l, x + 4, y + 13); });
    return [o.toDataURL('image/jpeg', 0.85), marks.join(' | '), o.width + 'x' + o.height];
  }, [a[0] || 'pS:pS.pS.pS.pS', +a[1] || 8, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, +process.env.K || 0]);
  const f = path.join(out, 'red_' + (a[0] || 'pS:pS.pS.pS.pS').replace(/\W/g, '') + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
