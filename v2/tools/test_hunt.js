// Unit tests of the hunt's places and its ladder (second tuning). Usage: node v2/tools/test_hunt.js
'use strict';
const R = require('./load.js')(), Rule = R.Rule;
let fails = 0, n = 0;
function eq(a, b, msg) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; console.log('FAIL ' + msg + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }
function ok(c, msg) { eq(!!c, true, msg); }
const room = (res, what) => res.ev.filter(e => e.t === 'room' && e.what === what)[0] || null;
const big = { hpP: 99, hpR: 99, tearAt: 0 }, MINE = ['hunt.walk', 'hunt.road', 'hunt.hands'];

// The words are the form's on every place; a place has a kind, a name and the whole rule in lines.
['hunt.steps'].concat(MINE).forEach(id => eq(Rule.sentences[id].text, 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN BUYS STEPS', id + ' says the form\'s sentence'));
eq(MINE.map(id => Rule.sentences[id].kind), ['steps', 'road', 'hands'], 'kinds');
eq(MINE.map(id => Rule.sentences[id].name), ['THE STEPS', 'THE ROAD YOU BREAK', 'BARE HANDS'], 'names');
MINE.forEach(id => { const L = Rule.sentences[id].lines; ok(L.length <= 8 && L.every(l => l.length <= 28 && l === l.toUpperCase()), id + ': at most 8 lines of 28 capitals'); ok(Rule.sentences[id].sub.length <= 56, id + ' second line fits'); });

