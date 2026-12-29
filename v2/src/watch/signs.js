// SHOW ME MY RIVAL 2.0 - R.Sign: what a blow WAS and who won it, seen at a glance. Every exchange that is read from his body ends in it: the rooms of the night (night_watch.js), the Hunt (hunt_watch_fight.js), the first prototype.
// The same three shapes as on the three buttons, thrown large into the place where the two of them meet, on top of whatever the bodies do there:
//   STRIKE  one straight cut from high to low       GUARD  a shield, and what hit it flies off       FEINT  a hook that goes under him and comes up behind his back
// What beats what is seen in how the losing shape breaks: the cut snaps on the shield, the hook goes round the shield, the cut goes through the hook.
// Yours are white, his are red, always. The buttons say it once more where your thumb is: the one you pressed lights up, or it is broken in red and the one that would have been right is framed.
//   R.Sign.hit(sc, { by: 'p' | 'r' | null: turned aside (your shape holds, nobody is hurt), k: your blow or null, real: his, big: 0..1, late: seconds the steel is seen alone before the shape comes, small: how large it is then, over their heads instead of over their bodies, dull: the blow brings its own sounds (watch_raw.js), only who won is told by ear })
//   R.Sign.draw(g, sc)  over the stage     R.Sign.button(g, sc, b, z)  over a button b { k, x, y, w, h }, true if it drew it     R.Sign.fresh(sc) seconds since the last one     R.Sign.quiet(S)  no full page of any kind before the shape has been seen
(function (R) {
  'use strict';
  var G = R.Sign = { SEEN: 0.26, LONG: 0.5 }, M = Math, PI = M.PI, W = R.Watch, INK = 1;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  G.fresh = function (sc) { return sc.sign ? R.Engine.real - sc.sign.at : 99; };

  // Is a shape standing in the picture right now? What would cover or contradict it waits
  G.last = -9; G.shows = function (sec) { var t = R.Engine.real - G.last; return t >= 0 && t < (sec || G.SEEN); };

  // A sound for each blow, the same for you and for him, and under it one for how it went: up for you, down for him
  function sound(q) {
    var k = q.by === 'r' ? q.real : q.k, v = 0.6 + 0.4 * q.big, d = q.by === 'r' ? 0.8 : 1; if (q.dull) { if (q.by === 'p') sfx('bell', 1.9, 0.16 * v); else if (q.by === 'r') sfx('hunt_heart', 0.7, 0.8 * v); return; }
    if (k === 'S') { sfx('whoosh_s', 0.7 * d, v); sfx('cut_big', 1.05 * d, v); } else if (k === 'G') { sfx('clang', 0.9 * d, v); sfx('clash_g', 0.8 * d, v); } else { sfx('whoosh_f', 1.35 * d, v); sfx('kick', 1.25 * d, v); }
    if (q.by === 'p') sfx('bell', 1.9, 0.4 * v); else if (q.by === 'r') { sfx('hunt_heart', 0.7, v); sfx('slam', 0.7, 0.7 * v); }
  }
  G.hit = function (sc, o) {
    var S = sc.stage, st = S.st, P = S.P, V = S.V, px = st.screenX(P), vx = st.screenX(V), z = clamp(M.abs(vx - px) / M.max(6, M.abs(V.x - P.x)), 0.9, 1.8), d = vx >= px ? 1 : -1; if (!o.k && !o.real) return; G.last = R.Engine.real;
    var q = sc.sign = { at: R.Engine.real, by: o.by === undefined ? 'p' : o.by, k: o.k, real: o.real, big: o.big === undefined ? 1 : o.big, late: o.late || 0, small: o.small || 1, dull: o.dull, z: z, d: d, px: px, vx: vx, n: ((sc.sign && sc.sign.n) || 0) + 1 };
    q.right = W.ANSWER[o.real]; sound(q);
  };

  // ------------------------------------------------------------------ filled shapes in whole pixels, an ink edge round them
  // the edge is a brush's, not a ruler's: every line of pixels begins and ends a little elsewhere, and now and then a hair is missing
  function rag(y, i) { var h = M.imul((y >> 1) + 1, 374761393) + M.imul(i * 7 + seed, 668265263) | 0; h = M.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 255) / 255 - 0.5; }
  var seed = 1;
  function fill(g, l, c, smooth) {
    var y0 = 1e9, y1 = -1e9, i, j, n = l.length, y, xs, a, b, v = smooth ? 0 : 2.6; for (i = 1; i < n; i += 2) { y0 = M.min(y0, l[i]); y1 = M.max(y1, l[i]); }
    for (y = M.floor(y0); y <= y1; y++) { xs = []; for (i = 0; i < n; i += 2) { j = (i + 2) % n; a = l[i + 1]; b = l[j + 1]; if (a <= y + 0.5 !== b <= y + 0.5) xs.push(l[i] + (y + 0.5 - a) / (b - a) * (l[j] - l[i])); } xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] >= 0.5) { a = M.round(xs[i] + rag(y, i) * v); b = M.max(a + 1, M.round(xs[i + 1] + rag(y, i + 1) * v)); R.D.rect(g, a, y, b - a, 1, c); if (!smooth && c !== INK && b - a > 6 && rag(y, 9) > 0.36) R.D.rect(g, a + 2 + M.round((b - a - 6) * (rag(y, 11) + 0.5)), y, 3, 1, INK); } }
  }
  // A blade along a line of points, w(u) wide at u of its way, from a to b of it. off: the piece has broken away
  function band(at, w, a, b, grow) { var l = [], r = [], i, u, p, q, n = 14, dx, dy, s; for (i = 0; i <= n; i++) { u = a + (b - a) * i / n; p = at(u); q = at(u + 0.01); dx = q[0] - p[0]; dy = q[1] - p[1]; s = M.sqrt(dx * dx + dy * dy) || 1; s = (w(u) / 2 + grow) / s; l.push(p[0] - dy * s, p[1] + dx * s); r.unshift(p[0] + dy * s, p[1] - dx * s); } return l.concat(r); }
  function shape(k, x, y, z, d) {      // x, y: the middle of him who is hit, d: the way the blow goes
    if (k === 'S') return { at: function (u) { return [x - d * (20 - 34 * u) * z, y + (-62 + 96 * u) * z]; }, w: function (u) { return z * 13 * M.pow(M.sin(PI * clamp(u * 0.86 + 0.1, 0, 1)), 0.8); } };
    return { at: function (u) { var a = PI * (0.98 - 1.42 * u); return [x + d * 27 * M.cos(a) * z, y + (4 + 26 * M.sin(a)) * z]; }, w: function (u) { return z * (2 + 11 * M.pow(clamp(u, 0, 1), 0.8) * M.min(1, (1.02 - u) * 6)); } };
  }
  // The shield of the button: a rim and the bar down its middle. half: only one side of it, -1 or 1
  var RIM = [-1, -0.92, 0, -1.12, 1, -0.92, 1, 0.1, 0.62, 0.72, 0, 1.2, -0.62, 0.72, -1, 0.1];
  function shield(g, x, y, w, h, t, c, e, half) {
    var l = [], q = [], i, cut = half ? 1 : 0; function side(a) { return cut ? half < 0 ? M.min(0, a) : M.max(0, a) : a; }
    for (i = 0; i < RIM.length; i += 2) { l.push(x + side(RIM[i]) * (w + e), y + RIM[i + 1] * (h + e)); q.push(x + side(RIM[i]) * (w - t - e), y + RIM[i + 1] * (h - t - e)); } l.push(l[0], l[1]); q.push(q[0], q[1]); fill(g, l.concat(q), c); fill(g, [x - t / 2 - e, y - h * 0.8, x + t / 2 + e, y - h * 0.8, x + t / 2 + e, y + h * 0.85, x - t / 2 - e, y + h * 0.85], c);
  }
  function lay(g, s, a, b, c, edge) { if (b - a < 0.03) return; if (c === R.Soot.HIS) fill(g, band(s.at, s.w, a, b, edge + 1.5), R.Soot.WHITE); fill(g, band(s.at, s.w, a, b, edge), INK); fill(g, band(s.at, s.w, a, b, 0), c); }
  function moved(s, dx, dy) { return { at: function (u) { var p = s.at(u); return [p[0] + dx, p[1] + dy]; }, w: s.w }; }
  function thin(s, f) { return { at: s.at, w: function (u) { return s.w(u) * f; } }; }

  G.draw = function (g, sc) {
    INK = R.Soot.INK; var q = sc.sign, t = G.fresh(sc) - (q && q.late || 0), K = R.Soot, y, z, u, e, won, mine, his, wx, lx, s, l, i, a, c1, c2, r, x, w, h, long, stay; if (!q || t < 0 || t > (long = q.big < 1 ? 0.32 : G.LONG)) return; seed = q.n % 97; stay = q.big < 1 ? 0.18 : G.SEEN; if (sc.open && q.next === undefined) q.next = t; if (q.next !== undefined) { long = M.min(long, q.next + 0.08); stay = M.min(stay, q.next); if (t > long) return; }      // his next blow has begun: out of the way of his hips
    z = q.z * (0.8 + 0.2 * q.big) * q.small; y = sc.stage.floor - (q.small < 1 ? 78 : 30) * q.z; won = q.by !== 'r'; mine = won ? q.k : q.real; his = won ? q.real : q.k; c1 = won ? K.WHITE : K.HIS; c2 = won ? K.HIS : K.WHITE; r = won ? q.d : -q.d; wx = won ? q.px : q.vx; lx = won ? q.vx : q.px;
    u = clamp(t / 0.06, 0, 1); e = clamp((t - stay) / (long - stay), 0, 1);
    // both stay in the picture, however near its edge they met
    lx = clamp(lx, 34 * z, 180 - 34 * z); wx = clamp(wx, 24 * z, 180 - 24 * z);
    // the beaten one first, on the winner's side, clear of the shape that beat it: whole for two pictures, then in two pieces
    if (his && t < 0.34) {
      x = wx * 0.85 + lx * 0.15; i = clamp((t - 0.04) / 0.3, 0, 1); a = 1 - i;
      if (his === 'G') { for (h = -1; h < 2; h += 2) for (w = 1; w >= 0; w--) shield(g, x + h * 26 * i * z, y - 10 * z + (h < 0 ? -9 : 12) * i * z, 16 * z, 19 * z, M.max(3, 6 * z * (1 - 0.5 * i)), w ? INK : c2, w * 2.4, h); }
      else { l = thin(shape(his, x, y - 6 * z, z * 0.8, -r), 0.85); if (i <= 0) lay(g, l, 0, 1, c2, 2.4); else { lay(g, moved(l, r * 13 * i * z, -15 * i * z), 0.02 + 0.2 * i, 0.46, c2, 2.4); lay(g, moved(l, r * 19 * i * z, 13 * i * z), 0.56, 0.98 - 0.2 * i, c2, 2.4); } }
    }
    if (mine === 'G') {
      x = lx - r * 24 * z; a = (1.35 - 0.35 * u) * z; w = M.max(1, 7.5 * z * (1 - e)); for (h = won ? 1 : 2; h >= 0; h--) shield(g, x, y - 4 * z, 18.5 * a, 23 * a, w, h > 1 ? K.WHITE : h ? INK : c1, h > 1 ? 4 : h * 2.6);
      if (t < 0.34) for (i = -2; i < 3; i++) { a = i * 0.36; lay(g, { at: function (v) { return [x + r * (24 + 90 * t + 15 * v) * M.cos(a) * z, y + (44 + 110 * t + 15 * v) * M.sin(a) * z]; }, w: function () { return 2.6 * z; } }, 0, 1, c1, 1); }      // what flies off it
    } else if (mine) { s = thin(shape(mine, lx, y, z, r), 1 - 0.85 * e); lay(g, s, e * 0.6, u, c1, 3); }
    // the side that lost pays: his red comes in from your edge
    if (!won && t < 0.34) { i = M.round((1 - t / 0.34) * 7) + 1; a = sc.stage.floor + 22; lx = q.d > 0 ? 0 : 180 - i; R.D.rect(g, lx, 0, i, a, K.HIS); }
  };

  // ------------------------------------------------------------------ on the button. z: how large the sign is there
  G.button = function (g, sc, b, draw) {
    var q = sc.sign, t = G.fresh(sc), K = R.Soot, i, h; if (!q || t > 0.75 || sc.open) return false;
    if (q.k === b.k) {
      if (q.by !== 'r') { K.paper(g, b.x, b.y, b.w, b.h, 31, { kind: 0 }); draw(K.INK); for (i = 0; i < 2; i++) edge(g, b, i, K.WHITE); return true; }
      h = b.h >> 1; i = M.min(3, M.floor(t * 40)); K.paper(g, b.x, b.y, b.w, b.h, 31, { kind: 3 });
      g.save(); g.beginPath(); g.rect(b.x - 4, b.y - 4, b.w + 8, h + 4); g.clip(); g.translate(-i, 0); draw(K.HIS); g.restore(); g.save(); g.beginPath(); g.rect(b.x - 4, b.y + h, b.w + 8, h + 4); g.clip(); g.translate(i, 0); draw(K.HIS); g.restore(); fill(g, [b.x, b.y + h + 6, b.x + b.w * 0.4, b.y + h - 3, b.x + b.w * 0.55, b.y + h + 3, b.x + b.w, b.y + h - 6, b.x + b.w, b.y + h - 3, b.x + b.w * 0.55, b.y + h + 7, b.x + b.w * 0.4, b.y + h + 1, b.x, b.y + h + 9], K.HIS); return true;
    }
    if (q.by === 'r' && q.right === b.k) { K.paper(g, b.x, b.y, b.w, b.h, 31, { kind: 3 }); draw(K.WHITE); if (t > 0.1 && (t * 8 | 0) % 2 === 0 || t > 0.4) for (i = 0; i < 2; i++) edge(g, b, i, K.WHITE); return true; }
    return false;
  };
  function edge(g, b, i, c) { R.D.rect(g, b.x + i, b.y + i, b.w - 2 * i, 1, c); R.D.rect(g, b.x + i, b.y + b.h - 1 - i, b.w - 2 * i, 1, c); R.D.rect(g, b.x + i, b.y + i, 1, b.h - 2 * i, c); R.D.rect(g, b.x + b.w - 1 - i, b.y + i, 1, b.h - 2 * i, c); }

  // The stage's great pages (a whole picture in two colours) come after the shape or not at all
  G.quiet = function (S, sc) { var k = S.kit, f; if (k.unsigned) k.impact = k.unsigned; f = k.unsigned = k.impact; k.impact = function () { if (sc.eyes && G.fresh(sc) < G.SEEN) return; return f.apply(this, arguments); }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
