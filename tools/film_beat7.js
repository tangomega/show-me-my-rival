// Dev-only: films a beating of the hunt (src/scenes/scene7_beat.js) as contact sheets, from the real stage.
//   node tools/film_beat7.js <0|1|2|3|5|pin> [every] [scale] [from] [to]     M=S|G|F the move he wins with   DEAD=1   SHORT=1 the short version   FLIP=1 he stands on the other side   OUT=<folder>
//   VIDEO also writes <file>.json, every sound with its time, for tools/sound7.js
//   PIN=1 a beating with bare hands ends at his feet, for the pin
//   BRACE=<seconds into the window> | none (a window, and no tap) | early (0.3 s before it opens): the hold-on (c.brace). The pictures say OPEN, TAP, BRACED or NOT
//   pin (scene7_hands2.js, straight from the end of 5): PRESS=<seconds after he falls on you, none: no press>   WHO=<body>   VIDEO=<file.mp4>: 30 pictures a second, 720 wide, no sound
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/scene7_red.js', 'scenes/scene7_beat.js', 'scenes/scene7_fall.js', 'scenes/scene7_hands.js', 'scenes/scene7_hands2.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), pin = a[0] === 'pin', vid = process.env.VIDEO, S = vid ? 2 : +a[2] || 1, BR = process.env.BRACE || null; fs.mkdirSync(out, { recursive: true });
  let url = null; if (BR === 'early') url = await film('none', null); url = await film(BR === null || BR === 'none' || BR === 'early' ? BR : +BR, url && url[6] - 0.3);
 async function film(brace, early) {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: Math.round(180 * S), height: Math.round(330 * S) } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([n, every, S, from, to, m, dead, flip, short, pin, press, who, vid, end, brace, early]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000, fk = 0; const log = []; R.Audio = { music(n, f) { log.push([Math.round(1000 * fk / 60), 'music', n, f]); }, sfx() {} }; window.requestAnimationFrame = f => { raf = f; return 1; }; let st, lab = '';
    E.scene('demo', { enter() { st = R.Stage.create({ sfx(n, q) { lab += ' ' + n; log.push([Math.round(1000 * fk / 60), 'sfx', n, Object.assign({}, q)]); }, getFloorY: () => E.lay.floorY, getArena: () => ({ y: 0, h: E.H }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(8, { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] } }); if (flip) { st.p.x = 130; st.r.x = 70; } if (who) st.r.who = who; for (let i = 0; i < 90; i++) tick(16);
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = E.H * k; o.getContext('2d').drawImage(c, 0, 0, 180 * s, E.H * s, 0, 0, o.width, o.height); return o; };
    let done = false, k = 0; const fr = [], mov = [];
    if (pin) { const s = flip ? -1 : 1; st.p.x = st.p.px = 90 - 8 * s; st.r.x = st.r.px = 90 + 18 * s; st.p.flip = flip; st.r.flip = !flip; st.kit.pose(st.p, 'slam', 4); st.kit.cam.hold = 90; st.kit.cam.zf = 1.5; for (let i = 0; i < 30; i++) tick(16); }
    let t0 = 0, pressed = false, tO = null, tB = 0; const bc = brace === null ? undefined : { asked() { if (bc.open && tO === null) { tO = E.time; lab += ' OPEN'; } if (pressed || !(typeof brace === 'number' ? tO !== null && E.time - tO >= brace : brace === 'early' && E.time - tB >= early)) return false; pressed = true; lab += ' TAP'; return true; }, done(ok) { lab += ok ? ' BRACED' : ' NOT'; } };
    E.co(function* () { if (pin) { t0 = E.time; const r = yield* R.Pin7.create(st).play({ dead, kick() { lab += ' KICK'; }, asked() { if (press !== null && !pressed && E.time - t0 >= press) { pressed = true; lab += ' PRESS'; return true; } return false; } }); lab += ' ' + r; } else { tB = E.time; yield* st.beat(n, { m, dead, short, pin: end, brace: bc, hit() { lab += '*'; } }); } yield 0.4; done = true; });
    while (!done && k < 3000) { fk = k; tick(1000 / 60); if (vid && k % 2 === 0) mov.push(pic(2).toDataURL('image/png')); if (k >= from && k <= to && (k - from) % every === 0) { fr.push([pic(S), (k / 60).toFixed(2) + lab]); lab = ''; } k++; }
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '11px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, w, 14); g.fillStyle = '#fd8'; g.fillText(l.slice(0, w / 6.7 | 0), x + 2, y + 11); });
    return [o.toDataURL('image/jpeg', 0.85), (done ? '' : 'NEVER ENDED ') + (k / 60).toFixed(1) + 's', o.width + 'x' + o.height, mov, log.filter(a => a[0] > 0 || a[1] === 'sfx'), k, tO === null ? 0 : tO - tB];
  }, [+a[0] || 0, +a[1] || 12, S, +a[3] || 0, +a[4] || 1e9, process.env.M || 'S', !!process.env.DEAD, !!process.env.FLIP, !!process.env.SHORT, pin, process.env.PRESS ? +process.env.PRESS : null, process.env.WHO || (pin || +a[0] > 3 ? 'k8b' : ''), !!vid, !!process.env.PIN, brace, early]);
  await b.close(); return url;
 }
  if (vid) {
    const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'film')); url[3].forEach((u, i) => fs.writeFileSync(path.join(d, String(i).padStart(5, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64'))); fs.mkdirSync(path.dirname(vid), { recursive: true });
    require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(d, '%05d.png'), '-vf', 'scale=720:-2:flags=neighbor', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', vid]); fs.rmSync(d, { recursive: true }); fs.writeFileSync(vid.replace(/\.mp4$/, '') + '.json', JSON.stringify({ frames: url[5], audio: url[4] })); console.log(vid, url[3].length / 30 + 's');
  }
  const f = path.join(out, 'beat_' + (pin ? 'pin' + (process.env.PRESS || '') : +a[0] || 0) + (process.env.SHORT ? 's' : '') + (BR ? '_b' + BR : '') + '_' + (+a[3] || 0) + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1], BR ? 'window at ' + url[6].toFixed(2) + ' s' : '');
})();
