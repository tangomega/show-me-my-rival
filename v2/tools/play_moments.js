// Plays the Bell Tower, the Wake and the Blood Moon in a browser until each staged moment has run to its end, about 3 minutes. node v2/tools/play_moments.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(['bell', 'wake', 'moon'].map(async id => {
    let ran = 0, done = 0, over = 0, turns = 0; const errs = [];
    for (let n = 0; n < 4 && !(done >= 2 && over); n++) {
      const p = await b.newPage({ viewport: { width: 360, height: 760 } });
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + '?fight=' + id); await p.waitForTimeout(500);
      await p.evaluate(() => { const R = globalThis.RIVAL, o = R.Rooms.moment; globalThis.M = { ran: 0, done: 0 };
        R.Rooms.moment = function* () { M.ran++; yield* o.apply(this, arguments); M.done++; }; });
      let shot = false;
      for (let i = 0; i < 260; i++) {
        const s = await p.evaluate(() => { const sc = globalThis.RIVAL.Scenes.fight; return { M, over: !!(sc.F && sc.F.over), t: sc.F && sc.F.turn }; });
        turns = Math.max(turns, s.t || 0);
        if (s.M.ran && !shot) { shot = true; await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/live-${id}.png` }); }
        if (s.over) { over++; await p.waitForTimeout(1500); break; }
        await p.keyboard.press('sgf'[Math.floor(Math.random() * 3)]); await p.waitForTimeout(250);
        if (!(s.M.ran > s.M.done)) await p.mouse.click(180, 300); await p.waitForTimeout(150);
      }
      const M = await p.evaluate(() => globalThis.M); ran += M.ran; done += M.done; await p.close();
    }
    if (errs.length || !done || ran !== done) bad++;
    console.log(id, 'scene started', ran, 'ended', done, 'fights over', over, 'turns', turns, errs.slice(0, 3).join(' | ') || 'no errors');
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
