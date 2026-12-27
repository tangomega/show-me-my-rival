// SHOW ME MY RIVAL 2.0 - R.NightRead: he shows you a blow, and at some moments he lies. Pure, plain-JSON state, no clock. On top of night.rule.js.
// A fight begun with o.read (R.NightRead.mind(seed)) has F.read, and then, each turn:
//   HE SHOWS A BLOW (F.now.show) before you throw. If it is true (F.now.lie false) it is the one that falls. If it is a lie, the one falls that beats the plain answer.
//       Believe: throw what beats the blow he shows. Doubt: throw the same blow he shows, it beats the lie. The third blow BRACES: it loses either way, but his hit takes only a third (F.braced, night.rule.js), and you see what he did.
//   BOTH THROW THE SAME: he began first, so his lands. So believing a lie and doubting the truth cost the same: a hit
//   WHEN HE LIES     hangs on what has just happened: a new hand, he was hit, he landed. AT ONE OR TWO OF THE THREE HE LIES EVERY TIME (m.at: a list), AT THE REST NEVER.
//   BEAT HIS LIE     and it moves: there he tells the truth from now on, and at one of the moments that were true he lies (ev 'moved'). Beat him RUN times in a row without meeting a lie, and it moves as well (ev 'felt'). What you know of the rest stays as true as it was. So every blow tells something about the rest, and by landing or not you choose which moment comes next.
//   WHAT YOU SAW     since he dealt them last: m.facts { place: 'lie' | 'true' }
//   A LOOK           one in every hand (more or fewer by the spyglass, the thing 'coin'): it shows the sign his body gives (F.now.looked), one for a lie (m.sign), another for the truth (m.still).
//                    Which is which you have to find out (m.learned); it holds all night
// THE MIND goes with him from room to room: { seed, at, facts, sign, still, learned, deed: what you did to him last }.
//   let up: with a new hand he never lies to you, for as long as he remembers it (until the next deed). broken: he lies elsewhere. betrayed: he lies at two of the three moments, until you have beaten him again
//   o.wary (a danger of the path): he lies at two of the three moments in here, never at only one
(function (R) {
  'use strict';
  var N = R.Night, ANS = N.ANS, A = R.NightRead = { SIGNS: ['red', 'gap', 'eye'], PLACES: ['open', 'hurt', 'hit'], LOOKS: 1 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function pick(g, l) { return l[Math.floor(rnd(g) * l.length)]; }
  function signs(m, g) { var was = m.sign, l = A.SIGNS.filter(function (s) { return s !== was; }); m.sign = pick(g, l); m.still = pick(g, A.SIGNS.filter(function (s) { return s !== m.sign; })); m.learned = {}; m.used = 0; }
  var WAYS = [['open'], ['hurt'], ['hit'], ['open', 'hurt'], ['open', 'hit'], ['hurt', 'hit']];
  // the ways his lies can lie now: what the rule allows, without what you know
  A.ways = function (m) { return WAYS.filter(function (w) { return !(m.deed === 'letup' && w.indexOf('open') >= 0) && !((m.wary || m.deed === 'betray') && w.length < 2); }); };
  function move(m, g) { var was = (m.at || []).join(), l = A.ways(m), k = l.filter(function (w) { return w.join() !== was; }); m.at = pick(g, k.length ? k : l).slice(); m.facts = m.deed === 'letup' ? { open: 'true' } : {}; }
  // A lie that was beaten goes to another moment. You know that it left, and where it cannot be
  function shift(m, p, g) { var l = A.PLACES.filter(function (q) { return m.at.indexOf(q) < 0 && !(m.deed === 'letup' && q === 'open'); }), to = l.length ? pick(g, l) : null; if (!to) return move(m, g); m.at = m.at.filter(function (q) { return q !== p; }).concat(to); l.forEach(function (q) { delete m.facts[q]; }); m.facts[p] = 'true'; }
  A.mind = function (seed) { var g = R.Read.rnd(seed), m = { seed: seed, deed: null, at: null }; move(m, g); signs(m, g); return m; };
  // Between two rooms (his MEMORY, profile.rule.js): 1: one of his lies moves, and you know it if you knew that lie. 2: all of them
  function roam(m, n, g) { var p, knew; if (!n || !m.rooms) { m.rooms = 1; return; } if (n > 1) { move(m, g); return; } p = pick(g, m.at); knew = m.facts[p]; shift(m, p, g); if (!knew) delete m.facts[p]; }
  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  // o.read; o.wary: he lies at two moments; o.blind: no looks in here
  N.start = function (o) { var F = start0(o), n; if (o.read) { n = o.blind ? 0 : Math.max(0, A.LOOKS + glass(F, 'p') - glass(F, 'r')); if (F.mind) roam(o.read, F.mind.mem, R.Game && R.Game.rng); F.read = { m: o.read, looks: n, all: n }; if (!!o.wary !== !!o.read.wary) { o.read.wary = !!o.wary; if (o.wary && o.read.at.length < 2) move(o.read, R.Game && R.Game.rng); } } return F; };
  function glass(F, s) { return F[s].has.filter(function (t) { return t === 'coin'; }).length; }
  // what has just happened to him: 'open' | 'hurt' | 'hit'
  A.place = function (F) { return F.fresh || !F.res ? 'open' : F.res === 'p' ? 'hurt' : 'hit'; };
  A.lies = function (F) { var m = F.read.m; return m.at.indexOf(A.place(F)) >= 0 ? 1 : 0; };
  N.seal = function (F, g) { var b = seal0(F, g); if (F.read) { b.place = A.place(F); b.lie = rnd(g) < A.lies(F); b.show = b.lie ? ANS[b.k] : b.k; b.looked = !!R.Profile && R.Profile.hurt(F) < 0; } return b; };
  A.RUN = 3;      // so many blows in a row that beat him, none of them a lie, and he moves his lie by himself: nobody may win by keeping him where he is honest
  A.BRACE = 3;
  // Where being hit is what you want (a cursed lot is up, or it is night at the Eclipse) bracing is no way out for little: it costs 4
  A.dear = function (F) { return !!F && (F.room === 'auction' && F.lots[F.lot] < 0 || F.room === 'sundial' && F.dark); };
  A.braced = function (n, F) { return A.dear(F) ? 4 : Math.max(1, Math.round(n / A.BRACE)); };
  A.canLook = function (F) { return !!F.read && !!F.now && F.read.looks > 0 && !F.now.looked && !(R.Profile && R.Profile.hurt(F) > 0); };
  A.look = function (F) { F.read.looks--; F.now.looked = true; };
  // What it adds to the result of resolve: show, lie, empty (he showed a blow he no longer held), sign (one you have just learned); ev gets 'caught' (you beat a lie), 'fooled', 'moved' (res.moved: from where)
  N.resolve = function (F, a, bet, g) {
    var q = F.read, b = F.now, m, res, empty, known; if (!q) return resolve0(F, a, bet, g);
    m = q.m; empty = !(F.r.hand[b.show] > 0); known = !!(m.facts[b.place] || b.looked && Object.keys(m.learned).length); F.braced = a !== b.show && a !== ANS[b.show]; res = resolve0(F, a, bet, g); res.braced = F.braced; res.known = known; delete F.braced; res.show = b.show; res.lie = b.lie; res.empty = empty;
    if (b.looked && !m.learned[b.lie ? m.sign : m.still]) { m.learned[b.lie ? m.sign : m.still] = b.lie ? 'lie' : 'true'; res.sign = b.lie ? m.sign : m.still; }
    if (b.lie) res.ev.push(res.won === 'p' ? 'caught' : 'fooled'); if (res.ev.indexOf('hand') >= 0) q.looks = q.all;
    m.facts[b.place] = b.lie ? 'lie' : 'true'; if (F.sim) return res; F.run = res.won === 'p' && !b.lie ? (F.run || 0) + 1 : 0;
    if (b.lie && res.won === 'p') { shift(m, b.place, g || R.Game && R.Game.rng); res.ev.push('moved'); }
    else if (F.run >= (F.mind ? R.Profile.LIE_RUN[F.mind.ada] : A.RUN)) { F.run = 0; var from = pick(g || R.Game && R.Game.rng, m.at), knew = m.facts[from]; shift(m, from, g || R.Game && R.Game.rng); if (!knew) delete m.facts[from]; res.ev.push('moved', 'felt'); }
    return res;
  };
  A.after = function (m, deed, g) { m.deed = deed; if (deed !== 'letup' || m.at.indexOf('open') >= 0) move(m, g); else m.facts.open = 'true'; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
