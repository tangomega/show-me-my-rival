// SHOW ME MY RIVAL 2.0 - the Cruel read from its body: the rule alone, no picture, no clock. See v2/CRUEL_WATCH.md.
// One law holds in all seven bodies, the one you learned all night: weight that goes AWAY is a STRIKE, DOWN is a GUARD, TOWARDS is a FEINT.
// What changes is where you have to look for that weight, and what counts as away and down in a body that is put together wrong.
//   R.CruelWatch.start(i, o)          a state F at body i (0..6). o: { less: health it comes without, more: health you lack, carried: what he has carried for you }
//   R.CruelWatch.rush(F, draw)        what it does next: F.now = { list: [kinds], i, rest }      .blow(F, draw)   the next blow of it (R.Watch.blow, with i, n, rest)
//   R.CruelWatch.answer(F, b, k, t)   -> res { k, real, when, t, b, won: 'p'|'r'|null, dmg, fooled, left: blows of this flurry still to come, end: this body is spent }
//   F.fatal is set when a blow would end you. Then either R.CruelWatch.carry(F) (he takes it, twice in a fight at most; the climb gets harder for good) or R.CruelWatch.fall(F) (this body from its beginning)
(function (R) {
  'use strict';
  var W = R.Watch, X = R.CruelWatch = {}, KS = W.KS;
  // need: how many answers of 3 it takes; pace, lie, change, rush, hold, amp, stir as in R.Watch; n: how many blows come without a pause, by weight; rest: how long it does nothing, from, to; quick: how much of its pace is left at its end
  X.BODIES = [
    { id: 'him',    name: 'THE RIVAL',         need: 3, pace: 1.15, quick: 1,    amp: 1,    lie: 0.35, change: 0,    rush: 0,    hold: 0.2,  stir: 0.2,  n: [1, 1, 2],    rest: [0.5, 1.3] },
    { id: 'back',   name: 'BACK TO FRONT',     need: 5, pace: 1.6,  quick: 0.74, amp: 1,    lie: 0.25, change: 0,    rush: 0.15, hold: 0.1,  stir: 0,    n: [1, 1, 2],    rest: [0.9, 3.2] },
    { id: 'shade',  name: 'NO LEGS',           need: 5, pace: 1.4,  quick: 0.84, amp: 1,    lie: 1,    change: 0.15, rush: 0,    hold: 0.2,  stir: 0.25, n: [2, 2, 1],    rest: [0.6, 1.5] },
    { id: 'hang',   name: 'DOWN IS UP',        need: 4, pace: 1.35, quick: 0.86, amp: 1,    lie: 0.3,  change: 0.2,  rush: 0.2,  hold: 0.25, stir: 0.9,  n: [1, 2, 3],    rest: [0.5, 1.4] },
    { id: 'many',   name: 'TOO MANY',          need: 8, pace: 1.3,  quick: 0.8,  amp: 1,    lie: 0.6,  change: 0,    rush: 0,    hold: 0.1,  stir: 1,    n: [3, 4, 5],    rest: [0.7, 1.6] },
    { id: 'yours',  name: 'YOUR OWN',          need: 5, pace: 1.35, quick: 0.86, amp: 1.05, lie: 0.7,  change: 0.25, rush: 0.15, hold: 0.25, stir: 0.35, n: [1, 2, 2],    rest: [0.6, 1.6] },
    { id: 'climb',  name: 'HIM AGAIN',         need: 6, pace: 1.12, quick: 0.86, amp: 0.95, lie: 0.5,  change: 0.3,  rush: 0.3,  hold: 0.3,  stir: 0.3,  n: [1, 1, 2],    rest: [0.2, 0.6] }];
  X.C = { hp: 12, cut: { hips: 4, foot: 3, blow: 1 }, lose: 3, first: 2, clash: 1, carries: 2, carried: 6, price: 3 };
  function pick(l, d) { return l[Math.floor(d() * l.length)]; }
  X.start = function (i, o) {
    var B = X.BODIES[i], c, m; o = o || {}; c = o.carried || 0; m = Math.max(5, X.C.hp - (o.more || 0) - (i === 6 ? c * X.C.price : 0));
    return { i: i, p: m, max: m, r: B.need * 3, need: B.need, o: o, carried: c, eye: 0.35, wait: 0.35, last: '', run: 0, blows: 0, now: null, fatal: false, over: null, first: true };
  };
  X.clone = function (F) { var q = {}, k; for (k in F) q[k] = F[k]; return q; };
  X.pace = function (F) { var B = X.BODIES[F.i], u = 1 - F.r / (F.need * 3); return B.pace * (1 - (1 - B.quick) * u); };
  // three blows, and none of them three times running
  function kind(F, d) { var k; do { k = pick(KS, d); } while (k === F.last && (F.run > 1 || d() < 0.55)); F.run = k === F.last ? F.run + 1 : 1; F.last = k; return k; }
  X.rush = function (F, d) { var B = X.BODIES[F.i], n = F.first ? 1 : pick(B.n, d), l = []; while (l.length < n) l.push(kind(F, d)); F.first = false; F.now = { list: l, i: 0, rest: B.rest[0] + (B.rest[1] - B.rest[0]) * d() }; return F.now; };
  X.blow = function (F, d) {
    var B = X.BODIES[F.i], N = F.now, real = N.list[N.i], e = F.eye, cold = F.blows < 2, lie, ch, ru, b, l = KS.filter(function (k) { return k !== real; });
    lie = !cold && d() < Math.min(0.9, B.lie * (B.lie >= 1 ? 1 : 1.35 - 0.7 * e)); ch = !cold && d() < B.change * (0.4 + 1.3 * e); ru = !cold && !ch && d() < B.rush * (0.25 + 1.3 * F.wait);
    b = W.blow({ pace: X.pace(F) * (N.i ? 0.9 : 1), amp: B.amp }, d, { real: real, show: lie ? pick(l, d) : null, change: ch ? pick(l, d) : null, rush: ru, hold: d() < B.hold ? 0.15 + 0.3 * d() : 0 });
    b.i = N.i; b.n = N.list.length; b.rest = N.i ? 0 : N.rest; return b;
  };
  X.answer = function (F, b, k, t) {
    var C = X.C, w = W.when(b, t), res = { k: k, real: b.real, show: b.show, when: w, t: t, b: b, won: null, dmg: 0, fooled: '', left: 0, end: false }, N = F.now; F.blows++;
    if (k && w === 'first') { res.won = 'r'; res.dmg = C.first; }
    else if (k && k === W.ANSWER[b.real]) { res.won = 'p'; res.dmg = C.cut[w]; F.r = Math.max(0, F.r - res.dmg); }
    else if (k && k === b.real) res.dmg = C.clash;
    else { res.won = 'r'; res.dmg = C.lose; }
    if (res.won !== 'p') { F.p -= res.dmg; res.fooled = W.fooled(b, k, t); if (F.p <= 0) { F.p = 0; F.fatal = true; } }
    W.learn(F, k, t, b, 0.2); N.i++; if (F.r <= 0) { F.over = 'p'; res.end = true; } if (res.won === 'r' || res.end || N.i >= N.list.length) F.now = null; else res.left = N.list.length - N.i; return res;
  };
  X.may = function (F) { return F.fatal && F.i > 0 && F.carried < X.C.carries; };
  X.carry = function (F) { F.carried++; F.fatal = false; F.p = Math.min(F.max, X.C.carried); F.now = null; if (F.i === 6) F.max = Math.max(5, F.max - X.C.price), F.p = Math.min(F.p, F.max); return F; };
  X.fall = function (F) { return X.start(F.i, { less: F.o.less, more: F.o.more, carried: F.carried }); };
  X.next = function (F) { return X.start(F.i + 1, { less: F.o.less, more: F.o.more, carried: F.carried }); };
  X.joints = function (F) { return Math.ceil(F.r / 3); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
