// Dev-only: v2/tools/night/walk.js for the build where he is read from his body (watch-night.html): the bot answers what his body says, from an empty save on, so the lesson is played too.
// node v2/tools/watch/night.js <out dir> [seed 5] [deeds: break,letup,betray in turn] [until: a step's name: seven|way|file|night2] [view 390x844] [every: a picture every so many seconds, 0 none] [win: 1 the bot never loses a room]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const [out, seed = '5', deeds = 'letup,break,betray', until = 'seven', view = '390x844', every = '0', win = '1'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), [vw, vh] = view.split('x').map(Number), p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +seed);
  await p.goto('file://' + path.resolve(__dirname, '../../watch-night.html') + '?seed=' + seed); await p.waitForTimeout(300); fs.mkdirSync(out, { recursive: true });
  await p.evaluate(([deeds, win, from]) => {
    const R = RIVAL, E = R.Engine; window.D = { k: 0, last: 0, log: [], n: 0, shots: {}, from };
    window.stepTo = (n, every) => {
      for (let i = 0; i < n; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); D.k++;
        const S = R.Scenes, sc = S.nfight, st = R.NightGame.state(), is = q => E.sceneName === q; let sig = null, act = null; const at = st.P ? st.P.way.length + '.' + st.night : '';
        if (is('title')) { sig = 'title'; act = () => { if (D.from) R.NightGame.fresh(D.from), D.from = null, R.NightGame.step(); else S.title.press('go'); }; }
        else if (is('npath')) { const q = S.npath; if (q.card) { sig = 'told'; act = () => q.key('x'); } else if (!q.gone) { sig = q.far ? 'far' + at + (q.o.end ? 'end' : '') : 'doors' + at + st.falls; act = () => { if (q.far && !q.o.end) return; if (q.o.end || q.last) q.key('1'); else { const k = q.d[Math.random() < 0.5 ? 0 : 1], o = R.Path.offer(q.P, k); D.log.push(o.room + ' ' + o.mine + '/' + o.his); q.go(k); } }; } }
        else if (is('nfile')) { if (S.nfile.t > 7) { sig = 'file' + st.night; act = () => S.nfile.key(); } } else if (is('npage')) { sig = 'page' + st.falls; act = () => S.npage.key(); } else if (is('nmask')) { if (S.nmask.ask) { sig = 'mask' + st.night; act = () => S.nmask.key(); } }
        else if (is('nfight')) {
          if (sc.vow) { sig = 'vow'; act = () => { if (!sc.press) sc.key('g'); }; }
          else if (sc.cardLines) { sig = 'card' + sc.cardLines[0]; act = () => sc.key('x'); }
          else if (sc.choosing) { sig = 'kneel' + sc.o.room; act = () => { const d = deeds[D.n++ % deeds.length]; sc.key({ break: '1', letup: '2', betray: '3' }[d]); D.log.push(d); }; }
          else if (sc.teach) { sig = 'teach' + (sc.line || '').slice(0, 20); act = () => sc.key(sc.open ? sc.only || 's' : 'x'); }
          else if (sc.open && sc.F.now && sc.F.now.w && !sc.press) {
            const b = sc.F.now.w, F = sc.F, W = R.Watch; if (b.__m === undefined) { b.__m = win || Math.random() < 0.6; b.__h = Math.random() < 0.45 && !b.change; if (win && F.p.hp < 4) F.p.hp += 3; }
            if (sc.t >= (b.__h ? b.start + 0.25 : b.plant + 0.1)) { sig = 'answer' + sc.o.room; (D.blows = D.blows || []).push(F.room + F.turn + ' ' + b.real + ' t' + sc.t.toFixed(2) + ' ' + JSON.stringify(sc.last || F.last && F.last.won) + ' ' + F.p.hp + '/' + F.r.hp + (b.change ? 'chg' : '')); sc.key(b.__m ? W.ANSWER[b.real] : 'SGF'[Math.random() * 3 | 0]); }
          }
        } else if (is('hfight')) {
          const h = S.hfight, b = h.b; if (h.cardLines) { sig = 'hcard' + h.cardLines[0]; act = () => h.key('x'); } else if (h.choosing) { sig = 'hend?'; act = () => h.key('s'); }
          else if (h.open && b && !h.press && h.t > b.plant - 0.1 * (h.def.id !== 'dark') + 0.05) { sig = 'hunt' + h.o.i; (D.hunt = D.hunt || [0, 0, 0, 0, 0])[h.o.i]++; h.key(R.Watch.ANSWER[b.real]); } else if (!h.eyes && D.k % 40 === 0) h.key('x');
        } else if (is('dwatch')) {                                         // the Duel: he answers every blow right, and waits for a man without a sword
          const d = S.dwatch, X = R.DuelWatch, W = R.Watch; if (d.cardId) { sig = 'dcard ' + d.cardId; act = () => { d.taps++; }; } else if (d.choosing) { sig = 'dchoice ' + d.choosing; act = () => { d.picked = d.choosing === 'deed' ? 'letup' : 'wait'; }; }
          else if (d.eyes && d.open && !d.press) {
            const q = d.q, b = d.b;
            if (q && (d.kind === 'yours' || d.kind === 'either' && d.t < 0)) { const t = d.kind === 'yours' ? d.t : d.t + q.end, l = q.l[1]; if (d.kind === 'yours' && l && t > l.t + 0.42) { sig = 'dyours' + d.o.i; d.key(W.ANSWER[l.k].toLowerCase()); } }
            else if (b && d.t > b.plant + 0.08) { sig = 'duel' + d.o.i; (D.duel = D.duel || [0, 0, 0, 0])[d.o.i]++; d.key(W.ANSWER[b.real].toLowerCase()); }
          }
        } else if (is('hend')) { sig = 'hend'; act = () => S.hend.key('x'); }
        else if (is('njournal')) { sig = 'journal' + at; act = () => S.njournal.key('x'); } else { sig = 'other ' + E.sceneName; }
        if (D.sc !== E.sceneName) { D.sc = E.sceneName; D.since = D.k; }
        if (sig && !D.shots[sig] && D.k - D.last > 100 && (D.k - D.since > 70 || is('nfight') || is('dwatch') || is('hfight'))) { D.shots[sig] = 1; return { shot: sig, k: D.k }; }
        if (every && D.k % (every * 60) === 0) return { shot: 't' + String(Math.round(D.k / 60)).padStart(4, '0'), k: D.k };
        if (act && D.k - D.last > 110 && D.k - D.since > 75) { D.last = D.k; act(); }
      }
      return { k: D.k };
    };
  }, [deeds.split(','), win === '1', process.env.FROM ? JSON.parse(process.env.FROM) : null]);
  let k = 0, n = 0; const t0 = Date.now();
  while (k < 60 * 60 * 30 && Date.now() - t0 < +(process.env.MS || 560000)) {
    const r = await p.evaluate(e => stepTo(600, e), +every); k = r.k;
    if (r.shot) { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/png')); fs.writeFileSync(path.join(out, String(n++).padStart(3, '0') + '_' + r.shot.replace(/[^A-Za-z0-9]+/g, '-') + '.png'), Buffer.from(u.split(',')[1], 'base64')); }
    if (err.length > 4000) break; const s = await p.evaluate(() => [RIVAL.NightGame.state().step, RIVAL.NightGame.state().night, RIVAL.Engine.sceneName]); if (until === 'night2' ? s[1] === 2 && s[2] === 'nfight' : until === 'other' ? false : s[0] === until && (until !== 'seven' || s[2] !== 'npath' && s[2] !== 'nfight')) break;
  }
  console.log(JSON.stringify(await p.evaluate(() => ({ min: (D.k / 3600).toFixed(2), scene: RIVAL.Engine.sceneName, log: D.log, blows: D.blows && D.blows.length, duel: D.duel, step: RIVAL.NightGame.state().step, falls: RIVAL.NightGame.state().falls }))), '\n', err.slice(0, 3000) || 'no errors'); await b.close();
})();
