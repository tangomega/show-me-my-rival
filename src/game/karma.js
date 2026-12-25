// SHOW ME MY RIVAL — karma (R.Karma): what the endings of fights 1 to 6 say about the player, and what each of them
// makes of the Rival. Design: KARMA.md. Every ending has a character: a Strike is ruthless (S), a Guard merciful (G), a
// Feint deceitful (F). Older saves also hold B: it bled out, or you turned your back. What comes of it:
//   the next fight    it comes back changed by the last ending (R.Forge.arm, R.Boons.byId.grudge_*). One you spared can yield.
//   the fire          the cards are of that character (TAGS)
//   the seventh fight each of the six sets a piece of its own (PIECE), so another choice in any one of them is another fight
//   the pure routes   six of a kind: a rule for the whole seventh fight that exists nowhere else (R.Altar, altar.soul)
//   the recital       without a pure route its last stage begins with all six endings, played back in order
// An ending is met when the fight was won by its room's own way, or when it yielded.
// Pure: plain JSON in, plain JSON out, no dice, no DOM, no Date.
(function (R) {
  'use strict';

  var KINDS = ['S', 'G', 'F', 'B'], CHARS = ['S', 'G', 'F'], FIGHTS = 6;
  var STAGE = { S: 5, G: 6, F: 7, B: 2 };          // the movement of the seventh fight (R.Run.MOVEMENTS) each character calls
  var PLACES = {
    S: [[5, 6, 2, 7, 3, 12, 11], [6, 12, 3, 7, 2, 5, 11], [12, 3, 6, 7, 11, 5, 2], [3, 6, 7, 11, 12, 2, 5]],
    G: [[6, 12, 2, 3, 5, 7, 11], [5, 11, 6, 7, 12, 3, 2], [2, 6, 3, 12, 5, 11, 7], [11, 7, 2, 6, 5, 12, 3]],
    F: [[7, 6, 2, 5, 12, 11, 3], [7, 3, 6, 12, 2, 11, 5], [11, 5, 6, 3, 12, 2, 7], [12, 2, 7, 6, 5, 3, 11]],
    B: [[2, 5, 11, 12, 7, 3, 6], [2, 3, 6, 12, 7, 5, 11], [7, 5, 6, 11, 12, 3, 2], [5, 6, 2, 7, 3, 11, 12]]
  };        // which of the seven places each character calls, by which of MIDDLES calls (0 to 3): the first that is not taken. Found by a search: no two of
  // ruthless, merciful and deceitful ever call the same place at the same point, so the 81 ways to end fights 2 to 5 are 81 different fights, and every place comes about as often
  function placeOf(k, used) { return PLACES[k][used.length].filter(function (x) { return used.indexOf(x) < 0; })[0]; }
  var PURE = { S: [1, 5, 2, 3, 4], G: [1, 6, 2, 3, 4], F: [1, 7, 3, 2, 4] };      // the places of the three pure routes
  // The fights whose endings call the stages between the first and the last, in the order in which they choose. Fight 4 has the last word, on the four
  // places that are left.
  var MIDDLES = [2, 3, 5, 4];
  var SIX = 8;
  // The piece of the seventh fight that the ending of fight n sets: how he opens, the fifth stage, the fourth, what you
  // carry (and the third stage), the second, the rule his last stage brings back. The latest ending comes first, so that you meet what it changed.
  var PIECE = [null, 'open', 'stage5', 'stage4', 'carry', 'stage2', 'last'];
  // Which fight is behind stage k of a mixed run. OLD: a fight of five stages, from a save of before fight 4 called one.
  var OF = { 1: 1, 2: 5, 3: 4, 4: 3, 5: 2, 6: 6 }, OLD = { 1: 1, 2: 5, 3: 3, 4: 2, 5: 6 };
  function fightOf(k, len) { return k === len ? 6 : (len < 6 ? OLD : OF)[k]; }
  var TAGS = { S: ['EXE', 'BLD'], G: ['RIP', 'TEN'], F: ['TRK', 'CHA', 'INF'] };    // the cards of a character (R.Boons tags)
  var TUNE = {
    OPEN5: 3, FURY5: 2, TIE5: 1, TWIN: 0.6, TWIN_C: 1, TWIN_X: 0.3,               // the ending of fight 5, in every stage of a mixed seventh fight from half his health on: G, what a Guard costs more that loses; S, what every hit gains and what a clash costs; F, how often the safe answer only ties, what a clash costs (1 more each time in a row, up to 2), how much of his reading of you is left
    GIFT: 2,                                       // max HP for a challenge met
    LIES: 0.22,                                    // F: how much more it lies in the next fight
    LIES7: 0.10,                                   // the same for the whole seventh fight (fight 3 ended with F)
    HOLDS: 3,                                      // G: how many of your first hits in the next fight do 1 less
    YIELD: 3,                                      // G: Guards won in the next fight until it yields
    REST7: 2,                                      // health you carry into each stage of the seventh fight (fight 4 ended with G)
    // The ruthless route: every hit in a row deals 1 more. RAGE: the most it adds to his, FURY to yours, HEAT: the least, by stage. FEED: the health a hit
    // gives you back once your row has come to FEED_AT: nobody rests here, so it is the only way to any. FELL: the same for each time he falls.
    RAGE: 2, FURY: 3, HEAT: [0, 0, 0, 0, 0, 0], FEED: 0, FEED_AT: 1, FELL: 0, HARD_S: [0, 1, 2, 2, 0, 2],
    SHARED: 4,                                     // the stage in which there is one life for two: what one of you loses the other gets
    // The merciful route: you give your word before he moves. TRUST: what it takes in stage 1 to 4 until he puts the sword down.
    // KEPT, PAID: what a kept word is worth, and one that cost you health. BELIEF: how sure he is of a word at first, what keeping it
    // adds for that move, the most, and what each stage adds to the first; FADE: what the other two lose. OFFER: how often he lets a
    // blow come that he does not counter. HARD: what his hits gain. BROKEN: the health a broken word costs. SPARED: what the one lie costs that saves him in the last stage (altar.frail). BETRAYED: the health that every stage after its death has more. PROMISED: the most a blow you gave your word on takes from him. TRUE: how often the stance he then shows is true.
    TRUST: [0, 9, 11, 11, 10, 10], KEPT: 1, PAID: 2, BELIEF: [0.3, 0.3, 0.95, 0.05], FADE: 0.1, OFFER: [0, 0.2, 0.3, 0.4, 0.5, 0.5], HARD: [0, 1, 1, 1, 1, 2], BROKEN: 2, SPARED: 2, BETRAYED: 8, PROMISED: 2, TRUE: [0, 0.5, 1, 1, 1, 1], HP_G: [0, 9, 9, 9, 8, 6],
    // BLEEDS: the stage in which it is bleeding to death, one health a turn. BIND: what a kept Guard gives back. LAST_G: the stage in which one kept word would kill it.
    BLEEDS: 4, BIND: 2, LAST_G: 5,
    // The deceitful route: SIGNS he shows in stage 1 to 4, one of which never comes with the truth; CAUGHT: what a win over a lie gains, SPITE his over a believed one, HARD_F what every hit of his gains.
    // HONEST: how often his stance is true. CLASH_F: what a clash costs you. SHOWS: how many of his lies it comes with. DECOY: the same for the other signs, which stay away from as many truths. SEEN: lies caught until he changes the sign.
    SIGNS: [0, 3, 4, 4, 5, 3], CAUGHT: 1, SPITE: 2, HARD_F: [0, 2, 2, 2, 2, 2], HONEST: [0, 0.4, 0.35, 0.3, 0.3, 0.3], CLASH_F: [0, 2, 2, 2, 2, 2], DECOY: 0.65, SHOWS: [0, 0.9, 0.85, 0.8, 0.8, 0.75], SEEN: 3,
    // BLUFF: the stage in which you show the stance and he has to guess: GUESS, what he expects at first (the truth, the lie, the lie behind the lie), LEARN: how much more he expects what you have just done.
    // BOUGHT: what your hit gains when he fell for it.
    BLUFF: 4, GUESS: { T: 0.5, L: 0.3, D: 0.2 }, LEARN: 0.6, BOUGHT: 2,
    // Nobody rests: every exchange you do not win costs a breath, a win brings one back. BREATH: how many you have, by stage. GASP: the health each
    // further one costs once they are gone. FAST: from which row of his hits on he is too fast to read, by stage (0: never).
    BREATH: [0, 3, 3, 2, 2, 2], GASP: 2, FAST: [0, 0, 0, 0, 0, 0],
    AGAIN: [0, 0.65, 0.65, 0.6, 0.55, 0.55], HONEST_S: 0.4, OPEN_S: 0.55,                    // the blow that has just hit you: how often he plays it again, and how often his stance says so
    // Every stage of a pure route turns once, at half of his health (S, F) or of the trust (G); in the stage of one life when either has a third of it.
    // S: 1 HUNT, how often he then plays what beats your last move; 2 every hit may hang (red7); 3 WONT, how often he follows the habit he then has (R.Altar.WONTS); 4 every hit deals 1 more each turn, up to PULL, and there no hit is capped (R.Altar.cap); 5 he shows no stance any more. The last stage brings one of the four back every PART turns (HUNT, the row, WONT, PULL_5 and 1 more a turn).
    // G: 1 his stance is always true; 2 TEMPT, the health one lie a stage gives you from here on, once you have half of yours or less; 3 FAITH, how sure he is of any word at least; 4 WOUND, what the bleeding takes; 5 SOFT, what his hits lose.
    // F: 1 STAKES, what a lie caught or believed gains; 2 his stance is true after a turn you lost and a lie after one you won (until then it is your last move); 3 the sign that stays only comes with the truth; 4 LEARN2 for LEARN; 5 a sign says what he does not play. Before that stage 3 has one true stance in every three, and in stage 5 a sign belongs to each blow: CODE, how often he shows it.
    // ROTA: how much surer he gets, from stage 2 on, of the one word you have not said in your last two: whoever only goes round is heard. HEAL_G: what a merciful stage gives back at its end. TIE_S: what a second tie in a row costs both on the ruthless route. BREAK_5: what a full posture bar takes from him in the last ruthless stage, instead of ending it. OPEN_S, OPEN_F: how often he answers his own broken guard with a Strike on the ruthless and the deceitful one, instead of a Feint.
    // TURN: the share of his health at which a stage of S and F turns (TURN_3: the third ruthless one, so that there is time to find the habit).
    TURN: 0.6, TURN_3: 0.45, HUNT: 0.65, WONT: 0.75, PART: 2, PULL_5: 2, BREAK_5: 8, PULL: 99, TEMPT: 8, ROTA: 0.35, HEAL_G: 4, TIE_S: 2, OPEN_F: 0.55, FAITH: 0.5, WOUND: 2, SOFT: 2, STAKES: 1, LEARN2: 1.5, CODE: 0.8,
    WIND: { S: 4, G: 0, F: 3 },                    // the health the turn of a stage gives you
    LOW7: { S: 0, G: 10, F: 10 }, LIFE: 0.45,           // the least health a stage of a route begins with, and in the stage of one life the share of it that is his
    STAIN: 2,                                      // the trust more that the last merciful stage takes after a ruthless route, until a merciful one is finished
    FEIGN: 4,                                 // the deceitful route: the health he gets up with after his first death in a stage
    SOUL_HP: { S: 15, G: 0, F: 14 }, HP_5: { S: 30, G: 0, F: 0 },              // what a route adds to his health in every stage, and in the last
    REST_P: 24,                                    // who arrives at a pure route with less health than this starts it with that
    EXPLOIT: { S: 0.75, G: 1, F: 0.6 },             // how much of his reading of you is left on a pure route: the route is his weapon, not your habits
    // What most of the six were (trait) is in the last stage of a mixed run, instead of the open mind. ROW: the most a row of hits adds. LAY: the Guards
    // that make him put the sword down. LIES_T: how much more he lies; BELIEVED: what his hit gains when you believed it, SEEN_T yours when you did not.
    ROW: 2, LAY: 3, LIES_T: 0.12, BELIEVED: 1, SEEN_T: 1,
    // A run with six endings that are not all of a kind: his health times MIX_HP, his posture and MIX_R, and what every hit of his gains, by stage. MIX_REST: the health you get back before stages 2 to 6. MIX_AT: the same for single places: the Late Mirror is slow, on the Page every hit is a deep one. SOUL_R: what a route adds to his posture.
    MIX_HP: [0, 1.1, 1.2, 1.1, 1.2, 1.25, 1.3], MIX_R: [0, 0, 1, 1, 2, 2, 3], MIX_HIT: [0, 0, 1, 0, 0, 1, 0], MIX_REST: [0, 0, 2, 2, 2, 2, 2], MIX_AT: { 7: 0.85, 11: 1.3, 12: 1.4 }, SOUL_R: { S: 0, G: 0, F: 6 },
    FORGOT: 4, FORGOT_T: 6,                             // the recital: what his hit gains on a wrong answer, and on one that was turned round
    RIGHT: 1, HP: 4, PERFECT: 2,                   // the recital: damage of a right answer, health it adds, strain when all are right
    TIE_ROW: 2,                                    // a mixed fight: the most a tie in a row costs you on top (1 for the second, 2 from the third)
    TOLL_X: 3, STAKE: 2, LATE: 2, HEAVY: 2, GRAB: 1       // a fiercer stage, by the number of R.Altar.TUNE it replaces
  };

  function isKind(k) { return KINDS.indexOf(k) >= 0; }
  function isChar(k) { return CHARS.indexOf(k) >= 0; }

  // The challenge of a room is its own way of being won (R.Trials.byId[id].ways[0]). One that yielded is worth as much.
  function met(room, way) { var t = R.Trials && R.Trials.byId[room]; return way === 'yield' || !!t && !!way && t.ways[0] === way; }
  function metNow(run) { var t = run && run.duel && run.duel.trial; return !!t && met(t.id, t.way); }

  function scarOf(scars, n) { for (var i = 0; Array.isArray(scars) && i < scars.length; i++) if (scars[i] && scars[i].n === n && isKind(scars[i].blow)) return scars[i]; return null; }
  function entry(c) { return { n: c.n, blow: c.blow, room: c.room || null, met: met(c.room, c.way), betrayed: c.way === 'yield' && c.blow !== 'G' }; }

  var SIGNKINDS = ['breath', 'eye', 'drip', 'feather', 'dust'];       // R.SceneForge draws them; in fights 1 to 6 one of them is his (R.Forge.slip)

  // The place that the ending of fight n (MIDDLES) calls: the movement id, or null while that fight has not been won. The earlier fight chooses first.
  function called(scars, n) {
    var used = [], i, c, id = null;
    for (i = 0; i <= MIDDLES.indexOf(n); i++) {
      c = scarOf(scars, MIDDLES[i]); id = null;
      if (c) { id = placeOf(c.blow, used); used.push(id); }
    }
    return id;
  }
  // What stage k (2 to 5) of a mixed run is, as far as the endings say. len: how many stages it has (6).
  function stage(scars, k, len) { if (pure(scars) && len < 6) return PURE[pure(scars)][k - 1]; return called(scars, fightOf(k, len)); }
  // The movements of the seventh fight. A ruthless first ending opens it with the six you killed (8), any other with the altar (1). A pure route opens in its own way.
  // It has five stages, any other six: one of the five places is left out.
  function form(scars) { var l = [5, 4, 3, 2].map(function (n) { return called(scars, n); }); return l.indexOf(null) >= 0 ? null : pure(scars) ? PURE[pure(scars)].slice() : [blow(scars, 1) === 'S' ? SIX : 1].concat(l, 4); }
  // The rule the last stage brings back (a movement id), or null.
  function last(scars) { var c = scarOf(scars, 6); return c && isChar(c.blow) ? STAGE[c.blow] : null; }
  // The character of fight n's ending, or null.
  function blow(scars, n) { var c = scarOf(scars, n); return c && isChar(c.blow) ? c.blow : null; }
  // The ending behind stage k: { n, blow, room, met, betrayed, twice }, or null.
  function cause(scars, k, len) {
    var c = scarOf(scars, fightOf(k, len)), o;
    if (!c) return null;
    o = entry(c); o.twice = k > 1 && MIDDLES.indexOf(c.n) > 0 && MIDDLES.slice(0, MIDDLES.indexOf(c.n)).some(function (n) { var x = scarOf(scars, n); return !!x && x.blow === c.blow; });
    return o;
  }
  // The six endings in order, or null for a run that does not have them all.
  function recital(scars) {
    var out = [], n, c;
    for (n = 1; n <= FIGHTS; n++) { c = scarOf(scars, n); if (!c) return null; out.push(entry(c)); }
    return out;
  }

  // What the last stage of a mixed run replays, by the ending of fight 5. S: all six in order, and every one you miss makes the next cut
  // deeper. G: only the last three, it lets you off the rest. F: all six, from the last to the first. A turned back: in order.
  // seed: a player who has been here before. Then one ending of every three comes turned round, never the first of all: instead of it he plays what beats your
  // answer to it, and the screen says that he does. blow is what he plays, was the ending. A back that was turned has nothing to turn.
  function replay(scars, seed, once) {
    var l = recital(scars), k = blow(scars, 5), can, n, rng, c;
    if (!l) return null;
    l = k === 'G' ? l.slice(3) : k === 'F' ? l.reverse() : l;
    if (seed === undefined || seed === null) return l;
    can = l.filter(function (x, i) { return i > 0 && isChar(x.blow); });
    c = can.filter(function (x) { var i = l.indexOf(x); return x.blow !== R.LOSES_TO[l[i - 1].blow] && !(l[i + 1] && x.blow === R.LOSES_TO[l[i + 1].blow]); }); if (c.length) can = c;      // not where turning it round makes its answer the same as the one before or after it: that one is given without a thought
    rng = R.RNG.create(((seed | 0) ^ 0x2c1b3a59) >>> 0);
    for (n = once ? 1 : Math.floor(l.length / 3); n > 0 && can.length; n--) { c = can.splice(rng.int(can.length), 1)[0]; c.was = c.blow; c.blow = R.LOSES_TO[R.LOSES_TO[c.blow]]; c.turned = true; }
    return l;
  }

  // ---------------------------------------------------------------- routes
  // The character every ending so far shares, and how many there are: { k, n }. k null: mixed, or none yet.
  function lean(scars) {
    var k = null, n = 0, i, b;
    for (i = 0; Array.isArray(scars) && i < scars.length; i++) {
      b = scars[i] && scars[i].blow;
      if (!isChar(b) || k && b !== k) return { k: null, n: scars.length };
      k = b; n++;
    }
    return { k: k, n: n };
  }
  // The pure route of a run with six endings: 'S' | 'G' | 'F' | null.
  function pure(scars) { var l = lean(scars); return recital(scars) && l.n === FIGHTS ? l.k : null; }
  // Five of a kind: the one ending that broke the route, { n, blow, of }, or null.
  function odd(scars) {
    var l = recital(scars), i, c = {}, k;
    if (!l) return null;
    for (i = 0; i < l.length; i++) (c[l[i].blow] = c[l[i].blow] || []).push(l[i]);
    for (k in c) if (c[k].length === FIGHTS - 1) for (i = 0; i < l.length; i++) if (l[i].blow !== k) return { n: l[i].n, blow: l[i].blow, of: k };
    return null;
  }
  // How far the world has gone along with a route, 0 to 3: from the third ending of a kind on (what the fires and he show of it).
  function depth(scars) { var l = lean(scars); return l.k && l.n >= 3 ? Math.min(3, l.n - 2) : 0; }

  // Where a run with six endings lies between the three routes: { S, G, F }, six in all, or null. Its key in meta.forge.map.
  function spot(scars) { var l = recital(scars), o = { S: 0, G: 0, F: 0 }, i; for (i = 0; l && i < l.length; i++) { if (!isChar(l[i].blow)) return null; o[l[i].blow]++; } return l ? o : null; }
  function spotKey(o) { return 'S' + o.S + 'G' + o.G + 'F' + o.F; }
  function spotOf(key) { var m = /^S([0-6])G([0-6])F([0-6])$/.exec(key), o = m ? { S: +m[1], G: +m[2], F: +m[3] } : null; return o && o.S + o.G + o.F === FIGHTS ? o : null; }
  // What most of a mixed run's six endings were: 'S' | 'G' | 'F', or null when no character leads (or it leads alone: pure).
  // What the endings so far have made of whoever holds the sword: the character with the most of them, the later one if two have as many. n: how many, 0 before the first.
  function mood(scars) {
    var n = { S: 0, G: 0, F: 0 }, best = null, i, b;
    for (i = 0; Array.isArray(scars) && i < scars.length; i++) { b = scars[i] && scars[i].blow; if (isKind(b) && n[b] !== undefined) n[b]++; }
    for (i = (scars && scars.length || 0) - 1; i >= 0; i--) { b = scars[i] && scars[i].blow; if (n[b] > (best ? n[best] : 0)) best = b; }
    return { lean: best, n: best ? n[best] : 0 };
  }
  function trait(scars) {
    var o = spot(scars), t, l;
    if (!o) return null;
    t = Math.max(o.S, o.G, o.F); l = CHARS.filter(function (k) { return o[k] === t; });
    return t < FIGHTS && l.length === 1 ? l[0] : null;
  }
  var SPOTS = (FIGHTS + 1) * (FIGHTS + 2) / 2;

  // The cards (R.Text.rules) that each stage of a pure route opens with.
  var CARDS = { S: [null, ['soul_S', 'soul_S2'], ['soul_S6'], ['soul_S4'], ['soul_S7'], ['soul_S5']], G: [null, ['soul_G', 'soul_G2', 'soul_G3'], ['soul_G7', 'soul_G4'], [], ['soul_G8'], ['soul_G5']], F: [null, ['soul_F', 'soul_F2', 'soul_F3'], ['soul_F9'], ['soul_F7'], ['soul_F5', 'soul_F6'], ['soul_F8']] };

  R.Karma = {
    CARDS: CARDS, KINDS: KINDS, CHARS: CHARS, STAGE: STAGE, PLACES: PLACES, placeOf: placeOf, called: called, MIDDLES: MIDDLES, PIECE: PIECE, TAGS: TAGS, SIGNKINDS: SIGNKINDS, TUNE: TUNE, met: met, metNow: metNow, stage: stage, form: form, last: last, blow: blow,
    cause: cause, replay: replay, recital: recital, lean: lean, pure: pure, odd: odd, depth: depth, spot: spot, spotKey: spotKey, spotOf: spotOf, trait: trait, mood: mood, SPOTS: SPOTS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
