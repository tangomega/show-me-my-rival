// SHOW ME MY RIVAL 2.0 - the duel's sentence (pure): "What hits you is yours."
// The form of fight 7 for a player who mostly spared him. On top of the shared rule:
//   A blow of your own that lands leaves your hand. The one it hit holds it beside his own six, 2 heavier, and may
//   throw it once. Thrown, it goes home (it is back with its owner's next hand). Until then its owner's hands are
//   one blow short. Each holds one at a time: a new one sends the old one home.
//   A held blow is not part of the hand it sits beside: that hand counts its own blows only (how heavy the next blow
//   is, when the last one comes, when all come back), and the held blow weighs what the next own blow weighs, plus 2.
// At half health each fighter falls, once a stage. The blow that fells hits in full, but it never kills. The one
// standing then holds (pays some of his own health to get the other up; only a blow fells, paying never does) or cuts
// (R.Duel.thumb). A cut is owed back: the next blow of the one who was cut that lands hits that much harder, and he
// no longer pays for the one who cut. Nothing is asked of a bot: if no choice was made before the next exchange, the
// one standing held. The Rival always holds.
// A tie that the count of blows does not decide goes to whoever has the smaller SHARE of his health left, so that
// equal fighters with bars of different length start even.
// F.room = { lent, pay, cut, teach, open:{p,r}, fell:{p,r}, down, cuts:{p,r}, owed:{p,r}, paid:{p,r}, moved:{p,r}, homed }
// Slots gain { from:'p'|'r' } while they are held by the other side, and keep their own bonus in `hb`.
(function (R) {
  'use strict';
  // A stage may change ONE thing about the loan (F.room, all off by default):
  //   keep 1: a held blow that is thrown and does not land stays with its holder (spent, back with his next hand). Only landing sends it home.
  //   grow n: a held blow gets n heavier after every exchange in which it was not thrown.
  //   hold n: how many blows of the other each may hold at a time (1).
  //   take 1: a Guard that stops a Strike takes that Strike (the loser's blow goes over) and stays in its own hand.
  //   choose 1: the one who is hit takes any live blow of the hitter's hand he likes, not the one that hit (R.Duel.repick).
  //   choose 2: he takes any of the hitter's own six, ready or spent (a spent one first, so the hitter's ready hand shrinks only when he has both of that kind ready).
  //   twice n: two landed blows of one kind that show n or more, one after the other, and the one they hit falls for good (GOALS.md). Light blows neither count nor break the row.
  //   any n: a kind that is used up may still be thrown: the rest of the hand is dropped for a fresh one, for n health. It takes the place of LET GO.
  //   each n: with any, the price is n health for every blow dropped.
  //   back n: land n held blows on their owner and he falls for good.
  //   blade 1: only a held blow kills. Against any other a fighter stays standing with 1.
  //   lock 1: while you hold a blow of his, he may not throw that kind (never down to nothing).
  var D = { lent: 2, pay: 2, cut: 4, teach: 0, keep: 0, grow: 0, hold: 1, lock: 0, take: 0, choose: 0, blunt: 0, twice: 0, any: 0, each: 0, blade: 0, back: 0 };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function ownLive(F, side) { var n = 0, s = F[side].slots; for (var i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from) n++; return n; }
  function heldSlot(F, side) { var s = F[side].slots; for (var i = 0; i < s.length; i++) if (s[i].from) return i; return -1; }
  function away(F, side) { var n = 0, s = F[other(side)].slots; for (var i = 0; i < s.length; i++) if (s[i].from) n++; return n; }      // how many of side's blows are with the other
  // The blow in F[side].slots[i] goes home to its owner, spent: it is back with his next hand.
  function home(F, side, i, ev) {
    var b = F[side].slots.splice(i, 1)[0], own = b.from;
    F[own].slots.push({ k: b.k, spent: true, bonus: b.hb || 0 });
    F.room.homed++;
    if (ev) ev.push({ t: 'room', what: 'home', to: own, k: b.k });
  }
  // The own blow in F[side].slots[i] goes over to the other side, live.
  function give(F, side, i, ev) {
    var to = other(side), h = heldSlot(F, to);
    if (h >= 0 && away(F, side) >= (F.room.hold || 1)) home(F, to, h, ev);      // no room: the oldest one goes home
    var b = F[side].slots.splice(i, 1)[0];
    F[to].slots.push({ k: b.k, spent: false, bonus: F.room.lent, hb: b.bonus || 0, from: side, fresh: 1 });
    F.room.moved[side]++;
    if (ev) ev.push({ t: 'room', what: 'yours', from: side, to: to, k: b.k });
  }
  // PUBLIC: for this exchange `side` throws his own blow of a kind, not the held one of that kind.
  function ownFirst(F, side, on) { F.room.own[side] = on ? 1 : 0; }
  // PUBLIC (rule sheet 13, LET GO): with one or two own blows left, drop them for a fresh hand and throw a kind he did
  // not hold among them. It costs 3 health, never the last point. A held blow stays held and is not counted.
  var LETCOST = 3;
  function canLet(F, side) { var n = ownLive(F, side); return !F.over && !F.room.any && !F.room.down && !F.room.ban[side] && (n === 1 || n === 2); }
  function letGo(F, side, ev) {
    if (!canLet(F, side) && !F.room.any) return false;
    var sl = F[side].slots, ban = '', cost = Math.min(F.room.any ? (F.room.each ? F.room.each * ownLive(F, side) : F.room.any) : LETCOST, F[side].hp - 1), i;
    for (i = 0; i < sl.length; i++) if (!sl[i].from) { if (!sl[i].spent && ban.indexOf(sl[i].k) < 0) ban += sl[i].k; sl[i].spent = false; }
    F[side].thrown = away(F, side); F.room.let[side]++; F.room.ban[side] = ban; F.room.own[side] = 1;
    F[side].hp -= cost;
    if (ev) ev.push({ t: 'room', what: 'letgo', side: side, n: cost });
    return true;
  }
  // choose: which live own kinds of `from` can be taken, and the swap that takes another one than the default.
  function pickable(F) { var p = F.room.picked, out = [], s, i, n = { S: 0, G: 0, F: 0 }; if (!p) return out; s = F[p.from].slots; out.push(p.k);
    if (F.room.choose === 2) { for (i = 0; i < s.length; i++) if (!s[i].from && out.indexOf(s[i].k) < 0) out.push(s[i].k); return out; }
    for (i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from) n[s[i].k]++; for (i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from && n[s[i].k] > 1 && out.indexOf(s[i].k) < 0) out.push(s[i].k); return out; }      // never his last blow of a kind
  function repick(F, k) {
    var p = F.room.picked, s, h, i; if (!p || k === p.k) return !!p && k === p.k;
    s = F[p.from].slots; h = F[p.by].slots;
    if (F.room.choose === 2) { for (i = 0; i < s.length; i++) if (s[i].spent && !s[i].from && s[i].k === k) break; if (i === s.length) for (i = 0; i < s.length; i++) if (!s[i].from && s[i].k === k) break; }
    else for (i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from && s[i].k === k) break;
    if (i === s.length) return false;
    for (var j = 0; j < h.length; j++) if (h[j].from === p.from && h[j].k === p.k && h[j].fresh !== undefined || (h[j].from === p.from && h[j].k === p.k)) { h[j].k = k; s[i].k = p.k; if (F.room.choose === 2) s[i].spent = p.was; p.k = k; return true; }
    return false;
  }
  function half(F, side) { return Math.ceil(F[side].max / 2); }
  // If someone is down and nobody chose, the one standing held.
  function settle(F, ev) { if (F.room.down) thumb(F, true, ev); }
  // PUBLIC: the one standing decides. held true: he pays room.pay of his health into the one who is down.
  // held false: the cut, room.cut off the one who is down (never the last point).
  function thumb(F, held, ev) {
    var r = F.room, d = r.down, s = d && other(d); if (!d) return null;
    r.down = null;
    if (!held) { r.cuts[s]++; var c = Math.min(r.cut, F[d].hp - 1); F[d].hp -= c; r.owed[d] += c; if (ev) ev.push({ t: 'room', what: 'cut', by: s, n: c }); return { cut: c }; }
    if (r.cuts[d]) { if (ev) ev.push({ t: 'room', what: 'alone', side: d }); return { paid: 0 }; }   // he cut: nobody pays for him
    var n = Math.min(r.pay, F[s].hp - 1); F[s].hp -= n; F[d].hp = Math.min(F[d].max, F[d].hp + n); r.paid[s] += n;
    if (ev) ev.push({ t: 'room', what: 'paid', by: s, n: n });
    return { paid: n };
  }

  var TWIST = { blunt: 'WHILE YOU HOLD HIS BLOW, HIS OWN BLOWS OF THAT KIND HIT ONLY 1. THE SAME FOR YOU.', choose: 'WHEN A BLOW LANDS ON YOU, YOU CHOOSE WHICH OF HIS BLOWS YOU TAKE. NEVER HIS LAST OF A KIND. THE SAME FOR HIM.' };
  function twists(F) { var out = [], k; for (k in TWIST) if (F.room[k]) out.push(k); return out; }
  R.Rule.sentence('duel', {
    text: 'WHAT HITS YOU IS YOURS',
    textOf: function (F) { var t = twists(F); return t.length === 2 ? 'WHAT HITS YOU IS YOURS. BOTH RULES OF THIS MORNING HOLD NOW.' : t.length ? TWIST[t[0]] : 'WHAT HITS YOU IS YOURS'; },
    defaults: D,
    setup: function (F) {
      var r = F.room, k, s, i;
      for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
      r.fell = { p: false, r: false }; r.down = null; r.cuts = { p: 0, r: 0 }; r.owed = { p: 0, r: 0 }; r.paid = { p: 0, r: 0 }; r.moved = { p: 0, r: 0 }; r.homed = 0; r.own = { p: 0, r: 0 }; r.row = { p: null, r: null }; r.backs = { p: 0, r: 0 }; r.ban = { p: '', r: '' }; r.let = { p: 0, r: 0 }; r.picked = null;
      // A stage may open with a blow already held: open.p is the kind of HIS blow that you hold, open.r the kind of yours he holds.
      for (s in { p: 1, r: 1 }) if (r.open && r.open[s]) { var o = F[other(s)].slots; for (i = 0; i < o.length; i++) if (o[i].k === r.open[s] && !o[i].from) { give(F, other(s), i, null); break; } }
      r.moved = { p: 0, r: 0 };
      F.p.thrown = away(F, 'p'); F.r.thrown = away(F, 'r');
    },
    // The engine weighs by blows thrown and by blows live in the array. The duel counts own blows only.
    weight: function (F, c) {
      var s = F[c.side].slots, all = 0, i; for (i = 0; i < s.length; i++) if (!s[i].spent) all++;
      // blunt: while the other holds a blow of yours, your own blows of that kind hit 1.
      if (F.room.blunt && !s[c.slot].from) { var o = F[other(c.side)].slots; for (i = 0; i < o.length; i++) if (o[i].from === c.side && !o[i].spent && o[i].k === c.k) return 1; }
      return c.w + (ownLive(F, c.side) === 1 && all > 1 ? F.cfg.lastBonus : 0) + (F.room.owed ? F.room.owed[c.side] : 0);      // a cut that is owed sits on every blow until one lands
    },
    letgo: function () { return false; },               // the shared LET GO is off: the duel has its own (R.Duel.letGo), with the held blow kept
    slot: function (F, c) {
      if (!F.room.own || !F.room.own[c.side]) return -1;
      var s = F[c.side].slots; for (var i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from && s[i].k === c.k) return i;
      return -1;
    },
    lay: function (F, c) { var s, sl, i, has; if (F.room.any) for (s in c) if (typeof c[s] === 'string') { sl = F[s].slots; has = false; for (i = 0; i < sl.length; i++) if (!sl[i].spent && sl[i].k === c[s]) has = true; if (!has) { F.room.drop = F.room.drop || []; letGo(F, s, F.room.drop); } } },
    legal: function (F, c) {
      if (F.room.any) return R.MOVES.slice();
      // after letting go: an own blow of a kind that was not in the hand
      if (F.room.ban && F.room.ban[c.side]) { var own = F[c.side].slots, ks = [], n; for (n = 0; n < c.kinds.length; n++) if (F.room.ban[c.side].indexOf(c.kinds[n]) < 0 && own.some(function (b) { return !b.from && !b.spent && b.k === c.kinds[n]; })) ks.push(c.kinds[n]); return ks; }
      if (!F.room.lock) return c.kinds;
      var s = F[other(c.side)].slots, out = c.kinds.slice(), i, j;
      for (i = 0; i < s.length; i++) if (s[i].from === c.side && !s[i].spent) { j = out.indexOf(s[i].k); if (j >= 0 && out.length > 1) out.splice(j, 1); }
      return out;
    },
    tie: function (F, c) {
      // rule sheet 8: fewer of that kind left (a held blow counts in the hand that holds it), else nobody is hurt.
      var a = R.Rule.left(F, 'p', c.k), b = R.Rule.left(F, 'r', c.k); return a !== b ? (a < b ? 'p' : 'r') : 'even';
    },
    before: function (F, res) { settle(F, res.ev); F.room.picked = null; if (F.room.drop) { res.ev.push.apply(res.ev, F.room.drop); F.room.drop = null; } if (F.room.blade) F.room.now = { p: !!F.p.slots[res.p.slot].from, r: !!F.r.slots[res.r.slot].from }; },
    // The first step shows the rule working once before it can kill: until a blow has gone each way, you keep a point.
    // And the blow that fells a fighter never kills him.
    floor: function (F, c) {
      var r = F.room, f = F[c.side], h = half(F, c.side), fl = 0;
      if (!r.fell[c.side] && f.hp > h) fl = 1;
      if (c.side === 'p' && r.teach && !(r.moved.p && r.moved.r)) fl = Math.max(fl, 1);
      if (r.blade && r.now && !r.now[other(c.side)]) fl = Math.max(fl, 1);
      return fl;
    },
    after: function (F, res) {
      var r = F.room, sides = ['p', 'r'], n, s, sl, w = res.won, i;
      if (w && r.owed[w] && res.dmg > 0) { res.ev.push({ t: 'room', what: 'repaid', by: w, n: r.owed[w] }); r.owed[w] = 0; }
      // a held blow that was thrown goes home, whatever it did. (The engine has marked it spent.)
      for (n = 0; n < 2; n++) { s = sides[n]; i = res[s].slot; sl = F[s].slots[i]; if (sl && sl.from) { F[s].thrown--; res[s].held = true; if (!r.keep || (w === s && res.dmg > 0)) home(F, s, i, res.ev); else res.ev.push({ t: 'room', what: 'kept', by: s, k: sl.k }); } }
      // an own blow that landed goes over
      if (w && r.take && res[w].k === 'G' && res.why === 'beats' && !res[other(w)].held) { give(F, other(w), res[other(w)].slot, res.ev); res.took = w; }
      else if (w && res.dmg > 0 && !res[w].held && !r.choose) { i = res[w].slot; give(F, w, i, res.ev); res.gave = w; }
      r.own.p = 0; r.own.r = 0; r.ban.p = r.ban.r = '';
      if (r.grow) for (n = 0; n < 2; n++) { sl = F[sides[n]].slots; for (i = 0; i < sl.length; i++) if (sl[i].from && !sl[i].spent && !sl[i].fresh) sl[i].bonus += r.grow; }
      for (n = 0; n < 2; n++) { sl = F[sides[n]].slots; for (i = 0; i < sl.length; i++) if (sl[i].fresh) delete sl[i].fresh; }
      // own hands that are used up come back, one short if a blow is away
      for (n = 0; n < 2; n++) { s = sides[n]; if (ownLive(F, s) === 0) { sl = F[s].slots; for (i = 0; i < sl.length; i++) sl[i].spent = false; F[s].thrown = away(F, s); res.ev.push({ t: 'refill', side: s }); } }
      // choose: the one who was hit takes a live blow of the hitter's fresh or standing hand. By default the kind the hitter has most of.
      if (w && r.choose && res.dmg > 0 && !res[w].held && F[other(w)].hp > 0) {
        sl = F[w].slots;
        if (r.choose === 2) {     // the blow that hit him, unless he likes another
          var di = -1; for (i = 0; i < sl.length; i++) if (!sl[i].from && sl[i].k === res[w].k && (di < 0 || sl[i].spent)) di = i;
          if (di >= 0) { var was = sl[di].spent; give(F, w, di, res.ev); res.gave = w; r.picked = { by: other(w), from: w, k: res[w].k, was: was }; }
        }
        var cnt = { S: 0, G: 0, F: 0 }, bk = null, bi = -1;
        for (i = 0; i < sl.length; i++) if (!sl[i].spent && !sl[i].from) cnt[sl[i].k]++;
        for (i = 0; i < sl.length; i++) if (!sl[i].spent && !sl[i].from && (bk === null || cnt[sl[i].k] > cnt[bk])) { bk = sl[i].k; bi = i; }
        if (r.choose !== 2 && bi >= 0 && cnt[bk] > 1) { give(F, w, bi, res.ev); res.gave = w; r.picked = { by: other(w), from: w, k: bk }; }
      }
      if (r.back && w && res.dmg > 0 && res[w].held) { r.backs[w]++; res.ev.push({ t: 'room', what: 'back', by: w, n: r.backs[w] }); if (r.backs[w] >= r.back && F[other(w)].hp > 0) { F[other(w)].hp = 0; res.ev.push({ t: 'room', what: 'backed', by: w }); } }
      if (r.twice && w && res.dmg > 0 && res[w].w + res.pot >= r.twice) {
        if (r.row[w] === res[w].k && F[other(w)].hp > 0) { F[other(w)].hp = 0; res.ev.push({ t: 'room', what: 'twice', by: w, k: res[w].k }); }
        else { r.row[w] = res[w].k; res.ev.push({ t: 'room', what: 'row', by: w, k: res[w].k }); }
      }
      // the fall at half health. Only a blow fells: paying for the other never does.
      for (n = 0; n < 2; n++) { s = sides[n]; if (!r.fell[s] && F[s].hp > 0 && F[s].hp <= half(F, s) && w === other(s) && res.dmg > 0) { r.fell[s] = true; if (F[other(s)].hp > 0) { settle(F, res.ev); r.down = s; res.ev.push({ t: 'room', what: 'fall', side: s }); } } }
    }
  });

  R.Duel = { thumb: thumb, held: function (F, side) { var i = heldSlot(F, side); return i < 0 ? null : F[side].slots[i]; }, ownLive: ownLive, away: away, ownFirst: ownFirst, canLet: canLet, LETCOST: LETCOST, letGo: letGo, pickable: pickable, repick: repick };

  // How a seat plays the duel: before its blow it may let go (one own blow left) and may throw its own blow where
  // it also holds one of that kind. It tries each of those with R.Mind and keeps the best, then picks its blow.
  // Returns { k, let, own }; nothing in F changes. Apply with R.Duel.apply(F, side, plan) right before the exchange.
  function clone(F) { return JSON.parse(JSON.stringify(F)); }
  // A last blow that beats all the other can throw now is never let go (looking three blows ahead alone sometimes did).
  function sure(F, side) {
    var o = other(side), ks = R.Rule.legal(F, o), s = F[side].slots, i, own = null;
    for (i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from) own = s[i].k;
    if (!own || canLet(F, o)) return false;
    for (i = 0; i < ks.length; i++) if (R.BEATS[own] !== ks[i]) return false;
    return true;
  }
  function plans(F, side) {
    var out = [{ let: 0, own: 0 }], h = heldSlot(F, side), s = F[side].slots, i, dbl = false;
    if (h >= 0 && !s[h].spent) for (i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from && s[i].k === s[h].k) dbl = true;
    if (dbl) out.push({ let: 0, own: 1 });
    if (canLet(F, side) && !sure(F, side)) out.push({ let: 1, own: 1 });
    return out;
  }
  function apply(F, side, plan, ev) { if (plan.let) letGo(F, side, ev); ownFirst(F, side, plan.own || plan.let); }
  function mind(F, rng, opts) {
    opts = opts || {}; var side = opts.side || 'r', ps = plans(F, side), best = ps[0], bv = -9, i, c, v;
    if (ps.length > 1 && !(typeof opts.skill === 'number' && opts.skill < 1 && rng.next() >= opts.skill)) for (i = 0; i < ps.length; i++) { c = clone(F); apply(c, side, ps[i]); v = R.Mind.value(c, side, opts.depth || 3); if (v > bv + 1e-9) { bv = v; best = ps[i]; } }
    c = clone(F); apply(c, side, best);
    return { k: R.Mind.choose(c, rng, opts).k, let: best.let, own: best.own };
  }
  // choose: which kind the one who was hit takes, by looking ahead. Changes F (R.Duel.repick).
  function mindPick(F, depth) {
    var p = F.room.picked, ks = pickable(F), bk = null, bv = -9, i, c, v; if (!p || ks.length < 2) return p && p.k;
    for (i = 0; i < ks.length; i++) { c = clone(F); if (!repick(c, ks[i])) continue; v = R.Mind.value(c, p.by, depth || 2); if (v > bv + 1e-9) { bv = v; bk = ks[i]; } }
    if (bk) repick(F, bk); return bk;
  }
  // The fight scene's hook: his blow is sealed as a plan and applied right before the exchange (R.Duel.unseal).
  var sealedPlan = null;
  function chooseR(F, rng, opts) { var p = mind(F, rng, opts), s = R.Rule.slotOf(F, 'r', p.k), i; if (s < 0) for (i = 0; i < F.r.slots.length; i++) if (!F.r.slots[i].spent) { s = i; break; } sealedPlan = { turn: F.turn, plan: p }; return { slot: s, k: p.k }; }
  function unseal(F, ev) { var sp = sealedPlan; sealedPlan = null; if (!sp || sp.turn !== F.turn) return null; apply(F, 'r', sp.plan, ev); var s = R.Rule.slotOf(F, 'r', sp.plan.k); return { slot: s, let: sp.plan.let && s >= 0 }; }
  R.Duel.choose = chooseR; R.Duel.unseal = unseal; R.Duel.twists = twists; R.Duel.TWIST = TWIST;
  R.Duel.plans = plans; R.Duel.apply = apply; R.Duel.mind = mind; R.Duel.mindPick = mindPick;

  // The steps of the form, one for every mercy among the six endings (FIGHT7.md). One sentence; a step changes only
  // who opens holding what, and how long his bar is. open.p: his blow that you hold; open.r: yours that he holds.
  // hpR: bots on this code (v2/tools/lab.js sentence=duel, 240 fights a line): a planner three blows ahead wins 84 in
  // 100 against 22, 70 against 26 and 52 against 30; random buttons 38, 28 and 16.
  // Four stages (25 Dec): the plain loan, each of the two twists that players said changed what they wanted, then both.
  var STAGES = [
    { hpR: 26, room: { teach: 1 }, look: 1 },
    { hpR: 28, room: { blunt: 1 }, look: 3 },
    { hpR: 29, room: { choose: 1 }, look: 5 },
    { hpR: 30, room: { blunt: 1, choose: 1 }, look: 7 }
  ];
  // The fight 7 frame plays the four in a pure run and puts a room back between them for each differing ending (count: 4).
  // The duel has its own LET GO (a held blow stays held), so the core's is off here.
  var STEPS = STAGES;
  R.Duel.STAGES = STAGES;
  R.Duel.STEPS = STEPS;
  R.Duel.register = function () { if (R.Seven && R.Seven.form) R.Seven.form('duel', { count: 4, skip: [2], steps: STEPS.map(function (s, i) { return { sentence: 'duel', room: s.room, hpR: s.hpR, cfg: { letGo: false }, fight: 'duel' + (i + 1) }; }), choose: chooseR }); };
  R.Duel.register();      // the frame (_seven.rule.js) loads first
})(globalThis.RIVAL = globalThis.RIVAL || {});
