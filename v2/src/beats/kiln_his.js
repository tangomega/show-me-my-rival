// SHOW ME MY RIVAL 2.0 - the Kiln: what the smith's hammer does. See classic.js.
// Every exchange here is won by him (A = the smith, L = you, d the way from him to you). One idea each; the sentence above a move says it.
// The hammer leaves his hands in two of them (skyhammer, pinned): R.Art.smithBare7 takes it off his body, IRON draws it where it is.
(function (R) {
  'use strict';
  var PI = Math.PI, ANVIL = 90, TOP = 15;                       // where the anvil stands, and how high
  // what he does burns: his strokes are drawn in ember, yours in steel, whatever the move is called
  function add(cell, id, who, flags, fn) {
    R.Classic.add('kiln', cell, id, who, flags, function* (c, A, L, d, S) {
      var tick = S.st.tick, T = R.Art.fx7 && R.Art.fx7.brush && R.Art.fx7.brush.TONE, old = T && T.S;
      c.cr = 19; c.cp = 28; if (T) T.S = T.E; S.kit.col(R.Pal.R7.ember[3]);
      S.st.tick = function (dt) { if (tick) tick(dt); A.drift = 0; if (L.clip === 'slam') L.drift = 0; };      // where he stands he stands
      try { yield* fn(c, A, L, d, S); } finally { if (T) T.S = old; L.sink = false; L.tint = 0; S.st.each = null; S.st.tick = tick; }
    });
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---------------------------------------------------------------- the hammer by itself: x, y of the middle of its head, a the way from the butt to the head (0 ahead, PI / 2 up)
  var IRON = { on: false, x: 0, y: 0, a: 0, cv: [], old: null };
  function iron(i) {
    var P = R.Pal, Q = P.R7, N = 48, t = i * 2 * PI / N, c = Math.cos(t), s = Math.sin(t), cv = IRON.cv[i], g, X, Y, u, v, col, S = Q.steel, E = Q.ember, W = Q.wood, m = [], w = 184, h = w >> 1;
    if (cv) return cv;
    function at(u, v) {                                         // u along the shaft from the head, v across it; the hot face at -v
      if (Math.abs(u) < 6.6 && v > -11.4 && v < 10.6 && !(Math.abs(u) > 5 && (v < -10 || v > 9))) return v < -9.8 ? E[4] : v < -7.6 ? E[3] : v < -5.8 ? E[1] : v < -4.6 ? Q.night[0] : u > 4.8 ? S[3] : v > 5 && v < 6.4 || u < -4.4 ? S[0] : S[1];
      if (u > -9.4 && u < -6 && Math.abs(v) < 2.6) return S[2];
      if (u > -37 && u <= -9 && Math.abs(v) < 1.5) return v > 0.4 ? W[3] : W[2];
      if (u > -40 && u <= -37 && Math.abs(v) < 2.2) return S[1]; return 0;
    }
    cv = document.createElement('canvas'); cv.width = cv.height = w; g = cv.getContext('2d');
    for (Y = 0; Y < w; Y++) for (X = 0; X < w; X++) { u = (X + 0.5 - h) / 2; v = (h - Y - 0.5) / 2; col = at(u * c + v * s, -u * s + v * c); m[Y * w + X] = col; }
    for (Y = 1; Y < w - 1; Y++) for (X = 1; X < w - 1; X++) { col = m[Y * w + X] || (m[Y * w + X - 1] || m[Y * w + X + 1] || m[Y * w + X - w] || m[Y * w + X + w] ? Q.night[0] : 0); if (col) { g.fillStyle = P.hex[col]; g.fillRect(X, Y, 1, 1); } }
    return (IRON.cv[i] = cv);
  }
  function drawIron(g, ox, fy) { if (IRON.old) IRON.old(g, ox, fy); if (!IRON.on) return; var i = ((Math.round(IRON.a * 48 / (2 * PI)) % 48) + 48) % 48; g.imageSmoothingEnabled = false; g.drawImage(iron(i), Math.round((IRON.x - ox - 46) * 2) / 2, Math.round((fy + IRON.y - 46) * 2) / 2, 92, 92); }
  function letGo(S, x, y, a) { R.Art.smithBare7 = true; IRON.on = true; IRON.x = x; IRON.y = y; IRON.a = a; if (S.st.front !== drawIron) { IRON.old = S.st.front || null; S.st.front = drawIron; } }
  function takeUp(S) { R.Art.smithBare7 = false; IRON.on = false; if (S.st.front === drawIron) { S.st.front = IRON.old; IRON.old = null; } }

  // ---------------------------------------------------------------- shared words
  function headOf(A) { var h = R.Art.smithHead7(A); return { x: A.x + (A.flip ? -h[0] : h[0]), y: A.y - h[1] }; }
  // the floor under a hammer that has come down
  function quake(S, x, v) {
    var k = S.kit; k.ring(x, 0, 30 + 40 * v, 0.22, 0.4, 20, 4); k.puff(x - 12, -100 * v, true); k.puff(x + 12, 100 * v, true); k.scar(x - 16, 32, 1); k.hit.slabs(x, 1, v); k.hit.dust(x, 0, v);
    k.spark(x, -3, 8 + 12 * v, -PI / 2, 2.2, 260, 22, 20); k.shake(3 + 4 * v); k.kick(0, 4 + 4 * v); S.jolt(v); S.flare(v * 0.9); k.sfx('land', 0.5, 1); k.sfx('door_burst', 0.8, 0.5 * v);
  }
  function rest(S, A) { S.kit.play(A, 'idle'); S.kit.sfx('clank', 0.6, 0.4); }      // the hammer goes back on his shoulder: he breathes, he does not freeze
  function step(S, A, v) { var k = S.kit; k.puff(A.x + (A.flip ? -9 : 9), A.flip ? -40 : 40, true); k.shake(v || 1.2); k.sfx('step', 0.55, 0.9); }
  function mild(c) { if (!c.fatal) c.pow = Math.min(c.pow, 1.18); }                       // heavy, without the drawing of two shapes
  // a hit that is not yet the blow
  function tap(S, L, x, y, dir, big) { var k = S.kit; L.white = 30; L.hurt = 0.1; k.hold(big ? 0.07 : 0.045); k.kick(dir * (big ? 5 : 3), big ? 3 : 1); k.shake(big ? 3 : 1.6); k.spark(x, y, big ? 14 : 8, dir > 0 ? -0.4 : PI + 0.4, 1.5, 240, 23, 21); k.sfx('hit', big ? 0.7 : 0.9, big ? 0.9 : 0.7, undefined, 'p'); }
  // his blow, `lead` from now. The place does not go dark for it unless it is told to; from: how much of the wind-up is behind him already, 0..1
  function swing(S, A, name, lead, from) { S.kit.cut(A, name, lead); S.kit.hit.hush(0.01, 0.01); if (from) { A.t = A.pre * from; A.rate = A.pre * (1 - from) / (lead * 1000); } }
  // back on the floor, out of the air
  function crash(S, L, v) { var k = S.kit; L.sink = false; k.shake(2 + 3 * v); k.kick(0, 3 * v); k.puff(L.x - 7, -60, true); k.puff(L.x + 7, 60, true); k.hit.dust(L.x, 0, 0.5 + 0.6 * v); k.sfx('land', 0.85 - 0.25 * v); }
  // he goes through the air: dir, how far, how high, how long, what he lands in
  function fly(S, L, dir, dist, h, sec, land, clip, y1) { var k = S.kit; k.halt(L); L.flip = dir > 0; if (clip) k.play(L, clip); else k.play(L, 'launch', sec * 0.8); k.hop(L, L.x + dir * dist, h, sec, y1 || 0); L.trail = sec * 0.6; L.land = land || 'tumble'; if (L.y < -40) L.sink = true; }

  // ================================================================ S: his Strike beats your Feint
  // You step in, out and in again. He never looks at you: it comes down where you will be, and the floor throws you back up.
  add('S', 'overhead', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x, h; S.st.cam.zf = 1.35;
    swing(S, A, 'smithHeavy', 1.02); k.go(A, A.x + d * 8, 0.5, k.eIO);
    k.play(L, 'dash', 0.12); L.trail = 0.2; k.go(L, A.x + d * 60, 0.2, k.eOut); yield 0.22;
    k.play(L, 'flip'); k.hop(L, L.x + d * 34, 17, 0.36); L.land = 'land'; yield 0.38;
    x = A.x + d * 50; k.hit.hush(0.42, 0.5); k.play(L, 'dash', 0.1); yield 0.08; L.trail = 0.24; k.go(L, x + d * 10, 0.12, k.eIO); k.sfx('dash', 1, 0.6); yield 0.14; k.play(L, 'thrust', 0.3, 0, 2); k.go(L, x, 0.18, k.eIO); S.st.cam.zf = 1.2; yield 0.2;
    h = headOf(A); L.x = L.px = A.x + d * 50; k.blow(c, 'slam', 0, 0, d); k.halt(L); L.y = 0; L.airborne = false; L.land = ''; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1); quake(S, A.x + d * 50, 1); yield 0.06;
    S.st.cam.zf = 1; fly(S, L, d, 46, 62, 0.62, 'slam', 'flung'); k.spark(L.x, -4, 16, -PI / 2, 1.1, 330, 23, 20); k.burst('ember', L.x, -6, 10, -PI / 2, 1.4, 1.8); k.sfx('whoosh_f', 0.6, 0.7); yield 0.46; k.play(A, 'smithLift', 0.5, 1, 3); k.go(A, A.x - d * 6, 0.4, k.eIO); yield 0.17; crash(S, L, 0.7); yield 0.34; rest(S, A); yield 0.2;
  });

  // You run up the hammer to get at his face. He tears it out of the floor with you on it.
  add('S', 'catapult', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, h, on = true, u = 0; mild(c); S.st.cam.zf = 1.25;
    swing(S, A, 'smithHeavy', 0.62); k.go(A, L.x - d * 54, 0.6, k.eIO); k.play(L, 'feint', 0.44, 0, 3); yield 0.46;
    k.play(L, 'flip', 0.3); k.hop(L, L.x + d * 26, 16, 0.3); L.land = 'land'; yield 0.17;
    h = headOf(A); quake(S, A.x + d * 50, 0.55); k.hold(0.06); A.rate = A.haste = 0.05; yield 0.16;
    k.play(L, 'leap', 0.12); L.land = ''; L.trail = 0.2; k.sfx('leap'); k.hop(L, A.x + d * 48, 18, 0.2, -23); yield 0.2; k.play(L, 'dash', 0.1); k.sfx('step', 1.4); k.spark(L.x, -23, 5, -PI / 2, 2, 120, 23, 22); S.st.cam.zf = 1.45; yield 0.09;
    k.play(L, 'sprint'); k.go(L, A.x + d * 36, 0.12, k.eLin); k.lift(L, -28, 0.12, k.eLin); yield 0.1; k.cut(L, 'strike', 0.2); yield 0.1;
    swing(S, A, 'slash2', 0.15, 0.58); S.st.each = function () { if (!on) return; u = Math.min(1, u + 0.12); var q = headOf(A); L.x = L.px = L.x + (q.x - L.x) * u; L.y = L.y + (Math.min(-23, q.y + 12) - L.y) * u; }; k.halt(L); L.airborne = true; k.play(L, 'land', 0.2); k.sfx('whoosh_s', 0.5); yield 0.15;
    on = false; S.st.each = null; S.st.cam.zf = 1; L.x = L.px = headOf(A).x; k.blow(c, 'launch', 0, 0, -d); fly(S, L, -d, Math.abs(L.x - A.x) + 66, 74, 0.86, 'slam', 'flung'); L.airborne = true; S.flare(0.6); S.jolt(0.6); yield 0.42; A.flip = !A.flip; k.play(A, 'land', 0.34); step(S, A); yield 0.46; crash(S, L, 0.9); rest(S, A); yield 0.46;
  });

  // You slide under the swing and between his legs. The hammer has not stopped: it takes him round with it, and finds you there.
  add('S', 'comesround', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, h; mild(c); S.st.cam.zf = 1.3;
    k.play(A, 'tell_S', 0.26, 0, 2); k.go(A, A.x + d * 12, 0.3, k.eIO); k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, A.x + d * 46, 0.28, k.eIO); yield 0.24;
    swing(S, A, 'spin', 0.14); k.play(L, 'slide', 0.5); L.skid = 0.5; k.go(L, A.mx1 - d * 44, 0.4, k.eLin); yield 0.12; h = headOf(A); k.sfx('whoosh_s', 0.6); k.spark(L.x, -2, 6, -PI / 2, 2, 130, 22, 20); yield 0.14;
    k.play(A, 'tell_F', 0.16, 0, 2); yield 0.1; A.flip = !A.flip; swing(S, A, 'strike', 0.2); S.st.cam.zf = 1.15; k.face(L); k.cut(L, 'slash2', 0.24); k.go(L, A.x - d * 47, 0.18, k.eIO); k.go(A, A.x - d * 3, 0.2, k.eIO); k.sfx('whoosh_s', 0.45); yield 0.2;
    h = headOf(A); k.spark(h.x, h.y, 8, -PI / 2, 5, 220, 23, 21); k.blow(c, 'launch', 0, 0, -d); fly(S, L, -d, 42, 30, 0.44, 'tumble', 'flung'); step(S, A, 3); S.jolt(0.35); yield 0.26; k.go(A, A.x + d * 10, 0.3, k.eIO); rest(S, A); yield 0.19; k.puff(L.x, -d * 60, true); k.go(L, L.x - d * 10, 0.3); L.skid = 0.3; yield 0.4;
  });

  // You leap high to show him the wrong side. He swats you out of the air.
  add('S', 'swat', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, on = true, q, u = 0; mild(c); S.st.cam.zf = 1.15;
    k.play(L, 'land', 0.1); yield 0.08; k.play(L, 'leap', 0.12); k.sfx('leap'); k.puff(L.x, d * 60, true); L.trail = 0.4; k.hop(L, A.x + d * 32, 74, 0.66, -30); k.play(A, 'tell_S', 0.4, 0, 3); k.go(A, A.x - d * 6, 0.3, k.eIO); yield 0.24; k.play(L, 'spincut', 0.4); yield 0.2;
    swing(S, A, 'strike', 0.2, 0.3); k.sfx('whoosh_s', 0.5); yield 0.14; L.sink = true; k.halt(L);
    S.st.each = function () { if (!on) return; q = headOf(A); u = Math.min(1, u + 0.3); L.y += (Math.min(0, q.y + 16) - L.y) * u; L.x = L.px = L.x + (q.x + d * 5 - L.x) * u; }; k.play(L, 'launch', 0.2); L.flip = d > 0; tap(S, L, L.x - d * 4, L.y - 30, d); yield 0.06;
    on = false; k.blow(c, 'launch', 0, 0, d); k.halt(L); L.y = 0; L.sink = false; L.airborne = false; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1); crash(S, L, 0.9); k.scar(L.x - 12, 24, d); k.spark(L.x, -4, 14, -PI / 2, 2.2, 260, 22, 20); S.jolt(0.4); step(S, A, 3); yield 0.05;
    fly(S, L, d, 48, 20, 0.42, 'tumble', 'flung'); yield 0.3; rest(S, A); yield 0.13; k.puff(L.x, d * 60, true); k.go(L, L.x + d * 10, 0.26); L.skid = 0.26; yield 0.36;
  });

  // You give ground and give ground. He comes on with the hammer ploughing the floor behind him, and it comes out of the floor under you.
  add('S', 'plough', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, h, i; mild(c); S.st.cam.zf = 1.25;
    k.play(A, 'tell_S', 0.2, 0, 1); k.play(L, 'sway', 0.2, 0, 1); k.go(L, L.x - d * 6, 0.2, k.eIO); yield 0.2;
    k.play(A, 'dash', 0.18); k.go(A, A.x + d * 48, 0.52, k.eIO); k.play(L, 'flip', 0.4); k.hop(L, L.x + d * 26, 14, 0.4); L.land = 'land'; k.sfx('clash_s', 0.4, 0.7);
    for (i = 0; i < 9; i++) { h = headOf(A); k.spark(h.x, -2, 4, d > 0 ? PI + 0.5 : -0.5, 0.7, 170 + i * 12, 22, 20); k.scar(h.x - 5, 12, d); if (i % 4 === 1) step(S, A, 1.4); yield 0.055; }
    k.play(L, 'thrust', 0.3, 0, 2); swing(S, A, 'slash2', 0.17); k.go(A, L.x - d * 44, 0.17, k.eIO); k.sfx('whoosh_s', 0.55); yield 0.13; h = headOf(A); k.spark(h.x, -4, 14, -PI / 2, 1, 280, 23, 20); L.airborne = true; k.lift(L, -38, 0.04, k.eLin); k.play(L, 'launch', 0.1); yield 0.04; k.halt(L);
    S.st.cam.zf = 1; k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 40, 84, 0.74, 'slam', 'flung'); S.jolt(0.4); S.flare(0.35); yield 0.4; rest(S, A); yield 0.35; crash(S, L, 0.7); yield 0.42;
  });

  // ================================================================ G: his Guard beats your Strike
  // Your sword rings off the head of the hammer, twice. Then the door comes forward.
  add('G', 'door', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, i, x; mild(c); S.st.cam.zf = 1.35;
    k.play(A, 'tell_G', 0.22, 0, 2); k.cut(L, 'strike', 0.24); L.trail = 0.2; x = A.x + d * 72; k.go(L, x, 0.24, k.eIn); yield 0.24;
    k.tink(c, 10, 0.7, -26); A.hurt = 0.05; k.play(L, 'stagger', 0.14, 0, 0); k.go(L, x + d * 8, 0.12); yield 0.13; k.cut(L, 'slash2', 0.15); k.go(L, x, 0.15, k.eIn); yield 0.15; k.tink(c, 14, 1, -32); k.go(L, x + d * 5, 0.1); yield 0.08;
    k.play(A, 'guard', 0.14, 1, 2); k.go(A, L.x - d * 44, 0.12, k.eIn); yield 0.12; S.st.cam.zf = 1.15; k.sfx('clang', 0.5); k.blow(c, 'skid', 0, 0, d); k.play(L, 'skid'); L.flip = d > 0; L.skid = 0.6; k.go(L, L.x + d * 46, 0.42, k.eOut); k.go(A, A.x + d * 46, 0.42, k.eOut); step(S, A, 2);
    for (i = 0; i < 5; i++) { k.spark(L.x + d * 8, -1, 3, d > 0 ? -0.4 : PI + 0.4, 0.8, 150, 22, 20); k.puff(L.x + d * 8, d * 40, i & 1); yield 0.07; }
    fly(S, L, d, 34, 9, 0.24); k.play(A, 'clash', 0.3, 1, 3); step(S, A, 2); yield 0.26; k.go(L, L.x + d * 8, 0.2); L.skid = 0.2; rest(S, A); yield 0.34;
  });

  // You cut down on the hammer from above and hang there on your own blade. He kicks you off it.
  add('G', 'boot', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit; mild(c); S.st.cam.zf = 1.3;
    k.play(L, 'land', 0.08); yield 0.07; k.play(L, 'leap', 0.1); k.sfx('leap'); L.trail = 0.3; k.puff(L.x, d * 50, true); k.hop(L, A.x + d * 58, 36, 0.4, -26); k.play(A, 'tell_G', 0.3, 0, 2); yield 0.2; k.cut(L, 'aerial', 0.17); yield 0.2;
    k.halt(L); L.airborne = true; k.tink(c, 16, 1.1, -38); k.scar(A.x + d * 26, 18, d); k.puff(A.x, 0, true); k.play(L, 'aerial', 0.3, 3, 3); k.lift(L, -10, 0.34, k.eIn); k.go(A, A.x - d * 4, 0.12); S.st.cam.zf = 1.5; yield 0.16;
    swing(S, A, 'kick', 0.18); k.go(A, L.x - d * 45, 0.18, k.eIn); yield 0.18; S.st.cam.zf = 1; k.ring(L.x - d * 5, L.y - 18, 22, 1, 0.18, 22, 4); k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 62, 16, 0.4, 'tumble'); yield 0.2; k.play(A, 'land', 0.24); step(S, A, 2); yield 0.22; k.puff(L.x, d * 60, true); k.go(L, L.x + d * 12, 0.3); L.skid = 0.3; rest(S, A); yield 0.42;
  });

  // He takes the sword on his forearm and you by the throat, throws you up like a coin, and does not miss.
  add('G', 'tossed', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, i, h; S.st.cam.zf = 1.35; mild(c);
    k.cut(L, 'strike', 0.3); L.trail = 0.3; k.go(L, A.x + d * 45, 0.3, k.eIn); k.play(A, 'guard', 0.26, 0, 0); yield 0.2; swing(S, A, 'catch', 0.12); yield 0.1;
    k.tink(c, 14, 1, -34); S.st.top = 'r'; k.play(L, 'caught'); L.flip = d > 0; k.go(L, A.x + d * 43, 0.05); yield 0.1; S.st.cam.zf = 1.55; k.go(L, A.x + d * 38, 0.2, k.eIO); k.lift(L, -20, 0.2, k.eIO); k.sfx('clank', 0.6); yield 0.24;
    for (i = 0; i < 3; i++) { L.hurt = 0.06; k.go(L, L.x + (i & 1 ? 2 : -2), 0.08, k.eIO); k.sfx('step', 1.6, 0.3); yield 0.11; }
    k.play(A, 'hurl', 0.3, 0, 3); k.go(L, A.x + d * 26, 0.13, k.eIO); k.lift(L, -9, 0.13, k.eIO); yield 0.14; S.st.cam.zf = 1; k.sfx('whoosh_f', 0.6); k.play(L, 'flung'); L.trail = 0.6; k.hop(L, A.x + d * 52, 112, 1.06, -8); yield 0.16; k.play(A, 'tell_S', 0.56, 0, 3); k.go(A, A.x - d * 4, 0.5, k.eIO); yield 0.62; k.hit.hush(0.24, 0.45); swing(S, A, 'spin', 0.3, 0.1); k.hit.hush(0.24, 0.45); k.sfx('whoosh_s', 0.45); yield 0.17;
    h = headOf(A); k.halt(L); L.airborne = true; h.x = A.x + d * 50; h.y = -40; L.x = L.px = h.x + d * 6; L.y = -19; k.play(L, 'launch', 0.2); k.spark(h.x, h.y, 22, d > 0 ? -0.2 : PI + 0.2, 1.8, 340, 23, 20); k.ring(h.x, h.y, 34, 1, 0.22, 22, 4); k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 50, 6, 0.22, 'tumble', 'flung'); S.flare(0.8); S.jolt(0.9); step(S, A, 4); yield 0.21; rest(S, A); k.hit.dust(L.x, d, 1.1); k.shake(4); k.sfx('land', 0.6); fly(S, L, d, 24, 18, 0.34, 'tumble', 'flung'); yield 0.36; k.go(L, L.x + d * 6, 0.26); L.skid = 0.26; yield 0.42;
  });

  // He sets the hammer down on your blade and lets go of it. Now you are held by your own sword, and he has both hands free.
  add('G', 'pinned', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, h, x; mild(c); S.st.cam.zf = 1.35;
    try {
      k.play(A, 'guard', 0.24, 0, 1); k.cut(L, 'strike', 0.26); L.trail = 0.24; k.go(L, A.x + d * 74, 0.26, k.eIn); yield 0.26;
      k.tink(c, 12, 0.9, -28); k.play(L, 'low', 0.2); swing(S, A, 'strike', 0.2); k.go(L, A.x + d * 80, 0.16); yield 0.2;
      h = headOf(A); x = h.x; k.hold(0.06); k.ring(x, 0, 30, 0.22, 0.3, 20, 4); k.scar(x - 12, 24, d); k.puff(x - 8, -60, true); k.puff(x + 8, 60, true); k.shake(3); k.kick(0, 4); k.sfx('clang', 0.5); S.jolt(0.4); k.spark(x, -3, 12, -PI / 2, 2.4, 220, 23, 20); yield 0.16;
      letGo(S, x, -11, PI * (d > 0 ? 0.68 : 0.32) + PI); k.play(A, 'land', 0.2, 1, 2); k.sfx('clank', 0.6);
      k.go(L, L.x + d * 5, 0.07, k.eOut); yield 0.09; k.go(L, L.x - d * 5, 0.06); k.spark(x + d * 8, -4, 5, -PI / 2, 2, 130, 23, 9); k.sfx('clash_s', 1.3, 0.6); S.st.cam.zf = 1.5;
      k.go(A, x + d * -8, 0.2, k.eIO); step(S, A, 1.6); yield 0.14;
      swing(S, A, 'pommel', 0.14); yield 0.14; tap(S, L, L.x - d * 6, -28, d); k.play(L, 'hit', 0.2, 1, 2); k.go(L, L.x + d * 3, 0.08); yield 0.16;
      k.play(A, 'catch', 0.13, 0, 1); yield 0.13; tap(S, L, L.x - d * 6, -20, d); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x + d * 2, 0.08); yield 0.14;
      k.play(A, 'land', 0.1, 0, 0); yield 0.08; swing(S, A, 'slash2', 0.13); k.go(A, L.x - d * 30, 0.13, k.eIn); yield 0.13;
      S.st.cam.zf = 1; k.ring(L.x, -26, 30, 1, 0.2, 22, 4); k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 40, 92, 0.8, 'slam', 'flung'); S.flare(0.7); yield 0.26; A.flip = d > 0; k.play(A, 'smithRun'); k.go(A, x - d * 44, 0.44, k.eIO); step(S, A, 1); yield 0.4; A.flip = d < 0; k.play(A, 'land', 0.12, 1, 1); yield 0.1;
      k.play(A, 'strike', 0.02, 4, 4); takeUp(S); k.sfx('clank', 0.8); yield 0.04; k.play(A, 'smithLift', 0.5); yield 0.1; crash(S, L, 0.9); yield 0.24; rest(S, A); yield 0.16;
    } finally { takeUp(S); }
  });

  // ================================================================ F: his Feint beats your Guard
  // He hauls the hammer up, you lift your sword to meet it, and he comes in under both with his shoulder.
  add('F', 'shoulder', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit; mild(c); S.st.cam.zf = 1.25;
    k.play(A, 'tell_S', 0.44, 0, 3); k.sfx('whoosh_s', 0.7, 0.5); k.play(L, 'guard', 0.2, 0, 1); yield 0.24; k.play(L, 'deflect', 0.24, 0, 0); k.go(L, L.x + d * 5, 0.2); yield 0.2;
    k.play(A, 'dash', 0.14); k.go(A, A.x - d * 4, 0.1); yield 0.1; A.trail = 0.3; step(S, A, 2); k.go(A, L.mx1 - d * 27, Math.max(0.2, Math.abs(L.x - d * 27 - A.x) / 285), k.eLin); yield A.md;
    S.st.cam.zf = 1; k.ring(L.x - d * 4, -24, 30, 1, 0.2, 22, 4); k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 64, 26, 0.44, 'tumble', 'flung'); k.go(A, A.x + d * 26, 0.4, k.eOut); A.skid = 0.4; S.jolt(0.3); yield 0.2; step(S, A, 2); yield 0.25; k.puff(L.x, d * 60, true); k.go(L, L.x + d * 12, 0.3); L.skid = 0.3; rest(S, A); yield 0.42;
  });

  // High, he says, and you believe him. It comes along the floor and takes your feet.
  add('F', 'sweep', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, h; mild(c); S.st.cam.zf = 1.3;
    k.play(A, 'tell_S', 0.4, 0, 3); k.go(A, L.x - d * 58, 0.4, k.eIO); k.play(L, 'guard', 0.22, 0, 1); yield 0.26; k.play(L, 'deflect', 0.2, 0, 1); yield 0.18;
    k.play(A, 'slash2', 0.24, 0, 1); k.go(A, L.x - d * 47, 0.2, k.eIn); k.sfx('whoosh_s', 0.6); yield 0.17;
    h = headOf(A); k.spark(h.x, -4, 14, d > 0 ? -0.3 : PI + 0.3, 1, 260, 22, 20); k.blow(c, 'launch', 0, 0, d); k.play(L, 'flung'); fly(S, L, d, 14, 44, 0.6, 'slam', 'flung'); k.go(A, A.x - d * 12, 0.5, k.eIO); yield 0.3; rest(S, A); yield 0.31; crash(S, L, 0.6); yield 0.46;
  });

  // He throws the hammer into the dark above the fire. You look up. He does not.
  add('F', 'skyhammer', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, h, t = 0, T = 1.3, x0, y0, x1, y1, a0, up = true, sx = d;
    try {
      S.st.cam.zf = 1.15; k.play(A, 'land', 0.24, 0, 1); k.play(L, 'guard', 0.24, 0, 1); yield 0.24; swing(S, A, 'slash2', 0.16); k.sfx('whoosh_s', 0.5); yield 0.18;
      h = headOf(A); x0 = h.x; y0 = h.y; a0 = d > 0 ? 1.1 : PI - 1.1; letGo(S, x0, y0, a0); S.st.cam.zf = 1; k.sfx('whoosh_f', 0.45); k.burst('ember', x0, y0, 8, -PI / 2, 1, 2);
      S.st.each = function (dt) { if (!up) return; t += dt; var u = Math.min(1, t / T); IRON.x = x0 + (x1 - x0) * u; IRON.y = y0 + (y1 - y0) * u - 4 * 215 * u * (1 - u); IRON.a = a0 + sx * (4 * PI + (PI - 0.45) * 0) * u; };
      x1 = A.x - d * 2; y1 = -80; k.play(L, 'deflect', 0.2, 0, 0); k.go(L, L.x + d * 4, 0.3); yield 0.22;
      x1 = L.mx1 - d * 58; k.play(A, 'smithRun'); k.go(A, L.mx1 - d * 40, 0.4, k.eLin); yield 0.16; step(S, A, 1.4); yield 0.2; step(S, A, 1.4); yield 0.02; S.st.cam.zf = 1.2; swing(S, A, 'pommel', 0.13); yield 0.13; tap(S, L, L.x - d * 6, -24, d, true); k.play(L, 'stagger', 0.3, 1, 2); k.go(L, L.x + d * 9, 0.2); L.skid = 0.2; yield 0.2;
      S.st.cam.zf = 1; k.go(A, L.x - d * 50, 0.2, k.eIO); x1 = L.x - d * 62; k.play(A, 'smithHeavy', 0.3, 1, 3); k.hit.hush(0.6, 0.5); while (t < T) yield 0.016;
      up = false; takeUp(S); k.sfx('clang', 0.7); A.hurt = 0.05; k.shake(2); h = headOf(A); k.spark(h.x, h.y, 12, -PI / 2, 5, 200, 23, 21); yield 0.09; swing(S, A, 'smithHeavy', 0.3); A.t = A.pre * 0.6; A.rate = A.pre * 0.4 / 150; yield 0.15;
      L.x = L.px = A.x + d * 50; k.blow(c, 'slam', 0, 0, d); k.halt(L); L.y = 0; L.airborne = false; L.land = ''; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1); quake(S, A.x + d * 50, 0.9); yield 0.05; fly(S, L, d, 40, 22, 0.4, 'slam', 'launch'); yield 0.42; k.puff(L.x, d * 40, true); k.play(A, 'smithLift', 0.4, 1, 3); yield 0.36; rest(S, A); yield 0.2;
    } finally { takeUp(S); S.st.each = null; }
  });

  // It comes down, and stops a hand above your head. You breathe out.
  add('F', 'breath', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, h, i; mild(c); S.st.cam.zf = 1.25;
    swing(S, A, 'smithHeavy', 0.62); k.go(A, L.x - d * 48, 0.5, k.eIO); k.play(L, 'guard', 0.3, 0, 1); yield 0.3; k.play(L, 'deflect', 0.3, 0, 1); k.hit.hush(1.2, 0.5); yield 0.27;
    A.rate = 0.02; S.st.cam.zf = 1.5; k.sfx('silence', 1); h = headOf(A); k.puff(L.x - 8, -30, false); k.puff(L.x + 8, 30, false); yield 0.42;
    k.play(L, 'land', 0.24, 1, 2); yield 0.24; k.play(A, 'tell_F', 0.16, 0, 1); yield 0.12; swing(S, A, 'feint', 0.24); k.go(A, L.x - d * 44, 0.24, k.eIO); k.sfx('whoosh_s', 0.5); yield 0.24;
    S.st.cam.zf = 1; h = headOf(A); k.spark(h.x, h.y, 20, -PI / 2, 1.6, 320, 23, 20); k.blow(c, 'launch', 0, 0, d); fly(S, L, d, 44, 108, 0.9, 'slam', 'flung'); S.flare(0.8); S.jolt(0.7); yield 0.4; rest(S, A); yield 0.51; crash(S, L, 1); yield 0.5;
  });

  // ================================================================ the last blow of the fight. He stands, you lie there
  // S: you go for him over the anvil. He knocks you up out of the picture, sets his feet, and waits for what comes down. It is an anvil, and he is a smith.
  add('S', 'anvilfall', 'r', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, cam = S.st.cam, h, i, x = ANVIL, on = true, u = 0; cam.fast = 5; cam.hold = x; cam.zf = 1.2;
    k.play(A, 'tell_S', 0.3, 0, 1); k.go(A, x - d * 46, 0.44, k.eIO); k.play(L, 'dash', 0.1); k.go(L, x + d * 26, 0.24, k.eIO); yield 0.24;
    k.play(L, 'leap', 0.08); k.hop(L, x + d * 2, 12, 0.18, -TOP); k.sfx('leap'); yield 0.18; k.play(L, 'dash', 0.06); k.sfx('clang', 1.3, 0.5); k.spark(x, -TOP, 6, -PI / 2, 2, 130, 23, 22); yield 0.07;
    k.play(L, 'air', 0.1); k.hop(L, x - d * 2, 22, 0.4, -34); swing(S, A, 'slash2', 0.24, 0.3); k.sfx('whoosh_s', 0.5); yield 0.18;
    S.st.each = function () { if (!on) return; h = headOf(A); u = Math.min(1, u + 0.35); L.y += (h.y - 4 - L.y) * u; }; k.halt(L); L.airborne = true; yield 0.06;
    on = false; S.st.each = null; h = headOf(A); k.play(L, 'launch', 0.12); tap(S, L, h.x, h.y, d, true); k.ring(h.x, h.y, 40, 1, 0.24, 22, 4); S.flare(0.6); S.jolt(0.5); cam.zf = 1; k.play(L, 'flung'); L.sink = true; L.trail = 0.5; k.lift(L, -270, 0.42, k.eLin); yield 0.34;
    L.free = true; step(S, A, 1.6); k.go(A, x - d * 49, 0.5, k.eIO); k.play(A, 'smithHeavy', 0.86, 0, 3); k.hit.hush(1.1, 0.62); k.sfx('silence', 1, 0.8); for (i = 0; i < 4; i++) { k.burst('ember', x + rnd(-14, 14), -120 + i * 12, 2, PI / 2, 1, 0.8); yield 0.2; }
    L.x = L.px = x; L.flip = d > 0; k.play(L, 'undone', 0.3, 1, 2); L.y = -230; L.sink = false; k.lift(L, -TOP - 4, 0.2, k.eLin); k.sfx('whoosh_f', 0.5); yield 0.08; swing(S, A, 'strike', 0.12, 0.5); yield 0.12;
    L.free = false; h = headOf(A); k.blow(c, 'slam', 0, 0, d); k.halt(L); L.land = ''; L.airborne = false; L.y = -TOP; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1);
    k.sfx('clang', 0.45, 1); k.sfx('bell', 0.5, 0.8); quake(S, x, 1); k.ring(x, -TOP, 80, 0.5, 0.5, 22, 5); k.spark(x, -TOP - 2, 40, -PI / 2, 3, 420, 23, 20); k.burst('ember', x, -TOP, 18, -PI / 2, 3, 2.6); S.flare(1, 2.2); S.jolt(1); yield* k.slowmo(0.3, 0.7);
    k.play(L, 'slam', 0.6, 2, 4); yield 0.22; k.play(A, 'smithLift', 0.8); k.go(A, x - d * 62, 0.8, k.eIO); yield 0.8; cam.zf = 0.98; cam.fast = 2.5; k.play(A, 'taunt2', 0.5); k.burst('ash', x, -TOP - 4, 5, -PI / 2, 1, 0.8); step(S, A, 1); yield 0.9;
  });

  // G: he takes your last cut on his arm and gives you to the fire. The fire looks at you for a while, and gives you back.
  add('G', 'furnace', 'r', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, cam = S.st.cam, i, x = ANVIL, INK = R.Pal.R7.night[0]; cam.zf = 1.35;
    k.cut(L, 'strike', 0.3); L.trail = 0.3; k.go(L, A.x + d * 45, 0.3, k.eIn); k.play(A, 'guard', 0.26, 0, 0); yield 0.2; swing(S, A, 'catch', 0.12); yield 0.1;
    k.tink(c, 18, 1.1, -34); S.st.top = 'r'; k.play(L, 'caught'); L.flip = d > 0; k.go(L, A.x + d * 43, 0.05); yield 0.1; cam.zf = 1.5; k.go(L, A.x + d * 38, 0.24, k.eIO); k.lift(L, -20, 0.24, k.eIO); k.sfx('clank', 0.6); yield 0.3;
    for (i = 0; i < 2; i++) { L.hurt = 0.06; k.sfx('step', 1.6, 0.3); yield 0.13; }
    cam.hold = x; cam.fast = 4; cam.zf = 1; S.flare(0.35, 1.4);
    k.play(A, 'hurl', 0.62, 0, 1); k.go(A, x - d * 34, 0.5, k.eIO); k.go(L, x + d * 2, 0.24, k.eIO); k.lift(L, -TOP, 0.24, k.eIn); step(S, A, 1.6); yield 0.24; k.play(L, 'stagger', 0.3, 0, 2); k.sfx('clang', 0.8, 0.7); k.spark(x, -TOP, 7, -PI / 2, 2.4, 150, 23, 21); k.shake(2); yield 0.26;
    k.play(A, 'hurl', 0.2, 1, 3); yield 0.1; k.play(L, 'flung'); L.trail = 0.4; k.hop(L, x, 26, 0.44, -70); k.sfx('whoosh_f', 0.45); step(S, A, 3); yield 0.3; L.tint = INK; yield 0.14;
    L.airborne = true; k.blow(c, 'launch', 0, 0, d); k.halt(L); L.airborne = true; L.land = ''; L.y = -70; L.tint = INK; L.white = 0; k.play(L, 'flung'); L.haste = 0.3; S.flare(1, 2.6); S.jolt(1); k.shake(7); k.sfx('door_burst', 0.5, 1); k.burst('ember', x, -90, 26, -PI / 2, 4, 2.6); k.lift(L, -82, 0.9, k.eIO); yield* k.slowmo(0.4, 0.5);
    A.flip = d > 0; k.play(A, 'smithWalk'); k.go(A, x - d * 58, 1, k.eLin); step(S, A, 1); yield 0.4; for (i = 0; i < 3; i++) { k.shake(2 + i); S.flare(1, 1.6); k.burst('ember', x + rnd(-16, 16), -90, 6, -PI / 2, 2, 2); yield 0.16; }
    A.flip = d < 0; k.sfx('door_burst', 0.8, 1); S.jolt(1); k.shake(6); k.kick(0, 6); k.play(L, 'flung'); L.tint = R.Pal.R7.ember[2]; k.halt(L); k.lift(L, -81, 0.01); yield 0.02; k.hop(L, x + d * 20, 22, 0.52, 0); L.sink = true; L.land = 'slam'; for (i = 0; i < 6; i++) { k.burst('ember', L.x, L.y - 16, 3, -PI / 2, 2, 1); if (i === 2) L.tint = 0; yield 0.085; }
    yield 0.03; crash(S, L, 1.2); k.scar(L.x - 14, 28, d); k.ring(L.x, 0, 60, 0.22, 0.5, 20, 4); for (i = 0; i < 4; i++) { k.burst('ash', L.x + rnd(-12, 12), -6, 4, -PI / 2, 1, 0.9); if (i === 1) { k.play(A, 'taunt2', 0.5); step(S, A, 1); cam.zf = 0.98; cam.fast = 2.5; } yield 0.3; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
