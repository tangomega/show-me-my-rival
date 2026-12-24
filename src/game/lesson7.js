// SHOW ME MY RIVAL - what it kept of the last seventh fight (R.Lesson7, SEVENTH.md "What it kept"). Pure rules, no drawing.
//
// Over a whole seventh fight it is counted what you leaned on. When that fight is over, won or lost, the strongest of these patterns is stored.
// The Rival of the next run knows how to meet exactly that one, and says so before the first blow:
//   while the situation holds, a win with the known move wins nothing, and costs you RIPOSTE health (never the last of it).
//   Every other move is worth what it always was. Win twice (LEFT) with another one in that situation, and it forgets.
// The patterns: 'GS' after its Guard you Strike (nine of these), 'tb' you beat the stance it shows, 'tc' you copy it, 'tl' you play what the stance beats.
// Nothing here looks at what is sealed: its last move and the stance are on the screen.
// It rests inside a string, among the six, in the recital, and on the three pure routes, which have rules of their own.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' }, BEATS = { S: 'F', G: 'S', F: 'G' };
  // LEAST, SHARE: how often a pattern must have come, and in how much of its chances, to be one. A third is nobody's habit.
  var TUNE = { RIPOSTE: 2, LEFT: 2, LEAST: 5, SHARE: 0.5, TURNS: 10 };
  var IDS = ['SS', 'SG', 'SF', 'GS', 'GG', 'GF', 'FS', 'FG', 'FF', 'tb', 'tc', 'tl'], NONE = '-';

  function idOr(v) { return IDS.indexOf(v) >= 0 ? v : null; }
  // What is stored in the save: a pattern, '-' (it looked, and found none), or null (it has never looked).
  function kept(v) { return v === NONE ? NONE : idOr(v); }
  function fresh(id) { return idOr(id) ? { id: id, left: TUNE.LEFT } : null; }
  function lessonOr(l) { return l && typeof l === 'object' && idOr(l.id) && l.left >= 0 && l.left <= TUNE.LEFT && l.left === Math.floor(l.left) ? { id: l.id, left: l.left } : null; }

  // The move a pattern means when it showed `tell` and played `last` before: null if this is not its situation.
  function means(id, last, tell) {
    if (id.charAt(0) !== 't') return last === id.charAt(0) ? id.charAt(1) : null;
    if (MOVES.indexOf(tell) < 0) return null;
    return id === 'tb' ? LOSES_TO[tell] : id === 'tc' ? tell : BEATS[tell];
  }
  // PUBLIC: the move it waits for this very turn, or null. tell: the stance on the screen (left out: the one of duel.intel).
  function waits(duel, tell) {
    var a = duel && duel.altar, l = a && a.lesson, r;
    if (!l || !(l.left > 0) || a.soul || a.str || a.play || a.six || duel.over) return null;
    r = duel.r.moves; if (tell === undefined) tell = duel.intel && duel.intel.tell;
    return means(l.id, r.length ? r[r.length - 1] : null, tell);
  }
  // One exchange has been decided. Win some other way than it waits for, and it is less sure; at 0 it has forgotten.
  function after(duel, res) {
    var l = duel.altar.lesson, m = res.waits;
    if (!m || res.winner !== 'p' || res.pm === m || !(l.left > 0)) return;
    l.left--; res.events.push({ t: l.left ? 'lesson_less' : 'lesson_drop', id: l.id });
  }

  // ---------------------------------------------------------------- what you lean on
  // seen: { GS: 3, 'GS+': 2, ... }: how often, and how often it won. shown: the stance that stood there, or null.
  function note(seen, res, last, shown) {
    IDS.forEach(function (id) {
      var m = means(id, last, shown); if (!m) return;
      if (m !== res.pm) return;
      seen[id] = (seen[id] || 0) + 1;
      if (res.winner === 'p') seen[id + '+'] = (seen[id + '+'] || 0) + 1;
    });
    seen.n = (seen.n || 0) + 1;
  }
  function count(seen, k) { var n = seen && seen[k]; return n > 0 && isFinite(n) ? n : 0; }
  // The pattern of that fight: '-' if there was none, null if there was too little to see.
  function learn(seen) {
    var best = NONE, top = 0;
    IDS.forEach(function (id) {
      var n = count(seen, id), all = 0, v;
      (id.charAt(0) === 't' ? ['tb', 'tc', 'tl'] : MOVES.map(function (m) { return id.charAt(0) + m; })).forEach(function (k) { all += count(seen, k); });
      if (n < TUNE.LEAST || n < all * TUNE.SHARE) return;
      v = n - all / 3 + count(seen, id + '+') / 2;       // more often than chance, and more so if it worked
      if (v > top) { top = v; best = id; }
    });
    return best === NONE && count(seen, 'n') < TUNE.TURNS ? null : best;
  }

  R.Lesson7 = { TUNE: TUNE, IDS: IDS, NONE: NONE, idOr: idOr, kept: kept, fresh: fresh, lessonOr: lessonOr, means: means, waits: waits, after: after, note: note, learn: learn };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
