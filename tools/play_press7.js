// Dev-only: plays the Storm of the seventh fight in the built page up to a blow held in the air, and on along a path.
//   node tools/play_press7.js <path> [--seed 1] [--strip every] [--scale 2] [--film file] [--reload] [--think 0.6]
//   path: w win, l lose, c clash, o break off, one a choice: w.w.w  w.o  c.l     (the script looks at the seal to do that; a player cannot)
//   --strip N   a contact sheet, one picture every N frames, from the exchange that opens it. OUT=<folder>
//   --film F    every frame of it to F.mkv, and what was heard to F.json (for the recorder's audio.js)
//   --reload    closes and opens the page at every choice: the pose, the answer and what is held must come back
//   --knot p|r  the strings of the Wager (knot7.js), opened by you or by him
//   --echo p|r  the same second again, in the Late Mirror (echo7.js), the same
//   --toll p|r  the house of the Toll (heave7.js): opened by whoever strikes when the bell falls; w pushes harder than he does, l less, c as hard
//   --shape p   the shapes of the Thief (shape7.js): opened by a win while he holds a move; w he is found or you are not, l the other way, 1 2 3 the window, the door, the stairs
//   --red p|r   the row of the ruthless route instead (red7.js), opened by you or by him, in stage --stage 3 or 4
//   --asks F    a picture of every choice, side by side in F.png
//   --all       only checks: every path, both ends of the roof, no error, always back at the buttons
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes('--' + k);
const FILE = path.resolve(arg('file', path.join(__dirname, '..', 'index.html'))), html = fs.readFileSync(FILE, 'utf8'), OUTD = process.env.OUT || path.join(__dirname, 'out');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }

