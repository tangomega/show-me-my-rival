// SHOW ME MY RIVAL - the picture of room stage (ROOMS.md section 3, LOOK6.md). Its scenery is painted in room6_stage.js.
//
//   act one  a theatre seen from the seats: a lake at night, sawn out of boards. The waves rock on their rails, the moon hangs
//            on two ropes, and along every cut one sees the raw wood.
//   act two  the ropes were cut: all of it has fallen, and behind the fighters is the house, full, in evening dress. It looks
//            back: every lamp that burns raises more opera glasses, and the lamp is in the lenses.
//
// Three lamps hang over both acts, one for each move: red, steel blue, violet. Lit, the glass is full of its colour, the rim is
// gold and a beam stands on the boards; unlit it is a black glass with a grey sign, and a chalk ring lies where its light is missing.
// Rows are measured from the feet line: fy = 0 is o.floorY, negative is up.
// What the phrases move (src/scenes/_moves_stage.js): o.fl a flat, o.bags, o.traps, o.ropes, o.sheet and o.rip the shadow screen,
// o.spot one white light, o.fall the curtain as a blade, o.close the curtain as a curtain, o.ovation, o.hot, o.gone, o.wait,
// o.mn the moon when it comes off its ropes, o.dusk how dark the house is, o.dark how dark the stage is where no lamp burns.
(function (R) {
  'use strict';
  var S = R.Art.stage6, L6 = R.Art.light6, MOVES = ['S', 'G', 'F'], Q = R.Pal.R7, HEX = R.Pal.hex;
  var LX = [46, 90, 134], LF = 0.12, LY = -103;                                                     // the three lamps
  var HUE = [[1, 0.36, 0.26], [0.5, 0.74, 1], [0.76, 0.42, 1]];
  var LENS = [HEX[Q.cloth[4]], HEX[Q.steel[4]], HEX[Q.violet[3]]], MARK = [HEX[Q.cloth[3]], HEX[Q.steel[2]], HEX[Q.violet[2]]];
  var INK = HEX[Q.night[0]], PALE = HEX[Q.bone[4]], ROPE = HEX[Q.wood[3]], ROPEL = HEX[Q.wood[4]], GOLD = HEX[Q.gold[2]], FIRE = HEX[Q.gold[4]], TIN = HEX[Q.steel[1]], TINL = HEX[Q.steel[2]];

  function h32(x, y, s) { return R.Art.paint7.h32(x, y, s); }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function half(v) { return Math.round(v * 2) / 2; }
  function smooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function box(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(half(x), half(y), w, h); }
  function put(g, q, x, y) { if (q && q.cv) g.drawImage(q.cv, half(x + q.x), half(y + q.y), q.w, q.h); }
  function mirror(g, q, x, y) { if (!q || !q.cv) return; g.save(); g.translate(half(x), 0); g.scale(-1, 1); g.drawImage(q.cv, q.x, half(y + q.y), q.w, q.h); g.restore(); }
  function quad(g, a, b, c, d, e, f, h, i, col) { g.fillStyle = col; g.beginPath(); g.moveTo(half(a), half(b)); g.lineTo(half(c), half(d)); g.lineTo(half(e), half(f)); g.lineTo(half(h), half(i)); g.closePath(); g.fill(); }
  // light is a flat shape: a slanted beam, an oval on the boards
  function oval(g, x, y, rx, ry, c, a) { if (!(a > 0.02)) return; g.globalAlpha = a; g.fillStyle = c; for (var i = -ry; i < ry; i++) { var w = Math.round(rx * Math.sqrt(1 - Math.pow((i + 0.5) / ry, 2))); g.fillRect(half(x) - w, y + i, w * 2, 1); } g.globalAlpha = 1; }
  function beam(g, x0, y0, x1, y1, w0, w1, c, a) { if (!(a > 0.02)) return; g.globalAlpha = a; quad(g, x0 - w0, y0, x0 + w0, y0, x1 + w1, y1, x1 - w1, y1, c); g.globalAlpha = 1; }
  function shadeAll(g, a, o) { if (a > 0) { g.globalAlpha = Math.min(1, a); g.fillStyle = INK; g.fillRect(0, 0, 180, o.bottom); g.globalAlpha = 1; } }

  // ---- shadows: the bodies as they were painted in the frame before, in one colour ----------------------------------
  var SN = {}, HN = 4, late = { i: 0, t: -1, at: [] };          // `late`: where the Rival was, for its shadow is late
  (function () { for (var i = 0; i < HN; i++) late.at.push({ cv: null, x: 0, y: 0, on: false, t: 0 }); })();
  function live(a) { return a && !a.hidden && a.def && a.def.hd && R.Art.snap7; }
  function snap(key, a, col) { var c; if (!live(a)) return null; c = R.Art.snap7(a, SN[key] || null, col); if (c) SN[key] = c; return c; }
  function remember(t, a) {
    var i, q, c;
    if (t < late.t || t - late.t > 0.6) { for (i = 0; i < HN; i++) late.at[i].on = false; late.t = t - 1; }
    if (t - late.t < 0.07) return;
    late.t = t; late.i = (late.i + 1) % HN; q = late.at[late.i]; q.on = false; q.t = t;
    if (!live(a) || a.sink) return;
    c = R.Art.snap7(a, q.cv, Q.night[0]); if (c) { q.cv = c; q.x = a.x; q.y = a.y; q.on = true; }
  }
  function cast(g, c, x, y, sx, sy, a) { if (!c) return; g.save(); g.globalAlpha = a; g.translate(half(x), half(y)); g.scale(sx, sy); R.Art.put7(g, c, 0, 0); g.restore(); }

  // ---- the rule ----------------------------------------------------------------------------------------------------
  // How brightly lamp i burns: the rules' own value, held back until the blow lands (o.wait), put out as it lands (o.gone).
  function burn(o, i) {
    var m = MOVES[i], v = o.lamp ? num(o.lamp[m]) : 0;
    if (o.wait === m || (o.gone && o.gone[m]) || o.mute) v = 0;
    return Math.max(v, o.hot ? num(o.hot[m]) : 0, o.held ? num(o.held[m]) : 0);
  }
  function on(o, i, t) { var v = burn(o, i); return v > 0.6 || (v > 0.15 && Math.floor(t * 24) & 1); }
  function lit(o) { return clamp(burn(o, 0) + burn(o, 1) + burn(o, 2), 0, 3); }
  function mark(g, x, y, c) {                                  // chalk on the boards: here a light is missing. Eight strokes
    var i; g.fillStyle = c; x = half(x);
    for (i = -1; i < 2; i++) { g.fillRect(x + i * 14 - 4, y - (i ? 6 : 8), 8, 1); g.fillRect(x + i * 14 - 4, y + (i ? 6 : 8), 8, 1); } g.fillRect(x - 27, y - 2, 1, 4); g.fillRect(x + 26, y - 2, 1, 4);
  }
  function lights(g, t, cx, fy, o) {                           // the beams and pools, behind everybody
    var i, x, n = lit(o), y = lampY(o, fy);
    for (i = 0; i < 3; i++) {
      x = LX[i] - cx * LF;
      if (on(o, i, t)) { beam(g, x, y + 10, x, fy + 3, 9, 24, LENS[i], 0.34); beam(g, x, y + 10, x, fy + 3, 5, 12, LENS[i], 0.2); oval(g, x, fy + 4, 28, 8, LENS[i], 0.72); }
      else if (!o.dark && (n < 1.9 || Math.floor(t * 3) & 1)) mark(g, x, fy + 4, MARK[i]);           // with two lit, the last mark blinks
    }
  }
  function lampY(o, fy) { return Math.max(fy + LY, num(o.top) + 24); }                              // low arenas: the bar hangs lower
  function lamps(g, t, cx, fy, o) {
    var i, x, y = lampY(o, fy);
    box(g, 0, y - 19, 180, 3, TIN); box(g, 0, y - 19, 180, 1, TINL);
    for (i = 0; i < 4; i++) { x = 2 + i * 60 - cx * LF; box(g, x, 0, 1, y - 19, TIN); }
    for (i = 0; i < 3; i++) {
      x = LX[i] - cx * LF;
      g.save(); g.translate(half(x), y - 17); if (o.sway) g.rotate(num(o.sway) * Math.sin(t * 11 + i) * 0.16); put(g, S.lamp[i * 2 + (on(o, i, t) ? 1 : 0)], 0, 17); g.restore();
    }
  }

  // ---- follow spots: two old hands up in the gallery, always a little late. Only the oval on the boards is seen ------
  var FS = { t: 0, x: [60, 120], a: [0, 0] };
  function follow(t, o) {
    var i, a, d = clamp(t - FS.t, 0, 0.1), k = t < FS.t || t - FS.t > 0.6 ? 1 : 1 - Math.exp(-d * 9);
    FS.t = t; for (i = 0; i < 2; i++) { a = i ? o.who : o.you; if (!a) { FS.a[i] = 0; continue; } FS.x[i] += (a.x - FS.x[i]) * k; FS.a[i] += ((a.hidden ? 0 : 1) - FS.a[i]) * Math.min(1, k * 2); }
  }
  function spots(g, cx, fy, o) { for (var i = 0; i < 2; i++) if (FS.a[i] > 0.5 && !o.dark) oval(g, FS.x[i] - cx, fy + 2, 21, 5, HEX[Q.wood[4]], 0.55); }

  // ---- act two: who is watching ------------------------------------------------------------------------------------
  var GUESTS = [], RY = [-44, -31, -14], RF = [0.2, 0.28, 0.38], RS = [3, 4, 6], RC = [HEX[Q.night[1]], INK, HEX[Q.night[1]]], RE = [HEX[Q.night[2]], HEX[Q.night[2]], HEX[Q.night[3]]];
  (function () { var r, i, n; for (r = 0; r < 3; r++) for (i = 0, n = [13, 11, 9][r]; i < n; i++) GUESTS.push({ r: r, x: 90 + (i - (n - 1) / 2) * [16, 20, 27][r] + (r & 1) * 5, d: (i * 7 + r * 3) % n / n, k: (i * 2 + r) % 3 }); })();
  function glint(o, i, t) {                                    // the colour in a pair of glasses: one of the lamps that burn, or the footlights
    var n = 0, k, j; for (k = 0; k < 3; k++) if (on(o, k, t)) n++;
    if (!n) return INK; j = i % n; for (k = 0; k < 3; k++) if (on(o, k, t) && j-- === 0) return LENS[k]; return PALE;
  }
  function guest(g, r, k, x, y, up, c) { var s = RS[r], w = r === 2 ? 3 : 2; put(g, S.guest[r * 6 + k * 2 + (up ? 1 : 0)], x, y); if (up) { box(g, x - w - 1, y - 1, w, r ? 2 : 1, c); box(g, x + 1, y - 1, w, r ? 2 : 1, c); } return s; }
  function crowd(g, t, cx, fy, n, o) {
    var i, q, s, x, y, u, k = n / 3, r = -1;
    for (i = 0; i < GUESTS.length; i++) {
      q = GUESTS[i]; s = RS[q.r]; x = q.x - cx * RF[q.r];
      if (q.r !== r) { r = q.r; box(g, 0, fy + RY[r] + s * 2 + 1, 180, 44, RC[r]); box(g, 0, fy + RY[r] + s * 2 + 1, 180, 1, RE[r]); }      // the backs of the row in front
      if (x < -s * 3 || x > 180 + s * 3) continue;
      u = smooth(k * 1.7 - q.d * 0.7);                         // more lamps: they lean in, and more of them look
      y = Math.round(fy + RY[r] - u * (1 + r) - num(o.stand) * (5 + r * 4) * (0.5 + q.d * 0.5));
      guest(g, r, q.k, x, y, q.d < 0.1 + k * 0.92, glint(o, i, t));
    }
  }
  function boxes(g, t, cx, fy, n, o) {
    var i, q, k = n / 3;
    for (i = 0; i < S.BOXES.length; i++) { q = S.BOXES[i]; guest(g, 0, q[2], q[0] - cx * LF, fy + q[1] - num(o.stand) * 3, q[3] < 0.2 + k * 0.8, glint(o, i, t)); }
  }
  function foots(g, t, cx, fy, back) {                         // footlights: tins in front of us, or shells with their fire behind them
    var i, x, p = back ? 0.814 : 1.186;
    for (i = -3; i < 11; i++) {
      x = 90 + (i - 3.5) * 26 * (back ? 0.9 : 1) - cx * p; if (x < -10 || x > 190) continue;
      if (back) put(g, S.shell, x, fy - 12);
      else { oval(g, x, fy + 10, 11, 3, HEX[Q.wood[4]], 1); put(g, S.tin, x, fy + 15); if (h32(i, Math.floor(t * 6), 31) % 5 === 0) box(g, x - 3, fy + 8, 6, 1, PALE); }
    }
  }

  // ---- scenery that falls ------------------------------------------------------------------------------------------
  var CUT = 0.42;
  function halfClip(g, x, y, low) {                             // one side of the cut through a flat whose middle is at x, y
    g.beginPath(); g.moveTo(x - 40, y + 40 * CUT); g.lineTo(x + 40, y - 40 * CUT); if (low) { g.lineTo(x + 40, y + 60); g.lineTo(x - 40, y + 60); } else { g.lineTo(x + 40, y - 60); g.lineTo(x - 40, y - 60); } g.closePath(); g.clip();
  }
  function flat(g, o, cx, fy, back, t) {                       // q: k which (0 the moon, 1 the door), x, y above the boards, cut 0..1, tip 0..1 falling toward d
    var q = o.fl, b, x, y, h, i, c, a;
    if (!q || !q.on || !S.flat) return;
    b = S.flat[q.k * 2 + (back ? 1 : 0)]; x = q.x - cx; y = fy + q.y; if (!b || !b.cv) return;
    if (!q.cut && !q.tip) for (i = 0; i < 2; i++) box(g, x - 13 + i * 26, y - 240, 1, 180, ROPEL);
    if (q.tip) { h = Math.max(5, 70 * Math.cos(q.tip * 1.571)); i = Math.round(q.tip * 26 * q.d); g.drawImage(b.cv, half(x - 34 + i), half(fy + 2 - h), 68, Math.round(h)); return; }
    if (q.front === 1) dark(b, q.by, x, y, cx, fy, t);
    c = q.front && VEIL.cv ? VEIL : b;
    if (!q.cut) { put(g, c, x, y); return; }
    for (i = 1; i >= 0; i--) {
      a = i ? 0 : q.cut; if (!i && a >= 1) continue;
      g.save(); g.translate(half(x - a * 30), half(y + a * 11 + a * a * 46)); g.rotate(-a * 0.5); halfClip(g, 0, -34, i); put(g, c, 0, 0); g.restore();
    }
  }
  // Whoever stands behind a flat is seen on it and nowhere else: canvas is thin, and there is a lamp at the back. One black shape.
  var VEIL = { cv: null, x: -34, y: -68, w: 68, h: 70 };
  function dark(b, a, x, y, cx, fy, t) {
    var g;
    if (!VEIL.cv) { VEIL.cv = document.createElement('canvas'); VEIL.cv.width = 136; VEIL.cv.height = 140; }
    g = VEIL.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 136, 140); g.imageSmoothingEnabled = false; g.drawImage(b.cv, 0, 0, 136, 140);
    g.globalCompositeOperation = 'source-atop'; g.setTransform(2, 0, 0, 2, 0, 0);
    if (a && a.def && a.def.hd && R.Art.live7) R.Art.live7(g, a, half(a.x - cx - x + 34), half(fy + a.y - y + 68), t, 1, Q.night[0]);
    g.globalCompositeOperation = 'source-over';
  }
  function rope(g, x0, y0, x1, y1) { var y, n = Math.max(1, y1 - y0), x; for (y = 0; y < n; y += 2) { x = x0 + (x1 - x0) * y / n; box(g, x, y0 + y, 1, 2, ((y / 2) | 0) % 2 ? ROPE : ROPEL);  } }
  function machines(g, o, cx, fy) {                            // trapdoors, ropes and what hangs on them
    var i, q, x, n, k, u;
    for (i = 0; o.traps && i < 2; i++) {
      q = o.traps[i]; if (!(q.u > 0)) continue;
      x = half(q.x - cx); n = 17 * q.u;                         // a black hole in the boards, a light under the stage, and the two halves of the lid standing open
      quad(g, x - n * 0.95, fy - 5, x + n * 0.95, fy - 5, x + n * 1.1, fy + 7.5, x - n * 1.1, fy + 7.5, INK); quad(g, x - n * 0.95, fy - 5, x + n * 0.95, fy - 5, x + n * 0.96, fy - 3.5, x - n * 0.96, fy - 3.5, ROPE); quad(g, x - n * 0.96, fy - 3.5, x + n * 0.96, fy - 3.5, x + n * 0.97, fy - 2.5, x - n * 0.97, fy - 2.5, INK); box(g, x - n * 1.1, fy + 7.5, n * 2.2, 1, ROPEL);
      for (k = -1; k < 2; k += 2) { u = 6 * q.u; quad(g, x + k * 17, fy - 5, x + k * (17 + u), fy - 5 - u * 1.7, x + k * (19.5 + u), fy + 7.5 - u * 1.7, x + k * 19.5, fy + 7.5, k < 0 ? ROPE : HEX[Q.wood[2]]); quad(g, x + k * (17 + u), fy - 5 - u * 1.7, x + k * (18 + u), fy - 5.5 - u * 1.7, x + k * (20.5 + u), fy + 7.5 - u * 1.7, x + k * (19.5 + u), fy + 7.5 - u * 1.7, ROPEL); }
    }
    for (i = 0; o.ropes && i < 2; i++) { q = o.ropes[i]; if (q.a) rope(g, q.x - cx, fy - 190, q.a.x + (q.a.flip ? -5 : 5) - cx, fy + q.a.y - 46); }
    for (i = 0; o.bags && i < 2; i++) {
      q = o.bags[i]; if (!q.on) continue; x = q.x - cx;
      if (q.on === 1) rope(g, x - 0.5, fy + q.y - 210, x - 0.5, fy + q.y - 24); else { box(g, x - 0.5, fy + q.y - 32 + (q.y < -4 ? 0 : 6), 1, 8, ROPEL);  }
      put(g, S.bag, x, fy + q.y);
    }
  }

  // ---- the two sets ------------------------------------------------------------------------------------------------
  // A piece of the set at world x, hung or standing at parallax p; k leans it about its foot, flip hangs it the other way round.
  function piece(g, q, p, cx, fy, dx, k, flip, dy) {
    var x = half((flip ? 180 - (dx || 0) : dx || 0) - cx * p), y = Math.round(fy + (dy || 0)); if (!q || !q.cv) return;
    if (!k) { if (flip) mirror(g, q, x, y); else put(g, q, x, y); return; }
    g.save(); g.translate(x, y - 8); if (flip) g.scale(-1, 1); g.rotate(k); g.drawImage(q.cv, q.x, q.y + 8, q.w, q.h); g.restore();
  }
  function moon(g, cx, fy, o) {                                // on two ropes; when one is cut it swings, when both are it comes down
    var q = o.mn, x = S.MOONX - cx * 0.3, y = fy + S.MOONY, r = 0, i, n;
    if (q) { if (!q.on) return; x += q.x; y += q.y; r = q.r; n = q.cut | 0; } else n = 0;
    for (i = n; i < 2; i++) box(g, x - 9 + i * 17, 0, 1, Math.max(0, y - (r ? 8 : 13)), ROPE);
    if (!r) { put(g, S.moon, x, y); return; }
    g.save(); g.translate(half(x), half(y)); g.rotate(r); g.drawImage(S.moon.cv, -18, -18, 36, 36); g.restore();
  }
  function setOne(g, t, cx, fy, o, u) {                        // u 0..1: it all comes down. First the sky, then what stood in front of it
    var i, x, v = u * u, w = smooth(u * 1.5 - 0.5);
    g.save(); g.beginPath(); g.rect(0, 0, 180, fy - 11); g.clip();
    if (u < 1) { piece(g, S.cloth, 0.3, cx, fy, 0, 0, false, v * 176); if (u) box(g, 0, fy - 184 + v * 176, 180, 2, ROPEL); }
    piece(g, S.hills, 0.36, cx, fy, 0, 0, false, w * 60);
    if (!(o.mn && o.mn.near)) moon(g, cx, fy, o);
    for (i = 0; i < 3; i++) {                                  // three rows of waves on rails, each going the other way; the moon lies on their points
      x = Math.sin(t * [0.5, 0.65, 0.8][i] + i * 2) * [5, 7, 9][i]; piece(g, S.wave[i], [0.4, 0.46, 0.54][i], cx, fy, -52 + i * 8 + x, 0, false, [-44, -35, -25][i] + Math.round(Math.sin(t * 1.1 + i * 2)) + w * 40);
    }
    g.restore();
    floorOf(g, cx, fy);
  }
  function wings(g, t, cx, fy, o, u) {                         // over the lake and at its sides: leaves on a net, and the red curtain tied back
    piece(g, S.leaves, 0.4, cx, 0, 0, 0, false, lampY(o, fy) + 24 - u * 110);
    piece(g, S.leg, 0.84, cx, fy, -u * 40, 0, false); piece(g, S.leg, 0.84, cx, fy, -u * 40, 0, true);
  }
  function floorOf(g, cx, fy) {
    var q = S.floor, i, y; if (!q || !q.cv) return;
    for (i = 0; i < q.h; i++) { y = q.y + i; g.drawImage(q.cv, 0, i, q.w, 1, half(q.x - cx * (1 + y / S.DEEP)), fy + y, q.w, 1); }
  }
  function lipOf(g, cx, fy, d) { var i, x; if (d > 30) return; g.fillStyle = INK; g.fillRect(0, fy + 22 + d, 180, 200); x = -((cx * 1.186 + 520) % 52); for (i = 0; i < 5; i++) put(g, S.lip, x + i * 52, fy + d); }
  function setTwo(g, t, cx, fy, o) {
    piece(g, S.house, LF, cx, fy, 0, 0, false);
    boxes(g, t, cx, fy, lit(o), o); beam(g, 90 - cx * LF, fy - 64, 90 - cx * 0.5, fy - 8, 5, 40, HEX[Q.steel[2]], 0.2);
    crowd(g, t, cx, fy, lit(o), o);
    if (o.dusk) { g.globalAlpha = o.dusk; box(g, 0, 0, 180, fy - 11, INK); g.globalAlpha = 1; }
  }
  function dimmed(g, t, cx, fy, o) {                           // the opening: only where a lamp burns there is a world
    var i, x0 = [-20, 68, 112], x1 = [68, 112, 200], y = lampY(o, fy) + 8;
    g.globalAlpha = o.dark; for (i = 0; i < 3; i++) if (!on(o, i, t)) quad(g, x0[i] + (i ? (x0[i] < 90 ? 6 : -6) : 0), 0, x1[i] + (i < 2 ? (x1[i] < 90 ? 6 : -6) : 0), 0, x1[i], fy + 60, x0[i], fy + 60, INK);
    box(g, 0, 0, 180, y, INK); g.globalAlpha = 1;
  }
  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), i, q, c, a, need = turn > 0 || o.mn || o.fl && o.fl.on || o.bags && o.bags[0].on ? 2 : 1;
    if (S.ready < need) S.work(0, need); else S.work(3);
    if (!S.cloth || !S.cloth.cv) return;
    if (o.who) remember(t, o.who); follow(t, o);
    if (turn > 0) setTwo(g, t, cx, fy, o);
    if (turn < 1) setOne(g, t, cx, fy, o, turn); else { floorOf(g, cx, fy); foots(g, t, cx, fy, true); piece(g, S.back0, 0.72, cx, fy, -5, 0, false); piece(g, S.back1, 0.72, cx, fy, -5, 0, true); }
    if (turn < 1) { wings(g, t, cx, fy, o, turn); lipOf(g, cx, fy, turn * 40); }
    if (o.dark) dimmed(g, t, cx, fy, o);
    spots(g, cx, fy, o); lights(g, t, cx, fy, o);
    if (o.mn && o.mn.near) { q = o.mn; if (q.on && q.y > 40) oval(g, S.MOONX - cx * 0.3 + q.x, fy - 3, 15, 2, INK, 1); moon(g, cx, fy, o); }
    if (turn >= 1) for (i = 0; i < 2; i++) {                   // the footlights are behind them now: they fall toward us, and one of them is late
      if (i) { c = snap('you', o.you, Q.night[0]); q = o.you; if (!c || q.sink) continue; } else { q = late.at[(late.i + 2) % HN]; c = q.cv; if (!q.on || t - q.t > 0.5) continue; }
      g.save(); g.beginPath(); g.rect(0, fy + 1, 180, 60); g.clip(); cast(g, c, q.x - cx, fy + 2 - q.y * 0.4, 1, -0.5, 0.6); g.restore();
    }
    machines(g, o, cx, fy);
    a = num(o.spot && o.spot.u);
    if (a > 0) {                                               // everything else goes out: one white light
      shadeAll(g, 0.92 * a, o); beam(g, o.spot.x - cx, fy - 190, o.spot.x - cx, fy + 3, 7, 27, HEX[Q.steel[3]], 0.42 * a); oval(g, o.spot.x - cx, fy + 3, 27, 7, PALE, 0.9 * a);
    }
    lamps(g, t, cx, fy, o);
    if (!(o.fl && o.fl.front === 1)) flat(g, o, cx, fy, turn > 0.5, t);
  }

  // ---- in front of the fighters ------------------------------------------------------------------------------------
  function curtainSide(g, k, w, fy, t) {                       // half the house curtain, w units of it on the stage; what is not needed yet lies in folds
    var q = S.drop, s = 0.45 + 0.55 * w / 92, i, d; if (!(w > 0) || !q || !q.cv) return;
    for (i = 0; i < 24; i++) { d = Math.round(Math.sin(t * 5 + i * 0.23) * i * 0.11 * (w < 90 ? 1 : 0.15)); g.save(); if (k) g.translate(half(180 - w - d), 0); else { g.translate(half(w + d), 0); g.scale(-1, 1); } g.drawImage(q.cv, 0, i * 8, q.w, 8, 0, fy + 9 + q.y + i * 8, Math.round(q.w * s) + 12, 8); g.restore(); }
  }
  function slit(g, y, d, c) { g.fillStyle = c; g.beginPath(); g.moveTo(90, y - 74); g.quadraticCurveTo(90 + d * 0.35, y - 34, 90 + d, y - 12); g.quadraticCurveTo(90 + d * 1.14, y + 8, 90 + d, y + 26); g.quadraticCurveTo(90 + d * 0.3, y + 48, 90, y + 78); g.quadraticCurveTo(90 - d * 0.3, y + 48, 90 - d, y + 26); g.quadraticCurveTo(90 - d * 1.14, y + 8, 90 - d, y - 12); g.quadraticCurveTo(90 - d * 0.35, y - 34, 90, y - 74); g.closePath(); g.fill(); }
  function person(g, a, cx, fy, t) { if (!a || a.hidden) return; if (live(a) && R.Art.live7) R.Art.live7(g, a, half(a.x - cx), fy + a.y, t, 0, 0); }
  function pit(g, t, cx, fy, n, o, hide) {                     // in front of us: the prompter's box, and the glasses of the first row. The more lamps burn, the more are turned round, to you
    var i, x, y, d = Math.round(hide * 80), u;
    put(g, S.prompt, 90 - cx * 1.24, fy + 25 + d);
    for (i = 0; i < 4; i++) {
      u = smooth(n * 1.1 - 1 - i * 0.42); if (!u || num(o.ovation)) continue;
      x = [40, 141, 78, 8][i] - cx * 1.35; y = Math.round(fy + 44 - u * 19 + Math.sin(t * 0.9 + i * 1.9) + d); put(g, S.lorgn, x, y);
      if (h32(i, Math.floor(t * 1.3), 25) % 9) { box(g, x - 6, y - 2, 3, 3, glint(o, i, t)); box(g, x + 3, y - 2, 3, 3, glint(o, i, t)); }
    }
  }
  function hole(g, x, y, rx, ry, o) { g.beginPath(); g.rect(0, 0, 180, o.bottom); g.ellipse(half(x), y, rx, ry, 0, 0, Math.PI * 2); g.fill('evenodd'); }
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), n = lit(o), i, q, x, y, d, a, house = num(o.house), hide = house ? 0 : turn, c, k;
    if (!S.cloth || !S.cloth.cv) return;
    if (o.fl && o.fl.on && o.fl.front === 1) { flat(g, o, cx, fy, turn > 0.5, t); person(g, o.fl.of, cx, fy, t); }      // q.by is behind it, q.of never is
    if (o.gaze && o.who && !o.who.hidden && S.look) { a = o.who; put(g, S.look, a.x - cx + (a.flip ? -1 : 1) * (num(a.eyeX || 6) - 3), Math.round(fy + a.y - num(a.eyeY || 50))); }      // no turning of the head: the face is simply this way now
    if (o.sheet > 0 && S.sheet) {                              // a cloth, a light behind it, and two giants
      y = Math.round(fy + 6 - (1 - o.sheet) * 140); x = o.sheetX - cx;
      if (!o.rip) {
        put(g, S.sheet, x, y);
        if (o.sheet >= 1) { g.save(); g.beginPath(); g.rect(x - 73, y - 115, 146, 113); g.clip(); for (i = 0; i < 2; i++) { a = i ? o.you : o.who; c = snap(i ? 'you' : 'who', a, i ? Q.night[0] : Q.cloth[2]); if (c) cast(g, c, x + (a.x - o.sheetX) * 1.7, fy + 3 + a.y * 1.5, 1.6, 1.6, 1); } g.restore(); }
      } else if (o.rip < 1) {                                  // cut corner to corner twice: four rags
        q = o.rip; d = q * q * 90;
        for (i = 0; i < 4; i++) { g.save(); g.translate(half(x + (i === 2 ? -q * 110 : i === 3 ? q * 110 : 0)), half(y + (i === 0 ? -q * 120 : i === 1 ? d + 4 : d / 2))); g.rotate(i === 2 ? -q * 0.3 : i === 3 ? q * 0.3 : 0); g.beginPath(); g.moveTo(0, -59); if (i === 0) { g.lineTo(-75, -118); g.lineTo(75, -118); } else if (i === 1) { g.lineTo(-75, 0); g.lineTo(75, 0); } else { k = i === 2 ? -75 : 75; g.lineTo(k, -118); g.lineTo(k, 0); } g.closePath(); g.clip(); put(g, S.sheet, 0, 0); g.restore(); }
      }
    }
    if (o.fall > 0 && S.drop) {                                // the curtain, dropped. Its hem is iron
      y = Math.round(fy + 4 - (1 - o.fall) * 200); mirror(g, S.drop, 90, y); put(g, S.drop, 90, y);
      if (o.fall >= 1 && o.you) {                              // one light left, and it is on you
        x = o.you.x - cx; g.fillStyle = INK; g.globalAlpha = 0.6; hole(g, x, fy - 22, 46, 74, o); g.globalAlpha = 0.75; hole(g, x, fy - 22, 54, 84, o); g.globalAlpha = 1;
        oval(g, x, fy + 1, 13, 2, INK, 1); person(g, o.you, cx, fy, t);
      }
    }
    if (o.close > 0) {
      d = o.close * 91; curtainSide(g, 0, d, fy, t); curtainSide(g, 1, d, fy, t);
      if (o.peek > 0 && S.face) {                              // it looks for you: not the one on the floor, the one who is holding this
        d = o.peek * 17; y = fy - 70 + Math.round((1 - o.peek) * 5); slit(g, y, d + 3, HEX[Q.cloth[1]]); slit(g, y, d + 1, HEX[Q.cloth[4]]); slit(g, y, d, INK);
        g.save(); g.clip(); put(g, S.face, 90, y); if (o.peek >= 1) for (i = 0; i < 2; i++) box(g, 90 + (i ? 6 : -8) + Math.round(num(o.pe)), y - 3, 2, 2, HEX[Q.steel[5]]); g.restore();
        put(g, S.finger, 90 + d - 2, y + 20); mirror(g, S.finger, 90 - d + 2, y + 20);
      }
    }
    if (hide < 0.45) {
      if (house) { g.fillStyle = INK; g.fillRect(0, fy + 13, 180, o.bottom); lipOf(g, cx, fy, 0); }
      foots(g, t, cx, fy, false); pit(g, t, cx, fy, n, o, hide);
      if (o.dark && !(o.close > 0)) { g.globalAlpha = o.dark * 0.8; box(g, 0, fy + 7, 180, 80, INK); g.globalAlpha = 1; }
      if (o.ovation > 0 && S.riser) for (i = 0; i < 7; i++) {
        x = i * 30 + ((i & 1) * 3); if (o.you && Math.abs(x - o.you.x + cx) < 27) continue;
        d = smooth(o.ovation * 1.6 - rnd(i, 3, 24) * 0.6); put(g, S.riser[(i & 1) * 2 + ((t * 9 + i * 0.37 | 0) & 1)], x, Math.round(fy + 36 - d * (i & 1 ? 50 : 60)));
      }
    } else if (turn > 0.6 && S.pins) { d = Math.round((1 - turn) * 90); for (i = 0; i < 6; i++) { x = i * 60 - ((cx * 1.4 + 600) % 60) - 60; if (x > -60 && x < 180) put(g, S.pins, x, fy + 30 + d); } }
  }

  // ---- light: the place is shown as it is painted, only the bodies are lit --------------------------------------------
  function light(q, t, cx, fy, o) {
    var i, k, dk = num(o.spot && o.spot.u), L = R.Lens7.light, d = Math.max(0.8 * dk, num(o.dark) * (0.9 - 0.14 * lit(o)), num(o.dusk) * 0.3), two = num(o.turn) > 0.5;
    q.amb = [1, 1, 1]; q.gain = [1.13, 1.13, 1.13]; q.con = 1; q.sat = 1; q.pal = S.PAL; q.body = [0.96, 0.96, 1.02]; q.sky = [0.34, 0.36, 0.44]; k = 1 - d;
    for (i = 0; i < 3; i++) { q.body[i] *= k; q.sky[i] *= k; }
    for (i = 0; i < 3; i++) if (on(o, i, t)) L(LX[i] - cx * LF, fy - 56, 58, dk ? 0.1 : o.dark ? 1.3 : 0.4, HUE[i], true, 0);      // each lamp colours the edge of what stands in its beam
    if (dk) L(o.spot.x - cx, fy - 60, 74, 1.3 * dk, [0.95, 0.94, 0.88], true, 0);
    else if (!o.dark) L(90, two ? fy - 10 : fy + 20, 110, 0.3, [1, 0.74, 0.4], false, 0);           // the footlights, from below
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.stage = { bg: bg, fg: fg, prime: function () { S.work(0, 1); }, warm: function (ms) { return S.work(ms); }, burn: burn, LX: LX, LF: LF, LY: LY };
  R.Art.LIGHT6.stage = light;
})(globalThis.RIVAL = globalThis.RIVAL || {});
