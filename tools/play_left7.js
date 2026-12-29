// Dev-only: what a place of the mixed seventh fight leaves behind in the next (R.Altar.left, scene7_left.js), played in the built page.
//   node tools/play_left7.js [--id 5] [--in 6] [--seed 1] [--plan w.w.c.l] [--strip N]      OUT=<folder>: left-<id>.png, a contact sheet
//   --id    the place that was: 2 the Storm, 3 the Thief, 5 the Toll, 6 the Wager, 7 the Late Mirror     --in  the place that is
//   --plan  w win, l lose, c clash (the script looks at the seal to do that; a player cannot)     --strip  a picture every N frames, not only of the choices
'use strict';
const fs = require('fs'), path = require('path'), { open, pick, pw } = require('./play_press7.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, OUT = process.env.OUT || path.join(__dirname, 'out'), LOSES = { S: 'G', G: 'F', F: 'S' }, BEATS = { S: 'F', G: 'S', F: 'G' };
(async () => {
  const id = +arg('id', 5), here = +arg('in', id === 6 ? 5 : 6), seed = +arg('seed', 1), plan = arg('plan', 'w.w.c.l.c.w').split('.'), every = +arg('strip', 0), log = [], shots = [];
  const b = await pw.chromium.launch(), p = await open(b, seed, 2);
  await p.evaluate(([seed, id, here]) => {
    const R = RIVAL, G = R.Game; G.meta.seenTutorial = true; const run = G.run = R.Run.create(G.meta, { seed, now: 1e12 });
    for (let i = 0; i < 6; i++) { const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0; Object.assign(run.seg, { kill: 'SGFSGF'[(i + seed) % 6], turns: 8 }); R.Run.endDuel(run, G.meta, 'p', null); if (run.offer.doors) R.Run.takeDoor(run, run.offer.doors[0]); R.Run.pick(run, run.offer.choices[0], G.meta); }
    run.pHp = run.pMaxHp; R.Run.startDuel(run); run.form7 = [1, id, here].concat([2, 3, 5, 6, 7].filter(x => x !== id && x !== here).slice(0, 2), 4);
    for (const k of [2, 3]) { run.duel.over = 'p'; run.duel.r.hp = 0; R.Altar.finish(run.duel, 'F'); R.Run.endDuel(run, G.meta, 'p', null); R.Run.startPhase(run, k, { finish: 'F' }); }
    G.save(); R.Engine.go('duel', null, 0); window.__left = () => R.Game.run.duel.altar.left;
  }, [seed, id, here]);
  const snap = async () => shots.push(await p.evaluate(() => document.getElementById('game').toDataURL('image/png')));
  let k = await p.evaluate(() => __run(3600) && __peek()), n = 0; await snap();
  for (const w of plan) {
    if (!k || k.over || k.choosing || !k.seal) break;
    const m = [w === 'w' ? LOSES[k.seal] : w === 'l' ? BEATS[k.seal] : k.seal, 'S', 'G', 'F'].find(x => k.legal[x]), was = k.hp.join('/');
    await p.evaluate(() => { const d = RIVAL.Game.run.duel; d.p.hp = Math.max(d.p.hp, 16); d.r.hp = Math.max(d.r.hp, 14); d.altar.poise.p = d.altar.poise.r = 0; });      // it is not about who wins
    await pick(p, m);
    for (let i = 0; i < 3600; i++) { const on = await p.evaluate(n => { for (let j = 0; j < n; j++) { __one(1000 / 60); const k = __peek(); if (k && k.input && j > 1) return true; } return false; }, every || 60); if (on) break; if (every) await snap(); }
    k = await p.evaluate(() => __peek()); await snap(); log.push((++n) + ' ' + w + ' (' + m + ') hp ' + was + ' -> ' + (k ? k.hp.join('/') : '-') + '  left ' + JSON.stringify(await p.evaluate(() => __left())));
  }
  const u = await p.evaluate(async s => { const im = await Promise.all(s.map(x => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = x; }))), w = im[0].width, h = im[0].height, n = Math.min(6, im.length), c = document.createElement('canvas'); c.width = n * w; c.height = Math.ceil(im.length / n) * h; const g = c.getContext('2d'); im.forEach((i, j) => g.drawImage(i, (j % n) * w, Math.floor(j / n) * h)); return c.toDataURL('image/png'); }, shots);
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'left-' + id + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  console.log((p.errs.length || n < plan.length ? 'FAIL ' : 'ok   ') + id + ' in ' + here + '\n  ' + log.join('\n  ') + (p.errs.length ? '\n  ' + p.errs[0].slice(0, 500) : '')); await b.close();
  process.exit(p.errs.length ? 1 : 0);
})();
