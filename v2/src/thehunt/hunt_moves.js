// SHOW ME MY RIVAL 2.0 - R.HuntMoves: everything in the Hunt that is played on the detailed stage and is not a plain exchange. The defaults are here, plain and
// short; hunt_sword.js, hunt_hands.js, hunt_chase.js and hunt_turn.js replace them by their own (R.HuntMoves.<name> = function* ...).
//   Every moment is function* (S, sc, ...): S the stage of R.Classic (S.kit, S.P you, S.V him), sc the fight scene. It yields seconds, and leaves both on their feet in S.
//   enter[id](S, sc)      a stage begins: he comes, the place is seen. id: road city hands dark turn
//   run(S, sc, res)       you RUN: his blow res.k hits air
//   pull(S, sc, k, left)  your blow k has just hurt him: a sword comes out of his back. left: how many are in it still
//   down(S, sc, k)        bare hands: your blow k has thrown him; he stays down (S.held) until pull or loose
//   loose(S, sc, k)       he lands k from the ground and is up again
//   stab(S, sc, who, k)   last stage: a sword goes into 'p' or 'r', or 'x': one into each, in one scene
//   won(S, sc, i)         a stage is won, before the film that pays it back
//   last(S, sc)           he is on his knees and you hold the last sword; then end[k](S, sc) for S, G, F
//   lost(S, sc, k)        you fall
// R.HuntMoves.place(S, x, w): a new start on the same stage.
(function (R) {
  'use strict';
  var M = R.HuntMoves = { enter: {}, end: {} }, PI2 = Math.PI / 2;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* no sound is not a fault */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  M.sfx = sfx; M.buzz = buzz;

  // The place: the hunt's plain of the first game. shed: how many of the six swords have left his back; step: which stretch of it (R.Art.way7)
  M.opts = { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 0, broken: null, found: false, lying: false, sign: null, signs: [] }, shed: 0 };
  function set(name, who) { R.Classic.set(name, { own: true, once: true, arena: function () { return {}; }, act: 8, actOpts: M.opts, who: who, pwho: 'ash7', near: 84, far: 100, walkSpeed: 22, mid: 90 }); }
  set('h_road', 'k8'); set('h_city', 'k8'); set('h_hands', 'k8b'); set('h_dark', 'k8'); set('h_turn', 'k8');

  M.place = function (S, x, w) {
    var k = S.kit, P = S.P, V = S.V, c = S.st.cam; k.reset(); k.black(0); k.dark(0); x = x === undefined ? 90 : x; w = w || 42; S.st.anchor = null; S.mid = x; S.held = false;
    P.hidden = V.hidden = false; P.free = V.free = false; P.down = V.down = false; P.y = V.y = 0; P.airborne = V.airborne = false; k.halt(P); k.halt(V); P.x = P.px = x - w; V.x = V.px = x + w; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle');
    c.hold = null; c.zf = 0; c.fast = 6; c.foc = x; S.over = null; S.busy = false; S.pace = null;
  };
  function free(S) { var k = S.kit; S.busy = true; S.pace = null; S.st.breathe(false); k.halt(S.P); k.halt(S.V); k.reset(); S.P.free = S.V.free = true; return S.V.x > S.P.x ? 1 : -1; }
  function* done(S, settle) { var c = S.st.cam; S.P.y = S.V.y = 0; S.P.free = S.V.free = false; c.zf = 0; c.hold = null; if (settle !== false) yield* S.settle(); S.busy = false; S.st.breathe(true); }
  M.free = free; M.done = done;

  ['road', 'city', 'hands', 'dark', 'turn'].forEach(function (id) {
    M.enter[id] = function* (S) { var k = S.kit, V = S.V, i; free(S); V.x = V.px = S.mid + 86; k.play(V, 'walk'); k.go(V, S.mid + 42, 1.5, k.eLin); for (i = 0; i < 3; i++) { yield 0.5; sfx('step', 0.45, 1); } k.play(V, 'idle', 0.2); yield* done(S, false); };
  });
  M.run = function* (S, sc, res) { var k = S.kit, P = S.P, V = S.V, d = free(S), x = P.x; k.cut(V, res.k === 'S' ? 'strike' : res.k === 'G' ? 'pommel' : 'slash2', 0.1); k.go(V, x + d * 14, 0.2, k.eIn); yield 0.1; k.play(P, 'dash'); P.flip = d > 0; P.trail = 0.3; k.go(P, x - d * 90, 0.4, k.eOut); sfx('dash'); yield 0.3; sfx('whoosh_s', 0.7); yield 0.5; k.black(1); yield 0.15; M.place(S); yield* done(S, false); };
  M.pull = function* (S, sc, b, left) {
    var k = S.kit, P = S.P, V = S.V, c = S.st.cam, d = free(S), i;
    V.flip = d < 0; k.play(V, 'kneel', 0.3); k.play(P, 'dash', 0.2); P.flip = d < 0; k.go(P, V.x - d * 15, 0.22, k.eIn); c.zf = 1.7; c.hold = V.x - d * 6; sfx('dash'); yield 0.26;
    k.lift(P, -15, 0.14); k.play(P, 'lock', 0.12); V.hurt = 0.4; sfx('clang', 0.5, 0.7); k.shake(2); yield 0.3;
    for (i = 0; i < 2; i++) { k.go(P, P.x - d * 3, 0.12, k.eIO); V.hurt = 0.2; k.shake(2); k.spark(V.x - d * 6, -34, 6, -PI2, 1.2, 140, 23, 18); sfx('guard_break', 0.6 + i * 0.1, 0.6); yield 0.26; }
    sc.shed(); sfx('yank'); sfx('draw', 0.6); sfx('deathblow', 0.8, 0.8); buzz([40]); V.white = 50; k.impact(1, 1, 10, 18); k.hold(0.18); k.line(V.x - d * 6, -34, V.x - d * 70, -92, 4, 0.6, 23, 18); k.blood(V.x - d * 6, -34, 18, -PI2); k.shake(6); k.play(V, 'stagger', 0.4); k.go(P, V.x - d * 58, 0.4, k.eOut); k.lift(P, 0, 0.3); k.play(P, 'stagger', 0.4); yield left ? 0.9 : 1.6; yield* done(S);
  };
  M.down = function* (S) { var k = S.kit, P = S.P, V = S.V, d = free(S); k.play(V, 'slam', 0.2); V.down = true; sfx('slam', 0.7); k.shake(6); k.go(P, V.x - d * 26, 0.3, k.eIO); S.st.cam.zf = 1.4; S.st.cam.hold = V.x - d * 10; yield 0.7; S.held = true; S.st.cam.hold = null; S.st.cam.zf = 0; };
  M.loose = function* (S) { S.held = false; S.V.down = false; S.kit.play(S.V, 'rise'); yield 0.5; yield* done(S); };
  M.stab = function* (S, sc, who) { var k = S.kit, a = who === 'p' ? S.P : S.V, d = free(S); k.play(a, 'kneel', 0.3); a.white = 40; a.hurt = 0.4; k.line(a.x, -30, a.x + (who === 'p' ? d : -d) * 60, -80, 4, 0.5, 23, 18); k.blood(a.x, -28, 14, -PI2); sfx('deathblow', 0.8); k.hold(0.16); k.shake(6); yield 0.7; yield* done(S); };
  M.won = function* (S) { var k = S.kit; free(S); k.play(S.V, 'stagger', 0.5); sfx('final_blow', 0.8, 0.7); yield 0.9; };
  M.last = function* (S) { var k = S.kit, P = S.P, V = S.V, d = free(S); k.play(V, 'kneel', 0.5); k.play(P, 'walk'); k.go(P, V.x - d * 34, 1.2, k.eIO); S.st.cam.zf = 1.3; S.st.cam.hold = V.x - d * 16; yield 1.3; k.play(P, 'idle', 0.3); yield 0.5; };
  M.end.S = function* (S) { var k = S.kit; k.cut(S.P, 'thrust', 0.1); yield 0.1; k.impact(1, 1, 10, 18); k.hold(0.3); sfx('final_blow', 0.6); k.play(S.V, 'death'); yield 2; };
  M.end.G = function* (S) { S.kit.play(S.P, 'bow', 0.6, 0, 2); sfx('sheathe', 0.7); yield 2; };
  M.end.F = function* (S) { S.kit.play(S.P, 'bow', 0.6, 0, 2); sfx('sheathe', 0.7); yield 1; S.kit.play(S.V, 'rise', 1); yield 1.4; };
  var died = null;      // his last blow, by the kind that killed you, but never the same one twice running
  M.lost = function* (S, sc, b) { if (b === died) b = { S: 'G', G: 'F', F: 'S' }[b]; died = b; if (R.HuntShow && R.HuntShow.ready()) yield* R.HuntShow.fall(sc, b, { bare: !!sc.def.bare }); else yield 1.5; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
