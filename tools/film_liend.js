// Dev-only: films a finishing blow of the one lie (src/scenes/scene7_liend.js) as contact sheets, from the real stage.
//   node tools/film_liend.js <S|G|F> [every] [scale] [from] [to]     FLIP=1 it stands on the other side   LIE=1   SKIP=<frame> a tap there   OUT=<folder>
//   node tools/film_liend.js clips <who> <yaw,yaw..> <clip,clip..>   how the clips look, turned
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/scene7_red.js', 'scenes/_stage7.js', 'scenes/scene7_liend.js']);
(async () => {
  const a = process.argv.slice(2), clips = a[0] === 'clips', S = clips ? 1 : +a[2] || 1; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([mv, every, S, from, to, flip, lie, clips, A1, A2, A3, skip]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st, lab = '';
    if (clips) {
      const ys = A2.split(',').map(Number), cs = A3.split(','), K = 5, c = document.createElement('canvas'), g = c.getContext('2d'), st = R.Stage.create({ getFloorY: () => 0, getArena: () => ({ y: 0, h: 300 }) }); c.width = 2 * K * 74; c.height = ys.length * cs.length * 150; g.imageSmoothingEnabled = false; g.fillStyle = '#334'; g.fillRect(0, 0, c.width, c.height); g.font = '11px monospace'; R.Rig7.grain && 0;
      let r = 0; for (const n of cs) for (const y of ys) { const who = R.Lie7End.who(A1), q = st.kit.actor(who, 0, false); q.yaw = y; st.kit.play(q, n); const T = q.def ? q.def.total : 1000; let t = 0, k = 0; for (let i = 0; i <= 60 && k < K; i++) { q.t = T * i / 60; g.save(); g.scale(2, 2); if (i >= k * 59 / (K - 1)) { R.Art.live7(g, q, 34 + k * 74, 62 + r * 75, 1 + i * T / 60000 + r * 100, 0, 0); k++; } else { const z = document.createElement('canvas').getContext('2d'); R.Art.live7(z, q, 0, 0, 1 + i * T / 60000 + r * 100, 0, 0); } g.restore(); } g.fillStyle = '#fd8'; g.fillText(n + ' ' + y + ' ' + q.clip + ' ' + (T / 1000).toFixed(2) + 's', 4, r * 150 + 12); r++; }
      return [c.toDataURL('image/jpeg', 0.9), '', c.width + 'x' + c.height];
    }
    E.scene('demo', { enter() { st = R.Stage.create({ sfx(n) { lab += ' ' + n; }, getFloorY: () => E.lay.floorY, getArena: () => ({ y: 0, h: E.H }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(10, { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 0, broken: null, found: false, lying: false, sign: null, signs: [] } }); if (flip) { st.p.x = 122; st.r.x = 58; } for (let i = 0; i < 90; i++) tick(16);
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = E.H * k; o.getContext('2d').drawImage(c, 0, 0, 180 * s, E.H * s, 0, 0, o.width, o.height); return o; };
    let done = false, k = 0, slow = 0; const fr = [];
    E.co(function* () { yield* R.Lie7End.play({ st: st, kit: st.kit, sfx: st.kit.sfx }, mv, { lie: lie, hurt() { lab += '*'; } }); done = true; });
    while (!done && k < 3000) { const t0 = performance.now(); if (skip && k === skip) st.skip = true; tick(1000 / 60); slow = Math.max(slow, performance.now() - t0); if (k >= from && k <= to && (k - from) % every === 0) { fr.push([pic(S), (k / 60).toFixed(1) + lab]); lab = ''; } k++; }
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '11px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, w, 13); g.fillStyle = '#fd8'; g.fillText(l.slice(0, w / 6.7 | 0), x + 2, y + 10); });
    return [o.toDataURL('image/jpeg', 0.85), (done ? '' : 'NEVER ENDED ') + (k / 60).toFixed(1) + 's, slowest frame ' + slow.toFixed(0) + ' ms', o.width + 'x' + o.height];
  }, [a[0], +a[1] || 30, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, !!process.env.LIE, clips, a[1], a[2], a[3], +process.env.SKIP || 0]);
  const f = path.join(out, clips ? 'liend_clips.jpg' : 'liend_' + a[0] + '_' + (+a[3] || 0) + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
