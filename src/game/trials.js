// SHOW ME MY RIVAL — the six rooms (R.Trials): the rules of duels 1 to 6. Design and contract: ROOMS.md.
// Pure (no DOM, no Date, no Math.random). All state is duel.trial (plain JSON); a duel without it is untouched.
//
// Fairness: everything the Rival chooses is chosen in seal(), before the player's buttons light. view() is what may be
// on screen and is computed from public state only: the shown stances, the count, the wind, the eyes, past exchanges.
(function (R) {
  'use strict';

  var MOVES = R.MOVES || ['S', 'G', 'F'];
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' };
  var LOSES_TO = R.LOSES_TO || { S: 'G', G: 'F', F: 'S' };
  var BASE = { S: 3, G: 2, F: 2 };

  // =====================================================================================
  // TUNE — every number of the rooms' rules (honesty, exploit and the slot's health are in R.Run).
  var TUNE = {
    nave: { hp: 1.15, paces: 0.62, pillar: 2, push: { S: 2, G: 1, F: 1 }, turned: 1, back: 1, value: 0.5 },
    vespers: { hp: 1, every: 3, turned: 2, quick: 1 },              // quick: each blow of a flurry deals this much less
    leak: { hp: 1, keep: [0.62, 0.80], both: 0.08, deep: 2 },       // keep: chance that the same one is true again
    draught: { hp: 0.9, every: 3, turned: 2, value: 0.7, nerve: 0.4 },     // nerve: share of its read (exploit) it keeps when no stance is shown
    wake: { hp: 0.42, ghosts: 3, obey: [0.45, 0.72], bonus: 1 },    // hp: of each ghost, as a share of the slot's health
    moon: { hp: 1.1, k: [0, 0.12, 0.34, 0.55], pay: [0, 1, 3, 5], curse: [0, 0, 1, 1], value: 0.4, nerve: 0.5 }
  };
  // =====================================================================================

  var LIST = [
    { id: 'nave', name: 'The Nave', line: 'Win and it gives ground. Strike drives it twice as far.', turn: 'The doors are open. Drive it out.', ways: ['doors', 'blood'] },
    { id: 'vespers', name: 'Vespers', line: 'Every third turn the bell rings: order all three moves as one flurry.', turn: 'The bell will not wait. Every second turn.', ways: ['bell', 'silence'] },
    { id: 'leak', name: 'The Leak', line: 'Body and reflection disagree. The true one tends to stay true, until a clash.', turn: 'The world turns over. Now the truth changes sides.', ways: ['drowned', 'shallow'] },
    { id: 'draught', name: 'Draught', line: 'The last to win has the wind. Every third turn it gusts: their hit doubles.', turn: 'The wall is gone. It gusts every second turn.', ways: ['gust', 'calm'] },
    { id: 'wake', name: 'The Wake', line: 'Three of you lie here, each with one habit. Punish it to hit harder. End all three on theirs.', turn: 'The last one does what you just did.', ways: ['habit', 'force'] },
    { id: 'moon', name: 'Blood Moon', line: 'Each repeat opens an eye. It bets on the next. Break the pattern to hit harder.', turn: 'Eclipse. One eye never closes.', ways: ['betrayal', 'blind'] }
  ];
  var byId = {}, IDS = [];
  LIST.forEach(function (x) { byId[x.id] = x; IDS.push(x.id); });

  var ORDERS = ['SGF', 'SFG', 'GSF', 'GFS', 'FSG', 'FGS'];

  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function has(a, m) { return a.indexOf(m) >= 0; }
  function top(p) { return p.S >= p.G && p.S >= p.F ? 'S' : (p.G >= p.F ? 'G' : 'F'); }

  // The Rival's health in this room, from the health of the slot.
  function hpOf(id, slotHp) { return Math.max(2, Math.round(slotHp * (TUNE[id] ? TUNE[id].hp : 1))); }

  // hp: the Rival's health in this room (hpOf). brain: read once, for the first ghost's habit table.
  function make(id, hp, brain) {
    if (!byId[id]) return null;
    var t = { id: id, turned: false, way: null, hp: hp, full: hp }, ask;
    if (id === 'nave') { t.d = t.d0 = Math.max(3, Math.round(hp * TUNE.nave.paces)); t.max = t.d0; }
    if (id === 'vespers') { t.count = 0; t.beat = -1; }
    if (id === 'leak') { t.last = null; t.stirred = true; }
    if (id === 'draught') { t.count = 0; t.wind = null; }
    if (id === 'wake') {
      ask = function (last) { return brain ? top(brain.predict({ last: last }, MOVES)) : (last === 'W' ? 'S' : last === 'L' ? 'G' : 'F'); };
      t.ghost = 0; t.known = 0; t.hit = false;                         // known: ghosts laid to rest on the habit they announced
      t.after = { W: ask('W'), L: ask('L'), C: ask('C') };
    }
    if (id === 'moon') { t.eyes = 0; t.bet = null; }
    return t;
  }

  // A stored trial this build can play?
  function sane(t) {
    if (!t || typeof t !== 'object' || !byId[t.id] || !(t.full > 0)) return false;
    if (t.id === 'nave') return t.d >= 0 && t.d0 > 0;
    if (t.id === 'vespers' || t.id === 'draught') return t.count >= 0;
    if (t.id === 'wake') return t.known >= 0 && t.ghost >= 0 && t.ghost < TUNE.wake.ghosts && !!t.after;
    if (t.id === 'moon') return t.eyes >= 0 && t.eyes <= 3;
    return true;
  }

  function every(t) { var T = TUNE[t.id]; return t.turned ? T.turned : T.every; }
  function flurryDue(duel) { var t = duel.trial; return !!t && t.id === 'vespers' && t.count >= every(t) - 1; }
  function gustDue(duel) { var t = duel.trial; return !!t && t.id === 'draught' && t.count >= every(t) - 1; }

  // The habit the ghost in front of you is about to keep (public), or null.
  function habit(duel, brain) {
    var t = duel.trial, m = null, legal = R.Combat.legal(duel, 'r'), pm = duel.p.moves, rr = duel.r.results, last;
    if (!t || t.id !== 'wake') return null;
    if (t.ghost === 2) m = pm.length ? pm[pm.length - 1] : null;
    else if (t.ghost === 0) { last = rr.length ? rr[rr.length - 1] : null; m = last ? t.after[last] : null; }
    else if (brain) m = top(brain.predict(R.Combat.ctx(duel, 'r'), legal));
    return m && has(legal, m) ? m : null;
  }

  // ---------------------------------------------------------------- the seal

  function lie(rng, not, legal) {
    var o = legal.filter(function (m) { return m !== not; });
    return o.length ? rng.pick(o) : not;
  }
  function blind(brain, q, nerve) {
    var c = {}, k;
    for (k in q) c[k] = q[k];
    c.noTell = true;
    if (nerve !== undefined) c.exploit = q.exploit * nerve;
    return brain.commit(c);
  }

  // q: as for brain.commit. The result is a brain seal plus, by room:
  //   tell null            nothing is shown
  //   flurry, tells        vespers on the bell: the order of three, and the stances shown for the first and last blow
  //   mirror               leak: the reflection's stance (tell is the body's)
  //   habit                wake: the announced move (it is also the tell)
  function seal(duel, brain, q) {
    var t = duel.trial, s, m, h, T, rng = q.rng, L = q.legalR;
    if (!t || q.force) return brain.commit(q);
    if (flurryDue(duel)) return sealFlurry(duel, brain, q);
    if (gustDue(duel)) { s = blind(brain, q, TUNE.draught.nerve); s.tell = null; return s; }
    if (t.id === 'leak') {
      T = TUNE.leak;
      s = blind(brain, q);
      h = keepOf(t, brain.honesty(q.honestyBase));
      var truth = t.last === null ? (rng.next() < 0.5 ? 'b' : 'm') : (rng.next() < h ? t.last : (t.last === 'b' ? 'm' : 'b'));
      var both = L.length > 2 && rng.next() < T.both;
      if (both) { truth = null; var o = L.filter(function (x) { return x !== s.move; }), f = rng.next() < 0.5 ? 0 : 1; s.tell = o[f]; s.mirror = o[1 - f]; }
      else {
        m = lie(rng, s.move, L);
        s.tell = truth === 'b' ? s.move : m;
        s.mirror = truth === 'b' ? m : s.move;
      }
      s.truth = truth;
      s.honest = s.tell === s.move;
      return s;
    }
    if (t.id === 'wake') {
      m = habit(duel, brain);
      if (!m) return brain.commit(q);
      T = TUNE.wake;
      s = blind(brain, q);
      h = clamp(brain.honesty(q.honestyBase), T.obey[0], T.obey[1]);
      if (rng.next() < h) s.move = m;
      s.tell = s.habit = m;
      s.honest = s.move === m;
      return s;
    }
    if (t.id === 'moon') {
      s = blind(brain, q, TUNE.moon.nerve);
      if (t.bet && rng.next() < TUNE.moon.k[t.eyes] && has(L, LOSES_TO[t.bet])) { s.move = LOSES_TO[t.bet]; s.top = t.bet; s.mode = 'bet'; }
      s.tell = null;
      return s;
    }
    return brain.commit(q);
  }
  // Chance that whichever told the truth last time tells it again.
  function keepOf(t, honesty) {
    if (t.stirred) return 0.5;
    var k = clamp(honesty, TUNE.leak.keep[0], TUNE.leak.keep[1]);
    return t.turned ? 1 - k : k;
  }

  // -- vespers: both sides order S, G and F. Six orders each, solved as one small game.
  function sealFlurry(duel, brain, q) {
    var V = flurryPayoff(duel), eq = solve6(V), rng = q.rng, i, j, w = [], x, best = -1e9, k;
    var p1 = brain.predict(q.ctx, MOVES), belief = [], sum = 0;
    for (j = 0; j < 6; j++) { x = p1[ORDERS[j][0]] * p1[ORDERS[j][1]] / Math.max(0.05, 1 - p1[ORDERS[j][0]]); belief.push(x); sum += x; }
    for (j = 0; j < 6; j++) belief[j] = 0.6 * belief[j] / sum + 0.4 / 6;
    if (rng.next() < q.exploit) {
      for (i = 0; i < 6; i++) { x = 0; for (j = 0; j < 6; j++) x += belief[j] * V[i][j]; w.push(x); if (x > best) best = x; }
      for (i = 0; i < 6; i++) w[i] = (eq[i] + 0.04) * Math.exp((w[i] - best) / 1.2);
      k = pick(w, rng);
    } else k = pick(eq, rng);
    var order = ORDERS[k].split(''), h = brain.honesty(q.honestyBase), a = rng.next() < h, c = rng.next() < h;
    var t0 = a ? order[0] : lie(rng, order[0], MOVES), t2 = c ? order[2] : lie(rng, order[2], MOVES);
    return { move: order[0], tell: t0, honest: a, pred: { S: p1.S, G: p1.G, F: p1.F }, top: top(p1), confidence: 0, mode: 'flurry',
             flurry: order, tells: [t0, null, t2] };
  }
  function pick(w, rng) { return rng.weighted(w.map(function (x) { return Math.max(0, x); })); }
  function flurryPayoff(duel) {
    var V = [], i, j, c, a, b;
    for (i = 0; i < 6; i++) {
      V.push([]);
      for (j = 0; j < 6; j++) {
        c = R.Combat.clone(duel); c.pendingEvents = [];
        a = c.p.hp; b = c.r.hp;
        flurry(c, ORDERS[j].split(''), { flurry: ORDERS[i].split('') });
        V[i].push((a - Math.max(0, c.p.hp)) - (b - Math.max(0, c.r.hp)) + (c.over === 'r' ? 8 : c.over === 'p' ? -8 : 0));
      }
    }
    return V;                                    // to the Rival: [its order][the player's]
  }
  function solve6(V) {                           // regret matching: the row player's average strategy
    var rr = [0, 0, 0, 0, 0, 0], rc = [0, 0, 0, 0, 0, 0], sr = [0, 0, 0, 0, 0, 0], n, i, j, pr, pc, ur, uc, vr;
    function mix(r) { var s = 0, o = [], k; for (k = 0; k < 6; k++) s += Math.max(0, r[k]); for (k = 0; k < 6; k++) o.push(s > 0 ? Math.max(0, r[k]) / s : 1 / 6); return o; }
    for (n = 0; n < 160; n++) {
      pr = mix(rr); pc = mix(rc); ur = []; uc = []; vr = 0;
      for (i = 0; i < 6; i++) { ur.push(0); for (j = 0; j < 6; j++) ur[i] += V[i][j] * pc[j]; vr += pr[i] * ur[i]; }
      for (j = 0; j < 6; j++) { uc.push(0); for (i = 0; i < 6; i++) uc[j] -= V[i][j] * pr[i]; }
      for (i = 0; i < 6; i++) { rr[i] = Math.max(0, rr[i] + ur[i] - vr); rc[i] = Math.max(0, rc[i] + uc[i] + vr); sr[i] += pr[i]; }
    }
    for (i = 0; i < 6; i++) sr[i] /= 160;
    return sr;
  }

  // Resolve a whole flurry. order: the player's three moves. Returns one result per blow; it stops at a death.
  // The bell mends guards and lifts seals: all three moves belong to both sides (hence unchecked).
  function flurry(duel, order, sealed) {
    var out = [], i, r;
    for (i = 0; i < 3 && !duel.over; i++) {
      duel.trial.beat = i;
      r = R.Combat.resolve(duel, order[i], sealed.flurry[i], { unchecked: true });
      r.beat = i;
      out.push(r);
    }
    duel.trial.beat = -1;
    duel.trial.count = 0;
    return out;
  }
  function validOrder(o) { return Array.isArray(o) && o.length === 3 && ORDERS.indexOf(o.join('')) >= 0; }

  // ---------------------------------------------------------------- inside the resolve

  // Damage added to a decisive exchange (after boons and tension). w: the winner's side. T: tension spent.
  function bonus(duel, w, wm, lm, T) {
    var t = duel.trial, n = 0, pm = w === 'p' ? wm : lm, M;
    if (t.id === 'vespers' && t.beat >= 0) n = -TUNE.vespers.quick;
    if (t.id === 'draught' && t.wind === w && gustDue(duel)) n = BASE[wm];
    if (t.id === 'wake' && w === 'p' && t.live && lm === t.live) { n = TUNE.wake.bonus; t.hit = true; }
    if (t.id === 'moon' && t.bet) {
      M = TUNE.moon;
      if (w === 'p' && pm !== t.bet) n = M.pay[t.eyes];
      if (w === 'r' && pm === t.bet) n = M.curse[t.eyes];
    }
    return n;
  }

  // The Rival is at 0: does another ghost rise? Called by the lethal step. The counters stay: they are once per duel.
  function rise(duel, ev) {
    var t = duel.trial;
    if (t.id !== 'wake' || t.ghost >= TUNE.wake.ghosts - 1) return false;
    t.ghost++;
    if (t.hit) t.known++;
    duel.r.hp = duel.r.maxHp;
    duel.r.status.bleed = 0; duel.r.status.fortify = 0; duel.r.status.focus = 0;
    ev.push({ t: 'rise', side: 'r', n: t.ghost });
    if (t.ghost === 2) { t.turned = true; ev.push({ t: 'turned', id: t.id }); }
    return true;
  }

  // After an exchange. Runs on clones too (payoff). res gains push (paces), paid (bonus the player earned).
  function after(duel, res) {
    var t = duel.trial, ev = res.events, w = res.winner, T, n, sig = false;
    if (t.id === 'nave' && w) {
      T = TUNE.nave;
      if (w === 'p') {
        n = T.push[res.pm] + (t.turned ? T.turned : 0);
        t.d = Math.max(0, t.d - n);
        t.max = Math.min(t.max, Math.ceil(t.d / T.pillar) * T.pillar);     // the last pillar you passed is yours
        res.push = n;
        ev.push({ t: 'push', side: 'r', n: n, left: t.d });
        if (t.d <= 0 && duel.over !== 'r') { sig = true; if (!duel.over) { duel.over = 'p'; ev.push({ t: 'ringout' }); } }
      } else {
        n = Math.min(Math.max(1, t.max), t.d + T.back) - t.d;
        t.d += n; res.push = -n;
        if (n > 0) ev.push({ t: 'push', side: 'p', n: n, left: t.d });
      }
    }
    if (t.id === 'vespers') { sig = t.beat >= 0; if (t.beat < 0) t.count++; }
    if (t.id === 'leak') {
      sig = res.tensionBefore >= TUNE.leak.deep;
      t.stirred = res.clash;
      if (t.now !== undefined) { t.last = t.now; delete t.now; }
    }
    if (t.id === 'draught') {
      sig = gustDue(duel) && w === 'p' && t.wind === 'p';
      res.gust = gustDue(duel);
      if (w && t.wind !== w) { t.wind = w; ev.push({ t: 'wind', side: w }); }
      t.count = res.gust ? 0 : t.count + 1;
    }
    if (t.id === 'wake') { sig = w === 'p' && !!t.live && res.rm === t.live && t.known >= TUNE.wake.ghosts - 1; t.live = null; t.hit = false; }
    if (t.id === 'moon') {
      n = t.eyes;
      if (t.bet && res.pm === t.bet) t.eyes = Math.min(3, t.eyes + 1);
      else {
        if (t.bet && w === 'p' && TUNE.moon.pay[n] > 0) { sig = true; res.paid = TUNE.moon.pay[n]; ev.push({ t: 'betrayed', n: res.paid }); }
        t.eyes = t.turned ? 1 : 0;
      }
      t.bet = res.pm;
      if (t.eyes !== n) ev.push({ t: 'eyes', n: t.eyes, from: n });
    }
    settle(duel, ev, sig);
  }
  // The turning point and the way the fight was won.
  function settle(duel, ev, sig) {
    var t = duel.trial;
    if (duel.over === 'p') { t.way = byId[t.id].ways[sig ? 0 : 1]; return; }
    if (duel.over || t.turned || t.id === 'wake') return;
    if (duel.r.hp * 2 <= duel.r.maxHp || (t.id === 'nave' && t.d * 2 <= t.d0)) {
      t.turned = true;
      if (t.id === 'moon' && t.eyes < 1) t.eyes = 1;
      if (t.count !== undefined && t.count > every(t) - 1) t.count = every(t) - 1;
      ev.push({ t: 'turned', id: t.id });
    }
  }
  // Start of a turn (after bleed): a bleed can turn the room or end it.
  function onTurn(duel, ev) { settle(duel, ev, false); }

  // What the board after an exchange is worth to the Rival beyond health (for the payoff). a: the trial before it.
  function value(a, duel) {
    var t = duel.trial;
    if (duel.over) return 0;
    if (t.id === 'nave') return TUNE.nave.value * (t.d - a.d);
    if (t.id === 'draught') return TUNE.draught.value * ((t.wind === 'r' ? 1 : t.wind === 'p' ? -1 : 0) - (a.wind === 'r' ? 1 : a.wind === 'p' ? -1 : 0));
    if (t.id === 'moon') return TUNE.moon.value * (a.eyes - t.eyes);
    return 0;
  }

  // Tell the room what was sealed, right before the resolve (scene and sim). Nothing before the pick may call it.
  function open(duel, sealed) {
    var t = duel.trial;
    if (!t) return;
    if (t.id === 'leak' && sealed.truth !== undefined) t.now = sealed.truth;
    if (t.id === 'wake') t.live = sealed.habit || null;
  }

  // Public picture of the room for the screen and the bots. shown: { tell, mirror, habit } as displayed.
  function view(duel) {
    var t = duel.trial, v;
    if (!t) return null;
    v = { id: t.id, turned: t.turned, flurry: flurryDue(duel), gust: gustDue(duel) };
    if (t.id === 'nave') { v.d = t.d; v.d0 = t.d0; v.max = t.max; }
    if (t.count !== undefined) { v.count = t.count; v.every = every(t); }
    if (t.id === 'draught') v.wind = t.wind;
    if (t.id === 'leak') { v.last = t.last; v.stirred = t.stirred; }
    if (t.id === 'wake') { v.ghost = t.ghost; v.after = t.after; v.known = t.known; }
    if (t.id === 'moon') { v.eyes = t.eyes; v.bet = t.bet; v.pay = TUNE.moon.pay[t.eyes]; v.curse = TUNE.moon.curse[t.eyes]; }
    return v;
  }

  R.Trials = {
    IDS: IDS, LIST: LIST, byId: byId, TUNE: TUNE, ORDERS: ORDERS,
    hpOf: hpOf, make: make, sane: sane, view: view, habit: habit, keepOf: keepOf,
    flurryDue: flurryDue, gustDue: gustDue, seal: seal, open: open, flurry: flurry, validOrder: validOrder, flurryPayoff: flurryPayoff,
    bonus: bonus, rise: rise, after: after, onTurn: onTurn, value: value
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
