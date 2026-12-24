// SHOW ME MY RIVAL - the hunt: the ruthless seventh fight as Frank wants it to feel, fight or flight (KARMA.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// Nothing about the three moves changes. What changes is where he is: so many steps behind you. After every exchange he comes nearer.
//   a Strike you win    hurts him, more the nearer he is, and holds him off for a moment
//   a Guard you win     gives you two steps and some health
//   a Feint you win     loses him: he is as far away as he can be
//   a tie               he comes on
//   an exchange you lose, away from him: nothing touches you, but he is nearer than he was. At your back: he has you. That is the only way he ever hits you in a hunt,
//                       and it is not a hit but a beating (R.Beat7), after which you lie as far away as he could throw you. With no step left between you a tie locks the blades; a second one in a row is lost, too
// Far away he shows a stance, and says how often it is true. At your back there is no stance any more, but his shadow is there before him, and it never lies:
// it shows one move that he will NOT play. So the turn in which you know most is the one in which you can lose most.
// Stage 2: he has watched what you do when he is at your back. The screen counts it, and says what he takes from it.
//
// State: duel.altar.hunt = { gap, max, step: how many he takes, no: the move the shadow rules out, near: { S, G, F } }. Plain data, saved with the duel. Only a run with run.hunt7 has it.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' };
  var T = {
    MAX: 5, START: 4, NEAR: 1,            // steps. NEAR: from here on he is at your back
    HIT: [2, 1, 1, 0, 0, 0],              // what your hits gain, by the steps between you
    MOST: [6, 5, 3, 2, 1, 1],             // and never more than this, whatever cards you carry: far away nobody hits hard
    TRUE: [0, 0, 0.4, 0.5, 0.6, 0.6],     // how often his stance is true; the screen says the same number
    PUSH: { S: 1, G: 2 }, BREATH: 1,      // the steps a won Strike and a won Guard give you, and the health of a won Guard
    BEATING: [0, 12, 14], LOSE: 1,          // what it costs to be caught, by stage; the steps more that he makes when you lose away from him
    BEATS: 3,                             // how many beatings there are (scene7_beat.js). None comes again before all have been
    KNOWS: 0.6, SEEN: 2,                  // how often he plays the likely one at your back (likely), and from how many times on a habit of yours counts
    AFTER: 2,                             // where he stands when you get up from a beating: it is no way out
    RUN: 2, WALL: 3                       // after the turn: of stage 1 he takes two steps, of stage 2 there are only three steps of ground left
  };

  function of(duel) { return (duel && duel.altar && duel.altar.hunt) || null; }
  function start(stage, caught) { return { stage: stage, gap: T.START, max: T.MAX, step: 1, no: null, near: { S: 0, G: 0, F: 0 }, lock: 0, caught: caught || 0 }; }      // caught: over the whole fight, so that no beating comes twice
 
  function near(h) { return h.gap <= T.NEAR; }
  function hit(h) { return T.HIT[h.gap]; }
  function most(h) { return T.MOST[h.gap]; }
  // What a hit of his takes in the exchange itself: nothing. Either you are out of his reach, or he has you, and then it is a beating (after)
  function touch() { return 0; }
  // What you have done most with him at your back, if anything: { move, n }
  function habit(h) {
    var best = null, i, m, tie = false;
    if (h.stage !== 2) return null;
    for (i = 0; i < 3; i++) { m = MOVES[i]; if (!best || h.near[m] > h.near[best]) { best = m; tie = false; } else if (h.near[m] === h.near[best]) tie = true; }
    return tie || h.near[best] < T.SEEN ? null : best;
  }
  // At your back: what he plays 6 times in 10, and the screen says so. The answer to your habit, once he has one of you (stage 2); before that the one that meets
  // the only button of yours that cannot lose. So the safe one mostly locks the blades, and the one that wins can cost you a beating
  function likely(h) { var m = habit(h), x = m && LOSES_TO[m]; return !h.no ? null : x && x !== h.no ? x : LOSES_TO[h.no] === undefined ? null : safe(h.no); }
  function safe(no) { for (var i = 0; i < 3; i++) if (LOSES_TO[MOVES[i]] === no) return MOVES[i]; return null; }
  // PUBLIC. What the screen may show.
  function view(duel) {
    var h = of(duel); if (!h) return null;
    return { gap: h.gap, max: h.max, step: h.step, near: near(h), no: near(h) ? h.no : null, truth: near(h) ? 0 : T.TRUE[h.gap], stage: h.stage, count: h.stage === 2 ? h.near : null, habit: near(h) ? habit(h) : null, likely: near(h) ? likely(h) : null, wins: { S: Math.min(h.max, h.gap + T.PUSH.S) - 1, G: Math.min(h.max, h.gap + T.PUSH.G) - 1, F: h.max - 1 }, hit: hit(h), lock: h.lock || 0, beating: near(h) ? T.BEATING[h.stage] : 0 };
  }
  // His answer for this turn. q as for brain.commit.
  function seal(duel, brain, q) {
    var h = of(duel), c = {}, k, s, m, x;
    for (k in q) c[k] = q[k];
    if (near(h)) {
      c.noTell = true; h.no = null;
      m = habit(h); x = m && LOSES_TO[m];
      if (c.legalR.length > 2) { k = c.legalR.filter(function (y) { return y !== x; }); h.no = k[c.rng.int(k.length)]; c.legalR = c.legalR.filter(function (y) { return y !== h.no; }); }
      x = likely(h);
      if (x && c.legalR.length === 2) { if (c.rng.next() >= T.KNOWS) x = c.legalR[c.legalR[0] === x ? 1 : 0]; c.force = { move: x, tell: x }; }      // exactly as often as the screen says
    }
    s = brain.commit(c); s.beat = null; s.shown = !c.noTell;
    if (s.shown) { k = c.legalR.filter(function (y) { return y !== s.move; }); s.tell = c.rng.next() < T.TRUE[h.gap] || !k.length ? s.move : k[c.rng.int(k.length)]; s.honest = s.tell === s.move; }
    return s;
  }
  // What his cards have scratched off you in an exchange that did not end in a beating never happened: far away nothing touches you, and a beating has its price
  function clean(duel, res) {
    var ev = res.events, i, n = 0;
    for (i = ev.length - 1; i >= 0; i--) if (ev[i].side === 'p' && (ev[i].t === 'dmg' && ev[i].by !== 'exchange' || ev[i].t === 'ko')) { if (ev[i].t === 'dmg') n += ev[i].n; ev.splice(i, 1); }
    if (!n) return;
    duel.p.hp = Math.min(duel.p.maxHp, Math.max(0, duel.p.hp) + n); duel.tally.lostP -= n; res.dmgP -= n; if (duel.over === 'r') { duel.over = null; res.over = null; }
  }
  // Called at the end of R.Combat's resolve (R.Altar.after), before anything else of the route is counted.
  function after(duel, res) {
    var h = of(duel), w = res.winner, ev = res.events, from = h.gap, to = from, n;
    duel.tension = res.tensionAfter = 0; duel.r.status.guardBroken = duel.p.status.guardBroken = 0;
    if (near(h)) h.near[res.pm]++;
    if (w !== 'p') clean(duel, res);
    duel.p.status.bleed = 0;                                     // what has not touched you has not cut you, and a beating is counted as a whole
    h.no = null;
    if (w === 'p') {
      if (res.pm === 'F') to = h.max; else to = Math.min(h.max, from + T.PUSH[res.pm]);
      if (res.pm === 'G' && !duel.over && (n = Math.min(T.BREATH, duel.p.maxHp - duel.p.hp)) > 0) { duel.p.hp += n; res.healP += n; ev.push({ t: 'heal', side: 'p', n: n, by: 'away' }); }
    } else if (!duel.over && !w && from === 0 && !h.lock) { h.lock = 1; ev.push({ t: 'steps', from: 0, away: 0, to: 0, lock: true }); return; }
    else if (!duel.over && (w ? near(h) : from === 0)) {
      n = Math.min(T.BEATING[h.stage], duel.p.hp); duel.p.hp -= n; duel.tally.lostP += n; res.dmgP += n; ev.push({ t: 'dmg', side: 'p', n: n, by: 'caught' }); ev.push({ t: 'caught', n: n, beat: h.caught }); h.caught++; to = T.AFTER + h.step;
      if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); }
    } else if (w) to = Math.max(0, from - T.LOSE);
    h.lock = 0; if (duel.over) return;
    h.gap = Math.max(0, to - (w === 'p' ? 1 : h.step));       // on a turn that you win he only ever takes one
    ev.push({ t: 'steps', from: from, away: to, to: h.gap });
  }
  function turn(duel) { var h = of(duel); if (h.stage === 1) h.step = T.RUN; else { h.max = T.WALL; h.gap = Math.min(h.gap, h.max - 1); } }
  function sane(h) { return h === undefined || h === null || !!(typeof h === 'object' && h.gap >= 0 && h.gap <= T.MAX && h.gap === Math.floor(h.gap) && h.max >= T.WALL && h.max <= T.MAX && (h.step === 1 || h.step === T.RUN) && h.near && MOVES.every(function (m) { return h.near[m] >= 0; }) && (h.lock === undefined || h.lock === 0 || h.lock === 1) && (h.no === null || MOVES.indexOf(h.no) >= 0)); }

  R.Hunt7 = { TUNE: T, of: of, start: start, near: near, hit: hit, touch: touch, most: most, view: view, seal: seal, after: after, turn: turn, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
