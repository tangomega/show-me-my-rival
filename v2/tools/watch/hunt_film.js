// Dev-only: plays a stage of v2/watch-hunt.html on a stepped clock and lays its pictures on sheets. node v2/tools/watch/hunt_film.js out=/tmp/h [stage=1] [seed=7] [every=6] [secs=40] [skill=1] [when=hips|foot|blow|mix] [intro=0] [from=0] [w=390 h=780] [cols=14] [set='{"hp":3}'] [keep=1: the single pictures stay] [page=<a build of your own>]
// One sheet holds cols x 4 pictures: out/sheet0.jpg ... Prints every blow and any page error
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { out: '/tmp/h', stage: 1, seed: 7, every: 6, secs: 40, skill: 1, when: 'mix', intro: 0, from: 0, w: 390, h: 780, cols: 14, set: '', keep: '', film: '', page: path.resolve(__dirname, '../../watch-hunt.html') }; for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (!(a.slice(0, i) in o)) { console.error('unknown: ' + a); process.exit(1); } o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: +o.w, height: +o.h } }), err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(seed => { let s = seed; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +o.seed);
  await p.goto('file://' + path.resolve(o.page) + '?seed=' + o.seed + '&stage=' + o.stage); await p.waitForTimeout(200); fs.rmSync(o.out, { recursive: true, force: true }); fs.mkdirSync(o.out, { recursive: true });
  await p.evaluate(o => {
    const R = RIVAL, W = R.Watch, sc = R.Scenes.hfight; window.LOG = []; let k = 0, set = o.set; if (o.film) { let deep = 0; window.AU = []; const say = (f, a) => AU.push([k, f, ...JSON.parse(JSON.stringify(a.map(x => x === undefined ? null : x)))]);
      for (const f in R.Audio) if (typeof R.Audio[f] === 'function' && f[0] !== '_') { const g = R.Audio[f]; R.Audio[f] = function (...a) { if (!deep) try { say(f, a); } catch (e) { /* not a call of a scene */ } deep++; try { return g.apply(this, a); } finally { deep--; } }; }
      const H = R.HuntSound; for (const f of ['state', 'breath']) { const g = H[f]; H[f] = function (a) { say('hunt' + f, [a]); return g(a); }; } } if (!+o.intro) for (const id in R.HuntMoves.enter) R.HuntMoves.enter[id] = function* () { yield 0.01; };
    R.HuntGame.log = r => LOG.push([(k / 60).toFixed(1), r.real, r.when, r.k, r.won, r.ev.join('+'), 'hp' + sc.F.hp, 'road' + sc.F.road, 'sw' + sc.F.swords].join(' '));
    window.step = n => { while (n--) {
      window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; f && f(window.__now); k++; if (R.Engine.sceneName !== 'hfight') continue; if (set && sc.F) { Object.assign(sc.F, JSON.parse(set)); set = ''; sc.view = R.Hunt.clone(sc.F); }
      if (sc.cardLines) { sc.taps++; continue; } if (sc.choosing) { sc.key('f'); continue; } const b = sc.b; if (!sc.eyes || !sc.open || !b || sc.press) continue;
      if (b.m === undefined) { b.m = Math.random() < +o.skill; b.w = o.when === 'mix' ? ['hips', 'foot', 'foot', 'blow'][Math.random() * 4 | 0] : o.when; } const at = { hips: b.start + 0.36 * b.s, foot: b.plant + 0.1, blow: b.swing + 0.04 }[b.w]; if (sc.t > at) sc.key(b.m ? W.ANSWER[b.real] : W.ANSWER[W.ANSWER[b.real]]);
    } return k / 60; };
  }, o);
  if (o.film) {      // film=1: every picture from=.. on for secs=.. as <out>/film.mkv, and the sound calls of the run in <out>/run.json, as duel_film.js does
    let k = Math.round(o.from * 60), m = k; const end = k + Math.round(o.secs * 60); while (m > 0) { await p.evaluate(q => step(q), Math.min(300, m)); m -= 300; }
    const ff = cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '10', path.join(o.out, 'film.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] }), shut = new Promise(ok => ff.on('close', ok));
    while (k < end) { const l = await p.evaluate(m => { const c = document.getElementById('game'), l = []; while (m--) { step(1); l.push(c.toDataURL('image/jpeg', 0.93).split(',')[1]); } return l; }, Math.min(20, end - k)); k += l.length; for (const u of l) if (!ff.stdin.write(Buffer.from(u, 'base64'))) await new Promise(ok => ff.stdin.once('drain', ok)); }
    ff.stdin.end(); await shut; const r = await p.evaluate(() => ({ au: AU, log: LOG })); fs.writeFileSync(path.join(o.out, 'run.json'), JSON.stringify(Object.assign(r, { k }))); console.log('pictures to', k, r.log.join('\n'), [...new Set(err)].slice(0, 5).join('\n') || 'no page error'); await b.close(); return;
  }
  let n = 0, t = 0; if (+o.from) await p.evaluate(m => step(m), Math.round(o.from * 60)); while (t < +o.secs + +o.from) { t = await p.evaluate(m => step(m), +o.every); const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.9)); fs.writeFileSync(path.join(o.out, 'a' + String(n++).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  for (let i = 0, j = 0; i < n; i += o.cols * 4, j++) cp.execSync(`ffmpeg -v error -y -framerate 1 -start_number ${i} -i ${o.out}/a%04d.jpg -vf "scale=${Math.floor(1960 / o.cols)}:-1:flags=area,tile=${o.cols}x4:padding=2" -frames:v 1 ${o.out}/sheet${j}.jpg`); if (!o.keep) fs.readdirSync(o.out).filter(f => /^a\d/.test(f)).forEach(f => fs.unlinkSync(path.join(o.out, f)));
  console.log((await p.evaluate(() => LOG)).join('\n')); console.log(n, 'pictures', [...new Set(err)].slice(0, 5).join('\n') || 'no page error'); await b.close();
})();
