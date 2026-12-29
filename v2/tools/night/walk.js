// Dev-only: a bot walks a night of the fortress in a browser on a stepped clock and takes a picture where something new is on the screen (v2/tools/night/drive.js was the first piece's).
// node v2/tools/night/walk.js <out dir> [seed 5] [deeds: break,letup,betray in turn] [until: a step's name: seven|way|file|night2] [view 390x844] [every: a picture every so many seconds, 0 none] [win: 1 the bot never loses a room]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const [out, seed = '5', deeds = 'letup,break,betray', until = 'seven', view = '390x844', every = '0', win = '1'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), [vw, vh] = view.split('x').map(Number), p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +seed);
  await p.goto('file://' + path.resolve(__dirname, '../../night.html') + '?seed=' + seed); await p.waitForTimeout(300); fs.mkdirSync(out, { recursive: true });
  await p.evaluate(([deeds, win, from]) => {
    const R = RIVAL, E = R.Engine; window.D = { k: 0, last: 0, log: [], n: 0, shots: {}, from };
    window.stepTo = (n, every) => {
      for (let i = 0; i < n; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); D.k++;
        const S = R.Scenes, sc = S.nfight, st = R.NightGame.state(), is = q => E.sceneName === q; let sig = null, act = null; const at = st.P ? st.P.way.length + '.' + st.night : '';
        if (is('title')) { sig = 'title'; act = () => { if (D.from) R.NightGame.fresh(D.from), D.from = null, R.NightGame.step(); else S.title.press('go'); }; }
        else if (is('npath')) { const q = S.npath; if (q.card) { sig = 'told'; act = () => q.key('x'); } else if (!q.gone) { sig = q.far ? 'far' + at + (q.o.end ? 'end' : '') : 'doors' + at + st.falls; act = () => { if (q.far && !q.o.end) return; if (q.o.end || q.last) q.key('1'); else { const k = q.d[Math.random() < 0.5 ? 0 : 1], o = R.Path.offer(q.P, k); D.log.push(o.room + ' ' + o.mine + '/' + o.his); q.go(k); } }; } }
        else if (is('njournal')) { if (S.njournal.t > 1.5) { sig = 'journal' + at + st.step; act = () => S.njournal.key(); } } else if (is('nfile')) { if (S.nfile.t > 7) { sig = 'file' + st.night; act = () => S.nfile.key(); } } else if (is('npage')) { sig = 'page' + st.falls; act = () => S.npage.key(); } else if (is('nmask')) { if (S.nmask.ask) { sig = 'mask' + st.night; act = () => S.nmask.key(); } }
        else if (is('nfight')) {
          if (sc.cardLines) { sig = 'card' + sc.cardLines[0]; act = () => sc.key('x'); }
          else if (sc.choosing) { sig = 'kneel' + sc.o.room; act = () => { const d = deeds[D.n++ % deeds.length]; sc.key({ break: '1', letup: '2', betray: '3' }[d]); D.log.push(d); }; }
          else if (sc.picking) { sig = 'pick' + sc.o.room; act = () => { const N = R.Night, F = sc.F, v0 = (sc.more[0] || {}).id; if (/^vow/.test(v0)) { const L = R.NightUI.layout(); sc.down(90, L.more + 6); sc.up(90, L.more + 6); return; } if (win) { const a = N.kinds(F.p.hand).find(a => N.winner(F, a, F.now.k) === 'p') || N.kinds(F.p.hand)[0]; if (F.p.hp < 7 && F.room !== 'nave') F.p.hp += 6; sc.key({ S: '1', G: '2', F: '3' }[a]); return; } let best = null, bv = -99; for (const a of N.kinds(F.p.hand)) { let v = Math.random() * 0.5; for (const b of N.kinds(F.r.hand)) v += N.value(F, a, b, false); if (v > bv) { bv = v; best = a; } } sc.key({ S: '1', G: '2', F: '3' }[best]); }; }
        } else { sig = 'other ' + E.sceneName; }
        if (sig && !D.shots[sig] && D.k - D.last > 45) { D.shots[sig] = 1; return { shot: sig, k: D.k }; }
        if (every && D.k % (every * 60) === 0) return { shot: 't' + String(Math.round(D.k / 60)).padStart(4, '0'), k: D.k };
        if (act && D.k - D.last > 55) { D.last = D.k; act(); }
      }
      return { k: D.k };
    };
  }, [deeds.split(','), win === '1', process.env.FROM ? JSON.parse(process.env.FROM) : null]);
  let k = 0, n = 0; const t0 = Date.now();
  while (k < 60 * 60 * 30 && Date.now() - t0 < 560000) {
    const r = await p.evaluate(e => stepTo(600, e), +every); k = r.k;
    if (r.shot) { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/png')); fs.writeFileSync(path.join(out, String(n++).padStart(3, '0') + '_' + r.shot.replace(/[^A-Za-z0-9]+/g, '-') + '.png'), Buffer.from(u.split(',')[1], 'base64')); }
    if (err.length > 4000) break; const s = await p.evaluate(() => [RIVAL.NightGame.state().step, RIVAL.NightGame.state().night, RIVAL.Engine.sceneName]); if (until === 'night2' ? s[1] === 2 && s[2] === 'nfight' : until === 'other' ? false : s[0] === until && (until !== 'seven' || s[2] !== 'npath' && s[2] !== 'nfight')) break;
  }
  console.log(JSON.stringify(await p.evaluate(() => ({ min: (D.k / 3600).toFixed(2), scene: RIVAL.Engine.sceneName, log: D.log, step: RIVAL.NightGame.state().step, falls: RIVAL.NightGame.state().falls }))), '\n', err.slice(0, 3000) || 'no errors'); await b.close();
})();
