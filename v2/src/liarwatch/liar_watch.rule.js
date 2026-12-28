// SHOW ME MY RIVAL 2.0 - R.LiarWatch: the Liar read from his body. Pure rule, plain-JSON state, no drawing, no clock. What beats what is R.Watch's (src/watch/watch.rule.js).
//
// THREE STORIES. In every blow his hips, his foot and his sword each say something, one after the other, and only one of the three is true. The other two lie. The true one is always red.
//   b = { say: { hip, foot, sword }: 'S'|'G'|'F' each, true: which of the three, real: say[true], order: who speaks first, second, third, at: { hip, foot, sword }: when each begins to speak,
//         know: when the true one can be read, swing, hit, rest, s: the pace, thread: how the red shows (below), jump: { from, to, t } | null, gun, words: { S, G, F } | null }      seconds after he began
// YOUR ANSWER once, at any moment. Right within DEEP after the true one spoke: 2 cuts. Right before the blow falls: 1. While it falls: turned aside, nobody is cut. Wrong or none: he cuts you.
//   Before the true one has spoken a right answer is luck, and pays 1.
// A CUT pulls his red thread out of him. So many cuts, and the picture gives way to the next one.
// THE GUN. Now and then none of the three is true: the red falls to the ground and his left hand goes into his coat. Whatever you press then, he shoots you. Press nothing, and he shoots at nothing: 2 cuts.
// SEVEN ROOMS, one question, and in each the red behaves in another way:
//   tied    I    it is tied to the true one for all to see, and moves after every second blow
//   hidden  II   he hides it in his coat. It stays where it is until you have cut him twice; then it moves, and for an instant you can see where to
//   walks   III  nobody shows it. It takes one step with every blow: hips, foot, sword, hips ..  After every blow you are shown where it was. Half-way he turns the way round
//   pulled  IV   any of the three, in any order, and it turns red only when it speaks
//   jumps   V    it is tied for all to see, and in the middle of the blow he hands it to another
//   words   VI   tied, but the words are gone from your buttons and lie as well: on each a word and a sign, and the red one of the two is true
//   yours   VII  now you lie. You show him one blow; he believes it or he does not, and his hips tell you which (they are honest now: he is busy). Then you throw another before yours falls.
//                What you show and really throw makes him believe you again; what you do not makes him slower to believe
(function (R) {
  'use strict';
  var W = R.Watch, KS = W.KS, ANSWER = W.ANSWER, X = R.LiarWatch = { on: false }, PARTS = X.PARTS = ['hip', 'foot', 'sword'];
  // seconds at pace 1. step: from one story to the next; form: until a story can be read; swing: after the last one began; fall: until it lands; deep: how long the best answer is open
  var T = X.T = { step: 0.46, form: 0.3, swing: 0.62, fall: 0.3, deep: 0.5, jump: 0.2, show: 0.3, commit: 0.34, yours: 1.0 };
  // hp: your health in this room; cuts: how much thread it holds; pace: how much longer than T; per: how much quicker with every cut (of the whole room); hurt, shot: what his blow and his bullet cost
  X.STAGES = [
    { id: 'morning', red: 'tied', hp: 8, cuts: 10, pace: 1.35, per: 0.2, hurt: 2, shot: 3, gun: 0, twin: 0, mix: 0, breath: [0.5, 1.2] },
    { id: 'cloth', red: 'hidden', hp: 8, cuts: 14, pace: 1.25, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0, mix: 0, breath: [0.45, 1.3] },
    { id: 'windows', red: 'walks', hp: 8, cuts: 14, pace: 1.2, per: 0.25, hurt: 2, shot: 3, gun: 0.12, twin: 0.3, mix: 0, breath: [0.3, 1.2] },
    { id: 'strings', red: 'pulled', hp: 8, cuts: 14, pace: 1.08, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0.3, mix: 1, breath: [0.15, 1.3] },
    { id: 'house', red: 'jumps', hp: 8, cuts: 14, pace: 1.18, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0.3, mix: 0.5, breath: [0.15, 1.2] },
    { id: 'words', red: 'words', hp: 8, cuts: 14, pace: 1.35, per: 0.25, hurt: 2, shot: 3, gun: 0.14, twin: 0.2, mix: 0, breath: [0.2, 1.0] },
    { id: 'yours', red: 'yours', hp: 7, cuts: 14, pace: 0.98, per: 0.3, hurt: 2, shot: 3, gun: 0, twin: 0, mix: 0, breath: [0.2, 0.5] }];
  function pick(d, l) { return l[Math.floor(d() * l.length)]; }
  function not(l, a) { return l.filter(function (q) { return q !== a; }); }
  function mixed(d, l) { var r = l.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(d() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  // o: { hp, cuts, slow, seen: the last blows }. at: which part the red is on now; left: blows or cuts until it moves; way: which way round it walks; luck: how long since the gun; believe: 0..1 in VII
  X.start = function (i, o) {
    var s = X.STAGES[i], F = { v: 1, i: i, stage: i + 1, turn: 0, hp: s.hp, max: s.hp, cuts: s.cuts, all: s.cuts, slow: 1, at: i ? null : 'hip', left: 2, way: 1, luck: 0, trust: { hip: 0, foot: 0, sword: 0 }, believe: 0.75, last: '', before: '', seen: [], now: null, over: null }, k;
    for (k in o || {}) F[k] = o[k]; F.max = F.hp; F.all = F.cuts; return F;
  };
  X.pace = function (F) { var s = X.STAGES[F.i]; return F.slow * (s.pace - s.per * (1 - F.cuts / F.all)); };
  // Where the red goes next. He takes it away from where you cut him last
  function away(F, d, no) { var l = not(PARTS, no); return F.trust[l[0]] === F.trust[l[1]] || d() < 0.4 ? pick(d, l) : F.trust[l[0]] < F.trust[l[1]] ? l[0] : l[1]; }
  X.move = function (F, d) {
    var s = X.STAGES[F.i], a = F.at;
    if (s.red === 'walks') { if (!a) return (F.at = pick(d, PARTS)); if (F.cuts * 2 <= F.all && F.way > 0) F.way = -1; return (F.at = PARTS[(PARTS.indexOf(a) + F.way + 3) % 3]); }
    if (s.red === 'pulled' || s.red === 'words' || s.red === 'jumps') return (F.at = away(F, d, d() < 0.75 ? a : null) || a);
    if (!a) return (F.at = pick(d, PARTS)); if (F.left <= 0) { F.at = away(F, d, a); F.left = 2; return F.at; } return a;
  };
  // The blow that comes now. Settled before you see any of it
  X.begin = function (F, d) {
    var s = X.STAGES[F.i], p = X.pace(F), was = F.at, l, b, k, o, j; if (F.now) return F.now;
    if (s.red === 'yours') return (F.now = { yours: true, s: p, rest: s.breath[0] + (s.breath[1] - s.breath[0]) * d(), n: F.turn });
    b = { gun: F.turn > 1 && F.luck > 1 && d() < s.gun * Math.min(3, F.luck / 2), s: p, thread: s.red, jump: null, words: null, say: {}, at: {}, from: was, n: F.turn };
    if (b.gun) F.luck = 0; else { F.luck++; X.move(F, d); } b.moved = !b.gun && was !== F.at; b.true = b.gun ? null : F.at;
    k = pick(d, F.last === F.before && F.last ? not(KS, F.last) : KS); l = mixed(d, not(KS, k)); if (d() < s.twin) l[1] = l[0];      // twin: the two liars say the same
    o = b.order = d() < s.mix ? mixed(d, PARTS) : PARTS.slice(); j = 0;
    PARTS.forEach(function (q) { b.say[q] = q === b.true ? k : l[j++] || k; }); o.forEach(function (q, i) { b.at[q] = i * T.step * p; });
    if (s.red === 'jumps' && !b.gun && d() < 0.7) { b.jump = { to: b.true, from: pick(d, not(PARTS, b.true)), t: (T.step * (1 + (d() < 0.5 ? 1 : 0)) + T.jump) * p }; }
    b.real = b.gun ? null : k; b.know = b.gun ? T.step * p : b.at[b.true] + T.form * p; if (b.jump) b.know = Math.max(b.know, b.jump.t + 0.12 * p);
    b.swing = Math.max(T.step * 2 + T.swing, 0) * p; if (b.know + 0.42 * p > b.swing) b.swing = b.know + 0.42 * p; b.hit = b.swing + T.fall * p; b.rest = s.breath[0] + (s.breath[1] - s.breath[0]) * d();
    if (s.red === 'words') b.words = X.words(d, F.turn); if (!b.gun) { F.before = F.last; F.last = k; } return (F.now = b);
  };
  // VI. What stands on each of your three places: { k: what it really throws, word, sign, red: 'word'|'sign' }. Every kind is there once; the other of the two says something else
  X.words = function (d) { var l = mixed(d, KS), f = mixed(d, KS), i; for (i = 0; i < 9 && l.some(function (k, j) { return k === f[j]; }); i++) f = mixed(d, KS); if (i >= 9) f = [l[1], l[2], l[0]]; return l.map(function (k, j) { var red = d() < 0.5 ? 'word' : 'sign'; return { k: k, red: red, word: red === 'word' ? k : f[j], sign: red === 'sign' ? k : f[j] }; }); };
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
    if (!b.gun) { if (s.red === 'tied') F.left--; else if (s.red === 'hidden' && r.cut) F.left--; }
    F.seen.push({ say: b.say, true: b.true, won: r.won }); if (F.seen.length > 4) F.seen.shift(); return X.end(F, r);
  };
  X.end = function (F, r) { F.turn++; F.now = null; r.cut = Math.min(F.cuts, r.cut); F.cuts -= r.cut; r.dmg = Math.min(F.hp, r.dmg); F.hp -= r.dmg; if (F.cuts <= 0) F.over = { winner: 'p', k: r.k || 'G' }; else if (F.hp <= 0) F.over = { winner: 'r', k: r.real || 'gun' }; r.over = F.over; return r; };
  // VII. You show k. -> { show, he: what he throws against it, at: when his hips say so, fall: when your blow falls }. He believes you, or he takes you for the liar you are
  X.show = function (F, k, d) {
    var p = X.pace(F), q = { show: k, s: p, faith: d() < F.believe }, a = ANSWER[k]; q.he = q.faith ? a : pick(d, not(KS, a)); q.at = (T.commit + 0.3 * (1 - F.believe)) * p; q.know = q.at + 0.2 * p; q.fall = q.at + T.yours * p; return q;
  };
  // Then you throw k (null: what you showed) at the time t. Too early and he sees it in time
  X.throw = function (F, q, k, t) {
    var s = X.STAGES[F.i], real = k || q.show, honest = real === q.show, early = !honest && t < q.at, he = early ? ANSWER[real] : q.he, r = { yours: true, show: q.show, k: real, real: he, when: early ? 'early' : t < q.know + 0.45 * q.s ? 'deep' : 'late', t: t, q: q, won: null, cut: 0, dmg: 0, ev: [], honest: honest, over: null };
    if (real === ANSWER[he]) { r.won = 'p'; r.cut = r.when === 'deep' && !honest ? 2 : 1; r.ev.push('cut'); } else if (real === he) r.ev.push('aside'); else { r.won = 'r'; r.dmg = s.hurt; r.ev.push('hit'); }
    F.believe = Math.max(0.35, Math.min(0.95, F.believe + (honest ? 0.3 : -0.12))); return X.end(F, r);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
