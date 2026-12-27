// SHOW ME MY RIVAL 2.0 - R.NightRead: he shows you a blow, and he may be lying. Pure, plain-JSON state, no clock. On top of night.rule.js.
// A fight begun with o.read (R.NightRead.mind(seed)) has F.read, and then, each turn:
//   HE SHOWS A BLOW (F.now.show) before you throw. If it is true (F.now.lie false) it is the one that falls. If it is a lie, the one falls that beats the plain answer.
//       So there is one question: do you believe him? Believe: throw what beats the blow he shows. Doubt: throw the same blow he shows, it beats the lie.
//   BOTH THROW THE SAME: he began first, so his lands (the third blow always loses). So believing a lie and doubting the truth cost the same: a hit
//   WHEN HE LIES     hangs on what has just happened: a new hand, he was hit, he landed. In one of the three he always lies, in one he never does, in one nobody knows. You see how often he lied there (mind.seen)
//   HE NOTICES       that you know: after he has been beaten there as often as his adaptation allows (R.Profile.times, else twice) that place changes (ev 'notice', res.dropped)
//   A LOOK           shows the sign his body gives (F.now.looked): one sign for a lie (m.sign), another for the truth (m.still). Which is which you have to find out; it holds until you break him.
//                    You begin a fight with FIRST, more or fewer by the spyglass (the thing 'coin'), and earn one whenever you beat a lie, up to LOOKS
//   HIS HANDS        he can show a blow that he no longer holds: whoever counts knows that for a lie
// THE MIND goes with him from room to room: { seed, sign: how his lie looks, lies: { open, hurt, hit: 1 | 0 | 0.5 }, seen: { place: [lies, times] }, paid: { place: times beaten }, deed: what you did to him last }.
//   let up: with a new hand he is true to you. broken: he lies in other places, your file on that is empty. betrayed: for one room there is no telling, anywhere
(function (R) {
  'use strict';
  var N = R.Night, ANS = N.ANS, A = R.NightRead = { SIGNS: ['red', 'gap', 'eye'], PLACES: ['open', 'hurt', 'hit'], FIRST: 2, LOOKS: 3, WARY: 0.25, NOTICE: 2 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function pick(g, l) { return l[Math.floor(rnd(g) * l.length)]; }
  function deal(m, g) { var l = [1, 0, 0.5]; m.lies = {}; m.seen = {}; m.paid = {}; A.PLACES.forEach(function (p) { m.lies[p] = l.splice(Math.floor(rnd(g) * l.length), 1)[0]; }); }
  A.mind = function (seed) { var g = R.Read.rnd(seed), m = { seed: seed, deed: null }; deal(m, g); signs(m, g); return m; };
  function signs(m, g) { var was = m.sign, l = A.SIGNS.filter(function (s) { return s !== was; }); m.sign = pick(g, l); m.still = pick(g, A.SIGNS.filter(function (s) { return s !== m.sign; })); m.learned = {}; }
  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  // o.read; o.wary: he lies more in here; o.blind: you begin without a look
  N.start = function (o) { var F = start0(o); if (o.read) F.read = { m: o.read, looks: Math.max(0, (o.blind ? 0 : A.FIRST) + glass(F, 'p') - glass(F, 'r')), wary: !!o.wary }; return F; };
  function glass(F, s) { return F[s].has.filter(function (t) { return t === 'coin'; }).length; }
  // what has just happened to him: 'open' | 'hurt' | 'hit'
  A.place = function (F) { return F.fresh || !F.res ? 'open' : F.res === 'p' ? 'hurt' : 'hit'; };
  A.lies = function (F) { var m = F.read.m, p = A.place(F), v = m.deed === 'betray' ? 0.5 : m.lies[p]; return v === 0.5 && F.read.wary ? v + A.WARY : v; };
  N.seal = function (F, g) { var b = seal0(F, g); if (F.read) { b.place = A.place(F); b.lie = rnd(g) < A.lies(F); b.show = b.lie ? ANS[b.k] : b.k; b.looked = false; } return b; };
  A.canLook = function (F) { return !!F.read && !!F.now && F.read.looks > 0 && !F.now.looked; };
  A.look = function (F) { F.read.looks--; F.now.looked = true; };
  // your file on this moment: [lies, times] or null
  A.known = function (F) { var q = F.read.m.seen[A.place(F)]; return q && F.read.m.deed !== 'betray' ? q : null; };
  // What it adds to the result of resolve: show, lie, empty (he showed a blow he no longer held), dropped; ev gets 'caught' (you beat a lie), 'fooled', 'notice', 'look'
  N.resolve = function (F, a, bet, g) {
    var q = F.read, b = F.now, m, p, n, res, empty; if (!q) return resolve0(F, a, bet, g);
    m = q.m; p = b.place; empty = !(F.r.hand[b.show] > 0); res = resolve0(F, a, bet, g); res.show = b.show; res.lie = b.lie; res.empty = empty; if (b.looked && !m.learned[b.lie ? m.sign : m.still]) { m.learned[b.lie ? m.sign : m.still] = b.lie ? 'lie' : 'true'; res.sign = b.lie ? m.sign : m.still; }
    if (m.deed !== 'betray') { n = m.seen[p] || (m.seen[p] = [0, 0]); n[1]++; if (b.lie) n[0]++; }
    if (b.lie) res.ev.push(res.won === 'p' ? 'caught' : 'fooled'); if (b.lie && res.won === 'p' && q.looks < A.LOOKS && !b.looked) { q.looks++; res.ev.push('look'); }
    if (res.won === 'p' && m.deed !== 'betray' && m.lies[p] !== 0.5 && !F.sim) {
      m.paid[p] = (m.paid[p] || 0) + 1; n = F.mind ? R.Profile.times(F) : A.NOTICE;
      if (n > 0 && m.paid[p] >= n && m.seen[p][1] > 1) { m.lies[p] = pick(g || R.Game && R.Game.rng, [0, 0.5, 1].filter(function (v) { return v !== m.lies[p]; })); m.paid[p] = 0; delete m.seen[p]; F.drops = (F.drops || 0) + 1; res.ev.push('notice'); res.dropped = p; }
    }
    return res;
  };
  A.after = function (m, deed, g) {
    var was = m.deed; m.deed = deed; if (was === 'betray' && deed !== 'betray') deal(m, g);
    if (deed === 'break') { deal(m, g); signs(m, g); }
    if (deed === 'letup') { m.lies.open = 0; m.paid.open = 0; m.seen.open = [0, Math.max(1, (m.seen.open || [0, 0])[1])]; }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
