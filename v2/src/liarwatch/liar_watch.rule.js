// SHOW ME MY RIVAL 2.0 - R.LiarWatch: the Liar read from his body. Pure rule, plain-JSON state, no drawing, no clock. What beats what is R.Watch's (src/watch/watch.rule.js).
//
// THREE STORIES. In every blow his hips, his foot and his sword each say something, one after the other, and only one of the three is true. The other two lie. The true one is always red.
//   b = { say: { hip, foot, sword }: 'S'|'G'|'F' each, true: which of the three, real: say[true], order: who speaks first, second, third, at: { hip, foot, sword }: when each begins to speak,
//         know: when the true one can be read, swing, hit, rest, s: the pace, red: how it shows (below), path, jump: { from, to, t } | null, gun, cards }      seconds after he began
// YOUR ANSWER once, at any moment. Right within DEEP after the true one spoke: 2 cuts. Right before the blow falls: 1. While it falls: turned aside, nobody is cut. Wrong or none: he cuts you.
//   Before the true one has spoken a right answer is luck, and pays 1.
// A CUT pulls his red thread out of him. So many cuts, and the picture gives way to the next one.
// THE GUN. Now and then none of the three is true: the red falls to the ground and his left hand goes into his coat. Whatever you press then, he shoots you. Press nothing, and he shoots at nothing: 2 cuts.
// SEVEN ROOMS, one question, and in each the red behaves in another way:
//   slides  I    he begins as he always was: hips, foot and sword agree, and the red is at his hips. Then it slides off them while you watch, and from there on his hips lie. A shell game: it slides, again and again,
//                before every blow, and once you have it he pulls his coat over it when he begins (b.red 'gone'): you have to know where it stopped
//   hidden  II   he hides it in his coat. It stays where it is until you have cut him twice; then it moves, and for an instant you can see where to (b.path)
//   walks   III  nobody shows it. It takes one step with every blow: hips, foot, sword, hips ..  After every blow you are shown where it was. Half-way he turns the way round, and that one step you see (b.round)
//   pulled  IV   any of the three, in any order, and it turns red only when it speaks
//   jumps   V    it is tied for all to see, and in the middle of the blow he hands it to another
//   cards   VI   his body tells the truth, and your own hands lie: he turns your three buttons face down and changes their places while he strikes (b.cards). They stay where he left them. From the middle on his body lies again as well
//   yours   VII  now you lie. You show him one blow, his hips tell you what he throws against it, and you throw another before yours falls. He believes every lie once. After that he lies back (X.show)
// RHYTHM. His blows come in runs of three or four with hardly a breath between them, then he stands off (b.run: how many are still to come). He guards about once in five.
(function (R) {
  'use strict';
  var W = R.Watch, KS = W.KS, ANSWER = W.ANSWER, X = R.LiarWatch = { on: false }, PARTS = X.PARTS = ['hip', 'foot', 'sword'];
  // seconds at pace 1. step: from one story to the next; form: until a story can be read; swing: after the last one began; fall: until it lands; deep: how long the best answer is open; slide: the red from one part to the next; swap: two of your buttons change places
  var T = X.T = { step: 0.46, form: 0.3, swing: 0.62, fall: 0.3, deep: 0.5, jump: 0.2, commit: 0.34, yours: 1.0, slide: 0.3, swap: 0.42, back: 0.36 };
  // hp: your health in this room; cuts: how much thread it holds; pace: how much longer than T; per: how much quicker with every cut (of the whole room); hurt, shot: what his blow and his bullet cost
  X.STAGES = [
    { id: 'morning', red: 'slides', hp: 8, cuts: 12, pace: 1.3, per: 0.2, hurt: 2, shot: 3, gun: 0, twin: 0, mix: 0, breath: [0.55, 0.95] },
    { id: 'cloth', red: 'hidden', hp: 8, cuts: 14, pace: 1.25, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0, mix: 0, breath: [0.5, 0.95] },
    { id: 'windows', red: 'walks', hp: 8, cuts: 14, pace: 1.2, per: 0.25, hurt: 2, shot: 3, gun: 0.12, twin: 0.3, mix: 0, breath: [0.5, 0.9] },
    { id: 'strings', red: 'pulled', hp: 8, cuts: 14, pace: 1.08, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0.3, mix: 1, breath: [0.45, 0.85] },
    { id: 'house', red: 'jumps', hp: 8, cuts: 14, pace: 1.18, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0.3, mix: 0.5, breath: [0.45, 0.8] },
    { id: 'button', red: 'cards', hp: 8, cuts: 14, pace: 1.25, per: 0.25, hurt: 2, shot: 3, gun: 0.12, twin: 0.2, mix: 0, breath: [0.45, 0.75] },
    { id: 'nothing', red: 'yours', hp: 8, cuts: 16, pace: 0.98, per: 0.3, hurt: 2, shot: 3, gun: 0, twin: 0, mix: 0, breath: [0.2, 0.5] }];
  function pick(d, l) { return l[Math.floor(d() * l.length)]; }
  function not(l, a) { return l.filter(function (q) { return q !== a; }); }
  function mixed(d, l) { var r = l.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(d() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  // He would rather cut than wait: a GUARD is one blow in five, and nothing comes three times running
  function kind(d, F) { var no = F.last && F.last === F.before ? F.last : '', k, u; do { u = d(); k = u < 0.41 ? 'S' : u < 0.8 ? 'F' : 'G'; } while (k === no); return k; }
  // o: { hp, cuts, slow, seen: the last blows }. at: which part the red is on now; left: blows or cuts until it moves; way: which way round it walks; luck: how long since the gun; believe: 0..1 in VII
  X.start = function (i, o) {
    var s = X.STAGES[i], F = { v: 1, i: i, stage: i + 1, turn: 0, hp: s.hp, max: s.hp, cuts: s.cuts, all: s.cuts, slow: 1, at: i && i < 5 ? null : 'hip', left: 2, run: 0, order: KS.slice(), way: 1, luck: 0, trust: { hip: 0, foot: 0, sword: 0 }, believe: 0.75, last: '', before: '', seen: [], now: null, over: null }, k;
    for (k in o || {}) F[k] = o[k]; F.max = F.hp; F.all = F.cuts; return F;
  };
  X.pace = function (F) { var s = X.STAGES[F.i]; return F.slow * (s.pace - s.per * (1 - F.cuts / F.all)); };
  // Where the red goes next. He takes it away from where you cut him last
  function away(F, d, no) { var l = not(PARTS, no); return F.trust[l[0]] === F.trust[l[1]] || d() < 0.4 ? pick(d, l) : F.trust[l[0]] < F.trust[l[1]] ? l[0] : l[1]; }
  X.move = function (F, d) {
    var s = X.STAGES[F.i], a = F.at;
    if (s.red === 'walks') { if (!a) return (F.at = pick(d, PARTS)); F.round = false; if (F.cuts * 2 <= F.all && F.way > 0) { F.way = -1; F.round = true; } return (F.at = PARTS[(PARTS.indexOf(a) + F.way + 3) % 3]); }
    if (s.red === 'pulled' || s.red === 'cards' || s.red === 'jumps') return (F.at = away(F, d, d() < 0.75 ? a : null) || a);
    if (!a) return (F.at = pick(d, PARTS)); if (F.left <= 0) { F.at = away(F, d, a); F.left = 2; return F.at; } return a;
  };
  // Where the red slides to before a blow of room I, seen by you: n steps, never twice the same place, ending somewhere else than where you cut him last
  function slides(F, d, n) { var l = [F.at], i; for (i = 0; i < n; i++) l.push(i === n - 1 ? away(F, d, l[i]) : pick(d, not(PARTS, l[i]))); F.at = l[n]; return l; }
  // The blow that comes now. Settled before you see any of it. b.path: the parts the red goes over before he begins, seen; b.red: 'open' for all to see, 'gone' under his coat, 'pulled' only when it speaks, 'none' never
  X.begin = function (F, d) {
    var s = X.STAGES[F.i], p = X.pace(F), was = F.at, l, b, k, o, j, done = 1 - F.cuts / F.all, first = !F.run, honest = false, n; if (F.now) return F.now;
    if (first) F.run = 3 + Math.floor(d() * 1.8); F.run--;
    if (s.red === 'yours') return (F.now = { yours: true, s: p, rest: s.breath[0] + (s.breath[1] - s.breath[0]) * d(), n: F.turn });
    b = { gun: F.turn > 1 && F.luck > 3 && d() < s.gun * Math.min(3, F.luck / 3), s: p, red: 'open', path: null, jump: null, cards: null, say: {}, at: {}, from: was, n: F.turn, run: F.run, first: first };
    if (b.gun) { F.luck = 0; b.clear = !!F.guns; F.guns = (F.guns || 0) + 1; } else F.luck++;      // clear: after the first gun of a fight all he has says the same, as plainly as he can. The red is on the ground
    if (b.gun) { /* it is on the ground */ } else if (s.red === 'slides') {
      if (F.turn < 2) honest = true; else { n = F.turn === 2 ? 1 : done < 0.34 ? 1 : done < 0.7 ? 2 : 3; if (F.turn === 2) { b.path = ['hip', 'sword']; F.at = 'sword'; b.turns = true; } else b.path = slides(F, d, n); b.red = done < 0.34 || F.turn < 5 ? 'open' : 'gone'; }
    } else { X.move(F, d); b.red = { hidden: 'none', walks: 'none', pulled: 'pulled', jumps: 'open', cards: 'open' }[s.red]; if (s.red === 'hidden' && was && was !== F.at) b.path = [was, F.at]; if (s.red === 'walks' && F.round) { b.path = [was, F.at]; b.round = true; } if (s.red === 'cards' && done < 0.5) { honest = true; F.at = 'hip'; } }
    b.moved = !b.gun && was !== F.at; b.true = b.gun ? null : F.at; b.honest = honest;
    k = kind(d, F); l = mixed(d, not(KS, k)); if (d() < s.twin) l[1] = l[0];      // twin: the two liars say the same
    o = b.order = d() < s.mix ? mixed(d, PARTS) : PARTS.slice(); j = 0;
    PARTS.forEach(function (q) { b.say[q] = q === b.true || honest || b.clear ? k : l[j++] || k; }); o.forEach(function (q, i) { b.at[q] = i * T.step * p; });
    if (s.red === 'jumps' && !b.gun && d() < 0.7) { b.jump = { to: b.true, from: pick(d, not(PARTS, b.true)), t: (T.step * (1 + (d() < 0.5 ? 1 : 0)) + T.jump) * p }; }
    if (s.red === 'cards') b.cards = X.cards(F, d, p, b.gun ? 1 : done < 0.25 ? 1 : done < 0.75 ? 2 : 3);
    b.real = b.gun ? null : k; b.know = b.gun ? T.step * p : b.at[b.true] + T.form * p; if (b.jump) b.know = Math.max(b.know, b.jump.t + 0.12 * p); if (b.cards) b.know = Math.max(b.know, b.cards.end);
    b.swing = (T.step * 2 + T.swing) * p; if (b.know + 0.42 * p > b.swing) b.swing = b.know + 0.42 * p; b.hit = b.swing + T.fall * p;
    b.rest = first ? s.breath[0] + (s.breath[1] - s.breath[0]) * d() : 0.06; if (b.path) b.rest = Math.max(b.rest, 0.25 + (b.path.length - 1) * T.slide * Math.sqrt(p)); if (b.cards) b.rest = Math.max(b.rest, 0.37);
    if (!b.gun) { F.before = F.last; F.last = k; } return (F.now = b);
  };
  // VI. n swaps: { from: what lay on your three places, to: what lies there afterwards, swaps: [{ a, b, t0, t1 }], end }. The order stays with you until he changes it again
  X.cards = function (F, d, p, n) { var c = { from: F.order.slice(), to: null, swaps: [], end: 0 }, i, a, b, t = 0.08 * p, q = F.order.slice(), was = -1, h; for (i = 0; i < n; i++) { do a = Math.floor(d() * 3); while (a === was); was = a; b = (a + 1) % 3; if (d() < 0.3) { h = 3 - a - b; b = h; } h = q[a]; q[a] = q[b]; q[b] = h; c.swaps.push({ a: Math.min(a, b), b: Math.max(a, b), t0: t, t1: t + T.swap * p }); t += T.swap * p * 0.94; } c.to = F.order = q; c.end = c.swaps[n - 1].t1; return c; };
  // Which blow lies on place i (0..2) at the time t; null while it is moving
  X.card = function (b, i, t) { var q = b.cards.from.slice(), j, s, h; for (j = 0; j < b.cards.swaps.length; j++) { s = b.cards.swaps[j]; if (t < s.t0) break; if (t < s.t1) { if (i === s.a || i === s.b) return null; break; } h = q[s.a]; q[s.a] = q[s.b]; q[s.b] = h; } return q[i]; };
  // How far each of the three has gone into what it says, t seconds after he began: { hip: u, foot: u, sword: u }
  X.at = function (b, t) { var r = {}; PARTS.forEach(function (q) { r[q] = W.ease((t - b.at[q]) / (T.form * 1.25 * b.s)); }); return r; };
  X.when = function (b, t) { return t < 0 ? 'first' : t < b.know - 0.1 * b.s ? 'guess' : t < b.know + T.deep * b.s ? 'deep' : t < b.swing ? 'late' : 'blow'; };
  // k: your blow or null, t: seconds after he began. -> { k, real, true, when, won: 'p'|'r'|null, cut, dmg, lied: which part you believed, ev: [cut | aside | hit | shot | still | first], over }
  X.answer = function (F, b, k, t) {
    var s = X.STAGES[F.i], w = X.when(b, t), r = { k: k, real: b.real, true: b.true, when: w, t: t, b: b, won: null, cut: 0, dmg: 0, lied: null, ev: [], over: null };
    if (b.gun) { if (k) { r.won = 'r'; r.dmg = s.shot; r.ev.push('shot'); } else { r.won = 'p'; r.cut = 2; r.ev.push('still'); } }
    else if (k && w === 'first') { r.won = 'r'; r.dmg = s.hurt; r.ev.push('first'); }
    else if (k && k === ANSWER[b.real]) { if (w === 'blow') r.ev.push('aside'); else { r.won = 'p'; r.cut = w === 'deep' ? 2 : 1; r.ev.push('cut'); F.trust[b.true]++; } }
    else { r.won = 'r'; r.dmg = s.hurt; r.ev.push('hit'); if (k) r.lied = PARTS.filter(function (q) { return q !== b.true && ANSWER[b.say[q]] === k && b.at[q] < t; })[0] || null; }
    if (!b.gun) { if (s.red === 'hidden' && r.cut) F.left--; }
    F.seen.push({ say: b.say, true: b.true, won: r.won }); if (F.seen.length > 4) F.seen.shift(); if (r.won === 'r') F.run = 0; return X.end(F, r);
  };
  X.end = function (F, r) { F.turn++; F.now = null; r.cut = Math.min(F.cuts, r.cut); F.cuts -= r.cut; r.dmg = Math.min(F.hp, r.dmg); F.hp -= r.dmg; if (F.cuts <= 0) F.over = { winner: 'p', k: r.k || 'G' }; else if (F.hp <= 0) F.over = { winner: 'r', k: r.real || 'gun' }; r.over = F.over; return r; };
  // VII. You show k, and he believes every lie once: his hips tell you honestly what he throws against it. A lie he has seen before (F.lies[k]) he knows, and now he lies back: his hips play that he believes you, and what he
  //   really throws is said by the one part of him that is still red, his foot or his sword. Once in the fight (F.stole) the red leaves him altogether and runs into the stroke that you have shown him: that blow is what he throws.
  //   Catch him at it, and he has forgotten that you lied: the thread is off that lie again. Near the end (X.two) one lie is no longer enough: he breaks the first one, and only the second one, another, is for him to believe or not.
  // -> { show, he: what he throws against it, faith, hips: when his hips speak, at: when what is true begins to speak, know: when it can be read, fall: when your blow falls, say: { hip, foot, sword }, true: the part, or 'sign' }
  X.two = function (F) { return F.cuts * 3 <= F.all; };
  X.show = function (F, k, d) {
    var p = X.pace(F), a = ANSWER[k], l = F.lies || (F.lies = { S: 0, G: 0, F: 0 }), q = { show: k, s: p, faith: !l[k], he: a, hips: T.commit * p, true: 'hip', say: { hip: a, foot: null, sword: null } }, u; q.at = q.hips; q.know = q.at + 0.2 * p;
    if (!q.faith) {
      q.at = q.hips + T.back * p; q.know = q.at + 0.3 * p; q.he = d() < 0.78 ? ANSWER[ANSWER[a]] : ANSWER[a]; q.true = d() < 0.5 ? 'foot' : 'sword'; u = q.true === 'foot' ? 'sword' : 'foot'; q.say[q.true] = q.he; q.say[u] = pick(d, not(KS, q.he));
      if (F.caught && !F.stole && F.cuts * 5 <= F.all * 4) { F.stole = true; q.true = 'sign'; q.he = k; q.say.foot = pick(d, not(KS, k)); q.say.sword = pick(d, not(KS, k)); q.know += 0.1 * p; }
    }
    q.fall = q.know + T.yours * 0.8 * p; return q;
  };
  // Then you throw k (null: what you showed) at the time t. Before his hips have moved he sees it in time
  X.throw = function (F, q, k, t) {
    var s = X.STAGES[F.i], l = F.lies, real = k || q.show, honest = real === q.show, early = !honest && t < q.hips, he = early ? ANSWER[real] : q.he, r = { yours: true, show: q.show, k: real, real: he, when: early ? 'early' : t < q.at ? 'guess' : t < q.know + 0.45 * q.s ? 'deep' : 'late', t: t, q: q, won: null, cut: 0, dmg: 0, ev: [], honest: honest, over: null };
    if (real === ANSWER[he]) { r.won = 'p'; r.cut = r.when !== 'deep' || honest ? 1 : q.faith ? 2 : 3; r.ev.push('cut'); } else if (real === he) r.ev.push('aside'); else { r.won = 'r'; r.dmg = s.hurt; r.ev.push('hit'); }
    if (!q.faith) { F.caught = (F.caught || 0) + 1; if (r.won === 'p') { l[q.show] = 0; r.freed = true; } } else l[q.show] = honest ? 0 : 1; return X.end(F, r);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
