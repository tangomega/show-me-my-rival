// SHOW ME MY RIVAL 2.0 - R.Path: the walk through the fortress (pure, plain JSON, no DOM, no clock).
// A seed builds a web of rooms, six deep. From every place two doors lead on, one up and one down; branches part and meet again. Behind the sixth room waits the seventh fight.
//   YOU TAKE ONE DOOR, HE COMES THROUGH THE OTHER. Each door shows a room (how the fight in it is won) and a thing that lies in it. What lies behind yours is yours,
//   and he carries what lay behind the one you left. So a door is never only good: what you want may stand in the room you like least, and what you leave he brings.
//   DANGER, 1 to 5, stands on every door: the room's own rules (part(), from hard) and what the Rival has on him there (tw: a list of A.TWISTS; one step of danger each). THE HEIGHT IS THE DANGER: up is easier and pays less, down is harder and pays more.
//   DANGER PAYS: 1 holds one thing, 2 and more hold two of it (a coin is always alone: it helps every blow). 3: one of them stays yours all night, also through a fall. 4: both do. 5: one does, and a trophy for the seventh fight (A.TROPHIES). You can keep A.STAYS all night, the oldest goes first.
//     Whoever comes through a door has what lay there, so the easy room is easy against a Rival with full hands; and a 5 you leave alone makes him stronger in the seventh fight (P.grown).
//   SLIPPING PAST a 4 or a 5, twice a night: no fight and no deed, one room deeper. You get nothing, and he has what lay behind both doors.
//   A THING LASTS TWO FIGHTS, for you and for him: the one you took and the one after. So a door is also half of the next fight, and what lies further on can be planned for (the whole map shows it).
//   A fall burns everything you carry; he keeps his. And the fortress moves: two other rooms stand where the two doors were, with something else in each.
//   A thing that is of no use in one of the two rooms (gifts: 0) never lies behind either.
// ROOMS come from src/rooms/<id>_door.js: R.Path.room({ id, name, at: 'IN THE ..' if it is not that, lies: 'high'|'hall'|'deep', want: how it is won in at most 27 letters, hard: 1..6 (wins of a planner bot, 1 easy), gifts: { thing: [on the door for one, for two, on the card for one, for two] or 0 (of little use in here) } where a thing does not simply do what it says, likes: 'S'|'G'|'F'|null, late: true if never first, window: function (p, L, D) }).
//   The pool can grow without a change here. With fewer rooms than places a room can stand twice in the fortress, never twice on one walk: what comes into sight is set right for the way you came (sight()).
// THE STATE: { v, seed, at: id of the place you stand in (null: before the gate), way: [ids], keep: { p: [things], r: [things] } what each of you still has from the last pair of doors, nodes: { id: { id, s: 1..6, r: row, up, down, room, thing, seen } }, first: [up, down], fell: how often you fell before these two doors,
//     stay: [things] yours all night, tro: [trophies], grown: how many 5s he has had, slips: [ids] rooms you went past, lean: -1..1 how the ground leans, end: the height you came out at (A.pull), stood: [ids] where you stood after each room, which is another place than the room when the ground gave way }. A place has also d: its danger, tw: the twists.
//   r counts half floors: -4 the highest, 4 the deepest. up and down are ids of the next column, null in the sixth.
(function (R) {
  'use strict';
  var DEEP = 6, EDGE = 4, ROOMS = {}, A = R.Path = { DEEP: DEEP, EDGE: EDGE, ROOMS: ROOMS };
  // What can lie in a room. says: on the door beside its picture, for one and for two of it, 9 letters at most. kind: the blow it gives one more of. Each works for whoever holds it, you or him
  A.THINGS = {
    whet: { name: 'WHETSTONE', says: ['+1 STRIKE', '+2 STRIKE'], kind: 'S', does: ['1 MORE STRIKE IN EVERY HAND', '2 MORE STRIKES IN EVERY HAND'] }, stud: { name: 'IRON STUD', says: ['+1 GUARD', '+2 GUARD'], kind: 'G', does: ['1 MORE GUARD IN EVERY HAND', '2 MORE GUARDS IN EVERY HAND'] }, veil: { name: 'BLACK VEIL', says: ['+1 FEINT', '+2 FEINT'], kind: 'F', does: ['1 MORE FEINT IN EVERY HAND', '2 MORE FEINTS IN EVERY HAND'] },
    bread: { name: 'BREAD', says: ['+4 LIFE', '+8 LIFE'], does: ['4 MORE HEALTH', '8 MORE HEALTH'] }, coal: { name: 'COAL', says: ['1 HIT +4', '2 HITS +4'], does: ['ONE HIT TAKES 4 MORE', 'TWO HITS TAKE 4 MORE EACH'] }, coin: { name: 'COIN', says: ['WIN 1 TIE', '2 TIES'], does: ['WINS ONE TIE THAT WOULD BE LOST', 'WINS TWO TIES THAT WOULD BE LOST'] }
  };
  // What makes him stronger in a room, one step of danger each. not: it is not used in a room where this thing is of no use. soft: it makes the room easier
  A.TWISTS = {
    big: { short: ['HE HAS 5 MORE HEALTH', '1 MORE STEP FOR HIM'], says: 'HE HAS 5 MORE HEALTH', nave: 'HE HAS 1 MORE STEP', not: 'bread' }, rage: { short: ['AT HALF HEALTH HE HITS +2'], says: 'UNDER HALF HEALTH HE HITS 2 HARDER', not: 'coal', but: ['nave'] }, mean: { short: ['HIS HITS TAKE 1 MORE'], says: 'HIS HITS TAKE 1 MORE', not: 'coal', but: ['nave'] }, toll: { short: ['YOU START 4 HEALTH LOWER', 'YOU START 1 STEP BACK'], says: 'THE WAY IN COSTS YOU 4 HEALTH', nave: 'THE WAY IN COSTS YOU 1 STEP', not: 'bread' },
    thief: { short: ['WHAT YOU KEPT IS USELESS'], says: 'NOTHING YOU CARRIED IN WORKS HERE', strips: true }, luck: { short: ['HE WINS ONE TIE'], says: 'HE WINS ONE TIE', not: 'coin', has: 'coin' }, edgeS: { short: ['HE HOLDS 1 MORE STRIKE'], says: 'HE HOLDS 1 MORE STRIKE', not: 'whet', has: 'whet' }, edgeG: { short: ['HE HOLDS 1 MORE GUARD'], says: 'HE HOLDS 1 MORE GUARD', not: 'stud', has: 'stud' }, edgeF: { short: ['HE HOLDS 1 MORE FEINT'], says: 'HE HOLDS 1 MORE FEINT', not: 'veil', has: 'veil' },
    hurt: { short: ['HE STARTS 5 HEALTH LOWER', 'HE STARTS 1 STEP BACK'], says: 'HE IS HURT: 5 LESS HEALTH', nave: 'HE IS HURT: 1 STEP LESS', not: 'bread', soft: true }, slow: { short: ['YOU WIN ONE TIE'], says: 'YOU WIN ONE TIE', not: 'coin', mine: 'coin', soft: true }, bare: { short: ['YOU HOLD 1 MORE GUARD'], says: 'YOU HOLD 1 MORE GUARD', not: 'stud', mine: 'stud', soft: true }, wind: { short: ['YOUR FIRST HIT TAKES +4', 'YOUR FIRST HIT: +1 STEP'], says: 'YOUR FIRST HIT TAKES 4 MORE', nave: 'YOUR FIRST HIT PUSHES 1 MORE', not: 'coal', mine: 'coal', soft: true }
  };
  // What a 5 pays, for the seventh fight only
  A.TROPHIES = {
    wound: { name: 'OPEN WOUND', does: 'HE BEGINS EVERY STAGE OF THE LAST FIGHT WEAKER.', short: 'HE ENDS WEAKER' }, breath: { name: 'SECOND BREATH', does: 'THE FIRST TIME YOU FALL IN THE LAST FIGHT, YOU GET UP AND HE STAYS HURT.', short: 'A SECOND LIFE' }, face: { name: 'HIS OTHER FACE', does: 'BEHIND THE LAST DOOR YOU CHOOSE BETWEEN TWO OF HIM.', short: 'PICK LAST FIGHT' }
  };
  A.SLIPS = 2; A.STAYS = 3;
  A.shut = {};                                                       // rooms that never stand on the path: { id: true }. They can still be picked from the list
  function open(P, s) { var l = Object.keys(ROOMS).filter(function (k) { return !A.shut[k]; }).sort(); return P && P.plain ? R.First.pool(s, l) : l; }      // P.plain: the fortress of the first night, few rooms and no danger (first.rule.js)
  A.room = function (q) { ROOMS[q.id] = q; return q; };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s, n) { var h = (n ^ 2166136261) >>> 0, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
  function pick(g, l) { return l[Math.floor(g() * l.length)]; }
  function key(s, r) { return s + (r < 0 ? 'u' : 'd') + Math.abs(r); }

  // ------------------------------------------------------------------ the web. Every step is a tower, with a room on every floor that can be reached, also by sinking or rising. Most stairs go half a floor; about one in eight is a long one, past a whole room
  function web(g) {
    var N = {}, s, r, q, m;
    for (s = 1; s <= DEEP; s++) for (m = s === 1 ? 1 : EDGE, r = -m; r <= m; r++) if ((r - s) % 2 === 0) N[key(s, r)] = { id: key(s, r), s: s, r: r, up: null, down: null, room: null, thing: null, d: level(r), tw: [], seen: false };
    Object.keys(N).forEach(function (k) {
      q = N[k]; if (q.s === DEEP) return; m = g(); var u = q.r - 1, d = q.r + 1; if (u < -EDGE) { u += 2; d += 2; } else if (d > EDGE) { u -= 2; d -= 2; } else if (m < 0.06 && N[key(q.s + 1, q.r - 3)]) u = q.r - 3; else if (m > 0.94 && N[key(q.s + 1, q.r + 3)]) d = q.r + 3;      // under the roof and over the rock both ways lead back
      q.up = key(q.s + 1, u); q.down = key(q.s + 1, d);
    });
    return { nodes: N, first: [key(1, -1), key(1, 1)] };
  }
  function before(P, id) { return Object.keys(P.nodes).filter(function (k) { return P.nodes[k].up === id || P.nodes[k].down === id; }); }
  function above(P, id, o) { o = o || {}; before(P, id).forEach(function (k) { if (!o[k]) { o[k] = true; above(P, k, o); } }); return o; }      // every place from which this one can be reached
  function mates(P, id) { var l = before(P, id).map(function (k) { return P.nodes[k].up === id ? P.nodes[k].down : P.nodes[k].up; }), i = P.first.indexOf(id); if (i >= 0) l.push(P.first[1 - i]); return l; }      // the other door, wherever this one is a door

  function height(n) { return n.r <= -2 ? 'high' : n.r >= 2 ? 'deep' : 'hall'; }
  function fill(P, g) {
    var ids = Object.keys(P.nodes), used = {}, TH = Object.keys(A.THINGS);
    ids.forEach(function (id) {
      var n = P.nodes[id], an = Object.keys(above(P, id)), ma = mates(P, id), best = null, bv = 1e9;
      open(P, n.s).forEach(function (r) {
        var q = ROOMS[r], v = g() * 1.5 + (used[r] || 0) * 1.2; if (n.s === 1 && q.late) v += 50; if (!holds(r, n.d, P)) v += 200; an.forEach(function (k) { if (P.nodes[k].room === r) v += 6; }); ma.forEach(function (k) { if (P.nodes[k].room === r) v += 100; else if (P.nodes[k].room && !pair(r, P.nodes[k].room)) v += 60; });
        if (q.lies && q.lies !== height(n)) v += q.lies === 'hall' || height(n) === 'hall' ? 0.9 : 2.5; if (v < bv) { bv = v; best = r; }
      });
      n.room = best; used[best] = (used[best] || 0) + 1;
    });
    ids.forEach(function (id) { P.nodes[id].thing = thing(P, P.nodes[id], g, TH); });
    ids.forEach(function (id) { var n = P.nodes[id]; danger(P, n); });
  }
  // THE HEIGHT IS THE DANGER: the gate lies in the middle; up it gets easier, down harder
  function level(r) { return r < -2 ? 1 : r < 0 ? 2 : r < 2 ? 3 : r < 3 ? 4 : 5; }      // a floor is one step of danger: two doors side by side are never equally dangerous
  function part(room) { var h = ROOMS[room].hard; return h <= 2 ? 1 : h <= 4 ? 2 : 3; }
  // The twists this room can have: soft ones make it easier, the others harder. Of the three that give him one more of a kind two at most
  function able(room, soft) { return Object.keys(A.TWISTS).filter(function (t) { var q = A.TWISTS[t]; return !!q.soft === !!soft && !dull(room, q.not) && !(q.but && q.but.indexOf(room) >= 0); }); }
  function most(room) { var l = able(room), e = l.filter(function (t) { return /^edge/.test(t); }).length; return l.length - e + Math.min(2, e); }
  function holds(room, d, P) { if (P && P.plain) return true; var x = d - part(room); return x >= -1 && x <= most(room); }      // can this room be made this dangerous
  function danger(P, n) {
    if (P.plain) { n.tw = []; return; }
    var g = rng(hash(n.id + n.room + 'danger' + P.fell, P.seed)), x = n.d - part(n.room), l = able(n.room, x < 0), o = [], i; n.tw = o; if (x < 0) { o.push(pick(g, l)); return; }
    while (o.length < x && l.length) { i = Math.floor(g() * l.length); if (!(/^edge/.test(l[i]) && o.filter(function (t) { return /^edge/.test(t); }).length > 1)) o.push(l[i]); l.splice(i, 1); }
  }
  function dull(room, t) { return !!ROOMS[room] && (ROOMS[room].gifts || {})[t] === 0; }
  // Two rooms can stand side by side only if at least two things are of use in both
  function pair(a, b) { return Object.keys(A.THINGS).filter(function (t) { return !dull(a, t) && !dull(b, t); }).length > 1; }
  // What can lie here: of use in this room and in the one behind the other door, and not the same as there. ids: the other doors that count, else all there can be
  function good(P, n, TH, ids) { var ma = (ids || mates(P, n.id)).map(function (k) { return P.nodes[k]; }); return TH.filter(function (t) { return !dull(n.room, t) && ma.every(function (m) { return m.thing !== t && !dull(m.room, t); }); }); }
  function thing(P, n, g, TH) { var l = good(P, n, TH); l = l.length ? l : TH; return pick(g, l.concat(l.filter(function (t) { return t !== 'coin'; }))); }      // a coin helps every blow, so it lies there half as often

  A.build = function (seed, plain) { var g = rng(seed), w = web(g), P = { v: 2, seed: seed >>> 0, at: null, way: [], nodes: w.nodes, first: w.first, keep: { p: [], r: [] }, fell: 0, stay: [], tro: [], grown: 0, slips: [], lean: 0, end: null, stood: [] }; if (plain) { P.plain = true; P.lvl = 0; } fill(P, g); sight(P); return P; };
  // The two doors before you, upper one first; [] after the sixth room
  A.doors = function (P) { if (P.at === null) return P.first.slice(); var n = P.nodes[P.at]; return n.up ? [n.up, n.down] : []; };
  // What you can see: the two doors and the doors behind them. A room you have been in never stands there again
  function sight(P) {
    var been = P.way.map(function (k) { return P.nodes[k].room; }), d = A.doors(P), l = [];
    function set(id, not) {
      var n = P.nodes[id], ma; if (!n) return; ma = d.indexOf(id) >= 0 ? P.nodes[d[1 - d.indexOf(id)]] : null; if (n.seen && been.indexOf(n.room) < 0 && !(ma && ma.seen && (ma.room === n.room || !pair(ma.room, n.room)))) return; n.seen = true; still(id, not); danger(P, n);      // seen before from elsewhere: it stays, unless you have been in that room since
    }
    function still(id, not) {      // the room that stands here from now on
      var n = P.nodes[id], g, pool, ma; ma = mates(P, id).filter(function (k) { return P.nodes[k].seen; }).map(function (k) { return P.nodes[k].room; }); if (not.indexOf(n.room) < 0 && ma.indexOf(n.room) < 0 && ma.every(function (r) { return pair(r, n.room); })) return;
      g = rng(hash(id + P.way.join(), P.seed)); pool = open(P, n.s).filter(function (r) { return not.indexOf(r) < 0 && !(n.s === 1 && ROOMS[r].late) && holds(r, n.d, P); }); l = pool.filter(function (r) { return ma.indexOf(r) < 0; }); if (l.length) pool = l; l = pool.filter(function (r) { return ma.every(function (m) { return pair(m, r); }); }); if (l.length) pool = l;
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
    var d = A.doors(P), o = d[0] === id ? d[1] : d[0], a = P.nodes[id], b = P.nodes[o], t = a.thing, u = b.thing, m = a.d > 1 && t !== 'coin' ? 2 : 1, h = b.d > 1 && u !== 'coin' ? 2 : 1, tw = a.tw.map(function (k) { return A.TWISTS[k]; });
    function has(w) { return tw.map(function (q) { return q[w]; }).filter(Boolean); }
    return R.First.mask(P, { n: m, hisN: h, id: id, has: { p: has('mine'), r: has('has') }, d: a.d, tw: a.tw, night: a.d < 3 ? 0 : a.d === 4 ? m : 1, trophy: a.d === 5 ? trophy(P, id) : null, grows: b.d === 5, slip: a.d > 3 && P.slips.length < A.SLIPS, room: P.nodes[id].room, mine: P.nodes[id].thing, his: P.nodes[o].thing, other: o, bag: { p: many(t, m).concat(tw.some(function (q) { return q.strips; }) ? [] : P.keep.p.concat(P.stay), has('mine')), r: many(u, h).concat(P.keep.r, has('has')) } });
  };
  // The one that lies here: one you don't have yet; with all of them, another wound
  function trophy(P, id) { var l = Object.keys(A.TROPHIES).filter(function (t) { return P.tro.indexOf(t) < 0; }); return l.length ? pick(rng(hash(id + 'trophy', P.seed)), l) : 'wound'; }
  // What the fight is given besides: changes the options of N.start
  A.twist = function (tw, room, o) {
    tw.forEach(function (t) {
      if (t === 'big' || t === 'hurt') { if (o.steps) o.steps.r += t === 'big' ? 1 : -1; else { o.hpR += t === 'big' ? 5 : -5; o.hpRMax = Math.max(1, o.hpR); } }
      if (t === 'toll') { if (o.steps) o.steps.p--; else { o.hp -= 4; o.hpMax -= 4; } } if (t === 'rage') o.rage = 2; if (t === 'mean') o.mean = 1; if (t === 'wary') o.wary = true; if (t === 'blind') o.blind = true;
    }); return o;
  };
  A.brief = function (t, room) { var q = A.TWISTS[t]; return q.short[room === 'nave' && q.short[1] ? 1 : 0]; };      // on the door, 27 letters at most
  A.tells = function (t, room) { var q = A.TWISTS[t]; return room === 'nave' && q.nave || q.says; };
  // What n of a thing do in a room, in 9 letters: [words, of little use in here]
  A.says = function (room, t, n) { var g = (ROOMS[room].gifts || {})[t]; return [(g || A.THINGS[t].says)[n > 1 ? 1 : 0], g === 0]; };
  A.fall = function (P) {
    if (P.plain) { P.fell++; return; }                              // the first night: nothing burns, nothing moves
    var d = A.doors(P), g = rng(hash(d.join() + 'fall' + P.fell, P.seed)), was = d.map(function (k) { return P.nodes[k].room; }), old = d.map(function (k) { return P.nodes[k].thing; }), been = P.way.map(function (k) { return P.nodes[k].room; }), near = [], l, m;
    d.forEach(function (k) { var n = P.nodes[k]; [n.up, n.down].forEach(function (z) { if (z && near.indexOf(z) < 0) near.push(z); }); }); P.fell++; P.keep.p = [];
    l = open().filter(function (r) { return been.indexOf(r) < 0 && was.indexOf(r) < 0 && !(!P.way.length && ROOMS[r].late); }); m = l.filter(function (r) { return near.every(function (z) { return P.nodes[z].room !== r; }); }); if (m.length > 1) l = m;
    d.forEach(function (k, i) { var n = P.nodes[k], q = l.filter(function (r) { return holds(r, n.d) && !(i && r === P.nodes[d[0]].room); }), z = i ? q.filter(function (r) { return pair(r, P.nodes[d[0]].room); }) : q; if (z.length || q.length) n.room = pick(g, z.length ? z : q); });
    d.forEach(function (k) { danger(P, P.nodes[k]); });
    d.forEach(function (k) { P.nodes[k].thing = null; }); d.forEach(function (k, i) { var q = good(P, P.nodes[k], Object.keys(A.THINGS), [d[1 - i]]), f = q.filter(function (t) { return old.indexOf(t) < 0; }); P.nodes[k].thing = pick(g, f.length ? f : q); });
    near.forEach(function (z) { P.nodes[z].seen = false; }); sight(P);
  };
  A.won = function (P, id) { var o = A.offer(P, id); for (var i = 0; i < o.night; i++) P.stay.push(o.mine); P.stay = P.stay.slice(-A.STAYS); if (o.trophy) P.tro.push(o.trophy); if (o.grows) P.grown++; P.keep = R.First.of(P) < R.First.L.STAYS ? { p: [], r: [] } : { p: many(o.mine, o.n).slice(o.night), r: many(o.his, o.hisN) }; P.at = id; P.end = P.nodes[id].r; P.way.push(id); P.stood.push(id); P.fell = 0; sight(P); };
  A.slip = function (P, id) { var o = A.offer(P, id); if (!o.slip) return false; if (o.trophy) P.grown++; if (o.grows) P.grown++; P.slips.push(id); P.keep = { p: [], r: many(o.mine, o.n).concat(many(o.his, o.hisN)) }; P.at = id; P.end = P.nodes[id].r; P.way.push(id); P.stood.push(id); P.fell = 0; sight(P); return true; };
  A.score = function (P) { return P.way.reduce(function (a, k) { return a + (P.slips.indexOf(k) < 0 ? P.nodes[k].d : 0); }, 0); };      // the danger you fought through, 30 at most
  // YOUR DEEDS PULL YOU. Break him and the floor cracks; twice, and it gives way: you sink a whole floor. Let him up and a light shows above; twice, and you rise a floor. One takes back the other. A betrayal does neither.
  // One way against the pull is half a floor, two deeds are a whole one: so the doors can just hold you where you are. After won(). -> 'crack' | 'sink' | 'light' | 'rise' | 'even' | null
  // At the top and at the bottom there is no further floor: the crack stays a crack. id: the room it is done in, if you have not left it yet
  A.leans = function (P, deed, id) { if (R.First.of(P) < R.First.L.FLOOR) return null; var n = P.nodes[id || P.at], x = deed === 'break' ? 1 : deed === 'letup' ? -1 : 0, l = P.lean + x; if (!x) return null; if (Math.abs(l) > 1 && !P.nodes[key(n.s, n.r + x * 2)]) l = x; return l > 1 ? 'sink' : l < -1 ? 'rise' : l > 0 ? 'crack' : l < 0 ? 'light' : 'even'; };
  A.pull = function (P, deed) {
    var w = A.leans(P, deed), n = P.nodes[P.at]; if (!w) return w; P.lean = w === 'crack' ? 1 : w === 'light' ? -1 : 0;
    if (w === 'sink' || w === 'rise') { P.at = key(n.s, n.r + (w === 'sink' ? 2 : -2)); P.end = P.nodes[P.at].r; P.stood[P.stood.length - 1] = P.at; Object.keys(P.nodes).forEach(function (k) { if (P.nodes[k].s > n.s) P.nodes[k].seen = false; }); if (n.s < DEEP) sight(P); }
    return w;
  };
  // WHERE YOU END IS WHO WAITS. The peak: the Duel. The bottom: the Cruel. Between them it is what you did: broken more than betrayed, the Hunt, else the Liar. deeds: ['break' ..] of tonight
  A.PEAK = -3; A.PIT = 3;
  A.who = function (end, deeds) { var n = function (d) { return deeds.filter(function (q) { return q === d; }).length; }; return end <= A.PEAK ? 'duel' : end >= A.PIT ? 'cruel' : n('break') > n('betray') || n('break') === n('betray') && n('break') && deeds.lastIndexOf('break') > deeds.lastIndexOf('betray') ? 'hunt' : 'liar'; };
  A.ahead = function (P) { var o = {}; function go(id) { if (!id || o[id]) return; o[id] = true; go(P.nodes[id].up); go(P.nodes[id].down); } A.doors(P).forEach(go); return o; };      // every place that can still be reached
  // Every place you could still come to, also by what your deeds do to the floor
  A.reach = function (P) {
    var o = {}, was = {}; function go(id, l) { if (!id || was[id + l]) return; was[id + l] = o[id] = true; var n = P.nodes[id], x, m, z; if (n.up) for (x = -1; x < 2; x++) { m = l + x; z = m > 1 ? key(n.s, n.r + 2) : m < -1 ? key(n.s, n.r - 2) : id; if (m > 1 || m < -1) { m = 0; if (!P.nodes[z]) continue; o[z] = true; } go(P.nodes[z].up, m); go(P.nodes[z].down, m); } }
    A.doors(P).forEach(function (k) { go(k, P.lean); }); return o;
  };
  A.zone = function (r) { return r <= A.PEAK ? 0 : r >= A.PIT ? 2 : 1; };      // 0 the peak, 1 between, 2 the bottom
  A.ways = function (P, from) { var m = {}; function n(id) { if (m[id]) return m[id]; var q = P.nodes[id]; return (m[id] = q.up ? n(q.up) + n(q.down) : 1); } return from ? n(from) : n(P.first[0]) + n(P.first[1]); };
  A.level = level; A.part = part; A.holds = holds; A.height = height; A.rng = rng;
})(globalThis.RIVAL = globalThis.RIVAL || {});
