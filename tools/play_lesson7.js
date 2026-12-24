// Dev-only: what it kept of the last seventh fight (lesson7.js), played in the built page: the first words, the strip, and the move it waits for.
//   node tools/play_lesson7.js [--id GS] [--seed 1] [--strip N] [--film F]      a contact sheet of every Nth frame in OUT, or every frame to F.mkv
//   Clashes until it waits for a move that would win now, plays that one twice, then wins another way until it has forgotten.
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { open, pick, pw } = require('./play_press7.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, OUT = process.env.OUT || path.join(__dirname, 'out');
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), id = arg('id', 'GS'), seed = +arg('seed', 1), film = arg('film', null), every = +arg('strip', 0), p = await open(b, seed, film || every ? 2 : 1);
  await p.evaluate(([seed, id]) => {
    const R = RIVAL, G = R.Game; G.meta.seenTutorial = true; G.meta.altar.lesson = id; const run = G.run = R.Run.create(G.meta, { seed, now: 1e12 });
    for (let i = 0; i < 6; i++) { const d = R.Run.startDuel(run); d.over = 'p'; d.r.hp = 0; Object.assign(run.seg, { kill: 'SGFSGF'[(i + seed) % 6], turns: 8 }); R.Run.endDuel(run, G.meta, 'p', null); if (run.offer.doors) R.Run.takeDoor ? 0 : 0; run.stage = 'duel'; run.offer = null; run.duelN = i + 2; }
    run.pHp = run.pMaxHp; run.duelN = 7; R.Run.startDuel(run); G.save(); R.Engine.go('duel', null, 0);
    window.__see = () => { const d = R.Game.run.duel, q = R.Game.run.pending, a = d.altar, k = __peek(); return { input: !!(k && k.input), choosing: k && k.choosing, seal: q && q.sealed.move, waits: q ? R.Lesson7.waits(d, q.sealed.shown ? q.sealed.tell : null) : null, left: a.lesson && a.lesson.left, hp: [d.p.hp, d.r.hp], turn: d.turn, phase: d.phase, str: !!a.str, over: d.over, legal: R.Combat.legal(d, 'p') }; };
  }, [seed, id]);
  let ff = null, shots = [];
  if (film) ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '60', '-i', '-', '-c:v', 'libx264rgb', '-crf', '0', '-preset', 'ultrafast', film + '.mkv']);
  const step = async (n, stop) => { for (let i = 0; i < n; i += 30) { const r = await p.evaluate(([n, e, png, stop]) => { const o = [], c = document.getElementById('game'); let done = false; for (let i = 0; i < n; i++) { __one(1000 / 60); window.__fn = (window.__fn || 0) + 1; if (e && __fn % e === 0) o.push(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85)); if (stop && __see().input) { done = true; break; } } return { o, done }; }, [30, film ? 1 : every && rec ? every : 0, !!film, !!stop]); if (ff) r.o.forEach(x => ff.stdin.write(Buffer.from(x.split(',')[1], 'base64'))); else shots.push(...r.o); if (r.done) return true; } return !stop; };
  let rec = true, k, n = 0, hits = 0, stuck = !(await step(3600, true)); const log = []; rec = false; const LOSES = { S: 'G', G: 'F', F: 'S' };
  while (!stuck && n++ < 60) {
    k = await p.evaluate(() => __see()); if (k.over || k.choosing || k.phase > 1) { log.push('stage over'); break; }
    const known = k.waits && LOSES[k.seal] === k.waits && k.legal.includes(k.waits), m = known && hits < 2 ? k.waits : known ? k.seal : k.waits && hits >= 2 && k.legal.includes(LOSES[k.seal]) ? LOSES[k.seal] : k.legal.includes(k.seal) ? k.seal : k.legal[0];
    await p.evaluate(() => { const d = RIVAL.Game.run.duel; d.p.hp = Math.max(d.p.hp, 14); d.r.hp = Math.max(d.r.hp, 12); d.altar.poise.p = d.altar.poise.r = 0; });      // it is not about who wins
    if (k.waits && (known || hits >= 2)) { rec = true; log.push('turn ' + k.turn + ' it waits for ' + k.waits + ', plays ' + k.seal + ', you ' + m + ' (left ' + k.left + ')'); if (known) hits++; }
    await step(rec ? 40 : 6); await pick(p, m); await step(10); stuck = !(await step(3600, true)); if (!stuck) { const z = await p.evaluate(() => __see()); if (rec) log.push('  hp ' + k.hp + ' -> ' + z.hp + ', left ' + z.left); rec = false; if (z.left === 0) { log.push('forgotten'); break; } }
  }
  if (ff) { ff.stdin.end(); await new Promise(z => ff.on('close', z)); fs.writeFileSync(film + '.json', JSON.stringify({ frames: await p.evaluate(() => __fn), audio: (await p.evaluate(() => __audio)) })); }
  else if (shots.length) { const u = await p.evaluate(async s => { const im = await Promise.all(s.map(x => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = x; }))), w = im[0].width / 2, h = im[0].height / 2, cols = 10, c = document.createElement('canvas'); c.width = cols * (w + 2); c.height = Math.ceil(im.length / cols) * (h + 2); const g = c.getContext('2d'); im.forEach((i, n) => g.drawImage(i, n % cols * (w + 2), (n / cols | 0) * (h + 2), w, h)); return c.toDataURL('image/jpeg', 0.85); }, shots); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'lesson_' + id + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); log.push(shots.length + ' pictures'); }
  console.log((stuck || p.errs.length || !hits ? 'FAIL ' : 'ok   ') + id + ' #' + seed + '\n  ' + log.join('\n  ') + (stuck ? '\n  STUCK' : '') + (p.errs.length ? '\n  ' + p.errs[0].slice(0, 500) : '')); await b.close(); process.exit(stuck || p.errs.length ? 1 : 0);
})();
