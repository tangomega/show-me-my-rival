// SHOW ME MY RIVAL 2.0 - the Bell Tower: he comes down to you, how he lives between the blows, and how the tower changes as the fight goes on.
//   F.on('bell', { ready, enter, turn })      ready: makes the stage fit for a man who has no feet (see each line there). The bell's clock (R.BellKit.step) runs from here
(function (R) {
  'use strict';
  if (!R.Fort || !R.Ringer) return;
  var M = Math, F = R.Fort, H = F.H, B = R.BellKit = R.BellKit || {};
  function sfx(n, p, v) { H.sfx(n, p, v); }
  var CALM = { idle: 1, bl_whet: 1, bl_curl: 1, bl_swing: 1, tell_S: 1, tell_G: 1, tell_F: 1 };

  // ---------------------------------------------------------------- the stage, for this room
  function ready(S) {
    var up0 = S.update, pick0 = S.pick, settle0 = S.settle, st = S.st, V = S.V; S.up = 0; S.down = null; S.life = null; V.stiff = false; V.rope = S.o.rope; V.ank = null; B.S = S; B.due = null;
    function ropes(g, ox, fy) { B.ropes(S, g, ox, fy); }
    // between the blows he does not walk to and fro as the others do: the common pacing is asked to wait, and life() below moves both
    S.update = function (dt) { var o = S.over, wait = !S.busy && !o; if (wait) S.over = 'x'; up0.call(S, dt); if (wait && S.over === 'x') S.over = o; B.step(S, dt); if (!st.behind) st.behind = ropes; if (CALM[V.clip] && !(V.pre > 0)) V.pre = 0.01; /* every picture is a new one: he swings */ if (wait) life(S, dt); else S.life = null;
      // while you think the eye stands a step further off and the bell is let down: all of it is in the picture
      if (wait) { st.cam.zf = 1.13; S.wide = true; } else if (S.wide) { S.wide = false; if (st.cam.zf === 1.13) st.cam.zf = 0; }
      o = wait || S.down ? 1 : 0; S.o.low += (o - S.o.low) * M.min(1, dt * (o ? 3 : S.down === 0 ? 3 : 9)); };
    // a blow of this room whenever there is one: the common ones are made for men on their feet
    S.pick = function (cell, side, o) { for (var i = 0, m; i < 9; i++) if ((m = pick0.call(S, cell, side, o))) return m; return null; };
    S.settle = function* () { if (S.finish) return; if (V.y < 0 || S.o.rope.cut || V.stiff) B.hang(S, 0.3); S.P.free = V.free = false; yield* settle0.call(S); };
  }

  // ---------------------------------------------------------------- while you think: he swings, slow at the ends. Now and then he turns on the rope, whets his blades, folds up to look at you.
  // You do not stand still either: when he comes near you give a step, when he goes you take it back
  function life(S, dt) {
    var k = S.kit, V = S.V, P = S.P, q = S.life, home = B.home(S), o = S.o, w, x; if (!q) { q = S.life = { t: 0, n: 0, next: 1.6, x0: V.x, px: P.x, pt: 0 }; if (V.clip !== 'idle') k.play(V, 'idle', 0); }
    q.t += dt; w = M.min(1, q.t / 1.2); x = home + 5 + (11 + 3 * M.sin(q.t * 0.31)) * M.sin(q.t * 1.85);      // beside the bell, not before it
     V.x = V.px = q.x0 + (x - q.x0) * w; V.flip = true; V.vx = 0;
    if (V.clip !== 'idle' && V.t >= V.def.total) k.play(V, 'idle');
    if ((q.next -= dt) <= 0 && V.clip === 'idle') {
      q.n++; q.next = 2.6 + M.random() * 2.2; w = q.n % 3; if (w === 1) { k.play(V, 'bl_whet'); q.snd = 0.3; } else if (w === 2) { k.play(V, 'spin', 1.5); sfx('string', 0.45, 0.25); } else { k.play(V, 'bl_curl'); sfx('string', 0.4, 0.3); }
    }
    if (q.snd > 0 && (q.snd -= dt) <= 0) { sfx('clang', 2, 0.16); if (V.clip === 'bl_whet' && V.t < 800) q.snd = 0.42; }
    q.pt += dt; if (q.pt > 1.7 && P.mt >= P.md) { q.pt = 0; q.out = !q.out; x = S.mid - (q.out ? 46 : 38); k.play(P, 'walk'); k.go(P, x, M.abs(x - P.x) / 24 + 0.05, k.eLin); P.flip = false; } else if (P.mt >= P.md && P.clip !== 'idle') k.play(P, 'idle', 0.2);
  }

  // ---------------------------------------------------------------- 8 seconds: nobody. The bell wakes. A rope pays out, and he comes down it head first until his mask is before your face
  function* enter(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, i, y; V.hidden = true; V.free = true; P.free = true; V.rope = o.rope; V.stiff = false; o.up = -1.5; o.bell.a = 0; o.bell.v = 0; o.bell.still = 1; o.high = 112; o.dim = 0.55; o.rope.x = 196; o.rope.end = [196, 118]; o.yours.gone = 1; k.play(V, 'fall'); V.x = V.px = 196;
    P.x = P.px = S.mid - 84; P.flip = false; k.play(P, 'walk'); k.go(P, S.mid - 24, 1.7, k.eLin); H.near(S, 1.25, S.mid - 40); S.kit.cam.foc = S.mid - 40; for (i = 0; i < 4; i++) { sfx('step', 0.62 + (i & 1) * 0.06, 0.6); yield 0.42; }
    k.play(P, 'idle', 0.3); sfx('string', 0.4, 0.5); yield 0.35;
    // the hoist jerks and goes up. Above you something heavy has begun to move, and the light goes with it
    sfx('clank', 0.6, 0.9); k.shake(3); o.tilt = 2; R.Engine.tween(o, 'tilt', 0, 0.8, 'out'); k.play(P, 'stagger', 0.5, 4, 6); R.Engine.tween(o, 'up', -0.1, 3.6, 'io'); H.near(S, 1, S.mid); B.free(S); o.bell.amp = 0.3; o.bell.v = -0.42; R.Engine.tween(o, 'dim', 0, 1.6, 'io'); yield 0.6;
    k.play(P, 'idle', 0.3); for (i = 0; i < 3; i++) { sfx('clank', 0.9 + i * 0.05, 0.25); if (i === 1) sfx('bell_far', 0.9, 0.7); yield 0.32; }
    // he comes: let down, held, let down
    V.hidden = false; o.rope.end = null; V.y = -196; V.flip = true; y = [-118, -62, -4]; for (i = 0; i < 3; i++) { sfx('whoosh_s', 0.6 + i * 0.08, 0.5); k.play(V, 'fall'); k.lift(V, y[i], 0.2, k.eIn); V.airborne = false; yield 0.2; sfx('yank', 0.5 + i * 0.1, 0.45 + i * 0.1); o.rope.hum = 1; k.shake(1 + i); k.play(V, i < 2 ? 'air' : 'land', 0.3); if (i === 1) { P.flip = false; k.play(P, 'guard', 0.3, 0, 1); k.go(P, S.mid - 30, 0.3); } yield i < 2 ? 0.34 : 0.1; }
    // face to face. Nothing moves but the scarf
    V.y = 0; k.play(V, 'idle', 0); o.bell.amp = 0.1; H.near(S, 1.62, S.mid - 6); sfx('hunt_breath', 0.7, 0.5); yield 1.15;
    // he turns once about himself, and both blades are out
    k.play(V, 'spin', 0.5); sfx('draw', 1.2, 0.8); yield 0.24; sfx('draw', 1.5, 0.7); k.line(V.x - 26, -32, V.x + 24, -32, 2, 0.12, 23, 19); k.play(P, 'dash', 0.2); k.go(P, S.mid - 44, 0.3, k.eOut); P.flip = false; yield 0.26;
    // away to his side, and as he goes he strikes the bell with the flat of it
    k.play(V, 'leap', 0.26); k.lift(V, -34, 0.26, k.eOut); V.airborne = false; H.near(S, 1.1, S.mid); yield 0.27; k.cut(V, 'slash2', 0.05); yield 0.05; B.toll(S, 1); B.kick(S, 0.9, true); k.spark(V.x - 8, -100, 14, -M.PI / 2, 5, 220, 23, 22); k.hold(0.1); k.punch(0.08); yield 0.12;
    R.Engine.tween(o.rope, 'x', 219, 0.7, 'io'); k.play(V, 'fall'); k.lift(V, 0, 0.3, k.eIn); k.go(V, B.home(S) + 12, 0.42, k.eOut); V.airborne = false; o.yours.gone = 0; yield 0.42; k.play(V, 'idle', 0); R.Engine.tween(o, 'high', 84, 1.2, 'io'); k.play(P, 'idle', 0.3); k.go(V, B.home(S), 0.7, B.eSwing); yield 0.7; H.loose(S, 0);
  }

  // ---------------------------------------------------------------- after every exchange. The boards go up when he bleeds and down when you do: nearer the bell and the light, or back into the pit.
  // His first third: the stair breaks. Half: the bell cracks and hangs lower. Last third: the wall is open, and the town lies far below
  function turn(S, FF, r) {
    var o = S.o, he = 1 - FF.r.hp / M.max(1, FF.r.max || 20), you = 1 - FF.p.hp / M.max(1, FF.p.max || 20), up = he * 2.2 - you * 1.1, h; if (!(up < 9)) return; o.rope.x = B.home(S);
    if (M.abs(up - o.up) > 0.05) B.hoist(S, up, 1.1); h = M.round(84 - 12 * M.max(0, he * 1.2 - 0.1)); if (h < 72) h = 72; if (M.abs(h - o.high) > 2 && !o.over) B.lower(S, h, 0.9); o.bell.amp = 0.1 + 0.12 * M.max(he, you); if (r && r.won) B.kick(S, r.won === 'p' ? 0.35 : -0.35);
    if (he >= 0.34) B.stair(S); if (he >= 0.5 && !o.crack) B.break(S, 0.6); if (he >= 0.68) { B.wall(S, 1); if (o.crack < 1) o.crack = 1; }
    if (FF.tolls) { h = FF.tolls.p * 9 - FF.tolls.r * 17; if (h !== o.wide) R.Engine.tween(o, 'wide', h, 1.2, 'io'); if (FF.tolls.p > 0) B.stair(S); if (FF.tolls.p > 1) B.wall(S, 1); }      // your tolls open the tower, his shut it
    return r && r.toll ? tolls(S, FF, r.toll) : hangs(S, FF.keep);
  }
  // the blow that hangs on the bell, as the rule has it (bell.rule.js)
  function hangs(S, b) {
    var o = S.o, q = o.keep; if (!b) B.keep(S, null); else if (!q || q.k !== b.k || q.side !== b.side || q.left < b.left) B.keep(S, b.k, b.left, b.side); else if (q.left > b.left) { q.left = b.left; sfx('clang', 1.8, 0.25); }
  }
  // It tolls for the one who landed it, and the other one is in the way of the note
  function* tolls(S, FF, t) {
    var k = S.kit, sc = R.Scenes.nfight; S.busy = true; S.pace = null; sc.wide = 1; k.play(S.P, 'guard', 0.2, 0, 1); k.play(S.V, 'bl_curl', 0.3, 0, 1);
    try { yield* B.knell(S, t.k, t.side, t.n, function () { note(S, t.side); }); hangs(S, FF.keep); yield 0.5; if (t.side === 'r') { k.play(S.P, 'rise', 0.3); yield 0.3; } }
    finally { S.o.big = null; S.P.free = S.V.free = false; k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; S.V.airborne = false; S.busy = false; sc.wide = 0; }
    yield* S.settle();
  }
  function note(S, side) {
    var k = S.kit, P = S.P, V = S.V; if (side === 'p') { k.play(V, 'launch', 0.3, 0, 3); k.go(V, V.x + 26, 0.3, k.eOut); V.next = 'bd_wince'; V.nextT = 0.3; k.play(P, 'stand'); }
    else { P.flip = false; k.play(P, 'flung'); k.hop(P, P.x - 24, 16, 0.34); P.land = 'slam'; k.play(V, 'bl_whet'); }
  }
  function hit(S, FF, r) {
    var o = S.o, q; S.tolled = null; if (r.hush && o.keep) { q = B.at(S, o.keep.side === 'r' ? 14 : -14, 34); H.stone(S, q[0], q[1], 16, r.hush.side === 'r' ? -1 : 1); sfx('guard_break', 1.3, 0.6); sfx('clank', 0.35, 0.8); o.keep = null; }      // struck off the bell
    if (r.won) B.cutin(S, r.won === 'p' ? S.V : S.P, r.won === 'p' ? S.P : S.V, r.won, (r.dmg || 0) >= 4);
    if (FF.over && FF.over.by === 'toll') { S.tolled = r.toll; if (o.keep) o.keep.left = 0; }      // the third one is still to come: kneel (bell_deeds.js) and lost (bell_his.js) ring it
  }

  F.on('bell', { ready: ready, enter: enter, turn: turn, hit: hit, floors: function (L, H) { return [L.y - 18, M.min(H - 52, L.y + 42)]; } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