// THE STEPS: a Guard or Feint that wins pushes him 1 step and hurts nobody; every win of his is 1 step closer and
// hurts nobody; your Strike is double at 1 step.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 3, gapMax: 9, fresh: 0 } });
  const w = () => Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S'));
  let r = Rule.resolve(F, 'F', 'G'); eq([r.dmg, r.why, F.r.hp, F.room.gap, room(r, 'back')], [0, 'steps', 99, 4, { t: 'room', what: 'back', n: 1, gap: 4 }], 'a Feint that wins: one step, no damage');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, r.dmg, F.p.hp, F.room.gap, room(r, 'closer').n], ['r', 0, 99, 3, 1], 'his Feint wins: no hurt, but he is a step closer (no lost blow is free)');
  r = Rule.resolve(F, 'S', 'G'); eq([r.won, F.room.gap, room(r, 'closer').n], ['r', 2, 1], 'his Guard stops your Strike: one step closer');
  eq(w(), 4, 'at 2 steps the Strike weighs what the hand says');
  r = Rule.resolve(F, 'F', 'S'); eq([r.won, r.dmg, F.p.hp, F.room.gap, room(r, 'caught')], ['r', 0, 99, 1, null], 'his Strike lands: it does not hurt, he is at 1 step');
  eq(w(), 5 * 2, 'at 1 step the Strike is double');
  r = Rule.resolve(F, 'S', 'F'); eq([r.won, r.dmg, F.r.hp, F.room.gap, room(r, 'back')], ['p', 10, 89, 1, null], 'it lands: 10, and he stays where he is');
})();
// On the core with LET GO (rule sheet 7): in the hunt nobody lets go. His last blow is the one he holds; you never hold just one.
(function () {
  if (!Rule.lets) return;
  MINE.forEach(id => {
    const F = Rule.newFight({ sentence: id, cfg: big });
    for (let i = 0; i < 5; i++) F.r.slots[i].spent = true;
    eq(Rule.legal(F, 'r'), [F.r.slots[5].k], id + ': with one blow left he throws that blow');
    ok(!['S', 'G', 'F'].some(k => Rule.lets(F, 'r', k) || Rule.lets(F, 'p', k)), id + ': nobody may let go');
    F.room.letgo = 1; ok(Rule.legal(F, 'r').length === 3, id + ': room.letgo gives the core\'s LET GO back');
  });
})();
// One kind left in your hand: a new hand, at once. No blow of yours is ever forced.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 3, gapMax: 9 } });
  Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'F', 'G');
  eq([Rule.live(F, 'p'), Rule.legal(F, 'p').length], [3, 2], 'three blows left, two kinds');
  const r = Rule.resolve(F, 'F', 'G');
  eq([Rule.live(F, 'p'), F.p.thrown, Rule.legal(F, 'p').length, r.ev.filter(e => e.t === 'refill' && e.side === 'p').length, Rule.live(F, 'r')], [6, 0, 3, 1, 2], 'only Strikes were left: your hand is new, his is not');
  const rng = R.RNG.create(3); let forced = 0;
  for (let g = 0; g < 30; g++) { const G = Rule.newFight({ sentence: MINE[g % 3], r: { hp: 20 } }); while (!G.over && G.turn < 300) { const a = Rule.legal(G, 'p'), b = Rule.legal(G, 'r'); if (a.length < 2) forced++; Rule.resolve(G, a[rng.int(a.length)], b[rng.int(b.length)]); } }
  eq(forced, 0, 'no forced blow in 30 random fights');
})();
// Caught: the beating, a tear on the kind you threw, he stands over you. The tap: only the braced part, mended, far.
(function () {
  const mk = o => Rule.newFight(Object.assign({ sentence: 'hunt.road', cfg: big, room: { gap: 1, gapMax: 5, braced: 10, beat: 15, land: 1, tear: 1 } }, o || {}));
  const F = mk(); let r = Rule.resolve(F, 'F', 'S'), c = room(r, 'caught');
  eq([c.n, c.beat, c.braced, c.pin, c.k], [1, 15, 10, false, 'F'], 'event caught says which beating');
  eq([F.p.hp, F.p.tears.F, F.room.gap, room(r, 'run').gap], [99 - 15, 1, 1, 1], 'until the tap: 15, the Feint torn, he is at 1 step');
  eq(F.room.pend, { k: 'F', beat: 15, back: 5, n: 1, pin: false }, 'the tap is waiting');
  eq(R.Hunt.press(F, true), { ok: true, k: 'F', mended: true, healed: 5, gap: 5 }, 'tap in time');
  eq([F.p.hp, F.p.tears.F, F.room.gap, F.room.pend], [89, 0, 5, null], 'only 10, mended, and you landed far');
  eq(R.Hunt.press(F, true), null, 'one tap a beating');
  const G = mk(); Rule.resolve(G, 'F', 'S'); eq(R.Hunt.press(G, false), { ok: false, k: 'F', mended: false, healed: 0, gap: 1 }, 'tap missed');
  eq([G.p.hp, G.p.tears.F, G.room.gap], [84, 1, 1], 'missed: 15, torn, he stands over you');
  const H = mk(); Rule.resolve(H, 'F', 'S'); Rule.resolve(H, 'G', 'S'); eq([H.room.pend, R.Hunt.press(H, true)], [null, null], 'a tap not made before the next exchange is gone');
  const K = mk({ p: { hp: 10 } }); r = Rule.resolve(K, 'F', 'S'); eq([K.over && K.over.winner, K.room.pend, R.Hunt.press(K, true)], ['r', null, null], 'the braced beating can kill, and then there is no tap');
  const L = mk({ p: { hp: 12 } }); Rule.resolve(L, 'F', 'S'); eq([L.p.hp, L.over], [1, null], 'the part the tap saves never takes the last point');
  R.Hunt.press(L, true); eq(L.p.hp, 2, 'tapped: 12 less 10');
  // the first step's own sentence keeps no pend: the screen names the beating
  const S = Rule.newFight({ sentence: 'hunt.steps', cfg: big, room: { gap: 1, beat: 6, back: 3 } });
  Rule.resolve(S, 'F', 'S'); const o = R.Hunt.press(S, true, { k: 'F', beat: 6 }); eq([o.ok, o.k, o.mended, o.healed], [true, 'F', true, 3], 'press on hunt.steps');
})();
// The third tuning's defaults: caught costs 18 and you run, the tap makes it 12, nothing is torn; an even tie is nobody's.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 1 } });
  eq([Rule.tieWinner(F, 'S'), Rule.resolve(F, 'S', 'S').won, F.room.gap], [null, null, 1], 'same blow, equal count: nobody wins, nobody moves');
  Rule.resolve(F, 'G', 'F'); eq(Rule.tieWinner(F, 'G'), 'p', 'fewer of that kind left still takes the tie');
  const G = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 1 } }); Rule.resolve(G, 'F', 'S');
  eq([G.p.hp, G.p.tears.F, G.room.gap], [99 - 18, 0, 4], 'caught: 18, nothing torn, you ran to the far end');
  R.Hunt.press(G, true); eq([G.p.hp, G.room.gap], [99 - 12, 4], 'tap in time: only 12');
  const H = Rule.newFight({ sentence: 'hunt.hands', cfg: big, room: { gap: 1, gapStart: 1, gapMax: 1 } });
  Rule.resolve(H, 'G', 'S'); eq(H.room.gap, 1, 'sash of 1: a won Guard only holds him off');
  eq(Rule.sentenceOf(H).linesFor(H)[2], 'OTHER WINS ONLY HOLD HIM OFF', 'and the line says so');
})();
// THE ROAD: a Strike that lands breaks a step for good, down to the road's floor.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: { gap: 5, gapStart: 5, gapMax: 5, roadMin: 3, fresh: 0 } });
  let r = Rule.resolve(F, 'S', 'F'); eq([r.dmg, F.room.gapMax, F.room.gap], [1, 4, 4], 'a landed Strike breaks a step: the road is 4 and so is the gap');
  eq(room(r, 'break'), { t: 'room', what: 'break', gapMax: 4, gap: 4, n: 1 }, 'event break');
  r = Rule.resolve(F, 'S', 'F'); eq([r.dmg, F.room.gapMax], [2, 3], 'second Strike, road 3');
  r = Rule.resolve(F, 'G', 'S'); eq([F.room.gap, room(r, 'back').n], [3, 0], 'steps bought never pass the road that is left');
  Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'F', 'G'); Rule.resolve(F, 'F', 'G');
  r = Rule.resolve(F, 'S', 'F'); eq([F.room.gapMax, room(r, 'break')], [3, null], 'the road never breaks below its floor');
})();
// BARE HANDS: the sash is 2 steps, the beating ends in a pin, the tap gets you to the end of the sash.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.hands', cfg: big });
  eq([F.room.gap, F.room.gapMax, F.room.braced, F.room.beat], [2, 2, 12, 18], 'you start at the end of the sash');
  let r = Rule.resolve(F, 'G', 'S'); eq([F.room.gap, room(r, 'back').n, !!room(r, 'pull')], [2, 0, true], 'a won Guard at the end of the sash: it goes taut');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, F.room.gap], ['r', 1], 'his Feint wins: 1 step');
  eq(Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S')), 3 * 2, 'at 1 step the Strike is double');
  r = Rule.resolve(F, 'F', 'S'); eq([room(r, 'caught').pin, F.room.pend.pin, room(r, 'pull').gap, room(r, 'run'), F.room.gap], [true, true, 2, null, 2], 'caught in his hands: a pin');
  eq([R.Hunt.press(F, true).gap, F.room.gap, F.p.hp], [2, 2, 99 - 12], 'the bridge: out to the end of the sash for 12');
})();
// THE GOALS: he cannot be hurt; which blow lands decides. Doors, the grip, the debt.
(function () {
  const mk = (id, room) => Rule.newFight({ sentence: id, cfg: { hpP: 99 }, room: Object.assign({ gapMax: 9, gapStart: 5 }, room) }), now = R.Hunt.now;
  let F = mk('hunt.doors', { plan: 'GF' }), r;
  eq([now(F), Rule.weightOf(F, 'p', 'S')], ['DOOR 1 OF 2: GUARD', 0], 'the first door is shown, no blow has a number');
  r = Rule.resolve(F, 'F', 'G'); eq([F.room.done, F.r.hp, F.room.gap, room(r, 'goal')], [0, F.r.max, 6, null], 'a win of another kind pushes him and opens nothing');
  r = Rule.resolve(F, 'G', 'S'); eq([room(r, 'goal'), F.room.gap, now(F)], [{ t: 'room', what: 'goal', goal: 'DOOR', n: 1, of: 2, k: 'G' }, 9, 'DOOR 2 OF 2: FEINT'], 'the door opens and he is at the far end');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, F.p.hp, F.room.gap], ['r', 99, 8], 'his win: a step, no hurt');
  r = Rule.resolve(F, 'F', 'G'); eq([F.over, r.over && r.over.by, now(F)], [{ winner: 'p', finisher: 'F', turn: 4, by: 'room' }, 'room', 'DONE'], 'the last door wins the stage with that blow');
  F = mk('hunt.debt', { plan: 'DD', breaks: 1, roadMin: 2 });
  eq(now(F), 'DEBT 1 OF 2: NOT HIT YET', 'nothing to pay back yet');
  Rule.resolve(F, 'G', 'S'); eq([F.room.done, R.Hunt.want(F)], [0, null], 'a win before he has beaten you pays nothing');
  r = Rule.resolve(F, 'S', 'G'); eq([room(r, 'owed').k, now(F)], ['G', 'DEBT 1 OF 2: GUARD'], 'his Guard beat you: you owe a Guard');
  r = Rule.resolve(F, 'G', 'F'); eq([room(r, 'owed').k, R.Hunt.want(F)], ['F', 'F'], 'his Feint beat you since: the newer debt stands');
  r = Rule.resolve(F, 'F', 'G'); eq([room(r, 'goal').goal, F.room.gapMax, F.room.gap, now(F)], ['DEBT', 8, 8, 'DEBT 2 OF 2: NOT HIT YET'], 'paid back: the road is a step shorter, he is closed again');
  F = mk('hunt.grip', { plan: 'T' });
  Rule.resolve(F, 'G', 'S'); eq(now(F), 'KNOT 1 OF 1: GUARD AGAIN', 'a landed Guard waits for its second');
  Rule.resolve(F, 'S', 'G'); eq(R.Hunt.want(F), 'G', 'a blow you lose does not count against it');
  r = Rule.resolve(F, 'F', 'G'); eq([room(r, 'mark').k, R.Hunt.want(F)], ['F', 'F'], 'another kind that lands takes its place');
  F = mk('hunt.lure', { plan: 'L', gapStart: 2, gapMax: 3 });
  r = Rule.resolve(F, 'S', 'F'); eq([F.room.done, F.room.gap, now(F)], [0, 3, 'LURE 1 OF 1: LET HIM COME'], 'a win while he is far counts nothing and pushes him');
  Rule.resolve(F, 'S', 'G'); Rule.resolve(F, 'G', 'F'); eq([F.room.gap, now(F)], [1, 'LURE 1 OF 1: ANY WIN'], 'let come: one step away');
  r = Rule.resolve(F, 'F', 'G'); eq([r.over && r.over.winner, room(r, 'goal').goal], ['p', 'LURE'], 'any win at one step counts');
  F = mk('hunt.turn', { plan: 'CC', gapStart: 3, gapMax: 3, push: 1 });
  r = Rule.resolve(F, 'S', 'F'); eq([room(r, 'near').gap, now(F)], [2, 'HIS STRIKE TURNS HIM'], 'your win brings you closer, and names the kind that turns him');
  r = Rule.resolve(F, 'S', 'G'); eq([room(r, 'away').gap, F.p.hp, F.room.lastK], [3, 99, 'S'], 'his win with another kind: he gets away, no hurt');
  r = Rule.resolve(F, 'F', 'S'); eq([!!room(r, 'turns'), !!room(r, 'caught'), F.p.hp, F.room.gap, F.room.lastK], [true, true, 81, 3, ''], 'the kind you landed last beats you: he turns, the beating');
  F = mk('hunt.turn', { plan: 'C', gapStart: 1, gapMax: 3 }); r = Rule.resolve(F, 'G', 'S'); eq([room(r, 'yours').n, r.over.winner], [1, 'p'], 'at one step a win has him');
  F = mk('hunt.doors', { plan: 'S', gapStart: 1, gapMax: 2 }); r = Rule.resolve(F, 'F', 'S');
  eq([F.p.hp, F.room.gap, F.room.pend.back, R.Hunt.press(F, true).healed, F.p.hp], [81, 2, 6, 6, 87], 'the beating and its tap are the hunt\'s own');
})();
// Bounds over random play: gap in 0..gapMax, road never under its floor, sash never over 2, tears only by beatings.
(function () {
  const rng = R.RNG.create(7); let bad = 0, fights = 0;
  R.Hunt.STEPS.forEach(function (d) {
    for (let g = 0; g < 40; g++) {
      const F = Rule.newFight({ sentence: d.sentence, room: d.room, cfg: { tearAt: 0 }, r: { hp: 20 } }), floor = F.room.roadMin, road = F.room.road; fights++;
      while (!F.over && F.turn < 600) {
        const a = Rule.legal(F, 'p'), b = Rule.legal(F, 'r'), h0 = F.p.hp, res = Rule.resolve(F, a[rng.int(a.length)], b[rng.int(b.length)]), r = F.room;
        if (r.gap < 0 || r.gap > r.gapMax || r.gapMax < floor || r.gapMax > road || r.gapStart > r.gapMax) bad++;
        if (R.Hunt.kinds[d.sentence] === 'hands' && r.gap > 2) bad++;
        if (!r.breaks && r.gapMax !== road) bad++;
        if (r.gap === 0) bad++;                                              // at no steps there is always a beating
        if (F.p.hp < h0 && !room(res, 'caught')) bad++;                      // only the beating hurts you
        if (res.won === 'r' && !room(res, 'closer') && !(d.sentence === 'hunt.turn' && (room(res, 'away') || room(res, 'turns')))) bad++;                  // a blow that loses always costs a step
        if (F.p.tears.S + F.p.tears.G + F.p.tears.F > r.caught) bad++;
        if (room(res, 'caught')) R.Hunt.press(F, rng.next() < 0.7);
      }
      if (!F.over) bad++;
    }
  });
  eq(bad, 0, 'bounds hold in ' + fights + ' random fights');
})();
// "It cannot kill before the rule has been seen once" belongs to step 1 only.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.steps', p: { hp: 3 }, room: { gap: 1 } });
  Rule.resolve(F, 'F', 'S'); eq([F.p.hp, F.over], [1, null], 'step 1 leaves the last point before the rule was seen');
  MINE.forEach(id => { const G = Rule.newFight({ sentence: id, p: { hp: 3 }, room: { gap: 1 } }); Rule.resolve(G, 'F', 'S'); eq(G.over && G.over.winner, 'r', id + ' can kill at once'); });
  const T = Rule.newFight({ sentence: 'hunt.road', p: { hp: 3 }, room: { gap: 1, teach: 1 } }); Rule.resolve(T, 'F', 'S'); eq(T.p.hp, 1, 'unless a step asks for it (teach)');
})();
// The ladder: seven steps, in the order of places, each with a screen id; a pure run reaches the seventh; the lines
// a sentence shows are true on every step that uses it.
(function () {
  const st = R.Seven.form('hunt').steps, kinds = st.map(s => R.Hunt.kinds[s.sentence]);
  eq(kinds, ['steps', 'steps', 'road', 'hands', 'road', 'hands', 'turn'], 'order of places');
  eq(st.map(s => s.fight), ['hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt6', 'hunt7'], 'fight ids');
  const plan = R.Seven.of(['S', 'S', 'S', 'S', 'S', 'S']);
  for (let i = 1; i <= 7; i++) {
    const s = R.Seven.stage(plan, i); eq([s.missing, s.opts.sentence], [false, st[i - 1].sentence], 'stage ' + i + ' is the ladder\'s');
    const F = Rule.newFight(s.opts); eq([F.p.hp, F.p.tears], [30, { S: 0, G: 0, F: 0 }], 'stage ' + i + ' starts whole');
    const L = R.Hunt.lines(F), x = i > 5 ? 3 : 0; ok(L.length <= 8 && L.every(l => l.length <= 28 && l === l.toUpperCase()), 'stage ' + i + ': at most 8 lines of 28 capitals');
    ok(L.includes(i === 6 ? 'HIS EVERY WIN CATCHES YOU:' : i === 7 ? 'HIS WINS: 2 FURTHER, MAX 3' : 'HIS WINS BRING HIM 1 CLOSER'), 'stage ' + i + ': what his wins do');
    if (i === 1) ok(L.includes('CAUGHT AT 0: LOSE 18 AND RUN') && L.includes('TAP IN TIME: LOSE ONLY 12'), 'stage 1: what a beating costs');
    else ok(L.includes(i > 5 ? (i === 6 ? 'THAT IS -11, WITH A TAP -8' : 'THAT IS -21, WITH A TAP -15') : 'CAUGHT AT 0: -18, TAP -12'), 'stage ' + i + ': what a beating costs (six kills: 3 more in stages 6 and 7)');
  }
  eq(R.Seven.stage(plan, 4).opts.r.hp, st[3].hpR, 'his health is the step\'s own');
  ok(st.every(s => s.sentence !== 'hunt.steps'), 'no step uses the first tuning\'s sentence');
  eq(st.map(s => s.room.plan || ''), ['', 'GFS', 'DD', 'LL', 'GDL', 'LLLL', 'CC'], 'no two stages ask for the same');
})();
console.log(fails ? fails + ' of ' + n + ' FAILED' : 'hunt: all ' + n + ' checks pass');
process.exit(fails ? 1 : 0);
