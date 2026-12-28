// SHOW ME MY RIVAL 2.0 - R.HuntWatch: the Hunt read from his body. Pure rule, plain-JSON state, no drawing, no clock. The blow itself, its times and what beats what are R.Watch's (src/watch/watch.rule.js).
// He never lies: hips, foot and sword always say the same. What he does instead is not stop.
//   A RUSH is a row of blows that run into each other without a pause. Turn every one of them, and he has reached too far: a sword comes out of his back. One you miss hits you and ends the rush.
//   THE ROAD behind you. Every blow drives you back, further the later you answered: 0 steps while he still leans, 1 once his foot has landed (never the last one), 3 when the blade is falling already or hits you.
//   No road left: he has you. That is a beating, in place of the hit; then you have the whole road again. A sword that comes out gives you the whole road, too.
//   With every sword that is gone he is quicker, and his rushes are longer.
//   A hunter hardly guards: never first in a rush, about one blow in eight after that. And a rush has a rhythm of its own (WAVES): it hurries, or holds one blow back and then falls all the harder.
// The last stage (turn): no health, no swords to pull. One rush without an end; the road lies between you, and you begin ahead: it is you who hunts now. A blow you turn drives HIM back, 2 steps while he leans, 1 after that; one you miss drives you back 8.
//   Whoever has no road left is done: from the first blow three misses in a row are the end, and six to eleven good ones in a row have won. He gets quicker with every blow, down to 0.62: quicker than that nobody can read him.
(function (R) {
  'use strict';
  var W = R.Watch, X = R.HuntWatch = { on: false }, BACK = X.BACK = { hips: 0, foot: 1, blow: 3, hit: 3 };
  // pace: how much longer than R.Watch.T everything takes; per: how much less with every sword that is gone; rush: blows in a row at first; more: added per sword; hurt, caught: what a hit and a beating cost; breath: seconds between two rushes, amp: how far he leans
  // turn alone: road: all of it, from: where you begin, miss: what a miss costs, quick: his pace is multiplied by this with every blow, floor: where that ends. The numbers are tuned with tools/watch/hunt_bots.js
  X.STAGES = [
    { id: 'road', swords: 3, hp: 8, road: 7, rush: 3, more: 1, pace: 1.14, per: 0.09, hurt: 2, caught: 4, breath: [0.9, 1.7], amp: 1.15 },
    { id: 'city', swords: 3, hp: 10, road: 7, rush: 4, more: 1, pace: 1.13, per: 0.08, hurt: 3, caught: 4, breath: [0.6, 1.4], amp: 1.1 },
    { id: 'hands', swords: 3, hp: 10, road: 7, rush: 4, more: 1, pace: 1.1, per: 0.075, hurt: 3, caught: 5, breath: [0.5, 1.1], amp: 1.1 },
    { id: 'dark', swords: 3, hp: 10, road: 8, rush: 4, more: 1, pace: 1.52, per: 0.05, hurt: 3, caught: 4, breath: [0.8, 2.2], amp: 1.1, dark: true },
    { id: 'turn', turn: true, road: 28, from: 17, miss: 8, hp: 0, swords: 0, pace: 1.15, floor: 0.62, quick: 0.965, breath: [0.5, 0.5], amp: 1.1 }];
  function pick(d, l) { return l[Math.floor(d() * l.length)]; }
  function kind(d, first) { var g = first ? 0 : 0.13, x = d(); return x < g ? 'G' : x < g + (1 - g) * 0.52 ? 'S' : 'F'; }
  // how long each blow of a rush takes against his pace, over and over. On the average 1, so that he is as hard as before
  var WAVES = X.WAVES = [[1.08, 0.94, 0.94], [0.94, 0.94, 1.16], [1.04, 0.92, 1.1, 0.92], [0.96, 1.18, 0.9, 0.96]];
  // o (all may be left out): hp, swords, slow
  X.start = function (i, o) { var s = X.STAGES[i], F = { v: 1, watch: true, i: i, stage: i + 1, turn: 0, rushes: 0, hp: s.hp, max: s.hp, swords: s.swords, all: s.swords, road: s.turn ? s.from : s.road, roadMax: s.road, slow: 1, last: null, now: null, over: null, marks: [], both: false }, k; for (k in o || {}) F[k] = o[k]; F.all = Math.max(F.swords, F.all); if (o && o.hp) F.max = o.hp; return F; };
  X.pace = function (F) { var s = X.STAGES[F.i]; return F.slow * (s.turn ? Math.max(s.floor, s.pace * Math.pow(s.quick, F.turn)) : s.pace - s.per * (F.all - F.swords)); };
  // A rush begins: what he will throw is settled before you see any of it. Never the same three times running
  X.rush = function (F, d) { var s = X.STAGES[F.i], n = s.turn ? 1 : s.rush + s.more * (F.all - F.swords), l = [], k; while (l.length < n) { k = kind(d, !l.length && !s.turn); if (l.length > 1 && l[l.length - 1] === k && l[l.length - 2] === k) continue; if (!l.length && k === F.last && d() < 0.5) continue; l.push(k); } F.rushes++; return (F.now = { l: l, i: 0, rest: s.breath[0] + (s.breath[1] - s.breath[0]) * d(), wave: s.turn ? [1] : pick(d, WAVES), broken: false }); };
  // the blow that comes now, with its times (R.Watch.blow). first: he stands before it, the others grow out of the one before
  X.blow = function (F, d) { var q = F.now, b = W.blow({ pace: X.pace(F) * (q.wave ? q.wave[q.i % q.wave.length] : 1), amp: X.STAGES[F.i].amp }, d, { real: q.l[q.i] }); b.rest = q.i || X.STAGES[F.i].turn && F.turn ? 0 : q.rest; b.i = q.i; b.n = q.l.length; return b; };
  // k: your blow or null, t: seconds after he began. -> { k, real, when, t, b, won, back: steps, dmg, ev: [end | sword | hit | caught | mine | his], over }
  X.answer = function (F, b, k, t) {
    var s = X.STAGES[F.i], w = W.when(b, t), ok = !!k && w !== 'first' && k === W.ANSWER[b.real], q = F.now, r = { k: k, real: b.real, when: w, t: t, b: b, won: ok ? 'p' : 'r', back: 0, dmg: 0, ev: [], over: null, left: q.l.length - q.i - 1 };
    F.turn++; F.last = b.real; F.marks.push(W.mark(k, t, b, ok));
    if (s.turn) { r.back = ok ? w === 'hips' ? -2 : -1 : s.miss; F.road = Math.max(0, Math.min(F.roadMax, F.road - r.back)); r.ev.push(ok ? 'mine' : 'his'); if (F.road <= 0) F.over = { winner: 'r', by: 'road', k: b.real }; else if (F.road >= F.roadMax) F.over = { winner: 'p', by: 'road', k: k }; F.now = null; r.over = F.over; return r; }
    r.back = ok ? BACK[w] : BACK.hit; if (ok && w === 'foot') r.back = Math.min(r.back, F.road - 1); F.road = Math.max(0, F.road - r.back);
    if (!ok) { r.dmg = F.road > 0 ? Math.min(F.hp, s.hurt) : 0; F.hp -= r.dmg; r.ev.push('hit'); F.now = null; }
    else if (!r.left) { F.swords--; F.road = F.roadMax; F.now = null; r.ev.push('sword'); if (F.swords <= 0) F.over = { winner: 'p', by: 'swords', k: k }; }
    else q.i++;
    if (F.hp <= 0) F.over = { winner: 'r', by: 'hp', k: b.real };
    else if (!F.over && F.road <= 0) { r.caught = Math.min(F.hp, s.caught); F.hp -= r.caught; F.road = F.roadMax; F.now = null; r.ev.push('caught'); if (F.hp <= 0) F.over = { winner: 'r', by: 'caught', k: b.real }; }
    r.over = F.over; return r;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
