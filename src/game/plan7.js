// SHOW ME MY RIVAL 2.0 - how the seventh fight is put together from the six endings (R.Plan7). Pure rules, no drawing.
// Not in the build yet (tools/build.js): the 2.0 core loads it when it is there. Tested by tools/test_plan7.js.
//
// An ending is the blow that put him down: 'S' a kill, 'G' a mercy, 'F' a betrayal. Six of them, in the order of the fights.
//   The form: the hunt (mostly kills), the duel (mostly mercies), the liar (mostly betrayals). Tied kinds: the later one wins.
//             The Cruel: never spared, and at least CRUEL kills and CRUEL betrayals.
//   Its kind: the ending the form stands for. In the Cruel, the more frequent of kill and betrayal (tied: the later).
//   Stages 1 to 5, in the order of the endings: an ending of the form's kind is fought under the form's rule, one step
//   harder each time. Any other ending is a slip: that room breaks into the arena, with its sentence and the body he had
//   there. Never more than SLIPS of them: the oldest ones fade, and are fought as the form.
//   Stage 6 is always the form's, at its highest step: the end belongs to what you did most. If the sixth ending is of
//   another kind, its room is only where that stage stands (place), with no rule of its own.
//   Six endings of one kind: no slips, and a seventh stage that nobody else sees.
//   Every stage is a checkpoint (again): you get up where the stage began, never with less than a share of your health.
(function (R) {
  'use strict';
  var KINDS = ['S', 'G', 'F'], FORM = { S: 'hunt', G: 'duel', F: 'liar' }, ROOMS = ['nave', 'tower', 'kiln', 'wake', 'feast', 'moon'];
  var TUNE = { CRUEL: 2, SLIPS: 3, FLOOR: 3, PAGES: 2 };      // FLOOR: a retry never starts under 1/FLOOR of your health; PAGES: what he may learn from your deaths in one stage

  function ok(e) { return Array.isArray(e) && e.length === 6 && e.every(function (k) { return KINDS.indexOf(k) >= 0; }); }
  function count(e) { var n = { S: 0, G: 0, F: 0 }; e.forEach(function (k) { n[k]++; }); return n; }
  // The most frequent of `kinds`; tied, the one that came last.
  function most(e, kinds) {
    var n = count(e), best = null;
    kinds.forEach(function (k) { if (!n[k]) return; if (!best || n[k] > n[best] || n[k] === n[best] && e.lastIndexOf(k) > e.lastIndexOf(best)) best = k; });
    return best;
  }
  function form(e) {
    var n = count(e);
    if (!n.G && n.S >= TUNE.CRUEL && n.F >= TUNE.CRUEL) return { id: 'cruel', kind: most(e, ['S', 'F']) };
    var k = most(e, KINDS); return { id: FORM[k], kind: k };
  }
  // PUBLIC: the whole plan, or null for endings that are not six of S, G, F.
  function of(e) {
    if (!ok(e)) return null;
    var f = form(e), stages = [], i, slips = [], step = 0, pure = e.every(function (k) { return k === e[0]; });
    for (i = 0; i < 5; i++) if (e[i] !== f.kind) slips.push(i);
    slips = slips.slice(Math.max(0, slips.length - TUNE.SLIPS));      // the oldest fade
    for (i = 0; i < 6; i++) {
      var slip = slips.indexOf(i) >= 0;
      stages.push({ n: i + 1, room: ROOMS[i], ending: e[i], kind: slip ? 'slip' : i === 5 ? 'last' : 'form', step: slip ? 0 : ++step,
        place: slip || i === 5 && e[i] !== f.kind ? ROOMS[i] : null, faded: !slip && i < 5 && e[i] !== f.kind });
    }
    if (pure) stages.push({ n: 7, room: null, ending: e[0], kind: 'beyond', step: ++step, place: null, faded: false });
    return { form: f.id, kind: f.kind, pure: pure, steps: step, slips: slips.length, stages: stages };
  }
  // PUBLIC: you fell in a stage. entry: what you had when it began { hp, max }. deaths: how often you have fallen in it, this one included.
  // You get up at its beginning with what you had, never under a share of your health; he keeps what he learned (pages, at most PAGES a stage).
  function again(entry, deaths) {
    var floor = Math.ceil(entry.max / TUNE.FLOOR);
    return { hp: Math.max(entry.hp, floor), lifted: entry.hp < floor, pages: Math.min(deaths, TUNE.PAGES), short: deaths > 1 };      // short: his finishing blow has been seen in full, it plays as a cut
  }

  R.Plan7 = { TUNE: TUNE, ROOMS: ROOMS, KINDS: KINDS, of: of, form: form, again: again };
})(globalThis.RIVAL = globalThis.RIVAL || {});
