// Unit tests of the hunt's later places and its ladder. Usage: node v2/tools/test_hunt.js
'use strict';
const R = require('./load.js')(), Rule = R.Rule;
let fails = 0, n = 0;
function eq(a, b, msg) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; console.log('FAIL ' + msg + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }
function ok(c, msg) { eq(!!c, true, msg); }
const room = (res, what) => res.ev.filter(e => e.t === 'room' && e.what === what)[0] || null;
const big = { hpP: 99, hpR: 99, tearAt: 0 };

// The words are the form's on every place; the place is a kind and one second line.
['hunt.steps', 'hunt.walk', 'hunt.road', 'hunt.hands'].forEach(id => eq(Rule.sentences[id].text, 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN BUYS STEPS', id + ' says the form\'s sentence'));
eq([Rule.sentences['hunt.road'].kind, Rule.sentences['hunt.hands'].kind, Rule.sentences['hunt.walk'].kind], ['road', 'hands', 'steps'], 'kinds');
ok(Rule.sentences['hunt.road'].sub.length <= 56 && Rule.sentences['hunt.hands'].sub.length <= 56, 'second lines fit two lines of 28');

// The numbers these checks were written on (one step a win, every blow of his closes, no fading): the old defaults,
// named here so the hooks stay tested whatever the ladder's numbers are.
const OLD = { byW: 0, strikeOnly: 0, chip: 1, chipS: 1, lunge: 0, fade: 0, near: 1, far: 5, gap: 4, gapStart: 4, gapMax: 5, beat: 6 };
const old = o => Object.assign({}, OLD, o);
// THE ROAD: a Guard that wins buys steps and does no damage; a Strike that lands hurts and breaks a step for good.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: old({ gap: 4, gapStart: 4, gapMax: 5, roadMin: 3, near: 2 }) });
  let r = Rule.resolve(F, 'G', 'S'); eq([r.dmg, r.why, F.r.hp, F.room.gap], [0, 'steps', 99, 5], 'a won Guard buys a step, no damage');
  eq(room(r, 'back'), { t: 'room', what: 'back', n: 1, gap: 5 }, 'event back');
  eq(Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S')), 2, 'at the far end a Strike weighs what the hand says');
  r = Rule.resolve(F, 'S', 'F'); eq([r.dmg, F.room.gapMax, F.room.gap], [2, 4, 4], 'a landed Strike breaks a step: the road is 4 and so is the gap');
  eq(room(r, 'break'), { t: 'room', what: 'break', gapMax: 4, gap: 4, n: 1 }, 'event break');
  eq(Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S')), 3 + 2 * 1, 'one step nearer than 5: the Strike is 2 heavier');
  r = Rule.resolve(F, 'S', 'F'); eq([r.dmg, F.room.gapMax], [5, 3], 'second Strike, heavier, road 3');
  Rule.resolve(F, 'F', 'G'); Rule.resolve(F, 'F', 'G'); Rule.resolve(F, 'G', 'S');        // hands come back
  eq(F.room.gap, 3, 'steps bought never pass the road that is left');
  r = Rule.resolve(F, 'S', 'F'); eq([F.room.gapMax, room(r, 'break')], [3, null], 'the road never breaks below its floor');
})();
// His Guard and Feint hurt half (rounded up); every blow of his that lands brings him a step closer (old numbers).
(function () {
  const F = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: old({ gap: 4, gapStart: 4, chip: 0.5 }) });
  Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'G', 'S');
  let r = Rule.resolve(F, 'S', 'G'); eq([r.won, r.dmg, F.room.gap], ['r', 2, 4], 'his third blow, a Guard: 3 halves to 2, and he is a step closer');
  ok(room(r, 'closer'), 'event closer');
})();
// THE HUNT'S OWN NUMBERS (the defaults): steps go by weight, only his Strike closes, his Guard lets him in 2,
// the nearer he is the harder you hit, further it fades.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 3, gapStart: 3, gapMax: 9 } });
  const w = () => Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S'));
  eq(w(), 1, 'at 3 steps the Strike weighs what the hand says');
  let r = Rule.resolve(F, 'F', 'G'); eq([r.dmg, F.room.gap, room(r, 'back').n], [0, 4, 1], 'first blow, a Feint that wins: its weight (1) in steps');
  eq(w(), 1, 'a step further the Strike fades by 2, never under 1');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, r.dmg, F.p.hp, F.room.gap, room(r, 'closer')], ['r', 0, 99, 4, null], 'his Feint wins: it wastes your Guard, no hurt, no step');
  r = Rule.resolve(F, 'S', 'G'); eq([r.won, F.room.gap, room(r, 'closer').n], ['r', 2, 2], 'his Guard stops your Strike: he is let in 2 steps');
  eq(w(), 4 + 2, 'a step nearer than 3: the Strike is 2 heavier');
  r = Rule.resolve(F, 'G', 'S'); eq([r.dmg, F.room.gap, room(r, 'back').n], [0, 6, 4], 'fourth blow, a Guard that wins: 4 steps');
  r = Rule.resolve(F, 'F', 'S'); eq([r.won, r.dmg, F.room.gap, room(r, 'closer').n, room(r, 'caught')], ['r', 3, 1, 5, null], 'his Strike of 5 lands: half hurt (3), 5 steps closer');
  r = Rule.resolve(F, 'S', 'F'); eq([r.won, r.dmg], ['p', 9 + 4], 'your last blow, a Strike at 1 step: 9 and 4');
  const G = Rule.newFight({ sentence: 'hunt.walk', cfg: big, room: { gap: 2 } });
  Rule.resolve(G, 'G', 'F'); r = Rule.resolve(G, 'F', 'S'); eq([room(r, 'caught').beat, G.p.hp, G.room.gap], [12, 99 - 1 - 12, 3], 'his Strike of 2 from 2 steps: caught, a beating of 12, you run to 3');
})();
// Caught: a beating, a tear on the kind you threw, the run. The press mends it and gives health back.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: old({ gap: 1, gapStart: 3, gapMax: 5, beat: 8, back: 4 }) });
  let r = Rule.resolve(F, 'F', 'S'), c = room(r, 'caught');
  eq([c.n, c.beat, c.pin, c.k], [1, 8, false, 'F'], 'event caught says which beating');
  eq([F.p.hp, F.p.tears.F, F.room.gap, room(r, 'run').gap], [99 - 1 - 8, 1, 3, 3], 'beating of 8, the Feint is torn, you run to 3');
  eq(F.room.pend, { k: 'F', beat: 8, n: 1, pin: false }, 'the press is waiting');
  eq(R.Hunt.press(F, true), { ok: true, k: 'F', mended: true, healed: 4 }, 'press in time');
  eq([F.p.hp, F.p.tears.F, F.room.pend], [94, 0, null], 'mended and 4 back');
  eq(R.Hunt.press(F, true), null, 'one press a beating');
  const G = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: old({ gap: 1, beat: 8 }) });
  Rule.resolve(G, 'F', 'S'); eq(R.Hunt.press(G, false), { ok: false, k: 'F', mended: false, healed: 0 }, 'press missed');
  eq([G.p.hp, G.p.tears.F], [90, 1], 'missed: nothing back');
  const H = Rule.newFight({ sentence: 'hunt.road', cfg: big, room: old({ gap: 1, beat: 8 }) });
  Rule.resolve(H, 'F', 'S'); Rule.resolve(H, 'G', 'S'); eq([H.room.pend, R.Hunt.press(H, true)], [null, null], 'a press not made before the next exchange is gone');
  const K = Rule.newFight({ sentence: 'hunt.road', p: { hp: 5 }, room: old({ gap: 1, beat: 8 }) });
  r = Rule.resolve(K, 'F', 'S'); eq([K.over && K.over.winner, K.room.pend, R.Hunt.press(K, true)], ['r', null, null], 'a beating can kill, and then there is no press');
  // the first step's own sentence keeps no pend: the screen names the beating
  const S = Rule.newFight({ sentence: 'hunt.steps', cfg: big, room: { gap: 1, beat: 6, back: 3 } });
  Rule.resolve(S, 'F', 'S'); eq(R.Hunt.press(S, true, { k: 'F', beat: 6 }), { ok: true, k: 'F', mended: true, healed: 3 }, 'press on hunt.steps');
})();
// BARE HANDS: the sash is 3 steps, only his Strike pulls you in, the beating ends in a pin.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.hands', cfg: big });
  eq([F.room.gap, F.room.gapMax], [3, 3], 'you start at the end of the sash');
  let r = Rule.resolve(F, 'G', 'S'); eq([F.room.gap, room(r, 'back').n, !!room(r, 'pull')], [3, 0, true], 'a won Guard at the end of the sash: it goes taut');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, F.room.gap], ['r', 3], 'his Feint wins and does not pull you in');
  r = Rule.resolve(F, 'F', 'S'); eq([!!room(r, 'caught'), F.room.gap], [true, 3], 'his Strike does: his third blow, 3 steps, and he has you');
  const N = Rule.newFight({ sentence: 'hunt.hands', cfg: big, room: { gap: 2 } });
  eq(Rule.weight(N, 'p', Rule.slotOf(N, 'p', 'S')), 1 + N.room.near, 'nearer, the Strike is heavier');
  const G = Rule.newFight({ sentence: 'hunt.hands', cfg: big, room: { gap: 1 } });
  r = Rule.resolve(G, 'F', 'S'); eq([room(r, 'caught').pin, G.room.pend.pin, room(r, 'pull').gap, room(r, 'run')], [true, true, 3, null], 'caught in his hands: a pin, then the sash length again');
})();
// Bounds over random play: gap in 0..gapMax, road never under its floor, sash never over 2, tears only by beatings.
(function () {
  const rng = R.RNG.create(7); let bad = 0, fights = 0;
  R.Hunt.STEPS.slice(1).forEach(function (d) {
    for (let g = 0; g < 40; g++) {
      const F = Rule.newFight({ sentence: d.sentence, room: d.room, cfg: { tearAt: 0 }, r: { hp: 20 } }), floor = F.room.roadMin, road = F.room.road; fights++;
      while (!F.over && F.turn < 600) {
        const a = Rule.legal(F, 'p'), b = Rule.legal(F, 'r'), res = Rule.resolve(F, a[rng.int(a.length)], b[rng.int(b.length)]), r = F.room;
        if (r.gap < 0 || r.gap > r.gapMax || r.gapMax < floor || r.gapMax > road || r.gapStart > r.gapMax) bad++;
        if (d.sentence === 'hunt.hands' && r.gap > 3) bad++;
        if (d.sentence !== 'hunt.road' && r.gapMax !== road) bad++;
        if (r.gap === 0 && !F.over) bad++;                                   // at no steps there is always a beating and a run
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
  ['hunt.walk', 'hunt.road', 'hunt.hands'].forEach(id => { const G = Rule.newFight({ sentence: id, p: { hp: 3 }, room: { gap: 1 } }); Rule.resolve(G, 'F', 'S'); eq(G.over && G.over.winner, 'r', id + ' can kill at once'); });
  const T = Rule.newFight({ sentence: 'hunt.road', p: { hp: 3 }, room: { gap: 1, teach: 1 } }); Rule.resolve(T, 'F', 'S'); eq(T.p.hp, 1, 'unless a step asks for it (teach)');
})();
// The ladder: seven steps, in the order of places, each with a screen id; a pure run reaches the seventh.
(function () {
  const st = R.Seven.form('hunt').steps, kinds = st.map(s => R.Hunt.kinds[s.sentence]);
  eq(kinds, ['steps', 'steps', 'road', 'hands', 'road', 'road', 'hands'], 'order of places');
  eq(st.map(s => s.fight), ['hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt6', 'hunt7'], 'fight ids');
  const plan = R.Seven.of(['S', 'S', 'S', 'S', 'S', 'S']);
  for (let i = 1; i <= 7; i++) { const s = R.Seven.stage(plan, i); eq([s.missing, s.opts.sentence], [false, st[i - 1].sentence], 'stage ' + i + ' is the ladder\'s'); const F = Rule.newFight(s.opts); eq([F.p.hp, F.p.tears], [30, { S: 0, G: 0, F: 0 }], 'stage ' + i + ' starts whole'); }
  eq(R.Seven.stage(plan, 4).opts.r.hp, st[3].hpR, 'his health is the step\'s own');
  ok(Rule.sentences['hunt.walk'].sub.length <= 58 && st.every(s => s.sentence !== 'hunt.steps'), 'one direction: no step makes a far Strike heavier');
})();
console.log(fails ? fails + ' of ' + n + ' FAILED' : 'hunt: all ' + n + ' checks pass');
process.exit(fails ? 1 : 0);
