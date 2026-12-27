// SHOW ME MY RIVAL 2.0 - what is seen of a Rival who shows you a blow and may be lying (rule: night_read.rule.js). R.NightReadShow, used by the fight scene (night_fight.js).
//   stance(sc)  before your throw he raises his blade and stands like that, for as long as you think. release(sc) when you have thrown
//   look(sc)    a look is spent: the sign his body gives appears
//   mind(sc, r) after the blow: what a lie looked like, that he changes when he lies
(function (R) {
  'use strict';
  var A = R.NightReadShow = {}, X = R.NightRead, Q = R.Read, E = R.Engine, FROM = null;
  A.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.SIGN = { red: 'HIS RED CLOTH RISES', gap: 'HIS BLADE BREAKS IN TWO', eye: 'HIS EYE LIGHTS UP' };
  A.CELL = { open: 'NEW ROUND', hurt: 'YOU HIT', hit: 'HE HIT' };
  A.WHEN = { open: 'AT A NEW ROUND', hurt: 'WHEN YOU HIT HIM', hit: 'AFTER HE HITS YOU' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x === undefined ? null : x; c.fast = 7; }

  // Once, before your first blow: what it is about. Later, when they matter: the look, and that he changes
  A.first = function* (sc, card) {
    var seen = R.Save.data.seen, F = sc.F;
    if (!seen.rwatch) { seen.rwatch = 1; yield 0.3; yield* card(['HE SHOWS YOU A BLOW', 'OVER HIS HEAD: STRIKE. UPRIGHT: GUARD. LOW BEHIND HIM: FEINT. HE MEANS IT, OR HE LIES.', 'BELIEVE HIM: THROW WHAT BEATS IT.', 'DOUBT HIM: THROW THE SAME AS HE SHOWS.', 'GUESS WRONG, AND HE HITS YOU. NOT SURE? THE THIRD BLOW BRACES: HE HITS YOU, BUT ONLY A THIRD AS HARD.']);
      yield* card(['WHEN DOES HE LIE?', 'THERE ARE THREE MOMENTS: A NEW ROUND, AFTER YOU HIT HIM, AFTER HE HITS YOU.', 'AT ONE OR TWO OF THEM HE LIES, EVERY TIME. AT THE REST HE NEVER DOES.', 'FIND OUT WHICH. BEAT A LIE, AND IT MOVES TO ANOTHER MOMENT.']); }
    else if (seen.rwatch === 1 && F.turn > 0 && F.read.looks) { seen.rwatch = 2; yield 0.5; yield* card(['LOOK CLOSER', 'HIS BODY GIVES A SIGN: ONE WHEN HE LIES, ANOTHER WHEN HE MEANS IT.', 'HIS CLOTH, HIS BLADE OR HIS EYE. LEARN WHICH IS WHICH: THEY STAY THE SAME ALL NIGHT.']); }
  };
  // The three moments, which one it is now, and what you have seen of each since he changed them. Under them what the room says, or what his hit would take
  A.strip = function (F) {
    var b = F.now, m = F.read.m, w, d = R.NightRooms.of(F), k; if (!b || F.oath && !F.oath.p) return null;
    k = b.looked;
    w = '';
    return { cells: X.PLACES.map(function (p) { return { s: A.CELL[p], now: p === b.place, m: m.facts[p] || null }; }), t: d && d.foot && X.canLook(F) ? d.foot(F) : k ? A.SIGN[b.lie ? m.sign : m.still] : w || 'DO YOU BELIEVE HIM?', d: 10 };
  };
  A.hits = function (F) { return /nave|auction|bridge|oath/.test(F.room) ? null : hits(F); };
  // the least and the most that one of the blows he holds would take from you now
  function hits(F) { var l = ['S', 'G', 'F'].filter(function (k) { return F.r.hand[k] > 0; }).map(function (k) { return R.Night.weight(F, 'r', k); }), a = Math.min.apply(0, l), b = Math.max.apply(0, l); return a === b ? a : a + '-' + b; }
  // What a card is worth against the blow he shows: the word for what you do by throwing it
  A.means = function (F, k) { var s = F.now.show, a = R.Night.ANS[s], u = F.call; return k === (u ? s : a) ? ['BELIEVE', true] : k === (u ? R.Night.ANS[a] : s) ? ['DOUBT', true] : [u ? 'YOU SINK' : 'BRACE', false]; };
  // and what bracing costs
  A.brace = function (F) { return F.room === 'nave' ? '1 STEP' : !X.dear(F) && /auction|bridge|sundial|penance/.test(F.room) ? 'HE LANDS' : 'LOSE ' + X.braced(R.Night.weight(F, 'r', F.now.show), F); };
  // His two signs, as far as you have learned them
  A.signs = function (m) { return m && m.learned ? Object.keys(m.learned).map(function (k) { return [A.SIGN[k] + ':', m.learned[k] === 'lie' ? 'A LIE' : 'TRUE']; }) : []; };
  A.stance = function (sc) {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, b = sc.F.now; E = R.Engine; S.busy = true; S.pace = null; S.st.breathe(false); k.halt(P); k.halt(V); k.play(P, 'idle', 0); FROM = [P.free, V.free]; P.free = V.free = true;
    cam(S, Math.max(1, Math.min(1.5, 180 / (Math.abs(V.x - P.x) + 58))), (P.x + V.x) / 2 + (V.x > P.x ? 14 : -14));      // both in the picture, and a blade behind his back
    k.play(V, Q.clip(b.show, []), 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); sc.phase = 'saw'; sc.glint = sc.lieAt = null;
  };
  A.release = function (sc) { var S = sc.stage; if (sc.phase !== 'saw') return; sc.phase = null; S.kit.halt(S.V); S.P.free = FROM[0]; S.V.free = FROM[1]; cam(S, 0); S.st.breathe(true); S.busy = false; };
  A.look = function (sc) { X.look(sc.F); sfx('silence', 1, 0.6); sfx('mind', { red: 0.8, gap: 1.1, eye: 1.4 }[sc.F.now.lie ? sc.F.read.m.sign : sc.F.read.m.still], 0.6); sc.lieAt = null; };
  // In place of "strike beats feint": what you took him for, and what he was
  A.told = function (r) {
    var N = R.Night, call = r.was && r.was.call, same = r.p === r.show; if (call) return r.lie ? 'HE LIED' : 'HE MEANT IT';
    if (r.braced) return r.lie ? 'YOU BRACED. HE LIED' : 'YOU BRACED. HE MEANT IT';
    return same ? r.lie ? r.known ? 'HE LIED, AND YOU KNEW' : 'HE LIED. YOU GUESSED RIGHT' : 'YOU DOUBTED HIM. HE MEANT IT' : r.lie ? 'YOU BELIEVED HIM. HE LIED' : r.known ? 'HE MEANT IT, AND YOU KNEW' : 'HE MEANT IT. YOU GUESSED RIGHT';
  };
  A.mind = function* (sc, r) {
    var F = sc.F, S = sc.stage, seen = R.Save.data.seen;
    if (r.sign) yield* hold(sc, A.SIGN[r.sign] + ': ' + (r.lie ? 'THAT WAS A LIE' : 'HE MEANT IT') + '. REMEMBER IT', 2.2);
    if (r.ev.indexOf('moved') < 0 || F.over) return; sfx('mind', 0.7, 0.8); if (seen.rmoved && F.rmoved && r.ev.indexOf('felt') < 0) { yield* hold(sc, 'HIS LIE MOVES', 1.1); return; }
    F.rmoved = true; S.busy = true; S.st.breathe(false); S.kit.halt(S.V); S.kit.play(S.V, 'rk_notice', 0); cam(S, 1.9, S.V.x + (S.V.x > S.P.x ? -10 : 10)); S.kit.shake(2); yield* hold(sc, r.ev.indexOf('felt') >= 0 ? 'HE FEELS THAT YOU KNOW HIM. HIS LIE MOVES' : seen.rmoved ? 'HIS LIE MOVES' : 'YOU BEAT HIS LIE. IT MOVES TO ANOTHER MOMENT', seen.rmoved ? 1.6 : 3); seen.rmoved = true; S.kit.play(S.V, 'idle', 0.2); cam(S, 0); S.st.breathe(true); S.busy = false;
  };
  function* hold(sc, s, t) { sc.line = s; sc.lineC = 18; sc.taps = 0; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; sc.line = null; }

  // The blade he raises, one stroke of light in the same place in every room, whatever body he wears there: over his head (Strike), upright before him (Guard), low behind his back (Feint)
  var LINE = { S: [-3, 47, 27, 62], G: [-17, 10, -17, 56], F: [12, 17, 36, 3] };
  A.glint = function (g, sc) {
    var b = sc.phase === 'saw' ? sc.F.now : null, S = sc.stage, st = S.st, P = S.P, V = S.V, C = R.Soot, L, z, x, y, f, d, u, v, i, n, w, a, c, X0, Y0, sign, now = R.Engine.time; if (!b) { sc.glint = null; return; }
    if (sc.glint === null || sc.glint === undefined) sc.glint = now; u = now - sc.glint; if (b.looked && !sc.lieAt) sc.lieAt = now; v = sc.lieAt ? Math.min(1, (now - sc.lieAt) / 0.3) : 0; u = Math.min(1, u / 0.22); u = 1 - (1 - u) * (1 - u); L = LINE[b.show]; sign = v ? b.lie ? sc.F.read.m.sign : sc.F.read.m.still : '';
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
  // the three signs his body can give. One stands for a lie and one for the truth, until you break him: his red cloth stands up behind him like a flame, his eye burns, his blade is in two pieces
  function ribbon(g, x, y, d, z, v, t) { var i, k, w, X0, Y0; for (k = 0; k < 2; k++) for (i = 0; i < 40 * v; i++) { w = Math.round((7 - i * 0.12) * z * 0.8); X0 = x + d * (i * 0.22 + 4 * Math.sin(i * 0.2 - t * 9) * i / 40) * z; Y0 = y - i * 1.05 * z; R.D.rect(g, Math.round(X0 - w / 2) - (k ? 0 : 1), Math.round(Y0) - (k ? 0 : 1), w + (k ? 0 : 2), k ? 2 : 4, k ? R.Soot.HIS : R.Soot.INK); } }
  function star(g, x, y, z, v, t) { var i, r = Math.round((15 + 2 * Math.sin(t * 17)) * z * v), w; x = Math.round(x); y = Math.round(y); for (i = r; i >= 0; i--) { w = i > r * 0.45 ? 1 : i > r * 0.2 ? 3 : 5; R.D.rect(g, x - i, y - (w >> 1), 1, w, R.Soot.HIS); R.D.rect(g, x + i, y - (w >> 1), 1, w, R.Soot.HIS); R.D.rect(g, x - (w >> 1), y - i, w, 1, R.Soot.HIS); R.D.rect(g, x - (w >> 1), y + i, w, 1, R.Soot.HIS); } R.D.rect(g, x - 1, y - 1, 3, 3, R.Soot.WHITE); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
