// SHOW ME MY RIVAL - the finishing blows as contact sheets, one for each way (src/scenes/_karma_ways.js), in the real game: a room of fights 1 to 6 is won by one hit, and
// the ending is played with the karma asked for.   node tools/film_ends.js [--out dir] [--only brutal,last] [--room nave] [--step 0.2] [--half]
//   node tools/film_ends.js --acts [--only nave.S,leak.F]: what the words on the buttons do in each room instead (src/scenes/_ends.js)
//   --past SSSS: with these endings before it, so that the way and the act are seen together
// Prints for each way how long it takes and what the page complained of; exit 1 if anything broke.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, HALF = process.argv.includes('--half');
const WAYS = { first: ['S', null, 0], S: ['S', 'S', 1], brutal: ['S', 'S', 4], last: ['S', 'S', 5], mercy: ['S', 'G', 3], back: ['S', 'F', 3], G: ['G', null, 0], hand: ['G', 'G', 2], kin: ['G', 'G', 4], throat: ['G', 'S', 3], unsure: ['G', 'F', 3], F: ['F', null, 0], charm: ['F', 'F', 2], cradle: ['F', 'F', 4], bored: ['F', 'S', 3], regret: ['F', 'G', 3] };
const ACTS = process.argv.includes('--acts'); if (ACTS) 'nave,vespers,leak,draught,wake,moon,kiln,feast,stage'.split(',').forEach(q => 'SGF'.split('').forEach(m => { WAYS[q + '.' + m] = [m, null, 0]; }));
const OUT = arg('out', '/tmp/ends'), STEP = +arg('step', 0.2), html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), only = arg('only', Object.keys(WAYS).filter(q => ACTS === q.includes('.')).join()).split(',');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const b = await chromium.launch();
  for (const id of only) {
    const [blow, lean, n] = WAYS[id], pg = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.addInitScript(() => { let q = []; window.__ts = 0; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.__one = () => { window.__ts += 1000 / 60; const a = q; q = []; a.forEach(f => f(window.__ts)); }; });
    await pg.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await pg.goto('http://game.test/');
    const o = await pg.evaluate(({ blow, lean, n, half, step, room, act, past }) => {
      const R = RIVAL, G = R.Game, C = R.Combat, resolve = C.resolve, c = document.getElementById('game'), fr = []; let on = 0, ended = false, st = null, end = null;
      G.meta.seenTutorial = true; G.newRun(null); const r = G.run; if (room) r.rooms = null; if (act) { r.ghost = null; r.rooms[0] = act; } r.scars = (past || (act ? '' : (lean || '').repeat(n))).split('').map((blow, i) => ({ n: 9, blow, room: r.rooms && r.rooms[i], turns: 8 })); R.Run.startDuel(r, G.brain);
      C.resolve = (d, pm, rm, x) => { if (d === r.duel) { d.r.hp = 1; d.r.status.fortify = 0; if (d.trial && d.trial.id === 'wake') d.trial.ghost = R.Trials.TUNE.wake.ghosts - 1; rm = { S: 'F', G: 'S', F: 'G' }[pm]; return resolve(d, pm, rm, Object.assign({ unchecked: true }, x)); } return resolve(d, pm, rm, x); };
      const f = R.KarmaScene.finish; R.SceneForge.finisher = function* () { if (past) on = window.__ts; return blow; }; const run = R.RoomEnds.run;
      if (act) { R.RoomEnds.run = function (i, bl, c, m, d) { if (!on) on = window.__ts; const g = run(i, bl, c, m, d); return (function* () { yield* g; end = { act: ((window.__ts - on) / 1000).toFixed(1), p: [c.P.x | 0, c.P.y | 0, c.P.clip], r: [c.V.x | 0, c.V.y | 0, c.V.clip, c.V.hidden] }; })(); }; R.SceneForge.learned = function* () { ended = true; yield 5; }; }
      if (!act) R.KarmaScene.finish = function* (s, bl, a, l) { st = s; on = window.__ts; yield* f(s, blow, a, l, half, { lean, n }); ended = true; end = { p: [a.x, a.clip], r: [l.x, l.clip, l.hidden], y: [a.y, l.y] }; for (let i = 0; i < 12; i++) yield 0.05; };
      G.save(); R.Engine.go('duel'); let k = 0, t = 0;
      while (t++ < 6000 && !ended) { window.__one(); const p = R.Scenes.duel.peek && R.Scenes.duel.peek(); if (!on && p && p.input && t % 20 === 0) { const key = ('SGF'.split('').filter(q => p.legal[q] && !(p.order && p.order.includes(q)))[0] || 'S').toLowerCase(); window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true })); }
        if (on && window.__ts - on >= k * step * 1000) { const q = document.createElement('canvas'); q.width = 195; q.height = 260; q.getContext('2d').drawImage(c, 0, c.height * 0.12, c.width, c.height * 0.52, 0, 0, 195, 260 * 0.85); fr.push(q); k++; } }
      const cols = 8, s = document.createElement('canvas'); s.width = cols * 197; s.height = Math.max(1, Math.ceil(fr.length / cols)) * 223; const g = s.getContext('2d'); fr.forEach((q, i) => g.drawImage(q, (i % cols) * 197, Math.floor(i / cols) * 223));
      return { sec: on ? (window.__ts - on) / 1000 : null, ended, end, img: s.toDataURL('image/jpeg', 0.85) };
    }, { blow, lean, n, half: HALF, step: STEP, room: arg('room', null), act: ACTS ? id.split('.')[0] : null, past: arg('past', '') });
    fs.writeFileSync(path.join(OUT, id + (HALF ? '_half' : '') + '.jpg'), Buffer.from(o.img.split(',')[1], 'base64')); delete o.img;
    if (errs.length || !o.ended) bad++; console.log(id.padEnd(8), o.sec && o.sec.toFixed(1) + ' s', o.ended ? '' : 'DID NOT END', JSON.stringify(o.end), errs.slice(0, 2).join(' | ')); await pg.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
