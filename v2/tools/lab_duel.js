// The duel's own lab: both seats may let go and may throw their own blow beside a held one (R.Duel.mind).
//   node v2/tools/lab_duel.js n=200 hpR=28 lock=1 ...      bots: masher (any button), planner (3 ahead)
'use strict';
const R = require('./load.js')(), Rule = R.Rule, D = R.Duel;
const a = {}; process.argv.slice(2).forEach(x => { const [k, v] = x.split('='); a[k] = +v; });
const n = a.n || 200, hpR = a.hpR || 28, room = {}; ['keep', 'grow', 'hold', 'lock', 'take', 'choose', 'blunt', 'lent', 'twice', 'any', 'each', 'blade', 'back'].forEach(k => { if (a[k]) room[k] = a[k]; });
const nolet = a.nolet ? 1 : 0;
// the players' own recipe: the kind that beats, or ties well, most of what he has left
function recipe(F, L, rng) {
  let b = [], bv = -99; for (const k of L) { let v = 0; for (const s of F.r.slots) if (!s.spent) { if (R.BEATS[k] === s.k) v++; else if (R.BEATS[s.k] === k) v--; else { const t = Rule.tieWinner(F, k); v += t === 'p' ? 1 : t === 'r' ? -1 : 0; } } if (v > bv) { bv = v; b = [k]; } else if (v === bv) b.push(k); }
  return b[rng.int(b.length)];
}
function run(bot) {
  let safe = 0, goal = 0, wins = 0, turns = 0, forced = 0, lets = 0, owns = 0, nohurt = 0;
  for (let g = 0; g < n; g++) {
    const rng = R.RNG.create(1000 + g), F = Rule.newFight({ sentence: 'duel', room: Object.assign({}, room), cfg: { hpR: hpR } });
    while (!F.over && F.turn < 80) {
      if (F.room.down) D.thumb(F, true);
      const r = D.mind(F, rng, { side: 'r', depth: 3 }); let p;
      if (nolet) { r.let = 0; }
      if (bot === 'planner') { p = D.mind(F, rng, { side: 'p', depth: 3 }); if (nolet) p.let = 0; }
      else { p = { let: 0, own: 0 }; }
      const his = D.canLet(F, 'r') && !nolet ? ['S', 'G', 'F'] : Rule.legal(F, 'r'), fine = Rule.legal(F, 'p').filter(k => !his.some(h => R.BEATS[h] === k || (h === k && Rule.left(F, 'r', k) && Rule.tieWinner(F, k) === 'r'))); if (fine.length) safe++;
      if (Rule.legal(F, 'p').length === 1 && !(D.canLet(F, 'p') && !nolet)) forced++;
      D.apply(F, 'r', r); D.apply(F, 'p', p);
      if (nolet) { r.k = R.Mind.choose(F, rng, { side: 'r', depth: 3 }).k; if (bot === 'planner') p.k = R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k; }
      const L = Rule.legal(F, 'p'); if (bot !== 'planner' || L.indexOf(p.k) < 0) p.k = bot === 'planner' ? R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k : bot === 'counter' ? recipe(F, L, rng) : L[rng.int(L.length)];
      if (Rule.legal(F, 'r').indexOf(r.k) < 0) r.k = R.Mind.choose(F, rng, { side: 'r', depth: 3 }).k;
      lets += (r.let ? 1 : 0) + (p.let ? 1 : 0); owns += (r.own ? 1 : 0) + (p.own ? 1 : 0);
      const res = Rule.resolve(F, p.k, r.k); if (res.ev.some(e => e.what === 'twice' || e.what === 'backed')) goal++; if (!res.won || !res.dmg) nohurt++;
      if (F.room.picked) { if (F.room.picked.by === 'r' || bot === 'planner') D.mindPick(F, 2); }
      turns++;
    }
    if (F.over && F.over.winner === 'p') wins++;
  }
  console.log(bot.padEnd(8) + ' wins ' + String(Math.round(100 * wins / n)).padStart(3) + '%  turns ' + (turns / n).toFixed(1) + '  forced ' + Math.round(100 * forced / turns) + '%  cannot-lose button ' + Math.round(100 * safe / turns) + '%  nobody hurt ' + Math.round(100 * nohurt / turns) + '%  let go ' + (lets / n).toFixed(1) + ' a fight  by goal ' + Math.round(100 * goal / n) + '%  own-not-held ' + (owns / n).toFixed(1));
}
console.log('duel lab  n=' + n + ' hpR=' + hpR + ' room=' + JSON.stringify(room) + (nolet ? ' (no let go)' : ''));
run('masher'); run('counter'); run('planner');
