// SHOW ME MY RIVAL — combat rules. Pure (no DOM, no Date, no rng). All state is plain JSON.
//
// Timer convention (guardBroken, sealed.<m>): the stored number is "turns this is still active,
// counting the current one". A status applied while resolving turn t with length n is stored as n+1
// and every timer is decremented once at the end of resolve(), so it covers turns t+1..t+n exactly.
(function (R) {
  'use strict';

  var MOVES = R.MOVES || ['S', 'G', 'F'];
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' };

  var HIT_CAP = 8;          // max damage of a single exchange hit
  var STATUS_CAP = 3;       // fortify / focus cap
  var TENSION_MAX = 3;
  var BREAK_VALUE = 0.86;   // payoff value of one turn of guard break
  var LETHAL_VALUE = 8;     // payoff value of a kill
  var CALLED_BONUS = 2;     // phase 2 Called Shot: extra damage when the called move loses
  var BASE = { S: 3, G: 2, F: 2 };
  var CLASH_KIND = { S: 'bind', G: 'standoff', F: 'masquerade' };

  function other(side) { return side === 'p' ? 'r' : 'p'; }
  function altarOf(duel) { return duel.altar && R.Altar ? duel.altar : null; }   // the seventh fight's rules (game/altar.js)
  function sixOf(duel) { var a = altarOf(duel); return a && a.six ? a.six : null; }   // the six ghosts of the seventh fight: health counts them
  function trialOf(duel) { return duel.trial && R.Trials ? duel.trial : null; }  // the rules of duels 1 to 6 (game/trials.js)
  function boonOf(id) { return R.Boons && R.Boons.byId[id]; }
  function isLow(f) { return f.hp <= Math.ceil(f.maxHp / 3); }

  function clone(o) {
    if (o === null || typeof o !== 'object') return o;
    var i, c;
    if (Array.isArray(o)) {
      c = new Array(o.length);
      for (i = 0; i < o.length; i++) c[i] = clone(o[i]);
      return c;
    }
    c = {};
    for (var k in o) c[k] = clone(o[k]);
    return c;
  }

  function newIntel() { return { called: null, honest: null, pred: null, coin: false }; }
  function newStatus() { return { guardBroken: 0, bleed: 0, fortify: 0, focus: 0, sealed: { S: 0, G: 0, F: 0 } }; }

  function newFighter(maxHp, hp, boonIds) {
    maxHp = maxHp > 0 ? Math.floor(maxHp) : 1;
    hp = typeof hp === 'number' && hp === hp ? Math.floor(hp) : maxHp;
    if (hp > maxHp) hp = maxHp;
    if (hp < 1) hp = 1;
    var boons = [], charges = {}, i, b;
    if (boonIds) {
      for (i = 0; i < boonIds.length; i++) {
        boons.push(boonIds[i]);
        b = boonOf(boonIds[i]);
        if (b && b.active) charges[b.id] = b.active.charges;
      }
    }
    return { hp: hp, maxHp: maxHp, boons: boons, status: newStatus(), counters: {}, charges: charges, moves: [], results: [] };
  }

  // ---------------------------------------------------------------- hook context

  function X(st, side, my, their) {
    var d = st.duel;
    this._ = st;
    this.duel = d;
    this.side = side;
    this.self = d[side];
    this.foe = d[other(side)];
    this.my = my;
    this.their = their;
    this.dmg = 0;
    this.won = false;
    this.lost = false;
    this.clash = false;
    this.tension = d.tension;
    this.events = st.ev;
    this.base = 0;
    this.taken = 0;
    this.dealt = 0;
    this.pips = 1;
    this.cut = 0;                               // onClash: HP the clash costs the other side (never the last one)
    this.raw = 0;                               // inDamage: the hit before anything took from it
    this.toll = 0;                              // onClash: HP the clash costs its own side (never the last one)
    this.brokeFoe = false;
    this.brokeSelf = false;
    this.foeBleeding = this.foe.status.bleed > 0;
    this.selfBleeding = this.self.status.bleed > 0;
  }
  X.prototype.status = function (target, name, n, opts) {
    return applyStatus(this._, target === 'foe' ? other(this.side) : this.side, name, n, opts);
  };
  X.prototype.heal = function (n) { return heal(this._, this.side, n); };
  X.prototype.feed = function (n) { return heal(this._, other(this.side), n); };          // the other side heals
  X.prototype.cancelBreak = function () { return cancelBreak(this._, this.side); };

  function runHooks(name, fighter, x) {
    var ids = fighter.boons, i, b, h;
    for (i = 0; i < ids.length; i++) {
      b = boonOf(ids[i]);
      h = b && b.hooks[name];
      if (h) h(x);
    }
  }
  function runDamageHooks(name, fighter, x, dmg) {
    var ids = fighter.boons, i, b, h, v;
    for (i = 0; i < ids.length; i++) {
      b = boonOf(ids[i]);
      h = b && b.hooks[name];
      if (h) {
        x.dmg = dmg;
        v = h(x);
        if (typeof v === 'number' && v === v && isFinite(v)) dmg = v;
      }
    }
    x.dmg = dmg;
    return dmg;
  }

  // ---------------------------------------------------------------- statuses

  // Legal moves on the turn the timers refer to: `off` = 0 for "now", 1 for "next turn" while resolving.
  function legalCount(s, off) {
    var n = 0;
    if (s.sealed.S <= off) n++;
    if (s.guardBroken <= off && s.sealed.G <= off) n++;
    if (s.sealed.F <= off) n++;
    return n;
  }

  function applyStatus(st, side, name, n, opts) {
    var f = st.duel[side], s = f.status, off = st.off, ev = st.ev, cur, nv, m, i;
    if (!(n > 0) || f.hp <= 0) return false;
    if (side === 'r' && st.duel.trial && st.duel.trial.fresh) return false;     // another ghost stands there now
    if (altarOf(st.duel) && st.duel.altar.play && (name === 'guardBroken' || name === 'sealed')) return false;      // it plays your endings back: nothing takes the next one from it, or the answer from you
    if (side === 'p' && altarOf(st.duel) && st.duel.altar.soul === 'G' && (name === 'guardBroken' || name === 'sealed')) return false;      // whoever has to give a word can choose from all of them
    if (side === 'r' && sixOf(st.duel) && sixOf(st.duel).fresh && (name === 'guardBroken' || name === 'sealed')) return false;
    // While the Rival holds a stolen move each side already has only two: no seal lands, and a broken guard strains instead.
    if ((name === 'guardBroken' || name === 'sealed') && altarOf(st.duel) && st.duel.altar.stolen) {
      if (name === 'guardBroken' && st.strain) st.strain[side] = 1;
      return false;
    }
    // A string is sealed whole: nothing may change the blows still to come. A guard broken inside it opens when it ends.
    if (side === 'r' && (name === 'guardBroken' || name === 'sealed') && altarOf(st.duel) && st.duel.altar.str && (!st.res || st.duel.altar.str.i < 2)) {
      if (name === 'sealed') return false;
      cur = st.duel.altar.str.open || 0;
      if (n <= cur) return false;
      st.duel.altar.str.open = n;
      if (!cur) ev.push({ t: 'string_open' });
      return true;
    }
    if (name === 'fortify' || name === 'focus') {
      cur = s[name];
      nv = opts && opts.max ? Math.max(cur, Math.min(STATUS_CAP, n)) : Math.min(STATUS_CAP, cur + n);
      if (nv === cur) return false;
      s[name] = nv;
      ev.push({ t: 'status', side: side, id: name, n: nv, op: 'add' });
      return true;
    }
    if (name === 'bleed') {
      if (n <= s.bleed) return false;
      s.bleed = n;
      ev.push({ t: 'status', side: side, id: 'bleed', n: n, op: 'add' });
      return true;
    }
    if (name === 'guardBroken') {
      cur = s.guardBroken;
      nv = n + off;
      if (nv <= cur) return false;
      if (st.brk && !st.brk[side]) st.brk[side] = { prev: cur };
      s.guardBroken = nv;
      ev.push({ t: 'status', side: side, id: 'guardBroken', n: n, op: 'add' });
      // guardBroken has priority over seals: drop seals until two moves are legal again
      if (legalCount(s, off) < 2) {
        for (i = 0; i < MOVES.length; i++) {
          m = MOVES[i];
          if (m !== 'G' && s.sealed[m] > off) {
            s.sealed[m] = st.pre ? st.pre[side].sealed[m] : 0;
            ev.push({ t: 'status', side: side, id: 'sealed', move: m, n: 0, op: 'remove' });
          }
        }
      }
      return true;
    }
    if (name === 'sealed') {
      m = opts && opts.move;
      if (m !== 'S' && m !== 'G' && m !== 'F') return false;
      cur = s.sealed[m];
      nv = n + off;
      if (nv <= cur) return false;
      s.sealed[m] = nv;
      if (legalCount(s, off) < 2) {          // would leave fewer than 2 legal moves: not applied
        s.sealed[m] = cur;
        ev.push({ t: 'status', side: side, id: 'sealed', move: m, n: 0, op: 'blocked' });
        return false;
      }
      ev.push({ t: 'status', side: side, id: 'sealed', move: m, n: n, op: 'add' });
      return true;
    }
    return false;
  }

  function cancelBreak(st, side) {
    var b = st.brk && st.brk[side];
    if (!b) return false;
    st.duel[side].status.guardBroken = b.prev;
    st.brk[side] = null;
    st.ev.push({ t: 'status', side: side, id: 'guardBroken', n: 0, op: 'remove' });
    return true;
  }

  function heal(st, side, n) {
    var f = st.duel[side];
    if (!(n > 0) || f.hp <= 0 || side === 'r' && sixOf(st.duel)) return 0;       // nobody gets up again
    var h = Math.min(Math.floor(n), f.maxHp - f.hp);
    if (h <= 0) return 0;
    f.hp += h;
    var tl = st.duel.tally;
    if (side === 'p') { tl.healP += h; if (st.res) st.res.healP += h; }
    else { tl.healR += h; if (st.res) st.res.healR += h; }
    st.ev.push({ t: 'heal', side: side, n: h });
    return h;
  }

  // Remove HP. `by` = 'exchange' | 'rupture' | 'bleed'. Does not check lethality.
  function hurt(st, side, n, by) {
    var f = st.duel[side], tl = st.duel.tally;
    f.hp -= n;
    if (side === 'p') { tl.lostP += n; if (by === 'bleed') tl.bleedP += n; if (st.res) st.res.dmgP += n; }
    else { tl.lostR += n; if (by === 'bleed') tl.bleedR += n; if (st.res) st.res.dmgR += n; }
  }

  // hp <= 0: give onLethal hooks a chance; returns true if the fighter survived.
  function lethal(st, side, my, their) {
    var d = st.duel, f = d[side];
    if (side === 'r' && altarOf(d) && R.Altar.stands(d, st.res)) {               // not before the rule of the place has happened
      f.hp = 1;
      st.ev.push({ t: 'hold_poise', side: side });
      if (st.res) st.res.held = true;
      R.Altar.caught(d, st.ev);
      return true;
    }
    if (side === 'r' && altarOf(d) && d.altar.soul === 'G' && !d.altar.back && d.altar.word && st.res && st.res.pm === d.altar.word) {      // your word stops short of its life, once a night
      f.hp = 1; d.altar.back = true; st.ev.push({ t: 'held_back', side: side });
      return true;
    }
    if (side === 'p' && altarOf(d) && R.Altar.toy(d, st.res)) { f.hp = 1; st.ev.push({ t: 'toyed', side: side }); return true; }
    var x = new X(st, side, my, their);
    x.lost = true;
    runHooks('onLethal', f, x);
    if (f.hp > 0) {
      st.ev.push({ t: 'saved', side: side, n: f.hp });
      return true;
    }
    if (side === 'r' && trialOf(d) && R.Trials.rise(d, st.ev)) return true;       // the next ghost
    if (side === 'r' && altarOf(d) && R.Altar.feign(d, st.ev)) return true;       // he only pretended (the deceitful route)
    f.hp = 0;
    d.over = other(side);
    st.ev.push({ t: 'ko', side: side });
    return false;
  }

  // ---------------------------------------------------------------- duel

  function newDuel(o) {
    o = o || {};
    var phase = o.phase >= 2 ? Math.floor(o.phase) : 1;
    // Rules of this fight (R.Run sets them from the boss table). Callers that pass only a phase get the
    // classic second phase: a tension floor of 1 (Embers) and Called Shot.
    var floor = typeof o.floor === 'number' ? Math.max(0, Math.min(TENSION_MAX, Math.floor(o.floor))) : (phase >= 2 ? 1 : 0);
    var duel = {
      n: o.n || 1,
      phase: phase,
      turn: 1,
      tension: floor,                          // the duel starts at (and never drops below) its floor
      floor: floor,
      calls: o.calls !== undefined ? !!o.calls : phase >= 2,   // Called Shot may be used in this duel
      stance: o.stance || null,                // 'none': the Rival shows no stance
      mimic: !!o.mimic,                        // the Rival picks its move the way the player would
      p: o.p || newFighter(12, 12, []),
      r: o.r || newFighter(6, 6, []),
      over: null,
      pendingEvents: [],
      intel: newIntel(),
      begun: 0,
      tally: { lostP: 0, lostR: 0, bleedP: 0, bleedR: 0, healP: 0, healR: 0, bleedCounted: 0 }
    };
    if (o.altar) duel.altar = o.altar;         // only in duel 7: every other duel keeps its shape
    if (o.trial) duel.trial = o.trial;         // only in duels 1 to 6
    if (duel.phase === 1) {                    // phase 2 continues duel 7: no second duelStart
      var st = { duel: duel, ev: duel.pendingEvents, res: null, off: 0, brk: null, pre: null };
      runHooks('duelStart', duel.p, new X(st, 'p'));
      runHooks('duelStart', duel.r, new X(st, 'r'));
    }
    return duel;
  }

  function legal(duel, side) {
    var s = duel[side].status, out = [];
    if (trialOf(duel) && R.Trials.flurryDue(duel)) return ['S', 'G', 'F'];        // the bell mends guards and lifts seals
    if (s.sealed.S <= 0) out.push('S');
    if ((s.guardBroken <= 0 || side === 'r' && trialOf(duel) && R.Trials.cracks(duel)) && s.sealed.G <= 0) out.push('G');        // in fights 1 to 6 it can still risk a broken guard (R.Trials.CRACK)
    if (s.sealed.F <= 0) out.push('F');
    var no = altarOf(duel) ? R.Altar.denied(duel, side) : null;
    if (no) {                                  // the thief: seals and broken guards never add to a theft
      out = [];
      for (var i = 0; i < 3; i++) if (MOVES[i] !== no) out.push(MOVES[i]);
      return out;
    }
    if (out.length < 2) {                      // cannot happen through the rules; repair bad saves
      out = s.guardBroken > 0 ? ['S', 'F'] : ['S', 'G', 'F'];
    }
    return out;
  }

  function floorOf(duel) { return typeof duel.floor === 'number' ? duel.floor : (duel.phase === 2 ? 1 : 0); }
  function callsOf(duel) { return duel.calls !== undefined ? !!duel.calls : duel.phase === 2; }

  // The player's situation, as the brain keys its habits. side 'r' gives the same picture from the Rival's seat
  // (used when it plays as the player would).
  function ctx(duel, side) {
    var p = side === 'r' ? duel.r : duel.p, r = side === 'r' ? duel.p : duel.r, pm = p.moves, n = pm.length;
    return {
      duel: duel.n, phase: duel.phase, turn: duel.turn,
      prev1: n >= 1 ? pm[n - 1] : null,
      prev2: n >= 2 ? pm[n - 2] : null,
      prevR: r.moves.length ? r.moves[r.moves.length - 1] : null,
      last: p.results.length ? p.results[p.results.length - 1] : null,
      pHp: p.hp, pMaxHp: p.maxHp, rHp: r.hp, rMaxHp: r.maxHp,
      tension: duel.tension,
      pBroken: p.status.guardBroken > 0,
      rBroken: r.status.guardBroken > 0
    };
  }

  function bleedTick(st, side) {
    var f = st.duel[side];
    if (f.status.bleed <= 0 || f.hp <= 0) return;
    f.status.bleed--;
    if (side === 'r' && sixOf(st.duel)) {                      // a ghost has no blood to lose, but it weakens them all. One that bled to death does not even feel it
      var al = st.duel.altar;
      if (al.six.blows[al.six.i] === 'B') st.ev.push({ t: 'resist', move: 'B' });
      else if (al.poise.r < al.max.r - 1) { al.poise.r++; st.ev.push({ t: 'poise', side: 'r', n: 1, by: 'bleed' }); }
      if (f.status.bleed === 0) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' });
      return;
    }
    if (side === 'r' && altarOf(st.duel) && R.Altar.wheel(st.duel) && R.Altar.wheel(st.duel).top === 'B') {   // he has bled to death before
      st.ev.push({ t: 'resist', move: 'B' });
      if (f.status.bleed === 0) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' });
      return;
    }
    if (side === 'r' && altarOf(st.duel) && st.duel.altar.soul === 'G') { if (!f.status.bleed) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' }); return; }      // an old card must not kill what you spare: here it does not bleed
    if (side === 'r' && f.hp === 1 && altarOf(st.duel)) { if (!f.status.bleed) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' }); return; }      // the last of it is never taken by a wound: that blow is yours
    if (side === 'p' && altarOf(st.duel) && (st.duel.altar.soul === 'G' || !st.duel.altar.soul) && f.hp <= 1) { if (!f.status.bleed) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' }); return; }      // nobody dies of an old cut right after a kept word; and a mixed fight is decided by a button, not between two turns
    hurt(st, side, 1, 'bleed');
    st.ev.push({ t: 'bleed', side: side, n: 1, left: f.status.bleed });
    if (f.status.bleed === 0) st.ev.push({ t: 'status', side: side, id: 'bleed', n: 0, op: 'expire' });
    if (f.hp <= 0) lethal(st, side);
  }

  // Start-of-turn step. Idempotent per turn (a reload may call it again for the same turn).
  function beginTurn(duel) {
    var ev = duel.pendingEvents && duel.pendingEvents.length ? duel.pendingEvents.slice() : [];
    duel.pendingEvents = [];
    if (duel.over || duel.begun === duel.turn) return ev;
    duel.begun = duel.turn;
    if (altarOf(duel) && duel.altar.lie) return ev;      // nothing happens between two turns of it (lie7.js)
    var st = { duel: duel, ev: ev, res: null, off: 0, brk: null, pre: null };
    bleedTick(st, 'r');                          // Rival first: ties favour the player
    if (!duel.over) bleedTick(st, 'p');
    if (!duel.over) {
      runHooks('turnStart', duel.p, new X(st, 'p'));
      runHooks('turnStart', duel.r, new X(st, 'r'));
      if (altarOf(duel)) { var stolen = R.Altar.onTurn(duel); for (var i = 0; i < stolen.length; i++) ev.push(stolen[i]); }
    }
    if (trialOf(duel)) R.Trials.onTurn(duel, ev);
    return ev;
  }

  // One blow outside an exchange (R.Press7): health, tally, and the boons that refuse a death. { events, over }
  function strike(duel, side, n, by) {
    var ev = [];
    if (n > 0 && !duel.over) {
      hurt({ duel: duel, ev: ev, res: null }, side, n, by);
      ev.push({ t: 'dmg', side: side, n: n, by: by });
      if (duel[side].hp <= 0) lethal({ duel: duel, ev: ev, res: null, off: 0, brk: null, pre: null }, side);
      if (duel.over === 'r') duel.fell = by;                // a held blow of the seventh fight, not the exchange before it (death.js)
    }
    return { events: ev, over: duel.over };
  }

  // ---------------------------------------------------------------- resolve

  function emptyResult(duel, pm, rm) {
    return {
      turn: duel.turn, pm: pm, rm: rm, winner: null, clash: false, dmgP: 0, dmgR: 0, healP: 0, healR: 0,
      tensionBefore: duel.tension, tensionAfter: duel.tension, deathblow: false, guardBreak: null,
      events: [], over: duel.over, prev: duel.p.moves.length ? duel.p.moves[duel.p.moves.length - 1] : null,
      rupture: false, overkill: 0, brokenP: 0, brokenR: 0, called: null
    };
  }

  function doResolve(duel, pm, rm) {
    var P = duel.p, RV = duel.r;
    var res = emptyResult(duel, pm, rm);
    var ev = res.events;
    var T = duel.tension;
    var intel = duel.intel || (duel.intel = newIntel());
    var st = {
      duel: duel, ev: ev, res: res, off: 1, strain: { p: 0, r: 0 },
      brk: { p: null, r: null },
      pre: {
        p: { gb: P.status.guardBroken, sealed: { S: P.status.sealed.S, G: P.status.sealed.G, F: P.status.sealed.F } },
        r: { gb: RV.status.guardBroken, sealed: { S: RV.status.sealed.S, G: RV.status.sealed.G, F: RV.status.sealed.F } }
      }
    };
    var xp = new X(st, 'p', pm, rm), xr = new X(st, 'r', rm, pm);
    var i, m, side, f, s;
    var al = altarOf(duel);
    if (al && al.lie) {                          // the one lie: a fight with rules of its own and none of these (lie7.js)
      R.Lie7.after(duel, res);
      res.tensionBefore = res.tensionAfter = 0; res.over = duel.over; duel.intel = newIntel(); duel.turn++;
      return res;
    }
    if (al) {
      res.doubled = R.Altar.tolls(duel) || R.Altar.rings(duel);
      res.resisted = res.unlearned = res.burned = res.held = false;
      res.waits = R.Lesson7.waits(duel);                       // the move it has seen coming since the last seventh fight
      res.edge = 0;
      res.bet = res.late = null;
      res.wary = R.Altar.wary(duel);
      res.habit = R.Altar.habitMove(duel) === rm ? al.habit.ids[al.habit.i] : null;
      if (al.bet && R.Altar.betOn(duel)) res.bet = { on: al.bet.on, stake: al.bet.stake, won: null };
    }

    if (pm === rm) {
      // ---- clash -------------------------------------------------------------
      res.clash = true;
      xp.clash = xr.clash = true;
      ev.push({ t: 'clash', kind: CLASH_KIND[pm], move: pm, tension: T });
      runHooks('onClash', P, xp);
      runHooks('onClash', RV, xr);
      i = Math.max(xr.cut, xp.toll);
      if (al) i += R.Altar.covers(duel, pm) ? R.Altar.TUNE.COVER : R.Altar.clashes(duel, pm);
      var paid = false;                                          // where he shows that he cannot or will not play one of the three, the answer to the other two can only win or tie: that tie is paid down to the last health, else nearly dead would be the safest place to be
      if (al && !al.soul && !al.sign && !al.play && (st.pre.r.gb > 0 || st.pre.r.sealed.S > 0 || st.pre.r.sealed.G > 0 || st.pre.r.sealed.F > 0)) { i += R.Altar.TUNE.SIGN_TIE; paid = true; }      // a move of his was shut: the answer to the other two can only win or tie
      if (al && al.sign) { i += R.Altar.signTie(duel); paid = !al.soul; }             // a lie you knew about, and still only met
      if (paid) i = Math.min(i, P.hp);
      if (i > 0 && (paid || P.hp > i)) { hurt(st, 'p', i, 'clash'); ev.push({ t: 'dmg', side: 'p', n: i, by: 'clash' }); xp.taken += i; if (P.hp <= 0) lethal(st, 'p', pm, rm); }
      if (T >= TENSION_MAX) {
        // Rupture: 1 damage each (never lethal), tension stays 3. It does NOT seal the move: with a
        // move sealed for both, the two moves left always contain a dominant one and the duel locks.
        res.rupture = true;
        ev.push({ t: 'rupture', move: pm });
        for (i = 0; i < 2 && P.hp > 1 && (RV.hp > 1 || sixOf(duel)); i++) {      // both pay, or nobody does
          side = i === 0 ? 'r' : 'p';
          if (side === 'r' && sixOf(duel)) { al.six.chip = 1; continue; }        // they pay in balance
          f = duel[side];
          if (f.hp > 1) {
            hurt(st, side, 1, 'rupture');
            ev.push({ t: 'dmg', side: side, n: 1, by: 'rupture' });
            if (side === 'p') xp.taken = 1; else xr.taken = 1;
          }
        }
      } else {
        duel.tension = Math.min(TENSION_MAX, T + Math.max(1, xp.pips, xr.pips));
        ev.push({ t: 'tension', n: duel.tension, from: T });
      }
      var volt = !al || duel.over ? 0 : R.Altar.bolts(duel) ? R.Altar.TUNE.BOLT : R.Altar.left(duel, 2) ? R.Altar.TUNE.LEFT.BOLT : 0;
      if (volt > 0) {              // the second tie in a row: the storm decides it. Where it has only come along, every tie
        res.bolt = true; ev.push({ t: 'bolt' });
        i = Math.min(volt, P.hp - 1);
        if (i > 0) { hurt(st, 'p', i, 'bolt'); ev.push({ t: 'dmg', side: 'p', n: i, by: 'bolt' }); xp.taken += i; }
        if (al.places) volt = Math.min(volt, RV.hp - 1);         // in the last stage only your own blow ends it
        if (volt > 0) { hurt(st, 'r', volt, 'bolt'); ev.push({ t: 'dmg', side: 'r', n: volt, by: 'bolt' }); }
        if (RV.hp <= 0) lethal(st, 'r', rm, pm);
      }
      if (al && !duel.over && al.stolen && R.Altar.TUNE.WRENCH_DMG > 0) {   // his hand is full: steel on steel is his loss (nothing legal beats one of his blows)
        hurt(st, 'r', R.Altar.TUNE.WRENCH_DMG, 'wrench');
        ev.push({ t: 'dmg', side: 'r', n: R.Altar.TUNE.WRENCH_DMG, by: 'wrench' });
        if (RV.hp <= 0) lethal(st, 'r', rm, pm);
      }
      runHooks('afterExchange', P, xp);
      runHooks('afterExchange', RV, xr);
      P.results.push('C');
      RV.results.push('C');
    } else {
      // ---- decisive exchange ---------------------------------------------------
      var w = BEATS[pm] === rm ? 'p' : 'r';
      var l = other(w);
      var W = duel[w], L = duel[l];
      var xw = w === 'p' ? xp : xr, xl = w === 'p' ? xr : xp;
      var wm = xw.my;
      var called = callsOf(duel) && intel.called ? intel.called : null;
      res.winner = w;
      xw.won = true;
      xl.lost = true;

      var base = BASE[wm];
      if (al && al.ink) base = R.Weigh7.base(duel, w, pm, rm);        // the Page: as many as it has strokes
      else if (al && w === 'r') base = Math.max(1, base - R.Altar.TUNE.SOFT);      // a long fight: what fills it is the count of the blows, not one of them
      xw.base = xl.base = base;
      var dmg = runDamageHooks('outDamage', W, xw, base);

      if (called && w === 'r' && pm === called) {            // Called Shot lands
        dmg += CALLED_BONUS;
        res.called = 'hit';
        ev.push({ t: 'called', side: 'r', move: called, result: 'hit', n: CALLED_BONUS });
      }

      var hv = altarOf(duel) ? R.Altar.heavy(duel) : 0;       // the third blow of a string
      if (hv > 0) { dmg += hv; ev.push({ t: 'heavy', side: w, n: hv }); }

      if (al) dmg += R.Altar.bonus(duel, res, w, pm);         // an unlearned blow, the wager

      dmg += T;                                               // tension pips
      duel.tension = floorOf(duel);                           // Embers: back to the floor, not to 0
      if (T > 0) ev.push({ t: 'tension', n: duel.tension, from: T, spent: T });
      var room = trialOf(duel) ? R.Trials.bonus(duel, w, wm, xl.my, T) : 0;
      if (room) { dmg += room; ev.push({ t: 'room', side: w, n: room }); }
      var ink = duel.page && R.Pages ? R.Pages.bonus(duel, w, pm, rm) : 0;       // what it wrote about you, or your lie
      if (ink) { dmg += ink; ev.push({ t: 'ink', side: w, n: ink }); }
      if (T >= TENSION_MAX) { res.deathblow = true; ev.push({ t: 'deathblow', side: w }); }

      if (W.status.focus > 0) {                               // winner's focus
        dmg += W.status.focus;
        ev.push({ t: 'status', side: w, id: 'focus', n: 0, op: 'consume', spent: W.status.focus });
        W.status.focus = 0;
      }

      if (res.doubled) dmg *= R.Altar.tuned(duel, 'TOLL_X');            // the bell

      // In the rooms a payoff is never taken from the player: nothing lessens a hit with three pips, or one that the room pays 2 for
      // or more. And a won exchange always cuts.
      var whole = w === 'p' && trialOf(duel) && (T >= TENSION_MAX || room >= 2 || ink > 0);
      xl.raw = dmg;
      if (!whole) dmg = runDamageHooks('inDamage', L, xl, dmg);           // loser's mitigation hooks

      if (!whole && L.status.fortify > 0 && dmg > 0 && !(al && al.ink)) {                  // loser's fortify: consumed by this hit
        var red = Math.min(L.status.fortify, dmg);
        dmg -= red;
        ev.push({ t: 'status', side: l, id: 'fortify', n: 0, op: 'consume', spent: red });
        L.status.fortify = 0;
      }

      dmg = Math.round(dmg);
      if (!(dmg > 0)) dmg = 0;
      if (w === 'p' && trialOf(duel) && dmg < 1) dmg = 1;
      if (al && al.ink) dmg = R.Weigh7.hits(duel, w, pm, rm, res) + T;       // the Page: nothing you or he own counts on paper, only the strokes and what the whole place adds
      if (al && !al.ink && R.Altar.resists(duel, w, pm, res)) {               // the wheel: he has died of this blow before
        dmg = dmg > 0 ? Math.max(1, Math.floor(dmg / 2)) : 0;
        res.resisted = true;
        ev.push({ t: 'resist', move: pm });
      }
      if (al && w === 'p' && res.waits === pm) { dmg = 0; res.resisted = false; res.known = true; ev.push({ t: 'lesson', move: pm }); }      // it is there before you
      if (al && w === 'p' && !res.known && R.Altar.left(duel, 3)) { dmg = al.all ? Math.ceil(dmg / 2) : 0; res.paper = true; R.Altar.used(duel, R.Altar.left(duel, 3)); ev.push({ t: 'paper', move: pm }); }      // it was only made of paper. In the last part of the last stage it is torn in passing, and takes half
      if (al && dmg > R.Altar.TUNE.LEFT.RUBBED && R.Altar.rubbed(duel, w, wm)) { dmg = R.Altar.TUNE.LEFT.RUBBED; res.rubbed = true; ev.push({ t: 'rubbed', side: w, move: wm }); }
      if (al && l === 'p') dmg = Math.min(dmg, R.Altar.cap(al, R.Altar.TUNE.HIT_P));
      if (al && l === 'r' && pm !== 'G' && R.Altar.five(al) === 'G' && dmg > 1) dmg = Math.floor(dmg / 2);      // it has offered: any other blow hardly counts
      if (al && al.word === pm && l === 'r') dmg = Math.min(dmg, R.Karma.TUNE.PROMISED);       // a blow you have told him of never cuts deep
      if (al && al.play && l === 'r') dmg = R.Altar.answers(duel);       // it knows these six: a right answer is worth the same every time
      if (al && al.hunt && l === 'p') dmg = R.Hunt7.touch(al.hunt); else if (al && al.hunt) dmg = Math.min(dmg, R.Hunt7.most(al.hunt, pm));       // the hunt: he has you, or he has not (hunt7.js)
      var cap = al ? R.Altar.cap(al, HIT_CAP) : HIT_CAP;
      if (dmg > cap) {                                        // hit cap
        res.overkill = dmg - cap;
        ev.push({ t: 'overkill', side: l, n: dmg - cap, raw: dmg });
        dmg = cap;
      }

      if (al && l === 'r' && !(res.paper && !al.all)) {
        i = dmg; dmg = R.Altar.lands(duel, dmg, ev); if (dmg < i) res.gated = true;
        if (dmg < i && res.blade === 'p') { al.blades.p[pm]++; res.blade = null; for (i = ev.length - 1; i >= 0; i--) if (ev[i].t === 'cuts_along') ev.splice(i, 1); }      // it would have cut nothing: you keep it
      }
      if (sixOf(duel)) {
        dmg = R.Altar.sixHit(duel, res, w, pm, dmg);
        if (res.six.none) {                                    // nothing was there to cut: the pips stay lit, and one more
          duel.tension = Math.min(TENSION_MAX, Math.max(T, duel.tension) + R.Altar.TUNE.NONE);
          if (duel.tension > T) ev.push({ t: 'tension', n: duel.tension, from: T });
        }
      }

      hurt(st, l, dmg, 'exchange');
      xw.dealt = xl.taken = dmg;
      xw.dmg = xl.dmg = dmg;
      ev.push({ t: 'dmg', side: l, n: dmg, by: 'exchange', move: wm, base: base, tension: T });

      if (L.hp <= 0) lethal(st, l, xl.my, xl.their);

      if (wm === 'F' && L.hp > 0 && !res.resisted && !res.known && !res.paper && !(res.six && res.six.none)) {          // Feint beat Guard: guard break (not on a guard that knows it)
        if (applyStatus(st, l, 'guardBroken', 1)) { xw.brokeFoe = true; xl.brokeSelf = true; }
      }
      if (called && w === 'p' && pm !== called) {             // Called Shot missed: the Rival staggers
        res.called = 'miss';
        ev.push({ t: 'called', side: 'r', move: called, result: 'miss' });
        if (RV.hp > 0 && applyStatus(st, 'r', 'guardBroken', 1)) { xp.brokeFoe = true; xr.brokeSelf = true; }
      }

      if (al && w === 'p' && wm === 'G' && R.Altar.hand(duel, 'G')) heal(st, 'p', R.Altar.TUNE.HAND_G);
      runHooks('afterExchange', W, xw);                       // winner first
      if (L.hp > 0) runHooks('afterExchange', L, xl);
      if (res.known && (i = Math.min(R.Lesson7.TUNE.RIPOSTE, P.hp - 1)) > 0) { hurt(st, 'p', i, 'lesson'); ev.push({ t: 'dmg', side: 'p', n: i, by: 'lesson' }); }
      W.results.push('W');
      L.results.push('L');
    }

    if (al && !duel.over) {                                   // the late mirror
      var lb = R.Altar.lateBlow(duel, rm), ln = R.Altar.left(duel, 7) ? R.Altar.TUNE.LEFT.LATE : R.Altar.tuned(duel, 'LATE');
      if (lb) {
        res.late = lb;
        ev.push({ t: 'late', move: lb.move, result: lb.result });
        side = lb.result === 'W' ? 'r' : lb.result === 'L' ? 'p' : null;
        if (side === 'r' && duel.altar.act === 4 && res.winner === 'r') ln = 0;                   // in the last stage it wins nothing for you that you have just lost
        if (side === 'r' && R.Altar.left(duel, 7)) ln = Math.min(ln, RV.hp - 1);                 // nor does the pane that came along end him: that blow is yours
        if (side === 'p') ln = Math.min(ln, P.hp - 1, R.Altar.TUNE.HIT_P - res.dmgP);        // it cannot kill you
        if (side && ln > 0) {
          hurt(st, side, ln, 'late');
          ev.push({ t: 'dmg', side: side, n: ln, by: 'late' });
          if (side === 'r' && RV.hp <= 0) lethal(st, 'r', rm, pm);
        }
      }
    }

    if (trialOf(duel)) R.Trials.strike(duel, res, function (n) {          // the heavy blow it has been gathering
      hurt(st, 'p', n, 'art');
      ev.push({ t: 'dmg', side: 'p', n: n, by: 'art' });
      if (P.hp <= 0) lethal(st, 'p', pm, rm);
    });

    P.moves.push(pm);
    RV.moves.push(rm);

    // ---- end of turn: timers tick, expiries are announced --------------------
    for (i = 0; i < 2; i++) {
      side = i === 0 ? 'p' : 'r';
      s = duel[side].status;
      var gb0 = st.pre[side].gb > 0 ? st.pre[side].gb - 1 : 0;   // what it would be with nothing new
      if (s.guardBroken > 0) {
        s.guardBroken--;
        if (s.guardBroken === 0 && st.pre[side].gb > 0) ev.push({ t: 'status', side: side, id: 'guardBroken', n: 0, op: 'expire' });
      }
      var inflicted = s.guardBroken - gb0;
      if (inflicted < 0) inflicted = 0;
      if (side === 'p') res.brokenP = inflicted; else res.brokenR = inflicted;
      for (var j = 0; j < MOVES.length; j++) {
        m = MOVES[j];
        if (s.sealed[m] > 0) {
          s.sealed[m]--;
          if (s.sealed[m] === 0 && st.pre[side].sealed[m] > 0) ev.push({ t: 'status', side: side, id: 'sealed', move: m, n: 0, op: 'expire' });
        }
      }
    }
    if (altarOf(duel)) R.Altar.after(duel, res, st.strain);
    if (trialOf(duel)) R.Trials.after(duel, res);
    res.guardBreak = res.brokenP > 0 ? 'p' : (res.brokenR > 0 ? 'r' : null);
    res.tensionAfter = duel.tension;
    res.over = duel.over;
    duel.intel = newIntel();
    duel.turn++;
    return res;
  }

  function coerce(duel, side, m, notes) {
    var lg = legal(duel, side);
    if (lg.indexOf(m) >= 0) return m;
    notes.push({ t: 'note', side: side, text: 'illegal move replaced', move: m });
    return lg[0];
  }

  // opts.unchecked: resolve the cell even if a move is illegal (used by tests to compare with payoff).
  function resolve(duel, pm, rm, opts) {
    if (duel.over) return emptyResult(duel, pm, rm);
    var notes = [];
    if (!(opts && opts.unchecked)) {
      pm = coerce(duel, 'p', pm, notes);
      rm = coerce(duel, 'r', rm, notes);
    } else {
      if (MOVES.indexOf(pm) < 0) pm = legal(duel, 'p')[0];
      if (MOVES.indexOf(rm) < 0) rm = legal(duel, 'r')[0];
    }
    var res = doResolve(duel, pm, rm);
    if (notes.length) res.events = notes.concat(res.events);
    return res;
  }

  // Complete value of each cell to the Rival, simulated on a copy through doResolve().
  function payoff(duel) {
    var out = { S: { S: 0, G: 0, F: 0 }, G: { S: 0, G: 0, F: 0 }, F: { S: 0, G: 0, F: 0 } };
    if (duel.over) return out;
    var saved = duel.pendingEvents;
    duel.pendingEvents = null;                  // not needed by the simulation; skip copying it
    var i, j, c, r, v;
    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        c = clone(duel);
        c.pendingEvents = [];
        r = doResolve(c, MOVES[j], MOVES[i]);
        v = r.dmgP - r.dmgR + r.healR - r.healP + BREAK_VALUE * (r.brokenP - r.brokenR);
        if (r.six) v += r.dmgR - R.Altar.TUNE.V_FELL * r.dmgR - (r.six.none ? R.Altar.TUNE.V_NONE : 0);     // counted in ghosts, not in health
        if (r.poiseP !== undefined) v += R.Altar.TUNE.V_STRAIN * (r.poiseP - r.poiseR) + (c.altar.stolen ? R.Altar.TUNE.V_HOLD : 0);
        if (c.altar && c.altar.str) v -= BREAK_VALUE * ((c.altar.str.open || 0) - (duel.altar.str.open || 0));   // it opens when the string ends
        if (c.altar && !c.over) v += R.Weigh7.value(c);
        if (trialOf(c)) v += R.Trials.value(duel.trial, c);
        if (c.over === 'r') v += LETHAL_VALUE;  // the cell kills the player
        if (c.over === 'p') v -= LETHAL_VALUE;  // the cell kills the Rival
        out[MOVES[i]][MOVES[j]] = v;
      }
    }
    duel.pendingEvents = saved;
    return out;
  }

  // Spend a charge of a player active. The scene performs the reveal / random pick.
  function useActive(duel, boonId) {
    var f = duel && duel.p, b = boonOf(boonId);
    if (!f || !b || !b.active || duel.over) return { ok: false, kind: b && b.active ? b.active.kind : null, left: 0 };
    var left = f.charges[boonId] || 0;
    if (f.boons.indexOf(boonId) < 0 || left <= 0) return { ok: false, kind: b.active.kind, left: 0 };
    if (b.active.kind === 'coin' && duel.intel && duel.intel.coin) return { ok: false, kind: 'coin', left: left };
    f.charges[boonId] = left - 1;
    if (!duel.intel) duel.intel = newIntel();
    if (b.active.kind === 'coin') duel.intel.coin = true;
    return { ok: true, kind: b.active.kind, left: left - 1 };
  }

  // Which passive information displays are live for the player this turn.
  function info(duel) {
    var b = duel.p.boons, c = duel.p.counters;
    var tally = b.indexOf('liars_tally') >= 0;
    return {
      ledger: b.indexOf('stolen_ledger') >= 0,
      tally: tally,
      coinTurn1: b.indexOf('relic_liars_coin') >= 0 && duel.turn === 1,
      tallyHonest: tally ? (c.tally_honest || 0) : 0,
      tallyLie: tally ? (c.tally_lie || 0) : 0
    };
  }

  R.Combat = {
    HIT_CAP: HIT_CAP,
    newFighter: newFighter,
    newDuel: newDuel,
    legal: legal,
    ctx: ctx,
    floorOf: floorOf,
    callsOf: callsOf,
    payoff: payoff,
    beginTurn: beginTurn,
    resolve: resolve,
    strike: strike,
    useActive: useActive,
    info: info,
    isLow: isLow,
    clone: clone
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
