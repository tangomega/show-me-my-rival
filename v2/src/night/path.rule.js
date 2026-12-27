// SHOW ME MY RIVAL 2.0 - R.Path: the walk through the fortress (pure, plain JSON, no DOM, no clock).
// A seed builds a web of rooms, six deep. From every place two doors lead on, one up and one down; branches part and meet again. Behind the sixth room waits the seventh fight.
//   YOU TAKE ONE DOOR, HE COMES THROUGH THE OTHER. Each door shows a room (how the fight in it is won) and a thing that lies in it. What lies behind yours is yours,
//   and he carries what lay behind the one you left. So a door is never only good: what you want may stand in the room you like least, and what you leave he brings.
//   THE HARDER ROOM PAYS DOUBLE: of two doors the one with more bars holds two of its thing (a coin is always alone: it helps every blow). Whoever comes through it has both, so the easy room is easy against a Rival with full hands.
//   A THING LASTS TWO FIGHTS, for you and for him: the one you took and the one after. So a door is also half of the next fight, and what lies further on can be planned for (the whole map shows it).
//   A fall burns everything you carry; he keeps his. And the fortress moves: two other rooms stand where the two doors were, with something else in each.
//   A thing that is of no use in one of the two rooms (gifts: 0) never lies behind either.
// ROOMS come from src/rooms/<id>_door.js: R.Path.room({ id, name, at: 'IN THE ..' if it is not that, lies: 'high'|'hall'|'deep', want: how it is won in at most 27 letters, hard: 1..6 (wins of a planner bot, 1 easy), gifts: { thing: [on the door for one, for two, on the card for one, for two] or 0 (of little use in here) } where a thing does not simply do what it says, likes: 'S'|'G'|'F'|null, late: true if never first, window: function (p, L, D) }).
//   The pool can grow without a change here. With fewer rooms than places a room can stand twice in the fortress, never twice on one walk: what comes into sight is set right for the way you came (sight()).
// THE STATE: { v, seed, at: id of the place you stand in (null: before the gate), way: [ids], keep: { p: [things], r: [things] } what each of you still has from the last pair of doors, nodes: { id: { id, s: 1..6, r: row, up, down, room, thing, seen } }, first: [up, down], fell: how often you fell before these two doors }.
//   r counts half floors: -7 the highest, 7 the deepest. up and down are ids of the next column, null in the sixth.
(function (R) {
  'use strict';
  var DEEP = 6, EDGE = 7, ROOMS = {}, A = R.Path = { DEEP: DEEP, EDGE: EDGE, ROOMS: ROOMS };
  // What can lie in a room. says: on the door beside its picture, for one and for two of it, 9 letters at most. kind: the blow it gives one more of. Each works for whoever holds it, you or him
  A.THINGS = {
    whet: { name: 'WHETSTONE', says: ['+1 STRIKE', '+2 STRIKE'], kind: 'S', does: ['1 MORE STRIKE IN EVERY HAND', '2 MORE STRIKES IN EVERY HAND'] }, stud: { name: 'IRON STUD', says: ['+1 GUARD', '+2 GUARD'], kind: 'G', does: ['1 MORE GUARD IN EVERY HAND', '2 MORE GUARDS IN EVERY HAND'] }, veil: { name: 'BLACK VEIL', says: ['+1 FEINT', '+2 FEINT'], kind: 'F', does: ['1 MORE FEINT IN EVERY HAND', '2 MORE FEINTS IN EVERY HAND'] },
    bread: { name: 'BREAD', says: ['+4 LIFE', '+8 LIFE'], does: ['4 MORE HEALTH', '8 MORE HEALTH'] }, coal: { name: 'COAL', says: ['1 HIT +4', '2 HITS +4'], does: ['ONE HIT TAKES 4 MORE', 'TWO HITS TAKE 4 MORE EACH'] }, coin: { name: 'COIN', says: ['WIN 1 TIE', '2 TIES'], does: ['WINS ONE TIE THAT WOULD BE LOST', 'WINS TWO TIES THAT WOULD BE LOST'] }
  };
  A.shut = {};                                                       // rooms that never stand on the path: { id: true }. They can still be picked from the list
  function open() { return Object.keys(ROOMS).filter(function (k) { return !A.shut[k]; }).sort(); }
  A.room = function (q) { ROOMS[q.id] = q; return q; };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s, n) { var h = (n ^ 2166136261) >>> 0, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
  function pick(g, l) { return l[Math.floor(g() * l.length)]; }
  function key(s, r) { return s + (r < 0 ? 'u' : 'd') + Math.abs(r); }

  // ------------------------------------------------------------------ the web. Most stairs go half a floor; about one in four is a long one, past a whole room. Every place keeps room for a step up and a step down until the end.
  function web(g) {
    var N = {}, col = [{ s: 0, r: 0 }], first, s, i, q, l, next, up, down;
    function fits(s2, r) { return Math.abs(r) + (DEEP - s2) <= EDGE; }
    for (s = 1; s <= DEEP; s++) {
      next = {}; l = 0;
      for (i = 0; i < col.length; i++) {
        q = col[i]; up = q.r - 1; down = q.r + 1;
        if (s > 1 && l < 3 && g() < 0.26) { if (g() < 0.5) { if (fits(s, q.r - 3)) { up = q.r - 3; l++; } } else if (fits(s, q.r + 3)) { down = q.r + 3; l++; } }
        [up, down].forEach(function (r) { var k = key(s, r); if (!next[r]) next[r] = N[k] = { id: k, s: s, r: r, up: null, down: null, room: null, thing: null, seen: false }; });
        if (s === 1) first = [key(1, up), key(1, down)]; else { q.up = key(s, up); q.down = key(s, down); }
      }
      col = Object.keys(next).map(function (r) { return next[r]; }).sort(function (a, b) { return a.r - b.r; });
    }
    return { nodes: N, first: first };
  }
  function before(P, id) { return Object.keys(P.nodes).filter(function (k) { return P.nodes[k].up === id || P.nodes[k].down === id; }); }
  function above(P, id, o) { o = o || {}; before(P, id).forEach(function (k) { if (!o[k]) { o[k] = true; above(P, k, o); } }); return o; }      // every place from which this one can be reached
  function mates(P, id) { var l = before(P, id).map(function (k) { return P.nodes[k].up === id ? P.nodes[k].down : P.nodes[k].up; }), i = P.first.indexOf(id); if (i >= 0) l.push(P.first[1 - i]); return l; }      // the other door, wherever this one is a door

  function height(n) { return n.r <= -3 ? 'high' : n.r >= 3 ? 'deep' : 'hall'; }
  function fill(P, g) {
    var ids = Object.keys(P.nodes), pool = open(), used = {}, TH = Object.keys(A.THINGS);
    ids.forEach(function (id) {
      var n = P.nodes[id], an = Object.keys(above(P, id)), ma = mates(P, id), best = null, bv = 1e9;
      pool.forEach(function (r) {
        var q = ROOMS[r], v = g() * 1.5 + (used[r] || 0) * 1.2; if (n.s === 1 && q.late) v += 50; an.forEach(function (k) { if (P.nodes[k].room === r) v += 6; }); ma.forEach(function (k) { if (P.nodes[k].room === r) v += 100; else if (P.nodes[k].room && !pair(r, P.nodes[k].room)) v += 60; });
        if (q.lies && q.lies !== height(n)) v += q.lies === 'hall' || height(n) === 'hall' ? 0.9 : 2.5; if (v < bv) { bv = v; best = r; }
      });
      n.room = best; used[best] = (used[best] || 0) + 1;
    });
    ids.forEach(function (id) { P.nodes[id].thing = thing(P, P.nodes[id], g, TH); });
  }
  function dull(room, t) { return !!ROOMS[room] && (ROOMS[room].gifts || {})[t] === 0; }
  // Two rooms can stand side by side only if at least two things are of use in both
  function pair(a, b) { return Object.keys(A.THINGS).filter(function (t) { return !dull(a, t) && !dull(b, t); }).length > 1; }
  // What can lie here: of use in this room and in the one behind the other door, and not the same as there. ids: the other doors that count, else all there can be
  function good(P, n, TH, ids) { var ma = (ids || mates(P, n.id)).map(function (k) { return P.nodes[k]; }); return TH.filter(function (t) { return !dull(n.room, t) && ma.every(function (m) { return m.thing !== t && !dull(m.room, t); }); }); }
  function thing(P, n, g, TH) { var l = good(P, n, TH); l = l.length ? l : TH; return pick(g, l.concat(l.filter(function (t) { return t !== 'coin'; }))); }      // a coin helps every blow, so it lies there half as often

  A.build = function (seed) { var g = rng(seed), w = web(g), P = { v: 1, seed: seed >>> 0, at: null, way: [], nodes: w.nodes, first: w.first, keep: { p: [], r: [] }, fell: 0 }; fill(P, g); sight(P); return P; };
  // The two doors before you, upper one first; [] after the sixth room
  A.doors = function (P) { if (P.at === null) return P.first.slice(); var n = P.nodes[P.at]; return n.up ? [n.up, n.down] : []; };
  // What you can see: the two doors and the doors behind them. A room you have been in never stands there again
  function sight(P) {
    var been = P.way.map(function (k) { return P.nodes[k].room; }), d = A.doors(P), l = [];
    function set(id, not) {
      var n = P.nodes[id], g, pool, ma; if (!n || n.seen) return; n.seen = true; ma = mates(P, id).filter(function (k) { return P.nodes[k].seen; }).map(function (k) { return P.nodes[k].room; }); if (not.indexOf(n.room) < 0 && ma.indexOf(n.room) < 0 && ma.every(function (r) { return pair(r, n.room); })) return;
      g = rng(hash(id + P.way.join(), P.seed)); pool = open().filter(function (r) { return not.indexOf(r) < 0 && !(n.s === 1 && ROOMS[r].late); }); l = pool.filter(function (r) { return ma.indexOf(r) < 0; }); if (l.length) pool = l; l = pool.filter(function (r) { return ma.every(function (m) { return pair(m, r); }); }); if (l.length) pool = l;
      l = pool.filter(function (r) { return ROOMS[r].lies === height(n); }); if (pool.length) n.room = pick(g, l.length ? l : pool);
    }
    function lay(id, ids) { var n = P.nodes[id], l = good(P, n, Object.keys(A.THINGS), ids); if (l.length && l.indexOf(n.thing) < 0) n.thing = pick(rng(hash(id + 'lies' + P.way.join() + P.fell, P.seed)), l); }
    d.forEach(function (id) { set(id, been); });
    d.forEach(function (id) { var n = P.nodes[id]; [n.up, n.down].forEach(function (k) { if (k) set(k, been.concat(before(P, k).filter(function (z) { return d.indexOf(z) >= 0; }).map(function (z) { return P.nodes[z].room; }))); }); });
    d.forEach(function (id, i) { lay(id, [d[1 - i]]); }); d.forEach(function (id) { var n = P.nodes[id]; if (n.up) [n.up, n.down].forEach(function (z) { lay(z, d.map(function (k) { var q = P.nodes[k]; return q.up === z ? q.down : q.down === z ? q.up : null; }).filter(Boolean)); }); });
  }
  A.sight = sight;
  // What the fight behind this door would be: the room, the thing you take and the one he brings; bag: everything each of you has in it, the older thing last
  function many(t, n) { return n > 1 ? [t, t] : [t]; }
  A.offer = function (P, id) {
    var d = A.doors(P), o = d[0] === id ? d[1] : d[0], a = ROOMS[P.nodes[id].room].hard, b = ROOMS[P.nodes[o].room].hard, t = P.nodes[id].thing, u = P.nodes[o].thing, m = a > b && t !== 'coin' ? 2 : 1, h = b > a && u !== 'coin' ? 2 : 1;
    return { n: m, hisN: h, id: id, room: P.nodes[id].room, mine: P.nodes[id].thing, his: P.nodes[o].thing, other: o, bag: { p: many(P.nodes[id].thing, m).concat(P.keep.p), r: many(P.nodes[o].thing, h).concat(P.keep.r) } };
  };
  // What n of a thing do in a room, in 9 letters: [words, of little use in here]
  A.says = function (room, t, n) { var g = (ROOMS[room].gifts || {})[t]; return [(g || A.THINGS[t].says)[n > 1 ? 1 : 0], g === 0]; };
  A.fall = function (P) {
    var d = A.doors(P), g = rng(hash(d.join() + 'fall' + P.fell, P.seed)), was = d.map(function (k) { return P.nodes[k].room; }), old = d.map(function (k) { return P.nodes[k].thing; }), been = P.way.map(function (k) { return P.nodes[k].room; }), near = [], l, m;
    d.forEach(function (k) { var n = P.nodes[k]; [n.up, n.down].forEach(function (z) { if (z && near.indexOf(z) < 0) near.push(z); }); }); P.fell++; P.keep.p = [];
    l = open().filter(function (r) { return been.indexOf(r) < 0 && was.indexOf(r) < 0 && !(!P.way.length && ROOMS[r].late); }); m = l.filter(function (r) { return near.every(function (z) { return P.nodes[z].room !== r; }); }); if (m.length > 1) l = m;
    if (l.length > 1) { P.nodes[d[0]].room = l.splice(Math.floor(g() * l.length), 1)[0]; m = l.filter(function (r) { return pair(r, P.nodes[d[0]].room); }); P.nodes[d[1]].room = pick(g, m.length ? m : l); }
    d.forEach(function (k) { P.nodes[k].thing = null; }); d.forEach(function (k, i) { var q = good(P, P.nodes[k], Object.keys(A.THINGS), [d[1 - i]]), f = q.filter(function (t) { return old.indexOf(t) < 0; }); P.nodes[k].thing = pick(g, f.length ? f : q); });
    near.forEach(function (z) { P.nodes[z].seen = false; }); sight(P);
  };
  A.won = function (P, id) { var o = A.offer(P, id); P.keep = { p: many(o.mine, o.n), r: many(o.his, o.hisN) }; P.at = id; P.way.push(id); P.fell = 0; sight(P); };
  A.ahead = function (P) { var o = {}; function go(id) { if (!id || o[id]) return; o[id] = true; go(P.nodes[id].up); go(P.nodes[id].down); } A.doors(P).forEach(go); return o; };      // every place that can still be reached
  A.ways = function (P, from) { var m = {}; function n(id) { if (m[id]) return m[id]; var q = P.nodes[id]; return (m[id] = q.up ? n(q.up) + n(q.down) : 1); } return from ? n(from) : n(P.first[0]) + n(P.first[1]); };
  A.height = height; A.rng = rng;
})(globalThis.RIVAL = globalThis.RIVAL || {});
