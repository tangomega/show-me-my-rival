// SHOW ME MY RIVAL 2.0 - the walk through the fortress on the screen (scene 'npath'), for the state of R.Path (path.rule.js).
// The whole fortress is one large painted plate, three screens wide and higher than two: a tower for every step, a window for every room, stairs from each room to the two behind it.
// You see where you stand, the two doors before you in full light, and behind each of them the two after it. What lies further is a shut window on a stair.
//   E.go('npath', { P: the path's state, line, deeds: { room place id: 'break'|'letup'|'betray' }, first: true (the rule of the two doors is told), far: true (it begins with the whole fortress), end: true (only the look back, one button), button, done(id) })
//   card: a rule told now; moved: 'sink'|'rise' (the ground just gave way, or you rose); last: { says, with: [what you bring], pick: [{ id, s }] } at the last door
//   done gets the id of the door, { slip: id } when you go past a dangerous one, { seven: who } for the last one, or null from the look back.
// The plate is made once for a seed and laid in tiles, one a picture, those on the screen first.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, P7 = R.Pal.R7, NM = R.NightMap, A = R.Path, E, T, H1 = R.Grit.h;
  var F = R.Headland, HUE = { break: 1, letup: 2, betray: 3 }, CW = F.CW, RH = F.RH, X0 = F.X0, Y0 = F.Y0, WW = F.WW, WH = F.WH, W = F.W, H = F.H, TS = F.TS, LX = F.LX, W1 = null, wx = F.wx, wy = F.wy, ly = F.ly, foot = F.foot, out = F.out, into = F.into, tile = F.tile;      // the place itself is night_headland.js
  function make(P) { W1 = F.make(P); }

  // ------------------------------------------------------------------ a window. how: 'door' full light, 'near' a room behind a door, 'shut' further on, 'gone' no way leads there any more, or a hue 1..3 for what you did in it
  function win(P, n, how, v) {
    return S.keep('pw' + how + n.room + v + (how === 'shut' || how === 'gone' ? n.id : ''), function () {
      var p = S.plate(WW, WH), q = A.ROOMS[n.room], f = q.window || NM.IN[n.room], i;
      if (how === 'shut' || how === 'gone') { p.arch(21, 40, 17, 15, how === 'shut' ? 1 : 0, 20); if (how === 'shut') { p.arch(21, 40, 15, 14, 0, 18); p.line(6, 16 + n.r % 3 * 2, 37, 12, 2, 4); p.line(5, 30, 36, 33 - n.s % 3, 2, 4); p.line(6, 14 + n.r % 3 * 2, 37, 10, 1, 1); } else for (i = 0; i < 3; i++) p.rect(8 + i * 11, 20 + i * 5, 6, 1, 1); }
      else if (how === 'near') f(p, 3, 2); else f(p, 5, 3); if (how === 'near') for (i = 0; i < p.a.length; i++) if (p.a[i] > 2) p.a[i]--;
      return p.ink(v, { warp: 0.55, seed: n.s * 40 + n.r * 7 }).inked(how === 'door' || how === 'near' ? R.Grit.doorInk && how === 'door' ? R.Grit.doorInk(n.room) : 'petrol' : 'petrol');
    });
  }
  function running(id, v, hue) { return S.keep('pu' + id + v, function () { var z = id.length * 31 + id.charCodeAt(0) * 7 + id.charCodeAt(2); return S.from(46, 20, function (x, y) { var c = M.floor(x / 2), l = 3 + M.pow(H1(c, z, 81), 2) * 18 * (1 - M.abs(x - 23) / 34); if (x < 3 || x > 42 || y > l) return -1; return y < 2 ? 4 : S.st(x * 3 + z, y + v * 9) > 0.6 ? 3 : 2; }); }).get(hue); }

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
       sc.t = 0; sc.gone = null; sc.pressed = null; sc.zoom = 0; sc.drag = null; sc.off = { x: 0, y: 0 }; sc.far = !!(o.far && got('DANGER') || o.end); if (!got('DANGER')) sc.o.far = false; sc.farT = 0; sc.walk = null; sc.cloth = NM; make(sc.P);
      sc.d = A.doors(sc.P); sc.last = !sc.d.length; sc.ahead = A.reach(sc.P); sc.sheet = null; sc.from = null; sc.offer = null; sc.now = !sc.P.at ? null : sc.P.nodes[sc.P.at]; sc.card = o.first ? FIRST : o.card || null; sc.near = {}; sc.d.forEach(function (k) { var n = sc.P.nodes[k]; if (n.up) sc.near[n.up] = sc.near[n.down] = true; });
      sc.at = foot(sc.now); sc.him = null; sc.lay(); if ((o.moved === 'sink' || o.moved === 'rise') && !o.end) sc.pull(o.moved); try { R.Audio.music(o.music || 'bonfire', 1.2); } catch (e) { /* silent */ } if (sc.P.at && !o.end) E.after(0.5, function () { sfx('splash', 0.6, 0.7); });
    },
    // The ground gives way, or you rise with him: from the room you were in to the floor you stand on now
    pull: function (how) {
      var P = sc.P, a = foot(P.nodes[P.way[P.way.length - 1]]), b = sc.at; sc.at = a; sc.from = { u: 0, a: a, b: b }; sc.far = sc.o.far = false;
      E.co(function* () {
        var t = 0, n = how === 'sink' ? 26 : 70, u, i = 0; yield 0.5; if (!sc.from) return; if (how === 'sink') { sfx('guard_break', 0.7, 1); E.shake(3, 0.3); yield 0.45; if (!sc.from) return; sfx('deathblow', 0.6, 0.8); } else sfx('gust', 1.3, 0.8);
        while (t < n) { t++; u = t / n; u = how === 'sink' ? u * u : ease(u); sc.from.u = u; sc.at = [a[0], a[1] + (b[1] - a[1]) * u]; if (how === 'rise' && i++ % 14 === 0) sfx('step', 1, 0.6); yield 0.016; if (!sc.from) return; }
        if (how === 'sink') { sfx('hit', 0.5, 1); E.shake(5, 0.4); } sc.at = b; sc.from = null;
      });
    },
    lay: function () {
      var b = E.H - M.min(8, E.safe.bottom || 0) - 1, h = sc.tall = E.H > 370 ? 84 : E.H > 330 ? 74 : 64, i, l = sc.o.last; sc.top = E.safe.top || 0; sc.b = [];
      if (sc.o.end || sc.last) { i = !sc.o.end && l ? l.pick.length : 1; if (sc.o.end) sc.b.push({ id: 'end', x: 3, y: b - 24, w: 174, h: 22 }); else for (h = 0; h < i; h++) sc.b.push({ id: 'seven:' + (l ? l.pick[h].id : ''), x: 3, y: b - 24 * (i - h), w: 174, h: 22, s: i > 1 ? l.pick[h].s : 'THE LAST DOOR' }); sc.floor = b - (sc.o.end ? 38 + 10 * M.min(4, R.Font.wrap(sc.o.line || '', 172).length) : 42 + 24 * i + 10 * (l ? l.with.length : 0)); }
      else { for (i = 0; i < 2; i++) sc.b.push({ id: sc.d[i], x: 1 + i * 90, y: b - h, w: 88, h: h }); sc.his = got('HIS') && E.H > 330; sc.floor = sc.b[0].y - (sc.his ? 25 : 15); }      // left the upper one, right the lower one
      sc.vh = sc.floor - sc.top;
    },
    // the upper left corner of what is seen
    cam: function () {
      var n = sc.now, x = n ? wx(n) + 11 : 40, y = foot(n)[1] - 22 - sc.vh / 2, u, l;
      function span(k, up, dn) { var q = k.map(function (z) { return wy(sc.P.nodes[z]); }); return [M.min.apply(null, q) - up, M.max.apply(null, q) + dn]; }
      // everything behind the doors if it fits, else the doors, with as much of their roofs as there is room for
      if (sc.d.length) { l = span(Object.keys(sc.near).concat(sc.d), 46, 60); if (l[1] - l[0] > sc.vh) { l = span(sc.d, 0, 56); u = sc.vh - (l[1] - l[0]); y = l[0] - M.max(26, M.min(74, u * 0.7)); } else y = M.max(l[1] - sc.vh, M.min(l[0], y)); }
      if (sc.last) x = W - 180 - 8;
      if (sc.from) y += (sc.at[1] - foot(n)[1]) * 0.7;
      if (sc.walk) { u = sc.walk.u; x += (sc.at[0] - foot(n)[0]) * 0.75 * u; y += (sc.at[1] - foot(n)[1]) * 0.8; }
      x = M.max(0, M.min(W - 180, x + sc.off.x)); y = M.max(0, M.min(H - sc.vh, y + sc.off.y)); return { x: M.round(x), y: M.round(y) - sc.top };
    },
    update: function (dt) {
      sc.t += dt; if (sc.far && !sc.o.end) { sc.farT += dt; if (sc.o.far && sc.farT > 3.2) { sc.far = false; sc.o.far = false; sfx('gust', 0.7, 0.6); } }
      if (!sc.drag) { sc.off.x *= M.max(0, 1 - dt * 3 * (sc.rest > 0 ? 0 : 1)); sc.off.y *= M.max(0, 1 - dt * 3 * (sc.rest > 0 ? 0 : 1)); if (sc.rest > 0) sc.rest -= dt; }
    },
    state: function (k) { var P = sc.P, d = sc.o.deeds && sc.o.deeds[k]; if (P.way.indexOf(k) >= 0) return HUE[d] || (P.slips.indexOf(k) >= 0 ? 'near' : 'door'); if (sc.d.indexOf(k) >= 0 && !sc.o.end) return 'door'; if (P.nodes[k].seen && (sc.near[k] || sc.o.end)) return 'near'; return sc.ahead[k] || sc.o.end && !P.nodes[k].seen ? 'shut' : P.nodes[k].seen ? 'near' : 'gone'; },
    draw: function (g) {
      if (sc.far) sc.whole(g); else sc.close(g);
      if (sc.o.end) sc.foot(g); else if (!sc.far) sc.doors(g);
      if (sc.card && !sc.o.far && !sc.from) R.NightUI.card(g, sc.card, { y: sc.top + 30 }); if (sc.sheet) sc.tells(g);
      if (sc.zoom > 0) { var c = sc.cam(), n = sc.lastTo ? null : sc.P.nodes[sc.gone]; NM.closer(g, [1, 2, 2, 3, 3, 4, 5, 6, 8][M.min(8, M.floor(sc.zoom * 9))], (n ? wx(n) + 21 : LX + 26) - c.x, (n ? wy(n) + 22 : ly(sc.lastTo.last) + 30) - c.y); }
    },
    close: function (g) {
      var o1 = sc.offer, c = sc.cam(), v, P = sc.P, i, j, n, made = 0, i0 = c.x / TS | 0, i1 = (c.x + 179) / TS | 0, j0 = M.max(0, (c.y + sc.top) / TS | 0), j1 = M.min((H - 1) / TS | 0, (c.y + sc.floor) / TS | 0), q, full = true, x, y, u, t = sc.t;
      F.sky(g, c, sc.top, t); F.keep(g, c, sc.top); weather(g, c, t, 0);
      v = S.beat(); for (i = i0; i <= i1; i++) for (j = j0; j <= j1; j++) if (!tile(v, i, j)) full = false; if (!full) v = 0;
      for (i = i0; i <= i1; i++) for (j = j0; j <= j1; j++) g.drawImage(tile(v, i, j, true), i * TS - c.x, j * TS - c.y);
      for (q = 1; q < 3 && !made; q++) for (i = i0; i <= i1 && !made; i++) for (j = j0; j <= j1 && !made; j++) if (!tile(q, i, j)) { tile(q, i, j, true); made = 1; }      // the other two layings, one tile a picture
      if (c.y + sc.floor > H) R.D.rect(g, 0, H - c.y, 180, 400, S.INK);
      q = Object.keys(P.nodes).filter(function (k) { n = P.nodes[k]; x = wx(n) - c.x; y = wy(n) - c.y; return x > -70 && x < 206 && y > sc.top - 70 && y < sc.floor + 106 && !(sc.state(k) === 'gone' && F.band(wy(n)) < 2); }).sort(function (a, b) { return P.nodes[b].r - P.nodes[a].r; });      // a house stands before the one above it, but never before its window
      q.forEach(function (k) { var how = sc.state(k); n = P.nodes[k]; x = wx(n) - c.x; y = wy(n) - c.y; g.drawImage(F.house(k, n, how, v, typeof how === 'number'), x - F.FX, y - F.FY); if (how === 'door' || typeof how === 'number') F.live(g, n.room, x, y, E.real, typeof how === 'number' ? how : 0, F.band(wy(n))); });
      sc.stairs(g, c, v); lastDoor(g, c, v, t);
      q.forEach(function (k) { n = P.nodes[k]; sc.window(g, k, n, wx(n) - c.x, wy(n) - c.y, v, t); }); weather(g, c, t, 1); F.fore(g, c, sc.top, sc.floor);
      if (sc.him) S.him(g, sc.him[0] - c.x, sc.him[1] - c.y + 1, false); else if (!sc.last && !sc.o.end) watcher(g, c, t);
      if (!sc.walk && !sc.from && P.way.length < 2) { x = M.max(12, sc.at[0] - c.x); y = sc.at[1] - c.y - 27; R.D.rect(g, x - 11, y, 21, 9, S.INK); T(g, 'YOU', x, y + 1, S.WHITE, 'center'); }
      S.you(g, sc.at[0] - c.x, sc.at[1] - c.y + 1, sc.walk ? M.floor(t * 9) : 0, false);
      if (sc.him && o1 && o1.his) { thing(g, o1.his, sc.him[0] - c.x - 5, sc.him[1] - c.y - 36, P7.cloth[5], S.INK); thing(g, o1.mine, sc.at[0] - c.x - 5, sc.at[1] - c.y - 36, S.WHITE, S.INK); }
      if (sc.o.line && !sc.gone || sc.him && o1 && o1.his) { q = R.NightUI.rows(sc.him && o1 && o1.his ? 'HE TAKES THE OTHER DOOR. WHAT LIES THERE IS HIS' : sc.o.line, 154); for (i = 0; i < q.length; i++) { S.stroke(g, 0, sc.top + 1 + i * 11, 180, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < q.length; i++) T(g, q[i], 80, sc.top + 4 + i * 11, S.BONE, 'center'); }      // the menu stands to the right of it
    },
    stairs: function (g, c, v) {
      var i, j, e, s, on, col, hi, x, y, t = M.floor(sc.t * 7), W2 = sc.P.way;
      for (i = 0; i < W1.edges.length; i++) {
        e = W1.edges[i]; j = W2.indexOf(e.b); on = (e.a === null ? j === 0 : j > 0 && sc.P.stood[j - 1] === e.a) || e.b === 'seven' && sc.last && sc.now.r === P9(e.a).r; hi = !sc.o.end && (sc.last ? on && e.b === 'seven' : e.a === (sc.P.at || null) && sc.d.indexOf(e.b) >= 0);
        col = on && !hi ? S.BONE : hi ? S.WHITE : (e.b === 'seven' ? sc.ahead[e.a] || sc.P.at === e.a : sc.ahead[e.b] && (e.a === null ? !W2.length : sc.ahead[e.a] || sc.P.at === e.a)) ? S.DUST : null;
        for (j = 0; j < e.st.length; j++) {
          s = e.st[j]; x = s[0] - c.x; y = s[1] - c.y; if (x < -4 || x > 183 || y < sc.top - 4 || y > sc.floor) continue; if (!col) continue; if (col === S.DUST) { R.D.rect(g, x - 2, y, 5, 2, S.INK); R.D.rect(g, x - 2, y, 4, 1, S.DEEP); continue; }
          if (!hi) { R.D.rect(g, x - 3, y, 7, 4, S.INK); R.D.rect(g, x - 2, y, 5, 1, S.GREY); continue; } R.D.rect(g, x - 5, y - 1, 11, 7, S.INK); R.D.rect(g, x - 4, y, 9, 2, (j + 30 - t % 30) % 7 === 0 ? S.WHITE : S.BONE); R.D.rect(g, x - 4, y + 2, 9, 2, S.DUST); if (j === 0 || j === e.st.length - 1) { R.D.rect(g, x - 7, y - 1, 15, 5, S.INK); R.D.rect(g, x - 6, y, 13, 2, S.WHITE); }
        }
      }
      fell(function (a, b) {      // where the ground gave way the wall is torn from top to bottom; where you rose a rope still hangs
        var n = M.abs(b[1] - a[1]), up = b[1] < a[1], x = M.round(a[0] - c.x), k, l, r, y; for (k = 0; k < n; k++) { y = M.min(a[1], b[1]) + k - c.y; if (y < sc.top - 4 || y > sc.floor) continue; if (up) { R.D.rect(g, x - 1, y, 3, 1, S.INK); R.D.rect(g, x, y, 1, 1, k % 4 < 3 ? S.BONE : S.DEEP); if (k % 16 === 8) R.D.rect(g, x - 1, y, 3, 2, S.WHITE); continue; }
          l = 7 + M.round(S.big1(3, k, 6) * 9); r = 7 + M.round(S.big1(9, k, 6) * 9); R.D.rect(g, x - l - 1, y, 2, 1, H1(k, 1, 5) > 0.4 ? S.BONE : S.DUST); R.D.rect(g, x - l + 1, y, l + r - 1, 1, S.INK); R.D.rect(g, x + r, y, 1, 1, S.DEEP); if (k % 13 === 4) R.D.rect(g, x - l + 2 + k % 7, y, 5, 2, S.DUST); }
      });
    },
    window: function (g, id, n, x, y, v, t) {
      var how = sc.state(id), hue = typeof how === 'number' ? how : 0, w, u, s = short(n.room), cx = x + 21, tw = R.Font.width(s) >> 1; if (x > -12 && x < 150) cx = M.max(tw + 2, M.min(178 - tw, cx)); g.drawImage(win(sc.P, n, hue ? 'door' : how, v).get(hue), x, y);
      if (hue) g.drawImage(running(id, v, hue), x - 2, y + 41); if (how === 'door' || hue) NM.alive(g, n.room, x, y, E.real, S.HUES[hue]); if (how === 'door' && A.ROOMS[n.room].alive) A.ROOMS[n.room].alive(g, x, y, E.real, S.HUES[hue]);
      if (how === 'door') { u = M.floor(t * 3) & 1; w = M.max(WW + 4, R.Font.width(s) + 10); S.stroke(g, cx - (w >> 1), y + 42, w, 11, 0, u ? 6 : 5, 3, false, true); T(g, s, cx, y + 44, S.INK, 'center'); if (sc.P.way.indexOf(id) < 0) { w = !sc.o.end && A.offer(sc.P, id).n > 1 ? 13 : 0; if (got('DANGER')) grade(g, x - 4, y - 6, n.d, true); if (got('THING')) S.paper(g, x + 28 - w, y - 7, 18 + w, 14, 81, { deep: 1 }); if (got('THING')) thing(g, n.thing, x + 31, y - 5, S.INK, S.WHITE); if (w) thing(g, n.thing, x + 18, y - 5, S.INK, S.WHITE); } }
      else if (how === 'shut') { if (!got('DANGER')) return; R.D.rect(g, x + 13, y + 20, 16, 13, S.INK); thing(g, n.thing, x + 15, y + 21, S.GREY, S.INK); }
      else if (how === 'near' || hue) { if ((cx - tw < 0 || cx + tw > 180) && !hue) tw = -99; if (tw > 0 && (hue || got('DANGER') && (sc.near[id] || sc.o.end))) { R.D.rect(g, cx - tw - 1, y + 43, tw * 2 + 3, 8, S.INK); T(g, s, cx, y + 44, hue ? S.WHITE : S.ASH, 'center'); } if (how === 'near' && sc.near[id] && got('DANGER')) { R.D.rect(g, x + 30, y - 6, 16, 12, S.INK); thing(g, n.thing, x + 31, y - 5, S.ASH, S.INK); grade(g, x - 2, y - 6, n.d); } }
    },
    // The whole of it on one screen, from far out at sea: every house where it stands, and the way you went
    whole: function (g) {
      var P = sc.P, leg = !sc.o.end && !sc.o.far, fl = sc.o.end ? sc.floor : E.H - (leg ? 56 : 0), top = sc.top, hh = fl - top, u = (hh - 92) / 8.5, k = u < 21 ? 4 : 3, L = { top: top, h: hh + 4, base: hh - 13, k: k, x: function (s) { return 38 + (s - 1) * 21.5; }, y: function (r) { return (hh > 230 ? 66 : 54) + (r + 4) * u; } }, i, n, x, y, how, e, a, l, on, c, s, t = sc.t, W2 = P.way, ks = Object.keys(P.nodes).sort(function (a, b) { return P.nodes[b].r - P.nodes[a].r; });
      function at(id) { var n = id === null ? null : P.nodes[id]; return n ? [M.round(L.x(n.s)), M.round(top + L.y(n.r)) + 7] : [18, M.round(top + L.y(0)) + 6]; } function end(z) { return [165, M.round(top + L.y((z - 1) * 4)) + 7]; }
      F.sky(g, { x: 0, y: 26 }, top, t); g.drawImage(F.far(P, L, S.beat()), 0, top); if (leg) R.D.rect(g, 0, fl, 180, 60, S.INK);
      for (i = 0; i < W1.edges.length; i++) { e = W1.edges[i]; a = W2.indexOf(e.b); on = (e.a === null ? a === 0 : a > 0 && P.stood[a - 1] === e.a) || e.b === 'seven' && sc.last && sc.now.r === P9(e.a).r; c = on ? S.WHITE : e.b !== 'seven' && sc.ahead[e.b] && (e.a === null ? !W2.length : sc.ahead[e.a] || P.at === e.a) || e.b === 'seven' && (sc.ahead[e.a] || P.at === e.a) ? S.GREY : null; if (c) trail(g, at(e.a), e.b === 'seven' ? end(A.zone(P9(e.a).r)) : at(e.b), c, on, t); }
      ks.forEach(function (id) {
        n = P.nodes[id]; how = sc.state(id); if (sc.o.end && how === 'near') how = 'past'; a = at(id); x = a[0] - M.round((F.FX + 21) / k); y = a[1] - M.round((F.FY + 40) / k); if (how === 'gone' && F.band(wy(n)) < 2) return; g.drawImage(F.mini(id, n, how, S.beat(), k), x, y);
        if (how === 'door' && W2.indexOf(id) < 0 && M.floor(t * 3) & 1) R.D.rect(g, a[0] - 7, a[1] + 1, 15, 1, S.WHITE);
      });
      if (leg && got('DANGER')) ks.forEach(function (id) { n = P.nodes[id]; how = sc.state(id); a = at(id); if (W2.indexOf(id) >= 0 || how === 'gone') return; R.D.rect(g, a[0] - 7, a[1] + 2, 15, 12, S.INK); thing(g, n.thing, a[0] - 5, a[1] + 2, how === 'door' ? S.WHITE : how === 'near' ? S.BONE : S.GREY, S.INK); });
      fell(function (a, b, id, to) { a = at(id); b = at(to); trail(g, a, b, S.WHITE, true, t); });
      if (sc.o.end) { W2.forEach(function (id, i) { trail(g, at(i ? P.stood[i - 1] : null), at(id), S.WHITE, true, t); }); if (P.end !== null && P.end !== undefined) trail(g, at(P.at), end(A.zone(P.end)), S.WHITE, true, t); W2.forEach(function (id, i) { a = at(id); R.D.rect(g, a[0] - 4, a[1] - 3, 9, 9, S.INK); T(g, String(i + 1), a[0] + 1, a[1] - 2, S.WHITE, 'center'); }); }
      for (i = 0; i < 3; i++) { a = end(i); on = !sc.last || A.zone(P.end) === i; R.D.rect(g, a[0] - 4, a[1] - 13, 8, 13, on ? M.floor(t * 2 + i) & 1 ? P7.cloth[4] : P7.cloth[3] : S.DEEP); R.D.rect(g, a[0] - 3, a[1] - 14, 6, 1, on ? P7.cloth[3] : S.DEEP); if (on) { R.D.rect(g, a[0] - 1, a[1] - 9, 3, 9, S.INK); R.D.rect(g, a[0], a[1] - 10, 1, 1, S.WHITE); } if (got('FLOOR') && on) [['DUEL'], ['HUNT', 'LIAR'], ['CRUEL']][i].forEach(function (s, j) { x = R.Font.width(s); R.D.rect(g, 178 - x, a[1] + 1 + j * 8, 180, 9, S.INK); T(g, s, 179, a[1] + 2 + j * 8, S.BONE, 'right'); }); }
      if (got('DANGER')) for (i = 0; i < 5; i++) grade(g, 1, M.round(top + L.y([-3.5, -1.5, 0.4, 2, 3.5][i])) - 9, i + 1, true);
      if (!sc.o.end) { a = at(P.at || null); S.duel(g, a[0] - 1, -40, a[1] + 1, 0); }
      if (leg) { Object.keys(A.THINGS).slice(0, 8).forEach(function (q, j) { var lx = 14 + (j % 2) * 86, ly = fl + 2 + (j >> 1) * 11; thing(g, q, lx, ly, S.BONE, S.INK); T(g, A.THINGS[q].says[0], lx + 16, ly + 2, S.BONE); }); T(g, 'TOUCH TO GO BACK', 90, E.H - M.min(8, E.safe.bottom || 0) - 9, S.WHITE, 'center'); }
      // which color is which deed, where one of them is there to be seen
      l = [['BROKEN', 'break'], ['LET UP', 'letup'], ['BETRAYED', 'betray']].filter(function (q) { return W2.some(function (id) { return (sc.o.deeds || {})[id] === q[1]; }); }); if (sc.o.end && l.length) { x = 90 - l.reduce(function (z, q) { return z + R.Font.width(q[0]) + 17; }, -8) / 2; R.D.rect(g, 0, fl - 20, 180, 20, S.INK); l.forEach(function (q) { R.D.rect(g, x, fl - 17, 6, 6, S.HUES[HUE[q[1]]][4]); T(g, q[0], x + 9, fl - 17, S.WHITE); x += R.Font.width(q[0]) + 17; }); }
      S.stroke(g, 0, top + 2, 180, 19, 0, 0, 34, false, true); S.big(g, sc.o.end ? 'THE WAY YOU WENT' : sc.o.far ? ks.length + ' ROOMS, 64 WAYS' : 'THE WHOLE OF IT', sc.o.end ? 90 : 82, top + 6, 11, S.WHITE, { align: 'center' });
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
    hit: function (x, y) { if (sc.sheet) return NM.hitB(sc.b2, x, y); for (var i = 0; i < sc.b.length; i++) if (y >= sc.b[i].y - 1 && y < sc.b[i].y + sc.b[i].h + 1 && (sc.b.length < 2 || sc.last || (x < 90) === !i)) return sc.b[i].id; if (got('DANGER') && !sc.o.end && !sc.last && y > sc.floor - 5 && y < sc.b[0].y - 1 && x > 62 && x < 118) return 'whole'; if (y < sc.floor && !sc.far) { var c = sc.cam(), k, n; for (k in sc.P.nodes) { n = sc.P.nodes[k]; if (sc.d.indexOf(k) >= 0 && x + c.x >= wx(n) - 2 && x + c.x < wx(n) + WW + 2 && y + c.y >= wy(n) - 6 && y + c.y < wy(n) + 54) return k; } } return null; },
    // A touch is never lost: it ends the fall or the climb where that leads, and on a door it goes through the page of words over the map
    down: function (x, y) { if (sc.from) { sc.at = sc.from.b; sc.from = null; } sc.pressed = sc.gone || sc.card && !sc.o.far && y < sc.b[0].y ? null : sc.hit(x, y); sc.drag = sc.sheet || sc.far || sc.gone || y > sc.floor ? null : { x: x, y: y, ox: sc.off.x, oy: sc.off.y, far: 0 }; },
    move: function (x, y) { var d = sc.drag; if (!d) return; d.far = M.max(d.far, M.abs(x - d.x) + M.abs(y - d.y)); if (d.far > 7) { sc.pressed = null; sc.off.x = d.ox + d.x - x; sc.off.y = d.oy + d.y - y; sc.rest = 1.6; } },
    up: function (x, y) {
      var k, p = sc.pressed, d = sc.drag; sc.pressed = null; sc.drag = null; if (sc.card && !sc.o.far) { if (sc.t > 0.5) { sc.card = null; sfx('select'); if (!sc.far && p && p === sc.hit(x, y)) sc.take(p); } return; } if (sc.gone || d && d.far > 7) return; k = sc.hit(x, y);
      if (sc.far && !sc.o.end) { sc.far = sc.o.far = false; sfx('page'); return; } if (!k || k !== p) return; if (k === 'whole') { sc.far = !sc.far; sc.farT = 0; sfx('page'); return; } sc.take(k);
    },
    // A touch on a door or on a row of the sheet
    take: function (k) {
      var o, z = sc.sheet; if (z) { if (k === '-') return; sc.sheet = null; if (k === 'back') { sfx('back'); return; } if (k === 'slip') { sc.open(z.id, true); return; } if (k === 'past') { sc.go(z.id, true); return; } sc.go(z.id); return; }
      if (sc.d.indexOf(k) >= 0) { o = A.offer(sc.P, k); if (o.d > 3 || o.grows || o.mine && !(sc.o.met || {})[o.mine] || o.his && !(sc.o.met || {})[o.his]) { sc.open(k); return; } } sc.go(k);
    },
    key: function (k) { if (sc.from) return; if (sc.card) { sc.card = null; return; } if (sc.gone) return; if (sc.sheet) { k = sc.b2[+k - 1]; if (k) sc.take(k.id); return; } if (sc.o.end) { sc.go('end'); return; } if (k === 'w' && got('DANGER')) { sc.far = !sc.far; return; } if (sc.last) sc.go(sc.b[k === '2' && sc.b[1] ? 1 : 0].id); else if (k === '1' || k === 'arrowup' || k === 'ArrowUp') sc.take(sc.d[0]); else if (k === '2' || k === 'arrowdown' || k === 'ArrowDown') sc.take(sc.d[1]); },
    // You walk to one door while he walks to the other; then through the window
    go: function (k, past) {
      if (sc.gone) return; sc.gone = k; sc.offer = !past && sc.d.indexOf(k) >= 0 ? A.offer(sc.P, k) : null; sfx('select'); if (k === 'end') { sfx('seal'); sc.o.done(null); return; } sc.far = false; sc.o.far = false; sc.off.x = sc.off.y = 0;
      var P = sc.P, to = sc.lastTo = /^seven/.test(k) ? { last: A.zone(P.end) } : null, my = way(sc.now, to || P.nodes[k]), o = to ? null : sc.d[0] === k ? sc.d[1] : sc.d[0], his = o && got('HIS') ? way(sc.now, P.nodes[o]) : null;      // before that he is simply there
      E.co(function* () {
        var len = my.len, t = 0, n = 0, sp = M.max(1.1, len / 78); sc.walk = { u: 0 }; if (his) { sc.him = his.at(0); }
        while (t < len) { t = M.min(len, t + sp); sc.walk.u = t / len; sc.at = my.at(t); if (his && t > 14) sc.him = his.at((t - 14) / (len - 14) * his.len); if (n++ % 12 === 0) sfx('step', 0.7 + (n % 24 > 12 ? 0.08 : 0), 0.6); yield 0.016; }
        yield 0.12; sfx('gust', 0.7, 0.8); for (n = 0; n <= 14; n++) { sc.zoom = n / 14; yield 0.016; } sc.o.done(to ? { seven: k.slice(6) } : past ? { slip: k } : k);
      });
    }
  };
  // He is there before you are. He stands on the roof of the lower of your two doors and looks at you, until you choose
  function spot() { var a = sc.d.map(function (k) { return sc.P.nodes[k]; }), n = a[1]; return n ? [wx(n) + (sc.P.way.length % 2 ? 36 : 6), M.min(wy(n) - 9, M.max(wy(n) - 13, wy(a[0]) + 87))] : null; }
  function watcher(g, c, t) { var q = spot(), i, x, y; if (!q) return; x = M.round(q[0] - c.x); y = M.round(q[1] - c.y); g.drawImage(S.keep('pbalc' + S.beat(), function () { var p = S.plate(27, 40); p.rect(3, 6, 21, 34, 1).rect(3, 6, 1, 26, 4).poly([1, 7, 13, 0, 26, 7], 2).line(1, 7, 13, 0, 4, 1); p.arch(13, 32, 8, 13, 0, 10).arch(13, 32, 7, 12, 6, 9); p.rect(0, 32, 27, 3, 4).rect(0, 34, 27, 1, 0).poly([4, 35, 23, 35, 18, 40, 9, 40], 1); return p.ink(S.beat(), { warp: 0.3, dry: false }).inked('petrol'); }).get(0), x - 13, y - 32); S.him(g, x, y, true); for (i = 0; i < 9; i++) R.D.rect(g, x + 4 + i, y - 9 + M.round(M.sin(t * 6 - i * 0.7) * i * 0.18), 1, i < 6 ? 2 : 1, P7.cloth[i % 4 === 3 ? 2 : 4]); }
  // Snow at the top, dust in the halls, embers in the cellars, drops in the rock
  function weather(g, c, t, near) {
    var i, u, x, y, wyy, b, w = sc.floor - sc.top; for (i = 0; i < (near ? 16 : 26); i++) {
      u = H1(i, 1 + near, 2); y = sc.top + ((u * w + (b === 4 ? 0 : t) * (near ? 26 : 13) * (0.6 + u)) % w); wyy = y + c.y; b = F.band(wyy); x = ((H1(i, 3, 2 + near) * 220 + t * (near ? 16 : 7) + M.sin(t * 0.8 + i) * 7 - c.x * (near ? 1.2 : 0.6)) % 200 + 200) % 200 - 10;
      if (b === 0) R.D.rect(g, x, y, near && i % 3 === 0 ? 2 : 1, near && i % 3 === 0 ? 2 : 1, S.WHITE); else if (b === 3 && near) { if ((i + M.floor(t * 8)) % 4) R.D.rect(g, x, sc.floor + sc.top - y, 1, 1, P7.ember[3]); } else if (b === 4 && near && i % 2) R.D.rect(g, x, y, 1, 3, S.DUST);
    }
  }
  function hurts(o, s) { return o.tw.some(function (t) { return !A.TWISTS[t].soft && A.brief(t, o.room) === s; }); }      // a row that is his gain, not yours
  function stays(o) { return 'WIN, AND ' + kept1(o) + ' STAYS YOURS ALL NIGHT.'; }
  // What of it stays yours all night, as the door says it: +1 GUARD, or by its name
  function kept1(o) { var s = A.says(o.room, o.mine, o.night)[0]; return s.charAt(0) === '+' ? s : (o.night > 1 ? 'BOTH ' : 'THE ') + A.THINGS[o.mine].name; }
  // Its danger, 1 to 5, on a scrap; red from 4 on
  function grade(g, x, y, d, on) { R.D.rect(g, x, y, 9, 11, S.INK); R.D.rect(g, x + 1, y + 1, 7, 9, d > 3 ? P7.cloth[on ? 4 : 3] : on ? S.WHITE : S.GREY); T(g, String(d), x + 5, y + 2, d > 3 ? S.WHITE : S.INK, 'center'); }
  var FIRST = ['TWO DOORS', 'YOU FIGHT HIM IN THE ONE YOU TAKE. IT GIVES YOU SOMETHING FOR TWO FIGHTS.', 'THE ONE YOU LEAVE GIVES HIM SOMETHING FOR TWO FIGHTS.', 'THE BARS ARE THE DANGER, 1 TO 5.', 'TOUCH A DOOR TO READ ABOUT IT.'], END = [['THE DUEL'], ['HUNT', 'OR LIAR'], ['THE CRUEL']];
  function does(room, t, n) { var g = (A.ROOMS[room].gifts || {})[t]; return g && g[n + 1] || A.THINGS[t].does[n - 1]; }
  function got(l) { return R.First.of(sc.P) >= R.First.L[l]; }      // has this been told yet (first.rule.js)? What has not is not drawn
  function P9(id) { return sc.P.nodes[id]; }
  // Every place where the ground gave way or you rose: from the room to where you stood after it
  function fell(f) { var P = sc.P; P.way.forEach(function (k, i) { var a = P.nodes[k], b = P.nodes[P.stood[i]]; if (a.r !== b.r && !(sc.from && i === P.way.length - 1)) f(foot(a), foot(b), k, P.stood[i]); }); }
  // small stones in a row; those you went over lie close
  function trail(g, a, b, c, on, t) { var dx = b[0] - a[0], dy = b[1] - a[1], n = M.max(3, M.round(M.sqrt(dx * dx + dy * dy) / (on ? 3 : 5))), i, x, y; for (i = 0; i <= n; i++) { x = M.round(a[0] + dx * i / n); y = M.round(a[1] + dy * i / n); R.D.rect(g, x - 1, y - 1, on ? 4 : 3, on ? 4 : 3, S.INK); } for (i = 0; i <= n; i++) { x = M.round(a[0] + dx * i / n); y = M.round(a[1] + dy * i / n); R.D.rect(g, x, y, on ? 2 : 1, on ? 2 : 1, c); } }
  // Everything each of you still has: what lasts one more fight and what stays all night; a number where it is more than one
  function kept(g, s, x, y, l, c) { var k = l.filter(function (t, i) { return l.indexOf(t) === i; }).slice(0, 3), n; if (!k.length) return; T(g, s, x, y + 3, c); x += R.Font.width(s) + 3; k.forEach(function (t) { n = l.filter(function (q) { return q === t; }).length; thing(g, t, x, y + 1, c, S.INK); x += 13; if (n > 1) { T(g, String(n), x, y + 3, c); x += 6; } }); }
  function way(a, b) { var l = [foot(a), out(a)].concat([into(b), foot(b)]), d = [0], i, n = 0; for (i = 1; i < l.length; i++) { n += M.sqrt(M.pow(l[i][0] - l[i - 1][0], 2) + M.pow(l[i][1] - l[i - 1][1], 2)); d.push(n); } return { len: n, at: function (t) { for (i = 1; i < l.length - 1 && d[i] < t; i++); var u = (t - d[i - 1]) / M.max(0.01, d[i] - d[i - 1]); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u]; } }; }
  // The seventh door, three of them: tall, red light behind it, and somebody standing in the light. Where you come out you go in
  function lastDoor(g, c, v, t) {
    var x = LX - c.x, y, z, on, l; if (x > 184) return;
    for (z = 0; z < 3; z++) {
      y = ly(z) - c.y; if (y > sc.floor || y < sc.top - 80) continue; on = !sc.last || A.zone(sc.P.end) === z; l = on && z === 1 && sc.last || !got('FLOOR') ? ['HIM'] : END[z];
      if (!on) { R.D.rect(g, x + 8, y + 8, 36, 47, S.DEEP); R.D.rect(g, x + 11, y + 11, 30, 44, S.INK); } else { g.drawImage(S.keep('plast' + v, function () { var p = S.plate(52, 56); p.arch(26, 55, 22, 26, 3, 26); p.arch(26, 55, 19, 25, 4, 23); p.disc(26, 30, 11, 5, 14); return p.ink(v, { warp: 0.7, seed: 5 }); }).get(1), x, y); S.him(g, x + 26, y + 55); } R.D.rect(g, x + 2, y + 54, 48, 2, S.INK);
      if (on && x < 126) l.forEach(function (s, i) { S.stroke(g, x - 3, y + 58 + i * 10, 58, 11, 1, sc.last && M.floor(t * 3) & 1 ? 4 : 3, 3, false, true); T(g, s, x + 26, y + 60 + i * 10, S.WHITE, 'center'); });
    }
  }
  R.Scenes = R.Scenes || {}; R.Scenes.npath = sc; R.NightPath = { make: make, W: W, H: H };
})(globalThis.RIVAL = globalThis.RIVAL || {});
