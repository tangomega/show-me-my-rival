// Dev-only: every kind of exchange in the night read from his body, a row of pictures from the answer on. node v2/tools/watch/signs_look.js <out dir> [rooms nave,kiln | hunt1..hunt5] [page=] [blind=1: no buttons, no words, mixed order, the answers go to key.txt] [cases S:G:foot,...] [at 0.05,0.12,...]
// A case is his blow : your answer (- none) : when. Without cases: each of the nine meetings, answered once his foot has landed
'use strict';
const cp = require('child_process'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), out = a[0], opt = {}; let rooms = 'nave'; a.slice(1).forEach(q => { const m = /^(page|blind|cases|at)=(.*)$/.exec(q); if (m) opt[m[1]] = m[2]; else rooms = q; });
const AT = (opt.at || '0.03,0.12,0.18,0.24,0.32,0.42,0.55,0.75').split(',').map(Number), CASES = (opt.cases || 'S:G:foot,G:F:foot,F:S:foot,S:F:foot,S:S:foot,G:S:foot,G:G:foot,F:G:foot,F:F:foot').split(',').map(q => q.split(':'));
(async () => {
  const b = await pw.chromium.launch(), err = [], key = []; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  for (const room of rooms.split(',')) {
    const h = /^hunt(\d)/.exec(room), p = await b.newPage({ viewport: { width: 390, height: 780 } }); p.on('pageerror', e => err.push(e.stack)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
    await p.addInitScript(() => { let s = 7; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; });
    await p.goto('file://' + path.resolve(opt.page || path.join(__dirname, h ? '../../watch-hunt.html' : '../../watch-night.html')) + '?seed=7' + (h ? '&stage=' + h[1] : '')); await p.waitForTimeout(150);
    await p.evaluate(([room, hunt, blind]) => {
      const R = RIVAL, W = R.Watch, blow0 = W.blow, sc = () => R.Scenes[hunt ? 'hfight' : 'nfight']; R.Save.data.seen.watch = true; window.Q = null;
      window.step = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; f && f(window.__now); const s = sc(); if (s.cardLines) hunt ? s.taps++ : s.key('x'); if (s.vow && !s.press) s.key('G'); } };
      if (hunt) for (const id in R.HuntMoves.enter) R.HuntMoves.enter[id] = function* () { yield 0.01; };
      // the blow is the one that is asked for, and nobody ever falls
      W.blow = (m, d, o) => blow0(m, d, Q ? { real: Q[0] } : o); const X = hunt ? R.HuntWatch : R.NightWatch, key = hunt ? 'answer' : 'answer', a0 = X[key];
      const seal = R.Night && R.Night.seal; if (!hunt) R.Night.seal = (F, g) => { const b = seal(F, g); if (Q) { F.now.k = Q[0]; F.now.w = Object.assign(F.now.w || {}, blow0(F.watch.m, Math.random, { real: Q[0] }), { rest: 0.3 }); } F.p.hp = F.p.max; F.r.hp = F.r.max; if (F.p.steps) { F.p.steps = F.p.max; F.r.steps = F.r.max; } return b; };
      else { X.STAGES.forEach(s => { s.swords = Math.max(s.swords, 1); }); X[key] = (F, b, k, t) => { F.hp = F.max; F.road = Math.max(F.road, Math.round(F.roadMax / 2)); return a0(F, b, k, t); }; }
      window.gone = () => { const E = R.Engine; return !hunt && E.sceneName !== 'nfight'; };
      if (!hunt) { step(20); R.NightGame.room(room, { back() {}, intro: 'none' }); } step(60);
      if (blind) { const ui = R.NightUI; for (const o of [R.NightWatchShow, R.HuntFlow]) { if (o && o.hand) o.hand = () => {}; if (o && o.top) o.top = () => {}; } if (W.ui) { W.ui.hand = () => {}; W.ui.line = () => {}; } window.BLIND = true; }
    }, [room, !!h, !!opt.blind]);
    const list = CASES.slice(); if (opt.blind) { let s = 11 + room.length * 7 + room.charCodeAt(1); for (let i = list.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1);[list[i], list[j]] = [list[j], list[i]]; } }
    let n = 0;
    for (const c of list) {
      const ok = await p.evaluate(c => { const R = RIVAL, s = R.Scenes[R.Engine.sceneName]; Q = c; let i = 0; const old = s.b; while (i++ < 2400 && !(s.open && s.b && s.b !== old && s.b.real === c[0] && s.t > { hips: s.b.start + 0.3 * s.b.s, foot: s.b.plant + 0.08, blow: s.b.swing + 0.03 }[c[2]])) step(1); if (i >= 2400) return false; if (c[1] !== '-') s.key(c[1]); else while (s.open && i++ < 3000) step(1); return true; }, c);
      if (!ok) { console.log(room, c.join(':'), 'never came'); continue; } let t = 0;
      for (const at of AT) { const m = Math.max(0, Math.round((at - t) * 60)); await p.evaluate(m => step(m), m); t = at; const u = await p.evaluate(() => { const c = document.getElementById('game'), s = RIVAL.Scenes[RIVAL.Engine.sceneName], E = RIVAL.Engine, y0 = window.BLIND ? 26 : 0, y1 = E.H; let q = c; if (BLIND_()) { q = document.createElement('canvas'); const z = c.width / E.W; q.width = c.width; q.height = Math.round((RIVAL.Watch.ui && s.eyes !== undefined ? 0.77 : 1) * c.height) - y0 * z | 0; q.getContext('2d').drawImage(c, 0, -y0 * z); } return q.toDataURL('image/jpeg', 0.9); function BLIND_() { return !!window.BLIND; } }); fs.writeFileSync(path.join(out, `${room}_${String(n).padStart(2, '0')}_${String(AT.indexOf(at)).padStart(2, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
      key.push(`${room} row ${n + 1}: he ${c[0]}, you ${c[1]}, ${c[2]}, won ${c[1] === { S: 'G', G: 'F', F: 'S' }[c[0]] ? 'you' : 'he'}`); n++;
    }
    cp.execSync(`ffmpeg -v error -y -framerate 1 -pattern_type glob -i '${out}/${room}_*.jpg' -vf "scale=${Math.floor(1960 / AT.length)}:-1:flags=area,tile=${AT.length}x${n}:padding=2" -frames:v 1 ${out}/${room}.png`); fs.readdirSync(out).filter(f => f.startsWith(room + '_')).forEach(f => fs.unlinkSync(path.join(out, f))); await p.close();
  }
  fs.writeFileSync(path.join(out, 'key.txt'), key.join('\n') + '\n'); console.log(opt.blind ? key.length + ' rows, answers in key.txt' : key.join('\n')); console.log([...new Set(err)].slice(0, 3).join('\n') || 'no page error'); await b.close();
})();
