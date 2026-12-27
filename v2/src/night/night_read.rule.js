// SHOW ME MY RIVAL 2.0 - R.NightRead: the rooms of the fortress fought by reading him (bodies and signs: src/read) and not by counting his blows. Pure, plain-JSON state, no clock.
// A fight begun with o.mind (R.NightRead.mind(seed)) has F.read, and then:
//   Nothing is spent. He begins a blow with his body, you answer once, when you like. When decides how deep (F.t, W in night.rule.js):
//     'knew'  before he moves          lands for 5 and throws him back (near 0)        a wrong one takes 5 from you
//     'saw'   his body shows it        lands for 2, and he comes a step closer          4
//     'late'  the blade falls          only turned aside: nothing lands, a step closer  3, as no answer at all
//   The same blow from both: he is the stronger one, you lose 2.
//   near 0..3: at 3 he is TOO CLOSE. His body cannot be read any more ('saw' does not happen), turning the blade aside costs 2 health, but he cannot lie either: what you know of him is all you have.
//   A hit from him throws you apart (near 0). A habit hangs on the last thing you threw (S, G, F) or on having been hit ('hit'): he keeps it until he notices.
//   He has half again as much health (A.HIS), and what a room counts moves for you only by a blow landed before he moved ('knew'); a blow read off his body scratches and no more. His own hits always count. To turn a blow aside is to let the moment pass.
//   Rooms whose hits are always the same size (F.read.flat) give 2 more to a blow landed before he moved. A whetstone, a stud, a veil: 1 more for that kind. A coin turns one equal blow round.
//   In the rooms that go by hands (the oath, the Nave's floor) five landed blows are a round (ROUND).
// THE MIND goes with him from room to room: { seed, first, second: { S, G, F, hit } what he begins then, whole and hurt; wise: which of them he knows you know, and lies in; sign: what his body does when he lies; known: { first, second, sign } what you have seen of it }.
(function (R) {
  'use strict';
  var Q = R.Read, N = R.Night, KS = N.KS, ANS = N.ANS, SITS = ['S', 'G', 'F', 'hit'], A = R.NightRead = { SITS: SITS, ROUND: 5, DEEP: 2, NEAR: 3, DECOY: 0.35, PRESS: 2, DEEPGOAL: true, HIS: 1.5 };
  var EDGE = { S: 'whet', G: 'stud', F: 'veil' }, TIER = { knew: 4, saw: 1 }, HIS = { knew: 4, saw: 3, late: 2, none: 2 };
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function other(g, k) { var l = KS.filter(function (q) { return q !== k; }); return l[Math.floor(rnd(g) * 2)]; }
  A.other = other;
  A.mind = function (seed) {
    var m = Q.man(seed), g = Q.rnd(seed ^ 0x5bd1e995), a = {}, b = {}; do { SITS.forEach(function (q) { a[q] = KS[Math.floor(g() * 3)]; }); } while (a.S === a.G && a.G === a.F); SITS.forEach(function (q) { b[q] = other(g, a[q]); });
    return { seed: seed, first: a, second: b, sign: m.sign, wits: m.wits, crooked: m.crooked, patience: m.patience, wise: { first: {}, second: {} }, beaten: { first: {}, second: {} }, known: { first: {}, second: {}, sign: false }, fooled: 0, you: {} };
  };
  // The next night he is who you were: what you threw most after your own strike, guard, feint and after a hit. seed: his body's sign and his wits. Half of it you know already, it was yours
  A.you = function (seed, old) {
    var m = A.mind(seed), y = old.you || {}, l = []; SITS.forEach(function (q) { var c = y[q] || {}, k = KS.slice().sort(function (a, b) { return (c[b] || 0) - (c[a] || 0); })[0], n = (c.S || 0) + (c.G || 0) + (c.F || 0); if (n > 1) { m.first[q] = k; l.push([q, k, c[k], n]); } });
    l.sort(function (a, b) { return b[2] / b[3] - a[2] / a[3]; }); m.mine = l.slice(0, 2); m.mine.forEach(function (q) { m.known.first[q[0]] = q[1]; }); return m;
  };
  A.extra = function (F, side, k) { return (k ? F[side].has.filter(function (t) { return t === EDGE[k]; }).length : 0) + (F.read.flat && F.t === 4 ? A.DEEP : 0); };
  function set(F) { return F.read.hurt ? 'second' : 'first'; }
  A.set = set;
  function level(F) { F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.t = 2; }

  var start0 = N.start, seal0 = N.seal, resolve0 = N.resolve;
  N.start = function (o) {
    var F = start0(o), a, b; if (!o.mind) return F;
    F.read = { m: o.mind, sit: 'open', near: 0, hurt: false, round: 0, flat: false, honest: !!o.honest, quick: o.quick || (o.honest ? 0.8 : 1), wary: !!o.wary }; F.habits = []; level(F);
    F.t = 2; a = N.weight(F, 'p', 'S'); F.t = 4; b = N.weight(F, 'p', 'S'); F.read.flat = a === b && F.room !== 'nave'; F.t = 2;
    if (F.r.hp && !o.fair) { F.r.hp = Math.round(F.r.hp * A.HIS); F.r.max = Math.round(F.r.max * A.HIS); } return F;
  };
  // what his habit is at this moment, or null when there is none (the first blow, after the same blow from both)
  A.habit = function (F) { var q = F.read; return SITS.indexOf(q.sit) < 0 ? null : q.m[set(F)][q.sit]; };
  // How sure you can be of it: 'new' you have not seen it, 'sure' it holds, 'wise' he has noticed, and may lie
  A.sure = function (F) { var q = F.read, s = set(F); return SITS.indexOf(q.sit) < 0 ? null : !q.m.known[s][q.sit] ? 'new' : q.wary || q.m.wise[s][q.sit] ? 'wise' : 'sure'; };
  N.seal = function (F, g) {
    if (!F.read) return seal0(F, g);
    var q = F.read, m = q.m, h = A.habit(F), k = h || KS[Math.floor(rnd(g) * 3)], lie, marks = [], l;
    lie = !!h && q.near < A.NEAR && (q.wary || !!m.wise[set(F)][q.sit]) && rnd(g) < [0.4, 0.6, 0.8][m.crooked]; if (q.honest && !q.hurt && !q.wary) lie = false;
    if (lie) marks.push(m.sign); if (rnd(g) < A.DECOY) { l = Q.SIGNS.filter(function (x) { return x !== m.sign; }); marks.push(l[Math.floor(rnd(g) * 2)]); }
    F.now = { k: lie ? ANS[ANS[k]] : k, show: k, lie: lie, marks: marks, sit: q.sit, habit: null, forced: false, bet: false }; return F.now;
  };
  // when: 'knew' | 'saw' | 'late'. a null: no answer at all. What it adds to the result: when, show, lie, marks, sit, none; ev gets 'aside', 'same', 'fooled', 'notice', 'drops', 'hurt'
  A.answer = function (F, a, when, g) {
    var b = F.now, sure = A.sure(F), q = F.read, m = q.m, s = set(F), res, won = !!a && N.BEATS[a] === b.k, same = a === b.k, landed, hp = F.r.hp, h;
    if (when === 'saw' && q.near >= A.NEAR) when = 'late'; if (a) { h = m.you[b.sit] = m.you[b.sit] || {}; h[a] = (h[a] || 0) + 1; }
    if (won && when === 'late') {
      res = { turn: ++F.turn, p: a, r: b.k, won: null, dmg: 0, push: 0, ev: ['aside'], over: null, last: false, w: 0 }; F.now = null; F.last = { p: a, r: b.k, won: null }; F.fresh = false;
      if (q.near >= A.NEAR && F.p.hp > 1 && F.room !== 'nave') { res.press = Math.min(F.p.hp - 1, A.PRESS); F.p.hp -= res.press; } q.near = Math.min(A.NEAR, q.near + 1); q.sit = a;
    } else {
      F.t = won ? TIER[when] : same ? 1 : HIS[a ? when : 'none'];
      if (++q.round >= (F.room === 'nave' ? 4 : A.ROUND)) { q.round = 0; F.p.hand = { S: 0, G: 0, F: 0 }; F.p.hand[a || N.BEATS[b.k]] = 2; }
      q.shallow = A.DEEPGOAL && won && when === 'saw'; res = resolve0(F, a || N.BEATS[b.k], false); q.shallow = false; landed = res.won === 'p'; level(F);
      if (same && !landed) { res.ev.push('same'); q.near = Math.min(A.NEAR, q.near + 1); q.sit = 'hit'; } else { q.near = landed && when === 'saw' ? Math.min(A.NEAR, q.near + 1) : 0; q.sit = landed ? a : 'hit'; if (!landed && b.lie) res.ev.push('fooled'); }
      if (landed && SITS.indexOf(b.sit) >= 0) {
        if (m.wise[s][b.sit]) { m[s][b.sit] = other(g, m[s][b.sit]); m.wise[s][b.sit] = false; m.beaten[s][b.sit] = 0; m.known[s][b.sit] = null; res.ev.push('drops'); }
        else { h = m.beaten[s][b.sit] || 0; m.beaten[s][b.sit] = h + 1; if (q.sit === b.sit && h > 0 || rnd(g) < [[0.2, 0.6], [0.4, 1], [0.7, 1]][m.wits][Math.min(1, h)]) { m.wise[s][b.sit] = true; res.ev.push('notice'); } }
      }
      if (!F.over && !q.hurt && F.room !== 'nave' && F.r.hp <= F.r.max / 2 && F.r.hp < hp) { q.hurt = true; res.ev.push('hurt'); }
    }
    if (res.ev.indexOf('drops') < 0 && SITS.indexOf(b.sit) >= 0) m.known[s][b.sit] = b.show; if (b.lie && (won || m.fooled > 0 || res.ev.indexOf('fooled') >= 0)) m.known.sign = true; if (res.ev.indexOf('fooled') >= 0) m.fooled++;
    res.when = a ? when : 'none'; res.none = !a; res.knew = when === 'knew' && !!sure && sure !== 'new'; res.show = b.show; res.lie = b.lie; res.marks = b.marks; res.sit = b.sit; return res;
  };
  // WHAT YOU DID TO HIM, in the next room. Broken: he throws every habit away (what you knew is worth nothing). Let up: he does not lie before he is hurt. Betrayed: he expects you to use what you know, in everything.
  A.after = function (m, deed, g) {
    ['first', 'second'].forEach(function (s) { SITS.forEach(function (q) {
      if (deed === 'break') { m[s][q] = other(g, m[s][q]); m.known[s][q] = null; m.wise[s][q] = false; m.beaten[s][q] = 0; } else if (deed === 'betray') m.wise[s][q] = true; else { m.wise[s][q] = false; m.beaten[s][q] = 0; }
    }); });
  };
  R.NightRead = A;
})(globalThis.RIVAL = globalThis.RIVAL || {});
