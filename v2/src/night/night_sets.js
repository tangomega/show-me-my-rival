// SHOW ME MY RIVAL 2.0 - the places of the fortress's first piece, on the detailed stage (R.Classic), and what happens in them when he is on his knees.
//   nave   the first game's church with its own shoves (src/scenes/_moves_a.js): a blow is a distance, the piers break. Steps are ground: R.NightSets.at(F)
//   gate   the same church on the night after: he is your own shape, black, with cracks of gold
//   kiln   the smith (v2/src/beats/kiln_*.js)
//   road   the hunt's plain, the first game's eighth stage
// R.NightSets.enter[room](S), .kneel(S, room), .act(S, room, deed): coroutines on the stage S.
(function (R) {
  'use strict';
  var N = R.NightSets = {}, PI = Math.PI, DOOR = 360, X0 = 84, X1 = 300, rooms = {};
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* no sound is not a fault */ } }
  function options() { return { turn: 0, flash: 0, end: 0, doors: 0, doorX: DOOR, passed: 4, broken: [0, 0, 0, 0, 0], torn: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], smashD: 1, snuffed: false }; }
  // The picture of the church is as high as an old phone. On a tall one its top row goes on upward, darker and darker.
  function upward(g, e, fy) {
    var y = Math.max(0, Math.round(fy) + Math.max(e.aisle.oy, e.arches.oy)) + 1, i, m = g.getTransform(); if (y < 3) return;
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(g.canvas, m.e, m.f + y * m.d, 180 * m.a, m.d, 0, 0, 180, y); for (i = 0; i < 4; i++) { g.globalAlpha = 0.28; g.fillStyle = R.Pal.hex[1]; g.fillRect(0, 0, 180, Math.round(y * (4 - i) / 4)); } g.restore();
  }
  function church(o) { var rough = R.Art.gritNave ? R.Art.gritNave(o) : null; return function () { if (rough && R.Grit.style) return rough; var a = R.Art.ROOMS.nave; return { id: 'nave', back: function (g, t, cam, op) { a.bg(g, t, cam, op); upward(g, a.prime(), op.floorY - cam.y); }, front: a.fg, o: o, style: 1, tag: 'n', bounds: [-20, 440], light: R.Art.LIGHT6.nave, prime: a.prime }; }; }
  var on = options(), og = options();
  R.Classic.set('n_nave', { own: true, brisk: true, ghost: [96, 95], arena: church(on), who: 'r1', pwho: 'ash7', near: 66, far: 84, walkSpeed: 30, mid: 200, o: on, lamp: [1, 0.86, 0.62] });
  R.Classic.set('n_gate', { own: true, ghost: [96, 95], arena: church(og), who: 'k4', pwho: 'ash7', near: 66, far: 84, walkSpeed: 30, mid: 200, o: og, lamp: [0.8, 0.9, 1] });
  var ROAD = N.ROAD = { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] }, shed: 3 };      // shed: how many of the six swords have left his back
  R.Classic.set('n_road', { own: true, arena: function () { return {}; }, act: 8, actOpts: ROAD, who: 'k8', pwho: 'ash7', near: 84, far: 100, walkSpeed: 22, mid: 90 });

  // Where on the floor the two of them stand: his last step is the threshold, yours is the altar.
  N.at = function (F) { var all = F.p.steps + F.r.steps; return X1 - (X1 - X0) * (F.r.steps / Math.max(1, all)); };
  N.STEP = function (F) { return (X1 - X0) / Math.max(1, F.p.steps + F.r.steps); };
  N.PACE = 34;

  N.make = function (sc, name) {
    if (R.Grit && R.Grit.stain) R.Grit.stain.set('', 0);
    if (R.Grit) R.Grit.use(name === 'n_road' ? '' : name === 'kiln' ? 'soot' : R.Fort && R.Fort.of(name) && R.Fort.of(name).ink || 'ash');                 // the hand each place is painted in (src/art/grit7.js); the road keeps the hunt's own
    var S = R.Classic.stage(sc, name), set = R.Classic.sets[name], o = set.o, k = S.kit, q, z;
    S.name = name; S.church = !!o && !(R.Fort && R.Fort.of(name)); S.o = o || {}; if (S.st) S.st.fort = false; if (o && !S.church) return R.Fort.make(S, name);
    if (o) {
      z = options(); for (q in z) o[q] = z[q];
      if (!rooms[name]) {
        rooms[name] = R.RoomMoves.nave({ st: S.st, k: k, P: S.P, V: S.V, o: o, want: {}, E: R.Engine, sfx: function (n, p) { try { R.Audio.sfx(n, p); } catch (e) { /* silent */ } }, DOOR: DOOR, view: function () { return { stone: true }; } });
        rooms[name].phrases(S.st.add);
      }
      S.M = rooms[name]; S.moved = true;
    }
    return S;
  };
  // A new start on the same stage: where they stand, nothing left over from the scene before.
  N.place = function (S, x, w) {
    var k = S.kit, P = S.P, V = S.V; k.reset(); k.black(0); k.dark(0); S.st.anchor = null; S.mid = x; w = w || 33;
    P.hidden = V.hidden = false; P.free = V.free = false; P.down = V.down = false; P.y = V.y = 0; k.halt(P); k.halt(V); P.x = P.px = x - w; V.x = V.px = x + w; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle');
    S.st.cam.hold = null; S.st.cam.zf = 0; S.st.cam.fast = 6; S.st.cam.foc = x; S.over = null; S.busy = false; S.pace = null;
  };

  function* step(k, a, dx, n, clip) { for (var i = 0; i < n; i++) { k.play(a, clip || 'walk'); k.go(a, a.x + dx, 0.3, k.eLin); sfx('step', 0.6 + (i & 1) * 0.08, 0.7); yield 0.3; } k.play(a, 'idle', 0.2); }
  function cam(S, z, x) { var c = S.st.cam; c.zf = z; c.hold = x; }

  // ------------------------------------------------------------------ coming in
  N.enter = {
    n_nave: function* (S) { S.busy = true; S.st.breathe(false); if (R.NaveEnter) yield* R.NaveEnter(S); else yield* S.M.enter(); S.busy = false; S.st.breathe(true); },
    // the one in the seat gets up. It is you.
    n_gate: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.mid; S.busy = true; S.st.breathe(false);
      P.free = V.free = true; k.pose(V, 'kneel', 9); k.play(V, 'kneel', 0.1); V.x = V.px = x + 60; V.flip = true; P.x = P.px = x - 74; k.play(P, 'walk'); k.go(P, x - 40, 1.5, k.eLin); S.o.passed = 1; cam(S, 1.35, x + 56); yield 0.5; sfx('step', 0.7); yield 0.5; sfx('step', 0.76); yield 0.5; k.play(P, 'idle');
      yield 0.5; S.o.passed = 4; sfx('gust', 1.2, 0.7); k.play(V, 'rise', 0.9); yield 1.1; k.play(V, 'idle', 0.3); sfx('draw', 0.7); yield 0.6; cam(S, 0, null); S.st.cam.hold = null; k.go(V, x + 38, 0.8, k.eIO); yield 0.8;
      P.free = V.free = false; S.busy = false; S.st.breathe(true);
    },
    kiln: function* (S) { var k = S.kit, V = S.V, P = S.P; S.busy = true; P.x = P.px = S.mid - 66; k.play(P, 'walk'); k.go(P, S.mid - 37, 1, k.eLin); yield 0.4; S.flare(0.5, 0.8); sfx('clang', 0.7, 0.8); V.hurt = 0; yield 0.7; k.play(P, 'idle'); S.busy = false; },
    n_road: function* (S) { var k = S.kit, V = S.V; S.busy = true; V.x = V.px = S.mid + 82; k.play(V, 'walk'); k.go(V, S.mid + 42, 1.5, k.eLin); cam(S, 1, S.mid + 20); yield 0.5; sfx('step', 0.45, 1); yield 0.5; sfx('step', 0.42, 1); yield 0.5; k.play(V, 'idle'); cam(S, 0, null); S.busy = false; }
  };

  // ------------------------------------------------------------------ he is beaten, and still there
  N.kneel = function* (S) {
    if (S.fort && S.fort.kneel) { S.busy = true; S.pace = null; S.st.breathe(false); S.kit.reset(); R.Engine.timeScale = 1; S.over = 'p'; S.kit.halt(S.P); S.kit.halt(S.V); S.P.free = S.V.free = true; S.V.hidden = S.P.hidden = false; yield* S.fort.kneel(S); S.kneeling = true; return; }
    if (S.name === 'n_nave' && R.NaveDeeds && R.NaveDeeds.kneel) { yield* R.NaveDeeds.kneel(S); S.kneeling = true; return; }
    var k = S.kit, P = S.P, V = S.V, E = R.Engine, x; S.busy = true; S.st.breathe(false); k.reset(); E.timeScale = 1; S.over = 'p'; P.free = V.free = true; V.hidden = false; V.y = P.y = 0;
    if (S.church) {                                                   // the gate gives way behind him; the day stands in it; he crawls back to the threshold
      k.halt(P); k.halt(V); k.face(P, V.x + 99);
      k.play(V, 'stagger', 0.5); k.go(V, DOOR + 8, 0.7, k.eOut); V.skid = 0.6; sfx('door_burst', 0.8); k.shake(5); E.tween(S.o, 'doors', 1, 0.25, 'out'); E.tween(S.o, 'turn', 1, 0.6, 'io'); cam(S, 1.15, DOOR - 54); yield 0.7; k.play(V, 'kneel', 0.3); sfx('step', 0.5); k.play(P, 'walk'); k.go(P, DOOR - 62, 1.1, k.eLin); yield 0.6;
      k.go(V, DOOR - 6, 0.7, k.eIO); yield 0.35; sfx('step', 0.45, 0.6); yield 0.4; k.play(P, 'idle', 0.3); V.flip = true; P.flip = false; cam(S, 1.35, DOOR - 34);
    } else {
      k.halt(P); k.halt(V); k.play(V, 'kneel', 0.4); sfx('step', 0.45); x = V.x; k.go(P, x - (V.x > P.x ? 40 : -40), 0.6, k.eIO); k.play(P, 'walk'); yield 0.6; k.play(P, 'idle', 0.3); k.face(P, V.x); k.face(V, P.x); cam(S, 1.3, (P.x + V.x) / 2);
      if (S.name === 'kiln') { S.flare(0.4, 1); k.burst('ember', V.x, -26, 8, -PI / 2, 1.4, 1); sfx('ember', 0.7, 0.8); }
    }
    yield 0.5; S.kneeling = true;
  };
  // Small signs that he is alive while you think: he breathes, his sleeve burns.
  N.wait = function (S, dt) { if (!S.kneeling) return; if (S.fort) { if (S.fort.wait) S.fort.wait(S, dt); return; } S.kt = (S.kt || 0) + dt; if (S.name === 'kiln' && S.kt > 0.3) { S.kt = 0; S.kit.burst('ember', S.V.x + (S.V.flip ? -9 : 9), -20, 2, -PI / 2, 1, 0.7); } };

  // ------------------------------------------------------------------ the three things you can do
  function* blade(S, clip, cold) { var k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1; k.cut(P, clip, 0.06); yield 0.06; V.white = 40; V.hurt = 0.3; k.impact(1, 1, cold ? 30 : 10, cold ? 1 : 19); k.hold(0.2); k.line(V.x - d * 26, -26, V.x + d * 40, -20, 3, 0.4, 23, cold ? 30 : 19); k.blood(V.x, -22, 9, d > 0 ? 0 : PI); k.shake(5); sfx('hit', 0.5); sfx('final_blow', 0.7, 0.8); }
  function close(S, u, t) { R.Engine.tween(S.o, 'doors', u, t, 'in'); R.Engine.tween(S.o, 'turn', u, t, 'in'); }
  var ACT = {
    church: {
      // the gate on his hand, and you lean
      break: function* (S) {
        var k = S.kit, P = S.P, V = S.V, E = R.Engine, i, A;
        k.go(V, DOOR + 4, 0.3, k.eIO); k.play(P, 'dash'); k.go(P, DOOR - 34, 0.3, k.eIn); cam(S, 1.6, DOOR - 16); yield 0.32; k.play(P, 'guard', 0.12, 0, 2); close(S, 0.3, 0.16); yield 0.12;
        V.hidden = true; V.x = V.px = DOOR; A = S.arm = { lift: 0, dead: false, dark: S.name === 'n_gate' }; yield 0.04; sfx('guard_break', 0.6); sfx('hit', 0.6); k.shake(5); k.hold(0.12); yield 0.55;      // the leaves shut on his arm: only that is still inside
        for (i = 0; i < 3; i++) { E.tween(A, 'lift', 7 - i * 2, 0.1, 'out'); k.go(P, DOOR - 34 + i, 0.1); yield 0.16; k.go(P, DOOR - 25 + i, 0.12, k.eIn); k.play(P, 'guard', 0.12, 0, 2); yield 0.12; E.tween(S.o, 'doors', 0.2 - i * 0.07, 0.08); E.tween(S.o, 'turn', 0.2 - i * 0.07, 0.08); E.tween(A, 'lift', 0, 0.08); sfx('guard_break', 0.5 - i * 0.05, 0.9); sfx('hit', 0.5 - i * 0.06); k.shake(4 + i); k.blood(DOOR - 9, -8, 5 + i * 4, PI); yield 0.5; }
        A.dead = true; sfx('door_burst', 0.5); sfx('big_bell', 0.5, 0.8); k.shake(7); k.dark(0.5); yield 1.3; k.play(P, 'idle', 0.4); k.go(P, P.x - 10, 0.5, k.eIO); yield 0.6;
      },
      // back inside, and he lights the lamp himself
      letup: function* (S) {
        var k = S.kit, P = S.P, V = S.V, i; S.o.passed = 1; cam(S, 1.2, DOOR - 50);
        k.play(P, 'walk'); k.go(P, DOOR - 26, 0.6, k.eIO); yield 0.65; k.play(P, 'bow', 0.4, 0, 2); yield 0.45; sfx('step', 0.5, 0.6); k.play(V, 'rise', 0.7); for (i = 0; i < 2; i++) { k.go(P, P.x - 26, 0.3, k.eIO); k.go(V, V.x - 13, 0.3, k.eIO); sfx('step', 0.55 + i * 0.05, 0.6); yield 0.34; }
        k.play(P, 'idle', 0.3); close(S, 0, 0.7); yield 0.7; sfx('shove', 0.5, 0.7); k.play(V, 'walk'); V.flip = true; k.go(V, V.x - 10, 0.4, k.eLin); yield 0.4; k.play(V, 'idle', 0.3); k.play(V, 'walk'); k.go(V, DOOR - 146, 2.4, k.eLin); cam(S, 1.1, DOOR - 100); for (i = 2; i <= 5; i++) { S.o.passed = i; sfx('ember', 0.9 + i * 0.1, 0.7); sfx('step', 0.6, 0.5); yield 0.62; } k.play(V, 'idle', 0.3); k.face(P, V.x); sfx('bell', 1.2, 0.4); yield 0.7;
      },
      // your hand. Then the blade
      betray: function* (S) {
        var k = S.kit, P = S.P, V = S.V; cam(S, 1.45, DOOR - 26);
        k.play(P, 'walk'); k.go(P, DOOR - 30, 0.6, k.eIO); yield 0.65; k.play(P, 'bow', 0.4, 0, 2); yield 0.5; k.play(V, 'rise', 0.8); yield 0.9; k.play(V, 'bow', 0.5, 0, 2); sfx('bow', 0.8); yield 0.8;
        k.dark(0.5); yield* blade(S, 'thrust', true); k.pose(V, 'hit', 1); yield 0.6; k.play(V, 'launch', 0.4); V.airborne = true; V.trail = 0.6; k.go(V, DOOR + 90, 0.6, k.eOut); k.lift(V, -14, 0.4); sfx('shove', 0.7); yield 0.6; V.hidden = true; k.dark(0); S.o.doors = 1; close(S, 0.35, 0.8); sfx('gust', 0.7); yield 0.9; k.play(P, 'idle', 0.3); yield 0.3;
      }
    },
    road: {
      // the point of his own sword goes into the ground. He gets up, and goes
      letup: function* (S) { var k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, i; cam(S, 1.3, (P.x + V.x) / 2); k.play(P, 'bow', 0.6, 0, 2); sfx('sheathe', 0.7); sfx('clang', 1.2, 0.4); yield 1.1; k.play(P, 'idle', 0.4); k.play(V, 'rise', 1.1); yield 1.2; V.flip = d < 0; k.play(V, 'walk'); k.go(V, V.x + d * 120, 5, k.eLin); cam(S, 1, P.x + d * 34); for (i = 0; i < 5; i++) { sfx('step', 0.45 + (i & 1) * 0.04, 0.9 - i * 0.12); yield 0.5; } }
    },
    kiln: {
      // his sword hand, on the anvil
      break: function* (S) { var k = S.kit, P = S.P, V = S.V, i; cam(S, 1.5, V.x); for (i = 0; i < 3; i++) { k.play(P, 'tell_S', 0.24, 0, 3); yield i ? 0.36 : 0.55; k.cut(P, 'strike', 0.06); yield 0.06; sfx('clang', 0.7 - i * 0.12); sfx('hit', 0.6 - i * 0.08); V.white = 30; V.hurt = 0.3; k.shake(5); k.hold(0.1); k.spark(V.x, -14, 14, -PI / 2, 2, 220, 22, 20); S.flare(1, 0.5); S.jolt(0.8); k.play(V, i < 2 ? 'stagger' : 'death', i < 2 ? 0.3 : 0.9, i < 2 ? 0 : 2, i < 2 ? 2 : undefined); yield 0.34; } sfx('final_blow', 0.6, 0.8); k.dark(0.4); yield 1; k.play(P, 'idle', 0.3); },
      // your coat round his sleeve
      letup: function* (S) { var k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, i; cam(S, 1.5, V.x - d * 8); k.play(P, 'walk'); k.go(P, V.x - d * 22, 0.5, k.eIO); yield 0.55; k.play(P, 'kneel', 0.4); yield 0.45; for (i = 0; i < 3; i++) { sfx('splash', 1.6 - i * 0.2, 0.5); k.burst('ash', V.x - d * 6, -22, 6, -PI / 2, 1.6, 1); yield 0.3; } S.kneeling = false; yield 0.3; k.play(P, 'rise', 0.5); k.go(P, P.x - d * 16, 0.6, k.eIO); k.play(V, 'rise', 0.8); yield 0.9; k.play(P, 'idle', 0.3); k.play(V, 'idle', 0.3); sfx('ember', 1.2, 0.6); S.flare(0.5, 1.2); yield 0.8; },
      // you take the handle, and close his hand on the hot end
      betray: function* (S) { var k = S.kit, P = S.P, V = S.V, d = V.x > P.x ? 1 : -1; cam(S, 1.5, V.x - d * 8); k.play(P, 'walk'); k.go(P, V.x - d * 24, 0.5, k.eIO); yield 0.55; k.play(P, 'bow', 0.4, 0, 2); yield 0.6; k.play(V, 'rise', 0.6); yield 0.7; k.dark(0.4); k.play(P, 'lock', 0.1); sfx('clang', 1.4, 0.6); yield 0.12; V.white = 40; V.hurt = 0.5; S.flare(1.4, 1.2); S.jolt(1); k.shake(5); k.hold(0.14); sfx('ember', 0.4); sfx('hit', 0.7); k.burst('ember', V.x - d * 10, -26, 16, -PI / 2, 2.4, 1.8); k.pose(V, 'hit', 1); yield 0.5; for (var i = 0; i < 3; i++) { k.burst('ember', V.x - d * 10, -26, 6, -PI / 2, 2, 1.4); V.hurt = 0.1; k.shake(2); sfx('ember', 0.5 + i * 0.1); yield 0.3; } k.play(V, 'death', 0.9, 1); k.go(P, P.x - d * 12, 0.3); k.dark(0); yield 1; k.play(P, 'idle', 0.3); }
    }
  };
  N.act = function* (S, deed) { S.kneeling = false; S.kit.face(S.P, S.V.x); if (S.fort && S.fort[deed]) { yield* S.fort[deed](S); return; } if (S.name === 'n_nave' && R.NaveDeeds && R.NaveDeeds[deed]) { yield* R.NaveDeeds[deed](S); return; } yield* (S.church ? ACT.church : S.name === 'n_road' ? ACT.road : ACT.kiln)[deed](S); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
