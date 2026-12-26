// Every room of the path once won and once lost in a browser on a stepped clock, with things in both hands: no page error, and the fight ends. node v2/tools/test_doors.js [room,room]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path'), only = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const b = await pw.chromium.launch(), open = async () => {
    const p = await b.newPage({ viewport: { width: 200, height: 420 }, deviceScaleFactor: 1 }); p.errs = []; p.on('pageerror', e => p.errs.push(String(e.stack || e).slice(0, 1200)));
    await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; }); await p.goto('file://' + path.resolve(__dirname, '../night.html') + '?seed=7'); await p.waitForTimeout(400); return p;
  };
  let p = await open(), bad = 0; const ids = await p.evaluate(() => Object.keys(RIVAL.Path.ROOMS)); await p.close();
  for (const id of ids) if (!only || only.includes(id)) for (const win of [true, false]) {
    p = await open(); let r = null, e = '';
    await p.evaluate(([id, win]) => {
      const R = RIVAL, E = R.Engine, N = R.Night; window.out = null; let wait = 0;
      window.go = n => { for (let i = 0; i < n && !out; i++) { __now += 1000 / 30; const f = __raf; __raf = null; E.paused = false; if (f) f(__now); const s = R.Scenes.nfight; if (E.sceneName !== 'nfight' || E.fading || wait-- > 0) continue; wait = 3;
        if (s.cardLines) s.key('x'); else if (s.choosing) s.key('2'); else if (s.picking) { const F = s.F, v = (s.more[0] || {}).id; if (/^vow/.test(v)) { const L = R.NightUI.layout(); s.down(90, L.more + 6); s.up(90, L.more + 6); continue; }
          const ks = N.kinds(F.p.hand), a = ks.find(a => N.winner(F, a, F.now.k) === (win ? 'p' : 'r')) || ks[0]; if (F.turn > 14) F[win ? 'r' : 'p'].hp = 1; if (F.turn > 30) F[win ? 'p' : 'r'].hp = 99; s.key({ S: '1', G: '2', F: '3' }[a]); } } return out; };
      const st = { S: 0 }; R.NightGame.room(id, { intro: 'none', with: { mine: ['whet', 'coin'], his: ['stud', 'coal'] }, back: q => { window.out = { won: q.won, turns: q.F.turn, by: q.F.over.by }; } });
    }, [id, win]);
    try { for (let k = 0; k < 60 && !r && !p.errs.length; k++) r = await p.evaluate(() => go(300)); } catch (x) { e = String(x.message).slice(0, 1200); }
    e = e || p.errs[0]; if (e || !r) bad++; console.log((e || !r ? 'WRONG ' : 'ok    ') + id.padEnd(9) + (win ? 'to win  ' : 'to lose ') + (r ? (r.won ? 'won' : 'lost') + ' after ' + r.turns + ' by ' + r.by : 'no end ') + (e ? ' ' + e : '')); await p.close();
  }
  await b.close(); console.log(bad ? bad + ' wrong' : 'every room: all right'); process.exit(bad ? 1 : 0);
})();
