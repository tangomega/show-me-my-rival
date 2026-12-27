// SHOW ME MY RIVAL 2.0 - R.NightRead: he can be read. On top of the six blows that both of you count (night.rule.js), his body tells. Pure, plain-JSON state, no clock.
// A fight begun with o.mind (R.NightRead.mind(seed)) has F.read, and then, each turn, you either
//   THROW ('knew')   before he has moved, from what he still holds and what he usually does
//   WATCH ('saw')    he begins, and his body shows the blow. You answer in time, and it lands like any other. But a look has to be earned: you begin with one, and every blow you land without watching gives you one, up to LOOKS
//   HE LIES          his body shows one blow, another falls: the one that beats the plain answer. So the blow he shows is the answer to a lie. Whenever he lies there is one sign, all night the same one
//                    And he can show a blow he has no longer got: whoever counts knows that for a lie without any sign
//   HE NOTICES       a habit (F.habits) that has cost him twice: he drops it and does something else in that place from now on (ev 'notice', res.dropped)
// THE MIND goes with him from room to room: { seed, sign, crooked 0..2 (how often he lies), known: { sign: you know it }, fooled: how often he fooled you, deed: what you did to him last }.
//   broken: he lies in another way now, a new sign. let up: he does not lie before he is hurt. betrayed: he lies far more often.
(function (R) {
  'use strict';
  var N = R.Night, KS = N.KS, ANS = N.ANS, A = R.NightRead = { SIGNS: ['red', 'gap', 'eye'], FIRST: 1, LOOKS: 2, LIE: [0.3, 0.4, 0.5], BETRAYED: 0.3, WARY: 0.25, NOTICE: 2 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function pick(g, l) { return l[Math.floor(rnd(g) * l.length)]; }
  A.mind = function (seed) { var m = R.Read.man(seed); return { seed: seed, sign: A.SIGNS[seed % 3], crooked: m.crooked, known: { sign: false }, fooled: 0, deed: null }; };
  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  // o.mind; o.wary: he lies more in here; o.quick: his blade falls faster (the scene's business)
  N.start = function (o) { var F = start0(o); if (o.mind) F.read = { m: o.mind, looks: A.FIRST, hurt: false, wary: !!o.wary, quick: o.quick || 1 }; return F; };
  A.lies = function (F) { var q = F.read, m = q.m; return m.deed === 'letup' && !q.hurt ? 0 : A.LIE[m.crooked] + (m.deed === 'betray' ? A.BETRAYED : 0) + (q.wary ? A.WARY : 0); };
  A.canWatch = function (F) { return !!F.read && F.read.looks > 0 && !(F.now && F.now.bet); };
  N.seal = function (F, g) { var b = seal0(F, g); if (F.read) { b.lie = rnd(g) < A.lies(F); b.show = b.lie ? ANS[b.k] : b.k; } return b; };
  // when: 'knew' | 'saw'. a null: he was watched and nothing was thrown in time. What it adds to the result: when, show, lie, none, empty (he showed a blow he no longer held), dropped; ev gets 'fooled', 'notice', 'hurt'
  A.answer = function (F, a, when, bet, g) {
    var b = F.now, q = F.read, m = q.m, h = b.habit, res, none = !a, i, l, empty = !(F.r.hand[b.show] > 0);
    if (none) a = F.p.hand[N.BEATS[b.k]] > 0 ? N.BEATS[b.k] : F.p.hand[b.k] > 0 ? b.k : N.kinds(F.p.hand)[0]; if (when === 'saw') q.looks--;
    res = resolve0(F, a, !!bet); if (when === 'saw' && b.lie) { m.known.sign = true; if (res.won !== 'p') { res.ev.push('fooled'); m.fooled++; } }
    if (res.won === 'p' && h && b.k === h[1]) for (i = 0; i < F.habits.length; i++) if (F.habits[i][0] === h[0] && F.paid[h[0] + h[1]] >= A.NOTICE) { l = KS.filter(function (k) { return k !== h[1]; }); F.habits[i][1] = pick(g, l); delete F.seen[h[0] + h[1]]; F.shy = null; F.paid[h[0] + h[1]] = 0; res.ev.push('notice'); res.dropped = [h[0], h[1]]; }
    if (!F.over && !q.hurt && (F.room === 'nave' ? F.r.steps <= 2 : F.r.hp * 2 <= F.r.max)) { q.hurt = true; res.ev.push('hurt'); }
    if (when === 'knew' && res.won === 'p' && q.looks < A.LOOKS) { q.looks++; res.ev.push('look'); }
    res.when = when; res.none = none; res.show = b.show; res.lie = b.lie; res.empty = empty; return res;
  };
  A.after = function (m, deed, g) { m.deed = deed; if (deed === 'break') { m.sign = pick(g, A.SIGNS.filter(function (s) { return s !== m.sign; })); m.known.sign = false; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
