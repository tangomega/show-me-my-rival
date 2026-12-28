// SHOW ME MY RIVAL 2.0 - R.Night: the rules of the fortress's first piece (pure, plain-JSON state, no DOM, no clock).
// Three fights on the same six blows (two of each kind). Nobody ever has to throw a blow he did not pick: as soon as one of the
// two has only one kind left, both get new hands. The same blow from both: the one who is behind lands it; if nobody is, the one
// who did not land the last one (at the very start: you). So every exchange moves something.
//   nave   a line of steps. You land: he goes back 1, by a Strike 2. He lands: you go back the same. Who is out of steps is out of the gate.
//          After every second hand the floor gives: from then on everything pushes 1 step more.
//   kiln   health, blows of 1,2,3,4,5. A landed hit of 3 or more makes its kind glow; a glowing kind landed again fells the other.
//   hunt   a kind of blow is closed until it has hit you; then you can hurt him with it, once. Pull three swords out of his back.
//          Any other blow you land gives you 1 health back.
// The Rival has habits [situation, kind] and keeps to one 3 times in 5 (3 in 4 when they are the player's own). Once you have
// beaten a habit he is warned (F.shy): the next time that moment comes he may throw what beats your answer to it.
// Every random draw comes from the rng handed in (R.RNG: next() -> 0..1), so a fight can be replayed.
// WHAT LAY BEHIND THE DOORS (path.rule.js): F.p.has and F.r.has, a list of things each for this fight, and two of the same count twice (but a coal is spent one at a time). whet, stud, veil: one more blow of that kind in every hand, four at most. coal: one landed hit takes 4 more.
//   coin: one time that both throw the same it lands for the holder; it is not spent on one that would be his anyway. bread: 4 more health. In the Nave 1 step stands for each of them, and for the coal.
(function (R) {
  'use strict';
  var EDGE = { whet: 'S', stud: 'G', veil: 'F' }, BREAD = 4;
  var KS = ['S', 'G', 'F'], BEATS = { S: 'F', F: 'G', G: 'S' }, ANS = { F: 'S', G: 'F', S: 'G' };      // BEATS[k] is what k beats, ANS[k] what beats k
  var W = [1, 2, 3, 4, 5, 9], HOT = 3, GIVE = 2, HEAL = 1, SITS = ['open', 'hurt', 'hit', 'low'];
  // THE GOAL OF A ROOM, kept out of this file: R.NightRooms.add(id, {...}) from src/rooms/<id>.rule.js, where id is the room's in R.Fort. F is the state, side 'p' or 'r', k a kind of blow.
  // All optional; without them a room is plain health and hits of 1,2,3,4,5. fight: the options of start() for it (hp, hpR ...).
  //   start(F, o)   its own fields of F      tie(F, k) -> side      weight(F, side, w, k) -> what the hit does      ends(F, side, k) -> would it end the fight      worth(F, side, k) -> about 0.5 to 4
  //   landed(F, side, k, res)   after the health is taken (res.was: before it): its own consequences, may set F.over = { winner, by }      after(F, res)   every exchange, last of all
  // What it shows (night_ui.js, night_fight.js): cards(F) -> [[lines, pic?]..]   told(r, F, head) -> a line   fact(F, k), same(F, k) -> [text, strong]   foot(F) -> the line under the cards
  // A goal that a landed blow alone does not tell (losing on purpose, noise, oaths): score(F) -> -1..1, how good this state is for the player. With it the Rival looks ahead by himself (R.NightMind, src/rooms/_mind.rule.js) and worth is not asked.
  //   sealed(F, g)   after his blow is drawn (F.now.k may still be changed)      auto(F) -> k: this turn is not chosen, the blow was fixed before      free: true: blows are not spent      hides: true: his hand is not shown
  //   top(g, F, y, sc, U)   the upper row, 14 high   options(F, sc) -> [{ id, s, on }]   more buttons   act(F, id, sc) -> true: pressed, and the turn is still yours
  //   prompt(F) -> [large, small, kind?] or null: what this turn is about, asked for before each pick and drawn by ask(g, sc, U)      shows(F) -> { hands, health, tie }: what is on the screen yet      quiet: true: the cards of the first new hand and of the file stay away
  var RM = R.NightRooms = R.NightRooms || { defs: {}, add: function (id, q) { var d = RM.defs[id] = RM.defs[id] || { id: id }, k; for (k in q) d[k] = q[k]; return d; }, of: function (F) { return F && RM.defs[F.room] || null; } };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function hand(s) { var h = { S: 2, G: 2, F: 2 }; ((s && s.has) || []).forEach(function (t) { var k = EDGE[t]; if (k) h[k] = Math.min(4, h[k] + 1); }); return h; }
  // Where he shows his blow (o.read) nobody runs out of a kind: all three are always there (F.free). Every ROUND blows both step back, and hits start low again. His take 1 more than yours: who knows him is hit seldom. A thing that gives more of a kind makes that kind hit harder instead
  var ROUND = 5, WF = [2, 2, 3, 3, 4, 9];
  function count(h) { return h.S + h.G + h.F; }
  function kinds(h) { return KS.filter(function (k) { return h[k] > 0; }); }
  function other(s) { return s === 'p' ? 'r' : 'p'; }

  // o: { room, hp, hpR, steps:{p,r}, habits:[[sit,kind]], hold, turned:bool, bet:bool, things:{bread,coal} , swords }
  function start(o) {
    var F = { v: 1, room: o.room, t: 0, turn: 0, res: null, fresh: true, over: null, last: null, now: null,
      p: { hp: o.hp || 20, max: o.hpMax || 20, hand: hand(), steps: 0, glow: [], bet: true },
      r: { hp: o.hpR || 20, max: o.hpRMax || 20, hand: hand(), steps: 0, glow: [], bet: true },
      habits: clone(o.habits || []), hold: o.hold || 0.6, turned: !!o.turned, mind: o.mind || null, opens: [].concat(o.opens || []), bets: !!o.bet, shy: null, bread: !!(o.things && o.things.bread), coal: !!(o.things && o.things.coal), coalOn: false,
      swords: o.swords || 0, open: clone(o.open || []), took: null, hands: 0, heavy: 0, log: [], paid: {}, seen: clone(o.seen || {}) };
    if (o.room === 'nave') { F.p.steps = o.steps ? o.steps.p : 4; F.r.steps = o.steps ? o.steps.r : 3; F.p.max = F.p.steps; F.r.max = F.r.steps; F.line = o.line !== false; }
    if (o.mean) F.mean = o.mean; if (o.rage) F.rage = o.rage;                // danger (path.rule.js): his hits take more, always or under half his health
    F.p.has = [].concat(o.mine || []); F.r.has = [].concat(o.his || []); F.free = !!(o.read || o.watch); if (o.hard) F.hard = o.hard; if (!F.free) { F.p.hand = hand(F.p); F.r.hand = hand(F.r); }
    ['p', 'r'].forEach(function (s) { var n = got(F, s, 'bread'); if (!n) return; if (F.room === 'nave') { F[s].steps += n; F[s].max = F[s].steps; } else { F[s].hp += BREAD * n; F[s].max += BREAD * n; } });
    var d = RM.of(F); if (d && d.start) d.start(F, o);
    return F;
  }
  // Who is behind: the one who has lost more of what he came with. Bread and other gifts of health do not put you ahead, or they would cost you every tie
  function left(F, s) { return (F.room === 'nave' ? F[s].steps : F[s].hp) - F[s].max; }
  // Which of the four situations hold for a side now. Both sides are read by the same four.
  function sits(F, side) {
    var s = [], o = other(side), a, b;
    if (F.res === side) s.push('hit'); else if (F.res === o) s.push('hurt');
    if (F.fresh) s.push('open');
    a = left(F, side); b = left(F, o);
    if (F.room !== 'hunt' && a < b) s.push('low');
    return s;
  }
  // The habit that would act now, or null: [situation, kind it leads him to, the habit's own kind].
  function habitNow(F) {
    var ss = sits(F, 'r'), i, j, h, k; k = F.mind && R.Profile.row(F); if (k && F.r.hand[ANS[k]] > 0) return ['row', ANS[k], ANS[k]];      // he has seen you open like this before: that comes before every habit
    if (F.trap && ss.indexOf(F.trap[0]) >= 0 && F.r.hand[F.trap[1]] > 0) return ['trap', F.trap[1], F.trap[1]];
    for (i = 0; i < ss.length; i++) for (j = 0; j < F.habits.length; j++) {
      h = F.habits[j]; if (h[0] !== ss[i]) continue;
      k = F.turned ? ANS[ANS[h[1]]] : h[1];                       // turned round: he expects you to answer the habit, and beats that answer
      if (F.r.hand[k] > 0) return [h[0], k, h[1]];
    }
    return null;
  }
  function got(F, side, t) { return F[side].has.filter(function (x) { return x === t; }).length; }
  function use(F, side, t) { var i = F[side].has.indexOf(t); if (i < 0) return false; F[side].has.splice(i, 1); return true; }
  function extra(F, side, k) { return (side === 'r' ? (F.mean || 0) + (F.rage && F.r.hp * 2 <= F.r.max ? F.rage : 0) : 0) + (got(F, side, 'coal') ? 4 : 0) + (side === 'p' && F.coalOn ? 4 : 0); }      // what a thing adds to a hit
  function weight(F, side, k) {                                      // what a hit does now (nave: steps are in push)
    if (F.watch) return R.NightWatch.weight(F, side, k, (F.room === 'nave' ? 0 : extra(F, side, k)) + (k && F.room !== 'nave' ? F[side].has.filter(function (t) { return EDGE[t] === k; }).length : 0));      // he is read from his body (night_watch.rule.js)
    var w = (F.free ? WF : W)[Math.min(F.t, 5)] + (F.free && side === 'r' ? F.hard || 1 : 0) + (F.free && k && F.room !== 'nave' ? F[side].has.filter(function (t) { return EDGE[t] === k; }).length : 0) + (F.room === 'nave' ? 0 : extra(F, side, k)); var d = RM.of(F); if (d && d.weight) w = d.weight(F, side, w, k); if (F.mind) w += R.Profile.hit(F, side, w, k); return F.braced && side === 'r' && w > 0 ? R.NightRead.braced(w, F) : w;      // and what his morality and his wounds make of it (profile.rule.js)
  }
  function push(F, side, k, bet, same) { if ((F.braced || F.graze) && side === 'r') return 1; var n = (F.watch && R.NightWatch.deep(F, side) ? 1 : 0) + (k === 'S' && !same ? 2 : 1) + (F.heavy || 0) + (bet ? 1 : 0) + (side === 'p' && F.coalOn ? 1 : 0) + (got(F, side, 'coal') ? 1 : 0); return F.mind ? n + R.Profile.hit(F, side, n, k) : n; }
  function tie(F, k) { var d = RM.of(F), c = F.read || F.watch || d && d.coin && !d.coin(F) ? 0 : got(F, 'p', 'coin') - got(F, 'r', 'coin'); return c ? (c > 0 ? 'p' : 'r') : F.read || F.watch ? 'r' : plainTie(F, k); }      // who takes it if both throw k: 'p' or 'r'. Where he shows his blow first it is his (night_read.rule.js)
  function plainTie(F, k) {
    var d = RM.of(F); if (d && d.tie) return d.tie(F, k);
    if (F.room === 'hunt') return F.open.indexOf(k) >= 0 ? 'p' : 'r';      // nobody can be behind him: what has hit you is yours, the rest is his
    var a = left(F, 'p'), b = left(F, 'r'); return a < b ? 'p' : b < a ? 'r' : F.took === 'p' ? 'r' : 'p';
  }
  function winner(F, a, b) { return a === b ? tie(F, a) : BEATS[a] === b ? 'p' : 'r'; }
  // Would kind k end the fight at once if this side landed it now?
  function ends(F, side, k) {
    var o = other(side), d = RM.of(F);
    if (d) return !!(d.ends && d.ends(F, side, k)) || weight(F, side, k) >= F[o].hp;
    if (F.room === 'nave') return push(F, side, k, false) >= F[o].steps;
    if (F.room === 'room') return weight(F, side, k) >= F[o].hp;       // a room whose own goal is not built yet: health only
    if (F.room === 'kiln') return F[side].glow.indexOf(k) >= 0 || weight(F, side, k) >= F[o].hp;
    return side === 'p' ? (F.open.indexOf(k) >= 0 || F.coalOn) && F.swords <= 1 : weight(F, 'r') >= F.p.hp;
  }
  function worth(F, side, k, bet) {                               // how much landing k now is worth to a side, about 0.5 to 4
    var w;
    if (ends(F, side, k)) return 4;
    if (F.room === 'nave') { w = push(F, side, k, bet); return w >= F[other(side)].steps ? 4 : w; }
    var d = RM.of(F); if (d && d.worth) return Math.min(d.worth(F, side, k), 3.5);
    w = weight(F, side, k) / 4 + 0.4;
    if (F.room === 'kiln' && weight(F, side, k) >= HOT) w += 0.7;
    if (F.room === 'hunt') w = side === 'p' ? (F.open.indexOf(k) >= 0 || F.coalOn ? 3 : 0.5) : w;
    return Math.min(w, 3.5);
  }
  function value(F, a, b, bet) { var w = winner(F, a, b); return w === 'p' ? worth(F, 'p', a, bet) : w === 'r' ? -worth(F, 'r', b, bet) : 0; }

  // The Rival's sealed blow for this turn. It is drawn before the player may choose and never changed after.
  function seal(F, g) {
    var hs = kinds(F.r.hand), ps = kinds(F.p.hand), h = habitNow(F), i, j, v, e = [], sum = 0, x, q, bet = false, k = null, forced = false;
    if (h && F.mind) { x = ANS[ANS[h[2]]]; if (h[0] === 'trap') { if (rnd(g) >= R.Profile.LIE) h = h.concat('none'); } else if (h[0] !== 'row' && F.turned) { if (h[1] !== h[2] && F.r.hand[h[2]] > 0 && rnd(g) >= R.Profile.LIE) h = [h[0], h[2], h[2], 'true']; } else if (R.Profile.doubt(F, h) && F.r.hand[x] > 0 && rnd(g) < R.Profile.bluff(F)[0]) h = [h[0], x, h[2], 'bluff']; if (h[3] !== 'none') { k = h[1]; forced = true; } }                          // with a profile a habit always holds, until he has noticed (profile.rule.js)
    else if (h && F.shy === h[0] + h[2]) { F.shy = null; if (rnd(g) < 0.5) { k = ANS[ANS[h[1]]]; if (!F.r.hand[k]) k = null; } h = h.concat('shy'); }      // he was just made to pay for this one: once he lays a trap for it, or thinks
    else if (h && rnd(g) < F.hold && !(RM.of(F) && RM.of(F).score && R.NightMind && R.NightMind.fool(F, h[1]))) { k = h[1]; forced = true; }
    if (!k) {
      q = RM.of(F); if (q && q.score && R.NightMind) { e = R.NightMind.his(F, hs); if (F.mind) e = e.map(function (x, i) { return x * R.Profile.lean(F, hs[i]); }); for (i = 0; i < e.length; i++) sum += e[i]; }
      else for (i = 0; i < hs.length; i++) { v = 0; for (j = 0; j < ps.length; j++) v += -value(F, ps[j], hs[i], false) * (1 + 0.5 * worth(F, 'p', ps[j], false)) / ps.length; e.push(Math.exp(1.1 * v) * (F.mind ? R.Profile.lean(F, hs[i]) : 1)); sum += e[i]; }
      if (F.watch) { e = R.NightWatch.lean(F, hs, e); for (i = sum = 0; i < e.length; i++) sum += e[i]; }
      x = rnd(g) * sum; k = hs[hs.length - 1]; for (i = 0; i < hs.length; i++) { x -= e[i]; if (x <= 0) { k = hs[i]; break; } }
    }
    if (mayBet(F, 'r')) {
      v = 0; for (j = 0; j < ps.length; j++) v += -value(F, ps[j], k, true) / ps.length;
      bet = rnd(g) < (v > 0.5 ? 0.6 : v > 0 ? 0.4 : 0.12);        // mostly on a good blow, now and then on a bad one
    }
    F.now = { k: k, habit: h, forced: forced, bet: bet }; q = RM.of(F); if (q && q.sealed) q.sealed(F, g);
    return F.now;
  }
  // THE BET: from the second blow of a hand, once a hand for each. Not at the last step.
  function mayBet(F, side) { return F.bets && F.t >= 1 && F[side].bet && count(F.p.hand) > 1; }
  function mayYield(F, side) { return F[side].steps > 1; }
  // Does he give way to the player's bet? He knows his own sealed blow and which kinds you still hold, not which one you bet on.
  function heYields(F, g) {
    if (!mayYield(F, 'r')) return false;
    var ps = kinds(F.p.hand), i, v = 0, s = 0, w;
    for (i = 0; i < ps.length; i++) { w = 1 + worth(F, 'p', ps[i], true) * 0.4; s += w; v += w * value(F, ps[i], F.now.k, true); }
    v /= s; return rnd(g) < (v > 1.1 ? 0.85 : v > 0.5 ? 0.6 : v > 0 ? 0.3 : 0.08);
  }
  function yieldStep(F, side) {                                   // a bet refused: one step back, both blows stay in the hands
    var o = other(side); F[side].steps--; if (F.line) F[o].steps++; F[o].bet = false; if (F.now) F.now.bet = false; F.res = null; F.fresh = false;
    return { yield: side, over: null };
  }
  function eat(F) { if (!F.bread) return false; F.bread = false; F.p.hp = Math.min(F.p.max, F.p.hp + 5); return true; }
  function burn(F) { if (!F.coal) return false; F.coal = false; F.coalOn = true; return true; }

  // Is the hand (where nobody runs out, the round) over? Then both step back
  function round(F, res) {
    if (!F.over && (F.free ? F.t >= ROUND : kinds(F.p.hand).length < 2 || kinds(F.r.hand).length < 2)) { if (!F.free) { F.p.hand = hand(F.p); F.r.hand = hand(F.r); } F.t = 0; F.hands++; if (F.room === 'nave' && F.hands % GIVE === 0) { F.heavy++; res.ev.push('heavy'); } F.p.bet = F.r.bet = true; F.fresh = true; res.ev.push('hand'); }
  }

  // One exchange. a: the player's kind, bet: he bet and was not refused (or the Rival's bet stands). Returns what happened, changes F.
  function resolve(F, a, bet, g) {
    var b = F.now.k, w = winner(F, a, b), pt = a === b ? F.read || F.watch ? 'r' : plainTie(F, a) : null, res = { turn: ++F.turn, p: a, r: b, won: w, why: a === b ? 'same' : 'beats', even: !!w && a === b && sits(F, w).indexOf('low') < 0, dmg: 0, push: 0, bet: !!bet, ev: [], over: null, last: false, w: weight(F, w || 'p', w === 'r' ? b : a) }, d = RM.of(F), l, sw = F.swords, q, h = F.now.habit, lied = F.turned;
    F.log.push([sits(F, 'p'), a, kinds(F.p.hand)]); if (F.fresh) F.opens = F.opens.concat(a).slice(-3); if (F.mind && w === 'r' && !F.sim) res.mind = R.Profile.why(F, b);
    if (h && !F.turned && !h[3] && h[0] !== 'row' && h[0] !== 'trap') { q = F.seen[h[0] + h[2]] || (F.seen[h[0] + h[2]] = [0, 0]); q[1]++; if (b === h[2]) q[0]++; }
    if (w) {
      l = other(w);
      if (F.room === 'nave') { res.push = Math.min(F[l].steps, push(F, w, w === 'p' ? a : b, bet, a === b)); F[l].steps -= res.push; if (F.line) F[w].steps += res.push; if (F[l].steps <= 0) F.over = { winner: w, by: 'gate' }; }
      else {
        res.dmg = weight(F, w, w === 'p' ? a : b);
        if (F.room === 'hunt') {
          if (w === 'p') { if (F.open.indexOf(a) >= 0 || F.coalOn) { F.swords--; F.open = F.open.filter(function (k) { return k !== a; }); res.ev.push('sword'); if (F.swords <= 0) F.over = { winner: 'p', by: 'swords' }; } else { res.ev.push('dull'); res.back = Math.min(HEAL, F.p.max - F.p.hp); F.p.hp += res.back; } res.dmg = 0; }
          else { F.p.hp = Math.max(0, F.p.hp - res.dmg); if (F.open.indexOf(b) < 0) { F.open.push(b); res.ev.push('open'); } if (F.p.hp <= 0) F.over = { winner: 'r', by: 'hp' }; }
        } else {
          q = w === 'p' ? a : b;
          if (F.room === 'kiln' && F[w].glow.indexOf(q) >= 0) { F[l].hp = 0; res.ev.push('white'); F.over = { winner: w, by: 'glow' }; }
          else {
            res.was = F[l].hp; F[l].hp = Math.max(0, F[l].hp - res.dmg);
            if (F.room === 'kiln' && (F.watch ? F.when === 'hips' : res.dmg >= HOT)) { F[w].glow.push(q); res.ev.push('glow'); }
            if (F[l].hp <= 0) F.over = { winner: w, by: 'hp' }; if (d && d.landed) d.landed(F, w, q, res);
          }
        }
      }
      if (use(F, w, 'coal')) { res.ev.push('coal'); (res.used = res.used || []).push([w, 'coal']); }
      if (pt && pt !== w) [w].forEach(function (s) { if (use(F, s, 'coin')) { res.ev.push('coin'); (res.used = res.used || []).push([s, 'coin']); } });
      if (w === 'p' && F.coalOn) { F.coalOn = false; res.ev.push('coal'); }
    }
    if (bet) { if (F.now.bet) F.r.bet = false; else F.p.bet = false; }
    if (!F.free) { F.p.hand[a]--; F.r.hand[b]--; } F.t++; F.fresh = false; F.res = F.took = w; F.now = null;
    round(F, res);
    if (d && d.after) d.after(F, res);
    if (F.over) { F.over.k = w === 'p' ? a : b; F.over.turn = F.turn; res.over = F.over; res.last = true; }
    if (F.mind) { if (h && h[0] === 'trap') { F.trap = null; res.ev.push('trap'); } else if (h && h[3] !== 'bluff' && w === 'p' && b === h[1] && a !== b && !F.over && !F.sim) { res.drop = R.Profile.beaten(F, h, function () { return rnd(g || R.Game && R.Game.rng); }); if (res.drop) F.drops = (F.drops || 0) + 1; } }
    else if (h && w === 'p' && b === h[1] && !F.turned) { F.shy = h[0] + h[2]; F.paid[F.shy] = (F.paid[F.shy] || 0) + 1; }      // paid: how often each habit has cost him, for what he unlearns
    if (F.mind && !F.sim && w === 'r' && h && h[1] === b && h[3] !== 'none' && h[3] !== 'true' && (h[0] === 'row' || h[0] === 'trap' || known(F, 2).some(function (q) { return q.sit === h[0] && q.k === h[2]; })) && ((lied || h[3] === 'bluff') && h[0] !== 'row' && h[0] !== 'trap' ? a === ANS[h[2]] : h[0] === 'row' || h[0] === 'trap')) res.read = h[0] === 'row' || h[0] === 'trap' ? h[0] : lied ? 'lie' : 'bluff';      // he had you: he knew what you would answer
    F.last = { p: a, r: b, won: w };
    return res;
  }

  // Your file on him: a habit he was seen in 3 times, true at least half the time.
  function known(F, min) { var out = [], q, n; for (q in F.seen) { n = F.seen[q]; if (n[1] >= (min || 3) && n[0] * 2 >= n[1]) out.push({ sit: q.slice(0, -1), k: q.slice(-1), n: n[0], of: n[1] }); } return out; }
  // How you fought: for each situation the kind you threw most, as plain counts, the three highest counts first.
  function counts(log, min) {
    var o = [], i, s, c, n, best;
    SITS.forEach(function (s) {
      c = { S: 0, G: 0, F: 0 }; n = 0;
      for (i = 0; i < log.length; i++) if (log[i][0].indexOf(s) >= 0 && log[i][2].length > 1) { c[log[i][1]]++; n++; }
      best = KS.slice().sort(function (a, b) { return c[b] - c[a]; })[0];
      if (n >= (min || 3) && c[best] * 2 >= n) o.push({ sit: s, k: best, n: c[best], of: n });
    });
    return o.sort(function (a, b) { return b.n / b.of + b.n * 0.03 - a.n / a.of - a.n * 0.03; }).slice(0, 3);
  }
  // HE LEARNS. After a room he gives up the habit that cost him most, if it cost him twice, and does something else at that moment. Changes hs, returns [situation, what he did, what he does now] or null
  function learn(hs, paid, g) {
    var best = null, n = 1, l; hs.forEach(function (h) { var p = paid[h[0] + h[1]] || 0; if (p > n) { n = p; best = h; } }); if (!best) return null;
    l = KS.filter(function (k) { return k !== best[1]; }); n = best[1]; best[1] = l[Math.floor(rnd(g) * l.length)]; return [best[0], n, best[1]];
  }
  function habitsOf(cs) { return cs.map(function (c) { return [c.sit, c.k]; }); }
  function draw(g, n) {                                           // the first night: three habits nobody chose
    var s = SITS.slice(), out = [], k = KS.slice(), i; for (i = 0; i < (n || 3); i++) out.push([s.splice(Math.floor(rnd(g) * s.length), 1)[0], k.length ? k.splice(Math.floor(rnd(g) * k.length), 1)[0] : KS[Math.floor(rnd(g) * 3)]]);
    return out;
  }

  R.Night = { KS: KS, BEATS: BEATS, ANS: ANS, W: W, extra: extra, SITS: SITS, HOT: HOT, start: start, clone: clone, sits: sits, habitNow: habitNow, left: left, weight: weight, push: push, tie: tie, plainTie: plainTie, winner: winner, ends: ends, worth: worth, value: value, seal: seal, mayBet: mayBet, mayYield: mayYield, heYields: heYields, yieldStep: yieldStep, eat: eat, burn: burn, resolve: resolve, round: round, known: known, counts: counts, habitsOf: habitsOf, learn: learn, draw: draw, kinds: kinds, count: count };
})(globalThis.RIVAL = globalThis.RIVAL || {});
