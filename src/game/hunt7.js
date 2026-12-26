// SHOW ME MY RIVAL - the hunt: the ruthless seventh fight as Frank wants it to feel, fight or flight (KARMA.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// ONLY A STRIKE HURTS IT. A STRIKE NEVER GETS YOU AWAY. Whoever comes here has ended six fights with a Strike: that habit is what gets him caught.
// He is so many steps behind you, and after every exchange he comes nearer, unless you got away in it.
//   a Strike you win    hurts him, deeper with him at your back, and he keeps coming
//   a Guard you win     does no damage, and gets you some steps away
//   a Feint you win     does no damage, and gets you as far away as one can be
//   a loss              away from him his blade comes after you (BLADE) and he comes nearer; a Strike that he Guards brings him to you at once. At your back, with one step or none
//                       between you, he has you, and that is not a hit but a beating (R.Beat7), after which he waits two steps from where you lie
//   a tie               away from him it costs only his step; with one step left also a graze (GRAZE); with none it is a beating. The screen says so
// So no turn is free. Far away the more so the farther he is: his stance says less, and from the end of the whole road he takes two steps. What it says of itself is exact.
// At your back there is no stance any more, but his shadow is there before him, and it never lies: it shows one move that he will NOT play, and the screen says how often he
// plays the likelier one of the other two. So two of your buttons can win there, always. A move that a card of yours has shut is never one of those two: it is the shadow that gives way.
// He brings no cards, no block and no count from before (body): the same health and the same rules at every try. A won Strike takes the same, whatever cards you carry (HIT).
// HE LEARNS, from stage 2 on, by one number on the screen: the Strikes he remembers (struck). Each one you land is one more, each time you get away he forgets three. The more, the more often
// he Guards, at your back (WARY) as well as in the stance he shows from afar.
// FIVE STAGES, one more thing in each, and one change in each when he is down to 6 tenths of his health (turn). 3 and 5 begin with a known amount of your health at the least (REST).
//   1 it is behind you      all of the above. Its turn: he takes two steps, always.
//   2 it expects a Strike   he remembers the six that ended the six before him. Its turn: no more road than three steps.
//   3 you break the road    each Strike you land breaks a step of the road for good, down to two. Its turn: one that he Guards breaks a step, too.
//   4 your hand wants it    he throws his sword away and ties your hand to his. After two turns without a Strike the sash pulls him to you, one step away at the most, and the next can only be a
//                           Strike (forced); he Guards it as often as he remembers you, and nothing is ruled out. THE PIN: a beating here takes its first part at once and leaves you 1
//                           health, unless that was all you had; the second part (h.pin) is owed. Kick out before the ground has counted to three (kick), and it is forgiven; else it is
//                           taken as the next turn begins (owed), and can end the fight. Each pin leaves you less time (BREATH). Its turn: one turn without a Strike is enough.
//   5 you are the hunter    he runs. gap is now the way to him, own the way from your own figure to you. A won Strike brings you two steps closer, and hurts from close by; then he is two
//                           steps ahead again. A won Feint brings you one closer. Your own figure comes a step nearer EVERY turn; only a won Guard pushes it back. It reaches you only in a turn that
//                           you do not win: that is the beating. Any other loss is his blade. Its turn: he stops running, and a loss close by is a beating again.
//
// State: duel.altar.hunt = { stage, gap, max, step: how many he takes (steps()), no: the move the shadow rules out, struck: the Strikes he remembers, caught: beatings so far,
// held: those of them with bare hands (stage 4), pin: what is still owed for the last one, order: which beating comes when (mixed by the caller's dice at the first seal; none comes
// again before all have been; those of stage 4 have a list of their own, begun by the same dice), turned: 0 | 1, idle: turns since your last Strike (0 to 2), grip: 1 on a sealed turn
// on which he waits for your forced Strike, own: stage 5, else null }. Plain data, saved with the duel. Only a run with run.hunt7 has it.
// Events of after(): caught { n, beat: 0..3, in stage 4 4 | 5, pin: what is still owed, by: 'own' in stage 5 }, steps { from, away, to }, pull { from, to }: the sash, after them, road { max },
// own { from, to }; dmg by 'exchange': his blade, by 'clash': the graze of a tie.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' };
  var T = {
    START: [0, 3, 3, 3, 3, 3], NEAR: 1,   // steps, always as they are when you choose. NEAR: from here on he is at your back (stage 5: in your reach)
    MAX: 4,                               // how long the road is, when nothing has broken it
    BODY: [0, 14, 14, 14, 16, 16],        // his health, by stage: two won Strikes
    HIT: [6, 8],                          // what a won Strike takes from him, whatever cards you carry: [away from him, at your back]
    BLADE: 3,                             // what a lost turn costs away from him: the blade he throws after you
    GRAZE: 3,                             // and what a tie costs with one step left: his blade, too. With none left it is a beating
    TRUE: [0, 0, 0.7, 0.6, 0.4],          // how often his stance is true, by the steps between you; the screen says the same number
    TRUE_5: [0, 0, 0.6, 0.6, 0.6],        // the same in stage 5
    LONG: 2,                              // from the far end of the whole road he takes so many steps
    AWAY: 2,                              // the steps that a won Guard gets you away
    BEATING: [0, 8, 8, 8, 5, 8],          // what it costs to be caught, by stage. Stage 4: the first part, which leaves you 1 health, unless that is all you had
    PIN: 4,                               // stage 4: the second part. The ground counts to three, and if you have not kicked out by then, it is taken as the next turn begins
    BREATH: [0.95, 0.75, 0.55],           // how long you have for the one press, by the pins there have been in this fight
    BEATS: 4, HANDS: 2,                   // how many beatings there are: with the sword (0 to 3, scene7_beat.js), and with bare hands, in stage 4 only (4 and 5, scene7_hands.js, scene7_hands2.js)
    KNOWS: 0.6,                           // stage 1: how often he plays the likelier one at your back
    WARY: [0.2, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9],      // from stage 2 on: how often it is a Guard, by the Strikes he remembers. His stance far away is a Guard as often
    BORN: 6,                              // stage 2 begins with the six Strikes that ended the six before him, and he never remembers more; the later ones with what is left
    FADE: 3,                              // and each time you get away he forgets so many
    SURE: 2,                              // and from so many on his shadow never rules the Guard out
    AFTER: 2,                             // where he stands when you get up from a beating: it is no way out
    RUN: 2, WALL: 3,                      // after the turn: of stage 1 he takes two steps, of stage 2 you can never be more than three away
    LEAST: 2,                             // stage 3: so much road always remains
    PULLS: [2, 1],                        // stage 4: after so many turns without a Strike (before its turn, after it) the next one can only be a Strike
    REST: [0, 0, 0, 20, 0, 16],           // stages 3 and 5 begin with so much health at the least
    // stage 5. CLOSE: the steps a won Strike brings you nearer; LOOSE: where he is after one that has hurt him. OWN: how far your own figure can fall behind, BEHIND: where it begins, LATER: where it
    // waits after a beating, BACK: the steps a won Guard pushes it back
    CLOSE: 2, LOOSE: 2, OWN: 3, BEHIND: 3, LATER: 2, BACK: 2
  };

  function of(duel) { return (duel && duel.altar && duel.altar.hunt) || null; }
  // caught, order: over the whole fight, so that no beating comes twice. struck: what he remembers from the stage before
  function start(stage, caught, order, struck, held) {
    return { stage: stage, gap: T.START[stage], max: T.MAX, step: 1, no: null, struck: stage < 2 ? 0 : stage === 2 ? T.BORN : Math.min(T.BORN, struck | 0), caught: caught || 0, held: held || 0, pin: 0, order: order ? order.slice() : null, turned: 0, idle: 0, grip: 0, own: stage === 5 ? T.BEHIND : null };
  }
  function chase(h) { return h.stage === 5; }
  function near(h) { return h.gap <= T.NEAR; }
  // Stage 4: is a Strike the only thing your hand will do? (R.Combat.legal; where a card has shut the Strike, it cannot, and the other two are open)
  function due(h) { return h.stage === 4 && h.idle >= T.PULLS[h.turned ? 1 : 0]; }
  function pulls(h) { return h.stage === 4 && h.idle + 1 >= T.PULLS[h.turned ? 1 : 0]; }      // one more turn without a Strike, and the sash pulls him to you
  function forced(duel) { var h = of(duel); return !!h && due(h) && !(duel.p.status.sealed.S > 0); }
  function reaches(h) { return !chase(h) || near(h); }      // stage 5: only from close by does a Strike hurt him
  function hit(h, m) { return m === 'S' && reaches(h) ? T.HIT[near(h) ? 1 : 0] : 0; }      // a Guard and a Feint do nothing to him
  function truth(h) { return (chase(h) ? T.TRUE_5 : T.TRUE)[h.gap]; }
  // How many steps he takes now, if you do not get away. Stage 5: your own figure
  function steps(h) { return !chase(h) && h.gap >= T.MAX ? Math.max(T.LONG, h.step) : h.step; }
  function grabs(h) { return !chase(h) || !!h.turned; }      // does he turn on you when you lose close by? In stage 5 only when he has stopped running
  // Is this turn a beating? w: who won it
  function takes(h, w) { return w !== 'p' && (chase(h) && h.own <= h.step || grabs(h) && (w === 'r' ? near(h) : !chase(h) && h.gap === 0)); }
  function grazes(h) { return T.GRAZE > 0 && !chase(h) && h.gap === T.NEAR; }
  // What a hit of his takes in the exchange itself: his blade from afar. At your back it is a beating, and that has its own price (after)
  function touch(h) { return takes(h, 'r') ? 0 : T.BLADE; }
  function knows(h) { return h.stage > 1; }
  function guards(h) { return knows(h) ? T.WARY[Math.min(h.struck | 0, T.WARY.length - 1)] : 0; }
  function wary(h) { return h.no !== 'G' ? guards(h) : 0; }
  // At your back: { move, p }, the one he plays more often than the other, and how often. In stage 1, or when he cannot Guard, it is the one that meets the only button of yours that cannot
  // lose, so the safe one mostly ties; else the count of your Strikes says how often he Guards. Even: his Guard is named. grip: your hand has to Strike, and nothing is ruled out
  function likely(h) {
    var p, x, i; if (h.grip) return { move: 'G', p: guards(h) }; if (!h.no) return null;
    if ((p = wary(h))) { if (p >= 0.5) return { move: 'G', p: p }; for (i = 0; i < 3; i++) if (MOVES[i] !== 'G' && MOVES[i] !== h.no) return { move: MOVES[i], p: 1 - p }; }
    for (i = 0; i < 3; i++) if (LOSES_TO[MOVES[i]] === h.no) x = MOVES[i];
    return { move: x, p: T.KNOWS };
  }
  // How far away he stands after this turn, if you win it with m; without m: if you do not
  function lands(h, m) {
    var to; if (chase(h)) return m === 'S' ? near(h) ? T.LOOSE : Math.max(0, h.gap - T.CLOSE) : m === 'F' && !near(h) ? h.gap - 1 : h.gap;
    to = m === 'F' ? h.max : m === 'G' ? Math.min(h.max, h.gap + T.AWAY) : Math.max(0, h.gap - steps(h));
    return m && m !== 'S' && pulls(h) ? Math.min(to, T.NEAR) : to;
  }
  // Stage 5: the same for your own figure. It comes nearer every turn; only a won Guard pushes it back, and in a turn that you win it does not reach you. 0: it has you
  function follows(h, m) { return m === 'G' ? Math.min(T.OWN, h.own + T.BACK) : Math.max(m ? 1 : 0, h.own - h.step); }
  function each(f) { return { S: f('S'), G: f('G'), F: f('F'), N: f() }; }
  // PUBLIC. What the screen may show. to: where he stands if you win with S, G, F, or do not win (N). beating: what a turn that you do not win can cost at the most, if he or your own figure can have
  // you now, else 0; tie: a tie is one, too. blade: what a lost turn costs else. guards: how often he Guards at your back by what he remembers. idle: turns since your last Strike, left: how many
  // more your hand gives you (stage 4), forced: only a Strike is open. chase: stage 5, own of ownMax: the steps of your own figure, ownTo: as to; grabs: he turns on you when you lose close by
  function view(duel) {
    var h = of(duel), n, l, f, c, d; if (!h) return null; n = near(h); c = chase(h); d = takes(h, 'r'); f = forced(duel); l = f ? h.grip ? likely(h) : null : n ? likely(h) : null;
    return { gap: h.gap, max: h.max, step: steps(h), near: n, no: n && !f ? h.no : null, truth: n || f ? 0 : truth(h), stage: h.stage, likely: l ? l.move : null, often: l ? l.p : 0, struck: h.struck | 0, guards: guards(h),
      to: each(function (m) { return lands(h, m); }), tie: takes(h, null), beating: d ? T.BEATING[h.stage] + (h.stage === 4 ? T.PIN : 0) : 0, blade: T.BLADE, graze: grazes(h) ? T.GRAZE : 0, pin: h.pin, breath: breath(h),
      idle: h.idle, left: h.stage === 4 ? Math.max(0, T.PULLS[h.turned ? 1 : 0] - h.idle) : null, forced: f, chase: c, own: c ? h.own : null, ownMax: c ? T.OWN : null, ownTo: c ? each(function (m) { return follows(h, m); }) : null, grabs: c && grabs(h) };
  }
  // How long the breath of this pin is: h.held counts it already
  function breath(h) { return T.BREATH[Math.max(0, Math.min(T.BREATH.length, h.held) - 1)]; }
  function shuffled(rng) { var a = [], b = [], i; for (i = 0; i < T.BEATS; i++) a.push(i); while (a.length) b.push(a.splice(rng.int(a.length), 1)[0]); return b; }
  // His answer for this turn. q as for brain.commit.
  function seal(duel, brain, q) {
    var h = of(duel), c = {}, k, s, x, l, f = forced(duel);
    for (k in q) c[k] = q[k];
    if (!h.order || h.order.length !== T.BEATS) h.order = shuffled(c.rng);
    h.no = null; h.grip = 0;
    if (f) {                                                     // nothing to read, for there is nothing to choose: one number
      c.noTell = true; s = c.legalR[c.rng.int(c.legalR.length)];
      if (c.legalR.length > 2) { h.grip = 1; s = c.rng.next() < guards(h) ? 'G' : c.rng.next() < 0.5 ? 'S' : 'F'; }
      c.force = { move: s, tell: s };
    }
    else if (near(h)) {
      c.noTell = true; l = q.legalP || R.Combat.legal(duel, 'p');
      if (c.legalR.length > 2) {
        k = l.length > 2 ? knows(h) && h.struck >= T.SURE ? ['S', 'F'] : MOVES : MOVES.filter(function (m) { return l.indexOf(LOSES_TO[m]) < 0; });      // a shut move of yours: he does not play what only it would beat
        h.no = k[c.rng.int(k.length)]; c.legalR = c.legalR.filter(function (y) { return y !== h.no; });
        x = likely(h); s = c.rng.next() < x.p ? x.move : c.legalR[c.legalR[0] === x.move ? 1 : 0]; c.force = { move: s, tell: s };      // exactly as often as the screen says
      }
    }
    else {                                                       // each stance is true as often as the screen says. What he remembers of your Strikes makes him show his Guard more often; else any as often as any other
      s = c.legalR[c.rng.int(c.legalR.length)]; if (knows(h) && c.legalR.length > 2) s = c.rng.next() < guards(h) ? 'G' : c.rng.next() < 0.5 ? 'S' : 'F'; k = c.legalR.filter(function (y) { return y !== s; });
      c.force = { move: c.rng.next() < truth(h) || !k.length ? s : k[c.rng.int(k.length)], tell: s };
    }
    s = brain.commit(c); s.beat = null; s.shown = !c.noTell; if (s.shown) { s.tell = c.force.tell; s.honest = s.tell === s.move; }
    return s;
  }
  // What cards have scratched off this side in the exchange never happened. cut: but the hit itself did
  function clean(duel, res, side, cut) {
    var ev = res.events, i, n = 0, f = duel[side], end = side === 'p' ? 'r' : 'p';
    for (i = ev.length - 1; i >= 0; i--) if (ev[i].side === side && ev[i].t === 'dmg' && (side === 'r' && !cut || ev[i].by !== 'exchange')) { n += ev[i].n; ev.splice(i, 1); }
    if (!n) return;
    f.hp = Math.min(f.maxHp, Math.max(0, f.hp) + n); if (side === 'p') { duel.tally.lostP -= n; res.dmgP -= n; } else { duel.tally.lostR -= n; res.dmgR -= n; }
    for (i = ev.length - 1; i >= 0; i--) if (ev[i].side === side && ev[i].t === 'ko') ev.splice(i, 1);
    if (duel.over === end) { duel.over = null; res.over = null; }
  }
  // Called at the end of R.Combat's resolve (R.Altar.after), before anything else of the route is counted.
  function after(duel, res) {
    var h = of(duel), w = res.winner, ev = res.events, from = h.gap, m = w === 'p' ? res.pm : null, away = m === 'G' || m === 'F', to, was = h.own, cut = m === 'S' && reaches(h), c = takes(h, w);
    duel.tension = res.tensionAfter = 0; duel.r.status.guardBroken = duel.p.status.guardBroken = 0;
    if (w !== 'p') clean(duel, res, 'p');       // nothing but his blade, or the price of a beating
    clean(duel, res, 'r', cut);                                  // only a Strike hurts him, and only by its own number
    duel.p.status.bleed = duel.r.status.bleed = 0; h.no = null; h.grip = 0; h.idle = res.pm === 'S' ? 0 : Math.min(T.PULLS[0], h.idle + 1);
    if (duel.over) return;
    if (!w && grazes(h)) { ev.push({ t: 'dmg', side: 'p', n: T.GRAZE, by: 'clash' }); duel.p.hp -= T.GRAZE; duel.tally.lostP += T.GRAZE; res.dmgP += T.GRAZE; if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); return; } }
    if (knows(h)) { if (m === 'S') h.struck = Math.min(T.BORN, h.struck + 1); else if (away) h.struck = Math.max(0, h.struck - T.FADE); }
    if (chase(h)) {
      to = lands(h, m); h.own = follows(h, m);
      if (c) { if (beaten(duel, res, h.own ? null : 'own')) return; if (!h.own) h.own = T.LATER; }      // he stays where he is: what you have gained on him is yours
      h.gap = to; ev.push({ t: 'steps', from: from, away: to, to: to }); if (h.own !== was) ev.push({ t: 'own', from: was, to: h.own });
      return;
    }
    if (c) { if (beaten(duel, res)) return; to = Math.min(T.AFTER, h.max); }
    else to = w === 'r' && res.pm === 'S' ? 0 : m === 'F' ? h.max : m === 'G' ? Math.min(h.max, h.gap + T.AWAY) : Math.max(0, h.gap - steps(h));      // he has caught your Strike on his blade: he is on you
    h.gap = to; ev.push({ t: 'steps', from: from, away: c ? to : away ? to + 1 : from, to: to });      // away: where he stands before he takes his step
    if (h.stage === 3 && h.max > T.LEAST && (m === 'S' || h.turned && w === 'r' && res.pm === 'S')) { h.max--; h.gap = Math.min(h.gap, h.max); ev.push({ t: 'road', max: h.max }); }
    if (due(h) && h.gap > T.NEAR) { ev.push({ t: 'pull', from: h.gap, to: T.NEAR }); h.gap = T.NEAR; }      // the sash: your hand has to Strike, and he is there for it
  }
  // He has you, or your own figure has. True if that was the death. Stage 4 takes a part and leaves 1, if there was more; what is owed then (pin) is asked for by the ground
  function beaten(duel, res, by) {
    var h = of(duel), bare = h.stage === 4, n = Math.min(T.BEATING[h.stage], bare ? Math.max(1, duel.p.hp - 1) : duel.p.hp), o = h.order, e = { t: 'caught', n: n, beat: bare ? T.BEATS + ((o ? o[0] : 0) + h.held) % T.HANDS : o ? o[(h.caught - h.held) % o.length] : (h.caught - h.held) % T.BEATS };
    if (by) e.by = by; if (bare) e.pin = h.pin = duel.p.hp > n ? T.PIN : 0;
    duel.p.hp -= n; duel.tally.lostP += n; res.dmgP += n; if (n) res.events.push({ t: 'dmg', side: 'p', n: n, by: 'caught' }); res.events.push(e); h.caught++; if (bare) h.held++;
    if (duel.p.hp > 0) return false;
    duel.over = 'r'; res.events.push({ t: 'ko', side: 'p' }); return true;
  }
  // You have kicked out in time: nothing more is owed. The scene calls this, and saves
  function kick(duel) { var h = of(duel); if (!h || !h.pin || duel.over) return false; h.pin = 0; return true; }
  // Called by R.Combat.beginTurn: what the ground still has of you. A page that was closed in between has not kicked out
  function owed(duel, ev) {
    var h = of(duel), n; if (h && due(h)) h.gap = Math.min(h.gap, T.NEAR); if (!h || !h.pin || duel.over) return;      // (a page saved under older rules)
    n = Math.min(h.pin, duel.p.hp); h.pin = 0; duel.p.hp -= n; duel.tally.lostP += n; ev.push({ t: 'dmg', side: 'p', n: n, by: 'pin' });
    if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); }
  }
  // The Rival of a hunt brings nothing but his health: no cards, no block, nothing counted before
  function body(stage) { return R.Combat.newFighter(T.BODY[stage], T.BODY[stage], []); }
  // The turn, at 6 tenths of his health: 1 he takes two steps; 2 the road ends; 3 a Strike that he Guards breaks a step, too; 4 one turn without a Strike is enough; 5 he has stopped running (grabs)
  function turn(duel) { var h = of(duel); h.turned = 1; if (h.stage === 1) h.step = T.RUN; else if (h.stage === 2) { h.max = T.WALL; h.gap = Math.min(h.gap, h.max); } }
  // Stages 3 and 5 begin with a known amount of health at the least: what is missing (R.Run.startPhase)
  function rest(stage, p) { return Math.max(0, Math.min(p.maxHp, T.REST[stage] | 0) - p.hp); }
  // The last blow, when the fight is won: it chooses one of three endings. Kept in the run, saved with it. m: 'S' | 'G' | 'F'; without it: what was chosen, or null
  function ending(run, m) { if (!run || !run.hunt7) return null; if (MOVES.indexOf(m) >= 0) run.end7h = m; return MOVES.indexOf(run.end7h) >= 0 ? run.end7h : null; }
  function whole(n, a, b) { return n >= a && n <= b && n === Math.floor(n); }
  function sane(h) {
    if (h === undefined || h === null) return true;
    return !!(typeof h === 'object' && whole(h.stage, 1, 5) && whole(h.gap, 0, h.max) && whole(h.max, T.LEAST, T.MAX) && (h.step === 1 || h.step === T.RUN) && whole(h.struck, 0, 999) && whole(h.caught, 0, 999) && whole(h.held, 0, h.caught) && whole(h.pin, 0, h.stage === 4 ? T.PIN : 0) && whole(h.turned, 0, 1) && whole(h.idle, 0, T.PULLS[0]) && whole(h.grip, 0, 1) && (h.stage === 5 ? whole(h.own, 1, T.OWN) : h.own === null) && (h.no === null || MOVES.indexOf(h.no) >= 0) &&
      (h.order === null || Array.isArray(h.order) && h.order.length > 0 && h.order.every(function (x, i) { return whole(x, 0, h.order.length - 1) && h.order.indexOf(x) === i; })));
  }

  R.Hunt7 = { TUNE: T, of: of, start: start, near: near, hit: hit, touch: touch, kick: kick, owed: owed, body: body, view: view, seal: seal, after: after, turn: turn, forced: forced, ending: ending, rest: rest, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
