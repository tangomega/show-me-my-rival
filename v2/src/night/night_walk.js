// SHOW ME MY RIVAL 2.0 - R.NightWalk: a night through the fortress without the fights, to see the map and its rules (build_night.js --watch --walk). The path, the doors, the deeds and what they move are the real ones (path.rule.js).
(function (R) {
  'use strict';
  var W = R.NightWalk = { on: false }, S = R.Soot, M = Math, A, E, T, NM, P, D, moved, night = 0, U = R.First;
  var DEED = [['break', 'BREAK HIM', 1], ['letup', 'LET HIM UP', 2], ['betray', 'BETRAY HIM', 3]], WHERE = { top: 'THE TOP. DANGER 1.', high: 'UP HERE IT OPENS.', mid: 'THE MIDDLE.', low: 'DOWN HERE IT CLOSES IN.', deep: 'THE BOTTOM. DANGER 5.' };
  function ground(k, id) { return { crack: 'THE FLOOR CRACKS. ONCE MORE, AND YOU SINK.', sink: 'THE FLOOR GIVES WAY. YOU SINK.', light: 'A LIGHT ABOVE. ONCE MORE, AND YOU RISE.', rise: 'YOU RISE A FLOOR.', even: 'ONE TAKES BACK THE OTHER. NOTHING MOVES.' }[A.leans(P, k, id)] || 'NOTHING MOVES.'; }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  W.start = function () { E = R.Engine; A = R.Path; NM = R.NightMap; T = R.NightUI.T; E.go('nenter', { first: true, skip: true, done: function () { W.night(); } }, 0.1); };
  W.night = function (seed) { P = A.build(seed === undefined ? (night++ ? M.floor(M.random() * 4294967296) : 12) : seed); D = {}; moved = null; W.doors(true); };
  W.state = function () { return { P: P, D: D, moved: moved }; };
  W.doors = function (first) {
    var last = !A.doors(P).length, z = R.Endless.zone(P.at ? P.nodes[P.at].r : 0), w = last && A.who(P.end, P.way.map(function (k) { return D[k]; }).filter(Boolean)), WHO = { hunt: 'THE HUNT', duel: 'THE DUEL', liar: 'THE LIAR', cruel: 'THE CRUEL' };
    E.go('npath', { P: P, deeds: D, moved: moved, met: { whet: 1, stud: 1, veil: 1, bread: 1, coal: 1, coin: 1 }, far: first, line: last ? 'THE LAST DOOR' : first ? 'YOU ARE THIS SMALL. TAKE A DOOR.' : WHERE[z], last: last ? { head: 'YOU CAME OUT ' + ['AT THE PEAK', 'HALFWAY', 'AT THE BOTTOM'][A.zone(P.end)], says: 'WHAT YOU DID TO HIM WAITS IN THERE: ' + WHO[w] + '.', with: [], pick: [{ id: w, s: 'GO IN' }] } : null, done: function (k) {
      moved = null; if (k.seven) { W.end(WHO[w]); return; } if (k.slip) { A.slip(P, k.slip); W.doors(); return; } E.go('nwalk', { id: k }, 0.35);
    } }, 0.35);
  };
  W.end = function (w) { E.go('npath', { P: P, deeds: D, end: true, button: 'WALK ANOTHER NIGHT', line: w + ' WOULD WAIT HERE. THIS LINE IS THE WAY YOU WENT. THE NEXT NIGHT THE STRUCTURE STANDS DIFFERENTLY.', done: function () { E.go('nenter', { seed: night, done: function () { W.night(); } }, 0.35); } }, 0.35); };
  // the room itself: its window, near. The fight is left out, the deed is not
  var sc = {
    enter: function (o) { sc.o = o; sc.t = 0; sc.did = null; sc.pressed = null; sc.room = P.nodes[o.id].room; sc.stage = null; var b = E.H - M.min(8, E.safe.bottom || 0); sc.b = DEED.map(function (d, i) { return { id: d[0], s: d[1], x: 3, y: b - 26 * (3 - i), w: 174, h: 24 }; }); sc.floors = [sc.b[0].y - 40, sc.b[0].y - 40]; try { var k, st = R.NightSets.make(sc, { nave: 'n_nave', kiln: 'kiln' }[sc.room] || 'f_' + sc.room); R.NightSets.place(st, st.mid, 16); k = st.kit; st.V.free = st.P.free = true; k.play(st.V, 'kneel'); st.st.breathe(false); sc.stage = st; } catch (e) { sc.stage = null; if (window.WALKLOG) console.log(sc.room + ' ' + e.stack); } try { R.Audio.music('bonfire', 1); } catch (e) { /* silent */ } },
    update: function (dt) { sc.t += dt; if (sc.stage) sc.stage.update(dt); },
    draw: function (g) {
      var q = A.ROOMS[sc.room], y1 = sc.b[0].y - 24, k = M.floor(M.min(4, (sc.b[0].y - 78) / 40)), w = 42 * k, x = 90 - w / 2, y = (E.safe.top || 0) + 26, u, j; R.D.rect(g, 0, 0, 180, E.H, S.INK); if (sc.stage) sc.stage.draw(g); S.stroke(g, 0, (E.safe.top || 0) + 2, 180, 21, 0, 0, 5, false, true); S.big(g, q.name, 90, (E.safe.top || 0) + 6, S.fit(q.name, 15, 150), S.WHITE, { align: 'center' });
      if (!sc.stage) { R.Endless.door(g, sc.room, [x, y, x + w, y + 40 * k], 0, false, null, sc.t); u = y + 40 * k; S.slab(g, u - 7, 14, true); R.D.rect(g, 0, u, 180, 200, S.INK); S.duel(g, 74, 104, u - 4, 0); } S.slab(g, y1 - 4, 300, true); y = y1;
      if (sc.did) { R.Font.wrap(sc.did, 170).forEach(function (l, i) { T(g, l, 90, y + 24 + i * 10, S.WHITE, 'center'); }); return; }
      T(g, 'THE FIGHT IS SKIPPED. YOU WON.', 90, y, S.ASH, 'center'); T(g, 'HE KNEELS. WHAT DO YOU DO?', 90, y + 10, S.WHITE, 'center');
      sc.b.forEach(function (b, i) { var h = S.HUES[i + 1]; S.paper(g, b.x, b.y, b.w, b.h - 2, 50 + i, { kind: sc.pressed === b.id ? 2 : 0 }); R.D.rect(g, b.x + 5, b.y + 5, 6, b.h - 12, h[3]); j = sc.pressed === b.id ? S.WHITE : S.INK; T(g, b.s, b.x + 16, b.y + 3, j); T(g, { crack: 'NEXT TIME YOU SINK', sink: 'YOU SINK A FLOOR', light: 'NEXT TIME YOU RISE', rise: 'YOU RISE A FLOOR', even: 'BACK TO EVEN' }[A.leans(P, b.id, sc.o.id)] || 'THE FLOOR STAYS', b.x + 16, b.y + 12, sc.pressed === b.id ? S.BONE : S.DUST); });
    },
    down: function (x, y) { sc.pressed = sc.did ? null : NM.hitB(sc.b, x, y); }, up: function (x, y) { var p = sc.pressed; sc.pressed = null; if (p && p === NM.hitB(sc.b, x, y)) sc.take(p); }, key: function (k) { if (!sc.did && sc.b[+k - 1]) sc.take(sc.b[+k - 1].id); },
    take: function (k) { if (sc.did) return; sc.did = ground(k, sc.o.id); D[sc.o.id] = k; sfx(k === 'break' ? 'deathblow' : k === 'letup' ? 'seal' : 'guard_break', 0.8, 1); A.won(P, sc.o.id); moved = A.pull(P, k); E.after(1.5, function () { W.doors(); }); }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nwalk = sc;
})(globalThis.RIVAL = globalThis.RIVAL || {});
