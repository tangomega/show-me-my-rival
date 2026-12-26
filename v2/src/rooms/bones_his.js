// SHOW ME MY RIVAL 2.0 - the Ossuary: how he takes the wall down, the blows he wins, and how you become a part of it. See v2/LOOK.md; the words of the room (R.BonesRoom) are in bones_place.js.
// A = him, L = you, d the way from him to you. He is a mason: whatever he does to you, he is building. Every blow ends with a bone in the wall, and the bone was part of the blow.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], RED = Q.cloth, WOOD = Q.wood, KIT = R.Grit.kit, h = KIT.h, MT = R.Grit.stain.HUES[0], KS = ['S', 'G', 'F'];
  var S, k, st, cam, o, B, T = 0, bits = [];                          // bits: the bones that a move holds or throws itself
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x === 180 ? 180.4 : x); };       // exactly 180 is the eye's place at rest: bones_place.js lets go of it
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; B = R.BonesRoom; T = 0; bits.length = 0; }
  function fill(g, c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }

  // ================================================================ bodies that only this file needs (units: show/art/poses7.js). l: 0, his hands hold a bone that is drawn here
  function clip(n, dur, q, his, yours) { q.quiet = true; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // over the shoulder, into the basket; and out with it
  clip('hb_draw', [120, 90, 260], { contact: 1, snap: [0.4, 0, 0], fast: 0.05 }, [
    { h: [-1, 15.4], n: [-2, 26.6], b: 0.6, f: [6, 0], g: [-7, 0], a: [-7, 37], e: 1, l: 0, s: 110, o: [10, 20], of: 1, r: -4 }, { h: [0, 16], n: [0, 27.6], b: 0.2, f: [7, 0], g: [-7, 0], a: [2, 42], e: 1, l: 0, s: 96, o: [10, 18], of: 1, r: 2 },
    { h: [0, 14.6], n: [2, 25.6], b: -0.4, f: [8, 0], g: [-8, 0], a: [14, 25], l: 0, s: 60, o: [6, 17], of: 1, r: -4 }]);
  // a bone in both hands like a bat
  clip('hb_bat', [200, 60, 60, 340], { contact: 2, snap: [0.8, 0, 0, 0], fast: 0.03 }, [
    { h: [-4, 13.4], n: [-6, 24.4], b: 1.4, f: [10, 1], g: [-9, 0], a: [-15, 27], l: 0, s: 128, o: [-12, 25], of: 1, y: 40, r: -4 }, { h: [0, 12], n: [2, 23], b: 0, f: [11, 0], g: [-10, 0], a: [6, 20], l: 0, s: 60, o: [4, 19], of: 1, r: -6 },
    { h: [4, 11.4], n: [9, 21.6], b: -0.8, f: [14, 0], g: [-12, 0], a: [22, 21], l: 0, s: 8, o: [19, 20], of: 1, y: -34, r: -8 }, { h: [4, 11.8], n: [6, 22.6], b: 0.4, f: [14, 0], g: [-11, 0.6], a: [2, 34], e: 1, l: 0, s: 148, o: [3, 32], of: 1, y: -60, r: 4 }]);
  // down on it from above, both hands, the point first; then he crouches over it
  clip('hb_drive', [200, 60, 420], { contact: 1, snap: [0, 0, 0], fast: 0.04 }, [
    { h: [-3, 17], n: [2, 27], b: -1.4, f: [3, 11], g: [-6, 9], a: [9, 35], l: 0, s: 90, o: [9, 31], of: 1, r: -24 }, { h: [-3, 8.6], n: [3, 18], b: -1.8, f: [6, 0], g: [-10, 0], a: [12, 17], l: 0, s: 90, o: [12, 13], of: 1, r: -26 }, { h: [-3, 8], n: [3, 17], b: -1.8, f: [6, 0], g: [-10, 0], a: [12, 16], l: 0, s: 90, o: [12, 12], of: 1, r: -30 }]);
  // both hands out before him with something between them; turned like a crank
  clip('hb_hold', [240, 240], { loop: true, fast: 0.05 }, [
    { h: [-2, 12.6], n: [0, 23.6], b: 0, f: [9, 0], g: [-10, 0], a: [16, 25], l: 0, s: 70, o: [16, 19], of: 1, r: -6 }, { h: [-2, 12.2], n: [0, 23.2], b: 0, f: [9, 0], g: [-10, 0], a: [16, 24.6], l: 0, s: 70, o: [16, 18.6], of: 1, r: -8 }]);
  clip('hb_crank', [70, 70, 70, 70], { loop: true, fast: 0.03 }, [0, 1, 2, 3].map(function (i) { var c = M.cos(i * PI / 2), s = M.sin(i * PI / 2); return { h: [-1 + c, 12.4 + s], n: [2 + 2 * c, 23.4 + s], b: 0, f: [10, 0], g: [-10, 0], a: [16 + 4 * c, 24 + 7 * s], l: 0, s: 70, o: [16 - 3 * c, 21 - 5 * s], of: 1, r: -4 }; }));
  // he shows you the basket; then the bow, as deep as a mason bows: to lift
  clip('hb_bow', [260, 60, 420], { contact: 1, snap: [0, 0, 0], fast: 0.06 }, [
    { h: [0, 15.6], n: [2, 26.4], b: -0.4, f: [6, 0], g: [-6, 0], a: [6, 14], l: 0, s: 0, o: [7, 15], of: 1, r: -10 }, { h: [-5, 13], n: [9, 14], b: -2.4, f: [6, 0], g: [-7, 0], a: [12, 3], l: 0, s: 0, o: [9, 4], of: 1, r: -40 }, { h: [-5, 13.4], n: [9, 15], b: -2.2, f: [6, 0], g: [-7, 0], a: [12, 4], l: 0, s: 0, o: [9, 5], of: 1, r: -34 }]);
  // by both hands from something over him, legs long
  clip('hb_hang', [120, 120], { loop: true, fast: 0.05 }, [
    { h: [1, 16], n: [0, 28], b: -0.8, f: [-2, 0], g: [-4, 1], a: [1, 45], e: 1, l: 0, s: 90, o: [-2, 45], oe: 1, of: 1, r: 0 }, { h: [1.4, 16], n: [0, 28], b: -1, f: [-3, 0.6], g: [-5, 2], a: [1, 45], e: 1, l: 0, s: 90, o: [-2, 45], oe: 1, of: 1, r: 4 }]);
  // held out between two fingers: this one? And let go
  clip('hb_offer', [160, 500], { loop: true, loopFrom: 1, fast: 0.07 }, [{ h: [-1, 15], n: [0, 26.4], f: [6, 0], g: [-7, 0], a: [12, 22], l: 0, s: 90, o: [-5, 14], r: 0 }, { h: [-1, 15.4], n: [0.6, 26.8], f: [6, 0], g: [-7, 0], a: [17, 27], l: 0, s: 90, o: [-5, 14], r: 4 }]);
  // up and out of the air with it, not looking; and back behind him into the wall
  clip('hb_snatch', [80, 260], { contact: 0, fast: 0.04 }, [{ h: [0, 16.6], n: [0, 28], b: 0.6, f: [7, 0], g: [-7, 0], a: [6, 45], e: 1, l: 0, s: 40, o: [6, 16], of: 1, r: 2 }, { h: [0, 15.6], n: [0, 27], b: 0.4, f: [7, 0], g: [-7, 0], a: [5, 41], e: 1, l: 0, s: 60, o: [6, 16], of: 1, r: 0 }]);
  clip('hb_behind', [90, 420], { contact: 1, snap: [0.5, 0], fast: 0.04 }, [{ h: [-1, 15.6], n: [-1, 27], b: 0.6, f: [7, 0], g: [-7, 0], a: [-6, 34], e: 1, l: 0, s: 120, o: [8, 16], of: 1, r: 0 }, { h: [-2, 15], n: [-2.6, 26.4], b: 0.8, f: [7, 0], g: [-8, 0], a: [-17, 27], l: 0, s: 160, o: [8, 16], of: 1, r: 0 }]);
  clip('hb_rest', [700, 700], { loop: true, fast: 0.12 }, [{ h: [0, 15.8], n: [1, 27], f: [5, 0], g: [-6, 0], a: [6, 13], l: 0, s: 0, o: [-3, 13], r: -4 }, { h: [0, 15.6], n: [1.2, 26.6], f: [5, 0], g: [-6, 0], a: [6, 13], l: 0, s: 0, o: [-3, 13], r: -8 }]);
  // bent over a heap with his back to us, so that only the basket is seen
  clip('hb_heap', [900, 900], { loop: true, fast: 0.12 }, [{ h: [-4, 6.4], n: [4, 13.4], b: -2.4, f: [4, 0], g: [-8, 0], a: [12, 3], l: 0, s: 0, o: [9, 3], of: 1, r: -44 }, { h: [-4, 6.6], n: [4, 13.8], b: -2.3, f: [4, 0], g: [-8, 0], a: [12, 3.4], l: 0, s: 0, o: [9, 3], of: 1, r: -46 }]);
  // you: flat on the wall with your back; stood into it like a thing; hung on a thread
  clip('hb_splay', [60, 600], { loop: true, loopFrom: 1, fast: 0.02 }, null, [{ h: [0, 12], n: [0, 20], b: 0.8, f: [12, 5], g: [-12, 6], a: [13, 33], e: 1, l: 0, o: [-13, 33], oe: 1, fg: 1, r: 26 }, { h: [0, 11], n: [0, 18.6], b: 0.4, f: [11, 2], g: [-12, 3], a: [14, 28], e: 1, l: 0, o: [-14, 27], oe: 1, fg: 1, r: -18 }]);
  clip('hb_still', [900, 900], { loop: true, fast: 0.12 }, null, [{ h: [0, 10.8], n: [0.6, 19.8], b: -0.2, f: [3, 0], g: [-3, 0], a: [3, 10], l: 0, o: [-2.4, 10], r: -10 }, { h: [0, 10.7], n: [0.8, 19.5], b: -0.3, f: [3, 0], g: [-3, 0], a: [3, 9.8], l: 0, o: [-2.4, 10], r: -14 }]);
  clip('hb_pulled', [110, 110], { loop: true, fast: 0.04 }, null, [{ h: [-1, 9], n: [-6, 16.6], b: 1.6, f: [7, 2], g: [3, 0], a: [3, 21], l: 0, o: [2, 13], of: 1, r: 16 }, { h: [-1, 9.4], n: [-6.4, 16.8], b: 1.8, f: [8, 3], g: [3, 1], a: [4, 18], l: 0, o: [3, 14], of: 1, r: 22 }]);
  clip('hb_grip', [140, 500], { loop: true, loopFrom: 1, fast: 0.06 }, null, [{ h: [0, 10.8], n: [1, 19.6], b: -0.2, f: [3, 0], g: [-3, 0], a: [6, 14], l: 0, o: [5, 11], of: 1, r: 4 }, { h: [0.6, 10.6], n: [2, 19.2], b: -0.6, f: [3, 0], g: [-3, 0], a: [9, 17], l: 0, o: [8.6, 12], of: 1, r: 12 }]);

  // ================================================================ bones in his hands and in the air. a: degrees, 0 lying, 90 upright
  function bone(q) { q.a = q.a || 0; q.side = q.side || 'r'; q.len = q.len || 41; bits.push(q); return q; }
  function gone(q) { var i = bits.indexOf(q); if (i >= 0) bits.splice(i, 1); }
  // held by a at its end (mid: at its middle); with add degrees more than the hand says
  function held(a, mid, add) { return bone({ of: a, mid: mid ? 0 : 0.34, add: add || 0 }); }
  function hand(q) { var r = q.of.rig7 && q.of.rig7.hist, f = q.of.flip ? -1 : 1, a; if (!r) return; a = (r[2] + q.add) * PI / 180; q.a = f > 0 ? r[2] + q.add : 180 - r[2] - q.add; q.x = q.of.x + f * (r[0] + M.cos(a) * q.len * q.mid); q.y = q.of.y - r[1] - M.sin(a) * q.len * q.mid; }
  function throwTo(q, x, y, sec, up, spin, e) { if (q.of) hand(q); q.of = null; q.fly = { x: q.x, y: q.y, a: q.a, X: x, Y: y, t: 0, d: sec, up: up || 0, s: spin || 0, e: e || k.eLin }; return q; }
  function drop(q, vx, vy, va) { if (q.of) hand(q); q.of = q.fly = null; q.vx = vx; q.vy = vy; q.va = va || 0; q.free = true; }
  function step(dt) {
    var i, q, f, u; T += dt;
    for (i = 0; i < bits.length; i++) {
      q = bits[i]; if (q.of) hand(q);
      else if (q.fly) { f = q.fly; f.t = M.min(f.d, f.t + dt); u = f.e(f.t / f.d); q.x = f.x + (f.X - f.x) * u; q.y = f.y + (f.Y - f.y) * u - 4 * f.up * u * (1 - u); q.a = f.a + f.s * u; if (f.t >= f.d) q.fly = null; }
      else if (q.free) { q.vy += 560 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y > -3) { q.y = -3; if (q.vy > 60) sfx('land', 1.6, 0.4); q.vy *= -0.35; q.vx *= 0.5; q.va *= 0.3; if (M.abs(q.vy) < 25) { q.free = false; q.a = M.round(q.a / 180) * 180 + 4; } } }
    }
  }
  function show(back) { return function (g, ox, fy) { for (var i = 0; i < bits.length; i++) { var q = bits[i]; if (!q.of && !!q.back === back && q.x !== undefined) B.bone(g, q.x - ox, fy + q.y, q.a, q.len, q.side); else if (q.of && !!q.back === back) { hand(q); if (q.x !== undefined) B.bone(g, q.x - ox, fy + q.y, q.a, q.len, q.side); } } }; }
  // the niche this blow fills. i < 0: the column is full, and the bone breaks on the top one
  function hole(c, kind) { var i = B.free(S, kind); return { i: i, x: B.NX(i < 0 ? 6 + KS.indexOf(kind) : i), y: i < 0 ? -118 : B.NY(i), k: kind }; }
  // bone q goes home, in sec
  function into(n, q, sec) { if (q && q.of) hand(q); if (n.i >= 0) { B.lay(S, n.i, 'r', q ? q.x : n.x, q ? q.y : n.y, sec || 0.16); if (q) gone(q); } else if (q) { throwTo(q, n.x, n.y, sec || 0.16, 6, 400); q.back = true; } }

  // there fast, without the page turning to speed lines (the lens looks at k.go and k.lift only)
  function shoot(a, x, t, e) { a.md = 0; R.Engine.tween(a, 'x', x, t, e || 'lin'); }
  function soar(a, y, t, e) { k.halt(a); a.airborne = true; R.Engine.tween(a, 'y', y, t, e || 'out'); }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add('bones', cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.back.push(show(true)); s.fx.front.push(show(false)); s.fx.hook = function (dt) { step(dt); A.drift = L.drift = 0; };
      try { yield* fn(c, A, L, d, hole(c, cell)); } finally { bits.length = 0; [A, L].forEach(function (a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; a.hidden = false; }); A.bare = false; }
    });
  }
  function put(a, x, y) { k.halt(a); if (x !== null) a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function thud(a, v) { put(a, null, 0); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); sfx('land', 0.9 - 0.35 * v); }
  function tap(L, y, dir, v) { L.white = 30; L.hurt = 0.1; k.hold(0.03 + 0.05 * v); k.kick(dir * 5 * v, 2 * v); k.shake(1.4 + 2.6 * v); k.spark(L.x, y, 6 + 8 * v | 0, H.rad(dir, -0.4), 1.5, 250, 23, 21); sfx('hit', 1.15 - 0.35 * v, 0.7); }
  function clack(p, v) { sfx('stone', 1.9 * (p || 1), v || 0.6); sfx('tick', 0.7 * (p || 1), v || 0.6); }              // bone on bone
  function chips(x, y, n, d) { st.fx.burst('shard', x, y, n, { dir: H.rad(d, -0.6), spread: 1.6, speed: 1.4, colors: [Q.bone[2], Q.bone[4], Q.stone[4], INK] }); }
  function wide(n, x) { var r = n.i < 0 ? 2 : B.ROW(n.i); near([1.24, 1.1, 1][r], x === undefined ? n.x + (180 - n.x) * [0.3, 0.6, 1][r] : x); }      // as near as the niche allows
  function stay(x) { return H.cl(x, 104, 256); }
  // from up on the wall to the floor, from ledge to ledge, a different way for each height
  function* down(L, row, d, x) {
    var n, x0 = L.x; for (n = row - 1; n >= 0; n--) { k.play(L, n & 1 ? 'tumble' : 'flung', 0.24); shoot(L, x0 + (x - x0) * (row - n) / (row + 1), 0.17); soar(L, -B.SILL[n], 0.17, 'in'); yield 0.18; k.halt(L); sfx('land', 1.2 - n * 0.15, 0.7); sfx('stone', 1.2, 0.5); k.shake(2); chips(L.x, -B.SILL[n], 5, d); }
    k.play(L, 'launch', 0.2, 1, 3); k.hop(L, x, 4, 0.18); yield 0.18; thud(L, 0.4); L.flip = d > 0; k.play(L, 'slam', 0.24, 2, 4); yield 0.16;
  }

  // ================================================================ S: his Strike beats your Feint
  // the lowest row: no throw. The bone across your chest, he walks you backwards into the niche, and one flat boot does the rest
  function* shovedin(c, A, L, d, n, q) {
    var y = n.y + 17, x0 = A.x, w = L.x > n.x ? 1 : -1, i, p = null, u;
    near(1.2, (A.x + L.x) / 2); A.bare = true; k.play(A, 'hb_draw', 0.2); clack(1); k.play(L, 'dash', 0.1); k.go(L, x0 + d * 46, 0.2, k.eIO); yield 0.14; k.cut(L, 'feint', 0.2); sfx('dash', 1.3, 0.5); yield 0.12;
    k.play(A, 'hb_hold', 0.1); q.mid = 0; q.add = 14; k.go(A, L.x - d * 27, 0.1, k.eIn); yield 0.1; tap(L, -26, d, 0.4); clack(0.7, 1); k.play(L, 'caught', 0.2, 1, 3); yield 0.12;
    if (w * d > 0) { sfx('whoosh_f', 0.7, 0.7); u = L.x; st.top = 'r'; k.play(L, 'stagger', 0.3, 0, 1); k.go(L, u - d * 40, 0.24, k.eIO); k.go(A, u + d * 14, 0.24, k.eIO); yield 0.13; A.flip = d > 0; L.flip = d < 0; yield 0.12; }      // the niche is behind him: he turns you round by it, like a door
    p = L.x > A.x ? 1 : -1; near(1.3, n.x + (A.x - n.x) * 0.35); k.play(A, 'press', 0.2, 0, 1); A.bare = false; gone(q); q = bone({ x: 0, y: -27, a: 90, len: 34 }); S.fx.hook = (function (was) { return function (dt) { was(dt); if (q.fly || q.free) return; q.x = (A.x + L.x) / 2 + p * 3; q.y = L.y - 26; }; })(S.fx.hook);
    yield 0.1; k.play(L, 'skid', 0.3); u = M.max(0.2, M.abs(L.x - n.x) / 190); k.go(L, n.x, u, k.eIO); k.go(A, n.x - p * 30, u, k.eIO); for (i = 0; i < 3; i++) { sfx('step', 0.6 + i * 0.1, 0.8); k.puff(L.x, p * 40, false); yield u / 3; }
    k.halt(L); L.y = -9; L.airborne = true; k.play(L, 'hb_splay', 0.1); tap(L, -28, p, 0.6); sfx('stone', 0.6); chips(n.x, -26, 10, -p); k.go(A, n.x - p * 46, 0.18, k.eOut); k.play(A, 'land', 0.2); yield 0.2; sfx('silence', 1, 0.24); yield 0.12;      // it is a little too small for you
    k.cut(A, 'bigboot', 0.1); k.go(A, n.x - p * 34, 0.1, k.eIn); yield 0.1; into(n, q, 0.03); H.land(c, S, p); L.y = y; L.airborne = true; L.x = L.px = n.x; k.play(L, 'hb_splay', 0.05, 1, 1); k.ring(n.x, -28, 40, 1, 0.24, 23, 4); sfx('door_burst', 0.8, 0.8); sfx('guard_break', 0.6); chips(n.x, -28, 18, p); chips(n.x, -28, 14, -p); k.shake(6); k.hold(0.05); o.dust = 0.6; yield 0.34;
    near(1, 180); k.play(A, 'land', 0.2); k.go(A, x0, 0.34, k.eIO); A.flip = d < 0; if ((A.x - x0) * d > 0) st.top = 'r'; k.play(L, 'launch', 0.2, 1, 3); k.hop(L, stay(x0 + d * 56), 8, 0.34); yield 0.34; thud(L, 0.5); L.flip = d > 0; k.play(L, 'slam', 0.2, 2, 4); k.play(A, 'idle', 0.3); yield 0.2; k.play(L, 'rise', 0.26); yield 0.24;
  }

  // He stands a bone against the empty niche, throws you at it, and stamps the two of you in. (The lowest row: shovedin)
  add('S', 'ramhome', 'h', function* (c, A, L, d, n) {
    var y = n.y + 19, x0 = A.x, row = n.i < 0 ? 2 : B.ROW(n.i), q = held(A), t;
    if (row === 0 && n.i >= 0) { yield* shovedin(c, A, L, d, n, q); return; }
    near(1.15, (A.x + L.x) / 2); A.bare = true; k.play(A, 'hb_draw', 0.2); clack(1); k.play(L, 'dash', 0.1); k.go(L, x0 + d * 50, 0.2, k.eIO); yield 0.16; k.cut(L, 'feint', 0.24); k.go(L, x0 + d * 36, 0.2, k.eIO); sfx('dash', 1.3, 0.5); yield 0.05;
    q.back = true; throwTo(q, n.x + 5, n.y, 0.16, 5, 360); sfx('whoosh_s', 1.4, 0.7); k.play(A, 'catch', 0.2, 0, 1); yield 0.17; clack(0.7, 1); q.a = 76; k.shake(1.5); yield 0.05;                                      // past you. You look after it
    k.cut(A, 'catch', 0.06); k.go(A, L.x - d * 38, 0.06); yield 0.06; k.play(L, 'caught', 0.2, 1, 3); L.airborne = true; tap(L, -26, d, 0.4); sfx('grab', 0.8); k.lift(L, -14, 0.12, k.eOut); k.go(L, A.x + d * 28, 0.12); yield 0.18;
    k.cut(A, 'hurl', 0.2); wide(n); shoot(L, A.x - d * 22, 0.11, 'in'); yield 0.12; L.flip = d > 0; k.play(L, 'flung'); L.trail = 0.3; sfx('whoosh_s', 0.7); t = 0.2 + 0.03 * row; shoot(L, n.x, t); soar(L, y, t); yield t + 0.02;
    k.halt(L); L.airborne = true; k.play(L, 'hb_splay'); tap(L, y - 20, d, 0.9); sfx('stone', 0.6); sfx('crack', 0.8); q.a = 90; k.go(q, 0, 0); chips(n.x, y - 16, 14, -d); o.dust = 0.7; A.flip = n.x < A.x; yield 0.12;                                        // it is half in
    k.play(A, 'leap', 0.08); A.trail = 0.4; k.puff(A.x, -d * 60, true); k.hop(A, n.x - d * 21, 16 + 8 * row, 0.3, y - 2); sfx('leap', 0.8); yield 0.19; k.cut(A, 'bigboot', 0.1); sfx('silence', 1, 0.2); yield 0.1;
    into(n, q, 0.03); H.land(c, S, d); L.y = y; L.airborne = true; k.play(L, 'hb_splay', 0.05, 1, 1); k.ring(n.x, y - 20, 46, 1, 0.24, 23, 4); sfx('door_burst', 0.8, 0.8); sfx('guard_break', 0.6); chips(n.x, y - 18, 22, d); chips(n.x, y - 18, 16, -d); k.shake(6); o.dust = 1; yield 0.16;      // it is in
    A.airborne = true; k.play(A, 'flip', 0.36, 1, 5); shoot(A, stay(x0 + d * 12), 0.36); soar(A, 0, 0.36, 'in'); yield* down(L, row, d, stay(n.x + 6)); put(A, null, 0); k.play(A, 'land', 0.2); sfx('land', 1, 0.6); yield 0.1; k.play(L, 'rise', 0.28); k.play(A, 'idle', 0.3); yield 0.24;
  });

  // One bone goes up, another one is the bat: it goes through your trick, into you, and off you into the wall.
  add('S', 'batter', '', function* (c, A, L, d, n) {
    var x0 = A.x, q, w = held(A), i;
    near(1.3, x0 + d * 24); A.bare = true; k.play(A, 'hb_draw', 0.2); clack(1.2); k.play(L, 'sprint'); k.go(L, x0 + d * 70, 0.24, k.eIO); yield 0.12; q = bone({ x: x0 + d * 16, y: -44, a: 90 }); throwTo(q, x0 + d * 19, -40, 0.62, 44, 540); sfx('whoosh_f', 1.6, 0.6); yield 0.1;      // up
    k.pose(A, 'hb_bat', 0); w.mid = 0.4; k.cut(L, 'feint', 0.3); for (i = 0; i < 2; i++) { k.go(L, x0 + d * [80, 64][i], 0.15, k.eIO); L.flip = d > 0; sfx('whoosh_f', 1.2 + i * 0.2, 0.5); yield 0.17; } near(1.4, x0 + d * 30); sfx('silence', 1, 0.2);      // you go left, you go right. He looks at the bone
    k.cut(A, 'hb_bat', 0.12); k.go(A, x0 + d * 5, 0.12, k.eIn); yield 0.12; w.a = 0; k.hold(0.05); clack(0.5, 1.2); sfx('crack', 1.3); sfx('hit', 1.4, 0.7); chips(q.x, q.y, 9, d); k.punch(0.1); throwTo(q, L.x - d * 6, -20, 0.07, 0, 200); sfx('whoosh_s', 1.2); k.line(q.x, q.y, L.x, -20, 4, 0.16, 23, 21); yield 0.07;
    wide(n, (L.x + x0) / 2 + d * 10); into(n, q, 0.44); H.land(c, S, d); k.play(L, 'gutted', 0.24); L.trail = 0.3; k.hop(L, stay(L.x + d * 40), 10, 0.26); sfx('guard_break', 1.2, 0.6); yield 0.26; put(L, null, 0); sfx('step', 0.7); k.play(L, 'skid', 0.3); L.flip = d > 0; L.skid = 0.2; k.go(L, stay(L.x + d * 9), 0.24, k.eOut); yield 0.18;
    drop(w, -d * 20, -120, 300); k.play(A, 'hb_rest', 0.2); clack(0.8); k.play(L, 'crouchland', 0.24, 2, 4); yield 0.3; k.play(A, 'idle', 0.3); yield 0.14;      // he lets the bat fall like any other tool
  });

  // The wall is his stair: three ledges up, and down from the top with a bone in both hands. You are the ground it goes into.
  add('S', 'pestle', 'h', function* (c, A, L, d, n) {
    var x0 = A.x, q, i, X, cols = d < 0 ? [212, 186, 168] : [148, 174, 192];
    near(1.2, (A.x + L.x) / 2); k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, x0 + d * 34, 0.16, k.eIn); sfx('dash', 1.3, 0.5); yield 0.1; k.cut(L, 'feint', 0.1); k.play(A, 'leap', 0.1); yield 0.06; sfx('whoosh_f', 1.2, 0.5);
    near(1, 178); for (i = 0; i < 3; i++) { k.play(A, 'leap', 0.12, 1, 2); A.trail = 0.16; A.flip = d < 0; k.hop(A, cols[i], 7, 0.15, -B.SILL[i]); if (!i) { k.go(L, x0 + d * 12, 0.22, k.eOut); } yield 0.15; k.halt(A); A.airborne = true; k.play(A, 'crouchland', 0.08, 1, 2); sfx('step', 1 + i * 0.25, 1); sfx('stone', 1 + i * 0.2, 0.6); k.shake(1.2); chips(A.x, A.y, 5, i & 1 ? 1 : -1); if (i === 1) { L.flip = !L.flip; k.play(L, 'guard', 0.14, 0, 1); } yield 0.05; }      // one, two, three
    X = L.x; L.flip = d > 0; q = held(A); A.bare = true; k.play(A, 'hb_draw', 0.22); clack(0.8, 0.9); sfx('silence', 1, 0.3); yield 0.24;
    k.play(A, 'hb_drive', 0.3, 0, 0); q.len = 46; q.mid = -0.24; A.trail = 0.3; k.hop(A, X - d * 14, 26, 0.36, 0); yield 0.2; k.play(L, 'guard', 0.1, 0, 0); sfx('whoosh_s', 0.45, 0.9); yield 0.15;
    put(A, X - d * 17, 0); k.pose(A, 'hb_drive', 1); into(n, q, 0.42); H.land(c, S, d); k.play(L, 'slam', 0.05, 1, 1); L.y = 0; thud(L, 1.1); sfx('deathblow', 0.9, 0.7); sfx('stone', 0.4); k.ring(X, 0, 60, 0.24, 0.3, 23, 4); k.spark(X, -4, 14, -PI / 2, 1.8, 280, 23, 21); yield 0.2;
    k.play(L, 'slam', 0.2, 2, 3); k.play(A, 'idle', 0.4); k.go(A, x0, 0.4, k.eIO); yield 0.22; k.go(L, stay(X + d * 26), 0.34, k.eOut); k.play(L, 'tumble', 0.3, 1, 4); yield 0.3; k.play(L, 'rise', 0.24); yield 0.14;
  });

  // ================================================================ G: his Guard beats your Strike
  // You cut three times, and each time another post stands there. Then he leans on the fence.
  add('G', 'fence', 'h', function* (c, A, L, d, n) {
    var x0 = A.x, p = [], i, X, back = [0, 9, 18];
    near(1.25, x0 + d * 30); k.play(L, 'sprint'); k.go(L, x0 + d * 72, 0.2, k.eIn); sfx('dash', 1.2, 0.5); yield 0.14;
    for (i = 0; i < 3; i++) {
      X = x0 + d * (24 + 9 * i); k.cut(L, ['strike', 'slash2', 'strike'][i], 0.17); k.go(L, X + d * 38, 0.17, k.eIn); A.bare = true; k.play(A, 'axe', 0.17, 0, 2); k.go(A, x0 + d * back[i] * 0.6, 0.12); p[i] = bone({ x: X, y: -62, a: 90, len: 47 }); throwTo(p[i], X, -18, 0.14, 0, 0, k.eIn); clack(1.1 - i * 0.15); yield 0.15;
      sfx('stone', 0.8 - i * 0.1, 1); sfx('seal', 0.9 - 0.1 * i, 0.6); k.shake(2.4); k.kick(0, 3); k.puff(X, -40, false); k.puff(X, 40, false); yield 0.02; k.tink(c, 8 + i * 3, 0.6 + 0.2 * i, -30); p[i].a = 90 - d * 7; chips(X + d * 3, -30, 7, d); L.hurt = 0.06; k.go(L, L.x + d * 9, 0.1, k.eOut); yield 0.06; p[i].a = 90 + d * 3; yield 0.03;      // a post, and your blade in it
    }
    k.play(L, 'stagger', 0.3, 0, 1); k.go(L, X + d * 24, 0.2); k.play(A, 'press', 0.26, 0, 1); k.go(A, x0 - d * 6, 0.22, k.eIO); near(1.4, X); sfx('string', 0.5, 0.6); yield 0.28; sfx('silence', 1, 0.14);
    k.cut(A, 'bigboot', 0.09); k.go(A, x0 + d * 6, 0.09, k.eIn); yield 0.09; near(1, 178); for (i = 0; i < 3; i++) { p[i].back = false; throwTo(p[i], L.x + d * (4 + 14 * i), -8 - 12 * i, 0.11, 0, -d * (75 - i * 12)); } sfx('crack', 0.7); sfx('door_burst', 1.1, 0.7); k.shake(4); yield 0.1;
    into(n, p[0], 0.42); H.land(c, S, d); k.play(L, 'launch', 0.24); k.hop(L, stay(L.x + d * 34), 9, 0.24); drop(p[1], d * 60, -150, 420); drop(p[2], d * 95, -70, -300); sfx('guard_break', 0.7); clack(0.6, 1); yield 0.24; thud(L, 0.7); clack(0.9, 0.8); k.play(L, 'slam', 0.2, 2, 4); k.play(A, 'land', 0.3); yield 0.3;      // the whole fence, and you under it
    k.play(A, 'idle', 0.3); clack(1.3, 0.4); k.play(L, 'rise', 0.3); yield 0.26;
  });

  // He gives you his back, and your sword sticks in the basket. He bows: up the wall you go like a sack, and a bone goes with you and stays there.
  add('G', 'bow', '', function* (c, A, L, d, n) {
    var x0 = A.x, q, i, row = n.i < 0 ? 2 : B.ROW(n.i), y = M.min(-44, n.y + 18), top = M.max(1, row);
    near(1.35, x0 + d * 20); k.play(L, 'dash', 0.1); k.go(L, x0 + d * 52, 0.18, k.eIn); sfx('dash', 1.1, 0.5); k.play(A, 'hb_bow', 0.2, 0, 0); yield 0.1; A.flip = d > 0; sfx('curtain', 1.3, 0.5); yield 0.06; k.cut(L, 'strike', 0.13); k.go(L, x0 + d * 31, 0.13, k.eIn); yield 0.13;      // he turns away from you
    sfx('clank', 0.8); clack(0.7, 1); k.hold(0.05); k.shake(2.5); chips(x0 + d * 14, -50, 8, d); k.play(L, 'lock', 0.2); L.hurt = 0.08; k.go(A, x0 - d * 3, 0.1); yield 0.16; for (i = 0; i < 2; i++) { k.go(L, L.x + d * 4, 0.08, k.eOut); clack(1.2 + i * 0.2, 0.7); yield 0.1; k.go(L, L.x - d * 4, 0.06); yield 0.05; }      // it does not come out
    sfx('silence', 1, 0.2); near(1, 178); yield 0.08; k.cut(A, 'hb_bow', 0.07); q = bone({ x: x0 + d * 12, y: -52, a: 80 }); yield 0.05; k.play(L, 'flung'); L.trail = 0.4; sfx('whoosh_s', 0.7); clack(0.5, 1); k.go(L, n.x, 0.26, k.eLin); k.lift(L, y, 0.26, k.eOut); throwTo(q, n.x - d * 26, n.y - 14, 0.3, 12, -d * 500); yield 0.27;
    k.halt(L); L.airborne = true; into(n, q, 0.05); H.land(c, S, d); L.y = y; L.airborne = true; k.pose(L, 'flung', 3); sfx('stone', 0.5); sfx('door_burst', 1.3, 0.6); k.ring(n.x, y - 18, 40, 1, 0.22, 23, 4); chips(n.x, y - 18, 16, d); chips(n.x, y - 18, 12, -d); k.shake(5); k.kick(0, -6); o.dust = 0.9; yield 0.3;      // and there you stay for a moment
    k.play(A, 'hb_rest', 0.3); A.flip = d > 0; k.play(L, 'gutted', 0.2); yield* down(L, top, d, stay(x0 + d * 58)); clack(1.5, 0.4); A.flip = d < 0; k.play(A, 'idle', 0.3); yield 0.12; k.play(L, 'rise', 0.26); yield 0.24;      // he does not turn round until you are down
  });

  // Your sword sticks in the bone he holds out. He turns it like a crank, and you are what turns.
  add('G', 'crank', '', function* (c, A, L, d, n) {
    var x0 = A.x, q = held(A, true), X, t = 0, a, on = false, i;
    near(1.4, x0 + d * 24); A.bare = true; k.play(A, 'hb_draw', 0.2); clack(1); k.play(L, 'sprint'); k.go(L, x0 + d * 56, 0.2, k.eIn); yield 0.16; k.play(A, 'hb_hold', 0.1); k.cut(L, 'strike', 0.14); k.go(L, x0 + d * 44, 0.14, k.eIn); yield 0.14;
    k.tink(c, 9, 0.8, -36); sfx('crack', 1.4, 0.8); sfx('seal', 1.1, 0.7); chips(x0 + d * 24, -36, 8, d); k.play(L, 'lock', 0.2); yield 0.16; k.go(L, L.x + d * 4, 0.08); clack(1.3); yield 0.1; k.go(L, L.x - d * 4, 0.06); yield 0.12;      // it is stuck
    X = x0 + d * 30; k.play(A, 'hb_crank', 0, 0, 3); k.play(L, 'flung'); L.airborne = true; on = true; sfx('string', 0.6); near(1.15, X);
    S.fx.hook = (function (was) { return function (dt) { was(dt); if (!on) return; t += dt; a = M.min(4 * PI, 10 * t + 9 * t * t); q.add = a * 180 / PI; L.x = L.px = X + d * M.cos(a) * 24; L.y = M.min(0, -18 - M.sin(a) * 27 + 18 * M.max(0, 1 - t * 6)); L.airborne = true; }; })(S.fx.hook);      // round his hands, twice
    for (i = 0; t < 0.78 && i < 70; i++) { if (i % 8 === 3) { sfx('whoosh_f', 0.8 + i * 0.012, 0.7); clack(0.8 + i * 0.01, 0.4); } if (i % 12 === 9) { k.puff(X + d * 12, d * 50, true); } yield 0.0166; }
    on = false; k.halt(L); L.x = L.px = X + d * 25; L.y = -14; near(1, 178); throwTo(q, X, -60, 0.12, 0, 200); yield 0.02; into(n, q, 0.34); H.land(c, S, d); L.airborne = true; k.play(A, 'heave', 0.3, 1, 3); k.play(L, 'flung'); L.trail = 0.3; sfx('whoosh_s', 0.8); k.hop(L, stay(L.x + d * 30), 24, 0.32); yield 0.32;
    thud(L, 0.5); k.play(L, 'crouchland', 0.3, 1, 4); L.skid = 0.2; k.go(L, stay(L.x + d * 8), 0.24, k.eOut); yield 0.24; k.play(L, 'stagger', 0.44); k.go(L, L.x - d * 7, 0.3, k.eIO); k.play(A, 'idle', 0.3); yield 0.4;      // your head still turns
  });

  // ================================================================ F: his Feint beats your Guard
  // It goes past your guard, and you smile. Long bones come back.
  add('F', 'comesback', '', function* (c, A, L, d, n) {
    var x0 = A.x, q = held(A), X = L.x, i;
    near(1.15, (x0 + X) / 2); A.bare = true; k.play(A, 'hb_draw', 0.24); clack(1); k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.9, 0.6); yield 0.26; k.cut(A, 'heave', 0.12); yield 0.12; throwTo(q, X + d * 60, -58, 0.34, 8, d * -900, k.eOut); sfx('whoosh_s', 1.3); k.play(L, 'deflect', 0.2, 0, 0); near(1, (x0 + X + d * 60) / 2); yield 0.14;
    k.play(A, 'hb_rest', 0.2); L.flip = d < 0; for (i = 0; i < 2; i++) { sfx('whoosh_f', 1.2 - i * 0.2, 0.5); yield 0.12; } L.flip = d > 0; k.play(L, 'idle', 0.16); sfx('silence', 1, 0.24); throwTo(q, X + d * 7, -34, 0.34, -10, d * -1000, k.eIn); yield 0.1;      // he stands there with empty hands and waits
    k.play(A, 'claim', 0.2, 0, 1); sfx('whoosh_f', 0.9, 0.6); yield 0.14; sfx('whoosh_f', 1.3, 0.8); yield 0.1;
    if (n.i >= 0) o.wall[n.i] = 'r'; H.land(c, S, -d); if (n.i >= 0) o.wall[n.i] = null;      // the place would lay it now; he does it himself in a moment
    L.flip = d > 0; clack(0.5, 1.2); sfx('crack', 1.1); k.play(L, 'stagger', 0.3, 0, 1); throwTo(q, x0 + d * 8, -68, 0.2, 22, d * -420); k.play(L, 'gutted', 0.3); k.go(L, X - d * 14, 0.22, k.eOut); yield 0.19;      // the back of your head
    k.cut(A, 'hb_snatch', 0); q.of = A; q.fly = null; q.mid = 0.34; q.add = 0; sfx('grab', 1.2); clack(1.2); k.play(L, 'kneel', 0.24); yield 0.16; k.cut(A, 'hb_behind', 0.09); yield 0.08; into(n, q, 0.1); near(1.15, 186); yield 0.08;      // and he puts it away behind him, without looking
    k.play(A, 'idle', 0.3); k.play(L, 'rise', 0.3); k.go(L, X, 0.3, k.eIO); yield 0.26;
  });

  // He runs a bone into the wall and goes round it like a man on a high bar. Your guard waits for his hands. Here come his feet.
  add('F', 'highbar', 'h', function* (c, A, L, d, n) {
    var x0 = A.x, px = n.x, py = -76, q, w = { on: false, a: 0 }, i, X, r = 60, u, a0 = 0, O = null;
    function ring(g, ox, fy) {
      var X = px - ox, Y = fy + py, i, b, rr; if (!w.on) return; for (i = 0; i < 34; i++) { rr = 24 + (i * 7) % 36; b = w.a - (0.1 + h(i, 1, 4) * 0.9) * w.v; fill(g, i % 4 ? (i & 1 ? MT[3] : MT[5]) : RED[3], X + M.sin(b) * -d * -rr, Y + M.cos(b) * rr, 3, i % 3 ? 1 : 2); }
      if (!O) { O = document.createElement('canvas'); O.width = 360; O.height = 360; O = O.getContext('2d'); O.imageSmoothingEnabled = false; } O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, 360, 360); O.setTransform(2, 0, 0, 2, 0, 0); R.Art.live7(O, A, 90, 100, st.clock, 0, 0);
      g.save(); g.imageSmoothingEnabled = false; g.translate(X, Y); g.rotate(-w.a * d); g.drawImage(O.canvas, -90, -100 + 74, 180, 180); g.restore();
    }
    near(1.1, 190); k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.8, 0.5); q = held(A); A.bare = true; k.play(A, 'hb_draw', 0.18); clack(1); yield 0.16; A.flip = d > 0; k.play(A, 'sprint', 0.3, 0, 5); shoot(A, px + d * 12, 0.18, 'io'); X = stay(px + d * 50); k.go(L, X, 0.4, k.eIO); yield 0.16;      // he runs from you, and you go after him behind your guard
    k.play(A, 'leap', 0.1, 1, 2); k.lift(A, -28, 0.12, k.eOut); k.go(A, px, 0.12); yield 0.1; q.back = true; throwTo(q, px, py, 0.05, 0, 0); q.a = 90; yield 0.05; sfx('stone', 0.6); sfx('crack', 1.2, 0.7); k.shake(3); chips(px, py, 12, d); gone(q); i = bone({ x: px, y: py, a: 90, len: 15 });
    A.flip = d < 0; k.play(A, 'hb_hang'); k.halt(A); A.x = A.px = px; A.y = 0; A.airborne = false; near(1.12, 204); A.hidden = false; S.fx.front.unshift(ring); w.on = true; w.v = 0.3; A.hidden = true; w.a = -0.5; k.play(L, 'guard', 0.1, 1, 2);
    for (u = 0; u < 1; u += 0.0166 / 0.62) { a0 = w.a; w.a = -0.5 - 0.3 * M.sin(M.min(1, u * 4) * PI / 2) + (2 * PI + 1.62) * u * u * (1.6 - 0.6 * u); w.v = H.cl((w.a - a0) * 7, 0.2, 2.2); if (M.floor(u * 6) !== M.floor((u - 0.027) * 6)) { sfx('whoosh_f', 0.7 + u * 0.5, 0.7); clack(1.4, 0.3); } yield 0.0166; }      // once round, over the top
    w.on = false; A.hidden = false; A.x = A.px = px + d * 6; A.y = -26; A.airborne = true; k.pose(A, 'bigboot', 2); into(n, i, 0.3); H.land(c, S, d); sfx('door_burst', 1, 0.7); sfx('guard_break', 0.7); k.ring(L.x, -34, 44, 1, 0.22, 23, 4); k.shake(5);
    k.play(L, 'launch', 0.3); L.trail = 0.3; k.hop(L, stay(X - d * 0 + d * 52), 20, 0.36); A.trail = 0.2; k.hop(A, px + d * 22, 6, 0.24); yield 0.24; put(A, null, 0); k.play(A, 'crouchland', 0.24, 1, 3); sfx('land', 1, 0.7); yield 0.12; thud(L, 0.6); k.play(L, 'tumble', 0.3, 1, 4); k.go(L, stay(L.x + d * 8), 0.3, k.eOut); yield 0.3; k.play(A, 'idle', 0.3); k.play(L, 'rise', 0.26); yield 0.26;
  });

  // He holds a bone out to you and lets it fall. You look down. That was the trick.
  add('F', 'letfall', 'l', function* (c, A, L, d, n) {
    var x0 = A.x, X = L.x, q = held(A, true), x;
    near(1.35, (x0 + X) / 2); k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 1, 0.5); A.bare = true; k.play(A, 'hb_draw', 0.2); clack(1.1); k.go(A, X - d * 45, 0.3, k.eIO); yield 0.24; k.play(A, 'hb_offer', 0.2, 0, 1); near(1.6, X - d * 18); yield 0.42;      // for you
    x = X - d * 18; hand(q); throwTo(q, x, -21, 0.17, 0, 0, k.eIn); sfx('silence', 1, 0.2); k.play(L, 'guard', 0.2, 1, 3); yield 0.17; sfx('tick', 0.6, 1.2); sfx('stone', 1.6, 0.8); k.shake(1.2); k.puff(x, d * 30, false); throwTo(q, x + d * 1, -30, 0.16, 0, -d * 14, k.eOut); k.play(L, 'low', 0.16); yield 0.13;      // it stands on its end, for as long as a look takes
    k.cut(A, 'punt', 0.07); yield 0.07; throwTo(q, L.x + d * 2, -34, 0.04, 0, -d * 60); yield 0.04; wide(n, (X + n.x) / 2); into(n, q, 0.4); H.land(c, S, d); sfx('crack', 1.5); clack(0.7, 1); L.airborne = true; k.play(L, 'launch', 0.3); k.hop(L, stay(X + d * 20), 27, 0.38); yield 0.38;      // under the chin
    thud(L, 0.35); k.play(L, 'slam', 0.2, 2, 4); k.play(A, 'hb_rest', 0.24); yield 0.3; k.play(L, 'getup7', 0.34, 2, 4); k.play(A, 'idle', 0.3); yield 0.32;
  });

  // ================================================================ he comes in, and you go in
  function stage(fn, extra) {                                             // the lists of a move, for a scene
    return function* (s) {
      lend(s); var P = s.P, V = s.V, f0 = st.front, b0 = st.behind, e0 = st.each, bk = show(true), fr = show(false), X = { back: [], front: [], cover: null }, w = o.wall.slice(); s.busy = true;
      st.each = function (dt) { if (e0) e0(dt); step(dt); P.drift = V.drift = 0; }; st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); X.back.forEach(function (f) { f(g, ox, fy); }); bk(g, ox, fy); }; st.front = function (g, ox, fy) { if (X.end && !o.walled) { st.front = f0 || null; st.behind = b0 || null; st.each = e0 || null; bits.length = 0; return; } fr(g, ox, fy); X.front.forEach(function (f) { f(g, ox, fy); }); if (f0) f0(g, ox, fy); if (X.cover) X.cover(g, ox, fy); };
      try { yield* fn(P, V, X); } finally { if (extra) extra(P, V, w, function () { st.front = f0 || null; st.behind = b0 || null; st.each = e0 || null; bits.length = 0; }); }
    };
  }
  F.on('bones', {
    // The wall is full. What looks like one more heap of bones before it gets up, and has them on its back. He takes the lowest one out, and all of it comes down behind him. It was not for you. Now it will be.
    enter: stage(function* (P, V) {
      var m = S.mid, x = m + 40, q, i;
      o.wall = ['p', 'r', 'p', 'p', 'r', 'r', 'r', 'p', 'r']; o.line = null; P.free = V.free = true; P.x = P.px = m - 92; P.flip = false; V.x = V.px = x; V.flip = false; k.play(V, 'hb_heap'); near(1.02, m); cam.foc = m; k.play(P, 'walk'); k.go(P, m - 40, 1.3, k.eLin); for (i = 0; i < 4; i++) { yield 0.3; sfx('step', 0.8 + (i & 1) * 0.1, 0.6); if (i & 1) { clack(1.9 - i * 0.1, 0.7); k.lift(V, -3, 0.05); chips(x, -14, 3, -1); yield 0.06; k.lift(V, 0, 0.05); k.go(V, x + (i > 1 ? 0 : 2), 0.05); } }
      k.play(P, 'stand', 0.3); yield 0.3; clack(1.4, 0.6); near(1.3, m + 14); yield 0.3; sfx('curtain', 0.6, 0.5); k.play(V, 'hb_rest', 0.5); for (i = 0; i < 4; i++) { clack(1.5 - i * 0.18, 0.5); yield 0.12; } k.play(P, 'guard', 0.3, 0, 1); yield 0.3;      // the heap gets up
      V.flip = true; clack(1, 0.7); yield 0.6; near(1.1, m + 6); k.play(V, 'hb_behind', 0.3); V.flip = true; k.go(V, 224, 0.3, k.eIO); yield 0.34; sfx('grab', 0.7); sfx('stone', 1.4, 0.7); k.shake(1.2);                                       // one hand back, on the lowest
      o.wall[2] = null; q = held(V); q.side = 'p'; k.play(V, 'hb_behind', 0.4, 1, 1); k.go(V, 214, 0.4, k.eIO); sfx('string', 0.5, 0.7); yield 0.3; k.play(V, 'hb_offer', 0.3); yield 0.3; sfx('silence', 1, 0.6); near(1, m); yield 0.5; sfx('crack', 0.6, 0.9); chips(180, -90, 6, 1); yield 0.4;      // and nothing happens
      B.fall(S); sfx('thunder', 0.8, 0.7); k.play(P, 'skid', 0.3); k.go(P, m - 58, 0.4, k.eOut); for (i = 0; i < 9; i++) { k.shake(4 - i * 0.3); k.puff(130 + 100 * h(i, 3, 7), i & 1 ? 60 : -60, true); sfx('land', 1.3 - i * 0.05, 0.6); if (i % 3 === 0) sfx('stone', 0.6 + i * 0.07, 0.8); yield 0.13; }      // he has not even turned his head
      yield 0.5; clack(0.8, 0.5); throwTo(q, V.x + 6, -58, 0.42, 34, 720); k.play(V, 'hb_draw', 0.4, 1, 1); sfx('whoosh_f', 1.4, 0.5); yield 0.42; gone(q); clack(0.9, 1); sfx('seal', 0.9, 0.6); k.shake(1.5); near(1.2, m); k.play(V, 'idle', 0.4); k.go(V, m + 38, 0.3, k.eIO); k.play(P, 'idle', 0.2); k.go(P, m - 38, 0.4, k.eIO); yield 0.8;      // up, and home into the basket
    }, function (P, V, w, clear) { clear(); o.wall = w; o.falling = 0; o.line = null; [P, V].forEach(function (a) { k.halt(a); a.y = 0; a.airborne = a.free = a.hidden = false; }); P.x = P.px = S.mid - 38; V.x = V.px = S.mid + 38; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6; }),

    // You become the next stone. By his line: the three bones pull you in by their red threads, come out of the wall and close it. By health: he puts you there with his own hands.
    // Then the eye goes back, and it was one niche of a wall without end, and in every one of them stands a brown hood.
    lost: stage(function* (P, V, X) {
      var ln = o.line && o.wall[o.line[0]] === 'r' ? o.line.slice() : null, d = P.x < V.x ? -1 : 1, i, n, q, NXX = 180, tw = [], door = { k: 0 }, bars = [], x, sw = { on: false }, z = { k: 0, lit: 0, t: 0, on: false };
      function thread(g, x0, y0, x1, y1, sag, w) { var l = M.max(1, M.hypot(x1 - x0, y1 - y0)), i, u; for (i = 0; i < l; i++) { u = i / l; fill(g, INK, x0 + (x1 - x0) * u - 1, y0 + (y1 - y0) * u + M.sin(u * PI) * sag - 1, w + 2, w + 2); } for (i = 0; i < l; i++) { u = i / l; fill(g, h(i >> 2, 1, M.floor(T * 6) % 3) > 0.7 ? RED[4] : RED[3], x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + M.sin(u * PI) * sag, w, w); } }
      X.back.push(function (g, ox, fy) {                                   // the niche in the middle, broken up as high as you are
        if (door.k <= 0) return; var hh = 49 * door.k, y, w, v = M.floor(T * 6) % 3, e; for (y = 0; y < hh; y++) { e = h(y >> 1, v, 41); w = 17 - (y > hh - 5 ? (y - hh + 5) * 1.6 : 0); fill(g, INK, NXX - ox - w - 4, fy - 12 - y, w * 2 + 8, 1); fill(g, door.lit ? (e > 0.92 ? MT[4] : MT[5]) : MT[2], NXX - ox - w + (e > 0.6), fy - 12 - y, w * 2 - (e < 0.3), 1); } fill(g, MT[6], NXX - ox - 18, fy - 12, 36, 2); });
      X.front.push(function (g, ox, fy) { tw.forEach(function (t) { if (t.k > 0) thread(g, t.x - ox, fy + t.y, t.x + (P.x - t.x) * t.k - ox, fy + t.y + (P.y - 20 - t.y) * t.k, t.sag, 1); }); if (sw.on) { for (var j = 0; j < 27; j++) fill(g, j < 6 ? WOOD[2] : j < 8 ? MT[4] : h(j, 0, 4) > 0.2 ? MT[6] : MT[4], sw.x - ox + M.cos(sw.a) * (13 - j) - 1, fy + sw.y - M.sin(sw.a) * (13 - j), j > 5 && j < 8 ? 5 : 2, 2); } });
      k.halt(P); k.halt(V); P.free = V.free = true; P.y = V.y = 0; P.airborne = V.airborne = false; x = P.x; P.flip = d > 0; k.play(P, 'kneel', 0.3); V.flip = V.x > 180; k.play(V, 'hb_rest', 0.3); near(1, 180); sfx('silence', 1, 0.5); yield 0.3;
      sw.on = true; sw.x = 180 + d * 40; sw.y = -12; sw.a = PI / 2 + 0.16; P.x = P.px = x; k.play(P, 'hb_pulled', 0.2, 0, 0); sfx('clang', 0.7, 0.5); k.play(P, 'kneel', 0.1); yield 0.25;
      if (ln) {
        k.play(V, 'claim', 0.4); k.go(V, 180 - d * 62, 0.6, k.eIO); yield 0.4;
        for (i = 0; i < 3; i++) { q = { x: B.NX(ln[i]), y: B.NY(ln[i]), k: 0, sag: 14 }; tw.push(q); sfx('string', 0.6 + i * 0.25, 1); clack(1 + i * 0.2, 0.8); for (n = 1; n <= 5; n++) { q.k = n / 5; yield 0.022; } P.hurt = 0.1; k.shake(1.5 + i); k.kick(d * 2, -1); sfx('yank', 0.8 + i * 0.15, 0.6); yield 0.17; }      // one, two, three
        sfx('silence', 1, 0.3); yield 0.3; tw.forEach(function (t) { t.sag = 0; }); k.play(P, 'hb_pulled'); P.airborne = true; sfx('string', 0.35, 1); for (i = 0; i < 3; i++) { k.go(P, P.x - (P.x - 180) * 0.12, 0.1, k.eOut); k.lift(P, -2 - 2 * i, 0.1); k.shake(2); yield 0.13; }
        if (o.wall[1] && ln.indexOf(1) < 0) B.loose(S, 1, -d * 40); k.go(P, 180, 0.26, k.eIn); k.lift(P, -12, 0.26, k.eIn); sfx('whoosh_s', 0.5); yield 0.25;
      } else {
        k.play(V, 'walk'); V.flip = d < 0; k.go(V, x - d * 34, M.max(0.4, M.abs(x - d * 34 - V.x) / 60), k.eLin); yield M.max(0.4, V.md); k.cut(V, 'catch', 0.2); yield 0.2; sfx('grab', 0.7); k.play(P, 'caught'); P.airborne = true; k.lift(P, -17, 0.3, k.eIO); k.go(P, V.x + d * 28, 0.3); near(1.3, V.x + d * 14); yield 0.6; x = 180 - d * 48; i = M.max(0.3, M.abs(x - V.x) / 90); k.go(P, x + d * 28, i, k.eIO); k.go(V, x, i, k.eIO); near(1.2, 180); for (n = 0; n < 3; n++) { sfx('step', 0.6, 0.8); yield i / 3; }      // he looks at you as one looks at a stone: will it fit
        if (o.wall[1]) B.loose(S, 1, -d * 40); near(1, 180); k.cut(V, 'hurl', 0.24); if ((180 - V.x) * d < 0) V.flip = !V.flip; yield 0.2; k.play(P, 'flung', 0.2); k.go(P, 180, 0.17, k.eLin); k.lift(P, -12, 0.17, k.eIn); sfx('whoosh_s', 0.5); yield 0.17;
      }
      door.k = 1; door.lit = 1; k.halt(P); P.x = P.px = 180; P.y = -12; P.airborne = true; tw.length = 0; k.play(P, 'hb_splay', 0.1); P.white = 40; sfx('door_burst', 0.6); sfx('stone', 0.4); sfx('hit', 0.6); k.shake(7); k.hold(0.08); chips(180, -50, 22, 1); chips(180, -50, 22, -1); o.dust = 1; near(1.08, 180); yield 0.5; k.play(P, 'hb_still', 0.4); P.flip = d < 0;      // your size. It was always your size
      for (i = 0; i < 3; i++) {
        q = bone({ a: 132, len: 45 }); if (ln) { q.x = B.NX(ln[i]); q.y = B.NY(ln[i]); o.wall[ln[i]] = null; if (!i) o.line = null; } else { k.play(V, 'hb_draw', 0.2); if (!i) k.go(V, 180 - d * 58, 0.2, k.eIO); yield 0.12; q.x = V.x; q.y = -66; } clack(0.9, 0.8); sfx('whoosh_f', 0.9 - i * 0.1, 0.8); throwTo(q, 180, [-21, -34, -57][i], 0.34, ln ? -12 : 14, ln ? 540 : 360, k.eIn); if (!ln) { yield 0.06; k.play(V, 'heave', 0.2, 1, 2); } yield 0.33;
        q.fly = null; q.x = 180; q.y = [-21, -34, -57][i]; q.a = [171, 186, 176][i]; bars.push(q); sfx('seal', 0.8 - i * 0.14, 1); sfx('stone', 0.7 - i * 0.12, 1); sfx('big_bell', 0.6 - i * 0.08, 0.3 + i * 0.15); k.shake(3 + i * 1.5); k.kick(0, 3); chips(180 + (i - 1) * 12, q.y, 9, i & 1 ? 1 : -1); if (i === 1) { k.play(P, 'hb_grip', 0.2); P.flip = V.x < 180; } yield [0.2, 0.16, 0.4][i];
      }      // three bones, and it is closed
      k.play(V, 'walk'); V.flip = d < 0; x = sw.x - d * 17; V.flip = x < V.x; st.top = 'r'; k.go(V, x, M.abs(x - V.x) / 80, k.eLin); near(1.25, 180 + d * 8); yield M.abs(x - V.x) / 80; k.play(V, 'hb_offer', 0.24); V.flip = d < 0; yield 0.24; sfx('draw', 0.8, 0.8); for (i = 1; i <= 7; i++) { sw.y = -12 - 7 * i; sw.a = PI / 2 + 0.16 + i * 0.25; sw.x = V.x + d * (17 - 5 * i / 1.6); yield 0.03; } sw.on = false; clack(0.6, 1); k.shake(1); k.play(V, 'hb_rest', 0.3); yield 0.2;      // your sword goes in with the others. It is about as long
      V.flip = d > 0; k.play(V, 'walk'); k.go(V, V.x + (d > 0 ? 110 : -110), 2.2, k.eLin); near(1, 180); yield 0.3; door.lit = 0; sfx('candle_out', 0.6); yield 0.4;
      // the wall
      // one field of it with a man in it, painted once, three drawings: niche, hood, three bones. Two sizes, so that it stays torn ink far off too
      var CELL = {}; function field(me, d, v) {
        var q = me + '_' + d + v, cv = CELL[q], g, i, j, e, w; if (cv) return cv; cv = CELL[q] = document.createElement('canvas'); cv.width = 54 * d; cv.height = 44 * d; g = cv.getContext('2d'); g.scale(d, d); B.stone(g, 0, 0, 54, 44, d > 1); if (me) B.cell(g, 27, 44, 40, 35, 1);
        if (d < 2) {                                                       // far off: a dark hole, a hood, two bones. No more than that can be read
          for (i = 0; i < 36; i++) { e = (h(i, v, 54) - 0.5) * 3; if (!me) { g.fillStyle = R.Pal.hex[INK]; g.fillRect(8 + e, 9 + i, 38, 1); } if (i < 9) continue; w = i < 22 ? 4 + (i - 9) * 0.5 : 11 + (i - 22) * 0.1; g.fillStyle = R.Pal.hex[INK]; g.fillRect(27 - w - 3, 9 + i, w * 2 + 6, 1); g.fillStyle = R.Pal.hex[WOOD[me ? 5 : h(i, v, 52) < 0.2 ? 2 : 3]]; g.fillRect(27 - w, 9 + i, w * 2, 1); }
          for (i = 0; i < 2; i++) { j = i ? 11 : 38; g.fillStyle = R.Pal.hex[INK]; g.fillRect(4, j - 2, 46, 6); g.fillStyle = R.Pal.hex[MT[me ? 6 : i ? 3 : 4]]; g.fillRect(5, j - 1 + (v & 1), 44, 3); } return cv;
        }
        for (i = 0; i < 25 * d; i++) { j = i / d; e = (h(i >> 1, v, 51) - 0.5) * 2; w = j < 10 ? 2 + M.sqrt(j) * 1.7 : 5 + (j - 10) * 0.3; g.fillStyle = R.Pal.hex[INK]; g.fillRect(27 - w - 2, 18 + j, w * 2 + 4, 1 / d); g.fillStyle = R.Pal.hex[WOOD[h(i, v, 52) < 0.25 ? 2 : me ? 4 : 3]]; g.fillRect(27 - w + e * 0.5, 18 + j, w * (h(i, v, 53) < 0.3 ? 1.3 : 1.8), 1 / d); if (j > 3 && j < 9) { g.fillStyle = R.Pal.hex[INK]; g.fillRect(26, 18 + j, 5, 1 / d); } }
        B.bone(g, 27, 40, 171, 46, 'r'); B.bone(g, 27, 32, 184, 46, 'r'); B.bone(g, 27, 15, 175, 46, 'r'); return cv;
      }
      function cells(g, ox, fy) {
        var s = M.pow(0.37, z.k), W = 54 * s, Hh = 44 * s, H0 = R.Engine.H, cx = 90, cy = fy - 12 + (H0 * 0.56 - fy + 12) * M.min(1, z.k * 1.2), c, r, X, Y, a = M.ceil(90 / W) + 1, b = M.ceil(H0 / Hh) + 1, v = M.floor(T * 6) % 3, D, on, me, t, d = s > 0.62 ? 2 : 1; fill(g, INK, 0, 0, 180, H0); g.imageSmoothingEnabled = false;
        for (r = -b; r <= b; r++) { Y = cy - r * Hh; if (Y < 0 || Y - Hh > H0) continue; for (c = -a; c <= a; c++) {
          X = cx + c * W; me = !c && !r; D = M.hypot(c, r * 0.85); t = c === 1 && !r; on = !t && (me || z.lit > D + h(c + 60, r + 60, 8) * 2.4); var x0 = M.round(X - W / 2), y0 = M.round(Y - Hh), w = M.round(X + W / 2) - x0, hh = M.round(Y) - y0;
          if (on) g.drawImage(field(me ? 1 : 0, d, (v + (c * 7 + r * 3 + 300) % 3) % 3), x0, y0, w, hh); else B.stone(g, x0, y0, w, hh, d > 1); if (t && z.next >= 1) B.cell(g, X, Y, 40 * s, 35 * s, 1);      // the one beside yours is empty, and the light is on
        } }
      }
      z.next = 0; z.on = true; o.walled = true; X.end = true; X.cover = cells; sfx('big_bell', 0.4, 0.9); near(1, 180); yield 0.2; for (i = 0; i <= 112; i++) { n = i / 112; z.k = n * n * (3 - 2 * n); z.lit = i < 16 ? 0 : M.pow((i - 16) / 96, 1.7) * 36; if (i % 14 === 6) { sfx('ember', 1.3 - n * 0.7, 0.3 + n * 0.3); clack(1.6 - n, 0.3 + 0.3 * n); } if (i === 50 || i === 92) sfx('bell_far', 0.6 - n * 0.2, 0.6); yield 0.0166; }
      sfx('silence', 1, 0.4); yield 0.3; z.next = 1; sfx('tick', 0.5, 1.2); sfx('big_bell', 0.3, 0.7); yield 0.8;
    }, null)
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
