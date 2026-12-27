// Checks of the Cruel's sentence and its form in fight 7.  node v2/tools/test_cruel.js
'use strict';
const R = require('./load.js')(), Rule = R.Rule, C = R.Cruel, S = R.Seven;
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
const rng = R.Rng ? new R.Rng(7) : null, rnd = (() => { let s = 5; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
const fresh = room => Rule.newFight({ id: 't', sentence: 'cruel', room: Object.assign({}, room), r: { hp: 200 }, p: { hp: 200, max: 200 } });
// the pin: a kind it holds, never legal for it; none on a dark turn or with fewer than three kinds
for (let g = 0; g < 300; g++) {
  const F = fresh({ auto: [1, 3, 4][g % 3] }); let offers = 0;
  while (!F.over && F.turn < 40) {
    const pin = C.pinOf(F), legalR = Rule.legal(F, 'r'), legalP = Rule.legal(F, 'p'), t = F.r.thrown % 6, darkBefore = F.room.turns.slice();
    if (pin) { ok(legalR.indexOf(pin) < 0, 'pinned kind is legal'); ok(Rule.left(F, 'r', pin) > 0, 'pin of a kind it does not hold'); ok(C.held(F).length === 3, 'pin with fewer than three kinds'); }
    if (!F.room.turns[t]) ok(!pin, 'pin on a dark turn');
    const pk = legalP[Math.floor(rnd() * legalP.length)], rk = legalR[Math.floor(rnd() * legalR.length)], hp = F.p.hp;
    const res = Rule.resolve(F, pk, Rule.slotOf(F, 'r', rk));
    if (res.offer) { offers++; ok(!!pin && res.won === 'r', 'offer without a pin'); ok(!F.room.open, 'offer left open for a bot');
      const gave = F.room.turns[t] === 0 && darkBefore[t] === 1;
      if (F.room.auto === 1) ok(!gave && F.p.hp === Math.max(0, hp - res.offer.dmg), 'habit never: wound not taken');
      if (F.room.auto === 3) ok(gave && F.p.hp === hp, 'habit always: wound not carried'); }
    else if (res.won === 'r') ok(F.p.hp < hp, 'a plain wound did not land');
  }
}
// on the screen the wound waits
{ let seen = 0;
  for (let g = 0; g < 200 && seen < 20; g++) { const F = fresh({}); while (!F.over && F.turn < 30) { F.room.ask = 1; const lp = Rule.legal(F, 'p'), lr = Rule.legal(F, 'r'), hp = F.p.hp, t = F.r.thrown % 6;
    const res = Rule.resolve(F, lp[Math.floor(rnd() * lp.length)], Rule.slotOf(F, 'r', lr[Math.floor(rnd() * lr.length)]));
    ok(F.room.ask === 0, 'ask not cleared');
    if (res.offer) { seen++; ok(F.room.open && F.p.hp === hp, 'the wound did not wait');
      if (seen % 2) { const a = C.answer(F, true); ok(a.gave && F.room.turns[t] === 0 && F.p.hp === hp && C.left(F) === a.left && a.fed === Math.ceil(res.offer.dmg * F.room.feed), 'handing over'); }
      else { const a = C.answer(F, false); ok(!a.gave && F.p.hp === Math.max(0, hp - res.offer.dmg) && F.room.turns[t] === 1, 'taking it'); }
      ok(!F.room.open && C.answer(F, true) === null, 'offer answered twice'); } } }
  ok(seen >= 20, 'no offers seen'); }
// a refused wound that ends you ends the fight
{ const F = fresh({}); F.p.hp = 1; let done = false;
  for (let g = 0; g < 400 && !done; g++) { const G2 = Rule.clone(F); G2.room.ask = 1; const lp = Rule.legal(G2, 'p'), lr = Rule.legal(G2, 'r'); const res = Rule.resolve(G2, lp[g % lp.length], Rule.slotOf(G2, 'r', lr[(g >> 2) % lr.length]));
    if (res.offer) { ok(res.offer.lethal && !G2.over, 'lethal offer ended the fight early'); C.answer(G2, false); ok(G2.over && G2.over.winner === 'r', 'refused lethal wound did not end it'); done = true; } }
  ok(done, 'no lethal offer found'); }
// the form: his six turns through the whole fight
{ const plan = S.of('SFSSFS'.split('')); ok(plan.form === 'cruel', 'plan is not the Cruel');
  const st = S.begin(plan, null); ok(st.turns.join('') === '111111', 'begin');
  let a = S.stage(plan, 1, null, st); ok(a.opts.sentence === 'cruel' && a.opts.room.turns.join('') === '111111' && a.fight === 'cruel', 'stage 1');
  let F = Rule.newFight(a.opts); F.room.turns[2] = 0; F.room.turns[4] = 0; F.room.given = 2; F.over = { winner: 'r' }; S.after(plan, st, F); ok(st.turns.join('') === '111111', 'a fall changed his turns');
  F.over = { winner: 'p' }; S.after(plan, st, F); ok(st.turns.join('') === '110101', 'a won stage did not keep the dark turns');
  a = S.stage(plan, 3, null, st); ok(a.opts.room.turns.join('') === '110101', 'dark turns not carried'); ok(a.opts.r.hp === C.HP[1] && a.opts.room.heavy === C.HEAVY[1], 'step 2 numbers');
  F = Rule.newFight(a.opts); ok(C.pinOf(F) !== null, 'no pin on turn 1'); F.over = { winner: 'p' }; S.after(plan, st, F); ok(st.turns.join('') === '111101', 'a clean stage did not give a turn back');
  const slip = S.stage(plan, 2, null, st); ok(slip.opts.sentence !== 'cruel' && !slip.opts.room.turns, 'a slip got his turns');
  let most = 0; for (let i = 0; i < 729; i++) { const e = []; let v = i; for (let j = 0; j < 6; j++) { e.push('SGF'[v % 3]); v = v / 3 | 0; } const p = S.of(e); if (p.form === 'cruel') most = Math.max(most, p.steps); }
  ok(most <= 7 && most >= 4, 'steps asked: ' + most); }
// ---- his last stage: with each kind it may wound you once, the second time kills, unless he carries it. You win by its health
{ const plan = S.of('SFSSFS'.split('')), L = plan.stages.length, st = S.begin(plan, null);
  for (let i = 1; i < L; i++) ok(!S.stage(plan, i, null, st).opts.room.twice, 'its last rule stands before the last stage');
  let kills = 0, saved = 0, sd = 5; const rnd = m => { sd = (sd * 1664525 + 1013904223) >>> 0; return Math.floor(sd / 4294967296 * m); };
  for (let g = 0; g < 300; g++) { const o = S.stage(plan, L, null, st).opts; o.room.auto = 1 + g % 4; o.room.turns = [1, g % 2, 1, g % 3 ? 1 : 0, 1, 1]; const F = Rule.newFight(o); ok(F.room.twice === 1 && F.room.cut === 'S', 'no last rule in the last stage, or not the wound of the blow you ended most fights with');
    while (!F.over && F.turn < 200) { const row = F.room.cut, lit = F.room.turns[F.r.thrown % 6], lp = Rule.legal(F, 'p'), lr = Rule.legal(F, 'r'); ok(!C.pinOf(F), 'something is held back in the last stage');
      const res = Rule.resolve(F, lp[rnd(lp.length)], lr[rnd(lr.length)]), k = res.r.k, gave = res.ev.some(e => e.what === 'carried');
      ok(!!res.offer === !!(res.won === 'r' && lit), 'a red turn without an offer, or a dark one with one');
      if (res.won === 'r' && row.includes(k)) { if (gave) { saved++; ok(!F.over && F.room.cut === row, 'a carried wound landed'); } else { kills++; ok(F.over && F.over.winner === 'r', 'the same blow twice did not kill'); } }
      else ok(F.room.cut === row + (res.won === 'r' && !gave ? k : ''), 'the wounds counted are wrong');
      if (res.won === 'p') ok(!F.over || F.over.winner === 'p' && F.r.hp === 0, 'you won by something else than its health'); } }
  ok(kills > 20 && saved > 20, 'the last rule never matters: ' + kills + ' ' + saved); }
console.log(bad ? 'test_cruel: ' + bad + ' of ' + n + ' checks FAILED' : 'test_cruel: all ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
