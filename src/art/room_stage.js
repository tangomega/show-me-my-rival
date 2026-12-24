// SHOW ME MY RIVAL - the picture of room stage (ROOMS.md section 3, LOOK6.md). Its scenery is painted in room6_stage.js.
//
//   act one  a theatre seen from the seats: a wood at night on canvas, a painted moon over a painted lake, trees sawn out of
//            boards, red curtains, tin footlights, the pit in front of us. The cloth is torn, and one sees that it is a cloth.
//   act two  the set turns on its axles: raw wood and canvas at the sides, and behind the fighters the house, full, in
//            evening dress. It looks back: every lamp that burns raises more opera glasses, and the lamp is in the lenses.
//
// Three lamps hang over both acts, one for each move: red, steel blue, violet. Lit, a lamp throws a beam of its colour down
// to its mark on the boards. Rows are measured from the feet line: fy = 0 is o.floorY, negative is up.
// What the phrases move (src/scenes/_moves_stage.js): o.fl a flat, o.bags, o.traps, o.ropes, o.sheet and o.rip the shadow
// screen, o.spot one white light, o.fall the curtain as a blade, o.close the curtain as a curtain, o.ovation, o.hot, o.gone, o.wait.
(function (R) {
  'use strict';
  var S = R.Art.stage6, L6 = R.Art.light6, MOVES = ['S', 'G', 'F'], TAU = Math.PI * 2, UP = 184;
  var LX = [46, 90, 134], LF = 0.12, LY = -103, LIMEX = 90, LIMEY = -67.5;                          // the three lamps; the limelight in the house
  var HUE = [[1, 0.3, 0.2], [0.36, 0.66, 1], [0.72, 0.36, 1]], LENS = ['#ff6a4a', '#8cc4f4', '#c884f4'], MARK = ['#a3322c', '#46718f', '#7a4398'];

  function h32(x, y, s) { return R.Art.paint7.h32(x, y, s); }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function half(v) { return Math.round(v * 2) / 2; }
  function smooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function box(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(half(x), half(y), w, h); }
  var INK = '#070912', PALE = '#c2b8b4', ROPE = '#6f523d', ROPEL = '#9b7a5a';
  function put(g, q, x, y) { if (q && q.cv) g.drawImage(q.cv, half(x + q.x), half(y + q.y), q.w, q.h); }
  function mirror(g, q, x, y) { if (!q || !q.cv) return; g.save(); g.translate(half(x), 0); g.scale(-1, 1); g.drawImage(q.cv, q.x, half(y + q.y), q.w, q.h); g.restore(); }
  function far(g, q, p, cx, fy) { put(g, q, -cx * p, fy); }
  // light added to the picture: a soft canvas of room6_stage.js, stretched
  function shine(g, q, x, y, w, h, a) {
    if (!q || !(a > 0.01)) return;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(q.cv, x, y, w, h); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // a beam from (x0, y0) down to (x1, y1), as wide as k of the baked one
  function beam(g, q, x0, y0, x1, y1, k, a) { if (!q) return; g.save(); g.translate(x0, y0); g.transform(1, 0, (x1 - x0) / (y1 - y0), 1, 0, 0); shine(g, q, q.x * k, 0, q.w * k, y1 - y0, a); g.restore(); }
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
    c = R.Art.snap7(a, q.cv, R.Pal.R7.night[0]); if (c) { q.cv = c; q.x = a.x; q.y = a.y; q.on = true; }
  }
  function cast(g, c, x, y, sx, sy, a) { if (!c) return; g.save(); g.globalAlpha = a; g.translate(half(x), half(y)); g.scale(sx, sy); R.Art.put7(g, c, 0, 0); g.restore(); }

  // ---- the rule ----------------------------------------------------------------------------------------------------
  // How brightly lamp i burns: the rules' own value, held back until the blow lands (o.wait), put out as it lands (o.gone).
  function burn(o, i) {
    var m = MOVES[i], v = o.lamp ? num(o.lamp[m]) : 0;
    if (o.wait === m || (o.gone && o.gone[m])) v = 0;
    return Math.max(v, o.hot ? num(o.hot[m]) : 0, o.held ? num(o.held[m]) : 0);
  }
  function on(o, i, t) { var v = burn(o, i); return v > 0.6 || (v > 0.15 && Math.floor(t * 24) & 1); }
  function lit(o) { return clamp(burn(o, 0) + burn(o, 1) + burn(o, 2), 0, 3); }
  function mark(g, x, y, c, a) {                               // chalk on the boards: here a light is missing
    var i, u; g.fillStyle = c; g.globalAlpha = a;
    for (i = 0; i < 72; i++) { if (i % 6 > 3) continue; u = i / 72 * TAU; g.fillRect(half(x + Math.cos(u) * 27 - 0.7), half(y + Math.sin(u) * 8), 1 + Math.abs(Math.sin(u)) * 1.5, 1); }
    g.globalAlpha = 1;
  }
  function lights(g, t, cx, fy, o) {                           // the beams and pools, behind everybody
    var i, x, n = lit(o), w;
    for (i = 0; i < 3; i++) {
      x = LX[i] - cx * LF;
      if (on(o, i, t)) { w = 1 + 0.03 * Math.sin(t * 13 + i * 3); shine(g, S.beam[i], x - 34, fy + LY + 4, 68, 5 - LY, (o.turn > 0.5 || i === 1 ? 0.5 : 0.7) * w); shine(g, S.pool[i], x - 36, fy - 8, 72, 26, 0.62 * w); motes(g, t, x, fy, i); }
      else mark(g, x, fy + 4, MARK[i], n < 1.9 ? 0.55 : Math.floor(t * 3) & 1 ? 1 : 0.25);         // with two lit, the last mark blinks
    }
  }
  function motes(g, t, x, fy, i) {
    var k, u, w; g.fillStyle = LENS[i];
    for (k = 0; k < 7; k++) { u = (t * (0.05 + 0.03 * rnd(k, i, 5)) + rnd(k, i, 6)) % 1; w = 8 + u * 20; g.globalAlpha = 0.7 * Math.sin(u * Math.PI); g.fillRect(half(x + Math.sin(t * 0.5 + k * 2.1) * w * 0.7), half(fy - 86 + u * 84), k & 1 ? 0.5 : 1, 0.5 + (k & 1) * 0.5); }
    g.globalAlpha = 1;
  }
  function lamps(g, t, cx, fy, o) {
    var i, x, y, ly = Math.max(LY, num(o.top) - fy + 24);      // low arenas: the bar hangs lower
    box(g, 0, fy + ly - 18, 180, 3, '#141a26'); box(g, 0, fy + ly - 18, 180, 0.5, '#51667c'); box(g, 0, fy + ly - 15, 180, 0.5, INK);
    for (i = 0; i < 6; i++) { x = -16 + i * 44 - cx * LF; box(g, x, 0, 0.5, fy + ly - 18, '#2c3a4e'); box(g, x - 1.5, fy + ly - 19, 3.5, 5, '#2c3a4e'); box(g, x - 1.5, fy + ly - 19, 3.5, 0.5, '#8499ab'); }
    for (i = 0; i < 3; i++) {
      x = LX[i] - cx * LF; y = fy + ly;
      g.save(); g.translate(x, y - 16.5); g.rotate(Math.sin(t * 0.9 + i * 2) * 0.012 + num(o.sway) * Math.sin(t * 11 + i) * 0.16); g.translate(-Math.round(x * 2) % 2 / 2, 16.5); put(g, S.lamp[i * 2 + (on(o, i, t) ? 1 : 0)], 0, 0); g.restore();
    }
  }

  // ---- follow spots: two old hands up in the gallery, always a little late --------------------------------------------
  var FS = { t: 0, x: [60, 120], a: [0, 0] };
  function follow(t, o) {
    var i, a, d = clamp(t - FS.t, 0, 0.1), k = t < FS.t || t - FS.t > 0.6 ? 1 : 1 - Math.exp(-d * 9);
    FS.t = t; for (i = 0; i < 2; i++) { a = i ? o.who : o.you; if (!a) { FS.a[i] = 0; continue; } FS.x[i] += (a.x - FS.x[i]) * k; FS.a[i] += ((a.hidden ? 0 : 1) - FS.a[i]) * Math.min(1, k * 2); }
  }
  function spots(g, cx, fy, turn) {
    var i, x, u = turn < 0.5 ? 1 - turn * 2 : 0, w = turn > 0.6 ? (turn - 0.6) * 2.5 : 0, lx = LIMEX - cx * LF;
    for (i = 0; i < 2; i++) {
      x = FS.x[i] - cx;
      if (u > 0) { beam(g, S.beam[3], x + (i ? 58 : -58), fy - 170, x, fy + 3, 0.62, 0.34 * u * FS.a[i]); shine(g, S.pool[3], x - 24, fy - 5, 48, 17, 0.24 * u * FS.a[i]); }
      if (w > 0) { beam(g, S.beam[3], lx, fy + LIMEY, x, fy + 2, 0.55, 0.28 * w * FS.a[i]); shine(g, S.pool[3], x - 24, fy - 6, 48, 17, 0.24 * w * FS.a[i]); }
    }
  }

  // ---- act two: who is watching ------------------------------------------------------------------------------------
  var GUESTS = [], RY = [-41, -29, -13], RF = [0.2, 0.28, 0.38], RS = [2.4, 3.6, 5.4], BACKS = [[24, 0.22], [62, 0.7], [121, 0.45], [156, 0.05]];
  (function () { var r, i, n; for (r = 0; r < 3; r++) for (i = 0, n = [21, 15, 11][r]; i < n; i++) GUESTS.push({ r: r, x: 90 + (i - (n - 1) / 2) * [10.6, 15.4, 23][r] + (rnd(i, r, 21) - 0.5) * 4, d: rnd(i, r, 22), k: h32(i, r, 23) % 3 }); })();
  function glint(o, i, t) {                                    // the colour in a pair of glasses: one of the lamps that burn, or the footlights
    var n = 0, k, j; for (k = 0; k < 3; k++) if (on(o, k, t)) n++;
    if (!n) return '#a07a3e'; j = i % n; for (k = 0; k < 3; k++) if (on(o, k, t) && j-- === 0) return LENS[k]; return PALE;
  }
  function crowd(g, t, cx, fy, n, o, x0, x1) {
    var i, q, s, x, y, u, up, c, k = n / 3, look = clamp((num(o.you && o.you.x) - 90) / 60, -1, 1), r = -1;
    for (i = 0; i < GUESTS.length; i++) {
      q = GUESTS[i]; s = RS[q.r]; x = q.x - cx * RF[q.r];
      if (q.r !== r) { r = q.r; box(g, 0, fy + RY[r] + s * 2.2, 180, 40, r ? '#070912' : '#0d0c12'); box(g, 0, fy + RY[r] + s * 2.2, 180, 0.5, r === 2 ? '#2f4068' : '#1c2745'); }      // the backs of the row in front
      if (x < x0 - s * 3 || x > x1 + s * 3) continue;
      u = clamp(k * 1.7 - q.d * 0.7, 0, 1); up = q.d < 0.16 + k * 0.86;                               // more lamps: they lean in, and more of them look
      y = fy + RY[q.r] - u * (1 + q.r) + (Math.sin(t * 0.8 + q.d * 9) > 0.7 ? 0.5 : 0) - num(o.stand) * (5 + q.r * 4) * (0.5 + q.d * 0.5);
      put(g, S.guest[q.r * 6 + q.k * 2 + (up ? 1 : 0)], x, y);
      if (up && h32(i, Math.floor(t * 1.3 + q.d * 5), 25) % 11) {
        c = glint(o, i, t); u = look * s * 0.1; g.fillStyle = c;
        if (q.r === 0) { g.fillRect(half(x - s * 0.46 + u), half(y - 0.3), 0.5, 0.5); g.fillRect(half(x + s * 0.46 + u - 0.5), half(y - 0.3), 0.5, 0.5); }
        else { r = q.r; g.fillRect(half(x - s * 0.46 + u - r * 0.5), half(y - r * 0.5), r, r); g.fillRect(half(x + s * 0.46 + u - r * 0.5), half(y - r * 0.5), r, r); if (r === 2) { g.fillStyle = '#fffaf0'; g.fillRect(half(x - s * 0.46 + u - 1), half(y - 1), 0.5, 0.5); g.fillRect(half(x + s * 0.46 + u - 1), half(y - 1), 0.5, 0.5); } }
      }
    }
  }
  function boxes(g, t, cx, fy, n, o) {
    var i, q, x, y, k = n / 3;
    for (i = 0; i < S.BOXES.length; i++) { q = S.BOXES[i]; x = q[0] - cx * LF; if (x < -6 || x > 186) continue; y = fy + q[1] - num(o.stand) * 3; put(g, S.guest[q[2] * 2 + (q[3] < 0.2 + k * 0.8 ? 1 : 0)], x, y); if (q[3] < 0.2 + k * 0.8 && h32(i, Math.floor(t + q[3] * 5), 26) % 9) { g.fillStyle = glint(o, i, t); g.fillRect(half(x - 1.4), half(y - 0.3), 0.5, 0.5); g.fillRect(half(x + 0.9), half(y - 0.3), 0.5, 0.5); } }
    for (i = 0; i < S.SCONCE.length; i++) { q = S.SCONCE[i]; x = q[0] - cx * LF; if (x < -3 || x > 183) continue; y = fy + q[1]; box(g, x - 1, y + 1, 2, 0.5, '#6b4a26'); box(g, x - 0.5, y - (h32(i, Math.floor(t * 8), 27) % 3 ? 1 : 0.5), 1, 2, '#ffc765'); box(g, x - 0.5, y, 0.5, 0.5, '#fff2c0'); }
  }
  function foots(g, t, cx, fy, back) {                         // footlights: tins in front of us, or shells with their fire behind them
    var i, x, f, p = back ? 0.814 : 1.186;
    for (i = -3; i < 11; i++) {
      x = 90 + (i - 3.5) * 26 * (back ? 0.9 : 1) - cx * p; if (x < -10 || x > 190) continue; f = L6.flick(t, i * 1.7);
      if (back) { shine(g, S.pool[3], x - 11, fy - 25, 22, 20, 0.5 * f); put(g, S.shell, x, fy - 12); }
      else { shine(g, S.pool[3], x - 17, fy + 3, 34, 17, 0.42 * f); put(g, S.tin, x, fy + 15); box(g, x - 3 + (h32(i, Math.floor(t * 10), 31) % 3) * 0.5, fy + 8.5 - (f > 0.92 ? 0.5 : 0), 5, 0.5, '#ffc765'); }
    }
  }

  // ---- scenery that falls ------------------------------------------------------------------------------------------
  var CUT = 0.42;
  function halfClip(g, x, y, low) {                             // one side of the cut through a flat whose middle is at x, y
    g.beginPath(); g.moveTo(x - 32, y + 32 * CUT); g.lineTo(x + 32, y - 32 * CUT); if (low) { g.lineTo(x + 32, y + 60); g.lineTo(x - 32, y + 60); } else { g.lineTo(x + 32, y - 60); g.lineTo(x - 32, y - 60); } g.closePath(); g.clip();
  }
  function flat(g, o, cx, fy, back) {                          // q: k which, x, y above the boards, cut 0..1, tip 0..1 falling toward d
    var q = o.fl, b, x, y, h, i, c, a;
    if (!q || !q.on || !S.flat) return;
    b = S.flat[q.k * 2 + (back ? 1 : 0)]; x = q.x - cx; y = fy + q.y; if (!b || !b.cv) return;
    if (!q.cut && !q.tip) for (i = 0; i < 2; i++) { box(g, x - 13 + i * 26, y - 240, 0.5, 240 - (q.k === 1 ? 56 : q.k ? 62 : 50), ROPEL); box(g, x - 12.5 + i * 26, y - 240, 0.5, 240 - (q.k === 1 ? 56 : q.k ? 62 : 50), INK); }
    if (q.tip) { h = Math.max(5, 72 * Math.cos(q.tip * 1.571)); i = Math.round(q.tip * 26 * q.d); g.drawImage(b.cv, half(x - 26 + i), half(fy + 3 - h), 52, h); return; }
    if (q.front && !back) dark(b, o.who, x, y, cx, fy); else if (q.front) dark(b, o.who, x, y, cx, fy);
    c = q.front && VEIL.cv ? VEIL : b;
    if (!q.cut) { put(g, c, x, y); return; }
    for (i = 1; i >= 0; i--) {
      a = i ? 0 : q.cut; if (!i && a >= 1) continue;
      g.save(); g.translate(half(x - a * 26), half(y + a * 11 + a * a * 46)); g.rotate(-a * 0.5); halfClip(g, 0, -34, i); put(g, c, 0, 0);
      g.restore();
    }
  }
  // Whoever stands behind a flat is seen on it: canvas is thin, and there is a lamp at the back.
  var VEIL = { cv: null, x: -26, y: -70, w: 52, h: 72 };
  function dark(b, a, x, y, cx, fy) {
    var g, c = snap('veil', a, R.Pal.R7.night[1]);
    if (!VEIL.cv) { VEIL.cv = document.createElement('canvas'); VEIL.cv.width = 104; VEIL.cv.height = 144; }
    g = VEIL.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 104, 144); g.drawImage(b.cv, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.setTransform(2, 0, 0, 2, 0, 0);
    if (c) { g.globalAlpha = 0.74; g.translate(half(a.x - cx - x + 26), half(fy + a.y - y + 70)); R.Art.put7(g, c, 0, 0); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function rope(g, x0, y0, x1, y1) { var y, n = Math.max(1, y1 - y0), x; for (y = 0; y < n; y += 1.5) { x = x0 + (x1 - x0) * y / n; box(g, x, y0 + y, 1, 1.5, ((y / 1.5) | 0) % 2 ? ROPE : ROPEL); box(g, x + 1, y0 + y, 0.5, 1.5, INK); } }
  function quad(g, a, b, c, d, e, f, h, i, col) { g.fillStyle = col; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.lineTo(h, i); g.closePath(); g.fill(); }
  function machines(g, o, cx, fy) {                            // trapdoors, ropes and what hangs on them
    var i, q, x, n, k, u;
    for (i = 0; o.traps && i < 2; i++) {
      q = o.traps[i]; if (!(q.u > 0)) continue;
      x = half(q.x - cx); n = 17 * q.u;                         // a black hole in the boards, a light under the stage, and the two halves of the lid standing open
      quad(g, x - n * 0.95, fy - 5, x + n * 0.95, fy - 5, x + n * 1.1, fy + 7.5, x - n * 1.1, fy + 7.5, INK); quad(g, x - n * 0.95, fy - 5, x + n * 0.95, fy - 5, x + n * 0.96, fy - 3.5, x - n * 0.96, fy - 3.5, '#5c3513'); quad(g, x - n * 0.96, fy - 3.5, x + n * 0.96, fy - 3.5, x + n * 0.97, fy - 2.5, x - n * 0.97, fy - 2.5, '#2a170b'); box(g, x - n * 1.1, fy + 7.5, n * 2.2, 1, '#9b7a5a');
      for (k = -1; k < 2; k += 2) { u = 6 * q.u; quad(g, x + k * 17, fy - 5, x + k * (17 + u), fy - 5 - u * 1.7, x + k * (19.5 + u), fy + 7.5 - u * 1.7, x + k * 19.5, fy + 7.5, k < 0 ? '#6f523d' : '#493429'); quad(g, x + k * (17 + u), fy - 5 - u * 1.7, x + k * (18 + u), fy - 5.5 - u * 1.7, x + k * (20.5 + u), fy + 7.5 - u * 1.7, x + k * (19.5 + u), fy + 7.5 - u * 1.7, '#9b7a5a'); }
    }
    for (i = 0; o.ropes && i < 2; i++) { q = o.ropes[i]; if (q.a) rope(g, q.x - cx, fy - 190, q.a.x + (q.a.flip ? -5 : 5) - cx, fy + q.a.y - 46); }
    for (i = 0; o.bags && i < 2; i++) {
      q = o.bags[i]; if (!q.on) continue; x = q.x - cx;
      if (q.on === 1) rope(g, x - 0.5, fy + q.y - 210, x - 0.5, fy + q.y - 24); else { box(g, x - 0.5, fy + q.y - 32 + (q.y < -4 ? 0 : 6), 1, 8, ROPEL); box(g, x + 0.5, fy + q.y - 33 + (q.y < -4 ? 0 : 7), 0.5, 5, ROPE); }
      put(g, S.bag, x, fy + q.y);
    }
  }

  // ---- the two sets ------------------------------------------------------------------------------------------------
  function sway(g, q, p, cx, fy, k, flip, dx) { var x = (flip ? 180 - (dx || 0) : dx || 0) - cx * p; if (!k) { if (flip) mirror(g, q, x, fy); else put(g, q, x, fy); return; }      // a flat shivers when something heavy lands
    g.save(); g.translate(half(x), fy); g.transform(flip ? -1 : 1, 0, k, 1, 0, 0); g.drawImage(q.cv, q.x, q.y, q.w, q.h); g.restore(); }
  function setOne(g, t, cx, fy, o) {
    var q, k = num(o.sway) * Math.sin(t * 17) * 0.012, i, a;
    far(g, S.cloth, 0.3, cx + Math.sin(t * 0.5) * 0.8, fy);
    if (S.cloth && S.cloth.cv) {                               // the moon's road moves a little: somebody behind it is turning a handle
      for (i = 0; i < 9; i++) { a = (t * 0.35 + rnd(i, 1, 41)) % 1; g.globalAlpha = 0.5 * Math.sin(a * Math.PI); box(g, S.MOONX - cx * 0.3 + (rnd(i, Math.floor(t * 0.35 + rnd(i, 1, 41)), 42) - 0.5) * (12 + i * 2.4), fy - 41 + i * 2, 2 + i * 0.5, 0.5, '#c2b8b4'); } g.globalAlpha = 1;
    }
    q = late.at[(late.i + 1) % HN];                            // its shadow, on the sky, which it is late for
    if (o.who && q.on && t - q.t < 0.7) cast(g, q.cv, 90 + (q.x - cx - 90) * 1.14, fy - 11 + q.y, 1.22, 1.22, 0.3);
    far(g, S.reeds, 0.46, cx, fy);
    far(g, S.leaves, 0.4, cx, fy);
    sway(g, S.tree0, 0.62, cx, fy, k, false, 15); sway(g, S.tree1, 0.62, cx, fy, -k, true, 15);
    floorOf(g, cx, fy);
    sway(g, S.leg, 0.84, cx, fy, Math.sin(t * 0.7) * 0.004 + k, false); sway(g, S.leg, 0.84, cx, fy, Math.sin(t * 0.6 + 2) * 0.004 - k, true);
  }
  function floorOf(g, cx, fy) {
    var q = S.floor, i, y; if (!q || !q.cv) return;
    for (i = 0; i < q.cv.height; i += 2) { y = q.y + i / 2; g.drawImage(q.cv, 0, i, q.cv.width, 2, half(q.x - cx * (1 + y / S.DEEP)), fy + y, q.w, 1); }
  }
  function lipOf(g, cx, fy, o, d) { var i, x; if (d > 30) return; g.fillStyle = INK; g.fillRect(0, fy + 22 + d, 180, o.bottom); x = -((cx * 1.186 + 520) % 52); if (S.lip && S.lip.cv) for (i = 0; i < 5; i++) put(g, S.lip, x + i * 52, fy + d); }
  function setTwo(g, t, cx, fy, o, x0, x1) {
    far(g, S.house, LF, cx, fy);
    boxes(g, t, cx, fy, lit(o), o);
    crowd(g, t, cx, fy, lit(o), o, x0, x1);
  }
  function setTwoNear(g, t, cx, fy, o) {
    var k = num(o.sway) * Math.sin(t * 17) * 0.012;
    sway(g, S.back0, 0.72, cx, fy, k, false); sway(g, S.back1, 0.72, cx, fy, -k, true);
  }
  var COLS = 6;
  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), i, q, c, x, a, k, u, big;
    if (S.ready < (turn > 0 || o.fl && o.fl.on || o.bags && o.bags[0].on ? 2 : 1)) S.work(0, turn > 0 || o.fl && o.fl.on || o.bags && o.bags[0].on ? 2 : 1); else S.work(3);
    if (!S.cloth || !S.cloth.cv) return;
    if (o.who) remember(t, o.who); follow(t, o);
    if (turn <= 0) setOne(g, t, cx, fy, o);
    else if (turn >= 1) { setTwo(g, t, cx, fy, o, 0, 180); floorOf(g, cx, fy); foots(g, t, cx, fy, true); setTwoNear(g, t, cx, fy, o); }
    else {                                                     // the set stands on axles: panel after panel comes round, and there is a lamp behind it
      g.fillStyle = INK; g.fillRect(0, 0, 180, o.bottom); shine(g, S.pool[3], -30, fy - 130, 240, 150, 0.26 * Math.sin(turn * Math.PI));
      for (i = 0; i < COLS; i++) {
        q = clamp(turn * 1.75 - i * 0.15, 0, 1); q = q * q * (3 - 2 * q); c = Math.abs(Math.cos(q * Math.PI)); x = i * 30; big = 1 + 0.05 * (1 - c);
        if (c > 0.03) {
          g.save(); g.beginPath(); g.rect(x + 15 - 15 * c, 0, 30 * c, o.bottom); g.clip();
          g.translate(x + 15, fy); g.scale(c, big); g.translate(-x - 15, -fy);
          if (q > 0.5) { setTwo(g, t, cx, fy, o, x, x + 30); setTwoNear(g, t, cx, fy, o); } else setOne(g, t, cx, fy, o);
          g.restore();
        }
        if (c < 0.98) {                                        // the edge of the board, and the shade on a face that turns away
          k = 15 * c; g.globalAlpha = 0.6 * (1 - c); g.fillStyle = INK; g.fillRect(x + 15 - k, 0, k * 2, fy - 12); g.globalAlpha = 1; u = 1 + 3 * (1 - c);
          box(g, x + 15 - k - u / 2, 0, u, fy - 11, '#9b7a5a'); box(g, x + 15 - k + u / 2 - 0.5, 0, 0.5, fy - 11, '#c7a985'); box(g, x + 14 + k - u / 2, 0, u, fy - 11, '#493429');
        }
      }
      floorOf(g, cx, fy); if (turn > 0.5) { g.globalAlpha = 1; foots(g, t, cx, fy, true); }
    }
    if (turn < 1) lipOf(g, cx, fy, o, turn * 40);
    lights(g, t, cx, fy, o); spots(g, cx, fy, turn);
    if (turn >= 1) for (i = 0; i < 2; i++) {                   // the footlights are behind them now: they fall toward us, and one of them is late
      if (i) { c = snap('you', o.you, R.Pal.R7.night[0]); q = o.you; if (!c || q.sink) continue; } else { q = late.at[(late.i + 2) % HN]; c = q.cv; if (!q.on || t - q.t > 0.5) continue; }
      g.save(); g.beginPath(); g.rect(0, fy + 1, 180, 60); g.clip(); cast(g, c, q.x - cx, fy + 2 - q.y * 0.4, 1.06, -0.62, 0.5); g.restore();
    }
    machines(g, o, cx, fy);
    a = num(o.spot && o.spot.u);
    if (a > 0) {                                               // everything else goes out: one white light
      shadeAll(g, 0.9 * a, o); shine(g, S.beam[3], o.spot.x - cx - 30, fy - 176, 60, 180, 1.0 * a); shine(g, S.beam[3], o.spot.x - cx - 22, fy - 176, 44, 180, 0.5 * a); shine(g, S.pool[3], o.spot.x - cx - 32, fy - 7, 64, 22, a);
    }
    lamps(g, t, cx, fy, o);
    if (!(o.fl && o.fl.front)) flat(g, o, cx, fy, turn > 0.5);
  }

  // ---- in front of the fighters ------------------------------------------------------------------------------------
  function curtainSide(g, k, w, fy, t) {                       // half the house curtain, w units of it on the stage; what is not needed yet lies in folds
    var q = S.drop, s = 0.45 + 0.55 * w / 92, i, y, d; if (!(w > 0) || !q || !q.cv) return;
    for (i = 0; i < 24; i++) { y = i / 24; d = Math.sin(t * 5 + i * 0.23) * i * 0.11 * (w < 90 ? 1 : 0.15); g.save(); if (k) { g.translate(180 - w - d, 0); } else { g.translate(w + d, 0); g.scale(-1, 1); } g.drawImage(q.cv, 0, Math.floor(q.cv.height * y), q.cv.width, Math.ceil(q.cv.height / 24), 0, fy + 9 + q.y + q.h * y, q.w * s + 12, q.h / 24 + 0.5); g.restore(); }
  }
  function slit(g, y, d, c) { g.fillStyle = c; g.beginPath(); g.moveTo(90, y - 74); g.quadraticCurveTo(90 + d * 0.35, y - 34, 90 + d, y - 12); g.quadraticCurveTo(90 + d * 1.14, y + 8, 90 + d, y + 26); g.quadraticCurveTo(90 + d * 0.3, y + 48, 90, y + 78); g.quadraticCurveTo(90 - d * 0.3, y + 48, 90 - d, y + 26); g.quadraticCurveTo(90 - d * 1.14, y + 8, 90 - d, y - 12); g.quadraticCurveTo(90 - d * 0.35, y - 34, 90, y - 74); g.closePath(); g.fill(); }
  function person(g, a, cx, fy, t) { if (!a || a.hidden) return; if (live(a) && R.Art.live7) R.Art.live7(g, a, half(a.x - cx), fy + a.y, t, 0, 0); }
  function pit(g, t, cx, fy, n, o, hide) {                     // the row in front of us: the pit. The more lamps burn, the more glasses are turned round, to you
    var i, x, y, d = hide * 80, u, w;
    x = 90 - cx * 1.24; put(g, S.prompt, x, fy + 25 + d); shine(g, S.pool[3], x - 22, fy + 8 + d, 44, 10, 0.3);
    for (i = 0; i < 6; i++) { x = [-22, 26, 52, 128, 154, 203][i] - (cx) * 1.3; if (x < -14 || x > 194) continue; put(g, i === 1 || i === 5 ? S.bass : S.desk, x, fy + 31 + d + (i & 1) * 2 + (i === 1 ? Math.sin(t * 1.1) * 0.5 : 0)); }
    for (i = 0; i < 4; i++) {
      u = smooth(n * 1.1 - 1 - i * 0.42); if (!u || num(o.ovation)) continue;
      x = [40, 141, 78, 8][i] - cx * 1.35; y = fy + 44 - u * 19 + Math.sin(t * 0.9 + i * 1.9) + d; put(g, S.lorgn, x, y); w = i;
      if (h32(i, Math.floor(t * 1.3), 25) % 9) { g.fillStyle = glint(o, w, t); g.fillRect(half(x - 5.6), half(y - 1.6), 2, 1.5); g.fillRect(half(x + 3), half(y - 1.6), 2, 1.5); }
    }
  }
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), n = lit(o), i, q, x, y, d, a, house = num(o.house), hide = house ? 0 : turn, c, k;
    if (!S.cloth || !S.cloth.cv) return;
    if (o.fl && o.fl.front) flat(g, o, cx, fy, turn > 0.5);
    if (o.gaze && o.who && !o.who.hidden && S.face) {          // no turning of the head: the face is simply this way now
      a = o.who; x = a.x - cx + (a.flip ? -1 : 1) * (num(a.eyeX || 6) - 3); y = fy + a.y - num(a.eyeY || 50); g.imageSmoothingEnabled = true; g.drawImage(S.face.cv, half(x - 6), half(y - 7.5), 11.5, 15.5); g.imageSmoothingEnabled = false;
    }
    if (o.sheet > 0 && S.sheet) {                              // a cloth, a light behind it, and two giants
      y = fy + 6 - (1 - o.sheet) * 140; x = o.sheetX - cx;
      if (!o.rip) {
        put(g, S.sheet, x, y);
        if (o.sheet >= 1) { g.save(); g.beginPath(); g.rect(x - 73, y - 115, 146, 113); g.clip(); for (i = 0; i < 2; i++) { a = i ? o.you : o.who; c = snap(i ? 'you' : 'who', a, i ? R.Pal.R7.night[0] : R.Pal.R7.cloth[0]); if (c) cast(g, c, x + (a.x - o.sheetX) * 1.62, fy + 4 + a.y * 1.5, 1.6, 1.6, i ? 0.95 : 0.9); } g.restore(); }
      } else if (o.rip < 1) {                                  // cut corner to corner twice: four rags
        q = o.rip; d = q * q * 90;
        for (i = 0; i < 4; i++) { g.save(); g.translate(half(x + (i === 2 ? -q * 110 : i === 3 ? q * 110 : 0)), half(y + (i === 0 ? -q * 120 : i === 1 ? d + 4 : d / 2))); g.rotate(i === 2 ? -q * 0.3 : i === 3 ? q * 0.3 : 0); g.beginPath(); g.moveTo(0, -59); if (i === 0) { g.lineTo(-75, -118); g.lineTo(75, -118); } else if (i === 1) { g.lineTo(-75, 0); g.lineTo(75, 0); } else { k = i === 2 ? -75 : 75; g.lineTo(k, -118); g.lineTo(k, 0); } g.closePath(); g.clip(); put(g, S.sheet, 0, 0); g.restore(); }
      }
    }
    if (o.fall > 0 && S.drop) {                                // the curtain, dropped. Its hem is iron
      y = fy + 4 - (1 - o.fall) * 200; mirror(g, S.drop, 90.5, y); put(g, S.drop, 89.5, y);
      if (o.fall >= 1) {
        if (S.hole && o.you) { x = o.you.x - cx; g.fillStyle = '#000'; g.globalAlpha = 0.8; if (x > 60) g.fillRect(0, 0, half(x - 60), o.bottom); if (x < 120) g.fillRect(half(x + 60), 0, 180, o.bottom); g.fillRect(half(x - 60), 0, 120, Math.max(0, fy - 154)); g.fillRect(half(x - 60), fy + 34, 120, 40); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(S.hole.cv, half(x - 60), fy - 154, 120, 188); g.imageSmoothingEnabled = false; }      // one light left, and it is on you
        if (o.pool > 0 && o.who) { d = o.pool * 18; x = o.who.x - cx; box(g, x - d, fy + 5, d * 2, 1.5, '#67131c'); box(g, x - d * 0.8, fy + 6.5, d * 1.6, 1, '#3b0d14'); box(g, x - d * 0.6, fy + 5, d * 0.5, 0.5, '#c8352f'); }
        if (o.you) { x = o.you.x - cx; g.globalAlpha = 0.6; box(g, x - 12, fy, 24, 1.5, '#000'); g.globalAlpha = 1; person(g, o.you, cx, fy, t); }
      }
    }
    if (o.close > 0) {
      d = o.close * 91; curtainSide(g, 0, d, fy, t); curtainSide(g, 1, d, fy, t);
      if (o.peek > 0 && S.face) {                              // it looks for you: not the one on the floor, the one who is holding this
        d = o.peek * 17; y = fy - 70 + (1 - o.peek) * 5; slit(g, y, d + 3, '#67131c'); slit(g, y, d + 2, '#c8352f'); slit(g, y, d + 1, '#3b0d14'); slit(g, y, d, INK);
        g.save(); g.clip(); put(g, S.face, 90, y); if (o.peek >= 1) for (i = 0; i < 2; i++) { x = 90 + (i ? 6.4 : -7.4) + num(o.pe) * 1.1; box(g, x, y - 2.5, 2, 1.5, '#f2f8fb'); } g.restore();
        put(g, S.finger, 90 + d - 2, y + 20); mirror(g, S.finger, 90 - d + 2, y + 20);
      }
    }
    if (hide < 0.45) {
      if (house) { g.fillStyle = INK; g.fillRect(0, fy + 13, 180, o.bottom); lipOf(g, cx, fy, o, 0); }
      foots(g, t, cx, fy, false); pit(g, t, cx, fy, n, o, hide);
      if (o.ovation > 0 && S.riser) for (i = 0; i < 7; i++) {
        x = i * 30 + ((i & 1) * 3); if (o.you && Math.abs(x - o.you.x + cx) < 27) continue;
        d = smooth(o.ovation * 1.6 - rnd(i, 3, 24) * 0.6); put(g, S.riser[(i & 1) * 2 + ((t * 9 + i * 0.37 | 0) & 1)], x, fy + 36 - d * (i & 1 ? 50 : 60));
      }
    } else if (turn > 0.6 && S.pins) { d = (1 - turn) * 90; for (i = 0; i < 6; i++) { x = i * 60 - ((cx * 1.4 + 600) % 60) - 60; if (x > -60 && x < 180) put(g, S.pins, x, fy + 30 + d); } }
  }

  // ---- light -------------------------------------------------------------------------------------------------------
  function light(q, t, cx, fy, o) {
    var u = clamp(num(o.turn), 0, 1), i, x, k, dk = num(o.spot && o.spot.u), M = L6.mix, w = 1 - 0.8 * dk, n = 0, close = o.fall >= 1 ? 1 : 0;
    k = 1 - 0.75 * dk; q.amb = M([0.6, 0.6, 0.7], [0.6, 0.57, 0.62], u); q.body = M([0.62, 0.59, 0.64], [0.52, 0.48, 0.54], u); q.sky = M([0.2, 0.26, 0.34], [0.42, 0.32, 0.2], u);
    for (i = 0; i < 3; i++) { q.body[i] *= k; q.sky[i] *= w; if (!dk) q.amb[i] *= 1; }
    for (i = 0; i < 3; i++) if (on(o, i, t)) { n++; x = LX[i] - cx * LF; L6.lamp(x, fy - 50, 86, (dk ? 0.3 : 0.85), HUE[i], n < 3); }      // each lamp colours what stands in its beam
    if (dk) L6.lamp(o.spot.x - cx, fy - 46, 74, 1.5 * dk, [0.95, 0.94, 0.86], true);
    else if (u < 0.5) { L6.lamp(48, fy + 16, 86, 0.85 * L6.flick(t, 1), [1, 0.66, 0.32], n < 2); L6.lamp(132, fy + 16, 86, 0.85 * L6.flick(t, 4), [1, 0.66, 0.32], n < 1); }       // the footlights, from below
    else { L6.lamp(LIMEX - cx * LF, fy + LIMEY, 96, 0.5, [1, 0.9, 0.7], n < 2); L6.lamp(90, fy - 14, 120, 0.6 * L6.flick(t, 2), [1, 0.62, 0.3], n < 1); q.ray = { x: LIMEX - cx * LF, y: fy + LIMEY, s: 0.32 * (u - 0.5) * 2, col: [1, 0.9, 0.7], len: 0.6 }; }
    for (i = 0; i < 2 && !dk; i++) if (FS.a[i] > 0.1 && u < 0.5) L6.lamp(FS.x[i] - cx + (i ? 12 : -12), fy - 62, 62, 0.42 * FS.a[i], [1, 0.95, 0.84]);
    q.fog = 0.3 * (1 - dk); q.fogC = M([0.2, 0.26, 0.34], [0.22, 0.2, 0.26], u); q.fogH = 26; q.fogV = 4;
    q.lift = M([0.006, 0.01, 0.028], [0.01, 0.01, 0.026], u); q.bloom = 0.72; q.wide = 0.5; q.knee = 0.68; q.sat = 1.12; q.con = 1.08; q.vig = 0.6;
    if (close || o.close > 0.9) { q.bloom = 0.4; q.wide = 0.25; }
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.stage = { bg: bg, fg: fg, prime: function () { S.work(0, 1); }, warm: function (ms) { return S.work(ms); }, burn: burn, LX: LX, LF: LF, LY: LY };
  R.Art.LIGHT6.stage = light;
})(globalThis.RIVAL = globalThis.RIVAL || {});
