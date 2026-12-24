// Dev-only: the last stage of a mixed seventh fight (six endings, the rule that returns, every place at once), played in the built page.
//   node tools/play_last7.js [--ends SGFSGF] [--seed 1] [--plan w.w.c.l] [--strip N] [--from N]      OUT=<folder>: last7.png, a contact sheet
//   --ends  what ended fights 1 to 6 (small letter: with its challenge met)     --from  no picture before exchange N
//   --plan  w win, l lose, c clash (the script looks at the seal to do that; a player cannot)     --strip  a picture every N frames, not only of the choices
'use strict';
const fs = require('fs'), path = require('path'), { open, pick, pw } = require('./play_press7.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, OUT = process.env.OUT || path.join(__dirname, 'out'), LOSES = { S: 'G', G: 'F', F: 'S' }, BEATS = { S: 'F', G: 'S', F: 'G' };
(async () => {
  const ends = arg('ends', 'SGFsGF'), from = +arg('from', 0), seed = +arg('seed', 1), plan = arg('plan', 'w.w.c.l.w.w.w.w.w.w.w.w.l.w.w.w.w.w.w').split('.'), every = +arg('strip', 0), log = [], shots = [];
  const b = await pw.chromium.launch(), p = await open(b, seed, 2);
  await p.evaluate(([seed, ends]) => {
    const R = RIVAL, G = R.Game; G.meta.seenTutorial = true; const run = G.run = R.Run.create(G.meta, { seed, now: 1e12 });
    for (let i = 0; i < 6; i++) { const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0; Object.assign(run.seg, { kill: ends[i].toUpperCase(), turns: 8 }); R.Run.endDuel(run, G.meta, 'p', null); if (run.offer.doors) R.Run.takeDoor(run, run.offer.doors[0]); R.Run.pick(run, run.offer.choices[0], G.meta); }
    run.pHp = run.pMaxHp; R.Run.startDuel(run); for (let i = 0; i < 6; i++) if (run.scars[i]) run.scars[i].met = ends[i] !== ends[i].toUpperCase();
    for (let k = 2; k <= R.Run.phaseCount(run); k++) { run.duel.over = 'p'; run.duel.r.hp = 0; R.Altar.finish(run.duel, 'F'); R.Run.endDuel(run, G.meta, 'p', null); R.Run.startPhase(run, k, { finish: 'F' }); }
    run.duel.p.hp = run.duel.p.maxHp; G.save(); R.Engine.go('duel', null, 0); window.__left = () => { const a = R.Game.run.duel.altar; return a.play ? 'ending ' + (a.play.i + 1) : a.all ? a.all.on.map(l => l.id) + ' due ' + a.all.due.length : 'owed ' + a.owed; };
  }, [seed, ends]);
  const snap = async () => n < from ? 0 : shots.push(await p.evaluate(() => document.getElementById('game').toDataURL('image/png')));
  let n = 0, k = await p.evaluate(() => __run(3600) && __peek()); await snap();
  for (const w of plan) {
    if (!k || k.over || k.choosing || !k.seal) break;
    const m = [w === 'w' ? LOSES[k.seal] : w === 'l' ? BEATS[k.seal] : k.seal, 'S', 'G', 'F'].find(x => k.legal[x]), was = k.hp.join('/');
    await p.evaluate(() => { const d = RIVAL.Game.run.duel; d.p.hp = Math.max(d.p.hp, 12); });      // it is not about who wins
    await pick(p, m);
    for (let i = 0; i < (every ? 3600 : 90); i++) { const on = await p.evaluate(n => { for (let j = 0; j < n; j++) { __one(1000 / 60); const k = __peek(); if (k && (k.input || k.choosing) && j > 1) return true; } return false; }, every || 60); if (on) break; if (every) await snap(); }
    k = await p.evaluate(() => __peek()); await snap(); log.push((++n) + ' ' + w + ' (' + m + ') hp ' + was + ' -> ' + (k ? k.hp.join('/') : '-') + '  ' + JSON.stringify(await p.evaluate(() => __left())));
  }
  const u = await p.evaluate(async s => { const im = await Promise.all(s.map(x => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = x; }))), w = im[0].width, h = im[0].height, n = Math.min(6, im.length), c = document.createElement('canvas'); c.width = n * w; c.height = Math.ceil(im.length / n) * h; const g = c.getContext('2d'); im.forEach((i, j) => g.drawImage(i, (j % n) * w, Math.floor(j / n) * h)); return c.toDataURL('image/png'); }, shots);
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'last7.png'), Buffer.from(u.split(',')[1], 'base64'));
  console.log((p.errs.length || n < plan.length ? 'FAIL ' : 'ok   ') + ends + '\n  ' + log.join('\n  ') + (p.errs.length ? '\n  ' + p.errs[0].slice(0, 500) : '')); await b.close();
  process.exit(p.errs.length ? 1 : 0);
})();
