// SHOW ME MY RIVAL 2.0 - prototype "Watch him": his body is the only clue. Pure rule and pure time: no drawing, no clock of its own.
//   One blow is a stretch of time that is the same every time it is asked for: R.Watch.at(b, t) -> { hip: {S,G,F}, sword: {S,G,F} }, how far each has gone into each blow, 0..1.
//     HIPS   first his weight goes: back for a STRIKE, down for a GUARD, forward for a FEINT. His hips can change their mind only before his foot lands
//     FOOT   his foot lands (b.plant). From here the hips are the truth, whatever the sword says
//     SWORD  it rises last, and it can show another blow than the hips (b.show) and turn round before it falls (b.turn)
//     BLOW   it falls (b.swing) and lands (b.hit)
//   You answer once, at any moment. Before the foot lands it cuts 5, before the sword falls 3, after that you only turn it aside, and the second time in a row it costs you 1. Before he has begun at all, you have moved first and he cuts you.
//   He watches how you watch (F.eye: 0 you wait for the sword .. 1 you go with his hips): the more you trust his sword the more it lies, the more you trust his hips the more often they change.
//   And the more you wait for his foot (F.wait), the oftener he falls with it (b.rush): sword and foot come together and there is no time left after them. So no one moment is always the right one to answer.
(function (R) {
  'use strict';
  var KS = ['S', 'G', 'F'], ANSWER = { S: 'G', G: 'F', F: 'S' };                      // ANSWER[k]: what beats k
  var C = { hp: 12, hpR: 30, cut: { hips: 5, foot: 3, blow: 0 }, lose: 3, first: 2, clash: 1, graze: 1 };
  // seconds at pace 1
  var T = { hip: 0.44, plant: 0.5, sword: 0.42, up: 0.3, swing: 0.92, fall: 0.28, turn: 0.9, turned: 0.22, late: 1.2, change: 0.42, rush: 0.6, rushSword: 0.24 };
  // the nights. pace: how much longer than T everything takes; amp: how far his hips go; lie: his sword shows another blow; change: his hips do; chain: the next blow comes at once; hold: he waits with the sword up; stir: how much he moves when he means nothing
  var NIGHTS = [
    { pace: 1.7, amp: 1.2, lie: 0.3, change: 0, chain: 0, hold: 0, rush: 0, stir: 0.1 },
    { pace: 1.45, amp: 1.1, lie: 0.5, change: 0, chain: 0.25, hold: 0.2, rush: 0.2, stir: 0.18 },
    { pace: 1.3, amp: 1.05, lie: 0.5, change: 0.25, chain: 0.3, hold: 0.3, rush: 0.35, stir: 0.24 },
    { pace: 1.18, amp: 1, lie: 0.55, change: 0.35, chain: 0.4, hold: 0.35, rush: 0.4, stir: 0.3 },
    { pace: 1.08, amp: 0.9, lie: 0.6, change: 0.4, chain: 0.45, hold: 0.4, rush: 0.45, stir: 0.32 },
    { pace: 1, amp: 0.8, lie: 0.6, change: 0.45, chain: 0.5, hold: 0.45, rush: 0.5, stir: 0.34 }];
  function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function other(r, no) { var l = KS.filter(function (k) { return no.indexOf(k) < 0; }); return l[Math.floor(r() * l.length)]; }
  function ease(u) { return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); }
  function night(n) { var q = NIGHTS[Math.min(n, NIGHTS.length) - 1], r = {}, k; for (k in q) r[k] = q[k]; if (n > NIGHTS.length) r.pace = Math.max(0.8, 1 - 0.03 * (n - NIGHTS.length)); return r; }
  function start(n, draw, slow) { var m = night(n); if (slow) m.pace *= slow; return { m: m, night: n, p: C.hp, r: C.hpR, eye: 0.35, wait: 0.35, n: 0, lies: 0, last: '', turned: 0, now: null, over: null, chain: false, draw: draw || Math.random, marks: [] }; }
  // A blow with its times. o: { real, show, change } or left to him
  function blow(m, d, o) {
    var s = m.pace, b = { real: o.real, show: o.show && o.show !== o.real ? o.show : null, change: o.change && o.change !== o.real ? o.change : null, amp: m.amp, s: s }, z = b.change ? T.change : 0;
    if (o.rush) { b.show = null; b.rush = true; } b.start = z * s; b.plant = (z + T.plant) * s; b.sword = (z + (b.rush ? T.rushSword : T.sword)) * s; b.turn = b.show ? (z + T.turn) * s : 0; b.hold = b.rush ? 0 : (o.hold || 0) * s; b.swing = (z + (b.rush ? T.rush : b.show ? T.late : T.swing)) * s + b.hold; b.hit = b.swing + T.fall * s; return b;
  }
  // given: the blow it has to be (the rooms of the night choose it by their own goal); else he draws one
  function begin(F, given) {
    var d = F.draw, m = F.m, hurt = F.r <= C.hpR / 2, quick = F.quick || 0.92, e = F.eye, real = given || other(d, d() < 0.55 ? [F.last] : []), lie, ch, ru, b;
    F.n++; lie = F.n > 2 && d() < Math.min(0.85, m.lie * (1.35 - 0.7 * e) * (hurt ? 1.2 : 1)); ch = F.n > 2 && d() < m.change * (0.4 + 1.3 * e); ru = F.n > 2 && d() < m.rush * (0.25 + 1.3 * F.wait); if (F.night === 1 && F.n === 3) lie = true;
    b = blow(m, d, { real: real, show: lie ? other(d, [real]) : null, change: ch ? other(d, [real]) : null, rush: ru, hold: d() < m.hold ? 0.15 + 0.25 * d() : 0 });
    if (hurt) ['start', 'plant', 'sword', 'turn', 'swing', 'hit', 'hold', 's'].forEach(function (k) { b[k] *= quick; });
    b.rest = F.chain ? 0.12 : 0.55 + 1.35 * d(); F.last = real; return (F.now = b);
  }
  // how far his hips and his sword are in what, t seconds after he began (t < 0: he has not)
  function at(b, t) {
    var h = { S: 0, G: 0, F: 0 }, w = { S: 0, G: 0, F: 0 }, u = ease((t - b.start) / (T.hip * b.s)), v;
    if (b.change) h[b.change] = 0.8 * ease(t / (0.36 * b.s)) * (1 - u); h[b.real] = u;
    u = ease((t - b.sword) / (T.up * b.s)); if (b.show) { v = ease((t - b.turn) / (T.turned * b.s)); w[b.show] = u * (1 - v); w[b.real] = v; } else w[b.real] = u;
    return { hip: h, sword: w };
  }
  function when(b, t) { return t < 0 ? 'first' : t < b.plant ? 'hips' : t < b.swing ? 'foot' : 'blow'; }
  // what he takes from the moment you answered at; rate: how fast he learns
  function learn(F, k, t, b, rate) { var w = when(b, t); if (!k || w === 'first') return; F.eye += rate * ((w === 'hips' ? 1 : w === 'foot' ? (b.show && t < b.turn ? 0.8 : 0.4) : 0) - F.eye); F.wait += rate * ((w === 'foot' ? 1 : 0) - F.wait); }
  // the same moment for the page: u 0..1 along his hips, his sword, the blow
  function mark(k, t, b, ok) { var w = when(b, t); return { u: !k ? 1 : w === 'first' ? 0 : w === 'hips' ? 0.02 + 0.31 * t / b.plant : w === 'foot' ? 0.33 + 0.34 * (t - b.plant) / (b.swing - b.plant) : Math.min(1, 0.67 + 0.33 * (t - b.swing) / (b.hit - b.swing)), ok: ok, lie: !!(b.show || b.change || b.rush) }; }
  // what a wrong answer fell for: 'sword' | 'hips' | 'rush' | ''
  function fooled(b, k, t) { return !k || t < 0 ? '' : b.show && k === ANSWER[b.show] && t > b.sword ? 'sword' : b.change && k === ANSWER[b.change] && t < b.plant + 0.1 ? 'hips' : b.rush ? 'rush' : ''; }
  // k: 'S' | 'G' | 'F' | null (no answer), t: seconds after he began
  function answer(F, k, t) {
    var b = F.now, w = when(b, t), res = { k: k, when: w, t: t, b: b, real: b.real, show: b.show, won: null, dmg: 0, fooled: '' }, d = F.draw;
    if (k && w === 'first') { res.won = 'r'; res.dmg = C.first; F.p -= C.first; }
    else if (k && k === ANSWER[b.real]) { res.won = 'p'; res.dmg = C.cut[w]; F.r -= res.dmg; if (w !== 'blow') F.turned = 0; else if (++F.turned > 1) { res.graze = C.graze; F.p -= C.graze; } }
    else if (k && k === b.real) { res.dmg = C.clash; F.p -= C.clash; }
    else { res.won = 'r'; res.dmg = C.lose; F.p -= C.lose; }
    if (res.won !== 'p') res.fooled = fooled(b, k, t);
    learn(F, k, t, b, 0.22); F.marks.push(mark(k, t, b, res.won === 'p'));
    F.chain = !!(F.m.chain && !(res.won === 'p' && w !== 'blow') && d() < F.m.chain); if (F.r <= 0) F.over = 'p'; else if (F.p <= 0) F.over = 'r'; F.now = null; return res;
  }
  R.Watch = { C: C, T: T, KS: KS, ANSWER: ANSWER, NIGHTS: NIGHTS, rnd: rnd, ease: ease, night: night, start: start, blow: blow, begin: begin, at: at, when: when, learn: learn, mark: mark, fooled: fooled, answer: answer };
})(globalThis.RIVAL = globalThis.RIVAL || {});
