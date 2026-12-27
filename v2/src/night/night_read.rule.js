// SHOW ME MY RIVAL 2.0 - R.NightRead: the rooms of the fortress fought by reading him (src/read/read.rule.js) and not by counting his blows. Pure, plain-JSON state, no clock.
// A fight begun with o.mind (R.NightRead.mind(seed)) has F.read, and then:
//   Nothing is spent. He begins a blow with his body, you answer once, when you like: 'knew' before he moves, 'saw' while his body shows it, 'late' when the blade falls. When decides how deep, so F.t (how hard a hit is, W in night.rule.js) is set by it:
//     your hits 5 / 3 / none (late you only turn it aside, and he comes a step closer), his 5 / 4 / 3, the same blow from both is his, for 2.
//   Everything a room counts works on top of that: only a blow that lands counts for its goal. To turn a blow aside is to let the moment pass.
//   Rooms whose hits are always the same size (F.read.flat) give 2 more to a blow landed before he moved.
//   A whetstone, a stud, a veil: 1 more health for that kind. A coin turns one equal blow round.
//   In the rooms that go by hands (the oath, the Nave's floor) five landed blows are a round (ROUND).
// THE MIND goes with him from room to room: { seed, first, second: his habits [what he begins] after your cut, after his hit, after you turned him aside, whole and hurt; wise: which of them he knows you know; sign: what his body does when he lies;
//   known: { first, second, sign } what you have seen of it }. What he drops in one room he has dropped for the night.
(function (R) {
  'use strict';
  var Q = R.Read, N = R.Night, KS = N.KS, ANS = N.ANS, SITS = Q.SITS, A = R.NightRead = { ROUND: 5, DEEP: 2, NEAR: 3, LIE: 0.35, DECOY: 0.35 };
  var EDGE = { S: 'whet', G: 'stud', F: 'veil' }, TIER = { knew: 4, saw: 2, late: 2 }, HIS = { knew: 4, saw: 3, late: 2, none: 2 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function other(g, k) { var l = KS.filter(function (q) { return q !== k; }); return l[Math.floor(rnd(g) * 2)]; }
  A.other = other;
  A.mind = function (seed) { var m = Q.man(seed); return { seed: seed, first: m.first, second: m.second, sign: m.sign, wits: m.wits, crooked: m.crooked, patience: m.patience, wise: { first: {}, second: {} }, beaten: { first: {}, second: {} }, known: { first: {}, second: {}, sign: false }, fooled: 0 }; };
  A.extra = function (F, side, k) { return (k ? F[side].has.filter(function (t) { return t === EDGE[k]; }).length : 0) + (F.read.flat && F.t === 4 ? A.DEEP : 0); };
  function set(F) { return F.read.hurt ? 'second' : 'first'; }
  A.set = set;
  function level(F) { F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.t = 2; }

  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  N.start = function (o) {
    var F = start0(o), a, b; if (!o.mind) return F;
    F.read = { m: o.mind, sit: 'open', near: 0, hurt: false, round: 0, flat: false, honest: !!o.honest }; F.habits = []; level(F);
    F.t = 2; a = N.weight(F, 'p', 'S'); F.t = 4; b = N.weight(F, 'p', 'S'); F.read.flat = a === b && F.room !== 'nave'; F.t = 2; return F;
  };
  // what his habit is at this moment, or null when there is none (the first blow, after the same blow from both)
  A.habit = function (F) { var q = F.read; return SITS.indexOf(q.sit) < 0 ? null : q.m[set(F)][q.sit]; };
  // How sure you can be of it: 'new' you have not seen it, 'sure' it holds, 'wise' he has noticed, and may lie
  A.sure = function (F) { var q = F.read, s = set(F); return SITS.indexOf(q.sit) < 0 ? null : !q.m.known[s][q.sit] ? 'new' : q.m.wise[s][q.sit] ? 'wise' : 'sure'; };
  N.seal = function (F, g) {
    if (!F.read) return seal0(F, g);
    var q = F.read, m = q.m, h = A.habit(F), k = h || KS[Math.floor(rnd(g) * 3)], lie, marks = [], l;
    lie = h ? !!m.wise[set(F)][q.sit] && rnd(g) < [0.4, 0.6, 0.8][m.crooked] : q.sit !== 'open' && rnd(g) < A.LIE; if (q.honest && !q.hurt) lie = false;
    if (lie) marks.push(m.sign); if (rnd(g) < A.DECOY) { l = Q.SIGNS.filter(function (x) { return x !== m.sign; }); marks.push(l[Math.floor(rnd(g) * 2)]); }
    F.now = { k: lie ? ANS[ANS[k]] : k, show: k, lie: lie, marks: marks, sit: q.sit, habit: null, forced: false, bet: false }; return F.now;
  };
  // when: 'knew' | 'saw' | 'late'. a null: no answer at all. What it adds to the result: when, show, lie, marks, sit, none; ev gets 'aside', 'same', 'fooled', 'notice', 'drops', 'hurt'
  A.answer = function (F, a, when, g) {
    var b = F.now, q = F.read, m = q.m, s = set(F), res, won = !!a && N.BEATS[a] === b.k, same = a === b.k, landed, hp = F.r.hp, h;
    if (won && when === 'late') { res = { turn: ++F.turn, p: a, r: b.k, won: null, dmg: 0, push: 0, ev: ['aside'], over: null, last: false, w: 0 }; F.now = null; F.last = { p: a, r: b.k, won: null }; F.fresh = false; q.near = Math.min(A.NEAR, q.near + 1); q.sit = 'aside'; }
    else {
      F.t = won ? TIER[when] : same ? 1 : HIS[a ? when : 'none'];
      if (++q.round >= (F.room === 'nave' ? 4 : A.ROUND)) { q.round = 0; F.p.hand = { S: 0, G: 0, F: 0 }; F.p.hand[a || N.BEATS[b.k]] = 2; }
      res = resolve0(F, a || N.BEATS[b.k], false); landed = res.won === 'p'; level(F);
      if (same && !landed) { res.ev.push('same'); q.near = Math.min(A.NEAR, q.near + 1); q.sit = 'same'; } else { q.near = 0; q.sit = landed ? 'cut' : 'hit'; if (!landed && b.lie) res.ev.push('fooled'); }
      if (landed && SITS.indexOf(b.sit) >= 0) {
        if (m.wise[s][b.sit]) { m[s][b.sit] = other(g, m[s][b.sit]); m.wise[s][b.sit] = false; m.beaten[s][b.sit] = 0; m.known[s][b.sit] = null; res.ev.push('drops'); }
        else { h = m.beaten[s][b.sit] || 0; m.beaten[s][b.sit] = h + 1; if (rnd(g) < [[0.2, 0.6], [0.4, 1], [0.7, 1]][m.wits][Math.min(1, h)]) { m.wise[s][b.sit] = true; res.ev.push('notice'); } }
      }
      if (!F.over && !q.hurt && F.room !== 'nave' && F.r.hp <= F.r.max / 2 && F.r.hp < hp) { q.hurt = true; res.ev.push('hurt'); }
    }
    if (res.ev.indexOf('drops') < 0 && SITS.indexOf(b.sit) >= 0) m.known[s][b.sit] = b.show; if (b.lie && (won || m.fooled > 0 || res.ev.indexOf('fooled') >= 0)) m.known.sign = true; if (res.ev.indexOf('fooled') >= 0) m.fooled++;
    res.when = a ? when : 'none'; res.none = !a; res.show = b.show; res.lie = b.lie; res.marks = b.marks; res.sit = b.sit; return res;
  };
  // WHAT YOU DID TO HIM, in the next room. Broken: he throws every habit away (what you knew is worth nothing). Let up: he does not lie before he is hurt. Betrayed: he expects you to use what you know, in everything.
  A.after = function (m, deed, g) {
    ['first', 'second'].forEach(function (s) { SITS.forEach(function (q) {
      if (deed === 'break') { m[s][q] = other(g, m[s][q]); m.known[s][q] = null; m.wise[s][q] = false; m.beaten[s][q] = 0; } else if (deed === 'betray') m.wise[s][q] = true; else { m.wise[s][q] = false; m.beaten[s][q] = 0; }
    }); });
  };
  R.NightRead = A;
})(globalThis.RIVAL = globalThis.RIVAL || {});
