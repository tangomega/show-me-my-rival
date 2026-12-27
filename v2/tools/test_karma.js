// SHOW ME MY RIVAL 2.0 - karma (v2/src/karma/karma.js) under plain Node: the marks, and the three endings played with a scene of
// straw: what comes back, what it costs, that a mercy needs the thumb and sinks without it.   node v2/tools/test_karma.js
'use strict';
const R = require('./load.js')(); require('../src/karma/karma.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
const K = R.Karma, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
ok(eq(K.marks([]), { S: 0, G: 0, F: 0 }), 'no endings, no marks');
ok(eq(K.marks(['S', 'G', 'S', 'F', 'S']), { S: 3, G: 1, F: 1 }), 'marks count the endings');
ok(K.lean(['S', 'G']) === 'G' && K.lean(['G', 'S', 'S']) === 'S' && K.lean([]) === null, 'the later one leads a tie');
ok(K.colour('S', 0) !== K.colour('S', 1) && K.colour('G', 2) !== K.colour('F', 2), 'a marked blow has its colour');
function play(blow, hold) {                              // hold(t) -> is the thumb down
  let t = 0; const sent = []; R.Bus.on('karma.ending', e => sent.push(e));
  const sc = { F: { p: { hp: 30 }, r: { hp: 0 } }, hud: true, held: false, clock: () => t, stage: { pose() {} } };
  const g = K.ending(sc, { blow, room: 'kiln', endings: ['S'] }); let r = g.next(), n = 0;
  while (!r.done && n++ < 60 * 120) { t += 1 / 60; sc.held = hold(t); if (typeof r.value === 'function') { if (r.value()) r = g.next(); } else r = g.next(); }
  return { out: r.done ? r.value : null, sec: t, hp: sc.F.p.hp, sent, hud: sc.hud, playing: K.playing() };
}
let a = play('S', () => false);
ok(a.out && a.out.blow === 'S' && a.out.cost === null && a.hp === 30 && a.sec < 4, 'a kill costs nothing and is short: ' + JSON.stringify(a.out) + ' ' + a.sec.toFixed(1));
ok(a.sent.length === 1 && eq(a.sent[0].endings, ['S', 'S']) && a.hud === true && !a.playing, 'it says so once, and gives the screen back');
a = play('F', () => false);
ok(a.out && eq(a.out.cost, { side: 'r', hp: 3 }), 'a betrayal takes 3 from it');
a = play('G', () => false);
ok(a.out === null, 'no mercy without the thumb');
a = play('G', t => t > 1.5);
ok(a.out && eq(a.out.cost, { side: 'p', hp: 3 }) && a.hp === 27 && a.sec > 3.5 && a.sec < 6.5, 'a mercy held through costs 3: ' + a.hp + ' ' + a.sec.toFixed(1));
a = play('G', t => t > 1.5 && !(t > 2.5 && t < 3.5));
ok(a.out && a.hp === 27 && a.sec > 6, 'letting go on the way costs time, not more health: ' + a.hp + ' ' + a.sec.toFixed(1));
{ const got = [], st = { wound: v => got.push(v) };
  ok(R.Karma.dress(st, ['S', 'G', 'F', 'S']) === 3 && got[0] === null && got.filter(v => v && v.k === 'gash').length === 2 && got.filter(v => v && v.k === 'hole' && v.at === 'back').length === 1, 'two kills and a betrayal leave two cuts and a hole, a mercy none');
  ok(R.Karma.dress({}, ['S']) === 0, 'a stage without wounds is left alone'); }
console.log(bad ? bad + ' FAILED' : 'karma: all passed'); process.exitCode = bad ? 1 : 0;
