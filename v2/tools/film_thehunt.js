// Dev-only: plays the Hunt (v2/hunt.html) on a stepped clock and lays its pictures on a sheet. node v2/tools/film_thehunt.js key=value ...
//   (with video=1 the sound calls are written too, as out.plan.json for v2/tools/night/film_audio.js)
//   out=/tmp/x.png   stage=1..5   seed=7   every=6 (a picture every so many 1/60 s)   from=0 to=20 (seconds of play that go on the sheet)   cols=12   size=180x360   x=1 (picture scale, 2 for looking closely)
//   play=SF,GG,R    the turns: your blow, his blow (his is forced); R or RS: you run from his S. After the last one the page stops.   bot=1: a simple bot plays on to the end of the stage
//   set='{"open":["S"],"hp":4,"swords":1}'   changes the state before the first turn (held: "S" puts him on the ground)
//   wait=9    seconds he is kept waiting before every choice
//   film=3    which beating he gives in this stage, and which you give him
//   scene=sun   last stage: how the sword goes in (its name in hunt_turn3.js or hunt_turn4.js)
//   rest=300   how many 1/60 s it goes on after the last turn (45), to see how they stand
//   quick=1   skips the opening and the card      frames=1  writes single pictures out-0001.png instead of a sheet
//   want=h_furrow   the phrase(s) that are to be played, by name      seen=hunt.fallS   what has been seen before (short versions)
//   scars=2,4   what the place already bears (R.HuntPlace.scar), harm=2 how much of it is broken      chase=strobe   which chase
//   probe=1   writes out.json instead: where the two bodies really are in every picture (v2/tools/night/placed_probe.js, judged by placed.js hunt=1)
//   video=1   writes out.mp4 (no sound), 60 pictures a second
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { out: '/tmp/hunt.png', stage: '1', seed: '7', every: '6', from: '0', to: '20', cols: '12', size: '180x360', x: '1', play: '', set: '', quick: '', bot: '', frames: '', video: '', rest: '', wait: '', film: '', want: '', seen: '', scars: '', harm: '', probe: '', chase: '', scene: '', page: path.resolve(__dirname, '../hunt.html') };
for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (i < 0 || !(a.slice(0, i) in o)) { console.error('unknown: ' + a); process.exit(1); } o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), [w, h] = o.size.split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +o.x }), errs = [];
  p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +o.seed * 77 + 1);
  await p.goto('file://' + o.page + '?seed=' + o.seed + '&stage=' + o.stage); await p.waitForTimeout(200);
  await p.evaluate(o => {
    const R = RIVAL, sc = R.Scenes.hfight, D = window.D = { k: 0, n: 0, pics: [], end: false, log: [], play: o.play ? o.play.split(',') : [], stopAt: 0 };
    R.HuntGame.log = r => D.log.push([(D.k / 60).toFixed(1), (r.p || 'run') + ':' + r.r, r.won, r.ev.join('+'), 'hp ' + sc.F.hp + ' swords ' + sc.F.swords + (sc.F.both ? ' mine ' + sc.F.mine : '')].join(' '));
    D.au = []; for (const f of ['sfx', 'music', 'place', 'sour', 'pummel', 'beat', 'heat', 'duck']) if (typeof R.Audio[f] === 'function') { const h = R.Audio[f]; R.Audio[f] = function (...a) { D.au.push([D.k, f, ...a.map(x => x === undefined ? null : x && typeof x === 'object' ? Object.assign({}, x) : x)]); return h.apply(this, a); }; }
    if (o.quick) for (const id in R.HuntMoves.enter) R.HuntMoves.enter[id] = function* () { yield 0.01; };
    if (o.scene) R.HuntTurn.only = o.scene;
    if (o.film) { const d = R.HuntStages[+o.stage - 1]; d.film = [+o.film]; if (d.pay) d.pay.n = [+o.film]; }
    if (o.seen) for (const s of o.seen.split(',')) R.Save.data.seen[s] = true;
    if (o.want) { const w = o.want.split(','), st = R.Classic.stage; R.Classic.stage = function () { const S = st.apply(this, arguments), ex = S.exchange; let n = 0; S.want = w; S.exchange = (r, x) => ex(r, Object.assign({}, x, { id: w[n++ % w.length] })); return S; }; R.Scenes.hfight.stage && R.Engine.go('hfight', R.Scenes.hfight.o); }
    const setUp = () => { if (!o.set) return; const q = JSON.parse(o.set); for (const k in q) sc.F[k] = q[k]; sc.shed(); if (q.held) sc.stage.held = true; sc.view = R.Hunt.clone(sc.F); };
    window.tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; if (f) f(window.__now); D.k++;
      if (R.Engine.sceneName !== 'hfight') { if (D.n && !D.stopAt) D.stopAt = D.k + 60; }
      else if (sc.cardLines && sc.taps === 0 && (o.quick || D.k % 90 === 0)) sc.key('x');
      else if (sc.choosing) { if (D.k % 60 === 0) sc.key(o.play.slice(-1) || 'S'); }
      else if (sc.picking && sc.choice === null && !D.wait) { D.wait = o.wait ? Math.round(+o.wait * 60) : o.quick ? 6 : 40; if (!D.n) { setUp(); if (o.scars) o.scars.split(',').forEach(n => R.HuntPlace.scar(+n)); if (o.harm) R.HuntPlace.extra = +o.harm; if (o.chase) R.HuntChase.next = o.chase; } }
      else if (D.wait && --D.wait === 0) { const t = D.play[D.n]; let c; if (t) { c = t[0] === 'R' ? 'run' : t[0]; if (t[1]) sc.F.now.k = t[1]; } else if (o.bot) { const N = R.Hunt, F = sc.F; let best = -99; for (const k of N.kinds(F.p.hand)) { let v = 0; for (const j of N.kinds(F.r.hand)) v += N.value(F, k, j); v += Math.random(); if (v > best) { best = v; c = k; } } } else { if (!D.stopAt) D.stopAt = D.k + (+o.rest || 45); return; }
        D.n++; if (c !== 'run' && !(sc.F.p.hand[c] > 0)) sc.F.p.hand[c] = 1; if (!(sc.F.r.hand[sc.F.now.k] > 0)) sc.F.r.hand[sc.F.now.k] = 1; sc.choice = c; }
      if (D.stopAt && D.k >= D.stopAt) D.end = true; };
    window.shot = () => { const g = document.getElementById('game'), c = document.createElement('canvas'); c.width = innerWidth * o.x; c.height = innerHeight * o.x; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(g, 0, 0, c.width, c.height); return c; };
    window.run = (n, every, from, to) => { const out = []; for (let i = 0; i < n && !D.end && D.k < to; i++) { tick(); if (D.k >= from && D.k % every === 0) { const c = shot(); if (o.frames || o.video) out.push(c.toDataURL('image/jpeg', 0.92)); else D.pics.push([c, D.k]); } } return { out, end: D.end || D.k >= to, k: D.k }; };
    window.sheet = () => { const C = +o.cols, a = D.pics, W = a[0][0].width + 3, H = a[0][0].height + 11, c = document.createElement('canvas'); c.width = W * Math.min(C, a.length); c.height = H * Math.ceil(a.length / C); const x = c.getContext('2d'); x.fillStyle = '#444'; x.fillRect(0, 0, c.width, c.height); x.font = '10px monospace'; x.fillStyle = '#ff0'; a.forEach((q, i) => { x.drawImage(q[0], (i % C) * W, Math.floor(i / C) * H + 11); x.fillText((q[1] / 60).toFixed(2), (i % C) * W + 2, Math.floor(i / C) * H + 9); }); return c.toDataURL('image/png'); };
  }, o);
  if (o.probe) { await p.evaluate("window.K = { scene: 'hfight' }; window.stepTo = null;"); await p.evaluate(fs.readFileSync(path.join(__dirname, 'night/placed_probe.js'), 'utf8')); }
  const every = o.video ? 1 : +o.every, base = o.out.replace(/\.\w+$/, ''); let r, n = 0, ff = null;
  if (o.video) ff = cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-pix_fmt', 'yuv420p', '-crf', '16', base + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  do { r = await p.evaluate(([n, e, f, t]) => run(n, e, f, t), [120, every, +o.from * 60, +o.to * 60]); for (const u of r.out) { const d = Buffer.from(u.split(',')[1], 'base64'); if (ff) { if (!ff.stdin.write(d)) await new Promise(q => ff.stdin.once('drain', q)); } else fs.writeFileSync(base + '-' + String(++n).padStart(4, '0') + '.jpg', d); } } while (!r.end && errs.length < 6);
  if (ff) { ff.stdin.end(); await new Promise(q => ff.on('close', q)); }
  else if (o.probe) fs.writeFileSync(base + '.json', JSON.stringify({ probe: await p.evaluate(() => K.probe) }));
  else if (!o.frames) fs.writeFileSync(o.out, Buffer.from((await p.evaluate(() => sheet())).split(',')[1], 'base64'));
  if (o.video) { const k0 = Math.round(+o.from * 60), a = await p.evaluate(() => D.au); fs.writeFileSync(base + '.plan.json', JSON.stringify({ n: r.k - k0, audio: a.map(q => [Math.max(0, q[0] - k0), ...q.slice(1)]).filter((q, i) => a[i][0] >= k0 || q[1] === 'music') })); }
  console.log((await p.evaluate(() => D.log)).join('\n')); console.log('played ' + (r.k / 60).toFixed(1) + ' s, errors: ' + (errs.length ? errs.slice(0, 3).join('\n').slice(0, 1500) : 'none')); await b.close(); process.exit(errs.length ? 1 : 0);
})();
