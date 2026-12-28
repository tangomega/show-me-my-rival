// Dev-only: the first nights without their fights. Every fight is won at once, so in seconds you see each page a new player meets, in order, with every word of the cards. A page error fails it.
//   node v2/tools/night/first_look.js <out dir> [deeds: letup,break,betray in turn] [nights 2] [view 390x844] [seed 5]   PAGE=<the build of --watch, a whole path>   FALL=1: every room is lost once first
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const [out, deeds = 'letup,break,betray', nights = '2', view = '390x844', seed = '5'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), [w, h] = view.split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h } }), err = []; p.on('pageerror', e => err.push(e.stack));
  await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; });
  await p.goto('file://' + path.resolve(__dirname, process.env.PAGE || '../../night.html') + '?seed=' + seed); await p.waitForTimeout(200); fs.mkdirSync(out, { recursive: true });
  await p.evaluate(([deeds, fall]) => {
    const R = RIVAL, E = R.Engine, go = E.go, S = R.Scenes; window.L = []; window.D = { n: 0, i: 0, fell: {}, wait: null };
    E.go = function (n, o, t) {
      if (n === 'njournal' && o.apex) { D.wait = o.done; return; }
      if (n !== 'nfight') return go.apply(E, arguments); if (o.F.watch) { if (o.lesson) R.Save.data.seen.watch = true; o.F.watch.eye = 0.7; } const st = R.NightGame.state(), k = st.night + '.' + st.P.way.length; L.push('   FIGHT ' + o.room + (o.lesson ? ' WITH THE LESSON' : '') + (o.F.p.has.length ? ', YOU ' + o.F.p.has : '') + (o.F.r.has.length ? ', HE ' + o.F.r.has : '')); o.cards.forEach(c => L.push('     CARD ' + c[0].join(' / ')));
      if (fall && !D.fell[k]) { D.fell[k] = 1; D.wait = () => o.done({ won: false, F: o.F }); return; } if (o.F.watch && o.log) { const N = R.Night, X = R.NightWatch, F = o.F, w = R.Watch.rnd(D.n * 91 + 5); for (let i = 0; i < 40 && !F.over; i++) { if (F.oath && !F.oath.p) R.NightRooms.defs.oath.swear(F, 2); if (!F.now) N.seal(F, R.Game.rng); const b = F.now.w, was = N.clone(F), u = w(), t = u < 0.45 ? b.plant * 0.7 : u < 0.9 ? (b.plant + b.swing) / 2 : b.swing + 0.05, r = X.answer(F, w() < 0.62 ? R.Watch.ANSWER[b.real] : 'SGF'[w() * 3 | 0], t, R.Game.rng); r.was = was; o.log(r); } F.p.hp = Math.max(1, F.p.hp); }      // the blows of a middling player, so his file has something to say
      const d = deeds[D.n++ % deeds.length]; L.push('     DEED ' + d + ': ' + o.kneel[d].price + (o.kneel[d].floor ? ' [' + o.kneel[d].floor[0] + ']' : '')); D.wait = () => o.done({ won: true, F: o.F, deed: d });
    };
    window.run = n => { for (let i = 0; i < n; i++) { __now += 1000 / 30; const f = __raf; __raf = null; E.paused = false; if (f) f(__now); } };
    window.next = () => {                                            // to the next page worth a look; presses on what was looked at last
      if (D.act) { const a = D.act; D.act = null; a(); } for (let i = 0; i < 400; i++) {
        run(12); if (D.wait) { const w = D.wait; D.wait = null; w(); continue; } if (E.trans || E.fading) continue; const n = E.sceneName, sc = S[n], st = R.NightGame.state(), at = st.night + '.' + (st.P ? st.P.way.length + 1 : 0), re = (s, f, l) => { D.act = f; L.push(at + ' ' + s + (l ? ': ' + l : '')); return at + ' ' + s; };
        if (n === 'title') { sc.t = 9; run(2); return re('title', () => sc.press('go')); }
        if (n === 'npath') { if (sc.gone || sc.from) continue; if (sc.o.far) { run(130); } if (sc.card) return re('new', () => sc.key('x'), sc.card.join(' / ')); if (sc.sheet) return re('sheet', () => sc.take(sc.b2[0].id)); if (sc.o.end) return re('way', () => sc.key('1'), sc.o.line); if (sc.last) return re('last door', () => sc.go(sc.b[0].id), JSON.stringify(sc.o.last)); return re('doors', () => sc.take(sc.d[D.i++ % 2]), sc.o.line); }
        if (n === 'njournal') { if (sc.t < 1.8) run(75); const m = R.Journal.leaves && R.NightWatch.on ? 3 : 1, f = i => { sc.o.leaf = i; run(2); return re('file' + (i ? ' leaf ' + (i + 1) : ''), i + 1 < m ? () => { D.wait = null; D.act = null; D.leaf = i + 1; } : () => sc.key()); }; const i = D.leaf || 0; D.leaf = 0; return f(i); } if (n === 'npage') return re('page', () => sc.key(), sc.o.lines.join(' / '));
        if (n === 'nfile') { run(220); return re('his file on you', () => sc.key()); } if (n === 'nmask') { if (!sc.ask) continue; return re('mask', () => sc.key()); }
        if (n === 'fight' || n === 'hfight' || n === 'dwatch' || n === 'lwatch') { L.push(at + ' SEVENTH ' + st.face + ' ' + (st.apex && st.apex.form)); st.step = 'close'; st.nights++; R.NightGame.step(); D.wait = null; st.step = 'way'; R.NightGame.step(); }
      } return null;
    };
  }, [deeds.split(','), !!process.env.FALL]);
  let i = 0, t; while ((t = await p.evaluate(() => next())) && i < 200) { const u = await p.evaluate(() => { run(20); return document.getElementById('game').toDataURL('image/png'); }); fs.writeFileSync(path.join(out, String(i++).padStart(3, '0') + '_' + t.replace(/[^A-Za-z0-9.]+/g, '-') + '.png'), Buffer.from(u.split(',')[1], 'base64')); if (await p.evaluate(n => RIVAL.NightGame.state().night > n, +nights)) break; }
  const L = await p.evaluate(() => L); fs.writeFileSync(path.join(out, 'words.txt'), L.join('\n')); console.log(L.join('\n')); console.log(err.length ? 'PAGE ERRORS\n' + err.slice(0, 3).join('\n') : 'no errors', i + ' pages'); await b.close(); process.exit(err.length || !t ? 1 : 0);
})();
