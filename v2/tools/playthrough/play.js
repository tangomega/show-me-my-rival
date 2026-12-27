// Dev-only: one whole night of the built v2/night.html, played from the title to the mask by a player with one finger, on a stepped clock, as a film with sound needs it.
//   node v2/tools/playthrough/play.js out=/tmp/pt/run seed=7 [film=1 from=0 to=3600] [deeds=break,letup,...] [skill=0.9] [view=360x640] [scale=1]
//   The player knows what the screen shows and nothing more: the blow he shows, what the journal has found out about when he lies, his sign once it is learned, and the goal of the room.
//   Nobody's health is touched. Every press is a pointer event at the place of the button.
//   film=1  writes out.mkv: the pictures from..to (numbers of 1/60 s), without loss. The same seed always gives the same night, so several parts can be filmed side by side.
//   Some rooms move on while they are drawn (the Quarry stands still without), so everything is drawn, about 9 ms a picture. quick=1 leaves the drawing out, to look for a good seed: the same blows, times a little off.
//   out.json: holds: when the player stood reading or thinking [picture, what, how many pictures] (cut.py shortens the long ones); every sound call with its picture number (sound.js makes the sound), the scenes, the log
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { out: '/tmp/pt/run', seed: '7', film: '', from: '0', to: '1e9', deeds: 'break,letup,break,betray,break,break', skill: '0.9', view: '360x640', scale: '1', doors: '', quick: '', stop: '', page: path.resolve(__dirname, '../../night.html') };
for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (i < 0 || !(a.slice(0, i) in o)) { console.error('unknown: ' + a); process.exit(1); } o[a.slice(0, i)] = a.slice(i + 1); }

