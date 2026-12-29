// Dev-only: films a beating of the hunt (src/scenes/scene7_beat.js) as contact sheets, from the real stage.
//   node tools/film_beat7.js <0|1|2|3> [every] [scale] [from] [to]     M=S|G|F the move he wins with   DEAD=1   SHORT=1 the short version   FLIP=1 he stands on the other side   OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/scene7_red.js', 'scenes/scene7_beat.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 1; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: Math.round(180 * S), height: Math.round(330 * S) } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([n, every, S, from, to, m, dead, flip, short]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st, lab = '';
    E.scene('demo', { enter() { st = R.Stage.create({ sfx(n) { lab += ' ' + n; }, getFloorY: () => E.lay.floorY, getArena: () => ({ y: 0, h: E.H }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(8, { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] } }); if (flip) { st.p.x = 130; st.r.x = 70; } for (let i = 0; i < 90; i++) tick(16);
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = E.H * k; o.getContext('2d').drawImage(c, 0, 0, 180 * s, E.H * s, 0, 0, o.width, o.height); return o; };
    let done = false, k = 0; const fr = [];
    E.co(function* () { yield* st.beat(n, { m, dead, short, hit() { lab += '*'; } }); yield 0.2; done = true; });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) { fr.push([pic(S), (k / 60).toFixed(2) + lab]); lab = ''; } k++; }
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '11px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, w, 14); g.fillStyle = '#fd8'; g.fillText(l.slice(0, w / 6.7 | 0), x + 2, y + 11); });
    return [o.toDataURL('image/jpeg', 0.85), (done ? '' : 'NEVER ENDED ') + (k / 60).toFixed(1) + 's', o.width + 'x' + o.height];
  }, [+a[0] || 0, +a[1] || 12, S, +a[3] || 0, +a[4] || 1e9, process.env.M || 'S', !!process.env.DEAD, !!process.env.FLIP, !!process.env.SHORT]);
  const f = path.join(out, 'beat_' + (+a[0] || 0) + (process.env.SHORT ? 's' : '') + '_' + (+a[3] || 0) + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
