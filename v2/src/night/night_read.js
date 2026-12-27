// SHOW ME MY RIVAL 2.0 - what is seen of a Rival who shows you a blow and may be lying (rule: night_read.rule.js). R.NightReadShow, used by the fight scene (night_fight.js).
//   stance(sc)  before your throw he raises his blade and stands like that, for as long as you think. release(sc) when you have thrown
//   look(sc)    a look is spent: if it is a lie, its sign appears
//   mind(sc, r) after the blow: what a lie looked like, that he noticed
(function (R) {
  'use strict';
  var A = R.NightReadShow = {}, X = R.NightRead, Q = R.Read, E = R.Engine, FROM = null;
  A.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.SIGN = { red: 'HIS RED CLOTH RISES', gap: 'HIS BLADE BREAKS IN TWO', eye: 'HIS EYE LIGHTS UP' };
  A.WHEN = { open: 'WITH A NEW HAND', hurt: 'WHEN YOU HIT HIM', hit: 'AFTER HE HITS YOU' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x === undefined ? null : x; c.fast = 7; }

  // Once, before your first blow: what it is about. After two of them: when he lies
  A.first = function* (sc, card) {
    var seen = R.Save.data.seen, F = sc.F;
    if (!seen.rwatch) { seen.rwatch = 1; yield 0.3; yield* card(['HE SHOWS YOU A BLOW', 'HIGH OVER HIS HEAD: STRIKE. UPRIGHT BEFORE HIM: GUARD. LOW BEHIND HIM: FEINT.', 'DO YOU BELIEVE HIM? THEN THROW WHAT BEATS IT.', 'DO YOU THINK HE LIES? THEN THROW THE SAME AS HE SHOWS. IT BEATS THE LIE.']); }
    else if (seen.rwatch === 1 && F.turn > 1) { seen.rwatch = 2; yield 0.5; yield* card(['WHEN DOES HE LIE?', 'HE HAS HABITS: WITH A NEW HAND, WHEN YOU HIT HIM, AFTER HE HITS YOU. IN ONE OF THEM HE ALWAYS LIES, IN ONE HE NEVER DOES.', 'FIND OUT WHICH. YOU KEEP A COUNT OF IT UNDER HIM.', 'NOT SURE? LOOK CLOSER. BEAT A LIE, AND YOU EARN ANOTHER LOOK.']); }
  };
  // What you know about this very moment
  A.strip = function (F) {
    var b = F.now, q, sure; if (!b) return null;
    if (b.looked) return { s: b.lie ? 'IT IS A LIE: ' + A.SIGN[F.read.m.sign] : 'IT IS TRUE: NOTHING STIRS', t: b.lie ? 'THROW THE SAME AS HE SHOWS' : 'THROW WHAT BEATS IT', d: 19 };
    if (F.read.m.deed === 'betray') return { s: 'DO YOU BELIEVE HIM?', t: 'YOU BETRAYED HIM. THERE IS NO TELLING', d: 10 };
    q = X.known(F); if (!q) return { s: 'DO YOU BELIEVE HIM?', t: { open: 'YOU HAVE NOT SEEN HIM WITH A NEW HAND', hurt: 'YOU HAVE NOT SEEN HIM AFTER A HIT', hit: 'YOU HAVE NOT SEEN HIM AFTER HE LANDS' }[b.place], d: 10 };
    sure = q[0] === 0 || q[0] === q[1]; return { s: A.WHEN[b.place] + ': ' + (q[0] ? 'LIED ' + q[0] : 'TRUE ' + q[1]) + ' OF ' + q[1], t: 'DO YOU BELIEVE HIM?', d: sure && q[1] > 1 ? 19 : 10 };
  };
  A.stance = function (sc) {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, b = sc.F.now; E = R.Engine; S.busy = true; S.pace = null; S.st.breathe(false); k.halt(P); k.halt(V); k.play(P, 'idle', 0); FROM = [P.free, V.free]; P.free = V.free = true;
    cam(S, Math.max(1, Math.min(1.5, 180 / (Math.abs(V.x - P.x) + 58))), (P.x + V.x) / 2 + (V.x > P.x ? 14 : -14));      // both in the picture, and a blade behind his back
    k.play(V, Q.clip(b.show, []), 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); sc.phase = 'saw'; sc.glint = sc.lieAt = null;
  };
  A.release = function (sc) { var S = sc.stage; if (sc.phase !== 'saw') return; sc.phase = null; S.kit.halt(S.V); S.P.free = FROM[0]; S.V.free = FROM[1]; cam(S, 0); S.st.breathe(true); S.busy = false; };
  A.look = function (sc) { X.look(sc.F); sfx('silence', 1, 0.6); sfx('mind', sc.F.now.lie ? 0.8 : 1.4, 0.6); sc.lieAt = null; };
  // Put before what the room says about the blow
  A.told = function (r) { return r.ev.indexOf('caught') >= 0 ? 'HE LIED, AND YOU KNEW. ' : r.lie ? 'HE LIED. ' : r.won === 'r' ? 'HE MEANT IT. ' : ''; };
  A.mind = function* (sc, r) {
    var F = sc.F, S = sc.stage, seen = R.Save.data.seen;
    if (r.ev.indexOf('fooled') >= 0 && r.empty) yield* hold(sc, 'HE SHOWED A ' + A.NAME[r.show] + ', AND HELD NONE. COUNT', 2);
    if (r.ev.indexOf('look') >= 0 && !seen.rlook) { seen.rlook = true; yield* hold(sc, 'YOU BEAT A LIE. THAT EARNS A CLOSER LOOK', 1.8); }
    if (r.ev.indexOf('notice') >= 0) { S.busy = true; S.st.breathe(false); S.kit.halt(S.V); S.kit.play(S.V, 'rk_notice', 0); cam(S, 1.9, S.V.x + (S.V.x > S.P.x ? -10 : 10)); sfx('mind', 0.7, 0.9); S.kit.shake(2); yield* hold(sc, 'HE NOTICED THAT YOU KNOW HIM ' + A.WHEN[r.dropped] + '. HE CHANGES', 2.4); S.kit.play(S.V, 'idle', 0.2); cam(S, 0); S.st.breathe(true); S.busy = false; }
  };
  function* hold(sc, s, t) { sc.line = s; sc.lineC = 18; sc.taps = 0; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }

  // The blade he raises, one stroke of light in the same place in every room, whatever body he wears there: over his head (Strike), upright before him (Guard), low behind his back (Feint)
  var LINE = { S: [-3, 47, 27, 62], G: [-17, 10, -17, 56], F: [12, 17, 36, 3] };
  A.glint = function (g, sc) {
    var b = sc.phase === 'saw' ? sc.F.now : null, S = sc.stage, st = S.st, P = S.P, V = S.V, C = R.Soot, L, z, x, y, f, d, u, v, i, n, w, a, c, X0, Y0, sign, now = R.Engine.time; if (!b) { sc.glint = null; return; }
    if (sc.glint === null || sc.glint === undefined) sc.glint = now; u = now - sc.glint; if (b.looked && b.lie && !sc.lieAt) sc.lieAt = now; v = sc.lieAt ? Math.min(1, (now - sc.lieAt) / 0.3) : 0; u = Math.min(1, u / 0.22); u = 1 - (1 - u) * (1 - u); L = LINE[b.show]; sign = v ? sc.F.read.m.sign : '';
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
