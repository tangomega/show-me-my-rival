// SHOW ME MY RIVAL — the seventh fight's rules (R.Altar): the wheel, balance, strings under a law, the thief, the
// toll, the wager, the late mirror, the open mind, the finishers. Pure (no DOM, no Date, no Math.random). Design and
// contract: SEVENTH.md §1-2, §4. altar.act is the movement id: 1 altar, 2 storm, 3 thief, 4 still water, 5 toll,
// 6 wager, 7 late mirror, 8 the six (an opening, in the place of the altar), 11 the scale and 12 the page (weigh7.js; 9 and 10 are not in use). Which of them a fight has is R.Run's (run.form7). The still water also examines one rule of the
// middle movements: altar.rule is its id (2, 5, 6 or 7). What is live is read from the fields: law, toll, bet, late.
//
// All state is duel.altar (plain JSON). A duel without it is untouched by everything here.
// The Rival is honest about its rules: a string's three blows are sealed before the first pick, nothing in this file
// changes a sealed move, and known() is computed from the shown stances, the law and the blows already played only.
(function (R) {
  'use strict';

  var MOVES = R.MOVES || ['S', 'G', 'F'];
  var LOSES_TO = R.LOSES_TO || { S: 'G', G: 'F', F: 'S' };

  // =====================================================================================
  // TUNE — every number of the fight's rules (health, exploit and honesty per act are in R.Run.BOSSES).
  var TUNE = {
    STRAIN: { S: 1, G: 3, F: 2 },     // strain on the loser, by the winning move (a parry is a Guard that wins)
    BOLT: 2,                          // the Storm: every tie after the first in a row, health off both of you (never your last). Blades held together up there are the highest thing on the roof
    CLASH: 1,                         // strain on him from a clash
    CLASH_P: 2,                       // strain on you from a clash: a tie is never free, he has more of them in him
    COVER: 1,                         // health a clash with the top blade's move costs you (never the last one), and it strains him not at all
    PRESS: 2,                         // strain on the player from a clash inside a string (none on him: he keeps coming)
    RECOVER: 1,                       // strain the winner sheds
    //      -  1  2  3  4  5  6  7  8    by movement id
    MAX_P: [0, 8, 8, 8, 8, 8, 8, 8, 8, 0, 0, 8, 8],  // the player's posture
    MAX_R: [0, 6, 7, 7, 9, 7, 7, 7, 5, 0, 0, 7, 7],  // the Rival's posture
    REST_P: 16,                       // who arrives with less health than this starts the fight with it
    SOFT: 1,                          // his blows deal this much less than yours before anything is added (never under 1)
    HIT_P: 6,                         // the most one exchange can take from the player, all of it together
    STAGGER: 2,                       // damage when the player's posture breaks (never lethal)
    CARRY_P: 1,                       // share of the player's strain that follows them into the next movement (finisher G sheds it)
    TURN: { S: 1, G: -1, F: 2 },      // blades the wheel turns when he loses to this blow
    EDGE: [0, 0, 0, 1, 1, 1, 2],      // extra damage of HIS blow of the top blade's kind, by how many of that blade the wheel has
    SCAR: [0, 0, 0, 0, 0, 1, 2],      // fortify he starts every movement with, by the most blades of one kind (bleeding too)
    HAND: 3,                          // blades of one kind that hone the player too (hand())
    HAND_S: 1, HAND_G: 1, HAND_F: 2, HAND_B: 1,   // Strike: extra damage; Guard: healed by a won one; Feint: extra strain; bleeding: health he starts a movement without
    HABIT: 2,                         // how often he can be beaten through a habit once it is named; then he drops it. Before the last time he has noticed: he may do it again,
    HABIT_TURN: 0.5,                   // or, this often, what beats the answer to it; and whichever it was, he drops it after that
    SIGN_TIE: 2,                      // what a clash costs when the sign has said that the stance is a lie: so the answer that cannot lose is not free
    B_STRAIN: 0,                      // share of strain that lands while a bleed blade is on top (he has learned to keep his feet)
    UNLEARNED: 1,                     // extra damage of a blow that is nowhere on the wheel (not while a bleed blade is on top)
    OWED: [0, 4, 3, 2, 0, 1, 1, 3, 0, 0, 0, 1, 1],   // times a movement's rule must happen before he can fall (1: exchanges, 2: blows of strings, 3: moves torn back)
    OWED_4: { 2: 3, 5: 1, 6: 1, 7: 2 },   // the same in the finale, by the rule it brings back
    BURN: 2,                          // movement 3: extra damage of the next win with a move torn back from him
    TOLL: 2,                          // movement 5: the count, and what it starts from
    TOLL_X: 2,                        // damage and strain of the exchange the bell falls on
    WARY: 0.1,                        // share of his reading of you in the blow of a string that can be deduced
    BET_MAX: 3,                       // movement 6: the highest stake
    LATE: 1,                          // movement 7: damage of the late reflection's blow
    WRENCH: true,                     // movement 3: a clash tears the stolen move back too, not only a win
    WRENCH_DMG: 2,                    // movement 3: what a clash costs him while his hand is full
    SWEEP: 3,                         // movement 8: a hit of this much goes through into the next ghost as well
    SHADE: 0.5,                       // movement 8: the share of its damage a ghost deals, rounded down, at least 1
    GRUDGE: 2,                        // movement 8: how much harder the rest of them hit for each one that has already cut you
    NONE: 1,                          // movement 8: what the blow that once ended it does instead: this much strain, and this many pips
    LEND: 3,                          // movement 8: the most health the ghosts that cut you lend to what follows
    V_FELL: 2,                        // payoff value of a ghost
    V_NONE: 1.3,                      // payoff value of a blow that finds nothing to cut (it lit a pip)
    BLADE: 2,                         // the last stage: what one of the six blades adds to the hit it strikes along with
    BACK_S: 2, BACK_G: 2, BACK_F: 3,  // what a right answer does there: damage of a Strike, health of a Guard, strain of a Feint
    BREAK4: 6,                        // what breaking his balance takes there
    MID: 3,                           // the last stage: exchanges its middle part lasts at least
    LEAST: 5, LEAST_N: 6, LAST: 1,                // exchanges a middle stage lasts at least (LEAST_N: the Scale and the Page, whose rule takes longer to work); until the last so many of them two thirds of his health is the most you can take
    EYE: 0.45,                        // where the screen says which move he expects of you: this often it plays what beats that, whatever else it had in mind: about 55 times in 100 altogether
    TIES: [0.42, 0.58, 0.7, 0.8],       // where his stance lies, two moves are left to him. How often it is the one that ties with the answer that cannot lose: more for every time you gave that answer to a sign, and much less as soon as you give another: so the third move is never the sure one for long
    HEAVY: 1,                         // extra damage on the third blow of a string
    REST: 1, REST_4: 3,               // single exchanges after each string: in the storm, in the still water
    REST_IN: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],   // single exchanges before a movement's first string
    LEFT: { BELL: 2, BOLT: 1, POT: 3, ROW: 2, LATE: 1, SLIDE: 1, RUBBED: 2 },      // what the last place left behind (leftOf)
    LOW: 8, LOW_G: 14,                // nobody goes into a new movement with less health than this; who breathes, not with less than that
    GRAB: 2,                          // the thief takes again at the start of the second turn after a return (one free turn)
    CUT_HP: 5,                        // finisher S: health its next act starts without
    CUT_POISE: 4,                     // finisher F: strain its next act starts with (G heals R.Run.PHASE2_HEAL and sheds your strain)
    BLOCK: 2,                         // finisher G: each this much it could not heal blocks 1 of the next hit
    // Where the lie (one_lie) or the truth (one_truth) sits: equilibrium of the string game, then a lean on trust.
    SPOT: { one_lie: [0.33, 0.37, 0.30], one_truth: [0.34, 0.26, 0.40] },
    LEAN: 3.0,                        // how hard its estimate of the player's trust tilts those weights
    SPOT_MIN: 0.15,                   // no blow is ever below this: the spot cannot be known
    V_HOLD: 0.8,                      // payoff value of still holding a stolen move
    WARY: 0.4,                        // share of its nerve (exploit) it keeps on a lie the law has already given away
    V_STRAIN: 0.35                    // payoff value of one point of strain
  };
  // =====================================================================================

  // Order = the order they are earned in.
  var LAWS = [{ id: 'one_lie' }, { id: 'one_truth' }, { id: 'no_repeat' }, { id: 'echo' }];
  var SHOWN = { one_lie: [true, true, true], one_truth: [true, true, true], no_repeat: [false, false, false], echo: [true, true, false] };
  var ACTS = 12, SIX = 8;
  var HOLD = 99;                      // rest after the one string an act without a law may open with

  // Is the rule of movement `id` live here: in that movement, or in the finale that brings it back? A finale stored by a
  // build without altar.rule brings back the strings.
  function ruleOf(a) { return a.act !== 4 ? a.act : a.rule === undefined || a.rule === null ? 2 : a.rule; }
  // While the recital goes on (a.play, R.Karma), no rule of the place is live, and neither is the wheel.
  function holds(a, id) { return !!a && !bare(a) && !a.play && !a.all && ruleOf(a) === id; }
  // A number of the rules, as this movement has it: its challenge met in fights 1 to 6 makes it fiercer (R.Karma.TUNE).
  function tuned(duel, k) { var a = duel && duel.altar; return a && a.fierce ? R.Karma.TUNE[k] : k === 'STAKE' ? 1 : TUNE[k]; }

  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function lawIndex(id) { for (var i = 0; i < LAWS.length; i++) if (LAWS[i].id === id) return i; return -1; }
  function int(v, d) { return typeof v === 'number' && isFinite(v) ? Math.floor(v) : d; }
  function copy(o) { var c = {}, k; for (k in o) c[k] = o[k]; return c; }

  // o: { act, law, stolen, rP (strain he starts with), open, first ('S' | 'G' | null: the remembered ending), shut (the
  // finisher closed for this act) }
  // wheel ({ spokes, i } or an array of six), late (the player's previous move: the wager, the late mirror), pP (strain the
  // player starts with), fierce (this movement's numbers are R.Karma.TUNE's), play (movement 4: the six endings of R.Karma.recital,
  // played back before anything else), rule (movement 4: the id of the middle movement whose rule comes back, default 2)
  function make(o) {
    o = o || {};
    var act = Math.max(1, Math.min(ACTS, int(o.act, 1)));
    var first = act === 1 && (o.first === 'S' || o.first === 'G') || act === SIX && o.first === 'G' ? o.first : null;     // the opening is where he remembers
    var rule = act === 4 ? (o.rule === 5 || o.rule === 6 || o.rule === 7 ? o.rule : 2) : null, is = { act: act, rule: rule };
    var so = SOULS[o.soul] ? o.soul : null, sn = Math.max(1, Math.min(5, int(o.stage, 1))), plain = !!so;
    if (plain) { is.soul = so; first = null; }
    var law = lawIndex(o.law) >= 0 && (holds(is, 2) || first === 'S') ? o.law : null;
    var places = act === 4 && !plain && Array.isArray(o.places) ? o.places.filter(function (x) { return leftOf(x); }) : [];
    var play = act === 4 && playOr(o.play) ? { seq: playOr(o.play), i: 0, right: 0, grim: !!o.grim } : null, fierce = !!o.fierce && act !== 1 && act !== 4 && act !== SIX;
    var w = wheelOf(o.wheel), mr = TUNE.MAX_R[act] + Math.max(0, int(o.maxR, 0)), mp = TUNE.MAX_P[act];
    var a = {
      act: act, rule: rule, seed: act === 6 ? int(o.seed, 1) >>> 8 & 65535 : 0, habit: plain ? null : habitOr(o.habit), left: plain ? null : leftOf(o.left, isMove(o.move) ? o.move : null, isMove(o.mine) ? o.mine : null), sign: false, lesson: plain ? null : R.Lesson7.lessonOr(o.lesson),
      owed: plain ? 0 : act === 4 ? TUNE.OWED_4[rule] : TUNE.OWED[act],                             // his posture holds until this is 0
      poise: { p: Math.max(0, Math.min(mp - 1, int(o.pP, 0))), r: Math.max(0, Math.min(mr - 1, int(o.rP, 0))) }, max: { p: mp, r: mr },
      wheel: plain || act === SIX ? null : w,                   // the six bring it: he puts it on when the last of them is down
      toll: holds(is, 5) ? TUNE.TOLL : null, bet: holds(is, 6) ? { on: isMove(o.late) ? o.late : null, stake: fierce ? R.Karma.TUNE.STAKE : 1 } : null,
      late: holds(is, 7) && isMove(o.late) ? o.late : null,
      law: law, str: null, rest: TUNE.REST_IN[act],
      stolen: act === 3 && !plain && isMove(o.stolen) ? o.stolen : null, grab: act === 3 ? (fierce ? R.Karma.TUNE.GRAB : TUNE.GRAB) : 0, fierce: fierce, play: play, hard: plain ? 0 : Math.max(0, int(o.hard, 0)),
      burn: null,                                               // the move that burns
      last: act === 3 && !plain && isMove(o.stolen) ? o.stolen : null,
      five: !plain && SOULS[o.five] ? o.five : null, turned: false,      // the ending of fight 5: how he turns at half health, in every stage of a mixed run (turnsNow)
      open: plain || SOULS[o.trait] ? false : o.open !== undefined ? !!o.open : act === 4,
      first: first, shut: isMove(o.shut) ? o.shut : null, fin: null,
      places: play && places.length ? places : null, all: null, blades: play && places.length ? { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } } : null,      // the last stage: the places that come back, those that have, and who has which of the six blades
      least: plain || act === SIX ? 0 : act === 4 ? play && places.length ? TUNE.MID : 0 : Math.max(0, int(o.least, 0)), safe: plain ? 0 : Math.max(0, Math.min(TUNE.TIES.length - 1, int(o.safe, 1))),
      trait: act === 4 && !plain && SOULS[o.trait] ? o.trait : null, guards: R.Karma.TUNE.LAY,      // what most of the six endings were (R.Karma.trait), live once the recital is over
      // The pure routes (R.Karma.pure). stage: 1 to 4. rage, fury: hits he and you have landed in a row. word: the move you
      // promised this turn, trust of need, bel: how sure he is of each of your words. liar: { all, it, now, out }, the signs. feign: deaths he can still pretend;
      // risen: his next turn has a new sign; true1: the first stance of this movement is true.
      hunt: so === 'S' && o.hunt ? R.Hunt7.start(sn, int(o.caught, 0), o.order) : null, soul: so, stage: sn, rage: so === 'S' ? Math.max(int(o.rage, 0), R.Karma.TUNE.HEAT[sn]) : 0, fury: so === 'S' ? Math.max(int(o.fury, 0), R.Karma.TUNE.HEAT[sn]) : 0, breath: so === 'S' ? R.Karma.TUNE.BREATH[sn] : 0, feign: so === 'F' ? feigns(o.seed, sn) : 0, fake: so === 'F' ? fakeOf(o.seed, sn) : null, risen: false, slain: false, true1: !!o.true1,
      part: 0, wont: so === 'S' ? (dice(o.seed) >> 9) & 3 : 0, wt: null, cnt: null,      // part: which rule the last ruthless stage has now; wont: his habit there and in stage 3, wt: what each of WONTS would play; cnt: the three stances that are counted
      guess: so === 'F' && sn === R.Karma.TUNE.BLUFF ? copy(R.Karma.TUNE.GUESS) : null,       // what he expects of the stance you show
      half: 0, tempt: 0, true9: so === 'G' && o.true9 !== false, deeds: so && isObj(o.deeds) ? copy(o.deeds) : {},      // half: has this stage turned; true9: no word was ever broken; deeds: what he has seen you do, for his lines
      word: null, trust: 0, bel: so === 'G' ? belief(o.bel, sn) : null, need: so === 'G' ? R.Karma.TUNE.TRUST[sn] + int(o.stain, 0) : 0,
      liar: so === 'F' ? liar(R.Karma.TUNE.SIGNS[sn], R.RNG.create(((int(o.seed, 1) ^ 0x51ab3c7d) + sn * 7919) >>> 0), sn === 5) : null
    };
    // blows: what ended each of fights 1 to 6, in that order. i: who stands before you (6: nobody is left). past: how each one
    // went: 'f' felled, 'c' it cut you and was gone.
    if (so === 'F' && o.lie && R.Lie7) { a.lie = R.Lie7.start(R.RNG.create((int(o.seed, 1) ^ 0x1e7a11) >>> 0)); a.feign = 0; a.fake = null; a.guess = null; }      // the one lie (lie7.js): none of the rest is in it
    var st = R.Weigh7.start(act); a.tilt = st.tilt; a.ink = st.ink; a.pick = null;
    if (act === SIX) a.six = { blows: w ? w.spokes : ['S', 'G', 'F', 'S', 'G', 'F'], i: 0, past: [null, null, null, null, null, null] };
    return a;
  }

  // When the deceitful one pretends to die: once in stages 1 to 3, once in the last, by the seed of the run. fake: how, 'you' (you are the one who falls) or a number for the words.
  function dice(seed) { return Math.imul(int(seed, 1) ^ 0x2f6b1d, 2654435761) >>> 9; }
  function feigns(seed, sn) { return sn === 5 || sn === 1 + dice(seed) % 3 ? 1 : 0; }
  function fakeOf(seed, sn) { var h = dice(seed); return sn < 4 && (h >> 4) & 1 ? 'you' : (h >> 6) % 3; }
  var SOULS = { S: 1, G: 1, F: 1 };
  // The pure routes are fights of their own: no rule of a place, no wheel, no habit.
  function bare(a) { return !!a && !!a.soul; }
  // He has hit you so often in a row that nobody could read him.
  function row(a) { return a.soul === 'S' && !a.hunt; }      // what hits in a row, breath and ties do; not in the hunt (hunt7.js)
  function fast(a) { if (a.hunt) return R.Hunt7.near(a.hunt); var n = a.soul === 'S' ? R.Karma.TUNE.FAST[a.stage] : 0; if (a.soul === 'S' && a.half && (a.stage === 5 || a.stage === 3)) return true; return n > 0 && a.rage >= n; }
  // The ruthless one does not stop: the blow that has just hit you comes again (R.Karma.TUNE.AGAIN: how often). That move, or null.
  // Does the last ruthless stage have this rule now? From its turn on it has two at a time, the next one with the one before.
  function has5(a, i) { return a.soul === 'S' && a.stage === 5 && (a.part === i || !!a.half && (a.part + 1) % 4 === i); }
  function hunts(a) { return row(a) && (a.stage === 1 && !!a.half || has5(a, 0)); }
  // All through stage 3 (from its turn on without a stance: then the habit is all there is to go by), and for a while in stage 5, he follows one habit: he copies you, beats what you played last, repeats himself, or
  // beats his own last move. Which one is drawn from the seed and never said; the screen counts how often each of the four was right (deeds.w0 to w3).
  var WONTS = 4;
  function wonts(a) { return a.soul === 'S' && (a.stage === 3 || has5(a, 2)); }
  function wontsNow(duel) {
    var p = duel.p.moves[duel.p.moves.length - 1], r = duel.r.moves[duel.r.moves.length - 1];
    return p && r && !(duel.r.status.guardBroken > 0) ? [p, LOSES_TO[p], r, LOSES_TO[r]] : null;
  }
  // The rule that the last ruthless stage has on this turn: 0 HUNT, 1 the row, 2 the habit, 3 the pull.
  function partOf(duel) { return Math.floor(Math.max(0, duel.turn - 2 - (duel.altar.since | 0)) / R.Karma.TUNE.PART) % 4; }      // the first one lasts a turn more: at first there is no last move to beat
  function again(duel) {
    if (duel.altar.hunt) return null;
    if (duel.r.status.guardBroken > 0) return null;
    if (wonts(duel.altar)) { var h = wontsNow(duel), w = h && h[duel.altar.wont]; return w && R.Combat.legal(duel, 'r').indexOf(w) >= 0 ? w : null; }
    if (hunts(duel.altar)) { var c = LOSES_TO[duel.p.moves[duel.p.moves.length - 1]]; return c && R.Combat.legal(duel, 'r').indexOf(c) >= 0 ? c : null; }      // from the turn of stage 1 on: what beats your last move
    var a = duel.altar, l = duel.p.results, m = duel.r.moves[duel.r.moves.length - 1];
    return a.soul === 'S' && l.length && a.rowed !== l.length && l[l.length - 1] === 'L' && R.Combat.legal(duel, 'r').indexOf(m) >= 0 ? m : null;
  }
  // PUBLIC. Is this the first turn of the stage that he fights himself (after the recital, where there is one)?
  function opens(duel) { var a = duel && duel.altar; return !!a && !a.play && duel.turn === 1 + (a.since | 0); }
  // PUBLIC. What most of the six endings were, while it is a rule of this fight (the last stage of a mixed run): 'S' | 'G' | 'F' | null.
  // The ending of fight 5 turns every stage of a mixed run at half his health (KARMA.md). S: every hit deals more, his and yours. G: a Guard
  // you win ends the stage. F: he shows two stances, and one is true; a clash costs you health. The six you killed only know the first.
  function five(a) { return a && a.five && a.turned && !a.play ? a.five : null; }
  function turnsNow(duel) { var a = duel.altar; return !!a && !!a.five && !a.turned && !a.play && !a.places && !duel.over && !(a.six && a.five !== 'S') && !a.str && duel.r.hp * 2 <= duel.r.maxHp; }
  function halfNow(duel) {
    var a = duel.altar, p = duel.p.hp, r = duel.r.hp;
    if (!a || !a.soul || a.lie || a.half || duel.over || a.red) return false;
    if (a.soul === 'G') return a.trust * 2 >= a.need;
    return a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED ? Math.min(p, r) * 3 <= p + r : r <= duel.r.maxHp * R.Karma.TUNE[a.soul === 'S' && a.stage === 3 ? 'TURN_3' : 'TURN'];
  }
  // The rule of the stage changes (R.Karma.TUNE.HUNT and after).
  function halve(duel) {
    var a = duel.altar, T = R.Karma.TUNE;
    a.half = 1;
    if (a.hunt) R.Hunt7.turn(duel);
    if (a.soul === 'S' && a.stage === 2) a.reds = 0;                        // the row has to come here, whatever came before
    if (a.soul === 'G' && a.stage === 3) MOVES.forEach(function (m) { a.bel[m] = Math.max(a.bel[m], T.FAITH); });
    if (a.soul === 'F' && a.stage === 3) { a.liar.flip = true; a.liar.out = []; a.vow = true; }
  }
  // From the turn of stage 2 on, whoever is badly hurt and has some trust to lose is offered one lie a stage that does him good.
  function tempts(duel) {
    var a = duel.altar;
    if (a.soul !== 'G' || a.tempted || !(a.stage > 2 || a.stage === 2 && a.half) || a.trust < 4 || a.frail || duel.p.hp * 2 > duel.p.maxHp) return false;
    a.tempted = true; a.tempt = R.Karma.TUNE.TEMPT; return true;
  }
  function breaths(a) { return R.Karma.TUNE.BREATH[a.stage]; }
  // Until he has turned no blow takes more than two thirds of his health, so that fight 5 shows in every stage.
  function gate(duel) { var a = duel.altar; if (a && a.soul) return a.soul !== 'G' && (!a.half || row(a) && a.stage === 2 && !a.reds) && !(a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED); return !!a && !a.six && !a.brink && (a.places ? !a.all : a.least > TUNE.LAST || !!a.five && !a.turned && !a.play); }
  // Too early in a middle stage for its held blow, which can end it: it lasts LEAST exchanges, and the held blow is for the last of them.
  function soon(duel) { var a = duel.altar; return !!a && !a.soul && !a.places && !a.brink && a.least > TUNE.LAST; }
  function gated(duel, dmg) { return gate(duel) ? Math.max(1, Math.min(dmg, duel.r.hp - Math.ceil(duel.r.maxHp / (early(duel.altar) ? 2 : 3)))) : dmg; }      // in the first exchanges of a middle stage of a mixed fight he is held at half, and caught only when they are over (early, kept): a stage is not won before its place has been played in
  // THE BRINK. He is caught once in a stage, whether it was his health or his bar, and what was too much of that blow is lost. That is his turn: from then on every hit lands
  // in full and any of them can end it. The pure routes turn by their own rule (halve).
  function early(a) { return !!a && !a.soul && !a.places && !a.six && !a.brink && a.least > TUNE.LAST + 1; }
  function caught(duel, ev) { var a = duel.altar; if (a.soul || a.six || a.brink) return; if (early(a)) { a.kept = true; return; } a.kept = false; a.brink = true; ev.push({ t: 'brink' }); }
  // A hit that is not an exchange: what it takes from him now
  function lands(duel, n, ev) { var k = gated(duel, n); if (k < n && ev) caught(duel, ev); return k; }
  // The second stance: one he could be in, so that the answer that cannot lose to either mostly only ties.
  function twin(duel, q, s) {
    var low = q.legalR.filter(function (m) { return LOSES_TO[m] === s.move; })[0], high = q.legalR.filter(function (m) { return m === LOSES_TO[s.move]; })[0], x;
    if (!low && !high) return;
    x = !high || low && q.rng.next() < R.Karma.TUNE.TWIN ? low : high;
    if (q.rng.next() < 0.5) { s.tell = s.move; s.two = x; } else { s.tell = x; s.two = s.move; }
    s.honest = s.tell === s.move;
  }
  function trait(a) { return a && a.trait && !a.play && !a.soul ? a.trait : null; }
  // PUBLIC. The rule of a pure route: { k, rage, fury | word, trust, need, belief (of each move) | signs, out }, or null. What he pretends is
  // never told, and neither is which sign it is.
  function soul(duel) {
    var a = duel && duel.altar;
    if (!a || !a.soul) return null;
    if (a.soul === 'S') return { k: 'S', hunt: R.Hunt7 ? R.Hunt7.view(duel) : null, rage: a.rage, fury: a.fury, breath: a.breath, breaths: breaths(a), half: a.half, hunts: hunts(a), shared: a.stage === R.Karma.TUNE.SHARED, fast: fast(a), pull: pull(a, duel), parts: ['hunt', 'row', 'wont', 'pull'].filter(function (x, i) { return has5(a, i); }), wont: wonts(a) ? { n: a.deeds.wn | 0, hit: [0, 1, 2, 3].map(function (i) { return a.deeds['w' + i] | 0; }), now: a.wt } : null, again: a.stage === 1 && !a.half ? again(duel) : null };
    if (a.soul === 'G') return { k: 'G', word: a.word, trust: a.trust, need: a.need, belief: copy(a.bel), said: a.stage > 1 && a.said || null, half: a.half, tempt: a.tempt, bleeds: a.stage === R.Karma.TUNE.BLEEDS };
    if (a.lie) return { k: 'F', lie: R.Lie7.view(duel), half: 0, odds: null, all: [], signs: null, out: [] };
    if (a.guess) return { k: 'B', half: a.half, word: a.word, guess: copy(a.guess) };
    if (counts(a)) return { k: 'F', half: 0, odds: honest(a), all: [], signs: null, out: [], count: a.cnt ? a.cnt.seen.slice() : [] };
    if (echoes(a)) return { k: 'F', half: 1, odds: honest(a), all: [], signs: null, out: [], echo: duel.p.results[duel.p.results.length - 1] || 'C' };
    if (a.liar.code) return { k: 'F', half: a.half, odds: honest(a), all: a.liar.all.slice(), signs: a.liar.now ? a.liar.now.slice() : null, out: [], code: copy(a.liar.known) };
    return { k: 'F', half: a.half, flip: !!a.liar.flip, odds: honest(a), all: a.liar.all.slice(), signs: a.liar.now ? a.liar.now.slice() : null, out: a.liar.out.slice() };
  }
  // PUBLIC. Is every stance he shows now a true one (the merciful route)?
  function sure(a) { return !!a && a.soul === 'G' && (!!a.half || R.Karma.TUNE.TRUE[a.stage] === 1); }
  // How sure he is of each of your words as a stage begins: half of what the last stage taught him, and never under the first doubt.
  function belief(old, sn) {
    var b = R.Karma.TUNE.BELIEF, o = {};
    MOVES.forEach(function (m) { o[m] = Math.max(b[0] + b[3] * (sn - 1), old && old[m] > 0 ? old[m] / 2 : 0); });
    return o;
  }
  // The player's word for this turn. Once given it stands.
  function give(duel, m) { var a = duel.altar; if (!a || !(a.soul === 'G' || a.guess) || a.word || R.Combat.legal(duel, 'p').indexOf(m) < 0) return false; a.word = m; return true; }
  function deed(a, id) { a.deeds[id] = (a.deeds[id] | 0) + 1; }
  // He has heard your word. As sure as he is of it, he counters it. If he doubts it he expects the lie that would beat that counter,
  // and meets it, which is the very move you gave your word on. And sometimes he lets it come (OFFER): then keeping your word hurts him.
  function answer(duel, brain, q) {
    var a = duel.altar, T = R.Karma.TUNE, w = a.word, b = a.bel[w], c = LOSES_TO[w], x, m, t, pred = {}, u = q.rng.next();
    m = a.frail === 1 ? LOSES_TO[c] : u < b ? c : u < b + (1 - b) * T.OFFER[a.stage] ? LOSES_TO[c] : w;
    if (q.legalR.indexOf(m) < 0) { x = q.legalR.filter(function (y) { return y !== c; }); m = x[q.rng.int(x.length)]; }
    MOVES.forEach(function (y) { pred[y] = y === w ? b : (1 - b) / 2; });
    x = q.legalR.filter(function (y) { return y !== m; });
    t = a.frail === 1 || sure(a) || q.rng.next() < T.TRUE[a.stage] || !x.length ? m : x[q.rng.int(x.length)];
    return { move: m, tell: t, honest: t === m, pred: pred, top: w, confidence: b, mode: 'word', beat: null, shown: true };
  }
  // The stance is yours. What move m would be: T the truth, L the lie that beats what believes you, D the one that beats who sees that coming.
  function bluff(w, m) { return m === w ? 'T' : m === LOSES_TO[w] ? 'D' : 'L'; }
  // He has seen your stance and expects one of the three (altar.guess, which is on the screen), and plays what beats it.
  function guesses(duel, q) {
    var a = duel.altar, g = a.guess, u = q.rng.next() * (g.T + g.L + g.D), k = u < g.T ? 'T' : u < g.T + g.L ? 'L' : 'D', pred = {}, e, m;
    e = MOVES.filter(function (y) { return bluff(a.word, y) === k; })[0]; m = LOSES_TO[e];
    if (q.legalR.indexOf(m) < 0) m = q.legalR[q.rng.int(q.legalR.length)];
    MOVES.forEach(function (y) { pred[y] = g[bluff(a.word, y)]; });
    return { move: m, tell: m, honest: true, pred: pred, top: e, confidence: g[k], mode: 'word', beat: null, shown: false };
  }
  // A new sign for the deceitful route: one of `all` never comes with the truth (and not with every lie: SHOWS); the others only lean that way (DECOY).
  // code: in the last stage each of three signs belongs to one of his moves instead; known: the ones you have seen come true.
  function liar(n, rng, code) {
    var k = R.Karma.SIGNKINDS.slice(), all = [];
    while (all.length < n) all.push(k.splice(rng.int(k.length), 1)[0]);
    return { all: all, it: all[rng.int(all.length)], now: null, out: [], seen: 0, code: code ? { S: all[0], G: all[1], F: all[2] } : null, known: {} };
  }
  // Until stage 3 has turned, exactly one of every three stances is true.
  // From the turn of stage 2 on his stance is true after a turn you lost and a lie after one you won.
  function echoes(a) { return a.soul === 'F' && a.stage === 2 && !!a.half; }
  function counts(a) { return a.soul === 'F' && a.stage === 3 && !a.half; }
  // How often his stance is true on the deceitful route.
  function honest(a) { return R.Karma.TUNE.HONEST[a.stage]; }
  function pretend(duel, brain, q) {
    var a = duel.altar, l = a.liar, s, x, i, flip = a.stage === 3 && !!a.half;
    if (a.risen) l = a.liar = liar(l.all.length, q.rng);      // he got up from a death: another sign gives him away now
    l.flip = flip;
    q = copy(q);
    if (counts(a)) {
      if (!a.cnt || a.cnt.seen.length > 2) a.cnt = { at: a.true1 && opens(duel) ? 0 : q.rng.int(3), seen: [] };
      q.honest = a.cnt.seen.length === a.cnt.at;
    } else if (echoes(a) && duel.p.results.length && duel.p.results[duel.p.results.length - 1] !== 'C') q.honest = duel.p.results[duel.p.results.length - 1] === 'L';
    else if (a.true1 && opens(duel) || a.vow) q.honest = true; else q.honest = q.rng.next() < honest(a);
    x = a.stage === 2 && !a.half && !(a.true1 && opens(duel)) && !(duel.r.status.guardBroken > 0) ? duel.p.moves[duel.p.moves.length - 1] : null;
    s = brain.commit(q); s.beat = null; s.shown = true;
    if (x) {                                                                // he stands as you moved last, whatever he does
      if (q.honest && q.legalR.indexOf(x) >= 0) s.move = x; else if (s.move === x) s.move = q.legalR.filter(function (y) { return y !== x; })[0] || x;
      s.tell = x; s.honest = s.move === x;
    }
    else if (duel.r.status.guardBroken > 0) {                                  // without a guard he strikes or feints, and when he lies he pretends to have it: that leaves both open
      i = q.rng.next() < R.Karma.TUNE.OPEN_F ? 'S' : 'F'; if (q.legalR.indexOf(i) >= 0) s.move = i;
      s.honest = !!q.honest; s.tell = s.honest ? s.move : 'G';
    } else if (s.tell !== s.move && s.tell === a.told && a.told === a.told2) s.tell = MOVES.filter(function (y) { return y !== s.move && y !== s.tell; })[0];      // never the same lie three times
    a.told2 = a.told; a.told = s.tell;
    if (echoes(a) && !s.honest && !(duel.r.status.guardBroken > 0)) {              // a lie you know about: mostly the move that ties with the answer that cannot lose
      i = LOSES_TO[s.tell]; s.move = q.rng.next() < R.Karma.TUNE.TWIN ? LOSES_TO[i] : i;
      if (q.legalR.indexOf(s.move) < 0) s.move = q.legalR.filter(function (y) { return y !== s.tell; })[0];
    }
    if (counts(a) || echoes(a)) { l.now = null; return s; }
    if (l.code) {                                                          // the sign of the move he plays; from the turn on, of one that he does not
      i = [s.move];
      if (a.half) {                                                        // mostly the sign that leaves two moves of which his own beats the other: the answer that cannot lose then only ties
        i = MOVES.filter(function (y) { return y !== s.move && q.legalR.indexOf(y) >= 0; });
        if (i.length > 1) i = [q.rng.next() < R.Karma.TUNE.TWIN ? LOSES_TO[s.move] : LOSES_TO[LOSES_TO[s.move]]];
      }
      l.now = i.length && q.rng.next() < R.Karma.TUNE.CODE ? [l.code[i[q.rng.int(i.length)]]] : []; a.risen = false; return s;
    }
    l.now = l.all.filter(function (x) { return x === l.it ? (s.tell !== s.move) !== flip && q.rng.next() < R.Karma.TUNE.SHOWS[a.stage] : q.rng.next() < ((s.tell !== s.move) !== flip ? R.Karma.TUNE.DECOY : 1 - R.Karma.TUNE.DECOY); });
    if (s.honest && !flip && opens(duel)) l.now = l.now.slice(0, 1);                 // the first stance of a stage never crosses out more than one
    if (a.vow) { a.vow = false; if (l.now.indexOf(l.it) < 0) l.now.push(l.it); }      // the first stance after the turn of stage 3 is true, and its sign shows
    a.risen = false;
    return s;
  }
  // The deceitful one does not end it with a lie you could not see through, once a stage: you keep 1 health, and one false sign is crossed out.
  function toy(duel, res) {
    var a = duel.altar, k;
    if (!a || a.soul !== 'F' || a.toyed || !res || res.winner !== 'r') return false;
    a.toyed = true; k = a.guess || a.liar.code || counts(a) ? null : a.liar.all.filter(function (x) { return x !== a.liar.it && a.liar.out.indexOf(x) < 0; })[0];
    if (k) a.liar.out.push(k);
    a.deeds.toyed = 1;
    return true;
  }
  // Do the signs on him now prove that he lies? Every one that is not crossed out is lit.
  function proved(a) { var l = a && a.liar, o = l && l.now ? l.all.filter(function (k) { return l.out.indexOf(k) < 0; }) : []; return o.length > 0 && o.every(function (k) { return l.now.indexOf(k) >= 0; }); }
  // His first death in every movement of the deceitful route is a lie. True: he is up again.
  function feign(duel, ev) {
    var a = duel.altar;
    if (!a || a.soul !== 'F' || !(a.feign > 0)) return false;
    a.feign--; a.poise.r = 0;
    duel.r.hp = Math.max(1, Math.min(duel.r.maxHp, R.Karma.TUNE.FEIGN));
    duel.r.status.bleed = duel.r.status.guardBroken = 0;
    ev.push({ t: 'feign', n: duel.r.hp });
    return true;
  }
  // Six endings { n, blow, room, met }, or null.
  function playOr(l) { return Array.isArray(l) && l.length > 0 && l.every(function (c) { return c && isBlade(c.blow); }) ? l : null; }
  // PUBLIC. Where the recital is: { i, n, of, room, met }, or null when there is none. It never says which ending it is.
  function play(duel) {
    var p = duel && duel.altar && duel.altar.play, c = p && p.seq[p.i];
    return c ? { i: p.i, of: p.seq.length, n: c.n, room: c.room, met: c.met, turned: !!c.turned, back: c.blow === 'B', grim: p.grim ? p.i - p.right : 0 } : null;
  }
  // ---------------------------------------------------------------- the six (movement 8)
  // The Rival's health is the number of them left: hp === 6 - i. None of them falls to the blow that ended it (none under 'B':
  // that one cannot bleed) - once: what found nothing there finds it the next time (bare). Every decided exchange but one with that blow moves the line on: you fell the one before you, or it
  // cuts you and is gone. The last one stays until it falls, and it falls alone: neither a sweep nor a break takes it with another.

  // Whoever cuts you leaves the taste of it to the rest: every cut so far makes theirs GRUDGE deeper.

  // PUBLIC. { blows, past, i, left, blow, no (the move that cannot hurt it, or null), last, lent, cuts }
  function six(duel) {
    var a = duel && duel.altar, s = a && a.six, b;
    if (!s) return null;
    b = s.blows[s.i] || null;
    return { blows: s.blows.slice(), past: s.past.slice(), i: s.i, left: 6 - s.i, blow: b, no: isMove(b) && !s.bare ? b : null, last: s.i === 5, lent: lentOf(s), cuts: cuts(s) };
  }
  function cuts(s) { return s.past.filter(function (x) { return x === 'c'; }).length; }
  function lentOf(s) { return s ? Math.min(TUNE.LEND, cuts(s)) : 0; }
  // A landed hit of n in this movement, called by R.Combat before it is taken: what the loser loses.
  function sixHit(duel, res, w, pm, n) {
    var s = duel.altar.six, k = 0;
    res.six = { from: s.i, to: s.i, hit: n, felled: 0, broke: 0, none: false, cut: false };
    if (w === 'r') return n > 0 ? Math.min(TUNE.HIT_P, Math.max(1, Math.floor(n * TUNE.SHADE)) + TUNE.GRUDGE * cuts(s)) : 0;
    if (s.blows[s.i] === pm && !s.bare) { res.six.none = true; s.bare = true; res.events.push({ t: 'none', move: pm }); return 0; }
    k = n >= TUNE.SWEEP && s.i < 4 && s.blows[s.i + 1] !== pm ? 2 : 1;          // no veil and no fortify saves it: a win fells one
    s.fresh = k > 0;                                            // another one stands there now: no broken guard, no seal
    return (res.six.felled = k);
  }
  // The end of an exchange with them: who fell, who is gone, who comes.
  function sixAfter(duel, res) {
    var s = duel.altar.six, r = duel.r, q = res.six, k, st = r.status;
    if (!q) q = res.six = { from: s.i, to: s.i, hit: 0, felled: 0, broke: 0, none: false, cut: false };
    for (k = q.felled + q.broke; k > 0 && s.i < 6; k--) s.past[s.i++] = 'f';
    if (res.winner === 'r' && !duel.over && s.i < 5) {
      q.cut = true; s.past[s.i++] = 'c'; r.hp--;
      res.events.push({ t: 'lent', n: lentOf(s) });
    }
    q.to = s.i; delete s.fresh; delete s.chip;
    if (q.to === q.from) return;
    delete s.bare;
    res.events.push({ t: 'six', from: q.from, to: q.to, cut: q.cut });
    st.guardBroken = 0; st.sealed = { S: 0, G: 0, F: 0 }; st.fortify = 0; st.focus = 0; res.brokenR = 0;
  }
  function sixBreak(duel, res) {                                // their balance is one: when it breaks, at least two go down
    var a = duel.altar, q = res.six || (res.six = { from: a.six.i, to: a.six.i, hit: 0, felled: 0, broke: 0, none: false, cut: false });
    if (duel.r.hp === 1 && q.felled) { a.poise.r = a.max.r - 1; return; }      // the last one has only just stepped in
    q.broke = duel.r.hp === 1 ? 1 : Math.min(duel.r.hp - 1, Math.max(1, 2 - q.felled));
    a.poise.r = 0;
    duel.r.hp -= q.broke; duel.tally.lostR += q.broke; res.dmgR += q.broke;
    res.events.push({ t: 'poise_break', side: 'r' }, { t: 'dmg', side: 'r', n: q.broke, by: 'posture' });
    if (duel.r.hp <= 0) { duel.over = 'p'; res.finish = 'poise'; }
  }
  function saneSix(s) {
    return isObj(s) && Array.isArray(s.blows) && s.blows.length === 6 && s.blows.every(isBlade) && Array.isArray(s.past) && s.past.length === 6 && s.i >= 0 && s.i <= 6 && s.i === Math.floor(s.i);
  }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }

  // Six blades from { spokes, i } or an array. null when there is nothing to build one from: a fight without a wheel.
  function isBlade(b) { return b === 'B' || isMove(b); }
  function wheelOf(w) {
    var sp = Array.isArray(w) ? w : w && w.spokes, i;
    if (!Array.isArray(sp) || sp.length !== 6) return null;
    for (i = 0; i < 6; i++) if (!isBlade(sp[i])) return null;
    return { spokes: sp.slice(), i: ((int(w.i, 0) % 6) + 6) % 6 };
  }
  function most(spokes, kinds) {
    return Math.max.apply(null, (kinds || MOVES).map(function (m) { return spokes.filter(function (b) { return b === m; }).length; }));
  }
  // The most any of his own blows can gain from this wheel (0: it teaches him nothing, and needs no card).
  function edgeMax(w) { w = wheelOf(w); return w ? TUNE.EDGE[most(w.spokes)] || 0 : 0; }
  function scarOf(w) { w = wheelOf(w); return w ? TUNE.SCAR[most(w.spokes, MOVES.concat('B'))] || 0 : 0; }
  // PUBLIC. { spokes, i, top, edge, next, never, fresh }. top: the blow he is adapted to now ('B' = bleeding). edge: extra
  // damage of his own blow of that kind (he learned it from you). next[m]: the index the wheel stops at if he loses this
  // exchange to m. never: the blows on no blade. fresh: those of them that deal UNLEARNED now (none under a bleed blade).
  function turned(w, m) { return (((w.i + TUNE.TURN[m]) % 6) + 6) % 6; }
  function edgeOf(w) {
    var t = w.spokes[w.i];
    return t === 'B' ? 0 : TUNE.EDGE[w.spokes.filter(function (b) { return b === t; }).length] || 0;
  }
  function wheel(duel) {
    var w = duel && duel.altar && !duel.altar.play && duel.altar.wheel;
    if (!w) return null;
    var never = MOVES.filter(function (m) { return w.spokes.indexOf(m) < 0; });
    return { spokes: w.spokes.slice(), i: w.i, top: w.spokes[w.i], edge: edgeOf(w), next: { S: turned(w, 'S'), G: turned(w, 'G'), F: turned(w, 'F') },
             never: never, fresh: w.spokes[w.i] === 'B' ? [] : never.slice() };
  }
  function top(duel) { var w = duel.altar && !duel.altar.play && duel.altar.wheel; return w ? w.spokes[w.i] : null; }
  // PUBLIC. The toll: this exchange is the one the bell falls on (no stance, damage and strain doubled).
  // ---------------------------------------------------------------- what the place before left behind (mixed runs, stages 3 to 5)
  // One small rule that has come along out of it: { id, ... }, id = that movement.
  //   2 every tie brings lightning, both lose BOLT        3 a paper one stands before him: the first blow you land cuts that, and shakes him twice as much
  //   5 the bell still counts: every BELL + 1st exchange is doubled (n: how many are left before it)
  //   6 health hangs between you (POT): whoever wins ROW exchanges running takes it (side, row)        7 what you played two turns ago comes too
  //   11 the floor still tips: who loses two exchanges running slides (n), and the next hit on that side takes SLIDE more
  //   12 the last blow each of you drew there is rubbed out (move: his, mine: yours): it takes RUBBED at most
  function leftOf(id, move, mine) { return id === 5 ? { id: 5, n: TUNE.LEFT.BELL } : id === 6 ? { id: 6, side: null, row: 0 } : id === 11 ? { id: 11, side: null, row: 0, n: 0 } : id === 12 ? { id: 12, move: move || 'S', mine: mine || 'S' } : id === 2 || id === 3 || id === 7 ? { id: id } : null; }
  function leftOr(l) {
    if (!l || typeof l !== 'object' || !leftOf(l.id)) return null;
    if (l.id === 5) return l.n >= 0 && l.n <= TUNE.LEFT.BELL && l.n === Math.floor(l.n) ? { id: 5, n: l.n } : null;
    if (l.id === 6) return (l.side === null || l.side === 'p' || l.side === 'r') && l.row >= 0 && l.row < TUNE.LEFT.ROW && l.row === Math.floor(l.row) ? { id: 6, side: l.side, row: l.row } : null;
    if (l.id === 11) return (l.side === null || l.side === 'p' || l.side === 'r') && (l.row === 0 || l.row === 1) && (l.n === 0 || l.n === 1) ? { id: 11, side: l.side, row: l.row, n: l.n } : null;
    if (l.id === 12) return isMove(l.move) && isMove(l.mine) ? { id: 12, move: l.move, mine: l.mine } : null;
    return { id: l.id };
  }
  // PUBLIC. Is the thing that `id` left behind here, and alive?
  function lefts(duel) { var a = duel && duel.altar; return !a || a.play || a.soul ? [] : a.all ? a.all.on : a.left ? [a.left] : []; }
  function left(duel, id) { var l = lefts(duel), i; for (i = l.length - 1; i >= 0; i--) if (id === undefined || l[i].id === id) return l[i]; return null; }
  // It is used up: gone where it came along alone. In the last part of the last stage only the paper is gone, and health hangs there anew.
  function used(duel, l) { var a = duel.altar, i = a.all ? a.all.on.indexOf(l) : -1; if (i < 0) a.left = null; else if (l.id === 6) a.all.on[i] = leftOf(6); else a.all.on.splice(i, 1); }
  function rings(duel) { var l = left(duel, 5); return !!l && l.n === 0; }
  // Is this the blow that was rubbed out? side: who hits.
  function rubbed(duel, side, m) { var l = left(duel, 12); return !!l && (side === 'r' ? l.move : l.mine) === m; }
  // At the end of an exchange.
  function leftAfter(duel, res) {
    if (!duel.over) lefts(duel).slice().forEach(function (l) { leftTick(duel, res, l); });
  }
  function leftTick(duel, res, l) {
    var w = res.winner, f, n;
    if (l.id === 5) l.n = l.n > 0 ? l.n - 1 : TUNE.LEFT.BELL;
    if (l.id === 11 && w) {
      f = w === 'p' ? 'r' : 'p';
      if (l.n) { if (l.side === f) { l.side = null; l.n = l.row = 0; } }                              // whoever slides, slides until the hit
      else if (l.side === f && l.row) { l.n = 1; l.row = 0; res.events.push({ t: 'slide', who: f }); } else { l.side = f; l.row = 1; }
    }
    if (l.id === 6 && w) {
      l.row = l.side === w ? l.row + 1 : 1; l.side = w;
      if (l.row >= TUNE.LEFT.ROW) {
        f = duel[w]; n = Math.min(TUNE.LEFT.POT, f.maxHp - f.hp); used(duel, l); res.events.push({ t: 'pot', side: w, n: n });
        if (n > 0) { f.hp += n; if (w === 'p') res.healP += n; res.events.push({ t: 'heal', side: w, n: n, by: 'pot' }); }
      }
    }
  }
  // ---------------------------------------------------------------- the last part of the last stage (mixed runs)
  // At half his health, once the rule that returned has been there for MID exchanges, the places of this run come back: the first at once, one more after every exchange, and all
  // of them stay. Every other rule rests. He cannot fall before the last of them is there, and then only to a blow of yours.
  function gathers(duel) { var a = duel.altar; return !!a && !!a.places && !a.all && !a.play && !a.str && (a.brink || !(a.least > 0)) && !duel.over && duel.r.hp * 2 <= duel.r.maxHp; }
  function gather(duel) {
    var a = duel.altar;
    a.all = { due: a.places.slice(1), on: [comes(duel, a.places[0])] }; a.owed = a.all.due.length;
    a.toll = a.bet = a.late = a.law = a.burn = null; a.rest = 0;
    return a.places[0];
  }
  function comes(duel, id) { return leftOf(id, duel.r.moves[duel.r.moves.length - 1], duel.p.moves[duel.p.moves.length - 1]); }
  function allOr(a) { return !!a.places && Array.isArray(a.all.due) && Array.isArray(a.all.on) && a.all.due.every(leftOf) && a.all.on.every(leftOr); }
  // PUBLIC. { on: the ids that are here, due: how many are still to come } or null
  function all(duel) { var x = duel && duel.altar && duel.altar.all; return x ? { on: x.on.map(function (l) { return l.id; }), due: x.due.length } : null; }
  // There his balance by itself ends nothing: what broke it takes BREAK4 health, and he stands again if he has any left.
  // Not in the exchange that caught him: that moment is seen before anything ends him.
  function crack(duel, res) {
    var a = duel.altar, now = res.events.some(function (e) { return e.t === 'brink'; }), n = Math.max(0, Math.min(TUNE.BREAK4, duel.r.hp - (a.all && !now && (a.brink || !a.all.due.length) ? 0 : 1), a.all ? 99 : duel.r.hp - Math.ceil(duel.r.maxHp / 3)));
    if (gate(duel) && n < TUNE.BREAK4) caught(duel, res.events);
    a.poise.r = 0; res.shaken = n; res.events.push({ t: 'poise_break', side: 'r' });
    if (n > 0) { duel.r.hp -= n; duel.tally.lostR += n; res.dmgR += n; res.events.push({ t: 'dmg', side: 'r', n: n, by: 'posture' }); }
    if (duel.r.hp <= 0) { duel.over = 'p'; res.events.push({ t: 'ko', side: 'r' }); }
  }
  // The six blades. Beat an ending and that blade is yours, lose to it and it is his, tie and it breaks. An ending with its challenge met is worth two of them. Each strikes along once, with the next
  // hit of its own move (BLADE). PUBLIC: { p: { S, G, F }, r: ... } or null
  function blades(duel) { var a = duel && duel.altar; return a && a.blades || null; }
  // What a right answer to this ending takes from him: a Strike is given back twice as hard.
  function answers(duel) { var a = duel.altar, x = a.play.seq[a.play.i]; return a.places && x.blow === 'S' ? TUNE.BACK_S : R.Karma.TUNE.RIGHT; }
  // And what else it does. Guard: it heals you. Feint: it shakes him. Where you turned your back: a little of your own back.
  function answered(duel, res, x) {
    var a = duel.altar, w = res.winner, n;
    if (!a.places || !w || duel.over) return;
    res.play.blade = w;
    if (w === 'p' && (n = Math.min(x.blow === 'G' ? TUNE.BACK_G : x.blow === 'B' ? 1 : 0, duel.p.maxHp - duel.p.hp)) > 0) { duel.p.hp += n; res.healP += n; res.events.push({ t: 'heal', side: 'p', n: n, by: 'blade' }); }
    if (w === 'p' && x.blow === 'F' && (n = Math.min(TUNE.BACK_F, a.max.r - 1 - a.poise.r)) > 0) { a.poise.r += n; res.poiseR = (res.poiseR || 0) + n; res.events.push({ t: 'poise', side: 'r', n: n }); }
    if (isMove(x.blow)) { a.blades[w][x.blow] += x.met ? 2 : 1; res.events.push({ t: 'blade', side: w, move: x.blow, n: x.met ? 2 : 1 }); }
  }

  function tolls(duel) { var a = duel && duel.altar; return !!(a && holds(a, 5) && a.toll === 0); }

  // What three blades of one kind have taught YOU: the kinds, S G F or B.
  function handOf(w) { w = wheelOf(w); return w ? MOVES.concat('B').filter(function (m) { return most(w.spokes, [m]) >= TUNE.HAND; }) : []; }
  function hand(duel, m) { var w = duel && duel.altar && !duel.altar.play && duel.altar.wheel; return !!w && handOf(w).indexOf(m) >= 0; }
  // A clash with the blow he is adapted to is his.
  function covers(duel, m) { return !!m && top(duel) === m; }

  // The Storm: would a tie now bring the lightning down? Not inside a string, where a tie is one of three.
  function bolts(duel) { var a = duel && duel.altar, r = duel && duel.p.results; return holds(a, 2) && !a.str && !duel.over && r.length > 0 && r[r.length - 1] === 'C'; }

  // What a clash with move m costs the player in itself. On the deceitful route no answer is a safe one, except to a lie that was not believed.
  function clashes(duel, m) {
    var a = duel.altar, q = duel.intel;
    if (a && a.soul === 'F' && q && (q.honest === false) !== !!a.liar.flip && proved(a)) return 0;      // the signs prove it: a lie you know about never costs you
    return !a || a.soul !== 'F' ? 0 : Math.min(R.Karma.TUNE.CLASH_F[a.stage] + (a.stage === 5 ? Math.min(2, a.ties | 0) : 0), a.toyed ? 99 : duel.p.hp - 1);      // in the last stage each in a row costs 1 more
  }

  // ---------------------------------------------------------------- his habit
  // At any time he has one habit: after one kind of exchange he always plays one move. on: what it follows (C a clash, R his
  // hit, P your hit). Nobody says so the first time; once it has shown itself it is named on the screen, and it holds until
  // he has been beaten through it HABIT times. Then he drops it, and has another. It never fires inside a string, nor when
  // that move is not legal. Sealed like any blow, and his stance may still lie about it.
  var HABITS = {
    cs: { on: 'C', play: function (mine) { return mine; } }, cc: { on: 'C', play: function (mine) { return LOSES_TO[mine]; } },
    rs: { on: 'R', play: function (mine) { return mine; } }, rf: { on: 'R', play: function () { return 'F'; } },
    pg: { on: 'P', play: function () { return 'G'; } }, pc: { on: 'P', play: function (mine, yours) { return LOSES_TO[yours]; } }
  };
  // The six in the order of this run: no two in a row follow the same thing.
  function habits(seed) {
    var rng = R.RNG.create((int(seed, 0) ^ 0x6a09e667) >>> 0), k = [['cs', 'cc'], ['rs', 'rf'], ['pg', 'pc']], a = [], b = [], i, l;
    while (k.length) { l = k.splice(rng.int(k.length), 1)[0]; i = rng.int(2); a.push(l[i]); b.push(l[1 - i]); }
    return { ids: a.concat(b), i: 0, seen: 0, hit: 0 };
  }
  function habitOr(h) {
    if (!h || !Array.isArray(h.ids) || !h.ids.length || !h.ids.every(function (x) { return HABITS.hasOwnProperty(x); })) return null;
    return { ids: h.ids.slice(), i: Math.max(0, int(h.i, 0)) % h.ids.length, seen: h.seen ? 1 : 0, hit: Math.max(0, Math.min(TUNE.HABIT - 1, int(h.hit, 0))) };
  }
  // The move his habit makes him play this turn, or null. Only what has already happened decides it.
  function habitMove(duel) {
    var a = duel.altar, h = a && a.habit, d, n, res, m;
    if (!h || a.str || a.play || a.all || a.six || duel.over) return null;  // the six are not one man: his habits rest
    n = duel.p.moves.length; res = duel.p.results[duel.p.results.length - 1]; d = HABITS[h.ids[h.i]];
    if (!n || !d || a.true1 && opens(duel) || d.on !== (res === 'C' ? 'C' : res === 'W' ? 'P' : 'R')) return null;
    m = d.play(duel.r.moves[duel.r.moves.length - 1], duel.p.moves[n - 1]);
    return R.Combat.legal(duel, 'r').indexOf(m) >= 0 ? m : null;
  }
  function wary(duel) { var h = duel.altar.habit; return !!h && !!h.seen && h.hit >= TUNE.HABIT - 1 && habitMove(duel) !== null; }      // he knows that you know, and it would come now
  // PUBLIC. null until it has shown itself, then { id, left, move, wary: he may turn it round this time }: left: how often it can still be used; move: what it makes him
  // play right now, or null.
  function habit(duel) {
    var h = duel && duel.altar && duel.altar.habit;
    return h && h.seen ? { id: h.ids[h.i], left: TUNE.HABIT - h.hit, move: habitMove(duel), wary: wary(duel) } : null;
  }

  // Can this stored altar be played? (R.Run.repairRun restarts the fight when it cannot.)
  function sane(a) {
    if (!a || typeof a !== 'object' || !a.poise || !a.max) return false;
    if (!(a.act >= 1 && a.act <= ACTS && a.act === Math.floor(a.act)) || !(a.max.p > 0) || !(a.max.r > 0) || !(a.poise.p >= 0) || !(a.poise.r >= 0)) return false;
    if (a.act === SIX && !saneSix(a.six)) return false;
    if (a.law !== null && lawIndex(a.law) < 0) return false;
    if (a.stolen !== null && !isMove(a.stolen)) return false;
    if (a.wheel && !(wheelOf(a.wheel) && a.wheel.i >= 0 && a.wheel.i < 6 && a.wheel.i === Math.floor(a.wheel.i))) return false;
    if (a.rule !== undefined && a.rule !== null && [2, 5, 6, 7].indexOf(a.rule) < 0) return false;
    if (a.owed !== undefined && !(a.owed >= 0 && a.owed === Math.floor(a.owed))) return false;
    if (a.habit && !habitOr(a.habit)) return false;
    if (a.left && !leftOr(a.left)) return false;
    if (a.places && !(Array.isArray(a.places) && a.places.length && a.places.every(leftOf) && a.blades && ['p', 'r'].every(function (s) { return a.blades[s] && MOVES.every(function (m) { return a.blades[s][m] >= 0; }); }))) return false;
    if (a.all && !allOr(a)) return false;
    if (a.lesson && !R.Lesson7.lessonOr(a.lesson)) return false;
    if (a.burn !== undefined && a.burn !== null && !isMove(a.burn)) return false;
    if (a.late !== undefined && a.late !== null && !isMove(a.late)) return false;
    if (holds(a, 5) && !(a.toll >= 0 && a.toll <= TUNE.TOLL && a.toll === Math.floor(a.toll))) return false;
    if (holds(a, 6) && !(a.bet && a.bet.stake >= 1 && a.bet.stake <= TUNE.BET_MAX && (a.bet.on === null || isMove(a.bet.on)))) return false;
    if (a.play && !(playOr(a.play.seq) && a.play.i >= 0 && a.play.i < a.play.seq.length)) return false;
    if (a.trait && !(SOULS[a.trait] && a.rage >= 0 && a.fury >= 0 && a.guards >= 0)) return false;      // 0: it has just been won that way
    if (a.soul && !(SOULS[a.soul] && a.stage >= 1 && a.stage <= 5 && a.rage >= 0 && a.fury >= 0 && a.breath >= 0 && (a.soul !== 'G' || a.need > 0 && a.trust >= 0 && a.bel && (a.word === null || isMove(a.word))) && (a.soul !== 'F' || a.liar && Array.isArray(a.liar.all) && a.liar.all.indexOf(a.liar.it) >= 0 && Array.isArray(a.liar.out)) && (!a.cnt || Array.isArray(a.cnt.seen)) && (!a.deeds || a.wont >= 0 && a.wont < WONTS))) return false;
    if (!R.Weigh7.sane(a)) return false;
    if (a.press && !(R.Press7 && R.Press7.sane(a))) return false;
    if (a.red && !(R.Red7 && R.Red7.sane(a))) return false;
    if (a.hunt && !(R.Hunt7 && R.Hunt7.sane(a.hunt))) return false;
    if (a.lie && !(a.soul === 'F' && R.Lie7 && R.Lie7.sane(a.lie))) return false;
    if (a.echo && !(R.Echo7 && R.Echo7.sane(a))) return false;
    if (a.heave && !(R.Heave7 && R.Heave7.sane(a))) return false;
    if (a.shape && !(R.Shape7 && R.Shape7.sane(a))) return false;
    if (a.knot && !(R.Knot7 && R.Knot7.sane(a))) return false;
    var s = a.str, i;
    if (s === null) return true;
    if (!s || lawIndex(s.law) < 0 || !Array.isArray(s.beats) || s.beats.length !== 3 || !(s.i >= 0 && s.i <= 2)) return false;
    for (i = 0; i < 3; i++) if (!s.beats[i] || !isMove(s.beats[i].move) || !isMove(s.beats[i].tell) || !s.beats[i].pred) return false;
    return true;
  }

  // ---------------------------------------------------------------- the thief

  // Called by R.Combat.beginTurn once per turn. He takes the move the player last won with.
  function onTurn(duel) {
    var a = duel.altar, ev = [], ps, rs, i;
    if (a && a.half && a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED) a.half++;
    if (a && a.held && !duel.over) {                          // what bleeds out of one of you runs into the other
      ['p', 'r'].forEach(function (y) { var o = y === 'p' ? 'r' : 'p', n = Math.min(a.held[y] - duel[y].hp, duel[o].maxHp - duel[o].hp); if (n > 0) { duel[o].hp += n; ev.push({ t: 'heal', side: o, n: n, by: 'life' }); } });
      a.held = null;
    }
    if (halfNow(duel)) { halve(duel); ev.push({ t: 'half', k: a.soul, stage: a.stage }); i = Math.min(a.stage === 5 ? 0 : R.Karma.TUNE.WIND[a.soul], duel.p.maxHp - duel.p.hp); if (i > 0 && !a.hunt && !(a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED)) { duel.p.hp += i; ev.push({ t: 'heal', side: 'p', n: i, by: 'wind' }); } }
    if (a && !duel.over && tempts(duel)) ev.push({ t: 'tempts' });
    if (gathers(duel)) ev.push({ t: 'all', id: gather(duel) });
    if (a && a.soul === 'S' && a.stage === 5 && !duel.over && ((i = partOf(duel)) !== a.part || opens(duel))) { a.part = i; if (has5(a, 1)) a.reds = 0; ev.push({ t: 'part', n: i }); }
    if (a && a.soul === 'S') a.wt = wonts(a) && !duel.over ? wontsNow(duel) : null;
    if (turnsNow(duel)) { a.turned = true; ev.push({ t: 'five', k: a.five }); }
    if (!a || a.act !== 3 || bare(a) || a.stolen || duel.over) return ev;
    if (a.grab > 0) a.grab--;
    if (a.grab > 0 || !a.last) return ev;
    ps = duel.p.status; rs = duel.r.status;
    if (ps.guardBroken > 0 || rs.guardBroken > 0) return ev;      // not over a broken guard: both need two moves
    a.stolen = a.last;
    if (a.burn === a.stolen) a.burn = null;                       // it goes out in his hand
    ps.sealed = { S: 0, G: 0, F: 0 };
    rs.sealed = { S: 0, G: 0, F: 0 };
    ev.push({ t: 'steal', move: a.stolen });
    return ev;
  }
  // The move a side cannot play because of the theft (R.Combat.legal). He never needs the answer to the one he holds.
  function denied(duel, side) {
    var a = duel.altar;
    if (!a || !a.stolen) return null;
    return side === 'p' ? a.stolen : LOSES_TO[a.stolen];
  }

  // ---------------------------------------------------------------- strings

  function whole(f) { var s = f.status; return !(s.guardBroken > 0 || s.sealed.S > 0 || s.sealed.G > 0 || s.sealed.F > 0); }
  function stringDue(duel) {
    var a = duel.altar;
    return !!(a && !duel.over && five(a) !== 'F' && !(a.true1 && opens(duel)) && a.law && !a.str && !a.play && !(a.rest > 0) && whole(duel.r) && !(duel.p.status.guardBroken > 0));
  }

  // Which blow carries the lie / the truth. Equilibrium weights, tilted by the trust estimate: a player who answers
  // every stance is lied to late (the heavy blow), one who trusts nothing gets the lie early.
  function spot(law, brain, rng) {
    var w = TUNE.SPOT[law], x = (brain.trust() - 1 / 3) * (law === 'one_lie' ? 1 : -1), out = [], i, sum = 0, m = TUNE.SPOT_MIN;
    for (i = 0; i < 3; i++) { out.push(w[i] * Math.exp(TUNE.LEAN * x * (i - 1))); sum += out[i]; }
    for (i = 0; i < 3; i++) out[i] = m + (1 - 3 * m) * out[i] / sum;
    return rng.weighted(out);
  }

  function sealString(duel, brain, q) {
    var a = duel.altar, law = a.law, shown = SHOWN[law], beats = [], i, b, c, qq, s;
    var at = law === 'one_lie' || law === 'one_truth' ? spot(law, brain, q.rng) : -1;
    for (i = 0; i < 3; i++) {
      qq = copy(q);
      if (i > 0) {                                                // it cannot know what will have happened by then
        c = q.ctx || {};
        qq.ctx = { duel: c.duel, phase: c.phase, turn: (c.turn || 1) + i, prev1: null, prev2: null, prevR: null, last: null,
                   pHp: c.pHp, pMaxHp: c.pMaxHp, rHp: c.rHp, rMaxHp: c.rMaxHp, tension: c.tension, pBroken: false, rBroken: false };
        qq.legalP = MOVES.slice();
      }
      qq.legalR = MOVES.filter(function (m) {
        if (law === 'no_repeat') return beats.every(function (y) { return y.move !== m; });
        if (law === 'echo') return i === 0 ? true : i === 1 ? m !== beats[0].move : (m === beats[0].move || m === beats[1].move);
        return true;
      });
      if (!shown[i]) qq.noTell = true;
      if (law === 'one_lie') qq.honest = i !== at;
      else if (law === 'one_truth') qq.honest = i === at;
      // A lie the player can deduce is not read off their trust in stances: it is mixed, or "mirror the last" beats it.
      if ((law === 'one_lie' && at === 2 && i === 2) || (law === 'one_truth' && i > at)) qq.exploit = q.exploit * TUNE.WARY;
      s = brain.commit(qq);
      b = { move: s.move, tell: s.tell, honest: s.honest, pred: s.pred, top: s.top, confidence: s.confidence, mode: s.mode };
      if (!shown[i]) { b.tell = b.move; b.honest = true; }        // nothing is shown, so nothing is claimed
      beats.push(b);
    }
    a.str = { beats: beats, i: 0, law: law };
  }

  // The sealed blow of this turn, as a copy: { move, tell, honest, pred, top, confidence, mode, beat, shown }.
  // Its prediction is the one it sealed with, read over the moves the player can still make.
  function blow(duel, legalP) {
    var s = duel.altar.str, b = s.beats[s.i], out = copy(b), p = { S: 0, G: 0, F: 0 }, sum = 0, i, lp = legalP && legalP.length ? legalP : MOVES;
    for (i = 0; i < lp.length; i++) sum += b.pred[lp[i]];
    for (i = 0; i < lp.length; i++) p[lp[i]] = sum > 0 ? b.pred[lp[i]] / sum : 1 / lp.length;
    out.pred = p;
    out.top = lp[0];
    for (i = 1; i < lp.length; i++) if (p[lp[i]] > p[out.top]) out.top = lp[i];
    out.beat = s.i;
    out.shown = SHOWN[s.law][s.i];
    return out;
  }

  // Seals this turn's blow. q as for brain.commit. A string is sealed whole, before its first blow can be answered.
  function seal(duel, brain, q) {
    var a = duel.altar, s, m, x;
    if (a && a.play) return recite(duel, brain, q);
    if (a && a.soul === 'G' && a.word) return answer(duel, brain, q);
    if (a && a.hunt) return R.Hunt7.seal(duel, brain, q);
    if (a && a.lie) return R.Lie7.seal(duel, brain, q);
    if (a && a.guess && a.word) return guesses(duel, q);
    if (a && a.soul === 'F') return pretend(duel, brain, q);
    if (a && !a.str && stringDue(duel)) sealString(duel, brain, q);
    if (a && a.str) return blow(duel, q.legalP);
    if (tolls(duel)) { q = copy(q); q.noTell = true; }            // under the bell he shows nothing
    else if (a && a.true1 && opens(duel)) { q = copy(q); q.honest = true; }
    if (a && a.first === 'G' && duel.turn === 1) { q = copy(q); q.honest = true; }    // he bows: the first stance is true
    if (duel.mimic && !q.mimic) { q = copy(q); q.mimic = R.Combat.ctx(duel, 'r'); }   // the bodies are swapped: it plays as you would
    if (a && a.soul === 'S') {
      q = copy(q); if (fast(a)) q.noTell = true;
      m = again(duel);
      if (m && q.rng.next() < (wonts(a) ? R.Karma.TUNE.WONT : hunts(a) ? R.Karma.TUNE.HUNT : R.Karma.TUNE.AGAIN[a.stage])) {
        x = q.legalR.filter(function (y) { return y !== m; });
        q.force = { move: m, tell: m };
      } else if (!m && duel.r.status.guardBroken > 0 && q.legalR.indexOf('S') >= 0 && q.legalR.indexOf('F') >= 0) q.force = { move: q.rng.next() < R.Karma.TUNE.OPEN_S ? 'S' : 'F', tell: q.legalR[q.rng.int(q.legalR.length)] };      // no guard: about as often the one as the other
    }
    if (five(a) === 'F') { q = copy(q); q.exploit *= R.Karma.TUNE.TWIN_X; }      // the second face is his weapon, not your habits
    m = habitMove(duel);
    if (m && wary(duel) && q.rng.next() < TUNE.HABIT_TURN && q.legalR.indexOf(LOSES_TO[LOSES_TO[m]]) >= 0) m = LOSES_TO[LOSES_TO[m]];
    if (m) q = byHabit(brain, q, m);
    s = brain.commit(q);
    if (!m && a && !a.soul && !q.noTell && !duel.mimic && !s.honest && s.tell && q.legalR.length === 3) {      // it lies as one who knows you: of the two moves left, neither answer is the sure one
      x = q.rng.next() < TUNE.TIES[a.safe | 0]; x = MOVES.filter(function (y) { return y !== s.tell && (LOSES_TO[y] === s.tell) === x; })[0];
      if (q.legalR.indexOf(x) >= 0) s.move = x;
    }
    if (a && a.soul === 'S' && !q.noTell && typeof q.honest !== 'boolean') {      // whatever made him choose the blow: his stance is true as often as the line on the screen says
      x = q.legalR.filter(function (y) { return y !== s.move; });
      s.tell = q.rng.next() < R.Karma.TUNE.HONEST_S || !x.length ? s.move : x[q.rng.int(x.length)]; s.honest = s.tell === s.move;
    }
    if (a && !a.soul && !m && !q.force && typeof q.honest !== 'boolean' && s.top && (mind(duel, s) || R.Combat.info(duel).ledger)) {      // the screen says which move he expects of you: then he means it
      x = LOSES_TO[s.top];
      if (s.move !== x && q.legalR.indexOf(x) >= 0 && q.rng.next() < TUNE.EYE) { s.move = x; s.honest = s.tell === x; }
    }
    s.beat = null;
    s.shown = !q.noTell;
    if (five(a) === 'F' && s.shown && !duel.mimic) twin(duel, q, s);
    return s;
  }

  // The recital: the blow that ended fight i, and no stance: you have to remember. (An old fight without places: with its challenge met, it shows it.) Where you turned your back (or
  // its move is not open to it) it fights as it likes, under a stance that is true.
  function recite(duel, brain, q) {
    var c = duel.altar.play.seq[duel.altar.play.i], set = isMove(c.blow) && q.legalR.indexOf(c.blow) >= 0, s;
    q = copy(q);
    if (set) { q.force = { move: c.blow, tell: c.blow }; q.noTell = !c.met || !!duel.altar.places; } else q.honest = true;
    s = brain.commit(q);
    s.beat = null; s.shown = !set || !!c.met && !duel.altar.places;
    return s;
  }

  // A habit fixes the move; the stance lies as often as ever.
  function byHabit(brain, q, m) {
    var lies = q.legalR.filter(function (x) { return x !== m; }), t = q.rng.next() < brain.honesty(q.honestyBase) || !lies.length || q.honest ? m : lies[q.rng.int(lies.length)];
    q = copy(q);
    q.force = { move: m, tell: q.noTell ? m : t };
    return q;
  }

  // Does this triple of moves fit the law and the stances? tells[i] is null where no stance was shown.
  function fits(law, mv, tells) {
    var lies = 0, i;
    if (law === 'no_repeat') return mv[0] !== mv[1] && mv[1] !== mv[2] && mv[0] !== mv[2];
    if (law === 'echo') return mv[0] !== mv[1] && (mv[2] === mv[0] || mv[2] === mv[1]);
    for (i = 0; i < 3; i++) if (mv[i] !== tells[i]) lies++;
    return law === 'one_lie' ? lies === 1 : lies === 2;
  }

  // PUBLIC information. Reads the law, the stances that are on screen and the blows already played: beats[k].move is
  // read for k < i only. With no string running: law null, n 0, out = his legal moves.
  // bow: his stance this turn is honest because the last fight ended with the blade lowered.
  function known(duel) {
    var a = duel.altar, s = a && a.str, legal = R.Combat.legal(duel, 'r'), i, x, y, z, mv, hit = {}, out = [];
    if (!s) {
      return { law: null, i: 0, n: 0, tells: [null, null, null], shown: [false, false, false], past: [], sure: null, out: legal, habit: habit(duel),
               bow: !!(a && !a.play && (a.first === 'G' || a.true1) && opens(duel)) };
    }
    var shown = SHOWN[s.law].slice(), tells = [], past = [];
    for (i = 0; i < 3; i++) tells.push(shown[i] ? s.beats[i].tell : null);
    for (i = 0; i < s.i; i++) past.push({ move: s.beats[i].move, honest: shown[i] ? s.beats[i].move === tells[i] : null });
    for (x = 0; x < 3; x++) for (y = 0; y < 3; y++) for (z = 0; z < 3; z++) {
      mv = [MOVES[x], MOVES[y], MOVES[z]];
      for (i = 0; i < s.i; i++) if (mv[i] !== past[i].move) break;
      if (i === s.i && fits(s.law, mv, tells)) hit[mv[s.i]] = true;
    }
    for (i = 0; i < 3; i++) if (hit[MOVES[i]]) out.push(MOVES[i]);
    return { law: s.law, i: s.i, n: 3, tells: tells, shown: shown, past: past, sure: out.length === 1 ? out[0] : null, out: out, habit: habit(duel), bow: false };
  }

  // Act IV: what he thinks the player will do with this blow. It is the very prediction his seal was made with.
  function mind(duel, sealed) {
    var a = duel.altar;
    return a && a.open && !a.play && sealed && sealed.pred ? { S: sealed.pred.S, G: sealed.pred.G, F: sealed.pred.F } : null;
  }

  // Extra damage for whoever loses this exchange.
  function heavy(duel) { var s = duel.altar && duel.altar.str; return s && s.i === 2 ? tuned(duel, 'HEAVY') : 0; }

  // ---------------------------------------------------------------- the blow itself (called inside R.Combat's resolve)

  // The bet stands only on a move the player can make this turn.
  function betOn(duel) {
    var a = duel.altar, on = a && a.bet && !a.play && !duel.over ? a.bet.on : null;
    return on && R.Combat.legal(duel, 'p').indexOf(on) >= 0 ? on : null;
  }
  // What the wheel and the wager add to a landed blow, before tension. w: who won, pm: what the player played.
  function bonus(duel, res, w, pm) {
    var a = duel.altar, n = 0, on, wh;
    wh = wheel(duel);
    if (w === 'p' && a.burn === pm) {                             // torn out of his hand: nothing he learned helps against it
      n += TUNE.BURN;
      res.burned = true;
      a.burn = null;
      res.events.push({ t: 'burned', move: pm, n: TUNE.BURN });
    }
    if (w === 'r' && wh && wh.top === res.rm && wh.edge > 0) {    // the blow he has died of most is the one he has learned best
      n += wh.edge;
      res.edge = wh.edge;
      res.events.push({ t: 'edge', move: res.rm, n: wh.edge });
    }
    if (w === 'p' && wh && wh.fresh.indexOf(pm) >= 0) {
      n += TUNE.UNLEARNED;
      res.unlearned = true;
      res.events.push({ t: 'unlearned', move: pm });
    }
    if (w && (on = left(duel, 11)) && on.n && on.side !== w) { n += TUNE.LEFT.SLIDE; res.slid = on.side; res.events.push({ t: 'slid', who: on.side, n: TUNE.LEFT.SLIDE }); }
    if (w && a.blades && !a.play && a.blades[w][w === 'p' ? pm : res.rm] > 0) {
      a.blades[w][w === 'p' ? pm : res.rm]--; n += TUNE.BLADE; res.blade = w; res.events.push({ t: 'cuts_along', side: w, move: w === 'p' ? pm : res.rm, n: TUNE.BLADE });
    }
    if (w === 'p' && pm === 'S' && hand(duel, 'S')) n += TUNE.HAND_S;
    if (w === 'r' && a.soul === 'S' && a.rage > 0) { n += a.rage; res.events.push({ t: 'rage', n: a.rage }); }
    if (w === 'p' && a.soul === 'S' && a.fury > 0) { n += a.fury; res.events.push({ t: 'fury', n: a.fury }); }
    if (trait(a) === 'S') { if (w === 'r' && a.rage > 0) { n += a.rage; res.events.push({ t: 'rage', n: a.rage }); } if (w === 'p' && a.fury > 0) { n += a.fury; res.events.push({ t: 'fury', n: a.fury }); } }
    if (trait(a) === 'F' && duel.intel && duel.intel.honest === false) {
      if (w === 'p') { n += R.Karma.TUNE.SEEN_T; res.caught = R.Karma.TUNE.SEEN_T; } else if (pm === LOSES_TO[duel.intel.tell]) { n += R.Karma.TUNE.BELIEVED; res.fooled = R.Karma.TUNE.BELIEVED; }
    }
    if (w && five(a) === 'S' && (w === 'r' || !a.six)) { n += R.Karma.TUNE.FURY5; res.events.push({ t: 'five', n: R.Karma.TUNE.FURY5 }); }
    if (w === 'r' && pm === 'G' && five(a) === 'G') { n += R.Karma.TUNE.OPEN5; res.events.push({ t: 'five', n: R.Karma.TUNE.OPEN5 }); }      // a Guard he saw coming: the way out is not free
    if (w === 'r' && a.hard > 0) n += a.hard;
    if (a.play && w === 'r') n += R.Karma.TUNE[a.play.seq[a.play.i].turned ? 'FORGOT_T' : 'FORGOT'] + (a.play.grim ? a.play.i - a.play.right : 0);      // grim: every one you missed is in it
    if (w === 'p' && a.hunt) n += R.Hunt7.hit(a.hunt, pm);
    if (a.soul === 'S' && w === 'r') n += a.stage === 3 && !a.half ? 0 : R.Karma.TUNE.HARD_S[a.stage];      // in stage 3 he hits lighter until it turns: there is a habit to find first
    if (w && a.soul === 'S') n += pull(a, duel);
    if (w === 'r' && a.soul === 'G' && a.half && a.stage === 5) n -= R.Karma.TUNE.SOFT;
    if (a.soul !== 'S' && bare(a) && w === 'r') n += R.Karma.TUNE[a.soul === 'G' ? 'HARD' : 'HARD_F'][a.stage];
    if (a.guess && a.word && w === 'p' && bluff(a.word, pm) === 'L') { n += R.Karma.TUNE.BOUGHT; res.bought = true; }
    if (a.soul === 'F' && duel.intel && duel.intel.honest === false) {       // a lie seen through, a lie believed
      if (w === 'p') { n += res.caught = R.Karma.TUNE.CAUGHT + stakes(a); } else if (pm === LOSES_TO[duel.intel.tell]) { n += res.fooled = R.Karma.TUNE.SPITE + stakes(a); }
    }
    if (a.bet && (on = betOn(duel))) {
      res.bet = { on: on, stake: a.bet.stake, won: w === 'r' && pm === on ? 'r' : w === 'p' ? 'p' : null };
      if (res.bet.won) { on = a.bet.stake * (w === 'p' && pm === on ? 2 : 1); n += on; res.events.push({ t: 'bet', side: res.bet.won, move: res.bet.on, n: on }); }      // the same move once more, and it wins: he pays twice
    }
    return n;
  }
  // What every hit gains now, his and yours.
  // The most one hit can take: 8, but nothing holds back what grows in the stage of one life.
  function cap(a, n) { return a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED && a.half ? 99 : n; }
  function pull(a, duel) {
    if (a.stage === 5) return has5(a, 3) ? R.Karma.TUNE.PULL_5 + Math.max(0, duel.turn - 2 - (a.since | 0)) % R.Karma.TUNE.PART : 0;
    return a.half && a.stage === R.Karma.TUNE.SHARED ? Math.min(R.Karma.TUNE.PULL, a.half | 0) : 0;
  }
  function stakes(a) { return a.half && a.stage === 1 ? R.Karma.TUNE.STAKES : 0; }
  // He has already died of this blow once: half damage, no strain. A burning move ignores it.
  function resists(duel, w, pm, res) { return w === 'p' && top(duel) === pm && !(res && res.burned); }

  // The late mirror: the player's previous move meets his blow, one beat late. { move, result } or null.
  function lateBlow(duel, rm) {
    var a = duel.altar, l = duel.p.moves, m = holds(a, 7) ? a.late : left(duel, 7) ? l[l.length - 2] || null : null;
    return m ? { move: m, result: m === rm ? 'C' : LOSES_TO[rm] === m ? 'W' : 'L' } : null;
  }

  // ---------------------------------------------------------------- after an exchange

  // What he still owes after this exchange. He cannot fall, by balance or by blood, before the rule of the place has
  // happened: 1 its exchanges, 2 blows of strings, 3 moves torn back, 5 the bell, 6 bets settled, 7 late blows. The finale owes
  // what the rule it brings back owes. res null: between exchanges.
  function owes(duel, res) {
    var a = duel.altar, n = a.owed || 0, k = ruleOf(a), w = res && res.winner;
    if (a.all) return n;                                     // not until all of them are here
    if (n <= 0 || !res) return Math.max(0, n);
    if (k > SIX) return R.Weigh7.shown(duel, res) || duel.turn >= (k === R.Weigh7.SCALE ? R.Weigh7.TUNE.LAST : TUNE.LEAST) ? 0 : n;
    return n - (k === 1 || (k === 2 ? a.str : k === 3 ? a.stolen && (w === 'p' || (!w && TUNE.WRENCH)) : k === 5 ? res.doubled : k === 6 ? res.bet && res.bet.won : a.late) ? 1 : 0);
  }
  // PUBLIC. Can nothing make him fall yet? Not before the rule of the place has happened, and only once (caught). A held blow (res null)
  // only waits for the rule: what its panel has promised happens.
  function stands(duel, res) { return !duel.altar.brink && owes(duel, res) > 0; }
  // PUBLIC. What a clash costs under the sign of a lie: more for every time in a row that you gave it the safe answer.
  function signTie(duel) { return TUNE.SIGN_TIE + Math.max(0, (duel.altar.safe | 0) - 1); }

  // The Late Mirror: what he would play most, if he knew nothing of you: his own best mix against this board. PUBLIC, for it is worked out from
  // what is on the screen. True 4 to 5 times in 10, against 2 for his least likely: with a stance that says the same it is worth more.
  function lean(payoff, legalR, legalP) { var r = R.Brain.equilibrium(payoff, legalR, legalP).r, b = legalR[0]; legalR.forEach(function (m) { if (r[m] > r[b] + 1e-9) b = m; }); return b; }

  // Called at the end of R.Combat's resolve, after the timers have ticked. Deterministic, and touches only its own duel:
  // payoff() runs it on clones. extra = { p, r }: strain from guard breaks the theft turned aside.
  function after(duel, res, extra) { var a = duel.altar; after0(duel, res, extra); if (a && a.kept && !early(a) && !duel.over) caught(duel, res.events); }      // the first exchanges are over: now he can be killed, and it is said
  function after0(duel, res, extra) {
    var a = duel.altar, ev = res.events, T = TUNE, w = res.winner, dp, dr, s, st, x, i;
    if (!a) return;
    var free = !w && a.soul === 'F' && !!a.liar && !a.liar.code && proved(a) && duel.intel && (duel.intel.honest === false) !== !!a.liar.flip;      // a tie that the signs made free costs nothing, no posture either
    s = a.str;
    res.beat = s ? s.i : null;
    res.heavy = !!(s && s.i === 2);
    a.first = a.first === 'G' ? null : a.first;

    if (!a.play) { a.owed = owes(duel, res); a.least = Math.max(0, (a.least | 0) - 1); }
    if (a.sign && !s) a.safe = Math.max(0, Math.min(T.TIES.length - 1, (a.safe | 0) + (duel.intel && LOSES_TO[res.pm] === duel.intel.tell ? 1 : -2)));
    if (a.hunt) R.Hunt7.after(duel, res);
    if (row(a) && w) {
      a.rage = w === 'r' ? Math.min(R.Karma.TUNE.RAGE, a.rage + 1) : R.Karma.TUNE.HEAT[a.stage];
      if (w === 'p' && a.fury >= R.Karma.TUNE.FEED_AT && duel.over !== 'r' && (x = Math.min(R.Karma.TUNE.FEED, duel.p.maxHp - duel.p.hp)) > 0) { duel.p.hp += x; res.healP += x; ev.push({ t: 'heal', side: 'p', n: x, by: 'fury' }); }
      a.fury = w === 'p' ? Math.min(R.Karma.TUNE.FURY, a.fury + 1) : R.Karma.TUNE.HEAT[a.stage];
    }
    if (trait(a) === 'S' && w) { a.rage = w === 'r' ? Math.min(R.Karma.TUNE.ROW, a.rage + 1) : 0; a.fury = w === 'p' ? Math.min(R.Karma.TUNE.ROW, a.fury + 1) : 0; }
    if (trait(a) === 'G' && w === 'p' && res.pm === 'G' && !duel.over) {
      a.guards--; ev.push({ t: 'laid', n: a.guards });
      if (a.guards <= 0 && a.places) { a.guards = R.Karma.TUNE.LAY; crack(duel, res); }
      else if (a.guards <= 0) { duel.over = 'p'; res.finish = 'trust'; }
    }
    if (five(a) === 'G' && w === 'p' && res.pm === 'G' && !duel.over) { duel.over = 'p'; res.finish = 'trust'; ev.push({ t: 'offer' }); }
    x = five(a); a.ties = w ? 0 : (a.ties | 0) + 1;
    var again = !a.soul && a.stage > 0 && !a.six && !a.play && !a.str ? Math.min(R.Karma.TUNE.TIE_ROW, a.ties - 1) : 0;      // a mixed fight: every tie in a row costs you 1 more than the one before, so the answer that cannot lose is no place to stay
    x = w || duel.over || s ? 0 : x === 'S' ? R.Karma.TUNE.TIE5 + again : x === 'F' && !duel.mimic ? R.Karma.TUNE.TWIN_C + Math.min(2, a.ties - 1) : again;
    if ((x = Math.min(x, duel.p.hp - (a.soul || five(a) ? 0 : 1), Math.max(0, TUNE.HIT_P - res.dmgP))) > 0) {
      duel.p.hp -= x; duel.tally.lostP += x; res.dmgP += x; ev.push({ t: 'dmg', side: 'p', n: x, by: 'clash' });
      if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); }
    }
    if (row(a) && !duel.over && a.ties === 2) {              // a second tie in a row costs both of you the same, and never the last of it
      a.ties = 0; var tie = Math.min(R.Karma.TUNE.TIE_S, duel.p.hp - 1, duel.r.hp - 1);
      if (a.stage !== R.Karma.TUNE.SHARED) ['r', 'p'].forEach(function (y) { var n = tie; if (n > 0) { duel[y].hp -= n; duel.tally[y === 'p' ? 'lostP' : 'lostR'] += n; res[y === 'p' ? 'dmgP' : 'dmgR'] += n; ev.push({ t: 'dmg', side: y, n: n, by: 'tie' }); } });
    }
    if (row(a) && !duel.over) {
      if (w === 'p') a.breath = Math.min(breaths(a), a.breath + 1);
      else if (!w) x = 0;                                      // a clash costs no breath
      else if (a.breath > 0) a.breath--;
      else {
        x = Math.min(R.Karma.TUNE.GASP, duel.p.hp); duel.p.hp -= x; duel.tally.lostP += x; res.dmgP += x; ev.push({ t: 'dmg', side: 'p', n: x, by: 'breath' });
        if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); }
      }
    }
    if (a.soul === 'G' && duel.over === 'r' && a.word && res.pm !== a.word && LOSES_TO[res.rm] === a.word) a.gave = true;       // you lied so that it would live, and died of it
    if (a.soul === 'G' && !duel.over && a.word) {
      x = R.Karma.TUNE;
      if (res.pm === a.word) {
        dp = (res.dmgP > 0 ? x.PAID : x.KEPT) - (a.stage > 1 && a.said === a.word ? 1 : 0);      // from stage 2 on the same word twice in a row is worth 1 less
        a.trust = Math.min(a.need, a.trust + dp); if (res.dmgP > 0) deed(a, 'paid');
        MOVES.forEach(function (m) { a.bel[m] = m === res.pm ? Math.min(x.BELIEF[2], a.bel[m] + x.BELIEF[1]) : Math.max(a.half && a.stage === 3 ? x.FAITH : x.BELIEF[0], a.bel[m] - x.FADE); });
        if (a.stage > 1 && a.said && a.said !== a.word) MOVES.forEach(function (m) { if (m !== a.word && m !== a.said) a.bel[m] = Math.min(x.BELIEF[2], a.bel[m] + x.ROTA); });
        ev.push({ t: 'kept', n: dp, trust: a.trust, same: a.stage > 1 && a.said === a.word });
        if (a.stage === R.Karma.TUNE.LAST_G && !a.frail && a.trust >= a.need - 2) {          // the one turn on which keeping it would kill him
          a.frail = 1; a.back = true; a.trust = Math.min(a.trust, a.need - 1); duel.r.hp = 1; ev.push({ t: 'frail' });
        }
        if (a.trust >= a.need) { duel.over = 'p'; res.finish = 'trust'; }
      } else if (LOSES_TO[res.rm] === a.word && !(res.dmgR > 0)) {          // a lie that only kept him from being hurt
        ev.push({ t: 'spared' }); a.true9 = false; deed(a, 'spared');
        if (a.frail === 1) {                                                      // it has a price all the same: here nobody can pass without one
          a.frail = 2; duel.r.hp = Math.min(duel.r.maxHp, 2); dp = Math.min(x.SPARED, duel.p.hp - 1);
          if (dp > 0) { duel.p.hp -= dp; duel.tally.lostP += dp; res.dmgP += dp; ev.push({ t: 'dmg', side: 'p', n: dp, by: 'word' }); }
        }
      } else {                                                                      // a broken word costs health; the last of it only the second time in a stage
        a.trust = Math.floor(a.trust / 2); a.bel = belief(null, 1); a.true9 = false; deed(a, 'lied'); ev.push({ t: 'broken_word' });
        if (a.tempt > 0) {                                                          // the one lie of this stage that does you good
          i = Math.min(a.tempt, duel.p.maxHp - duel.p.hp); a.tempt = 0; x = 0;
          if (i > 0) { duel.p.hp += i; res.healP += i; ev.push({ t: 'heal', side: 'p', n: i, by: 'tempt' }); }
        } else if (x.BROKEN >= duel.p.hp && !a.mercy) { a.mercy = true; x = duel.p.hp - 1; } else x = Math.min(x.BROKEN, duel.p.hp);
        if (x > 0) {
          duel.p.hp -= x; duel.tally.lostP += x; res.dmgP += x; ev.push({ t: 'dmg', side: 'p', n: x, by: 'word' });
          if (duel.p.hp <= 0) { duel.over = 'r'; ev.push({ t: 'ko', side: 'p' }); }
        }
      }
    }
    if (a.soul === 'G' && a.stage === R.Karma.TUNE.BLEEDS && !duel.over && !ev.some(function (e) { return e.t === 'held_back'; })) {          // it is bleeding: a Guard you promised and kept binds the wound
      if (a.word === 'G' && res.pm === 'G') { x = Math.min(R.Karma.TUNE.BIND, duel.r.maxHp - duel.r.hp); if (x > 0) { duel.r.hp += x; ev.push({ t: 'heal', side: 'r', n: x, by: 'bind' }); } }
      else { x = a.half ? Math.min(R.Karma.TUNE.WOUND, Math.max(1, duel.r.hp - 1)) : 1; duel.r.hp -= x; ev.push({ t: 'dmg', side: 'r', n: x, by: 'wound' }); if (duel.r.hp <= 0) { duel.over = 'p'; ev.push({ t: 'ko', side: 'r' }); } }
    }
    if (a.soul === 'G' && a.stage === R.Karma.TUNE.BLEEDS) duel.p.status.guardBroken = 0;      // the hand that holds the wound is not broken
    if (a.guess && a.word) {                                                        // he learns what your stances are worth
      i = a.half ? R.Karma.TUNE.LEARN2 : R.Karma.TUNE.LEARN; x = bluff(a.word, res.pm); ['T', 'L', 'D'].forEach(function (m) { a.guess[m] = (a.guess[m] + (m === x ? i : 0)) / (1 + i); });
      ev.push({ t: 'shown', k: x, won: w === 'p' }); a.word = null;
    }
    if (a.soul === 'G') { if (a.word) a.said = a.word; a.word = null; if (duel.r.hp <= 0) a.slain = true; }           // killed: the wrong end of a merciful run
    if (a.soul === 'F' && ev.some(function (e) { return e.t === 'feign'; })) res.feigned = true;
    if (a.wt) { for (i = 0; i < WONTS; i++) if (a.wt[i] === res.rm) deed(a, 'w' + i); deed(a, 'wn'); a.wt = null; }
    if (counts(a) && a.cnt && a.cnt.seen.length < 3 && duel.intel && typeof duel.intel.honest === 'boolean') { a.cnt.seen.push(duel.intel.honest); if (res.caught) deed(a, 'caught'); if (res.fooled) deed(a, 'fooled'); }
    if (a.soul === 'F' && a.liar.code && a.liar.now) {                    // what a sign says is written down once you have seen it
      if (res.caught) deed(a, 'caught'); if (res.fooled) deed(a, 'fooled');
      if (!a.half && a.liar.now.length) a.liar.known[a.liar.now[0]] = res.rm;
    } else if (a.soul === 'F' && a.liar.now && duel.intel && typeof duel.intel.honest === 'boolean') {        // what this turn has proved: a sign that came with the truth is none
      if (res.caught) deed(a, 'caught'); if (res.fooled) deed(a, 'fooled');
      if (res.caught && ++a.liar.seen >= R.Karma.TUNE.SEEN) { a.risen = true; ev.push({ t: 'resign' }); }            // he has felt you look: another sign from now on
      a.liar.all.forEach(function (k) { if (duel.intel.honest !== !!a.liar.flip && a.liar.out.indexOf(k) < 0 && a.liar.now.indexOf(k) >= 0) a.liar.out.push(k); });
    }

    if (duel.over !== 'r') {                                      // a dead player has no posture to speak of
      x = res.doubled ? tuned(duel, 'TOLL_X') : 1;
      dp = w === 'r' ? x * T.STRAIN[res.rm] : w === 'p' ? -T.RECOVER : x * T.CLASH_P;
      dr = w === 'p' ? (Math.floor(x * ((res.resisted ? 0 : T.STRAIN[res.pm]) + (res.pm === 'F' && hand(duel, 'F') ? T.HAND_F : 0)) * (top(duel) === 'B' && !res.burned ? T.B_STRAIN : 1))) : w === 'r' ? (a.stolen ? 0 : -T.RECOVER) : covers(duel, res.pm) ? 0 : x * T.CLASH;   // a full hand: he cannot recover
      if (s && !w) { dp = T.PRESS; dr = 0; }
      if (!w && !a.six && !a.soul && a.poise.p < a.max.p) dp = Math.min(dp, a.max.p - 1 - a.poise.p);      // a clash breaks neither of you
      if (res.known || a.play && w === 'p') dr = 0;                          // the recital: he has died of these already
      if (a.six) dr = w === 'r' ? 0 : res.six && res.six.none ? T.NONE : dr + (a.six.chip || 0);
      if (res.paper) dr *= 2;
      if (free) dp = 0;
      if (extra) { dp += extra.p; dr += extra.r; }
      dp = Math.max(-a.poise.p, dp);
      if (a.hunt) dp = 0;                                                    // nobody's balance is counted in a hunt
      dr = a.hunt || a.soul === 'G' || a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED ? 0 : Math.max(-a.poise.r, dr);       // a merciful run brings nobody to his knees, and one life for two ends when one of you has all of it
      if ((!a.places && !a.brink && (a.owed > 0 || gate(duel)) || !w && !a.six) && !duel.over && a.poise.r + dr >= a.max.r) {   // not yet: one below the limit. A clash never ends a stage
        dr = a.max.r - 1 - a.poise.r;
        if (!res.held) ev.push({ t: 'hold_poise', side: 'r', clash: !w && !(a.owed > 0) });
        res.held = true; if (w) caught(duel, ev);
      }
      a.poise.p += dp;
      a.poise.r += dr;
      res.poiseP = dp;
      res.poiseR = dr;
      if (dp) ev.push({ t: 'poise', side: 'p', n: dp });
      if (dr) ev.push({ t: 'poise', side: 'r', n: dr });
      if (a.six && !duel.over && a.poise.r >= a.max.r) sixBreak(duel, res);
      if (!duel.over && a.poise.r >= a.max.r) {                   // his breaks first: ties favour the player
        a.poise.r = a.max.r;
        ev.push({ t: 'poise_break', side: 'r' });
        if (a.places) { ev.pop(); crack(duel, res); }
        else if (feign(duel, ev)) res.feigned = true;
        else if (a.soul === 'S' && a.stage === 5) {               // the last stage does not end like that: it is a heavy blow
          x = Math.min(R.Karma.TUNE.BREAK_5, duel.r.hp); a.poise.r = 0; duel.r.hp -= x; duel.tally.lostR += x; res.dmgR += x; res.cracked = x; ev.push({ t: 'dmg', side: 'r', n: x, by: 'crack' });
          if (duel.r.hp <= 0) { duel.over = 'p'; ev.push({ t: 'ko', side: 'r' }); }
        } else { duel.over = 'p'; res.finish = 'poise'; }
      }
      if (!duel.over && a.poise.p >= a.max.p) stagger(duel, res);
    }

    if (a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED && !duel.over) {          // one life for two: whatever this turn took from one goes to the other
      ['p', 'r'].forEach(function (y) { var n = Math.min(y === 'p' ? res.dmgR : res.dmgP, duel[y].maxHp - duel[y].hp); if (n > 0) { duel[y].hp += n; if (y === 'p') res.healP += n; else res.healR += n; ev.push({ t: 'heal', side: y, n: n, by: 'life' }); } });
    }
    if (a.soul === 'S' && a.stage === R.Karma.TUNE.SHARED) a.held = { p: duel.p.hp, r: duel.r.hp };
    if (a.six) sixAfter(duel, res);
    if (res.wary && !duel.over) {                                 // he had noticed: whatever he did, it was the last time
      ev.push({ t: 'habit_drop', id: a.habit.ids[a.habit.i] });
      a.habit.i = (a.habit.i + 1) % a.habit.ids.length; a.habit.seen = a.habit.hit = 0;
    } else if (res.habit) {                                       // the habit showed; after HABIT defeats through it he drops it
      if (!a.habit.seen) { a.habit.seen = 1; ev.push({ t: 'habit', id: res.habit }); }
      else if (w === 'p' && !res.known && ++a.habit.hit >= T.HABIT) {
        ev.push({ t: 'habit_drop', id: res.habit });
        a.habit.i = (a.habit.i + 1) % a.habit.ids.length; a.habit.seen = a.habit.hit = 0;
      } else if (w === 'p' && !res.known && a.habit.hit === T.HABIT - 1) ev.push({ t: 'habit_saw', id: res.habit });
    }

    R.Lesson7.after(duel, res);
    a.sign = false;
    leftAfter(duel, res);
    if (a.all && a.all.due.length && !duel.over) { x = a.all.due.shift(); a.all.on.push(comes(duel, x)); a.owed = a.all.due.length; ev.push({ t: 'come', id: x, due: a.owed }); }
    if (w === 'p' && a.wheel && !a.play && res.unlearned && !res.known) {                  // a new blow works once: it is engraved over the top blade
      a.wheel.spokes[a.wheel.i] = res.pm;
      ev.push({ t: 'learn', i: a.wheel.i, move: res.pm });
    }
    if (w === 'p' && a.wheel && !a.play && !res.known) {                                   // every exchange he loses turns the wheel, by the blow that landed
      a.wheel.i = turned(a.wheel, res.pm);
      ev.push({ t: 'turn', i: a.wheel.i, top: a.wheel.spokes[a.wheel.i] });
    }

    if (s) {
      if (duel.over) a.str = null;
      else if (s.i >= 2) {
        ev.push({ t: 'string_end' });
        if (s.open > 0 && !(duel.r.status.guardBroken >= s.open)) {   // the guard broken during the string opens now
          duel.r.status.guardBroken = s.open;
          res.brokenR += s.open;
          ev.push({ t: 'status', side: 'r', id: 'guardBroken', n: s.open, op: 'add' });
        }
        endString(a);
      }
      else s.i++;
    } else if (a.rest > 0) a.rest--;

    if (a.play) {                                                 // the next of the six; after the last one the fight begins
      x = a.play.seq[a.play.i];                                   // only a cut is a wrong answer; where you turned your back there was nothing to remember
      res.play = { n: x.n, right: w !== 'r' || x.blow === 'B' };
      if (res.play.right) a.play.right++;
      answered(duel, res, x);
      if (++a.play.i >= a.play.seq.length) {
        ev.push({ t: 'played', n: a.play.right, all: a.play.right === a.play.seq.length });
        if (!duel.over && a.play.right === a.play.seq.length) {
          x = Math.min(R.Karma.TUNE.PERFECT, a.max.r - 1 - a.poise.r);
          if (x > 0) { a.poise.r += x; res.poiseR = (res.poiseR || 0) + x; ev.push({ t: 'poise', side: 'r', n: x }); }
        }
        a.since = a.play.seq.length; a.play = null;
        if (a.bet) a.bet.on = res.pm;
        if (ruleOf(a) === 7) a.late = res.pm;
        return;
      }
    }

    R.Weigh7.after(duel, res);
    if (a.act === 3 && !bare(a)) {
      if (w === 'p') a.last = res.pm;
      if (a.stolen && (w === 'p' || (!w && T.WRENCH))) {                                // a win, or steel on steel, tears it out of his hand
        st = a.stolen;
        a.stolen = null;
        a.grab = tuned(duel, 'GRAB');
        ev.push({ t: 'return', move: st });
        a.burn = st;
        ev.push({ t: 'burn', move: st });
      }
    }
    if (holds(a, 5) && !duel.over) {                              // a clash holds the bell
      a.rang = w || a.toll ? 0 : (a.rang | 0) + 1; x = !w && a.rang < 2;
      if (!x) { a.toll = a.toll > 0 ? a.toll - 1 : T.TOLL; a.rang = 0; }      // but not a second time under it
      ev.push({ t: 'toll', n: a.toll, held: x });
    }
    if (a.bet && !a.play) {
      if (w === 'p') a.bet.stake = tuned(duel, 'STAKE');
      else if (res.pm === a.bet.on) a.bet.stake = Math.min(T.BET_MAX, a.bet.stake + 1);
      a.bet.on = res.pm;
    }
    if (holds(a, 7)) a.late = res.pm;
  }
  function endString(a) {
    a.str = null;
    a.rest = a.act === 4 ? TUNE.REST_4 : TUNE.REST;
    if (!holds(a, 2)) { a.law = null; a.first = null; a.rest = HOLD; }   // the one string of a furious act I
  }
  function stagger(duel, res) {
    var a = duel.altar, p = duel.p, ev = res.events, n = Math.max(0, Math.min(TUNE.STAGGER, TUNE.HIT_P - res.dmgP, p.hp - 1));
    a.poise.p = 0;
    res.stagger = true;
    ev.push({ t: 'poise_break', side: 'p' });
    if (!n) return;
    p.hp -= n;
    duel.tally.lostP += n;
    res.dmgP += n;
    ev.push({ t: 'dmg', side: 'p', n: n, by: 'stagger' });
  }

  // ---------------------------------------------------------------- cards that wait for their moment

  // PUBLIC information. Is this the first good moment to show a card whose `when` (R.Run.cfg().later) is this? Ask after
  // beginTurn (res null: what the player should know before the pick) and after resolve (res: what just happened).
  function happened(when, duel, res) {
    var a = duel && duel.altar, k, e;
    if (!a) return false;
    if (when === 'played') return !res && !a.play;
    if (a.play) return false;
    if (when === 'turn_2') return !res && duel.turn >= 2 && !a.str;
    if (when === 'bleed_blade') return !res && top(duel) === 'B';
    if (when === 'strain') return !res && a.poise.p * 2 >= a.max.p;
    if (when === 'edge_top') return res ? res.edge > 0 : !a.str && edgeOf(a.wheel || { spokes: ['B'], i: 0 }) > 0;
    for (k = 0; res && k < res.events.length; k++) {
      e = res.events[k];
      if (when === 'scars' ? e.t === 'status' && e.side === 'r' && e.id === 'fortify' && e.op === 'consume' : when === 'held' ? e.t === 'toll' && e.held : when === 'late' ? e.t === 'late' && e.result !== 'C' : when === 'strain_r' ? e.t === 'poise' && e.side === 'r' && e.n > 0 : e.t === when) return true;
    }
    return false;
  }

  // PUBLIC. What exactly this exchange does if you play m and he plays r: { p, r: health lost by each, over, poise, held }. tell: the
  // stance on the screen, or null; if he plays r, that stance was true or a lie, and nothing else of the seal can change what you lose.
  function forecast(duel, tell, m, r) {
    var c = R.Combat.clone(duel), q = c.altar && c.altar.play && c.altar.play.seq[c.altar.play.i], out = { p: 0, r: 0, bled: 0 }, e, i, lost;
    c.intel = { called: null, honest: !tell || tell === r, tell: tell || null, pred: null, coin: false };
    c.pendingEvents = [];
    if (q && q.blow !== 'B') q.blow = r;                             // the ending he plays back is the move he would play: which one it is, is not told
    e = R.Combat.resolve(c, m, r);
    if (q = R.Weigh7.odds(c)) { q = q.id === 12 ? q.yes : q.no; out.p += q.p; out.r += q.r; out.more = R.Weigh7.of(c).id; }      // you will be asked: the one that cuts, or simply lets it be
    for (i = 0; i < e.events.length; i++) if (e.events[i].t === 'dmg') out[e.events[i].side] += e.events[i].n;
    out.over = c.over; out.finish = e.finish || null; out.poise = e.finish === 'poise'; out.shaken = e.shaken; out.held = e.held; out.paper = !!e.paper; out.gated = !!e.gated; out.feign = e.events.some(function (q) { return q.t === 'feign'; });
    if (!c.over) { lost = c.tally.lostP; R.Combat.beginTurn(c); out.bled = c.tally.lostP - lost; }      // an open wound takes its share before the next choice
    out.dead = c.over === 'r'; out.crack = !!e.cracked;
    return out;
  }

  // ---------------------------------------------------------------- finishers

  // The finisher used on an act the last time is closed for it this time ("not twice"). Act IV closes nothing.
  // act: the position 1..4 of the act that just ended (duel.phase, NOT the movement id), or the duel itself.
  var SHUTS = 3;                                  // the first three stages close the blow that ended them in the last fight; the button and R.Run's nextPhase both go by it
  function finishers(meta, act) {
    if (act && typeof act === 'object') act = act.phase;
    var f = meta && meta.altar && meta.altar.fin, shut = act >= 1 && act <= SHUTS && f ? f[act] : null;
    return { S: shut !== 'S', G: shut !== 'G', F: shut !== 'F' };
  }
  // A choice made legal: a closed or missing one is G, else S.
  function choose(m, shut) { return isMove(m) && m !== shut ? m : shut !== 'G' ? 'G' : 'S'; }
  // What the finisher G gives a fighter: { heal, block }. What it cannot heal, it blocks: 1 of the next hit for every BLOCK.
  function breathe(p, n) {
    var h = Math.max(0, Math.min(n, p.maxHp - p.hp));
    return { heal: h, block: Math.min(3, Math.ceil((n - h) / TUNE.BLOCK)) };
  }
  // Stores the finisher of the act that just ended. Returns the one that counts.
  function finish(duel, m) {
    var a = duel && duel.altar;
    if (!a) return null;
    a.fin = choose(m, a.shut);
    return a.fin;
  }

  R.Altar = {
    SHUTS: SHUTS,
    HABITS: HABITS, habits: habits, habit: habit, habitMove: habitMove, wary: wary, hand: hand, handOf: handOf, covers: covers, clashes: clashes, owes: owes, stands: stands, signTie: signTie, forecast: forecast,
    play: play, all: all, blades: blades, answers: answers, lefts: lefts, used: used, opens: opens, trait: trait, five: five, soul: soul, again: again, cap: cap, pull: pull, sure: sure, bluff: bluff, proved: proved, toy: toy, breaths: breaths, honest: honest, give: give, bare: bare, feign: feign, tuned: tuned, LAWS: LAWS, TUNE: TUNE, SHOWN: SHOWN, six: six, sixHit: sixHit, lentOf: lentOf, holds: holds, happened: happened,
    lawIndex: lawIndex, make: make, sane: sane, wheel: wheel, wheelOf: wheelOf, scarOf: scarOf, edgeMax: edgeMax, tolls: tolls, betOn: betOn, bonus: bonus, bolts: bolts, lean: lean, resists: resists, lateBlow: lateBlow, rubbed: rubbed, onTurn: onTurn, denied: denied, stringDue: stringDue, seal: seal, known: known, mind: mind,
    left: left, leftOf: leftOf, rings: rings, gate: gate, gated: gated, caught: caught, lands: lands, soon: soon, heavy: heavy, after: after, finishers: finishers, choose: choose, finish: finish, breathe: breathe
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
