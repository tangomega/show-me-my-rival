// Dev-only: how long each frame of the seventh fight keeps the phone's processor busy, with the processor slowed down.
//   node tools/perf7.js [slow=4] [forms=1234,1567] [top=12]
//   CHIP=1 real WebGL, painted by the processor here, so far slower than any phone (left out otherwise).  PLAIN=1 no WebGL.
//   PROFILE=1 where the time goes (functions, whole fight).  SPIKES=ms the stacks inside frames over that.
// It plays the built index.html with a simple bot, one stepped frame at a time, and times the game's own work in every frame:
// script and 2d drawing calls. What the chip itself needs is not in it: there is
// no chip here. So compare runs on one machine, and look at the worst frames against the median, not at the number alone.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const slow = +process.argv[2] || 4, forms = (process.argv[3] || '1234,1567').split(','), top = +process.argv[4] || 12;
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const setup = chip => {
  if (!chip) {                                                       // a graphics chip that answers at once and draws nothing
    const real = HTMLCanvasElement.prototype.getContext, none = function () { return {}; };
    const gl = new Proxy({}, { get: (o, k) => k === 'getProgramParameter' ? () => 1 : k === 'getShaderParameter' ? () => true : k === 'getActiveUniform' ? () => ({ name: 'none' }) : none, has: () => true });
    HTMLCanvasElement.prototype.getContext = function (k) { if (/webgl/.test(k)) { real.call(this, '2d'); return gl; } return real.apply(this, arguments); };
  }
  let q = []; const real = window.requestAnimationFrame.bind(window); window.__real = () => new Promise(real); window.__ts = 0; window.__log = []; window.__cue = '';
  window.requestAnimationFrame = f => { q.push(f); return q.length; };
  window.__one = rec => {
    window.__ts += 1000 / 60; const a = q; q = [];
    const t0 = performance.now(); a.forEach(f => f(window.__ts));
    const ms = performance.now() - t0;
    if (rec) { const d = RIVAL.Game.run && RIVAL.Game.run.duel; __log.push([ms, d && d.altar ? d.altar.act : 0, __cue, Math.round(t0 * 1000)]); }
    return ms;
  };
};
const start = form => {
  const R = RIVAL, G = R.Game; let i;
  for (i = 0; i < 30; i++) __one();
  G.meta.seenTutorial = true; R.Run.repairMeta(G.meta); G.run = null; G.newRun(null);
  const r = G.run;
  for (i = 1; i < 7; i++) { r.duelN = i; r.stage = 'duel'; r.duel = null; const of = R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); R.Run.pick(r, of.choices[0], G.meta); }
  r.form7 = form.split('').map(Number); r.duel = null; r.pending = null; r.pHp = 22; G.save();
  // what is on the screen, for the report
  const mk = R.Stage.create;
  R.Stage.create = function () {
    const st = mk.apply(this, arguments);
    for (const k of Object.keys(st)) if (typeof st[k] === 'function' && /^(exchange|finisher|transition|stagger|deathblow|enter|tell|quick|arm|end|fall|burst|law|string)/.test(k)) {
      const f = st[k]; st[k] = function (a) { __cue = k + (a && a.pm ? ' ' + a.pm + a.rm + (a.over ? ' end' : '') : typeof a === 'string' || typeof a === 'number' ? ' ' + a : ''); return f.apply(this, arguments); };
    }
    return st;
  };
  __log.length = 0; R.Engine.go('duel', null, 0);
};
// Plays up to `max` frames, each in a real frame of the browser: without those the drawing calls pile up and are paid for in
// lumps that no phone ever sees.
const play = async max => {
  const R = RIVAL, G = R.Game, key = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  for (let n = 0; n < max; n++) {
    await __real(); __one(true);
    const run = G.run, d = run && run.duel, pk = R.Engine.sceneName === 'duel' ? R.Scenes.duel.peek() : null;
    if (!run || (R.Engine.sceneName !== 'duel' && __log.length > 200)) return false;
    if (!pk || !d || !d.altar || n % 12) continue;
    d.p.hp = Math.max(d.p.hp, 12);
    if (pk.finish || (pk.input && pk.choosing)) { key('SGF'[d.turn % 3]); continue; }
    if (pk.input && run.pending) {
      const s = run.pending.sealed, lp = R.Combat.legal(d, 'p'), w = d.turn % 5, m = w === 3 ? s.move : w === 4 ? R.BEATS[s.move] : R.LOSES_TO[s.move];
      key(lp.indexOf(m) >= 0 ? m : lp[0]);
    }
  }
  return true;
};
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];

