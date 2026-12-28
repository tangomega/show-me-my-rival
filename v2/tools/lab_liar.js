// Bots against the liar on the real rule code, one stage at a time. Usage:
//   node v2/tools/lab_liar.js [n=300] [prior=1] [hpR=30] [depth=3] [bots=masher,believer,wary,cheat] [gun=1 gunAt=5]
// prior: the chance that this stage holds the lie (1 in the liar stages still to come). The wrapped blow and the truth are drawn.
// Bots, all on R.Liar.view (what a player sees), except the last:
//   masher    any legal blow
//   believer  the Rival's own mind from the player's seat, taking the wrapped blow for what it shows
//   wary      weighs the three things the wrapped blow can be, answers his mix under each, and learns from what he throws
//   cheat     sees through the cloth (not a player: the ceiling)
'use strict';
const R = require('./load.js')(), Rule = R.Rule, L = R.Liar, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 300), prior = args.prior === undefined ? 1 : +args.prior, hpR = +(args.hpR || 30), depth = +(args.depth || 3);
const KINDS = ['S', 'G', 'F'], useGun = !!+(args.gun || 0), gunAt = +(args.gunAt || 5);
function wary() {
  let P = null, last = null;
  return {
    reset() { P = null; last = null; },
    pick(F, rng) {
      const V = L.view(F);
      if (!V.room.cloth) return R.Mind.choose(V, rng, { side: 'p', depth }).k;
      if (!P) { P = {}; KINDS.forEach(k => P[k] = k === V.room.shows ? 1 - prior : prior / 2); }
      const mine = Rule.legal(V, 'p'), pay = mine.map(() => 0); last = { hyp: {} };
      for (const h of KINDS) {
        if (P[h] <= 0) continue;
        const H = L.suppose(F, h), mix = [0, 0, 0], ks = [];
        R.Mind.value(H, 'r', 0);                       // makes sure the mind is bound to the rule
        const c = R.Mind.choose(H, { next: () => 0.5, int: () => 0 }, { side: 'r', depth });
        last.hyp[h] = { mix: c.mix, H };
        for (let i = 0; i < mine.length; i++) for (const k of KINDS) if (c.mix[k] > 0) pay[i] += P[h] * c.mix[k] * R.Mind.value(Rule.peek(H, mine[i], k).F, 'p', depth - 1);
      }
      let b = 0; for (let i = 1; i < mine.length; i++) if (pay[i] > pay[b] + 1e-9) b = i;
      return mine[b];
    },
    saw(F0, res) {                                    // F0: the state before the exchange. Learn from the blow he threw.
      if (!P || !last) return; let sum = 0;
      for (const h of KINDS) {
        if (!(P[h] > 0)) continue;
        const { mix, H } = last.hyp[h], w = H.room.wrap; let like = 0;
        for (const k of KINDS) {
          if (!mix[k]) continue;
          const live = H.r.slots.map((s, i) => (!s.spent && s.k === k) ? i : -1).filter(i => i >= 0);
          if (!live.includes(res.r.slot)) continue;
          like += live.includes(w) ? mix[k] / live.length : mix[k];   // he picks evenly between the wrapped blow and its twin
        }
        if (res.r.slot === w) like = like && res.r.k === H.r.slots[w].k ? like : 0;
        P[h] *= like; sum += P[h];
      }
      if (sum > 0) KINDS.forEach(k => P[k] /= sum); else P = null;
      if (res.r.slot === F0.room.wrap) P = null;
    }
  };
}
// letgo=0: nobody may let his last blow go; letgo=you: only the player may (default: both, as the rule sheet has it)
if (args.letgo === 'you') { const own = Rule.sentenceOf({ sentence: 'liar' }), was = own.letgo; own.letgo = (F, c) => c.side === 'r' ? false : was(F, c); }
const W = wary();
const bots = {
  masher: { pick: (F, rng) => { const l = Rule.legal(F, 'p'); return l[rng.int(l.length)]; } },
  believer: { pick: (F, rng) => R.Mind.choose(L.view(F), rng, { side: 'p', depth }).k },
  wary: W,
  cheat: { pick: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth }).k }
};
console.log('the liar, one stage: n=' + N + ' chance of the lie here=' + prior + ' his health=' + hpR + ' depth=' + depth);
for (const name of (args.bots || 'masher,believer,wary,cheat').split(',')) {
  const rng = R.RNG.create(R.RNG.hash(name) ^ 31), bot = bots[name];
  let byThree = 0, guns = 0, gunHit = 0, win = 0, turns = 0, lies = 0, landed = 0, caught = 0, dmg = 0, dead = 0, pos = [0, 0, 0, 0, 0, 0], winLie = 0, winNo = 0, nNo = 0;
  for (let g = 0; g < N; g++) {
    const wrap = rng.int(6), here = rng.next() < prior, shows = R.Cfg.hand[wrap], oth = KINDS.filter(k => k !== shows);
    const F = Rule.newFight({ sentence: 'liar', cfg: Object.assign({ hpR }, args.letgo === '0' ? { letGo: false } : {}), room: Object.assign({ wrap, truth: here ? oth[rng.int(2)] : null }, args.keep === undefined ? {} : { keep: +args.keep }, { late: !!+(args.late || 0), heavy: +(args.heavy || 0), three: !!+(args.three || 0) }) });
    if (bot.reset) bot.reset();
    while (!F.over && F.turn < 300) {
      const c = L.choose(F, rng, { depth }), F0 = bot.saw ? Rule.clone(F) : null; let pm = bot.pick(F, rng);
      if (useGun && F.room.gun === 1 && Rule.weight(F, 'p', Rule.slotOf(F, 'p', pm)) >= gunAt) {      // your own lie: fire it on a heavy blow if it pays against his mix
        const V = L.view(F), his = R.Mind.choose(V, { next: () => 0.5, int: () => 0 }, { side: 'r', depth }).mix; let best = -9, bk = pm, bg = false;
        for (const k of Rule.legal(V, 'p')) for (const g of [false, true]) {
          let v = 0; for (const j of KINDS) if (his[j] > 0) { const W = Rule.clone(V); W.room.gunNow = g; const r = Rule.resolve(W, k, j); v += his[j] * R.Mind.value(W, 'p', 1); }
          if (v > best + (g ? 0.02 : 0)) { best = v; bk = k; bg = g; }
        }
        pm = bk; F.room.gunNow = bg; if (bg) guns++;
      }
      const res = Rule.resolve(F, pm, c.slot); if (res.gun && res.won === 'p') gunHit++;
      if (bot.saw) bot.saw(F0, res);
      if (F.over && res.ev.some(e => e.why === 'three')) byThree++;
      if (res.lie) { lies++; pos[res.turn - 1]++; if (res.won === 'r') { landed++; dmg += res.dmg; if (F.over) dead++; } else if (res.won === 'p') caught++; }
    }
    const w = F.over && F.over.winner === 'p'; turns += F.turn; if (w) win++;
    if (here) { if (w) winLie++; } else { nNo++; if (w) winNo++; }
  }
  const pc = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-';
  console.log(name.padEnd(9) + 'wins ' + pc(win, N).padStart(4) + '  (stage with the lie ' + pc(winLie, lies) + ', honest stage ' + pc(winNo, nNo) + ')  turns ' + (turns / N).toFixed(1) +
    '  lie lands ' + pc(landed, lies) + ' caught ' + pc(caught, lies) + '  hit when it lands ' + (landed ? (dmg / landed).toFixed(1) : '-') + '  dies on it ' + pc(dead, lies) + '  thrown as blow 1..6 ' + pos.map(x => pc(x, lies)).join(' ') + (args.three ? '  by three kinds ' + pc(byThree, N) : '') + (useGun ? '  your lie fired ' + pc(guns, N) + ' lands ' + pc(gunHit, guns) : ''));
}
