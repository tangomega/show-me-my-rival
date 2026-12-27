// SHOW ME MY RIVAL 2.0 - R.NightRead: he can be read. On top of the six blows that both of you count (night.rule.js), his body tells. Pure, plain-JSON state, no clock.
// A fight begun with o.mind (R.NightRead.mind(seed)) has F.read, and then, each turn, you either
//   THROW ('knew')   before he has moved, from what he still holds and what he usually does. It lands in full. If it lands, he is thrown back (near 0)
//   WATCH            he begins, and his body shows the blow. What you throw then ('saw') is a scratch: 1 health or 1 step, and nothing the room counts. In the last moment ('late') you only turn the blade aside, both blows are spent. Either way he comes a step closer
//                    near 0..3: at 3 he is TOO CLOSE to be watched. A deep blow of yours throws him back all the way, a hit of his one step
//   HE LIES          his body shows one blow, another falls: the one that beats the plain answer. So the blow he shows is the answer to a lie. Whenever he lies his body does one small thing (the sign), all night the same one. It does others too, that mean nothing.
//                    And he can show a blow he has no longer got: whoever counts knows that for a lie without any sign
//   HE NOTICES       a habit (F.habits) that has cost him twice: he drops it and does something else in that place from now on (ev 'notice')
// THE MIND goes with him from room to room: { seed, sign, crooked 0..2 (how often he lies), known: { sign: you know it }, fooled: how often he fooled you, deed: what you did to him last }.
//   broken: he lies in another way now, a new sign. let up: he does not lie before he is hurt. betrayed: he lies far more often.
(function (R) {
  'use strict';
  var Q = R.Read, N = R.Night, KS = N.KS, ANS = N.ANS, A = R.NightRead = { NEAR: 3, DECOY: 0.35, LIE: [0.25, 0.35, 0.45], BETRAYED: 0.3, WARY: 0.25, NOTICE: 2 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function pick(g, l) { return l[Math.floor(rnd(g) * l.length)]; }
  A.mind = function (seed) { var m = Q.man(seed); return { seed: seed, sign: m.sign, crooked: m.crooked, known: { sign: false }, fooled: 0, deed: null }; };
  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  // o.mind; o.wary: he lies more in here; o.quick: his blade falls faster (the scene's business)
  N.start = function (o) { var F = start0(o); if (o.mind) F.read = { m: o.mind, near: 0, hurt: false, wary: !!o.wary, quick: o.quick || (o.mind.deed === 'letup' ? 0.85 : 1), shallow: false }; return F; };
  A.lies = function (F) { var q = F.read, m = q.m; return m.deed === 'letup' && !q.hurt && !q.wary ? 0 : A.LIE[m.crooked] + (m.deed === 'betray' ? A.BETRAYED : 0) + (q.wary ? A.WARY : 0); };
  A.canWatch = function (F) { return !!F.read && F.read.near < A.NEAR && !(F.now && F.now.bet); };
  N.seal = function (F, g) {
    var b = seal0(F, g), q = F.read; if (!q) return b;
    b.lie = rnd(g) < A.lies(F); b.show = b.lie ? ANS[b.k] : b.k; b.marks = b.lie ? [q.m.sign] : []; if (rnd(g) < A.DECOY) b.marks.push(pick(g, Q.SIGNS.filter(function (x) { return x !== q.m.sign; }))); return b;
  };
  // when: 'knew' | 'saw' | 'late'. a null: you stood and took it. What it adds to the result: when, show, lie, marks, none, empty (he showed a blow he no longer held); ev gets 'aside', 'scratch', 'fooled', 'notice', 'hurt'
  A.answer = function (F, a, when, bet, g) {
    var b = F.now, q = F.read, m = q.m, h = b.habit, res, none = !a, i, l; b.empty = !(F.r.hand[b.show] > 0);
    if (none) a = F.p.hand[N.BEATS[b.k]] > 0 ? N.BEATS[b.k] : F.p.hand[b.k] > 0 ? b.k : N.kinds(F.p.hand)[0];
    if (when === 'late' && !none && N.BEATS[a] === b.k) {
      res = { turn: ++F.turn, p: a, r: b.k, won: null, dmg: 0, push: 0, ev: ['aside'], over: null, last: false, w: 0 }; F.p.hand[a]--; F.r.hand[b.k]--; F.t++; F.now = null; F.last = { p: a, r: b.k, won: null }; F.fresh = false; N.refill(F, res);
    } else {
      q.shallow = when !== 'knew'; res = resolve0(F, a, !!bet); q.shallow = false; if (when !== 'knew' && res.won === 'p') res.ev.push('scratch'); if (res.won === 'r' && b.lie && when !== 'knew') { res.ev.push('fooled'); m.fooled++; m.known.sign = true; }
      if (when === 'knew' && res.won === 'p' && h && b.k === h[1]) for (i = 0; i < F.habits.length; i++) if (F.habits[i][0] === h[0] && F.paid[h[0] + h[1]] >= A.NOTICE) { l = KS.filter(function (k) { return k !== h[1]; }); F.habits[i][1] = pick(g, l); delete F.seen[h[0] + h[1]]; F.shy = null; F.paid[h[0] + h[1]] = 0; res.ev.push('notice'); res.dropped = [h[0], h[1]]; }
      if (!F.over && !q.hurt && (F.room === 'nave' ? F.r.steps <= 2 : F.r.hp * 2 <= F.r.max)) { q.hurt = true; res.ev.push('hurt'); }
    }
    q.near = when !== 'knew' ? Math.min(A.NEAR, q.near + 1) : res.won === 'p' ? 0 : Math.max(0, q.near - 1);
    res.when = when; res.none = none; res.show = b.show; res.lie = b.lie; res.marks = b.marks; res.empty = b.empty; return res;
  };
  A.after = function (m, deed, g) { m.deed = deed; if (deed === 'break') { m.sign = pick(g, Q.SIGNS.filter(function (s) { return s !== m.sign; })); m.known.sign = false; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
