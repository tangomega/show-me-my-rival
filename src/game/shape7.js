// SHOW ME MY RIVAL - the shapes: the held moment of the Thief (SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// In the seventh fight's third place, when you have torn your move out of his hand, the light goes out. When it is back he is not there: there are three holes
// in the paper of the house, all of them cut in his shape, in the window, in the door and on the stairs. He is in one. Then the light goes out again, and it is
// your shape, and he has the blade. It is not a question of what beats what, and not of how much. The question is where.
//   Every place has a number (WORTH): the window least, the stairs most. That is what is at stake there, whichever way it goes.
//   Whoever looks has two cuts. A cut into the right shape does its number to whoever stood there. A cut into paper, and that place is gone.
//   Between the two whoever hides may go over into the other shape that is left. That is a step, and it can be heard.
//   Whoever has not been found after the second cut comes out, and does the number of his place to the other one.
// The three buttons are the three places, as they lie on the screen: S the window, G the door, F the stairs. He learns nothing from it about how you fight.
//
// State: duel.altar.shape = { half: 0 he hides, 1 you do, n: cuts so far in this half, gone: the place that is no more or '', at: where the one who hides stood
// at the first cut or '', path } while it is open; duel.altar.shapes: how many this movement has had. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'];
  var T = {
    CUTS: 2,
    WORTH: { S: 2, G: 3, F: 5 }, // what each place is worth to whoever is right about it
    END: 8,                      // what it is worth to him to end it here, over the health
    TRUE: [0.5, 0.7],            // how often what he shows is true, before what he knows of the player: one of three, then one of two
    LATE: 3                      // not before this turn: the place shows its own rule first
  };

  function of(duel) { return (duel && duel.altar && duel.altar.shape) || null; }
  function can(duel, res) {
    var a = duel && duel.altar;
    return !(!a || a.soul || a.act !== 3 || a.shape || a.shapes || duel.over || duel.turn < T.LATE || R.Altar.soon(duel) || !res || res.stagger || res.beat !== null && res.beat !== undefined || !res.events || !res.events.some(function (e) { return e.t === 'return'; }));
  }
  function open(duel) { var a = duel.altar; a.shape = { half: 0, n: 0, gone: '', at: '', path: '' }; a.shapes = (a.shapes | 0) + 1; return a.shape; }
  function hider(k) { return k.half ? 'p' : 'r'; }
  function left(k) { return MOVES.filter(function (m) { return m !== k.gone; }); }
  function legal(duel) { return left(of(duel)); }

  // What standing at h is worth to the one who hides when the cut goes to c. hp: his health, op: the other one's
  function goes(h, c, k, hp, op, on) {
    if (h === c) return T.WORTH[h] >= hp ? -hp - T.END : -T.WORTH[h];
    if (k.n < T.CUTS - 1) return on(c);
    return T.WORTH[h] >= op ? op + T.END : T.WORTH[h];
  }
  // Rows: the Rival's place, columns: the player's. Worth to the Rival.
  function table(k, hp, op) {
    var o = {}, l = left(k), memo = {}, his = !k.half;
    function on(c) {
      var q = { half: k.half, n: k.n + 1, gone: c }, l2;
      if (!(c in memo)) { l2 = left(q); memo[c] = (his ? 1 : -1) * R.Brain.equilibrium(table(q, hp, op), l2, l2).value; }
      return memo[c];
    }
    MOVES.forEach(function (x) { o[x] = {}; MOVES.forEach(function (y) { o[x][y] = l.indexOf(x) < 0 || l.indexOf(y) < 0 ? 0 : his ? goes(x, y, k, hp, op, on) : -goes(y, x, k, hp, op, on); }); });
    return o;
  }
  function payoff(duel) { var k = of(duel); return k.half ? table(k, duel.p.hp, duel.r.hp) : table(k, duel.r.hp, duel.p.hp); }
  // One answer: where he stands, or where he cuts. step: he has gone over into the other shape, and that was heard
  function seal(duel, brain, q) {
    var c = {}, i, k = of(duel), s;
    for (i in q) c[i] = q[i];
    c.payoff = payoff(duel); c.legalR = legal(duel); c.legalP = legal(duel); c.exploit = 0; c.honestyBase = T.TRUE[k.n];
    s = brain.commit(c); s.beat = null; s.shown = true; s.step = !k.half && !!k.at && s.move !== k.at;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { var k = of(duel); return duel.turn + 'w' + (k.half * T.CUTS + k.n); }

  // What the player can see. hides: who does; can: the places that are left
  function odds(duel) {
    var k = of(duel);
    if (!k) return null;
    return { hides: hider(k), n: k.n, of: T.CUTS, last: k.n === T.CUTS - 1, can: left(k), worth: T.WORTH, truth: T.TRUE[k.n], hp: duel.r.hp, php: duel.p.hp, at: k.half ? k.at : '' };
  }

  // One cut. Returns { pm, rm, half, i: which cut, turn, hides, place: where he or you stood, cut: where it went, step, found, came: unfound to the end, side: who
  // is hurt or null, n: by how much, events, done: this half is over, over }
  function play(duel, pm, rm) {
    var k = of(duel), h = hider(k), w = h === 'p' ? 'r' : 'p', o = { pm: pm, rm: rm, half: k.half, i: k.n, turn: key(duel), hides: h, place: h === 'p' ? pm : rm, cut: h === 'p' ? rm : pm, step: false, found: false, came: false, side: null, n: 0, events: [], done: false, over: null };
    o.step = !!k.at && k.at !== o.place; o.found = o.place === o.cut; k.n++; k.path += o.cut;
    if (o.found) { o.side = h; o.n = T.WORTH[o.place]; }
    else if (k.n >= T.CUTS) { o.came = true; o.side = w; o.n = T.WORTH[o.place]; }
    if (o.side) { o.events = R.Combat.strike(duel, o.side, o.n, 'shape').events; o.done = true; }
    o.over = duel.over;
    if (!o.done) { k.gone = o.cut; k.at = o.place; }
    else if (duel.over || k.half) duel.altar.shape = null;
    else { k.half = 1; k.n = 0; k.gone = k.at = ''; k.path += '/'; }
    return o;
  }

  function sane(a) {
    var k = a.shape, now;
    if (k === undefined || k === null) return true;
    if (!(typeof k === 'object' && a.act === 3 && (k.half === 0 || k.half === 1) && (k.n === 0 || k.n === 1) && typeof k.path === 'string' && /^([SGF]{1,2}\/)?[SGF]?$/.test(k.path) && (k.path.indexOf('/') > 0) === !!k.half)) return false;
    now = k.path.slice(k.path.indexOf('/') + 1);
    return now.length === k.n && k.gone === now && (k.n ? MOVES.indexOf(k.at) >= 0 && k.at !== k.gone : k.at === '');
  }

  R.Shape7 = { TUNE: T, of: of, can: can, open: open, seal: seal, key: key, odds: odds, payoff: payoff, legal: legal, play: play, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
