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
  // hp: the Rival's health here, as a share of the slot's. RALLY: the share it is back up to when its room turns, so every
  // fight has a second half. COOL: how much less honest its stances are from then on.
  var RALLY = 0.4, COOL = 0.1;
  var TUNE = {
    nave: { hp: 1.7, paces: 0.5, behind: 1, pillar: 2, push: { S: 2, G: 0, F: 0 }, cut: { S: -1, G: 1, F: 1 }, turned: 1, back: 1, stone: 1, value: 0.6 },
    vespers: { hp: 1.4, every: 3, turned: 2, quick: 1, sweep: 2 },  // quick: each blow of a flurry deals this much less; sweep: all three landed
    leak: { hp: 1.2, keep: [0.62, 0.78], breath: 1, both: 0.5, deep: 1 },   // keep: chance that the same one is true again; breath: what a clash costs you; both: after a clash, chance that both lie
    draught: { hp: 1.4, every: 3, turned: 2, value: 0.7 },
    wake: { hp: 0.7, ghosts: 3, obey: [0.46, 0.62], trap: [0.55, 0.72], sly: 0.55, stubborn: 0.62, bonus: 1, need: 2 },  // trap: how often a ghost that has just been punished waits for you to do it again
    moon: { hp: 1.4, k: [0, 0.12, 0.3, 0.58], pay: [0, 2, 4, 6], curse: [0, 0, 1, 2], deep: [0.15, 0.6], value: 0.4, nerve: 0.5 }   // deep: share of its bets that expect you to break the pattern, before and after you did
  };
  // =====================================================================================

  // line: the rule. goal: what the room's own way of winning asks for. turn: what changes at the turning point.
  var LIST = [
    { id: 'nave', name: 'The Nave', line: 'Strike drives it two paces to the doors. Guard and Feint cut deeper, but win no ground. Stone at your back: you bleed more.', goal: 'Drive it out of the doors.', turn: 'The doors are open. Every win now drives it one pace further.', ways: ['doors', 'blood'] },
    { id: 'vespers', name: 'Vespers', line: 'Every third turn the bell rings: order all three moves. It orders its own. Win a quiet turn to hear its second.', goal: 'End it on the bell.', turn: 'The bell will not wait. It rings every second turn.', ways: ['bell', 'silence'] },
    { id: 'leak', name: 'The Leak', line: 'Body or water: one tells the truth, and tends to go on telling it. A clash costs you a breath, and then both may lie.', goal: 'Clash, then end it before the water drops.', turn: 'The world turns over. Now the truth changes sides.', ways: ['drowned', 'shallow'] },
    { id: 'draught', name: 'Draught', line: 'The last to win has the wind. Every third turn it gusts, and the hit of whoever has it doubles. A clash holds the gust.', goal: 'End it with your own gust.', turn: 'The wall is gone. It gusts every second turn.', ways: ['gust', 'calm'] },
    { id: 'wake', name: 'The Wake', line: 'Three of you lie here, each with one habit. Punish it and it changes, each in its own way.', goal: 'Lay two of the three to rest on their habit.', turn: 'The last one does what you just did.', ways: ['habit', 'force'] },
    { id: 'moon', name: 'Blood Moon', line: 'Repeat a move and an eye opens: no stance, but a bet that you do it again. Break the pattern to hit harder.', goal: 'End it by breaking a pattern under two eyes.', turn: 'Eclipse. One eye never closes.', ways: ['betrayal', 'blind'] }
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
    if (id === 'nave') { t.d = t.d0 = Math.max(3, Math.round(hp * TUNE.nave.paces)); t.max = t.d0 + TUNE.nave.behind; }
    if (id === 'vespers') { t.count = 0; t.beat = -1; t.ear = false; }
    if (id === 'leak') { t.last = null; t.stirred = false; }
    if (id === 'draught') { t.count = 0; t.wind = null; t.gusts = 0; }
    if (id === 'wake') {
      ask = function (last) { return brain ? top(brain.predict({ last: last }, MOVES)) : (last === 'W' ? 'S' : last === 'L' ? 'G' : 'F'); };
      t.ghost = 0; t.known = 0; t.laid = []; t.hit = false; t.sore = 0;      // laid: which ghosts died on the habit they announced; sore: punished a moment ago
      t.after = { W: ask('W'), L: ask('L'), C: ask('C') };
      if (t.after.W === t.after.L && t.after.L === t.after.C) t.after = { W: 'S', L: 'G', C: 'F' };   // three times the same is no habit to read
    }
    if (id === 'moon') { t.eyes = 0; t.bet = null; t.wary = 0; }
    return t;
  }

  // A stored trial this build can play?
  function sane(t) {
    if (!t || typeof t !== 'object' || !byId[t.id] || !(t.full > 0)) return false;
    if (t.id === 'nave') return t.d >= 0 && t.d0 > 0;
    if (t.id === 'vespers' || t.id === 'draught') return t.count >= 0;
    if (t.id === 'wake') return t.known >= 0 && Array.isArray(t.laid) && t.ghost >= 0 && t.ghost < TUNE.wake.ghosts && !!t.after;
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
    else if (t.ghost === 0) { last = rr.length ? rr[rr.length - 1] : null; m = t.after[last || 'C']; }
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
    if (t.turned && t.id !== 'leak' && t.id !== 'wake') q.honestyBase = Math.max(0.35, q.honestyBase - COOL);
    if (flurryDue(duel)) return sealFlurry(duel, brain, q);
    if (t.id === 'leak') {
      T = TUNE.leak;
      s = blind(brain, q);
      h = keepOf(t, brain.honesty(q.honestyBase));
      var truth = t.last === null || t.stirred ? (rng.next() < 0.5 ? 'b' : 'm') : (rng.next() < h ? t.last : (t.last === 'b' ? 'm' : 'b'));
      m = lie(rng, s.move, L);
      if (t.stirred && L.length > 2 && rng.next() < T.both) {
        truth = null; L = L.filter(function (x) { return x !== s.move; }); h = rng.next() < 0.5 ? 0 : 1;
        s.tell = L[h]; s.mirror = L[1 - h];
      } else s.tell = truth === 'b' ? s.move : m;
      if (truth) s.mirror = truth === 'b' ? m : s.move;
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
      // Steady, it mostly keeps its habit. Punished a moment ago, the first waits for you to punish it again, the second
      // only does it harder, and the last is shaken: anything.
      if (rng.next() < (t.sore ? [0, T.stubborn, 0][t.ghost] : h)) s.move = m;
      else if (rng.next() < clamp(q.exploit, T.trap[0], T.trap[1]) * (!t.sore ? T.sly : [1, T.sly, 0][t.ghost]) && has(L, LOSES_TO[LOSES_TO[m]])) s.move = LOSES_TO[LOSES_TO[m]];
      s.tell = s.habit = m;
      s.honest = s.move === m;
      return s;
    }
    if (t.id === 'moon') {
      s = blind(brain, q, TUNE.moon.nerve);
      if (t.bet && rng.next() < TUNE.moon.k[t.eyes] && has(L, LOSES_TO[t.bet])) {
        s.move = LOSES_TO[t.bet]; s.top = t.bet; s.mode = 'bet';
        if (t.eyes >= 2 && rng.next() < TUNE.moon.deep[t.wary] && has(L, t.bet)) s.move = t.bet;   // it expects the break
      }
      if (t.eyes > 0 || (t.bet === null && !t.turned)) s.tell = null;
      else { s.honest = rng.next() < brain.honesty(q.honestyBase); s.tell = s.honest ? s.move : lie(rng, s.move, L); }     // eyes shut: it has to stand somehow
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
             flurry: order, tells: [t0, duel.trial.ear ? order[1] : null, t2], heard: !!duel.trial.ear };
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
    duel.trial.ear = false;
    return out;
  }
  function validOrder(o) { return Array.isArray(o) && o.length === 3 && ORDERS.indexOf(o.join('')) >= 0; }

  // ---------------------------------------------------------------- inside the resolve

  // Damage added to a decisive exchange (after boons and tension). w: the winner's side. T: tension spent.
  function bonus(duel, w, wm, lm, T) {
    var t = duel.trial, n = 0, pm = w === 'p' ? wm : lm, M, won;
    if (t.id === 'nave') n = w === 'p' ? TUNE.nave.cut[wm] : t.d >= t.max ? TUNE.nave.stone : 0;
    if (t.id === 'vespers' && t.beat >= 0) {
      won = duel[w].results;
      n = -TUNE.vespers.quick + (t.beat === 2 && won[won.length - 1] === 'W' && won[won.length - 2] === 'W' ? TUNE.vespers.sweep : 0);
    }
    if (t.id === 'draught' && (t.wind === w || t.wind === null) && gustDue(duel)) n = BASE[wm];
    if (t.id === 'wake' && w === 'p' && t.live && lm === t.live) { n = TUNE.wake.bonus; t.hit = true; }
    if (t.id === 'moon' && t.bet) {
      M = TUNE.moon;
      if (w === 'p' && pm !== t.bet) n = M.pay[t.eyes];
      if (w === 'r' && pm === t.bet) n = M.curse[t.eyes];
    }
    return n;
  }

  // The Rival is at 0: does it stay up? No fight ends before its room has turned; in the wake the next ghost rises.
  // Called by the lethal step. The counters stay: they are once per duel.
  function rise(duel, ev) {
    var t = duel.trial;
    if (t.id !== 'wake' && !t.turned) {
      duel.r.hp = 1; duel.r.status.bleed = 0; t.fresh = true;
      ev.push({ t: 'hold', side: 'r' });
      return true;
    }
    if (t.id !== 'wake' || t.ghost >= TUNE.wake.ghosts - 1) return false;
    t.ghost++;
    t.laid.push(!!t.hit);
    if (t.hit) t.known++;
    t.sore = 0; t.fresh = true;                                    // fresh: what the killing blow leaves behind does not follow to the next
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
    if (t.id === 'vespers') { sig = t.beat >= 0; if (t.beat < 0) { t.count++; if (w === 'p' && !t.ear) { t.ear = true; ev.push({ t: 'heard' }); } } }
    if (t.id === 'leak') {
      sig = res.tensionBefore >= TUNE.leak.deep;
      t.stirred = res.clash;
      if (res.clash && !res.rupture && duel.p.hp > 1) {
        n = Math.min(TUNE.leak.breath, duel.p.hp - 1);
        duel.p.hp -= n; duel.tally.lostP += n; res.dmgP += n;
        ev.push({ t: 'dmg', side: 'p', n: n, by: 'breath' });
      }
      if (t.now !== undefined) { t.last = t.now; delete t.now; }
    }
    if (t.id === 'draught') {
      sig = gustDue(duel) && w === 'p' && t.wind !== 'r';
      res.gust = gustDue(duel);
      if (w && t.wind !== w) { t.wind = w; ev.push({ t: 'wind', side: w }); }
      if (!res.gust) t.count++;
      else if (w) { t.count = 0; t.gusts++; }                       // a clash holds the gust: it blows again
    }
    if (t.id === 'wake') {
      n = w === 'p' && !!t.live && res.rm === t.live;
      sig = !t.fresh && t.known + (n ? 1 : 0) >= TUNE.wake.need;
      if (!t.fresh) t.sore = n ? 1 : 0;
      t.live = null; t.hit = false;
    }
    if (t.id === 'moon') {
      n = t.eyes;
      if (t.bet && res.pm === t.bet) t.eyes = Math.min(3, t.eyes + 1);
      else {
        if (t.bet && w === 'p' && TUNE.moon.pay[n] > 0) { sig = n >= 2; res.paid = TUNE.moon.pay[n]; if (sig) t.wary = res.rm === t.bet ? 0 : 1; ev.push({ t: 'betrayed', n: res.paid }); }
        t.eyes = t.turned ? 1 : 0;
      }
      t.bet = res.pm;
      if (t.eyes !== n) ev.push({ t: 'eyes', n: t.eyes, from: n });
    }
    t.fresh = false;
    t.sig = sig;                                                   // a wound this blow left behind ends it the same way
    settle(duel, ev, sig);
  }
  // The turning point and the way the fight was won.
  function settle(duel, ev, sig) {
    var t = duel.trial;
    if (duel.over === 'p') { t.way = byId[t.id].ways[sig ? 0 : 1]; return; }
    if (duel.over || t.turned || t.id === 'wake' || (t.id === 'draught' && !t.gusts)) return;
    if (duel.r.hp * 2 <= duel.r.maxHp || (t.id === 'nave' && t.d * 2 <= t.d0)) {
      t.turned = true;
      if (t.id === 'moon' && t.eyes < 1) t.eyes = 1;
      if (t.count !== undefined && t.count > every(t) - 1) t.count = every(t) - 1;
      ev.push({ t: 'turned', id: t.id });
      var up = Math.ceil(duel.r.maxHp * RALLY) - duel.r.hp;
      if (up > 0) { duel.r.hp += up; ev.push({ t: 'rally', n: up }); }
    }
  }
  // Start of a turn (after bleed): a bleed can turn the room or end it.
  function onTurn(duel, ev) { duel.trial.fresh = false; settle(duel, ev, !!duel.trial.sig); }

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
    if (t.id === 'nave') { v.d = t.d; v.d0 = t.d0; v.max = t.max; v.stone = t.d >= t.max; }
    if (t.count !== undefined) { v.count = t.count; v.every = every(t); }
    if (t.id === 'vespers') v.ear = t.ear;
    if (t.id === 'draught') v.wind = t.wind;
    if (t.id === 'leak') { v.last = t.last; v.stirred = t.stirred; }
    if (t.id === 'wake') { v.ghost = t.ghost; v.after = t.after; v.known = t.known; v.laid = t.laid; v.sore = t.sore; }
    if (t.id === 'moon') { v.eyes = t.eyes; v.bet = t.bet; v.wary = t.wary; v.pay = TUNE.moon.pay[t.eyes]; v.curse = TUNE.moon.curse[t.eyes]; }
    return v;
  }

  // What the insight boons can tell in this room (from R.Combat.info): nothing on the bell, and no honesty in per cent
  // where the stance is not what the room is about.
  function info(duel, inf) {
    var t = duel.trial, o = {}, k, bell;
    if (!t || !inf) return inf;
    for (k in inf) o[k] = inf[k];
    bell = flurryDue(duel);
    if (bell) o.ledger = o.coinTurn1 = false;
    if (bell || t.id === 'leak' || t.id === 'wake' || (t.id === 'moon' && t.eyes > 0)) o.tally = false;
    return o;
  }

  R.Trials = {
    IDS: IDS, LIST: LIST, byId: byId, TUNE: TUNE, ORDERS: ORDERS,
    hpOf: hpOf, make: make, sane: sane, view: view, habit: habit, keepOf: keepOf,
    flurryDue: flurryDue, gustDue: gustDue, seal: seal, open: open, flurry: flurry, validOrder: validOrder, flurryPayoff: flurryPayoff,
    bonus: bonus, rise: rise, after: after, onTurn: onTurn, value: value, info: info
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
