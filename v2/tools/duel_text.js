// The duel as text, one command a call, for testers without a screen. State is kept in a file.
//   node v2/tools/duel_text.js <file> new <step 1..7>      a fresh stage
//   node v2/tools/duel_text.js <file> S|G|F                throw a blow (he has already chosen, sealed in the file)
//   node v2/tools/duel_text.js <file> hold|cut             when he is down
//   node v2/tools/duel_text.js <file> show
'use strict';
const fs = require('fs'), R = require('./load.js')(), Rule = R.Rule, D = R.Duel;
let [file, cmd, arg] = process.argv.slice(2); const W = { S: 'Strike', G: 'Guard', F: 'Feint' };
let S = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null;
function hand(F, s) { return F[s].slots.map((b, i) => (b.spent ? '(' : '') + W[b.k] + (b.from ? '*held' : '') + (b.spent ? ')' : ' ' + Rule.weight(F, s, i))).join(', '); }
function show(F) {
  console.log('You ' + F.p.hp + '/' + F.p.max + '   He ' + F.r.hp + '/' + F.r.max + (F.pot ? '   next hit +' + F.pot : ''));
  console.log('His blows:  ' + hand(F, 'r') + '   (brackets: spent, number: what it hits for now)');
  console.log('Your blows: ' + hand(F, 'p'));
  if (F.room.twice) console.log('Last heavy kind landed:  yours ' + (W[F.room.row.p] || 'none') + (F.room.row.p ? ' (land another heavy ' + W[F.room.row.p] + ' and he falls)' : '') + '   his ' + (W[F.room.row.r] || 'none') + (F.room.row.r ? ' (another heavy ' + W[F.room.row.r] + ' of his and you fall)' : ''));
  if (F.over) return console.log('OVER: ' + (F.over.winner === 'p' ? 'you won, last blow ' + W[F.over.finisher] : 'he won'));
  if (F.room.down === 'r') return console.log('HE IS DOWN at half health. hold (pay ' + F.room.pay + ' of your health into him) or cut (' + F.room.cut + ' off him; he will not pay for you later)');
  if (S.F.room.lock) { const all = ['S','G','F'], no = k => (S.F[k === 'r' ? 'r' : 'p'].slots.some(x => !x.spent && !x.from && x.k) , all.filter(m => !Rule.legal(S.F, k).includes(m) && S.F[k].slots.some(x => !x.spent && x.k === m))); const a = no('r'), b = no('p'); if (a.length) console.log('LOCKED for him (you hold one): ' + a.map(m => W[m]).join(', ')); if (b.length) console.log('LOCKED for you (he holds one): ' + b.map(m => W[m]).join(', ')); }
  { const hs = F.p.slots.find(b => b.from && !b.spent); if (hs && F.p.slots.some(b => !b.from && !b.spent && b.k === hs.k)) console.log('You hold his ' + W[hs.k] + ' and have your own too: ' + hs.k + ' throws the HELD one, o' + hs.k + ' throws YOUR OWN and keeps holding his.'); }
  if (D.canLet(F, 'p')) console.log('You have one or two own blows left: you may LET GO of them (lS, lG or lF) for 3 health: a kind you do NOT have now, from a fresh hand, it hits as the first of that hand.');
  if (D.canLet(F, 'r')) console.log('He has one or two own blows left: he may LET GO for 3 health and throw a kind he does not have now (hitting little).');
  console.log('Buttons: ' + Rule.legal(F, 'p').map(k => { const tw = Rule.left(F, 'r', k) ? Rule.tieWinner(F, k) : 'x'; return W[k] + ' hits ' + (Rule.weight(F, 'p', Rule.slotOf(F, 'p', k)) + F.pot) + (tw === 'x' ? '' : ' (tie: ' + (tw === 'p' ? 'yours' : tw === 'r' ? 'his' : '+2') + ')'); }).join(' | '));
}
function seal() { if (!S.F.over) S.sealed = D.mind(S.F, R.RNG.create(S.seed++), { side: 'r', depth: 3 }); }
const LINE = { plain: 'no twist', keep: 'A BLOW YOU HOLD STAYS UNTIL IT LANDS. (Thrown and not landed, it rests spent in your hand and comes back with your next hand. His hand stays one short all that time.)', grow: 'A BLOW YOU HOLD GROWS 1 HEAVIER EACH EXCHANGE YOU WAIT.', lock: 'WHILE YOU HOLD HIS BLOW, HE CANNOT THROW THAT KIND. (Same for you. Never down to no button at all.)', take: 'A GUARD THAT STOPS A STRIKE TAKES THE STRIKE. (The Strike goes over to the guard\'s side, +2 there; the Guard stays in its own hand, spent.)', two: 'EACH MAY HOLD TWO.', blunt: 'WHILE YOU HOLD HIS BLOW, HIS OWN BLOWS OF THAT KIND HIT ONLY 1. (Same for you.)', choose: 'WHEN A BLOW LANDS ON YOU, YOU CHOOSE WHICH BLOW OF HIS HAND YOU TAKE. (Any kind he still has ready. The blow that hit you stays with him, spent. Same for him.)' };
LINE.twice = 'TWO HEAVY BLOWS OF ONE KIND, LANDED ONE AFTER THE OTHER, AND THE ONE THEY HIT FALLS. HEAVY: IT SHOWS 4 OR MORE. (Light blows hurt but neither count nor break the row. What the other one lands in between does not matter. A tie you win counts. Same for him.)';
const TW = { plain: {}, keep: { keep: 1 }, grow: { grow: 1 }, lock: { lock: 1 }, take: { take: 1 }, two: { hold: 2 }, blunt: { blunt: 1 }, choose: { choose: 1 }, twice: { twice: 4 } };
if (cmd === 'new') { const st = TW[arg] ? { room: TW[arg], hpR: 28 } : D.STEPS[(+arg || 1) - 1]; S = { seed: Date.now() % 100000, F: Rule.newFight({ sentence: 'duel', room: st.room, cfg: { hpR: st.hpR } }) }; seal(); if (LINE[arg]) console.log('THIS STAGE: ' + LINE[arg]); console.log('THE DUEL, step ' + (arg || 1) + '. WHAT HITS YOU IS YOURS.'); }
else if (!S) { console.log('no fight: use new'); process.exit(1); }
else if (cmd === 'hold' || cmd === 'cut') { if (S.F.room.down !== 'r') console.log('nobody is down'); else { const ev = []; D.thumb(S.F, cmd === 'hold', ev); console.log(JSON.stringify(ev)); seal(); } }
else if (cmd === 'take') {
  const ks = D.pickable(S.F); if (!S.F.room.picked || S.F.room.picked.by !== 'p') console.log('nothing to choose now'); else if (!ks.includes(arg)) console.log('he has no ready ' + (W[arg] || arg) + '; you may take: ' + ks.map(k => W[k]).join(', ')); else { D.repick(S.F, arg); console.log('you take his ' + W[arg]); seal(); }
}
else if (/^[lo]{0,2}[SGF]$/.test(cmd)) {
  const want = { let: cmd.includes('l') ? 1 : 0, own: cmd.includes('o') ? 1 : 0 }; cmd = cmd.slice(-1);
  if (want.let && !D.canLet(S.F, 'p')) { console.log('you can only let go with one or two own blows left'); show(S.F); process.exit(0); }
  if (want.let && S.F.p.slots.some(b => !b.spent && !b.from && b.k === cmd)) { console.log('letting go is only for a kind you do not have now'); show(S.F); process.exit(0); }
  if (S.F.room.down !== 'r') { const ev = []; D.apply(S.F, 'r', S.sealed, ev); D.apply(S.F, 'p', want, ev); if (S.sealed.let) console.log('HE LETS GO of his last blow and throws from a fresh hand.'); if (want.let) console.log('You let go of your last blow and throw from a fresh hand.'); if (!Rule.legal(S.F, 'r').includes(S.sealed.k)) S.sealed.k = Rule.legal(S.F, 'r')[0]; }
  if (S.F.room.down === 'r') { console.log('he is down: hold or cut first'); }
  else if (!Rule.legal(S.F, 'p').includes(cmd)) console.log('you have no ' + W[cmd] + ' left');
  else { const res = Rule.resolve(S.F, cmd, S.sealed.k);
    console.log('You ' + W[res.p.k] + ', he ' + W[res.r.k] + ': ' + (res.won ? (res.won === 'p' ? 'YOURS lands for ' : 'HIS lands for ') + res.dmg + ' (' + res.why + ')' : 'nobody is hurt, next hit +' + res.potNow));
    res.ev.filter(e => e.t === 'room' || e.t === 'refill' || e.t === 'tear').forEach(e => console.log('  ' + (e.t === 'refill' ? (e.side === 'p' ? 'your' : 'his') + ' hand comes back' : e.t === 'tear' ? (e.side === 'p' ? 'your ' : 'his ') + W[e.k] + ' is torn (hits 1 less)' : e.what === 'yours' ? W[e.k] + ' goes over to ' + (e.to === 'p' ? 'you' : 'him') + ' (+2 there)' : e.what === 'home' ? W[e.k] + ' goes home to ' + (e.to === 'p' ? 'you' : 'him') + ', spent' : e.what === 'fall' ? (e.side === 'p' ? 'YOU FALL at half health' : 'HE FALLS at half health') : e.what === 'paid' ? (e.by === 'r' ? 'he' : 'you') + ' paid ' + e.n + ' to get the other up' : e.what === 'twice' ? 'TWICE RUNNING: ' + (e.by === 'p' ? 'HE FALLS' : 'YOU FALL') : e.what === 'row' ? (e.by === 'p' ? 'your' : 'his') + ' last heavy blow is now ' + W[e.k] : e.what === 'kept' ? (e.by === 'p' ? 'you keep' : 'he keeps') + ' the held ' + W[e.k] + ' (spent until the hand comes back)' : e.what === 'repaid' ? 'the cut is repaid: ' + e.n + ' of that blow' : e.what)));
    if (S.F.room.down === 'p') { const ev = []; D.thumb(S.F, true, ev); console.log('  ' + (ev[0].what === 'alone' ? 'you get up alone: he no longer pays for you' : 'he holds and pays ' + ev[0].n + ' of his health into you')); }
    if (S.F.room.picked && !S.F.over) { const pk = S.F.room.picked; if (pk.by === 'r') { const k = D.mindPick(S.F, 2); console.log('  HE CHOOSES: he takes your ' + W[k]); } else console.log('  YOU CHOOSE which of his blows you take: now it is his ' + W[pk.k] + '. To change: take ' + D.pickable(S.F).join(' | take ') + '  (or just play on)'); }
    if (S.F.room.down !== 'r') seal(); }
}
show(S.F); fs.writeFileSync(file, JSON.stringify(S));
