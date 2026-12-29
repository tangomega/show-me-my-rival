// The trial's tools for weight and cloth.
//   T.foot(S, x, v, real)     a foot comes down. real: the slab breaks, dust, a deep sound; cloth: a fold runs along the floor and that is all
//   T.pale(actor, u)          his colours run out of him: u 0 black and red .. 1 old linen
//   T.six(S, lies)            the six who believed you, in the back of the hall. T.six.fall(i): one goes for good
//   T.drop(S, actor)          what stood there was cloth: it falls in on itself. T.scraps(S, x, y, n, d)
(function (R) {
  'use strict';
  var T = R.Trial, M = Math, H7 = R.Pal.R7, hex = R.Pal.hex, h = R.Grit.h;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  T.sfx = sfx; T.buzz = buzz; T.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }; T.ease = function (u) { u = T.clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  T.foot = function (S, x, v, real) {
    var k = S.kit, o = S.o, i;
    if (!real) { sfx('cloth', 0.8, 0.75); T.waves.push({ x: x, t: 0 }); return; }
    if (o.cracks) { for (i = 0; i < o.cracks.length; i++) if (M.abs(o.cracks[i].x - x) < 7) { o.cracks.splice(i, 1); break; } o.cracks.push({ x: x, y: 6, s: R.Engine.time * 60 | 0, v: 1 + 0.75 * v, t: R.Engine.time }); if (o.cracks.length > 7) o.cracks.shift(); }
    k.hit.dust(x, 0, 0.5 + 0.5 * v); k.burst('dust', x - 4, -1, 8 + 10 * v | 0, M.PI + 0.5, 0.9, 1.4 + v); k.burst('dust', x + 4, -1, 8 + 10 * v | 0, -0.5, 0.9, 1.4 + v); if (v > 0.6) k.hit.slabs(x, 1, 0.5 * v);
    k.shake(1.6 + 2.6 * v); k.kick(0, 2 + 3 * v); sfx('slam', 0.62, 0.5 + 0.5 * v); sfx('h_stone', 1.15, 0.35 + 0.4 * v); buzz([18 + 20 * v | 0]);
  };

  // ------------------------------------------------------------------ colours of linen
  var MAPS = [null];
  (function () { var RAMP = ['night', 'steel', 'cloth', 'stone', 'wood'], n, j, m, l, q; for (n = 1; n < 5; n++) { m = new Uint8Array(256); for (j = 0; j < 256; j++) m[j] = j; RAMP.forEach(function (r) { l = H7[r]; for (j = 0; j < l.length; j++) { q = (r === 'cloth' ? 1.4 : r === 'steel' ? 1.8 : 0.9) + j * 0.72; if (n * 1.35 > 1.2 + h(j, n, 3) * 1.6 || n === 4) m[l[j]] = H7.bone[M.max(1, M.min(5, M.round(q)))]; } }); MAPS.push(m); } })();
  T.pale = function (a, u) { a.map7 = MAPS[M.max(0, M.min(4, M.round(u * 4)))]; };
  var DIM = new Uint8Array(256); (function () { var j; for (j = 0; j < 256; j++) DIM[j] = j; ['night', 'steel', 'cloth', 'stone', 'wood', 'bone'].forEach(function (r) { H7[r].forEach(function (c, i) { DIM[c] = r === 'bone' ? H7.bone[i > 4 ? 3 : i > 3 ? 2 : 1] : r === 'cloth' ? H7.stone[4] : H7.stone[i > 2 ? 4 : 3]; }); }); })();

  // a body as a picture that can bend: { c, x: the column under him, y: the row of his feet }
  T.shot = function (a, clock) { var c = document.createElement('canvas'), g, i; c.width = 130; c.height = 96; g = c.getContext('2d'); g.imageSmoothingEnabled = false; R.Art.live7(g, a, 65, 78, clock || 1, 0); return { c: c, x: 65, y: 78 }; };
  // It falls in on itself, from the top down: every row goes when the row above has gone. u 0..1
  T.sink = function (g, q, x, y, u) {
    var i, v, s, w, n = 0; for (i = 0; i < 92; i++) { v = T.clamp(u * 2.1 - (1 - i / 92) * 0 - i / 92 * 0.55, 0, 1); s = q.y - i; if (s < 0) break; v = v * v; w = M.sin(i * 0.23 + u * 13) * 7 * v * (1 - v) * 3; g.drawImage(q.c, 0, s, 130, 1, M.round(x - 65 * (1 + 0.16 * v) + w), M.round(y - i * (1 - v) - (i % 4) * v), M.round(130 * (1 + 0.16 * v)), 1); n++; }
  };

  T.waves = []; T.bits = []; T.sinks = [];
  T.scraps = function (S, x, y, n, d) { var i; for (i = 0; i < n; i++) T.bits.push({ x: x + (M.random() - 0.5) * 12, y: y + (M.random() - 0.5) * 14, vx: d * (30 + 110 * M.random()), vy: -30 - 70 * M.random(), t: 0, l: 0.7 + 0.7 * M.random(), p: M.random() * 6, w: 2 + 3 * M.random() }); if (T.bits.length > 34) T.bits.splice(0, T.bits.length - 34); };
  T.drop = function (S, a, sec) { var q = { q: T.shot(a, 2), x: a.x, y: a.y, t: 0, l: sec || 0.85, f: a.flip }; T.sinks.push(q); sfx('curtain', 0.9, 0.9); sfx('cloth', 0.6, 0.8); return q; };

  // ------------------------------------------------------------------ the six. Everybody holds what you gave him: a hand held out
  var SIX = [[-122, 'offer', 4, 0], [-84, 'dw_hand', 2, 0], [-50, 'offer', 1, 0], [50, 'dw_hand', 1, 1], [86, 'dw_palm', 2, 1], [124, 'offer', 3, 1]], l6 = [];
  T.six = function (S, n) { l6 = SIX.slice(0, n === undefined ? 6 : n).map(function (q, i) { var a = S.kit.actor('r1', 0, !!q[3]); a.free = true; S.kit.pose(a, q[1], q[2]); a.map7 = DIM; return { a: a, dx: q[0], q: null, t: 0, fall: 0, i: i }; }); T.waves.length = T.bits.length = T.sinks.length = 0; };
  T.left = function () { return l6.filter(function (q) { return !q.fall; }).length; };
  T.fall = function (i) { var l = l6.filter(function (q) { return !q.fall; }), q = l.length ? l[i === undefined ? 0 : i % l.length] : null; if (q) { q.fall = 0.001; sfx('curtain', 0.7, 0.6); } return q; };
  T.more = function (S) { var a = S.kit.actor('r1', 0, false); a.free = true; S.kit.pose(a, 'offer', 4); a.map7 = DIM; l6.push({ a: a, dx: 20, q: null, t: 0, fall: 0, i: 6, born: 0.001 }); };
  T.lean = 0; T.far = 0;      // far 0..1: they have stepped back into the dark.  lean
  // 1: all of them look at you, a step nearer
  T.step = function (dt, great) {
    var i, b; T.far += ((great ? 1 : 0) - T.far) * M.min(1, dt * 3); for (i = T.bits.length - 1; i >= 0; i--) { b = T.bits[i]; b.t += dt; b.vy += 150 * dt; if (b.vy > 24) b.vy = 24; b.vx *= 1 - 2.2 * dt; b.x += (b.vx + M.sin(b.t * 5 + b.p) * 14) * dt; b.y += b.vy * dt; if (b.y > 2) { b.y = 2; b.vx = 0; } if (b.t > b.l + 0.4) T.bits.splice(i, 1); }
    for (i = T.waves.length - 1; i >= 0; i--) { T.waves[i].t += dt; if (T.waves[i].t > 0.7) T.waves.splice(i, 1); } for (i = T.sinks.length - 1; i >= 0; i--) { T.sinks[i].t += dt; if (T.sinks[i].t > T.sinks[i].l + 3) T.sinks.splice(i, 1); }
    l6.forEach(function (q) { q.t += dt; if (q.fall) q.fall += dt; if (q.born && q.born < 1) q.born = M.min(1, q.born + dt * 0.8); });
  };
  function rect(g, c, x, y, w, hh) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }
  var tmp = null;
  T.behind = function (S) {
    return function (g, ox, fy) {
      var z = 0.8 - 0.16 * T.far; if (T.far > 0) g.globalAlpha = 1 - 0.6 * T.far;
      l6.forEach(function (q) {
        if (!q.q) q.q = T.shot(q.a, 1 + q.i); var x = S.mid + q.dx * (1 - 0.16 * T.lean) + (S.mid - ox - 90) * 0.12 - ox, y = fy - 9 + 5 * T.lean - 5 * T.far, s = M.sin(q.t * 0.8 + q.i * 2), i; if (x < -60 || x > 240) return;
        if (q.fall) { if (q.fall < 1.1) T.sink(g, q.q, x, y, T.clamp(q.fall / 1.1, 0, 1)); else { rect(g, H7.bone[1], x - 14, y - 2, 27, 3); rect(g, H7.bone[2], x - 9, y - 4, 15, 2); } return; }
        // from the knees down he is only threads; he hangs a hand above the floor
        for (i = 0; i < 74; i += 2) { var sy = q.q.y - i - 1; if (q.born && q.born < 1 && i > 74 * q.born) break; if (i < 9 && h(i, q.i, 2) < 0.62 - i * 0.05) continue; g.drawImage(q.q.c, 0, sy, 130, 2, M.round(x - 65 * z + s * (i < 20 ? (20 - i) * 0.13 : (i - 20) * 0.012) * 1.6), M.round(y - i * z - 5), 130 * z, 2); }
      }); g.globalAlpha = 1;
    };
  };
  T.front = function (S) {
    return function (g, ox, fy) {
      var i, b, x, u; T.waves.forEach(function (w) { u = w.t / 0.7; for (i = -1; i < 2; i += 2) for (var j = 0; j < 9; j++) rect(g, H7.bone[u < 0.5 ? 5 : 3], w.x - ox + i * (4 + u * 34 - j * 2.2), fy + 2 - M.sin(j / 8 * M.PI) * 7 * (1 - u), 3, 2); });
      T.sinks.forEach(function (q) { u = q.t / q.l; T.sink(g, q.q, q.x - ox, fy + q.y * (1 - u) + 1, T.clamp(u, 0, 1)); });
      for (i = 0; i < T.bits.length; i++) { b = T.bits[i]; u = M.sin(b.t * 7 + b.p); if (b.t > b.l && (b.t * 20 | 0) % 2) continue; rect(g, H7.bone[u > 0.3 ? 4 : u > -0.4 ? 3 : 2], b.x - ox, fy + b.y, 1 + b.w * M.abs(u), 1 + (u < 0 ? 1 : 0)); }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
