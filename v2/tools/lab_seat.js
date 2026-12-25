// Bots in the Rival's seat of the true ending, on the real rule code (LET GO included). One sitting = R.Seat-like
// rooms: the hood has `hood` health a rise and gets up `rises` times, the bot has `me` health a room.
// Rise 1 replays a beginner's record of that room with the next blow shown, rise 2 a planner's record, shown too,
// rise 3 is the mind, nothing shown. Usage: node v2/tools/lab_seat.js [n=300] [hood=14] [me=24] [rises=3] [rooms=3] [show=1: how many rises show the next blow]
'use strict';
const path = require('path');
const R = require('./load.js')();
for (const f of ['record.js', 'replay.js']) require(path.join(__dirname, '..', 'src', 'record', f));
const Rule = R.Rule, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = +a.slice(i + 1); });
const N = args.n || 300, HOOD = args.hood || 14, ME = args.me || 24, RISES = args.rises || 3, ROOMS = args.rooms || 3, SHOW = args.show === undefined ? 1 : args.show;
const BEATS = { S: 'G', G: 'F', F: 'S' };
const rng = R.RNG.create(11);
const any = (F, side) => { const l = Rule.legal(F, side); return l[rng.int(l.length)]; };
// a record: what a player threw in one fight of the run (random buttons, or a planner), against a sloppy Rival
function record(planner) {
  const F = Rule.newFight({ cfg: { hpR: 22 } }), out = [];
  while (!F.over && F.turn < 200) { const pk = planner ? R.Mind.choose(F, rng, { side: 'p', depth: 2, skill: 1 }).k : any(F, 'p'); out.push(pk); Rule.resolve(F, pk, R.Mind.choose(F, rng, { depth: 2, skill: 0.4 }).k); }
  return out;
}
const bots = {
  'random buttons': (F, shown) => any(F, 'r'),
  'plans three ahead, ignores what is shown': (F, shown) => R.Mind.choose(F, rng, { side: 'r', depth: 3, skill: 1 }).k,
  'answers what is shown, else random': (F, shown) => (shown && Rule.can(F, 'r', BEATS[shown])) ? BEATS[shown] : any(F, 'r'),
  'answers what is shown, else plans': (F, shown) => (shown && Rule.can(F, 'r', BEATS[shown])) ? BEATS[shown] : R.Mind.choose(F, rng, { side: 'r', depth: 3, skill: 1 }).k
};
console.log('n=' + N + ' sittings, rooms=' + ROOMS + ', hood ' + HOOD + ' a rise, ' + RISES + ' rises, seat ' + ME + ' a room, shown=' + SHOW + ', rules sheet ' + R.RULES_VERSION);
for (const name in bots) {
  let held = 0, ex = 0, ups = 0, downBy = [0, 0, 0], reach = [0, 0, 0];
  for (let s = 0; s < N; s++) for (let room = 0; room < ROOMS; room++) {
    const F = Rule.newFight({ cfg: { hpP: HOOD, hpR: ME } }); let downs = 0;
    for (let rise = 0; rise < RISES && !(F.over && F.over.winner === 'p'); rise++) {
      reach[Math.min(2, rise)]++;
      const list = rise < 2 ? record(rise === 1) : null; let i = 0;
      if (rise > 0) { F.over = null; F.p.hp = HOOD; Rule.refill(F, 'p'); }
      while (!F.over && F.turn < 400) {
        let k = null, shown = null;
        while (list && i < list.length && !Rule.can(F, 'p', list[i])) i++;                 // a recorded blow that may not be thrown is skipped
        if (list && i < list.length) { k = list[i++]; shown = SHOW > rise ? k : null; } else k = R.Mind.choose(F, rng, { side: 'p', depth: 3, skill: 1 }).k;
        Rule.resolve(F, k, bots[name](F, shown)); ex++;
      }
      if (F.over.winner === 'r') { downs++; downBy[Math.min(2, rise)]++; }
    }
    ups += downs; if (downs >= RISES) held++;
  }
  console.log(name.padEnd(42) + ' rooms held ' + (100 * held / N / ROOMS).toFixed(0).padStart(3) + '%   it got up ' + (ups / N).toFixed(1) + ' of ' + RISES * ROOMS + '   exchanges a sitting ' + (ex / N).toFixed(0) +
    '   hood put down in rise 1/2/3: ' + downBy.map((d, j) => reach[j] ? (100 * d / reach[j]).toFixed(0) : '-').join(' / ') + '%');
}
