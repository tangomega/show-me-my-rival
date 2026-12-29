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
ok(res.gun && res.p.k === 'G' && res.won === 'p' && res.why === 'gun' && res.dmg > 0 && F.room.gun === 2, 'your shot hits whatever he throws');
// Fired in a try you lose, the gun comes back; fired in a stage you win, it is gone.
{ const lie = { gun: 1, out: true, stages: [1, 2], wraps: {}, stage: 1 };
  L.told(lie, F); ok(lie.gun === 1, 'a fired gun is not gone while the stage runs');
  F.over = { winner: 'r' }; L.told(lie, F); ok(lie.gun === 1, 'fired in a lost try: it comes back');
  F.over = { winner: 'p' }; L.told(lie, F); ok(lie.gun === 2, 'fired in a won stage: it is gone'); F.over = null; }
// CALL IT. Right: the cloth comes off, he takes 5, the gun is yours, his lie is told. Wrong: you take 3. Once a stage.
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S' } });
{ const hp = F.r.hp, c = L.call(F);
  ok(c && c.right && c.truth === 'S' && c.shows === 'G' && F.r.hp === hp - 5 && F.room.gun === 1 && F.room.out && !F.room.cloth, 'a right call is paid');
  ok(JSON.stringify(F) === JSON.stringify(L.view(F)) && F.r.slots[2].k === 'S', 'after a right call his hand is open and true');
  ok(L.call(F) === null, 'nothing left to call'); }
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2 } });
{ const hp = F.p.hp, c = L.call(F);
  ok(c && !c.right && F.p.hp === hp - 3 && F.room.cloth && !F.room.out, 'a wrong call costs 3');
  ok(L.call(F) === null && !L.canCall(F), 'once a stage'); }
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S', must: true }, r: { hp: 3 } });
{ const c = L.call(F); ok(c.right && F.r.hp === 1 && !F.over, 'a call never puts him down'); }
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2 }, p: { hp: 3 } });
ok(!L.canCall(F), 'no call you cannot pay for');
F.room.gunNow = true; res = Rule.resolve(F, 'S', Rule.legal(F, 'r')[0]);
ok(!res.gun && !F.room.gunNow, 'exactly once for you too');
// Marks on his kinds must not give the wrapped blow away.
F = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S' }, r: { marks: { S: 2 } } });
ok(Rule.weight(F, 'r', 2) === Rule.weight(L.view(F), 'r', 2), 'marks do not show through the cloth');

// Exactly once over a whole fight 7, whatever the six endings, also when you fall and get up.
const rng = R.RNG.create(+(process.env.SEED || 5));
// THREE KINDS: the first to have landed all three wins at once; the false blow counts as what it is, a shot as nothing.
{ const G = Rule.newFight({ sentence: 'liar', room: { wrap: 2, three: true } });
  Rule.resolve(G, 'S', 'F'); Rule.resolve(G, 'G', 'S'); ok(!G.over && G.room.got.p.S && G.room.got.p.G && !G.room.got.p.F, 'three: two kinds do not win');
  const r1 = Rule.resolve(G, 'F', 'G'); ok(G.over && G.over.winner === 'p' && r1.ev.some(e => e.why === 'three') && G.over.finisher === 'F', 'three: the third wins at once');
  const H = Rule.newFight({ sentence: 'liar', room: { wrap: 2, truth: 'S', three: true } });
  Rule.resolve(H, 'F', 2); ok(H.room.got.r.S === 1 && !H.room.got.r.G, 'three: the false blow counts as what it truly is');
  H.room.gunNow = true; Rule.resolve(H, 'G', Rule.legal(H, 'r')[0]); ok(!H.room.got.p.G, 'three: a shot is no kind');
  const K = Rule.newFight({ sentence: 'liar', room: { wrap: 3, truth: 'S', three: true, must: true } });
  Rule.resolve(K, 'S', 'F'); Rule.resolve(K, 'G', 'S'); Rule.resolve(K, 'F', 2); ok(!K.over && K.r.hp === 1, 'three: he still stands until he has lied'); }
// A stage where the wrapped blow is his last and hits 3 harder: it is thrown sixth every time, the player's view
// allows him the same kinds as the truth, and the number on it is the same under the cloth.
for (let t = 0; t < 60; t++) {
  const G = Rule.newFight({ sentence: 'liar', room: { wrap: rng.int(6), truth: t % 2 ? ['S', 'G', 'F'][rng.int(3)] : null, late: true, heavy: 3 }, cfg: { hpR: 200, hpP: 200 } });
  let good = true, same = true, wsame = true;
  for (let b = 0; b < 6 && !G.over; b++) {
    if (JSON.stringify(Rule.legal(G, 'r')) !== JSON.stringify(Rule.legal(L.view(G), 'r')) && !(G.room.lie && Rule.live(G, 'r') === 1)) same = false;
    if (G.room.cloth && Rule.weight(G, 'r', G.room.wrap) !== Rule.weight(L.view(G), 'r', G.room.wrap)) wsame = false;
    const c = L.choose(G, rng, { depth: 2 }), l = Rule.legal(G, 'p');
    if ((c.slot === G.room.wrap) !== (b === 5)) good = false;
    Rule.resolve(G, l[rng.int(l.length)], c.slot);
  }
  ok(good, 'late: the wrapped blow is thrown sixth'); ok(same, 'late: the view allows him what the truth allows'); ok(wsame, 'heavy: the number is the same under the cloth');
}
{ const G = Rule.newFight({ sentence: 'liar', room: { wrap: 2, heavy: 3 } }), H = Rule.newFight({ sentence: 'liar', room: { wrap: 2 } });
  ok(Rule.weight(G, 'r', 2) === Rule.weight(H, 'r', 2) + 3 && Rule.weight(G, 'r', 1) === Rule.weight(H, 'r', 1), 'heavy: only the wrapped blow');
  const K = Rule.newFight({ sentence: 'liar', room: { wrap: 2, stake: 2 } }), hp = K.p.hp; L.call(K); ok(K.p.hp === hp - 6, 'stake: a wrong call costs double'); }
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
