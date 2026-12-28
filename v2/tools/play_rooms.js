// One room as text, for test players. The words on the cards and buttons are the ones the game shows.
//   node v2/tools/play_rooms.js <file> new <room> [seed]     a new fight, kept in <file>       node v2/tools/play_rooms.js <file> <press> [<press> ...]     S, G or F throws; other presses are listed on the screen
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../src/rooms'); require('../src/night/night.rule.js');
fs.readdirSync(dir).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(dir, f)));
const R = globalThis.RIVAL, N = R.Night, D = R.NightRooms.defs, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, KS = N.KS, [, , file, ...arg] = process.argv, out = [], say = s => out.push(s);
let W; const rng = { next() { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return ((W.seed >>> 3) ^ (W.seed >>> 16)) % 65536 / 65536; } }; R.Game = { rng };
const SIT = { open: 'WITH A NEW HAND', hurt: 'WHEN HIT', hit: 'AFTER LANDING', low: 'WHEN BEHIND' };
const wall = F => [2, 1, 0].map(y => '    ' + [0, 1, 2].map(x => ({ p: 'YOU', r: 'HIS' }[F.wall[y * 3 + x]] || ' . ')).join(' ')).join('\n') + '\n     S   G   F   (columns, filled from below)';
const board = F => { const d = D.ice, l = []; for (let y = -2; y <= 2; y++) { let s = ' '.repeat(6 + (y + 2)); for (let x = -2; x <= 2; x++) s += d.far(x, y) >= d.RIM ? '  ' : F.at[0] === x && F.at[1] === y ? '@ ' : 'o '; l.push(s); } return l.join('\n') + '\n    (you both stand on @; a Strike slides one field to the right, a Guard up and to the left, a Feint down and to the left)'; };
const SHOW = {
  bones: wall, ice: board, sleeper: F => 'NOISE ' + F.noise + ' OF 12', bridge: F => 'PLANKS LEFT ' + F.planks, scales: F => 'YOUR PAN ' + F.pan.p + '   HIS PAN ' + F.pan.r + '   (7 WINS)', glass: F => 'PANES OVER YOU ' + F.panes.p + ', YOUR LAST BLOW ' + (WORD[F.said.p] || '-') + '   PANES OVER HIM ' + F.panes.r + ', HIS LAST BLOW ' + (WORD[F.said.r] || '-'),
  throne: F => 'ON THE THRONE: ' + (F.seat === 'p' ? 'YOU' : 'HE') + '   CROWNS: YOU ' + F.crowns.p + ', HE ' + F.crowns.r, oath: F => F.oath.p ? 'YOU SWORE ' + F.oath.p + ', LANDED ' + F.count.p + '   HE SWORE ' + F.oath.r + ', LANDED ' + F.count.r : 'NEW HAND. SWEAR FIRST (HE HAS SWORN ALREADY, YOU SEE IT AFTER YOURS)',
  penance: F => 'YOU HAVE BORNE: ' + (F.borne.p.map(k => WORD[k]).join(', ') || 'NOTHING') + '   HE HAS BORNE: ' + (F.borne.r.map(k => WORD[k]).join(', ') || 'NOTHING'), quarry: F => 'STONES IN THE HEAP OVERHEAD: ' + F.heap, hoist: F => 'YOUR ROPE ' + F.rope.p + ' OF 5   HIS ROPE ' + F.rope.r + ' OF 5',
  organ: F => 'TUNE: ' + F.tune.map((k, i) => i < F.note ? '(' + WORD[k] + ')' : i === F.note ? '>' + WORD[k] + '<' : WORD[k]).join(' '), vault: F => 'THE LOCK AS FAR AS YOU BOTH KNOW: ' + F.is.map((k, i) => (i + 1) + ': ' + (k ? WORD[k] : F.not[i].length ? 'NOT ' + F.not[i].map(q => WORD[q]).join(', NOT ') : '?')).join('   ') + '   YOUR WHEEL ' + (F.at.p + 1) + ', HIS ' + (F.at.r + 1),
  auction: F => 'NOW: ' + F.lots[F.lot] + '   NEXT: ' + F.lots.slice(F.lot + 1).join(' ') + '   YOU HOLD ' + F.purse.p + ', HE ' + F.purse.r, den: F => 'HIS STAKE ' + F.stake.r + ', YOURS ' + F.stake.p + '   THROWN SINCE THE DEAL, BY BOTH: ' + (F.out.map(k => WORD[k]).join(', ') || 'NOTHING'), confess: F => 'QUESTIONS ASKED SO FAR: ' + F.asked,
  cloister: F => 'CANDLES FROM LEFT TO RIGHT: ' + (F.row.split('').map((c, i) => (c === 'p' ? 'YOU' : 'HE') + (i === F.lit ? '*' : '')).join(' ') || 'NONE') + '   (* set or turned last)', sundial: F => (F.dark ? 'IT IS NIGHT' : 'IT IS DAY') + '   RAYS: YOU ' + F.rays.p + ', HE ' + F.rays.r, snare: F => F.set ? '' : 'NEW HAND. SET YOUR SNARE FIRST', hearth: F => 'LOGS BURNING ' + F.logs + ' OF 3   ' + D.hearth.BLADE[F.trust], fever: F => 'EXCHANGES TO GO: ' + F.bell,
  kiln: F => 'GLOWING: YOURS ' + (F.p.glow.map(k => WORD[k]).join(', ') || '-') + '   HIS ' + (F.r.glow.map(k => WORD[k]).join(', ') || '-')
};
function screen() {
  const F = W.F, d = D[F.room], h = N.habitNow(F), kn = h && N.known(F).filter(q => q.sit === h[0] && q.k === h[2])[0], ex = d.options ? d.options(F) : [];
  say('--- YOUR HEALTH ' + F.p.hp + ' OF ' + F.p.max + '   HIS ' + F.r.hp + ' OF ' + F.r.max); if (SHOW[F.room]) say(SHOW[F.room](F));
  say(d.free ? 'BLOWS ARE NOT USED UP HERE' : d.hides ? 'HE HOLDS ' + N.count(F.r.hand) + ' BLOWS, FACE DOWN' : 'HE HOLDS: ' + KS.map(k => WORD[k] + ' x' + F.r.hand[k]).join('  '));
  if (kn) say('YOUR FILE ON HIM: ' + SIT[h[0]] + ' HE THREW ' + WORD[h[2]] + ' ' + kn.n + ' OF ' + kn.of + ' TIMES. THAT MOMENT IS NOW.' + (F.shy === h[0] + h[2] ? ' YOU JUST BEAT IT: IT MAY BE A TRAP.' : ''));
  for (const k of KS) { const n = F.p.hand[k]; if (!n) { say('  [' + k + '] ' + WORD[k] + '  SPENT'); continue; } const s = d.same && d.same(F, k), t = s || (F.r.hand[k] || d.hides ? [N.tie(F, k) === 'p' ? 'TIE: YOURS' : 'TIE: HIS'] : ['NO TIE']); say('  [' + k + '] ' + WORD[k] + (d.free ? '' : ' x' + n) + '  | ' + d.fact(F, k)[0] + ' | ' + t[0]); }
  if (ex.length) say('  ALSO: ' + ex.map(o => '[' + o.id + '] ' + o.s + (o.on ? ' (ON)' : '')).join('  ')); if (d.foot) say('  ' + d.foot(F));
}
function next() { if (!W.F.now) N.seal(W.F, rng); }
if (arg[0] === 'new') {
  W = { seed: (+arg[2] || Math.floor(Math.random() * 1e9)) >>> 0 }; const id = arg[1], d = D[id]; W.F = N.start(Object.assign({ room: id, habits: N.draw(rng, 3), hold: 0.6 }, d.fight)); say('ALWAYS: STRIKE BEATS FEINT, FEINT BEATS GUARD, GUARD BEATS STRIKE. YOU BOTH CHOOSE IN SECRET, THEN BOTH BLOWS ARE THROWN.');
  if (!d.free && !d.lasting) say('EACH OF YOU HOLDS 2 OF EACH KIND. A THROWN BLOW IS SPENT. AS SOON AS ONE OF YOU HAS ONLY ONE KIND LEFT, BOTH GET NEW HANDS.'); if (id !== 'den' && !['penance', 'ice'].includes(id)) say('BOTH THROW THE SAME: WHOEVER HAS LESS HEALTH LANDS IT (AS MUCH: WHOEVER DID NOT LAND THE LAST ONE). THE BUTTON SAYS WHOSE.'); if (['penance', 'ice'].includes(id)) say('BOTH THROW THE SAME: THE BUTTON SAYS WHO LANDS IT.'); say(''); d.cards(W.F).forEach(c => c[0].forEach((l, i) => say(i ? l : '=== ' + l + ' ==='))); say(''); next(); screen();
} else {
  W = JSON.parse(fs.readFileSync(file, 'utf8')); const d = () => D[W.F.room];
  for (const a of arg) {
    const F = W.F; if (F.over) { say('THE FIGHT IS OVER.'); break; } next(); const id = KS.includes(a.toUpperCase()) ? a.toUpperCase() : a; if (d().act && d().act(F, id, null)) { if (KS.includes(id)) say('NOT YET.'); continue; }
    if (!KS.includes(id) || !F.p.hand[id]) { say('YOU CANNOT PRESS ' + a); continue; }
    const r = N.resolve(F, id, false); say('YOU THROW ' + WORD[r.p] + ', HE THROWS ' + WORD[r.r] + '.  ' + d().told(r, F, r.p === r.r ? 'BOTH ' + WORD[r.p] + ', ' + (r.won === 'p' ? 'YOU LAND IT' : 'HE LANDS IT') : WORD[r.won === 'p' ? r.p : r.r] + ' BEATS ' + WORD[r.won === 'p' ? r.r : r.p]) + (r.ev.includes('hand') ? '.  NEW HANDS' : ''));
    if (F.over) { say(F.over.winner === 'p' ? '*** YOU WIN ***' : '*** YOU LOSE ***'); break; }
  }
  if (!W.F.over) { next(); screen(); }
}
fs.writeFileSync(file, JSON.stringify(W)); console.log(out.join('\n'));
