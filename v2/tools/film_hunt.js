// Dev-only: films the hunt's real beatings as they play INSIDE the 2.0 page (v2/index.html?fight=hunt1), as contact sheets.
//   node v2/tools/film_hunt.js [what ...]     what: 0..5 a beating | 0s..5s its short version | 5p SUPLEX and the pin | fS fG fF his finishing blows   (none: all of them)
//   EVERY=<frames between pictures, 24>   H=<screen height, 330>   TAP=<seconds into the hold-on's window, 0.25 | none | early>   PRESS=<seconds into the pin, none>   OUT=<folder, /tmp/v2film>
// The clock is stepped (as in tools/film_beat7.js), so a film is the same every time. The first and the last pictures are the
// 2.0 fight scene itself: the sheet shows that the HUD goes and comes back. Labels: OPEN the window, TAP, state at the end.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const page = path.resolve(__dirname, '..', 'index.html'), out = process.env.OUT || '/tmp/v2film';
const EVERY = +process.env.EVERY || 24, HH = +process.env.H || 330, TAP = process.env.TAP === undefined ? 0.25 : process.env.TAP, PRESS = process.env.PRESS === undefined ? null : +process.env.PRESS;
const ALL = ['0', '1', '2', '3', '4', '5', '5p', '0s', '3s', 'fS', 'fG', 'fF'];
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
  await p.goto('file://' + page + '?fight=hunt1');
  const r = await p.evaluate(([what, every, tapAt, press]) => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.fight, HS = R.HuntShow; let k = 0, lab = '';
    const tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); k++; };
    const pic = () => { const c = document.getElementById('game'), s = c.width / E.W, o = document.createElement('canvas'); o.width = E.W; o.height = E.H; o.getContext('2d').drawImage(c, 0, 0, E.W * s, E.H * s, 0, 0, E.W, E.H); return o; };
    const fr = [], shot = l => fr.push([pic(), l]);
    for (let i = 0; i < 1500 && !(sc.picking && !sc.cardLines); i++) { if (sc.cardLines && i % 20 === 0) sc.key('x'); tick(); }       // the cards of a first fight, tapped away
    if (!sc.picking) return { err: 'the fight never asked for a blow' };
    if (!HS || !HS.ready()) return { err: 'R.HuntShow is not ready: ON ' + (HS && HS.ON) + ', W ' + E.W };
    shot('BEFORE hud ' + sc.hud);
    const fall = what[0] === 'f', n = fall ? 0 : +what[0], o = { short: what[1] === 's', pin: what[1] === 'p', brace: !fall && what[1] !== 'p', window: 0.6 };
    if (what.indexOf('w') > 0) { o.swap = true; o.brace = false; }
    if (what.indexOf('b') > 0) o.bare = true;
    const hp0 = sc.F.p.hp, k0 = k; let tO = null, tapped = false, pinT = null, mid = null;
    if (!(fall ? HS.demo('fall', { m: what[1] }) : HS.demo(n, o))) return { err: 'demo would not start' };
    while (HS.busy && k - k0 < 4000) {
      tick();
      const b = HS.brace, t = (k - k0) / 60;
      if (b && b.open && tO === null) { tO = t; lab += ' OPEN'; shot(t.toFixed(2) + ' OPEN hud ' + sc.hud); }
      if (!tapped && typeof tapAt === 'number' && tO !== null && t - tO >= tapAt) { tapped = true; sc.up(90, 150); lab += ' TAP'; }
      if (!tapped && tapAt === 'early' && t >= 2.2 && tO === null) { tapped = true; sc.up(90, 150); lab += ' TAP(early)'; }
      if (o.pin && HS.state === 'on' && press !== null) { if (R.Scenes.fight.cover && pinT === null && t > 12) pinT = t; }
      if ((k - k0) % every === 0) { shot(t.toFixed(2) + lab + (sc.hud ? ' HUD!' : '')); lab = ''; if (mid === null && t > 2) mid = { cover: !!sc.cover, hud: sc.hud, picking: sc.picking }; }
    }
    const sec = (k - k0) / 60; for (let i = 0; i < 20; i++) tick();
    shot('AFTER hud ' + sc.hud + ' cover ' + !!sc.cover);
    // Does it show a picture at all? The share of the pictures in between in which at least 1 pixel in 20 is not near black.
    const mids = fr.slice(1, -1), lit = mids.filter(([q]) => { const d = q.getContext('2d').getImageData(0, 0, q.width, q.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 120) n++; return n > d.length / 80; }).length / Math.max(1, mids.length);
    const cols = 11, w = E.W, h = E.H, c = document.createElement('canvas'); c.width = cols * (w + 3); c.height = Math.ceil(fr.length / cols) * (h + 3); const g = c.getContext('2d'); g.font = '11px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, w, 13); g.fillStyle = '#fd8'; g.fillText(l.slice(0, 26), x + 2, y + 10); });
    return { lit, url: c.toDataURL('image/jpeg', 0.85), sec, size: c.width + 'x' + c.height, H: E.H, last: HS.last, busy: HS.busy, mid, after: { cover: !!sc.cover, hud: sc.hud, picking: sc.picking, update: sc.update === R.Scenes.fight.update, hp: [hp0, sc.F.p.hp] }, window: tO, seen: fall ? null : HS.seen(n) };
  }, [what, EVERY, TAP === 'none' || TAP === 'early' ? TAP : +TAP, PRESS]);
  await p.close();
  if (r.err || err) { console.log(what, 'FAILED', r.err || '', err); return false; }
  const f = path.join(out, 'hunt_' + what + (TAP !== 0.25 && !/^f|p$/.test(what) ? '_tap' + TAP : '') + (HH !== 330 ? '_h' + HH : '') + '.jpg'); fs.writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(f, 'lit ' + Math.round(r.lit * 100) + '%', r.size, r.sec.toFixed(1) + ' s', r.busy ? 'NEVER ENDED' : '', 'E.H ' + r.H, 'window at ' + (r.window === null ? '-' : r.window.toFixed(2)), 'out ' + JSON.stringify(r.last), 'mid ' + JSON.stringify(r.mid), 'after ' + JSON.stringify(r.after), 'seen ' + r.seen);
  if (r.lit < 0.5) console.log(what, 'BLACK: only ' + Math.round(r.lit * 100) + '% of its pictures show anything');
  return r.lit >= 0.5 && !r.busy && r.after.hud && !r.after.cover && r.after.picking;
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const list = process.argv.slice(2).length ? process.argv.slice(2) : ALL, b = await pw.chromium.launch(); let i = 0, bad = 0;
  const worker = async () => { while (i < list.length) { const w = list[i++]; try { if (!(await film(b, w))) bad++; } catch (e) { bad++; console.log(w, 'FAILED', e.message); } } };
  await Promise.all([worker(), worker(), worker()]);
  await b.close(); if (bad) { console.log(bad + ' film(s) failed'); process.exit(1); }
})();
