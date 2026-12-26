// SHOW ME MY RIVAL 2.0 - the goal of the Gallery of Snares. With every new hand each of you sets one snare in secret, for one kind of blow. Whoever LANDS a blow of that kind steps into the other's snare: his blow does nothing and he loses 5 himself.
//   A sprung snare is gone until the next hand. Before you have set yours, no blow can be thrown (the three buttons under the cards).
// F.clean: a kind of yours that his snare is NOT for (he left it in the open).
// F.snare = { p: kind | null (yours, for him), r: his, secret }, F.set: you have set yours. F.safe = kinds you have landed unharmed with this hand. res.ev gets 'sprung'; res.sprung = { on: side, k }.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var BITE = 5;
  function lay(F, g) { var h = F.liked, u, s = 0, w = KS.map(function (k) { var v = 1 + h[k]; s += v; return v; }), i; F.seed = (Math.imul(F.seed, 1664525) + 1013904223) >>> 0; u = F.seed / 4294967296 * s; for (i = 0; i < 3; i++) { u -= w[i]; if (u <= 0) return KS[i]; } return 'F'; }
  function clue(F) { var q = KS.filter(function (k) { return k !== F.snare.r; }); F.seed = (Math.imul(F.seed, 1664525) + 1013904223) >>> 0; F.clean = q[F.seed > 2147483648 ? 1 : 0]; }
  R.NightRooms.add('snare', {
    BITE: BITE, fight: { hp: 22, hpMax: 22, hpR: 22, hpRMax: 22 },
    start: function (F) { var g = R.Game && R.Game.rng; F.seed = Math.floor((g && g.next ? g.next() : Math.random()) * 4294967296) >>> 0; F.liked = { S: 0, G: 0, F: 0 }; F.snare = { p: null, r: null }; F.snare.r = lay(F); clue(F); F.set = false; F.safe = []; F.hisafe = []; },
    weight: function (F, s, w) { return Math.min(4, w - MI.extra(F, w) + 1) + MI.extra(F, w); },
    landed: function (F, w, k, res) {
      var o = other(w), l; if (F.snare[o] !== k) { (w === 'p' ? F.safe : F.hisafe).push(k); if (w === 'p') F.liked[k]++; return; }
      F.snare[o] = null; F[o].hp = res.was; res.dmg = 0; l = Math.min(BITE, F[w].hp); F[w].hp -= l; F.over = F[w].hp <= 0 ? { winner: o, by: 'snare' } : null; res.sprung = { on: w, k: k }; res.ev.push('sprung');
    },
    after: function (F, res) { if (F.over || res.ev.indexOf('hand') < 0) return; F.set = false; F.snare = { p: null, r: null }; F.snare.r = lay(F); clue(F); F.safe = []; F.hisafe = []; },
    guess: function (F) { var q = JSON.parse(JSON.stringify(F)), o; if (q.snare.p) { o = KS.filter(function (k) { return F.hisafe.indexOf(k) < 0; }); q.snare.p = o[Math.floor(Math.random() * o.length)] || null; } return q; },
    score: function (F) { return MI.health(F); },
    cards: function () { return [[['THE GALLERY OF SNARES', 'WITH EACH NEW HAND YOU SET A SNARE FOR ONE KIND OF BLOW, IN SECRET. HE SETS ONE FOR YOU.', 'WHOEVER LANDS THAT KIND STEPS IN: THE BLOW DOES NOTHING, AND HE LOSES 5 HIMSELF.', 'ONE KIND OF YOURS IS ALWAYS MARKED SAFE: HIS SNARE IS FOR ONE OF THE OTHER TWO.']]]; },
    options: function (F) { return F.set ? [] : KS.map(function (k) { return { id: 'set' + k, s: 'FOR ' + WORD[k] }; }); },
    act: function (F, id) { if (F.set) return false; if (id.slice(0, 3) === 'set') { F.snare.p = id.slice(3); F.set = true; try { R.Audio.sfx('seal', { pitch: 0.7 }); } catch (e) { /* silent */ } return true; } return KS.indexOf(id) >= 0; },
    fact: function (F, k) { return !F.set ? ['SET SNARE', false] : !F.snare.r ? ['HITS ' + N.weight(F, 'p', k), true] : F.safe.indexOf(k) >= 0 || F.clean === k ? ['SAFE, ' + N.weight(F, 'p', k), true] : ['HITS ' + N.weight(F, 'p', k) + '?', false]; },
    foot: function (F) { return !F.set ? 'WHICH OF HIS BLOWS DO YOU TRAP?' : (F.snare.p ? 'YOURS WAITS FOR HIS ' + WORD[F.snare.p] : 'YOUR SNARE IS SPRUNG'); },
    told: function (r, F, head) { return head + '. ' + (r.sprung ? r.sprung.on === 'p' ? 'YOU STEP INTO HIS SNARE' : 'HE STEPS INTO YOUR SNARE' : lost(r)); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
