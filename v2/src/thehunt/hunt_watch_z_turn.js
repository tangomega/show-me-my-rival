// SHOW ME MY RIVAL 2.0 - the Hunt read from his body, stage 5, THE HUNT TURNS: now you hunt him. One rush without an end, and it is a road in the place itself: road (0..28) is where in the world you stand, so a blow you turn moves both of you
//   on by a step you can see, and one you miss throws you back a third of the way. The exchanges are short, shorter with his pace (0.6 seconds at first, 0.35 at the end), and hand over at the mark: both on their feet, GAP apart, the picture already there.
//   MINE[your blow], HIS[his blow]: four ways and more for every kind; the one seen longest ago comes next, never the same twice running. A way is function* (c): c.P you, c.V him, c.k the kit, c.u how quick (1 .. 0.45), c.deep you answered while he leant
//     c.x, c.v where both have to end; c.hit(L, d, v) the blow lands on L, d the way he goes; c.drive(sec) both go there now, together: they never part further than the picture holds, so it need not go back.
//   Six swords stand in the field on his side of the road, where the bar at the top has its marks. The first time you drive him past one, it goes into him: small ones where he stands, three of them (a quarter, a half, three quarters) in a scene of R.HuntMoves.stab.
(function (R) {
  'use strict';
  var HF = R.HuntFlow, MV = R.HuntMoves, T = R.HuntTurn, X = R.HuntWatch, M = Math, PI = M.PI, GAP = 58, Q = R.Pal.R7, WHITE = Q.bone[5], RED = Q.cloth[4], INK = Q.night[0], HIS = { S: 'strike', G: 'guard', F: 'feint' };
  var N = X.STAGES[4], sfx = MV.sfx, bag = {}, last = {}, tick = 0, peak = 0, top = HF.top;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // where you stand at this point of the road. The place is 400 units wide; the way forward is walked in longer steps than the way back
  function at(road) { return road >= N.from ? 61 + (road - N.from) * 13 : 61 - (N.from - road) * 8.6; }
  var LEFT = N.road - N.from, MARK = [0.12, 0.27, 0.42, 0.55, 0.78].map(function (u) { return N.from + M.ceil(LEFT * u); }), BIG = [0, 1, 0, 1, 0], YOURS = [M.round(N.from * 0.55), M.round(N.from * 0.2)];      // road at which a sword goes into him, which of them is a scene; and into you

  function eye(S, x, now) { var c = S.st.cam; c.zf = 1.55; c.hold = x + GAP / 2 + 13; c.fast = 9; if (now) { c.foc = c.hold; c.zt = 1.5; c.look = 0; } }
  // six swords for each of you, before anything asks for them: the place of this stage (hunt_turn.js) counts them from its first frame on. both: hunt_turn2.js then knows that this stage has a fall of its own, which is short the second time
  function ready(F) { if (F.i === 4 && F.mineAll === undefined) { F.mineAll = F.mine = F.all = F.swords = 6; F.both = true; } return F; }
  (function () { var start = X.start; X.start = function (i, o) { return ready(start(i, o)); }; })();
  // a new try: the place, the swords in both of you and the ones in the ground
  function hook(S, sc) {
    var F = sc.F, i; if (S.turned === F && S.road7) return; ready(F);
    S.turned = null; T.hook(S, sc); S.road7 = true; bag = {}; T.aux.held = []; i = T.aux; if (!i.old7) { i.old7 = i.draw; i.draw = function (g, layer, fy, ox) { if (layer === 0) field(g, S.st.aux === i && R.Scenes.hfight, fy, ox); i.old7.call(i, g, layer, fy, ox); }; }
  }
  function field(g, sc, fy, ox) { var i, x, n; if (!sc || !sc.F || sc.F.i !== 4 || sc.F.all !== 6) return; n = sc.F.all - sc.F.swords; for (i = n; i < MARK.length; i++) { x = at(MARK[i]) + GAP + 14 - ox; if (x > -20 && x < 200) T.sword(g, x, fy + 1, PI / 2 + (i & 1 ? 0.16 : -0.1), BIG[i] ? 34 : 24, Q.bone[3], RED, INK); } }
  // the place (hunt_places3.js) draws a second, red line round a body with many swords in it, and at the fifth the ground itself moves. While he is to be read he is one clear shape on ground that holds
  (function () {
    var L = R.HuntPlace, place = L.show.turn, H = L.how; Object.defineProperty(L.show, 'turn', { configurable: true, enumerable: true, get: function () { return shown; }, set: function (f) { place = f; } });
    function shown(g, v) { var sc = R.Scenes.hfight, old = H.outline, n = v.S && v.S.turn, r = n && n.r; if (!sc || !sc.eyes) return place(g, v); H.outline = function (a, b, f, c, w) { if (w !== 4) old.apply(H, arguments); }; if (n) n.r = M.min(4, r); try { place(g, v); } finally { H.outline = old; if (n) n.r = r; } }
  })();
  function choose(kind, l) { var i, b = bag[kind] || (bag[kind] = l.map(function () { return M.random() * 0.5; })), best = -1; for (i = 0; i < l.length; i++) if (i !== last[kind] && (best < 0 || b[i] < b[best])) best = i; b[best] = ++tick; last[kind] = best; R.HuntTurnWatch.now = l[best].name; return l[best]; }

  function ctx(S, sc, res) {
    var k = S.kit, P = S.P, V = S.V, F = sc.F, c = { S: S, sc: sc, res: res, k: k, P: P, V: V, u: clamp(M.pow(X.pace(F) / 1.15, 1.4), 0.45, 1), deep: res.when === 'hips', x: at(F.road), over: !!F.over }; c.v = c.x + GAP; S.st.busy = !c.over;      // busy: else the first game's stage lets you pace up and down while he winds up
    c.lead = res.k ? res.when === 'blow' ? clamp(res.b.hit - res.t, 0.04, 0.1) : 0.1 : 0; if (P.y < 0 || P.airborne) { k.halt(P); P.y = 0; P.airborne = false; } P.land = V.land = ''; P.flip = false; V.flip = true;
    c.hit = function (L, d, v, how) {
      var y = L.y - 27; S.st.top = d > 0 ? 'p' : 'r'; L.white = 40; L.hurt = 0.12; k.hold(0.03 + 0.03 * v); k.shake(1.5 + 1.5 * v); k.kick(d * (3 + 3 * v), 1); k.punch(0.05 + 0.07 * v); k.spark(L.x - d * 5, y, 8 + 10 * v | 0, d > 0 ? -0.3 : PI + 0.3, 1.4, 280, 23, 21); k.blood(L.x, y, 4 + 7 * v | 0, d > 0 ? -0.35 : PI + 0.35);
      if (v > 0.95) { if (++peak % 4 === 1) k.impact(1, 1, d > 0 ? 10 : 19, 18); sfx('deathblow', 0.95, 0.6); } sfx(how || 'hit', 1.1 - 0.35 * v + 0.06 * M.random(), 0.8 + 0.2 * v); MV.buzz(d > 0 ? [12] : [45]); res.health();
    };
    c.steel = function (x, y, n, p) { k.spark(x, y, n || 12, -PI / 2, 2.8, 240, 23, 22); sfx('clang', p || 0.9, 0.6); sfx('parry', (p || 0.9) + 0.15, 0.8); };
    // both of them to the mark, the picture first. e: how
    c.drive = function (sec, e, only) { eye(S, c.x); if (only !== P) { k.go(V, c.v, sec, e || k.eOut); V.skid = sec; } if (only !== V) { k.go(P, c.x, sec, e || k.eOut); } };
    return c;
  }
  function* run(c, sec) { yield sec * c.u; }
  function dust(c, a, d) { c.k.puff(a.x - 5, d * 40, true); c.k.puff(a.x + 5, d * 70, true); }

  // ================================================================ you turn his blow, and he gives ground
  // c.V has begun his blow; each way ends with him stumbling to the mark, you after him
  function* chase(c, sec) { var k = c.k; if (c.P.clip !== 'sprint') k.play(c.P, 'sprint'); c.P.trail = 0.16; c.drive(sec * c.u); T.drag(c.V, true); sfx('dash', 1, 0.5); yield* run(c, sec * 0.5); dust(c, c.V, 1); yield* run(c, sec * 0.5); k.play(c.P, 'stalk'); }
  var MINE = {
    G: [
      function* ribs(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'strike', c.lead); k.cut(P, 'parry', 0); k.go(P, V.x - 40, c.lead, k.eOut); yield c.lead; c.steel(V.x - 22, -38); k.hold(0.03); k.cut(P, 'pommel', 0.08); k.go(P, V.x - 34, 0.08, k.eIn); yield 0.08; c.hit(V, 1, 0.5 + c.deep * 0.5); k.play(V, 'stagger', 0.34); yield* chase(c, 0.36); },
      function* boot(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'strike', c.lead); k.play(P, 'deflect', 0.2); k.go(P, V.x - 40, c.lead, k.eOut); yield c.lead; c.steel(V.x - 20, -44, 10, 1.05); k.cut(P, 'kick', 0.1); k.go(P, V.x - 33, 0.1, k.eIn); yield 0.1; k.ring(V.x - 6, -24, 22, 1, 0.16, WHITE, 3); c.hit(V, 1, 0.6 + c.deep * 0.4); k.play(V, 'gutted', 0.2); yield 0.03; k.play(V, 'skid', 0.3); yield* chase(c, 0.34); },
      function* wrist(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'strike', c.lead + 0.1); k.go(P, V.x - 30, c.lead, k.eOut); k.play(P, 'catch', 0.16, 0, 1); yield c.lead; k.halt(V); k.play(V, 'caught', 0.1, 0, 1); sfx('guard_up', 0.7, 1); k.hold(0.03); k.shake(2); yield 0.04; k.play(P, 'hurl', 0.15, 0, 3); sfx('whoosh_f', 0.6, 1); yield 0.08; c.hit(V, 1, 0.4 + c.deep * 0.6, 'yank'); k.play(V, 'flung'); V.trail = 0.3; eye(c.S, c.x); k.hop(V, c.v, 20 + c.deep * 8, 0.36 * c.u); V.land = 'crouchland'; yield 0.06; k.play(P, 'sprint'); k.go(P, c.x, 0.3 * c.u, k.eIO); yield* run(c, 0.32); k.shake(2); },
      function* wall(c) { var k = c.k, P = c.P, V = c.V, i, x = P.x, m; k.cut(V, 'strike', c.lead); k.cut(P, 'parry', 0); k.go(P, V.x - 36, c.lead, k.eIn); yield c.lead; c.steel((P.x + V.x) / 2, -36, 16, 0.75); k.play(P, 'lock'); k.play(V, 'lock'); k.hold(0.03); eye(c.S, c.x); x = P.x; m = c.x + 14 - x; for (i = 1; i < 4; i++) { k.go(P, x + m * i / 3, 0.07, k.eOut); k.go(V, x + m * i / 3 + 34, 0.07, k.eOut); k.spark(P.x + 17, -34, 5, -PI / 2, 3, 180); sfx('clash_s', 0.7 + i * 0.12, 0.5); sfx('step', 0.6, 0.7); dust(c, V, 1); yield 0.07 * c.u; } k.play(P, 'press', 0.1, 0, 1); c.hit(V, 1, 0.35 + c.deep * 0.65, 'guard_break'); k.play(V, 'stagger', 0.3); c.drive(0.2 * c.u); yield* run(c, 0.2); k.play(P, 'stalk'); }
    ],
    F: [
      function* over(c) { var k = c.k, P = c.P, V = c.V; k.play(V, 'guard', 0.1, 0, 1); k.play(P, 'feint', 0.08, 0, 2); k.ghost(P, 0, 0.16, 90); yield 0.06; k.cut(P, 'spincut', 0.13); k.go(P, V.x - 31, 0.13, k.eOut); P.trail = 0.2; sfx('whoosh_f'); yield 0.13; k.arc(P, 0, 34, 0); c.hit(V, 1, 0.55 + c.deep * 0.45); k.play(V, 'twisted', 0.12); yield 0.05; k.play(V, 'stagger', 0.3); yield* chase(c, 0.34); },
      function* under(c) { var k = c.k, P = c.P, V = c.V; k.play(V, 'guard', 0.1, 0, 1); k.play(P, 'slide', 0.24, 0, 3); k.go(P, V.x - 26, 0.15, k.eIn); P.trail = 0.2; sfx('whoosh_s', 1.1, 0.9); dust(c, P, 1); yield 0.15; k.cut(P, 'low', 0.01); k.line(P.x - 14, -6, V.x + 20, -8, 4, 0.14); c.hit(V, 1, 0.45 + c.deep * 0.55); k.play(V, 'swept', 0.12); k.hop(V, V.x + (c.v - V.x) * 0.6, 9, 0.16); yield 0.14; k.play(V, 'tumble', 0.2); k.scar(V.x, 24, 1); k.shake(2); sfx('land', 0.7, 0.9); k.play(P, 'sprint'); c.drive(0.24 * c.u); yield* run(c, 0.16); k.play(V, 'rise', 0.2); yield* run(c, 0.1); },
      function* door(c) { var k = c.k, P = c.P, V = c.V; k.play(V, 'guard', 0.12, 0, 1); k.play(P, 'dash', 0.08); k.go(P, V.x - 46, 0.07, k.eOut); yield 0.07; k.cut(P, 'kick', 0.1); k.go(P, V.x - 32, 0.1, k.eIn); yield 0.1; sfx('guard_break', 1, 0.9); k.burst('shard', V.x - 8, -30, 9, -0.4, 1.8, 1.2); k.ring(V.x - 8, -26, 26, 1, 0.16, WHITE, 4); c.hit(V, 1, 0.6 + c.deep * 0.4); eye(c.S, c.x); k.play(V, 'launch', 0.24); k.hop(V, c.v, 12 + c.deep * 8, 0.32 * c.u); V.trail = 0.25; V.land = 'land'; yield 0.05; k.play(P, 'sprint'); k.go(P, c.x, 0.28 * c.u, k.eIO); yield* run(c, 0.32); },
      function* three(c) { var k = c.k, P = c.P, V = c.V, i, x = P.x, v = V.x; k.play(V, 'guard', 0.1, 0, 1); k.play(P, 'dash', 0.08); k.go(P, V.x - 38, 0.08, k.eOut); yield 0.08; eye(c.S, c.x); x = P.x; v = V.x; for (i = 1; i < 4; i++) { k.cut(P, ['slash2', 'spincut', 'strike'][i - 1], 0.06); k.go(P, x + (c.v - 38 - x) * i / 3, 0.07, k.eOut); yield 0.06; k.arc(P, i & 1, 32, i === 3); k.go(V, v + (c.v - v) * i / 3, 0.08, k.eOut); if (i < 3) { k.play(V, 'deflect', 0.1, 0, 1); c.steel(V.x - 16, -26 - i * 7, 7, 0.9 + i * 0.12); V.hurt = 0.05; k.shake(1.4); } else { c.hit(V, 1, 0.5 + c.deep * 0.5); k.play(V, 'stagger', 0.3); } dust(c, V, 1); yield 0.045; } c.drive(0.16 * c.u); yield* run(c, 0.16); k.play(P, 'stalk'); }
    ],
    S: [
      function* cut(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'feint', 0.16); k.cut(P, 'strike', 0.12); k.go(P, V.x - 33, 0.12, k.eIn); P.trail = 0.16; sfx('whoosh_s'); yield 0.12; k.arc(P, 0, 38, 1); c.hit(V, 1, 0.65 + c.deep * 0.35); if (c.deep) { k.play(V, 'launch', 0.24); k.hop(V, c.v, 16, 0.32 * c.u); V.trail = 0.2; V.land = 'land'; eye(c.S, c.x); yield 0.05; k.play(P, 'sprint'); k.go(P, c.x, 0.28 * c.u, k.eIO); yield* run(c, 0.31); } else { k.play(V, 'hit', 0.14, 1, 2); yield 0.05; k.play(V, 'stagger', 0.3); yield* chase(c, 0.34); } },
      function* spit(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'feint', 0.16); k.cut(P, 'thrust', 0.11); k.go(P, V.x - 38, 0.11, k.eIn); sfx('whoosh_f', 1.1); yield 0.11; k.line(P.x + 8, -25, V.x + 26, -27, 3, 0.16); c.hit(V, 1, 0.6 + c.deep * 0.4); k.play(V, 'crack', 0.14, 1, 2); T.drag(V, true); eye(c.S, c.x); k.go(P, c.x + 20, 0.2 * c.u, k.eLin); k.go(V, c.x + 56, 0.2 * c.u, k.eLin); for (var i = 0; i < 3; i++) { sfx('step', 0.7 + i * 0.12, 0.8); dust(c, V, 1); k.blood(V.x + 8, -26, 3, -0.3); yield* run(c, 0.067); } k.play(P, 'kick', 0.12, 2, 4); k.shake(2); sfx('yank', 1, 0.7); k.blood(V.x - 8, -26, 8, PI); k.play(V, 'stagger', 0.26); c.drive(0.18 * c.u); yield* run(c, 0.18); },
      function* rising(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'feint', 0.18); k.play(P, 'dash', 0.06); k.go(P, V.x - 40, 0.06, k.eOut); yield 0.06; k.cut(P, 'iaidraw', 0.07); k.go(P, V.x - 32, 0.07, k.eIn); yield 0.07; k.line(P.x + 4, -2, V.x + 14, -70, 5, 0.18); sfx('cut_big', 1.1, 0.8); c.hit(V, 1, 0.6 + c.deep * 0.4); eye(c.S, c.x); k.play(V, 'flung'); V.trail = 0.3; k.hop(V, c.v, 24, 0.38 * c.u); V.land = 'crouchland'; yield 0.08; k.play(P, 'sprint'); k.go(P, c.x, 0.28 * c.u, k.eIO); yield* run(c, 0.33); k.shake(2); },
      function* fall(c) { var k = c.k, P = c.P, V = c.V; k.cut(V, 'feint', 0.2); k.play(P, 'leap', 0.06); k.lift(P, -22, 0.1, k.eOut); k.go(P, V.x - 31, 0.17, k.eLin); P.trail = 0.3; sfx('leap', 1.1, 0.8); yield 0.08; k.cut(P, 'aerial', 0.09); yield 0.09; k.line(V.x - 26, -72, V.x + 8, -4, 5, 0.16); k.lift(P, 0, 0.07, k.eIn); c.hit(V, 1, 0.65 + c.deep * 0.35); k.play(V, 'crouchland', 0.2, 1, 3); k.scar(V.x, 30, 1); k.ring(V.x, 0, 34, 0.24, 0.2, INK, 4); yield 0.07; T.down(k, P); k.play(V, 'skid', 0.3); yield* chase(c, 0.32); }
    ]
  };
  // one of the swords in the field, where he stands: he is driven on to it. It goes in at the moment of the hit
  function goesIn(c, n) { var k = c.k, V = c.V, F = c.sc.F; F.swords = 6 - n; T.show(c.S, c.sc, T.count(c.sc).p, n); k.line(V.x + 34, -14, V.x - 14, -44, 4, 0.22, RED); k.blood(V.x - 6, -32, 12, PI + 0.3); sfx('deathblow', 0.9, 0.8); sfx('clank', 0.7, 0.8); V.hurt = 0.3; k.shake(4); k.hold(0.05); }

  function* scene(S, sc, c, n) {
    var k = S.kit, P = S.P, V = S.V; sc.F.swords = 6 - n; c.res.health(); sc.eyes = false; sc.press = sc.pressed = null; sc.wide = 1; sc.hud = true; S.st.pace = 1.3; yield* MV.stab(S, sc, 'r', c.res.k); S.st.pace = 0; k.ts(1); if (!sc.F.over) back(S, sc, c.x); sc.wide = 0;
  }
  // after a scene: both where the road says, the picture close, his body under the hand of R.Watch again. A moment, so that nobody is asked before he has found him
  function back(S, sc, x) { var k = S.kit, P = S.P, V = S.V; S.st.breathe(false); S.busy = true; [P, V].forEach(function (a) { T.down(k, a); a.trail = 0; a.hidden = a.down = false; a.free = true; }); P.x = P.px = x; V.x = V.px = x + GAP; P.flip = false; V.flip = true; V.slip = true; k.play(P, 'idle', 0); V.watch.hip = V.watch.sword = { S: 0, G: 0, F: 0 }; k.play(V, 'rk_watch'); eye(S, x, true); sc.eyes = true; }

  HF.mine = function* (S, sc, res) {
    var F = sc.F, k = S.kit, V = S.V, c, n, l; hook(S, sc); c = ctx(S, sc, res); n = 6 - F.swords; T.drag(V); V.watch.hip = V.watch.sword = { S: 0, G: 0, F: 0 };
    if (F.over) { yield* crown(c); return; }
    if (n < MARK.length && F.road >= MARK[n]) {
      if (BIG[n]) { k.cut(V, HIS[res.real], 0.1); k.cut(S.P, res.k === 'G' ? 'parry' : 'strike', 0.09); k.go(S.P, V.x - 34, 0.09, k.eIn); yield 0.09; c.hit(V, 1, 1); k.play(V, 'stagger', 0.2); k.go(V, V.x + 14, 0.12, k.eOut); yield 0.06; yield* scene(S, sc, c, n + 1); yield 0.26; return; }
      l = c.hit; c.hit = function (L, d, v, how) { l(L, d, v, how); if (L === V && n >= 0) { goesIn(c, n + 1); n = -1; } };
    }
    yield* choose('p' + res.k, MINE[res.k])(c); if (n >= 0 && 6 - F.swords < n) F.swords = 6 - n; done(c);
  };
  // hand over: both on the floor, you with your sword up again or getting up while he already begins
  function done(c) { var k = c.k, P = c.P; [P, c.V].forEach(function (a) { if (a.y < 0 || a.airborne) { T.down(k, a); a.land = ''; } }); if (/sprint|dash|stalk|kick|skid|lock/.test(P.clip)) k.play(P, 'idle', 0); else if (/stagger|tumble|crouchland|flung|hit|swept|crack|twisted/.test(P.clip)) k.play(P, 'rise', 0.32); eye(c.S, c.x); T.drag(c.V); }
  // the last one: everything you have. He goes up, and comes down on his knees; what follows is R.HuntMoves.last
  function* crown(c) {
    var k = c.k, P = c.P, V = c.V; k.cut(V, HIS[c.res.real], 0.14); k.cut(P, 'strike', 0.12); k.go(P, V.x - 33, 0.12, k.eIn); P.trail = 0.3; yield 0.12; T.stark(c.S, 'r', 2, INK, 26, 0.1); c.hit(V, 1, 1); k.hold(0.24); sfx('final_blow', 0.7, 1); sfx('door_burst', 0.5, 0.8); yield 0.12; c.S.st.cam.zf = 1.25; c.S.st.cam.hold = V.x + 16; k.play(V, 'flung'); V.trail = 0.6; k.hop(V, V.x + 34, 54, 0.7); V.land = 'crouchland'; k.play(P, 'stand', 0.2); yield 0.72; k.shake(7); sfx('slam', 0.6, 1); k.scar(V.x, 60, 1); yield 0.2; k.play(V, 'kneel', 0.4); yield 0.5;
  }

  // ================================================================ you miss, and he drives you back. He is on you all the way: he never lets the gap open
  function* press(c, sec) { var k = c.k; if (c.V.clip !== 'sprint') k.play(c.V, 'sprint'); c.V.trail = 0.2; c.drive(sec * c.u); c.P.skid = sec; sfx('dash', 0.7, 0.7); yield* run(c, sec * 0.4); dust(c, c.P, -1); sfx('hunt_step', 0.9, 0.7); yield* run(c, sec * 0.6); }
  function own(c) { if (c.res.k) c.k.cut(c.P, HIS[c.res.k], 0.2); }      // what you tried is seen, half of it
  var THROWN = {
    S: [
      function* cleave(c) { var k = c.k, P = c.P, V = c.V; own(c); if (c.lead) k.cut(V, 'strike', c.lead); k.go(V, P.x + 42, M.max(0.05, c.lead), k.eIn); sfx('whoosh_s', 0.8); yield M.max(0.05, c.lead); k.arc(V, 0, 42, 1); c.hit(P, -1, 0.9); k.play(P, 'launch', 0.3); k.hop(P, c.x, 18, 0.4 * c.u); P.trail = 0.3; P.land = 'tumble'; eye(c.S, c.x); yield 0.04; k.play(V, 'sprint'); V.trail = 0.2; k.go(V, c.v, 0.4 * c.u, k.eOut); yield* run(c, 0.42); k.play(P, 'rise', 0.3); },
      function* twice(c) { var k = c.k, P = c.P, V = c.V, m = c.x + (P.x - c.x) * 0.5; own(c); if (c.lead) k.cut(V, 'strike', c.lead); k.go(V, P.x + 44, M.max(0.05, c.lead), k.eIn); yield M.max(0.05, c.lead); k.arc(V, 0, 40, 0); c.hit(P, -1, 0.5); k.play(P, 'hit', 0.16, 1, 2); eye(c.S, c.x); k.go(P, m, 0.13, k.eOut); k.cut(V, 'slash2', 0.12); k.go(V, m + 44, 0.12, k.eIn); sfx('whoosh_s', 0.7); yield 0.13; k.arc(V, 1, 42, 1); P.white = 40; k.hold(0.04); k.shake(3); sfx('hit', 0.8); k.blood(P.x, -24, 8, PI + 0.35); k.play(P, 'stagger', 0.3); yield* press(c, 0.26); },
      function* spit(c) { var k = c.k, P = c.P, V = c.V, i; own(c); k.cut(V, 'thrust', M.max(0.05, c.lead)); k.go(V, P.x + 50, M.max(0.05, c.lead), k.eIn); sfx('whoosh_f', 0.8); yield M.max(0.05, c.lead); k.line(V.x - 8, -36, P.x - 24, -24, 4, 0.16, RED); c.hit(P, -1, 0.8); k.play(P, 'crack', 0.2, 1, 2); eye(c.S, c.x); k.go(P, c.x + 8, 0.26 * c.u, k.eLin); k.go(V, c.x + 52, 0.26 * c.u, k.eLin); for (i = 0; i < 3; i++) { sfx('hunt_step', 1 + i * 0.08, 0.8); dust(c, P, -1); k.blood(P.x - 6, -22, 3, PI); yield* run(c, 0.087); } k.play(V, 'kick', 0.14, 2, 4); k.shake(3); sfx('yank', 0.8, 0.8); k.play(P, 'skid', 0.24); c.drive(0.18 * c.u); yield* run(c, 0.18); },
      function* drop(c) { var k = c.k, P = c.P, V = c.V; own(c); k.play(V, 'leap', 0.04); k.lift(V, -20, 0.08, k.eOut); k.go(V, P.x + 41, 0.14, k.eLin); yield 0.06; k.cut(V, 'aerial', 0.08); yield 0.08; k.line(P.x + 34, -84, P.x - 6, -3, 6, 0.18, RED); k.lift(V, 0, 0.06, k.eIn); c.hit(P, -1, 1); k.play(P, 'crouchland', 0.16, 1, 2); k.scar(P.x - 10, 40, -1); k.ring(P.x, 0, 44, 0.24, 0.24, INK, 5); yield 0.07; T.down(k, V); k.play(P, 'skid', 0.3); yield* press(c, 0.32); }
    ],
    G: [
      function* hilt(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.07, c.lead); own(c); k.cut(V, 'pommel', t); k.go(V, P.x + 37, t, k.eIn); yield t; c.hit(P, -1, 0.7); sfx('clang', 0.5, 0.7); k.play(P, 'twisted', 0.12); yield 0.05; k.play(P, 'stagger', 0.3); yield* press(c, 0.38); },
      function* sole(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.07, c.lead); own(c); k.cut(V, 'kick', t); k.go(V, P.x + 43, t, k.eIn); yield t; k.ring(P.x + 6, -24, 30, 1, 0.18, WHITE, 4); c.hit(P, -1, 0.9); k.play(P, 'flung'); k.hop(P, c.x, 10, 0.36 * c.u); P.land = 'crouchland'; P.trail = 0.3; eye(c.S, c.x); yield 0.05; k.play(V, 'sprint'); V.trail = 0.2; k.go(V, c.v, 0.36 * c.u, k.eOut); yield* run(c, 0.38); },
      function* throat(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.07, c.lead); own(c); k.play(V, 'catch', t + 0.05, 0, 1); k.go(V, P.x + 32, t, k.eIn); yield t; k.halt(P); k.play(P, 'caught', 0.1, 0, 1); k.lift(P, -15, 0.1); sfx('guard_up', 0.5, 1); k.shake(2); k.hold(0.03); yield 0.06; k.play(V, 'hurl', 0.15, 0, 3); sfx('whoosh_f', 0.45, 1); yield 0.08; c.hit(P, -1, 0.8); k.play(P, 'flung'); k.hop(P, c.x, 22, 0.36 * c.u); P.land = 'crouchland'; P.trail = 0.4; eye(c.S, c.x); yield 0.05; k.play(V, 'sprint'); V.trail = 0.2; k.go(V, c.v, 0.34 * c.u, k.eOut); yield* run(c, 0.36); k.shake(3); },
      function* arm(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.08, c.lead); own(c); k.cut(V, 'lariat', t); k.go(V, P.x + 24, t, k.eIn); V.trail = 0.2; sfx('whoosh_f', 0.5); yield t; c.hit(P, -1, 1); k.play(P, 'flung'); k.hop(P, c.x, 14, 0.34 * c.u); P.land = 'tumble'; P.trail = 0.3; eye(c.S, c.x); yield 0.08; k.play(V, 'sprint'); k.go(V, c.v, 0.34 * c.u, k.eOut); yield* run(c, 0.36); k.play(P, 'rise', 0.3); }
    ],
    F: [
      function* reap(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.07, c.lead); own(c); k.cut(V, 'low', t); k.go(V, P.x + 43, t, k.eIn); sfx('whoosh_f', 0.8); yield t; k.line(V.x, -7, P.x - 24, -5, 5, 0.16, RED); c.hit(P, -1, 0.7); k.play(P, 'swept', 0.12); k.hop(P, P.x + (c.x - P.x) * 0.5, 10, 0.17); eye(c.S, c.x); yield 0.05; k.play(V, 'sprint'); k.go(V, c.v, 0.38 * c.u, k.eOut); yield 0.12; k.play(P, 'tumble', 0.2); k.go(P, c.x, 0.22 * c.u, k.eOut); k.shake(3); sfx('land', 0.6, 1); k.scar(P.x, 26, -1); yield* run(c, 0.24); k.play(P, 'rise', 0.26); },
      function* wheel(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.08, c.lead); own(c); k.cut(V, 'spincut', t); k.go(V, P.x + 43, t, k.eIn); V.trail = 0.2; sfx('whoosh_s', 0.6); yield t; k.arc(V, 0, 44, 1); c.hit(P, -1, 0.85); k.play(P, 'launch', 0.3); k.hop(P, c.x, 20, 0.38 * c.u); P.trail = 0.3; P.land = 'crouchland'; eye(c.S, c.x); yield 0.06; k.play(V, 'sprint'); k.go(V, c.v, 0.36 * c.u, k.eOut); yield* run(c, 0.38); },
      function* fist(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.08, c.lead); own(c); k.cut(V, 'uppercut', t); k.go(V, P.x + 30, t, k.eIn); yield t; k.line(P.x + 4, -6, P.x - 4, -84, 5, 0.18); c.hit(P, -1, 0.95); k.play(P, 'flung'); k.hop(P, c.x, 30, 0.42 * c.u); P.trail = 0.4; P.land = 'crouchland'; eye(c.S, c.x); yield 0.1; k.play(V, 'sprint'); k.go(V, c.v, 0.34 * c.u, k.eOut); yield* run(c, 0.36); k.shake(3); },
      function* rain(c) { var k = c.k, P = c.P, V = c.V, t = M.max(0.06, c.lead), i, x; own(c); k.go(V, P.x + 43, t, k.eIn); k.cut(V, 'slash2', t); yield t; eye(c.S, c.x); x = P.x; for (i = 1; i < 4; i++) { if (i > 1) { k.cut(V, i === 2 ? 'spincut' : 'strike', 0.06); k.go(V, P.x + 43, 0.06, k.eIn); yield 0.06; } k.arc(V, i & 1, 38, i === 3); if (i === 1) c.hit(P, -1, 0.4); else { P.white = 30; k.hold(0.03); k.shake(1.5 + i * 0.6); sfx('hit', 1.1 - i * 0.12, 0.9); k.blood(P.x, -26, 5, PI + 0.35); } k.play(P, i & 1 ? 'hit' : 'twisted', 0.12, i & 1 ? 1 : 0, 2); k.go(P, x + (c.x - x) * i / 4, 0.09, k.eOut); yield 0.05; } k.play(P, 'stagger', 0.3); yield* press(c, 0.16); }
    ]
  };
  HF.his = function* (S, sc, res) {
    var F = sc.F, k = S.kit, P = S.P, c, n, hit; hook(S, sc); c = ctx(S, sc, res); n = 6 - F.mine; T.drag(S.V); S.V.watch.hip = S.V.watch.sword = { S: 0, G: 0, F: 0 }; if (F.over) { yield* fell(c); return; }
    if (n < YOURS.length && F.road <= YOURS[n]) { hit = c.hit; c.hit = function (L, d, v, how) { hit(L, d, v, how); if (L !== P || F.mine < 6 - n) return; F.mine--; T.show(S, sc, n + 1, 6 - F.swords); sfx('deathblow', 0.8, 0.9); k.line(P.x + 30, -56, P.x - 14, -20, 4, 0.2, RED); k.blood(P.x, -26, 12, -PI / 2); k.shake(5); }; }      // he leaves one of his in you
    yield* choose('r' + res.real, THROWN[res.real])(c); done(c);
  };
  // no road left. What follows is the fall of this stage (hunt_turn2.js)
  function* fell(c) { var k = c.k, P = c.P, V = c.V; own(c); k.cut(V, 'strike', M.max(0.06, c.lead)); k.go(V, P.x + 42, M.max(0.06, c.lead), k.eIn); yield M.max(0.06, c.lead); T.stark(c.S, 'p', 2, RED, 0, 0.1); c.hit(P, -1, 1); k.hold(0.24); sfx('final_blow', 0.6, 1); yield 0.12; c.S.st.cam.zf = 1.25; c.S.st.cam.hold = P.x + 20; k.play(P, 'flung'); P.trail = 0.5; k.hop(P, P.x - 34, 40, 0.6); P.land = 'tumble'; k.play(V, 'stand', 0.3); yield 0.62; k.shake(6); sfx('slam', 0.7, 1); }

  // the bar: where the two of you stand on the road, and the swords that wait for him there
  HF.top = function (g, sc) {
    var F = sc.view, y, K = R.Soot, t = R.Watch.ui.T, w = 128, i, x, n; if (!X.STAGES[F.i].turn) return top(g, sc); if (sc.stage && sc.F && sc.F.turn === 0) hook(sc.stage, sc); y = R.HuntUI.layout().top; n = sc.F.all === 6 ? 6 - sc.F.swords : 0;
    K.slab(g, 0, y + 25, false); t(g, 'YOU', 3, y + 4, K.BONE); t(g, 'HIM', 177, y + 4, K.ASH, 'right'); R.D.rect(g, 26, y + 7, w, 1, K.DUST); x = 26 + M.round(w * F.road / F.roadMax); R.D.rect(g, 26, y + 5, x - 26, 5, K.WHITE);
    for (i = 0; i < MARK.length; i++) { w = 26 + M.round(128 * MARK[i] / F.roadMax); R.D.rect(g, w, y + (BIG[i] ? 1 : 3), 1, BIG[i] ? 13 : 9, i < n ? K.HIS : K.ASH); R.D.rect(g, w - 1, y + (BIG[i] ? 3 : 5), 3, 1, i < n ? K.HIS : K.ASH); } R.D.rect(g, x, y + 2, 2, 11, K.HIS);
  };
  R.HuntTurnWatch = { mine: MINE, his: THROWN, mark: MARK };
})(globalThis.RIVAL = globalThis.RIVAL || {});
