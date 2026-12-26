// Dev-only: films the end of a won stage of the hunt in the chain (?seven=SSSSSS): the last blow, what it pays, the next stage.
//   node v2/tools/film_hunt_win.js [stage ...]     1..7, 6c and 7c a throw and a catch before the last   (none: all of them)
//   EVERY=<frames between pictures, 30>   H=<screen height, 330>   OUT=<folder, /tmp/v2film>
// The clock is stepped, so a film is the same every time.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const page = path.resolve(__dirname, '..', 'index.html'), out = process.env.OUT || '/tmp/v2film';
const EVERY = +process.env.EVERY || 30, HH = +process.env.H || 330;
const ALL = ['1', '2', '3', '4', '5', '6c', '6', '7c', '7'];
async function film(b, what) {
  const p = await b.newPage({ viewport: { width: 180, height: HH } }); let err = '';
  p.on('pageerror', e => { err += 'PAGE ' + (e.stack || e.message) + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += 'console: ' + m.text() + '\n'; });
  await p.addInitScript(() => {
    let s = 12345; window.__now = 1000; window.__raf = null;
    window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now;
    Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
    try { localStorage.clear(); } catch (e) { /* none */ }
  });
  await p.goto('file://' + page + '?seven=SSSSSS');
  const r = await p.evaluate(([what, every]) => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.fight, stage = +what[0], last = stage === 7 && what[1] !== 'c'; let k = 0;
    const tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); k++; };
    const pic = () => { const c = document.getElementById('game'), s = c.width / E.W, o = document.createElement('canvas'); o.width = E.W; o.height = E.H; o.getContext('2d').drawImage(c, 0, 0, E.W * s, E.H * s, 0, 0, E.W, E.H); return o; };
    const fr = [], shot = l => fr.push([pic(), l]), ask = n => { for (let i = 0; i < n && !(sc.picking && !sc.cardLines && sc.def && sc.def.stage); i++) { if (sc.cardLines && i % 20 === 0) { if (i % 40 === 0) shot('card'); sc.key('x'); } tick(); } };
    for (let i = 0; i < 30; i++) tick();
    R.SevenRun.n = stage; R.SevenRun.title(); sc.picking = false;
    for (let i = 0; i < 140; i++) tick();
    for (let i = 0; i < 300 && !sc.cardLines && !sc.picking; i++) { tick(); if (i % 45 === 44) shot('way in'); }
    ask(1500); if (!sc.picking) return { err: 'the fight never asked for a blow' };
    const F = sc.F, room = F.room, beats = { S: 'F', G: 'S', F: 'G' };
    // one goal from the end, he at the right place, and he throws what loses
    if (room.plan) { room.done = room.plan.length - (what[1] === 'c' ? 2 : 1); room.gap = 1; if (room.plan[room.done] === 'D') room.owed = 'S'; } else { F.r.hp = 1; }
    const w = R.Hunt.want && room.plan ? R.Hunt.want(F) : 'S', mine = !w || w === '*' ? 'S' : w;
    const res0 = R.Rule.resolve; R.Rule.resolve = (F2, a, b) => { if (F2 !== sc.F) return res0(F2, a, b); R.Rule.resolve = res0; return res0(F2, mine, beats[mine]); };
    for (let i = 0; i < 20; i++) tick(); shot('BEFORE');
    sc.pick ? sc.pick(mine) : 0; const at = { S: 30, G: 90, F: 150 }[mine]; sc.down && sc.down(at, E.H - 50); sc.up && sc.up(at, E.H - 50);
    const k0 = k, sec = () => (k - k0) / 60; let live = false;
    while (k - k0 < 3600) { tick(); if (!sc.picking) live = true; if ((k - k0) % every === 0) shot(sec().toFixed(1)); if (live && what[1] === 'c' && sc.picking) break; if (live && !last && R.SevenRun.n > stage) break; if (last && R.SevenRun.n > 7) break; }
    for (let i = 0; i < 40; i++) tick(); shot('AFTER');
    const cols = 11, W = E.W, h = E.H, c = document.createElement('canvas'); c.width = cols * (W + 3); c.height = Math.ceil(fr.length / cols) * (h + 3); const g = c.getContext('2d'); g.font = '11px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (W + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, W, 13); g.fillStyle = '#fd8'; g.fillText(l.slice(0, 26), x + 2, y + 10); });
    return { url: c.toDataURL('image/jpeg', 0.85), sec: sec(), n: R.SevenRun.n, over: F.over };
  }, [what, EVERY]);
  await p.close();
  if (r.err || err) { console.log(what, 'FAILED', r.err || '', err.slice(0, 600)); if (r.err) return false; }
  const f = path.join(out, 'win_' + what + '.jpg'); fs.writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(f, r.sec.toFixed(1) + ' s', 'stage now ' + r.n, JSON.stringify(r.over));
  return !err && (what[1] === 'c' || r.n === +what + 1);
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const list = process.argv.slice(2).length ? process.argv.slice(2) : ALL, b = await pw.chromium.launch(); let i = 0, bad = 0;
  const worker = async () => { while (i < list.length) { const w = list[i++]; try { if (!(await film(b, w))) bad++; } catch (e) { bad++; console.log(w, 'FAILED', e.message); } } };
  await Promise.all([worker(), worker(), worker()]);
  await b.close(); if (bad) { console.log(bad + ' film(s) failed'); process.exit(1); }
})();
