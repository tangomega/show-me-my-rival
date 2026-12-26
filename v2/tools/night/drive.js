// Dev-only: plays the first piece in a browser on a stepped clock with a bot, and takes a picture where something new is on the screen.
// node v2/tools/night/drive.js <out dir> [seed] [deeds, e.g. break,letup,betray] [max minutes of play] [every: a picture every so many seconds, 0 none]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const [out, seed = '5', deeds = 'letup,break,betray', mins = '8', every = '0', view = '390x844'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), [vw, vh] = view.split('x').map(Number), p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +seed);
  await p.goto('file://' + path.resolve(__dirname, '../../night.html') + '?seed=' + seed); await p.waitForTimeout(300);
  fs.mkdirSync(out, { recursive: true });
  await p.evaluate(deeds => {
    const R = RIVAL, E = R.Engine; window.D = { k: 0, last: 0, log: [], n: 0, deeds, shots: [], sig: '' };
    window.stepTo = (n, every) => {
      for (let i = 0; i < n; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); D.k++;
        const S = R.Scenes, name = E.sceneName || '', sc = S.nfight, st = R.NightGame.state(); let sig = null, act = null; const is = q => E.sceneName === q;
        if (is('title')) { sig = 'title'; act = () => S.title.press('go'); if (D.from) { R.NightGame.fresh(D.from); D.from = null; } }
        else if (is('nmap')) { if (!S.nmap.gone) { sig = 'map' + st.step + st.night; act = () => S.nmap.leave(S.nmap.s.open[0]); } }
        else if (is('nfile')) { if (S.nfile.t > 7) { sig = 'file' + st.night; act = () => S.nfile.key(); } }
        else if (is('npage')) { sig = 'page' + st.falls; act = () => S.npage.key(); }
        else if (is('nmask')) { if (S.nmask.ask) { sig = 'mask' + st.night; act = () => S.nmask.key(); } }
        else if (is('nfight')) {
          if (sc.cardLines) { sig = 'card' + sc.cardLines[0]; act = () => sc.key('x'); }
          else if (sc.choosing) { sig = 'kneel' + st.step + st.night; act = () => { const d = D.deeds[D.n++ % D.deeds.length]; sc.key({ break: '1', letup: '2', betray: '3' }[d]); D.log.push(st.step + ':' + d); }; }
          else if (sc.picking) { sig = 'pick' + st.step + st.night + (sc.strip ? 'strip' : '') + (sc.more.length ? sc.more[0].id : ''); act = () => { const N = R.Night, F = sc.F; let best = null, bv = -99; const h = N.habitNow(F); for (const a of N.kinds(F.p.hand)) { let v = 0; for (const b of N.kinds(F.r.hand)) v += N.value(F, a, b, false) * (h && b === h[1] ? 3 : 1); v += Math.random() * 0.5; if (v > bv) { bv = v; best = a; } } if (N.mayBet(F, 'p') && !F.now.bet && !sc.bet && Math.random() < 0.6) sc.key('b'); sc.key(best); D.pk = (D.pk || '') + best; }; }
        }
        const fresh = sig && !D.shots.includes(sig); if (sig && fresh && D.k - D.last > 45) { D.shots.push(sig); D.last = D.k; return { shot: sig, k: D.k }; }
        if (every && D.k % (every * 60) === 0) return { shot: 't' + String(Math.round(D.k / 60)).padStart(4, '0'), k: D.k };
        if (act && D.k - D.last > 50) { D.last = D.k; act(); }
      }
      return { k: D.k };
    };
  }, deeds.split(','));
  if (process.env.FROM) await p.evaluate(f => { D.from = f; }, JSON.parse(process.env.FROM));      // FROM='{"step":"gate","night":2,...}' starts there
  const lim = +mins * 3600; let k = 0, n = 0;
  while (k < lim) {
    const r = await p.evaluate(e => stepTo(600, e), +every); k = r.k;
    if (r.shot) { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/png')); fs.writeFileSync(path.join(out, String(n++).padStart(3, '0') + '_' + r.shot.replace(/[^A-Za-z0-9]+/g, '-') + '.png'), Buffer.from(u.split(',')[1], 'base64')); }
    if (err) break; if (await p.evaluate(() => RIVAL.NightGame.state().night >= 3 && RIVAL.NightGame.state().step === 'gate')) break;
  }
  console.log(JSON.stringify(await p.evaluate(() => ({ min: (D.k / 3600).toFixed(2), log: D.log, picks: D.pk, st: Object.assign({}, RIVAL.NightGame.state(), { log: RIVAL.NightGame.state().log.length, F: null }) }))), '\n', err.slice(0, 3000) || 'no errors');
  await b.close();
})();
