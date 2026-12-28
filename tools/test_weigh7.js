// SHOW ME MY RIVAL - checks for the Scale and the Page (src/game/weigh7.js), on plain duels.   node tools/test_weigh7.js
'use strict';
const path = require('path');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/shape7', 'game/heave7', 'game/run'].forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, W = R.Weigh7, T = W.TUNE, M = ['S', 'G', 'F'], J = JSON.stringify, BEATS = { S: 'F', G: 'S', F: 'G' };
let n = 0, bad = 0;
function ok(v, what) { n++; if (!v && ++bad < 30) console.log('FAIL ' + what); }
function eq(a, b, what) { ok(J(a) === J(b), what + ': got ' + J(a) + ', want ' + J(b)); }
function duel(act, o) { o = o || {}; const p = C.newFighter(26, o.p || 26, []), r = C.newFighter(30, o.r || 30, []); const d = C.newDuel({ n: 7, phase: 2, p, r, floor: 0, calls: false, altar: A.make(Object.assign({ act: act, least: 0 }, o.altar)) }); d.altar.owed = 0; return d; }
const evs = (l, t) => l.filter(e => e.t === t);

console.log('== 1. the Scale');
{
  let d = duel(11); eq([d.altar.tilt, d.altar.ink, d.altar.pick], [0, null, null], 'level');
  let r = C.resolve(d, 'F', 'S'); eq([d.altar.tilt, evs(r.events, 'tilt')[0]], [2, { t: 'tilt', from: 0, to: 2 }], 'its Strike sinks it by two');
  r = C.resolve(d, 'G', 'G'); eq([d.altar.tilt, evs(r.events, 'fell').length], [2, 0], 'a tie throws nobody off'); { const e = duel(11); C.resolve(e, 'G', 'G'); eq(e.altar.tilt, 0, 'on a level beam a tie moves nothing'); e.altar.tilt = -1; C.resolve(e, 'S', 'S'); eq(e.altar.tilt, -2, 'you slip as well'); }
  const hp = d.r.hp; r = C.resolve(d, 'F', 'G'); eq([evs(r.events, 'fell')[0].who, d.altar.pick], ['r', { id: 11, who: 'r' }], 'and the next step is its fall');
  ok(A.sane(JSON.parse(J(d.altar))), 'a reload in the middle is fine'); eq(d.r.hp, hp - r.dmgR, 'nothing of the fall has been taken yet');
  for (const yes of [false, true]) { const c = C.clone(d), h = c.r.hp, o = W.odds(c), e = W.answer(c, yes), q = yes ? o.yes : o.no; eq([h - c.r.hp, c.altar.tilt, c.altar.pick], [T.FALL_R + (yes ? T.LEAP : 0), yes ? -2 : 0, null], yes ? 'leap' : 'stand'); eq([q.r, q.tilt], [h - c.r.hp, c.altar.tilt], 'as the panel says'); ok(evs(e, 'tilt').length === 1, 'the beam moves'); }
  d = duel(11); C.resolve(d, 'S', 'F'); r = C.resolve(d, 'S', 'G'); eq([d.altar.pick, d.altar.tilt], [{ id: 11, who: 'p' }, -2], 'you fall');
  for (const yes of [false, true]) { const c = C.clone(d), h = c.p.hp, k = c.r.hp; W.answer(c, yes); eq([h - c.p.hp, k - c.r.hp, c.altar.tilt], [T.FALL_P + (yes ? T.DRAG_P : 0), yes ? T.DRAG_R : 0, yes ? 0 : T.GIVEN], yes ? 'drag it down' : 'let go'); }
  d = duel(11, { p: 5 }); d.altar.tilt = -2; r = C.resolve(d, 'S', 'G'); ok(!d.over && d.p.hp >= 1 && !d.altar.pick && d.altar.tilt === T.GIVEN, 'who has nothing to choose is not asked, and does not die of it');
  d = duel(11, { r: 3 }); d.altar.tilt = 2; r = C.resolve(d, 'F', 'S'); ok(d.over === 'p' && !d.altar.pick, 'but the Rival does'); d = duel(11, { r: 3 }); d.altar.owed = 1; d.turn = 1; d.altar.tilt = 1; r = C.resolve(d, 'F', 'S'); ok(d.over === 'p', 'its fall is the rule of the place: nothing is owed after it'); d = duel(11); for (let i = 1; i < 6; i++) { d.altar.tilt = -2; d.p.hp = 26; C.resolve(d, 'S', 'G'); eq(W.odds(d).no.p, T.FALL_P + Math.min(T.DEEPEST, i - 1), 'every fall is deeper: ' + i); W.answer(d, false); }
  d = duel(11, { altar: { fierce: true } }); d.altar.tilt = -2; C.resolve(d, 'S', 'G'); eq(W.odds(d).no.p, T.FALL_P + T.HARD, 'a fiercer one costs more');
}
console.log('== 2. the Page');
{
  let d = duel(12); eq([d.altar.tilt, d.altar.ink], [null, { p: { S: 2, G: 2, F: 2 }, r: { S: 2, G: 2, F: 2 } }], 'two strokes each');
  let r = C.resolve(d, 'S', 'S'); eq(d.altar.ink, { p: { S: 1, G: 3, F: 3 }, r: { S: 1, G: 3, F: 3 } }, 'played, rubbed out; the others grow');
  let c = C.clone(d); r = C.resolve(c, 'S', 'G'); ok(r.dmgP >= 3, 'its three strokes land at once'); eq(c.altar.pick, null, 'and nobody asks it');
  c = C.clone(d); r = C.resolve(c, 'F', 'G'); eq(c.altar.pick, null, 'whole: nothing to heal, all of it lands'); const whole = r.dmgR;
  c = C.clone(d); c.p.hp = 10; c.altar.wound = 5; r = C.resolve(c, 'F', 'G'); eq([c.altar.pick, whole - r.dmgR], [{ id: 12, move: 'F' }, T.CUT * (T.MOST - 1)], 'hurt: one stroke lands, and you are asked');
  for (const yes of [true, false]) { const e = C.clone(c), h = e.r.hp, p = e.p.hp; W.answer(e, yes); eq([h - e.r.hp, e.p.hp - p, e.altar.pick], [yes ? T.CUT * 2 : 0, yes ? 0 : 5, null], yes ? 'into it' : 'onto you'); }
  c = C.clone(d); c.p.hp = 10; r = C.resolve(c, 'F', 'G'); eq(c.altar.pick, null, 'without a wound from here there is nothing to close'); { const e = duel(12); e.p.boons = ['keen_edge']; for (const s of [1, 2, 3]) { const f = duel(12); f.altar.ink.p.S = s; eq(C.resolve(f, 'S', 'F').dmgR, s * T.CUT, 'the strokes are the number: ' + s); } }
  d = duel(12, { altar: { fierce: true } }); C.resolve(d, 'S', 'S'); eq([d.altar.ink.p.S, d.altar.ink.r.S], [1, 2], 'a fiercer one keeps two');
}
console.log('== 2b. the last question');
{
  const d = duel(4, { altar: { play: true } }); d.altar.play = null; d.altar.places = d.altar.places || [2, 3, 5, 6]; d.altar.pick = { id: 4 }; d.p.hp = 10; d.r.hp = 6; ok(W.asks(d) && W.sane(d.altar), 'it asks, and out of a save too');
  const o = W.odds(d), h = d.p.hp, b = d.r.hp, no = C.clone(d), yes = C.clone(d); W.answer(no, false); eq([no.p.hp - h, no.r.hp - b, no.altar.pick, !!no.altar.now], [o.no.heal, o.no.back, null, false], 'breathe: both get something back');
  W.answer(yes, true); eq([yes.p.hp, yes.r.hp, yes.altar.now, yes.altar.pick], [h, b, 1, null], 'one more blow: nothing yet');
  let c = C.clone(yes); C.resolve(c, 'S', 'S'); ok(!c.over, 'a tie goes on'); c = C.clone(yes); C.resolve(c, 'S', 'F'); eq([c.over, c.r.hp], ['p', 0], 'yours ends it'); c = C.clone(yes); C.resolve(c, 'S', 'G'); eq([c.over, c.p.hp], ['r', 0], 'and so does its');
}
console.log('== 3. what they leave behind');
{
  let d = duel(2, { altar: { left: 11 } }); eq(A.left(d, 11), { id: 11, side: null, row: 0, n: 0 }, 'the floor');
  C.resolve(d, 'S', 'G'); let r = C.resolve(d, 'F', 'S'); eq([evs(r.events, 'slide')[0], A.left(d, 11).n], [{ t: 'slide', who: 'p' }, 1], 'two lost running: you slide');
  const c = C.clone(d); c.altar.left = null; const a = C.resolve(d, 'G', 'F').dmgP, b = C.resolve(c, 'G', 'F').dmgP; eq([a - b, A.left(d, 11).n], [T.SLIDE, 0], 'and the next hit is deeper, once');
  d = duel(5, { altar: { left: 12, move: 'G', mine: 'S' } }); d.altar.toll = 2; d.tension = 3; eq(C.resolve(d, 'S', 'G').dmgP, 2, 'its rubbed out Guard takes two'); d.tension = 3; eq(C.resolve(d, 'S', 'F').dmgR, 2, 'and so does your Strike'); d.tension = 3; ok(C.resolve(d, 'F', 'G').dmgR > 2, 'your others are whole');
}
console.log('== 4. whole fights, reloaded before every exchange');
{
  const seen = { fellP: 0, fellR: 0, asked: 0, ended: 0 }; let turns = 0;
  for (let i = 0; i < 1200; i++) {
    const act = i & 1 ? 11 : 12, rng = R.RNG.create(900 + i), br = R.Brain.create(null); let d = duel(act, { r: 12 + i % 7, p: 8 + i % 19, altar: { left: [null, 2, 3, 5, 6, 7, 11, 12][i % 8], fierce: i % 3 === 0, least: 5, five: [null, 'S', 'G', 'F'][(i >> 3) & 3] } }); d.altar.owed = 1;
    for (let t = 0; t < 120 && !d.over; t++) {
      d = JSON.parse(J(d)); ok(A.sane(d.altar), 'sane'); C.beginTurn(d); if (d.over) break;
      const lr = C.legal(d, 'r'), lp = C.legal(d, 'p'), s = A.seal(d, br, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: 0.9, honestyBase: 0.4, rng: rng }), pm = rng.pick(lp), f = A.forecast(d, null, pm, s.move), hp = [d.p.hp, d.r.hp], was = d.turn; ok(lr.indexOf(s.move) >= 0, 'legal');
      const r = C.resolve(d, pm, s.move), o = W.odds(d); turns++;
      if (d.over) { ok(d.over !== 'p' || r.finish === 'trust' || was >= 2, 'not before it has been seen: ' + was); seen.ended++; break; }
      evs(r.events, 'fell').forEach(e => { seen[e.who === 'p' ? 'fellP' : 'fellR']++; });
      if (o) { const q = act === 12 ? o.yes : o.no, h = [d.p.hp, d.r.hp], y = rng.next() < 0.5, k = y ? o.yes : o.no; seen.asked++; ok(W.asks(d), 'only where there is something to choose'); W.answer(d, y); ok(d.over || h[1] - d.r.hp === k.r && h[0] - d.p.hp === k.p - k.heal, 'what the panel said: ' + J([k, h, d.p.hp, d.r.hp])); ok(q.r >= 0 && f.more === act, 'the button knew'); ok(d.p.hp > 0, 'no answer kills you'); }
      if (act === 11) ok(Math.abs(d.altar.tilt) <= 2, 'on the beam'); else ok(M.every(m => d.altar.ink.p[m] >= 1 && d.altar.ink.p[m] <= 3), 'one to three');
    }
  }
  console.log('  ' + turns + ' exchanges, ' + J(seen)); ok(seen.fellP > 50 && seen.fellR > 50 && seen.asked > 100, 'all of it happens');
}
console.log(bad ? 'test_weigh7: FAILED ' + bad + ' of ' + n : 'test_weigh7: ALL PASS - ' + n + ' checks'); process.exit(bad ? 1 : 0);
