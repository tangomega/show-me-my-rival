// SHOW ME MY RIVAL 2.0 - stage 3 of the Hunt read from his body, BARE HANDS: everything that happens between one wind-up and the next (R.HuntFlow.turned / .reach / .hit where sc.def.bare; else whoever was asked before).
// Nobody holds anything. STRIKE is a fist, a boot or an arm across the throat; GUARD a grab or a shove; FEINT a sweep or a knee: what comes looks like what his hips have promised.
//   SW[kind]   the ways a blow can come: clip, and how far apart the two stand when it lands (gap)
//   WAY        a blow in the middle of a rush is turned: { id, by: the clip it answers, fn* (c) }.   HIT: it gets you.   THROW: he has reached too far, and you throw him. The one seen least comes next, never the same twice running
//   The pit has two sides: swords stand there close together, and whoever is thrown into them comes back. Blows push you to the left of it, throws bring both of you to its middle again
(function (R) {
  'use strict';
  var HF = R.HuntFlow, H = R.HuntHands, MV = R.HuntMoves, G = R.Rig7, W = R.Watch; if (!HF || !H || !G || !W) return;
  var M = Math, PI = M.PI, WHITE = 23, RED = 19, LEFT = -12, RIGHT = 210, MID = 90, was = { turned: HF.turned, reach: HF.reach, hit: HF.hit }, lastHit = '', lastSw = '';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bare(sc) { return !!(sc && sc.def && sc.def.bare); }

  // ================================================================ his body without a blade. The hips stay exactly what they are everywhere; the arms say the same thing in the language of fists
  (function () {
    var L = G.POSE.rival.rk_watch, d;
    // STRIKE: the fist cocked behind his ear, the other hand measures you. GUARD: both arms wide open, low. FEINT: one hand almost on the floor, the other thrown up behind him
    G.OWN.k8b.rk_watch = W.poses({ N: L[0], S: L[1], G: L[2], F: L[3] }, {
      N: { a: [9.4, -5], e: -1, s: 0, o: [12, -1.6], oe: -1, of: 1 }, S: { a: [-12, 5], e: 1, s: 0, o: [16.4, 1.6], oe: -1, of: 1 }, G: { a: [13.6, -9.4], e: -1, s: 0, o: [13.6, 10], oe: -1, of: 1 }, F: { a: [-14.6, 3], e: 1, s: 0, o: [7.6, -15], oe: -1, of: 1 }
    }, [{}, { a: [10, -3] }, { a: [8, -6.4] }]);
    d = R.Art.anim('k8b', 'rk_watch'); if (d) d.pose = null;
  })();
  // his own blows for this. grab: two hands that shut at 43. shove: two palms at 42. sweep: a leg round along the floor, the foot at 41. knee: out of the run, at 32
  function clip(name, dur, v) { G.clip(name, dur, { contact: 2, snap: [0, 0.5, 0.6, 0], fast: 0.05, quiet: true }); G.POSE.rival[name] = G.POSE.player[name] = v; }
  clip('hw_grab', [60, 90, 120, 200], [
    { h: [0, 9], n: [2, 19], b: -0.6, f: [10, 0], g: [-10, 0], a: [15, 9], o: [15, 28], of: 1, fg: 1, r: -8 }, { h: [2, 9.6], n: [6, 18.6], b: -0.8, f: [13, 1], g: [-12, 0], a: [19, 7], o: [20, 29], of: 1, fg: 1, r: -12 },
    { h: [8, 10.4], n: [17, 18.4], b: -1.2, f: [18, 0], g: [-14, 0.8], a: [31, 14], o: [31, 19], of: 1, r: -16 }, { h: [7, 10], n: [15, 17.6], b: -1.6, f: [18, 0], g: [-13, 0], a: [23, 16], o: [24, 17.6], of: 1, r: -20 }]);
  clip('hw_shove', [60, 90, 120, 180], [
    { h: [-1, 9], n: [1, 19], b: -0.6, f: [9, 0], g: [-11, 0], a: [9, 15], o: [10, 19], of: 1, r: -6 }, { h: [-3, 9], n: [-1, 19], b: 0.6, f: [10, 1], g: [-12, 0], a: [6, 17], o: [7, 21], of: 1, r: -8 },
    { h: [8, 12], n: [15, 21], b: -0.4, f: [17, 0], g: [-16, 1], a: [31, 18], o: [31, 24], of: 1, fg: 2, r: -12 }, { h: [7, 11.6], n: [13, 20.6], f: [17, 0], g: [-14, 0], a: [27, 17], o: [27, 23], of: 1, fg: 2, r: -10 }]);
  clip('hw_sweep', [60, 90, 130, 170], [
    { h: [5, 10], n: [11, 18], b: -1, f: [10, 0], g: [-9, 0], a: [-6, 14], o: [16, 5], of: 1, r: -14 }, { h: [0, 7], n: [5, 15], b: -1, f: [-13, 3], g: [5, 0], a: [11, 1], o: [-5, 17], r: -10 },
    { h: [-3, 6.6], n: [-9, 15.6], b: 1, f: [27, 1.4], g: [-3, 0], a: [-16, 1], o: [5, 21], of: 1, fg: 1, r: 8 }, { h: [-4, 6.6], n: [-8, 16], b: 0.6, f: [22, 6], g: [-4, 0], a: [-15, 1], o: [6, 19], of: 1, fg: 1, r: 4 }]);
  clip('hw_knee', [60, 90, 120, 170], [
    { h: [4, 12], n: [10, 21], b: -0.8, f: [12, 0], g: [-10, 0], a: [-9, 18], o: [16, 13], of: 1, r: -12 }, { h: [2, 12], n: [7, 22], b: -0.8, f: [-11, 4], g: [7, 0], a: [18, 24], o: [18, 26], of: 1, r: -10 },
    { h: [12, 17], n: [7, 27.4], b: 1.6, f: [12, 9], g: [-8, 2], k: [1, 1], a: [18, 19], o: [19, 21], of: 1, r: 6 }, { h: [8, 15], n: [6, 26], b: 0.8, f: [13, 3], g: [-6, 0], a: [12, 18], o: [13, 20], of: 1, r: 0 }]);
  var SW = { S: [{ clip: 'straight', gap: 45 }, { clip: 'bigboot', gap: 40 }, { clip: 'lariat', gap: 38 }], G: [{ clip: 'hw_grab', gap: 41 }, { clip: 'hw_shove', gap: 41 }], F: [{ clip: 'hw_sweep', gap: 37 }, { clip: 'hw_knee', gap: 31 }] }, OF = { strike: 'S', guard: 'G', feint: 'F' }, GAPS = {};
  ['S', 'G', 'F'].forEach(function (k) { SW[k].forEach(function (s) { GAPS[s.clip] = s.gap; }); });

  // the one seen least, and between equals by chance; never the last one again
  function pick(l, last) { var b = null, w = R.HuntWatchHands.want, n = 1e9, i, q; for (i = 0; i < l.length; i++) { q = (l[i].n || 0) + M.random() * 0.9; if (l[i].id === last && l.length > 1) q += 1e6; if (l[i].id === w) q = -1; if (q < n) { n = q; b = l[i]; } } b.n = (b.n || 0) + 1; return b; }
  function sw(kind) { var l = SW[kind].filter(function (s) { return s.clip !== lastSw; }), hit = HIT.filter(function (h) { return h.id === lastHit; })[0], q = l.filter(function (s) { return !hit || hit.by !== s.clip; }); l = q.length ? q : l; q = l[M.floor(M.random() * l.length)]; lastSw = q.clip; return q; }

  // ================================================================ the two sides of the pit
  var side = [{ v: 0, a: 0, t: 0 }, { v: 0, a: 0, t: 0 }];      // how far they are bent, on a spring
  function steel(g, x, y, l, a, th) {      // a sword that stands in the ground, its hilt up
    var U = R.HuntEnd7.pen, Q = R.Pal.R7, s = M.sin(a), c = -M.cos(a), i, q, k; for (i = 0; i < 2; i++) { k = i ? Q.stone[4] : Q.night[0]; q = i ? 0 : 2; U.bar(g, k, x, y, x + s * l * 0.74, y + c * l * 0.74, th + q); U.bar(g, k, x + s * l * 0.74 - c * 6, y + c * l * 0.74 + s * 6, x + s * l * 0.74 + c * 6, y + c * l * 0.74 - s * 6, 3 + q); U.bar(g, i ? Q.cloth[2] : k, x + s * l * 0.78, y + c * l * 0.78, x + s * l, y + c * l, 3 + q); }
    U.bar(g, Q.bone[3], x - 1, y, x - 1 + s * l * 0.7, y + c * l * 0.7, 1);
  }
  function posts(g, ox, fy) { var i, j, t = R.Engine.time, u = clamp(t - posts.t, 0, 0.05), q, d; posts.t = t; for (i = 0; i < 2; i++) { q = side[i]; d = i ? 1 : -1; q.v += (-q.a * 420 - q.v * 7) * u; q.a += q.v * u; if (M.abs((i ? RIGHT : LEFT) - ox - 90) > 130) continue; for (j = 2; j >= 0; j--) steel(g, (i ? RIGHT : LEFT) + d * (5 + j * 12) - ox, fy + (j & 1 ? -3 : 1), 50 + (j * 7 % 3) * 9, d * (0.1 + j * 0.05) + d * q.a * (1 - j * 0.2), j & 1 ? 3 : 4); } }
  posts.t = 0;
  function bend(k, i, v) { var x = i ? RIGHT : LEFT, d = i ? 1 : -1; side[i].a = 0.12; side[i].v = 11 * v; k.sfx('clang', 0.55, 0.9); k.sfx('clash_g', 0.7, 0.9); k.spark(x, -34, 14, i ? PI : 0, 2.4, 260, WHITE, 21); k.shake(3 + 2 * v); k.kick(d * 7, 0); k.ring(x, -30, 26, 1, 0.2, WHITE, 3); }

  // He begins the blow in the time of the rule, by the name of the kind (hunt_watch_fight.js): here it gets its own drawing. And the sides of the pit stand there as long as this stage does
  var place = MV.place; MV.place = function (S) {
    var r = place.apply(this, arguments), k = S.kit, st = S.st, cut; if (S.set.name !== 'h_hands') return r; st.behind = posts;
    if (!k.hw) { k.hw = true; cut = k.cut; k.cut = function (a, n, lead) { var q; if (a === S.V && a.clip === 'rk_watch' && OF[n]) { q = sw(OF[n]); a.hw = { clip: q.clip, at: R.Engine.time + lead }; if (OF[n] === 'F') k.sfx('whoosh_f', 0.8, 0.6); return cut(a, q.clip, lead); } return cut(a, n, lead); }; } return r;
  };

  // ================================================================ one scene. fn* (c), c: { T, k, P, V, res, kind, clip }.  P always stands left of V when it begins and when it ends
  function* play(S, sc, res, l, last, fast) {
    var V = S.V, P = S.P, hw = V.hw, on = hw && V.clip === hw.clip && R.Engine.time < hw.at + 0.12, by = on ? hw.clip : null, q; V.hw = null; if (S.V.who !== 'k8b') S.V.who = 'k8b';
    if (!by) { by = sw(res.real).clip; q = R.HuntWatchHands.want; q = l.filter(function (w) { return w.id === q && w.by; })[0]; if (q) by = typeof q.by === 'string' ? q.by : q.by[0]; }
    q = l === THROW ? l : l.filter(function (w) { return [].concat(w.by).indexOf(by) >= 0; }); q = pick(q, last);
    yield* H.play(S, null, function* (T) {
      var c = { S: S, sc: sc, T: T, k: S.kit, P: P, V: V, res: res, clip: by, gap: GAPS[by], lead: on ? clamp(hw.at - R.Engine.time, 0.03, 0.3) : fast, on: on, back: { hips: 5, foot: 17, blow: 30 }[res.when] || 30 };
      T.cam = function (z, x, fast) { var q = S.st.cam; q.zf = z; q.hold = x; q.fast = fast || 9; };      // the floor stays where it is while your hand is on the screen: nearer than the big scenes may go
      S.busy = true; P.free = V.free = true; T.still(P); T.still(V); P.flip = false; V.flip = true; P.land = V.land = ''; yield* q.fn(c, T, c.k, P, V);
    });
    S.busy = true; P.free = V.free = true; T0(P); T0(V); S.st.behind = posts; S.empty = true; S.st.anchor = MID; res.health(); return q.id;      // anchor: or the stage lets you stroll about on its own while he winds up (prowl), out of the picture
  }
  function T0(a) { a.y = 0; a.airborne = false; a.land = ''; }
  // his blow is on its way and arrives after c.lead, while he comes as near as it needs
  function come(c, gap, lead) { var k = c.k, V = c.V; if (lead && !c.on) c.lead = lead; if (!c.on) k.cut(V, c.clip, c.lead); k.go(V, c.P.x + (gap || c.gap), c.lead, k.eIn); V.trail = 0.16; k.sfx(c.res.real === 'F' ? 'whoosh_f' : 'whoosh_s', 0.75, 0.9); c.S.st.top = 'r'; }
  // You give ground: on your soles, as far as the moment costs, or into the swords, and they give you back. t: how long until he may begin again. He is under the hand of R.Watch before it is over
  function* off(c, t, how, h) {
    var k = c.k, P = c.P, V = c.V, x = P.x - c.back, wall = x < LEFT + 14; if (wall) x = LEFT + 14; P.turn = 0; c.S.st.top = 'p'; c.T.cam(1.55, x + 38, 13);
    if (how === 'flip' || how === 'hop') { k.play(P, how === 'flip' ? 'flip' : 'leap', t + 0.06); k.hop(P, x, h || 14, t + 0.04); P.land = 'land'; P.trail = 0.2; } else { if (P.y < 0) k.lift(P, 0, 0.07, k.eIn); k.play(P, how || 'skid', t + 0.08); k.go(P, x, t + 0.04, k.eOut); P.skid = t + 0.1; k.puff(P.x, -60 - c.back, true); }
    yield t * 0.45; if (wall) { bend(k, 0, 0.6); k.go(P, x + 12, 0.12, k.eOut); } ready(c); yield t * 0.55;
  }
  function ready(c) { var V = c.V, q = V.watch; if (q) { q.hip = { S: 0, G: 0, F: 0 }; q.sword = { S: 0, G: 0, F: 0 }; } c.k.halt(V); V.y = 0; V.turn = 0; V.airborne = false; V.flip = true; c.k.play(V, 'rk_watch'); c.k.go(V, V.x + 5, 0.1, c.k.eOut); }
  // skin on skin: the blow is stopped or knocked off its way
  function knock(c, x, y, v, low) { var k = c.k; c.res.health(); k.hold(0.03 + 0.03 * v); k.shake(1.6 + 2 * v); k.punch(0.05 + 0.05 * v); k.spark(x, y, 8 + 8 * v | 0, -PI / 2, 2.8, 230, WHITE, 22); k.ring(x, y, 14 + 12 * v, 1, 0.16, WHITE, 3); k.sfx(low ? 'land' : 'clash_g', 1.25 - 0.05 * c.res.b.i, 0.9); k.sfx('hit', 1.25, 0.4 + 0.3 * v); MV.buzz([10]); }
  // it goes past you. What it would have been hangs in the air for a moment
  function miss(c, x0, y0, x1, y1, th) { var k = c.k; c.res.health(); k.hold(0.035); k.shake(1.4); k.line(x0, y0, x1, y1, th || 5, 0.14, WHITE); k.sfx('whoosh_s', 0.6, 1); k.puff(c.V.x - 10, -70, true); MV.buzz([8]); }

  // ================================================================ TURNED: a tenth of a second for his blow, and as long again for what you make of it
  var FIST = ['straight', 'lariat'], WAY = [
    // ---- STRIKE: a fist as big as your head, or an arm across it
    { id: 'duck', by: FIST, fn: function* (c, T, k, P, V) { come(c, 0, 0.12); k.play(P, 'crouchland', c.lead, 1, 2); k.go(P, P.x + 4, c.lead); yield c.lead; miss(c, V.x - 12, -36, P.x - 30, -37); k.go(V, V.x - 8, 0.08); yield 0.05; yield* off(c, 0.14); } },
    { id: 'slip', by: FIST, fn: function* (c, T, k, P, V) { come(c, c.gap + 5, 0.12); yield c.lead * 0.5; k.play(P, 'sway', c.lead * 0.5, 0, 0); k.go(P, P.x - 5, c.lead * 0.5); yield c.lead * 0.5; miss(c, V.x - 14, -35, V.x - 44, -34, 3); P.str = 0.08; yield 0.07; yield* off(c, 0.13, 'sway'); } },
    { id: 'ribs', by: FIST, fn: function* (c, T, k, P, V) { come(c, 34, 0.11); k.play(P, 'low', c.lead, 0, 1); yield c.lead; miss(c, V.x - 8, -38, P.x - 26, -39); k.play(P, 'pommel', 0.1, 1, 2); k.go(P, V.x - 19, 0.05, k.eIn); yield 0.06; T.top(P); T.tap(V, 1, 0.35, 24); k.play(V, 'gutted', 0.1, 0, 1); yield 0.05; k.go(V, V.x + 9, 0.12, k.eOut); yield* off(c, 0.11, 'flip', 12); } },
    { id: 'forearms', by: FIST, fn: function* (c, T, k, P, V) { come(c, c.gap - 2, 0.11); k.cut(P, 'parry', 0); yield c.lead; knock(c, P.x + 9, -30, 1); c.back += 6; k.go(V, V.x - 6, 0.12); yield* off(c, 0.2); } },
    { id: 'slap', by: FIST, fn: function* (c, T, k, P, V) { come(c, 36, 0.11); k.play(P, 'uppercut', c.lead, 0, 1); yield c.lead; T.top(P); k.play(P, 'uppercut', 0.14, 2, 3); knock(c, P.x + 12, -38, 0.7); k.pose(V, 'bentback', 1); k.go(V, V.x + 7, 0.1); yield 0.07; yield* off(c, 0.14); } },
    // ---- the sole of a boot, at the height of your eyes
    { id: 'under', by: 'bigboot', fn: function* (c, T, k, P, V) { come(c, 32, 0.12); k.play(P, 'slide', c.lead, 0, 1); yield c.lead; miss(c, V.x - 6, -44, P.x - 18, -47, 6); k.play(P, 'kick', 0.12, 1, 2); yield 0.06; T.top(P); T.tap(V, 1, 0.3, 8); k.play(V, 'stagger', 0.12, 0, 1); k.go(V, V.x + 8, 0.12); yield 0.03; yield* off(c, 0.13, 'crouchland'); } },
    { id: 'sole', by: 'bigboot', fn: function* (c, T, k, P, V) { come(c, 41, 0.12); k.play(P, 'catch', c.lead, 0, 1); yield c.lead; knock(c, P.x + 12, -32, 1); T.top(P); yield 0.03; k.play(P, 'press', 0.12, 1, 2); k.play(V, 'launch', 0.14, 0, 1); k.go(V, V.x + 12, 0.14, k.eOut); k.lift(V, -8, 0.05); yield 0.06; k.lift(V, 0, 0.06, k.eIn); yield* off(c, 0.13); } },
    { id: 'ride', by: 'bigboot', fn: function* (c, T, k, P, V) { come(c, 40, 0.12); k.play(P, 'leap', c.lead, 0, 1); k.lift(P, -10, c.lead); yield c.lead; knock(c, P.x + 8, -34, 0.7); c.back += 12; T.top(P); yield* off(c, 0.21, 'flip', 26); } },
    // ---- GUARD: two hands that want to have you
    { id: 'clap', by: 'hw_grab', fn: function* (c, T, k, P, V) { come(c, 39, 0.12); yield c.lead * 0.4; k.play(P, 'sinking', c.lead * 0.6, 1, 2); yield c.lead * 0.6; c.res.health(); k.hold(0.04); k.sfx('land', 1.5, 1); k.ring(P.x + 4, -34, 16, 1, 0.14, WHITE, 3); k.spark(P.x + 4, -34, 7, -PI / 2, 5, 150, WHITE, 21); k.shake(2); yield 0.06; yield* off(c, 0.14, 'crouchland'); } },
    { id: 'burst', by: 'hw_grab', fn: function* (c, T, k, P, V) { come(c, 38, 0.11); k.play(P, 'press', c.lead, 0, 0); yield c.lead; T.top(P); k.play(P, 'star', 0.12); knock(c, P.x + 14, -30, 0.9); k.pose(V, 'w2_open', 1); k.go(V, V.x + 9, 0.12, k.eOut); yield 0.08; yield* off(c, 0.13); } },
    { id: 'backflip', by: ['hw_grab', 'hw_shove'], fn: function* (c, T, k, P, V) { come(c, 40, 0.12); yield c.lead * 0.6; c.back = M.max(18, c.back); T.cam(1.55, P.x - c.back + 38, 11); k.play(P, 'flip', 0.34); k.hop(P, M.max(LEFT + 14, P.x - c.back), 26, 0.3); P.trail = 0.3; P.land = 'land'; k.sfx('leap', 1.2, 0.7); yield c.lead * 0.4; miss(c, V.x - 34, -26, V.x - 56, -26, 3); yield 0.12; ready(c); yield 0.09; } },
    { id: 'chest', by: ['hw_grab', 'hw_shove'], fn: function* (c, T, k, P, V) { come(c, 36, 0.12); k.play(P, 'leap', c.lead); k.lift(P, -15, c.lead); yield c.lead; T.top(P); k.play(P, 'bigboot', 0.08, 1, 2); P.turn = 0.4; k.go(P, V.x - 26, 0.04); yield 0.04; c.res.health(); T.tap(V, 1, 0.5, 34); k.play(V, 'stagger', 0.16, 0, 1); k.go(V, V.x + 10, 0.14, k.eOut); T.step(V, 2); P.turn = 0; c.back += 6; yield* off(c, 0.17, 'flip', 12); } },
    { id: 'soles', by: 'hw_shove', fn: function* (c, T, k, P, V) { come(c, 40, 0.11); k.play(P, 'guard', c.lead, 0, 1); yield c.lead; knock(c, P.x + 9, -24, 1); c.back += 8; k.go(V, V.x - 9, 0.14, k.eOut); yield* off(c, 0.21); } },
    { id: 'spin', by: ['hw_shove', 'hw_grab'], fn: function* (c, T, k, P, V) { come(c, 35, 0.12); yield c.lead * 0.5; k.play(P, 'spin', 0.2); yield c.lead * 0.5; miss(c, V.x - 28, -24, P.x - 24, -23, 4); k.go(V, V.x - 7, 0.1); yield 0.06; T.top(P); k.play(P, 'pommel', 0.08, 1, 2); k.go(P, V.x - 20, 0.04); yield 0.04; T.tap(V, 1, 0.25, 26); yield* off(c, 0.1); } },
    // ---- FEINT: low, where your legs are
    { id: 'hop', by: 'hw_sweep', fn: function* (c, T, k, P, V) { come(c, 34, 0.12); k.play(P, 'leap', c.lead, 1, 2); k.lift(P, -22, c.lead + 0.02); yield c.lead; miss(c, V.x - 10, -4, P.x - 18, -3, 6); k.scar(P.x - 6, 24, -1); yield 0.05; yield* off(c, 0.16, 'hop', 6); } },
    { id: 'stamp', by: 'hw_sweep', fn: function* (c, T, k, P, V) { come(c, 38, 0.12); k.play(P, 'knee', c.lead, 0, 1); k.lift(P, -7, c.lead * 0.7); yield c.lead; k.lift(P, 0, 0.02, k.eIn); k.play(P, 'crouchland', 0.16, 1, 2); knock(c, P.x + 8, -5, 0.8, true); T.floor(P.x + 8, 0.25); T.top(P); k.go(V, V.x + 6, 0.1); yield 0.07; yield* off(c, 0.15); } },
    { id: 'cart', by: ['hw_sweep', 'hw_knee'], fn: function* (c, T, k, P, V) { come(c, 36, 0.12); yield c.lead * 0.5; c.back = M.max(16, c.back); T.cam(1.55, P.x - c.back + 38, 11); k.play(P, 'flip', 0.34); k.hop(P, M.max(LEFT + 14, P.x - c.back), 34, 0.32); P.trail = 0.3; P.land = 'crouchland'; k.sfx('leap', 1.1, 0.8); yield c.lead * 0.5; miss(c, V.x - 10, -6, V.x - 50, -5, 5); yield 0.13; ready(c); yield 0.09; } },
    { id: 'palms', by: 'hw_knee', fn: function* (c, T, k, P, V) { come(c, 30, 0.12); k.play(P, 'sinking', c.lead, 0, 1); yield c.lead; knock(c, P.x + 9, -20, 1); c.back += 5; T.top(P); k.lift(P, -11, 0.07); yield 0.05; yield* off(c, 0.16, 'hop', 4); } },
    { id: 'aside', by: 'hw_knee', fn: function* (c, T, k, P, V) { come(c, 29, 0.12); k.play(P, 'sway', c.lead, 2, 2); yield c.lead; miss(c, V.x - 6, -24, P.x - 14, -28, 5); k.play(P, 'pommel', 0.1, 1, 2); yield 0.05; T.top(P); T.tap(V, 1, 0.3, 18); k.go(V, V.x + 6, 0.1); yield 0.02; yield* off(c, 0.14); } },
    { id: 'kickoff', by: ['hw_knee', 'hw_sweep'], fn: function* (c, T, k, P, V) { come(c, 34, 0.12); k.play(P, 'leap', c.lead, 0, 1); k.lift(P, -14, c.lead); yield c.lead; c.res.health(); T.top(P); k.play(P, 'dash', 0.1, 0, 1); T.tap(V, 1, 0.35, 40); k.play(V, 'bentback', 0.12, 0, 1); k.go(V, V.x + 7, 0.12); T.step(V, 2); yield 0.03; yield* off(c, 0.18, 'hop', 12); } }
  ];

  // ================================================================ HIT: what he does to you. He means it: nothing here is put down, everything is thrown
  // the first contact, out of whatever wind-up he was in; you were doing something else
  var WRONG = { S: 'straight', G: 'guard', F: 'sway' };
  function* first(c, v, y, gap) { var k = c.k; come(c, gap, 0.15); if (c.res.k) k.play(c.P, WRONG[c.res.k], c.lead + 0.1, 0, 1); yield c.lead; c.res.health(); c.S.st.top = 'r'; c.T.tap(c.P, -1, v, y); k.sfx('land', 0.6, 0.8); }
  function rage(k, V) { k.sfx('hunt_breath', 0.6, 1, { left: 0.15 }); k.shake(2); }
  // you on the ground come up again, a little to the left of where he stands: rolled away from under him
  function* up(c, x, t) { var k = c.k, P = c.P, V = c.V; t *= 0.85; x = clamp(x === undefined ? V.x - 52 : x, LEFT + 14, 130); if (V.x < x + 44) k.go(V, x + 50, t, k.eIO); P.turn = 0; P.y = 0; P.airborne = false; P.flip = P.x < x - 8; if (M.abs(P.x - x) > 10) { k.play(P, 'tumble', t * 0.75, 1, 4); k.go(P, x, t * 0.8, k.eOut); P.skid = t * 0.6; } V.flip = true; c.T.top(V); k.play(V, 'stalk'); yield t * 0.7; P.flip = false; k.play(P, 'crouchland', 0.16, 2, 3); yield t * 0.3; }
  function* fly(c, x0, y0, x1, h, t, turn, a0) { var P = c.P; a0 = a0 || 0; yield* c.T.over(t, function (u) { P.x = P.px = x0 + (x1 - x0) * u; P.y = y0 * (1 - u) - h * 4 * u * (1 - u); P.turn = a0 + turn * u; }); P.y = 0; P.turn = 0; }
  function down(c, v, clip) { var k = c.k, P = c.P; P.turn = 0; P.y = 0; P.airborne = false; k.halt(P); k.play(P, 'slam', 0.3, 1, 4); c.T.floor(P.x, v); P.hurt = 0.12; k.sfx('hit', 0.6, 0.8, undefined, 'p'); }
  var HIT = [
    { id: 'four', by: 'straight', fn: function* (c, T, k, P, V) {                // the fist; then the other, then the first again; the last from the floor, and one more when you are up there
      var i, CL = ['pommel', 'straight'], x; yield* first(c, 0.8, 27); k.play(P, 'bentback', 0.14, 0, 1); k.go(P, P.x - 7, 0.08); T.cam(1.5, P.x + 22);
      for (i = 0; i < 2; i++) { k.cut(V, CL[i], 0.085); k.go(V, P.x + 30, 0.08, k.eIn); yield 0.09; P.flip = false; k.play(P, i ? 'hit' : 'gutted', 0.12, 0, 1); T.tap(P, -1, 0.7 + i * 0.2, 18 + i * 9); k.go(P, P.x - 8, 0.07, k.eOut); }
      k.cut(V, 'uppercut', 0.12); k.go(V, P.x + 24, 0.1, k.eIn); yield 0.12; T.tap(P, -1, 1.2, 26); k.sfx('final_blow', 1, 0.5); x = P.x; k.play(P, 'launch', 0.3, 0, 3); k.lift(P, -62, 0.24); P.tv = -9; P.trail = 0.4; T.cam(1.5, x + 10, 12); yield 0.1;
      k.play(V, 'leap', 0.08); k.lift(V, -46, 0.18); yield 0.1; k.play(V, 'axe', 0.1, 0, 1); yield 0.08; k.play(V, 'axe', 0.2, 2, 3); P.tv = 0; P.turn = 0; k.halt(P); T.tap(P, -1, 1.3, 22); k.line(x, -76, x, -4, 6, 0.16, WHITE); k.play(P, 'slam', 0.1, 0, 0); k.lift(P, 0, 0.07, k.eIn); k.lift(V, 0, 0.14, k.eIn); yield 0.08;
      down(c, 1.2); k.hop(P, P.x - 14, 10, 0.2); rage(k, V); yield 0.2; T.floor(P.x, 0.3); T.step(V, 3); T.cam(1.5, V.x - 16); yield* up(c, V.x - 50, 0.3);
    } },
    { id: 'chase', by: 'straight', fn: function* (c, T, k, P, V) {               // you fly. He is there before you have come down, twice
      var x, i; yield* first(c, 1.2, 27); k.play(P, 'flung'); P.trail = 0.6; x = P.x; T.cam(1.5, x - 16, 12); k.hop(P, x - 44, 26, 0.34); k.play(V, 'sprint'); V.trail = 0.4; k.go(V, x - 6, 0.24, k.eLin); k.sfx('dash', 0.6, 1); yield 0.22;
      k.cut(V, 'bigboot', 0.06); yield 0.06; x = P.x; T.tap(P, -1, 1.1, 12); k.halt(P); k.lift(P, -58, 0.22); k.go(P, x + 6, 0.4, k.eLin); P.tv = 14; k.sfx('whoosh_f', 0.8, 0.9); yield 0.16; k.cut(V, 'lariat', 0.12); k.go(V, x + 34, 0.12); yield 0.05; k.lift(P, -12, 0.08, k.eIn); yield 0.07;
      T.tap(P, -1, 1.3, 14); k.sfx('final_blow', 0.9, 0.5); k.ring(P.x, -24, 40, 1, 0.22, RED, 4); P.tv = 0; yield* fly(c, P.x, P.y, M.max(LEFT + 10, P.x - 30), 6, 0.14, -4.6, P.turn); down(c, 1.1); P.skid = 0.2; k.go(P, M.max(LEFT + 8, P.x - 16), 0.2, k.eOut); T.step(V, 4); rage(k, V); yield 0.2; k.play(V, 'stalk'); k.go(V, P.x + 52, 0.3, k.eIO); T.cam(1.5, P.x + 26); yield* up(c, P.x + 4, 0.28);
    } },
    { id: 'sole', by: 'bigboot', fn: function* (c, T, k, P, V) {                 // into the swords with you; they send you back to him, and he still has a leg in the air
      var x; yield* first(c, 1.1, 28); T.top(V); k.play(P, 'flung'); P.trail = 0.5; x = M.max(LEFT + 6, P.x - 78); T.cam(1.5, x + 30, 12); k.hop(P, x, 18, 0.24); k.play(V, 'stalk'); k.go(V, x + 74, 0.4, k.eIO); yield 0.24;
      T.still(P); P.y = -4; P.turn = 0; P.flip = false; k.play(P, 'star', 0.2); if (x < LEFT + 20) bend(k, 0, 1); else { T.floor(P.x, 0.5); } P.hurt = 0.1; k.hold(0.05); yield 0.09;
      k.play(P, 'stagger', 0.2, 0, 2); k.go(P, V.x - 40, 0.19, k.eIn); k.lift(P, 0, 0.1); k.sfx('dash', 1.2, 0.8); yield 0.09; k.cut(V, 'bigboot', 0.1); yield 0.1; T.top(V); T.tap(P, -1, 1.3, 28); k.sfx('final_blow', 0.8, 0.6); k.sfx('guard_break', 0.8, 0.7); x = P.x; k.play(P, 'star'); yield* fly(c, x, -14, x - 16, 26, 0.34, -PI * 2.5); P.flip = false; down(c, 1.2);
      k.go(V, P.x + 34, 0.2); rage(k, V); yield 0.07; k.cut(V, 'punt', 0.1); yield 0.1; T.tap(P, -1, 0.8, 6); k.hop(P, M.max(LEFT + 14, P.x - 26), 12, 0.22); yield 0.15; T.cam(1.5, P.x + 26); yield* up(c, P.x, 0.22);
    } },
    { id: 'rain', by: 'bigboot', fn: function* (c, T, k, P, V) {                 // on your back, and then the same boot, and again
      var i, x; yield* first(c, 1, 28); x = P.x - 24; k.play(P, 'launch', 0.2, 0, 3); yield* fly(c, P.x, -6, x, 12, 0.18, -PI / 2); down(c, 0.9); T.cam(1.5, x + 10, 12); k.go(V, x + 13, 0.16, k.eIn); yield 0.12;
      for (i = 0; i < 4; i++) { k.play(V, 'knee', 0.09, 0, 1); k.lift(V, -5 - i * 2, 0.07); yield 0.085 - i * 0.008; k.play(V, 'crouchland', 0.12, 1, 2); k.lift(V, 0, 0.02, k.eIn); yield 0.02; T.top(V); T.tap(P, -1, 0.6 + i * 0.2, 6); T.floor(x, 0.4 + i * 0.25); k.play(P, 'slam', 0.12, 1, 2); P.y = 0; yield 0.035; }
      k.play(V, 'squeeze', 0.2, 1, 3); rage(k, V); k.hop(P, x - 6, 14, 0.18); yield 0.09; k.cut(V, 'punt', 0.08); k.go(V, x + 20, 0.07); yield 0.08; T.tap(P, -1, 1.1, 8); k.play(P, 'flung'); k.halt(P); yield* fly(c, P.x, P.y, M.max(LEFT + 14, x - 40), 20, 0.22, -PI * 2); down(c, 0.7); k.play(V, 'stalk'); k.go(V, P.x + 54, 0.24); T.cam(1.5, P.x + 28); yield* up(c, P.x + 2, 0.24);
    } },
    { id: 'flag', by: 'lariat', fn: function* (c, T, k, P, V) {                  // an arm across the throat. You go round it like a flag round its pole
      var x; yield* first(c, 1.2, 28); k.ring(P.x, -30, 40, 1, 0.24, RED, 4); k.sfx('final_blow', 0.9, 0.5); x = P.x; k.play(P, 'launch', 0.4, 1, 3); T.cam(1.5, x + 8, 12); P.trail = 0.4; k.go(V, V.x + 4, 0.3); yield* fly(c, x, -20, x - 14, 24, 0.4, -PI * 3.5); down(c, 1.2); T.step(V, 3); rage(k, V); yield 0.1;
      k.play(V, 'leap', 0.1, 1, 2); k.hop(V, P.x + 8, 46, 0.34); V.trail = 0.3; T.cam(1.5, P.x); yield 0.18; k.play(V, 'w2_elbow', 0.12, 1, 2); yield 0.16; T.still(V); V.y = 0; k.play(V, 'w2_elbow', 0.2, 3, 3); T.tap(P, -1, 1.2, 8); T.floor(P.x, 1.3); k.play(P, 'slam', 0.24, 1, 3); yield 0.16;
      k.play(V, 'crouchland', 0.2, 2, 4); k.go(V, P.x + 44, 0.3, k.eIO); T.cam(1.5, P.x + 16); yield* up(c, P.x - 10, 0.3);
    } },
    { id: 'rebound', by: 'lariat', fn: function* (c, T, k, P, V) {               // he does not let go of your neck: round with you, into the swords, and the arm is there again when you come back
      var x; yield* first(c, 0.9, 27); k.sfx('clash_g', 0.7, 0.9); k.play(P, 'dangle'); T.cam(1.5, P.x + 10, 10); x = V.x; k.play(V, 'whirl', 0.31, 0, 7); k.sfx('whoosh_s', 0.5, 1); yield* T.over(0.31, function (u) { var a = PI + 2 * PI * u; P.x = P.px = x + M.cos(a) * 34; P.y = -14 + M.sin(a) * 6; P.turn = -0.7 * M.cos(a); T.top(M.sin(a) > 0 ? P : V); });
      k.play(V, 'hurl', 0.2, 3, 4); V.flip = true; P.turn = 0; k.play(P, 'flung'); x = M.max(LEFT + 6, P.x - 70); k.hop(P, x, 14, 0.2); P.trail = 0.4; T.cam(1.5, x + 34, 12); yield 0.2; T.still(P); P.y = 0; k.play(P, 'star', 0.2); if (x < LEFT + 20) bend(k, 0, 1); else T.floor(x, 0.4); yield 0.07; k.play(P, 'stagger', 0.2, 0, 2); k.play(V, 'sprint'); V.trail = 0.3; k.go(V, x + 62, 0.12, k.eIn); k.go(P, x + 24, 0.18, k.eIn); yield 0.08; k.cut(V, 'lariat', 0.1); yield 0.1;
      T.top(V); T.tap(P, -1, 1.4, 28); k.sfx('final_blow', 0.8, 0.6); x = P.x; k.play(P, 'launch', 0.3, 1, 3); yield* fly(c, x, -18, x + 4, 20, 0.3, -PI * 2.5); down(c, 1.3); T.step(V, 4); rage(k, V); yield 0.14; k.play(V, 'stand', 0.1); k.go(V, P.x + 50, 0.2); T.cam(1.5, P.x + 24); yield* up(c, P.x, 0.26);
    } },
    { id: 'powerslam', by: 'hw_grab', fn: function* (c, T, k, P, V) {            // on his shoulder, a run right through the pit, and all of him on top of you
      var x, x0, run; yield* first(c, 0.4, 20); k.sfx('clash_g', 0.6, 1); k.hold(0.05); k.play(P, 'caught', 0.14, 1, 2); T.cam(1.5, P.x + 24, 10); yield 0.07; V.flip = false; k.play(V, 'press', 0.16, 0, 1); x0 = P.x - V.x; yield* T.over(0.15, function (u) { P.x = P.px = V.x + x0 * (1 - u) + 7 * u; P.y = -36 * u; P.turn = PI / 2 * u; }); k.play(P, 'dangle');
      run = clamp(MID + 34 - V.x, 46, 130); x0 = V.x; k.play(V, 'sprint'); V.trail = 0.5; k.sfx('dash', 0.5, 1); T.hook = function () { P.x = P.px = V.x + 7; P.y = -36 - 3 * M.abs(M.sin((V.x - x0) * 0.13)); }; k.go(V, x0 + run, 0.34, k.eIn); T.cam(1.5, x0 + run, 7); yield 0.13; T.step(V, 3); yield 0.11; T.step(V, 3); yield 0.1; T.hook = null; T.still(V);
      k.play(V, 'leap', 0.08, 1, 2); k.hop(V, V.x + 16, 18, 0.2); x = V.x; yield 0.03; k.play(V, 'w2_pin', 0.14, 0, 1); yield* T.over(0.14, function (u) { P.x = P.px = V.x + 7 + 14 * u; P.y = -44 * (1 - u * u) - 1; P.turn = PI / 2 + PI * 0.45 * u; }); T.still(V); V.y = 0; P.flip = true; down(c, 1.4); T.tap(P, 1, 1.4, 8); k.sfx('final_blow', 0.7, 0.8); k.play(P, 'w2_pinned', 0.3); P.sink = false; k.play(V, 'w2_pin', 0.24, 1, 2); k.hold(0.06); yield 0.2;
      rage(k, V); k.play(V, 'crouchland', 0.2, 2, 4); V.flip = false; k.go(V, P.x + 40, 0.26, k.eIO); T.top(V); T.cam(1.5, P.x + 12); yield 0.14; yield* up(c, P.x - 12, 0.28);
    } },
    { id: 'hang', by: 'hw_grab', fn: function* (c, T, k, P, V) {                 // one hand is enough to hold you. He looks at you. Then up, and the foot, on the way down
      var x; yield* first(c, 0.4, 24); k.sfx('clash_g', 0.6, 1); k.play(P, 'caught', 0.1, 1, 2); k.play(V, 'm_up', 0.2, 0, 1); x = P.x; T.cam(1.5, V.x - 12, 10); yield* T.over(0.16, function (u) { P.x = P.px = x + (V.x - 25 - x) * u; P.y = -30 * u; }); k.play(P, 'm_hang', 0.3, 2, 5); k.sfx('hunt_silence', 1, 0.8); yield 0.15; k.play(P, 'm_hang', 0.24, 2, 5);
      k.play(V, 'm_butt', 0.12, 0, 1); k.go(P, V.x - 27, 0.1); yield 0.12; T.tap(P, -1, 1.1, 26); k.play(P, 'bentback', 0.12, 0, 1); yield 0.05; k.play(V, 'heave', 0.14, 1, 1); k.sfx('whoosh_s', 0.7, 1); k.play(P, 'star'); k.lift(P, -86, 0.2); P.tv = 11; T.cam(1.5, V.x - 14, 12); yield 0.18; k.play(V, 'punt', 0.12, 0, 1); k.go(V, V.x + 6, 0.1); k.lift(P, -24, 0.14, k.eIn); yield 0.09; k.cut(V, 'punt', 0.05); yield 0.05;
      P.tv = 0; T.tap(P, -1, 1.4, 12); k.sfx('final_blow', 0.9, 0.6); k.ring(P.x, P.y - 14, 40, 1, 0.22, RED, 4); x = P.x; k.play(P, 'flung'); P.trail = 0.4; yield* fly(c, x, P.y, M.max(LEFT + 12, x - 46), 14, 0.26, -PI * 2, 0); down(c, 1.1); if (P.x < LEFT + 20) bend(k, 0, 0.8); k.play(V, 'stalk'); k.go(V, P.x + 56, 0.36, k.eIO); T.step(V, 3); T.cam(1.5, P.x + 28); yield 0.07; yield* up(c, P.x + 2, 0.26);
    } },
    { id: 'rag', by: ['hw_grab', 'hw_sweep'], fn: function* (c, T, k, P, V) {    // by one ankle: here, and there, and here. He walks while he does it
      var i, s; yield* first(c, 0.6, c.res.real === 'F' ? 5 : 16); k.sfx('clash_g', 0.8, 0.9); k.play(P, 'undone', 0.1, 0, 1); T.cam(1.5, V.x, 10); yield 0.08;
      for (i = 0; i < 4; i++) { s = i & 1 ? -1 : 1; k.play(V, i & 1 ? 'heave' : 'hurl', 0.16, 0, 2); V.flip = s < 0; k.play(P, 'dangle'); P.trail = 0.2; k.sfx(i & 1 ? 'whoosh_f' : 'whoosh_s', 0.7 - i * 0.05, 1); k.go(V, V.x + (V.x < MID - 8 ? 17 : V.x > MID + 40 ? -6 : 4), 0.14); T.cam(1.5, V.x + (V.x < MID - 8 ? 17 : 0), 10); yield* T.over(0.16 - i * 0.008, function (u) { var a; u = M.pow(u, 1.5); a = PI * u; P.x = P.px = V.x - s * M.cos(a) * 36; P.y = 8 - M.sin(a) * (56 + i * 5); P.turn = s * (-PI / 2 + a); P.flip = s > 0; }); P.y = 0; T.top(V); T.tap(P, s, 0.6 + i * 0.2, 6); T.floor(P.x, 0.5 + i * 0.25); yield 0.025; }
      down(c, 1.3); V.flip = true; rage(k, V); k.play(V, 'stand', 0.1); k.go(P, P.x - 8, 0.2, k.eOut); T.cam(1.5, V.x - 20); yield 0.2; yield* up(c, V.x - 54, 0.28);
    } },
    { id: 'swords', by: 'hw_shove', fn: function* (c, T, k, P, V) {              // two palms. The swords have you before you know it, and give you back to a knee, and that one sends you up
      var x; yield* first(c, 1, 24); k.play(P, 'flung'); x = M.max(LEFT + 6, P.x - 74); T.cam(1.5, x + 34, 12); k.go(P, x, 0.17, k.eLin); P.trail = 0.3; k.play(V, 'sprint'); V.trail = 0.4; k.go(V, x + 66, 0.3, k.eIn); yield 0.17; T.still(P); k.play(P, 'star', 0.2); if (x < LEFT + 20) bend(k, 0, 1); else T.floor(x, 0.5); yield 0.08;
      k.play(P, 'stagger', 0.16, 0, 1); k.go(P, V.x - 30, 0.15, k.eIn); yield 0.05; k.cut(V, 'hw_knee', 0.1); yield 0.1; T.top(V); T.tap(P, -1, 1.1, 18); k.play(P, 'gutted', 0.14, 0, 1); k.hold(0.05); k.lift(P, -12, 0.06); yield 0.1; k.cut(V, 'uppercut', 0.1); k.go(V, P.x + 22, 0.1); yield 0.1; T.tap(P, -1, 1.3, 26); k.sfx('final_blow', 0.9, 0.6); x = P.x; k.play(P, 'launch', 0.3, 1, 3); yield* fly(c, x, -14, x - 8, 48, 0.42, -PI * 3); 
      down(c, 1.1); T.step(V, 3); rage(k, V); k.go(V, P.x + 48, 0.24, k.eIO); T.cam(1.5, P.x + 24); yield 0.12; yield* up(c, P.x, 0.26);
    } },
    { id: 'slaps', by: 'hw_shove', fn: function* (c, T, k, P, V) {               // he pushes you, and pushes you, and you may not even fall; and then he has you over his head
      var i, x; yield* first(c, 0.7, 24); for (i = 0; i < 2; i++) { k.play(P, 'stagger', 0.16, 0, 1); k.go(P, P.x - 13, 0.1, k.eOut); P.skid = 0.1; T.cam(1.5, P.x + 16, 10); yield 0.05; k.cut(V, 'hw_shove', 0.09); k.go(V, P.x + 38, 0.09, k.eIn); yield 0.09; T.tap(P, -1, 0.7 + i * 0.2, 22); }
      k.play(V, 'press', 0.14, 0, 1); k.sfx('clash_g', 0.6, 1); k.play(P, 'dangle'); x = P.x; k.go(V, x + 20, 0.12); yield* T.over(0.18, function (u) { P.x = P.px = x + (V.x - x) * u; P.y = -48 * u; P.turn = -PI / 2 * u; }); k.play(V, 'press', 0.4, 2, 3); T.cam(1.5, V.x, 10); T.step(V, 3); k.sfx('hunt_breath', 0.7, 1, { left: 0.2 }); yield 0.12; k.cut(V, 'heave', 0.07); yield 0.05; k.sfx('whoosh_s', 0.5, 1); x = V.x;
      yield* T.over(0.12, function (u) { P.x = P.px = x - 36 * u; P.y = -48 * (1 - u * u); P.turn = -PI / 2 - PI / 2 * u; }); down(c, 1.4); k.sfx('final_blow', 0.7, 0.7); k.hop(P, P.x - 14, 16, 0.24); yield 0.13; k.cut(V, 'punt', 0.08); k.go(V, P.x + 24, 0.08); yield 0.08; T.tap(P, -1, 1, 10); x = P.x; k.halt(P); k.play(P, 'flung'); yield* fly(c, x, P.y, M.max(LEFT + 14, x - 26), 14, 0.2, -PI * 2); down(c, 0.6); k.play(V, 'stalk'); k.go(V, P.x + 54, 0.24); T.cam(1.5, P.x + 28); yield* up(c, P.x, 0.24);
    } },
    { id: 'wheel', by: 'hw_sweep', fn: function* (c, T, k, P, V) {               // the foot takes your legs, the hand one of them; round, round, and the pit is not wide enough
      var th = PI, n = 0, x; yield* first(c, 0.7, 4); k.slash(P.x + 4, -4, 28, PI, -1, 8, 0.5, 1); k.play(P, 'star'); yield* fly(c, P.x, 0, P.x + 4, 9, 0.12, -PI / 2); k.play(P, 'slam', 0.1, 1, 2); T.floor(P.x, 0.4); k.play(V, 'catch', 0.1, 0, 1); k.go(V, P.x + 22, 0.08); k.sfx('clash_g', 0.8, 1); yield 0.09; x = clamp(MID + 10 - V.x, 0, 90); k.go(V, V.x + x, 0.54, k.eIO); T.cam(1.5, V.x + x, 5); k.pose(P, 'slam', 3); 
      yield* T.over(0.54, function (u, dt) { var c0, s, q, r = 28 + 20 * M.min(1, u * 2); th -= (9 + 17 * u) * dt; c0 = M.cos(th); s = M.sin(th); k.pose(V, 'whirl', ((M.round(th / (PI / 4)) % 8) + 8) % 8); V.flip = false; T.top(s > 0 ? P : V); P.x = P.px = V.x + c0 * r; P.y = -9 - 16 * M.min(1, u * 1.6) + s * 8; P.flip = c0 > 0; P.thin = M.max(0.45, M.abs(c0)); q = M.floor(th / PI); if (q !== n) { n = q; k.sfx(n & 1 ? 'whoosh_s' : 'whoosh_f', 0.6 + u * 0.5, 0.9); k.shake(1 + 2 * u); k.puff(V.x + c0 * 20, c0 * 60, true); k.ring(V.x, -20, 48, 0.24, 0.18, n & 1 ? RED : WHITE, 3); } });
      P.thin = 0; T.top(P); V.flip = true; k.play(V, 'hurl', 0.2, 3, 4); k.play(P, 'flung'); P.trail = 0.5; k.sfx('dash', 0.6, 1); x = V.x; T.cam(1.5, x - 46, 12); yield* fly(c, x - 30, -24, x - 88, 10, 0.24, -PI * 2); down(c, 1.2); k.go(P, M.max(LEFT + 12, P.x - 14), 0.2, k.eOut); P.skid = 0.2; k.play(V, 'stalk'); k.go(V, P.x + 50, 0.32, k.eIn); T.cam(1.5, P.x + 16); yield 0.1; yield* up(c, P.x, 0.26);
    } },
    { id: 'scoop', by: 'hw_sweep', fn: function* (c, T, k, P, V) {               // one foot takes the ground away, the other one takes you; and when you come down there are two fists
      var x; yield* first(c, 0.8, 4); x = P.x; k.slash(x + 4, -4, 28, PI, -1, 8, 0.5, 1); k.play(P, 'star'); k.play(V, 'punt', 0.15, 0, 1); k.go(V, x + 21, 0.12); yield* fly(c, x, 0, x, 14, 0.13, -PI / 2); P.y = -8; P.turn = -PI / 2; k.cut(V, 'punt', 0.04); yield 0.04; T.tap(P, -1, 1.2, 8); k.sfx('whoosh_s', 0.8, 1); k.slash(x + 4, -26, 32, -PI / 2, -1, 9, 1, 1); T.cam(1.5, x + 10, 12); P.tv = -14; P.trail = 0.5; k.lift(P, -84, 0.26); yield 0.26;
      k.play(V, 'axe', 0.18, 0, 1); k.lift(P, -20, 0.17, k.eIn); yield 0.14; k.cut(V, 'axe', 0.04); yield 0.04; P.tv = 0; P.turn = 0; T.tap(P, -1, 1.4, 14); k.sfx('final_blow', 0.8, 0.6); k.lift(P, 0, 0.03, k.eIn); yield 0.03; down(c, 1.4); k.hop(P, x - 12, 12, 0.2); rage(k, V); yield 0.24; T.step(V, 3); k.go(V, P.x + 50, 0.24, k.eIO); T.cam(1.5, P.x + 25); yield* up(c, P.x, 0.28);
    } },
    { id: 'knees', by: 'hw_knee', fn: function* (c, T, k, P, V) {                // he holds your head so that it cannot get out of the way
      var i, x; yield* first(c, 0.8, 18); k.sfx('clash_g', 0.8, 0.7); T.cam(1.5, P.x + 16, 10);
      for (i = 0; i < 3; i++) { k.play(P, 'gutted', 0.12, 0, 1); k.lift(P, -5 - i * 5, 0.05); k.go(P, V.x - 27, 0.06); yield 0.055; k.play(V, 'knee', 0.08, 0, 0); k.lift(P, 0, 0.06, k.eIn); yield 0.07 - i * 0.008; k.pose(V, 'knee', 1); T.top(V); T.tap(P, -1, 0.6 + i * 0.25, 18); k.shake(3 + i); }
      k.lift(P, -10, 0.05); k.play(P, 'bentback', 0.14, 0, 1); k.play(V, 'm_butt', 0.13, 0, 1); yield 0.12; T.tap(P, -1, 1.4, 27); k.sfx('stone', 0.6, 1); k.sfx('final_blow', 0.9, 0.6); x = P.x; k.play(P, 'flung'); P.trail = 0.5; T.cam(1.5, x - 14, 10); yield* fly(c, x, -10, M.max(LEFT + 12, x - 56), 18, 0.32, -PI * 2); down(c, 1.1); if (P.x < LEFT + 22) bend(k, 0, 0.7); rage(k, V); k.play(V, 'stalk'); k.go(V, P.x + 54, 0.36, k.eIO); T.cam(1.5, P.x + 27); yield 0.16; yield* up(c, P.x, 0.26);
    } },
    { id: 'spear', by: 'hw_knee', fn: function* (c, T, k, P, V) {                // the knee folds you, the shoulder takes you along, and there are swords at the end of it
      var x, d; yield* first(c, 0.9, 18); k.play(P, 'gutted', 0.3, 0, 2); k.play(V, 'm_ram', 0.1, 0, 0); k.go(V, V.x + 6, 0.08); yield 0.1; k.play(V, 'm_ram', 0.1, 1, 1); k.go(V, P.x + 26, 0.05, k.eIn); yield 0.05; T.tap(P, -1, 1, 18); x = M.max(LEFT + 24, V.x - 92); k.play(V, 'sprint'); V.trail = 0.4; k.sfx('dash', 0.6, 1); T.cam(1.5, x, 8); d = V.x - x; T.hook = function () { P.x = P.px = V.x - 20; P.y = -9; }; k.play(P, 'gutted', 1, 2, 2); k.go(V, x, 0.12 + d * 0.0021, k.eIn); yield 0.06 + d * 0.001; T.step(V, 3); yield 0.06 + d * 0.0011; T.hook = null; T.still(V);
      if (V.x < LEFT + 34) bend(k, 0, 1.2); T.top(V); T.tap(P, -1, 1.3, 20); k.play(P, 'bentback', 0.12, 0, 1); k.hold(0.05); yield 0.07; k.play(V, 'press', 0.14, 0, 2); V.flip = false; k.play(P, 'dangle'); x = P.x; yield* T.over(0.16, function (u) { P.x = P.px = x + (V.x - x) * u; P.y = -9 - 42 * u; P.turn = -PI / 2 * u; }); k.cut(V, 'heave', 0.05); yield 0.04; x = V.x; k.sfx('whoosh_s', 0.5, 1); T.cam(1.5, x + 34, 10); P.trail = 0.3; yield* fly(c, x, -50, x + 72, 6, 0.24, PI * 1.5, -PI / 2); down(c, 1.4); k.sfx('final_blow', 0.7, 0.7); rage(k, V);      // back over his head into the middle of the pit
      k.play(V, 'sprint'); k.go(V, P.x + 36, 0.3, k.eIO); V.trail = 0.3; yield 0.1; T.top(P); yield 0.12; k.play(P, 'slam', 0.1, 4, 4); T.cam(1.5, P.x + 14); yield* up(c, P.x - 14, 0.26);
    } }
  ];

  // ================================================================ THROW: he has reached too far. It is your turn, and he weighs three of you. It ends with him on his back, his head to the right, and you at his feet: from there the sword is pulled (hunt_hands.js, pull)
  // he goes past you or stops in your hands. The world holds its breath for it
  function* over(c, gap) { var k = c.k, P = c.P; come(c, gap || 34, 0.13); if (c.clip === 'hw_sweep') { k.play(P, 'leap', c.lead, 1, 2); k.hop(P, P.x, 20, c.lead + 0.1); P.land = 'land'; } else k.play(P, c.clip === 'hw_knee' ? 'sway' : 'sinking', c.lead, c.clip === 'hw_knee' ? 2 : 1, 2); yield c.lead; var y = c.clip === 'hw_sweep' ? -4 : -35; miss(c, c.V.x - 10, y, P.x - 28, y, 6); k.ts(0.45); k.sfx('hunt_silence', 1, 0.8); k.go(c.V, c.V.x - 5, 0.1); yield 0.05; k.ts(1); c.T.top(P); }
  function floored(c, v) { var k = c.k, V = c.V; V.turn = 0; V.y = 0; c.T.still(V); V.flip = true; k.play(V, 'slam', 0.3, 1, 4); c.T.tap(V, 1, 1.3, 8); c.T.floor(V.x, v || 1.4); k.sfx('final_blow', 0.8, 0.6); }
  function* laid(c) { var k = c.k, P = c.P, V = c.V; P.turn = 0; if (P.y < 0) k.lift(P, 0, 0.08, k.eIn); P.flip = false; if (M.abs(P.x - V.x + 20) > 8) { k.play(P, 'sprint'); k.go(P, V.x - 20, 0.16, k.eIO); } c.T.cam(1.5, V.x); yield 0.17; k.play(P, 'land', 0.1, 0, 1); V.sink = false; c.S.hx = V.x; c.S.lay = true; c.S.mid = clamp(V.x, 60, 120); }
  function far(x) { return clamp(MID + 20 - x, 26, 120); }
  var THROW = [
    { id: 'suplex', fn: function* (c, T, k, P, V) {                              // under his arm, round his belly, up: once he only laughs. Then the whole of him goes over you
      var x, i; yield* over(c, 32); k.play(P, 'slide', 0.1, 0, 2); k.go(P, V.x - 16, 0.1); T.cam(1.5, V.x - 6, 10); yield 0.09; P.flip = false; k.play(P, 'w2_hold', 0.12, 0, 1); k.play(V, 'w2_held'); k.sfx('clash_g', 0.8, 1); k.hold(0.05); yield 0.1; k.lift(V, -7, 0.07); k.pose(P, 'w2_hold', 2); k.sfx('stone', 1.2, 0.5); yield 0.08; k.lift(V, 0, 0.05, k.eIn); k.play(P, 'w2_hold', 0.1, 1, 1); yield 0.05; T.step(V, 4);
      k.play(P, 'sprint'); k.go(P, P.x + far(P.x) * 0.55, 0.2, k.eIn); T.hook = function () { V.x = V.px = P.x + 16; V.y = -6; }; T.cam(1.5, P.x + far(P.x) * 0.6, 8); yield 0.19; T.hook = null; T.still(P); x = P.x; k.play(P, 'w2_bridge', 0.22, 0, 1); k.sfx('whoosh_s', 0.5, 1); T.top(V); V.trail = 0.3;
      yield* T.over(0.31, function (u) { var a, r; u = u < 0.6 ? u * 0.95 : 0.57 + 0.43 * M.pow((u - 0.6) / 0.4, 1.6); a = u * PI; r = 17 + 13 * M.min(1, u * 1.6); V.x = V.px = x + M.cos(a) * r; V.y = -M.sin(a) * 44; V.turn = -a; if (u > 0.55 && P.f0 !== 2) k.play(P, 'w2_bridge', 0.5, 2, 3); });
      floored(c, 1.5); V.flip = false; yield* T.big('floor', -1); yield 0.08; V.flip = true; k.play(V, 'slam', 0.1, 4, 4); k.play(P, 'flip', 0.2); k.hop(P, V.x - 20, 16, 0.17); yield 0.16; yield* laid(c);
    } },
    { id: 'hip', fn: function* (c, T, k, P, V) {                                 // his own arm over your shoulder, and all that hangs on it after it
      var x; yield* over(c, 31); k.play(P, 'hurl', 0.12, 0, 0); k.go(P, V.x - 17, 0.08); k.play(V, 'lariat', 0.1, 1, 1); k.sfx('clash_g', 0.8, 1); T.cam(1.5, P.x + 4, 10); yield 0.1; k.hold(0.05); P.str = 0.2; x = P.x; k.play(P, 'crouchland', 0.2, 2, 2); P.flip = true; k.play(V, 'launch', 0.4, 1, 3); k.sfx('whoosh_s', 0.45, 1); T.cam(1.5, x, 10); V.trail = 0.5;
      yield* T.over(0.33, function (u) { var a, w = u < 0.42 ? u * 1.15 : u < 0.56 ? 0.483 + (u - 0.42) * 0.3 : 0.525 + 0.475 * M.pow((u - 0.56) / 0.44, 1.5); a = PI * w; if (u > 0.5 && P.clip !== 'hurl') k.play(P, 'hurl', 0.2, 1, 3); V.x = V.px = x + M.cos(a) * 30; V.y = -4 - 58 * M.sin(a) + 4 * w; V.turn = -PI * 0.62 * w; }); V.turn = 0; V.y = 0; V.flip = false; k.play(V, 'slam', 0.3, 1, 3); T.tap(V, -1, 1.2, 8); T.floor(V.x, 1.3); k.hold(0.05); yield 0.12;
      x = P.x; k.play(P, 'heave', 0.26, 0, 2); k.play(V, 'launch', 0.4, 1, 3); k.sfx('whoosh_f', 0.45, 1); T.cam(1.5, x + 20, 9); yield* T.over(0.29, function (u) { var a, w = M.pow(u, 1.4); a = PI * (1 - w); if (u > 0.5) P.flip = false; V.x = V.px = x + M.cos(a) * (30 + far(x) * 0.5 * w); V.y = -62 * M.sin(a); V.turn = PI * 0.8 * w; }); floored(c, 1.5); yield 0.12; yield* laid(c);      // and because it went so well, back again
    } },
    { id: 'spear', fn: function* (c, T, k, P, V) {                               // your shoulder in his belly, and you do not stop when he does
      var x, d, i; yield* over(c, 36); k.play(P, 'dash', 0.08); k.go(P, P.x - 10, 0.08, k.eOut); yield 0.08; k.play(P, 'sprint'); P.trail = 0.6; k.go(P, V.x - 17, 0.09, k.eIn); k.sfx('dash', 1.1, 1); yield 0.09; T.top(P); T.tap(V, 1, 1.1, 22); k.play(V, 'gutted', 0.3, 0, 2); V.flip = true; k.sfx('guard_break', 0.8, 0.8); T.cam(1.5, V.x + far(V.x) + 24, 11);
      d = far(P.x); T.hook = function () { V.x = V.px = P.x + 15; V.y = -11; }; k.go(P, P.x + d, 0.2 + d * 0.0022, k.eIO); for (i = 0; i < 4; i++) { k.puff(P.x, -70, true); k.shake(1.5 + i * 0.4); k.sfx('step', 0.9, 0.7); yield (0.2 + d * 0.0022) / 4; } T.hook = null; T.still(P); k.play(P, 'leap', 0.1, 1, 2); k.hop(P, P.x + 12, 18, 0.17); x = V.x; k.play(V, 'launch', 0.2, 1, 3); yield* T.over(0.16, function (u) { V.x = V.px = x + 26 * u; V.y = -11 - 60 * u * (1 - u) + 11 * u * u; V.turn = PI / 2 * u; });
      floored(c, 1.5); T.still(P); P.y = 0; k.play(P, 'w2_elbow', 0.2, 3, 3); P.x = P.px = V.x - 6; k.go(V, V.x + 14, 0.2, k.eOut); V.skid = 0.2; k.go(P, P.x + 12, 0.2, k.eOut); yield 0.22; yield* laid(c);
    } },
    { id: 'swords', fn: function* (c, T, k, P, V) {                              // you send him into the swords at the other end of the pit. They do not want him either
      var x, x1 = RIGHT - 8, t; yield* over(c, 34); k.play(P, 'hurl', 0.16, 0, 1); k.sfx('clash_g', 0.8, 0.9); T.cam(1.5, V.x, 10); k.go(P, V.x - 14, 0.08); yield 0.1; k.play(P, 'hurl', 0.2, 2, 4); V.flip = false; k.play(V, 'stagger', 0.14, 0, 1); k.sfx('whoosh_s', 0.5, 1); yield 0.05; k.play(V, 'sprint'); V.trail = 0.5; x = V.x; t = 0.16 + (x1 - x) * 0.0014; T.cam(1.5, x1 - 44, 6); k.go(V, x1, t, k.eIn); k.play(P, 'sprint'); k.go(P, x1 - 92, t + 0.1, k.eIO); P.trail = 0.3; yield t; T.still(V);
      V.flip = true; k.play(V, 'star', 0.2); bend(k, 1, 1.4); T.tap(V, 1, 0.8, 30); k.hold(0.05); yield 0.1; k.play(V, 'stagger', 0.3, 0, 3); k.go(V, x1 - 46, 0.22, k.eIn); T.step(V, 2); k.play(P, 'leap', 0.12); k.hop(P, x1 - 66, 26, 0.24); P.trail = 0.4; yield 0.12; k.play(P, 'bigboot', 0.08, 1, 2); yield 0.09; T.top(P); k.halt(P); T.tap(V, 1, 1.3, 40); k.sfx('final_blow', 1, 0.6); k.play(P, 'flip', 0.26); k.hop(P, x1 - 88, 18, 0.26); P.land = 'land';
      k.play(V, 'launch', 0.3, 0, 3); x = V.x; yield* T.over(0.26, function (u) { V.x = V.px = x + 4 * u; V.y = -56 * u * (1 - u) - 8 * (1 - u); V.turn = PI * 2.5 * u * (2 - u); }); floored(c, 1.4); yield 0.1; yield* laid(c);
    } },
    { id: 'wheel', fn: function* (c, T, k, P, V) {                               // by the feet, round and round. He is a flag, and then he is a wheel, and then he is gone
      var th = 0, n = 0, x; yield* over(c, 32); k.play(P, 'slide', 0.1, 1, 2); k.go(P, V.x - 18, 0.07); yield 0.07; T.tap(V, 1, 0.7, 4); k.play(V, 'slam', 0.16, 0, 2); V.flip = true; k.hop(V, V.x + 10, 12, 0.16); T.cam(1.5, V.x - 4, 10); yield 0.13; T.floor(V.x, 0.6); P.flip = false; k.play(P, 'catch', 0.1, 0, 1); k.sfx('clash_g', 0.9, 0.9); k.go(P, V.x - 22, 0.06); yield 0.09; x = clamp(MID - P.x, -50, 50); k.go(P, P.x + x, 0.48, k.eIO); T.cam(1.5, P.x + x, 6); k.pose(V, 'slam', 3);
      yield* T.over(0.48, function (u, dt) { var q, r = 24 + 24 * M.min(1, u * 2), c0, s; th += (8 + 19 * u) * dt; c0 = M.cos(th); s = M.sin(th); k.pose(P, 'whirl', ((M.round(th / (PI / 4)) % 8) + 8) % 8); T.top(s > 0 ? V : P); V.x = V.px = P.x + c0 * r; V.y = -8 - 16 * M.min(1, u * 1.6) + s * 8; V.flip = c0 > 0; V.thin = M.max(0.45, M.abs(c0)); q = M.floor(th / PI); if (q !== n) { n = q; k.sfx(n & 1 ? 'whoosh_s' : 'whoosh_f', 0.6 + u * 0.5, 0.9); k.shake(1 + 2 * u); k.puff(P.x + c0 * 20, c0 * 60, true); k.ring(P.x, -20, 48, 0.24, 0.18, WHITE, 3); } });
      V.thin = 0; V.flip = true; T.top(V); k.play(P, 'hurl', 0.2, 3, 4); k.sfx('dash', 0.6, 1); k.play(V, 'launch', 0.24, 0, 3); V.trail = 0.5; x = P.x; T.cam(1.5, x + 60, 10); yield* T.over(0.24, function (u) { V.x = V.px = x + 30 + 52 * u; V.y = -24 * (1 - u) - 60 * u * (1 - u); V.turn = PI * 2 * u; }); floored(c, 1.4); k.go(V, V.x + 12, 0.18, k.eOut); V.skid = 0.2; k.play(P, 'sprint'); k.go(P, V.x - 14, 0.2, k.eIn); yield 0.15; yield* laid(c);
    } },
    { id: 'spike', fn: function* (c, T, k, P, V) {                               // up his front as if he were a stair, his head under your arm, and you sit down
      var x; yield* over(c, 32); T.cam(1.5, V.x - 6, 10); k.play(P, 'leap', 0.09, 0, 2); k.lift(P, -15, 0.09); k.go(P, V.x - 16, 0.08); yield 0.09; T.tap(V, 1, 0.4, 16); k.play(P, 'dash', 0.08, 0, 1); k.lift(P, -34, 0.09); yield 0.09; T.tap(V, 1, 0.6, 32); k.play(V, 'gutted', 0.1, 0, 1); k.play(P, 'w2_hold', 0.12, 0, 1); k.sfx('clash_g', 0.8, 1); x = V.x; T.cam(1.5, x + 14, 9); k.play(V, 'w2_spike', 0.1); k.sfx('whoosh_f', 0.5, 1); V.trail = P.trail = 0.3; T.top(P);
      yield* T.over(0.3, function (u) { var y = -46 * M.sin(PI * M.pow(u, 0.7)), a = far(x) * 0.5 + 10; P.x = P.px = x - 16 + a * u; P.y = -34 * (1 - u) + y; V.x = V.px = x + a * u; V.y = y * 0.9; V.turn = -PI * 0.75 * u; }); T.still(P); P.y = 0; k.play(P, 'crouchland', 0.3, 1, 2); T.floor(V.x - 4, 1.4); T.tap(V, 1, 1.3, 6); k.sfx('stone', 0.6, 1); yield* T.big('floor', 1); x = V.x; k.sfx('string', 0.5, 0.6); yield 0.08; k.play(V, 'stand', 0.05); V.turn = PI; V.y = -2; yield 0.12; k.play(V, 'launch', 0.2, 3, 3);      // for a moment he stands on his head
      yield* T.over(0.18, function (u) { u = u * u; V.turn = PI / 2 * (1 - u); V.x = V.px = x + 20 * u; V.y = -2 - 12 * M.sin(PI * u); }); floored(c, 0.9); yield 0.14; yield* laid(c);
    } }
  ];

  // ================================================================ in their place
  var lastWay = '', lastThrow = '';
  HF.turned = function* (S, sc, res) { if (!bare(sc)) { yield* was.turned(S, sc, res); return; } lastWay = yield* play(S, sc, res, WAY, lastWay, 0.11); };
  HF.reach = function* (S, sc, res) { if (!bare(sc)) { yield* was.reach(S, sc, res); return; } res.deep = true; lastThrow = yield* play(S, sc, res, THROW, lastThrow, 0.13); if (S.st.cam) S.st.cam.hold = S.V.x; };
  HF.hit = function* (S, sc, res) { if (!bare(sc)) { yield* was.hit(S, sc, res); return; } lastHit = yield* play(S, sc, res, HIT, lastHit, 0.15); };
  // for looking at one of them, and for tests: R.HuntWatchHands.want = its id
  R.HuntWatchHands = { WAY: WAY, HIT: HIT, THROW: THROW, SW: SW };
})(globalThis.RIVAL = globalThis.RIVAL || {});
