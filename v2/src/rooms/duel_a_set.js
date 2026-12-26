// SHOW ME MY RIVAL 2.0 - THE DUEL in soot and bone: the frame its other files hang on (the merciful fight 7). Plan and contract: v2/DUEL-SOOT.md
//   duel_place.js  the four hours of the day      duel_body.js   his body, the clips of a champion, the blades each holds
//   duel_his.js    what he does to you            duel_yours.js  what you do to him, and the last blows
//   duel_deeds.js  everything that is not a blow: coming in, the falls, the blades that change hands, the ends of the four stages, his knees, how you lose
//
//   R.DuelRoom.HOURS = 4        0 before day (the field of swords)   1 sunrise (the causeway)   2 noon (on the guard of the great sword, above the clouds)   3 the last light (under the sword)
//   R.DuelRoom.add(cell, move, who, flags, fn, hours)     as R.Fort.add; hours: '013' the hours this move belongs to, left out: all
//   R.DuelRoom.hour(S, n)       the fight is now at hour n: the place, and which moves may come
//   ?room=duel plays all four hours in one fight, one for each quarter of his health; ?room=duel&hour=2 stays at one. In the playable 2.0 each stage is one hour (src/fights/duel_soot.js)
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var D = R.DuelRoom = { HOURS: 4, moves: [], fixed: -1 }, F = R.Fort, SET = 'f_duel';
  try { var m = /[?&]hour=(\d)/.exec(location.search); if (m) D.fixed = Math.min(3, +m[1]); } catch (e) { /* no address */ }

  // S.o, what the place draws. Moves and moments change these; every one is drawn by duel_place.js
  //   hour 0..3    dawn 0..1 how far the light of this hour has come (0 as it begins, 1 as it ends)      turn 0..1 the way to the next hour (only while an ending plays)
  //   swordX       where on the floor the great sword stands     swordA its lean in degrees     ring 0..1 it hums from a blow (falls back to 0 by itself: the place does it)
  //   cuts         up to 8 long cuts in the ground [x0, x1, ...]     stands   blades that were let go and stand in the ground [x, who, kind, ...]
  //   part         clouds, dust or light parted along a cut: { x, y, a, k } or null, k 0..1 how far open      slab 0..1 the broken slab of the causeway      wind -1..1
  D.options = function () { return { hour: Math.max(0, D.fixed), dawn: 0, turn: 0, swordX: 180, swordA: 0, ring: 0, cuts: [], stands: [], part: null, slab: 0, wind: 0.15, flash: 0 }; };

  D.add = function (cell, move, who, flags, fn, hours) {
    var set, m; F.add('duel', cell, move, who, flags, shaped(fn, flags.indexOf('z') >= 0, move)); set = R.Classic.sets[SET]; m = set.moves[set.moves.length - 1]; m.hours = hours || '0123'; D.moves.push(m);
  };
  // What every blow has in common. The last blow of a fight ends with the one who was hit still down (a move goes on until both stand again); and once a blow has landed and was seen, the way back is walked quicker
  function shaped(fn, z, id) {
    return function* (c, A, L, d, S) {
      var g = fn(c, A, L, d, S), k = S.kit, t = 0, r, quick = false, last = S.finish && c.won && !z, fall = !S.finish && c.won && D.falls && D.falls.has(id); S.waiting = true;
      try {
        while (!(r = g.next()).done) {
          yield r.value; if (!c.done) continue; t += r.value || 0; S.waiting = false; if (t > (last ? 0.6 : 0.4) && (last || fall)) break;
          if (!last && !S.finish && t > 0.75 && !quick) { quick = true; k.ts(1.4); }
        }
      } finally { g.return(); S.waiting = false; }
      if (fall) { S.closeup = null; S.fx.back.length = S.fx.front.length = 0; k.ts(1); yield* D.falls.play(S, c, d); return; }
      if (!last) return;
      L = c.won === 'p' ? S.V : S.P; k.halt(L); L.airborne = false; L.land = ''; if (L.y < 0) { k.lift(L, 0, 0.16, k.eIn); yield 0.16; } L.y = 0; k.play(L, L === S.P ? 'slam' : 'kneel', 0.3); k.sfx('land', 0.6, 1); k.puff(L.x, 0, true); yield 0.5;
    };
  }
  // The blow as it lands: one near picture of the two of them, then the eye is where the move wants it. tick(S, dt) while it holds
  D.close = function (S) {
    var m = S.st.cam, x = Math.max(60, Math.min(300, (S.P.x + S.V.x) / 2)); if (S.st.wild || Math.abs(S.P.x - S.V.x) > 74 || S.P.hidden || S.V.hidden) return;
    S.closeup = { t: 0.5, x: x, zf: m.zf, hold: m.hold, p: S.P.free, v: S.V.free }; tick(S, 0);
  };
  function tick(S, dt) {
    var q = S.closeup, m = S.st.cam, z = 1.9; if (!q) return; if (S.st.wild || (q.on && (m.foc !== q.x && Math.abs(m.foc - q.x) > 12))) { S.closeup = null; return; }
    if (q.on && m.zf !== z) q.zf = m.zf; if (q.on && m.hold !== q.x) q.hold = m.hold; q.t -= dt;
    if (q.t <= 0) { S.closeup = null; m.zf = q.zf; m.zt = Math.max(1, Math.min(2, 1 + ((q.zf || 1) - 1) * 1.5)); m.hold = q.hold; if (q.hold === null) { S.P.free = S.V.free = false; } return; }
    q.on = true; S.P.free = S.V.free = true; m.zf = m.zt = z; m.hold = m.foc = q.x; m.look = 0;
  }
  D.tick = tick;
  // nobody has moved for half a second and the blow is still to come: time goes on quicker, the look stays the same
  D.still = function (S, n) { var on = S.waiting && n > 0.45; if (on !== !!S.hurry) { S.hurry = on; S.kit.ts(on ? 1.9 : 1); } };
  D.hour = function (S, n) {
    var set = R.Classic.sets[SET], o = S.o; n = Math.max(0, Math.min(3, n | 0)); if (o.hour !== n) { o.dawn = 0; o.slab = 0; o.cuts.length = 0; o.stands.length = 0; o.part = null; } o.hour = n; o.turn = 0;
    set.moves.length = 0; D.moves.forEach(function (m) { if (m.hours.indexOf(String(n)) >= 0) set.moves.push(m); });
  };

  // ?room=duel: the hour follows his health, unless the address holds one
  D.follow = function (S, f) {
    var u, h, n = S.o; if (!f || f.over || S.busy) return; if (D.fixed >= 0) { n.dawn = 1 - f.r.hp / 20; return; }
    u = 4 * (1 - f.r.hp / 20); h = Math.max(0, Math.min(3, Math.floor(u + 0.001))); if (h !== n.hour) D.hour(S, h); n.dawn = Math.max(0, Math.min(1, u - h));
  };
  // What is not a blow, as coroutines on the stage S (duel_deeds.js fills these in; list and arguments in v2/DUEL-SOOT.md)
  D.moments = {};
  // for films: {"room":"duel","only":"1 won"} plays the moment 'won' at hour 1; more words are its arguments
  function* after(S, what) { var w = String(what).split(' '), f = D.moments[w[1]]; D.hour(S, +w[0] || 0); S.busy = true; S.st.breathe(false); yield 0.3; if (f) yield* f.apply(null, [S].concat(w.slice(2).map(function (v) { return v.indexOf(',') > 0 ? v.split(',') : v === '0' || v === 'false' ? false : isNaN(+v) ? v : +v; }))); S.st.breathe(true); S.busy = false; }

  // Which blow comes: always one of the duel's own (never a phrase the stage shares with other fights), and two that tell a like thing not one after the other
  var LIKE = ['greatsword hum', 'horizon dot', 'giveback gone skyfall exchange', 'climb noon warning', 'shadow glint', 'ringing among'];
  // and none twice in one duel, over all four stages, as long as there is another
  D.seen = {};
  function choice(S) {
    var pick = S.pick; S.pick = function (cell, side, o) {
      var set = S.set, m, all = set.moves, fresh = all.filter(function (q) { return !D.seen[q.id] && q.cell === cell && (q.who === 'x' || q.who === side) && (!q.last || (o && o.last) || S.finish); });
      set.own = false; if (fresh.length && !S.want) set.moves = fresh; try { m = pick(cell, side, o); } finally { set.own = true; set.moves = all; } if (m) D.seen[m.id] = 1;
      if (m) LIKE.forEach(function (l) { l = l.split(' '); if (l.indexOf(m.id) >= 0) set.moves.forEach(function (q) { if (l.indexOf(q.id) >= 0) q.used = m.used; }); }); return m;
    };
  }

  // called once by duel_z.js, when the place and the body are there
  D.open = function () {
    if (!D.place) D.place = R.Grit.place({ id: 'duel', back: function (p) { p.K.fill(p.g, p.m[p.o.hour === 2 ? 5 : 1], 0, 0, 180, p.fy); p.K.fill(p.g, p.m[5], 0, p.fy - 40, 180, 30); p.K.fill(p.g, 0, p.o.swordX - p.cx - 12, 0, 24, p.fy); }, floor: function (p) { p.K.fill(p.g, p.K.INK, 0, p.fy, 180, 300); }, build: function () { return {}; } });      // until duel_place.js is there
    F.room('duel', {
      name: 'THE DUEL', arena: function (o) { return D.place(o); }, options: D.options, who: R.Rig7.BODY.champ ? 'champ' : 'r1', near: 104, far: 132, mid: 180, walk: R.Rig7.BODY.champ ? 'du_walk' : 'walk', walkSpeed: 26, span: [90, 270], music: 'duel', after: after,
      ready: function (S) { S.held = { p: null, r: null }; choice(S); D.hour(S, S.o.hour); if (D.dress) D.dress(S); },
      turn: function (S, f) { D.follow(S, f); },
      text: { look: '', says: '"WELL FOUGHT."',
        break: { act: 'BREAK HIS BLADE OVER HIM.', after: ['NOBODY WILL BE LET UP HERE AGAIN.'] }, letup: { act: 'KNEEL TOO.', after: ['YOU GOT UP TOGETHER.'] }, betray: { act: 'TAKE HIS HAND. THEN HIS LIFE.', after: ['HE SAW IT COMING. HE GAVE YOU HIS HAND.'] } }
    });
    R.Classic.sets[SET].rest = function (S) { var sc = R.Scenes && R.Scenes.nfight; if (sc && sc.stage === S) D.follow(S, sc.F); };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
