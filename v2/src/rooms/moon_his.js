// The Blood Moon: the blows he lands on you, the three ties, how you lose, and which sign the moon shows next. The words used here (R.MoonKit) are explained in moon_place.js.
// He weighs nothing: he floats long, comes down at once and makes no sound. You have weight: whatever he lets go of falls, and is heard. The sentence above a move says what it is.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Rig7.BODY.moon7) return;
  var F = R.Fort, H = F.H, M = Math, PI = M.PI, P7 = R.Pal.R7, INK = P7.night[0], BONE = P7.bone, MK, k, o, cam, st, S;
  function lend(s) { S = s; k = s.kit; o = s.o; st = s.st; cam = k.cam; MK = R.MoonKit; }
  function sfx(n, p, v) { H.sfx(n, p, v); }

  // ---------------------------------------------------------------- poses of their own, in your units (hip 10.4, neck 18.8)
  var PP = R.Rig7.POSE.player; function clip(n, dur, q, list) { q.quiet = true; R.Rig7.clip(n, dur, q); PP[n] = list; }
  // he comes down over his own blade: knees up, both hands on the hilt, the point far below him
  clip('mh_plunge', [300, 300], { loop: true, fast: 0.03 }, [
    { h: [-2, 11], n: [2.4, 19], b: -1.2, f: [4, 15], g: [-3, 17], a: [6, 17], s: -90, u: [1], r: -30 },
    { h: [-2, 11.4], n: [2.6, 19.2], b: -1.4, f: [3, 16], g: [-4, 18], a: [6, 17.4], s: -90, u: [1], r: -36 }]);
  // one long arm down, two fingers closed on what is under him
  clip('mh_haul', [400, 400], { loop: true, fast: 0.08 }, [
    { h: [-1, 8], n: [3, 16], b: -1.2, f: [-3, 5], g: [-9, 7], a: [-9, 14], s: 214, o: [5, 2], fg: 2, r: -30 },
    { h: [-1, 8.4], n: [3.2, 16.4], b: -1, f: [-4, 6], g: [-10, 8], a: [-10, 15], s: 210, o: [5, 2.4], fg: 2, r: -36 }]);
  // he puts the point into the grass before him, as one puts a pen on paper
  clip('mh_pen', [120, 140, 400], { fast: 0.05, contact: 1 }, [
    { h: [-1, 10.4], n: [1, 18.8], f: [6, 0], g: [-6, 0], a: [4, 18], s: 20, o: [-5, 12], r: -10 },
    { h: [2, 8.6], n: [6.4, 15.6], b: -1.4, f: [9, 0], g: [-8, 0], a: [12, 7], s: -62, o: [-7, 13], r: -10 },
    { h: [2, 8.4], n: [6.4, 15.2], b: -1.4, f: [9, 0], g: [-8, 0], a: [12, 6], s: -60, o: [-7, 13], r: 4 }]);
  // he streams out straight from what he holds, like a flag
  clip('mh_flag', [170, 170, 170, 170], { loop: true, fast: 0.08 }, [0, 1, 2, 3].map(function (i) { var w = M.sin(i * PI / 2); return { h: [-12, 5 + w * 0.8], n: [-3.6, 6.6 - w * 0.6], b: w * 1.6, f: [-32, 13 - w * 2.4], g: [-30, 10 + w * 2.4], a: [8, 6], s: 60, u: [1], r: -70 }; }));
  // your blade held out flat, and something stands on it
  clip('mh_under', [90, 260, 260], { fast: 0.05, contact: 0 }, [
    { h: [0, 7.6], n: [3, 15], b: -0.8, f: [9, 0], g: [-9, 0], a: [12, 11], s: 0, u: [1], r: 4 },
    { h: [-1, 6.2], n: [1.4, 13.6], b: 0.6, f: [9, 0], g: [-10, 0], a: [11, 10], s: 2, u: [1], r: 34 },
    { h: [-1.4, 5.8], n: [1, 13], b: 0.8, f: [9, 0], g: [-10, 0], a: [11, 9.6], s: 0, u: [1], r: 40 }]);
  // you look down at yourself: nothing has touched you
  clip('mh_what', [120, 400], { fast: 0.06 }, [
    { h: [-0.6, 9.8], n: [1, 18], f: [6, 0], g: [-6, 0], a: [8, 9], s: -50, o: [4, 12], r: -20 },
    { h: [-1.6, 9], n: [1.4, 16.8], b: -1.4, f: [6, 0], g: [-7, 0], a: [9, 7], s: -64, o: [3, 9], of: 1, r: -48 }]);

  // ---------------------------------------------------------------- small words
  function up(a, y, sec, e) { k.lift(a, y, sec, e); a.airborne = false; }                       // for him: no thud, no dust
  function put(a, x, y) { k.halt(a); if (x !== null) a.x = a.px = x; a.y = y; a.airborne = false; a.land = ''; }
  function hill(a, x, y) { o.far = 0; S.P.hidden = S.V.hidden = st.empty = false; if (a) { put(a, x, y); cam.foc = H.cl(x, 90, 270); cam.look = 0; } }        // cut: back to the hill. Bodies are there in the same picture
  function thud(L, v, at) { L.y = 0; L.airborne = false; k.halt(L); L.land = ''; MK.touch(S, at === undefined ? L.x : at, 0.9 + v, 6 + 16 * v | 0); k.shake(2 + 4 * v); k.kick(0, 5 * v); sfx('land', 0.95 - 0.35 * v); if (v > 0.6) k.hit.dust(L.x, 0, v); }
  function tap(L, y, d, v) { L.white = 30; L.hurt = 0.1; k.hold(0.03 + 0.04 * v); k.kick(d * 4 * v, 2 * v); k.shake(1.5 + 2.5 * v); k.blood(L.x, y, 3 + 6 * v | 0, H.rad(d, -0.5)); k.spark(L.x - d * 5, y, 6 + 8 * v | 0, H.rad(d, -0.4), 1.4, 230, 23, 19); }
  function side(a) { return a === S.V ? 'r' : 'p'; }
  function scar(kind, a) { bare(false); if (o.sign === kind && o.cut.length < 5) { MK.slice(S, side(a)); sfx('stone', 0.5, 0.7); sfx('crack', 0.7, 0.4); } }        // the shown sign was landed: it goes out of the moon
  function bare(on) { o.hush = on ? 1 : 0; }                                         // the scar goes out for a while: what is black needs a clean moon
  function face(A, L) { A.flip = L.x < A.x; }
  function in_(x) { return H.cl(x, 34, 326); }
  function* slide(L, d, x, t) { k.halt(L); L.y = 0; L.flip = d > 0; k.play(L, 'crouchland', 0.12, 1, 2); k.go(L, x, t, k.eOut); for (var i = 0; i < 5; i++) { MK.scatter(S, L.x + d * 8, -2, 3, H.rad(d, -0.7), 110); yield t / 5; } k.play(L, 'land', 0.2); }      // through the flowers, one hand down
  function* roll(L, d, x) { k.halt(L); L.y = 0; L.flip = d > 0; k.play(L, 'flip', 0.32, 1, 5); k.hop(L, x, 12, 0.32); yield 0.34; }
  function ln(g, c, x0, y0, x1, y1, w) { var dx = x1 - x0, dy = y1 - y0, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i; g.fillStyle = R.Pal.hex[c]; for (i = 0; i <= n; i++) g.fillRect(M.round(x0 + dx * i / n - w / 2), M.round(y0 + dy * i / n - w / 2), M.max(1, M.round(w)), M.max(1, M.round(w))); }
  function add(cell, id, who, flags, fn) { F.add('moon', cell, id, who, flags, function* (c, A, L, d, s) { lend(s); cam.fast = 8; try { yield* fn(c, A, L, d); } finally { s.o.hush = 0; if (!s.finish) s.o.far = 0; s.o.shade = 1; s.o.wind = 0.25; s.P.gone = s.V.gone = false; [A, L].forEach(function (a) { k.halt(a); if (a.y < 0) { a.y = 0; a.airborne = false; } }); } }); }

  // ================================================================ S: his Strike beats your Feint
  // You slip through him and he is not there. A speck tips off the top of the disc and falls blade first through all of it.
  add('S', 'falls', 'r', 'h', function* (c, A, L, d) {
    var x = A.x + d * 4, m;
    k.play(L, 'dash', 0.1); L.trail = 0.25; k.go(L, A.x + d * 26, 0.13, k.eIn); sfx('dash', 1.2, 0.5); yield 0.07;
    k.play(A, 'leap', 0.08); MK.touch(S, A.x, 1, 12); up(A, -240, 0.26, k.eIn); bare(true); yield 0.05; k.cut(L, 'feint', 0.1); k.go(L, x, 0.16, k.eOut); sfx('whoosh_f', 1.1, 0.6); yield 0.2;      // your blade goes through flowers
    m = in_(x); MK.jumpFar(S, 1, m); put(A, x - d * 66, -566); k.play(A, 'mn_float'); A.flip = d < 0; k.play(L, 'idle', 0.2); sfx('silence', 1, 0.6); k.go(A, x + d * 2, 0.62, k.eIO); yield 0.3; L.flip = !L.flip; yield 0.12;      // where is he
    k.play(A, 'mh_plunge'); yield 0.2; sfx('whoosh_s', 0.6, 0.5); up(A, -60, 0.2, k.eIn); k.go(A, L.x + d * 3, 0.2, k.eIn); MK.streak(S, x, -560, L.x, -40, 'r', 3); yield 0.19;
    hill(A, L.x - d * 7, -6); k.play(A, 'mh_plunge'); face(A, L); st.top = 'r'; MK.streak(S, A.x + d * 3, -190, A.x + d * 3, 0, 'r', 5); H.land(c, S, d); L.y = 0; sfx('cut_big', 0.8); sfx('seal', 0.6, 0.6); k.hold(0.06); MK.touch(S, A.x, 2, 30); MK.tear(S, A.x + d * 3, 10); scar('S', A);
    k.play(L, 'launch', 0.3); k.hop(L, in_(L.x + d * 46), 26, 0.34); cam.fast = 10; yield 0.35; thud(L, 0.6); k.play(L, 'slam', 0.3, 3, 4); yield 0.24;      // he hangs over the blade, and lets himself down when he likes
    up(A, 0, 0.12, k.eIn); yield 0.12; put(A, null, 0); k.play(A, 'mn_mirror'); MK.touch(S, A.x, 0.4, 2); yield* roll(L, d, in_(L.x + d * 8)); S.go(S.mid + d * 26); yield 0.08;
  });

  // your shadow as he sees it: black in a torn edge of light, upside down on the hill. q.k how long it has grown, q.cut > 0: in two, and the lower half slides away
  function shade(g, ox, fy, L, q) {
    if (q.k <= 0) return; var i, j, z = 1.5 * q.k, off = q.cut > 0 ? 11 * M.min(1, q.cut) : 0, X = M.round(L.x - ox); if (q.cut > 0) q.cut = M.min(3, q.cut + 0.05); if (q.cut >= 3) return;
    for (j = 0; j < (off ? 2 : 1); j++) { g.save(); g.beginPath(); if (!off) g.rect(0, fy + 3, 180, 90); else if (!j) g.rect(0, fy + 3, 180, 18); else g.rect(0, fy + 21, 180, 80); g.clip(); for (i = 0; i < 5; i++) { g.save(); g.translate(X + [-1, 1, 0, 0, 0][i] - (j ? off : 0), fy + 3 + [0, 0, -1, 1, 0][i] + (j ? off * 0.4 : 0)); g.transform(1, 0, 0.3, -z, 0, 0); R.Art.live7(g, L, 0, 0, st.clock, 1, i < 4 ? BONE[4] : INK); g.restore(); } g.restore(); }
    if (q.cut > 0 && q.cut < 0.8) { i = M.min(1, q.cut * 5); ln(g, P7.cloth[1], X + 34, fy + 15, X + 34 - 84 * i, fy + 15 + 14 * i, 5 * (1 - q.cut)); ln(g, P7.cloth[3], X + 34, fy + 15, X + 34 - 84 * i, fy + 15 + 14 * i, 3 * (1 - q.cut)); }
  }
  // He does not look at you. He puts his blade into your shadow, down there in the flowers, and you are the one who is cut.
  add('S', 'shadowcut', 'r', '', function* (c, A, L, d) {
    var x, i, q = { k: 0, cut: 0 };
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 48, 0.14, k.eIn); sfx('dash', 1.35, 0.4); yield 0.12; k.cut(L, 'feint', 0.16); k.hop(L, A.x + d * 62, 12, 0.22); H.near(S, 1.25, (A.x + L.x) / 2);
    S.fx.front.push(function (g, ox, fy) { shade(g, ox, fy, L, q); }); o.shade = 1.5; k.play(A, 'mh_pen', 0.3); yield 0.1; for (i = 0; i < 6; i++) { q.k = (i + 1) / 6; yield 0.02; } x = L.x - 9;      // it lies down there before his feet, and it is longer than you
    q.cut = 0.01; sfx('screen_cut', 0.7, 0.8); for (i = 0; i < 3; i++) MK.scatter(S, x - d * 14 + d * i * 13, 14, 5, null, 90); yield 0.1;
    k.play(L, 'mh_what', 0.2); L.y = 0; k.halt(L); sfx('silence', 1, 0.3); yield 0.24;
    H.land(c, S, d); sfx('cut_big', 1.25, 0.8); MK.streak(S, L.x - d * 13, -31, L.x + d * 13, -9, 'r', 4); k.blood(L.x, -20, 9, H.rad(d, -0.9)); k.play(L, 'twisted', 0.2); scar('S', A); H.loose(S); yield 0.14;
    k.play(A, 'idle', 0.3); k.play(L, 'tumble', 0.4); k.go(L, in_(L.x + d * 22), 0.3, k.eOut); sfx('land', 1.1, 0.6); MK.touch(S, L.x + d * 12, 1, 10); o.shade = 1; yield 0.42; k.play(L, 'rise', 0.26); S.go(S.mid + d * 12); yield 0.24;
  });

  // He shrinks to your size and does the blow YOU landed last, the very same. Then he grows again, and does the end of it better.
  function yours() { var q = R.Classic.sets.f_moon.moves, i, b = null; for (i = 0; i < q.length; i++) if (q[i].who === 'p' && !q[i].last && !q[i].heavy && q[i].used > -99 && (!b || q[i].used > b.used)) b = q[i]; return b; }
  function* height(a, b, sec) { var t = 0, u; while (t < sec) { yield 0.016; t += 0.016; u = M.min(1, t / sec); o.tall = R.MoonBody.tall = a + (b - a) * u * (2 - u); } }
  add('S', 'again', 'r', '', function* (c, A, L, d) {
    var m = yours(), t0 = o.tall, g, q, t, sl = MK.slice, sg = o.sign, x, go = S.go;
    try {
      k.play(A, 'mn_mirror'); k.play(L, 'mn_mirror'); sfx('string', 1.5, 0.4); yield* height(R.MoonBody.tall, -1, 0.16); k.play(A, 'tell_S', 0.16); k.play(L, 'tell_S', 0.16); H.near(S, 1.3, (A.x + L.x) / 2); yield 0.16; H.loose(S);      // two of you
      if (m) { MK.slice = function () { /* it is not your moon */ }; S.go = function () { }; g = m.fn(c, A, L, d, S); t = -1; while (!(q = g.next()).done) { yield q.value; if (c.done) { t = t < 0 ? 0 : t + (q.value > 0 ? q.value : 0.016); if (t > 0.08) { g.return(); break; } } } lend(S); S.fx.hook = null; S.fx.front.length = S.fx.back.length = 0; k.ts(1); MK.slice = sl; S.go = go; A.free = L.free = false; if (!c.done) H.land(c, S, d); }
      else {                                                          // you have landed nothing yet: he does what you are doing now, at the same moment, and does not stop where you stop
        x = (A.x + L.x) / 2; k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); k.go(A, x - d * 22, 0.14, k.eIn); k.go(L, x + d * 22, 0.14, k.eIn); yield 0.13; k.cut(A, 'feint', 0.12); k.cut(L, 'feint', 0.12); k.go(A, x - d * 27, 0.2); k.go(L, x + d * 27, 0.2); sfx('whoosh_f', 1.2, 0.6); yield 0.22;
        k.play(L, 'idle', 0.2); k.cut(A, 'strike', 0.08); k.go(A, x - d * 4, 0.08, k.eIn); yield 0.08; H.land(c, S, d); MK.streak(S, L.x - d * 16, -34, L.x + d * 12, -6, 'r', 4); k.play(L, 'stagger', 0.3); k.go(L, in_(L.x + d * 16), 0.3); yield 0.14;
      }
    } finally { MK.slice = sl; S.go = go; o.sign = sg; if (o.tall < t0) o.tall = t0; }
    o.tall = -1; if (A.y < -2) up(A, 0, 0.1, k.eIn); if (L.y < -2) up(L, 0, 0.1, k.eIn); face(A, L); d = H.sgn(L.x - A.x); k.play(A, 'mn_unfold', 0.3, 1, 3); sfx('string', 0.6, 0.6); k.go(A, L.x - d * 34, 0.24, k.eIO); yield* height(-1, t0, 0.24);      // and now as it should have been
    put(A, null, 0); L.y = 0; k.play(A, 'tell_S', 0.12, 2, 3); yield 0.12; k.cut(A, 'strike', 0.05); yield 0.05; tap(L, -20, d, 1); sfx('cut_big', 0.9, 0.8); MK.streak(S, L.x - d * 22, -70, L.x + d * 16, -2, 'r', 6); MK.mow(S, L.x + d * 4, L.x + d * 34, d); MK.gust(S, d * 2); scar('S', A);
    k.play(L, 'launch', 0.24); k.hop(L, in_(L.x + d * 34), 14, 0.26); yield 0.27; thud(L, 0.3); k.play(L, 'crouchland', 0.2, 1, 3); k.play(A, 'idle', 0.3); S.go(S.mid + d * 16); yield 0.24;
  });

  // ================================================================ G: his Guard beats your Strike
  // He comes down on your blade and stands on it, and it does not even dip. He looks at you from up there; then he takes your head for the next stair, heel first.
  add('G', 'stands', 'r', '', function* (c, A, L, d) {
    var x = A.x, y = -15, bx;
    k.play(L, 'tell_S', 0.14, 0, 2); k.go(L, x + d * 46, 0.2, k.eIn); L.trail = 0.2; yield 0.1; k.play(A, 'leap', 0.08); up(A, -62, 0.14, k.eOut); MK.touch(S, A.x, 0.7, 6); sfx('whoosh_f', 1.5, 0.4); yield 0.06; k.cut(L, 'strike', 0.08); yield 0.1;
    k.play(L, 'mh_under', 0.5); L.flip = d > 0; bx = L.x - d * 28; k.go(A, bx, 0.07, k.eIn); k.play(A, 'fall'); up(A, y, 0.07, k.eIn); yield 0.07; put(A, bx, y); k.play(A, 'mn_perch'); st.top = 'r'; sfx('clash_s', 1.7, 0.35); MK.flash(S, bx, y, 9); H.near(S, 1.15, (bx + L.x) / 2); sfx('silence', 1, 0.4); yield 0.2;
    k.play(A, 'mn_unfold', 0.3, 1, 3); yield 0.16; k.play(L, 'mh_under', 0.3, 1, 2); k.go(L, L.x - d * 2, 0.1); sfx('guard_up', 0.7, 0.5); yield 0.18;      // you pull, you lift: he is not heavy, he is just there
    k.play(A, 'bigboot', 0.3, 0, 1); k.go(A, L.x - d * 14, 0.2, k.eIO); up(A, -46, 0.2, k.eOut); yield 0.18; k.cut(A, 'axe', 0.07); k.go(A, L.x + d * 2, 0.08, k.eIn); up(A, -30, 0.08, k.eIn); yield 0.07;
    H.land(c, S, d); sfx('shove', 0.6); k.ring(L.x, -26, 22, 0.6, 0.16, 23, 3); k.play(L, 'slam', 0.05, 1, 1); L.flip = d < 0; thud(L, 0.7); scar('G', A); H.loose(S); k.play(A, 'flip', 0.36, 1, 4); k.go(A, in_(L.x - d * 46), 0.42, k.eLin); up(A, -74, 0.24, k.eOut); yield 0.08; k.play(L, 'slam', 0.3, 3, 4); yield 0.22; k.play(A, 'mn_float'); yield 0.14;      // your head was only a stair to him
    k.play(A, 'fall'); up(A, 0, 0.06, k.eIn); yield 0.08; put(A, null, 0); face(A, L); k.play(A, 'land', 0.16); MK.touch(S, A.x, 0.4, 3); k.play(L, 'rise', 0.3); L.flip = d > 0; yield 0.3;
  });

  // Two fingers close on your blade, and he goes up. You hang from your own sword until both of you are specks. Then he opens them.
  add('G', 'lifted', 'r', 'h', function* (c, A, L, d) {
    var x, q = { on: true }, i;
    k.play(L, 'tell_S', 0.12, 0, 2); L.trail = 0.2; k.go(L, A.x + d * 42, 0.18, k.eIn); yield 0.12; k.cut(L, 'strike', 0.07); yield 0.04; k.cut(A, 'catch', 0.04); yield 0.04; sfx('parry', 1.6, 0.6); MK.flash(S, L.x - d * 26, -36, 10); k.hold(0.05); k.play(L, 'lock', 0.2); st.top = 'r'; sfx('silence', 1, 0.5); H.near(S, 1.2, (A.x + L.x) / 2); yield 0.24;
    x = L.x - d * 12; k.play(L, 'dangle'); L.airborne = true; k.play(A, 'mh_haul'); k.go(A, x - d * 7, 0.16, k.eIO); k.go(L, x, 0.16, k.eIO); H.loose(S);
    S.fx.hook = function () { if (q.on) { L.y = M.min(0, A.y + 58); L.airborne = true; } };
    bare(true); up(A, -100, 0.24, k.eIn); MK.touch(S, x, 1.2, 14); sfx('gust', 1.4, 0.4); yield 0.24; up(A, -260, 0.24, k.eLin); L.flip = d > 0; yield 0.2; k.go(A, x - d * 24, 0.9, k.eIO); k.go(L, x - d * 17, 0.9, k.eIO); up(A, -590, 0.62, k.eOut); yield* MK.far(S, 1, 0.34, x); yield 0.3;      // up, and up, past where one should still go
    k.halt(A); A.y = -590; L.y = -532; A.x = x - d * 13; L.x = x - d * 6; MK.close(S, x - d * 8, -560, 1.2); sfx('hunt_breath', 0.8, 0.5); yield 0.3; q.on = false; k.play(A, 'mn_look'); k.play(L, 'flung'); L.airborne = false; sfx('tick', 0.7, 0.6); k.lift(L, -430, 0.2, k.eIn); L.airborne = false; yield 0.18; MK.jumpFar(S, 1, x); k.lift(L, -40, 0.34, k.eLin); L.airborne = false; k.go(L, x + d * 22, 0.34, k.eLin); sfx('whoosh_s', 0.45, 0.7); yield 0.32;      // near: two fingers. Then they open
   
    k.go(A, x - d * 20, 0.1); hill(L, null, -50); k.play(L, 'slam', 0.1, 0, 0); k.lift(L, 0, 0.05, k.eIn); put(A, x - d * 44, -620); A.gone = true; yield 0.05;
    H.land(c, S, d); k.play(L, 'slam', 0.05, 1, 1); thud(L, 1); MK.tear(S, L.x, 18); MK.touch(S, L.x, 2.4, 40); sfx('door_burst', 0.6, 0.6); k.ring(L.x, 0, 56, 0.24, 0.3, 23, 4); scar('G', A); yield 0.1; k.play(L, 'slam', 0.2, 2, 3); k.hop(L, in_(L.x + d * 12), 12, 0.22); yield 0.23; thud(L, 0.2); k.play(L, 'slam', 0.2, 3, 4); yield 0.24;
    A.gone = false; k.play(A, 'fall'); put(A, in_(L.x - d * 46), -230); up(A, 0, 0.12, k.eIn); yield 0.12; put(A, null, 0); face(A, L); k.play(A, 'mn_perch'); MK.touch(S, A.x, 0.8, 8); yield 0.16; k.play(A, 'mn_unfold', 0.36, 1, 3); k.play(L, 'rise', 0.3); S.go(S.mid + d * 14); yield 0.26;
  });

  // ================================================================ F: his Feint beats your Guard
  // The empty cloak: a hood with nobody in it, a torn hem, folds. x, y: where the neck is. w how far it is spread, h how long, f filled 0..1
  function cloak(g, X, Y, w, h, lean, t) {
    var i, j, u, x0, x1, n = 9, e, s; X = M.round(X); Y = M.round(Y);
    for (i = 0; i < h; i++) { u = i / h; e = 3 + w * M.pow(u, 0.7); x0 = X + lean * u * u - e + M.sin(i * 0.5 + t * 6) * 0.9; x1 = X + lean * u * u + e + M.sin(i * 0.4 + t * 7 + 2) * 0.9; g.fillStyle = R.Pal.hex[INK]; if (u < 0.8) g.fillRect(M.round(x0), Y + i, M.round(x1 - x0), 1); else for (j = 0; j < n; j++) if (R.Grit.h(j, 3, 5) > (u - 0.8) * 4.4) g.fillRect(M.round(x0 + (x1 - x0) * j / n), Y + i, M.ceil((x1 - x0) / n), 1);
      if (u < 0.85 && i > 3) for (j = 1; j < 5; j++) { s = R.Grit.h(j, i >> 2, 9); if (s > 0.35) { g.fillStyle = R.Pal.hex[j === 1 ? P7.stone[4] : s > 0.7 ? P7.stone[3] : P7.steel[0]]; g.fillRect(M.round(x0 + (x1 - x0) * (j / 5 + M.sin(i * 0.12 + j) * 0.04)), Y + i, 1, 1); } } }
    [4, 8, 10, 12, 13, 14, 14, 14, 13, 13, 12, 12, 13].forEach(function (z, i) { var x0 = X - (z >> 1), y = Y - 10 + i; g.fillStyle = R.Pal.hex[INK]; g.fillRect(x0 - 1, y - 1, z + 2, 2); g.fillStyle = R.Pal.hex[i < 2 ? P7.stone[4] : P7.stone[3]]; g.fillRect(x0, y, i < 2 ? z : 2, 1); g.fillRect(x0 + z - 1 - (i < 4 ? 2 : 0), y, i < 4 ? 3 : 1, 1); if (i > 3 && i < 11) { g.fillStyle = R.Pal.hex[BONE[2]]; g.fillRect(x0 + 2 - (i > 8 ? 1 : 0), y, 1, 1); } });      // the rim of the hood, and in it nothing
    ln(g, INK, X + 6, Y - 9, X + 12, Y - 4, 3);
    ln(g, P7.cloth[3], X + 3, Y + 4, X + 14 + lean, Y + 9 + M.sin(t * 8) * 2, 2);
  }
  // The cloak comes down on your Guard and hangs there, empty. You hold it off. A moment later somebody is in it.
  add('F', 'cloak', 'r', '', function* (c, A, L, d) {
    var q = { x: A.x, y: -70, w: 9, h: 28, l: 0, on: false }, x, t0 = R.MoonBody.tall, bx;
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 1.1, 0.5); k.play(A, 'leap', 0.08); MK.touch(S, A.x, 0.8, 8); k.go(A, A.x + d * 26, 0.3, k.eLin); up(A, -84, 0.28, k.eOut); yield 0.14; k.play(A, 'mn_float'); yield 0.14;
    bx = L.x - d * 19; q.x = A.x; q.y = A.y - 30; q.on = true; A.hidden = true; sfx('curtain', 1.4, 0.6); S.fx.front.push(function (g, ox, fy, t) { if (q.on) cloak(g, q.x - ox, fy + q.y, q.w, q.h, q.l, t); }); st.top = 'r';
    x = 0; while (x < 0.28) { yield 0.016; x += 0.016; q.x += (bx - q.x) * 0.13; q.y = -112 + 80 * M.pow(x / 0.28, 1.6); q.l = M.sin(x * 16) * 5; q.w = 9 + 5 * M.sin(x * 9); } q.x = bx; q.y = -33; q.w = 8; q.l = 0;      // it falls as cloth falls
    MK.touch(S, bx, 0.5, 3); k.play(L, 'mh_under', 0.3, 0, 1); L.flip = d > 0; sfx('step', 1.4, 0.4); H.near(S, 1.3, (bx + L.x) / 2); yield 0.14; k.go(L, L.x + d * 3, 0.08); q.l = -d * 3; yield 0.08; q.l = 0; sfx('silence', 1, 0.3); yield 0.08;      // nobody
    put(A, bx - d * 4, 0); face(A, L); A.hidden = false; R.MoonBody.tall = -1; o.tall = -1; q.on = false; k.play(A, 'mn_mirror'); MK.scatter(S, bx, -10, 6, null, 60); sfx('mask_off', 0.8, 0.6); yield 0.09; k.play(A, 'uppercut', 0.22, 0, 1); yield* height(-1, t0, 0.16); o.tall = t0;
    k.cut(A, 'uppercut', 0.04); yield 0.04; H.land(c, S, d); sfx('hit', 0.6, 0.8); k.ring(L.x, -30, 26, 1, 0.18, 23, 3); scar('F', A); H.loose(S); k.play(L, 'launch', 0.4); k.hop(L, in_(L.x + d * 40), 44, 0.4); yield 0.41; thud(L, 0.5); k.play(L, 'tumble', 0.26); k.play(A, 'idle', 0.3); S.go(S.mid + d * 14); yield 0.2;
  });

  // He stands quite still. One arm of night, with too many elbows, goes over you across half the disc, takes you by the hood from behind, and sets you down on the other side of him.
  add('F', 'arm', 'r', 'h', function* (c, A, L, d) {
    var q = { k: 0, on: true, grip: 0 }, hx, hy, x, u, t, r, sx, cx;
    function hand() { return [hx, hy]; }
    function path() { var a = [A.x + d * 5, -46 - 10 * M.max(0, R.MoonBody.tall)], b = hand(), top = -104 - M.abs(b[0] - a[0]) * 0.35, m = b[0] - a[0]; return [a, [a[0] + m * 0.02 - d * 8, top * 0.72], [a[0] + m * 0.3, top], [a[0] + m * 0.78, top - 4], [b[0] + (q.grip ? 0 : d * 14), M.min(b[1] - 24, top * 0.6)], b]; }
    function arm(g, ox, fy) {
      if (q.k <= 0) return; var p = path(), i, j, l = 0, L2 = [], tot = 0, a, b, e, v, n, s, w; for (i = 0; i < 5; i++) { l = M.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); L2.push(l); tot += l; } v = tot * q.k;
      for (i = 0; i < 5 && v > 0; i++) { a = p[i]; b = p[i + 1]; e = M.min(1, v / L2[i]); v -= L2[i]; w = 6.4 - i * 0.6; ln(g, INK, a[0] - ox, fy + a[1], a[0] + (b[0] - a[0]) * e - ox, fy + a[1] + (b[1] - a[1]) * e, w); if (e === 1 && i < 4) ln(g, INK, b[0] - ox, fy + b[1], b[0] - ox, fy + b[1], w + 2.5);
        n = L2[i] / 11 | 0; g.fillStyle = R.Pal.hex[BONE[5]]; for (j = 0; j < n; j++) { s = (j + 0.3 + 0.5 * R.Grit.h(i, j, 3)) / n; if (s < e && (M.floor(st.clock * 1.4 + j * 2.3 + i) % 6)) g.fillRect(M.round(a[0] + (b[0] - a[0]) * s - ox + (R.Grit.h(j, i, 8) - 0.5) * 3), M.round(fy + a[1] + (b[1] - a[1]) * s), 1, 1); }
        if (e < 1 || i === 4) { a = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; for (j = -2; j < 3; j++) { s = PI / 2 + j * (q.grip ? 0.3 : 0.55) + (i < 4 ? (b[0] > p[i][0] ? -1 : 1) * 0.9 : 0); ln(g, INK, a[0] - ox, fy + a[1], a[0] + M.cos(s) * (q.grip ? 6 : 9) - ox, fy + a[1] + M.sin(s) * (q.grip ? 6 : 9), 2); } } }
    }
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.9, 0.5); k.play(A, 'mn_point', 0.36, 0, 1); hx = L.x + d * 12; hy = -36; sx = A.x; S.fx.front.push(arm); cx = (A.x + L.x) / 2; H.near(S, 1, cx); bare(true); yield 0.22; sfx('string', 0.45, 0.8);
    for (t = 0; t < 0.8; t += 0.016) { u = t / 0.8; q.k = u * u * (3 - 2 * u); hx = L.x + d * 12; if (t % 0.2 < 0.016) sfx('tick_low', 0.6 + u, 0.4); if (t > 0.5 && L.clip === 'guard') { k.play(L, 'mh_what', 0.3, 0, 0); L.flip = d < 0; sfx('hunt_breath', 1, 0.3); } yield 0.016; } q.k = 1;      // it is behind you
    q.grip = 1; hx = L.x; hy = -32; sfx('lock', 0.6, 0.8); L.hurt = 0.1; k.shake(2); k.hold(0.06); k.play(L, 'dangle'); L.flip = d > 0; yield 0.1; L.airborne = true; x = L.x; r = L.x - A.x; st.top = 'r';
    S.fx.hook = function () { if (q.grip) { L.x = L.px = hx; L.y = M.min(0, hy + 32); L.airborne = true; } };
    for (t = 0; t < 0.24; t += 0.016) { u = t / 0.24; hy = -32 - 52 * u * (2 - u); yield 0.016; } sfx('silence', 1, 0.3); yield 0.16; sfx('whoosh_s', 0.5, 0.8); k.play(L, 'flung'); k.play(A, 'mn_tilt');
    x = hx; sx = in_(A.x - d * 58); u = 50 - M.abs(sx - A.x); if (u > 0) k.go(A, A.x + d * u, 0.36, k.eIO); for (t = 0; t < 0.36; t += 0.016) { u = t / 0.36; u = u * u * (1.6 - 0.6 * u); hx = x + (sx - x) * u; hy = -84 - 62 * M.sin(M.min(1, u * 1.3) * PI) * (u < 0.77 ? 1 : 0) + 78 * M.max(0, (u - 0.6) / 0.4); cam.hold = cx + (sx - x) * 0.5 * u; yield 0.016; }      // over him, over the moon
    q.grip = 0; S.fx.hook = null; put(L, sx, 0); H.land(c, S, -d); L.x = L.px = sx; k.play(L, 'slam', 0.05, 1, 1); thud(L, 1); MK.tear(S, sx, 16); MK.touch(S, sx, 2, 30); sfx('deathblow', 0.8, 0.6); k.ring(sx, 0, 50, 0.24, 0.28, 23, 4); scar('F', A); cam.hold = null; yield 0.1; k.play(L, 'slam', 0.3, 3, 4);
    for (t = 0; t < 0.3; t += 0.016) { q.k = 1 - t / 0.3; yield 0.016; } q.k = 0; x = in_(sx - d * 50); k.play(A, 'leap', 0.1); MK.touch(S, A.x, 0.7, 6); k.go(A, x, 0.5, k.eLin); up(A, -96, 0.26, k.eOut); yield 0.12; k.play(A, 'mn_float'); k.play(L, 'rise', 0.4); L.flip = d < 0; yield 0.3; k.play(A, 'fall'); up(A, 0, 0.08, k.eIn); yield 0.09; put(A, null, 0); face(A, L); k.play(A, 'land', 0.16); MK.touch(S, A.x, 0.6, 5); S.go((A.x + L.x) / 2); yield 0.2;      // and he comes after you, over you, to have you on the side he is used to
  });

  // ================================================================ the ties. won: 'p', 'r' or nobody
  // Two Strikes: from opposite rims they cross the whole disc in long arcs, three times, a flash at each crossing, like a seam. After the third one of them falls.
  add('SS', 'stitches', 'x', '', function* (c, A, L, d) {
    var m = in_((A.x + L.x) / 2), i, y = -200, s = d, t, P = S.P, V = S.V, w = c.won, e = H.sgn(V.x - P.x);
    [A, L].forEach(function (a) { k.play(a, 'leap', 0.09); MK.touch(S, a.x, 1, 10); up(a, -190, 0.22, k.eIn); }); bare(true); sfx('leap', 1, 0.6); k.go(A, m - d * 60, 0.22, k.eIn); k.go(L, m + d * 60, 0.22, k.eIn); yield 0.2; MK.jumpFar(S, 1, m); put(A, m - d * 150, -150); put(L, m + d * 150, -170); A.flip = d < 0; L.flip = d > 0;
    // the thread each of them leaves behind on the moon: his is red
    var tr = [[P, [], INK, 1], [V, [], P7.cloth[3], 2]], live = true; S.fx.hook = function () { if (live) tr.forEach(function (z) { z[1].push(z[0].x, z[0].y - 24); }); }; S.fx.front.push(function (g) { if (!(o.far > 0.5)) return; tr.forEach(function (z) { for (var n = z[1], a, b, u = 2; u + 1 < n.length; u += 2) { if ((u >> 1) % 5 === 4) continue; a = MK.at(n[u - 2], n[u - 1]); b = MK.at(n[u], n[u + 1]); ln(g, z[2], a[0], a[1], b[0], b[1], z[3]); } }); });
    for (i = 0; i < 3; i++) {
      t = [0.36, 0.3, 0.44][i]; y = [-300, -400, -500][i]; [A, L].forEach(function (a, j) { var g = j ? -s : s; k.play(a, 'air'); a.flip = g < 0; k.go(a, m + g * [130, 110, 60][i], t, k.eLin); up(a, y - (j ? 14 : 0), t * 0.55, k.eOut); });
      yield t * 0.3; if (i === 2) MK.close(S, m, y, 1); k.cut(A, i & 1 ? 'slash2' : 'strike', t * 0.2); k.cut(L, i & 1 ? 'slash2' : 'strike', t * 0.2); yield t * 0.2; MK.flash(S, m, y - 26, [34, 40, 26][i]); sfx(['clash_s', 'clash', 'clash_s'][i], 1.3 - i * 0.2, 0.8); k.shake(1 + i); k.hold(0.03 + 0.02 * i); if (i === 2) { MK.streak(S, m - 90, y - 50, m + 90, y + 10, 'p', 4); MK.streak(S, m - 90, y + 10, m + 90, y - 50, 'r', 4); }
      yield i < 2 ? t * 0.12 : 0.12; if (i === 2) MK.jumpFar(S, 1, m); if (i < 2) { k.play(A, 'flip', t * 0.5, 1, 4); k.play(L, 'flip', t * 0.5, 1, 4); [A, L].forEach(function (a) { up(a, y + 70, t * 0.4, k.eIn); }); } yield t * 0.38; s = -s;
    }
    live = false; k.play(A, 'mn_mirror'); k.play(L, 'mn_mirror'); sfx('silence', 1, 0.6); yield 0.3;      // both hang there, back to back. Which of them was it
    if (!w) { k.play(A, 'fall'); k.play(L, 'fall'); up(A, -40, 0.24, k.eIn); up(L, -40, 0.24, k.eIn); yield 0.23; hill(P, m - e * 34, 0); put(V, m + e * 34, 0); cam.foc = m; [A, L].forEach(function (a) { MK.touch(S, a.x, 1.2, 12); k.play(a, 'crouchland', 0.3, 1, 3); }); sfx('land', 1, 0.7); c.fire(); k.shake(3); yield 0.4; return; }
    k.play(L, 'gutted', 0.1); L.white = 40; yield 0.1; k.play(L, 'flung'); s = L === P ? -1 : 1; t = m + s * e * 30; k.go(L, t, 0.34, k.eLin); up(L, -40, 0.34, k.eIn); sfx('whoosh_s', 0.6, 0.6); yield 0.32; hill(L, t, -40); k.lift(L, 0, 0.04, k.eIn); put(A, m - s * e * 32, -640); A.gone = true; yield 0.04; d = s * e;
    H.land(c, S, d); k.play(L, 'slam', 0.05, 1, 1); if (L === V) { MK.touch(S, L.x, 1.4, 20); k.shake(3); } else thud(L, 0.9); scar('S', A); yield 0.12; k.play(L, 'slam', 0.24, 3, 4); yield 0.12; A.gone = false; A.y = -210; k.play(A, 'fall'); up(A, 0, 0.12, k.eIn); yield 0.12; put(A, null, 0); face(A, L); k.play(A, 'crouchland', 0.3, 1, 3); MK.touch(S, A.x, 1, 10); if (A === P) { sfx('land', 1, 0.7); k.shake(2); } yield 0.2; k.play(L, 'rise', 0.3); yield 0.26;
  });

  // Two Guards: blade on blade, and nothing. Then the wind comes over the hill, and he streams out from your sword like a flag. Who lets go has lost.
  add('GG', 'flag', 'x', '', function* (c, A, L, d) {
    var P = S.P, V = S.V, e = H.sgn(V.x - P.x), m = in_((P.x + V.x) / 2), i, w = c.won, x;
    k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'guard', 0.2, 0, 2); k.go(P, m - e * 14, 0.2, k.eIO); k.go(V, m + e * 16, 0.2, k.eIO); yield 0.2; k.play(P, 'lock', 0.2); k.play(V, 'lock', 0.2); sfx('clash_g', 1, 0.7); MK.flash(S, m, -26, 9); H.near(S, 1.2, m + e * 10); k.shake(1); yield 0.24;
    MK.gust(S, e * 3); sfx('gust', 0.7, 0.9); o.wind = e; yield 0.12; k.play(V, 'mh_flag'); st.top = 'p'; k.go(V, m + e * 22, 0.14, k.eIO); up(V, -26, 0.16, k.eOut); yield 0.14;
    for (i = 0; i < 5; i++) { MK.scatter(S, m - e * 40 + i * 9, -4 - i * 9, 5, e > 0 ? -0.1 : PI + 0.1, 210); up(V, i & 1 ? -25 : -31, 0.1, k.eIO); k.go(P, P.x + e * (i & 1 ? 1 : -1), 0.08); if (i === 2) sfx('curtain', 1.2, 0.5); yield 0.1; }      // he looks at you along your own sword
    H.loose(S); o.wind = 0.25;
    if (w === 'p') { k.play(P, 'heave', 0.2, 0, 1); yield 0.12; k.cut(P, 'slash2', 0.05); yield 0.05; H.land(c, S, e); sfx('whoosh_s', 1.2, 0.7); scar('G', P); k.play(V, 'flung'); k.go(V, in_(V.x + e * 84), 0.6, k.eOut); up(V, -58, 0.34, k.eOut); MK.gust(S, e * 2); yield 0.5; k.play(V, 'fall'); up(V, 0, 0.08, k.eIn); yield 0.1; put(V, null, 0); k.play(V, 'crouchland', 0.3, 1, 3); MK.touch(S, V.x, 0.8, 8); k.play(P, 'land', 0.2); yield 0.26; }
    else if (w === 'r') { x = m - e * 2; k.play(V, 'flip', 0.24, 1, 4); k.go(V, P.x + e * 6, 0.22, k.eIO); up(V, -56, 0.2, k.eOut); sfx('silence', 1, 0.3); yield 0.2; k.play(V, 'fall'); up(V, -22, 0.07, k.eIn); yield 0.06; st.top = 'r'; H.land(c, S, -e); sfx('shove', 0.8); k.ring(P.x, -20, 24, 1, 0.16, 23, 3); scar('G', V); k.play(P, 'launch', 0.3); k.hop(P, in_(P.x - e * 44), 16, 0.3); k.play(V, 'mn_float'); k.go(V, V.x + e * 10, 0.3); up(V, -34, 0.2, k.eOut); yield 0.3; thud(P, 0.4); k.play(P, 'crouchland', 0.24, 1, 3); k.play(V, 'fall'); up(V, 0, 0.06, k.eIn); yield 0.08; put(V, null, 0); k.play(V, 'land', 0.2); MK.touch(S, V.x, 0.5, 3); yield 0.22; }
    else { k.play(V, 'fall'); up(V, 0, 0.12, k.eIn); yield 0.12; put(V, null, 0); c.fire(); k.play(V, 'land', 0.2); k.play(P, 'land', 0.2); k.go(V, V.x + e * 20, 0.3); k.go(P, P.x - e * 18, 0.3); MK.touch(S, V.x, 0.5, 3); yield 0.3; }
  });

  // Two Feints: both dive into the flowers. Two tips run through the white like fins, past each other, round. Then one comes up behind the other.
  add('FF', 'furrows', 'x', '', function* (c, A, L, d) {
    var P = S.P, V = S.V, q = [{ a: P, x: P.x }, { a: V, x: V.x }], on = false, m = in_((P.x + V.x) / 2), i, w = c.won, t, W1 = w === 'p' ? q[0] : q[1], L1 = W1 === q[0] ? q[1] : q[0], T = 0, u;
    function run(z, x, sec) { z.x0 = z.x; z.x1 = x; z.t = 0; z.T = sec; }
    // a hood just above the flowers, and what trails behind it. Of him one sees the brow of the mask
    function fin(g, ox, fy) {
      if (!on) return; q.forEach(function (z, j) {
        if (z.up) return; var X = M.round(z.x - ox), s = H.sgn(z.x1 - z.x0), Y = fy - 5 + M.round(M.sin(st.clock * 13 + j * 2)), i, n, C = R.Pal.hex;
        for (i = -1; i < 11; i++) { n = i < 0 ? 4 : i < 2 ? 7 : i < 5 ? 10 : 12; g.fillStyle = C[INK]; g.fillRect(X - (n >> 1) - 1, Y - 11 + i, n + 2, 2); if (!j && i >= 0) { g.fillStyle = C[P7.wood[i < 3 ? 4 : i < 7 ? 3 : 2]]; g.fillRect(X - (n >> 1), Y - 11 + i, n, 1); } }
        ln(g, j ? INK : P7.wood[3], X - s * 3, Y - 9, X - s * 11, Y - 6, 3); g.fillStyle = C[j ? BONE[5] : INK]; g.fillRect(X + (s > 0 ? 1 : -5), Y - 6, 5, 6); if (j) { g.fillStyle = C[INK]; g.fillRect(X + (s > 0 ? 2 : -5), Y - 3, 4, 1); } else { g.fillStyle = C[BONE[3]]; g.fillRect(X + (s > 0 ? 2 : -5), Y - 3, 4, 1); }
        if (j) for (i = 0; i < 9; i++) { g.fillStyle = C[P7.cloth[i % 4 ? 3 : 4]]; g.fillRect(X - s * (5 + i * 3) - 1, Y - 4 + M.round(M.sin(st.clock * 12 - i * 0.8) * 2), 3, 2); }
        g.fillStyle = C[INK]; for (i = 0; i < 12; i++) g.fillRect(X - 7 + i * 1.3 | 0, fy - 2 - (i * 7 + j) % 6, 1, 9);
      });
    }
    k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, m - d * H.sgn(L.x - A.x) * 0 + (P.x - m) * 0.6, 0.14, k.eIn); k.go(V, m + (V.x - m) * 0.6, 0.14, k.eIn); sfx('dash', 1.3, 0.5); yield 0.12;
    k.play(P, 'slide', 0.16, 0, 2); k.play(V, 'slide', 0.16, 0, 2); yield 0.1; q[0].x = P.x; q[1].x = V.x; P.hidden = V.hidden = st.empty = true; MK.touch(S, P.x, 1, 12); MK.touch(S, V.x, 1, 12); sfx('splash', 1.6, 0.3); sfx('gust', 1.8, 0.4); run(q[0], m + (V.x - m) * 1.5, 0.5); run(q[1], m + (P.x - m) * 1.5, 0.5); on = true; S.fx.front.push(fin); H.near(S, 1.12, m);
    S.fx.hook = function (dt) { if (!on) return; T += dt; q.forEach(function (z) { if (z.up) return; z.t = M.min(z.T, z.t + dt); var p = z.t / z.T, b = z.x; z.x = z.x0 + (z.x1 - z.x0) * p * p * (3 - 2 * p); z.g = (z.g || 0) + dt; if (z.g > 0.05 && M.abs(z.x - b) > 0.2) { z.g = 0; MK.touch(S, z.x, 0.4, 3); } }); };
    yield 0.26; sfx('whoosh_f', 1.4, 0.4); yield 0.28; run(q[0], m - 16 * H.sgn(q[0].x - m), 0.46); run(q[1], m - 10 * H.sgn(q[1].x - m), 0.46); sfx('step', 0.6, 0.4); yield 0.46; sfx('silence', 1, 0.5); yield 0.26;      // everything stands still. Which of the two is it
    st.empty = false; if (!w) { on = false; P.hidden = V.hidden = false; put(P, q[0].x, 0); put(V, q[1].x, 0); u = H.sgn(V.x - P.x); P.flip = u < 0; V.flip = u > 0; MK.touch(S, m, 1.6, 24); k.play(P, 'crouchland', 0.2, 1, 3); k.play(V, 'mn_perch'); c.fire(); sfx('clash_f', 1.1, 0.7); MK.flash(S, m, -14, 10); k.go(P, P.x - u * 22, 0.3); k.go(V, V.x + u * 22, 0.3); yield 0.4; return; }
    // the loser puts his head out, the wrong way round
    A = W1.a; L = L1.a; u = H.sgn(L1.x - W1.x) || 1; L1.up = true; L.hidden = false; put(L, L1.x, 0); L.flip = u < 0; k.play(L, L === V ? 'mn_perch' : 'crouchland', 0.2, 1, 3); MK.scatter(S, L.x, -6, 8, null, 70); yield 0.2; L.flip = u < 0; run(W1, L.x - u * 13, 0.12); yield 0.12;
    W1.up = true; on = false; A.hidden = false; put(A, L.x - u * 17, 0); A.flip = u < 0; st.top = side(A); k.play(A, 'uppercut', 0.08, 0, 1); MK.touch(S, A.x, 1.6, 26); sfx('splash', 1.1, 0.4); yield 0.06; k.cut(A, 'uppercut', 0.03); yield 0.03; H.land(c, S, u); L.flip = u < 0; k.ring(L.x, -24, 26, 1, 0.18, 23, 3); sfx('hit', 0.7, 0.8); scar('F', A); H.loose(S);
    k.play(L, 'launch', 0.4); if (L === V) { k.go(L, in_(L.x + u * 44), 0.6, k.eLin); up(L, -74, 0.4, k.eOut); yield 0.2; k.play(L, 'mn_float'); yield 0.4; k.play(L, 'fall'); up(L, 0, 0.07, k.eIn); yield 0.08; put(L, null, 0); k.play(L, 'land', 0.2); MK.touch(S, L.x, 0.7, 8); } else { k.hop(L, in_(L.x + u * 44), 46, 0.46); yield 0.47; thud(L, 0.6); k.play(L, 'slam', 0.24, 3, 4); yield 0.2; k.play(L, 'rise', 0.3); } k.play(A, 'land', 0.2); yield 0.24;
  });

  // ================================================================ how you lose
  // His last blow: he goes low under everything you do and cuts, in one line through the flowers, the threads that tie you to your shadow. The rest of you falls on its knees.
  ['S', 'G', 'F', 'SS', 'GG', 'FF'].forEach(function (cell) {
    add(cell, 'threads', 'r', 'hz', function* (c, A, L, d) {
      var x = A.x, kind = cell[0], y, i, q = { n: 0 }, a0;
      a0 = L.x; if (kind === 'G') { k.play(L, 'guard', 0.2, 0, 2); k.cut(L, 'strike', 0.22); } else if (kind === 'F') k.play(L, 'guard', 0.2, 0, 2); else k.play(L, 'dash', 0.1); H.near(S, 1.15, (A.x + L.x) / 2); k.go(L, a0 - d * 12, 0.2, k.eIO); k.play(A, 'mn_look', 0.4, 0, 1); yield 0.24;
      k.play(L, 'leap', 0.1); k.lift(L, -50, 0.3, k.eOut); L.airborne = false; k.go(L, a0 - d * 24, 0.34, k.eLin); sfx('leap', 0.9, 0.6); MK.touch(S, L.x, 1, 10); yield 0.12; k.play(L, 'aerial', 0.5, 0, 2); yield 0.12; k.play(A, 'iaidraw', 0.2, 0, 1); sfx('silence', 1, 0.8); yield 0.14;      // you are in the air, and he looks at the ground
      yield* k.slowmo(0.4, 0.2); k.play(A, 'low', 0.1); k.go(A, L.x + d * 54, 0.12, k.eLin); A.trail = 0.2; yield 0.05; y = L.x; o.ties = false; MK.mow(S, y - 40, y + 46, d); MK.streak(S, y - d * 60, -5, y + d * 70, -9, 'r', 7); MK.streak(S, y - d * 60, -5, y + d * 70, -9, 'p', 3); sfx('screen_cut', 0.8); k.shake(3); yield 0.09; k.play(A, 'sheathe', 0.5); A.flip = d < 0;
      S.fx.front.push(function (g, ox, fy) { var t = q.n += 0.016, j, s, n, b; for (j = -1; j < 2; j++) for (n = 0; n < 16; n++) { s = n / 16; b = M.max(0, 1 - t * 1.4); if (s > b) continue; g.fillStyle = R.Pal.hex[INK]; g.fillRect(M.round(L.x + j * 5 + M.sin(s * 5 + t * 12 + j) * 5 * t - ox), M.round(fy + L.y + 1 + s * 26 * b), 1, 2); } });      // the ends curl up to your boots
      k.play(L, 'mh_what', 0.2); yield 0.42;
      H.land(c, S, d); L.y = -50; L.airborne = false; k.play(L, 'gutted', 0.2); sfx('string', 0.4, 0.9); MK.gust(S, d * 2); H.loose(S); yield 0.16; k.play(L, 'slam', 0.1, 0, 0); k.lift(L, 0, 0.16, k.eIn); L.airborne = false; yield 0.16; thud(L, 0.7); k.play(L, 'kneel', 0.24); L.flip = d < 0 ? false : true; scar(kind, A); yield 0.5;
    });
  });

  // Your shadow gets up and goes over to him. He takes your size, your stance and your road. And you have nothing left that holds you: you rise before the moon until you are one more speck in it.
  F.on('moon', {
    lost: function* (s) {
      lend(s); var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, q = { k: -1, on: true }, Q = k.actor('ash7', P.x, d < 0), f0 = st.front, e0 = st.each, t, t0 = R.MoonBody.tall, off = -1;      // your road is the one you came by
      try {
        S.busy = true; o.hush = 1; o.side = d; st.breathe(false); P.free = V.free = true; k.halt(P); k.halt(V); V.y = 0; P.y = 0; o.ties = false; P.gone = true; V.flip = d > 0; k.play(V, 'mn_mirror'); if (P.clip !== 'kneel') k.play(P, 'kneel', 0.3); k.play(Q, 'kneel', 0.01); cam.hold = (P.x + V.x) / 2; cam.zf = 1; cam.fast = 4;
        st.each = function (dt) { if (e0) e0(dt); k.step(Q, dt); };
        st.front = function (g, ox, fy) { if (f0) f0(g, ox, fy); if (!q.on) return; g.save(); g.translate(M.round(Q.x - ox), fy + (q.k < 0 ? 2 : 0)); g.transform(1, 0, q.k < 0 ? 0.3 * -q.k : 0, M.abs(q.k) < 0.06 ? 0.06 : q.k, 0, 0); R.Art.live7(g, Q, 0, 0, st.clock, 1, INK); g.restore(); };
        yield 0.24; sfx('string', 0.36, 0.9); k.play(Q, 'rise', 0.6); k.go(Q, P.x + d * 15, 0.6, k.eIO); for (t = 0; t < 0.6; t += 0.016) { q.k = -1 + 2 * t / 0.6 * (2 - t / 0.6) * 0.999; if (q.k > 1) q.k = 1; yield 0.016; } q.k = 1; MK.touch(S, Q.x, 0.6, 5); k.play(Q, 'idle', 0.2); yield 0.2;      // it stands before you as you used to stand
        Q.flip = d < 0; k.play(Q, 'walk'); k.go(Q, V.x - d * 6, 0.86, k.eLin); k.play(P, 'mh_what', 0.4); P.flip = d < 0; for (t = 0; t < 3; t++) { sfx('step', 0.5 + t * 0.06, 0.4); yield 0.2; }
        k.play(P, 'float'); P.airborne = false; k.lift(P, -26, 0.9, k.eIO); P.airborne = false; sfx('hunt_breath', 0.6, 0.6); yield 0.28; k.play(Q, 'idle', 0.1); yield* height(t0, -1, 0.5); for (t = 0; t < 0.24; t += 0.016) { q.k = 1 - 2 * t / 0.24; yield 0.016; } q.on = false; sfx('lock', 0.7, 0.4);      // it lies down at his boots, and fits
        k.play(V, 'tell_S', 0.3); yield 0.34; k.play(V, 'mn_mirror'); k.lift(P, -190, 1.1, k.eIn); P.airborne = false; k.go(P, P.x + d * 14, 1.2, k.eIO); sfx('gust', 0.5, 0.5); yield 0.3;
        V.flip = off < 0; k.play(V, 'walk'); k.go(V, V.x + off * 130, 4, k.eLin); yield* MK.far(S, 1, 0.8, H.cl((P.x + V.x) / 2, 60, 300)); P.gone = false; k.play(P, 'float'); k.lift(P, -470, 2, k.eIO); P.airborne = false; k.go(P, o.farX || S.mid, 2, k.eIO); sfx('bell_far', 0.5, 0.4); yield 1; o.cloud = 1.1; yield 0.9; P.gone = true; yield 0.7;
      } finally { st.front = f0 || null; st.each = e0 || null; }
    },
    // What the moon shows next: another sign after every exchange, never the same twice. And he is as tall as the slices he has cut
    start: function (s, f) { if (f.moon) s.o.sign = f.moon; },
    hit: function (s, f, r) { var w = r.piece; lend(s); if (w && (w.side === 'p' ? r.p : r.r) !== w.k) { MK.slice(s, w.side, w.k); s.kept = ''; H.sfx('crack', 0.7, 0.4); } },      // he who beat the shown kind: no move cuts for that, so it is done here
    turn: function (s, f) {
      lend(s); var n = 0, i, all = f.cut || []; for (i = o.cut.length; i < all.length; i++) MK.slice(s, all[i].side, all[i].k);      // a piece no move has cut yet
      o.cut.forEach(function (z) { if (z.side === 'r') n++; }); o.tall = M.min(1, n / 3); if (f.moon) o.sign = f.moon; if (n) H.sfx('stone', 1.3, 0.25);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
