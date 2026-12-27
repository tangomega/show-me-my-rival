// Dev-only: films the scene of the Storm as a contact sheet, from the real stage.
//   node tools/film_press7.js <path> [every] [scale] [from] [to]
//   path: how it opens, then one step a link: S:S.G.F   w = win with that move; lS = lost to his Strike; c = clash; o = break off, d = the same and it ends him.   S:o  G:F.c.lG
//   WAY=0..2 the road to the edge.   FLIP=1 starts them near the other end of the roof.   OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 2; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([seq, every, S, from, to, flip, WAY]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st;
    E.scene('demo', { enter() { st = R.Stage.create({ sfx() {}, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(2, { souls: 40, k: 0.4 }); st.setWheel({ spokes: 'SGSFBG'.split(''), i: 0 }); if (flip) { st.p.x = 150; st.r.x = 220; } for (let i = 0; i < 90; i++) tick(16);
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, 180 * s, L.arenaH * s, 0, 0, o.width, o.height); return o; };
    let lab = '', done = false, k = 0, t0 = 0; const fr = [], marks = [], [op, rest] = seq.split(':');
    const c = { hit() { lab += '*'; }, fall() { lab += '!'; }, hurt() { lab += 'X'; } }, mark = n => { marks.push(n + ' ' + ((k - t0) / 60).toFixed(2) + 's'); t0 = k; };
    E.co(function* () {
      let i = 0; lab = 'open ' + op; yield* st.storm.open(op, c, WAY); mark('open'); st.storm.freeze(0); lab = 'POSE 0'; yield 0.6; t0 = k;
      for (const x of (rest || '').split('.').filter(Boolean)) {
        lab = i + ' ' + x;
        if (x === 'z') { st.storm.freeze(0); yield* st.storm.bolt({ o: { hit: c.hit } }); mark(lab); break; } else if (x === 'c') yield* st.storm.clash(i, 'S', c); else if (x === 'o' || x === 'd') { c.dead = x === 'd'; yield* st.storm.out(i, c); mark(lab); break; } else if (x[0] === 'l') { yield* st.storm.lose(i, x[1], c); mark(lab); break; } else { yield* st.storm.win(i, x, c); i++; }
        mark(lab); if (i > 2) break; st.storm.freeze(i); lab = 'POSE ' + i; yield 0.6; t0 = k;
      }
      yield 0.3; done = true;
    });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) fr.push([pic(S), k + ' ' + lab]); k++; }
    if (!done) marks.push('NEVER ENDED');
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '12px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#fd8'; g.fillText(l, x + 4, y + 13); });
    return [o.toDataURL('image/jpeg', 0.85), marks.join(' | '), o.width + 'x' + o.height];
  }, [a[0] || 'S:S.S.S', +a[1] || 8, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, +process.env.WAY || 0]);
  const f = path.join(out, 'press_' + (a[0] || 'S:S.S.S').replace(/\W/g, '') + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
