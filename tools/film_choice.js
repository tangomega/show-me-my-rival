// SHOW ME MY RIVAL - the choice at the end of a fight (src/scenes/_forge.js, finisher) as pictures from the real game: what it asks, the button held, what is said
// after it, and the next fight naming it.   node tools/film_choice.js [--out dir] [--rooms nave,leak] [--past SSG] [--blow S] [--slip G] [--scale 1] [--size 390x844]
// --past: the endings before this one (their number is the fight). --slip: hold this button first and let go late. --ghost SGF: in fight 4 (three in --past) the Rival who returns, with these marks, and
// its end every 0.75 s. Prints what the page complained of; exit 1 if it broke.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const OUT = arg('out', '/tmp/choice'), ROOMS = arg('rooms', 'nave,vespers,leak,draught,wake,moon,kiln,feast,stage').split(','), html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const b = await chromium.launch();
  for (const room of ROOMS) {
    const pg = await b.newPage({ viewport: { width: +arg('size', '390x844').split('x')[0], height: +arg('size', '390x844').split('x')[1] }, deviceScaleFactor: +arg('scale', 1) }), errs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.addInitScript(() => { let q = []; window.__ts = 0; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.__one = () => { window.__ts += 1000 / 60; const a = q; q = []; a.forEach(f => f(window.__ts)); }; });
    await pg.route('**/*', r => r.request().url() === 'http://game.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await pg.goto('http://game.test/');
    const o = await pg.evaluate(({ room, past, blow, slip, ghost }) => {
      const R = RIVAL, G = R.Game, C = R.Combat, c = document.getElementById('game'), fr = [], n = past.length + 1;
      const snap = t => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); fr.push([t, q]); }, run = s => { for (let i = 0; i < s * 60; i++) window.__one(); };
      const key = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true })), peek = () => R.Engine.sceneName === 'duel' && R.Scenes.duel.peek();
      G.meta.seenTutorial = true; G.newRun(null); const r = G.run; r.ghost = ghost ? { key: 'SG.blood', scars: ghost.split(''), won: false } : null;
      for (let i = 1; i < n; i++) { const d = R.Run.startDuel(r); d.over = 'p'; d.r.hp = 0; Object.assign(r.seg, { kill: past[i - 1], turns: 8 }); R.Run.endDuel(r, G.meta, 'p', null); if (r.offer.doors) R.Run.takeDoor(r, r.offer.doors[0]); R.Run.pick(r, r.offer.choices[0], G.meta); }
      r.rooms[n - 1] = room; r.duel = null; r.pending = null; R.Run.startDuel(r, G.brain); const resolve = C.resolve;
      C.resolve = (d, pm, rm, x) => { if (d === r.duel) { if (d.trial && d.trial.id === 'wake') d.trial.ghost = R.Trials.TUNE.wake.ghosts - 1; d.r.hp = 1; d.r.status.fortify = 0; rm = { S: 'F', G: 'S', F: 'G' }[pm]; return resolve(d, pm, rm, Object.assign({ unchecked: true }, x)); } return resolve(d, pm, rm, x); };
      G.save(); R.Engine.go('duel'); let t = 0;
      while (t++ < 6000 && !(peek() && peek().finish)) { window.__one(); if (peek() && peek().input && t % 20 === 0) { const l = 'SGF'.split('').filter(m => peek().legal[m] && !(peek().order && peek().order.includes(m))); if (l.length) key('keydown', l[0]); } }
      if (!(peek() && peek().finish)) return { broke: 'no choice after ' + t };
      const o = r.duel.trial && r.duel.trial.id; C.resolve = resolve;
      if (n === 6) { run(2); snap('six'); run(2.6); }
      run(n === 6 ? 5 : 5.2); snap('asks');
      if (slip) { key('keydown', slip); run(0.7); snap('nearly ' + slip); key('keyup', slip); run(0.5); snap('let go'); }
      key('keydown', blow); run(0.75); snap('held'); key('keyup', blow === 'S' ? 'g' : 's'); run(1.8);      // another key says nothing
      if (peek() && peek().finish) return { broke: 'held, and nothing was chosen' };
      const F = R.SceneForge, learned = F.learned; let told = false, broke = null; F.learned = function* (S) { told = true; yield* learned(S); };
      t = 0; while (t++ < 3000 && !told) { window.__one(); if (ghost && t % 45 === 0) snap('end ' + String(t / 45 | 0).padStart(2, '0')); } run(2.2); snap('done');
      if (n < 6) {                                                     // past the fire, to the next fight
        t = 0; while (t++ < 3000 && R.Engine.sceneName !== 'bonfire') window.__one(); run(6); snap('fire');
        if (r.offer.doors) R.Run.takeDoor(r, r.offer.doors[0]); R.Run.pick(r, r.offer.choices[0], G.meta); G.save(); R.Engine.go('duel');
        const drawn = F.drawDeed; let seen = 0; F.drawDeed = function () { seen++; return drawn.apply(this, arguments); };
        t = 0; while (t++ < 3000 && !seen) window.__one(); run(2.4); snap('next'); if (!seen) broke = 'the next fight does not name it: ' + JSON.stringify([R.Engine.sceneName, r.duelN, r.scars.length, r.rooms, !!r.ghost, G.run === r]);
      }
      return { broke, room: o, imgs: fr.map(q => [q[0], q[1].toDataURL('image/png')]) };
    }, { room, past: arg('past', 'S').split('').filter(x => 'SGF'.includes(x)), blow: arg('blow', 'S'), slip: arg('slip', null), ghost: arg('ghost', null) });
    if (o.imgs) for (const [t, d] of o.imgs) fs.writeFileSync(path.join(OUT, room + ' ' + t + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    if (o.broke || errs.length) bad++; console.log(room.padEnd(8), o.room, o.broke || 'ok', errs.slice(0, 2).join(' | ')); await pg.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