(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const form of forms) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    p.on('pageerror', e => console.log('PAGE', e.stack || e.message));
    await p.addInitScript(setup, !!process.env.CHIP);
    await p.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await p.goto('http://game.test/');
    if (process.env.PLAIN) await p.evaluate(() => { RIVAL.Lens7.plain = true; });
    const cdp = await p.context().newCDPSession(p);
    await p.evaluate(start, form);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    if (process.env.PROFILE || process.env.SPIKES) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
    const t0 = Date.now();
    while (await p.evaluate(play, 240) && Date.now() - t0 < 240000);
    const log = await p.evaluate(() => __log), lens = await p.evaluate(() => RIVAL.Lens7.state());
    const acts = {};
    log.forEach((l, i) => { l[4] = i; (acts[l[1]] = acts[l[1]] || []).push(l[0]); });
    console.log('form ' + form + ', processor ' + slow + 'x slower, ' + log.length + ' frames, lens ' + JSON.stringify(lens) + ', thrift ' + await p.evaluate(() => RIVAL.Engine.thrift));
    for (const k in acts) { const a = acts[k].slice().sort((x, y) => x - y); console.log('  movement ' + k + ': ' + a.length + ' frames, median ' + pct(a, 0.5).toFixed(1) + ', 95% ' + pct(a, 0.95).toFixed(1) + ', 99% ' + pct(a, 0.99).toFixed(1) + ', worst ' + a[a.length - 1].toFixed(1) + ' ms; over 16.7: ' + a.filter(x => x > 16.7).length + ', over 33: ' + a.filter(x => x > 33.4).length); }
    log.slice().sort((x, y) => y[0] - x[0]).slice(0, top).forEach(l => console.log('    ' + l[0].toFixed(1) + ' ms  frame ' + l[4] + ', movement ' + l[1] + ', ' + (l[2] || 'opening')));
    if (process.env.PROFILE || process.env.SPIKES) {
      const { profile } = await cdp.send('Profiler.stop'), by = {}, tot = {}, N = {}, up = {};
      profile.nodes.forEach(n => { N[n.id] = n; (n.children || []).forEach(c => { up[c] = n.id; }); });
      const name = n => n.callFrame.functionName + ':' + (n.callFrame.lineNumber + 1), lines = html.split('\n');
      const lim = +process.env.SPIKES || 0, one = name(profile.nodes.find(n => n.callFrame.functionName === 'window.__one'));
      const stack = id => { const o = []; for (let k = id; k; k = up[k]) o.push(name(N[k])); return o; };
      let sum = 0, run = [], long = 0;
      const count = (id, dt) => { const s = stack(id), seen = {}; sum += dt; by[s[0]] = (by[s[0]] || 0) + dt; s.forEach(k => { if (!seen[k]) { seen[k] = 1; tot[k] = (tot[k] || 0) + dt; } }); };
      const flush = () => { const ms = run.reduce((a, r) => a + r[1], 0); if (ms > lim) { long++; run.forEach(r => count(r[0], r[1])); } run = []; };
      profile.samples.forEach((id, i) => {                               // samples that follow each other inside one step are one frame
        const f = N[id].callFrame.functionName, dt = (profile.timeDeltas[i + 1] || 0) / 1000;
        if (/\((garbage|program)/.test(f) ? run.length : stack(id).indexOf(one) >= 0) run.push([id, dt]); else flush();
      });
      flush(); console.log('  ' + long + ' frames over ' + lim + ' ms');
      const show = o => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, +process.env.LINES || 28).map(e => '    ' + (100 * e[1] / sum).toFixed(1).padStart(5) + '%  ' + e[0] + '  ' + (lines[+e[0].split(':').pop() - 1] || '').trim().slice(0, 70)).join('\n');
      console.log('  own time\n' + show(by) + '\n  with what it calls\n' + show(tot));
    }
    await p.close();
  }
  await b.close();
})();
