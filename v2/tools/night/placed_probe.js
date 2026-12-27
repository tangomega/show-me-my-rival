// Put into the page by placed.js: after every picture it notes where the two bodies really are (skeleton and pixels), for the judge there.
(function () {
  'use strict';
  var R = RIVAL, G = R.Rig7, WHERE = K.scene || 'nfight', S7 = R.Scenes[WHERE], live = R.Art.live7, seen = {}, X0 = G.X0, Y0 = G.Y0; K.probe = [];
  R.Art.live7 = function (g, a, x, y, clock, mode, col) { var r = live.apply(this, arguments); if (mode !== 3 && S7.stage) { if (a === S7.stage.P) seen.p = a; else if (a === S7.stage.V) seen.r = a; } return r; };
  function foot(a, s, i) { return [a.x + (a.flip ? -1 : 1) * s.P[i], a.y - s.P[i + 1]]; }
  function r1(v) { return Math.round(v * 10) / 10; }
  // the pixels of a body in the world, one unit a cell: a set of rows
  function cells(a, s) {
    var out = new Set(), d = s.d, w = s.rx1 - s.rx0 + 1, x, y, o = 0, dir = a.flip ? -1 : 1, low = -99, top = 99, wx, wy;
    for (y = s.ry0; y <= s.ry1; y++) for (x = s.rx0; x <= s.rx1; x++, o++) if (s.raw[o]) { wx = Math.round(a.x + dir * (x + 0.5 - X0) / d); wy = Math.round(a.y - (s.up || 0) + (y + 0.5 - Y0) / d); out.add(wx * 1000 + wy + 500); if (wy > low) low = wy; if (wy < top) top = wy; }
    return { c: out, low: low, top: top };
  }
  function gap(A, B) { var m = 99, i, dx, dy; for (var q of B.c) if (A.c.has(q)) return 0; for (var n = 1; n < 26; n += 1) for (q of B.c) for (i = -n; i <= n; i++) { if (A.c.has(q + i * 1000 + n) || A.c.has(q + i * 1000 - n) || A.c.has(q + n * 1000 + i) || A.c.has(q - n * 1000 + i)) return n; } return m; }
  var E = R.Engine, last = -1, hurt = { p: 0, r: 0 };
  K.look = function () {
    var S = S7.stage, k, a, s, o = { k: K.k === undefined ? window.D.k : K.k, z: 0 }, A, B, h = 0, n; if (!S || R.Engine.sceneName !== WHERE || !S.st) { seen = {}; return; }
    o.id = S.busy ? S.last : S.over ? 'after' : 'rest'; o.cam = r1(S.kit.cam.zt); o.t = r1((E.timeScale || 1)); o.black = 0;
    for (k in { p: 1, r: 1 }) { a = k === 'p' ? S.P : S.V; if (!seen[k] || a.hidden || !a.def || !a.def.hd) { hurt[k] = a.hurt; continue; } s = G.stateOf(a); a.x += a.offX || 0; a.y += a.offY || 0;
      o[k] = { x: r1(a.x), y: r1(a.y), f: a.flip ? -1 : 1, c: a.clip, h: [r1(a.x + (a.flip ? -1 : 1) * s.P[0]), r1(a.y - s.P[1])], n: [r1(a.x + (a.flip ? -1 : 1) * s.P[2]), r1(a.y - s.P[3])], f1: foot(a, s, 5).map(r1), f2: foot(a, s, 7).map(r1), air: a.airborne || a.yt < a.yd ? 1 : 0, sk: a.skid > 0 ? 1 : 0, sink: a.sink ? 1 : 0, gl: a.glide ? 1 : 0, who: a.who };
      if (a.hurt > 0 && !(hurt[k] > 0)) h = k; hurt[k] = a.hurt; }
    if (o.p && o.r) { A = cells(S.P, G.stateOf(S.P)); B = cells(S.V, G.stateOf(S.V)); n = 0; if (Math.abs(S.P.x - S.V.x) < 60) for (var q of A.c) if (B.c.has(q)) n++; o.ov = Math.round(100 * n / Math.min(A.c.size, B.c.size)); o.p.low = A.low; o.r.low = B.low; o.p.top = A.top; o.r.top = B.top; if (h) { o.hit = h; o.gap = gap(A, B); if (o.gap > 2) o.img = document.getElementById('game').toDataURL('image/jpeg', 0.9); } }
    for (k in { p: 1, r: 1 }) if (o[k]) { a = k === 'p' ? S.P : S.V; a.x -= a.offX || 0; a.y -= a.offY || 0; }
    seen = {}; if (S.fx) o.fx = S.fx.back.length + S.fx.front.length; K.probe.push(o);
  };
  // after the picture of every step
  var raf = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { return raf(function (t) { f(t); K.look(); }); };
})();