async function open(b, seed, scale, stored) {
  const p = await b.newPage({ viewport: { width: 180 * scale, height: 330 * scale } }), errs = []; p.errs = errs;
  p.on('pageerror', e => errs.push(e.stack || String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(([seed, stored]) => {
    let q = [], s = seed * 7919 >>> 0; window.__ts = 0; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.__one = ms => { window.__ts += ms; const a = q; q = []; a.forEach(f => f(window.__ts)); };
    Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    Date.now = () => 1766500000000 + Math.floor(window.__ts); window.AudioContext = window.webkitAudioContext = undefined;
    if (stored) for (const k in stored) localStorage.setItem(k, stored[k]);
  }, [seed, stored || null]);
  await p.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await p.goto('http://game.test/');
  await p.evaluate(() => {
    const R = RIVAL, A = window.__audio = []; for (const n of ['sfx', 'music', 'heartbeat', 'intensity', 'breath', 'tollCount', 'stake', 'resolve']) { const f = R.Audio[n]; if (f) R.Audio[n] = function (a, b) { A.push([window.__ts, n, a, b]); return f(a, b); }; }
    window.__peek = () => { const k = R.Scenes.duel.peek(), r = R.Game.run, d = r && r.duel; return k && d ? { input: !!k.input, choosing: k.choosing, press: d.altar && (d.altar.press || d.altar.red && Object.assign({ held: d.altar.red.pot }, d.altar.red) || d.altar.knot && Object.assign({ held: d.altar.knot.pot }, d.altar.knot) || d.altar.echo && Object.assign({ held: d.altar.echo.val }, d.altar.echo) || d.altar.shape && Object.assign({ held: d.altar.shape.half + d.altar.shape.path }, d.altar.shape) || d.altar.heave && Object.assign({ held: d.altar.heave.p + '-' + d.altar.heave.r }, d.altar.heave)), pressed: d.altar && d.altar.pressed, seal: r.pending && r.pending.sealed.move, hp: [d.p.hp, d.r.hp], phase: d.phase, over: d.over, legal: k.legal, tell: k.tell } : null; };
    window.__run = max => { let i = 0; for (; i < max; i++) { __one(1000 / 60); const k = __peek(); if (k && k.input) break; } return i < max; };
  });
  return p;
}
const SH = arg('shape', null), HV = arg('toll', SH), EC = arg('echo', HV), KN = arg('knot', EC), RED = arg('red', KN), STAGE = +arg('stage', 3);
async function jump(p, seed) {
  await p.evaluate(([seed, RED, STAGE, KN, EC, HV, SH]) => {
    const R = RIVAL, G = R.Game; G.meta.seenTutorial = true; const run = G.run = R.Run.create(G.meta, { seed, now: 1e12 });
    for (let i = 0; i < 6; i++) { const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0; Object.assign(run.seg, { kill: RED ? 'S' : 'SGFSGF'[(i + seed) % 6], turns: 8 }); R.Run.endDuel(run, G.meta, 'p', null); if (run.offer.doors) R.Run.takeDoor(run, run.offer.doors[0]); R.Run.pick(run, run.offer.choices[0], G.meta); }
    run.pHp = run.pMaxHp; let d = R.Run.startDuel(run);
    if (RED) { for (let q = 2; q <= STAGE; q++) { d.over = 'p'; d.r.hp = 0; R.Run.endDuel(run, G.meta, 'p', null); R.Run.startPhase(run, q, { finish: 'S' }); d = run.duel; } G.save(); R.Engine.go('duel', null, 0); return; }
    run.form7 = SH ? [1, 3, 7, 4] : HV ? [1, 5, 7, 4] : EC ? [1, 7, 5, 4] : KN ? [1, 6, 5, 4] : [1, 2, 5, 4]; d.over = 'p'; d.r.hp = 0; R.Altar.finish(d, 'F'); R.Run.endDuel(run, G.meta, 'p', null); R.Run.startPhase(run, 2, { finish: 'F' }); G.save(); R.Engine.go('duel', null, 0);
  }, [seed, KN ? null : RED, STAGE, KN, EC, HV, SH]);
}
const LOSES = { S: 'G', G: 'F', F: 'S' }, BEATS = { S: 'F', G: 'S', F: 'G' }, KEY = { S: 's', G: 'g', F: 'f', B: 'b' };
async function pick(p, m) { await p.evaluate(k => { window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); }, KEY[m]); }

async function play(b, steps, o) {
  let p = await open(b, o.seed, o.scale || 1), log = [], asked = [], stuck = false, ff = null, shots = [], t0 = 0;
  await jump(p, o.seed);
  const wait = async () => { if (!(await p.evaluate(() => __run(3600)))) stuck = true; return p.evaluate(() => __peek()); };
  let k = await wait(), n = 0;
  // up to the first single exchange: clash until the string is over, then win
  while (!stuck && !k.press && n++ < 30) {
    const str = !RED && await p.evaluate(() => { const s = RIVAL.Game.run.duel.altar.str; return !!s && s.i < 2; }), row = SH ? await p.evaluate(() => !!RIVAL.Game.run.duel.altar.stolen) : HV ? await p.evaluate(() => RIVAL.Altar.tolls(RIVAL.Game.run.duel)) : KN ? await p.evaluate(n => RIVAL.Game.run.duel.turn >= n, EC ? 2 : 4) : RED ? await p.evaluate(q => { const a = RIVAL.Game.run.duel.altar; return (q === 'p' ? a.fury : a.rage) > RIVAL.Karma.TUNE.HEAT[a.stage]; }, RED) : !str, want = HV && !row ? [HV === 'p' ? BEATS[k.seal] : LOSES[k.seal]] : KN && !row ? [k.seal] : str ? [k.seal, LOSES[k.seal]] : [RED === 'r' ? BEATS[k.seal] : LOSES[k.seal]], m = want.concat(['S', 'G', 'F']).find(x => k.legal[x]);
    if (o.verbose) console.log(n, str, JSON.stringify(k));
    if (k.over || k.choosing) return { log: ['never opened'], errs: p.errs, stuck: true };
    if (row && (m === want[0] || SH) && (o.strip || o.film)) { t0 = await p.evaluate(() => { window.__audio.length = 0; return __ts; }); if (o.film) ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '60', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', o.film + '.mkv'], { stdio: ['pipe', 'inherit', 'inherit'] });
      await film(o.lead || 0.5); await pick(p, m); await film(60, true); if (!(await p.evaluate(() => __peek()) || {}).press) { shots.length = 0; if (ff) { ff.stdin.end(); await new Promise(z => ff.on('close', z)); ff = null; await p.evaluate(() => { window.__fn = 0; }); } } } else { await pick(p, m); await wait(); }
    k = await p.evaluate(() => __peek());
  }
  log.push('held ' + (k.press && k.press.held));
  async function film(sec, till) {                                        // steps frame by frame, keeping the pictures
    const every = o.film ? 1 : o.strip; let left = Math.round(sec * 60);
    while (left > 0) {
      const r = await p.evaluate(([n, every, till, png]) => { const c = document.getElementById('game'), out = []; let i = 0, done = false; for (; i < n; i++) { __one(1000 / 60); window.__fn = (window.__fn || 0) + 1; if (window.__fn % every === 0) out.push(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.9)); if (till && __peek() && __peek().input) { done = true; break; } } return { out, done, i }; }, [Math.min(left, o.film ? 30 : 60), every, !!till, !!o.film]);
      for (const x of r.out) { const buf = Buffer.from(x.split(',')[1], 'base64'); if (ff) { if (!ff.stdin.write(buf)) await new Promise(z => ff.stdin.once('drain', z)); } else shots.push(x); }
      left -= 60 > left ? left : Math.min(left, o.film ? 30 : 60); if (r.done) return; if (await p.evaluate(() => RIVAL.Engine.sceneName !== 'duel')) return;
    }
    if (till) stuck = true;
  }
  for (const s of steps) {
    if (stuck || !k.press) break;
    if (o.reload) {
      const stored = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) o[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); return o; }), was = JSON.stringify([k.press, k.seal, k.hp, k.tell]);
      const e = p.errs; await p.close(); p = await open(b, o.seed + 1, 1, stored); p.errs.push(...e); await p.evaluate(() => { for (let i = 0; i < 60; i++) __one(16); RIVAL.Game.resume(); }); k = await wait();
      if (JSON.stringify([k.press, k.seal, k.hp, k.tell]) !== was) log.push('RELOAD DIFFERS ' + was + ' / ' + JSON.stringify([k.press, k.seal, k.hp, k.tell]));
    }
    if (o.asks) asked.push(await p.evaluate(() => { for (let i = 0; i < 40; i++) __one(1000 / 60); return document.getElementById('game').toDataURL('image/png'); }));
    let m = s === 'o' ? 'B' : s === 'c' ? k.seal : s === 'l' ? BEATS[k.seal] : LOSES[k.seal];
    if (SH) { const l = ['S', 'G', 'F'].filter(q => k.legal[q]), same = (s === 'w') === !k.press.half; m = +s ? 'SGF'[s - 1] : l.find(q => (q === k.seal) === same) || l[0]; }
    else if (HV) { const l = ['S', 'G', 'F'].filter(q => k.legal[q]), n = { S: 1, G: 2, F: 3 }; m = +s ? 'SGF'[s - 1] : l.find(q => s === 'c' ? q === k.seal : s === 'w' ? n[q] > n[k.seal] : n[q] < n[k.seal]) || (s === 'w' ? l[l.length - 1] : l[0]); }
    if (m !== 'B' && !k.legal[m]) { log.push(s + ': ' + m + ' is broken, lets go instead'); m = 'B'; }
    if (o.film || o.strip) { await film(o.think || 0.6); await pick(p, m); await film(60, true); } else { await pick(p, m); await wait(); }
    const a = k; k = await p.evaluate(() => __peek()) || { hp: [] };
    log.push(s + ':' + m + ' (it ' + a.seal + ') held ' + (k.press ? k.press.held : '-') + ' hp ' + k.hp.join('/') + (k.over ? ' over ' + k.over : ''));
  }
  if (o.film) { await film(o.tail || 1.5); ff.stdin.end(); await new Promise(z => ff.on('close', z)); fs.writeFileSync(o.film + '.json', JSON.stringify({ frames: await p.evaluate(() => __fn), audio: (await p.evaluate(() => __audio)).map(a => [a[0] - t0, a[1], a[2], a[3]]) })); }
  if (o.asks && asked.length) {
    const url = await p.evaluate(async l => { const im = await Promise.all(l.map(s => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = s; }))), w = im[0].width + 4, c = document.createElement('canvas'); c.width = w * im.length; c.height = im[0].height; im.forEach((i, k) => c.getContext('2d').drawImage(i, k * w, 0)); return c.toDataURL('image/png'); }, asked);
    fs.writeFileSync(o.asks + '.png', Buffer.from(url.split(',')[1], 'base64'));
  }
  if (o.strip) {
    const url = await p.evaluate(async shots => { const im = await Promise.all(shots.map(s => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = s; }))), w = im[0].width, h = im[0].height, cols = Math.max(3, Math.floor(1980 / (w + 3))), c = document.createElement('canvas'); c.width = cols * (w + 3); c.height = Math.ceil(im.length / cols) * (h + 3); const g = c.getContext('2d'); im.forEach((i, k) => g.drawImage(i, k % cols * (w + 3), (k / cols | 0) * (h + 3))); return c.toDataURL('image/jpeg', 0.86); }, shots);
    fs.mkdirSync(OUTD, { recursive: true }); const f = path.join(OUTD, (SH ? 'shape_' + SH : HV ? 'toll_' + HV : EC ? 'echo_' + EC : KN ? 'knot_' + KN : RED ? 'red_' + RED : 'play_') + steps.join('') + '.jpg'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); log.push(f);
  }
  const errs = p.errs; await p.close(); return { log, errs, stuck };
}
module.exports = { play, open, pick, pw };
if (require.main === module) (async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  const list = has('all') ? RED ? ['o', 'w.w.w.w', 'l.l.l.l', 'c.c.c.c', 'w.l.w.l', 'l.w.c.o', 'l.o', 'w.w.o', 'l.l.o', 'w.c.l.o'] : ['w.w.w', 'o', 'w.o', 'w.w.o', 'l', 'w.l', 'w.w.l', 'c.w.c.w.c.w', 'c.c.o'] : [process.argv[2] || 'w.w.w'], seeds = has('all') ? [1, 2, 3, 4, 5] : [+arg('seed', 1)];
  for (const l of list) for (const seed of seeds) {
    const r = await play(b, l.split('.'), { seed, scale: +arg('scale', 1), strip: +arg('strip', 0), film: arg('film', null), asks: arg('asks', null), think: +arg('think', 0.6), verbose: has('verbose'), reload: has('reload') || (has('all') && seed === 2) });
    const e = r.errs.length || r.stuck || r.log.some(x => /DIFFERS|never/.test(x)); if (e) bad++;
    console.log((e ? 'FAIL ' : 'ok   ') + l + ' #' + seed + '  ' + r.log.join(' | ') + (r.stuck ? ' STUCK' : '') + (r.errs.length ? '\n   ' + r.errs[0].slice(0, 500) : ''));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
