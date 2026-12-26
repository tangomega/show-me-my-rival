// SHOW ME MY RIVAL 2.0 - THE DUEL in soot and bone: what a heavy blow does to the one it hits. Contract: v2/DUEL-SOOT.md
// A move brings the blow; what comes after the contact is one of these, and the place answers with it. None twice in a row.
//   D.falls.has(id)            this move leaves the way down to this file
//   *D.falls.play(S, c, d)     d: away from the one who struck. Ends with the body on the ground or on its feet; the stage walks both back
(function (R) {
  'use strict';
  if (!R.DuelRoom || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var D = R.DuelRoom, H = R.Fort.H, K = R.Grit.kit, M = Math, PI = M.PI, U = R.Grit.stain.HUES[0], INK = K.INK, last = '', count = 0;
  var MOVES = ' plumb post lowered ringing greatsword shadow climb stairs noon lee hum plough ';
  function eye(S, z, x) { var m = S.st.cam; S.P.free = S.V.free = true; m.zf = z; m.hold = H.cl(x, 60, 300); m.fast = 12; }
  function cut(S, a, b) { var q = S.o.cuts; if (q.length > 12) q.splice(0, 2); q.push(M.min(a, b), M.max(a, b)); }
  // pieces that fly, turn, fall and stay where they fell until the move is over: blades of the field, stones of the parapet, splinters of the guard
  function shards(S, list) {
    var T = 0, f = S.fx, h0 = f.hook; f.hook = function (dt) { if (h0) h0(dt); T += dt; };
    f.front.push(function (g, ox, fy) {
      list.forEach(function (s) {
        var t = T - s.t, l = s.l, a, c, z, x, y, e, i, blade = S.o.hour === 0 || S.o.hour === 3; if (t < 0) { if (!blade) return; t = 0; }
        e = (-s.vy + M.sqrt(s.vy * s.vy + 840 * M.max(0, s.y))) / 420; a = s.a + (t < e ? s.va * t : s.va * e); if (t >= e) { t = e; a = M.round(a / PI) * PI + 0.12; }
        x = s.x + s.vx * t - ox; y = fy - s.y + s.vy * t + 210 * t * t; c = M.cos(a); z = M.sin(a);
        if (!blade) {      // a stone with a broken outline: dark, a lit upper side
          e = M.max(3, l * 0.3); for (i = 0; i < e; i++) { c = e * (0.62 + 0.55 * R.Grit.h(i >> 1, l + s.x, 91)); z = (R.Grit.h(i >> 1, l + s.x, 92) - 0.5) * 3; K.fill(g, INK, x - c - 1 + z, y - e + i - 1, c * 2 + 2, 2); K.fill(g, U[i < e * 0.3 ? 5 : i < e * 0.6 ? 3 : 2], x - c + z, y - e + i, c * (i < e * 0.3 ? 2 : 1.6), 1); } return;
        }
        for (i = 0; i < l; i++) K.fill(g, INK, x + c * i - 1.5, y + z * i - 1.5, 4, 4); for (i = 0; i < l; i++) K.fill(g, U[i < l * 0.2 ? 2 : 5], x + c * i - 0.5, y + z * i - 0.5, 1.5, 1.5); K.fill(g, INK, x + c * l * 0.2 - z * 5 - 1, y + z * l * 0.2 + c * 5 - 1, 3, 3); K.fill(g, INK, x + c * l * 0.2 + z * 5 - 1, y + z * l * 0.2 - c * 5 - 1, 3, 3);
      });
    });
  }
  function down(S, L, n) { var k = S.kit; k.halt(L); L.y = 0; L.airborne = false; L.land = ''; L.skid = 0; k.play(L, n || 'slam', 0.3); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 34 + 40 * v, 0.2, 0.34, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(3 + 4 * v); k.kick(0, 4 + 5 * v); k.sfx('land', 0.55, 1); if (v > 0.6) k.hit.slabs(x, 1, v); }
  var WAY = {
    // flat through what stands there, and it goes to pieces one after the other
    row: function* (S, L, d, k, W) {
      var x0 = L.x, x1, i, n = 5, li = [], X; if (x0 + d * 104 < 62 || x0 + d * 104 > 298) { d = -d; k.play(W, 'spin', 0.24); k.sfx('swing', 0.6); }      // no room behind: taken by the collar and thrown past him
      x1 = H.cl(x0 + d * 112, 66, 294);
      for (i = 0; i < n; i++) { X = x0 + (x1 - x0) * (0.2 + i * 0.18); li.push({ x: X, y: 13, t: 0.05 + i * 0.075, a: -PI / 2 + (i % 2 ? 0.1 : -0.1), va: d * (9 + i), vx: d * (60 + i * 22), vy: -150 - (i % 3) * 40, l: 30 - (i % 3) * 5 }, { x: X, y: 9, t: 0.05 + i * 0.075, a: 0.5, va: -d * 12, vx: -d * (20 + i * 8), vy: -90 - i * 12, l: 11 }); }
      shards(S, li); k.halt(L); k.play(L, 'launch', 0.3, 0, 2); L.y = -20; L.airborne = true; L.trail = 0.3; k.go(L, x1, 0.42, k.eLin); eye(S, 1.55, x0);
      for (i = 0; i < n; i++) { yield 0.075; eye(S, 1.55, L.x); k.sfx(i & 1 ? 'clang' : 'stone', 0.8 + i * 0.12, 0.9); k.spark(L.x + d * 10, -18, 8, d > 0 ? 0 : PI, 1.6, 200, 23, 22); k.shake(3); H.stone(S, L.x + d * 8, -12, 5, d); }
      down(S, L); thud(S, L.x, 0.5); cut(S, L.x, x0 + (x1 - x0) * 0.4); yield 0.5; return true;
    },
    // against the great sword, a man's height above the floor. It rings, he hangs there, and slides down
    steel: function* (S, L, d, k, W) {
      var x = S.o.swordX, s = L.x < x ? -1 : 1; if (S.o.hour === 1 || M.abs(L.x - x) > 96) return false; if ((x - L.x) * d < 0) { k.play(W, 'spin', 0.24); k.sfx('swing', 0.7); }
      k.halt(L); k.play(L, 'launch', 0.24, 0, 2); L.airborne = true; L.trail = 0.3; k.lift(L, -46, 0.16, k.eOut); k.go(L, x + s * 13, 0.18, k.eLin); eye(S, 1.6, x + s * 18); k.sfx('whoosh_s', 0.6); yield 0.18;
      k.halt(L); L.trail = 0; L.y = -46; L.flip = s > 0; k.play(L, 'slamwall', 0.5, 0, 1); S.o.ring = 1; k.sfx('big_bell', 0.45, 1); k.sfx('hit', 0.5); k.ring(x, -58, 80, 1, 0.45, 23, 5); k.spark(x + s * 8, -56, 16, s > 0 ? 0 : PI, 2, 220, 23, 22); H.stone(S, x + s * 8, -56, 9, s); k.shake(8); k.hold(0.16); eye(S, 1.85, x + s * 18); yield 0.4;
      k.lift(L, 0, 0.3, k.eIn); for (var i = 0; i < 4; i++) { k.spark(x + s * 9, L.y - 30, 3, -PI / 2, 1, 110, 23, 22); k.sfx('stone', 1.2, 0.3); yield 0.075; } down(S, L, 'kneel'); thud(S, L.x, 0.3); yield 0.36; return true;
    },
    // on his feet the whole way, the blade in the ground behind him as a brake
    brake: function* (S, L, d, k) {
      var x0 = L.x, x1 = H.cl(x0 + d * 96, 66, 294), t = 0.62, i, n = 11; k.halt(L); L.y = 0; L.airborne = false; L.flip = d > 0; k.play(L, 'skid'); L.skid = t; k.go(L, x1, t, k.eOut); k.sfx('stone', 0.6);
      for (i = 0; i < n; i++) { eye(S, 1.6, L.x - d * 14); k.spark(L.x + d * 15, -1, 5, d > 0 ? PI + 0.7 : -0.7, 0.7, 210, 23, 21); if (i < 8) { H.stone(S, L.x + d * 12, -2, 3, -d); k.sfx('stone', 0.8 + i * 0.05, 0.5 - i * 0.04); k.shake(2.6 - i * 0.25); } if (i % 3 === 0) k.puff(L.x, d * 40, false); yield t / n; }
      cut(S, x0, x1); k.play(L, 'crouchland', 0.4, 1, 3); k.sfx('step', 0.5, 1); yield 0.3; return true;
    },
    // straight into the floor, which breaks, and up again off it, over, onto his feet
    bounce: function* (S, L, d, k) {
      var x = L.x; k.halt(L); k.play(L, 'slam', 0.12, 0, 0); L.y = 0; eye(S, 1.7, x); thud(S, x, 1); H.stone(S, x - 8, -4, 9, -1); H.stone(S, x + 8, -4, 9, 1); k.sfx('door_burst', 0.6); k.hold(0.12); yield 0.1;
      x = H.cl(x + d * 58, 66, 294); k.play(L, 'tumble', 0.3, 0, 1); L.airborne = true; k.hop(L, x, 58, 0.5); L.trail = 0.3; eye(S, 1.25, (L.x + x) / 2); yield 0.2; k.play(L, 'flip', 0.3, 1, 5); k.sfx('leap', 1.1); yield 0.3; down(S, L, 'crouchland'); eye(S, 1.6, L.x); k.puff(L.x, d * 40, true); k.sfx('land', 0.8); k.shake(3); yield 0.36; return true;
    },
    // up, out of the picture. For a moment there is only the one who struck, and he looks after him
    sky: function* (S, L, d, k, W) {
      var x = L.x, x1 = H.cl(x + d * 46, 74, 286); k.halt(L); k.play(L, 'launch', 0.3, 0, 2); L.airborne = true; L.trail = 0.4; k.lift(L, -330, 0.34, k.eOut); k.go(L, x1, 0.9, k.eLin); k.puff(x, 0, true); k.ring(x, 0, 50, 0.2, 0.3, 23, 4); k.sfx('whoosh_s', 1.1); eye(S, 1.1, (W.x + x1) / 2); yield 0.4;
      k.play(W, 'stand', 0.2); yield 0.2; k.sfx('whoosh_s', 0.6); L.x = L.px = x1; k.halt(L); L.x = x1; k.pose(L, 'launch', 3); k.lift(L, 0, 0.2, k.eIn); k.line(x1, -300, x1, -6, 8, 0.24); yield 0.2; down(S, L); eye(S, 1.55, x1); thud(S, x1, 1.2); H.stone(S, x1 - 8, -4, 10, -1); H.stone(S, x1 + 8, -4, 10, 1); cut(S, x1 - 22, x1 + 22); k.sfx('door_burst', 0.5); k.hold(0.1); yield 0.5; return true;
    }
  };
  D.falls = {
    has: function (id) { return MOVES.indexOf(' ' + id + ' ') >= 0; },
    play: function* (S, c, d) {
      var L = c.won === 'p' ? S.V : S.P, W = c.won === 'p' ? S.P : S.V, k = S.kit, l, i, j, v; d = L.x > W.x ? 1 : -1;
      // he is seldom thrown off his feet, you often are; the great sword only where there is one to be thrown against
      l = (c.won === 'p' ? ['brake', 'steel', 'bounce', 'brake', 'sky'] : ['sky', 'steel', 'bounce', 'row', 'brake', 'row']).filter(function (n) { return last.indexOf(n) < 0 && !(n === 'row' && S.o.hour === 2); });
      count++; for (i = 0; i < l.length; i++) { j = (i + count) % l.length; v = l[j]; if (yield* WAY[v](S, L, d, k, W)) { last = last.split(' ').slice(-1) + ' ' + v; break; } }
      L.trail = 0; k.halt(W); W.y = 0; W.airborne = false; k.play(W, 'idle', 0.24); S.P.free = S.V.free = false; S.st.cam.hold = null; S.st.cam.zf = 1.05; yield 0.12;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
