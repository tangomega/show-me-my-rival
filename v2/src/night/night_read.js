// SHOW ME MY RIVAL 2.0 - what is seen when you watch him (rule: night_read.rule.js). R.NightReadShow.watch(sc) is a coroutine of the fight scene (night_fight.js); it gives back the result of the rule.
//   His body gives a blow away (sc.phase 'saw'), and until his blade falls you may answer, once. What a landed blow looks like stays the room's own business; here is only what comes before it, and what he makes of it.
(function (R) {
  'use strict';
  var A = R.NightReadShow = {}, Q = R.Read, E, N, X, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var BODY = 2, FALL = 0.32;      // seconds
  A.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.SIGN = { red: 'HIS RED CLOTH ROSE', gap: 'HIS BLADE WAS BROKEN IN TWO', eye: 'HIS EYE LIT UP' };
  A.LIE = { red: 'HIS RED CLOTH RISES', gap: 'HIS BLADE BREAKS IN TWO', eye: 'HIS EYE LIGHTS UP' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function slow() { return R.Save.data.settings && R.Save.data.settings.slow ? 1.6 : 1; }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x === undefined ? null : x; c.fast = 7; }

  // the time in which you may answer. true: you did. held: the first times the world stands still until you have
  function* open(sc, win, t, held) { var end = E.time + (held ? 1e9 : t); sc.held = !!held; sc.phase = win; while (E.time < end && sc.choice === null) yield 0; return sc.choice !== null; }

  // Once, before your second blow: what watching is
  A.first = function* (sc, card) {
    var F = sc.F, seen = R.Save.data.seen; E = R.Engine; N = R.Night; X = R.NightRead;
    if (F.turn > 0 && !seen.rwatch && X.canWatch(F) && !F.over) { seen.rwatch = true; yield 0.4; yield* card(['WATCH HIM', 'SPEND A LOOK, AND HE BEGINS FIRST. YOU SEE WHERE HIS BLADE GOES, AND THROW WHAT BEATS IT.', 'HIGH OVER HIS HEAD: STRIKE. UPRIGHT IN FRONT OF HIM: GUARD. LOW BEHIND HIM: FEINT.', 'BUT HE CAN LIE. LAND A BLOW WITHOUT WATCHING, AND YOU EARN A LOOK.']); }
  };
  // He begins, you watch
  A.watch = function* (sc) {
    var F = sc.F, S = sc.stage, k = S.kit, P = S.P, V = S.V, seen = R.Save.data.seen, held, b = F.now, q = F.read, s, c, r, gap, free;
    s = slow() / (q.quick || 1); S.busy = true; S.pace = null; S.st.breathe(false); sc.more = []; sc.line = null; seen.rsaw = (seen.rsaw || 0) + 1; held = seen.rsaw < 3; if (held) { b.lie = false; b.show = b.k; }      // the first two are true, and wait for you
    k.halt(P); k.halt(V); k.play(P, 'idle', 0); k.play(V, 'idle', 0); free = [P.free, V.free]; P.free = V.free = true; cam(S, 1.5, V.x + (V.x > P.x ? -21 : 21));      // he stands so that a blade behind his back is still in the picture
    sc.strip = { s: 'WHICH BLOW DOES HE BEGIN?', t: seen.rsaw < 5 ? 'HIGH: STRIKE. UPRIGHT: GUARD. LOW: FEINT' : q.m.known.sign ? 'IF HE LIES, ' + A.LIE[q.m.sign] : 'HE MAY LIE', d: 10 };
    sc.choice = null; yield 0.25; k.play(V, Q.clip(b.show, []), 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); sc.picking = true;
    if (!(yield* open(sc, 'saw', BODY * s, held))) { sc.picking = false; k.cut(V, HIS[b.k], FALL); sfx(b.k === 'F' ? 'whoosh_f' : 'swing', 0.8, 0.6); gap = V.x - P.x; if (Math.abs(gap) > 42) k.go(V, P.x + (gap > 0 ? 38 : -38), FALL, k.eIn); yield FALL; }
    c = sc.choice; sc.picking = false; sc.choice = null; sc.phase = null; sc.held = false; sc.line = null; k.halt(P); k.halt(V); sc.was = N.clone(F);
    P.free = free[0]; V.free = free[1]; r = X.answer(F, c, 'saw', false, R.Game.rng); cam(S, 0); return r;
  };
  // Put before what the room says about the blow
  A.told = function (r) {
    var n = A.NAME; if (r.when === 'knew') return ''; if (r.none) return 'TOO SLOW. ';
    return r.lie ? (r.won === 'p' ? 'YOU SAW THE LIE. ' : 'HE LIED: IT WAS NO ' + n[r.show] + '. ') : r.won === 'r' ? 'NO LIE: HE SHOWED A ' + n[r.show] + '. ' : '';
  };
  // What comes of it in his head, after the blow: the lie once more and still, he has noticed, he is hurt
  A.mind = function* (sc, r) {
    var F = sc.F, S = sc.stage, k = S.kit, V = S.V, m = F.read.m, i;
    if (r.ev.indexOf('fooled') >= 0) {
      if (r.empty) yield* hold(sc, 'HE SHOWED A ' + A.NAME[r.show] + ', AND HAD NONE LEFT. COUNT', 2.2);
      yield* pose(S, sc, Q.clip(r.show, [])); sfx('silence', 1, 0.7); sfx('mind', 1, 0.6); sc.ring = { show: r.show, lie: true }; sc.line = m.fooled > 2 ? A.SIGN[m.sign] + '. HE LIED' : 'LOOK AGAIN: ' + A.SIGN[m.sign] + '. THAT IS HOW HE LIES'; sc.lineC = 18; sc.taps = 0; for (i = 0; i < (m.fooled > 2 ? 40 : 100) && !(sc.taps && i > 24); i++) yield 1 / 30; sc.ring = null; sc.taps = 0; sc.line = null; done(S, sc);
    }
    if (r.ev.indexOf('hurt') >= 0) { S.busy = true; k.halt(V); k.play(V, 'kneel', 0.3); cam(S, 1.6, V.x - 8); sc.wide = 1; sfx('guard_break', 0.6); yield* hold(sc, 'HE IS HURT', 0.8); k.play(V, 'rise', 0.5); sfx('phase2', 1, 0.8); if (F.read.m.deed === 'letup') yield* hold(sc, 'NOW HE WILL LIE TO YOU', 1.5); done(S, sc); }
    else if (r.ev.indexOf('notice') >= 0) { yield* pose(S, sc, 'rk_notice'); sfx('mind', 1.2, 0.8); yield* hold(sc, 'HE NOTICED THAT YOU KNEW. A NEW HABIT ' + R.NightUI.HE[r.dropped[0]], 2.2); done(S, sc); }
  };
  function* hold(sc, s, t) { sc.line = s; sc.lineC = 18; sc.taps = 0; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }
  function* pose(S, sc, clip) { var k = S.kit, V = S.V; S.busy = true; sc.wide = 1; k.halt(V); k.halt(S.P); k.play(S.P, 'idle', 0); k.play(V, clip, 0); cam(S, 1.9, V.x + (V.x > S.P.x ? -10 : 10)); yield 0.3; }
  function done(S, sc) { S.kit.play(S.V, 'idle', 0.2); cam(S, 0); sc.wide = 0; S.busy = false; }

  // The blade he raises, one stroke of light in the same place in every room, whatever body he wears there: over his head (Strike), upright before him (Guard), low behind his back (Feint)
  var LINE = { S: [-3, 47, 27, 62], G: [-17, 10, -17, 56], F: [12, 17, 36, 3] };
  A.glint = function (g, sc) {
    var b = sc.ring || (sc.phase === 'saw' ? sc.F.now : null), S = sc.stage, st = S.st, P = S.P, V = S.V, C = R.Soot, L, z, x, y, f, d, u, v, i, n, w, a, c, X0, Y0, sign, now = R.Engine.time; if (!b) { sc.glint = null; return; }
    if (sc.glint === null || sc.glint === undefined) sc.glint = now; u = now - sc.glint; v = Math.max(0, Math.min(1, (u - 0.3) / 0.25)); u = Math.min(1, u / 0.22); u = 1 - (1 - u) * (1 - u); L = LINE[b.show]; sign = b.lie ? sc.F.read.m.sign : '';
    z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.5; z = Math.max(1, Math.min(1.8, z)); f = st.face(V); d = V.x > P.x ? 1 : -1; x = st.screenX(V); y = f ? f.y + (sc.F.room === 'bell' ? 20 : 44) * z : S.floor + V.y * z;
    if (sign === 'red' && v) ribbon(g, x + d * 5 * z, y - 38 * z, d, z, v, now);
    n = Math.round(Math.hypot(L[2] - L[0], L[3] - L[1]) * z);
    for (c = 0; c < 2; c++) for (i = 0; i < n * u; i++) {
      a = i / n; w = Math.max(1, Math.round((a < 0.12 ? a / 0.12 : 1 - (a - 0.12) * 0.75) * 3.4 * z)); X0 = x + d * (L[0] + (L[2] - L[0]) * a) * z; Y0 = y - (L[1] + (L[3] - L[1]) * a) * z;
      if (sign === 'gap' && v) { if (a > 0.42 && a < 0.42 + 0.2 * v) continue; if (a >= 0.62) { X0 += (L[3] - L[1]) * 0.26 * z * v; Y0 += (L[2] - L[0]) * 0.26 * z * v; } }      // the upper half slides off the lower
      if (c || w < 2) R.D.rect(g, Math.round(X0 - w / 2), Math.round(Y0 - w / 2), w, w, (i * 7 % 11) < 2 && a > 0.3 ? C.ASH : C.WHITE); else R.D.rect(g, Math.round(X0 - w / 2) - 1, Math.round(Y0 - w / 2) - 1, w + 2, w + 2, C.INK);
    }
    if (sign === 'eye' && v) star(g, f ? f.x : x, f ? f.y : y - 44 * z, z, v, now);
  };
  // the three ways to lie. One he has all night: his red cloth stands up behind him like a flame, his eye burns, his blade is in two pieces
  function ribbon(g, x, y, d, z, v, t) { var i, k, w, X0, Y0; for (k = 0; k < 2; k++) for (i = 0; i < 40 * v; i++) { w = Math.round((7 - i * 0.12) * z * 0.8); X0 = x + d * (i * 0.22 + 4 * Math.sin(i * 0.2 - t * 9) * i / 40) * z; Y0 = y - i * 1.05 * z; R.D.rect(g, Math.round(X0 - w / 2) - (k ? 0 : 1), Math.round(Y0) - (k ? 0 : 1), w + (k ? 0 : 2), k ? 2 : 4, k ? R.Soot.HIS : R.Soot.INK); } }
  function star(g, x, y, z, v, t) { var i, r = Math.round((15 + 2 * Math.sin(t * 17)) * z * v), w; x = Math.round(x); y = Math.round(y); for (i = r; i >= 0; i--) { w = i > r * 0.45 ? 1 : i > r * 0.2 ? 3 : 5; R.D.rect(g, x - i, y - (w >> 1), 1, w, R.Soot.HIS); R.D.rect(g, x + i, y - (w >> 1), 1, w, R.Soot.HIS); R.D.rect(g, x - (w >> 1), y - i, w, 1, R.Soot.HIS); R.D.rect(g, x - (w >> 1), y + i, w, 1, R.Soot.HIS); } R.D.rect(g, x - 1, y - 1, 3, 3, R.Soot.WHITE); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
