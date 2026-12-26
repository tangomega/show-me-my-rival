// SHOW ME MY RIVAL 2.0 - the Cruel: its five forms, and what holds them together. See cruel_FIGHT.md.
//   R.Pale.add('12', cell, move, who, flags, fn)     a move, as R.Fort.add, for the forms named ('1' .. '5', '*' for all)
//   R.Pale.form(S, n)                                it is form n from now on, at once: place, body, stance, moves
//   R.Pale.want(S)                                   which form the fight has reached. By itself: his health in fifths. The fight that brings its own rule sets R.Pale.of = function (S) { return 1..5 }
//   R.Pale.turns[n] = function* (S) { }              how it becomes form n (it begins in form n - 1; call R.Pale.form(S, n) in the middle of it)
//   R.Pale.stance(S, sec)                            both of them back where the present form stands, without a cut
// Between the blows it does nothing at all. Then, sometimes, one thing of it moves: that is the whole of its patience, and the wrong thing in the picture.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Art.pale7) return;
  var F = R.Fort, O = R.Art.pale7, M = Math, A = R.Pale = { all: [], turns: {}, of: null }, set = R.Classic.sets.f_cruel;
  // the scene that plays the fight: the fortress's (nfight) or the 2.0 fight's own (fight)
  A.scene = function () { var q = R.Scenes, n = R.Engine.sceneName; return q.nfight && (n === 'nfight' || !q.fight) ? q.nfight : q.fight; };
  // x: where it stands from the middle, px: where you stand, zf: the camera (1 = widest, the room is 180 wide)
  A.FORMS = { 1: { x: 54, px: -54, clip: 'idle', zf: 0 }, 2: { x: 52, px: -56, clip: 'c_still', zf: 1.1 }, 3: { x: 8, px: -44, clip: 'a_hang', zf: 1.06 }, 4: { x: 50, px: -58, clip: 'idle', zf: 1.1 }, 5: { x: 60, px: -22, clip: 'c_still', zf: 1 } };
  A.add = function (forms, cell, id, who, flags, fn) { var n = set.moves.length, m; F.add('cruel', cell, id, who, flags, fn); m = set.moves.pop(); if (set.moves.length === n) A.all.push({ forms: forms, m: m }); };
  A.want = function (S) { if (A.of) return A.of(S); var sc = R.Pale.scene(), f = sc && sc.stage === S && sc.F; if (!f) return S.o.form || 1; return M.max(1, M.min(5, 1 + M.floor((f.r.max - M.max(0, f.r.hp)) / f.r.max * 5))); };
  A.body = function (n) { O.legs = n === 2 ? 0 : 1; O.dark = n === 4 ? 1 : 0; O.lone = n === 5 ? 'none' : false; O.up = 7; O.add = null; };
  A.moves = function (n) { set.moves = A.all.filter(function (q) { return q.forms === '*' || q.forms.indexOf(n) >= 0; }).map(function (q) { return q.m; }); };
  function put(S, a, him) { var n = S.o.form, f = A.FORMS[n], k = S.kit; k.halt(a); a.hidden = a.free = a.sink = a.airborne = a.down = false; a.land = ''; a.y = 0; a.over = false; a.x = a.px = S.mid + (him ? f.x : f.px); a.flip = !!him; if (him && n === 3) { a.over = true; a.y = -S.o.ceil; } if (him && n === 4) S.o.door = a.x + 6; k.play(a, him ? f.clip : 'idle', 0); }
  A.form = function (S, n) { S.o.form = n; if (n === 3) S.o.ceil = 138; A.body(n); A.moves(n); put(S, S.V, true); };
  A.stance = function* (S, sec) {
    var n = S.o.form, f = A.FORMS[n], k = S.kit, P = S.P, V = S.V, x = S.mid + f.px, X = S.mid + f.x, t, s, wait = 0; if (n === 5) { k.cam.zf = 1; k.cam.hold = S.mid; }
    if (P.down || /tumble|slam|launch|kneel|flung/.test(P.clip)) { k.play(P, 'rise'); yield 0.3; } P.y = 0; P.airborne = false; P.over = false;
    if (n === 3 ? !V.over || M.abs(V.y + S.o.ceil) > 2 : V.over || V.y < -1) put(S, V, true);      // a move brings it back to its place in sight of you; this is only the net under it
    s = M.abs(P.x - x); if (s > 5) { t = M.min(sec || 0.5, s / 110); k.play(P, s > 40 ? 'dash' : 'walk', 0.1); P.flip = x < P.x; k.go(P, x, t, k.eIO); wait = t; }
    s = M.abs(V.x - X); if (s > 3) { t = M.min(0.9, 0.2 + s / 70); if (n !== 3) k.play(V, n === 2 ? 'c_still' : 'c_glide', 0.2); k.go(V, X, t, k.eIO); wait = M.max(wait, t); } V.flip = true;
    if (wait) yield wait; P.flip = false; if (P.clip !== 'idle') k.play(P, 'idle', 0.16); if (V.clip !== f.clip) k.play(V, f.clip, 0.3); if (n === 4) S.o.door = V.x + 6;
  };
  F.on('cruel', { ready: function (S) {
    S.pale = { n: 0, t: 0, i: 0 }; O.rec = A.rec ? A.rec(S) : O.rec; O.riv = 'cling'; A.form(S, 1);
    // the first game's own phrases never play here: they are made for two men of one size
    var pick = S.pick; S.pick = function (cell, side, o) { var m = null, i; for (i = 0; !m && i < 14; i++) m = pick(cell, side, o); return m; };
    S.settle = function* () { var n; S.pale.n++; if (S.finish) return; n = A.want(S); while (S.o.form < n) { if (A.turns[S.o.form + 1]) yield* A.turns[S.o.form + 1](S); else A.form(S, S.o.form + 1); } yield* A.stance(S); };
  } });
  // nobody paces. You shift your weight; it does not
  set.rest = function (S, dt) {
    var q = S.pale, f = A.FORMS[S.o.form], c = S.kit.cam, n, k = S.kit, V = S.V; if (!q || S.over) return; S.pace = { a: V, t: 1e9 };
    if (!q.n && !q.i) { n = A.want(S); if (n !== S.o.form) { A.form(S, n); put(S, S.P, false); } }
    if (c.zf !== f.zf) c.zf = f.zf; if (S.o.form === 5 && c.hold === null) c.hold = S.mid;
    q.t += dt; if (q.t > 3.4 && V.clip === f.clip && S.o.form !== 3 && S.o.form !== 5) { q.t = -2; q.i++; k.play(V, 'c_look', 0.3); }
    if (V.clip === 'c_look' && V.t > V.def.total - 20) k.play(V, f.clip, 0.4);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
