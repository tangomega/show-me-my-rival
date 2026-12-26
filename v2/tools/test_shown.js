// Every number a button shows must be what the blow does. For every room and form: random fights; before each
// exchange take what the player's button shows (R.Rule.weightOf + the tie bonus), and after it, if the player's blow
// landed, compare with what it really did before any floor (res.force; 0 when a rule turns it into something else).
// Usage: node v2/tools/test_shown.js [n=60]. Prints every sentence whose number was ever wrong and exits 1.
'use strict';
const R = require('./load.js')(), Rule = R.Rule;
const n = +((process.argv.find(a => /^n=/.test(a)) || 'n=60').slice(2));
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const ids = [null].concat(Object.keys(Rule.sentences));
const seen = {}, bad = {};
let checks = 0;
for (const id of ids) {
  const def = { sentence: id, id: id || 'bare rule' };
  seen[String(id)] = 1;
  for (let g = 0; g < n; g++) {
    let F;
    try { F = Rule.newFight({ id: def.id, sentence: def.sentence, cfg: { hpR: 30 }, room: {} }); } catch (e) { bad[def.id] = 'cannot start alone: ' + e.message; break; }
    for (let t = 0; t < 60 && !F.over; t++) {
      const lp = Rule.legal(F, 'p'), lr = Rule.legal(F, 'r'), pk = lp[Math.floor(rnd() * lp.length)], rk = lr[Math.floor(rnd() * lr.length)];
      const shown = Rule.weightOf(F, 'p', pk) + F.pot, hisShown = Rule.weightOf(F, 'r', rk) + F.pot;
      let res; try { res = Rule.resolve(F, pk, rk); } catch (e) { bad[def.id] = 'throws: ' + e.message; break; }
      if (res.won === 'p' && res.force !== undefined) { checks++; if (res.force !== shown) bad[def.id] = (bad[def.id] || '') + (String(bad[def.id] || '').length < 90 ? ' yours showed ' + shown + ' did ' + res.force + ';' : ''); }
      if (res.won === 'r' && res.force !== undefined) { checks++; if (res.force !== hisShown) bad[def.id] = (bad[def.id] || '') + (String(bad[def.id] || '').length < 90 ? ' his showed ' + hisShown + ' did ' + res.force + ';' : ''); }
    }
  }
}
const names = Object.keys(bad);
names.forEach(s => console.log('WRONG NUMBER in ' + s + ':' + bad[s]));
console.log('shown: ' + checks + ' landed blows compared in ' + Object.keys(seen).length + ' sentences, ' + names.length + ' with a wrong number');
process.exit(names.length ? 1 : 0);
