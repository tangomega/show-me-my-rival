// SHOW ME MY RIVAL 2.0 - R.Profile: who the Rival is tonight (pure, plain JSON). The journal prints it (night_journal.js), the fight asks it (night.rule.js): F.mind is one profile, and without one a fight is as it was.
// Every line is a setting in his head, and does exactly what stands beside it:
//   agg   0..3   AGGRESSION   how often he strikes when no habit decides
//   ada   0..2   ADAPTATION   how many times you can beat a habit before he drops it for another. Beaten and not dropped, he may bluff with it
//   mem   0..2   MEMORY       he remembers what you opened your hands with (F.opens, over all rooms of a night), and beats it at the next new hand. It counts as a habit: beat it often enough and he stops
//   com  -1..1   COMPOSURE    what half his health does to his adaptation
//   mor  -2..2   MORALITY     what his hits do while you are down
//   pain -1..2   PAIN         health
//   hurt {S,G,F} INJURIES     a kind that was broken hits 1 softer and he throws it less
//   lie  0|1     TRUST        betrayed: for one room he expects you to know his habits, and beats your answer to them, until you have beaten that twice
// HABITS ARE ALWAYS TRUE, UNTIL HE NOTICES. A habit that held three times in five was played as a coin flip and called unfair. Now it holds every time he has the blow, and is used up instead:
//   so knowing one is worth something once, twice or three times, and hits grow through a hand: when do you spend it?
// HE CHANGES BY WHAT YOU DO (after()): few lines a room, each with its cause. A room adds one thing of its own while you are in it (HERE).
(function (R) {
  'use strict';
  var A = R.Profile = {}, KS = ['S', 'G', 'F'];
  A.RANGE = { agg: [0, 3], ada: [0, 2], mem: [0, 2], com: [-1, 1], mor: [-2, 2], pain: [-1, 2] };
  A.STRIKE = [0.12, 1, 4, 16]; A.TIMES = [2, 1, 1]; A.ROW = [0, 2, 1]; A.HEALTH = [0, 0.15, 0.3, 0.45];
  A.HERE = {
    nave: ['mor', 1], bell: ['mem', 1], kiln: ['agg', 1], wake: ['com', -1], feast: ['agg', 1], moon: ['mem', 1], leak: ['com', -1], stage: ['ada', 1], draught: ['ada', -1], ice: ['com', 1], bridge: ['agg', -1],
    bones: ['mor', -1], oath: ['ada', 1], sundial: ['mem', 1], cloister: ['agg', -1], scales: ['com', 1], auction: ['ada', 1], organ: ['mem', 1], penance: ['mor', 1], hoist: ['agg', 1], quarry: ['mor', -1], fever: ['com', -1], sleeper: ['agg', -1]
  };
  function clamp(k, v) { var r = A.RANGE[k]; return Math.max(r[0], Math.min(r[1], v)); }
  // The options of a fight get his mind and what he can bear
  A.open = function (o, m) { o.mind = m; if (o.hpR) { var n = Math.round(o.hpRMax * A.HEALTH[m.pain + 1]); o.hpR += n; o.hpRMax += n; } if (m.lie) o.turned = true; return o; };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  // The Rival of a night: ordinary but for three lines, drawn from the night's seed
  A.fresh = function (g) { var m = { agg: 1, ada: 0, mem: 0, com: 0, mor: 0, pain: 0, hurt: {}, lie: 0 }, l = ['agg', 'mem', 'com', 'mor', 'pain'], i, k; for (i = 0; i < 3; i++) { k = l.splice(Math.floor(g() * l.length), 1)[0]; m[k] = clamp(k, m[k] + (g() < 0.5 && k !== 'mem' ? -1 : 1)); } return m; };
  // As he is in this room
  A.here = function (m, room) { var q = A.HERE[room], o = copy(m); if (q) o[q[0]] = clamp(q[0], o[q[0]] + q[1]); return o; };
  // What a room made of him. d: { deed, last: the kind he threw last, opens: your openings tonight, drops: habits he dropped, room }. Changes m, returns [[line, from, to, cause, extra]]
  A.after = function (m, d) {
    var out = []; function set(k, by, why) { var a = m[k], b = clamp(k, a + by); if (a === b) return; m[k] = b; out.push([k, a, b, why]); }
    if (m.lie) { m.lie = 0; out.push(['lie', 1, 0, 'time']); }
    if (d.deed === 'break') { if (!m.hurt[d.last]) { m.hurt[d.last] = d.room; out.push(['hurt', null, d.last, 'break']); } set('mor', -1, 'break'); set('agg', 1, 'break'); }
    if (d.deed === 'letup') { set('mor', 1, 'letup'); if (out.length < 2) set('com', 1, 'letup'); }
    if (d.deed === 'betray') { m.lie = 1; out.push(['lie', 0, 1, 'betray']); set('mor', -1, 'betray'); }
    if (d.drops >= 3) set('ada', 1, 'drops'); else if (d.opens && d.opens.length > 2 && d.opens.slice(-3).every(function (k, i, l) { return k === l[0]; })) set('mem', 1, 'opens');
    return out;
  };

  // ------------------------------------------------------------------ in the fight
  function left(F, s) { return R.Night.left(F, s); }
  // WHERE HE SHOWS HIS BLOW AND MAY LIE (night_read.rule.js) the lines keep their names and mean this. The words that say so are in night_read_text.js
  //   agg  the first hit of a round takes 1 less / as ever / 1 more / the first two take 1 more      ada  so many blows in a row that beat him, and he moves his lie (LIE_RUN)
  //   mem  between two rooms his lies stay / one moves / all move      com  under half his health his sign shows by itself / nothing / he cannot be looked at      lie  at two of the three moments
  A.LIE_RUN = [4, 3, 2];
  A.first = function (F) { var a = F.mind.agg; return !F.free || F.watch || F.room === 'nave' ? 0 : a === 0 && F.t === 0 ? -1 : a === 2 && F.t === 0 || a === 3 && F.t < 2 ? 1 : 0; };
  A.hurt = function (F) { return F.mind && half(F, 'r') ? F.mind.com : 0; };
  function half(F, s) { return (F.room === 'nave' ? F[s].steps : F[s].hp) * 2 <= F[s].max; }
  A.down = function (F) { return Math.abs(F.mind.mor) === 2 ? left(F, 'p') < left(F, 'r') : half(F, 'p'); };
  // why a hit of his is not what it would be: [by how much, the words] or null
  A.why = function (F, k) { var m = F.mind, o = []; if (!m) return null; if (m.mor && A.down(F)) o.push((m.mor < 0 ? '1 MORE, ' : '1 LESS, ') + (Math.abs(m.mor) > 1 ? 'YOU ARE LOSING' : 'YOU ARE UNDER HALF')); if (m.hurt[k]) o.push('1 LESS, FOR HIS WOUNDED ' + A.LIMB[k]); return o.length ? o.join('. ') : null; };
  // what is added to a hit of his; w: the hit without it. It never makes a hit nothing
  A.hit = function (F, side, w, k) {
    var m = F.mind, a = 0; if (!m || side !== 'r') return 0; a = A.first(F); if (m.mor && A.down(F)) a += m.mor < 0 ? 1 : -1; if (k && m.hurt[k]) a--; return a < 0 && w + a < 1 ? Math.min(0, 1 - w) : a;
  };
  // how often a habit can still be beaten before he drops it. -1: he no longer drops any. ADVANCED drops at once and lays one trap: the next time that moment comes he beats your answer to the old habit (F.shy)
  A.times = function (F) { var m = F.mind, n = A.TIMES[m.ada]; if (m.com && half(F, 'r')) return m.com < 0 ? -1 : Math.max(1, n - 1); return n; };
  // A habit he has been beaten on once, but not often enough to drop it, is in doubt: now and then he throws what beats your answer to it. A man who is ahead can afford it, one who is behind cannot. The screen gives the odds before you choose (night_fight.js, strip)
  A.bluff = function (F) { var a = left(F, 'r'), b = left(F, 'p'); return a > b ? [2 / 3, '2 IN 3'] : a < b ? [1 / 4, '1 IN 4'] : [1 / 2, '1 IN 2']; };
  // Betrayed, or with a trap laid, he beats your answer this often; else he does what he always did (or anything, for a trap)
  A.LIE = 2 / 3;
  A.doubt = function (F, h) { if (!F.mind || F.turned || h[0] === 'row' || h[0] === 'trap' || A.times(F) < 0) return false; return F.habits.some(function (q) { return q[0] === h[0] && q[2] > 0; }); };
  // A new hand, you have opened ROW hands alike, and he has not been fooled out of it: the kind he expects
  A.row = function (F) { var m = F.mind, n = m ? A.ROW[m.mem] : 0, l = F.opens, i; if (!n || !F.fresh || F.dumb || l.length < n) return null; for (i = 1; i < n; i++) if (l[l.length - 1 - i] !== l[l.length - 1]) return null; return l[l.length - 1]; };
  A.lean = function (F, k) { var m = F.mind; return (k === 'S' ? A.STRIKE[m.agg] : 1) * (m.hurt[k] ? 0.5 : 1); };
  // A habit was beaten. Returns [situation, what he did, what he does now] if that was once too often
  A.beaten = function (F, h, g) {
    var n = A.times(F), i, q, l, o; if (F.turned) { F.lies = (F.lies || 0) + 1; if (F.lies < 2) return null; F.turned = false; return ['lie', h[2], null]; } if (h[0] === 'row') { F.rowN = (F.rowN || 0) + 1; if (n > 0 && F.rowN >= n) { F.dumb = true; return ['row', h[2], null]; } return null; }
    for (i = 0; i < F.habits.length; i++) { q = F.habits[i]; if (q[0] !== h[0]) continue; q[2] = (q[2] || 0) + 1; if (n < 0 || q[2] < n) return null; o = (q[3] || []).concat(q[1]).slice(-2); l = KS.filter(function (k) { return o.indexOf(k) < 0; }); q = F.habits[i] = [q[0], l[Math.floor(g() * l.length)], 0, o];      // never back to one of the last two that were beaten
      delete F.seen[h[0] + h[2]]; if (F.mind.ada === 2) F.trap = [h[0], KS.filter(function (k) { return R.Night.BEATS[k] === R.Night.ANS[h[2]]; })[0]]; return [h[0], h[2], q[1]]; }
    return null;
  };

  // ------------------------------------------------------------------ the journal's words: [level word, what it does]
  A.NAMES = { agg: 'AGGRESSION', ada: 'ADAPTATION', mem: 'MEMORY', com: 'COMPOSURE', mor: 'MORALITY', pain: 'PAIN', lie: 'TRUST', hurt: 'INJURY' };
  A.ORDER = ['agg', 'ada', 'mem', 'com', 'mor', 'pain', 'lie'];
  A.LIMB = { S: 'SWORD HAND', G: 'LEFT SHOULDER', F: 'RIGHT KNEE' };
  // mildest first; the last word of a line is the one nobody wants to read there. Only words: any of them can be swapped here
  var W = A.WORDS = {
    agg: [['DOCILE', 'EARLY STRIKES: 1 IN 4'], ['REACTIVE', 'EARLY STRIKES: 1 IN 3'], ['PROVOKED', 'EARLY STRIKES: 2 IN 5'], ['UNPROVOKED', 'EARLY STRIKES: 1 IN 2']],
    ada: [['IMPRINTED', 'BEATEN: BLUFFS. TWICE: DROPS'], ['CORRECTIVE', 'DROPS A HABIT BEATEN ONCE'], ['BAITING', 'A BEATEN HABIT TURNS TO BAIT']],
    mem: [['TRANSIENT', 'FORGETS HOW YOU OPEN'], ['RETENTIVE', 'SAME OPENING TWICE: BEATS IT'], ['EIDETIC', 'BEATS YOUR LAST OPENING']],
    com: [['DISSOCIATIVE', 'HURT TO HALF: STOPS NOTICING'], ['REGULATED', 'NOTICES THE SAME WHEN HURT'], ['FLATLINED', 'HURT TO HALF: NOTICES SOONER']],
    mor: [['EXPLOITATIVE', 'WHILE YOU LOSE: HITS 1 MORE'], ['OPPORTUNISTIC', 'YOU UNDER HALF: HITS 1 MORE'], ['INDIFFERENT', 'YOUR WOUNDS CHANGE NOTHING'], ['LENIENT', 'YOU UNDER HALF: HITS 1 LESS'], ['ABSTAINING', 'WHILE YOU LOSE: HITS 1 LESS']],
    pain: [['RESPONSIVE', 'HEALTH: NOT RAISED'], ['HABITUATED', 'HEALTH: A SIXTH MORE'], ['BLUNTED', 'HEALTH: A THIRD MORE'], ['ABSENT', 'HEALTH: NEARLY HALF MORE']], lie: [['EXTENDED', 'DOES NOT EXPECT YOU'], ['REVOKED', 'HIS HABITS LIE, 2 TIMES IN 3']]
  };
  A.HURT = { S: 'TREMOR', G: 'FAVORED', F: 'BUCKLING' };
  A.idle = function (k, v) { return k === 'agg' && v === 1 || k === 'mem' && !v || k === 'com' && !v || k === 'mor' && !v || k === 'pain' || k === 'lie' && !v; };      // a value that does nothing needs no second line
  A.word = function (k, v) { var r = A.RANGE[k]; return W[k][v - (r ? r[0] : 0)]; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
