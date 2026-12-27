// Dev-only: the nine rooms of fights 1 to 6 on a slow processor, and how often they flash.
//   node tools/perf6.js speed [rooms=nave,moon] [slow=4] [frames=900]    the game's own work per frame, chip left out (see perf7.js)
//   node tools/perf6.js flash [rooms=nave,moon] [frames=900]             real picture: light/dark swaps in any second (more than 3 pairs is too many)
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const flash = process.argv[2] === 'flash', ids = (process.argv[3] || 'nave,vespers,leak,draught,wake,moon,kiln,feast,stage').split(',');
const slow = flash ? 1 : +process.argv[4] || 4, frames = +process.argv[flash ? 4 : 5] || 900, html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const setup = chip => {
  if (!chip) {
    const real = HTMLCanvasElement.prototype.getContext, none = function () { return {}; };
    const gl = new Proxy({}, { get: (o, k) => k === 'getProgramParameter' ? () => 1 : k === 'getShaderParameter' ? () => true : k === 'getActiveUniform' ? () => ({ name: 'none' }) : none, has: () => true });
    HTMLCanvasElement.prototype.getContext = function (k) { if (/webgl/.test(k)) { real.call(this, '2d'); return gl; } return real.apply(this, arguments); };
  }
  let q = []; const real = window.requestAnimationFrame.bind(window); window.__real = () => new Promise(real); window.__ts = 0;
  window.requestAnimationFrame = f => { q.push(f); return q.length; };
  window.__one = () => { window.__ts += 1000 / 60; const a = q; q = []; const t = performance.now(); a.forEach(f => f(window.__ts)); return performance.now() - t; };
};
const start = id => {
  const R = RIVAL, G = R.Game; let i;
  for (i = 0; i < 30; i++) __one();
  G.meta.seenTutorial = true; R.Run.repairMeta(G.meta); G.run = null; G.newRun(null);
  const r = G.run, n = Math.min(R.Trials.IDS.indexOf(id) + 1, 6);
  for (i = 1; i < n; i++) { r.duelN = i; r.stage = 'duel'; r.duel = null; const of = R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); R.Run.pick(r, of.choices[0], G.meta); }
  r.ghost = null; r.rooms[n - 1] = id; r.duel = null; r.pending = null; G.save(); const t = performance.now(); R.Art.ROOMS[id].prime(); window.__prime = performance.now() - t; R.Engine.go('duel', null, 0);
};
const play = async ([max, flash]) => {
  const R = RIVAL, G = R.Game, key = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k })), log = [], lum = [], c = document.createElement('canvas'), src = document.getElementById('game');
  c.width = 12; c.height = 20; const g = c.getContext('2d', { willReadFrequently: true });
  for (let n = 0; n < max; n++) {
    if (!flash || n % 30 === 0) await __real(); log.push(__one());
    if (flash && n % 2 === 0) { g.drawImage(src, 0, src.height * 0.1, src.width, src.height * 0.55, 0, 0, 12, 20); const d = g.getImageData(0, 0, 12, 20).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * Math.pow(d[i] / 255, 2.2) + 0.7152 * Math.pow(d[i + 1] / 255, 2.2) + 0.0722 * Math.pow(d[i + 2] / 255, 2.2); lum.push(s / 240); }
    const run = G.run, d = run && run.duel, pk = R.Engine.sceneName === 'duel' ? R.Scenes.duel.peek() : null;
    if (R.Engine.sceneName !== 'duel' && n > 200) break;
    if (!pk || !d || n % 8) continue;
    d.p.hp = Math.max(d.p.hp, 12); if (n < max - 300) d.r.hp = Math.max(d.r.hp, 3);
    if (pk.finish) { key('S'); continue; }
    if (pk.input && run.pending) { const s = run.pending.sealed, lp = R.Combat.legal(d, 'p'), w = d.turn % 4, m = s.flurry ? 'SGF'[n % 3] : w === 3 ? s.move : w === 2 ? R.BEATS[s.move] : R.LOSES_TO[s.move]; key(lp.indexOf(m) >= 0 ? m : lp[0]); }
  }
  // swaps: the picture gets brighter or darker by a tenth of full light, against the last turning point, while the darker of the two is below 0.8
  let ref = lum[0], dir = 0, sw = [], worst = 0, at = 0;
  lum.forEach((v, i) => { const e = v - ref; if (dir >= 0 ? v > ref : v < ref) ref = v; if (Math.abs(e) >= 0.1 && Math.sign(e) !== dir) { dir = Math.sign(e); ref = v; sw.push(i); } });
  sw.forEach((i, k) => { let n = 0; for (let j = k; j < sw.length && sw[j] - i < 30; j++) n++; if (n > worst) { worst = n; at = i * 2; } });
  log.sort((a, b) => a - b); const p = q => +log[Math.min(log.length - 1, Math.floor(log.length * q))].toFixed(1);
  return { n: log.length, median: p(0.5), p95: p(0.95), p99: p(0.99), worst: p(1), prime: Math.round(window.__prime), swaps: sw.length, inOneSecond: worst, atFrame: at, turns: G.run && G.run.duel ? G.run.duel.turn : 0 };
};
(async () => {
  const b = await pw.chromium.launch();
  for (const id of ids) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: flash ? 1 : 3 });
    p.on('pageerror', e => console.log('PAGE', e.stack || e.message));
    await p.addInitScript(setup, flash);
    await p.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await p.goto('http://game.test/');
    if (slow > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: slow });
    await p.evaluate(start, id); const o = await p.evaluate(play, [frames, flash]);
    console.log(id.padEnd(8), flash ? `swaps ${o.swaps}, most in one second ${o.inOneSecond} (frame ${o.atFrame}), turns ${o.turns}` : `median ${o.median}  p95 ${o.p95}  p99 ${o.p99}  worst ${o.worst} ms   painting the room at once ${o.prime} ms   turns ${o.turns}`);
    await p.close();
  }
  await b.close();
})();
