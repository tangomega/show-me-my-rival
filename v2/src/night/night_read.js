// SHOW ME MY RIVAL 2.0 - what is seen when you watch him (rule: night_read.rule.js). R.NightReadShow.watch(sc) is a coroutine of the fight scene (night_fight.js); it gives back the result of the rule.
//   His body gives a blow away ('saw'), the blade falls ('late'). In either you may answer, once. What a landed blow looks like stays the room's own business; here is only what comes before it, a blade turned aside, and what he makes of it.
//   sc.phase: null | 'saw' | 'late'
(function (R) {
  'use strict';
  var A = R.NightReadShow = {}, Q = R.Read, PI2 = Math.PI / 2, E, N, X, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var BODY = [1.7, 1.45, 1.2], FALL = [0.65, 0.58, 0.5];      // by how close he stands. Seconds
  A.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.SIGN = { look: 'HE LOOKED AWAY', foot: 'HIS FRONT FOOT LIFTED', hand: 'HIS FREE HAND OPENED' };
  A.LIE = { look: 'HE LOOKS AWAY', foot: 'HIS FRONT FOOT LIFTS', hand: 'HIS FREE HAND OPENS' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function slow() { return R.Save.data.settings && R.Save.data.settings.slow ? 1.6 : 1; }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x === undefined ? null : x; c.fast = 7; }

  // a window in which you may answer. true: you did
  // held: the first times, the world stands still until you have answered, and a line says what this is about
  function* open(sc, win, t, held) { var end = E.time + (held ? 1e9 : t); sc.held = !!held; if (held) { sc.line = held; sc.lineC = 0; sfx('mind', 1, 0.5); } sc.phase = win; while (E.time < end && sc.choice === null) yield 0; return sc.choice !== null; }

  // Before each turn: he stands as near as he has come; the first time, after one blow, what watching is
  A.first = function* (sc, card) {
    var F = sc.F, S = sc.stage, set = S.set, seen = R.Save.data.seen; E = R.Engine; N = R.Night; X = R.NightRead; if (set.near0 === undefined) set.near0 = set.near || 78; if (set.near !== Math.max(46, set.near0 - F.read.near * 9)) { set.near = Math.max(46, set.near0 - F.read.near * 9); S.st.breathe(false); yield* S.settle(); S.st.breathe(true); }
    if (F.turn > 0 && !seen.rwatch && X.canWatch(F) && !F.over) { seen.rwatch = true; yield 0.4; yield* card(['WATCH HIM', 'YOU MAY LET HIM BEGIN. HIS BODY SHOWS THE BLOW BEFORE IT FALLS, AND YOU THROW WHAT BEATS IT.', 'BUT SO LATE IT ONLY SCRATCHES HIM, AND HE COMES A STEP CLOSER. AFTER THREE HE IS TOO CLOSE TO WATCH.', 'A BLOW YOU LAND WITHOUT WATCHING THROWS HIM BACK.']); }
  };
  // He begins, you watch
  A.watch = function* (sc) {
    var F = sc.F, S = sc.stage, k = S.kit, P = S.P, V = S.V, seen = R.Save.data.seen, tell = null, b = F.now, q = F.read, near = q.near, s, c, when, r, clip, gap;
    s = slow() * (q.hurt ? 0.9 : 1) / (q.quick || 1); S.busy = true; S.pace = null; S.st.breathe(false); sc.more = []; sc.line = null;
    k.halt(P); k.halt(V); k.play(P, 'idle', 0); k.play(V, 'idle', 0); cam(S, 1.65, (P.x + V.x) / 2 + (V.x > P.x ? 7 : -7)); sc.strip = { s: 'HIS BODY SHOWS A BLOW', t: q.m.known.sign ? 'A LIE: ' + A.LIE[q.m.sign] : 'HE MAY LIE. LOOK CLOSELY', d: 10 };
    if ((seen.rsaw || 0) < 2) { seen.rsaw = (seen.rsaw || 0) + 1; if (b.lie) { b.lie = false; b.show = b.k; b.marks = []; } tell = sc.view.p.hand[N.ANS[b.show]] ? 'HIS BODY SHOWS A ' + A.NAME[b.show] + '. THROW WHAT BEATS IT' : 'A ' + A.NAME[b.show] + ' COMES. NOTHING YOU HOLD BEATS IT'; }
    clip = Q.clip(b.show, b.marks); sc.choice = null; yield 0.25; k.play(V, clip, 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); sc.picking = true;
    if (!(yield* open(sc, 'saw', BODY[near] * s, tell))) { k.cut(V, HIS[b.k], FALL[near] * s); sfx(b.k === 'F' ? 'whoosh_f' : 'swing', 0.8, 0.6); gap = V.x - P.x; if (Math.abs(gap) > 42) k.go(V, P.x + (gap > 0 ? 38 : -38), FALL[near] * s, k.eIn); yield* open(sc, 'late', FALL[near] * s); }
    c = sc.choice; when = sc.phase; sc.picking = false; sc.choice = null; sc.phase = null; sc.held = false; sc.line = null; k.halt(P); k.halt(V); sc.was = N.clone(F);
    r = X.answer(F, c, when, false, R.Game.rng); cam(S, 0); return r;
  };
  A.aside = function* (sc, r) {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, lead = 0.1; S.busy = true; k.cut(V, HIS[r.r], lead); k.cut(P, r.p === 'F' ? 'feint' : 'parry', r.p === 'F' ? lead : 0); yield lead; S.st.top = 'p';
    k.spark((P.x + V.x) / 2, -34, 16, -PI2, 3, 240, 23, 22); k.hold(0.04); k.shake(2); k.go(P, P.x - d * 12, 0.24, k.eOut); P.skid = 0.24; sfx('parry', 1.1); sfx('clash_g', 1, 0.6); sc.line = A.told(r); sc.lineC = 0; yield 0.4; sfx('step', 0.5); k.halt(P); k.play(P, 'idle', 0);
  };
  // Put before or in place of what the room says about the blow
  A.told = function (r) {
    var n = A.NAME; if (r.ev.indexOf('aside') >= 0) return 'TURNED ASIDE. NOBODY IS HURT'; if (r.none) return 'YOU TAKE IT. '; if (r.when === 'knew') return '';
    if (r.lie) return (r.won === 'p' ? 'YOU SAW THE LIE. ' : 'HE SHOWED ' + n[r.show] + (r.empty ? ', AND HAD NONE LEFT. ' : '. IT WAS A LIE. ')); return '';
  };
  // What comes of it in his head, after the blow: the lie once more and still, he has noticed, he is hurt
  A.mind = function* (sc, r, card) {
    var F = sc.F, S = sc.stage, k = S.kit, V = S.V, m = F.read.m, seen = R.Save.data.seen, i;
    if (r.ev.indexOf('fooled') >= 0) {
      if (m.fooled > 2) { yield* hold(sc, A.SIGN[m.sign] + '. HE LIED', 1); }
      else { if (r.empty) yield* hold(sc, 'HE SHOWED A ' + A.NAME[r.show] + '. HE HAD NONE LEFT. COUNT', 2.2); yield* pose(S, sc, Q.clip(r.show, [m.sign])); sfx('silence', 1, 0.7); sfx('mind', 1, 0.6); sc.ring = { sign: m.sign, show: r.show, t: 0 }; sc.line = 'LOOK AGAIN: ' + A.SIGN[m.sign] + '. HE DOES THAT WHEN HE LIES'; sc.lineC = 18; sc.taps = 0; for (i = 0; i < 100 && !(sc.taps && i > 24); i++) { sc.ring.t += 1 / 30; yield 1 / 30; } sc.ring = null; sc.taps = 0; sc.line = null; done(S, sc); }
    }
    if (r.ev.indexOf('hurt') >= 0) { S.busy = true; k.halt(V); k.play(V, 'kneel', 0.3); cam(S, 1.6, V.x - 8); sc.wide = 1; sfx('guard_break', 0.6); yield* hold(sc, 'HE IS HURT', 0.8); k.play(V, 'rise', 0.5); sfx('phase2', 1, 0.8); if (F.read.m.deed === 'letup') yield* hold(sc, 'NOW HE WILL LIE TO YOU', 1.5); done(S, sc); }
    else if (r.ev.indexOf('notice') >= 0) { yield* pose(S, sc, 'rk_notice'); sfx('mind', 1.2, 0.8); yield* hold(sc, 'HE NOTICED. ' + R.NightUI.HE[r.dropped[0]] + ' HE WILL NOT THROW A ' + A.NAME[r.dropped[1]] + ' AGAIN', 2); done(S, sc); }
    if (F.read.near >= R.NightRead.NEAR && !F.over && !seen.rnear) { seen.rnear = true; yield* card(['TOO CLOSE', 'FROM HERE HE CANNOT BE WATCHED. THROW, AND LAND IT: THAT THROWS HIM BACK.']); }
  };
  function* hold(sc, s, t) { sc.line = s; sc.lineC = 18; sc.taps = 0; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }
  function* pose(S, sc, clip) { var k = S.kit, V = S.V; S.busy = true; sc.wide = 1; k.halt(V); k.halt(S.P); k.play(S.P, 'idle', 0); k.play(V, clip, 0); cam(S, 1.9, V.x + (V.x > S.P.x ? -10 : 10)); yield 0.3; }
  function done(S, sc) { S.kit.play(S.V, 'idle', 0.2); cam(S, 0); sc.wide = 0; S.busy = false; }

  // The blade he raises, one stroke of light in the same place in every room, whatever body he wears there: over his head (Strike), upright before him (Guard), low behind his back (Feint)
  var LINE = { S: [-3, 47, 27, 62], G: [-17, 10, -17, 56], F: [12, 17, 36, 3] };
  A.glint = function (g, sc) {
    var b = sc.F.now, S = sc.stage, st = S.st, P = S.P, V = S.V, L, z, x, y, f, d, u, i, n, w, a, c, X0, Y0; if (sc.phase !== 'saw' || !b) { sc.glint = null; return; }
    if (sc.glint === null || sc.glint === undefined) sc.glint = R.Engine.time; u = Math.min(1, (R.Engine.time - sc.glint) / 0.22); u = 1 - (1 - u) * (1 - u); L = LINE[b.show]; z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.5; z = Math.max(1, Math.min(1.8, z)); f = st.face(V); d = V.x > P.x ? 1 : -1; x = st.screenX(V); y = f ? f.y + (sc.F.room === 'bell' ? 20 : 44) * z : S.floor + V.y * z;
    n = Math.round(Math.hypot(L[2] - L[0], L[3] - L[1]) * z); for (c = 0; c < 2; c++) for (i = 0; i < n * u; i++) { a = i / n; w = Math.max(1, Math.round((a < 0.12 ? a / 0.12 : 1 - (a - 0.12) * 0.75) * 3.4 * z)); X0 = x + d * (L[0] + (L[2] - L[0]) * a) * z; Y0 = y - (L[1] + (L[3] - L[1]) * a) * z; if (c || w < 2) R.D.rect(g, Math.round(X0 - w / 2), Math.round(Y0 - w / 2), w, w, (i * 7 % 11) < 2 && a > 0.3 ? R.Soot.ASH : R.Soot.WHITE); else R.D.rect(g, Math.round(X0 - w / 2) - 1, Math.round(Y0 - w / 2) - 1, w + 2, w + 2, R.Soot.INK); }
  };
  // a brush ring round the place that gave him away
  A.ring = function (g, sc) {
    var q = sc.ring, S = sc.stage, st = S.st, P = S.P, V = S.V, z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.6, x = st.screenX(V), y = S.floor + V.y * z, f = st.face(V), d = V.x > P.x ? 1 : -1, i, a, n, r = 9 * z, u, w;
    if (q.sign === 'look') { u = f ? f.x : x; w = f ? f.y : y - 44 * z; } else if (q.sign === 'foot') { u = x - d * 20 * z; w = y - 13 * z; } else { u = x + d * (q.show === 'G' ? 21 : -22) * z; w = y - (q.show === 'G' ? 38 : q.show === 'S' ? 33 : 36) * z; }
    n = Math.min(1, q.t * 3) * 60; for (i = 0; i < n; i++) { a = -2 + i / 60 * 6.6; R.D.rect(g, Math.round(u + Math.cos(a) * r), Math.round(w + Math.sin(a) * r), i < 40 ? 2 : 1, i < 40 ? 2 : 1, R.Soot.HIS); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
