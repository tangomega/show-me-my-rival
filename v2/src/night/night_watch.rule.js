// SHOW ME MY RIVAL 2.0 - R.NightWatch: the rooms of the night fought by reading his body (src/watch/watch.rule.js). Pure, plain-JSON state, no clock of its own. On top of night.rule.js.
// A fight begun with o.watch has F.watch, and then:
//   HIS BLOW         is chosen by the room's own goal, as ever (N.seal). F.now.w is the same blow as a stretch of time: hips, foot, sword, fall. What he wants in this room is a first hint, his body is the proof.
//   YOUR ANSWER      R.NightWatch.answer(F, k, t, g), t seconds after he began:
//       right, before his foot lands   it lands DEEP: 2 more health, in the Nave 1 step more, in the Kiln it glows (and a wrong answer this early makes his glow)
//       right, before the sword falls  it lands
//       right, while it falls          TURNED ASIDE: nobody lands. One of the five blows of the round is over. Twice in a row your arm gives way: it costs you 1 (in the Nave and the Oath Hall, where health does not count: he lands)
//       wrong, none, or before he has begun: he lands
//     Turning aside is a choice of its own: the kind you land is the one that beats his, and it is not always one you want to land here (Weigh House, Oath Hall, Quarry).
//   HE LEARNS        how you watch (eye, wait: watch.rule.js) and takes it with him from room to room.
// F.watch = { m: how he moves in here, level, eye, wait, n, last, turned, chain, quick, rate, marks }
// HOW A FIGHT BENDS IT: X.bend(room, { tune(m, F): change how he moves here, sealed(F, b, rnd): change this one blow, body: { ... } read by night_watch.js }). The hard fights build on this.
(function (R) {
  'use strict';
  var N = R.Night, W = R.Watch, X = R.NightWatch = { on: false, HITS: 3, HISHITS: 3, DEEP: 2, BENDS: {} };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  X.bend = function (room, q) { X.BENDS[room] = q; };
  // health and steps where he is read: you are hit seldom, and hard
  X.FIGHT = { nave: { steps: { p: 5, r: 10 } }, kiln: { hp: 13, hpR: 26 }, scales: { hp: 13, hpR: 36 }, quarry: { hp: 14, hpR: 32 }, oath: { hp: 12, hpR: 16 }, bell: { hp: 13, hpR: 30 }, moon: { hp: 13, hpR: 30 }, ice: { hp: 13, hpR: 26 } };
  // how hard he is in the room so-and-so many of a night: the nights of watch.rule.js, two rooms to a step
  X.level = function (step, night) { return [1, 2, 2, 3, 3, 4][step - 1] + night - 1; };
  X.options = function (id, o) { var q = X.FIGHT[id], k; if (!q) return o; for (k in q) o[k] = q[k] && q[k].p ? { p: q[k].p, r: q[k].r } : q[k]; if (q.hp) o.hpMax = q.hp; if (q.hpR) o.hpRMax = q.hpR; return o; };

  var start0 = N.start, seal0 = N.seal;
  // o.watch: { level: 1.. (the nights of watch.rule.js: how fast, how subtle), slow: factor of the player's own pace, eye, wait: how you have watched so far, deed: what you did to him last, fresh: the first fight of all, lies, change: a danger of the path }
  N.start = function (o) {
    var F = start0(o), q = o.watch, m, p = o.mind; if (!q) return F; m = W.night(q.level); m.pace *= q.slow || 1;
    m.pace *= Math.pow(1.12, glass(F, 'p')) * Math.pow(0.92, glass(F, 'r'));
    if (p && !q.fresh) m.chain = Math.max(0, m.chain + (p.agg - 1) * 0.15); if (q.deed === 'letup') m.lie *= 0.5; if (q.deed === 'betray') m.change = Math.min(0.8, m.change + 0.2); if (q.lies) m.lie = Math.min(0.85, m.lie + 0.2); if (q.change) m.change = Math.min(0.8, m.change + 0.2);
    F.watch = { m: m, level: q.level, night: q.fresh ? 1 : 2, eye: keep(q.eye, p), wait: keep(q.wait, p), n: q.fresh ? 0 : 2, last: '', turned: 0, chain: false, quick: [1, 0.92, 0.84][(p ? p.com : 0) + 1], rate: [0.14, 0.22, 0.32][p ? p.ada : 1], marks: [] };
    if (X.BENDS[F.room] && X.BENDS[F.room].tune) X.BENDS[F.room].tune(m, F); return F;
  };
  function keep(v, p) { return v === undefined ? 0.35 : 0.35 + (v - 0.35) * (p ? p.mem / 2 : 1); }      // what he still knows of it at the next door (MEMORY)
  function glass(F, s) { return F[s].has.filter(function (t) { return t === 'coin'; }).length; }
  N.seal = function (F, g) {
    var b = seal0(F, g), q = F.watch, z; if (!q) return b;
    q.draw = function () { return rnd(g); }; q.r = half(F) ? 0 : 99; b.w = W.begin(q, b.k); delete q.draw; delete q.now; delete q.r; z = X.BENDS[F.room]; if (z && z.sealed) z.sealed(F, b.w, function () { return rnd(g); }); return b;
  };
  function half(F) { return F.room === 'nave' ? F.r.steps * 2 <= F.r.max : F.r.hp * 2 <= F.r.max; }

  // What a hit does here. plain: what things add to it. Called by night.rule.js
  X.weight = function (F, side, k, plain) {
    var d = R.NightRooms.of(F), w = N.W[Math.min(F.t, 5)] + plain; if (F.graze && side === 'r') return 1;
    w = d && d.weight ? d.weight(F, side, w, k) : (side === 'p' ? X.HITS : X.HISHITS) + plain; if (side === 'p' && F.when === 'hips' && w > 0) w += X.DEEP; if (F.mind && w > 0) w += R.Profile.hit(F, side, w, k); return w;
  };
  X.deep = function (F, side) { return side === 'p' && F.when === 'hips'; };

  // k: 'S' | 'G' | 'F' | null. Returns what N.resolve returns, and besides: k, when, t, b, real, show, fooled, graze; won null: turned aside
  X.answer = function (F, k, t, g) {
    var q = F.watch, b = F.now.w, w = W.when(b, t), right = !!k && w !== 'first' && k === W.ANSWER[b.real], res, a = k && k !== W.ANSWER[b.real] ? k : b.real, graze = false;
    if (right && w === 'blow' && ++q.turned > 1) { graze = true; if (/^(nave|oath)$/.test(F.room)) { right = false; q.turned = 0; } }
    if (right && w === 'blow') res = X.aside(F, k, graze ? 1 : 0);
    else if (right) { q.turned = 0; F.when = w; res = N.resolve(F, k, false, g); delete F.when; }
    else { if (graze) F.graze = true; else q.turned = 0; F.when = w; res = N.resolve(F, a, false, g); delete F.graze; delete F.when; }
    res.k = k; res.when = w; res.t = t; res.b = b; res.real = b.real; res.show = b.show; res.graze = graze ? 1 : 0; res.fooled = res.won === 'r' && !graze ? W.fooled(b, k, t) : '';
    W.learn(q, k, t, b, q.rate); q.marks.push(W.mark(k, t, b, right)); if (q.marks.length > 60) q.marks.shift(); q.chain = !!q.m.chain && !(res.won === 'p') && !res.fooled && rnd(g) < q.m.chain; return res;
  };
  // Nobody lands. The turn is over all the same, and the room hears of it (after, with res.won null)
  X.aside = function (F, k, cost) { var d = R.NightRooms.of(F), res = { turn: ++F.turn, p: k, r: F.now.k, won: null, dmg: cost, push: 0, w: 0, ev: ['aside'], over: null, last: false }; if (cost && (F.p.hp = Math.max(0, F.p.hp - cost)) <= 0) F.over = { winner: 'r', by: 'hp' }; F.t++; F.fresh = false; F.now = null; N.round(F, res); if (d && d.after) d.after(F, res); if (F.over) { F.over.turn = F.turn; res.over = F.over; res.last = true; } return res; };

  // When to answer, for one who knows the room: the moments at which landing k is wanted ('hips' deep, 'foot'), none: turn it aside. For bots, nothing on the screen
  X.wants = {
    scales: function (F, k) { var c = R.NightRooms.defs.scales, l = c.FULL - F.pan.p - c.HEAVY[k]; return l >= 0 ? ['hips', 'foot'] : []; },
    oath: function (F) { return F.count.p < F.oath.p ? ['hips', 'foot'] : []; }, quarry: function (F, k) { return k === 'G' || F.heap < 5 ? ['hips', 'foot'] : []; }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
