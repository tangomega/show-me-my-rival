// SHOW ME MY RIVAL 2.0 - the Cruel's one sentence (pure): "He can carry that."
// What was under the mask comes for you, and its blows are heavier than yours (F.room.heavy). Your Rival, a mask and
// a red cape with nobody inside, hangs on to it. A hand is six turns and he has six turns (F.room.turns).
//   1. On a turn he still has, and while it holds all three kinds of blow, he holds one kind back: it cannot throw
//      that kind this turn (R.Cruel.pinOf(F), shown before you choose).
//   2. If it wounds you on such a turn, it offers him: "He can carry that." Take the wound, or hand it to him, even
//      the wound that would end you.
//      What he carries, the thing takes back out of him: it heals by half as much (F.room.feed times the wound, rounded up).
//   3. That turn of his is then dark for the rest of fight 7: on it nobody holds the thing, nobody
//      offers, and its blow is heavier still (F.room.bare).
//   Nothing is let go here: with one blow left, you throw it, and so does the thing (rule sheet 7's LET GO is off).
//   His last stage (F.room.twice) is one line: with each kind it may wound you once, the second time kills. F.room.cut is
//      the kinds that have wounded you there ('SG'). Nothing is held back. On a red turn he can carry any wound, the
//      killing one too; on a dark turn he cannot. A wound he carries never landed and is not counted.
//   4. Win a stage without handing him anything and one dark turn of his comes back. Fall, and you get up where the
//      stage began, with the turns he had then.
// The choice is the player's and is not part of an exchange, so the rule can leave the wound open:
//   res.offer = { dmg, turn (0..5), lethal, k }   and   F.room.open = the same, until R.Cruel.answer(F, give) is called.
//   The screen sets F.room.ask = 1 before the real exchange; then the wound waits (F.over is not set by it).
//   Everywhere else (bots, the mind's look-ahead) the offer is answered at once by a habit, F.room.auto: 1 never,
//   2 when the wound leaves `low` or less (or would end you), 3 always, 4 only the wound that would end you.
// The six turns live through the whole fight 7 in the form's state (R.Seven begin / arm / after), saved with the run.
(function (R) {
  'use strict';
  var KINDS = ['S', 'G', 'F'];
  var D = { heavy: 4, low: 12, auto: 4, need: 3, back: 0, bare: 3, ask: 0, feed: 0.5, every: 1, twice: 0 };

  function held(F) { var out = []; for (var i = 0; i < 3; i++) if (R.Rule.left(F, 'r', KINDS[i]) > 0) out.push(KINDS[i]); return out; }
  // The kind he holds back now, or null. A fact of the visible state: the kind it has most of; of equals, they take turns.
  function pinOf(F) {
    var r = F.room, t = F.r.thrown % 6, h = held(F), best = [], n = 0, i;
    if (r.twice || !r.turns[t] || h.length < r.need || (r.every > 1 && t % r.every)) return null;      // every: a tired mask holds only every second turn
    for (i = 0; i < h.length; i++) { var c = R.Rule.left(F, 'r', h[i]); if (c > n) { n = c; best = [h[i]]; } else if (c === n) best.push(h[i]); }
    return best[(F.p.hp + F.r.hp + F.r.thrown) % best.length];
  }
  // Why nothing is held back now: 'dark' (he lost this turn), 'tired' (a stage's own line), 'few' (it holds fewer than three kinds), or null.
  function why(F) { var r = F.room, t = F.r.thrown % 6; return !r.turns[t] ? 'dark' : (r.every > 1 && t % r.every) ? 'tired' : held(F).length < r.need ? 'few' : null; }
  function left(F) { var n = 0; for (var i = 0; i < 6; i++) n += F.room.turns[i] ? 1 : 0; return n; }
  function cutBy(r, k) { if (r.cut.indexOf(k) < 0) r.cut += k; }
  // The player's answer to an open offer. give: true hands the wound to him. Returns what happened.
  function answer(F, give) {
    var r = F.room, o = r.open; if (!o) return null;
    r.open = null;
    if (give) {                                                       // he takes it whole, and the thing takes as much back out of him: it heals
      var fed = Math.ceil(o.dmg * r.feed); F.r.hp += fed; if (F.r.hp > F.r.max) F.r.max = F.r.hp;
      r.turns[o.turn] = 0; r.given++; r.carried += o.dmg; if (r.back) r.owed++; return { gave: true, dmg: o.dmg, fed: fed, turn: o.turn, left: left(F) };
    }
    F.p.hp = Math.max(0, F.p.hp - o.dmg); if (r.twice) { if (o.twice) F.p.hp = 0; cutBy(r, o.k); }
    if (F.p.hp <= 0 && !F.over) F.over = { winner: 'r', finisher: o.k, turn: F.turn, by: 'blow' };
    return { gave: false, dmg: o.dmg, turn: o.turn, left: left(F), over: F.over };
  }

  R.Rule.sentence('cruel', {
    text: 'HE CAN CARRY THAT',
    textOf: function (F) { return F && F.room && F.room.twice ? 'THE MASK IS ON YOUR SIDE NOW. ON A RED TURN, WHEN THE PALE ONE WOUNDS YOU, THE MASK CAN CARRY THAT.' : 'THE MASK IS ON YOUR SIDE NOW. EACH TURN IT HOLDS BACK ONE BLOW OF THE PALE ONE. WHEN THE PALE ONE WOUNDS YOU ANYWAY, THE MASK CAN CARRY THAT.'; },
    defaults: D,
    setup: function (F) {
      var r = F.room, k;
      for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
      if (!Array.isArray(r.turns)) { r.turns = [1, 1, 1, 1, 1, 1]; for (k = 0; k < (r.dark || 0); k++) r.turns[k] = 0; }
      r.given = 0; r.carried = 0; r.owed = 0; r.open = null;
      if (r.twice) r.cut = r.first || '';                            // first: the blow it has wounded you with before the stage begins
    },
    // LET GO (rule sheet 7) is off here for both, on purpose: what you were handed you throw. With it on for the player
    // alone a planner falls less than once in a whole fight 7 (bots); on for the thing, its sixth turn never comes.
    letgo: function () { return false; },
    weight: function (F, c) { return c.side === 'r' ? c.w + F.room.heavy + (F.room.turns[F.r.thrown % 6] ? 0 : F.room.bare) : c.w; },
    legal: function (F, c) {
      var pin = c.side === 'r' ? pinOf(F) : null;
      return pin ? c.kinds.filter(function (k) { return k !== pin; }) : c.kinds;
    },
    hit: function (F, res) {
      var r = F.room;
      if (res.won === 'p' && r.owed > 0) { r.owed--; res.back = res.dmg; res.dmg = 0; res.why = 'back'; return; }   // it lands in his back
      if (res.won !== 'r') return;
      var again = r.twice && r.cut.indexOf(res.r.k) >= 0, holds = r.twice ? r.turns[F.r.thrown % 6] : pinOf(F);
      if (!holds) { res.unheld = why(F); if (r.twice) { if (again) res.twice = true; cutBy(r, res.r.k); } return; }      // the second time, and nobody carries it
      var o = { dmg: res.dmg, turn: (F.r.thrown) % 6, lethal: !!again || res.dmg >= F.p.hp, k: res.r.k };
      if (again) o.twice = true;
      res.offer = o; r.open = o; res.dmg = 0;                       // the wound waits for the answer
    },
    after: function (F, res) {
      var r = F.room;
      if (res.twice) { F.p.hp = 0; res.ev.push({ t: 'room', what: 'twice', k: res.r.k }); }
      var ask = r.ask; r.ask = 0;
      if (r.open && ask) { res.dmg = r.open.dmg; res.waits = true; }      // the screen may say what the blow is worth while the wound waits
      if (r.open && !ask) {
        var give = r.auto === 3 || (r.auto === 2 && (r.open.lethal || F.p.hp - r.open.dmg <= r.low)) || (r.auto === 4 && r.open.lethal);
        var a = answer(F, give); res.ev.push({ t: 'room', what: give ? 'carried' : 'kept', n: a.dmg, turn: a.turn, left: a.left });
      }
    },
    value: function (F, side) { var v = (left(F) - 6) * 0.03, q = F.room.cut || '', i; for (i = 0; i < q.length; i++) if (R.Rule.left(F, 'r', q.charAt(i))) v -= 0.2; return side === 'p' ? v : -v; }
  });
  // ---- the form in fight 7: five steps at most, one sentence; a step is harder through its weight and his health alone
  // One line and one change a step, made true through room alone.
  var HP = [16, 16, 18, 18, 20, 20, 20], HEAVY = [3, 3, 3, 4, 4, 4, 4], steps = [];      // softer than the bots asked for: two fresh players found 20 health and blows 5 heavier too much
  var OWN = [null,
    { line: 'THE MASK IS TIRED. IT HOLDS BACK ONLY THE FIRST BLOW OF SIX', room: { every: 6 } },
    { line: 'WHAT THE MASK CARRIES NOW HEALS THE PALE ONE IN FULL', room: { feed: 1 } },
    { line: 'ON A DARK TURN ITS BLOW IS 6 HEAVIER', room: { bare: 6 } },
    { line: 'THE MASK IS TIRED, AND WHAT IT CARRIES HEALS IN FULL', room: { every: 6, feed: 1 } }, null, null];
  for (var i = 0; i < 7; i++) { var one = { sentence: 'cruel', fight: 'cruel', hpR: HP[i], room: { heavy: HEAVY[i], bare: 3 } }, own = OWN[i], kk; if (own) { one.line = own.line; for (kk in own.room) one.room[kk] = own.room[kk]; } steps.push(one); }
  var LAST = 17;                                                      // his health in the last stage, before what your falls add
  // The blow you ended most of the six fights with, the later one if two are level. In his last stage that wound is already on you.
  function most(state) {
    var e = (state && state.ends) || [], n = { S: 0, G: 0, F: 0 }, k = '', i;
    for (i = 0; i < e.length; i++) n[e[i]]++;
    for (i = 0; i < e.length; i++) if (!k || n[e[i]] >= n[k]) k = e[i];
    return k;
  }
  function isCruel(F) { return !!(F && F.sentence === 'cruel' && F.room && F.room.turns); }
  if (R.Seven) R.Seven.form('cruel', {
    steps: steps,
    begin: function (plan) { return { turns: [1, 1, 1, 1, 1, 1], given: 0, back: 0, ends: plan && plan.endings ? plan.endings.slice() : [] }; },
    arm: function (st, state) {
      if (st.opts.sentence === 'cruel' && st.stage && st.stage.kind === 'last' && !R.Cruel.plainEnd) {      // his last stage has a goal of its own, and nothing else that is new
        var m = st.opts.room; m.twice = 1; m.feed = D.feed; m.every = 1; m.bare = 3; m.book = 0; st.opts.r.hp += LAST - HP[3]; m.first = R.Cruel.first === undefined ? most(state) : R.Cruel.first; st.line = 'IT MAY WOUND YOU ONCE WITH EACH BLOW. THE SECOND TIME KILLS';
      }
      if (st.opts.sentence === 'cruel') { st.opts.room.turns = state.turns.slice(); if (R.Cruel.habit) st.opts.room.auto = R.Cruel.habit; }
      return st;
    },
    // after a stage or a fall. Won: his turns stay as they ended, and a stage won without handing him anything
    // gives one back (the earliest dark one). Fallen: nothing changes, the stage starts again as it began.
    after: function (state, F) {
      if (!isCruel(F) || !F.over || F.over.winner !== 'p') return;
      state.turns = F.room.turns.slice(); state.given += F.room.given;
      if (!F.room.given) { var d = state.turns.indexOf(0); if (d >= 0) { state.turns[d] = 1; state.back++; } }
    },
    choose: function (F, rng, opts) { return R.Mind.choose(F, rng, opts); }
  });
  R.Cruel = { answer: answer, pinOf: pinOf, why: why, left: left, held: held, habit: 0, HP: HP, HEAVY: HEAVY };
})(globalThis.RIVAL = globalThis.RIVAL || {});
