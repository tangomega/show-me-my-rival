// SHOW ME MY RIVAL 2.0 - boot and the run of the first playable (R.Game): title, the Kiln, a fire, the first stage
// of the hunt, an end card. Developed by tangoSHELL · 2026.
(function (R) {
  'use strict';
  var E;
  var ORDER = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon', 'seven'];
  function seed() { return ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0x100000000)) >>> 0; }
  function zero() { return { S: 0, G: 0, F: 0 }; }

  var G = R.Game = {
    run: null, rng: null,
    save: function () { R.Save.data.run = G.run; return R.Save.commit(); },
    // The fight in progress and the Rival's sealed blow are saved every turn: a reload cannot reroll him.
    saveFight: function (F, sealed) { if (!G.run) return; G.run.F = F; G.run.sealed = sealed; G.save(); },
    resumable: function () { var r = R.Save.data.run; return !!(r && r.order && r.fight < r.order.length && !r.over); },
    newRun: function () {
      var m = R.Save.data.meta; m.runs = (m.runs || 0) + 1;
      G.run = { n: m.runs, fight: 0, order: (G.order || ORDER).slice(), endings: [], marks: zero(), tears: zero(), rises: 0, F: null, sealed: null, over: false, hpNext: null, hpLess: 0, hpRNext: 0 };
      G.save();
      R.Bus.emit('run.start', { run: G.run.n, rules: R.RULES_VERSION, t: Date.now() });
      G.startFight();
    },
    resume: function () { G.run = R.Save.data.run; if (G.run.F && !G.run.F.over) E.go('fight', { fight: G.run.order[G.run.fight], F: G.run.F, sealed: G.run.sealed }); else G.startFight(); },
    startFight: function () { G.run.F = null; G.run.sealed = null; E.go('fight', { fight: G.run.order[G.run.fight] }); },
    // Called by the fight scene when a fight is over. ending = { blow, cost } from karma, or null.
    fightDone: function (def, over, ending, F) {
      var run = G.run; run.F = null; run.sealed = null;
      if (over.winner !== 'p') {
        run.rises++; run.falls = (run.falls || 0) + 1; var had = run.deaths || 0; run.deaths = Math.min(3, had + 1); G.save();   // rule sheet 7: each death gives him 1 more health later, 6 at most a run
        E.go('card', { head: def.form ? 'YOU ARE DOWN' : 'YOU GET UP', lines: def.form ? ['THE STAGE BEGINS AGAIN.'] : ['HE WAITS. THE FIGHT BEGINS AGAIN.', run.deaths > had ? 'PUTTING YOU DOWN MADE HIM STRONGER: 1 MORE HEALTH' + (run.deaths === 3 ? '. IT STOPS THERE.' : '.') : 'HE GAINS NO MORE HEALTH FROM YOUR FALLS.'], button: 'AGAIN', next: G.startFight, music: 'death' });
        return;
      }
      var in0 = run.tears || zero(), t1 = F.p.tears;      // a torn blow heals with the next fight won; what this fight tore goes along
      run.tears = { S: Math.max(0, t1.S - in0.S), G: Math.max(0, t1.G - in0.G), F: Math.max(0, t1.F - in0.F) };
      if (ending && ending.cost) { if (ending.cost.side === 'p') run.hpLess = ending.cost.hp; else run.hpRNext = ending.cost.hp; }
      if (ending) { run.endings.push(ending.blow); run.marks = G.capped((R.Karma && R.Karma.marks) ? R.Karma.marks(run.endings) : G.marksOf(run.endings), 3); run.his = G.hisOf(run.endings); }
      run.fight++; run.rises = 0;
      if (run.fight >= run.order.length) {
        run.over = true; R.Save.data.meta.wins = (R.Save.data.meta.wins || 0) + 1; G.save();
        R.Bus.emit('run.end', { run: run.n, won: true, endings: run.endings.slice() });
        var fl = run.falls || 0, one = run.order.length === 1 && def.form && !def.seven;      // a single stage opened by ?fight=: say only what is true
        E.go('card', { head: 'HE IS DOWN', lines: one ? ['STAGE ' + (def.stage || 1) + ' OF ' + (def.name || 'FIGHT 7') + ' IS WON.', def.form === 'hunt' && R.HuntStages && R.HuntStages.tally ? R.HuntStages.tally(fl) : fl ? 'YOU FELL ' + fl + (fl === 1 ? ' TIME.' : ' TIMES.') : 'YOU DID NOT FALL.'] : ['SIX ROOMS AND THE ONE WHO WAITED.', 'YOUR LAST BLOWS: ' + run.endings.slice(0, 6).map(function (k) { return k === 'S' ? 'KILL' : k === 'G' ? 'SPARE' : 'BETRAY'; }).join(' ')].concat(ending && R.Karma && R.Karma.TEXT.last[def.form] ? [R.Karma.TEXT.last[def.form][ending.blow]] : []), button: 'TO THE TITLE', next: function () { E.go('title'); }, music: null });
        return;
      }
      G.save(); G.fire();
    },
    capped: function (m, top) { return { S: Math.min(top, m.S || 0), G: Math.min(top, m.G || 0), F: Math.min(top, m.F || 0) }; },
    // Rule sheet 5: each repeat of an ending makes the blow that beats that kind 1 heavier in his hand, 2 at most.
    hisOf: function (endings) { var n = G.marksOf(endings), BY = { S: 'G', G: 'F', F: 'S' }, h = zero(), k; for (k in BY) h[BY[k]] = Math.max(0, Math.min(2, n[k] - 1)); return h; },
    marksOf: function (endings) { var m = zero(); for (var i = 0; i < endings.length; i++) m[endings[i]]++; return m; },
    // The fire between two fights. Health is per fight; the fire mends one torn kind.
    fire: function () {
      var run = G.run, torn = null, ks = ['S', 'G', 'F'], i, pick = !!(R.Book && R.Book.atFire);
      // With the book in the build the fire mends nothing by itself: the player picks one of MEND, BURN, LEAN there.
      if (!pick) { for (i = 0; i < 3; i++) if (run.tears[ks[i]] > 0 && (torn === null || run.tears[ks[i]] > run.tears[torn])) torn = ks[i]; if (torn) run.tears[torn]--; }
      G.save();
      var show = function (more, what) {
        R.Bus.emit('fire', { run: run.n, after: run.fight, healed: 0, mended: what ? what.mended : torn, pick: what ? what.pick : null });
        E.go('card', { fire: true, hand: true, head: 'THE FIRE', lines: (pick ? [] : [torn ? 'IT MENDS YOUR TORN ' + R.NAME[torn] + '.' : 'NOTHING OF YOURS IS TORN.']).concat(more || [], [R.Karma && R.Karma.TEXT.fire[run.endings[run.endings.length - 1]] || 'HE SITS ACROSS FROM YOU.', 'THIS IS YOUR HAND NOW.']), button: 'GO ON', next: G.startFight, music: 'bonfire' }); };
      if (pick) R.Book.atFire(show); else show();
    }
  };

  function boot() {
    var storage = null, name, q = '';
    E = R.Engine;
    try { storage = window.localStorage; storage.getItem('x'); } catch (e) { storage = null; }
    R.Save.init(storage);
    try { q = window.location.search || ''; } catch (e2) { q = ''; }
    var sm = /[?&]seed=(\d+)/.exec(q);                 // ?seed=7: the same Rival every time (tests and test players)
    G.rng = R.RNG.create(sm ? +sm[1] : seed());
    E.init(document.getElementById('game'));
    for (name in R.Scenes) E.scene(name, R.Scenes[name]);
    G.plain = /[?&]plain\b/.test(q);                    // ?plain: the plain stage instead of the move library
    var m = /[?&]fight=([a-z0-9.]+)/.exec(q);          // ?fight=hunt1 starts a run at that fight (for tests and films)
    var sv = /[?&]seven=([SGFsgf]{6})\b/.exec(q);     // ?seven=SSSSSS plays fight 7 for those six endings, stage after stage (fights/seven.chain.js)
    if (sv && R.SevenRun) { E.start(); if (!R.SevenRun.start(sv[1])) E.go('title', null, 0.3); }
    else if (m && R.Fights.get(m[1])) { G.order = [m[1]]; E.start(); G.newRun(); G.order = null; }
    else { E.go('title', null, 0.3); E.start(); }
    var flush = function () { if (G.run) G.save(); };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
