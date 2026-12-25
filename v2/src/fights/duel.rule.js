// SHOW ME MY RIVAL 2.0 - the duel's sentence (pure): "What hits you is yours."
// The form of fight 7 for a player who mostly spared him. On top of the shared rule:
//   A blow of your own that lands leaves your hand. The one it hit holds it beside his own six, 2 heavier, and may
//   throw it once. Thrown, it goes home (it is back with its owner's next hand). Until then its owner's hands are
//   one blow short. Each holds one at a time: a new one sends the old one home.
//   A held blow is not part of the hand it sits beside: that hand counts its own blows only (how heavy the next blow
//   is, when the last one comes, when all come back), and the held blow weighs what the next own blow weighs, plus 2.
// At half health each fighter falls, once a stage: the blow that fells stops there. The one standing then holds
// (pays some of his own health to get the other up) or cuts (R.Duel.thumb). Nothing is asked of a bot: if no choice
// was made before the next exchange, the one standing held. The Rival always holds; after a cut of yours he no
// longer pays for you.
// F.room = { lent, pay, cut, teach, open:{p,r}, fell:{p,r}, down, cuts:{p,r}, paid:{p,r}, moved:{p,r}, homed }
// Slots gain { from:'p'|'r' } while they are held by the other side, and keep their own bonus in `hb`.
(function (R) {
  'use strict';
  var D = { lent: 2, pay: 2, cut: 4, teach: 0 };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function ownLive(F, side) { var n = 0, s = F[side].slots; for (var i = 0; i < s.length; i++) if (!s[i].spent && !s[i].from) n++; return n; }
  function heldSlot(F, side) { var s = F[side].slots; for (var i = 0; i < s.length; i++) if (s[i].from) return i; return -1; }
  function away(F, side) { return heldSlot(F, other(side)) >= 0 ? 1 : 0; }      // is one of side's blows with the other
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
    if (h >= 0) home(F, to, h, ev);                       // one at a time: the old one goes home
    var b = F[side].slots.splice(i, 1)[0];
    F[to].slots.push({ k: b.k, spent: false, bonus: F.room.lent, hb: b.bonus || 0, from: side });
    F.room.moved[side]++;
    if (ev) ev.push({ t: 'room', what: 'yours', from: side, to: to, k: b.k });
  }
  function half(F, side) { return Math.ceil(F[side].max / 2); }
  // If someone is down and nobody chose, the one standing held.
  function settle(F, ev) { if (F.room.down) thumb(F, true, ev); }
  // PUBLIC: the one standing decides. held true: he pays room.pay of his health into the one who is down.
  // held false: the cut, room.cut off the one who is down (never the last point).
  function thumb(F, held, ev) {
    var r = F.room, d = r.down, s = d && other(d); if (!d) return null;
    r.down = null;
    if (!held) { r.cuts[s]++; var c = Math.min(r.cut, F[d].hp - 1); F[d].hp -= c; if (ev) ev.push({ t: 'room', what: 'cut', by: s, n: c }); return { cut: c }; }
    if (r.cuts[d]) { if (ev) ev.push({ t: 'room', what: 'alone', side: d }); return { paid: 0 }; }   // he cut: nobody pays for him
    var n = Math.min(r.pay, F[s].hp - 1); F[s].hp -= n; F[d].hp = Math.min(F[d].max, F[d].hp + n); r.paid[s] += n;
    if (ev) ev.push({ t: 'room', what: 'paid', by: s, n: n });
    return { paid: n };
  }

  R.Rule.sentence('duel', {
    text: 'WHAT HITS YOU IS YOURS',
    defaults: D,
    setup: function (F) {
      var r = F.room, k, s, i;
      for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
      r.fell = { p: false, r: false }; r.down = null; r.cuts = { p: 0, r: 0 }; r.paid = { p: 0, r: 0 }; r.moved = { p: 0, r: 0 }; r.homed = 0;
      // A stage may open with a blow already held: open.p is the kind of HIS blow that you hold, open.r the kind of yours he holds.
      for (s in { p: 1, r: 1 }) if (r.open && r.open[s]) { var o = F[other(s)].slots; for (i = 0; i < o.length; i++) if (o[i].k === r.open[s] && !o[i].from) { give(F, other(s), i, null); break; } }
      r.moved = { p: 0, r: 0 };
      F.p.thrown = away(F, 'p'); F.r.thrown = away(F, 'r');
    },
    // The engine weighs by blows thrown and by blows live in the array. The duel counts own blows only.
    weight: function (F, c) {
      var s = F[c.side].slots, all = 0, i; for (i = 0; i < s.length; i++) if (!s[i].spent) all++;
      return c.w + (ownLive(F, c.side) === 1 && all > 1 ? F.cfg.lastBonus : 0);
    },
    before: function (F, res) { settle(F, res.ev); },
    // The first step shows the rule working once before it can kill: until a blow has gone each way, you keep a point.
    // And the blow that takes a fighter under half health for the first time stops at half.
    floor: function (F, c) {
      var r = F.room, f = F[c.side], h = half(F, c.side), fl = 0;
      if (!r.fell[c.side] && f.hp > h) fl = h;
      if (c.side === 'p' && r.teach && !(r.moved.p && r.moved.r)) fl = Math.max(fl, 1);
      return fl;
    },
    after: function (F, res) {
      var r = F.room, sides = ['p', 'r'], n, s, sl, w = res.won, i;
      // a held blow that was thrown goes home, whatever it did. (The engine has marked it spent.)
      for (n = 0; n < 2; n++) { s = sides[n]; i = res[s].slot; sl = F[s].slots[i]; if (sl && sl.from) { F[s].thrown--; res[s].held = true; home(F, s, i, res.ev); } }
      // an own blow that landed goes over
      if (w && res.dmg > 0 && !res[w].held) { i = res[w].slot; give(F, w, i, res.ev); res.gave = w; }
      // own hands that are used up come back, one short if a blow is away
      for (n = 0; n < 2; n++) { s = sides[n]; if (ownLive(F, s) === 0) { sl = F[s].slots; for (i = 0; i < sl.length; i++) sl[i].spent = false; F[s].thrown = away(F, s); res.ev.push({ t: 'refill', side: s }); } }
      // the fall at half health
      for (n = 0; n < 2; n++) { s = sides[n]; if (!r.fell[s] && F[s].hp > 0 && F[s].hp <= half(F, s)) { r.fell[s] = true; if (F[other(s)].hp > 0) { settle(F, res.ev); r.down = s; res.ev.push({ t: 'room', what: 'fall', side: s }); } } }
    }
  });

  R.Duel = { thumb: thumb, held: function (F, side) { var i = heldSlot(F, side); return i < 0 ? null : F[side].slots[i]; }, ownLive: ownLive, away: away };

  // The steps of the form, one for every mercy among the six endings (FIGHT7.md). One sentence; a step changes only
  // who opens holding what, and how long his bar is. open.p: his blow that you hold; open.r: yours that he holds.
  // hpR: bots on this code (v2/tools/lab.js sentence=duel): a planner three blows ahead wins about 70 in 100 against
  // 22 and about 55 against 26 to 30; random buttons 34 and 17.
  var STEPS = [
    { hpR: 22, room: { teach: 1 } },                           // 1 empty hands: what does a hit do?
    { hpR: 23, room: { open: { p: 'G' } } },                   // 2 you are armed and he is a Guard short: use it or keep him short?
    { hpR: 24, room: { open: { r: 'G' } } },                   // 3 he holds your Guard, aimed at your Strikes
    { hpR: 25, room: { open: { p: 'S', r: 'S' } } },           // 4 both hold the same kind
    { hpR: 26, room: { open: { p: 'F', r: 'G' } } },           // 5 crossed: what you hold beats what he holds
    { hpR: 28, room: {} },                                     // 6 empty hands again: the plain duel
    { hpR: 30, room: { open: { r: 'G' } } }                    // 7 (pure run) he opens holding the blow you need to spare him
  ];
  R.Duel.STEPS = STEPS;
  R.Duel.register = function () { if (R.Seven && R.Seven.form) R.Seven.form('duel', { steps: STEPS.map(function (s, i) { return { sentence: 'duel', room: s.room, hpR: s.hpR, fight: 'duel' + (i + 1) }; }) }); };
  R.Duel.register();      // the frame (_seven.rule.js) loads first
})(globalThis.RIVAL = globalThis.RIVAL || {});
