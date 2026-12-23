// SHOW ME MY RIVAL — the seventh fight's rules (R.Altar): balance, strings under a law, the thief, the open mind,
// the finishers. Pure (no DOM, no Date, no Math.random). Design and contract: SEVENTH.md §1-2.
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
    CLASH: 1,                         // strain on both from a clash
    RECOVER: 1,                       // strain the winner sheds
    MAX_P: [0, 9, 9, 9, 9],           // the player's posture, by act
    MAX_R: [0, 5, 6, 6, 8],           // the Rival's posture, by act
    STAGGER: 3,                       // damage when the player's posture breaks (never lethal)
    HEAVY: 1,                         // extra damage on the third blow of a string
    REST: { one_lie: 2, one_truth: 2, no_repeat: 2, echo: 2 },   // single exchanges after each string
    REST_IN: [0, 0, 0, 0, 1],         // single exchanges before an act's first string
    GRAB: 3,                          // the thief takes again at the start of the third turn after a return (two free turns)
    CUT_HP: 2,                        // finisher S: health its next act starts without
    CUT_POISE: 3,                     // finisher F: strain its next act starts with
    FORTIFY: 1,                       // finisher G when there is nothing to heal
    // Where the lie (one_lie) or the truth (one_truth) sits: equilibrium of the string game, then a lean on trust.
    SPOT: { one_lie: [0.33, 0.37, 0.30], one_truth: [0.34, 0.26, 0.40] },
    LEAN: 3.0,                        // how hard its estimate of the player's trust tilts those weights
    SPOT_MIN: 0.15,                   // no blow is ever below this: the spot cannot be known
    WRENCH: true,                     // act III: a clash tears the stolen move back too, not only a win
    V_HOLD: 0.8,                      // payoff value of still holding a stolen move
    WARY: 0.4,                        // share of its nerve (exploit) it keeps on a lie the law has already given away
    V_STRAIN: 0.35                    // payoff value of one point of strain
  };
  // =====================================================================================

  // Order = the order they are earned in.
  var LAWS = [{ id: 'one_lie' }, { id: 'one_truth' }, { id: 'no_repeat' }, { id: 'echo' }];
  var SHOWN = { one_lie: [true, true, true], one_truth: [true, true, true], no_repeat: [false, false, false], echo: [true, true, false] };
  var HOLD = 99;                      // rest after the one string an act without a law may open with

  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function lawIndex(id) { for (var i = 0; i < LAWS.length; i++) if (LAWS[i].id === id) return i; return -1; }
  function int(v, d) { return typeof v === 'number' && isFinite(v) ? Math.floor(v) : d; }
  function copy(o) { var c = {}, k; for (k in o) c[k] = o[k]; return c; }

  // o: { act, law, stolen, rP (strain he starts with), open, first ('S' | 'G' | null: the remembered ending), shut (the
  // finisher closed for this act) }
  function make(o) {
    o = o || {};
    var act = Math.max(1, Math.min(4, int(o.act, 1)));
    var first = o.first === 'S' || o.first === 'G' ? o.first : null;
    var law = lawIndex(o.law) >= 0 && (act === 2 || act === 4 || first === 'S') ? o.law : null;
    var mr = TUNE.MAX_R[act];
    return {
      act: act,
      poise: { p: 0, r: Math.max(0, Math.min(mr - 1, int(o.rP, 0))) }, max: { p: TUNE.MAX_P[act], r: mr },
      law: law, str: null, rest: TUNE.REST_IN[act],
      stolen: act === 3 && isMove(o.stolen) ? o.stolen : null, grab: act === 3 ? TUNE.GRAB : 0,
      last: act === 3 && isMove(o.stolen) ? o.stolen : null,
      open: o.open !== undefined ? !!o.open : act === 4,
      first: first, shut: isMove(o.shut) ? o.shut : null, fin: null
    };
  }

  // Can this stored altar be played? (R.Run.repairRun restarts the fight when it cannot.)
  function sane(a) {
    if (!a || typeof a !== 'object' || !a.poise || !a.max) return false;
    if (!(a.act >= 1 && a.act <= 4) || !(a.max.p > 0) || !(a.max.r > 0) || !(a.poise.p >= 0) || !(a.poise.r >= 0)) return false;
    if (a.law !== null && lawIndex(a.law) < 0) return false;
    if (a.stolen !== null && !isMove(a.stolen)) return false;
    var s = a.str, i;
    if (s === null) return true;
    if (!s || lawIndex(s.law) < 0 || !Array.isArray(s.beats) || s.beats.length !== 3 || !(s.i >= 0 && s.i <= 2)) return false;
    for (i = 0; i < 3; i++) if (!s.beats[i] || !isMove(s.beats[i].move) || !isMove(s.beats[i].tell) || !s.beats[i].pred) return false;
    return true;
  }

  // ---------------------------------------------------------------- the thief

  // Called by R.Combat.beginTurn once per turn. He takes the move the player last won with.
  function onTurn(duel) {
    var a = duel.altar, ev = [], ps, rs;
    if (!a || a.act !== 3 || a.stolen || duel.over) return ev;
    if (a.grab > 0) a.grab--;
    if (a.grab > 0 || !a.last) return ev;
    ps = duel.p.status; rs = duel.r.status;
    if (ps.guardBroken > 0 || rs.guardBroken > 0) return ev;      // not over a broken guard: both need two moves
    a.stolen = a.last;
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
    return !!(a && !duel.over && a.law && !a.str && !(a.rest > 0) && whole(duel.r) && !(duel.p.status.guardBroken > 0));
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
    var a = duel.altar, s;
    if (a && !a.str && stringDue(duel)) sealString(duel, brain, q);
    if (a && a.str) return blow(duel, q.legalP);
    if (a && a.first === 'G' && duel.turn === 1) { q = copy(q); q.honest = true; }    // he bows: the first stance is true
    s = brain.commit(q);
    s.beat = null;
    s.shown = !q.noTell;
    return s;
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
      return { law: null, i: 0, n: 0, tells: [null, null, null], shown: [false, false, false], past: [], sure: null, out: legal,
               bow: !!(a && a.first === 'G' && duel.turn === 1) };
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
    return { law: s.law, i: s.i, n: 3, tells: tells, shown: shown, past: past, sure: out.length === 1 ? out[0] : null, out: out, bow: false };
  }

  // Act IV: what he thinks the player will do with this blow. It is the very prediction his seal was made with.
  function mind(duel, sealed) {
    var a = duel.altar;
    return a && a.open && sealed && sealed.pred ? { S: sealed.pred.S, G: sealed.pred.G, F: sealed.pred.F } : null;
  }

  // Extra damage for whoever loses this exchange.
  function heavy(duel) { var s = duel.altar && duel.altar.str; return s && s.i === 2 ? TUNE.HEAVY : 0; }

  // ---------------------------------------------------------------- after an exchange

  // Called at the end of R.Combat's resolve, after the timers have ticked. Deterministic, and touches only its own duel:
  // payoff() runs it on clones. extra = { p, r }: strain from guard breaks the theft turned aside.
  function after(duel, res, extra) {
    var a = duel.altar, ev = res.events, T = TUNE, w = res.winner, dp, dr, s, st;
    if (!a) return;
    s = a.str;
    res.beat = s ? s.i : null;
    res.heavy = !!(s && s.i === 2);
    a.first = a.first === 'G' ? null : a.first;

    if (duel.over !== 'r') {                                      // a dead player has no posture to speak of
      dp = w === 'r' ? T.STRAIN[res.rm] : w === 'p' ? -T.RECOVER : T.CLASH;
      dr = w === 'p' ? T.STRAIN[res.pm] : w === 'r' ? -T.RECOVER : T.CLASH;
      if (extra) { dp += extra.p; dr += extra.r; }
      dp = Math.max(-a.poise.p, dp);
      dr = Math.max(-a.poise.r, dr);
      a.poise.p += dp;
      a.poise.r += dr;
      res.poiseP = dp;
      res.poiseR = dr;
      if (dp) ev.push({ t: 'poise', side: 'p', n: dp });
      if (dr) ev.push({ t: 'poise', side: 'r', n: dr });
      if (!duel.over && a.poise.r >= a.max.r) {                   // his breaks first: ties favour the player
        a.poise.r = a.max.r;
        duel.over = 'p';
        res.finish = 'poise';
        ev.push({ t: 'poise_break', side: 'r' });
      }
      if (!duel.over && a.poise.p >= a.max.p) stagger(duel, res);
    }

    if (s) {
      if (duel.over) a.str = null;
      else if (duel.r.status.guardBroken > 0) { ev.push({ t: 'string_cut' }); endString(a); }
      else if (s.i >= 2) { ev.push({ t: 'string_end' }); endString(a); }
      else s.i++;
    } else if (a.rest > 0) a.rest--;

    if (a.act === 3) {
      // Only a win would leave the player stuck: with two moves each, he can sit on the one nothing legal beats and
      // the equilibrium win rate is 8-12% a turn. Steel on steel also shakes it loose.
      if (w === 'p') a.last = res.pm;
      if (a.stolen && (w === 'p' || (w === null && T.WRENCH))) {
        st = a.stolen;
        a.stolen = null;
        a.grab = T.GRAB;
        ev.push({ t: 'return', move: st });
      }
    }
  }
  function endString(a) {
    a.str = null;
    a.rest = TUNE.REST[a.law];
    if (a.act !== 2 && a.act !== 4) { a.law = null; a.first = null; a.rest = HOLD; }   // the one string of a furious act I
  }
  function stagger(duel, res) {
    var a = duel.altar, p = duel.p, ev = res.events, n = Math.min(TUNE.STAGGER, p.hp - 1), s = p.status, i, open = 0;
    a.poise.p = 0;
    res.stagger = true;
    ev.push({ t: 'poise_break', side: 'p' });
    if (n > 0) {
      p.hp -= n;
      duel.tally.lostP += n;
      res.dmgP += n;
      ev.push({ t: 'dmg', side: 'p', n: n, by: 'stagger' });
    }
    if (a.stolen) return;                                         // the theft already left only two moves
    if (p.boons.indexOf('iron_oath') >= 0 && !p.counters.iron_oath) {   // it negates the first broken guard, this one too
      p.counters.iron_oath = 1;
      ev.push({ t: 'boon', side: 'p', id: 'iron_oath' });
      return;
    }
    if (s.guardBroken < 1) {
      s.guardBroken = 1;
      res.brokenP += 1;
      ev.push({ t: 'status', side: 'p', id: 'guardBroken', n: 1, op: 'add' });
    }
    for (i = 0; i < 3; i++) if (MOVES[i] !== 'G' && !(s.sealed[MOVES[i]] > 0)) open++;
    if (open < 2) { s.sealed.S = 0; s.sealed.F = 0; }             // a broken guard outranks seals, as in R.Combat
  }

  // ---------------------------------------------------------------- finishers

  // The finisher used on an act the last time is closed for it this time ("not twice"). Act IV closes nothing.
  function finishers(meta, act) {
    var f = meta && meta.altar && meta.altar.fin, shut = act >= 1 && act <= 3 && f ? f[act] : null;
    return { S: shut !== 'S', G: shut !== 'G', F: shut !== 'F' };
  }
  // A choice made legal: a closed or missing one is G, else S.
  function choose(m, shut) { return isMove(m) && m !== shut ? m : shut !== 'G' ? 'G' : 'S'; }
  // Stores the finisher of the act that just ended. Returns the one that counts.
  function finish(duel, m) {
    var a = duel && duel.altar;
    if (!a) return null;
    a.fin = choose(m, a.shut);
    return a.fin;
  }

  R.Altar = {
    LAWS: LAWS, TUNE: TUNE, SHOWN: SHOWN,
    lawIndex: lawIndex, make: make, sane: sane, onTurn: onTurn, denied: denied, stringDue: stringDue, seal: seal, known: known, mind: mind,
    heavy: heavy, after: after, finishers: finishers, choose: choose, finish: finish
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
