// SHOW ME MY RIVAL 2.0 - R.Fort: the rooms of the fortress besides the Nave, each a detailed fight (R.Classic) in soot and bone. One room = files <room>_*.js in this folder.
// The look and how to build a fight in it: v2/LOOK.md
//
//   R.Fort.room(id, { name, arena: o => arena (R.Grit.place), options: () => ({...}), who, pwho, near, far, mid, walk, walkSpeed, music, ghost, text, hp, hpR, ink, span })
//       phrases: false: only the room's own moves, never the general ones (for a room whose ground has an edge or whose moves carry the rule)
//       lineTop: row of his words while you choose what to do with him (default just above the three deeds)
//       ink: a hand of your own (R.Grit.INKS), default 'ash'; span: [70, 290] how far S.go may lead them. Makes the set 'f_<id>'. S.o are the options of this fight, fresh each time. who: the Rival's body, pwho: yours ('ash7')
//   R.Fort.on(id, { enter, lost, kneel, wait, break, letup, betray })     coroutines on the stage S; each file may add its own
//       and plain functions: start(S, F) before the first picture, before(S, F, r) when a blow is settled but its move has not begun, hit(S, F, r) in the moment a blow lands, turn(S, F, r) after it is over, wait(S, dt) while he kneels,
//       floors(L, H) -> [row, row]: where the ground lies while you choose and while a blow runs (L: U.layout(), H: the height of the screen)
//   The room's own goal is not here but in <id>.rule.js (R.NightRooms.add, src/night/night.rule.js); without one the room is plain health
//   R.Fort.add(id, cell, move, who, flags, fn)                            a move, as R.Classic.add. fn*(c, A, L, d, S). Whatever a move changes on the bodies, the camera and the lists below is put back when it ends
//       turn(S, F, r) runs after each exchange that does not end the fight: a plain function, or a coroutine for a scene between two blows
//       S.fx.back / S.fx.front: lists of f(g, ox, fy, t), drawn behind and before the bodies while the move runs (world x minus ox, fy is the floor's row); S.fx.hook = f(dt)
//       flag z: only as the last blow of the fight, chosen before all others
//   R.Fort.H: small tools for moves (below).   S.go(x): from now on the two of them stand around x
(function (R) {
  'use strict';
  var F = R.Fort = { rooms: {} }, PI = Math.PI, H = F.H = {};
  // Blows of the body or the blade that ended a step short of the other: the picture of the hit carries the winner on until he touches (met() in _stage7.js). A blow with a thing of the room does not belong here
  F.REACH = { bones: ' fence bow letfall highbar ', fever: ' afteryou ', leak: ' cardturn ', ice: ' waltz needle hinge ', outer: ' asthegate joust ', quarry: ' onecrumb onefoot ', sleeper: ' trampoline measured yourfoot ', stage: ' cue dead bow ', scales: ' twoweights ', bridge: ' frombelow ', liar: ' heels othersun ', duel: ' greeting ' };
  function def(id) { return F.rooms[id] || (F.rooms[id] = { id: id }); }
  F.room = function (id, q) {
    var r = def(id), k, on = {}; for (k in q) r[k] = q[k]; r.o = on;
    R.Classic.set('f_' + id, { own: true, brisk: true, phrases: q.phrases === undefined ? false : q.phrases, ghost: q.ghost || [96, 95], arena: (function (a) { var b = a.back; if (R.Grit.lay) a.back = function (g, t, cam, op) { R.Grit.lay(id, 'back', a.o); return b.call(a, g, t, cam, op); }; return function () { return a; }; })(q.arena(on)), who: q.who || 'r1', pwho: q.pwho || 'ash7', near: q.near || 66, far: q.far || 84, walk: q.walk, walkSpeed: q.walkSpeed || 30, mid: q.mid === undefined ? 180 : q.mid, o: on, lamp: q.lamp || [1, 0.9, 0.75] });
  };
  F.on = function (id, q) { var r = def(id), k; for (k in q) r[k] = q[k]; };
  F.of = function (set) { return set && set.slice(0, 2) === 'f_' ? F.rooms[set.slice(2)] : null; };
  // a new fight on the stage: options as new, nothing left over
  F.make = function (S, name) { var r = F.of(name), z, q; S.fort = r; if (S.st) S.st.fort = true; S.o = r.o; for (q in r.o) delete r.o[q]; z = r.options ? r.options() : {}; for (q in z) r.o[q] = z[q]; S.moved = true; S.go = function (x) { var b = r.span || [70, 290]; S.mid = Math.max(b[0], Math.min(b[1], x)); }; if (r.ready) r.ready(S); return S; };

  F.add = function (id, cell, move, who, flags, fn) {
    R.Classic.add('f_' + id, cell, move, who, flags, function* (c, A, L, d, S) {
      var st = S.st, k = S.kit, P = S.P, V = S.V, q = S.fx = { back: [], front: [], hook: null }, b0 = st.behind, f0 = st.front, e0 = st.each, ok = false;
      c.W = A; c.L = L; c.d = d; c.reach = flags.indexOf('t') >= 0 || (F.REACH[id] || '').indexOf(' ' + move + ' ') >= 0; st.reach = { far: c.reach ? 26 : 7, was: [] }; c.pow = Math.min(c.pow, 1.18); c.nopeak = true; k.col(c.won === 'r' ? 19 : 23); st.top = A === P ? 'p' : 'r';
      st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); for (var i = 0; i < q.back.length; i++) q.back[i](g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { for (var i = 0; i < q.front.length; i++) q.front[i](g, ox, fy, st.clock); if (f0) f0(g, ox, fy); };
      st.each = function (dt) { if (e0) e0(dt); if (q.hook) q.hook(dt); };
      try { yield* fn(c, A, L, d, S); ok = true; } finally {
        st.reach = null; st.behind = b0 || null; st.front = f0 || null; st.each = e0 || null; q.back.length = q.front.length = 0; q.hook = null; P.free = V.free = false; P.hidden = V.hidden = false; P.sink = V.sink = false; P.trail = V.trail = 0; P.tint = V.tint = 0; k.ts(1); k.dark(0); k.black(0); if (P.y > 0) P.y = 0; if (V.y > 0) V.y = 0;
        if (!S.finish || !ok) { k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; }
      }
    });
  };

  // ------------------------------------------------------------------ tools (as the Nave's moves have them, src/night/nave_yours.js)
  H.sgn = function (v) { return v < 0 ? -1 : 1; };
  H.cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  H.rad = function (d, a) { return d > 0 ? a : PI - a; };
  H.rect = function (g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  H.sfx = function (n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* no sound is not a fault */ } };
  H.near = function (S, z, x) { var m = S.kit.cam; m.zf = z; m.hold = x === undefined ? null : x; m.fast = 9; };                               // the camera goes there
  H.jump = function (S, z, x) { var m = S.kit.cam; S.P.free = S.V.free = true; m.zf = z; m.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); m.hold = m.foc = x; m.look = 0; m.fast = 9; };      // it is there at once: a cut
  H.loose = function (S, z) { var m = S.kit.cam; S.P.free = S.V.free = false; m.hold = null; m.zf = z || 0; m.fast = 9; };
  H.ground = function (a, k) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; };
  H.stone = function (S, x, y, n, d) { S.st.fx.burst('shard', x, y, n, { dir: d > 0 ? -0.5 : PI + 0.5, spread: 1.6, speed: 1.6, colors: [5, 6, 7, 8] }); };
  H.clang = function (S, x, y, v, up) { var k = S.kit; if (v > 0.35) R.Art.fx7.clash(x, y, Math.min(1.3, v), H.sgn(S.V.x - S.P.x), false, 23, S.st); k.spark(x, y, 5 + v * 12 | 0, up === undefined ? -PI / 2 : up, up === undefined ? 5 : 1.6, 200 + 90 * v, 23, 22); if (v > 0.7) k.ring(x, y, 10 + 16 * v, 1, 0.16, 23, 3); k.hold(0.02 + 0.045 * v); k.shake(0.8 + 2 * v); k.punch(0.06 * v); };
  // The blow that counts, taken over from the stage's own fall, so that he can fall in another way each time
  H.land = function (c, S, d) { var k = S.kit, L = c.L; k.blow(c, 'skid', 2, 0, d); k.halt(L); L.land = ''; L.getup = false; L.skid = 0; if (!c.won || c.won === 'p') k.hit.lamp(L.x, L.y - 26, c.pow); return d; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
