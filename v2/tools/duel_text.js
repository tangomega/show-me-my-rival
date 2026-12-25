// The duel as text, one command a call, for testers without a screen. State is kept in a file.
//   node v2/tools/duel_text.js <file> new <step 1..7>      a fresh stage
//   node v2/tools/duel_text.js <file> S|G|F                throw a blow (he has already chosen, sealed in the file)
//   node v2/tools/duel_text.js <file> hold|cut             when he is down
//   node v2/tools/duel_text.js <file> show
'use strict';
const fs = require('fs'), R = require('./load.js')(), Rule = R.Rule, D = R.Duel;
const [file, cmd, arg] = process.argv.slice(2), W = { S: 'Strike', G: 'Guard', F: 'Feint' };
let S = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null;
function hand(F, s) { return F[s].slots.map((b, i) => (b.spent ? '(' : '') + W[b.k] + (b.from ? '*held' : '') + (b.spent ? ')' : ' ' + Rule.weight(F, s, i))).join(', '); }
function show(F) {
  console.log('You ' + F.p.hp + '/' + F.p.max + '   He ' + F.r.hp + '/' + F.r.max + (F.pot ? '   next hit +' + F.pot : ''));
  console.log('His blows:  ' + hand(F, 'r') + '   (brackets: spent, number: what it hits for now)');
  console.log('Your blows: ' + hand(F, 'p'));
  if (F.over) return console.log('OVER: ' + (F.over.winner === 'p' ? 'you won, last blow ' + W[F.over.finisher] : 'he won'));
  if (F.room.down === 'r') return console.log('HE IS DOWN at half health. hold (pay ' + F.room.pay + ' of your health into him) or cut (' + F.room.cut + ' off him; he will not pay for you later)');
  console.log('Buttons: ' + Rule.legal(F, 'p').map(k => { const tw = Rule.left(F, 'r', k) ? Rule.tieWinner(F, k) : 'x'; return W[k] + ' hits ' + (Rule.weight(F, 'p', Rule.slotOf(F, 'p', k)) + F.pot) + (tw === 'x' ? '' : ' (tie: ' + (tw === 'p' ? 'yours' : tw === 'r' ? 'his' : '+2') + ')'); }).join(' | '));
}
function seal() { if (!S.F.over) S.sealed = R.Mind.choose(S.F, R.RNG.create(S.seed++), { depth: 3 }).slot; }
if (cmd === 'new') { const st = D.STEPS[(+arg || 1) - 1]; S = { seed: Date.now() % 100000, F: Rule.newFight({ sentence: 'duel', room: st.room, cfg: { hpR: st.hpR } }) }; seal(); console.log('THE DUEL, step ' + (arg || 1) + '. WHAT HITS YOU IS YOURS.'); }
else if (!S) { console.log('no fight: use new'); process.exit(1); }
else if (cmd === 'hold' || cmd === 'cut') { if (S.F.room.down !== 'r') console.log('nobody is down'); else { const ev = []; D.thumb(S.F, cmd === 'hold', ev); console.log(JSON.stringify(ev)); seal(); } }
else if ('SGF'.includes(cmd) && cmd.length === 1) {
  if (S.F.room.down === 'r') { console.log('he is down: hold or cut first'); }
  else if (!Rule.legal(S.F, 'p').includes(cmd)) console.log('you have no ' + W[cmd] + ' left');
  else { const res = Rule.resolve(S.F, cmd, S.sealed);
    console.log('You ' + W[res.p.k] + ', he ' + W[res.r.k] + ': ' + (res.won ? (res.won === 'p' ? 'YOURS lands for ' : 'HIS lands for ') + res.dmg + ' (' + res.why + ')' : 'nobody is hurt, next hit +' + res.potNow));
    res.ev.filter(e => e.t === 'room' || e.t === 'refill' || e.t === 'tear').forEach(e => console.log('  ' + (e.t === 'refill' ? (e.side === 'p' ? 'your' : 'his') + ' hand comes back' : e.t === 'tear' ? (e.side === 'p' ? 'your ' : 'his ') + W[e.k] + ' is torn (hits 1 less)' : e.what === 'yours' ? W[e.k] + ' goes over to ' + (e.to === 'p' ? 'you' : 'him') + ' (+2 there)' : e.what === 'home' ? W[e.k] + ' goes home to ' + (e.to === 'p' ? 'you' : 'him') + ', spent' : e.what === 'fall' ? (e.side === 'p' ? 'YOU FALL at half health' : 'HE FALLS at half health') : e.what === 'paid' ? (e.by === 'r' ? 'he' : 'you') + ' paid ' + e.n + ' to get the other up' : e.what === 'repaid' ? 'the cut is repaid: ' + e.n + ' of that blow' : e.what)));
    if (S.F.room.down === 'p') { const ev = []; D.thumb(S.F, true, ev); console.log('  ' + (ev[0].what === 'alone' ? 'you get up alone: he no longer pays for you' : 'he holds and pays ' + ev[0].n + ' of his health into you')); }
    if (S.F.room.down !== 'r') seal(); }
}
show(S.F); fs.writeFileSync(file, JSON.stringify(S));
