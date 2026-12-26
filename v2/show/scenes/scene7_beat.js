// SHOW ME MY RIVAL - what happens when he has you (hunt7.js). Not a hit: about fifteen seconds of it, and each of them goes another way.
//   0 UP     thirty uppercuts, higher and higher, until the earth is a ball; then an arm across the throat, and once around the earth (Frank's own)
//   1 DOWN   through the floor, and through the six under it. Whoever falls out of the bottom of this world comes in again at the top
//   2 OUT    towards you, the one who holds the phone, until there is glass in the way
//   3 SKYLINE sideways, by his fist: through one tower, and the next, and all of them; up through every storey of the last; and down again, until it is seen from space
// st.beat(n, c): c = { m: the move he won with, hit(): the health goes, say(): why, short: true for the cut of about five seconds }. Movement only. It ends with you on the ground, and him where he threw from.
// Seen: after three seconds of one it counts (a tap before that does not), in G.meta.told.beat0..3, which goes with the next save. R.Beat7.seen(n) asks.
// To film: R.Hunt7.demo = { beat: 0..3, short: true | false }. As long as it is there every beating is that one, long unless short is true, and none is remembered. null: off.
// While st.wild is set the picture is drawn here, flat: a page, ink and one red. Bodies are the real ones, at any size (fig).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function box(g, c, x, y, w, h) { if (w > 179 && R.HuntSheets && R.HuntSheets.box(g, c, x, y, w, h)) return; g.fillStyle = hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function disc(g, c, x, y, r, h) { if (r > 12 && R.HuntSheets && R.HuntSheets.round(g, c, x, y, r)) return; var i, w, a = M.max(M.ceil(-r), M.floor(-y)), b = M.min(M.floor(r), M.ceil(h - y)); g.fillStyle = hex[c]; for (i = a; i <= b; i += 1) { w = M.sqrt(M.max(0, r * r - i * i)); g.fillRect(M.round(x - w), M.round(y + i), M.round(w * 2), 1); } }
  // a stroke of whole pixels, th wide
  function bar(g, c, x0, y0, x1, y1, th) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / M.max(1, th * 0.5)), i, u; if (n > 600) n = 600; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { u = i / M.max(1, n); g.fillRect(M.round((mix(x0, x1, u) - th / 2) * 2) / 2, M.round((mix(y0, y1, u) - th / 2) * 2) / 2, th, th); } }

  // the word of the one press, as the pin has it. rim: on any page
  function tap(g, y, t, rim) { var k = rim ? 2 : 1; if (rim) { box(g, INK, 30, y - 10, 120, 34); box(g, WHITE, 32, y - 8, 116, 30); } box(g, RED, 90 - 28 * k, y - 3 * k, 56 * k, 13 * k); R.Font.draw(g, t, 90, y, WHITE, { align: 'center', scale: k }); }

  var SH = null;                                 // the painted sheets of the Hunt (hunt_sheets.js), if the page has them
  function create(st) {
    SH = R.HuntSheets || null;
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, sfx = K.sfx, sh = 0, pops = [], bits = [], H = 330, d = 1, clock = 0;

    // ---------------------------------------------------------------- the means
    function* run(sec, fn) { var t = 0; while (t < sec) { if (fn) fn(t / sec, 1 / 60); tick(1 / 60); yield 1 / 60; t += 1 / 60; } if (fn) fn(1, 0); }
    function tick(dt) {
      var i, b; clock += dt; sh *= M.max(0, 1 - 7 * dt); if (sh < 0.4) sh = 0;
      for (i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > pops[i].life) pops.splice(i, 1);
      for (i = bits.length - 1; i >= 0; i--) { b = bits[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; if ((b.life -= dt) < 0) bits.splice(i, 1); }
    }
    function pop(x, y, r, c, ang) { pops.push({ x: x, y: y, r: r, c: c, ang: ang === undefined ? noise(clock * 60) * PI : ang, t: 0, life: 0.16 }); }
    function spill(x, y, n, c, dir, spd, g) { for (var i = 0, a, v; i < n && bits.length < 140; i++) { a = dir + (noise(clock * 91 + i) - 0.5) * 1.5; v = spd * (0.4 + noise(clock * 37 + i * 3) * 0.9); bits.push({ x: x, y: y, vx: M.cos(a) * v, vy: M.sin(a) * v, g: g === undefined ? 200 : g, c: c, s: 1 + (i % 3) * 0.5, life: 0.35 + noise(i + clock) * 0.4 }); } }
    function fx(g) {
      var i, k, b, u, r, a;
      for (i = 0; i < pops.length; i++) { b = pops[i]; u = b.t / b.life; r = b.r * (0.5 + 0.7 * u); if (SH) { spikes(g, b, u, r); continue; } for (k = 0; k < 8; k++) { a = b.ang + k * PI / 4; bar(g, k & 1 ? b.c : WHITE, b.x + M.cos(a) * r * u, b.y + M.sin(a) * r * u, b.x + M.cos(a) * r * (k & 1 ? 1 : 0.7), b.y + M.sin(a) * r * (k & 1 ? 1 : 0.7), M.max(0.5, b.r / 12 * (1 - u))); } }
      for (i = 0; i < bits.length; i++) { b = bits[i]; box(g, b.c, b.x, b.y, b.s, b.s); }
    }
    // eleven splinters of light, none like the other, and one or two of them in the colour of the blow; what they knock loose flies on
    function spikes(g, b, u, r) {
      var k, a, l, w, c, s; for (c = 0; c < 2; c++) for (k = 0; k < 11; k++) { a = b.ang + k * 0.571 + (noise(k + b.ang * 9) - 0.5) * 0.5; l = r * (0.45 + noise(k * 3 + b.ang * 5) * 0.9); w = M.max(1, b.r * (0.06 + 0.09 * noise(k + b.ang * 7)) * (1 - u * 0.8)) + (c ? 0 : 1.5); s = r * u * 0.8; plank(g, c ? k % 4 === 1 ? b.c : WHITE : INK, [b.x + M.cos(a) * (l + (c ? 0 : 3)), b.y + M.sin(a) * (l + (c ? 0 : 3)), b.x + M.cos(a) * s - M.sin(a) * w, b.y + M.sin(a) * s + M.cos(a) * w, b.x + M.cos(a) * s + M.sin(a) * w, b.y + M.sin(a) * s - M.cos(a) * w]); }
    }
    // a body at any size: feet at x, y. turn: in quarters of a circle or anything between. col: a flat shape
    function fig(g, a, x, y, z, col, turn, flip) {
      var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x * 2) / 2, M.round(y * 2) / 2); g.scale(z, z);
      if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); }
      R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); a.flip = f;
    }
    // ink outside that line: so it stands before light and before dark, and two bodies that touch stay two
    function halo(g, a, x, y, z, turn, flip) { for (var i = -1; i < 2; i += 2) fig(g, a, x + i * 2, y + i * 1.5, z, INK, turn, flip); }
    // the same with a line of the other colour round it, where it stands before something of its own
    function cut(g, a, x, y, z, col, line, turn, flip) { if (SH && line !== INK && col !== WHITE) halo(g, a, x, y, z, turn, flip); for (var i = 0; i < 4; i++) fig(g, a, x + (i === 0) - (i === 1), y + (i === 2) - (i === 3), z, line, turn, flip); fig(g, a, x, y, z, col, turn, flip); }
    function paint(fn) { if (R.HuntSheets) R.HuntSheets.shot(); st.wild = function (g, h) { H = h; g.save(); g.imageSmoothingEnabled = false; if (sh) g.translate(M.round((noise(clock * 71) - 0.5) * 2 * sh), M.round((noise(clock * 53 + 9) - 0.5) * 2 * sh)); fn(g, h); g.restore(); return true; }; }
    function big(g, t, x, y, c, s) { if (SH && R.Soot) { var q; t = String(t); s = (s || 3) * 7; for (q = 0; q < 4; q++) R.Soot.big(g, t, M.round(x) + (q & 1 ? 2 : -2), M.round(y) - 3 + (q > 1 ? 2 : -2), s, INK, { align: 'center', dry: 0 }); R.Soot.big(g, t, M.round(x), M.round(y) - 3, s, c, { align: 'center', dry: 0 }); return; } for (var i = 0; i < 4; i++) R.Font.draw(g, String(t), M.round(x) + (i === 0) * 2 - (i === 1) * 2, M.round(y) + (i === 2) * 2 - (i === 3) * 2, 1, { align: 'center', scale: s || 3 }); R.Font.draw(g, String(t), M.round(x), M.round(y), c, { align: 'center', scale: s || 3 }); }
    function gone() { st.wild = null; pops.length = bits.length = 0; sh = 0; }
    function sun(g, x, y, r, rim) { disc(g, rim, x, y, r + 2, H); disc(g, INK, x, y, r, H); }
    // THE HOLD-ON. c.brace = { window: seconds (0.6), asked(): true once for every new tap, done(ok): once, when the beating is over }. Each beating has one moment, before its biggest blow, at which
    // time stands for that window: one tap then and you have something in the way (true). A tap in the half second before it is spent. It writes brace.open (the window has opened) and brace.free (a tap may skip again)
    function* brace(c) {
      var B = c.B, b = c.brace, w = st.wild, E = R.Engine, t = 0, a, n, say; if (!B || B.past || st.skip) return false;
      if (b.wind > 0) {                      // 2.0 only (brace.wind seconds): a ring closes on the spot where TAP NOW will stand, with a rising sound. A tap while it closes is too soon
        var u = 0, k = -1, n0 = B.n, soon = false, good = false; b.winding = true;
        st.wild = function (g, h) { var r = w(g, h), y = M.round(h * 0.78), q = 34 + 62 * (1 - u), i, a2; box(g, INK, 30, y - 10, 120, 34); box(g, WHITE, 32, y - 8, 116, 30); R.Font.draw(g, soon ? 'TOO SOON' : 'GET READY', 90, y + 3, soon ? RED : INK, { align: 'center' });
          for (i = 0; i < 28; i++) { a2 = i * PI / 14; bar(g, soon ? INK : RED, 90 + M.cos(a2) * q * 1.9, y + 7 + M.sin(a2) * q * 0.62, 90 + M.cos(a2 + PI / 14) * q * 1.9, y + 7 + M.sin(a2 + PI / 14) * q * 0.62, 3); } return r; };
        while (t < b.wind && !st.skip) { a = E.time; yield 0; a = clamp(E.time - a, 0, 0.1); t += a; u = M.min(1, t / b.wind); tick(a * 0.05); if (M.floor(u * 8) !== k) { k = M.floor(u * 8); sfx('tick', 0.7 + k * 0.16, 0.5 + k * 0.05); } if (B.n > n0) { if (u > 0.9) good = true; else soon = true; n0 = B.n; } }
        b.winding = false; t = 0; n = B.n; say = soon ? 'TOO SOON' : 'TAP NOW'; if (good && !soon) n--;      // a tap in the last tenth of the closing counts
      } else { n = B.n; say = B.t - B.tap < 0.5 ? 'TOO SOON' : 'TAP NOW'; }
      b.open = true; sfx('hunt_silence', 1, 1);
      st.wild = function (g, h) { var r = w(g, h); tap(g, M.round(h * 0.78), say, 1); return r; };
      while (t < (b.window || 0.6) && !B.ok && !st.skip) { a = E.time; yield 0; a = clamp(E.time - a, 0, 0.1); t += a; tick(a * 0.05); B.ok = B.n > n && say === 'TAP NOW'; }
      st.wild = w; B.past = true; b.past = true; b.free = !!c.short; if (B.ok) K.pose(P, 'guard', 1); return B.ok;
    }
    // what a blow leaves that met something: a white ring, and no drawing of its own. page: x is on a page that may be turned round
    function* ring(x, y, page) {
      var w = st.wild, u = 0; if (page && d < 0) x = 180 - x; sh = 5; sfx('clash_g', 1.3, 1); sfx('clank', 0.8, 0.8);
      st.wild = function (g, h) { var r = w(g, h), q = 10 + 46 * K.eOut(u), k, i, a; for (k = 0; k < 2; k++) for (i = 0; i < 24; i++) { a = i * PI / 12; bar(g, k ? WHITE : INK, x + M.cos(a) * q, y + M.sin(a) * q, x + M.cos(a + PI / 12) * q, y + M.sin(a + PI / 12) * q, k ? 3 : 7); } return r; };
      yield* run(0.3, function (v) { u = v; }); st.wild = w;
    }

    // How it begins, whichever it is: his blow, slow enough to be seen. This is the exchange you lost
    var BLOW = { S: ['strike', 40, 'hit'], G: ['pommel', 37, 'stagger'], F: ['slash2', 42, 'stagger'] };
    function* begin(c) {
      var b = BLOW[c.m] || BLOW.S, x, q = c.short ? 0.5 : 1;
      K.reset(); st.wild = function (g, h) { H = h; return false; }; st.top = 'r'; K.col(19); K.face(P); K.face(V); cam.fast = 9; d = V.x < P.x ? 1 : -1;      // d: away from him
      x = clamp(P.x, 40, 140); if (M.abs(x - P.x) > 2) K.go(P, x, 0.14, K.eIO);
      K.play(P, 'guard', 0.12, 0, 1); K.play(V, 'dash', 0.1); K.go(V, x - d * b[1], 0.15, K.eIn); V.trail = 0.2; sfx('dash', 0.8, 1); yield 0.15;
      cam.hold = x - d * 16; cam.zf = 1.5; K.cut(V, b[0], 0.08); yield 0.08;
      c.hit(); K.play(P, b[2], 0.3, 0, 1); P.white = 30; P.hurt = 0.2; K.blood(P.x, -26, 14, d > 0 ? -0.4 : PI + 0.4); K.spark(P.x, -26, 10, d > 0 ? 0 : PI, 1.6, 220, 23, 19); K.shake(5); K.hold(0.2); yield 0.2 * q;
      if (c.say) c.say(); yield 0.24 * q;
    }
    // and how it ends: you come down where you began, on the other side of him, and it is quiet. from: where you come from, 'side' or 'top'
    function* back(from, q, near, ok) {
      var x = d > 0 ? 34 : 146, e = d > 0 ? 1 : -1, i; if (st.marks) { yield* home(from, q, ok); return; }      // from the right you come in at the left: it is a round world
      gone(); K.reset(); cam.hold = 90; cam.zf = 1; cam.fast = 30; cam.foc = 90; V.x = V.px = x + e * (near || 112); V.y = 0; V.hidden = false; K.play(V, 'stand'); V.flip = e > 0; P.hidden = false; st.top = 'p';
      if (ok) {                                // braced: on your feet, and the ground takes the rest of it
        P.x = P.px = x + e * 60; P.y = -44; P.flip = e < 0; K.pose(P, 'guard', 1); K.go(P, x + e * 34, 0.14, K.eLin); K.lift(P, 0, 0.14, K.eIn); sfx('whoosh_s', 0.8, 0.8); yield 0.14; P.y = 0; K.play(P, 'crouchland', 0.5); K.go(P, x, 0.45, K.eOut); P.skid = 0.45;
        if (K.hit.gash) K.hit.gash(P.x, -e, 40); K.shake(4); sfx('land', 0.8, 0.8); K.puff(P.x, 40 * e, true); yield q ? 0.45 : 0.65; K.play(P, 'idle', 0.15); cam.hold = null; cam.zf = 0; cam.fast = 6; return;
      }
      if (from === 'drop') { P.x = P.px = x; P.y = 0; P.flip = e < 0; K.pose(P, 'slam', 4); sfx('hunt_step', 1, 1, { near: 2 }); yield q ? 0.25 : 0.4; cam.hold = null; cam.zf = 0; cam.fast = 6; return; }      // nothing falls: he has put you down
      if (from === 'top') {
        P.x = P.px = x; P.y = -230; P.flip = e < 0; K.play(P, 'undone'); K.lift(P, 0, 0.2, K.eIn); P.trail = 0.3; sfx('whoosh_f', 0.5, 1); yield 0.2; P.y = 0; K.play(P, 'slam', 0.6, 1, 4);
        for (i = 0; i < 2; i++) if (K.hit.slabs) K.hit.slabs(P.x, i ? 1 : -1, 1.6);
      } else {
        P.x = P.px = x - e * 90; P.y = -34; P.flip = e < 0; K.play(P, 'flung'); K.go(P, x - e * 26, 0.12, K.eLin); K.lift(P, 0, 0.12, K.eIn); P.trail = 0.4; yield 0.12; P.y = 0; K.play(P, 'slam', 0.7, 1, 4); K.go(P, x, 0.5, K.eOut); P.skid = 0.5; if (K.hit.gash) K.hit.gash(P.x, e, 60);
      }
      K.shake(8); K.kick(e * 6, 10, 0); K.hold(0.12); sfx('land', 0.4, 1); K.blood(P.x, -8, 12, -PI / 2); K.puff(P.x, 40, true); K.puff(P.x, -40, true); if (K.hit.dust) K.hit.dust(P.x, 0, 1.4); yield q ? 0.35 : 0.75;
      cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
    // 2.0, the Hunt's own stages (st.marks = { p, r: where each of them stands, mid, land() }): you come down in the place you were taken from, and it bears what has just happened. Both end on their marks
    function* home(from, q, ok) {
      var m = st.marks, e = m.r > m.p ? 1 : -1, x = m.p, i; gone(); K.reset(); cam.hold = null; cam.zf = 1; cam.fast = 30; cam.foc = m.mid; m.done = true; m.land(); P.hidden = V.hidden = false; V.x = V.px = m.r; V.y = P.y = 0; K.play(V, 'stand'); V.flip = e > 0; P.flip = e < 0; st.top = 'p';
      if (ok) { P.x = P.px = x + e * 26; K.pose(P, 'crouchland', 1); K.go(P, x, 0.45, K.eOut); P.skid = 0.45; yield 0.6; }
      else if (from === 'drop') { P.x = P.px = x; K.pose(P, 'slam', 4); K.shake(3); sfx('hunt_step', 1, 1, { near: 2 }); yield q ? 0.3 : 0.55; }
      else {
        if (from === 'top') { P.x = P.px = x; P.y = -250; K.play(P, 'undone'); K.lift(P, 0, 0.2, K.eIn); V.y = -330; V.airborne = true; K.play(V, 'fall'); K.lift(V, 0, 0.42, K.eIn); }
        else { P.x = P.px = V.x + e * 80; P.y = -74; K.play(P, 'flung'); K.go(P, x + e * 22, 0.2, K.eLin); K.lift(P, 0, 0.2, K.eIn); }      // once round the earth: from behind him, over his head. He does not turn
        P.trail = 0.4; sfx('whoosh_f', 0.5, 1); yield 0.2; P.y = 0; K.play(P, 'slam', 0.6, 1, 4); if (from !== 'top') { K.go(P, x, 0.45, K.eOut); P.skid = 0.45; if (K.hit.gash) K.hit.gash(P.x, -e, 40); } else for (i = 0; i < 2; i++) if (K.hit.slabs) K.hit.slabs(P.x, i ? 1 : -1, 1.6);
        K.shake(8); K.kick(-e * 6, 10, 0); K.hold(0.12); sfx('land', 0.4, 1); K.blood(P.x, -8, 12, -PI / 2); K.puff(P.x, 40, true); K.puff(P.x, -40, true); if (K.hit.dust) K.hit.dust(P.x, 0, 1.4);
        if (from === 'top') { yield 0.24; V.airborne = false; V.y = 0; K.play(V, 'land', 0.4); K.shake(6); sfx('land', 0.5, 1); K.puff(V.x, 60, true); K.puff(V.x, -60, true); yield 0.3; K.play(V, 'stand', 0.2); }
        yield q ? 0.3 : 0.6;
      }
      cam.zf = 0; cam.fast = 6;
    }
    function* rises(dead, q) { if (dead) { yield q ? 0.4 : 0.7; return; } K.play(P, 'getup7', q ? 0.6 : 1.3); sfx('hunt_breath', 1, 1, { left: 0.1 }); yield q ? 0.55 : 1.2; K.play(P, 'idle'); P.y = 0; }

    // ================================================================ 0: UP
    // The world, in its own units: the ground is the edge of a ball of RW. eye: where the camera is, z: how much of it a unit is on the screen
    var RW = 3000, TOWN = [], CLOUD = [], i0; for (i0 = 0; i0 < 26; i0++) TOWN.push([(i0 - 13) * 46 + noise(i0) * 30, 14 + noise(i0 + 40) * 24, 20 + noise(i0 + 80) * noise(i0 + 81) * 190]); for (i0 = 0; i0 < 34; i0++) CLOUD.push([(noise(i0 + 7) - 0.5) * 1500, 190 + i0 * i0 * 2.6, 60 + noise(i0 + 19) * 260]);
    function world(g, W) {
      var i, q, x, y, w, k, X = function (x) { return 90 + (x - W.x) * W.z; }, Y = function (y) { return W.cy - (y - W.y) * W.z; }, sp = clamp((W.y - 1300) / 2400, 0, 1), edge = sp * (H + 60) - 30;
      if (SH) { W.s = (W.s || 0) + M.max(0, W.y - (W.py === undefined ? W.y : W.py)) * W.z; W.py = W.y; if (edge < H + 20) SH.page(g, 'high'); if (sp < 0.9) SH.tile(g, 'smoke', 40 + W.x * 0.1, -W.s * 0.45); }
      else box(g, WHITE, 0, 0, 180, H);
      if (sp > 0 && SH) { g.save(); g.beginPath(); for (i = -3; i < 60; i++) { y = edge + (noise(i + 5) - 0.5) * 30 + (noise((i >> 2) + 50) - 0.5) * 40; if (y > 0) g.rect(i * 3 + 0, -20, 3, y + 20); } g.clip(); SH.page(g, 'space'); g.restore(); }
      else if (sp > 0) for (i = 0; i < 36; i++) { y = edge + (noise(i + 5) - 0.5) * 46 * (1 - sp * 0.4); if (y > 0) box(g, INK, i * 5, 0, 5, y); }      // the sky ends in a ragged edge, and above it there is nothing
      if (sp > 0.3 && !SH) for (i = 0; i < 46; i++) { y = noise(i + 200) * H; if (y < edge - 30) box(g, i % 9 ? G2 : WHITE, noise(i + 100) * 180, y, i % 7 ? 0.5 : 1, i % 7 ? 0.5 : 1); }
      if (SH) { SH.sun(g, 34 - W.x * 0.02, H * 0.26 + W.y * 0.008, 40 - sp * 14, 'red'); if (sp < 1) SH.tile(g, 'rain', W.x * 0.3, -W.s * 1.7); }
      else sun(g, 90 - W.x * 0.02, H * 0.34 + W.y * 0.012, 58 - sp * 14, sp > 0.45 ? RED : INK);
      if (!SH) for (i = 0; i < CLOUD.length; i++) { q = CLOUD[i]; y = Y(q[1]); if (y < -6 || y > H + 6) continue; x = X(q[0]); w = q[2] * W.z; k = M.max(0.5, 5 * M.min(1, W.z * 1.6)); box(g, i % 3 ? G3 : INK, x - w / 2, y, w, k); box(g, i % 3 ? G3 : INK, x - w * 0.3, y - k, w * 0.5, k); box(g, WHITE, x - w * 0.36, y + k, w * 0.8, M.max(0.5, k * 0.4)); }
      y = Y(0);
      if (y < H + 200 * W.z) {
        if (SH) { if (W.z > 0.35) SH.strip(g, 'far', 60 + W.x * 0.3, y + 2 - M.max(0, 40 * (1 - W.z))); if (y < H) { SH.strip(g, 'ground', 40, y); } }
        else if (y < H) { disc(g, INK, X(0), y + RW * W.z, RW * W.z + 1, H); disc(g, sp > 0.45 ? PAPER : WHITE, X(0), y + RW * W.z, RW * W.z - 0.5, H); }
        for (i = 0; i < TOWN.length; i++) { q = TOWN[i]; x = X(q[0]); w = q[1] * W.z; if (x > 190 || x < -30) continue; box(g, i % 3 || SH ? INK : G2, x, y - q[2] * W.z, w, q[2] * W.z + 1); if (SH) { box(g, G3, x, y - q[2] * W.z, M.max(0.5, 1.5 * W.z), q[2] * W.z); for (k = 9; k < q[2] - 4 && W.z > 0.25; k += 11) for (var v = 4; v < q[1] - 4; v += 7) if (noise(i * 13 + k + v) > 0.45) box(g, noise(i + k * v) > 0.93 ? RED : PAPER, x + v * W.z, y - k * W.z, 3 * W.z, 5 * W.z); } else if (W.z > 0.4) { box(g, WHITE, x + w * 0.3, y - q[2] * W.z + 6, 2, 5); box(g, WHITE, x + w * 0.6, y - q[2] * W.z + 18, 2, 5); } }
        if (y < H && !SH) for (i = 0; i < 60; i++) { w = noise(i + 300) * RW * 0.9; k = noise(i + 330) * PI; x = X(0) + M.cos(k) * w * W.z; q = y + RW * W.z + (noise(i + 360) - 0.7) * w * W.z; if (q > y + 3 && M.hypot(x - X(0), q - y - RW * W.z) < RW * W.z - 4) box(g, G3, x, q, 2 + 40 * W.z, 0.5); }
      }
    }
    function sp2(W) { return clamp((W.y - 2700) / 3200, 0, 1); }      // the earth comes back into the picture, round
    var FALLS = ['launch', 'undone', 'bentback', 'flung', 'tumble'];
    function* up(c) {
      var W = { x: P.x, y: 40, z: 1, cy: 0, bz: 1 }, n = 0, y = 0, x = P.x, side = -d, vy = 0, gap, was = null, q = c.short, px, py, sweep = 0, i;
      // the first three belong to the ground: he sets his foot between yours
      for (i = 0; i < (q ? 1 : 3); i++) {
        V.flip = d < 0; K.go(V, P.x - d * 24, 0.07); K.cut(V, 'uppercut', i ? 0.13 : 0.2); if (!i) { sfx('draw', 0.5, 1); if (K.hit.hush) K.hit.hush(0.2, 0.8); } yield i ? 0.13 : 0.2;
        n++; K.play(P, FALLS[i], 0.4); P.white = 20; K.lift(P, -[16, 34, 60][i], 0.16, K.eOut); if (i) K.lift(V, -[0, 14, 36][i], 0.14, K.eOut); K.hold([0.16, 0.12, 0.14][i]); K.shake(4 + i); K.kick(0, -8, 0); K.punch(0.16); sfx('hit', 1 - i * 0.1, 1); K.blood(P.x, -44 - i * 16, 10, -PI / 2); K.ring(P.x - d * 6, -42 - i * 18, 30 + i * 12, 1, 0.24, 23, 4); K.line(P.x - d * 12, 0, P.x + d * 4, -120, 4, 0.2, 23); yield 0.14;
      }
      // from here on there is no ground
      W.cy = H * 0.6; y = 60; W.y = y + 24; W.bz = 1; W.x = x; vy = 150; W.d = 0; W.num = 0;
      paint(function (g) {
        W.cy = H * 0.6; world(g, W); px = 90 + (x - W.x) * W.z; py = W.cy - (y - W.y) * W.z;
        var dark = W.y > 2600, ink = SH || W.bz > 0.6 ? null : dark ? WHITE : INK, vx = px - side * (SH ? 29 : 23) * W.bz, vyy = py + (SH ? 30 : 24) * W.bz;
        if (sweep > 0) bar(g, RED, 90 + (W.lx - W.x) * W.z, M.min(H, W.cy - (W.ly - W.y) * W.z), px, py - 20 * W.bz, M.max(0.5, 3 * W.bz * sweep));
        if (was) fig(g, V, was[0], was[1], W.bz, dark ? G2 : G3, 0, was[2]);
        if (SH) { if (sp2(W) > 0) SH.strip(g, 'limb', 20, mix(H + 4, H * 0.76, sp2(W))); if (W.num) SH.spark(g, px, py - 24 * W.bz, 40 + 50 * W.bz, n); fx(g); cut(g, V, vx, vyy, W.bz, W.num ? INK : null, dark ? PAPER : WHITE, 0, side < 0); cut(g, P, px, py, W.bz, null, dark ? PAPER : WHITE, W.turn || 0, side > 0); }
        else { fig(g, V, vx, vyy, W.bz, ink, 0, side < 0); fig(g, P, px, py, W.bz, ink === null ? null : ink, W.turn || 0, side > 0); fx(g); }
        big(g, n, 90 + W.num, 34, W.num ? 23 : RED, n > 9 ? 6 : 5);
      });
      while (n < 30) {
        gap = q ? 0.075 : n < 8 ? 0.3 - n * 0.012 : M.max(0.085, 0.24 - n * 0.0062); W.lx = x; W.ly = y;
        K.cut(V, 'uppercut', M.min(0.07, gap * 0.5)); var x0 = x, y0 = y, z0 = W.z, rise = 26 * M.pow(1.128, n), z1 = M.max(0.03, M.pow(0.885, M.max(0, n - 4)));
        if (q) sweep = W.num = 0; else yield* run(M.min(0.07, gap * 0.5), function () { sweep = 0; W.num = 0; });
        n++; side = -side; W.turn = (noise(n) - 0.5) * 1.6; K.play(P, FALLS[n % 5], 0.3); P.white = SH ? 0 : 8; was = [px - side * 23 * W.bz, py + 24 * W.bz, side < 0]; W.num = 1;
        sh = 5 + n * 0.2; pop(px, py - 26 * W.bz, SH ? 26 : 26 + 26 * W.bz, n > 20 || SH ? RED : INK); spill(px, py - 26 * W.bz, 7, RED, -PI / 2, 130, 300); sfx('hit', 0.75 + n * 0.022, 1); if (n % 5 === 0) sfx('land', 0.6 + n * 0.01, 0.9);
        if (n % 10 === 0) { K.hold(q ? 0.05 : 0.14); sh = 9; }
        yield* run(gap * 0.6, function (u, dt) { var e = K.eOut(u); sweep = 1 - u; y = y0 + rise * e; x = x0 + side * 9 * e / M.max(0.2, W.bz); W.z = z0 * M.pow(z1 / z0, e); W.bz = SH ? 1.2 - 0.5 * sp2(W) : M.max(0.2, M.pow(W.z, 0.55)); W.y += (y + 24 / M.max(0.1, W.z) - W.y) * M.min(1, dt * 14); W.x += (x - W.x) * M.min(1, dt * 12); if (u > 0.3) was = null; });
      }
      // Nothing. You are as high as anybody has ever been
      sfx('hunt_silence', 1, 1); was = null; sweep = 0; K.play(P, 'float');
      yield* run(q ? 0.12 : 0.5, function (u) { W.num = 0; y += 6 * (1 - u); W.turn = 0.4 + u * 0.5; });
      var X = 220, px2 = 62, arm = false, flash = 0;
      K.play(P, 'float'); K.play(V, 'stand');
      paint(function (g) {                     // close: he is up here already
        if (SH) { if (flash) SH.burst(g, d > 0 ? px2 + 14 : 166 - px2, H * 0.56 - 44, 0, 1); else { SH.page(g, 'space'); SH.sun(g, d > 0 ? 34 : 146, H * 0.2, 26, 'red'); SH.orb(g, 'moon', d > 0 ? 112 : 68, H * 0.42, 66); SH.strip(g, 'limb', 0, H * 0.6); if (arm) SH.tile(g, 'streak', clock * 1400 * d, 30); } } else box(g, flash ? WHITE : INK, 0, 0, 180, H); if (!flash && !SH) for (var i = 0; i < 40; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, 0.5, 0.5);
        if (!flash && !SH) { sun(g, d > 0 ? 40 : 140, H * 0.3, 40, RED); disc(g, PAPER, 90, H + 560, 640, H); }
        var y = H * 0.56, z = 1.5; cut(g, V, d > 0 ? X : 180 - X, y, z, flash ? INK : null, flash && !SH ? INK : flash ? RED : PAPER, 0, d > 0); cut(g, P, d > 0 ? px2 : 180 - px2, y - 8 * (arm ? 1 : 0), z, flash ? RED : null, flash ? (SH ? INK : RED) : PAPER, arm ? 0 : -0.9 * d - clock * 0.12 * d, d < 0); fx(g);
        if (arm) bar(g, flash ? INK : WHITE, d > 0 ? 180 : 0, y - 42, d > 0 ? X - 20 : 200 - X, y - 42, 5);
      });
      d = -d; K.cut(V, 'lariat', q ? 0.22 : 0.9); X = 146; yield* run(q ? 0.12 : 0.75, function (u) { X = 152 - u * 6; });      // his arm is already out
      sfx('dash', 0.5, 1); yield* run(0.1, function (u) { X = mix(146, px2 + 40, K.eIn(u)); });
      if (yield* brace(c)) { arm = true; K.pose(V, 'lariat', 1); yield* ring(d > 0 ? px2 + 10 : 170 - px2, H * 0.56 - 44); yield* earth(1); yield* back('side', q, 0, 1); return; }
      arm = true; flash = 1; K.pose(V, 'lariat', 1); K.pose(P, 'bentback', 2); sh = 14; sfx('final_blow', 0.6, 1, { to: 'p' }); sfx('land', 0.35, 1); pop(d > 0 ? px2 + 10 : 170 - px2, H * 0.56 - 44, SH ? 44 : 90, RED); if (st.ts) K.ts(1); K.hold(q ? 0.2 : 0.34); yield* run(0.12); flash = 0; yield* run(0.16, function (u) { X = px2 + 40 - 14 * u; });
      yield* earth(q); yield* back('side', q);
    }
    // Once around it. First from far away, then from as near as you are, then from far away again
    var ROOMS = [[30, 90, 0], [16, 130, 1], [44, 60, 2], [60, 50, 3], [34, 84, 4], [22, 110, 5]];
    function* earth(short) {
      var a = -PI / 2, path = [], marks = [], R0 = 60, cx = 90, cy = 0, s = d > 0 ? -1 : 1, q = 0, i, off = 0, hits = [], tilt = 0, near = false, next = 0;
      function globe(g) {
        var i, p, r; cy = H * 0.52; if (SH) { SH.page(g, 'space'); SH.sun(g, 150, H * 0.16, 22, 'red'); SH.orb(g, 'earth', cx, cy, R0); } else { box(g, INK, 0, 0, 180, H); for (i = 0; i < 60; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, i % 11 ? 0.5 : 1, i % 11 ? 0.5 : 1); sun(g, 150, H * 0.16, 22, RED); disc(g, PAPER, cx, cy, R0, H); } if (!SH) for (i = 0; i < 9; i++) box(g, G3, cx - 40 + noise(i) * 60, cy - 44 + i * 10, 8 + noise(i + 5) * 24, 1);
        for (i = 0; i < 6; i++) { p = i * PI / 3 + 0.4; bar(g, PAPER, cx + M.cos(p) * R0, cy + M.sin(p) * R0, cx + M.cos(p) * (R0 + 6), cy + M.sin(p) * (R0 + 6), 2); }
        for (i = 0; i < marks.length; i++) { p = marks[i]; r = M.min(11, p[1] * 40); bar(g, RED, cx + M.cos(p[0]) * (R0 - 2), cy + M.sin(p[0]) * (R0 - 2), cx + M.cos(p[0]) * (R0 + r), cy + M.sin(p[0]) * (R0 + r), 3); }
        for (i = 1; i < path.length; i++) bar(g, i > path.length - 5 ? WHITE : RED, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], i > path.length - 6 ? 3 : 1.5); fx(g);
      }
      function orbit(da, sec) { return run(sec, function (u, dt) { if (!dt) return; a += s * da * dt / sec; var b = M.abs(M.sin(a * 2.5)), r = R0 + 2 + b * 9; if (b < 0.12 && clock - q > 0.08) { q = clock; marks.push([a, 0]); sh = 5; sfx('land', 0.9, 0.7); spill(cx + M.cos(a) * R0, cy + M.sin(a) * R0, 6, PAPER, a, 60, 0); } for (var i = 0; i < marks.length; i++) marks[i][1] += dt; path.push([cx + M.cos(a) * r, cy + M.sin(a) * r]); if (path.length > 60) path.shift(); }); }
      paint(globe); sfx('whoosh_f', 0.4, 1); if (short) { yield* orbit(PI * 2.1, 0.7); return; } yield* orbit(PI * 1.1, 0.95);
      // near: the ground is a grindstone, and what you left standing in six rooms is in the way
      K.play(P, 'flung'); for (i = 0; i < 6; i++) hits.push({ x: 200 + i * 175, q: ROOMS[i], b: 0 });
      paint(function (g) {
        var gy = M.round(H * 0.6), i, k, o, x, w; if (SH) { SH.page(g, 'noon'); SH.tile(g, 'smoke', -s * off * 0.12, 30); SH.sun(g, s > 0 ? 136 : 44, H * 0.24, 34, 'red'); SH.strip(g, 'far', -s * off * 0.3, gy + 6); SH.strip(g, 'ruin', -s * off * 0.7, gy + 3); SH.tile(g, 'streak', -s * off * 2.2, 0); } else { box(g, WHITE, 0, 0, 180, H); sun(g, 90, H * 0.3, 52, INK); }
        if (!SH) for (i = 0; i < 26; i++) { x = ((noise(i) * 400 - off * (1.2 + noise(i + 3))) % 400 + 400) % 400 - 100; box(g, i % 4 ? G3 : INK, s < 0 ? 180 - x - 70 : x, noise(i + 50) * H, 50 + noise(i + 8) * 60, i % 4 ? 1 : 2); }
        if (SH) SH.strip(g, 'ground', -s * off * 2, gy); else { box(g, INK, 0, gy, 180, 3); box(g, PAPER, 0, gy + 3, 180, H - gy); } if (!SH) for (i = 0; i < 12; i++) { x = ((noise(i + 60) * 300 - off * 2) % 300 + 300) % 300 - 60; box(g, G2, s < 0 ? 180 - x - 50 : x, gy + 10 + i * i * 1.2, 50, 1 + i / 5); }
        for (i = 0; i < 6; i++) { o = hits[i]; x = o.x - off; if (x > 230 || x < -120) continue; w = o.q[0]; if (s < 0) x = 180 - x - w; if (!o.b) house(g, o.q, x, gy); else for (k = 0; k < 14; k++) (SH ? function (g, c, x, y, w) { SH.chunk(g, w - 4, x, y, k % 5 === 4); } : box)(g, k % 4 ? INK : G2, x + (noise(k + i * 9) * w) + (noise(k) - 0.7) * o.b * 160 * (s < 0 ? -1 : 1) * -1, gy - noise(k + 30) * o.q[1] - o.b * 60 * noise(k + 4) + o.b * o.b * 190, 4 + noise(k + 2) * 14, 4 + noise(k + 6) * 16); }
        bar(g, RED, s > 0 ? 0 : 180, gy - 32, 90, gy - 26, 5); bar(g, WHITE, s > 0 ? 20 : 160, gy - 28, 90, gy - 24, 2); cut(g, P, 90, gy - 6 - M.abs(M.sin(off * 0.018)) * 22, SH ? 1.6 : 1.25, null, WHITE, off * 0.02 * s, s < 0); fx(g);
        big(g, 6 - next, 90, 34, next < 6 ? SH ? WHITE : INK : RED, 5);
      });
      sfx('whoosh_s', 0.5, 1);
      yield* run(1.75, function (u, dt) { off += dt * 640; for (var i = 0; i < 6; i++) { if (hits[i].b) hits[i].b += dt; else if (hits[i].x - off < 100) { hits[i].b = dt || 0.01; next++; sh = 9; sfx(['glass_storm', 'clank', 'land', 'land', 'glass_storm', 'bell'][i], 0.7, 1); sfx('hit', 0.7 + i * 0.06, 1); K.hold(0.05); pop(90, H * 0.6 - 24, 60, RED); spill(90, H * 0.6 - 30, 14, INK, s > 0 ? 0 : PI, 260, 300); } } });
      paint(globe); sfx('whoosh_f', 0.7, 1); yield* orbit(PI * 1.3, 0.8);
    }
    // what stood in six rooms, as a child would cut it out of black paper: a nave, a tower, a kiln, a tent, a stage, a bare tree
    function house(g, q, x, y) {
      var w = q[0], h = q[1], k = q[2], i; if (k === 5) { bar(g, INK, x + w / 2, y, x + w / 2, y - h, 4); for (i = 0; i < 6; i++) bar(g, INK, x + w / 2, y - 30 - i * 12, x + w / 2 + (i & 1 ? 1 : -1) * (20 - i * 2), y - 46 - i * 12, 2); return; }
      if (k === 3) { for (i = 0; i < h; i += 2) box(g, i % 12 < 6 ? INK : G2, x + (h - i > w / 2 ? 0 : 0) + i * w / 2 / h, y - i - 2, w - i * w / h, 2); return; }
      box(g, INK, x, y - h, w, h); if (k === 0) { for (i = 0; i < w / 2; i += 2) box(g, INK, x + i, y - h - i * 1.4, w - i * 2, 3); disc(g, WHITE, x + w / 2, y - h + 14, 6, H); } if (k === 1) { box(g, INK, x - 3, y - h, w + 6, 5); disc(g, WHITE, x + w / 2, y - h + 18, 5, H); } if (k === 2) { box(g, RED, x + 14, y - 18, 16, 18); box(g, INK, x + 8, y - h - 30, 8, 30); } if (k === 4) { box(g, DARK, x + 4, y - h + 8, 10, h - 8); box(g, DARK, x + w - 14, y - h + 8, 10, h - 8); }
    }

    // ================================================================ 1: DOWN
    var FLOORS = [[Q.stone[1], Q.stone[4], Q.bone[2]], [Q.night[2], Q.night[4], Q.steel[4]], [Q.ember[1], Q.ember[2], Q.ember[4]], [Q.violet[1], Q.violet[3], Q.violet[4]], [Q.wood[1], Q.wood[3], Q.gold[4]], [Q.cloth[1], Q.cloth[3], Q.cloth[5]]], DEEP = 210;
    function* down(c) {
      var eye = 0, y = 0, fl = 0, turn = 0, broke = [], slam = 0, i, n = 0, fall = 0, vy = -60, light = 0, z = 1.5, s = c.short;
      K.play(V, 'catch', 0.3); K.go(V, P.x - d * 41, 0.08); yield 0.1; K.play(P, 'caught'); K.go(V, P.x - d * 30, 0.14); K.lift(P, -17, 0.14); sfx('clash_g', 0.5, 1); K.hold(0.1); if (K.hit.hush) K.hit.hush(s ? 0.1 : 0.5, 0.9); yield s ? 0.16 : 0.55;
      for (i = s ? 4 : 0; i < 5; i++) {                // left, right, left: as one beats a carpet
        K.play(V, 'hurl', 0.24); K.play(P, 'flung'); K.lift(P, -70, 0.1, K.eOut); K.go(P, V.x, 0.1); yield 0.1; K.go(P, V.x + d * (i & 1 ? -1 : 1) * 46, 0.09, K.eIn); K.lift(P, 0, 0.09, K.eIn); P.trail = 0.2; yield 0.09; P.y = 0; K.play(P, 'slam', 0.3, 1, 3); K.shake(6 + i); K.kick(0, 9, 0); K.hold(0.07); sfx('land', 0.8 - i * 0.08, 1); sfx('hit', 0.8, 0.8); if (K.hit.slabs) { K.hit.slabs(P.x, 1, 1 + i * 0.3); K.hit.slabs(P.x, -1, 1 + i * 0.3); } V.flip = P.x < V.x; yield i === 3 ? 0.3 : 0.13 - i * 0.015;
      }
      K.play(V, 'leap', 0.2, 1, 2); K.lift(V, -150, 0.24, K.eOut); K.go(V, P.x, 0.24); sfx('whoosh_f', 0.6, 1); yield s ? 0.22 : 0.42; K.play(V, 'aerial', 0.1, 2, 3); K.lift(V, -10, 0.09, K.eIn); V.trail = 0.3; yield 0.09;
      sfx('final_blow', 0.7, 1); sfx('land', 0.4, 1); sfx('glass_storm', 0.5, 1); K.play(P, 'undone'); K.play(V, 'ride');
      function floorY(k) { return k * DEEP; }
      function plate(g, t, x, y, u) { y += u * u * 260; box(g, INK, x - 2, y - 2, 50, 34); box(g, PAPER, x, y, 46, 30); box(g, RED, x, y, 46, 4); box(g, RED, x, y + 26, 46, 4); for (var i = 0; i < 4; i++) box(g, G2, x + (i & 1 ? 42 : 2), y + (i > 1 ? 21 : 6), 2, 2); R.Font.draw(g, t, x + 24, y + 7, 1, { align: 'center', scale: 2 }); }
      paint(function (g) {
        var k, q, y0, x, i, j, cy = H * 0.5, u;
        if (SH) SH.page(g, 'pit'); else box(g, INK, 0, 0, 180, H);
        for (k = -1; k < 7; k++) {             // one room under the other, each in the colours it had. Their floors are as thin as paper
          y0 = cy + floorY(k) - eye; if (y0 - DEEP > H || y0 < -20 || k > 5 && k > 6) continue; q = FLOORS[clamp(k, 0, 5)];
          if (SH) { if (k < 0) { if (y0 > 0) { g.save(); g.beginPath(); g.rect(-12, -12, 204, y0 + 12); g.clip(); SH.page(g, 'day'); SH.strip(g, 'far', 40, y0 + 4); SH.strip(g, 'ruin', 0, y0 + 2); g.restore(); } } else if (k === 6) { g.save(); g.beginPath(); g.rect(-12, y0 - DEEP, 204, DEEP * 3); g.clip(); SH.page(g, 'noon'); g.restore(); continue; } else SH.strip(g, 'cellar' + k, 0, y0, k === 2 || k === 5 ? 1 : 0); }
          else if (k < 0 || k === 6) { box(g, WHITE, 0, k < 0 ? 0 : y0 - DEEP + 8, 180, k < 0 ? M.max(0, y0) : DEEP * 3); if (k === 6) continue; }
          else { box(g, q[0], 0, y0 - DEEP, 180, DEEP); for (i = 0; i < 5; i++) { x = 8 + i * 38; box(g, q[1], x, y0 - DEEP + 30 + (k & 1 ? 0 : i % 2 * 24), k % 3 === 0 ? 10 : 20, k % 3 === 1 ? 36 : DEEP - 60); if (k % 3 !== 1) box(g, q[0], x + 3, y0 - DEEP + 40, 3, DEEP - 76); } box(g, q[2], 0, y0 - DEEP + 20, 180, 2); }
          u = broke[k + 1];
          if (SH) { j = u === undefined ? 0 : 27 + M.min(22, u * 90); for (i = -12; i < 192; i += 3) { x = M.abs(i - 88.5) - j - noise(i + k * 7) * 7; if (j && x < 0) continue; box(g, INK, i, y0 - 1, 3, 11); box(g, noise(i + k) > 0.25 ? PAPER : G2, i, y0 - 1, 3, 2.5); if (j && x < 5) box(g, G3, i, y0 + 2, 3, 6); }
            if (j) for (i = 0; i < 15; i++) SH.chunk(g, i, 90 + (noise(i + k * 5) - 0.5) * (50 + u * 260), y0 + (noise(i + 9) - 0.6) * 170 * u + 320 * u * u, i % 5 === 0); }
          else if (u === undefined) box(g, k < 0 ? INK : q[2], 0, y0, 180, 8); else { j = 26 + M.min(20, u * 90); box(g, k < 0 ? INK : q[2], 0, y0, 90 - j, 8); box(g, k < 0 ? INK : q[2], 90 + j, y0, 90 - j, 8); for (i = 0; i < 12; i++) box(g, i % 3 ? q[2] : INK, 90 + (noise(i + k * 5) - 0.5) * (50 + u * 260), y0 + (noise(i + 9) - 0.6) * 150 * u + 320 * u * u, 4 + noise(i) * 10, 4 + noise(i + 3) * 7); }
        }
        for (k = 0; k < 6; k++) { y0 = cy + floorY(k) - eye; if (y0 > 40 && y0 - DEEP < H) plate(g, 'B' + (k + 1), k & 1 ? 128 : 6, y0 - 92, broke[k + 1] === undefined ? 0 : broke[k + 1]); }      // which floor this is, stencilled on its wall
        if (SH) { SH.tile(g, 'rain', 0, eye * 0.9); if (broke[fl] !== undefined && broke[fl] < 0.11 && fl) SH.spark(g, 90, cy + y - eye - 14, 108, fl); }
        k = cy + y - eye; bar(g, WHITE, 90 - 16, k - 200 * light, 90 - 16, k - 20, 1.5); bar(g, WHITE, 90 + 18, k - 160 * light, 90 + 18, k - 30, 1); bar(g, RED, 90, k - 240 * light, 90, k - 30, 2);
        cut(g, P, 90, k, z, null, INK, turn, d > 0); cut(g, V, 90 - d * 4, k + (vy + 20) * z * 0.66, z, null, INK, 0, d < 0); fx(g);
      });
      broke[0] = 0; sh = 12; K.hold(s ? 0.08 : 0.2); spill(90, H * 0.5, 20, INK, -PI / 2, 220, 400); yield* run(0.14);
      for (i = 0; i < 6; i++) {
        fall = s ? 0.19 : 0.64 - i * 0.05; var y0 = y, m = i;
        K.play(V, i % 2 ? 'flurry' : 'ride');
        yield* run(fall, function (u, dt) { y = y0 + DEEP * (u * 0.5 + u * u * 0.5); light = u; eye += (y - 10 - eye) * M.min(1, dt * 12); for (var k = 0; k < broke.length; k++) broke[k] += dt; vy = m % 2 ? -46 : -40; turn = m % 2 ? M.sin(u * 12) * 0.12 : 0; if (m % 2 && M.floor(u * 5) !== n) { n = M.floor(u * 5); sfx('hit', 1 + n * 0.08, 0.9); pop(90 + (n & 1 ? 9 : -9), H * 0.5 + y - eye - 30, 26, RED); sh = 3; spill(90, H * 0.5 + y - eye - 24, 4, RED, -PI / 2, 120, 200); } });
        if (i > 4 && (yield* brace(c))) { turn = 0; K.pose(P, 'crouchland', 1); yield* ring(90, H * 0.5 + y - eye); yield* back('top', s, 0, 1); return; }
        fl++; broke[i + 1] = 0; light = 0; K.play(P, 'slam', 0.2, 1, 2); K.play(V, 'land', 0.12); sh = 9 + i; sfx('land', 0.75 - i * 0.05, 1); sfx(['clank', 'glass_storm', 'land', 'bell', 'glass_storm', 'final_blow'][i], 0.7, 1); K.hold((s ? 0.02 : 0.07) + (i === 5 ? 0.14 : 0)); pop(90, H * 0.5 + y - eye, SH ? 34 : 80, SH ? RED : 23, 0); spill(90, H * 0.5 + y - eye, 16, FLOORS[i][2], -PI / 2, 240, 420); yield* run(0.05); K.play(P, 'undone');
      }
      // Under the sixth there is no seventh. It is white, and you fall into it from above
      sfx('hunt_silence', 1, 1); K.play(P, 'float'); K.play(V, 'stand'); fl = 0; y0 = y;
      paint(function (g) { if (SH) { SH.page(g, 'noon'); SH.tile(g, 'smoke', 0, light * 60); SH.sun(g, 90, H * 0.44, 34 + light * 26, 'ink'); } else { box(g, WHITE, 0, 0, 180, H); sun(g, 90, H * 0.44, 30 + light * 26, INK); } fig(g, P, 90, H * 0.44 + 30 * (1 - light), 1.4 - light * 1.12, light > 0.4 ? WHITE : null, light * 2.4, d > 0); });
      light = 0; yield* run(s ? 0.4 : 0.8, function (u) { light = u; });
      // and what is under it is where you came from: the same ground, from high above it, and in it the hole you went in by
      if (st.marks) {
        K.play(P, 'undone'); K.play(V, 'ride'); light = 0; sfx('whoosh_s', 0.5, 1);
        paint(function (g) {
          var i, k, gy = mix(H * 1.15, H * 0.72, light * light), x; if (SH) { SH.page(g, 'high'); SH.tile(g, 'smoke', 70, light * 330); SH.tile(g, 'rain', 0, light * 1500); SH.strip(g, 'far', 100, gy + 4); SH.strip(g, 'ruin', 90, gy + 2); } else box(g, WHITE, 0, 0, 180, H); if (!SH) for (i = 0; i < 16; i++) { x = ((noise(i) * H * 1.5 - light * (500 + noise(i + 5) * 500)) % (H * 1.5) + H * 1.5) % (H * 1.5) - 40; box(g, i % 3 ? G3 : INK, noise(i + 20) * 200 - 40, x, 30 + noise(i + 9) * 50, i % 3 ? 5 : 2); }
          box(g, INK, 0, gy, 180, H); box(g, RED, 0, gy, 180, 2); for (i = 0; i < 6; i++) { k = 25 + noise(i + 3) * 9; if (SH) { SH.chunk(g, i + 5, 90 - k, gy + 6 + i * 26); SH.chunk(g, i + 4, 90 + k, gy + 14 + i * 26); } box(g, i & 1 ? G1 : DARK, 90 - k, gy - 1 + i * 26, k * 2, 27); box(g, PAPER, 90 - k, gy + 24 + i * 26, 9, 3); box(g, PAPER, 81 + k, gy + 24 + i * 26, 9, 3); plate(g, 'B' + (i + 1), 8, gy + 10 + i * 40, 0); }
          k = mix(H * 0.16, H * 0.46, light); bar(g, RED, 90, -10, 90, k - 20, 4); cut(g, P, 90, k, 1.3, null, INK, 0, d > 0); cut(g, V, 90 - d * 4, k - 34, 1.3, null, INK, 0, d < 0);
        });
        yield* run(s ? 0.4 : 0.75, function (u) { light = u; });
      }
      yield* back('top', s);
    }

    // ================================================================ 2: OUT
    function* out(c) {
      var pz = 1, px = 90, py = 0, pt = 0, vz = 0.8, vx = 90, cracks = [], n = 0, w = 0, back0 = 0, slide = 0, smear = 0, i, dent = 0, pal = 0, over = 0, s = c.short;
      K.cut(V, 'kick', 0.12); K.go(V, P.x - d * 42, 0.1); yield 0.12; K.play(P, 'launch', 0.3); K.shake(5); K.hold(0.14); sfx('hit', 0.6, 1); K.blood(P.x, -24, 12, d > 0 ? 0 : PI); yield 0.1;
      px = 90; py = H * 0.6; K.play(P, 'flung'); K.play(V, 'stand');
      function hz() { return H * 0.62; }
      paint(function (g) {
        var i, k, q, a, r, x, y, gy = hz(), SX = 90, SYY = gy - 74;
        if (SH) { SH.page(g, 'day'); SH.tile(g, 'smoke', clock * 14, 90); } else box(g, pal ? INK : WHITE, 0, 0, 180, H); disc(g, SH ? RED : INK, SX, SYY, 50, H); if (dent) { disc(g, SH ? WHITE : RED, SX, SYY, 50, H); disc(g, INK, SX, SYY, 47 - dent * 3, H); for (i = 0; i < 9; i++) { a = i * 0.7 + n; bar(g, WHITE, SX, SYY, SX + M.cos(a) * 44 * dent, SYY + M.sin(a) * 44 * dent, 1); } }
        if (SH) { SH.strip(g, 'far', 130, gy + 3); SH.strip(g, 'ruin', 60, gy + 2); SH.strip(g, 'ground', 0, gy); }
        else box(g, INK, 0, gy, 180, 1); for (i = 0; i < 9; i++) { a = (i - 4) * 46; bar(g, G3, 90 + a * 0.16, gy + 2, 90 + a * 1.9, H, 1); }      // the ground runs to where the sun hangs
        if (vz < pz) fig(g, V, vx, mix(gy + 2, H * 0.5 + 66, clamp((vz - 0.2) / 2.6, 0, 1)), vz, vz < 0.5 ? (dent ? WHITE : G1) : null, 0, vx > px);
        if (smear) for (i = 0; i < 9; i++) box(g, i % 4 === 1 ? DARK : RED, px - 30 + i * 7, py - 108 + noise(i) * 22, 2 + noise(i + 4) * 5, smear * (0.6 + noise(i + 9) * 0.6));
        if (pz > 0) cut(g, P, px, py + slide, pz, over ? INK : null, pz > 0.6 ? WHITE : G1, pt, d < 0);
        if (vz >= pz) cut(g, V, vx, H * 0.5 + 70, vz, null, WHITE, 0, vx > 90);
        for (i = 0; i < cracks.length; i++) { q = cracks[i]; for (k = 0; k < q.a.length; k++) { a = q.a[k]; r = q.r * (0.6 + noise(k + i * 7) * 0.8); x = q.x + M.cos(a) * r * 0.5; y = q.y + M.sin(a) * r * 0.5; bar(g, INK, q.x, q.y, x, y, 2.5); bar(g, G2, q.x + 1, q.y + 1, x + 1, y + 1, 0.5); bar(g, INK, x, y, q.x + M.cos(a + 0.28) * r, q.y + M.sin(a + 0.28) * r, 1.5); if (k & 1) bar(g, INK, x, y, q.x + M.cos(a - 0.4) * r * 0.9, q.y + M.sin(a - 0.4) * r * 0.9, 1); } }
        fx(g);
      });
      function crack(x, y, r) { var l = [], i; for (i = 0; i < 7; i++) l.push(i * PI * 2 / 7 + noise(i + n * 11) * 0.7); cracks.push({ x: x, y: y, r: r, a: l }); }
      // towards the glass, and off it into the sun, and back: each time a little sooner
      for (i = 0; i < (s ? 1 : 4); i++) {
        var fly = [s ? 0.34 : 0.5, 0.26, 0.2, 0.15][i], z0 = pz, x0 = px, y1 = py, tx = 90 + (i & 1 ? 14 : -10), tur = pt, gyy = hz(); K.play(P, 'flung'); sfx('whoosh_f', 0.6 + i * 0.12, 1); dent = 0; smear = 0;
        yield* run(fly, function (u) { var e = K.eIn(u); pz = mix(z0, 2.9, e); px = mix(x0, tx, e); py = mix(y1, H * 0.5 + 62, e); pt = tur * (1 - u) + (1 - u) * 5 * (i & 1 ? -1 : 1); });
        n++; pt = 0; K.pose(P, i & 1 ? 'slamwall' : 'float', i & 1 ? 1 : 0); sh = 12 + i * 2; crack(tx, H * 0.5 + i * 12 - 14, 46 + i * 26); sfx('glass_storm', 1.2 - i * 0.18, 1); sfx('land', 0.6, 1); spill(tx, H * 0.5, 22, i < 2 ? WHITE : RED, -PI / 2, 200, 420); K.hold(0.16);
        if (!i) {                              // the first time he lets you slide down it. He is in no hurry
          vz = 0.34; vx = 90; K.play(V, 'stalk'); sfx('silence', 1, 1); var last = 0;
          yield* run(s ? 0.6 : 1.9, function (u) { slide = K.eIn(u) * 26; smear = slide * 1.2; vz = mix(0.34, 1.7, u * u); vx = mix(90, 46, u); if (M.floor(u * (s ? 2 : 5)) > last) { last = M.floor(u * (s ? 2 : 5)); sfx('hunt_step', 1, 1, { near: M.min(3, last) }); } });
        } else yield* run(0.1);
        K.play(V, 'catch', 0.16); vz = 2.6; vx = 26; yield* run(i ? 0.05 : 0.16); K.play(V, 'hurl', 0.24); sfx('whoosh_s', 0.5, 1); K.play(P, 'flung'); slide = 0; smear = 0;      // by the scruff
        var y2 = py, x2 = px; yield* run(s ? 0.24 : [0.42, 0.26, 0.2, 0.16][i], function (u) { var e = K.eOut(u); pz = mix(2.9, 0.2, e); px = mix(x2, 90, e); py = mix(y2, gyy - 68, e); pt = u * 9; over = u > 0.9; });
        dent = 1; over = 0; sh = 8; sfx('bell', 0.5 - i * 0.05, 1); sfx('hit', 0.6, 1); K.hold(0.1); pop(90, gyy - 74, 60, RED); vz = 0.8; vx = 70; pt = 0; yield* run(s ? 0.12 : [0.4, 0.16, 0.12, 0.3][i], function (u) { dent = 1 - u * 0.5; });
      }
      // the last time the glass does not hold
      z0 = pz; K.play(P, 'flung'); sfx('whoosh_f', 0.4, 1); vz = 0.3; yield* run(s ? 0.28 : 0.42, function (u) { var e = K.eIn(u); pz = mix(0.2, 3.4, e); px = 90; py = mix(gyy - 68, H * 0.5 + 76, e); pt = (1 - u) * 6; });
      if (yield* brace(c)) { yield* ring(90, H * 0.5); yield* back('top', s, 0, 1); return; }
      crack(90, H * 0.45, 190); crack(50, H * 0.7, 130); sh = 18; sfx('final_blow', 0.5, 1); sfx('glass_storm', 0.5, 1); K.hold(0.3); yield* run(0.06); var Z7 = R.HuntSheets, GLASS = [], j; for (j = 0; j < 30; j++) GLASS.push([noise(j) * 180, noise(j + 40) * H, 14 + noise(j + 80) * 34, (noise(j + 5) - 0.5) * 160, -60 + noise(j + 6) * 120]);
      paint(function (g) { if (Z7) { Z7.page(g, 'space'); Z7.burst(g, 90, H * 0.42 - w * 60, 0, 2); g.save(); g.beginPath(); g.rect(-12, -12, 204, H * 1.7 * w - 12); g.clip(); Z7.page(g, 'space'); g.restore(); }
        else box(g, INK, 0, 0, 180, H); for (var i = 0, q, k, X, Y, c7, s7, l7; i < GLASS.length; i++) { q = GLASS[i]; if (Z7) { X = q[0] + q[3] * w; Y = q[1] + q[4] * w + 420 * w * w; k = i + w * (noise(i + 60) - 0.5) * 9; c7 = M.cos(k); s7 = M.sin(k); l7 = q[2]; plank(g, INK, [X + c7 * l7 * 1.15, Y + s7 * l7 * 1.15, X - s7 * l7 * 0.62, Y + c7 * l7 * 0.62, X - c7 * l7 * 0.7, Y - s7 * l7 * 0.7, X + s7 * l7 * 0.36, Y - c7 * l7 * 0.36]); plank(g, i % 5 ? WHITE : RED, [X + c7 * l7, Y + s7 * l7, X - s7 * l7 * 0.5, Y + c7 * l7 * 0.5, X - c7 * l7 * 0.6, Y - s7 * l7 * 0.6]); plank(g, i % 5 ? G3 : DARK, [X + c7 * l7, Y + s7 * l7, X - c7 * l7 * 0.6, Y - s7 * l7 * 0.6, X + s7 * l7 * 0.3, Y - c7 * l7 * 0.3]); continue; } for (k = 0; k < q[2]; k += 1) box(g, i % 5 ? WHITE : RED, q[0] + q[3] * w + k * 0.3, q[1] + q[4] * w + 420 * w * w + k, (q[2] - k) * 0.8, 1); } });
      yield* run(s ? 0.4 : 0.8, function (u) { w = u * (st.marks ? 0.72 : 0.9); }); sfx('hunt_silence', 1, 1); if (!st.marks) yield* run(s ? 0.08 : 0.5); yield* back('top', s);
    }

    // ================================================================ 3: SKYLINE
    // Drawn as if he struck to the right; if he does not, the whole picture is turned round. A town of black paper: x along the street, y up, Z how much of it a unit is on the screen
    // a leaning plank, by its corners x, y, x, y ...
    function plank(g, c, p) { var y, i, j, l, r, x, n = p.length, a = 1e9, b = -1e9; for (i = 1; i < n; i += 2) { a = M.min(a, p[i]); b = M.max(b, p[i]); } g.fillStyle = hex[c]; for (y = M.max(-9, M.round(a)); y < M.min(H + 9, b); y++) { l = 1e9; r = -1e9; for (i = 0; i < n; i += 2) { j = (i + 2) % n; if (p[i + 1] <= y !== p[j + 1] <= y) { x = p[i] + (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]); l = M.min(l, x); r = M.max(r, x); } } if (r > l) g.fillRect(M.round(l), y, M.max(1, M.round(r) - M.round(l)), 1); } }
    function* skyline(c) { var w = V.who; try { yield* sky(c); } finally { V.who = w; } }
    function* sky(c) {
      var s = c.short, who = V.who, T = [], Z = 1.9, ex = 0, by = 0, yx = -30, hx = null, hy = 0, wait = 0, turn = 0, fast = 1, i, x = 42, w, u0, a = 0, n = 0;
      if (who === 'k8') V.who = 'k8b';           // the sword is on his back, with the others. For this he wants his hands
      for (i = 0; i < 11; i++) { w = 84 + noise(i + 3) * 56; T.push({ i: i, x: x, w: w, h: 640 + noise(i * 3 + 1) * 380 - (i & 1) * 130, t: -1 }); x += w + 62 + noise(i + 9) * 30; }
      var LAST = { i: 11, x: x + 40, w: 230, h: 1960, t: -1 }; T.push(LAST);
      function shot(fn, over) { pops.length = bits.length = 0; paint(function (g, h) { g.save(); if (d < 0) { g.translate(180, 0); g.scale(-1, 1); } fn(g, h); fx(g); g.restore(); if (over) over(g, h); }); }
      function X(x) { return 90 + (x - ex) * Z; } function Y(y) { return by - y * Z; }
      function road(x) { return 30 + 330 * (1 - M.exp(-M.max(0, x) / 600)); }      // how high you fly
      function lean(i) { var o = T[i], t = o.t - 0.2; if (o === LAST || t < 0) return 0; return M.min(1.5, 3.4 * t * t, 0.24 + 1.25 * lean(i + 1)); }      // each rests on the next, until that one gives
      // rows and rows of windows between two heights. at(v, u): where it is
      function lights(g, o, u0, u1, at) { var q = 1, u, v, p, k = o.i * 97; while (q * 22 * Z < 6) q *= 2; for (u = M.ceil(u0 / 22 / q) * 22 * q + 5; u + 10 * q < u1; u += 22 * q) for (v = 8 * q; v + 6 * q < o.w; v += 15 * q) { if (noise(k + u * 1.7 + v * 5.3) < 0.42) continue; p = at(v, u); if (p[0] > -20 && p[0] < 200 && p[1] > -20 && p[1] < H + 20) box(g, WHITE, p[0], p[1] - 10 * q * Z, M.max(1, 6 * q * Z), M.max(1, 10 * q * Z)); } }
      // the side of a house: soot with strokes in it, a bone edge where the light comes from, and now and then a pipe or a ladder of bricks
      function wall(g, o, x, y, w, h) {
        var i, q, n = M.min(26, M.ceil(h / 9)), y0 = M.max(-6, y), h0 = M.min(H + 6, y + h) - y0; if (h0 < 1) return; box(g, G3, x, y0, M.max(1, 2.4 * Z), h0); box(g, G1, x + w * 0.62, y0, w * 0.38, h0); box(g, G2, x + w - M.max(0.5, Z), y0, M.max(0.5, Z), h0); if (w < 9) return;
        for (i = 0; i < n; i++) { q = noise(o.i * 31 + i); box(g, q > 0.75 ? G2 : Q.steel[1], x + w * (0.06 + 0.8 * noise(o.i * 17 + i * 3)), y + h * ((i + q) / n), w * (0.05 + 0.14 * q), M.max(0.5, Z * 0.8)); } box(g, INK, x + w * 0.62, y0, M.max(0.5, Z), h0);
      }
      function tower(g, o) {
        var k = road(o.x + o.w / 2) - 6, x = X(o.x), w = o.w * Z, l, i, cs, sn; function up(v, u) { return [x + v * Z, Y(u)]; }
        if (o === LAST) for (i = 0; i < 6; i++) box(g, INK, x + (6 + i * 10) * Z, Y(o.h + 26 * (i + 1)), w - (12 + i * 20) * Z, 27 * Z);
        if (o.t < 0) { if (x < 200 && x + w > -20) { box(g, INK, x, Y(o.h), w, o.h * Z); if (SH) wall(g, o, x, Y(o.h), w, o.h * Z); lights(g, o, 0, o.h, up); } return; }
        box(g, INK, x, Y(k), w, k * Z); if (SH) wall(g, o, x, Y(k), w, k * Z); lights(g, o, 0, k - 8, up); for (i = 0; i < 7; i++) box(g, INK, x + i * w / 7, Y(k + noise(i + o.i * 7) * 15), w / 7, 16 * Z);
        l = lean(o.i); cs = M.cos(l); sn = M.sin(l); k += 52;
        function tip(v, u) { v -= o.w; u -= k; return [x + w + (v * cs + u * sn) * Z, Y(k) - (u * cs - v * sn) * Z]; }
        var q = [tip(0, k), tip(0, o.h), tip(o.w, o.h), tip(o.w, k)]; plank(g, INK, [].concat.apply([], q)); lights(g, o, k + 6, o.h, tip); for (i = 0; i < 7; i++) { q = tip(i * o.w / 7, k); box(g, INK, q[0], q[1] - 3, w / 7 + 1, noise(i + o.i * 5) * 14 * Z + 3); }
        if (l > 0.05) for (i = 0; i < 9; i++) { if (SH) { SH.chunk(g, (i + (Z < 0.4 ? 0 : 4)) % 12, x + w * noise(i) * 1.3, Y(k * noise(i + o.i) * M.max(0, 1 - o.t)), i % 4 === 0); if (i % 2) SH.puff(g, i, x + w * noise(i + 3) * 1.2, Y(k * 0.9 * noise(i + o.i + 5)), 8 + 24 * Z * noise(i), i % 3); } else box(g, i % 3 ? INK : G3, x + w * noise(i) * 1.3, Y(k * noise(i + o.i) * M.max(0, 1 - o.t)), 3 + 14 * Z * noise(i + 5), 3 + 10 * Z * noise(i + 8)); }
      }
      function town(g) {
        var i, x, y; if (SH) { SH.page(g, 'day'); SH.tile(g, 'smoke', yx * 0.05, 40); disc(g, RED, 128, H * 0.2, 34, H); SH.strip(g, 'far', yx * 0.1, by + 4); SH.strip(g, 'far', yx * 0.16 + 170, by + 26); if (Z > 0.5) SH.strip(g, 'town', yx * 0.4, by + 2); if (fast) SH.tile(g, 'streak', yx * 1.1, 0); } else { box(g, WHITE, 0, 0, 180, H); disc(g, RED, 128, H * 0.2, 34, H); }
        if (!SH) for (i = 0; i < 16; i++) { x = ((i * 29 - ex * 0.05 * (0.4 + Z)) % 400 + 400) % 400 - 60; y = 30 + noise(i + 60) * 90 * (0.5 + Z * 0.5); box(g, G3, x, M.min(by, H) - y, 20, y); }
        if (fast && !SH) for (i = 0; i < 22; i++) { x = ((noise(i) * 460 - yx * (0.9 + noise(i + 3) * 0.5)) % 460 + 460) % 460 - 140; box(g, i % 4 ? G3 : INK, x, noise(i + 50) * H, 50 + noise(i + 8) * 90, i % 4 ? 1 : 2); }
        if (by < H && SH) SH.strip(g, 'ground', yx * Z, by); else if (by < H) { box(g, PAPER, 0, by, 180, H - by); box(g, INK, 0, by, 180, 3); for (i = 0; i < 9; i++) box(g, i % 3 ? G3 : INK, ((noise(i + 60) * 340 - yx * Z) % 340 + 340) % 340 - 80, by + 9 + i * i * 1.2, 60, 1 + i / 4); }
        for (i = 0; i < T.length; i++) tower(g, T[i]);
        for (x = M.max(-60, ex - 100 / Z), y = 9 / Z; x < yx; x += y) { i = M.min(yx, x + y); bar(g, RED, X(x), Y(road(x) + 16), X(i), Y(road(i) + 16), M.max(3, 13 * Z)); } for (x = M.max(-60, ex - 100 / Z); x < yx; x += y) { i = M.min(yx, x + y); bar(g, WHITE, X(x), Y(road(x) + 16), X(i), Y(road(i) + 16), M.max(1, 4 * Z)); }
        if (wait) box(g, RED, X(LAST.x + 70), Y(road(LAST.x) + 50), 7, 10);      // somebody has come in before you
        i = M.max(0.42, Z); if (hx !== null) { bar(g, RED, X(hx) - 26, Y(hy) - 13, X(hx), Y(hy) - 14, 2); cut(g, V, X(hx), Y(hy), i, null, WHITE, 0, false); }
        if (yx < LAST.x) cut(g, P, X(yx), Y(road(yx)), i, null, WHITE, M.round(turn / (PI / 8)) * PI / 8, true);
      }
      // you fly from here to there. What stands in the way is hit; and what was hit falls
      function fly(to, sec, fn, hold) { var from = yx; return run(sec, function (u, dt) { var i, o; yx = mix(from, to, u); turn -= dt * 13; for (i = 0; i < T.length; i++) { o = T[i]; if (o.t >= 0) o.t += dt; else if (yx > o.x && o !== LAST) { o.t = 0; sh = 13 - Z * 3; n++; sfx('hit', 0.6 + n * 0.05, 1); sfx(['glass_storm', 'door_burst', 'glass_storm', 'stone'][n % 4], 0.6 + n * 0.05, 1); pop(X(yx), Y(road(yx) + 20), 26 + 34 * Z, n & 1 ? RED : INK); spill(X(yx) + 14 * Z, Y(road(yx) + 26), 16, n & 1 ? INK : WHITE, PI, 330, 300); if (hold && n < 4) K.hold(0.06); K.play(P, FALLS[2 + n % 3], 0.3); } } if (fn) fn(u, dt); }); }

      // 1. close: his face, then the fist. The picture goes with it, and is late
      P.trail = V.trail = P.white = 0; K.pose(V, 'straight', 1); K.play(P, 'hit'); sfx('hunt_silence', 1, 1); a = 0;
      shot(function (g) { var i, y = H * 0.42 + 246, x = 86 - a * 196; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 96, H * 0.4, 88 - a * 60, H); if (a > 0) for (i = 0; i < 18; i++) box(g, i % 4 ? INK : RED, -20 + noise(i) * 60, noise(i + 7) * H, 190, 1 + i % 3); cut(g, V, x, y - a * 30, 6, null, WHITE, 0, false); });
      yield* run(s ? 0.1 : 0.3, function (u) { a = -u * 0.14; }); sfx('whoosh_f', 0.5, 1); K.pose(V, 'straight', 2); yield* run(0.13, function (u) { a = K.eOut(u); });
      // 2. the body: it lands, and behind you there is a wall
      K.pose(P, 'gutted', 1); a = 0;
      shot(function (g) { var i, k; Z = 1.9; ex = 0; by = H * 0.78; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 40, H * 0.2, 34, H); if (SH) SH.strip(g, 'far', 0, by + 3); box(g, PAPER, 0, by, 180, H); box(g, INK, 0, by, 180, 3); tower(g, { i: 0, x: 26, w: 130, h: 700, t: -1 }); if (SH) SH.spark(g, 128, by - 58, 70 + 60 * a, 1); for (i = 0; i < 9; i++) { k = (i - 4) * 0.33; bar(g, i & 1 ? WHITE : RED, 140, by - 60, 140 + M.cos(k) * 90 * a, by - 60 + M.sin(k) * 120 * a, 2); } cut(g, P, 118 + a * 8, by, 1.9, null, WHITE, 0, true); cut(g, V, 30 + a * 5, by, 1.9, null, WHITE, 0, false); });
      sh = 15; pop(112, H * 0.78 - 58, 80, RED); sfx('final_blow', 0.7, 1); sfx('hit', 0.5, 1); K.hold(s ? 0.08 : 0.16); yield* run(s ? 0.06 : 0.16, function (u) { a = u; });

      // 3. through it, and the next, and the next; and the picture draws back, in one breath, until it has all of them
      K.play(P, 'flung'); yx = 20; Z = 1.75; shot(town); sfx('whoosh_f', 0.4, 1);
      yield* fly(T[s ? 6 : 8].x + 150, s ? 0.7 : 2.25, function (u) { var e = K.eIO(M.min(1, u * 1.04)), q = 84 + 58 * e; Z = 1.75 * M.pow(0.125 / 1.75, e); ex = yx - (q - 90) / Z; by = mix(H * 0.52 + road(yx) * Z, H * 0.84, e); if (u > 0.4) fast = 0; }, !s);

      if (!s) {
        // 4. He is running down what falls. It does not fall fast enough
        var off = 0, sl = 0.62, hop = 0, px = 215, py = 0; K.play(V, 'sprint'); V.trail = 0; sfx('dash', 0.5, 1);
        shot(function (g) {
          var i, k, x, u, v, y0 = H * 0.6, t = M.tan(sl), cs = M.cos(sl), sn = M.sin(sl), q; if (SH) { SH.page(g, 'noon'); disc(g, RED, 60, H * 0.22, 46, H); SH.tile(g, 'smoke', off * 0.2, 20); SH.strip(g, 'far', off * 0.3, H * 0.62); SH.strip(g, 'town', off * 0.5, H * 0.75); SH.tile(g, 'streak', off * 1.6, 50); } else { box(g, PAPER, 0, 0, 180, H); disc(g, RED, 60, H * 0.22, 46, H); }
          if (!SH) for (i = 0; i < 26; i++) { x = ((noise(i) * 460 - off * (0.8 + noise(i + 3))) % 460 + 460) % 460 - 140; box(g, i % 4 ? G3 : INK, x, noise(i + 50) * H, 60 + noise(i + 8) * 90, i % 4 ? 1 : 2); }
          bar(g, RED, 190, py - 8, px, py, 9); bar(g, WHITE, 190, py - 7, px, py, 3); cut(g, P, px, py + 24, 1.3, null, WHITE, -off * 0.02, true);
          for (x = 0; x < 180; x += 2) { u = ((off + (x - 90) / cs) % 420 + 420) % 420; if (u > 352) continue; box(g, INK, x, y0 - (x - 90) * t - (u > 330 ? noise(M.floor(u / 5)) * 16 : 0), 2, H); }
          if (SH) for (x = 0; x < 180; x += 2) { u = ((off + (x - 90) / cs) % 420 + 420) % 420; if (u > 330) continue; u = y0 - (x - 90) * t; box(g, WHITE, x, u, 2, 2); box(g, G2, x, u + 3 + noise(M.floor((off + x) / 9)) * 3, 2, 1); }
          if (SH) for (i = 0; i < 12; i++) { u = ((noise(i) * 400 - off) % 400 + 400) % 400 - 200; SH.chunk(g, i, 90 + u * cs, y0 - u * sn - 6 - noise(i + 4) * 40, i % 4 === 0); }
          for (k = M.floor((off - 300) / 34); k < (off + 300) / 34; k++) { u = k * 34; if (((u % 420) + 420) % 420 > 318) continue; u -= off; for (v = 0; v < 6; v++) if (noise(k * 13 + v * 5) > 0.4) { q = function (a, b) { return [90 + (u + a) * cs + (v * 26 + 12 + b) * sn, y0 - (u + a) * sn + (v * 26 + 12 + b) * cs]; }; plank(g, WHITE, q(0, 0).concat(q(17, 0), q(17, 11), q(0, 11))); } }
          for (i = 0; i < 4; i++) bar(g, i & 1 ? INK : RED, -6, y0 + (96 - 6) * t - 20 - i * 14, 74, y0 + 16 * t - 22 - hop - i * 13, i & 1 ? 1 : 2);
          cut(g, V, 90, y0 - hop + 2, 2.1, null, WHITE, -sl * 0.75, false);
        });
        u0 = -1; yield* run(1.15, function (u, dt) { off += dt * 1050; sl = mix(0.62, -0.42, u * u); var q = (off % 420) / 420; hop = q > 0.7 ? M.sin((q - 0.7) / 0.3 * PI) * 34 : 0; px = mix(200, -30, K.eIO(u)); py = H * 0.2 + 40 * u; if (M.floor(u * 9) !== u0) { u0 = M.floor(u * 9); sfx('step', 0.6 + u0 * 0.04, 1); if (u0 % 3 === 2) { sfx('stone', 0.6, 1); sh = 6; } spill(82, H * 0.6 - hop, 5, u0 & 1 ? WHITE : INK, PI * 1.1, 260, 400); } });
        // 5. from far away: two lines, and the black one is first
        K.play(P, 'flung'); hx = yx - 800; Z = 0.125; shot(town); sfx('thunder', 0.5, 1); u0 = yx; a = hx;
        yield* fly(LAST.x, 0.85, function (u) { Z = mix(0.125, 0.135, u); by = H * 0.84; ex = LAST.x - 48 / Z; hx = mix(a, LAST.x + 60, M.min(1, u * 1.35)); hy = u < 0.72 ? 400 + M.abs(M.sin(u * 26)) * 90 : mix(400, 120, (u - 0.72) * 7); if (u > 0.74 && !wait) { wait = 1; hx = null; sfx('tick', 0.6, 1); } if (u > 0.74) hx = null; });
      } else yx = LAST.x;
      // 6. close, and from below: he is there, he has turned round, and his hand is already on its way
      K.pose(V, 'uppercut', 1); a = 0; sfx('hunt_heart', 0.7, 1, { rate: 0 });
      if (!s) { shot(function (g) { box(g, INK, 0, 0, 180, H); for (var i = 0; i < 8; i++) if (SH) { SH.patch(g, 'day', i % 4 * 52 - 20 + a * 8, i < 4 ? 14 : 84, 34, 52, i * 20, 90 + i * 17); box(g, INK, i % 4 * 52 - 4 + a * 8, i < 4 ? 14 : 84, 2, 52); } else box(g, WHITE, i % 4 * 52 - 20 + a * 8, i < 4 ? 14 : 84, 34, 52); cut(g, V, 112 - a * 12, H * 0.45 + 170 - a * 26, 4.8, null, RED, 0, true); }); yield* run(0.24, function (u) { a = u; if (u > 0.75) K.pose(V, 'uppercut', 2); }); }

      // 7. up. A house cut open from top to bottom, and in every storey somebody lived
      var FH = 58, NF = 30, y = 0, eye = 0, z = 1.6, hit = 0, seen = 0, B = [];
      function room(g, k, y0) {                  // y0: its floor
        var h = FH * z, l = 90 - 58 * z, W = 116 * z, on = k % 3 !== 1, bg = on ? PAPER : INK, c = on ? INK : PAPER, q = noise(k + 6) > 0.5 ? 1 : -1, i;
        function b(col, x, y, w, h) { box(g, col, 90 + (q > 0 ? x : -x - w) * z, y0 - (y + h) * z, w * z, h * z); }
        box(g, INK, l - 4, y0 - h, W + 8, h + 1); if (SH && on) SH.patch(g, k & 1 ? 'day' : 'noon', l, y0 - h + 3 * z, W, h - 3 * z, k * 23, k * 41); else if (SH) SH.patch(g, 'pit', l, y0 - h + 3 * z, W, h - 3 * z, k * 23, 60 + k * 41); else box(g, bg, l, y0 - h + 3 * z, W, h - 3 * z); b(c, 8 - 58, 26, 10, 16); b(bg, 10 - 58, 28, 6, 12);
        i = k % 8; if (i === 0) { b(c, 18, 0, 38, 9); b(c, 52, 0, 4, 20); b(c, 44, 9, 8, 5); b(RED, 20, 9, 22, 4); }      // a bed, and who is in it
        if (i === 1) { b(c, 22, 14, 30, 3); b(c, 25, 0, 2, 14); b(c, 47, 0, 2, 14); b(c, 36, 34, 1, 24); b(WHITE, 31, 30, 11, 5); }      // a table under a lamp
        if (i === 2) { b(c, 24, 0, 30, 28); b(bg, 24, 12, 26, 2); b(c, 18, 11, 8, 3); b(c, 10, 0, 6, 9); }      // a piano
        if (i === 3) { for (var j = 0; j < 7; j++) b(c, 14 + j * 6, 0, 7, 6 + j * 7); }
        if (i === 4) { b(c, 26, 0, 26, 44); for (j = 0; j < 3; j++) b(bg, 28, 4 + j * 13, 22, 10); b(RED, 31, 17, 3, 8); b(c, 37, 4, 3, 8); b(c, 42, 30, 3, 8); }      // books
        if (i === 5) { b(c, 22, 3, 32, 13); b(bg, 25, 12, 26, 4); b(c, 50, 16, 2, 14); b(c, 44, 28, 8, 2); }
        if (i === 6) { b(c, 38, 0, 3, 20); b(c, 30, 18, 19, 10); b(c, 34, 26, 11, 10); b(c, 18, 0, 6, 12); }
        if (i === 7) { b(c, 40, 0, 8, 16); b(c, 41, 16, 6, 7); b(c, 34, 8, 8, 3); b(c, 46, 0, 3, 24); }      // one who sits, and has not heard it
        i = B[k]; if (i === undefined) box(g, on ? INK : PAPER, l, y0 - h, W, 3 * z); else { box(g, on ? INK : PAPER, l, y0 - h, (40 - 6 * noise(k)) * z, 3 * z); box(g, on ? INK : PAPER, 90 + 20 * z, y0 - h, 38 * z, 3 * z); if (i < 0.5) for (j = 0; j < 8; j++) if (SH) SH.chunk(g, j + 2, 90 + (noise(j + k) - 0.5) * (34 + i * 210) * z, y0 - h - (noise(j + 4) * 200 * i - 420 * i * i) * z, j % 3 === 0); else box(g, j % 3 ? RED : c, 90 + (noise(j + k) - 0.5) * (34 + i * 210) * z, y0 - h - (noise(j + 4) * 200 * i - 420 * i * i) * z, 3 + noise(j) * 7, 3 + noise(j + 2) * 6); }
      }
      function house7(g) {
        var k, y0, i, base = H * mix(0.84, 0.62, M.min(1, eye / 200)); box(g, WHITE, 0, 0, 180, H); if (SH) { SH.tile(g, 'smoke', 20, -eye * 0.3); SH.sun(g, 158, H * 0.3 + eye * 0.01, 30, 'red'); SH.strip(g, 'far', 60, base + eye * 0.5 + 3); SH.tile(g, 'rain', 0, -eye * 1.6); } else disc(g, RED, 150, H * 0.3 + eye * 0.01, 30, H); if (!SH) for (i = 0; i < 14; i++) box(g, i % 4 ? G3 : INK, i & 1 ? 0 : 150, ((noise(i) * 500 + eye * 1.3) % 500) - 60, 30, i % 4 ? 2 : 5);
        for (k = M.max(0, M.floor((eye - 140 / z) / FH) - 1); k < NF; k++) { y0 = base - (k * FH - eye) * z; if (y0 < -4) break; if (y0 - FH * z < H) room(g, k, y0); }
        y0 = base + eye * z; if (y0 < H) { box(g, INK, 0, y0, 180, 4); box(g, PAPER, 0, y0 + 4, 180, H); }
        k = base - (NF * FH - eye) * z; if (k > -20) for (i = 0; i < 5; i++) box(g, INK, 90 - (60 - i * 11) * z, k - (i + 1) * 9 * z, (120 - i * 22) * z, 9 * z + 1);
        y0 = base - (y - eye) * z; if (hit) { bar(g, RED, 90, M.min(H, base + eye * z - 20), 90, y0 - 20, 12 * z); bar(g, WHITE, 90, M.min(H, base + eye * z - 20), 90, y0 - 26, 4 * z); }
        if (y0 < H + 80) cut(g, V, 90 + 26 * z, base + eye * z, z, null, WHITE, 0, true); cut(g, P, 90, y0, z, null, WHITE, hit ? turn : 0, true);
      }
      K.pose(V, 'uppercut', 2); K.pose(P, 'launch', 1); turn = 0; y = 12; shot(house7); z = 1.75; sh = 14; pop(88, H * 0.84 - 66, 70, RED); sfx('final_blow', 0.85, 1); sfx('hit', 0.6, 1); K.hold(s ? 0.06 : 0.12); yield* run(s ? 0.04 : 0.12); hit = 1; K.play(P, 'undone'); u0 = y;
      yield* run(s ? 0.36 : 1.5, function (u, dt) { y = mix(u0, NF * FH + 130, u * u * (s ? 1 : 0.55 + 0.45 * u)); z = mix(1.75, 0.7, K.eIO(u)); turn = 0.3 * M.sin(u * 20); eye += (y - 30 * z - eye) * M.min(1, dt * 16); for (var k = 0; k < B.length; k++) B[k] += dt; k = M.min(NF, M.floor((y + 34) / FH)); if (k > seen) { while (seen < k) B[seen++] = 0; sh = 6; if (k % (u > 0.6 ? 3 : 1) === 0) { sfx(['door_burst', 'glass_storm', 'clank', 'stone'][k % 4], 0.6 + k * 0.03, 0.9); sfx('land', 0.6 + k * 0.03, 0.7); } } });

      // 8. out of the roof. From above: the city is a coin, somebody has dropped it, and you are what goes up
      K.play(P, 'undone'); a = 0; w = 0; sfx('glass_storm', 0.5, 1); sfx('gust', 0.7, 1);
      function coin(g) {
        var r = 14 + 130 * M.pow(1 - a, 3), cy = H * 0.66, i, j, k, q, py = mix(cy, H * 0.36, K.eOut(a)); if (SH) { SH.page(g, 'high'); SH.tile(g, 'smoke', 100, 60 + a * 40); disc(g, INK, 90, cy, r + 9 - a * 5, H); } else box(g, WHITE, 0, 0, 180, H); disc(g, INK, 90, cy, r + 2, H); disc(g, PAPER, 90, cy, r, H);
        for (i = -7; i < 7; i++) for (j = -7; j < 7; j++) if (M.hypot(i + 0.5, j + 0.5) < 6.8) { k = r / 7; q = noise(i * 9 + j); box(g, q > 0.12 ? INK : RED, 90 + i * k, cy + j * k, k * (0.5 + q * 0.4), k * (0.5 + noise(i + j * 7) * 0.4)); }
        if (SH) for (i = 0; i < 15; i++) { q = i * 2.4; k = (r + 10 + noise(i) * 60) * (1 + a * 0.3); SH.puff(g, i, 90 + M.cos(q) * k, cy + M.sin(q) * k, 9 + noise(i + 9) * 22, i % 3); }
        else for (i = 0; i < 15; i++) { q = i * 2.4; k = (r + 10 + noise(i) * 40) * (1 + a * 0.3); j = 24 + noise(i + 9) * 34; box(g, i % 3 ? G3 : INK, 90 + M.cos(q) * k - j / 2, cy + M.sin(q) * k, j, 4); box(g, i % 3 ? G3 : INK, 90 + M.cos(q) * k - j / 4, cy + M.sin(q) * k - 4, j / 2, 4); }
        for (i = 0; i < 12; i++) bar(g, RED, mix(90, 84, i / 12), mix(cy, py, i / 12), mix(90, 84, (i + 1) / 12), mix(cy, py, (i + 1) / 12), 1 + i * 0.7); cut(g, P, 84, py + 30 * a, 0.4 + 1.5 * a, null, WHITE, -1.2 + a * 1.6, true);
        if (w) for (i = 0; i < 40; i++) box(g, INK, i * 4.5, 0, 5, w * (H * 0.46 + noise(i) * 50));      // a shadow: from above, where nobody can be
      }
      shot(coin); yield* run(s ? 0.24 : 0.7, function (u) { a = u; }); sfx('hunt_silence', 1, 1); K.play(P, 'float'); if (!s) yield* run(0.2, function (u) { w = u; });
      // 9. he can be. Both hands, one fist
      K.pose(V, 'axe', 1); a = 0;
      shot(function (g) { box(g, INK, 0, 0, 180, H); if (SH) { SH.page(g, 'space'); SH.orb(g, 'moon', 90, H * 0.36, 76); SH.tile(g, 'rain', 0, -a * 200); } else disc(g, WHITE, 90, H * 0.36, 70 + a * 14, H); if (!SH) for (var i = 0; i < 16; i++) box(g, i % 4 ? G1 : RED, noise(i) * 220 - 40, (noise(i + 5) * H + a * 200) % H, 40, 2); cut(g, V, 104, H * 0.62 + 130 + a * 24, 3.7 + a * 0.5, null, RED, 0, false); });
      yield* run(s ? 0.12 : 0.42, function (u) { a = u; });
      // the one drawing of it. gd: with your arm before it, and so it is white
      var gd = yield* brace(c); K.pose(V, 'axe', 2); if (!gd) K.pose(P, 'bentback', 2); shot(function (g) { var i, q; if (SH) SH.burst(g, 112, H * 0.52, gd ? 0 : 1, 2); else box(g, gd ? WHITE : RED, 0, 0, 180, H); if (!SH) for (i = 0; i < 26; i++) { q = i * PI / 13 + noise(i) * 0.1; bar(g, i % 3 ? INK : WHITE, 112 + M.cos(q) * (74 + noise(i + 4) * 30), H * 0.52 + M.sin(q) * (74 + noise(i + 4) * 30), 112 + M.cos(q) * 260, H * 0.52 + M.sin(q) * 260, 1 + i % 4); } cut(g, P, 126, H * 0.68, 2.2, gd ? null : WHITE, INK, gd ? 0 : 0.5, true); cut(g, V, 58, H * 0.6, 2.4, INK, WHITE, 0.15, false); });
      if (gd) { yield* ring(112, H * 0.52, 1); V.who = who; yield* back('drop', s, 0, 1); return; }
      sh = 16; sfx('final_blow', 0.5, 1); sfx('thunder', 0.5, 1); K.hold(s ? 0.16 : 0.26); yield* run(0.05);

      // 10. down. The tower opens like wood
      var dn = 0, out = 0, bw = 34; K.play(P, 'undone'); K.play(V, 'aerial', 0.1, 3, 3);
      shot(function (g) {
        var b = M.round(H * 0.86), th = b - 34, i, q, k, y, sf, t = mix(-6, th, dn), hw; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 38, H * 0.2, 24, H); if (SH) { SH.strip(g, 'far', 30, b + 2); SH.strip(g, 'town', 200, b + 2); }
        for (i = 0; i < 15; i++) { k = 12 + noise(i + 2) * 34; if (i > 4 && i < 10) k *= 0.4; q = noise(i + 20) * 14 - 7; plank(g, i % 3 ? INK : G2, [i * 13 - 7, b, i * 13 - 7 + q, b - k, i * 13 + 5 + q, b - k * 0.75, i * 13 + 5, b]); }
        for (i = 0; i < th; i++) { y = 34 + i; hw = i < 26 ? 8 + M.floor(i / 5) * 5 : bw; k = M.max(0, t - i) / th; sf = 1.5 * (k > 0) + 62 * k * k + out * (th - i) * 0.55; y += out * out * (th - i) * 0.35; if (y > b) continue; for (q = -1; q < 2; q += 2) { if (SH) box(g, q < 0 ? PAPER : G2, 90 + q * (sf + hw) - (q < 0 ? 1.5 : 0), y, 1.5, 1.5); box(g, INK, 90 + q * sf - (q < 0 ? hw : 0), y, hw, 1.5); if (i > 32 && i % 9 < 4 && i < th - 10) for (k = 0; k < 3; k++) if (noise(M.floor(i / 9) * 7 + k + q * 4) > 0.35) box(g, WHITE, 90 + q * (sf + 5 + k * 10) - (q < 0 ? 4 : 0), y, 4, 1.5); } }
        box(g, INK, 0, b, 180, 3); box(g, PAPER, 0, b + 3, 180, H); y = 34 + t; bar(g, RED, 90, 0, 90, y, 7); bar(g, WHITE, 90, 0, 90, y, 2);
        if (out < 0.05) { for (i = 0; i < 10; i++) box(g, i % 3 ? INK : RED, 90 + (noise(i + M.floor(clock * 30)) - 0.5) * 60, y - noise(i + 3) * 44, 3 + i % 4, 3 + i % 3); cut(g, P, 90, y, 0.75, null, WHITE, 0, true); cut(g, V, 88, y - 22, 0.75, null, WHITE, 0.9, false); }
        else if (SH) for (i = 0; i < 26; i++) { k = (i - 13) * 9 * M.sqrt(out) + noise(i) * 9; q = 44 * M.sin(M.min(1, out * 1.4) * PI * 0.8) * (1.3 - M.abs(i - 13) / 14) * noise(i + 5); SH.puff(g, i, 90 + k, b - q, 10 + 26 * noise(i + 3) * out + 6, i % 3 === 0 ? 0 : i % 3); if (i % 3 === 0) SH.chunk(g, i, 90 + k * 1.6, b - q * 2.4 - 20 * out, i & 1); }
        else for (i = 0; i < 13; i++) { k = (i - 6) * 15 * out; q = 26 * M.sin(M.min(1, out * 1.4) * PI * 0.8) * (1.2 - M.abs(i - 6) / 7); box(g, i & 1 ? G3 : WHITE, 84 + k, b - q, 15, q); }
      });
      sfx('whoosh_f', 0.35, 1); u0 = -1; yield* run(s ? 0.34 : 0.62, function (u) { dn = M.pow(u, 1.6); sh = 3 + u * 5; if (M.floor(u * 6) !== u0) { u0 = M.floor(u * 6); sfx(u0 & 1 ? 'glass_storm' : 'stone', 0.9 - u0 * 0.08, 1); } });
      sh = 20; sfx('final_blow', 0.4, 1); sfx('land', 0.35, 1); sfx('thunder', 0.4, 1); K.hold(s ? 0.08 : 0.14); yield* run(s ? 0.14 : 0.26, function (u) { out = 0.04 + u * 0.7; });

      // 11. the ring goes over the rest of it, as far as there is anything
      a = 0; shot(function (g) {
        var hz = M.round(H * 0.34), cy = H * 0.6, r = 10 + 300 * a, i, j, q, k, x, y, f, h, m; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 128, hz - 34, 24, H); box(g, PAPER, 0, hz, 180, H); box(g, INK, 0, hz, 180, 2);
        for (i = 0; i < 30; i++) { q = i * PI / 15; bar(g, i % 4 ? G3 : RED, 90 + M.cos(q) * r * 0.2, M.max(hz + 3, cy + M.sin(q) * r * 0.12), 90 + M.cos(q) * r * 0.92, M.max(hz + 3, cy + M.sin(q) * r * 0.5), 1); }
        for (i = 0; i < 17; i++) { f = i / 16; y = hz + 3 + f * f * (H - hz + 30); m = 0.25 + f * 1.9; for (j = 0; j < 13; j++) { x = 90 + (j - 6 + (i & 1) * 0.5) * 19 * m; if (x < -40 || x > 220) continue; q = noise(i * 17 + j); h = (16 + q * 40) * m; k = r - M.hypot(x - 90, (y - cy) * 1.8); f = 7 * m; if (k < 0) { box(g, INK, x - f, y - h, f * 2, h); if (m > 0.6) for (var e = 0; e < 3; e++) box(g, WHITE, x - f / 2 + (e & 1) * f * 0.7, y - h + 4 + e * 7 * m, 2 * m, 3 * m); } else if (k < 46) { e = (x < 90 ? -1 : 1) * M.min(1.5, 0.3 + k / 32); plank(g, INK, [x - f, y, x - f + M.sin(e) * h, y - M.cos(e) * h, x + f + M.sin(e) * h, y - M.cos(e) * h - M.abs(M.sin(e)) * f, x + f, y]); } else box(g, q > 0.5 ? INK : G2, x - f, y - 2 * m, f * (1 + q * 2), 2 * m); f = i / 16; } }
        for (i = 0; i < 90; i++) { q = i * PI / 45; x = 90 + M.cos(q) * r; y = cy + M.sin(q) * r * 0.55; if (y < hz) continue; k = (5 + noise(i + M.floor(clock * 24)) * 15) * (0.4 + (y - hz) / (H - hz)) * 1.5; box(g, i % 4 ? WHITE : RED, x - 5, y - k, 11, k); box(g, INK, x - 5, y, 11, 2); }
      });
      sfx('big_bell', 0.5, 1); sfx('gust', 0.5, 1); yield* run(s ? 0.38 : 0.7, function (u) { a = u * (0.45 + 0.4 * u); sh = 9 * (1 - u) + 2; });
      // 12. and from where nobody hears it
      a = 0; sfx('hunt_silence', 1, 1); shot(function (g) {
        var R0 = 104 - a * 12, cx = 90, cy = H * 0.6, i, j, q, t = 0.62, r, x, y, zz; box(g, INK, 0, 0, 180, H); for (i = 0; i < 70; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, i % 11 ? 1 : 2, i % 11 ? 1 : 2); if (SH) { SH.page(g, 'space'); SH.sun(g, 26, H * 0.12, 14, 'red'); SH.orb(g, 'earth', cx, cy, 98); R0 = 98; } else { disc(g, RED, 26, H * 0.12, 13, H); disc(g, PAPER, cx, cy, R0, H); }
        if (!SH) for (i = 0; i < 13; i++) { q = (i - 6) * R0 / 6.6; r = M.sqrt(R0 * R0 - q * q); j = noise(i + 2) * r - r * 0.7; box(g, G3, cx + j, cy + q, (r - M.abs(j)) * (0.5 + noise(i)), 3); }
        for (j = 0; j < 3; j++) { r = a * 2.5 - j * 0.24; if (r < 0.04) continue; for (i = 0; i < 120; i++) { q = i * PI / 60; x = M.sin(r) * M.cos(q); y = M.sin(r) * M.sin(q) * M.sin(t) + M.cos(r) * M.cos(t); zz = M.cos(r) * M.sin(t) - M.sin(r) * M.sin(q) * M.cos(t); if (zz > 0) box(g, j === 1 ? INK : RED, cx + x * R0 - 2, cy - y * R0 - 2, 5 - j, 5 - j); } }
        q = cy - M.cos(t) * R0; disc(g, INK, cx, q, 2 + 3 * M.min(1, a * 5), H); for (i = 0; i < 9; i++) { j = i * 0.7; bar(g, INK, cx, q, cx + M.cos(j) * 14 * M.min(1, a * 4), q + M.sin(j) * 9 * M.min(1, a * 4), 1); }
      });
      yield* run(s ? 0.42 : 0.95, function (u) { a = 0.03 + 0.97 * u; });

      // 13. dust. One window has a light on
      var lamp = 1, air = 1; K.pose(P, 'slam', 4); K.play(V, 'stand'); sfx('gust', 0.5, 0.5);
      shot(function (g) {
        var gy = M.round(H * 0.68), i, k, x, y; box(g, PAPER, 0, 0, 180, H); disc(g, RED, 48, H * 0.2, 30, H); if (SH) { SH.strip(g, 'far', 40, gy + 4); SH.strip(g, 'ruin', 0, gy + 2); } else for (i = 0; i < 20; i++) { k = 3 + noise(i + 40) * 14; box(g, G3, i * 9, gy - k, 10, k); }
        for (i = 0; i < 9; i++) { k = 118 - i * i * 1.1 + noise(i + 3) * 22; box(g, INK, 64 + i * 7, gy - k, 7.5, k); } box(g, lamp ? WHITE : G1, 84, gy - 92, 13, 18); box(g, INK, 90, gy - 92, 1, 18); box(g, INK, 84, gy - 84, 13, 1);      // what is left of the highest one
        box(g, WHITE, 0, gy, 180, H); box(g, INK, 0, gy, 180, 3); for (i = 0; i < 24; i++) { k = 3 + noise(i) * 11; box(g, i % 3 ? INK : G2, noise(i + 30) * 190 - 6, gy - k * 0.5 + (i & 1) * (8 + noise(i + 8) * 70), k, k * 0.6); } for (i = 0; i < 7; i++) bar(g, INK, 52, gy + 5, 52 + (i - 3) * 27, gy + 14 + (i % 3) * 16, 1.5);
        cut(g, P, 54, gy + 3, 1.7, null, WHITE, 0, false); cut(g, V, 124, gy + 3, 1.7, null, WHITE, 0, true);
        for (i = 0; i < 34; i++) { k = (noise(i + 60) * 1.5 + 0.1) * air; if (k < 0.12) continue; x = noise(i + 80) * 220 - 40 + (1 - air) * 30 * (i & 1 ? 1 : -1); y = gy - noise(i + 11) * 170 + (1 - air) * 40; if (SH) { SH.puff(g, i, x + 20 * k, y, 24 * k, i % 3); continue; } box(g, i % 3 ? G3 : WHITE, x, y, 54 * k, 26 * k); box(g, i % 3 ? G3 : WHITE, x + 8 * k, y - 8 * k, 34 * k, 8 * k); }
      });
      yield* run(s ? 0.22 : 0.85, function (u) { air = 1 - u * 0.8; }); lamp = 0; sfx('tick', 0.5, 1); yield* run(s ? 0.16 : 0.42, function (u) { air = 0.2 * (1 - u); });
      V.who = who; yield* back('drop', s);
    }

    var LIST = [up, down, out, skyline], pen = { plank: plank, spikes: spikes, halo: halo, brace: brace, ring: ring, run: run, paint: paint, fig: fig, cut: cut, pop: pop, spill: spill, fx: fx, big: big, gone: gone, begin: begin, back: back, rises: rises, sun: sun, house: house, box: box, bar: bar, disc: disc, noise: noise, clamp: clamp, mix: mix,
      quake: function (n) { sh = n; }, wipe: function () { pops.length = bits.length = 0; }, dir: function () { return d; }, now: function () { return clock; }, hand: function (b) { BLOW = b ? FIST : STEEL; } }, k0;
    var STEEL = BLOW, FIST = { S: ['straight', 45, 'hit'], G: ['knee', 28, 'gutted'], F: ['uppercut', 26, 'stagger'] };      // with his sword, and without
    for (k0 in R.Beat7.more) LIST[k0] = R.Beat7.more[k0](st, pen);      // beatings from other files (scene7_hands.js): more[n] = function (st, pen) -> function* (c). They end themselves: c.pin true leaves you on your back at his feet
    function* play(n, c) { if (n < 4) yield* begin(c); yield* LIST[n](c); if (st.marks && !st.marks.done && !c.pin) yield* home('drop', c.short); if (!(n > 3 && c.pin) && !(c.B && c.B.ok)) yield* rises(c.dead, c.short); }
    play7.pen = pen; return play7;
    function play7(n, c) {                     // whatever happens in there, the picture is given back
      var D = R.Hunt7 && R.Hunt7.demo, k = {}, i, it, r, t = 0, done = !!D, b = c.brace, B; for (i in c) k[i] = c[i]; if (b && !c.pin && !c.dead) k.B = B = { t: 0, tap: -9, n: 0 }; if (D) { if (D.beat >= 0) n = D.beat; k.short = !!D.short; } n = LIST[n | 0] ? n | 0 : 0; it = play(n, k);
      return (function* () { try { while (!(r = it.next()).done) { yield r.value; t += r.value; if (b && !b.free && b.asked() && B && !B.past) { B.n++; B.tap = t; } if (B) B.t = t; if (!done && !st.skip && t >= 3) { done = true; mark(n); } } } finally { it.return(); gone(); if (b) b.done(!!(B && B.ok)); P.hidden = V.hidden = false; P.y = V.y = 0; K.ts(1); cam.hold = null; cam.zf = 0; cam.fast = 6; } })();
    }
  }
  // Which of them have been there for longer than three seconds, in any fight
  function told() { var m = R.Game && R.Game.meta; if (!m) return null; if (!m.told || typeof m.told !== 'object') m.told = {}; return m.told; }
  function seen(n) { var t = told(); return !!(t && t['beat' + (n | 0)]); }
  function mark(n) { var t = told(); if (t) t['beat' + n] = 1; }
  R.Beat7 = { create: create, seen: seen, tap: tap, N: 4, more: R.Beat7 && R.Beat7.more || {} };      // more: 4 THROWN (scene7_hands.js), 5 (scene7_hands2.js)
})(globalThis.RIVAL = globalThis.RIVAL || {});
