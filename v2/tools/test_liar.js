// The liar's sentence against its own text. Usage: node v2/tools/test_liar.js
'use strict';
const R = require('./load.js')(), Rule = R.Rule, L = R.Liar;
let n = 0, bad = 0;
function ok(c, what) { n++; if (!c) { bad++; console.log('FAIL ' + what); } }
const count = (F, side) => { const c = { S: 0, G: 0, F: 0 }; F[side].slots.forEach(s => c[s.k]++); return c; };

// An honest stage: a blow is wrapped, the hand is two of each, nothing differs from the view.
let F = Rule.newFight({ sentence: 'liar', room: { wrap: 2 } });
ok(F.room.cloth && !F.room.lie && F.room.truth === null, 'honest stage has a cloth and no lie');
ok(JSON.stringify(count(F, 'r')) === '{"S":2,"G":2,"F":2}', 'honest hand is two of each');
let res = Rule.resolve(F, 'S', 2);
ok(res.ev.some(e => e.what === 'cloth' && e.lie === false) && !F.room.out && !F.room.cloth, 'honest cloth falls and is not the lie');

// The stage with the lie: slot 2 shows Guard and is a Strike.
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S' } });
let V = L.view(F);
ok(F.r.slots[2].k === 'S' && V.r.slots[2].k === 'G', 'the view shows what the blow claims');
ok(V.room.truth === null && V.room.lie === false && V.r.slots[2].shows === undefined, 'the view holds no secret');
ok(JSON.stringify(V) === JSON.stringify(L.view(Rule.newFight({ sentence: 'liar', room: { wrap: 2 } }))), 'the view of a lie equals the view of an honest stage');
ok(Rule.weight(F, 'r', 2) === Rule.weight(V, 'r', 2), 'the wrapped blow weighs what it shows');
ok(L.suppose(F, 'F').r.slots[2].k === 'F' && L.suppose(F, 'G').room.lie === false, 'suppose puts a guess in');
// Ties count the truth: both throw Strike first. He truly holds 3 Strikes, you 2, so you take it. The view says even.
ok(Rule.tieWinner(V, 'S') === null && Rule.tieWinner(F, 'S') === 'p', 'a tie counts the truth');
// You answer the "Guard" with a Feint. It was a Strike: it lands.
res = Rule.resolve(F, 'F', 2);
ok(res.won === 'r' && res.r.k === 'S' && res.lie && res.lie.shows === 'G', 'the false blow is resolved as what it is');
ok(F.room.out && F.room.landed === 1 && !F.room.cloth, 'the lie is out');
ok(F.r.slots[2].k === 'G' && F.r.slots[2].shows === undefined, 'afterwards the blow is what it shows');
while (Rule.live(F, 'r') < 6 && !F.over) Rule.resolve(F, Rule.legal(F, 'p')[0], Rule.legal(F, 'r')[0]);
ok(JSON.stringify(count(F, 'r')) === '{"S":2,"G":2,"F":2}' && JSON.stringify(F) === JSON.stringify(L.view(F)), 'the next hand is honest and open');
// Your own lie, once his is out: a Guard that is truly a Strike beats his Feint, is spent as a Guard, and comes once.
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S' } });
ok(F.room.gun === 0, 'he holds the gun at first');
F.room.gunNow = true; res = Rule.resolve(F, 'G', 4);
ok(!res.gun && res.p.k === 'G' && res.won === 'r', 'no lie of yours before his');
Rule.resolve(F, 'S', 2);
ok(F.room.out && F.room.gun === 1, 'his lie out: the gun is yours');
F.room.gunNow = true; res = Rule.resolve(F, 'G', 5);
ok(res.gun && res.p.k === 'S' && res.won === 'p' && F.room.gun === 2 && F.p.slots.filter(s => s.k === 'G' && s.spent).length === 2, 'your Guard was a Strike and beat his Feint');
F.room.gunNow = true; res = Rule.resolve(F, 'S', Rule.legal(F, 'r')[0]);
ok(!res.gun && !F.room.gunNow, 'exactly once for you too');
// Marks on his kinds must not give the wrapped blow away.
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S' }, r: { marks: { S: 2 } } });
ok(Rule.weight(F, 'r', 2) === Rule.weight(L.view(F), 'r', 2), 'marks do not show through the cloth');

// Exactly once over a whole fight 7, whatever the six endings, also when you fall and get up.
const rng = R.RNG.create(+(process.env.SEED || 5));
for (const es of ['FFFFFF', 'FFSFGF', 'SFGFSF', 'GSFFSF', 'FSGSFF', 'SSFFFG']) {
  const plan = R.Seven.of(es.split(''));
  ok(plan.form === 'liar', es + ' is the liar');
  for (let g = 0; g < 40; g++) {
    const lie = L.draw(plan, rng); let lies = 0, cloths = 0, carry = { hp: 30, max: 30 };
    ok(plan.stages[lie.stage - 1].kind !== 'slip', 'the lie sits in a stage of the liar');
    for (let s = 1; s <= plan.stages.length; s++) {
      for (let tries = 0; tries < 40; tries++) {
        const st = L.arm(R.Seven.stage(plan, s, carry), lie), G = Rule.newFight(st.opts);
        if (G.sentence === 'liar' && lie.out) ok(!G.room.cloth, 'nothing is wrapped after the lie');
        while (!G.over && G.turn < 300) {
          const c = G.sentence === 'liar' ? L.choose(G, rng, { depth: 2 }) : R.Mind.choose(G, rng, { depth: 2 });
          const l = Rule.legal(G, 'p'), r2 = Rule.resolve(G, l[rng.int(l.length)], c.slot);
          if (r2.lie) lies++; if (r2.ev.some(e => e.what === 'cloth')) cloths++;
        }
        L.told(lie, G);
        if (G.over && G.over.winner === 'p') { carry = R.Seven.rest(G); break; }
      }
    }
    ok(lies === 1, es + ': he lied ' + lies + ' times ' + JSON.stringify(lie));
  }
}
console.log(bad ? bad + ' of ' + n + ' checks FAILED' : 'liar: ' + n + ' checks passed');
process.exit(bad ? 1 : 0);
