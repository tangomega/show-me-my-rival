// SHOW ME MY RIVAL 2.0 - the end of the Rope Bridge: there is no bridge any more. His pole is caught between the cliffs, deep down, and he hangs from it. Coroutines on the stage S (_fort.js, F.on); poses, pole and ropes from bridge_yours.js (R.Bridge).
//   kneel    hand over hand along the pole, up the torn rope, over the edge, on his knees on the last bit of ground. You wait
//   break    red.    Your boot. He catches the same rope and climbs all of it again. When his hand is on the edge you cut it. He goes through his own pole; the red comes up from the river
//   letup    gold.   You throw the rope across and stand as its post. He walks home on it, over the whole depth, with his pole; the gold goes with his feet
//   betray   violet. The same rope, the same first steps. In the middle he looks back to thank you. You open your hands. The pole catches itself between the cliffs, as before. He does not reach for it
(function (R) {
  'use strict';
  if (!R.Fort || !R.BridgeRoom || !R.Grit || !R.Grit.stain) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.BridgeRoom, ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, PR = R.Pal.R7, LONG = 107;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function W() { return R.Bridge; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function start(S) {
    var k = S.kit, Q; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.hidden = S.V.hidden = false; S.P.y = 0; S.o.keep = true; S.hung = S.hung || {}; Q = W().scene(S); S.P.airborne = S.V.airborne = false;
    if (S.o.cut < 1) { S.o.cutX = B.EL + 3; S.o.cut = 1; S.o.ropes = 2; for (var i = 0; i < 12; i++) if (S.o.planks[i]) B.drop(S, i); } if (!Q.pole) Q.pole = { x: 180, y: W().PY, a: 0, L: LONG, sag: 4 }; if (!Q.lad) ladder(S, Q); if (Q.offer) Q.offer.on = false; return Q;
  }
  // the torn end that hangs down your cliff. lad.y how long, lad.x how far it swings out, lad.at where he pulls on it (or null), lad.f it falls
  function ladder(S, Q) {
    var q = Q.lad = { len: 112, sw: 0, at: null, f: 0, on: true };
    Q.front.push(function (g, ox, fy, t) {
      if (!q.on) return; var i, n = 14, x, y, u, l = [], ax = B.EL + 5 - ox, ay = fy + B.GY + q.f; for (i = 0; i <= n; i++) { u = i / n; y = ay + q.len * u; x = ax + q.sw * u + M.sin(t * 2.1 - u * 4) * u * 2.5; if (q.at) { x += (q.at.x - ox - x) * M.max(0, 1 - M.abs(y - fy - q.at.y) / 40); } l.push(x, y); } W().line(g, l, 2);
      for (i = 4; i < n; i += 4) { x = l[i * 2]; y = l[i * 2 + 1]; W().seg(g, W().INK, x - 4, y - 1, x + 4, y + 1 + (i % 3), 2.5); W().seg(g, PR.bone[3], x - 3, y - 2, x + 3, y + (i % 3), 0.5); }      // three rungs of what was a bridge
      if (q.f <= 0) W().line(g, [B.EL - 2 - ox, fy + B.GY - 5, ax, ay], 2);
    });
  }
  // his own climbs have a pole in the hand; here it is caught between the cliffs. And on his knees he holds the end of the rope up to you
  var V7 = R.Rig7.POSE.rival;
  function bare(l) { return l.map(function (p) { var q = {}, i; for (i in p) q[i] = p[i]; q.l = 0; return q; }); }
  function clip(n, d, o, l) { o.quiet = true; R.Rig7.clip(n, d, o); V7[n] = l; R.Rig7.POSE.player[n] = R.Rig7.POSE.player.stand.slice(0, 1); }
  clip('by_climb', [60, 70, 80, 60], { loop: true, fast: 0.05 }, bare(V7.climb));
  clip('by_beg', [900, 500, 700, 600], { loop: true, fast: 0.2 }, [
    { h: [-6, 6.4], n: [0.4, 17], b: -1.2, f: [-12, 0], g: [-14, 0], a: [15.6, 11.6], l: 0, o: [5, 6], of: 1, r: 14 }, { h: [-6, 6.2], n: [0.6, 16.4], b: -1.5, f: [-12, 0], g: [-14, 0], a: [16, 12.6], l: 0, o: [5, 5.4], of: 1, r: 18 },
    { h: [-6, 6], n: [0.8, 15], b: -2.2, f: [-12, 0], g: [-14, 0], a: [14.4, 9], l: 0, o: [4, 4], of: 1, r: -16 }, { h: [-6, 6.2], n: [0.4, 16], b: -1.6, f: [-12, 0], g: [-14, 0], a: [15.4, 11], l: 0, o: [5, 5], of: 1, r: 6 }]);
  function offer(S, Q) {
    var V = S.V, r = Q.offer = { on: true };
    Q.front.push(function (g, ox, fy, t) { var p, y, d = V.flip ? 1 : -1, i, l = []; if (!r.on) return; p = W().pt(V, 11); y = p.y + B.ride(V) + fy; for (i = 0; i < 9; i++) l.push(p.x - d * (3 - i * 0.2) - ox + M.sin(t * 2 + i * 0.5) * i * 0.2, y - 3 + i * 1.6); bone(g, l); l = []; for (i = 0; i <= 8; i++) l.push(p.x + d * (i * 0.9 - (i > 5 ? (i - 5) * 3 : 0)) * -1 - ox, M.min(B.GY + fy - 1, y + i * 2.2)); bone(g, l); });
    function bone(g, l) { W().line(g, l, 3.5); for (var i = 2; i < l.length; i += 2) W().seg(g, PR.bone[4], l[i - 2], l[i - 1], l[i], l[i + 1], 1.5); }      // black rock behind it: the rope has to be the pale thing
  }
  // up the rope: his hand is at the rope, his face to the rock
  function* up(S, Q, from, to, sec) {
    var k = S.kit, V = S.V, i, n = 4; delete S.hung.r; W().off(S, V); V.flip = true; k.play(V, 'by_climb'); V.x = V.px = B.EL + 17; V.y = from; k.lift(V, to, sec, k.eLin); V.airborne = false; Q.lad.at = { x: B.EL + 7, y: from - 30 }; tw(Q.lad.at, 'y', to - 30, sec, 'lin');
    for (i = 0; i < n; i++) { sfx('string', 0.7 + i * 0.06, 0.4); sfx('step', 0.5 + i * 0.05, 0.5); S.st.fx.burst('shard', B.EL + 6, V.y - 8, 3, { dir: PI / 2, spread: 1, speed: 0.6, colors: [5, 6, 7] }); yield sec / n; }
  }
  function ashore(S) { var V = S.V; S.kit.halt(V); S.o.grip.r = false; V.y = 0; V.x = V.px = M.min(V.x, B.EL - 1); }

  // ---------------------------------------------------------------- the rope that goes across. Its near end is in your hands; it dips where he stands
  function across(S, Q) {
    var P = S.P, V = S.V, r = Q.span = { tip: null, on: true, dip: 0, loose: 0, wx: 0 };
    r.a = function () { var p = W().pt(P, 16); return { x: p.x, y: p.y + B.ride(P) }; }; r.y = function (x) { var e = B.ER + 1, v = V.x, a = B.EL + 2, d = r.dip * M.sin(PI * M.max(0, M.min(1, (v - a) / (e - a)))), u = x < v ? (x - a) / M.max(1, v - a) : (e - x) / M.max(1, e - v); return B.GY - 2 + d * M.max(0, M.min(1, u)); };
    Q.front.push(function (g, ox, fy, t) {
      var l = [], p, i, u, x, y, n = 20, ex, ey, c; if (!r.on) return; p = r.a();
      if (r.tip) { for (i = 0; i <= n; i++) { u = i / n; l.push(p.x + (r.tip.x - p.x) * u - ox, fy + p.y + (r.tip.y - p.y) * u + M.sin(u * PI) * 12 + M.sin(u * 17 - t * 22) * 3 * u * (1 - u) * 4); } }
      else if (r.loose <= 0) { l.push(p.x - ox, fy + p.y, B.EL + 2 - ox, fy + B.GY - 2); for (i = 1; i <= 26; i++) { x = B.EL + 2 + (B.ER - B.EL - 1) * i / 26; l.push(x - ox, fy + r.y(x) + M.sin(t * 13 + i) * 0.4 * r.dip / 10); } }
      else { ex = B.ER + 1; ey = B.GY - 2; c = r.loose; for (i = 0; i <= n; i++) { u = i / n; y = PI - c * (PI / 2 + 0.06) * (0.75 + 0.25 * u) ; l.push(ex + M.cos(y) * 156 * u * (1 - 0.12 * M.sin(c * PI)) - ox, fy + ey + M.sin(y) * 156 * u + M.sin(u * 14 - c * 20) * 7 * (1 - c) * M.sin(u * PI)); } }      // let go: it swings home, with a wave in it
      W().line(g, l, 2);
    });
    return r;
  }
  // you take the torn end, tie nothing, and throw. Then you are the post. The pole comes up on the rest of it
  function* bridge(S, Q) {
    var k = S.kit, P = S.P, V = S.V, r, t; S.o.downT = 0.32; cam(S, 1.35, B.EL + 6, 4); t = walk(S, P, B.EL - 34, 40); yield t; P.flip = false; k.play(P, 'offhand', 0.4, 0, 1); yield 0.2;
    tw(Q.lad, 'len', 6, 0.36, 'in'); sfx('string', 0.6, 0.6); k.play(V, 'br_take'); V.flip = false; Q.pole.front = true; tw(Q.pole, 'x', V.x + 14, 0.5, 'io'); tw(Q.pole, 'y', B.GY - 15, 0.5, 'out'); tw(Q.pole, 'a', -0.06, 0.5); sfx('stone', 0.8, 0.4); yield 0.4; Q.lad.on = false; yield 0.12; Q.pole = null; k.play(V, 'br_give', 0.2); sfx('clank', 1.1, 0.5); yield 0.16; k.play(V, 'br_mast', 0.2); sfx('lock', 0.7, 0.6);
    r = across(S, Q); r.tip = { x: P.x + 20, y: -40 }; S.st.top = 'p'; k.cut(P, 'hurl', 0.2); yield 0.18; sfx('whoosh_s', 1.2, 0.8); cam(S, 1, 176, 6); tw(r.tip, 'x', B.ER + 1, 0.42, 'lin'); tw(r.tip, 'y', -92, 0.22, 'out'); yield 0.22; tw(r.tip, 'y', B.GY - 4, 0.2, 'in'); yield 0.2; sfx('lock', 0.6); sfx('clank', 1.2, 0.5); r.tip = null; r.dip = 3; k.play(P, 'by_anchor'); k.go(P, B.EL + 2, 0.2); sfx('string', 1.1, 0.9); yield 0.3;
    return r;
  }
  // he goes out on it: his feet are where the rope is
  function* out(S, Q, r, x1, sec, f) {
    var k = S.kit, V = S.V, t = 0, x0 = V.x, n = 0; V.flip = false; k.play(V, 'br_walk'); V.haste = M.abs(x1 - x0) / sec / 24; S.st.top = 'r'; k.halt(V);
    while (t < sec) { t += 0.016; V.x = M.min(x1, x0 + (x1 - x0) * t / sec); if (V.x > B.EL + 1) { S.o.grip.r = true; V.y = r.y(V.x) + 0.5; r.dip = 9; } if (t > n * 0.36) { n++; sfx('string', 0.8 + 0.04 * n, 0.3); sfx('step', 1.1, 0.25); } if (f) f(t / sec); yield 0.016; }
  }

  F.on('bridge', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q, i, had = S.br && S.br.pole; Q = start(S); Q.deep = false; S.o.downT = 1; cam(S, 1, 176, 4); if (!had) { Q.h = { x: 180, y: W().PY }; } S.o.grip.r = true; V.flip = true; k.play(V, 'by_hands'); W().hang(S, V, Q.h); P.flip = false; if (M.abs(P.x - B.EL + 30) > 12) { walk(S, P, B.EL - 30, 40); }
      for (i = 0; i < 4; i++) { tw(Q.h, 'x', Q.h.x + (B.EL + 34 - Q.h.x) * [0.3, 0.42, 0.6, 1][i], 0.19, 'io'); tw(Q.pole, 'sag', i & 1 ? 3 : 6, 0.2); sfx('string', 0.5 + i * 0.05, 0.4); sfx('clank', 1.4, 0.15); yield 0.2; if (i === 1) { k.play(P, 'by_peer'); P.flip = false; } }
      Q.lad.sw = 10; tw(Q.lad, 'sw', 0, 0.6); S.o.downT = 0; cam(S, 1.1, 150, 3); yield* up(S, Q, V.y, 18, 0.6); tw(Q.pole, 'sag', 3, 0.4); Q.lad.at = null; k.play(P, 'stand'); k.play(V, 'by_over'); V.x = V.px = B.EL + 8; k.lift(V, B.GY, 0.3, k.eOut); k.go(V, B.EL - 9, 0.36, k.eIO); V.airborne = false; sfx('land', 0.7, 0.5); sfx('stone', 0.9, 0.5); cam(S, 1.45, B.EL - 34, 3); k.play(P, 'walk'); k.go(P, B.EL - 50, 0.6); P.flip = false; yield 0.4;
      ashore(S); k.go(V, B.EL - 12, 0.2); k.play(V, 'by_knees'); sfx('step', 0.42, 0.8); k.shake(1.2); yield 0.22; k.halt(P); P.x = P.px = B.EL - 50; k.play(P, 'stand'); P.flip = false; yield 0.2; V.x = V.px = B.EL - 12; k.play(V, 'by_beg', 0.3); offer(S, Q); sfx('string', 0.8, 0.4); yield 0.3;
    },
    // he holds the torn end up to you. Nothing holds still up here: a stone goes and is heard for a long time, the pole hums, the rope shakes in his hand
    wait: function (S, dt) {
      var Q = S.br, V = S.V; if (!Q) return; Q.w = (Q.w || 0) + dt; if (Q.w < 1.3) return; Q.w = 0; Q.n = ((Q.n || 0) + 1) % 4;
      if (Q.n === 1) { S.st.fx.burst('shard', B.EL + 1, B.GY, 6, { dir: 0.4, spread: 1, speed: 0.6, colors: [5, 6, 7, 8] }); sfx('stone', 1.6, 0.3); } else if (Q.n === 2) { sfx('string', 0.32, 0.3); if (Q.pole) { Q.pole.sag = 6; tw(Q.pole, 'sag', 3, 0.8, 'out'); } } else sfx('gust', 0.6, 0.3);
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), w = { on: false, a: 0, y: 0, x: 0 }, i; V.flip = true; k.play(V, 'by_knees'); S.o.grip.r = false; V.y = 0; S.o.downT = 0.3; cam(S, 1.4, B.EL + 4, 6);
      k.play(P, 'dash', 0.2); k.go(P, V.x - 36, 0.2, k.eIn); yield 0.2; k.cut(P, 'bigboot', 0.14); sfx('whoosh_s', 0.7); yield 0.14; V.white = 40; V.hurt = 0.2; sfx('hit', 0.6); sfx('shove', 0.6); k.shake(5); k.hold(0.1); W().buzz([40]); W().off(S, V); k.play(V, 'br_drop', 0.3); k.hop(V, B.EL + 40, 22, 0.3, 30); yield 0.28; V.airborne = false; S.o.downT = 1; cam(S, 1, 158, 6);
      tw(V, 'y', 112, 0.2, 'in'); tw(V, 'x', B.EL + 24, 0.2, 'out'); yield 0.2; k.shake(3); sfx('string', 0.3, 1); sfx('yank', 0.7); Q.lad.sw = 26; tw(Q.lad, 'sw', 0, 0.3, 'in'); k.play(V, 'by_hold'); V.flip = true; Q.lad.at = { x: B.EL + 16, y: 66 }; tw(V, 'x', B.EL + 17, 0.26, 'in'); yield 0.26; sfx('land', 0.6, 0.7); H.stone(S, B.EL + 6, V.y - 20, 8, 1); k.play(P, 'stand'); k.go(P, B.EL - 14, 0.5); yield 0.3;      // the same rope
      k.play(P, 'by_peer'); S.o.downT = 0.35; cam(S, 1.1, 150, 2.4); yield* up(S, Q, V.y, 30, 1.25);
      k.play(V, 'by_hold'); V.y = 34; Q.lad.at = { x: B.EL + 9, y: -8 }; cam(S, 1.6, B.EL + 4, 6); S.o.downT = 0.32; sfx('step', 0.6, 0.7); yield 0.25; sfx('silence', 1, 1); k.play(P, 'tell_S', 0.5, 0, 3); P.flip = false; yield 0.65;       // his hand is on the edge. He looks up
      k.cut(P, 'low', 0.08); k.go(P, B.EL - 18, 0.08); yield 0.08; k.line(B.EL - 14, -26, B.EL + 22, -6, 5, 0.24); sfx('final_blow', 0.8); sfx('cut_big', 0.7); sfx('swing', 0.4); k.hold(0.14); k.shake(3); W().buzz([60]); Q.lad.at = null; tw(Q.lad, 'f', 360, 0.9, 'in'); S.o.downT = 1; cam(S, 1, 158, 6); k.play(V, 'br_drop'); tw(V, 'x', B.EL + 52, 0.5, 'lin'); tw(V, 'y', W().PY + 6, 0.5, 'in'); yield 0.48;
      // through his own pole
      Q.pole.sag = 22; k.shake(6); k.kick(0, 8); k.hold(0.08); sfx('guard_break', 0.45); sfx('crack', 0.6); sfx('deathblow', 0.8, 0.7); w.on = true; w.x = V.x; w.y = W().PY; Q.pole = null; H.stone(S, B.EL + 26, W().PY, 10, 1); S.st.fx.burst('shard', V.x, W().PY, 16, { dir: -PI / 2, spread: 2.4, speed: 1.6, colors: [5, 6, 7, 8] });
      Q.front.push(function (g, ox, fy) { if (!w.on) return; B.pole(g, B.EL + 48 - ox - w.a * 10, fy + w.y + 6 + w.a * 14, -20 - w.a * 95, 48, 1, 1); B.pole(g, B.EL + 104 - ox + w.a * 8, fy + w.y + 6 + w.a * 4, 24 + w.a * 120, 58, 1, 1); }); tw(w, 'a', 1.6, 1.1, 'lin'); tw(w, 'y', 420, 1.2, 'in'); tw(V, 'y', 420, 0.95, 'in'); tw(V, 'x', 172, 0.95, 'lin'); sfx('gust', 0.5); yield 0.95;
      V.hidden = true; w.on = false; Q.lad.on = false; yield 0.35; sfx('plash', 0.5, 0.6); sfx('big_bell', 0.4, 0.8); vein(S, Q); dye('break', 178, 230, 0.05, 0.5); k.play(P, 'by_peer'); yield 0.45; tw(ST, 'k', 1, 1.3, 'in'); yield 0.6; cam(S, 1, 150, 1.6); yield 0.75; k.play(P, 'stand'); ST.set('break', 1); yield 0.5;      // it comes up from the river
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), r; V.flip = true; k.play(V, 'by_knees'); S.o.grip.r = false; V.y = 0; r = yield* bridge(S, Q); S.o.downT = 0.42; dye('letup', B.EL + 2, B.GY, 0.05, 0.6); sfx('bell', 1.2, 0.3);
      yield* out(S, Q, r, B.ER - 3, 3.7, function (u) { ST.x = V.x; ST.y = V.y; ST.k = 0.05 + 0.2 * u; cam(S, 1, 172 + 8 * u, 3); });
      S.o.grip.r = true; V.y = B.GY; r.dip = 2; k.play(V, 'br_mast'); V.flip = true; sfx('land', 0.6, 0.6); sfx('clank', 0.6, 0.6); tw(ST, 'k', 1, 1.8, 'out'); sfx('bell', 0.9, 0.5); yield 0.5; k.play(P, 'stand'); yield 0.5; S.o.downT = 0.38; cam(S, 1, 180, 3); yield 0.7; ST.set('letup', 1);
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), r, i, u; V.flip = true; k.play(V, 'by_knees'); S.o.grip.r = false; V.y = 0; r = yield* bridge(S, Q); S.o.downT = 0.5; dye('letup', B.EL + 2, B.GY, 0.05, 0.6); sfx('bell', 1.2, 0.3);
      yield* out(S, Q, r, 180, 1.9, function (u) { ST.x = V.x; ST.y = V.y; ST.k = 0.05 + 0.06 * u; cam(S, 1, 160 + 6 * u, 3); });
      V.haste = 1; V.flip = true; k.play(V, 'by_know', 0.3, 1, 1); sfx('string', 0.6, 0.4); yield 0.55; k.play(V, 'br_give', 0.5); yield 0.45; sfx('silence', 1, 1); k.play(V, 'by_know', 0.2, 1, 1); yield 0.2;
      k.play(P, 'by_open'); P.flip = false; yield 0.16; ST.k = 0; sfx('lie', 0.6, 0.8); sfx('string', 0.35, 1); W().buzz([60]); dye('betray', B.EL - 4, -28, 0.07, 0.5); r.loose = 0.001; tw(r, 'loose', 1, 1.25, 'in'); yield 0.22;
      // he goes straight, the pole level, his face to you
      S.o.downT = 1; k.halt(V); tw(V, 'y', W().PY + 24, 0.62, 'in'); sfx('whoosh_s', 0.4, 0.8); yield 0.6; Q.pole = { x: 180, y: W().PY, a: 0, L: LONG, sag: 12 }; tw(Q.pole, 'sag', 3, 0.7, 'back'); k.shake(4); k.hold(0.07); sfx('land', 0.4); sfx('clank', 0.5); sfx('stone', 0.6); H.stone(S, B.EL + 26, W().PY, 10, 1); H.stone(S, B.ER - 26, W().PY, 10, -1);
      k.play(V, 'br_drop'); tw(ST, 'k', 0.3, 1.2, 'out'); tw(V, 'y', 430, 1.1, 'in'); yield 1.05; V.hidden = true; rag(S, Q); yield 0.5; sfx('plash', 0.5, 0.4); sfx('thunder', 0.5, 0.4); tw(ST, 'k', 1, 1.9, 'io'); yield 1.1; k.play(P, 'stand'); S.o.downT = 0.55; cam(S, 1.05, 160, 1.4); yield 0.9; ST.set('betray', 1);
    }
  });
  // the red comes up the river as a thread, before it is everywhere; and half his pole turns in it with a strip of his scarf
  function vein(S, Q) {
    var a = 0; Q.front.push(function (g, ox, fy, t) {
      var y, i, x, w, n, Y0 = fy + S.o.down * 35, c, s, e, H0 = 330; if (!a) a = t; n = M.min(1, (t - a) / 0.8); for (y = 0; y < 60 * n; y++) { i = 150 - y; x = 90 - (ox + 90 - 180) * 0.16 + M.sin(i * 0.052) * (3 + (i - 92) * 0.045) + M.sin(i * 0.021 + 2) * 6; w = 2.5 + 2.5 * h(i >> 1, M.floor(t * 6), 82); if (h(i, 3, 82) > 0.1 && Y0 + i < H0) W().fill(g, PR.cloth[h(i, 4, 82) > 0.8 ? 4 : 3], x - w / 2, Y0 + i, w, 1); }
      e = M.min(1, M.max(0, (t - a - 0.5) / 1.2)); e = 1 - (1 - e) * (1 - e); x = 88 + 5 * M.sin(t * 0.7); y = Y0 + 150 - 80 * e + 2 * M.sin(t * 1.3); c = M.cos(t * 0.9) ; s = 0.35 * M.sin(t * 0.9); B.stick(g, x, y, M.atan2(s, c), 30 * M.sqrt(c * c + s * s), 26 * M.sqrt(c * c + s * s), 0, 1, 0);      // it floats: a turning seen from the side
      for (i = 0; i < 22; i++) { w = M.sin(t * 4 - i * 0.5) * 2.4 * i / 22; W().fill(g, W().INK, x + i * 1.2 - 1, y + 1 + w, 3, 4); W().fill(g, PR.cloth[i % 6 === 5 ? 5 : 3], x + i * 1.2 - 0.5, y + 2 + w, 1.5, 2); }
    });
  }
  // a strip of his scarf stays on the pole
  function rag(S, Q) { Q.front.push(function (g, ox, fy, t) { var i, x = 186 - ox, y = fy + W().PY + 4, a; for (i = 0; i < 20; i++) { a = 0.5 + 0.4 * M.sin(t * 5 - i * 0.35); W().seg(g, PR.cloth[i % 6 === 5 ? 3 : 4], x, y, x + M.cos(a) * 1.3, y + M.sin(a), 3.4 - i * 0.1); x += M.cos(a) * 1.3; y += M.sin(a) * 0.9; } }); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
