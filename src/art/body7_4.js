// SHOW ME MY RIVAL - YOU (k4), the Rival of the still water, with every mask off: the Ashen's own hood, cloak, bandages and broken sword,
// black, with one cold rim on the side of the moon, and a few cracks of gold that say he was mended. In the hood: your bandages, pale and cold, a dark slit, one crack of gold.
// He is not drawn a second time. The Ashen himself is drawn (body7_ash.js), so the cut can never drift apart; afterwards every wool, linen and leather of his
// becomes one of three blacks, his arms and legs the greys of cold linen (so that they read before the cloak), his iron sleeve becomes gold, and the edge gets its light. Only the clips he plays alone are his. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, AU = P7.gold, WO = P7.wood, SN = P7.stone, BO = P7.bone, VI = P7.violet, PA = P7.patina;

  // Ten colours and no more: night 0, 1, 2, 3; steel 1, 2, 3, 4, 5; gold 4.
  var DARK = NI[0], BODY = NI[1], LIGHT = NI[2], PALE = NI[3], RIM = ST[4], CRACK = AU[4];
  // The Ashen's colour -> his. The cloak and the cape are painted in ramps nobody uses here (violet, patina), only so that a crack knows which cloth it is in
  var MAP = new Uint8Array(256), CLOAK = new Uint8Array(256), LIMB = new Uint8Array(256), EDGE = P7.witch[3], AR = P7.bronze, LG = P7.ember;
  (function () {
    var i; for (i = 0; i < 256; i++) MAP[i] = i;
    [DARK, DARK, BODY, LIGHT, PALE, PALE].forEach(function (c, i) { MAP[WO[i]] = c; });
    [DARK, DARK, BODY, LIGHT, LIGHT].forEach(function (c, i) { MAP[VI[i]] = c; CLOAK[VI[i]] = 1; });
    [DARK, BODY, BODY, LIGHT].forEach(function (c, i) { MAP[PA[i]] = c; });
    MAP[SN[0]] = MAP[SN[1]] = MAP[SN[2]] = MAP[SN[3]] = DARK; MAP[ST[0]] = DARK; MAP[ST[1]] = BODY; MAP[EDGE] = RIM;
    [BODY, ST[1], ST[2], ST[2], ST[3], ST[5]].forEach(function (c, i) { MAP[BO[i]] = c; });
    [DARK, ST[1], ST[2], ST[3], ST[4]].forEach(function (c, i) { MAP[AR[i]] = c; LIMB[AR[i]] = 1; });           // arms and hands
    [DARK, BODY, ST[1], ST[2], ST[3]].forEach(function (c, i) { MAP[LG[i]] = c; LIMB[LG[i]] = 1; });             // legs, a tone below them
  })();
  function dyed(col, to) { return function (U, V, T, inner) { var c = col(U, V, T, inner), i; if (!c) return 0; if (inner) return DARK; i = WO.indexOf(c); return i < 0 ? c : to[i]; }; }

  // His arms and legs are painted in ramps of their own, whatever the Ashen's are made of
  var LIMBS = { arm: [AR[0], AR[1], AR[2]], armF: [AR[0], AR[0], AR[1]], glove: [AR[2], AR[3], AR[4]], gloveF: [AR[1], AR[2], AR[2]], leg: [LG[1], LG[1], LG[2]], legF: [LG[1], LG[1], LG[1]], boot: [LG[2], LG[3], LG[4]], bootF: [LG[1], LG[2], LG[2]] };
  var HAND = C.mat([AR[2], AR[4], AR[4]], 0, 3), HANDF = C.mat([AR[1], AR[2], AR[3]], 0, 3);
  function limbs(A) {                                           // -> the materials for the legs, and a brush that swaps those of the arms while he is drawn
    var from = [], to = [], n, m = {}, k; for (n in LIMBS) { m[n] = C.mat(LIMBS[n], 0, 3); from.push(A.mat[n]); to.push(m[n]); }
    A.k4 = function (cap) { return function (ax, ay, ra, bx, by, rb, q) { k = from.indexOf(q); if (k >= 0) q = to[k]; else if (ax === bx && ay === by && ra === 1.5) q = q.r[2] === WO[4] ? HAND : HANDF; cap(ax, ay, ra, bx, by, rb, q); }; }; return m;
  }

  // The face: a head wrapped in linen as pale as the moon, from the side and towards you. Rows of bandage, one dark slit, one seam of gold from the brow over the slit into the cheek
  var SIDE = [0.6, 1.8, 1.8, 3.4, 3.8, 2.8, 5.4, 0.6, 5.4, -2.4, 4.2, -4.6, 1.8, -4.6, 0.6, -2.8], FRONT = [-3.4, 1.4, -1.8, 3.4, 1.8, 3.4, 3.4, 1.4, 3.4, -2.4, 2, -4.4, -1.8, -4.4, -3.4, -2.4];
  function within(p, x, y) { for (var i = 0, j = p.length - 2, r = false; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < p[i] + (y - p[i + 1]) / (p[j + 1] - p[i + 1]) * (p[j] - p[i])) r = !r; return r; }
  function face(K) {
    var w = C.near(0, 34 + K.look), m = 1, D = C.D, a = (K.hr || 0) * RAD, c = M.cos(a), s = M.sin(a), p, X, Y, x, y, u, v, n = M.ceil(8 * D), hx = C.X0 + K.head[0] * D, hy = C.Y0 - K.head[1] * D, q, f, was;
    if (w > 118 && w < 200) { m = -1; w = 180 - w; } else if (w < -30 || w >= 200) return;
    f = w > 72; p = f ? FRONT : SIDE; hx = M.floor(hx); hy = M.floor(hy);
    for (Y = hy - n; Y <= hy + n; Y++) for (X = hx - n; X <= hx + n; X++) {
      was = C.at(X, Y); if (!was || LIMB[was] || was === ST[1] || was === ST[3] || was === ST[5]) continue;            // a blade or an arm before it stays before it
      x = (X + 0.5 - hx) / D; y = (hy - Y - 0.5) / D; u = (x * c + y * s) * m; v = y * c - x * s; if (!within(p, u, v)) continue;
      if (v > -1 && v < 0.4) q = DARK; else q = v < -2.6 || (f ? u < -2.2 : u < 1.7) ? BO[4] : BO[5];
      if (f ? u > 0.6 && u < 1.7 && v > 0.2 : u > 3 && u < 4.1 && v > 0.2) q = CRACK;
      C.glow(X, Y, q, true);
    }
  }

  // ---------------------------------------------------------------- the cracks. Each a list of points: on a cloth [U, V, ...]
  var ONCLOAK = [0.24, 0.2, 0.17, 0.42, 0.24, 0.62, 0.17, 0.86], ONBACK = [0.56, 0.2, 0.49, 0.42, 0.57, 0.62, 0.5, 0.88];
  var FORE = new Uint8Array(256); FORE[AR[2]] = FORE[AR[3]] = FORE[AR[4]] = 1;
  function mend(x0, y0, x1, y1, on) {                          // one line of gold, one pixel thick, and only where that cloth is what you see
    var D = C.D, a = C.X0 + x0 * D, b = C.Y0 - y0 * D, dx = C.X0 + x1 * D - a, dy = C.Y0 - y1 * D - b, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i, X, Y;
    for (i = 0; i <= n; i++) { X = M.floor(a + dx * i / n); Y = M.floor(b + dy * i / n); if (on[C.at(X, Y)] && C.at(X - 1, Y) && C.at(X + 1, Y) && C.at(X, Y - 1)) { C.glow(X, Y, CRACK, true); if (D > 1.4 && on[C.at(X + 1, Y)]) C.glow(X + 1, Y, CRACK, true); } }
  }
  function inCloth(q, p, on) {
    var i, u, v, a, b, o, x, y, px, py;
    for (i = 0; i < p.length; i += 2) {
      u = p[i] * (q.C - 1); v = p[i + 1] * (q.N - 1); a = M.min(q.C - 2, u | 0); b = M.min(q.N - 2, v | 0); u -= a; v -= b; o = b * q.C + a;
      x = (q.x[o] * (1 - u) + q.x[o + 1] * u) * (1 - v) + (q.x[o + q.C] * (1 - u) + q.x[o + q.C + 1] * u) * v; y = (q.y[o] * (1 - u) + q.y[o + 1] * u) * (1 - v) + (q.y[o + q.C] * (1 - u) + q.y[o + q.C + 1] * u) * v;
      if (i) mend(px, py, x, y, on); px = x; py = y;
    }
  }
  function cracks(K) {
    var x, y, dx, dy, L, k;
    inCloth(K.cloak, K.cos < 0 ? ONBACK : ONCLOAK, CLOAK);
    dx = K.hand[0] - K.el[0]; dy = K.hand[1] - K.el[1]; L = M.sqrt(dx * dx + dy * dy) || 1; if (L > 4 && K.swN) { x = K.el[0] + dx * 0.45 - dy / L; y = K.el[1] + dy * 0.45 + dx / L; mend(K.el[0], K.el[1], x, y, FORE); }
    // where the sword was broken: there he wears no iron
    k = K.L > 14 ? 13 : 0; if (k) { x = C.X0 + (K.grip[0] + M.cos(K.s * RAD) * k) * C.D; y = C.Y0 - (K.grip[1] + M.sin(K.s * RAD) * k) * C.D; L = M.ceil(5 * C.D); for (dy = -L; dy <= L; dy++) for (dx = -L; dx <= L; dx++) if (C.at(x + dx, y + dy) === ST[1] && C.at(x + dx - 1, y + dy) && C.at(x + dx + 1, y + dy) && C.at(x + dx, y + dy - 1) && C.at(x + dx, y + dy + 1)) C.glow(x + dx, y + dy, CRACK, true); }
  }

  // ---------------------------------------------------------------- after the drawing: gold, then the edge, then the blacks.
  // The end of him: he lies on the water as a reflection does, in bars, and the bars go one after another. The gold goes last
  var GOES = [0.34, 0.72, 0.12, 0.55, 0.9, 0.24, 0.66, 0.44, 0.82, 0.06, 0.6, 0.3, 0.78, 0.18, 0.5, 0.94];
  // which side of him the moon is on, in his own drawing (he is always painted looking to the right): it hangs in the middle of the picture
  var AT = { x: 90, flip: false, s: 1 };
  function side() { var L7 = R.Lens7 && R.Lens7.look, d = 90 - (AT.x - (L7 ? L7.camX || 0 : 0)); if (M.abs(d) > 7) AT.s = d < 0 ? -1 : 1; return AT.flip ? -AT.s : AT.s; }
  function steel(c) { return c === ST[3] || c === ST[5]; }
  function after(C, K) {
    var D = C.D, g = K.u[3], X, Y, c, l, r, u, x0 = C.X0 - M.ceil(66 * D), x1 = C.X0 + M.ceil(66 * D), y0 = M.max(2, C.Y0 - M.ceil(90 * D)), y1 = C.Y0 + 8, gone, n = M.max(2, M.round(2 * D)), sd = side();
    x0 = M.max(2, x0); x1 = M.min(C.W - 3, x1);
    for (Y = y0; Y < y1; Y++) for (X = x0; X < x1; X++) {                                // slits of water between a leg and the cloth are not worth a hole
      if (C.at(X, Y)) continue; l = C.at(X - 1, Y); if (!l || steel(l)) continue; for (c = 1; c < n && !C.at(X + c, Y); c++); if (c < n && !steel(C.at(X + c, Y)) && C.at(X, Y - n)) for (l = 0; l < c; l++) C.glow(X + l, Y, DARK, true);
    }
    for (Y = y0; Y < y1; Y++) for (X = x0; X < x1; X++) {
      c = C.at(X, Y); if (!c) continue; l = C.at(X - 1, Y); r = C.at(X + 1, Y); u = C.at(X, Y - 1);
      if (u && (sd > 0 ? r : l) || !u && !(sd > 0 ? l : r) && !C.at(X, Y + 1) || steel(c) || steel(l) || steel(r) || steel(C.at(X, Y + 1)) || steel(u)) continue; C.glow(X, Y, EDGE, true);
    }
    face(K); cracks(K);
    for (Y = y0; Y < y1; Y++) {
      gone = GOES[M.floor((C.Y0 - Y) / D / 2) & 15];
      for (X = x0; X < x1; X++) { c = C.at(X, Y); if (!c) continue; if (g > 0.02 && g >= (c === AU[4] ? 0.7 + gone * 0.3 : gone)) c = 0; else c = MAP[c]; C.glow(X, Y, c, true); }
    }
  }

  // ---------------------------------------------------------------- what he does alone. Nothing is hurried and nothing is wasted
  var OWN = {
    victory: [                                                              // he does not bow over you. He lets the point down, and looks
      { h: [0, 10.4], n: [1.2, 18.9], f: [5, 0], g: [-4, 0], a: [8, 11.4], s: -40, u: [1], r: -5 },
      { h: [0, 10.6], n: [0.6, 19.4], f: [4.4, 0], g: [-4, 0], a: [8.6, 13.6], s: -66, u: [1], r: -3 },
      { h: [0, 10.7], n: [0.1, 19.7], b: 0.3, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: 0 },
      { h: [0, 10.7], n: [0, 19.8], b: 0.4, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: 2 },
      { h: [0, 10.7], n: [0.2, 19.7], b: 0.2, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: -8 },
      { h: [0, 10.7], n: [0.3, 19.6], b: 0.1, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: -12 }],
    taunt: [                                                                // the blade upright before nobody's face
      { h: [0, 10.5], n: [1, 19], f: [5, 0], g: [-4.4, 0], a: [8, 13], s: 30, o: [6, 12], r: -4 },
      { h: [0, 10.6], n: [0.4, 19.4], b: 0.2, f: [4.6, 0], g: [-4.2, 0], a: [8.4, 17], s: 88, o: [4, 14], of: 1, r: -1 },
      { h: [0, 10.6], n: [0.3, 19.5], b: 0.2, f: [4.6, 0], g: [-4.2, 0], a: [8.4, 17.2], s: 90, o: [4, 14.2], of: 1, r: 0 },
      { h: [-0.2, 10.5], n: [1, 19], b: -0.3, f: [5.2, 0], g: [-4.8, 0], a: [8, 12], s: -30, u: [0.7], r: -5 }],
    bow: [                                                                  // a hand on the heart, the blade turned away
      { h: [0, 10.6], n: [1, 19.2], f: [4, 0], g: [-3.4, 0], a: [4, 11], s: -70, o: [6, 13], of: 1, r: -4 },
      { h: [-1.6, 10.6], n: [2.4, 18.4], b: -0.2, f: [4, 0], g: [-3.4, 0], a: [-4.6, 10], s: 208, o: [5.6, 14.4], of: 1, r: -14 },
      { h: [-3, 10.4], n: [4.2, 16.6], b: -0.8, f: [4, 0], g: [-3.4, 0], a: [-5.6, 10], s: 202, o: [6.6, 12.8], of: 1, r: -34 },
      { h: [-0.8, 10.6], n: [1.6, 19], f: [4, 0], g: [-3.4, 0], a: [-2, 10.4], s: 224, o: [5.4, 14], of: 1, r: -4 }],
    death: [                                                                // the blade holds him up a while; then he is water
      { h: [0, 9.2], n: [-2.4, 17.6], b: 1.6, f: [5, 0], g: [-5.4, 0], a: [6, 17], s: 20, o: [4, 15], of: 1, r: 16 },
      { h: [-1, 8], n: [-1.4, 16.6], b: 0.8, f: [5, 0], g: [-7, 0], a: [8, 14], s: -50, o: [5, 13], of: 1, r: 6 },
      { h: [-3, 6.2], n: [0, 14.8], b: -0.6, f: [5, 0], g: [-9.4, 0], a: [10.4, 12.4], s: -86, w: [11, 9.2], l: 8.8, o: [10, 11.6], of: 1, y: -10, t: 10, r: -8, u: [0, 0, 0, 0.1] },
      { h: [-3.6, 5.8], n: [0, 14], b: -1.2, f: [5, 0], g: [-9.6, 0], a: [10.6, 12], s: -90, w: [11.4, 8.8], l: 8.4, o: [10.4, 11.2], of: 1, y: -16, t: 16, r: -20, u: [0, 0, 0, 0.22] },
      { h: [-3.7, 5.7], n: [0.2, 13.4], b: -1.5, f: [5, 0], g: [-9.6, 0], a: [10.6, 11.8], s: -90, w: [11.4, 8.6], l: 8.2, o: [10.4, 11], of: 1, y: -16, t: 16, r: -30, u: [0, 0, 0, 0.36] },
      { h: [-3.8, 5.4], n: [0.8, 12.2], b: -1.8, f: [5, 0], g: [-9.6, 0], a: [10.6, 10.8], s: -90, w: [11.4, 8.2], l: 7.8, o: [10.2, 9.6], of: 1, y: -16, t: 16, r: -42, u: [0, 0, 0, 0.5] },
      { h: [-3.6, 4.4], n: [2.6, 8.6], b: -2, f: [4.4, 0], g: [-9.6, 0], a: [10.4, 5], s: -90, w: [11.4, 7], l: 6.6, o: [9.4, 3.4], of: 1, r: -56, u: [0, 0, 0, 0.7] },
      { h: [-3, 3], n: [5, 3.6], b: -1.2, f: [3, 0], g: [-9, 0], a: [11, 0.8], s: -90, w: [11.4, 5.4], l: 5, o: [10.2, 0.6], of: 1, r: -78, u: [0, 0, 0, 1] }]
  };
  OWN.taunt2 = OWN.taunt;

  function none() {}                                            // his buckle and his eye are not for this one

  // ---------------------------------------------------------------- built on the Ashen, as soon as there is one
  function make(A) {
    var d = {}, k;
    ['scale', 'face', 'shoulder', 'hipw', 'drop', 'arm', 'leg', 'ankle', 'blade', 'head', 'armw', 'legw', 'solid', 'cuff', 'tweak', 'hub', 'foot'].forEach(function (n) { if (A[n] !== undefined) d[n] = A[n]; });
    d.px = true; d.from = 'player'; d.poses = 'player'; d.over = {};
    for (k in A.over) d.over[k] = A.over[k]; for (k in OWN) d.over[k] = OWN[k];
    d.smearCol = [AU[5], AU[4], AU[3], AU[2]];
    d.cloth = A.cloth.map(function (q) { var o = {}, n; for (n in q) o[n] = q[n]; if (q.id === 'cloak') o.col = dyed(q.col, [VI[0], VI[1], VI[2], VI[3], VI[4], VI[4]]); if (q.id === 'cape') o.col = dyed(q.col, [PA[0], PA[0], PA[1], PA[2], PA[3], PA[3]]); return o; });
    d.mat = limbs(A);
    d.draw = function (C, K) { var cap = C.cap, px = C.px; C.cap = this.tint; C.px = none; A.draw.call(this, C, K); C.cap = cap; C.px = px; }; d.tint = A.k4(C.cap); d.after = after;
    // what is wrong with him: he does what you do while you think, a third of a second before you do it. In a stance too, but there the blade stays where it is
    d.manner = { level: 0, breath: 0, echo: 0.34 };
    d.live = function (P, s, a) { var b, e = s.echo; AT.x = a.x; AT.flip = !!a.flip; s.echo = -1; A.live.call(A, P, s, a); s.echo = e; b = P[14]; if (e < 0) return; G.habit(P, e, a.clip === 'idle' ? 1 : 0.6); if (a.clip !== 'idle') P[14] = b; }; G.body('k4', d);
    // He falls as you fall and gets up as you get up, drawing for drawing, whatever yours are; only one beat after you: what you have done he still lies there and considers
    var Y = {}, y, ms = {}, beat = { tumble: 70, rise: 110 }; for (k in beat) { y = G.OWN.ash7 && G.OWN.ash7[k]; Y[k] = y && y[0].h ? y : A.over && A.over[k] || G.POSE.player[k]; ms[k] = R.Art.anim('ash7', k).dur.slice(); ms[k][0] += beat[k]; } G.fall('k4', Y, ms, {});
  }
  var body0;
  if (G.BODY.ash7) make(G.BODY.ash7);
  else { body0 = G.body; G.body = function (id, def) { var r = body0(id, def); if (id === 'ash7') { G.body = body0; make(r); } return r; }; }        // the files may come in any order
})(globalThis.RIVAL = globalThis.RIVAL || {});
