// Dev-only: films what the hunt asks of a finger, on a stepped clock, as contact sheets in OUT (/tmp/v2screen):
//   the wind-up ring of TAP NOW (a tap as it closes holds on, a tap while it closes is TOO SOON), the pin (a press 50 ms
//   and 250 ms after TWO stands: both must kick out), a seen beating (an early tap goes to the wind-up, never past it),
//   his finishing blow (first in full, then a tap goes to its last 4 seconds), the rule card and the RULES button.
//   node v2/tools/film_taps.js
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const page = path.resolve(__dirname, '..', 'index.html'), out = process.env.OUT || '/tmp/v2screen', HH = +process.env.H || 330;
async function open(b, query) {
  const p = await b.newPage({ viewport: { width: 180, height: HH } }); p.err = '';
  p.on('pageerror', e => { p.err += 'PAGE ' + (e.stack || e.message) + '\n'; }); p.on('console', m => { if (m.type() === 'error') p.err += 'console: ' + m.text() + '\n'; });
  await p.addInitScript(() => {
    let s = 4242; window.__now = 1000; window.__raf = null;
    window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now;
    Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
    try { localStorage.clear(); } catch (e) { /* none */ }
    window.__kit = () => {
      const R = RIVAL, E = R.Engine, K = { k: 0, fr: [], strips: 0 };
      K.tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++; };
      K.shot = l => { const c = document.getElementById('game'), s = c.width / E.W, o = document.createElement('canvas'); o.width = E.W; o.height = E.H; o.getContext('2d').drawImage(c, 0, 0, E.W * s, E.H * s, 0, 0, E.W, E.H); K.fr.push([o, l]); };
      K.sheet = cols => { const fr = K.fr, w = E.W, h = E.H, c = document.createElement('canvas'); c.width = cols * (w + 3); c.height = Math.ceil(fr.length / cols) * (h + 3); const g = c.getContext('2d'); g.fillStyle = '#444'; g.fillRect(0, 0, c.width, c.height); g.font = '11px monospace';
        fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y + h - 13, w, 13); g.fillStyle = '#fd8'; g.fillText(l.slice(0, 26), x + 2, y + h - 3); }); return c.toDataURL('image/png'); };
      // a black strip: a whole edge column or row of the screen black while the middle of the picture is not
      K.strip = () => { const c = document.getElementById('game'), g = c.getContext('2d'), w = c.width, h = c.height, dark = d => { for (let j = 0; j < d.length; j += 4) if (d[j] + d[j + 1] + d[j + 2] > 24) return false; return true; };
        if (dark(g.getImageData(w >> 2, h >> 2, w >> 1, h >> 1).data)) return false;
        return dark(g.getImageData(0, 0, 1, h).data) && dark(g.getImageData(1, 0, 1, h).data) || dark(g.getImageData(w - 1, 0, 1, h).data) && dark(g.getImageData(w - 2, 0, 1, h).data) || dark(g.getImageData(0, 0, w, 1).data) && dark(g.getImageData(0, 1, w, 1).data) || dark(g.getImageData(0, h - 1, w, 1).data) && dark(g.getImageData(0, h - 2, w, 1).data); };
      K.ready = () => { const sc = R.Scenes.fight; for (let i = 0; i < 3000 && !(sc.picking && !sc.cardLines); i++) { if (sc.cardLines && i % 20 === 0) sc.key('x'); K.tick(); } return sc.picking; };
      return K;
    };
  });
  await p.goto('file://' + page + query);
  return p;
}
function save(name, url) { const f = path.join(out, name + '.png'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch(); let bad = 0;
  const run = async (name, query, fn, arg) => { if (process.argv[2] && name !== process.argv[2]) return; const p = await open(b, query), r = await p.evaluate(fn, arg); if (r.url) console.log(save(name, r.url)); delete r.url; console.log(name, JSON.stringify(r), p.err); if (p.err || r.fail) bad++; await p.close(); };

  const only = process.argv[2]; const run0 = run;
  // 1. the wind-up: a tap as the ring closes, and a tap while it closes; black strips counted over every frame
  await run('tap_windup', '?fight=hunt2', () => {
    const R = RIVAL, sc = R.Scenes.fight, HS = R.HuntShow, K = window.__kit(), res = {}; if (!K.ready()) return { fail: 'no fight' };
    for (const mode of ['intime', 'soon']) {
      HS.demo(mode === 'intime' ? 0 : 1, { brace: true, window: 0.5 }); let w0 = -1, open = -1, shots = 0, strips = 0, frames = 0;
      for (let i = 0; i < 4000 && HS.busy; i++) {
        K.tick(); frames++; if (K.strip()) strips++;
        const br = HS.brace; if (!br) continue;
        if (br.winding && w0 < 0) w0 = K.k;
        if (br.winding && (K.k - w0) % 8 === 0 && shots < 7) { K.shot(mode + ' ring +' + Math.round((K.k - w0) * 16.7) + 'ms'); shots++; }
        if (mode === 'soon' && br.winding && K.k - w0 === 20) sc.up(90, 150);
        if (br.open && open < 0) { open = K.k; K.shot(mode + ' OPEN +' + Math.round((K.k - w0) * 16.7) + 'ms'); }
        if (mode === 'intime' && br.open && K.k - open === 6) { sc.up(90, 150); }
        if (br.open && K.k - open === 10) K.shot(mode + ' +10 frames');
      }
      res[mode] = { windMs: Math.round((open - w0) * 16.7), braced: HS.last && HS.last.braced, strips, frames };
    }
    return { url: K.sheet(8), res, fail: !(res.intime.braced === true && res.soon.braced === false && res.intime.windMs > 700 && res.intime.strips + res.soon.strips === 0) };
  });
  // 2. the pin: a press 50 ms and 250 ms after TWO stands (filled, on black)
  await run('tap_pin', '?fight=hunt4', () => {
    const R = RIVAL, sc = R.Scenes.fight, HS = R.HuntShow, K = window.__kit(), res = {}; if (!K.ready()) return { fail: 'no fight' };
    for (const ms of [50, 250, -150]) {
      HS.pinAt = 0; HS.demo(4, { pin: true, short: true }); let at = -1, pressed = false, pre = 0, t0 = K.k;
      for (let i = 0; i < 6000 && HS.busy; i++) {
        K.tick();
        if (HS.state === 'on' && !HS.pinAt && ms === 50 && K.k % 5 === 0) { K.shot('rising, k ' + K.k); if (K.fr.length > 5) K.fr.shift(); }      // the last five pictures before it stands
        if (HS.pinAt && at < 0) { at = K.k; K.fr.forEach(f => { if (/^rising/.test(f[1])) f[1] = 'rising -' + Math.round((at - +f[1].split('k ')[1]) * 16.7) + 'ms'; }); K.shot('TWO STANDS (' + ms + ')'); }
        if (ms > 0 && at >= 0 && !pressed && K.k - at === Math.round(ms / 16.7)) { K.shot('PRESS +' + ms + 'ms'); sc.up(90, 150); pressed = true; }
        if (ms > 0 && pressed && K.k - at === Math.round(ms / 16.7) + 12) K.shot('after +' + ms);
      }
      res[ms] = HS.last && HS.last.kicked;
    }
    return { url: K.sheet(8), res, fail: !(res[50] === true && res[250] === true) };
  });
  // 3. a beating seen before: a tap one second in goes to the wind-up, the tap as it closes still holds on
  await run('tap_skip', '?fight=hunt2', () => {
    const R = RIVAL, sc = R.Scenes.fight, HS = R.HuntShow, K = window.__kit(), res = {}; if (!K.ready()) return { fail: 'no fight' };
    for (const seen of [false, true]) {
      R.Save.data.seen['hunt.beat2'] = seen; HS.demo(2, { brace: true, window: 0.5 }); let k0 = K.k, w0 = -1, open = -1, tapped = false;
      for (let i = 0; i < 4000 && HS.busy; i++) {
        K.tick(); const br = HS.brace;
        if (K.k - k0 === 70) { sc.up(90, 150); tapped = true; K.shot((seen ? 'seen' : 'new') + ': early tap'); }
        if (K.k - k0 === 74) K.shot((seen ? 'seen' : 'new') + ': 4 frames on');
        if (br && br.winding && w0 < 0) { w0 = K.k; K.shot((seen ? 'seen' : 'new') + ' ring at ' + ((K.k - k0) / 60).toFixed(1) + 's'); }
        if (br && br.open && open < 0) { open = K.k; }
        if (br && br.open && K.k - open === 5) sc.up(90, 150);
      }
      res[seen ? 'seen' : 'new'] = { ringAtSec: +((w0 - k0) / 60).toFixed(1), braced: HS.last && HS.last.braced, skipped: HS.last && HS.last.skipped };
    }
    return { url: K.sheet(8), res, fail: !(res.seen.braced === true && res.new.braced === true && res.seen.ringAtSec < 2 && res.new.ringAtSec > res.seen.ringAtSec + 1) };
  });
  // 4. his finishing blow: in full the first time (taps do nothing), then a tap goes to its last 4 seconds
  await run('tap_fall', '?fight=hunt2', () => {
    const R = RIVAL, sc = R.Scenes.fight, HS = R.HuntShow, K = window.__kit(), res = []; if (!K.ready()) return { fail: 'no fight' };
    for (let n = 0; n < 2; n++) {
      HS.demo('fall', { m: 'S' }); let k0 = K.k, after = -1;
      for (let i = 0; i < 6000 && HS.busy; i++) { K.tick(); if ((K.k - k0) % 30 === 0 && K.k - k0 <= 90) sc.up(90, 150); if (n === 1 && HS.state === 'on' && (K.k - k0) % 40 === 0) K.shot('2nd +' + ((K.k - k0) / 60).toFixed(1) + 's'); }
      res.push({ sec: +((K.k - k0) / 60).toFixed(1), played: +(HS.fallSec || 0).toFixed(1), jumped: HS.fallJumped, known: HS.fallLen });
    }
    return { url: K.sheet(8), res, fail: !(res[0].jumped === false && res[1].jumped === true && res[1].sec < 7 && res[1].sec > 3.5) };
  });
  // 5. the rule cards of the chain: one card a stage, none after a fall, the RULES button, the end card
  await run('tap_rules', '?seven=SSSSSS', () => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.fight, S = R.SevenRun, K = window.__kit(), cards = [], res = {};
    const heads = [];
    // ticks until the fight asks for a blow (cards are tapped away and their heads kept; a beating is tapped through) or `stop` is true
    const settle = (label, stop) => { for (let i = 0; i < 9000; i++) { K.tick(); if (sc.F && sc.cardLines) { const h = sc.cardLines[0]; if (heads.indexOf(label + '|' + h) < 0) { heads.push(label + '|' + h); if (/STAGE/.test(h)) K.shot(label + ' CARD'); } if (K.k % 20 === 0) sc.up(90, 100); } else if (R.HuntShow.busy && K.k % 30 === 0) sc.up(90, 150); if (stop && stop()) return; if (!stop && sc.F && sc.picking && !sc.cardLines && sc.choice === null && sc.def.stage === S.n && !R.HuntShow.busy) return; } };
    const of = label => heads.filter(h => h.indexOf(label + '|') === 0).map(h => h.split('|')[1]);
    settle('S1'); res.stage1 = of('S1'); K.shot('S1 play');
    const rb = R.HuntStages.RB; sc.down(rb.x + 10, sc.rect.y + rb.y + 4); sc.up(rb.x + 10, sc.rect.y + rb.y + 4); K.tick(); K.shot('RULES tapped'); res.rulesOpen = !!sc.rulesOpen; sc.up(90, 100); K.tick(); res.rulesClosed = !sc.rulesOpen;
    let L, n0 = S.n;
    for (let j = 0; j < 60 && S.n === 1; j++) { sc.F.r.hp = 1; L = R.Rule.legal(sc.F, 'p'); sc.key(L.indexOf('S') >= 0 ? 'S' : L[0]); let turn = sc.F.turn; settle('S1b', () => S.n !== 1 || (sc.picking && !sc.cardLines && sc.choice === null && sc.F.turn !== turn && !R.HuntShow.busy)); }
    settle('S2'); res.stage2 = of('S2'); K.shot('S2 play');
    for (let j = 0; j < 80 && S.falls === 0; j++) { sc.F.p.hp = 1; L = R.Rule.legal(sc.F, 'p'); sc.key(L[j % L.length]); let turn = sc.F.turn; settle('S2b', () => S.falls > 0 || (sc.picking && !sc.cardLines && sc.choice === null && sc.F.turn !== turn && !R.HuntShow.busy)); }
    for (let i = 0; i < 200; i++) K.tick();
    settle('S2again'); res.afterFall = of('S2again'); K.shot('S2 after a fall'); res.falls = S.falls;
    // the end card: jump the chain to its last stage and win it
    S.n = S.plan.stages.length; S.done({ winner: 'p', finisher: 'S', turn: 1 }, null, sc.F); for (let i = 0; i < 40; i++) K.tick(); K.shot('END CARD'); res.fallen = S.fallen;
    return { url: K.sheet(8), res, fail: !(res.stage1.some(h => /STAGE ONE/.test(h)) && res.stage2.some(h => /STAGE TWO/.test(h)) && !res.afterFall.some(h => /STAGE/.test(h)) && res.rulesOpen && res.rulesClosed) };
  });
  await b.close(); if (bad) { console.log(bad + ' film(s) failed'); process.exit(1); }
})();
