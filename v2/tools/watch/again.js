// Dev-only: loses in a room of the first night and measures the way back. node v2/tools/watch/again.js <room,room> [tap|other] [out dir for the last pictures]     nothing after the rooms: waits, tap: taps, other: takes the second button
//   Fails if the page does not come, if FIGHT AGAIN does not lead to a new fight in the same room, or if the second button does not lead to the doors
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path'), fs = require('fs');
const [rooms, how = '', out] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(); let bad = 0;
  for (const room of rooms.split(',')) {
    const p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = []; p.on('pageerror', e => err.push(e.stack));
    await p.addInitScript(() => { let s = 11; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      window.step = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; RIVAL.Engine.paused = false; f && f(window.__now); } }; });
    await p.goto('file://' + path.resolve(__dirname, process.env.PAGE || '../../watch-night.html') + '?seed=5');
    const shot = async n => { if (out) { fs.mkdirSync(out, { recursive: true }); await p.screenshot({ path: path.join(out, room + '_' + n + '.png') }); } };
    const a = await p.evaluate(([room, how]) => {
      const R = RIVAL, E = R.Engine, G = R.NightGame, W = R.Watch, sc = R.Scenes.nfight, draw = sc.draw; sc.draw = () => {}; step(10); R.Save.data.seen.watch = true; G.fresh(); const S = G.state(), d = S.P.first[0]; S.P.inside = true; if (how === 'other') { S.slow = false; S.P.lvl = 1; } S.P.nodes[d].room = room; if (S.P.nodes[S.P.first[1]].room === room) S.P.nodes[S.P.first[1]].room = room === 'nave' ? 'kiln' : 'nave'; S.door = d; S.step = 'room'; window.__shut = () => { if (sc.cardLines) { sc.down(90, 40); sc.up(90, 40); return true; } return false; }; G.step(); let i = 0;
      while (!(sc.F && sc.F.over) && i++ < 60000) { step(1); if (__shut()) continue; const b = sc.F && sc.F.now && sc.F.now.w; if (sc.vow) { if (!sc.press) sc.key('g'); continue; } if (sc.teach) { if (sc.open && !sc.press) sc.key((sc.only || 'SGF'[i % 3]).toLowerCase()); continue; } if (sc.F && !sc.F.watch) { if (sc.picking) sc.key('sgf'[i % 3]); continue; } if (sc.open && b && !sc.press && sc.t > b.plant + 0.12) sc.key((i % 5 ? W.ANSWER[W.ANSWER[b.real]] : W.ANSWER[b.real]).toLowerCase()); }
      sc.draw = draw; window.__F = sc.F; window.__t0 = __now; if (!sc.F || !sc.F.over || sc.F.over.winner !== 'r') return { no: String(JSON.stringify(sc.F && sc.F.over)) }; i = 0; let last = null; const was = sc.o.done; sc.o.done = r => { last = document.getElementById('game').toDataURL('image/png'); was(r); }; while (E.sceneName !== 'npage' && i++ < 3600) { step(1); if (how === 'tap' && i % 20 === 0) { sc.down(90, 150); sc.up(90, 150); } }
      return { by: sc.F.over.by, scene: E.sceneName, page: (__now - __t0) / 1000, last };
    }, [room, how]);
    if (a.no) { console.log(room, 'was not lost: ' + a.no); bad++; await p.close(); continue; } if (a.last && out) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, room + '_end.png'), Buffer.from(a.last.split(',')[1], 'base64')); }
    await p.evaluate(() => step(60)); await shot('page');
    const c = await p.evaluate(([room, how]) => { const R = RIVAL, E = R.Engine, sc = R.Scenes.nfight, o = R.Scenes.npage.o, lines = o.lines.slice(), t1 = __now; let i = 0, n = 0; R.Scenes.npage.key(how === 'other' ? '2' : 'Enter'); if (how === 'other') { step(60); return { ok: E.sceneName === 'npath', scene: E.sceneName, lines }; } while (!(sc.F && sc.F !== __F && (sc.vow || sc.open && sc.F.now || sc.picking)) && i++ < 3000) { step(1); if (__shut()) n++; } return { ok: E.sceneName === 'nfight' && sc.F !== __F && sc.F.room === room && sc.F.turn === 0, scene: E.sceneName, back: (__now - t1) / 1000, cards: n, lines }; }, [room, how]);
    if (!c.ok || a.scene !== 'npage' || err.length) bad++; console.log((c.ok && !err.length ? 'ok    ' : 'WRONG ') + room.padEnd(8), 'by ' + a.by.padEnd(6), 'page after ' + a.page.toFixed(1) + ' s' + (c.back ? ', then ' + c.back.toFixed(1) + ' s' : '') + (c.cards ? ', cards ' + c.cards : ''), '| ' + c.scene, '| ' + c.lines.join(' / '), err[0] || ''); await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
