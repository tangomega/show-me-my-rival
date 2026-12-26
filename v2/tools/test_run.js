// Plays the built 2.0 page to its end on a stepped clock (30 frames a second, as fast as the machine goes): a whole run
// from the title, and fight 7 alone in each of its four forms. It presses through the scenes' own down() and up(), lets
// every played scene run (a third of them are tapped away), and fails on any page error or a run that does not end.
//   node v2/tools/test_run.js [run hunt duel liar cruel mixed]    SEED=<n>   WEAK=<share of his health, 0.5>   SEC=<limit a run, 150>
'use strict';
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const page = 'file://' + path.resolve(__dirname, '..', 'index.html');
const WHAT = { run: '', hunt: 'fight=seven&endings=SSSSSS', duel: 'fight=seven&endings=GGGGGG', liar: 'fight=seven&endings=FFFFFF', cruel: 'fight=seven&endings=SFSFSF', mixed: 'fight=seven&endings=GSFGGS' };
const seed = +process.env.SEED || 11, weak = +process.env.WEAK || 0.5, limit = (+process.env.SEC || 150) * 1000;
async function play(b, what) {
  const p = await b.newPage({ viewport: { width: 180, height: 330 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 400)); });
  await p.addInitScript(() => {
    window.__now = 1000; window.__raf = null;
    window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now;
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
  });
  await p.goto(page + '?seed=' + seed + '&' + WHAT[what]);
  await p.evaluate(([seed, weak]) => {
    const R = RIVAL, E = R.Engine, rng = R.RNG.create(seed); let hold = 0, wait = 0, F = null, cov = null, skip = false;
    const S = window.__S = { log: [], ex: 0, sec: 0, done: false, falls: 0 };
    const press = (sc, x, y) => { if (sc.down) sc.down(x, y); if (sc.up) sc.up(x, y); };
    window.__step = n => {
      for (let i = 0; i < n && !S.done; i++) {
        window.__now += 1000 / 30; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); S.sec += 1 / 30;
        const name = E.sceneName, sc = R.Scenes[name], run = R.Game.run; if (!sc) continue;
        const key = name + (name === 'fight' && sc.def ? ':' + (sc.def.name || sc.def.id) : name === 'card' ? ':' + sc.a.head : '');
        if (key !== S.log[S.log.length - 1]) { S.log.push(key); wait = 20; if (/HE HAS YOU|YOU ARE DOWN|YOU GET UP/.test(key)) S.falls++; }
        if (hold > 0) { if (--hold === 0 && sc.up) sc.up(90, sc.handY + sc.handH / 2); continue; }
        if (wait-- > 0) continue; wait = 5;
        if (name === 'card') { if (run && run.over) { S.done = true; break; } press(sc, sc.b.x + sc.b.w / 2, sc.b.y + sc.b.h / 2); wait = 15; }
        else if (name === 'bookfire') { const b = sc.b[rng.int(sc.b.length)]; if (b) press(sc, b.x + b.w / 2, b.y + b.h / 2); }
        else if (name === 'title') press(sc, sc.b[0].x + sc.b[0].w / 2, sc.b[0].y + sc.b[0].h / 2);
        else if (name === 'fight' && sc.F) {
          if (sc.F !== F && sc.F.turn === 0) { F = sc.F; F.r.hp = Math.max(1, Math.ceil(F.r.hp * weak)); }      // shorter fights, so every one is reached
          if (R.Karma && R.Karma.playing && R.Karma.playing()) { if (sc.down) sc.down(90, sc.handY + sc.handH / 2); hold = 90; }
          else if (sc.picking && !sc.cardLines) { const c = R.Mind.choose(sc.view && sc.def.view ? sc.def.view(sc.F) : sc.F, rng, { side: 'p', depth: 2, skill: 0.8 }), x = { S: 30, G: 90, F: 150 }[c.k]; press(sc, x, sc.handY + sc.handH / 2); S.ex++; }
          else if (sc.cardLines) press(sc, 90, 150);
          else if (sc.F.room && sc.F.room.down === 'r' && !sc.F.over) { if (rng.next() < 0.75) { if (sc.down) sc.down(90, 150); hold = 150; } else press(sc, 90, 150); }      // the duel: he is down, a held thumb lifts him, a tap cuts
          else if (R.Duel && R.Duel.deeds && R.Duel.deeds()) { const q = R.Duel.deeds(), b = q[rng.int(q.length)]; press(sc, b.x + 20, b.y + 10); }      // the duel: what you do when he kneels
          else if (R.Duel && R.Duel.picking && R.Duel.picking(sc)) { const q = R.Duel.picking(sc), b = q[rng.int(q.length)]; if (b) press(sc, b.x + b.w / 2, b.y + b.h / 2); }      // the duel: you choose a blow of his
          else if (sc.cover) { if (sc.cover !== cov) { cov = sc.cover; skip = rng.next() < 0.33; wait = 40; } else if (skip) press(sc, 90, 150); else if (rng.next() < 0.03) press(sc, 90, sc.handY + sc.handH / 2); }
        }
      }
      return S.done;
    };
  }, [seed, weak]);
  const t0 = Date.now(); let done = false;
  while (!done && Date.now() - t0 < limit && errs.length < 3) done = await p.evaluate(() => window.__step(300));
  if (!done) console.log('     stuck at: ' + JSON.stringify(await p.evaluate(() => { const R = RIVAL, sc = R.Scenes[R.Engine.sceneName] || {}, F = sc.F; return { scene: R.Engine.sceneName, picking: sc.picking, card: sc.cardLines, cover: !!sc.cover, hud: sc.hud, line: sc.line, karma: !!(R.Karma && R.Karma.playing && R.Karma.playing()), hp: F && [F.p.hp, F.r.hp], turn: F && F.turn, over: F && F.over, legal: F && !F.over && R.Rule.legal(F, 'p'), room: F && JSON.stringify(F.room).slice(0, 300) }; })));
  const S = await p.evaluate(() => Object.assign({ form: RIVAL.Game.run && RIVAL.Game.run.endings.join('') }, window.__S));
  await p.close();
  console.log((done && !errs.length ? 'ok   ' : 'FAIL ') + what + ': ended ' + done + ', ' + S.ex + ' exchanges, ' + S.falls + ' falls, ' + Math.round(S.sec) + ' s of game in ' + Math.round((Date.now() - t0) / 1000) + ' s, endings ' + S.form + '\n     ' + S.log.join(' > ').slice(done ? 0 : -900, done ? 900 : undefined));
  if (errs.length) console.log('     ' + errs.join('\n     '));
  return done && !errs.length;
}
(async () => {
  const list = process.argv.slice(2).length ? process.argv.slice(2) : ['run', 'hunt', 'duel', 'liar', 'cruel', 'mixed'], b = await pw.chromium.launch(); let i = 0, bad = 0;
  const worker = async () => { while (i < list.length) { const w = list[i++]; try { if (!(await play(b, w))) bad++; } catch (e) { bad++; console.log('FAIL ' + w + ': ' + e.message.slice(0, 500)); } } };
  await Promise.all([worker(), worker(), worker()]);
  await b.close(); process.exit(bad ? 1 : 0);
})();