function player(o) {
  const R = RIVAL, E = R.Engine, N = R.Night, A = R.NightRead, ANS = N.ANS, cv = document.getElementById('game');
  const D = window.D = { k: 0, log: [], au: [], scenes: [], holds: [], end: false, tail: 0, sn: '', wait: 0, key: '', down: null, read: {}, n: 0 };
  let s = +o.seed * 7919 + 5, deep = 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, note = t => D.log.push((D.k / 60).toFixed(1) + ' ' + t);
  [[R.Audio, ''], [R.HuntSound, 'H.']].forEach(([X, pre]) => { for (const f in X) if (typeof X[f] === 'function' && f[0] !== '_') { const g = X[f]; X[f] = function (...a) { if (!deep) { let q; try { q = JSON.parse(JSON.stringify(a.map(x => x === undefined ? null : x))); } catch (e) { q = null; } if (q) D.au.push([D.k, pre + f].concat(q)); } deep++; try { return g.apply(this, a); } finally { deep--; } }; } });
  // drawing: with random numbers of its own, and only where the film needs it
  const live = Math.random; let ds = 99; const own = () => { ds = (Math.imul(ds, 1664525) + 1013904223) >>> 0; return ds / 4294967296; };
  for (const n in R.Scenes) { const sc = R.Scenes[n], d = sc.draw; if (d) sc.draw = function (g) { if (!D.show) return; Math.random = own; try { d.call(sc, g); } finally { Math.random = live; } }; }
  const add = R.Notes.add; R.Notes.add = t => { note('* ' + t); add(t); };
  // the finger: down, a moment later up
  const ev = (t, x, y) => { const r = cv.getBoundingClientRect(), k = r.width / E.W; window.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', clientX: r.left + (x + 0.5) * k, clientY: r.top + (y + 0.5) * k, button: 0, cancelable: true })); };
  const tap = (x, y, n) => { ev('pointerdown', x, y); D.down = [x, y, n || 9]; };
  const at = b => tap(b.x + b.w / 2, b.y + b.h / 2), spot = (hit, want) => { const l = []; for (let y = 4; y < E.H; y += 4) for (let x = 5; x < 178; x += 5) if (hit(x, y) === want) l.push([x, y]); if (!l.length) return null; const m = l.reduce((a, b) => [a[0] + b[0] / l.length, a[1] + b[1] / l.length], [0, 0]); return l.sort((a, b) => Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1]))[0]; };
  const press = (hit, want) => { const q = spot(hit, want); if (q) tap(...q); return !!q; };
  // words are read once in full, a second time only looked at
  const words = l => { const t = l.join(' '), n = D.read[t] ? 1.2 : 1.5 + t.length / 21; D.read[t] = 1; return n; };
  // ---- the rooms
  const val = (F, a, k) => { const w = N.winner(F, a, k); return w === 'p' ? N.worth(F, 'p', a, false) : w === 'r' ? -N.worth(F, 'r', k, false) : 0; };
  const lied = F => { const m = F.read.m, p = A.place(F); if (F.now.looked && Object.keys(m.learned).length) return F.now.lie ? 1 : 0; let l = A.ways(m).filter(w => A.PLACES.every(q => !m.facts[q] || (m.facts[q] === 'lie') === w.includes(q))); return l.length ? l.filter(w => w.includes(p)).length / l.length : 0.5; };
  const mind = F => { const p = lied(F); if (p > 0.2 && p < 0.8 && A.canLook(F) && !D.looked) { D.looked = true; return 'look'; } const s = F.now.show, real = ANS[ANS[s]]; let b = null, bv = -1e9; const ks = N.kinds(F.p.hand), slip = rnd() > +o.skill; for (const a of ks) { F.braced = a !== s && a !== ANS[s]; const v = slip ? rnd() : (1 - p) * val(F, a, s) + p * val(F, a, real) + rnd() * 1e-3; if (v > bv) { bv = v; b = a; } } delete F.braced; return b; };
  // ---- the Hunt
  // plays every choice out some dozens of times in his head, against how he has seen him think, and takes the best (the bot "smart" of lab_thehunt.js)
  const H = R.Hunt, any = l => l[Math.floor(rnd() * l.length)], top = (l, f) => { let b = null, bv = -1e9; for (const x of l) { const v = f(x) + rnd() * 0.01; if (v > bv) { bv = v; b = x; } } return [b, bv]; };
  const odds = F => { const G = H.clone(F); if (G.hid) { G.r.hand = H.seen(F); delete G.r.hand.q; for (const k of H.KS) if (G.r.hand[k] < 1) G.r.hand[k] = 0.5; } const m = H.mix(G), q = {}, h = H.habitNow(F), kn = h && H.known(F).some(z => z.sit === h[0]); m.ks.forEach((k, i) => { q[k] = (m.w[i] + 0.25 / m.ks.length) / 1.25; }); if (kn) { for (const k in q) q[k] *= 0.45; q[h[1]] = (q[h[1]] || 0) + 0.55; } return q; };
  const ahead = F => { const q = odds(F), z = top(H.kinds(F.p.hand), a => { let v = 0; for (const b in q) v += q[b] * H.value(F, a, b); return v; }); return H.mayRun(F, 'p') && z[1] < -0.35 ? 'run' : z[0]; };
  const act = (F, a) => a === 'run' ? H.run(F, rnd) : H.resolve(F, a, rnd);
  const hunt = F => {
    const l = H.kinds(F.p.hand).slice(); if (rnd() > +o.skill) return any(l); if (H.mayRun(F, 'p')) l.push('run');
    return top(l, a => { let v = 0; for (let i = 0; i < 40; i++) { const G = H.clone(F); if (G.hid) { const s = H.seen(G), q = s.q; delete s.q; G.r.hand = s; G.hid = []; for (let j = 0; j < q; j++) { const k = any(H.KS); G.hid.push(k); G.r.hand[k]++; } } G.now = null; H.seal(G, rnd); act(G, a); let n = 0; while (!G.over && n++ < 80) { const c = ahead(G); H.seal(G, rnd); act(G, c); } if (G.over && G.over.winner === 'p') v++; } return v; })[0];
  };
  const deeds = o.deeds.split(','), doors = o.doors.split('');
  // what the screen asks for now: [a name for it, seconds before the finger comes, what the finger does]
  function ask() {
    const n = E.sceneName, sc = R.Scenes[n], G = R.NightGame.state(), F = sc.F;
    if (n === 'title') return ['title', G && G.night > 1 ? 9e9 : 5, () => at(sc.bs[0])];
    if (n === 'npath') {
      if (sc.gone || sc.from) return null; if (sc.o.far) return null;
      if (sc.card) return ['card' + sc.card[0], words(sc.card), () => tap(90, E.H - 30)];
      if (sc.o.end) return ['way', 6, () => press(sc.hit, 'end')];
      if (sc.last) return ['last', 5, () => press(sc.hit, sc.b[0].id)];
      if (sc.sheet) return ['sheet', 1, () => at(sc.b2.find(b => b.id !== '-' && b.id !== 'back' && b.id !== 'slip') || sc.b2[0])];
      const w = G.P.way.length; if (D.pick !== w + '.' + G.falls) { D.pick = w + '.' + G.falls; D.door = doors[w] === 'u' ? 0 : doors[w] === 'd' ? 1 : rnd() < 0.5 ? 0 : 1; }
      return ['doors' + D.pick, w || G.falls ? 3.4 : 4.5, () => press(sc.hit, sc.d[D.door])];
    }
    if (n === 'njournal') { const first = !D.file; if (sc.o.crown && !sc.o.self) return ['crown', 5, () => at(sc.b[0])]; if (sc.o.self) return ['self', 5, () => at(sc.b[sc.b.length - 1])]; return ['file' + G.P.way.length + '.' + G.falls + '.' + (sc.o.apex ? sc.o.apex.n : ''), first ? 7.5 : sc.o.apex ? 5.5 : 5, () => { D.file = 1; at(sc.b[sc.b.length - 1]); }]; }
    if (n === 'nfile') return ['nfile', 10.5, () => at(sc.b[0])];
    if (n === 'npage') return ['npage', 4.5, () => at(sc.b[0])];
    if (n === 'nmask') return sc.ask ? ['mask', 2.6, () => tap(90, E.H - 44)] : null;
    if (n === 'hend') return sc.t > 0.6 ? ['hend', 7, () => tap(90, E.H - 24)] : null;
    if (n === 'nfight') {
      if (sc.cardLines) return ['card' + sc.cardLines[0] + D.k0, words(sc.cardLines), () => tap(90, E.H - 60)];
      if (sc.choice !== null) return null;
      if (sc.choosing) { const d = deeds[G.P.way.length] || 'break'; return ['kneel', D.kneel ? 3 : 4.5, () => { D.kneel = 1; press((x, y) => R.NightUI.hit(sc, x, y), d); }]; }
      if (sc.picking) { const v = (sc.more[0] || {}).id; if (/^vow/.test(v)) return ['vow' + F.turn, 2, () => press((x, y) => R.NightUI.hit(sc, x, y), v)]; if (!D.plan) { D.plan = mind(F); D.long = D.looks ? 0 : 0.8; } const w = D.plan, t = F.turn < 1 ? 2.6 : w === 'look' ? 1.1 : 1.25 + rnd() * 0.7; return ['pick' + F.turn + w, t, () => { D.plan = null; if (w !== 'look') D.looked = false; press((x, y) => R.NightUI.hit(sc, x, y), w); }]; }
      return null;
    }
    if (n === 'hfight') {
      if (sc.cardLines) return ['hcard' + sc.cardLines[0] + D.k0, words(sc.cardLines), () => tap(90, E.H - 60)];
      if (sc.choice !== null) return null;
      if (sc.choosing) return ['end', 4, () => press((x, y) => R.HuntUI.hit(sc, x, y), 'S')];
      if (sc.picking) { if (!D.plan) D.plan = hunt(F); const w = D.plan; return ['h' + F.turn, F.turn < 1 ? 2.8 : 1.3 + rnd() * 0.9, () => { D.plan = null; press((x, y) => R.HuntUI.hit(sc, x, y), w); }]; }
    }
    if (n === 'fight') { if (sc.up && sc.cardLines) return ['card', 3, () => tap(90, 150)]; }
    return null;
  }
  let lim = 0, since = 0, quiet = 0;
  function tick() {
    window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; D.show = !o.quick || E.sceneName === 'nfight' && R.Scenes.nfight.o.room === 'quarry'; if (f) f(window.__now); D.k++;
    if (E.sceneName !== D.sn) { D.sn = E.sceneName; D.scenes.push([D.k, D.sn, D.sn === 'nfight' ? R.Scenes.nfight.o.room : D.sn === 'hfight' ? R.Scenes.hfight.o.i + 1 : '']); note('SCENE ' + D.sn); D.plan = null; D.looked = false; D.key = ''; }
    if (D.down) { if (--D.down[2] <= 0) { ev('pointerup', D.down[0], D.down[1]); D.down = null; D.key = ''; D.wait = 12; } return; }
    if (D.tail && ++D.tail > 60 * 5) { D.end = true; return; }
    if (D.wait > 0) { D.wait--; return; } if (E.trans || E.fading || D.tail) return;
    const n = E.sceneName, G = R.NightGame.state(); if (G.night === 2 && n === 'npath' && !D.tail) { D.tail = 1; note('NIGHT 2'); return; }
    const c = (R.Scenes[n] || {}).cardLines; if (c !== D.c) { D.c = c; D.k0 = D.k; }
    if (D.key) { if (++since >= lim) { const q = ask(); D.key = ''; if (q) q[2](); quiet = 0; } else if (since % 10 === 0) { const sc = R.Scenes[n]; if (D.key.indexOf('pick') === 0 && !sc.picking) D.key = ''; } return; }
    const q = ask(); if (q) { D.key = q[0]; lim = Math.round(q[1] * 60); since = 0; D.holds.push([D.k, D.key, lim]); } else if (++quiet > 60 * 60) { const sc = R.Scenes[n]; note('STUCK in ' + n + ' ' + JSON.stringify({ q: D.key, picking: sc.picking, choosing: sc.choosing, choice: sc.choice, card: sc.cardLines, line: sc.line, turn: sc.F && sc.F.turn, over: sc.F && sc.F.over, more: sc.more, ask: sc.ask })); D.end = true; }
  }
  window.run = (n, cap, from, to) => { const out = []; let i = 0; while (i < n && !D.end && D.k < to) { tick(); if (cap && D.k > from && D.k <= to) { out.push(cv.toDataURL('image/png')); i += 8; } else i++; } const news = D.log.slice(D.told || 0); D.told = D.log.length; return { out, news, end: D.end || D.k >= to, k: D.k }; };
}
(async () => {
  const b = await pw.chromium.launch(), [w, h] = o.view.split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +o.scale }), errs = [];
  p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; localStorage.clear(); }, +o.seed * 77 + 1);
  await p.goto('file://' + path.resolve(o.page) + '?seed=' + o.seed); await p.waitForTimeout(250); await p.evaluate(player, o); fs.mkdirSync(path.dirname(o.out), { recursive: true });
  fs.writeFileSync(o.out + '.log', ''); let ff = null, r, n = 0; const lim = +(o.stop || 60 * 60 * 60), t0 = Date.now();
  if (o.film) ff = cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', o.out + '.mkv'], { stdio: ['pipe', 'inherit', 'inherit'] });
  do { r = await p.evaluate(a => run(...a), [480, !!o.film, +o.from, Math.min(+o.to, lim)]); if (r.news.length) fs.appendFileSync(o.out + '.log', r.news.join('\n') + '\n'); for (const u of r.out) { n++; if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(q => ff.stdin.once('drain', q)); } } while (!r.end && errs.length < 4);
  if (ff) { ff.stdin.end(); await new Promise(q => ff.on('close', q)); }
  const d = await p.evaluate(() => { const c = document.getElementById('game'), S = RIVAL.NightGame.state(); return { k: D.k, log: D.log, au: D.au, scenes: D.scenes, holds: D.holds, size: [c.width, c.height], falls: S.falls, sevenFalls: S.sevenFalls, night: S.night }; });
  d.errs = errs; fs.writeFileSync(o.out + '.json', JSON.stringify(d));
  console.log([o.out, 'seed', o.seed, (d.k / 3600).toFixed(2) + ' min', n + ' pictures', d.size.join('x'), 'falls', d.falls, '+', d.sevenFalls, 'night', d.night, ((Date.now() - t0) / 1000).toFixed(0) + ' s', errs.length ? 'ERRORS ' + errs[0].slice(0, 700) : 'no errors', d.log.filter(l => /STUCK/.test(l)).join()].join(' ')); await b.close(); process.exit(errs.length ? 1 : 0);
})();
