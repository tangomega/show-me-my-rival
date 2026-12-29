// SHOW ME MY RIVAL 2.0 - the Duel read from his body: the rule, with no drawing and no clock of its own. Plan: v2/DUEL_WATCH.md. One blow and its times: src/watch/watch.rule.js
//   He never lies: his sword never shows another blow than his hips, and his hips never change their mind. He is only fast. And he watches YOU: what you answer with, and when.
//   F = X.start(hour, o)      X.pass(F, d) -> what comes next: { kind, n, i }     kind   'his' one stroke of his    'back' the same, but at once after yours: a blow for a blow (sunrise)   'yours' he stands and you strike    'song' n strokes on the beat    'either' whoever begins
//   X.blow(F, d) -> b (W.blow, with b.rest)     X.stance(F, d) -> q, how he stands while he waits for you     X.at(q, t) -> { hip, sword }, X.stands(q, t) -> 'S' | 'G' | 'F' | null
//   X.answer(F, b, k, t) and X.throw(F, q, k, t) -> res { type, k, real, when, won: 'p' | 'r' | null, dmg, habit: he had expected it, unread: you did what he did not expect, left: strokes still to come, ev: ['drop p', 'drop r', 'hand', 'over'] }
//   X.mercy(F, cut) -> what you do while he stands without his sword: false you wait, true you cut him. He keeps to you what you keep to him.
//   X.read(F) -> { k: the blow he expects of you or null, w: 'hips' | 'foot' | null }
(function (R) {
  'use strict';
  var W = R.Watch, M = Math, ANSWER = W.ANSWER, X = R.DuelWatch = { on: false };
  // hp: he, you. rest: how long he may stand still before a stroke. dwell: how long he stands one way while you may strike. plan: the passes, the last two again and again
  var HOURS = X.HOURS = [
    { id: 'night', r: 30, p: 11, pace: 0.96, amp: 1, rest: [0.9, 2.8], dwell: 1.0, plan: ['his', 'his', 'his', 'yours', 'his', 'his', 'yours'], back: 2 },
    { id: 'sunrise', r: 34, p: 11, pace: 0.8, amp: 0.95, rest: [0.5, 2.2], dwell: 0.88, plan: ['yours', 'back'], back: 2 },
    { id: 'noon', r: 32, p: 14, pace: 0.94, amp: 0.95, rest: [0.6, 1.6], dwell: 0.8, plan: ['song', 'yours', 'song', 'his'], back: 4, song: [3, 4, 5, 6, 7], quick: 0.035 },
    { id: 'light', r: 5, p: 5, pace: 0.62, amp: 0.85, rest: [1.6, 5.2], dwell: 0.62, plan: ['either'], back: 1, even: true }];
  var C = X.C = { cut: { hips: 5, foot: 3, blow: 0 }, lose: 4, habit: 1, unread: 1, yours: 4, move: 0.3, free: 7, hisFree: 4, back: 2, risen: 4, clash: 2, handover: 0.42, grace: 0.2, songs: 3, blind: 0.34, graze: 1, trap: 0.4, trapPace: 0.92 };
  function beats(k) { return ANSWER[k]; }                                      // what beats k
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  X.clone = clone;
  X.start = function (i, o) {
    var h = HOURS[i]; o = o || {};
    return { i: i, r: M.max(1, h.r - (h.even ? M.min(1, o.less || 0) : 4 * (o.less || 0))), rMax: h.r, p: M.max(h.even ? 3 : 8, h.p - (h.even ? M.min(1, o.more || 0) : o.more || 0)), pMax: h.p, n: 0, songs: 0, did: (o.did || []).slice(-8), last: '', run: 0, turned: 0, aside: 0, bad: 0, dropP: 0, dropR: 0, hands: 0, honor: o.honor || 0, open: false, pass: null, over: null, strokes: 0, best: 0 };
  };
  // ------------------------------------------------------------------ what he has seen of you
  X.read = function (F) {
    var a = { S: 0, G: 0, F: 0 }, w = { hips: 0, foot: 0, blow: 0 }, all = 0, allW = 0, i, q, z, best = null, bw = null; if (F.did.length < 3) return { k: null, w: null };
    for (i = 0; i < F.did.length; i++) { z = i + 2; q = F.did[i]; a[q[0]] += z; all += z; if (q[1] !== 'throw') { w[q[1]] += z; allW += z; } }
    ['S', 'G', 'F'].forEach(function (k) { if (a[k] / all > 0.44 && (!best || a[k] > a[best])) best = k; }); ['hips', 'foot'].forEach(function (k) { if (allW && w[k] / allW > 0.66) bw = k; }); return { k: best, w: bw };
  };
  function note(F, k, w) { F.did.push([k, w]); if (F.did.length > 8) F.did.shift(); }
  // ------------------------------------------------------------------ what comes next
  X.pass = function (F, d) {
    var h = HOURS[F.i], l = h.plan, j = F.n < l.length ? F.n : l.length - h.back + (F.n - l.length) % h.back, k = l[j]; F.n++; F.read = X.read(F);
    F.pass = { kind: k, n: k === 'song' ? h.song[M.min(F.songs++, h.song.length - 1)] : 1, i: 0, early: 0 }; return F.pass;
  };
  function kind(F, d) {
    var e = F.read && F.read.k, l = ['S', 'G', 'F'], q; if (e && d() < C.trap) q = beats(e); else { if (F.run > 0) l = l.filter(function (k) { return k !== F.last; }); q = l[M.floor(d() * l.length)]; }      // never one blow three times running. The one your habit loses to comes hardly oftener than any other: the card must never tell you what to press. When it comes, it is quicker and hurts more
    if (q === F.last && F.run > 0) { l = ['S', 'G', 'F'].filter(function (k) { return k !== F.last; }); q = l[M.floor(d() * 2)]; } F.run = q === F.last ? F.run + 1 : 0; F.last = q; return q;
  }
  X.blow = function (F, d) {
    var h = HOURS[F.i], P = F.pass, song = P.kind === 'song', w = F.read && F.read.w, pace = h.pace * (song ? 1 - h.quick * P.i : 1), k = kind(F, d), trap = !!(F.read && F.read.k && k === beats(F.read.k)), b;
    b = W.blow({ pace: pace * (trap && !song ? C.trapPace : 1), amp: h.amp }, d, { real: k, rush: !song && w === 'foot' && d() < 0.6 });      // you wait for his foot: foot and sword come together
    b.n = P.n; b.i = P.i; b.again = !!P.again; b.rest = P.i || P.again ? 0 : P.kind === 'back' ? 0.25 + 0.5 * d() : h.rest[0] + (h.rest[1] - h.rest[0]) * M.pow(d(), 1.4); b.trap = trap; return b;
  };
  // What you see when you press is what you fight: nothing he does after that counts.
  // How he stands while you may strike: one way after the other, never the same twice, and what your habit would beat he leaves the soonest
  X.stance = function (F, d, sec) {
    var h = HOURS[F.i], e = F.read && F.read.k, weak = e && beats(beats(e)), l = [], t = 0.35, last = null, k, z, all = sec || 6.5, i = 0;
    while (t < all) { z = ['S', 'G', 'F'].filter(function (q) { return q !== last; }); k = z[M.floor(d() * z.length)]; z = h.dwell * (0.8 + 0.55 * d()) * (k === weak ? 0.8 : 1) * M.max(0.8, 1 - 0.03 * i++); l.push({ k: k, t: t, d: z }); t += C.move + z; last = k; }
    return { l: l, end: t, amp: h.amp };
  };
  X.at = function (q, t) {
    var h = { S: 0, G: 0, F: 0 }, w = { S: 0, G: 0, F: 0 }, i, s, u, v; if (!q) return { hip: h, sword: w };
    for (i = 0; i < q.l.length; i++) { s = q.l[i]; if (t < s.t) break; u = W.ease((t - s.t) / C.move); v = W.ease((t - s.t - 0.08) / C.move); if (i) { h[q.l[i - 1].k] = 1 - u; w[q.l[i - 1].k] = 0.6 * (1 - v); } h[s.k] = u; w[s.k] = 0.6 * v; if (i > 1) h[q.l[i - 2].k] = h[q.l[i - 2].k] || 0; }
    for (i = 0; i < 3; i++) { s = W.KS[i]; if (!q.l.some(function (z, j) { return z.k === s && t >= z.t && (j === q.l.length - 1 || t < q.l[j + 1].t + C.move + 0.1); })) h[s] = w[s] = 0; }
    u = t > q.end ? 1 - W.ease((t - q.end) / 0.2) : 1; if (u < 1) W.KS.forEach(function (k) { h[k] *= u; w[k] *= u; }); return { hip: h, sword: w };
  };
  X.stands = function (q, t) { var i, r = null; for (i = 0; i < q.l.length; i++) if (t >= q.l[i].t + C.move * 0.5) r = q.l[i].k; return r; };
  X.since = function (q, t) { var i, r = 0; for (i = 0; i < q.l.length; i++) if (t >= q.l[i].t) r = q.l[i].t; return t - r; };      // how long ago he began to stand as he stands
  // ------------------------------------------------------------------ what comes of it
  function harm(F, res, n) { res.dmg = HOURS[F.i].even ? M.min(1, n) : n; F.p = M.max(0, F.p - res.dmg); }
  function cut(F, res, n) { res.dmg = HOURS[F.i].even ? M.min(1, n) : n; F.r = M.max(0, F.r - res.dmg); }
  // Two blows of one kind: nobody wins it, both are hurt alike, and nobody dies of it. But who pressed before he could see anything pays alone
  function clash(F, res) { res.clash = true; F.turned = 0; if (res.blind) return harm(F, res, C.clash); harm(F, res, M.min(C.clash, F.p - 1)); F.r = M.max(1, F.r - (HOURS[F.i].even ? 1 : C.clash)); }
  function after(F, res) {
    var even = HOURS[F.i].even, deep = res.won === 'p' && (res.when === 'hips' || res.type === 'throw');
    F.turned = deep ? F.turned + 1 : res.won === 'r' ? 0 : F.turned; F.bad = res.won === 'r' ? F.bad + 1 : res.won === 'p' ? 0 : F.bad; F.best = M.max(F.best, F.turned);
    if (F.p <= 0) { if (!F.hands && F.honor >= 0 && !even) { F.hands = 1; F.p = C.risen; F.bad = 0; res.ev.push('hand'); } else { F.over = { winner: 'r' }; res.ev.push('over'); } }
    else if (F.r <= 0) { F.over = { winner: 'p' }; res.ev.push('over'); }
    else if (F.bad >= 2 && !F.dropP && !even) { F.dropP = 1; F.bad = 0; res.ev.push('drop p'); if (F.honor < 0) { F.p = M.max(1, F.p - C.hisFree); res.free = true; } else F.p = M.min(F.pMax, F.p + C.back); }
    else if (F.turned >= 2 && !F.dropR && !even && F.i !== 2 && !res.left) { F.dropR = 1; F.turned = 0; F.open = true; res.ev.push('drop r'); }
    return res;
  }
  X.answer = function (F, b, k, t) {
    var P = F.pass, song = P.kind === 'song', w = !k ? 'none' : W.when(b, t), res = { type: 'answer', k: k, real: b.real, when: w, t: t, b: b, won: null, dmg: 0, habit: false, unread: false, left: 0, ev: [], n: P.n, i: P.i }, e = F.read || {}, late, blind = k && t < C.blind;
    F.strokes++; if (k) note(F, k, w);
    if (k && k === beats(b.real)) {
      res.won = 'p'; res.unread = !!(e.k && k !== e.k && b.trap); if (blind) { res.blind = true; w = res.when = 'blow'; } if (w === 'hips') P.early++; else if (w === 'blow') P.late = (P.late || 0) + 1;                  // sooner than anybody can see: you guessed. It only turns him aside
      if (song && P.i < P.n - 1) { P.i++; res.left = P.n - P.i; return res; }
      if (song) { res.song = true; res.clean = P.early === P.n; cut(F, res, M.max(1, C.songs + P.n - 1 + (res.clean ? 2 : 0) - (P.late || 0) * 2)); if (P.early >= P.n - 1) res.when = 'hips'; }
      else { late = w === 'blow'; if (!late) F.aside = 0; if (!late) cut(F, res, C.cut[w] + (res.unread ? C.unread : 0)); else { res.aside = true; res.won = 'x'; if (++F.aside > 1 && !HOURS[F.i].even) { res.graze = C.graze; F.p -= C.graze; } } }
      if ((P.kind === 'his' || P.kind === 'back') && w === 'hips' && e.w === 'hips' && !P.again) { P.again = true; res.left = 1; }                       // you always go with his hips: a second stroke follows at once
      return after(F, res);
    }
    if (k && k === b.real) { if (blind) res.blind = true; clash(F, res); if (song) res.broke = true; return after(F, res); }
    res.won = 'r'; res.habit = !!(k && k === e.k && b.trap); harm(F, res, C.lose + (res.habit ? C.habit : 0)); return after(F, res);
  };
  X.throw = function (F, q, k, t) {
    var real = X.stands(q, t) || 'G', e = F.read || {}, res = { type: 'throw', k: k, real: real, when: 'throw', t: t, q: q, won: null, dmg: 0, habit: false, unread: false, left: 0, ev: [] }; note(F, k, 'throw'); F.strokes++; if (X.since(q, t) < C.blind) res.blind = true;
    if (k === beats(real) && res.blind) { res.won = 'x'; res.aside = true; } else if (k === beats(real)) { res.won = 'p'; res.unread = !!(e.k && k !== e.k); cut(F, res, C.yours + (res.unread ? C.unread : 0)); } else if (k === real) clash(F, res); else { res.won = 'r'; res.habit = k === e.k; harm(F, res, C.lose); } return after(F, res);
  };
  X.mercy = function (F, yes) { F.open = false; if (yes) { F.honor = -1; F.r = M.max(1, F.r - C.free); } else F.honor = M.min(3, M.max(0, F.honor) + (F.honor < 0 ? 0 : 1)); return F; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
