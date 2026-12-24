// SHOW ME MY RIVAL - the hunt: the ruthless seventh fight as Frank wants it to feel, fight or flight (KARMA.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// ONLY A STRIKE HURTS IT. A STRIKE NEVER GETS YOU AWAY. Whoever comes here has ended six fights with a Strike: that habit is what gets him caught.
// He is so many steps behind you, and after every exchange he comes nearer, unless you got away in it.
//   a Strike you win    hurts him, deeper with him at your back, and he keeps coming
//   a Guard you win     does no damage, and gets you some steps away
//   a Feint you win     does no damage, and gets you as far away as one can be
//   a tie, or a loss    he comes nearer. Away from him that is all: nothing touches you. Only a Strike that he Guards brings him to you at once
//   a loss at your back he has you. That is the only way he ever hits you in a hunt, and it is not a hit but a beating (R.Beat7), after which he waits two steps from
//                       where you lie. With no step left between you a tie is a beating, too, and the screen says so
// Far away he shows a stance, and says how often it is true: the farther, the truer. At your back there is no stance any more, but his shadow is there before him, and it
// never lies: it shows one move that he will NOT play, and the screen says how often he plays the likelier one of the other two. So two of your buttons can win there, always:
// one that cannot lose, but mostly ties, and one that mostly wins, but can cost you a beating. A move that a card of his has shut for you is never one of those two:
// it is the shadow that gives way.
// The turn of stage 1: he takes two steps. Stage 2: he expects your Strike. Each one you land makes him Guard more often at your back; get away, and he has forgotten it. Its turn: no more road.
//
// State: duel.altar.hunt = { gap, max, step: how many he takes, no: the move the shadow rules out, struck: the Strikes he remembers, caught: beatings so far, order: which
// beating comes when (mixed by the caller's dice at the first seal; none comes again before all have been) }. Plain data, saved with the duel. Only a run with run.hunt7 has it.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' };
  var T = {
    MAX: 4, START: 3, NEAR: 1,            // steps, always as they are when you choose. NEAR: from here on he is at your back
    HIT: [4, 6], MOST: [7, 8],            // what a won Strike gains, and never more than this, whatever cards you carry: [away from him, at your back]
    TRUE: [0, 0, 0.4, 0.5, 0.7],          // how often his stance is true, by the steps between you; the screen says the same number
    AWAY: 2,                              // the steps that a won Guard gets you away
    BEATING: [0, 10, 12],                 // what it costs to be caught, by stage
    BEATS: 4,                             // how many beatings there are (scene7_beat.js)
    KNOWS: 0.6,                           // how often he plays the likelier one at your back
    WARY: [0.4, 0.5, 0.6, 0.7, 0.8],      // stage 2: how often it is a Guard, by the Strikes you have landed since you last got away
    BORN: 6,                              // stage 2 begins with the six Strikes that ended the six before him
    FADE: 2,                              // and each time you get away he forgets so many
    SURE: 2,                              // and from so many on his shadow never rules the Guard out
    AFTER: 2,                             // where he stands when you get up from a beating: it is no way out
    RUN: 2, WALL: 3                       // after the turn: of stage 1 he takes two steps, of stage 2 you can never be more than three away
  };

  function of(duel) { return (duel && duel.altar && duel.altar.hunt) || null; }
  function start(stage, caught, order) { return { stage: stage, gap: T.START, max: T.MAX, step: 1, no: null, struck: stage === 2 ? T.BORN : 0, caught: caught || 0, order: order ? order.slice() : null }; }      // caught, order: over the whole fight, so that no beating comes twice
  function near(h) { return h.gap <= T.NEAR; }
  function hit(h, m) { return m === 'S' || !m ? T.HIT[near(h) ? 1 : 0] : 0; }
  function most(h, m) { return m === 'S' || !m ? T.MOST[near(h) ? 1 : 0] : 0; }      // a Guard and a Feint do nothing to him
  // What a hit of his takes in the exchange itself: nothing. Either you are out of his reach, or he has you, and then it is a beating (after)
  function touch() { return 0; }
  function wary(h) { return h.stage === 2 && h.no !== 'G' ? T.WARY[Math.min(h.struck | 0, T.WARY.length - 1)] : 0; }
  // At your back, once the shadow is there: { move, p }, the one he plays more often than the other, and how often. In stage 1 it is the one that meets the only button of yours
  // that cannot lose, so the safe one mostly ties; in stage 2 the count of your Strikes says how often he Guards. Even: his Guard is named
  function likely(h) {
    var p, x, i; if (!h.no) return null;
    if ((p = wary(h))) { if (p >= 0.5) return { move: 'G', p: p }; for (i = 0; i < 3; i++) if (MOVES[i] !== 'G' && MOVES[i] !== h.no) return { move: MOVES[i], p: 1 - p }; }
    for (i = 0; i < 3; i++) if (LOSES_TO[MOVES[i]] === h.no) x = MOVES[i];
    return { move: x, p: T.KNOWS };
  }
  // How far away he stands after this turn, if you win it with m; without m: if you do not
  function lands(h, m) { return m === 'F' ? h.max : m === 'G' ? Math.min(h.max, h.gap + T.AWAY) : Math.max(0, h.gap - h.step); }
  // PUBLIC. What the screen may show. to: where he stands if you win with S, G, F, or do not win (N). tie: a tie is a beating, too. guards: stage 2, how often he Guards at your back by now
  function view(duel) {
    var h = of(duel), n, l; if (!h) return null; n = near(h); l = n ? likely(h) : null;
    return { gap: h.gap, max: h.max, step: h.step, near: n, no: n ? h.no : null, truth: n ? 0 : T.TRUE[h.gap], stage: h.stage, likely: l ? l.move : null, often: l ? l.p : 0, struck: h.struck | 0, guards: h.stage === 2 ? T.WARY[Math.min(h.struck | 0, T.WARY.length - 1)] : 0, to: { S: lands(h, 'S'), G: lands(h, 'G'), F: lands(h, 'F'), N: lands(h) }, tie: h.gap === 0, beating: n ? T.BEATING[h.stage] : 0 };
  }
  function shuffled(rng) { var a = [], b = [], i; for (i = 0; i < T.BEATS; i++) a.push(i); while (a.length) b.push(a.splice(rng.int(a.length), 1)[0]); return b; }
  // His answer for this turn. q as for brain.commit.
  function seal(duel, brain, q) {
    var h = of(duel), c = {}, k, s, x, l;
    for (k in q) c[k] = q[k];
    if (!h.order || h.order.length !== T.BEATS) h.order = shuffled(c.rng);
    if (near(h)) {
      c.noTell = true; h.no = null; l = q.legalP || R.Combat.legal(duel, 'p');
      if (c.legalR.length > 2) {
        k = l.length > 2 ? h.stage === 2 && h.struck >= T.SURE ? ['S', 'F'] : MOVES : MOVES.filter(function (m) { return l.indexOf(LOSES_TO[m]) < 0; });      // a shut move of yours: he does not play what only it would beat
        h.no = k[c.rng.int(k.length)]; c.legalR = c.legalR.filter(function (y) { return y !== h.no; });
        x = likely(h); s = c.rng.next() < x.p ? x.move : c.legalR[c.legalR[0] === x.move ? 1 : 0]; c.force = { move: s, tell: s };      // exactly as often as the screen says
      }
    }
    else {                                                       // any stance as often as any other, and each is true as often as the screen says: no stance is worth more than its number
      s = c.legalR[c.rng.int(c.legalR.length)]; k = c.legalR.filter(function (y) { return y !== s; });
      c.force = { move: c.rng.next() < T.TRUE[h.gap] || !k.length ? s : k[c.rng.int(k.length)], tell: s };
    }
    s = brain.commit(c); s.beat = null; s.shown = !c.noTell; if (s.shown) { s.tell = c.force.tell; s.honest = s.tell === s.move; }
    return s;
  }
  // What cards have scratched off this side in the exchange never happened
  function clean(duel, res, side) {
    var ev = res.events, i, n = 0, f = duel[side], end = side === 'p' ? 'r' : 'p';
    for (i = ev.length - 1; i >= 0; i--) if (ev[i].side === side && (ev[i].t === 'dmg' && (side === 'r' || ev[i].by !== 'exchange') || ev[i].t === 'ko')) { if (ev[i].t === 'dmg') n += ev[i].n; ev.splice(i, 1); }
    if (!n) return;
    f.hp = Math.min(f.maxHp, Math.max(0, f.hp) + n); if (side === 'p') { duel.tally.lostP -= n; res.dmgP -= n; } else { duel.tally.lostR -= n; res.dmgR -= n; }
    if (duel.over === end) { duel.over = null; res.over = null; }
  }
  // Called at the end of R.Combat's resolve (R.Altar.after), before anything else of the route is counted.
  function after(duel, res) {
    var h = of(duel), w = res.winner, ev = res.events, from = h.gap, m = w === 'p' ? res.pm : null, away = m === 'G' || m === 'F', to, n;
    duel.tension = res.tensionAfter = 0; duel.r.status.guardBroken = duel.p.status.guardBroken = 0;
    if (w !== 'p') clean(duel, res, 'p');                        // away from him nothing touches you, and a beating has its price
    if (m !== 'S') clean(duel, res, 'r');                        // only a Strike hurts him
    duel.p.status.bleed = duel.r.status.bleed = 0; h.no = null;
    if (duel.over) return;
    if (m === 'S') h.struck++; else if (away) h.struck = Math.max(0, h.struck - T.FADE);
    if (w === 'r' ? from <= T.NEAR : !w && from === 0) {
      n = Math.min(T.BEATING[h.stage], duel.p.hp); duel.p.hp -= n; duel.tally.lostP += n; res.dmgP += n; ev.push({ t: 'dmg', side: 'p', n: n, by: 'caught' }); ev.push({ t: 'caught', n: n, beat: h.order ? h.order[h.caught % h.order.length] : h.caught % T.BEATS }); h.caught++;
      if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); return; }
      h.gap = T.AFTER; ev.push({ t: 'steps', from: from, away: h.gap, to: h.gap }); return;
    }
    to = w === 'r' && res.pm === 'S' ? 0 : lands(h, m); h.gap = to;      // he has caught your Strike on his blade: he is on you
    ev.push({ t: 'steps', from: from, away: away ? to + 1 : from, to: to });      // away: where he stands before he takes his step
  }
  function turn(duel) { var h = of(duel); if (h.stage === 1) h.step = T.RUN; else { h.max = T.WALL; h.gap = Math.min(h.gap, h.max); } }
  function whole(n, a, b) { return n >= a && n <= b && n === Math.floor(n); }
  function sane(h) {
    if (h === undefined || h === null) return true;
    return !!(typeof h === 'object' && whole(h.gap, 0, T.MAX) && whole(h.max, T.WALL, T.MAX) && (h.step === 1 || h.step === T.RUN) && whole(h.struck, 0, 999) && whole(h.caught, 0, 999) && (h.no === null || MOVES.indexOf(h.no) >= 0) &&
      (h.order === null || Array.isArray(h.order) && h.order.length > 0 && h.order.every(function (x, i) { return whole(x, 0, h.order.length - 1) && h.order.indexOf(x) === i; })));
  }

  R.Hunt7 = { TUNE: T, of: of, start: start, near: near, hit: hit, touch: touch, most: most, view: view, seal: seal, after: after, turn: turn, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
