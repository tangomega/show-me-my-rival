// SHOW ME MY RIVAL 2.0 - one turn against him when he is read and not counted (rule: night_read.rule.js). R.NightReadShow.turn(sc) is a coroutine of the fight scene (night_fight.js); it gives back the result of N's rule.
//   He stands ('knew'), his body gives a blow away ('saw'), the blade falls ('late'). In any of the three you may answer, once. What a landed blow looks like stays the room's own business; here is only what comes before it, and a blade turned aside.
//   sc.phase: null | 'knew' | 'saw' | 'late'     sc.pace: 1, more is slower (the setting PACE in the menu)
(function (R) {
  'use strict';
  var A = R.NightReadShow = {}, Q = R.Read, PI2 = Math.PI / 2, E, N, X, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var STILL = [1.3, 1.1, 0.95, 0.85], BODY = [1.35, 1.15, 0.94, 0.68], FALL = [0.62, 0.56, 0.46, 0.32];      // by how close he stands. Seconds
  A.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.SIT = { open: 'THE FIRST BLOW', cut: 'AFTER YOUR CUT', hit: 'AFTER HIS HIT', aside: 'AFTER A PARRY', same: 'AFTER THE SAME BLOW' };
  A.SIGN = { look: 'HE LOOKED AWAY', foot: 'HIS FRONT FOOT LIFTED', hand: 'HIS FREE HAND OPENED' };
  A.LIE = { look: 'HE LOOKS AWAY', foot: 'HIS FRONT FOOT LIFTS', hand: 'HIS FREE HAND OPENS' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function slow() { return R.Save.data.settings && R.Save.data.settings.slow ? 1.6 : 1; }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x === undefined ? null : x; c.fast = 7; }

  // a window in which you may answer. true: you did
  function* open(sc, win, t) { var end = E.time + t; sc.phase = win; sc.view.t = win === 'knew' ? 4 : 2; while (E.time < end && sc.choice === null) yield 0; return sc.choice !== null; }

  A.turn = function* (sc) {
    var F = sc.F, S = sc.stage, k = S.kit, P = S.P, V = S.V, b = F.now, q = F.read, near = q.near, s, c, when, r, set = S.set, clip, gap; E = R.Engine; N = R.Night; X = R.NightRead;
    s = slow() * (q.hurt ? 0.88 : 1) / (q.quick || 1); S.busy = true; S.pace = null; S.st.breathe(false);
    if (set.near0 === undefined) set.near0 = set.near || 78; set.near = Math.max(44, set.near0 - near * 9); yield* S.settle(); k.halt(P); k.halt(V); k.play(P, 'idle', 0); k.play(V, 'idle', 0); cam(S, 1.5, (P.x + V.x) / 2 + (V.x > P.x ? 7 : -7));
    sc.choice = null; sc.picking = true; clip = Q.clip(b.show, b.marks);
    if (!(yield* open(sc, 'knew', STILL[near] * [0.7, 1, 1.4][q.m.patience] * s * (0.85 + 0.3 * Math.random())))) {
      k.play(V, clip, 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45);
      if (!(yield* open(sc, 'saw', BODY[near] * s))) { k.cut(V, HIS[b.k], FALL[near] * s); sfx(b.k === 'F' ? 'whoosh_f' : 'swing', 0.8, 0.6); gap = V.x - P.x; if (Math.abs(gap) > 42) k.go(V, P.x + (gap > 0 ? 38 : -38), FALL[near] * s, k.eIn); yield* open(sc, 'late', FALL[near] * s); }
    }
    c = sc.choice; when = sc.phase; sc.picking = false; sc.choice = null; sc.phase = null; k.halt(P); k.halt(V); sc.was = N.clone(F);
    if (c && when === 'knew') { k.play(V, clip, 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); yield 0.24; }                // what he had begun is always shown, or you could learn nothing from it
    r = X.answer(F, c, when, R.Game.rng); cam(S, 0); set.near = set.near0; return r;
  };
  A.aside = function* (sc, r) {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, lead = 0.1; S.busy = true; k.cut(V, HIS[r.r], lead); k.cut(P, r.p === 'F' ? 'feint' : 'parry', r.p === 'F' ? lead : 0); yield lead; S.st.top = 'p';
    k.spark((P.x + V.x) / 2, -34, 16, -PI2, 3, 240, 23, 22); k.hold(0.04); k.shake(2); k.go(P, P.x - d * 12, 0.24, k.eOut); P.skid = 0.24; sfx('parry', 1.1); sfx('clash_g', 1, 0.6); sc.line = A.told(r); sc.lineC = 0; yield 0.4; sfx('step', 0.5); k.halt(P); k.play(P, 'idle', 0);
  };
  A.told = function (r) {
    var n = A.NAME, a = n[r.p], b = n[r.r]; if (r.ev.indexOf('aside') >= 0) return 'TURNED ASIDE. NOTHING LANDS. HE COMES CLOSER';
    if (r.none) return 'TOO LATE. IT WAS A ' + b; if (r.p === r.r) return 'BOTH ' + a + (r.won === 'p' ? '. YOUR COIN WINS IT' : '. HE IS STRONGER');
    if (r.won === 'p') return (r.lie ? 'YOU SAW THE LIE. ' : r.when === 'knew' ? 'YOU KNEW HIM. ' : '') + a + ' BEATS ' + b;
    return r.lie ? 'HE SHOWED ' + n[r.show] + ' AND THREW ' + b : b + ' BEATS ' + a;
  };
  // What comes of it in his head, after the blow: the lie once more and still, he has noticed, he is hurt
  A.mind = function* (sc, r, card) {
    var F = sc.F, S = sc.stage, k = S.kit, V = S.V, m = F.read.m, seen = R.Save.data.seen, i;
    if (r.ev.indexOf('fooled') >= 0) {
      if (m.fooled > 2) { yield* hold(sc, A.SIGN[m.sign] + '. HE LIED', 1); }
      else { yield* pose(S, sc, Q.clip(r.show, [m.sign])); sfx('silence', 1, 0.7); sfx('mind', 1, 0.6); sc.ring = { sign: m.sign, show: r.show, t: 0 }; sc.line = 'LOOK AGAIN: ' + A.SIGN[m.sign] + '. HE DOES THAT WHEN HE LIES'; sc.lineC = 18; sc.taps = 0; for (i = 0; i < 100 && !(sc.taps && i > 24); i++) { sc.ring.t += 1 / 30; yield 1 / 30; } sc.ring = null; sc.taps = 0; sc.line = null; done(S, sc); }
    }
    if (r.ev.indexOf('hurt') >= 0) { S.busy = true; k.halt(V); k.play(V, 'kneel', 0.3); cam(S, 1.6, V.x - 8); sc.wide = 1; sfx('guard_break', 0.6); yield* hold(sc, 'HE IS HURT', 0.8); k.play(V, 'rise', 0.5); sfx('phase2', 1, 0.8); yield* hold(sc, 'NOW HE FIGHTS ANOTHER WAY: NEW HABITS', 1.5); done(S, sc); }
    else if (r.ev.indexOf('notice') >= 0) { yield* pose(S, sc, 'rk_notice'); sfx('mind', 1.2, 0.8); yield* hold(sc, 'HE NOTICED. ' + A.SIT[r.sit] + ' HE MAY LIE NOW', 1.6); done(S, sc); }
    else if (r.ev.indexOf('drops') >= 0) yield* hold(sc, A.SIT[r.sit] + ' HE WILL DO SOMETHING NEW', 1.2);
    if (r.ev.indexOf('aside') >= 0 && !seen.raside) { seen.raside = true; yield* card(['TURNED ASIDE', 'IN THE LAST MOMENT YOU ONLY TURN HIS BLADE. NOBODY IS HURT, NOTHING COUNTS.', 'BUT HE COMES A STEP CLOSER, AND FROM CLOSE BY HE IS FASTER.']); }
  };
  function* hold(sc, s, t) { sc.line = s; sc.lineC = 18; sc.taps = 0; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }
  function* pose(S, sc, clip) { var k = S.kit, V = S.V; S.busy = true; sc.wide = 1; k.halt(V); k.halt(S.P); k.play(S.P, 'idle', 0); k.play(V, clip, 0); cam(S, 1.9, V.x + (V.x > S.P.x ? -10 : 10)); yield 0.3; }
  function done(S, sc) { S.kit.play(S.V, 'idle', 0.2); cam(S, 0); sc.wide = 0; S.busy = false; }

  // a brush ring round the place that gave him away
  A.ring = function (g, sc) {
    var q = sc.ring, S = sc.stage, st = S.st, P = S.P, V = S.V, z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.6, x = st.screenX(V), y = S.floor + V.y * z, f = st.face(V), d = V.x > P.x ? 1 : -1, i, a, n, r = 9 * z, u, w;
    if (q.sign === 'look') { u = f ? f.x : x; w = f ? f.y : y - 44 * z; } else if (q.sign === 'foot') { u = x - d * 20 * z; w = y - 13 * z; } else { u = x + d * (q.show === 'G' ? 21 : -22) * z; w = y - (q.show === 'G' ? 38 : q.show === 'S' ? 33 : 36) * z; }
    n = Math.min(1, q.t * 3) * 60; for (i = 0; i < n; i++) { a = -2 + i / 60 * 6.6; R.D.rect(g, Math.round(u + Math.cos(a) * r), Math.round(w + Math.sin(a) * r), i < 40 ? 2 : 1, i < 40 ? 2 : 1, R.Soot.HIS); }
  };
  // What you know of him, in the upper row: after your cut, after his hit, after a parry. The one that counts now is underlined
  A.row = function (g, F, y) {
    var S = R.Soot, U = R.NightUI, q = F.read, m = q.m, s = R.NightRead.set(F), L = [['cut', 'CUT', 60], ['hit', 'HIT', 95], ['aside', 'PARRY', 130]], i, k, wise, c;
    for (i = 0; i < 3; i++) { k = m.known[s][L[i][0]]; wise = k && m.wise[s][L[i][0]]; c = q.sit === L[i][0] ? S.WHITE : S.GREY; U.T(g, L[i][1], L[i][2], y + 3, c); if (k) S.sign(g, k, L[i][2] + (i === 2 ? 32 : 20), y, 11, wise ? S.HIS : c); else U.T(g, '?', L[i][2] + (i === 2 ? 34 : 22), y + 3, c); if (q.sit === L[i][0]) R.D.rect(g, L[i][2], y + 13, i === 2 ? 43 : 31, 1, wise ? S.HIS : S.WHITE); }
  };
  // The strip over your blows: which moment this is, and what you know about it
  A.strip = function (F) {
    var q = F.read, h = R.NightRead.habit(F), u = R.NightRead.sure(F), m = q.m;
    if (!h) return { s: A.SIT[q.sit], t: m.known.sign ? 'A LIE: ' + A.LIE[m.sign] : 'WATCH HIS BODY', d: 10 };
    return { s: A.SIT[q.sit], t: u === 'new' ? 'YOU HAVE NOT SEEN THIS YET' : u === 'sure' ? 'HE THROWS A ' + A.NAME[h] + '. ALWAYS SO FAR' : m.known.sign ? 'HE MAY LIE: ' + A.LIE[m.sign] : 'HE NOTICED. HE MAY LIE', d: u === 'wise' ? 19 : 10 };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
