// SHOW ME MY RIVAL 2.0 - before the fortress: its name, words and options, its place, and how the lessons are shown.
// One big thing: the grille in the gate. It hangs on two chains, and with every lesson learned it goes up a hand's breadth. Behind it is all the light there is.
// OPTIONS (S.o):  lift 0..1 how far the grille is up (kit: raise)    shake 0..1 it trembles    chain 1|0 the right chain is whole    lamps 0..2 bowls that burn    inside 0|1 the bodies are behind the grille    lean -1..1 the grille hangs askew
// KIT R.OuterKit = B:   B.X the middle of the gate in the world, B.HW half its width, B.HIGH its height
//   B.low(o) -> y (negative: up) of the grille's lowest points      B.raise(S, to, sec, quiet)  the chains run      B.drop(S, to, sec)  it falls and rings      B.LIFT[les] where it hangs in each lesson
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, X = 180, HW = 47, HIGH = 118, SPR = 52, LIFT = [0, 0.09, 0.18, 0.27, 0.35, 0.43, 0.52, 0.61, 0.7];
  var B = R.OuterKit = { X: X, HW: HW, HIGH: HIGH, LIFT: LIFT };
  B.low = function (o) { return -4 - o.lift * (HIGH - 10); };
  B.raise = function (S, to, sec, quiet) { var o = S.o; if (to <= o.lift + 0.001) return; R.Engine.tween(o, 'lift', to, sec || 0.7, 'io'); o.shake = 1; R.Engine.tween(o, 'shake', 0, (sec || 0.7) + 0.3); if (quiet) return; H.sfx('guard_break', 0.45, 0.8); H.sfx('stone', 0.7, 0.9); for (var i = 0; i < 4; i++) R.Engine.after(i * (sec || 0.7) / 4, function () { H.sfx('clang', 0.5 + M.random() * 0.12, 0.28); }); };
  B.drop = function (S, to, sec) { R.Engine.tween(S.o, 'lift', to, sec || 0.16, 'in'); R.Engine.after(sec || 0.16, function () { S.o.shake = 1; R.Engine.tween(S.o, 'shake', 0, 0.5); S.kit.shake(6); H.sfx('door_burst', 0.6); H.sfx('big_bell', 0.6, 0.7); }); };

  function arch(K, x, y) { return K.lancet(x, y, HW, SPR, 70); }        // y counted down from the top of the opening; > 0 inside
  var place = R.Grit.place({
    id: 'outer', bounds: [40, 320], flakes: 16, wind: 0.5,
    build: function (K) {
      var W = 340, T = 300;
      return {
        // evening: torn banks of cloud, the light lies low
        sky: K.sheets(240, 300, function (x, y, v) { var b = K.big(K.md(x, 240) + v * 2, y * 2.6, 46), s = K.st(x + v * 19, y * 3 + v * 7), u = y / 300 + (b - 0.5) * 0.7; return u > 0.62 ? (s > 0.8 ? 5 : 4) : u > 0.42 ? (s > 0.72 ? 4 : 3) : u > 0.22 ? (s > 0.8 ? 3 : 2) : s > 0.86 ? 2 : 1; }),
        // the wall, from the ground up: courses of stone the light only touches, the opening, two towers, broken teeth on top
        wall: K.sheets(W, T, function (x, y, v) {
          var up = T - y, dx = x - W / 2, ax = M.abs(dx), f = K.fl(x + v * 23, y + v * 11), s = K.st(x + v * 17, y + v * 5), a = arch(K, dx, y - (T - HIGH)), tow = ax > 66 && ax < 112, top = tow ? 268 + (M.floor((x + 3) / 11) % 2) * 13 : 216 + (M.floor(x / 13) % 2) * 11 - (x > 214 && x < 236 ? 22 : 0), row, br;
          if (up > top + f * 3) return -1; if (a > 0) return -1; if (y >= T - HIGH - 12 && a > -8 - f * 2) return a > -1.5 ? 0 : s > 0.35 ? (a < -6 ? 1 : dx > 0 === (up > 60) ? 3 : 2) : 1;      // the stones round the opening catch the light from inside
          if (ax < 60 && ax > 54 && up < 96 && up > 92) return 4; if (tow && M.abs(ax - 89) < 2.6 && up > 150 && up < 176) return 5; if (tow && M.abs(ax - 89) < 5 && up > 146 && up < 180) return 0;      // two slits with somebody's light in them
          row = M.floor(up / 12); br = K.md(x + (row & 1) * 11 + row * 5, 23); if (ax > 63 && ax < 67 + f * 2 || ax > 111 && ax < 115) return 0; if (up % 12 < 1.4 || br < 1.3) return f > 0.5 ? 0 : 1;
          return s > 0.9 ? 3 : s > 0.7 - (tow ? 0.1 : 0) ? 2 : f > 0.84 ? 0 : 1;
        }),
        // what lies behind: a court full of light, and in it the two stairs, one up, one down
        court: K.sheets(HW * 2 + 6, HIGH + 4, function (x, y, v) {
          var dx = x - HW - 3, f = K.fl(x + v * 31, y), s = K.st(x + v * 13, y * 2 + v * 9), g = y - (HIGH - 22), n; if (dx > 2) { n = g + M.floor((dx - 2) / 7) * 9; if (n > 0 && dx < 40) return n < 2 ? 6 : s > 0.7 ? 3 : 4; } if (dx < -6) { n = g - M.floor((-6 - dx) / 7) * 5; if (n > 0) return n < 2 ? 3 : n < 9 ? 2 : 3; }
          if (y > HIGH - 20) return s > 0.75 ? 6 : 5; return M.abs(dx + 4) < 13 && y > 34 + M.abs(dx + 4) * 1.3 && y < HIGH - 24 ? (f > 0.8 ? 4 : 5) : s > 0.88 ? 4 : f > 0.3 ? 6 : 5;
        }),
        grille: K.sheets(HW * 2 + 2, HIGH + 6, function (x, y, v) { var c = K.md(x - 3, 15), r = K.md(y, 19), f = K.fl(x + v * 29, y + v * 3), b = HIGH + 6 - y, n = M.abs(c - 2); if (b < 9) return n <= b / 3.2 ? (n < 1 && f > 0.5 ? 2 : 0) : -1; if (c < 5) return c < 1 && f > 0.4 ? 3 : f > 0.93 ? 1 : 0; if (b > 13 && r < 4) return r < 1 && f > 0.5 ? 2 : 0; return -1; }),
        // the road: broad worn slabs towards the gate, wet where the light falls
        road: K.sheets(360, 120, function (x, y, v) { var dx = x - 180, z = 1 + y / 60, u = dx / z, s = K.st(M.round(u * 0.8) + v * 31, y * 4 + v * 13), row = M.floor(M.log(1 + y / 7) * 4.4), e = M.log(1 + y / 7) * 4.4 - row; if (y < 1) return 3; if (M.abs(u) > 118) return s > 0.86 ? 2 : s < 0.2 ? 0 : 1; if (e < 0.13 || K.md(u + (row & 1) * 17, 34) < 1.4 / z + 0.6) return 0; return s > 0.88 ? 4 : s > 0.52 ? 3 : 2; }),
        spill: K.sheets(260, 90, function (x, y, v) { var dx = M.abs(x - 130), w = 44 + y * 0.72, f = K.fl(x + v * 37, y * 2), s = K.st(x + v * 11, y * 5 + v * 3); return dx > w - f * 9 ? -1 : s > 0.36 + y / 150 ? (s > 0.8 ? 6 : 5) : -1; }),
        post: K.sheets(20, 66, function (x, y, v) { var a = M.abs(x - 10), f = K.fl(x + v * 9, y); if (y < 9) return a < 9.5 - y * 0.55 + f ? (y < 2 ? 3 : 0) : -1; return a < 2 + f + (y > 58 ? (y - 58) * 0.7 : 0) ? (x < 9 && f > 0.5 ? 2 : 0) : -1; }),
        // before everything, black: a milestone and dry grass
        stone: K.sheets(64, 60, function (x, y, v) { var a = M.abs(x - 28 - (60 - y) * 0.08), f = K.fl(x + v * 13, y), g = 60 - y; if (g < 6 + 13 * K.h(x >> 1, 2, 5) + (v === 1 ? 1 : 0) && (x + (g >> 2)) % 3 !== 0) return 0; return y > 12 + M.max(0, a - 7) * 1.4 && a < 13 + f ? (a > 11 && x < 28 && f > 0.4 ? 2 : M.abs(x - 28) < 5 && (y === 26 || y === 27 || y === 33 || y === 34) ? 2 : 0) : -1; })
      };
    },
    back: function (p) {
      var g = p.g, q = p.q, o = p.o, v = p.v, h = p.hue, K = p.K, x = X - p.cx, fy = p.fy, i, sx = -K.md(M.round(p.cx * 0.15), 240), j = o.shake > 0.02 ? M.round(M.sin(p.t * 61) * 1.3 * o.shake) : 0, y;
      for (i = 0; i < 2; i++) g.drawImage(q.sky[v].get(h), sx + i * 240, fy - 330); if (fy > 330) K.fill(g, p.m[1], 0, 0, 180, fy - 330);
      K.fill(g, p.m[0], x - HW - 2, fy - HIGH, HW * 2 + 4, HIGH); g.drawImage(q.court[v].get(h), x - HW - 3, fy - HIGH - 3);
      if (!o.inside) grille(p, x, j);
      g.drawImage(q.wall[v].get(h), x - 170, fy - 300);
      // the chains, out of the wall and down over the arch; they shorten as it goes up
      for (i = -1; i < 2; i += 2) { if (i > 0 && !o.chain) continue; y = K.md(M.round(o.lift * 108), 6); K.fill(g, p.m[0], x + i * 58 - 3, fy - 150, 7, 6); for (sx = -144 + y - 6; sx < -8; sx += 6) if (sx >= -144) { K.fill(g, p.m[0], x + i * 58 - 1 + j, fy + sx, 4, 5); K.fill(g, p.m[(sx + 600) % 12 < 6 ? 4 : 3], x + i * 58 + j, fy + sx + 1, 2, 3); } }
    },
    floor: function (p) {
      var g = p.g, K = p.K, x = X - p.cx, o = p.o, k = 0.35 + 0.65 * o.lift, i, y; K.fill(g, p.m[0], 0, p.fy, 180, 260); g.drawImage(p.q.road[p.v].get(p.hue), x - 180, p.fy);
      g.save(); g.beginPath(); g.rect(0, p.fy, 180, M.round(88 * k)); g.clip(); g.drawImage(p.q.spill[p.v].get(p.hue), x - 130, p.fy + 1); g.restore();
      if (o.lift < 0.9) for (i = -3; i <= 3; i++) for (y = 2; y < 60 * k; y += 2) K.fill(g, p.m[3], x + i * 15 * (1 + y / 62) - 1, p.fy + y, 2 + y / 30, 1);      // the shadow of the bars, until it is up
      for (i = -1; i < 2; i += 2) { g.drawImage(p.q.post[p.v].get(p.hue), x + i * 82 - 10, p.fy - 60); if (o.lamps > (i > 0 ? 1 : 0)) { K.flame(g, x + i * 82, p.fy - 59, i + 3, p.t, p.wind, null); K.flame(g, x + i * 82 + 3, p.fy - 58, i + 8, p.t, p.wind, null); } }
    },
    front: function (p) {
      if (p.o.inside) { grille(p, X - p.cx, 0); } p.g.drawImage(p.q.stone[p.v].get(p.hue), M.round(X - 96 - p.cx * 1.35), p.fy - 8);
    }
  });
  function grille(p, x, j) {
    var g = p.g, o = p.o, low = M.round(B.low(o)), i, y; g.save(); g.beginPath(); for (i = -HW; i <= HW; i += 2) { y = 0; while (y < 70 && arch(p.K, i, y) <= 0) y++; g.rect(x + i, p.fy - HIGH + y, 2, HIGH - y); } g.clip();
    g.translate(x + j, p.fy + low); if (o.lean) g.rotate(o.lean * 0.12); g.drawImage(p.q.grille[p.v].get(p.hue), -HW - 1, -HIGH - 6); g.restore();
  }
  F.room('outer', {
    name: 'THE OUTER GATE', arena: place, music: 'nave', mid: X, near: 66, far: 84, span: [150, 210], lamp: [1, 0.88, 0.66],
    options: function () { return { lift: 0, shake: 0, chain: 1, lamps: 2, inside: 0, lean: 0 }; },
    text: {
      look: 'THE GATE IS OPEN. HE KNEELS IN IT.', says: '"SO YOU CAN FIGHT. AND NOW?"',
      break: { act: 'BREAK HIS SWORD. PUT HIM BACK ON THE ROAD.', price: 'YOU GET 5 HEALTH IN THE FIRST ROOM. HE HAS NO HABITS THERE.', after: ['HE LIES WHERE YOU CAME FROM. HE IS ALREADY GETTING UP.'] },
      letup: { act: 'HOLD OUT YOUR HAND. LET HIM GO IN FIRST.', price: 'HE COMES BACK WHOLE. HE WILL REMEMBER IT.', after: ['HE GOES IN. HE LOOKS BACK ONCE.'] },
      betray: { act: 'LET HIM HOLD THE GATE FOR YOU. THEN LET IT FALL.', price: 'HE COMES BACK HURT. BUT HE USES HIS HABITS AS TRAPS.', after: ['HE HELD IT FOR YOU. HE WILL NOT DO IT AGAIN.'] }
    }
  });
  F.on('outer', {
    floors: function (L, E) { return [L.y - 62, Math.min(E - 52, L.y + 42)]; },                       // while you choose, the paper with the order lies between their feet and the buttons
    start: function (S, Q) { S.o.lift = LIFT[Q.les]; },
    turn: function (S, Q, r) { if (LIFT[Q.les] > S.o.lift + 0.001) B.raise(S, LIFT[Q.les], 0.8); }
  });

  // ------------------------------------------------------------------ the order of this turn, on paper over the buttons, and the blow he shows, over his head
  R.NightRooms.add('outer', {
    ask: function (g, sc, U) {
      var S = R.Soot, q = sc.ask, L = U.layout(), ls = R.Font.wrap(q[1], 164), h = 24 + ls.length * 10, y = L.y - h - 4 + (sc.slide || 0), i, z = S.fit(q[0], 13, 160, 9), st = sc.stage.st, V = sc.stage.V, f, x, b;
      S.paper(g, 2, y, 176, h, 71, { deep: 2 }); S.big(g, q[0], 90, y + 4, z, S.INK, { align: 'center' }); for (i = 0; i < ls.length; i++) U.T(g, ls[i], 90, y + 22 + i * 10, S.INK, 'center');
      if (q[2]) { f = st.face(V); if (!f) return; b = M.floor(R.Engine.real * 3) % 2; x = M.max(20, M.min(160, f.x)); y = f.y - 60 - b; i = L.top + (sc.F.les >= 3 ? 36 : 4); if (y < i) { if (sc.F.les >= 3) x -= 38; y = i + b; }      // on a short phone his hand is up there: then beside his head
        S.stroke(g, x - 20, y - 3, 40, 38, 0, 0, 44, true); S.sign(g, q[2], x - 13, y + 3, 26, S.WHITE); if (y < f.y - 40) R.D.poly(g, [x - 5, y + 34, x + 5, y + 34, x, y + 41], S.INK); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
