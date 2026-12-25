// SHOW ME MY RIVAL 2.0 - R.Rule: the shared rule "six blows" (pure, plain-JSON state, no DOM, no clock, no random).
// One fight is one object F. A room or a form of fight 7 adds one SENTENCE: an object of hooks registered under an
// id with R.Rule.sentence(id, hooks). F stores only the id, so F stays JSON and can be saved, cloned and replayed.
(function (R) {
  'use strict';
  var SENT = {};

  function other(side) { return side === 'p' ? 'r' : 'p'; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sent(F) { return (F.sentence && SENT[F.sentence]) || null; }
  function hook(F, name, a, b) { var s = sent(F); return s && s[name] ? s[name](F, a, b) : undefined; }

  function makeHand(kinds) {
    var out = [];
    for (var i = 0; i < kinds.length; i++) out.push({ k: kinds[i], spent: false, bonus: 0 });
    return out;
  }
  function fighter(hp, kinds, o) {
    o = o || {};
    return { hp: Math.min(o.hp || hp, o.max || o.hp || hp), max: o.max || o.hp || hp, slots: o.slots ? clone(o.slots) : makeHand(o.hand || kinds),
      thrown: 0, tears: { S: (o.tears && o.tears.S) || 0, G: (o.tears && o.tears.G) || 0, F: (o.tears && o.tears.F) || 0 }, marks: { S: (o.marks && o.marks.S) || 0, G: (o.marks && o.marks.G) || 0, F: (o.marks && o.marks.F) || 0 } };
  }

  // opts: { id, sentence, cfg:{overrides}, p:{hp,max,marks,slots,hand}, r:{...}, room:{...} }
  function newFight(opts) {
    opts = opts || {};
    var cfg = clone(R.Cfg), k;
    if (opts.cfg) for (k in opts.cfg) cfg[k] = opts.cfg[k];
    var F = { v: 1, id: opts.id || 'fight', sentence: opts.sentence || null, cfg: cfg, turn: 0, pot: 0,
      p: fighter(cfg.hpP, cfg.hand, opts.p), r: fighter(cfg.hpR, cfg.hand, opts.r),
      room: opts.room ? clone(opts.room) : {}, over: null, last: null };
    hook(F, 'setup');
    return F;
  }

  function live(F, side) { var n = 0, s = F[side].slots; for (var i = 0; i < s.length; i++) if (!s[i].spent) n++; return n; }
  function left(F, side, k) { var n = 0, s = F[side].slots; for (var i = 0; i < s.length; i++) if (!s[i].spent && s[i].k === k) n++; return n; }

  // What this blow hits for if it lands now, without the tie bonus. A fact both fighters can see.
  function weight(F, side, slot) {
    if (typeof slot === 'string') return weightOf(F, side, slot);
    var f = F[side], s = f.slots[slot], c = F.cfg;
    var w = c.base + c.ramp * f.thrown + (live(F, side) === 1 ? c.lastBonus : 0) + c.mark * (f.marks[s.k] || 0) + (s.bonus || 0) - c.tear * (f.tears[s.k] || 0);
    if (f.edge) w += (f.thrown === 0 ? f.edge.first || 0 : 0) + (live(F, side) === 1 ? f.edge.last || 0 : 0);   // what the fire gave this fighter for one fight (the book)
    if (w < 1) w = 1;
    var h = hook(F, 'weight', { side: side, slot: slot, k: s.k, w: w });
    return typeof h === 'number' ? h : w;
  }
  // The slot a side throws when it names a kind: the heaviest live blow of that kind, the first one on a tie.
  function slotOf(F, side, k) {
    var h = hook(F, 'slot', { side: side, k: k }); if (typeof h === 'number' && h >= 0) return h;      // a sentence may name the slot
    if (lets(F, side, k)) return k;               // a kind he would let go for: the letter stands for the blow (resolve and weight take it)
    var s = F[side].slots, best = -1, bw = -1e9;
    for (var i = 0; i < s.length; i++) if (!s[i].spent && s[i].k === k) { var w = weight(F, side, i); if (w > bw) { bw = w; best = i; } }
    return best;
  }
  // LET GO (rule sheet 13): a fighter with cfg.letAt blows or fewer left may drop them and throw a kind he does not hold
  // as the first blow of a fresh hand. Naming a kind he holds throws that blow; naming another lets go, for cfg.letCost
  // health, never below 1. cfg.letGo = false switches it off; a sentence forbids it with the hook
  // letgo(F, { side, slot, k }) -> false, asked for every blow he would drop (a blow that must be thrown).
  function mayLet(F, side) {
    var n = live(F, side), s = F[side].slots, i;
    if (!F.cfg.letGo || n < 1 || n > F.cfg.letAt) return false;
    if (side === 'r' && F.cfg.letHis >= 0 && (F.r.letGone || 0) >= F.cfg.letHis) return false;            // he has used his up
    for (i = 0; i < s.length; i++) if (!s[i].spent && hook(F, 'letgo', { side: side, slot: i, k: s[i].k }) === false) return false;
    return true;
  }
  // What letting go costs this side now.
  function letPrice(F, side) { return Math.max(0, Math.min(F[side].edge && typeof F[side].edge.let === 'number' ? F[side].edge.let : F.cfg.letCost || 0, F[side].hp - 1)); }
  // Would naming kind k now be a letting go?
  function holds(F, side, k) { var s = F[side].slots; for (var i = 0; i < s.length; i++) if (s[i].k === k) return true; return false; }
  function lets(F, side, k) { return left(F, side, k) === 0 && holds(F, side, k) && mayLet(F, side); }
  function can(F, side, k) { return legal(F, side).indexOf(k) >= 0; }
  // What kind k would hit for if thrown now, letting go included (without the tie bonus).
  function weightOf(F, side, k) { if (!lets(F, side, k)) return weight(F, side, slotOf(F, side, k)); var C = clone(F); refill(C, side); return weight(C, side, slotOf(C, side, k)); }
  // Kinds a side may throw now. A sentence may narrow them (hook legal) but never to nothing.
  function legal(F, side) {
    var out = [], i;
    for (i = 0; i < 3; i++) if (left(F, side, R.MOVES[i]) > 0) out.push(R.MOVES[i]);
    if (mayLet(F, side)) for (i = 0; i < 3; i++) if (out.indexOf(R.MOVES[i]) < 0 && holds(F, side, R.MOVES[i])) out.push(R.MOVES[i]);   // LET GO: any other kind, from a fresh hand
    var h = hook(F, 'legal', { side: side, kinds: out });
    return (h && h.length) ? h : out;
  }
  // Who takes the exchange if both throw kind k now: 'p', 'r' or null (even: nobody is hurt, the tie bonus grows).
  function tieWinner(F, k) {
    var c = F.cfg, h = hook(F, 'tie', { k: k });
    if (h === 'p' || h === 'r' || h === 'even') return h === 'even' ? null : h;
    if (c.tieFirst === 'fewer') { var a = left(F, 'p', k), b = left(F, 'r', k); if (a < b) return 'p'; if (b < a) return 'r'; }
    if (F.p.edge && F.p.edge.tie > 0) return 'p';      // taken at the fire: the next few even ties are yours (resolve counts them down)
    if (c.tieSecond === 'health') { var sp = F.p.hp * F.r.max, sr = F.r.hp * F.p.max; if (sp < sr) return 'p'; if (sr < sp) return 'r'; }   // the smaller share of his own health (rule sheet 5)
    return null;
  }
  // The same as a fact for the screen: if either would have to let go to throw k, his hand is counted as the fresh one.
  function tieShown(F, k) {
    var a = lets(F, 'p', k), b = lets(F, 'r', k), C = F;
    if (a || b) { C = clone(F); if (a) refill(C, 'p'); if (b) refill(C, 'r'); }
    return tieWinner(C, k);
  }
  function tieWhy(F, k) {
    var c = F.cfg;
    if (c.tieFirst === 'fewer' && left(F, 'p', k) !== left(F, 'r', k)) return 'fewer';
    if (c.tieSecond === 'health' && F.p.hp * F.r.max !== F.r.hp * F.p.max) return 'health';
    return F.p.edge && F.p.edge.tie > 0 ? 'edge' : 'even';
  }

  function refill(F, side) {
    var s = F[side].slots;
    for (var i = 0; i < s.length; i++) s[i].spent = false;
    F[side].thrown = 0;
  }
  // A tear never removes a blow (rule sheet v2): both blows of that kind hit cfg.tear less, never below 1.
  function tear(F, side, k, ev) {
    if (typeof k === 'number') k = F[side].slots[k].k;
    F[side].tears[k] = (F[side].tears[k] || 0) + 1;
    if (ev) ev.push({ t: 'tear', side: side, k: k, n: F[side].tears[k] });
    return true;
  }
  function mend(F, side, k) { var t = F[side].tears; if (k) { if (t[k] > 0) { t[k]--; return k; } return null; } for (var i = 0; i < 3; i++) if (t[R.MOVES[i]] > 0) { t[R.MOVES[i]]--; return R.MOVES[i]; } return null; }
  function hurt(F, side, n, ev, why) {
    if (n <= 0) return 0;
    var f = F[side], floor = hook(F, 'floor', { side: side, dmg: n, why: why || 'hit' }) || 0;
    var to = Math.max(floor, f.hp - n), d = f.hp - to;
    f.hp = to;
    if (ev) ev.push({ t: 'hurt', side: side, n: d, why: why || 'hit' });
    return d;
  }
  function heal(F, side, n, ev) {
    var f = F[side], to = Math.min(f.max, f.hp + n), d = to - f.hp;
    f.hp = to;
    if (d > 0 && ev) ev.push({ t: 'heal', side: side, n: d });
    return d;
  }

  // One exchange. pm and rm are kinds ('S','G','F') or slot numbers. Changes F and returns the result:
  // { turn, p:{k,slot,w}, r:{k,slot,w}, won:'p'|'r'|null, why:'beats'|'fewer'|'health'|'even'|<sentence's word>,
  //   dmg, pot (the tie bonus used), potNow, last:{p,r} (was it the last blow of the hand), ev:[events in order], over }
  // Events: {t:'hurt',side,n,why} {t:'heal',side,n} {t:'pot',n} {t:'tear',side,k,n} {t:'refill',side}
  //         {t:'ko',side} and whatever a sentence adds ({t:'room', ...}).
  function resolve(F, pm, rm) {
    if (F.over) return null;
    var lastWas = { p: live(F, 'p') === 1, r: live(F, 'r') === 1 }, lg = { p: false, r: false };
    if (typeof pm !== 'number' && lets(F, 'p', pm)) { refill(F, 'p'); lg.p = true; F.p.letGone = (F.p.letGone || 0) + 1; }
    if (typeof rm !== 'number' && lets(F, 'r', rm)) { refill(F, 'r'); lg.r = true; F.r.letGone = (F.r.letGone || 0) + 1; }
    var ps = typeof pm === 'number' ? pm : slotOf(F, 'p', pm), rs = typeof rm === 'number' ? rm : slotOf(F, 'r', rm);
    var P = F.p.slots[ps], Q = F.r.slots[rs];
    if (!P || !Q || P.spent || Q.spent) throw new Error('rule: that blow is not in the hand');
    var res = { turn: ++F.turn, p: { k: P.k, slot: ps, w: weight(F, 'p', ps) }, r: { k: Q.k, slot: rs, w: weight(F, 'r', rs) },
      won: null, why: 'even', dmg: 0, pot: 0, potNow: 0, last: { p: lastWas.p && !lg.p, r: lastWas.r && !lg.r }, let: lg, ev: [], over: null };
    if (lg.p) res.ev.push({ t: 'letgo', side: 'p' }); if (lg.r) res.ev.push({ t: 'letgo', side: 'r' });
    if (lg.p) hurt(F, 'p', letPrice(F, 'p'), res.ev, 'letgo'); if (lg.r) hurt(F, 'r', letPrice(F, 'r'), res.ev, 'letgo');
    if (P.k === Q.k) { res.won = tieWinner(F, P.k); res.why = res.won ? tieWhy(F, P.k) : 'even'; if (res.won === 'p' && res.why === 'edge') F.p.edge.tie--; }
    else { res.won = R.BEATS[P.k] === Q.k ? 'p' : 'r'; res.why = 'beats'; }
    hook(F, 'before', res);                       // a sentence may change res.won / res.why here
    if (res.won) {
      var w = res.won, l = other(w);
      res.pot = F.pot; res.dmg = res[w].w + F.pot; F.pot = 0;
      hook(F, 'hit', res);                        // a sentence may change res.dmg, or push events of its own
      if (res.dmg > 0) {
        res.force = res.dmg; res.dmg = hurt(F, l, res.dmg, res.ev, 'hit');
        if (F.cfg.tearAt && res.dmg >= F.cfg.tearAt && F[l].hp > 0) { tear(F, l, res[l].k, null); res.torn = { side: l, k: res[l].k }; }
      }
    } else {
      F.pot = Math.min(F.cfg.tieCap, F.pot + F.cfg.tieStep);
      res.ev.push({ t: 'pot', n: F.pot });
    }
    res.potNow = F.pot;
    P.spent = true; Q.spent = true; F.p.thrown++; F.r.thrown++;
    if (res.torn) res.ev.push({ t: 'tear', side: res.torn.side, k: res.torn.k, n: F[res.torn.side].tears[res.torn.k] });
    hook(F, 'after', res);                        // room state moves here; may hurt, heal, tear, push events
    if (live(F, 'p') === 0) { refill(F, 'p'); res.ev.push({ t: 'refill', side: 'p' }); }
    if (live(F, 'r') === 0) { refill(F, 'r'); res.ev.push({ t: 'refill', side: 'r' }); }
    if (F.r.hp <= 0 || F.p.hp <= 0) {
      var winner = F.r.hp <= 0 ? 'p' : 'r';       // if both fall in one exchange, the player has won
      F.over = { winner: winner, finisher: res[winner].k, turn: F.turn, by: res.won === winner ? 'blow' : 'room' };
      res.ev.push({ t: 'ko', side: other(winner) });
    }
    res.over = F.over;
    F.last = { p: res.p.k, r: res.r.k, won: res.won, why: res.why, dmg: res.dmg };
    return res;
  }

  // The same exchange on a copy: what would happen, F untouched. For bots, the Rival's mind and button previews.
  function peek(F, pm, rm) { var C = clone(F); var res = resolve(C, pm, rm); res.F = C; return res; }

  R.Rule = {
    sentence: function (id, hooks) { hooks.id = id; SENT[id] = hooks; return hooks; },
    sentences: SENT, sentenceOf: sent,
    newFight: newFight, resolve: resolve, peek: peek, clone: clone, other: other,
    weight: weight, weightOf: weightOf, slotOf: slotOf, legal: legal, lets: lets, letPrice: letPrice, can: can, live: live, left: left, tieWinner: tieWinner, tieShown: tieShown, tieWhy: tieWhy,
    hurt: hurt, heal: heal, tear: tear, mend: mend, refill: refill, makeHand: makeHand
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
