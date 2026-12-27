// Dev-only: plays the Hunt (v2/hunt.html) stage after stage on a stepped clock, as a film with sound needs it. One call plays one part.
//   node v2/tools/record_thehunt.js part=title|1..5 out=/tmp/rec/1 seed=7 [from=/tmp/rec/0] [film=1] [end=S] [view=360x640] [skill=0.7]
//   from   the part before it: its save goes on here, so the swords, the falls and the beatings already seen are true for the whole hunt
//   film=1 writes out.mkv (every picture of the game's own canvas, without loss); without it only the log, for looking for a good seed
//   skill  how often the player takes what the rule says is best, else any blow; it sees no more than the screen shows
//   lose=1 the player throws the first try away (any blow, never a run), so that the film has a fall
//   endonly=1 (part=5): films only from the moment the last choice opens (for the endings that were not chosen)
//   shots=50-90,120-130   films only these seconds, as single pictures out/f00001.jpg (the number: 1/60 s of the film), without bars, cards and lines (for a trailer)
//   a rule card stands for as long as it takes to read it once, a second time only a moment: what is over that is neither filmed nor counted
//   out.json: every sound call with its time (render_thehunt.js mode film makes the sound of it), the blows, the save at the end
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { part: '1', out: '/tmp/rec/x', seed: '7', from: '', film: '', end: 'S', view: '360x640', skill: '0.7', lose: '', endonly: '', shots: '', page: path.resolve(__dirname, '../hunt.html') };
for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (i < 0 || !(a.slice(0, i) in o)) { console.error('unknown: ' + a); process.exit(1); } o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), [w, h] = o.view.split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), errs = [], keep = o.from ? JSON.parse(fs.readFileSync(o.from + '.json')).store : null;
  p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(([s0, keep]) => {
    let s = s0; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now;
    Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; localStorage.clear(); if (keep) for (const k in keep) localStorage.setItem(k, keep[k]);
  }, [+o.seed * 77 + 1, keep]);
  await p.goto('file://' + o.page + '?seed=' + o.seed); await p.waitForTimeout(200);
  await p.evaluate(o => {
    const R = RIVAL, E = R.Engine, N = R.Hunt, sc = R.Scenes.hfight, D = window.D = { v: 0, skip: false, read: {}, k: 0, end: false, log: [], au: [], wait: 0, t: 0, last: null, on: !o.endonly }; let deep = 0;
    [[R.Audio, ''], [R.HuntSound, 'H.']].forEach(([A, pre]) => { for (const f in A) if (typeof A[f] === 'function' && f[0] !== '_') { const g = A[f]; A[f] = function (...a) { if (!deep) { let q; try { q = JSON.parse(JSON.stringify(a.map(x => x === undefined ? null : x))); } catch (e) { q = null; } if (q) D.au.push([D.v / 60, pre + f].concat(q)); } deep++; try { return g.apply(this, a); } finally { deep--; } }; } });
    R.HuntGame.log = r => D.log.push([(D.v / 60).toFixed(1), (r.p || 'run') + ':' + r.r, r.won, r.ev.join('+'), 'hp ' + sc.F.hp, 'swords ' + sc.F.swords + (sc.F.both ? ' mine ' + sc.F.mine : '')].join(' '));
    const beat = R.HuntShow && R.HuntShow.beat; if (beat) R.HuntShow.beat = function (...a) { D.log.push((D.v / 60).toFixed(1) + ' BEATING ' + a.slice(1).filter(x => typeof x !== 'function').map(x => { try { return JSON.stringify(x); } catch (e) { return '?'; } }).join(' ').slice(0, 90)); return beat.apply(this, a); };
    const go = E.go; let to = null; E.go = function (n, q, f) { if (n === 'hfight' || n === 'hend') { const i = n === 'hend' ? 6 : q.i + 1; D.log.push((D.v / 60).toFixed(1) + ' GOES TO ' + i); to = i; } return go.apply(this, arguments); };
    const part = o.part === 'title' ? 0 : +o.part; if (part) R.Scenes.htitle.t = 9;
    if (part) { R.HuntGame.go(part - 1, null); to = part; }
    const best = F => { let v0 = -1e9, c; for (const k of N.kinds(F.p.hand)) { let v = 0, n = 0; for (const j of N.kinds(F.r.hand)) { v += N.value(F, k, j) * F.r.hand[j]; n += F.r.hand[j]; } v = v / n + Math.random() * 0.4; if (v > v0) { v0 = v; c = k; } } return c; };
    window.tick = () => {
      window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); D.k++; if (!D.skip) D.v++; D.skip = !!sc.cardLines && E.sceneName === 'hfight' && D.k - D.ck > D.lim && sc.cardLines === D.card;
      if (E.sceneName === 'htitle') { if (!part && D.k === 210) { R.Scenes.htitle.key('x'); } if (!part && to === 1 && E.sceneName !== 'htitle') D.end = true; return; }
      if (!part) { D.end = true; return; }
      if (E.sceneName === 'hend') { if (part === 5 && ++D.t > 400) D.end = true; return; }
      if (to === part + 1 && part < 5 && E.sceneName === 'hfight' && sc.o.i === part) { D.end = true; return; }
      if (sc.cardLines) { if (sc.cardLines !== D.card) { const t = sc.cardLines.join(' '); D.card = sc.cardLines; D.ck = D.k; D.lim = Math.round((D.read[t] ? 1 : t.length / 24 + 1.3) * 60); D.read[t] = 1; } if (D.k - D.ck === Math.round((sc.cardLines.join(' ').length / 15 + 1.6) * 60)) sc.key('x'); return; }
      if (sc.choosing) { D.on = true; if (!D.cho) { D.cho = D.k; D.log.push((D.v / 60).toFixed(1) + ' CHOICE'); } if (D.k - D.cho === 200) sc.key(o.end); return; }
      if (sc.picking && sc.choice === null) {
        if (!D.wait) { D.wait = Math.round((D.n ? 1.3 + Math.random() * 1.3 : 2.6) * 60) + (sc.F.t === 1 ? 20 : 0); return; }
        if (--D.wait === 0) { D.n = (D.n || 0) + 1; const F = sc.F, ks = N.kinds(F.p.hand), lose = o.lose && !R.HuntGame.state().falls; sc.choice = !lose && Math.random() < +o.skill ? best(F) : ks[Math.floor(Math.random() * ks.length)]; }
      }
    };
    if (o.shots) { const dr = sc.draw; sc.draw = function (g) { const k = ['hud', 'line', 'cardLines', 'strip'], was = k.map(x => sc[x]); k.forEach(x => { sc[x] = x === 'hud' ? false : null; }); try { dr.call(sc, g); } finally { k.forEach((x, i) => { sc[x] = was[i]; }); } }; }
    const cut = o.shots ? o.shots.split(',').map(x => x.split('-').map(Number)) : null;
    window.run = n => { const out = [], c = document.getElementById('game'); for (let i = 0; i < n && !D.end; i++) { const was = D.skip; tick(); if (cut && !was && cut.some(c => D.v >= c[0] * 60 && D.v < c[1] * 60)) out.push([D.v, c.toDataURL('image/jpeg', 0.96)]); else if (o.film && D.on && !was) { if (D.first === undefined) D.first = D.v; out.push(c.toDataURL('image/png')); } } return { out, end: D.end, k: D.k }; };
  }, o);
  if (o.shots) fs.mkdirSync(o.out, { recursive: true });
  let ff = null, r, n = 0; if (o.film) ff = cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', o.out + '.mkv'], { stdio: ['pipe', 'inherit', 'inherit'] });
  do { r = await p.evaluate(() => run(60)); for (const u of r.out) { n++; if (o.shots) { fs.writeFileSync(o.out + '/f' + String(u[0]).padStart(5, '0') + '.jpg', Buffer.from(u[1].split(',')[1], 'base64')); continue; } if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(q => ff.stdin.once('drain', q)); } } while (!r.end && errs.length < 4 && r.k < 60 * 600);
  if (ff) { ff.stdin.end(); await new Promise(q => ff.on('close', q)); }
  const d = await p.evaluate(() => { const c = document.getElementById('game'), store = {}; for (let i = 0; i < localStorage.length; i++) store[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); return { sec: D.v / 60, from: (D.first || 1) / 60, log: D.log, au: D.au, store, size: [c.width, c.height], state: RIVAL.HuntGame.state() }; });
  d.errs = errs; fs.writeFileSync(o.out + '.json', JSON.stringify(d)); const L = d.state.log[Math.max(0, (+o.part || 1) - 1)];
  console.log([o.out, 'part', o.part, 'seed', o.seed, d.sec.toFixed(1) + ' s', n + ' pictures ' + d.size.join('x'), 'blows', L.blows, 'falls', L.falls, 'runs', L.runs, 'films', JSON.stringify(d.state.films), errs.length ? 'ERRORS ' + errs[0].slice(0, 600) : 'no errors'].join(' ')); await b.close(); process.exit(errs.length ? 1 : 0);
})();
