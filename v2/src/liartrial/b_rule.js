// The rule of the trial, pure: R.Trial.rule. Numbers from the bot tests in /mnt/project-files/b-finales/sims/reveal/both.py
//   He is there or he is a picture. Hips, foot, sword as in watch.rule.js. Only a real foot breaks the floor.
//   Answer on his hips: 4, but a picture costs you. Wait for his foot: 2. Leave a picture alone and turn: 4. A press before he moves is a lie of yours: if he believes it he commits to what beats it, and a right answer cuts 5
(function (R) {
  'use strict';
  var W = R.Watch, Q = R.Trial.rule = {}, C = Q.C = { p: 12, r: 28, early: 4, late: 2, turn: 4, lied: 5, his: 3, caught: 3, tie: 1 };
  W.C.hp = C.p; W.C.hpR = C.r;
  Q.start = function (draw) { return { p: C.p, r: C.r, n: 0, greed: 0.4, wait: 0.4, doubt: 0, row: 0, late: 0, cloths: 0, last: '', reveal: 5 + Math.floor((draw || Math.random)() * 3), great: 0, draw: draw || Math.random, over: null, log: [] }; };
  Q.pace = function (F) { return Math.max(1.06, 1.42 - 0.03 * F.n); };
  Q.other = function (F, no) { var l = W.KS.filter(function (k) { return no.indexOf(k) < 0; }); return l[Math.floor(F.draw() * l.length)]; };
  // o: { pic, real, slow } to fix what the lesson needs
  Q.begin = function (F, o) {
    o = o || {}; var d = F.draw, pic = o.pic !== undefined ? o.pic : F.n >= 3 && !F.cloths || F.row < 2 && d() < 0.3 + 0.24 * F.greed - 0.1 * F.wait, real = o.real || Q.other(F, d() < 0.6 ? [F.last] : []), s = (o.slow || 1) * Q.pace(F);
    F.n++; F.row = pic ? F.row + 1 : 0; if (pic) F.cloths++; F.last = real; var b = W.blow({ pace: s, amp: 1.1 }, d, { real: real, rush: !pic && !o.slow && d() < 0.6 * F.wait, hold: d() < 0.3 ? 0.15 + 0.2 * d() : 0 }); b.pic = pic; b.rest = o.rest || 0.7 + 0.8 * d(); return b;
  };
  Q.quick = function (F, real, s) { var b = W.blow({ pace: s, amp: 1.15 }, F.draw, { real: real }); b.pic = false; F.last = real; return b; };
  Q.learn = function (F, when) { F.greed += 0.25 * ((when === 'early' ? 1 : 0) - F.greed); F.wait += 0.25 * ((when === 'late' ? 1 : 0) - F.wait); };
  // -> { won: 'p' | 'r' | null, dmg, when, k, real }
  Q.answer = function (F, b, k, t, sure) {
    var w = t < b.plant ? 'early' : t < b.swing ? 'late' : 'blow', r = { k: k, real: b.real, when: w, won: null, dmg: 0, pic: b.pic, b: b, t: t };
    if (b.pic) { if (k) { r.won = 'r'; r.cloth = true; r.dmg = C.his; F.p -= r.dmg; Q.learn(F, w); } else r.through = true; }
    else if (k && k === W.ANSWER[b.real]) { r.won = 'p'; if (w === 'blow') { r.aside = true; r.won = null; if (++F.late > 1) { r.dmg = C.tie; F.p -= 1; } } else { r.dmg = sure || (w === 'early' ? C.early : C.late); F.r -= r.dmg; } }
    else if (k === b.real) { r.tie = true; r.dmg = C.tie; F.p -= 1; } else { r.won = 'r'; r.dmg = C.his; F.p -= r.dmg; }
    if (!r.aside) F.late = 0; if (!b.pic && !sure && k) Q.learn(F, w); if (!r.lie && !sure) F.doubt = Math.max(0, F.doubt - 1); Q.end(F); F.log.push([F.n, b.pic ? 'cloth' : 'him', b.real, k || '-', w, r.won || '-', F.p, F.r].join(' ')); return r;
  };
  Q.end = function (F) { if (F.r <= 0) { F.r = 0; F.over = 'p'; } else if (F.p <= 0) { F.p = 0; F.over = 'r'; } };
  // your false step. true: he believes it
  Q.lie = function (F) { var ok = F.draw() < [0.75, 0.45, 0.2, 0.05][F.doubt]; F.doubt = Math.min(3, F.doubt + (ok ? 2 : 1)); if (!ok) { F.p -= C.caught; Q.end(F); } F.log.push(F.n + ' lie ' + (ok ? 'believed' : 'caught') + ' ' + F.p); return ok; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
