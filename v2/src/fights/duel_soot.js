// SHOW ME MY RIVAL 2.0 - the duel's stage in soot and bone: src/rooms/duel_*.js (v2/DUEL-SOOT.md) on the rule of duel.rule.js.
//   R.DuelSoot.ready()                     the place, the body and the detailed stage are in the page
//   R.DuelSoot.stage(sc, n)                stage n = 1..4 is hour n - 1 of the day. The words duel.js uses are those of the old flat stage (duel_stage.js):
//     exchange, left, after, choose, chosen, letGo, fall, thumb, cutHim, raised, standoff, won, lost, enter, pose, busy, skip
(function (R) {
  'use strict';
  var DS = R.DuelSoot = {}, SET = 'f_duel', blunt = null;
  DS.ready = function () { return !!(R.DuelRoom && R.DuelRoom.moments.won && R.Classic && R.Classic.ready(SET)); };

  // The blow that would have been heavy and is stopped (stage 2 and 4): a move like the others, but never drawn by lot
  function bluntMove() {
    if (blunt) return blunt; var set = R.Classic.sets[SET];
    R.Fort.add('duel', 'S', 'blunt', 'x', '', function* (c, A, L, d, S) { yield* R.DuelRoom.blunt(c, A, L, d, S, S.raw); }); return (blunt = set.moves.pop());
  }

  DS.stage = function (sc, n) {
    var D = R.DuelRoom, MO = D.moments, E = R.Engine, S, T = { classic: true, soot: true, size: 0, res: null, heLet: false, blunted: null, thumb: null }, co = null, down = null, told = false, pick0;
    if (n === 1) D.seen = {};
    if (R.Grit.stain) R.Grit.stain.set('', 0); R.Grit.use('ash');
    sc.floors = [E.H - 139, E.H - 78];      // under their feet: one row of small buttons and one line of text while you choose; the shadows on the ground when the hand is away
    S = T.S = R.Classic.stage(sc, SET); R.Fort.make(S, SET); D.hour(S, n - 1); S.mid = 180; pick0 = S.pick;
    S.P.x = S.P.px = 140; S.V.x = S.V.px = 220; S.st.cam.foc = 180; T.kit = S.kit; T.st = S.st;

    // One moment after the other; a new one waits for the one before. stay: the two of them do not go on by themselves after it
    function run(gen, o) {
      var prev = co; o = o || {};
      co = E.co(function* () {
        while (prev && !prev.done) yield 0;
        S.busy = true; S.pace = null; S.st.breathe(false); if (!o.narrow) sc.wide = 1;
        if (o.pace) S.kit.ts(o.pace); try { yield* S.st.quick(gen); } finally { if (o.pace) S.kit.ts(1); }
        if (o.then) o.then();
        if (!o.stay) { if (!o.wide) sc.wide = 0; S.busy = false; S.st.breathe(true); }
      });
      return co.done ? 0 : 1;
    }
    // the ceremony in full once a stage; after that it is a habit between the two of them
    var shown1 = {}; function again(n) { var a = shown1[n]; shown1[n] = 1; return a ? 1.7 : 1.15; }
    T.busy = function () { return !!(co && !co.done); };
    T.skip = function () { if (S.st.long) S.st.skip = true; };
    // who holds whose blade, from the rule
    T.sync = function () { var p = R.Duel.held(sc.F, 'p'), r = R.Duel.held(sc.F, 'r'); S.held.p = p && !p.spent ? p.k : null; S.held.r = r && !r.spent ? r.k : null; };
    T.setHand = T.settle = T.idle = function () { /* the flat stage's words */ };
    T.sync();

    // While you choose, the two of them stand close and the eye is near. A blow needs its distance: both give ground, and the picture opens.
    function* measure() {
      var P = S.P, V = S.V, k = S.kit, gap = Math.abs(V.x - P.x), d = V.x >= P.x ? 1 : -1, c = Math.max(148, Math.min(212, (P.x + V.x) / 2)), i = 0; near(false); if (gap > 98) return;
      S.busy = true; S.pace = null; S.st.breathe(false); k.halt(P); k.halt(V); P.flip = d < 0; V.flip = d > 0; k.play(P, 'leap', 0.1); k.play(V, 'leap', 0.1); P.land = V.land = 'land';
      k.hop(P, c - d * 52, 5, 0.17); k.hop(V, c + d * 52, 5, 0.17); k.sfx('step', 0.8, 0.6); while ((P.mt < P.md || V.mt < V.md) && i++ < 20) yield 0.016;
    }
    var close = false; function near(on) { if (on !== close) { close = on; S.st.cam.zf = on ? 1.36 : 0; if (on) { S.st.cam.hold = null; S.st.cam.fast = 6; } } }
    T.exchange = function* (res, x) {
      var full = T.res, bl = T.blunted, he = T.heLet, a, w = res.won, side = { p: S.P, r: S.V }; T.blunted = null; T.heLet = false; T.size = res.w >= 8 ? 2 : res.w >= 4 ? 1 : 0;
      while (T.busy()) yield 0;
      if (he) { sc.say('HE LETS HIS LAST BLOWS GO'); run(MO.letGo(S, 'r', res.r), { wide: true }); while (T.busy()) yield 0; sc.line = null; }
      // whoever throws a blade he held fights with it: it is off his back and in his hand, with the other's strip on it
      ['p', 'r'].forEach(function (q) { if (full && full[q].held) { S.held[q] = null; side[q].carry = (q === 'p' ? 'r' : 'p') + full[q].k; } });
      S.raw = w && bl && bl[w] > 1 && !res.last && !(full && full[w].held) ? bl[w] : 0; if (S.raw) { a = bluntMove(); S.pick = function () { return a; }; if (S.raw >= 5) { T.size = 1; } }
      S.finish = !!res.last;
      yield* measure();
      try { yield* S.exchange(res, x); } finally { S.pick = pick0; S.P.carry = S.V.carry = undefined; }
      S.finish = false; if (res.last) { S.busy = true; S.st.breathe(false); }
    };
    T.left = function () { return 0; };
    // The blow that hit now belongs to the one it hit
    T.after = function (res) {
      var i, e, y = null; for (i = 0; i < res.ev.length; i++) { e = res.ev[i]; if (e.t === 'room' && e.what === 'yours') y = e; }
      if (!y || sc.F.over || res.chosenShown) { if (!sc.F.over) T.sync(); return 0; }
      return run(MO.take(S, y.to === 'r' ? 'r' : 'p', y.k, T.size), { then: T.sync, pace: again('take') });
    };
    T.choose = function (by, kinds, shown) { return run(MO.choose(S, by, kinds, shown), { stay: true, pace: again('choose') }); };
    T.chosen = function (by, k) { return run(MO.chosen(S, by, k), { then: T.sync, pace: again('chosen') }); };
    T.letGo = function (side) { return run(MO.letGo(S, side, 'S'), { narrow: true }); };
    T.fall = function (side) { down = null; return run(MO.fall(S, side), { stay: true, pace: again('fall'), then: function () { down = side; } }); };
    T.cutHim = function () { down = null; run(MO.cut(S), { then: T.sync }); };
    T.raised = function (alone) { var s = down || 'p'; down = null; run(MO.raised(S, s, !!alone), { then: T.sync, pace: again('raised') }); };
    T.standoff = function () { return run(MO.standoff(S), { then: T.sync }); };
    T.enter = function () { return run(S.fort.enter(S)); };
    T.won = function () { return run(MO.won(S), { stay: true }); };
    T.lost = function () { return run(MO.lost(S), { stay: true }); };
    T.kneel = function () { return run(S.fort.kneel(S), { stay: true }); };
    T.deed = function (id) { return run(S.fort[id](S), { stay: true }); };
    T.pose = function (who, name) { if (name === 'rise' && who === 'he' && down === 'r') T.raised(false); };      // how a stage ends is told by won and lost, not by a pose
    T.show = function (what) { return run(MO[what].apply(null, [S].concat([].slice.call(arguments, 1)))); };      // for films

    T.update = function (dt) {
      var F = sc.F, o = S.o, t, u; S.update(dt);
      if (F && !F.over) { u = 1 - (sc.lag ? sc.lag.r : F.r.hp) / Math.max(1, F.r.max || (sc.def && sc.def.hpR) || 28); u = Math.max(0, Math.min(1, u)); o.dawn += (u - o.dawn) * Math.min(1, dt * 1.5); }      // the light comes as he loses ground
      if (sc.picking && sc.choice === null && !S.busy && !T.busy() && !down) near(true); else if (T.busy() || down) near(false);
      t = down && T.thumb ? T.thumb() : null; if (t && !T.busy()) MO.hold(S, down, t, dt);
    };
    T.draw = function (g) { S.draw(g); };
    return T;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
