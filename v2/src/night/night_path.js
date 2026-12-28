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
  var CW = 66, RH = 30, X0 = 74, Y0 = 230, WW = 42, WH = 40, W = 556, H = 450, TS = 96, HUE = { break: 1, letup: 2, betray: 3 }, LX = X0 + 6 * CW + 14;
  var W1 = { plate: null, key: null, tiles: {}, edges: null, n: 0 };
  function wx(n) { return X0 + (n.s - 1) * CW; }
  function wy(n) { return Y0 + n.r * RH; }
  function ly(z) { return Y0 - 14 + (z - 1) * 4 * RH; }      // the last tower has three doors: 0 at the peak, 1 between, 2 at the bottom
  function foot(n) { return n && n.last !== undefined ? [LX + 26, ly(n.last) + 54] : n ? [wx(n) + 21, wy(n) + WH] : [38, Y0 + WH]; }

  // ------------------------------------------------------------------ the mass
  function plate(P) {
    var p = S.plate(W, H), g = A.rng(P.seed ^ 0x51ed), c, i, x, y, t, b, col = [], ids = Object.keys(P.nodes), q, w;
    for (c = 1; c <= 6; c++) { q = ids.filter(function (k) { return P.nodes[k].s === c; }).map(function (k) { return P.nodes[k].r; }); col[c] = { t: Y0 + M.min.apply(null, q) * RH, b: Y0 + M.max.apply(null, q) * RH + WH }; }
    // the rock under it: it falls away to the left, and to the right it goes on
    p.poly([0, Y0 + 42, 60, Y0 + 40, 60, H, 0, H], 0); p.rect(50, Y0 - 24, W, H, -1); p.poly([50, Y0 + 40, W, Y0 + 60, W, H, 50, H], 0);
    // a tower for every step
    for (c = 6; c >= 1; c--) {
      x = X0 + (c - 1) * CW - 12; t = col[c].t - 17 - M.floor(g() * 8); w = CW + 2; p.poly([x + 2, t, x + w - 2, t - 2, x + w + 1, H, x - 2, H], 0);
      q = M.floor(g() * 4); if (c === 6 && q === 0) q = 1;
      if (q === 0) { p.poly([x - 4, t + 2, x + w / 2 - 1, t - 46 - g() * 16, x + w + 4, t + 1], 0); p.rect(x + w / 2 - 2, t - 66, 1, 20, 0); }                                                             // a roof
      else if (q === 1) { p.rect(x - 3, t - 7, w + 5, 9, 0); for (i = 0; i < w + 3; i += 9) if (g() > 0.15) p.rect(x - 3 + i, t - 13, 5, 7, 0); }                                         // merlons
      else if (q === 2) { y = 30 + g() * 26; b = x + 8 + g() * 22; p.poly([b, t + 2, b + 1, t - y, b - 3, t - y, b - 2, t - y - 7, b + 22, t - y - 7, b + 23, t - y, b + 19, t - y, b + 21, t + 2], 0); for (i = 0; i < 24; i += 8) p.rect(b - 2 + i, t - y - 12, 4, 6, 0); p.arch(b + 10, t - y + 20, 2, 6, 5, 4); }      // a turret
      else { p.poly([x, t + 1, x + 6, t - 16, x + 15, t - 9, x + 21, t - 27, x + 30, t - 12, x + 43, t - 19, x + 50, t - 4, x + w, t + 1], 0); }                                             // broken off
      for (i = 0; i < 5; i++) { b = x + 4 + g() * (w - 10); y = t + 6 + g() * 10; p.rect(b, y, 1, 4, g() < 0.5 ? 6 : 2); }
      if (g() < 0.45) { b = x + w * 0.7; p.line(b, t, b, t - 34, 0, 1.4); p.poly([b, t - 34, b + 15, t - 31, b + 9, t - 28, b + 16, t - 23, b, t - 24], 0); }
    }
    // the last tower: higher than its rooms need, one door
    x = LX - 12; y = ly(0) - 34; p.poly([x, y, x + 74, y - 2, x + 78, H, x - 6, H], 0); p.poly([x - 8, y + 2, x + 30, y - 34, x + 37, y - 56, x + 44, y - 34, x + 82, y], 0); p.poly([x + 70, y + 40, W, y + 80, W, H, x + 70, H], 0); for (q = 0; q < 2; q++) for (i = 0; i < 4; i++) p.arch(x + 13 + i * 16, ly(q) + 74, 2, 10, 5, 4);
    // the road and the gate you came in by
    p.poly([0, Y0 + 40, 62, Y0 + 40, 62, Y0 + 52, 0, Y0 + 56], 0); p.poly([20, Y0 + 42, 22, Y0 - 8, 18, Y0 - 8, 18, Y0 - 15, 62, Y0 - 15, 62, Y0 + 42], 0); p.arch(38, Y0 + WH, 11, 16, 4, 14); for (i = -8; i < 10; i += 5) p.rect(38 + i, Y0 + 2, 1, 26, 0); for (i = 0; i < 40; i += 9) p.rect(18 + i, Y0 - 20, 5, 6, 0);
    // stone: courses the light only touches, and cracks
    for (y = 20; y < H; y += 9) for (x = (y * 7) % 23; x < W; x += 19 + ((x * 3 + y) % 13)) { if (p.a[y * W + (x | 0)] !== 0 || p.a[(y - 3) * W + M.min(W - 1, (x | 0) + 9)] !== 0) continue; q = H1(x | 0, y, 7); if (q > 0.62) p.rect(x, y, 5 + q * 7, 1, 1); if (q > 0.9) p.rect(x, y, 1, 5, 1); }
    // a sill under every window
    ids.forEach(function (k) { var n = P.nodes[k]; p.rect(wx(n) - 4, wy(n) + WH, WW + 8, 2, 0); p.line(wx(n) - 3, wy(n) + WH, wx(n) + WW + 3, wy(n) + WH, 2, 1); });
    return p;
  }
  // the stairs: from the sill of a room to the sill of the next, one stone after the other
  function stair(a, b) { var l = [], dx = b[0] - a[0], dy = b[1] - a[1], n = M.max(4, M.round(M.max(M.abs(dx), M.abs(dy)) / 4.6)), i; for (i = 0; i <= n; i++) l.push([M.round(a[0] + dx * i / n), M.round(a[1] + dy * i / n)]); return l; }
  function out(n) { var f = foot(n); return n ? [wx(n) + WW + 1, f[1]] : [50, f[1]]; }
  function into(n) { var f = foot(n); return n.last !== undefined ? [LX - 4, f[1]] : [wx(n) - 2, f[1]]; }
  function edges(P) {
    var l = []; P.first.forEach(function (k) { l.push({ a: null, b: k, st: stair(out(null), into(P.nodes[k])) }); });
    Object.keys(P.nodes).forEach(function (k) { var n = P.nodes[k]; if (n.up) [n.up, n.down].forEach(function (z) { l.push({ a: k, b: z, st: stair(out(n), into(P.nodes[z])) }); }); else l.push({ a: k, b: 'seven', st: stair(out(n), into({ last: A.zone(n.r) })) }); }); return l;
  }
  function make(P) { if (W1.key === P.seed) return; W1 = { key: P.seed, plate: plate(P), edges: edges(P), tiles: {}, n: 0 }; }
  // One tile of one laying. now: it is on the screen, so it has to be there; else it waits its turn
  function tile(v, i, j, now) { var k = v + ',' + i + ',' + j, q = W1.tiles[k]; if (q || !now) return q; return (W1.tiles[k] = W1.plate.ink(v, { warp: 0.8, part: [i * TS, j * TS, TS, TS] }).inked('petrol').get(0)); }

  // ------------------------------------------------------------------ a window. how: 'door' full light, 'near' a room behind a door, 'shut' further on, 'gone' no way leads there any more, or a hue 1..3 for what you did in it
  function win(P, n, how, v) {
    return S.keep('pw' + how + n.room + v + (how === 'shut' || how === 'gone' ? n.id : ''), function () {
      var p = S.plate(WW, WH), q = A.ROOMS[n.room], f = q.window || NM.IN[n.room], i;
      if (how === 'shut' || how === 'gone') { p.arch(21, 40, 17, 15, how === 'shut' ? 1 : 0, 20); if (how === 'shut') { p.arch(21, 40, 15, 14, 0, 18); p.line(6, 16 + n.r % 3 * 2, 37, 12, 2, 4); p.line(5, 30, 36, 33 - n.s % 3, 2, 4); p.line(6, 14 + n.r % 3 * 2, 37, 10, 1, 1); } else for (i = 0; i < 3; i++) p.rect(8 + i * 11, 20 + i * 5, 6, 1, 1); }
      else if (how === 'near') f(p, 3, 2); else f(p, 5, 3);
      return p.ink(v, { warp: 0.55, seed: n.s * 40 + n.r * 7 }).inked(how === 'door' || how === 'near' ? R.Grit.doorInk && R.Grit.doorInk(n.room) : 'petrol');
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
      var b = E.H - M.min(8, E.safe.bottom || 0) - 1, h = sc.tall = E.H > 370 ? 70 : E.H > 350 ? 60 : 47, i, l = sc.o.last; sc.top = E.safe.top || 0; sc.b = [];
      if (sc.o.end || sc.last) { i = !sc.o.end && l ? l.pick.length : 1; if (sc.o.end) sc.b.push({ id: 'end', x: 3, y: b - 24, w: 174, h: 22 }); else for (h = 0; h < i; h++) sc.b.push({ id: 'seven:' + (l ? l.pick[h].id : ''), x: 3, y: b - 24 * (i - h), w: 174, h: 22, s: i > 1 ? l.pick[h].s : 'THE LAST DOOR' }); sc.floor = b - (sc.o.end ? 74 : 42 + 24 * i + 10 * (l ? l.with.length : 0)); }
      else { for (i = 0; i < 2; i++) sc.b.push({ id: sc.d[i], x: 2, y: b - (2 - i) * (h + 2) + 1, w: 176, h: h }); sc.floor = sc.b[0].y - 16; }
      sc.vh = sc.floor - sc.top;
    },
    // the upper left corner of what is seen
    cam: function () {
      var n = sc.now, x = n ? wx(n) + 3 : 20, y = foot(n)[1] - 22 - sc.vh / 2, u, l = Object.keys(sc.near); if (l.length) { l = l.map(function (k) { return wy(sc.P.nodes[k]); }); u = M.min.apply(null, l) - 14; y = M.max.apply(null, l) + 56; y = y - u < sc.vh ? (y + u - sc.vh) / 2 - 6 : M.max(u, M.min(y - sc.vh, foot(n)[1] - 22 - sc.vh / 2)); } if (sc.last) x = W - 180 - 8;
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
      if (!sc.o.end) sc.doors(g); else sc.foot(g);
      if (sc.card && !sc.o.far && !sc.from) R.NightUI.card(g, sc.card, { y: sc.top + 30 }); if (sc.sheet) sc.tells(g);
      if (sc.zoom > 0) { var c = sc.cam(), n = sc.lastTo ? null : sc.P.nodes[sc.gone]; NM.closer(g, [1, 2, 2, 3, 3, 4, 5, 6, 8][M.min(8, M.floor(sc.zoom * 9))], (n ? wx(n) + 21 : LX + 26) - c.x, (n ? wy(n) + 22 : ly(sc.lastTo.last) + 30) - c.y); }
    },
    close: function (g) {
      var o1 = sc.offer, c = sc.cam(), v, P = sc.P, i, j, n, made = 0, i0 = c.x / TS | 0, i1 = (c.x + 179) / TS | 0, j0 = M.max(0, (c.y + sc.top) / TS | 0), j1 = M.min((H - 1) / TS | 0, (c.y + sc.floor) / TS | 0), q, full = true, x, y, u, t = sc.t;
      // sky, a third as fast as the stone
      g.drawImage(NM.sky(0, sc.top + 20), 0, 0); if (c.y > Y0 - 60) { u = M.min(1, (c.y - Y0 + 60) / 60); }
      for (i = 0; i < 12; i++) { u = 1 - ((H1(i, 1, 2) + t * (0.02 + H1(i, 2, 2) * 0.03)) % 1); x = (H1(i, 3, 2) * 220 + M.sin(t + i) * 7 + t * 5) % 200 - 10; R.D.rect(g, x, sc.top - 20 + u * 260, 1 + (i % 3), 1, S.INK); }
      v = S.beat(); for (i = i0; i <= i1; i++) for (j = j0; j <= j1; j++) if (!tile(v, i, j)) full = false; if (!full) v = 0;
      for (i = i0; i <= i1; i++) for (j = j0; j <= j1; j++) g.drawImage(tile(v, i, j, true), i * TS - c.x, j * TS - c.y);
      for (q = 1; q < 3 && !made; q++) for (i = i0; i <= i1 && !made; i++) for (j = j0; j <= j1 && !made; j++) if (!tile(q, i, j)) { tile(q, i, j, true); made = 1; }      // the other two layings, one tile a picture
      if (c.y + sc.floor > H) R.D.rect(g, 0, H - c.y, 180, 400, S.INK);
      sc.stairs(g, c, v); lastDoor(g, c, v, t);
      for (i in P.nodes) { n = P.nodes[i]; x = wx(n) - c.x; y = wy(n) - c.y; if (x > -50 && x < 184 && y > sc.top - 60 && y < sc.floor + 4) sc.window(g, i, n, x, y, v, t); }
      if (sc.him) S.him(g, sc.him[0] - c.x, sc.him[1] - c.y + 1, false);
      S.you(g, sc.at[0] - c.x, sc.at[1] - c.y + 1, sc.walk ? M.floor(t * 9) : 0, false);
      if (sc.him && o1 && o1.his) { thing(g, o1.his, sc.him[0] - c.x - 5, sc.him[1] - c.y - 36, P7.cloth[5], S.INK); thing(g, o1.mine, sc.at[0] - c.x - 5, sc.at[1] - c.y - 36, S.WHITE, S.INK); }
      if (sc.o.line && !sc.gone || sc.him && o1 && o1.his) { q = R.NightUI.rows(sc.him && o1 && o1.his ? 'HE TAKES THE OTHER DOOR. WHAT LIES THERE IS HIS' : sc.o.line, 154); for (i = 0; i < q.length; i++) { S.stroke(g, 0, sc.top + 1 + i * 11, 180, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < q.length; i++) T(g, q[i], 80, sc.top + 4 + i * 11, S.BONE, 'center'); }      // the menu stands to the right of it
    },
    stairs: function (g, c, v) {
      var i, j, e, s, on, col, hi, x, y, t = M.floor(sc.t * 7), W2 = sc.P.way;
      for (i = 0; i < W1.edges.length; i++) {
        e = W1.edges[i]; j = W2.indexOf(e.b); on = (e.a === null ? j === 0 : j > 0 && sc.P.stood[j - 1] === e.a) || e.b === 'seven' && sc.last && sc.now.r === P9(e.a).r; hi = !sc.o.end && (sc.last ? on && e.b === 'seven' : e.a === (sc.P.at || null) && sc.d.indexOf(e.b) >= 0);
        col = on && !hi ? S.BONE : hi ? S.WHITE : (e.b === 'seven' ? sc.ahead[e.a] || sc.P.at === e.a : sc.ahead[e.b] && (e.a === null ? !W2.length : sc.ahead[e.a] || sc.P.at === e.a)) ? S.DUST : null;
        for (j = 0; j < e.st.length; j++) { s = e.st[j]; x = s[0] - c.x; y = s[1] - c.y; if (x < -4 || x > 183 || y < sc.top - 4 || y > sc.floor) continue; R.D.rect(g, x - 1, y, 4, 3, S.INK); R.D.rect(g, x - 1, y, 4, col === null ? 1 : 2, col === null ? P7.steel[0] : hi && (j + 30 - t % 30) % 6 === 0 ? S.DUST : col); }
      }
      fell(function (a, b) { var n = M.abs(b[1] - a[1]), x = a[0] - c.x, k; for (k = 0; k < n; k += 5) { y = M.min(a[1], b[1]) + k - c.y; if (y > sc.top - 4 && y < sc.floor) { R.D.rect(g, x - 2, y, 5, 4, S.INK); R.D.rect(g, x - 1, y, 3, 2, S.BONE); } } });
    },
    window: function (g, id, n, x, y, v, t) {
      var how = sc.state(id), hue = typeof how === 'number' ? how : 0, w, u, s = short(n.room), cx = x + 21, tw = R.Font.width(s) >> 1; if (x > -12 && x < 150) cx = M.max(tw + 2, M.min(178 - tw, cx)); g.drawImage(win(sc.P, n, hue ? 'door' : how, v).get(hue), x, y);
      if (hue) g.drawImage(running(id, v, hue), x - 2, y + 41); if (how === 'door' || hue) NM.alive(g, n.room, x, y, E.real, S.HUES[hue]); if (how === 'door' && A.ROOMS[n.room].alive) A.ROOMS[n.room].alive(g, x, y, E.real, S.HUES[hue]);
      if (how === 'door') { u = M.floor(t * 3) & 1; w = M.max(WW + 4, R.Font.width(s) + 10); S.stroke(g, cx - (w >> 1), y + 42, w, 11, 0, u ? 6 : 5, 3, false, true); T(g, s, cx, y + 44, S.INK, 'center'); if (sc.P.way.indexOf(id) < 0) { w = !sc.o.end && A.offer(sc.P, id).n > 1 ? 13 : 0; if (got('DANGER')) grade(g, x - 4, y - 6, n.d, true); if (got('THING')) S.paper(g, x + 28 - w, y - 7, 18 + w, 14, 81, { deep: 1 }); if (got('THING')) thing(g, n.thing, x + 31, y - 5, S.INK, S.WHITE); if (w) thing(g, n.thing, x + 18, y - 5, S.INK, S.WHITE); } }
      else if (how === 'shut') { if (!got('DANGER')) return; R.D.rect(g, x + 13, y + 20, 16, 13, S.INK); thing(g, n.thing, x + 15, y + 21, S.GREY, S.INK); }
      else if (how === 'near' || hue) { if (hue || got('DANGER')) T(g, s, cx, y + 44, hue ? S.WHITE : sc.near[id] || sc.o.end ? S.ASH : S.DEEP, 'center'); if (how === 'near' && sc.near[id] && got('DANGER')) { R.D.rect(g, x + 30, y - 6, 16, 12, S.INK); thing(g, n.thing, x + 31, y - 5, S.ASH, S.INK); grade(g, x - 2, y - 6, n.d); } }
    },
    // The whole of it on one screen: every tower, every window, and the way you went
    whole: function (g) {
      var P = sc.P, z = 178 / W, leg = !sc.o.end && !sc.o.far ? 42 : 0, fl = sc.floor - leg, zh = M.min(z * 2, (fl - sc.top - 26) / (H - 60)), x0 = 1, y0 = sc.top + 24 + ((fl - sc.top - 26 - (H - 60) * zh) >> 1), i, n, x, y, how, e, a, on, c, s, ks, big = W1.small || (W1.small = small()), t = sc.t, W2 = P.way, dw = M.max(9, M.round(WW * z) - 3), dh = M.max(8, M.round(WH * zh) - 2);
      function X(q) { return M.round(x0 + q * z); } function Y(q) { return M.round(y0 + (q - 60) * zh); }
      g.drawImage(NM.sky(0, sc.top + 40), 0, 0); g.drawImage(big, 0, 60, W, H - 60, x0, y0, M.round(W * z), M.round((H - 60) * zh)); R.D.rect(g, 0, Y(H), 180, 300, S.INK); R.D.rect(g, 0, Y(Y0 + 62), 3, 400, S.INK); R.D.rect(g, 178, Y(Y0), 2, 400, S.INK);
      for (i = 0; i < W1.edges.length; i++) { e = W1.edges[i]; a = W2.indexOf(e.b); on = (e.a === null ? a === 0 : a > 0 && P.stood[a - 1] === e.a) || e.b === 'seven' && sc.last && sc.now.r === P9(e.a).r; s = e.st; R.D.line(g, X(s[0][0]), Y(s[0][1] - 18), X(s[s.length - 1][0]), Y(s[s.length - 1][1] - 18), on ? S.WHITE : e.b !== 'seven' && sc.ahead[e.b] && (e.a === null ? !W2.length : sc.ahead[e.a] || P.at === e.a) || e.b === 'seven' && (sc.ahead[e.a] || P.at === e.a) ? S.GREY : P7.steel[0], on ? 2 : 1); }
      for (i in P.nodes) { n = P.nodes[i]; how = sc.state(i); x = X(wx(n) + 21) - (dw >> 1); y = Y(wy(n) + 20) - (dh >> 1); c = typeof how === 'number' ? S.HUES[how][how === 2 ? 5 : 4] : how === 'door' ? (M.floor(t * 3) & 1 ? S.WHITE : S.BONE) : how === 'near' ? S.GREY : how === 'shut' ? S.DEEP : P7.steel[0]; R.D.rect(g, x - 1, y - 1, dw + 2, dh + 2, S.INK); R.D.rect(g, x + 1, y, dw - 2, 1, c); R.D.rect(g, x, y + 1, dw, dh - 1, c); if (how === 'near') R.D.rect(g, x + 3, y + 3, dw - 6, dh - 5, S.INK); if (got('DANGER') && !sc.o.end && P.way.indexOf(i) < 0 && how !== 'gone') { R.D.rect(g, x - 1, y - 1, dw + 2, dh + 2, how === 'door' ? c : S.INK); thing(g, n.thing, x + ((dw - 11) >> 1), y + ((dh - 11) >> 1), how === 'door' ? S.INK : how === 'near' ? S.WHITE : S.ASH, how === 'door' ? c : S.INK); } else if (how === 'shut') R.D.rect(g, x + 2, y + 3, dw - 4, 1, S.INK); }
      fell(function (a, b) { R.D.line(g, X(a[0]), Y(a[1] - 18), X(b[0]), Y(b[1] - 18), S.WHITE, 2); });
      x = X(LX + 26); for (i = 0; i < 3; i++) { y = Y(ly(i) + 30); on = !sc.last || A.zone(P.end) === i; R.D.rect(g, x - 6, y - 9, 12, 18, S.INK); R.D.rect(g, x - 4, y - 7, 8, 16, !on ? S.DEEP : M.floor(t * 2) & 1 ? P7.cloth[4] : P7.cloth[3]); }
      for (i = 0; i < 3; i++) { y = Y(ly(i) + 30); if (got('FLOOR') && (!sc.last || A.zone(P.end) === i)) [['DUEL'], ['HUNT', 'LIAR'], ['CRUEL']][i].forEach(function (s, j) { R.D.rect(g, 178 - R.Font.width(s), y + 10 + j * 8, 180, 9, S.INK); T(g, s, 179, y + 11 + j * 8, S.BONE, 'right'); }); }
      if (got('DANGER')) [[-3.5, 1], [-1.5, 2], [0.5, 3], [2, 4], [3.5, 5]].forEach(function (q) { y = Y(Y0 + q[0] * RH + 16); grade(g, 2, y - 5, q[1], true); }); n = foot(sc.now); if (!sc.o.end) S.duel(g, X(n[0]) - 1, -40, Y(n[1]) + 2, 0);
      if (leg) { R.D.rect(g, 0, fl, 180, leg, S.INK); Object.keys(A.THINGS).forEach(function (q, j) { var lx = 14 + (j % 2) * 86, ly = fl + 1 + (j >> 1) * 12; thing(g, q, lx, ly, S.BONE, S.INK); T(g, A.THINGS[q].says[0], lx + 16, ly + 2, S.BONE); }); }
      ks = Object.keys(P.nodes).length; S.stroke(g, 0, sc.top + 2, 180, 19, 0, 0, 34, false, true); S.big(g, sc.o.end ? 'THE WAY YOU WENT' : sc.o.far ? ks + ' ROOMS, 64 WAYS' : 'WHAT LIES WHERE', 90, sc.top + 6, 11, S.WHITE, { align: 'center' });
    },
    doors: function (g) {
      var i, b, o, q, dn, y, z, h, x, k, off; S.slab(g, sc.floor, 400, true);
      if (sc.last) {
        y = sc.floor + 6; q = sc.o.last || { says: 'HE IS WHAT YOU MADE OF HIM.', with: [] }; T(g, q.head ? q.head : sc.b.length > 1 ? 'YOU CHOOSE WHO WAITS' : ['YOU CAME OUT AT THE PEAK', 'YOU CAME OUT HALFWAY', 'YOU CAME OUT AT THE BOTTOM'][A.zone(sc.P.end)], 90, y, S.GREY, 'center'); y += 10; q.with.forEach(function (s) { T(g, s, 90, y, /^HE GREW/.test(s) ? P7.cloth[5] : P7.gold[4], 'center'); y += 10; });
        R.Font.wrap(sc.b.length > 1 ? 'SAME NIGHT, SAME DEEDS, ANOTHER RIVAL.' : q.says, 174).slice(0, 2).forEach(function (s, i) { T(g, s, 90, y + i * 10, S.WHITE, 'center'); }); sc.b.forEach(function (b) { NM.button(g, b, sc.pressed === b.id); }); return;
      }
      if (sc.sheet) { sc.b2.forEach(function (b) { NM.button(g, b, sc.pressed === b.id); }); return; }
      y = sc.b[0].y - 15; if (got('DANGER')) S.stroke(g, 74, y, 32, 13, 0, 0, 12, false, true); if (got('DANGER')) T(g, sc.far ? 'BACK' : 'MAP', 90, y + 3, S.WHITE, 'center'); kept(g, 'YOU', 3, y, sc.P.stay.concat(sc.P.keep.p), S.WHITE); kept(g, 'HE', 110, y, sc.P.keep.r, P7.cloth[5]);
      for (i = 0; i < 2; i++) {
        b = sc.b[i]; o = A.offer(sc.P, b.id); q = A.ROOMS[o.room]; dn = sc.pressed === b.id || sc.gone === b.id; off = sc.gone && sc.gone !== b.id; y = b.y + (dn && !sc.gone ? 1 : 0); S.paper(g, b.x, y, b.w, b.h, 60 + i, { kind: off ? 1 : dn ? 2 : 0, deep: 2.4 }); k = off ? S.DUST : dn ? S.BONE : S.INK;
        x = b.x + 14; z = i ? -1 : 1; h = y + 11; R.D.poly(g, [x - 7, h + z * 5, x, h - z * 6, x + 7, h + z * 5], k);
        S.big(g, q.name, b.x + 27, y + 6, S.fit(q.name, 12, 112), k); if (got('DANGER')) for (h = 0; h < 5; h++) R.D.rect(g, b.x + 146 + h * 5, y + 7, 3, 8, h < o.d ? (o.d > 3 && !off ? P7.cloth[4] : k) : dn ? S.DEEP : S.ASH); z = [q.want].concat(sc.brief(o)); h = M.max(1, M.floor((b.h - 38) / 10)); if (z.length > h) { x = M.floor(sc.t / 2.4); z = h > 1 ? [z[0]].concat(z.slice(1 + x % (z.length - 1)).concat(z.slice(1)).slice(0, h - 1)) : [z[x % z.length]]; } z.forEach(function (s, j) { T(g, s, b.x + 7, y + 21 + j * 10, off ? k : s === q.want ? k : /^(TROPHY:|KEEP) /.test(s) ? P7.gold[dn ? 4 : 2] : hurts(o, s) ? P7.cloth[dn ? 5 : 3] : dn ? S.ASH : S.DEEP); });
        z = y + b.h - 17; if (off || !o.mine) continue; S.stroke(g, b.x - 6, z, 188, 14, 0, dn ? 2 : 0, 20 + i, false, true);
        gets(g, b.x + 3, z, 'YOU', o.room, o.mine, o.n, S.WHITE); if (o.his) gets(g, b.x + 91, z, 'HE', o.room, o.his, o.hisN, P7.cloth[5]);
      }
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
        if (o.mine) l.push((got('HIS') ? 'YOU GET THE ' : 'IN THERE LIES A ') + A.THINGS[o.mine].name + ': ' + does(o.room, o.mine, o.n) + '.'); if (q) l.push('HE GETS THE ' + q.name + ' NEXT DOOR: ' + (q.bad ? q.bad[o.hisN - 1] : does(o.room, o.his, o.hisN)) + '.'); if (got('STAYS')) l.push('ALL FOR THIS FIGHT AND THE NEXT.' + (o.night ? ' ' + stays(o) : ''));
        R.NightUI.card(g, l, { y: sc.top + 6, still: true }); return;
      }
      l = [A.ROOMS[o.room].name, 'DANGER ' + o.d + ' OF 5. ' + o.tw.map(function (t) { return A.tells(t, o.room) + '.'; }).join(' ')]; if (o.trophy) l.push('IT PAYS: ' + A.TROPHIES[o.trophy].name + '. ' + A.TROPHIES[o.trophy].does); if (o.night) l.push(stays(o).replace('.', ', ALSO IF YOU FALL.'));
      if (o.grows) l.push('THE OTHER ROOM IS DANGER 5. LEAVE IT TO HIM, AND HE IS STRONGER IN THE LAST FIGHT.'); if (o.slip) l.push('OR SLIP PAST IT: NO FIGHT, NOTHING FOR YOU. ' + (A.SLIPS - sc.P.slips.length) + ' LEFT TONIGHT.'); R.NightUI.card(g, l, { y: sc.top + 6, still: true });
    },
    foot: function (g) { var y = sc.floor + 6, i, s = R.Font.wrap(sc.o.line || '', 172); S.slab(g, sc.floor, 400, true); for (i = 0; i < s.length && i < 4; i++) T(g, s[i], 90, y + i * 10, S.BONE, 'center'); var b = sc.b[0]; NM.button(g, { x: b.x, y: b.y, w: b.w, h: b.h, s: sc.o.button || 'GO ON' }, sc.pressed === 'end'); },
    hit: function (x, y) { if (sc.sheet) return NM.hitB(sc.b2, x, y); for (var i = 0; i < sc.b.length; i++) if (y >= sc.b[i].y - 1 && y < sc.b[i].y + sc.b[i].h + 1) return sc.b[i].id; if (got('DANGER') && !sc.o.end && !sc.last && y > sc.b[0].y - 20 && y < sc.b[0].y - 1 && x > 62 && x < 118) return 'whole'; if (y < sc.floor && !sc.far) { var c = sc.cam(), k, n; for (k in sc.P.nodes) { n = sc.P.nodes[k]; if (sc.d.indexOf(k) >= 0 && x + c.x >= wx(n) - 2 && x + c.x < wx(n) + WW + 2 && y + c.y >= wy(n) - 6 && y + c.y < wy(n) + 54) return k; } } return null; },
    // A touch is never lost: it ends the fall or the climb where that leads, and on a door it goes through the page of words over the map
    down: function (x, y) { if (sc.from) { sc.at = sc.from.b; sc.from = null; } sc.pressed = sc.gone || sc.card && !sc.o.far && y < sc.b[0].y ? null : sc.hit(x, y); sc.drag = sc.sheet || sc.far || sc.gone || y > sc.floor ? null : { x: x, y: y, ox: sc.off.x, oy: sc.off.y, far: 0 }; },
    move: function (x, y) { var d = sc.drag; if (!d) return; d.far = M.max(d.far, M.abs(x - d.x) + M.abs(y - d.y)); if (d.far > 7) { sc.pressed = null; sc.off.x = d.ox + d.x - x; sc.off.y = d.oy + d.y - y; sc.rest = 1.6; } },
    up: function (x, y) {
      var k, p = sc.pressed, d = sc.drag; sc.pressed = null; sc.drag = null; if (sc.card && !sc.o.far) { if (sc.t > 0.5) { sc.card = null; sfx('select'); if (!sc.far && p && p === sc.hit(x, y)) sc.take(p); } return; } if (sc.gone || d && d.far > 7) return; k = sc.hit(x, y);
      if (sc.far && sc.o.far) { sc.far = sc.o.far = false; return; } if (!k || k !== p) return; if (k === 'whole') { sc.far = !sc.far; sc.farT = 0; sfx('page'); return; } sc.take(k);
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
  // Whose it will be and what it does, in words alone: the picture of it hangs over the window. GET falls away where the words are long
  function gets(g, x, y, who, room, id, n, c) { var own = who !== 'YOU' && A.THINGS[id].his, s = own ? own[n > 1 ? 1 : 0] : A.says(room, id, n)[0], F = R.Font.width, w = who === 'YOU' ? 'GET' : 'GETS'; T(g, who, x, y + 4, S.ASH); x += F(who) + 3; if (!own && F(who) + F(w) + F(s) + 6 <= 84) { T(g, w, x, y + 4, S.ASH); x += F(w) + 3; } T(g, s, x, y + 4, c); }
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
  function fell(f) { var P = sc.P; P.way.forEach(function (k, i) { var a = P.nodes[k], b = P.nodes[P.stood[i]]; if (a.r !== b.r && !(sc.from && i === P.way.length - 1)) f(foot(a), foot(b)); }); }
  // Everything each of you still has: what lasts one more fight and what stays all night; a number where it is more than one
  function kept(g, s, x, y, l, c) { var k = l.filter(function (t, i) { return l.indexOf(t) === i; }).slice(0, 3), n; if (!k.length) return; T(g, s, x, y + 3, c); x += R.Font.width(s) + 3; k.forEach(function (t) { n = l.filter(function (q) { return q === t; }).length; thing(g, t, x, y + 1, c, S.INK); x += 13; if (n > 1) { T(g, String(n), x, y + 3, c); x += 6; } }); }
  function way(a, b) { var l = [foot(a), out(a)].concat([into(b), foot(b)]), d = [0], i, n = 0; for (i = 1; i < l.length; i++) { n += M.sqrt(M.pow(l[i][0] - l[i - 1][0], 2) + M.pow(l[i][1] - l[i - 1][1], 2)); d.push(n); } return { len: n, at: function (t) { for (i = 1; i < l.length - 1 && d[i] < t; i++); var u = (t - d[i - 1]) / M.max(0.01, d[i] - d[i - 1]); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u]; } }; }
  function small() { var c = document.createElement('canvas'), g, d, u, i, a = W1.plate.a, k = R.Pal.rgb[S.INK], q = (255 << 24 | k[2] << 16 | k[1] << 8 | k[0]) >>> 0; c.width = W; c.height = H; g = c.getContext('2d'); d = g.createImageData(W, H); u = new Uint32Array(d.data.buffer); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = q; g.putImageData(d, 0, 0); return c; }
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
