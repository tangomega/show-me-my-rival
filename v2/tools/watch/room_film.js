// Dev-only: films one fight of a room of the night on a stepped clock, for hearing music under it. node v2/tools/watch/room_film.js room=kiln out=/tmp/f [level=2] [seed=7] [skill=0.8] [secs=75] [deed=1|2|3] [w=390 h=780] [from=0: no pictures before that second, secs counts from the start] [log=1: no pictures]
// Writes <out>/film.mkv, and <out>/run.json: { k: pictures, au: every sound call [picture, name, ...arguments], ev: [picture, what, ...] of the fight (state, blow, end) }. v2/tools/night/film_audio.js makes the sound of a plan.json out of au
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { room: 'kiln', out: '/tmp/f', level: 2, seed: 7, skill: 0.8, secs: 75, from: 0, deed: '1', w: 390, h: 780, log: '', page: path.resolve(__dirname, '../../watch-night.html') };
for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (!(a.slice(0, i) in o)) { console.error('unknown: ' + a); process.exit(1); } o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: +o.w, height: +o.h } }), err = []; p.on('pageerror', e => err.push(e.stack));
  await p.addInitScript(seed => { let s = seed; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +o.seed);
  await p.goto('file://' + path.resolve(o.page) + '?seed=' + o.seed); await p.waitForTimeout(300); fs.rmSync(o.out, { recursive: true, force: true }); fs.mkdirSync(o.out, { recursive: true });
  await p.evaluate(o => {
    const R = RIVAL, G = R.NightGame, W = R.Watch, skill = +o.skill; let k = 0, deep = 0, last = '', end = 0; window.AU = []; window.EV = [];
    const raw = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; f && f(window.__now); } };
    raw(10); for (const f in R.Audio) if (typeof R.Audio[f] === 'function' && f[0] !== '_') { const g = R.Audio[f]; R.Audio[f] = function () { if (!deep) AU.push([k, f, ...[].slice.call(arguments).map(a => a && typeof a === 'object' ? Object.assign({}, a) : a)]); deep++; try { return g.apply(this, arguments); } finally { deep--; } }; }
    G.level = +o.level; R.Save.data.seen.watch = true; G.room(o.room, { log(r) {}, back(r) { EV.push([k, 'end', r.won]); end = k; } });
    window.step = () => { raw(1); k++; const E = R.Engine, sc = R.Scenes.nfight; if (E.sceneName !== 'nfight') return end && k > end + 60 ? -1 : k;
      if (sc.cardLines) { if (k % 40 === 0) sc.key('x'); return k; } if (sc.choosing) { if (sc.choice === null && k % 70 === 0) { sc.key(o.deed); EV.push([k, 'deed', o.deed]); } return k; } if (sc.vow) { if (!sc.press) sc.key('g'); return k; }
      const F = sc.F, b = F.now && F.now.w, v = sc.view || F, s = JSON.stringify([v.p.hp, v.r.hp, F.p.hpMax, F.r.hpMax, b && b.tide || '', F.turn]); if (s !== last) { last = s; EV.push([k, 'state', ...JSON.parse(s)]); }
      if (!sc.open || !b || sc.press) return k; if (b.__m === undefined) { b.__m = Math.random() < skill; b.__h = Math.random() < 0.45 && !b.change; EV.push([k, 'comes', b.real, b.tide || '']); }
      const at = b.__m ? b.__h ? b.start + 0.25 : b.plant + 0.12 : b.sword + 0.35; if (sc.t > at) { const q = b.__m ? W.ANSWER[b.real] : W.ANSWER[W.ANSWER[b.real]]; sc.key(q.toLowerCase()); EV.push([k, 'press', q, b.real]); } return k; };
  }, o);
  let k = 0, over = false; const max = o.secs * 60;
  const ff = o.log ? null : cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', path.join(o.out, 'film.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] }), shut = ff && new Promise(ok => ff.on('close', ok));
  while (k < max && !over) {
    const l = await p.evaluate(([m, pic]) => { const c = document.getElementById('game'), l = []; let e = 0, n = 0; while (m-- && e >= 0) { e = step(); n++; if (pic) l.push(c.toDataURL('image/jpeg', 0.92).split(',')[1]); } return [l, e < 0, n]; }, k < o.from * 60 ? [Math.min(300, o.from * 60 - k), false] : [o.log ? 300 : 20, !o.log]);
    k += l[2]; over = l[1]; if (ff) for (const u of l[0]) if (!ff.stdin.write(Buffer.from(u, 'base64'))) await new Promise(ok => ff.stdin.once('drain', ok));
  }
  if (ff) { ff.stdin.end(); await shut; }
  const r = await p.evaluate(() => ({ au: AU, ev: EV })); fs.writeFileSync(path.join(o.out, 'run.json'), JSON.stringify(Object.assign(r, { k, over })));
  console.log(o.room, 'seed', o.seed, 'pictures', k, over ? 'the end' : 'cut', 'sounds', r.au.length, [...new Set(err)].slice(0, 3).join('\n') || 'no page error'); await b.close();
})();
