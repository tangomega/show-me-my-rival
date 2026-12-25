// SHOW ME MY RIVAL - where does the player wait in the seventh fight? (SEVENTH_PACING.md)
//
//   node tools/pace7.js [--fights N] [--forms 2,3;6,5] [--read 0.6] [--file index.html] [--seen] [--json]
//
// Plays whole seventh fights in the built page, in Chromium, with a stepped clock, and measures the game time between two
// moments in which the player has something to decide. Thinking takes no time here: add --think seconds a choice for the
// length a person would feel (default 4). The player picks the winning move with chance --read, else any.
// --seen: the save already knows every scene, as it would for a player who comes back.
'use strict';
const fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('fights', 5), READ = +arg('read', 0.6), THINK = +arg('think', 4), FILE = path.resolve(arg('file', path.join(__dirname, '..', 'index.html')));
const FORMS = arg('forms', '2,3;5,6;7,2;3,5;6,7').split(';').map(f => f.split(',').map(Number)), SEEN = process.argv.includes('--seen'), JSON_OUT = process.argv.includes('--json');
const FRAME = 1000 / 30, MAX_MS = 45 * 60 * 1000;

async function fight(browser, form, seed) {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } }), errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => { let q = []; window.__ts = 0; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.__one = ms => { window.__ts += ms; const a = q; q = []; a.forEach(f => f(window.__ts)); }; });
  const html = fs.readFileSync(FILE, 'utf8');
  await page.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await page.goto('http://game.test/');
  await page.evaluate(({ form, seed, SEEN }) => {
    const R = RIVAL, G = R.Game; G.meta.seenTutorial = true;
    if (SEEN) { G.meta.altar.seen = 5; G.meta.altar.scenes = {}; if (R.Scenes7) R.Scenes7.all().forEach(s => { G.meta.altar.scenes[s.id] = 3; }); }
    const run = G.run = R.Run.create(G.meta, { seed, now: 1e12 });
    for (let i = 0; i < 6; i++) {
      const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0; Object.assign(run.seg, { kill: 'SGFSGF'[(i + seed) % 6], turns: 8 });
      R.Run.endDuel(run, G.meta, 'p', null); if (run.offer.doors) R.Run.takeDoor(run, run.offer.doors[0]); R.Run.pick(run, run.offer.choices[0], G.meta);
    }
    run.form7 = [1, form[0], form[1], 4]; run.pHp = run.pMaxHp; let s = seed >>> 0;
    window.__rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    G.save(); R.Engine.go('duel', null, 0);
  }, { form, seed, SEEN });
  const out = { form, choices: [], ms: 0, end: null, errs };
  while (out.ms < MAX_MS && !out.end) {
    const r = await page.evaluate(({ FRAME, READ }) => {                  // up to ten seconds at a time
      const R = RIVAL, G = R.Game, t0 = window.__ts, got = [];
      while (window.__ts - t0 < 10000) {
        window.__one(FRAME);
        if (R.Engine.sceneName !== 'duel') return { got, end: R.Engine.sceneName, now: window.__ts };
        const p = R.Scenes.duel.peek(); if (!p) continue;
        const kind = p.finish || p.choosing ? 'finish' : p.input ? 'move' : null; if (!kind) continue;
        const legal = 'SGF'.split('').filter(m => p.legal[m]); if (!legal.length) continue;
        const d = G.run.duel, seal = G.run.pending && G.run.pending.sealed, win = seal && R.LOSES_TO[seal.move];
        const m = kind === 'move' && window.__rnd() < READ && legal.indexOf(win) >= 0 ? win : legal[Math.floor(window.__rnd() * legal.length)];
        if (kind === 'move') d.p.hp = Math.max(d.p.hp, 14);           // it is the length that is measured: the player lives
        got.push({ t: window.__ts, kind, act: d.altar ? d.altar.act : 0, turn: d.turn });
        R.Scenes.duel.key(m); window.__one(FRAME);
      }
      return { got, end: null, now: window.__ts };
    }, { FRAME, READ });
    out.choices.push(...r.got); out.ms = r.now; out.end = r.end;
  }
  await page.close();
  return out;
}

function report(f) {
  const c = f.choices.filter((x, i, l) => !i || x.t - l[i - 1].t > 100 || x.kind !== l[i - 1].kind), gaps = [];      // a button still lit is no new choice
  let last = 0;
  c.forEach(x => { gaps.push({ s: (x.t - last) / 1000, at: last / 1000, act: x.act, kind: x.kind }); last = x.t; });
  gaps.push({ s: (f.ms - last) / 1000, at: last / 1000, act: 'end', kind: 'end' });
  const s = gaps.map(g => g.s).sort((a, b) => a - b), sum = s.reduce((a, b) => a + b, 0), acts = {};
  gaps.forEach(g => { const a = acts[g.act] || (acts[g.act] = { n: 0, s: 0, max: 0 }); a.n++; a.s += g.s; a.max = Math.max(a.max, g.s); });
  return { form: f.form, choices: c.length, watched: sum, felt: sum + c.length * THINK, mean: sum / c.length, p50: s[s.length >> 1], over12: gaps.filter(g => g.s > 12), longest: gaps.slice().sort((a, b) => b.s - a.s).slice(0, 6), acts, end: f.end, errs: f.errs };
}

if (require.main === module) (async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), all = [];
  for (let i = 0; i < N; i += 2) all.push(...await Promise.all([i, i + 1].filter(k => k < N).map(k => fight(b, FORMS[k % FORMS.length], 11 + k * 7))));
  await b.close();
  const R = all.map(report);
  if (JSON_OUT) { console.log(JSON.stringify(R)); return; }
  R.forEach(r => {
    const x = v => v.toFixed(1);
    console.log('1,' + r.form.join(',') + ',4: ' + r.choices + ' choices, ' + x(r.watched / 60) + ' min watched, ' + x(r.felt / 60) + ' min with ' + THINK + ' s a choice; a choice every ' + x(r.mean) + ' s (half within ' + x(r.p50) + '), ' + r.over12.length + ' waits over 12 s' + (r.end ? '' : ', NOT FINISHED') + (r.errs.length ? ', ERRORS ' + r.errs[0] : ''));
    console.log('   longest: ' + r.longest.map(g => x(g.s) + ' s at ' + Math.floor(g.at / 60) + ':' + ('0' + Math.floor(g.at % 60)).slice(-2) + ' (' + g.act + ')').join(', '));
    console.log('   by movement: ' + Object.keys(r.acts).map(a => a + ': ' + r.acts[a].n + ' in ' + x(r.acts[a].s) + ' s').join(', '));
  });
})();
module.exports = { report };
