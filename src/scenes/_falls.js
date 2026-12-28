// SHOW ME MY RIVAL — the heavy blow of fights 1 to 6 on screen (ROOMS.md §1b): how it is gathered, how it breaks, and how it
// falls, once for each room. Rules: R.Trials (ART). _trials.js calls these with what it lends to a room's own moves.
(function (R) {
  'use strict';
  var PI = Math.PI;

  // C: as for R.RoomMoves. hit(): the number, the health, the buzz.
  R.RoomFalls = function (id, C) {
    var st = C.st, k = C.k, cam = st.cam, P = C.P, V = C.V, o = C.o, want = C.want, E = C.E;
    function sfx(n, p, v) { C.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); }
    function dir() { return V.x > P.x ? -1 : 1; }                         // the way it comes at you
    // Air, dust and light run to its blade.
    function draw(n, col) { for (var i = 0; i < n; i++) { var a = -PI * (0.1 + 0.8 * Math.random()), r = 34 + 40 * Math.random(); k.line(V.x + Math.cos(a) * r, -24 + Math.sin(a) * r, V.x + Math.cos(a) * r * 0.4, -24 + Math.sin(a) * r * 0.4, 2, 0.2, col, 23); } }
    function wound(hit, d, how) {
      P.hurt = 0.14; P.white = 60; hit(); k.impact(1, 1, 10, 19); E.hitStop(0.16); k.shake(6); k.kick(d * 9, 3, d * 2); k.blood(P.x, -24, 16, d > 0 ? -0.4 : PI + 0.4); sfx('hit', 0.6); sfx('shove', 0.6);
      if (how === 'down') { k.play(P, 'kneel', 0.16); k.puff(P.x - 8, -60, true); k.puff(P.x + 8, 60, true); }
      else { k.play(P, 'launch', 0.3); k.hop(P, k.edge(P.x + d * 34), 18, 0.32); P.land = 'tumble'; }
    }
    function* rest() { yield 0.34; k.dark(0); cam.hold = null; cam.zf = 0; k.halt(P); P.y = 0; P.airborne = false; V.hidden = false; V.tint = 0; k.face(P); k.face(V); k.play(P, 'rise', 0.24); k.play(V, 'land', 0.2); var gap = Math.abs(V.x - P.x), s = -dir(); if (gap < 66) { V.skid = 0.2; k.go(V, k.edge(P.x + s * 70), 0.2, k.eOut); } yield 0.22; if (Math.abs(V.x - P.x) < 60) k.go(P, k.edge(V.x - s * 66), 0.16, k.eOut);  k.play(P, 'idle'); k.play(V, 'idle'); }
    function* close() { cam.hold = (P.x + V.x) / 2; k.face(P); k.face(V); k.dark(0.6); k.play(V, 'tell_S', 0.16, 0, 3); sfx('deathblow', 0.8, 0.8); draw(9, 19); yield 0.26; }

    var FALL = {
      // It was never alone: a line of them, in step, and you are what stands in the aisle.
      nave: function* (hit) {
        var d = dir(), x = P.x, i, q;
        for (i = 0; i < 3; i++) { q = V.x; V.x = q - d * 17 * (i + 1); k.hole(V, [18, 17, 16][i], 0.75 - i * 0.19); V.x = q; k.go(V, V.x + d * 5, 0.1); sfx('step', 0.45); sfx('big_bell', 0.6 + i * 0.1, 0.35); k.shake(2 + i); yield 0.19; }
        k.dashTo(V, x - d * 26, 0.14, k.eIn); V.trail = 0.5; yield 0.13; k.cut(V, 'thrust', 0.05); yield 0.05; P.hurt = 0.14; hit(); k.impact(1, 1, 10, 19); E.hitStop(0.16); sfx('shove', 0.5); sfx('hit', 0.6); k.ring(P.x, -22, 44, 1, 0.3, 23, 4);
        cam.hold = null; cam.fast = 13; k.play(P, 'skid'); P.skid = 0.5; k.go(P, k.edge(x + d * 96), 0.42, k.eLin); k.play(V, 'dash'); k.go(V, k.edge(x + d * 62), 0.42, k.eLin);
        for (i = 0; i < 8; i++) { k.spark(P.x, -1, 5, d > 0 ? PI + 0.5 : -0.5, 0.7, 250, 22, 20); if (i % 3 === 0) sfx('step', 0.6); yield 0.052; }
        cam.fast = 6; k.play(P, 'tumble', 0.3); k.shake(4);
      },
      // It strikes the bell, not you. The hour comes down.
      vespers: function* (hit) {
        var d = dir(), i;
        k.play(V, 'leap', 0.1); V.trail = 0.4; k.lift(V, -78, 0.2); sfx('leap', 0.8); yield 0.2; k.cut(V, 'strike', 0.06); yield 0.06; sfx('big_bell', 0.5); sfx('clang', 0.5); o.ring = 1; o.flash = 1; k.shake(4); E.hitStop(0.1);
        for (i = 0; i < 3; i++) { k.ring((P.x + V.x) / 2, -92 + i * 30, 40 + i * 34, 0.3, 0.3, i ? 13 : 23, 4); yield 0.09; }
        wound(hit, d, 'down'); k.ring(P.x, 0, 80, 0.22, 0.4, 23, 5); k.lift(V, 0, 0.16, k.eIn); yield 0.14; o.flash = 0; E.tween(o, 'ring', 0, 1.2); sfx('big_bell', 0.4, 0.5);
      },
      // Its reflection stays. Then the water under you is not empty.
      leak: function* (hit) {
        var d = dir(), x = P.x, i;
        k.vanish(V); sfx('plash', 0.6); k.ring(V.x, 2, 26, 0.22, 0.5, 28, 3); k.play(P, 'feint', 0.4, 0, 3); yield 0.2;
        for (i = 3; i--;) { k.ring(x, 2, 12 + i * 14, 0.22, 0.24, 28, 3); sfx('plash', 0.6 + i * 0.2); yield 0.12; }
        V.x = V.px = x - d * 16; V.hidden = false; V.y = 24; k.cut(V, 'slash2', 0.05); k.lift(V, -46, 0.16); V.trail = 0.3; want.water = Math.max(want.water, 2); sfx('splash', 0.5); sfx('water_rise'); k.spark(x, 0, 26, -PI / 2, 0.9, 330, 28, 26); k.line(x, 6, x, -120, 7, 0.2, 28); yield 0.05;
        wound(hit, d); k.hop(P, k.edge(x + d * 30), 46, 0.4); P.land = 'tumble'; yield 0.14; k.hop(V, k.edge(x - d * 40), 6, 0.24); V.land = 'land'; yield 0.24; k.burst('ash', P.x, -4, 10, -PI / 2, 2.4, 1.6);
      },
      // It breathes in, and you come with the air. It breathes out.
      draught: function* (hit) {
        var d = dir(), i;
        o.still = 0; want.wind = d > 0 ? -1 : 1; want.gust = 1; sfx('gust', 0.5); k.play(P, 'skid'); P.flip = d < 0; P.skid = 0.5; k.go(P, V.x + d * 34, 0.46, k.eIn);
        for (i = 0; i < 6; i++) { k.line(P.x + d * 60, -10 - i * 11, V.x, -26, 1, 0.16, 12, 23); k.puff(P.x + d * 8, -d * 90, true); yield 0.075; }
        k.pose(V, 'tell_S', 3); want.gust = 0; o.gust = 0; yield 0.16; want.wind = -1; want.gust = 1; o.gust = 1; sfx('gust', 1.3); sfx('door_burst', 0.8); k.cut(V, 'slash2', 0.05); yield 0.05; k.arc(V, 0, 36, 1);
        wound(hit, d); for (i = 0; i < 6; i++) k.line(V.x, -8 - i * 12, V.x + d * 150, -14 - i * 12, 2, 0.24, 12, 23); k.go(P, k.edge(P.x + d * 78), 0.34, k.eOut); yield 0.3; want.gust = 0;
      },
      // One from each side, one from behind, and the one you were looking at.
      wake: function* (hit) {
        var d = dir(), x = P.x, i, AT = [-46, 46, -30];
        k.play(P, 'guard', 0.12, 0, 2); k.vanish(V); yield 0.14;
        for (i = 0; i < 3; i++) {
          V.x = V.px = x + AT[i]; V.hidden = false; k.face(V, x); k.pose(V, 'tell_S', 3); sfx('mind', 0.7 + i * 0.12); yield 0.1;
          k.cut(V, i & 1 ? 'slash2' : 'strike', 0.04); k.ghost(V, 13, 0.34); V.x = V.px = x - AT[i]; k.line(x + AT[i] * 1.6, -14 - i * 12, x - AT[i] * 1.6, -36 + i * 9, 3, 0.24, 16, 23); sfx('screen_cut', 0.9 + i * 0.15, 0.7); P.white = 30; k.shake(2); if (i < 2) { k.play(P, 'hit', 0.12, 0, 1); yield 0.07; k.vanish(V); yield 0.07; }
        }
        V.flip = !V.flip; k.play(V, 'sheathe', 0.12, 2, 3); yield 0.2; d = V.x > x ? -1 : 1; wound(hit, d, 'down');
      },
      // It shuts its eyes for you. When they are open again it is done.
      moon: function* (hit) {
        var d = dir(), x = P.x, was = want.eyes;
        o.eyes = want.eyes = 3; sfx('eye_open', 0.6); k.shake(3); yield 0.3; k.black(1); o.eyes = 0; sfx('eye_shut', 0.7); yield 0.3;
        k.halt(V); V.x = V.px = k.edge(x + d * 54); V.flip = d < 0; k.pose(V, 'slash2', 3); k.pose(P, 'feint', 3); k.black(0); o.eyes = 3; k.line(x - d * 140, -46, x + d * 140, -12, 7, 0.4, 19); sfx('screen_cut', 0.7); k.silhouette(16); yield 0.34;
        k.play(V, 'sheathe', 0.14, 2, 3); sfx('guard_up', 1.4, 0.5); yield 0.1; wound(hit, -d, 'down'); want.eyes = Math.max(2, was); yield 0.2;
      },
      // Twice on the anvil. The third is for you.
      kiln: function* (hit) {
        var d = dir(), i, x;
        for (i = 0; i < 2; i++) { k.play(V, 'tell_S', 0.1, 1, 3); yield 0.12; k.cut(V, 'strike', 0.05); yield 0.06; sfx('clang', 0.6 + i * 0.25); o.anv = 1; k.spark(V.x + d * 20, -12, 14 + i * 10, -PI / 2, 2.2, 260, 22, 20); k.shake(2 + i * 2); o.flare = 0.8 + i * 0.5; o.jolt = 1; E.hitStop(0.05); }
        C.heat(); V.tint = 1; V.tcol = 20; yield 0.12; x = P.x; k.play(V, 'leap', 0.08); V.trail = 0.5; k.hop(V, x - d * 28, 52, 0.3); sfx('whoosh_f', 0.5); yield 0.2; k.cut(V, 'strike', 0.08); yield 0.09; V.tint = 0;
        k.arc(V, 0, 38, 1); k.spark(x, -4, 34, -PI / 2, 2.6, 330, 23, 20); k.ring(x, 0, 84, 0.22, 0.4, 21, 5); k.burst('ember', x, -10, 24, -PI / 2, 2.8, 2); E.tween(o, 'flare', 0, 0.9); E.tween(o, 'jolt', 0, 0.8); wound(hit, d); yield 0.1; V.tcol = 17; sfx('splash', 1.7, 0.4);
      },
      // It bows. Then three courses, and your plate is full.
      feast: function* (hit) {
        var d = dir(), i;
        k.play(V, 'bow', 0.4); sfx('glass_clink', 0.8); yield 0.36;
        for (i = 0; i < 3; i++) {
          k.dashTo(V, P.x + (i & 1 ? d : -d) * 28, 0.09, k.eIn); yield 0.08; k.cut(V, i === 1 ? 'slash2' : 'thrust', 0.05); yield 0.05; k.arc(V, i & 1, 26 + i * 4, i === 2); o.jolt = 1; E.tween(o, 'jolt', 0, 0.4); sfx('glass_clink', 1 + i * 0.25);
          if (i < 2) { P.white = 40; k.play(P, 'hit', 0.14, 0, 1); sfx('hit', 1.2, 0.6); k.shake(2); yield 0.09; k.face(P); }
        }
        wound(hit, V.x > P.x ? -1 : 1, 'down'); sfx('cup_pour', 0.8); yield 0.1; k.play(V, 'bow', 0.4);
      },
      // The lights go. Whatever happens on a dark stage did not happen.
      stage: function* (hit) {
        var d = dir(), i;
        for (i = 0; i < 3; i++) { o.lamp[['S', 'G', 'F'][i]] = 0; sfx('lamp_off', 1 - i * 0.15); yield 0.1; }
        k.black(1); yield 0.24;
        for (i = 0; i < 3; i++) { sfx(i < 2 ? 'step' : 'screen_cut', 0.8 + i * 0.2); if (i === 2) { k.black(0); k.halt(V); V.x = V.px = P.x - d * 24; k.pose(V, 'strike', 3); k.silhouette(12); yield 0.1; k.black(1); } yield 0.15; }
        k.halt(V); V.x = V.px = k.edge(P.x + d * 60); k.black(0); V.flip = d < 0; k.play(V, 'bow', 0.5); sfx('lamp_on', 0.7); wound(hit, d, 'down'); yield 0.36;
      }
    };

    return {
      // A step back, everything in the room leans to it, and it stands heavier than before.
      gather: function* (again) {
        k.face(V); k.play(V, 'tell_S', 0.2, 0, 3); sfx('mind', 0.5); sfx('deathblow', 0.6, 0.6); k.dark(0.5); draw(7, 19); yield 0.16; draw(7, 21); k.ring(V.x, -24, 40, 1, 0.3, 19, 4); k.shake(2); yield again ? 0.14 : 0.26; k.ring(V.x, 0, 46, 0.22, 0.34, 19, 4); k.dark(0); k.play(V, 'idle'); yield 0.08;
      },
      // One exchange nearer: it glows a little longer.
      near: function () { draw(5, 19); k.ring(V.x, -24, 26, 1, 0.24, 19, 3); sfx('tick', 0.6); },
      lock: function () { k.ring(V.x, -24, 34, 1, 0.26, 21, 4); k.spark(V.x, -26, 10, -PI / 2, 3, 200, 23, 21); sfx('guard_break', 1.3, 0.7); },
      // It had both hands full of it, and now it is all over the floor.
      broken: function* () {
        var d = dir();
        V.white = 80; k.play(V, 'stagger', 0.44); k.go(V, k.edge(V.x - d * 14), 0.24, k.eOut); V.skid = 0.24; sfx('guard_break', 0.7); sfx('bell', 0.7); k.shake(4); E.hitStop(0.1);
        k.spark(V.x, -28, 24, -PI / 2, 5, 300, 23, 21); k.ring(V.x, -24, 62, 1, 0.34, 21, 5); k.burst('shard', V.x, -28, 14, -PI / 2, 4, 1.6); yield 0.36;
      },
      fall: function* (hit) { yield* close(); yield* FALL[id](hit); yield* rest(); },
      rooms: FALL
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
