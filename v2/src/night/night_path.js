// SHOW ME MY RIVAL 2.0 - the walk through the fortress on the screen (scene 'npath'), for the state of R.Path (path.rule.js).
// One view a choice (R.Endless, night_endless.js): the height you stand at decides which one. You are a few pixels tall on a bridge, the two doors are the only light, and he stands where the way parts.
// MAP shows the whole: a well without a floor, your way as one line of light round its walls. The height there is the danger, and once round it is the night.
//   E.go('npath', { P: the path's state, line, deeds: { room place id: 'break'|'letup'|'betray' }, first: true (the rule of the two doors is told), far: true (it begins with the whole fortress), end: true (only the look back, one button), button, done(id) })
//   card: a rule told now; moved: 'sink'|'rise' (the ground just gave way, or you rose); last: { says, with: [what you bring], pick: [{ id, s }] } at the last door
//   done gets the id of the door, { slip: id } when you go past a dangerous one, { seven: who } for the last one, or null from the look back.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, P7 = R.Pal.R7, NM = R.NightMap, A = R.Path, E, T, H1 = R.Grit.h;
  var En = R.Endless, HUE = { break: 1, letup: 2, betray: 3 };

  // ------------------------------------------------------------------ what lies in a room, 11 high
  var BIT = { bread: ['......kkkk.', '....kkbgbbk', '...kbbgbbgk', '..kbgbbgbbk', '.kbbgbbgbk.', 'kbgbbgbbk..', 'kbbgbbkk...', 'kbbbkk.....', '.kkk.......'], coal: ['...........', '....rr.....', '...rogr....', '..kkorkk...', '.kkrkkokk..', '.kokkrkkk..', '.kkkokkrk..', '..kkkkkk...'], glass: ['........kkk', '......kkggk', '....kkgggkk', '..kkgbgkkk.', '.kggbgkk...', '.kgggkk....', '..kgk......', '...k.......'], coin: ['....kkk....', '..kkgggkk..', '..kggkggk..', '.kggkkkggk.', '.kggkgkggk.', '.kggkkkggk.', '..kggkggk..', '..kkgggkk..', '....kkk....'] }, INKS = { k: S.INK, b: S.WHITE, s: S.ASH, r: P7.cloth[4], o: P7.ember[3], g: P7.gold[4] };
  function thing(g, id, x, y, c, bg) {
    var t = A.THINGS[id], b = BIT[t && t.his ? 'glass' : id], i, j; if (!t) return; if (t.kind) { S.sign(g, t.kind, x, y, 10, c); R.D.rect(g, x + 8, y, 5, 5, bg); R.D.rect(g, x + 9, y + 2, 3, 1, c); R.D.rect(g, x + 10, y + 1, 1, 3, c); return; }
    for (j = 0; j < b.length; j++) for (i = 0; i < b[j].length; i++) if (INKS[b[j][i]]) R.D.rect(g, x + i, y + 1 + j, 1, 1, INKS[b[j][i]] === S.INK && bg === S.INK ? S.DUST : INKS[b[j][i]]);
  }
  R.NightThing = thing;

  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function short(id) { return A.ROOMS[id].name.replace(/^THE /, ''); }
  function ease(u) { return u * u * (3 - 2 * u); }

  var sc = {
    enter: function (o) {
      E = R.Engine; T = R.NightUI.T; sc.o = o; sc.P = JSON.parse(JSON.stringify(o.P));      // its own copy: the walk goes on while this page still fades
      sc.t = 0; sc.gone = null; sc.pressed = null; sc.zoom = 0; sc.info = null; sc.far = !!(o.far && got('DANGER') || o.end); if (!got('DANGER')) sc.o.far = false; sc.farT = 0; sc.walk = null; 
      sc.d = A.doors(sc.P); sc.last = !sc.d.length; sc.ahead = A.reach(sc.P); sc.sheet = null; sc.from = null; sc.offer = null; sc.now = !sc.P.at ? null : sc.P.nodes[sc.P.at]; sc.card = o.first ? FIRST : o.card || null; sc.near = {}; sc.d.forEach(function (k) { var n = sc.P.nodes[k]; if (n.up) sc.near[n.up] = sc.near[n.down] = true; });
      sc.view = sc.last ? En.gate(o.last && o.last.pick[0].id) : En.view(sc.P); sc.him = null; sc.lay(); sc.stand(); En.load(); if ((o.moved === 'sink' || o.moved === 'rise') && !o.end) sc.pull(o.moved); try { R.Audio.music(o.music || 'bonfire', 1.2); } catch (e) { /* silent */ } if (sc.P.at && !o.end) E.after(0.5, function () { sfx('splash', 0.6, 0.7); });
      if (!o.end) E.after(1.6, function () { sfx('boom', 0.5, 0.5); });
    },
    // where the doors, the bridge and the two of you are on the screen
    stand: function () { sc.pl = En.at(sc.view, sc.vh); sc.way = sc.pl.way.map(function (p) { return [p[0], p[1] + sc.top]; }); var i = 0; while (i < sc.way.length - 2 && sc.way[i][1] > sc.floor - 9) i++; sc.way = sc.way.slice(sc.last ? i : M.max(i, 3)); sc.at = sc.way[0]; sc.J = sc.way[sc.way.length - 1]; },
    // The ground gives way under you, or you are drawn up a rope: the wall runs past, darker and darker or lighter and lighter
    pull: function (how) {
      sc.from = { how: how, u: 0, y: 0 }; sc.far = sc.o.far = false;
      E.co(function* () {
        var t = 0, n = how === 'sink' ? 105 : 150, z = sc.from, v = 0, i = 0; if (how === 'sink') { sfx('guard_break', 0.7, 1); E.shake(3, 0.3); } else sfx('gust', 1.3, 0.8);
        while (t < n) { t++; z.u = t / n; if (how === 'sink') v = M.min(15, v + 0.22); else v = -5.5 * M.sin(M.PI * M.min(1, z.u * 1.05)); z.y += v; if (how === 'rise' && i++ % 22 === 0) sfx('step', 1.1, 0.5); if (how === 'sink' && t === 40) sfx('gust', 0.5, 0.9); yield 0.016; if (!sc.from) return; }
        sc.from = null; if (how === 'sink') { sfx('hit', 0.5, 1); sfx('deathblow', 0.5, 0.8); E.shake(5, 0.4); } else sfx('seal', 1.2, 0.6);
      });
    },
    lay: function () {
      var b = E.H - M.min(8, E.safe.bottom || 0) - 1, h = sc.tall = E.H > 370 ? 84 : E.H > 330 ? 74 : 64, i, l = sc.o.last; sc.top = E.safe.top || 0; sc.b = [];
      if (sc.o.end || sc.last) { i = !sc.o.end && l ? l.pick.length : 1; if (sc.o.end) sc.b.push({ id: 'end', x: 3, y: b - 24, w: 174, h: 22 }); else for (h = 0; h < i; h++) sc.b.push({ id: 'seven:' + (l ? l.pick[h].id : ''), x: 3, y: b - 24 * (i - h), w: 174, h: 22, s: i > 1 ? l.pick[h].s : 'THE LAST DOOR' }); sc.floor = b - (sc.o.end ? 38 + 10 * M.min(4, R.Font.wrap(sc.o.line || '', 172).length) : 42 + 24 * i + 10 * (l ? l.with.length : 0)); }
      else { for (i = 0; i < 2; i++) sc.b.push({ id: sc.d[i], x: 1 + i * 90, y: b - h, w: 88, h: h }); sc.his = got('HIS') && E.H > 330; sc.floor = sc.b[0].y - (sc.his ? 25 : 15); }      // left the upper one, right the lower one
      sc.vh = sc.floor - sc.top;
    },
    update: function (dt) {
      sc.t += dt; if (sc.far && !sc.o.end) { sc.farT += dt; if (sc.o.far && sc.farT > 3.2) { sc.far = false; sc.o.far = false; sfx('gust', 0.7, 0.6); } }
    },
    state: function (k) { var P = sc.P, d = sc.o.deeds && sc.o.deeds[k]; if (P.way.indexOf(k) >= 0) return HUE[d] || (P.slips.indexOf(k) >= 0 ? 'near' : 'door'); if (sc.d.indexOf(k) >= 0 && !sc.o.end) return 'door'; if (P.nodes[k].seen && (sc.near[k] || sc.o.end)) return 'near'; return sc.ahead[k] || sc.o.end && !P.nodes[k].seen ? 'shut' : P.nodes[k].seen ? 'near' : 'gone'; },
    draw: function (g) {
      if (sc.far) sc.whole(g); else sc.close(g);
      if (sc.o.end) sc.foot(g); else if (!sc.far && !sc.from) sc.doors(g);
      if (sc.card && !sc.o.far && !sc.from) R.NightUI.card(g, sc.card, { y: sc.top + 30 }); if (sc.sheet) sc.tells(g);
      if (sc.zoom > 0) { var b = sc.lastTo ? sc.pl.doors[0].box : sc.pl.doors[M.max(0, sc.d.indexOf(sc.gone))].box; NM.closer(g, [1, 2, 2, 3, 3, 4, 5, 6, 8][M.min(8, M.floor(sc.zoom * 9))], (b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + sc.top); }
    },
    close: function (g) {
      var z = sc.from, t = sc.t, i, q, d, x, w, s, u, o1 = sc.offer, pale = En.PALE[sc.view];
      if (z) { sc.fall(g, z); return; }
      En.draw(g, sc.view, 0, sc.floor + 4, t, { }); air(g, sc.view, t, sc.floor);
      if (sc.last) { if (sc.view === 'gate') sc.gate(g, t); }
      else sc.d.forEach(function (k, i) { var n = sc.P.nodes[k]; q = sc.pl.doors[i]; En.door(g, n.room, q.box, sc.top, sc.pressed === k || sc.gone === k, q.mir, t); });
      // he stands where the way parts, until you choose
      if (sc.him) En.him(g, sc.him[0], sc.him[1], t); else if (!sc.last && got('HIS')) En.him(g, sc.J[0] + 5, sc.J[1], t);
      En.you(g, sc.at[0], sc.at[1], sc.walk ? M.floor(t * 9) : 0);
      if (!sc.last) sc.d.forEach(function (k, i) { var n = sc.P.nodes[k]; if (sc.gone && sc.gone !== k) return; q = sc.pl.doors[i]; s = short(n.room); w = R.Font.width(s) + 10; x = M.max(w / 2 + 1, M.min(179 - w / 2, q.foot[0])); u = M.floor(t * 3) & 1; S.stroke(g, x - w / 2, sc.top + q.foot[1] + 4, w, 11, 0, u ? 6 : 5, 3, false, true); T(g, s, x, sc.top + q.foot[1] + 6, S.INK, 'center'); });
      if (!sc.walk && sc.P.way.length < 2) { x = M.max(12, sc.at[0] - (sc.J[0] > sc.at[0] ? 9 : -9)); T(g, 'YOU', x, sc.at[1] - 17, pale ? S.INK : S.WHITE, 'center'); };
      if (sc.him && o1 && o1.his) { chip(g, o1.his, sc.him[0], sc.him[1] - 21, P7.cloth[5]); chip(g, o1.mine, sc.at[0], sc.at[1] - 21, S.WHITE); }
      if (sc.o.line && !sc.gone || sc.him && o1 && o1.his) { q = R.NightUI.rows(sc.him && o1 && o1.his ? 'HE TAKES THE OTHER DOOR. WHAT LIES THERE IS HIS' : sc.o.line, 154); for (i = 0; i < q.length; i++) { S.stroke(g, 0, sc.top + 1 + i * 11, 180, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < q.length; i++) T(g, q[i], 80, sc.top + 4 + i * 11, S.BONE, 'center'); }      // the menu stands to the right of it
    },
    // The wall runs past you. Down: faster and faster into the dark, turning over. Up: slowly, on a rope, into the light
    fall: function (g, z) {
      var h = E.H, d = z.how === 'sink', y = d ? M.min(h * 0.46, 40 + z.u * h * 0.9) : h * 0.52, i, n, x; En.draw(g, 'shaft', 0, h, sc.t, { dy: M.round(z.y), k: d ? 0.5 - z.u * 2.4 : -0.2 + z.u * z.u * 4.6 });
      if (d) { for (i = 0; i < 22 * z.u; i++) { x = H1(i, 3, 5) * 180; n = 10 + H1(i, 4, 5) * 60 * z.u; R.D.rect(g, x, h - ((H1(i, 6, 5) * h + z.y * (1.6 + H1(i, 5, 5))) % (h + n)), 1, n, i % 3 ? S.DEEP : S.DUST); } n = M.floor(sc.t * 9) & 3; x = 90 + M.sin(sc.t * 3) * 4; [[[-1, -3, 3, 6]], [[-3, -1, 6, 3]], [[-1, -3, 3, 6]], [[-3, -1, 6, 3]]][n].forEach(function (r) { R.D.rect(g, x + r[0], y + r[1], r[2], r[3], P7.wood[4]); }); R.D.rect(g, x + [0, 3, 0, -4][n], y + [-5, 0, 3, 0][n], 2, 2, P7.wood[5]); R.D.rect(g, x + 4, y - 4, 1, 1, S.WHITE); }
      else { R.D.rect(g, 90, 0, 1, y - 5, z.u > 0.7 ? S.INK : S.BONE); for (i = 0; i < 9; i++) R.D.rect(g, 90, ((i * 47 + -z.y) % h + h) % h, 1, 3, z.u > 0.7 ? S.DUST : S.WHITE); if (y > 0) En.you(g, 90, y, M.floor(sc.t * 5)); }
      S.stroke(g, 0, sc.top + 1, 180, 13, 0, 0, 3, false, true); T(g, d ? 'THE FLOOR GIVES WAY' : 'YOU RISE', 84, sc.top + 4, S.BONE, 'center');
    },
    // The seventh door is as high as a street is long, and somebody stands in its light
    gate: function (g, t) {
      var b = sc.pl.doors[0].box, x0 = M.round(b[0]), x1 = M.round(b[2]), y0 = M.round(b[1]) + sc.top, y1 = M.round(b[3]) + sc.top, i, j, v = S.beat(), u, k; for (j = M.max(0, y0); j < M.min(y1, sc.floor); j++) for (i = x0; i < x1; i++) { u = (y1 - j) / (y1 - y0); k = u * 2.6 + S.st(i + v * 17, j + v * 29) * 1.1 + M.abs(i - (x0 + x1) / 2) / (x1 - x0) * 1.4; R.D.rect(g, i, j, 1, 1, k < 0.75 ? S.WHITE : k < 1.35 ? P7.cloth[5] : k < 2.3 ? P7.cloth[4] : k < 3.4 ? P7.cloth[3] : P7.cloth[2]); } i = M.round((x0 + x1) / 2); R.D.rect(g, i - 2, y1 - 9, 5, 9, S.INK); R.D.rect(g, i - 1, y1 - 12, 3, 3, S.INK); R.D.rect(g, i, y1 - 11, 1, 1, S.WHITE);
    },
    // The whole of it: a well without a floor. Once round is the night, down is the danger; what you did in a room is the color it burns in
    whole: function (g) {
      var P = sc.P, end = sc.o.end, leg = !end && !sc.o.far, fl = end ? sc.floor : E.H - (leg ? 40 : 0), top = sc.top, w = En.well(top, fl - top + 2), t = sc.t, W2 = P.way, ks = Object.keys(P.nodes), glow = [], st = {}, p, i, u, y0, big = got('DANGER'); sc.spots = {};
      function at(id) { var n = id === null || id === undefined ? null : P.nodes[id]; return n ? [w.u(n.s), w.y(n.r)] : [w.u(0) - 35, w.y(0)]; } function last(z) { return [w.u(7), w.y((z - 1) * 4)]; }
      ks.forEach(function (id) { st[id] = sc.state(id); if (typeof st[id] === 'number' || st[id] === 'door') { p = w.p(at(id)[0], at(id)[1], 0); glow.push([p[0], p[1] - top, 11000 / p[2]]); } }); w.draw(g, t, glow);
      // what can still come: thin lines from the doors on
      ks.forEach(function (id) { var n = P.nodes[id], on = (sc.ahead[id] || sc.d.indexOf(id) >= 0) && !end; if (!on || !big) return; if (n.up) { w.line(g, at(id), at(n.up), S.DUST, true); w.line(g, at(id), at(n.down), S.DUST, true); } else for (i = 0; i < 3; i++) if (A.zone(n.r) === i) w.line(g, at(id), last(i), S.DUST, true); });
      if (!end) sc.d.forEach(function (id) { w.line(g, at(P.at || null), at(id), S.WHITE, true, false, t * 3); });
      W2.forEach(function (id, i) { w.line(g, at(i ? P.stood[i - 1] : null), at(id), S.WHITE, false, true); if (P.stood[i] !== id && P.stood[i]) w.line(g, at(id), at(P.stood[i]), P.nodes[P.stood[i]].r > P.nodes[id].r ? P7.cloth[4] : P7.gold[4], false, true); }); if ((end || sc.last) && P.end !== null && P.end !== undefined) w.line(g, at(P.at), last(A.zone(P.end)), P7.cloth[4], !end, true, t * 3);
      ks.sort(function (a, b) { return P.nodes[b].r - P.nodes[a].r; }).forEach(function (id) {
        var n = P.nodes[id], how = st[id], a = at(id), I; if (how === 'gone' || !big && how === 'shut') return; I = typeof how === 'number' ? [S.HUES[how][4], S.HUES[how][5]] : how === 'door' ? (I = R.Grit.ink(R.Grit.doorInk(n.room) || 'petrol'), [I[M.floor(t * 3) & 1 ? 5 : 4], I[6]]) : how === 'near' ? [S.ASH, S.BONE] : [S.DEEP, S.DUST];
        p = w.room(g, a[0], a[1], typeof how === 'number' || how === 'door' ? 26 : how === 'near' ? 15 : 9, I); sc.spots[id] = p; if (sc.info === id) { R.D.rect(g, p[0] - p[2] / 2 - 3, p[1] - p[3] / 2 - 3, p[2] + 6, 1, S.WHITE); R.D.rect(g, p[0] - p[2] / 2 - 3, p[1] + p[3] / 2 + 2, p[2] + 6, 1, S.WHITE); }
      });
      if (end) W2.forEach(function (id, i) { p = sc.spots[id]; if (!p) return; R.D.rect(g, p[0] - 4, p[1] - 5, 8, 9, S.INK); T(g, String(i + 1), p[0], p[1] - 3, S.WHITE, 'center'); });
      for (i = 0; i < 3; i++) { u = !(sc.last || end) || A.zone(P.end) === i; p = last(i); w.room(g, p[0], p[1], 30, u ? [P7.cloth[M.floor(t * 2 + i) & 1 ? 4 : 3], P7.cloth[5]] : [S.DEEP, S.DUST]); }
      if (big) for (i = 0; i < 5; i++) { p = w.p(-22, w.y([-3.6, -2, 0, 2, 3.6][i]), 30); grade(g, M.round(p[0]) - 4, M.round(p[1]) - 5, i + 1, true); }
      if (!end) sc.d.forEach(function (id) { var q = sc.spots[id], s = short(P.nodes[id].room), W3 = R.Font.width(s) + 4, x = M.max(W3 / 2, M.min(180 - W3 / 2, q[0])); y0 = q[1] + (id === sc.d[0] ? -q[3] / 2 - 11 : q[3] / 2 + 2); R.D.rect(g, x - W3 / 2, y0, W3, 9, S.INK); T(g, s, x, y0 + 1, S.WHITE, 'center'); });
      p = at(P.at || null); p = w.p(p[0], p[1], 26); if (!end) { En.you(g, p[0], p[1] + 3, 0); T(g, 'YOU', p[0], p[1] - 14, S.WHITE, 'center'); if (got('HIS') && sc.d.length) { u = at(sc.d[1]); u = w.p(u[0] + 60, w.y(4) - 520); R.D.rect(g, u[0], u[1], 3, 1, P7.cloth[4]); R.D.rect(g, u[0] + 3, u[1] + 1, 2, 1, P7.cloth[4]); } }
      S.stroke(g, 0, top + 1, 180, 15, 0, 0, 34, false, true); S.big(g, end ? 'THE WAY YOU WENT' : sc.o.far ? ks.length + ' ROOMS. NO FLOOR.' : 'THE WHOLE OF IT', end ? 90 : 82, top + 3, 11, S.WHITE, { align: 'center' });
      if (leg) { S.slab(g, fl, 60, true); i = sc.info && P.nodes[sc.info]; if (i) { T(g, short(i.room) + (big ? ', DANGER ' + i.d : ''), 90, fl + 5, S.WHITE, 'center'); if (got('THING')) { thing(g, i.thing, 90 - (R.Font.width(A.THINGS[i.thing].name) + 14) / 2, fl + 13, S.BONE, S.INK); T(g, A.THINGS[i.thing].name, 104 - (R.Font.width(A.THINGS[i.thing].name) + 14) / 2, fl + 15, S.BONE); } } else { T(g, 'TOUCH A ROOM TO READ ITS NAME.', 90, fl + 5, S.BONE, 'center'); T(g, 'DEEPER IS MORE DANGEROUS.', 90, fl + 15, S.BONE, 'center'); } T(g, 'TOUCH THE DARK TO GO BACK', 90, E.H - M.min(8, E.safe.bottom || 0) - 9, S.WHITE, 'center'); }
      var l = [['BROKEN', 'break'], ['LET UP', 'letup'], ['BETRAYED', 'betray']].filter(function (q) { return W2.some(function (id) { return (sc.o.deeds || {})[id] === q[1]; }); }), x; if (end && l.length) { x = 90 - l.reduce(function (z, q) { return z + R.Font.width(q[0]) + 17; }, -8) / 2; R.D.rect(g, 0, fl - 15, 180, 15, S.INK); S.slab(g, fl - 17, 12, true); l.forEach(function (q) { R.D.rect(g, x, fl - 10, 6, 6, S.HUES[HUE[q[1]]][4]); T(g, q[0], x + 9, fl - 10, S.WHITE); x += R.Font.width(q[0]) + 17; }); }
    },
    doors: function (g) {
      var i, b, o, q, dn, y, z, h, x, k, off; S.slab(g, sc.floor, 400, true);
      if (sc.last) {
        y = sc.floor + 6; q = sc.o.last || { says: 'HE IS WHAT YOU MADE OF HIM.', with: [] }; T(g, q.head ? q.head : sc.b.length > 1 ? 'YOU CHOOSE WHO WAITS' : ['YOU CAME OUT AT THE PEAK', 'YOU CAME OUT HALFWAY', 'YOU CAME OUT AT THE BOTTOM'][A.zone(sc.P.end)], 90, y, S.GREY, 'center'); y += 10; q.with.forEach(function (s) { T(g, s, 90, y, /^HE GREW/.test(s) ? P7.cloth[5] : P7.gold[4], 'center'); y += 10; });
        R.Font.wrap(sc.b.length > 1 ? 'SAME NIGHT, SAME DEEDS, ANOTHER RIVAL.' : q.says, 174).slice(0, 2).forEach(function (s, i) { T(g, s, 90, y + i * 10, S.WHITE, 'center'); }); sc.b.forEach(function (b) { NM.button(g, b, sc.pressed === b.id); }); return;
      }
      if (sc.sheet) { sc.b2.forEach(function (b) { NM.button(g, b, sc.pressed === b.id); }); return; }
      y = sc.floor + 1; if (got('DANGER')) S.stroke(g, 74, y, 32, 13, 0, 0, 12, false, true); if (got('DANGER')) T(g, sc.far ? 'BACK' : 'MAP', 90, y + 3, S.WHITE, 'center'); kept(g, 'YOU', 3, y, sc.P.stay.concat(sc.P.keep.p), S.WHITE); kept(g, 'HE', 110, y, sc.P.keep.r, P7.cloth[5]);
      if (sc.his) T(g, 'TAKE ONE. THE OTHER ONE IS HIS.', 90, y + 14, S.ASH, 'center');
      for (i = 0; i < 2; i++) sc.ticket(g, sc.b[i], i);
    },
    // One door as a torn ticket: which way it leads, its name, the danger, how it is won, and on the black foot what lies in there
    ticket: function (g, b, i) {
      var o = A.offer(sc.P, b.id), q = A.ROOMS[o.room], dn = sc.pressed === b.id || sc.gone === b.id, off = sc.gone && !dn, y = b.y + (dn && !sc.gone ? 1 : 0), x = b.x, k = off ? S.DUST : dn ? S.BONE : S.INK, z = i ? -1 : 1, h = y + 10, n = M.floor((b.h - 43) / 10), l = [], s = short(o.room), w, j;
      S.paper(g, x, y, b.w, b.h, 60 + i, { kind: off ? 1 : dn ? 2 : 0, deep: 2.4 }); R.D.poly(g, [x + 5, h + z * 4, x + 10, h - z * 5, x + 15, h + z * 4], k); S.big(g, s, x + 19, y + 5, S.fit(s, 11, 64), k);
      if (got('DANGER')) for (j = 0; j < 5; j++) R.D.rect(g, x + 6 + j * 6, y + 19, 5, 5, j < o.d ? (o.d > 3 && !off ? P7.cloth[4] : k) : dn ? S.DEEP : S.ASH); if (got('DANGER') && n < 4 && (o.trophy || o.night)) T(g, o.trophy ? 'TROPHY' : 'KEPT', x + 83, y + 19, off ? k : P7.gold[dn ? 4 : 2], 'right');
      // first how it is won; what is special in there takes turns below it, or with it where the ticket is small
      w = [[k, R.Font.wrap(q.want, 78)]].concat(sc.brief(o).map(function (t) { return [off ? k : /^(TROPHY:|KEEP) /.test(t) ? P7.gold[dn ? 4 : 2] : hurts(o, t) ? P7.cloth[dn ? 5 : 3] : dn ? S.ASH : S.DEEP, R.Font.wrap(t, 78)]; })); j = M.floor(sc.t / 2.6);
      if (w.length > 1 && w[0][1].length < n) l = [w[0], w[1 + j % (w.length - 1)]]; else l = [w[j % w.length]]; h = y + (got('DANGER') ? 28 : 22); l.forEach(function (r) { r[1].forEach(function (t) { if (h < y + b.h - 22) T(g, t, x + 6, h, r[0]); h += 9; }); h += 2; });
      if (!o.mine || !got('THING')) return; z = y + b.h - 15; S.stroke(g, x + 1, z, b.w - 2, 13, 0, off ? 1 : 0, 20 + i, false, true); s = A.says(o.room, o.mine, o.n)[0]; w = R.Font.width(s); h = x + 44 - ((w + 14) >> 1); thing(g, o.mine, h, z + 1, off ? S.DUST : S.WHITE, S.INK); T(g, s, h + 14, z + 3, off ? S.DUST : S.WHITE);
    },
    // The rows on the door besides how it is won: what it pays and what is special in there. Those that find no room take turns
    brief: function (o) { return (o.trophy ? ['TROPHY: ' + A.TROPHIES[o.trophy].short] : o.night ? ['KEEP ' + kept1(o) + ' ALL NIGHT'] : []).concat(o.tw.map(function (t) { return A.brief(t, o.room); })); },
    // A 4, a 5 or the door beside a 5: everything about it before you go in, and the way past it
    open: function (k, sure) {
      var o = A.offer(sc.P, k), l = [], h = 26, y = E.H - M.min(8, E.safe.bottom || 0) - 1; l.push({ id: 'fight', s: 'GO IN', x: 3, y: y - 2 * h, w: 174, h: h - 2 }); if (o.d > 3) l.push(o.slip ? { id: 'slip', s: 'SLIP PAST (' + (A.SLIPS - sc.P.slips.length) + ')', soft: true } : { id: '-', s: 'SLIPPED TWICE', soft: true }); l.push({ id: 'back', s: 'BACK', soft: true }); if (sure) { l = [l[0], l[2]]; l[0].id = 'past'; l[0].s = 'YES, SLIP PAST'; l[1].s = 'NO, BACK'; }      // slipping past cannot be undone, so it is asked for twice, and the second touch is not where the first one was
      l.slice(1).forEach(function (b, i, q) { b.w = q.length > 1 ? 86 : 174; b.x = 3 + i * 88; b.y = y - h; b.h = h - 2; }); sc.b2 = l; sc.sheet = { id: k, o: o, sure: sure }; sfx('page');
    },
    tells: function (g) {
      var o = sc.sheet.o, l, q;
      if (sc.sheet.sure) { R.NightUI.card(g, ['SLIP PAST?', 'YOU SKIP ' + A.ROOMS[o.room].name + '. NO FIGHT, AND NOTHING FOR YOU.', 'HE GETS WHAT LIES IN BOTH ROOMS' + (o.trophy ? ', AND HE IS STRONGER IN THE LAST FIGHT' : '') + '.', 'IT CANNOT BE TAKEN BACK. ' + (A.SLIPS - sc.P.slips.length) + ' LEFT TONIGHT.'], { y: sc.top + 6, still: true }); return; }
      if (o.d < 4 && !o.grows) {
        q = A.THINGS[o.his]; l = [A.ROOMS[o.room].name, 'TO WIN: ' + A.ROOMS[o.room].want + '.']; if (got('DANGER')) l.push('DANGER ' + o.d + ' OF 5. ' + o.tw.map(function (t) { return A.tells(t, o.room) + '.'; }).join(' '));
        if (o.mine) l.push((got('HIS') ? 'YOU GET THE ' : 'IN THERE LIES ' + (/^([AEIOU]|HOUR)/.test(A.THINGS[o.mine].name) ? 'AN ' : 'A ')) + A.THINGS[o.mine].name + ': ' + does(o.room, o.mine, o.n) + '.'); if (q) l.push('HE GETS THE ' + q.name + ' NEXT DOOR: ' + (q.bad ? q.bad[o.hisN - 1] : does(o.room, o.his, o.hisN)) + '.'); if (got('STAYS')) l.push('ALL FOR THIS FIGHT AND THE NEXT.' + (o.night ? ' ' + stays(o) : ''));
        R.NightUI.card(g, l, { y: sc.top + 6, still: true }); return;
      }
      l = [A.ROOMS[o.room].name, 'DANGER ' + o.d + ' OF 5. ' + o.tw.map(function (t) { return A.tells(t, o.room) + '.'; }).join(' ')]; if (o.trophy) l.push('IT PAYS: ' + A.TROPHIES[o.trophy].name + '. ' + A.TROPHIES[o.trophy].does); if (o.night) l.push(stays(o).replace('.', ', ALSO IF YOU FALL.'));
      if (o.grows) l.push('THE OTHER ROOM IS DANGER 5. LEAVE IT TO HIM, AND HE IS STRONGER IN THE LAST FIGHT.'); if (o.slip) l.push('OR SLIP PAST IT: NO FIGHT, NOTHING FOR YOU. ' + (A.SLIPS - sc.P.slips.length) + ' LEFT TONIGHT.'); R.NightUI.card(g, l, { y: sc.top + 6, still: true });
    },
    foot: function (g) { var y = sc.floor + 6, i, s = R.Font.wrap(sc.o.line || '', 172); S.slab(g, sc.floor, 400, true); for (i = 0; i < s.length && i < 4; i++) T(g, s[i], 90, y + i * 10, S.BONE, 'center'); var b = sc.b[0]; NM.button(g, { x: b.x, y: b.y, w: b.w, h: b.h, s: sc.o.button || 'GO ON' }, sc.pressed === 'end'); },
    hit: function (x, y) { if (sc.sheet) return NM.hitB(sc.b2, x, y); for (var i = 0; i < sc.b.length; i++) if (y >= sc.b[i].y - 1 && y < sc.b[i].y + sc.b[i].h + 1 && (sc.b.length < 2 || sc.last || (x < 90) === !i)) return sc.b[i].id; if (got('DANGER') && !sc.o.end && !sc.last && y > sc.floor - 5 && y < sc.b[0].y - 1 && x > 62 && x < 118) return 'whole'; if (sc.far && !sc.o.end && !sc.o.far) { var k0 = null, b0 = 15; Object.keys(sc.spots || {}).forEach(function (k) { var p = sc.spots[k], d = M.abs(p[0] - x) + M.abs(p[1] - y); if (d < b0) { b0 = d; k0 = k; } }); return k0 ? '?' + k0 : 'back'; } if (y < sc.floor && !sc.far && !sc.last && !sc.from) { for (i = 0; i < 2; i++) { var q = sc.pl.doors[i]; if (x >= q.box[0] - 8 && x <= q.box[2] + 8 && y >= q.box[1] + sc.top - 8 && y <= q.foot[1] + sc.top + 16) return sc.d[i]; } } return null; },
    // A touch is never lost: it ends the fall or the climb where that leads, and on a door it goes through the page of words over the map
    down: function (x, y) { if (sc.from) { sc.from = null; sfx('hit', 0.5, 0.8); sc.pressed = null; return; } sc.pressed = sc.gone || sc.card && !sc.o.far && y < sc.b[0].y ? null : sc.hit(x, y); },
    move: function (x, y) { if (sc.pressed && sc.hit(x, y) !== sc.pressed) sc.pressed = null; },
    up: function (x, y) {
      var k, p = sc.pressed; sc.pressed = null; if (sc.card && !sc.o.far) { if (sc.t > 0.5) { sc.card = null; sfx('select'); if (!sc.far && p && p === sc.hit(x, y)) sc.take(p); } return; } if (sc.gone) return; k = sc.hit(x, y);
      if (sc.far && !sc.o.end) { if (k && k.charAt(0) === '?') { sc.info = k.slice(1); sfx('select'); return; } sc.far = sc.o.far = false; sc.info = null; sfx('page'); return; } if (!k || k !== p) return; if (k === 'whole') { sc.far = !sc.far; sc.farT = 0; sfx('page'); return; } sc.take(k);
    },
    // A touch on a door or on a row of the sheet
    take: function (k) {
      var o, z = sc.sheet; if (z) { if (k === '-') return; sc.sheet = null; if (k === 'back') { sfx('back'); return; } if (k === 'slip') { sc.open(z.id, true); return; } if (k === 'past') { sc.go(z.id, true); return; } sc.go(z.id); return; }
      if (sc.d.indexOf(k) >= 0) { o = A.offer(sc.P, k); if (o.d > 3 || o.grows || o.mine && !(sc.o.met || {})[o.mine] || o.his && !(sc.o.met || {})[o.his]) { sc.open(k); return; } } sc.go(k);
    },
    key: function (k) { if (sc.from) return; if (sc.card) { sc.card = null; return; } if (sc.gone) return; if (sc.sheet) { k = sc.b2[+k - 1]; if (k) sc.take(k.id); return; } if (sc.o.end) { sc.go('end'); return; } if (k === 'w' && got('DANGER')) { sc.far = !sc.far; return; } if (sc.last) sc.go(sc.b[k === '2' && sc.b[1] ? 1 : 0].id); else if (k === '1' || k === 'arrowup' || k === 'ArrowUp') sc.take(sc.d[0]); else if (k === '2' || k === 'arrowdown' || k === 'ArrowDown') sc.take(sc.d[1]); },
    // You walk to one door while he walks to the other; then through the window
    go: function (k, past) {
      if (sc.gone) return; sc.gone = k; sc.offer = !past && sc.d.indexOf(k) >= 0 ? A.offer(sc.P, k) : null; sfx('select'); if (k === 'end') { sfx('seal'); sc.o.done(null); return; } sc.far = false; sc.o.far = false; 
      var P = sc.P, to = sc.lastTo = /^seven/.test(k) ? { last: A.zone(P.end) } : null, me = sc.d.indexOf(k), my = line(sc.way.concat([foot(to ? 0 : me)])), his = !to && got('HIS') ? line([[sc.J[0] + 5, sc.J[1]], sc.J, foot(1 - me)]) : null;
      E.co(function* () {
        var len = my.len, t = 0, n = 0, sp = M.max(0.55, len / 110); sc.walk = { u: 0 }; if (his) { sc.him = his.at(0); }
        while (t < len) { t = M.min(len, t + sp); sc.walk.u = t / len; sc.at = my.at(t); if (his && t > 14) sc.him = his.at((t - 14) / (len - 14) * his.len); if (n++ % 12 === 0) sfx('step', 0.7 + (n % 24 > 12 ? 0.08 : 0), 0.6); yield 0.016; }
        yield 0.12; sfx('gust', 0.7, 0.8); for (n = 0; n <= 14; n++) { sc.zoom = n / 14; yield 0.016; } sc.o.done(to ? { seven: k.slice(6) } : past ? { slip: k } : k);
      });
    }
  };
  function foot(i) { var f = sc.pl.doors[i].foot; return [f[0], f[1] + sc.top]; }
  function chip(g, id, x, y, c) { R.D.rect(g, x - 7, y, 14, 13, S.INK); thing(g, id, x - 5, y + 1, c, S.INK); }
  // What is in the air: up there snow and dust in the light, in the halls a little dust, down there drops
  function air(g, n, t, fl) { var i, u, x, y, p = En.PALE[n], d = /low|dam|hand|deep|ribs/.test(n); for (i = 0; i < 22; i++) { u = H1(i, 1, 2); x = ((H1(i, 3, 2) * 200 + (d ? 0 : t * 5 + M.sin(t * 0.7 + i) * 6)) % 190); y = (H1(i, 5, 2) * fl + t * (d ? 150 : 8) * (0.5 + u)) % fl; if (d) { if (i % 3 === 0) R.D.rect(g, x, y, 1, 4, S.DUST); } else R.D.rect(g, x, y, 1, 1, p ? (i % 2 ? S.DUST : S.INK) : i % 3 ? S.GREY : S.BONE); } }
  function hurts(o, s) { return o.tw.some(function (t) { return !A.TWISTS[t].soft && A.brief(t, o.room) === s; }); }      // a row that is his gain, not yours
  function stays(o) { return 'WIN, AND ' + kept1(o) + ' STAYS YOURS ALL NIGHT.'; }
  // What of it stays yours all night, as the door says it: +1 GUARD, or by its name
  function kept1(o) { var s = A.says(o.room, o.mine, o.night)[0]; return s.charAt(0) === '+' ? s : (o.night > 1 ? 'BOTH ' : 'THE ') + A.THINGS[o.mine].name; }
  // Its danger, 1 to 5, on a scrap; red from 4 on
  function grade(g, x, y, d, on) { R.D.rect(g, x, y, 9, 11, S.INK); R.D.rect(g, x + 1, y + 1, 7, 9, d > 3 ? P7.cloth[on ? 4 : 3] : on ? S.WHITE : S.GREY); T(g, String(d), x + 5, y + 2, d > 3 ? S.WHITE : S.INK, 'center'); }
  var FIRST = ['TWO DOORS', 'YOU FIGHT HIM IN THE ONE YOU TAKE. IT GIVES YOU SOMETHING FOR TWO FIGHTS.', 'THE ONE YOU LEAVE GIVES HIM SOMETHING FOR TWO FIGHTS.', 'THE BARS ARE THE DANGER, 1 TO 5.', 'TOUCH A DOOR TO READ ABOUT IT.'];
  function does(room, t, n) { var g = (A.ROOMS[room].gifts || {})[t]; return g && g[n + 1] || A.THINGS[t].does[n - 1]; }
  function got(l) { return R.First.of(sc.P) >= R.First.L[l]; }      // has this been told yet (first.rule.js)? What has not is not drawn
  function P9(id) { return sc.P.nodes[id]; }
  // Everything each of you still has: what lasts one more fight and what stays all night; a number where it is more than one
  function kept(g, s, x, y, l, c) { var k = l.filter(function (t, i) { return l.indexOf(t) === i; }).slice(0, 3), n; if (!k.length) return; T(g, s, x, y + 3, c); x += R.Font.width(s) + 3; k.forEach(function (t) { n = l.filter(function (q) { return q === t; }).length; thing(g, t, x, y + 1, c, S.INK); x += 13; if (n > 1) { T(g, String(n), x, y + 3, c); x += 6; } }); }
  function line(l) { var d = [0], i, n = 0; for (i = 1; i < l.length; i++) { n += M.sqrt(M.pow(l[i][0] - l[i - 1][0], 2) + M.pow(l[i][1] - l[i - 1][1], 2)); d.push(n); } return { len: n, at: function (t) { for (i = 1; i < l.length - 1 && d[i] < t; i++); var u = M.min(1, (t - d[i - 1]) / M.max(0.01, d[i] - d[i - 1])); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u]; } }; }
  R.Scenes = R.Scenes || {}; R.Scenes.npath = sc;
})(globalThis.RIVAL = globalThis.RIVAL || {});
