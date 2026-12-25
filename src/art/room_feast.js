// SHOW ME MY RIVAL — the picture of the Feast (ROOMS.md section 3).
//
// The fight stands on a dinner plate, on a table laid for someone enormous. He sits at the head of it in the dark, hands folded,
// and has excellent manners. In front of him the two cups of clear glass: yours on the left, its on the right, a place card at
// each foot. The wine in them is o.cupP and o.cupR, one cut line each, and it throws its red on the cloth. To the sides the other
// guests, as big as houses, all in the player's hood; behind them a dark wall.
//
// The things are painted in src/art/room6_feast.js, in whole units. Here they are put on the table.
// Rows are measured from the feet line: fy = 0 is o.floorY, negative is up.
// Live options, all optional, set by _moves_feast.js:
//   tip 0..1 a cup is emptied over the actor o.tipA ('p' | 'r': whose, o.drk: how much was in it)   sw 0..1 the cups change places
//   jet 0..1 wine on its way from (jx, jy) to the cup of o.js   hump, hx, hw a fold running under the cloth   dome 0..1 the cover over domeX
//   clap, low, drink 0..1 what the guests do   seat 0..1 the one who lost sits in his chair   stare 1 he looks up, 2 nothing is left but his glasses and the table   jug, reach 0..1, jet2 his one pour before the fight   jolt 1..0 the cups jump   spill, spx a pool on the cloth   ch, chL, chx the chandelier
//   sp { on, x, a, d } a spoon as a seesaw   th[] things in the air (see drawThings)
(function (R) {
  'use strict';

  var P = R.Pal.hex, Q = R.Pal.R7, M = Math, PI = M.PI, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, BACK = 0.3, HOST = 0.24;
  var CUPX = 20, FOOT = -9, RIM = 64, BOWL = 34, MID = 50, UNIT = 4;       // the cups: half their distance, where they stand, height of rim, of the bowl's floor and of its middle, rows of wine in a notch
  var K = null, JOB = null, NONE = [], CANX = [24, 156], CANF = 0.45, NC = 3;

  function h32(x, y, s) { return R.Art.paint7.h32(x, y, s); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, n) { v %= n; return v < 0 ? v + n : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function io(p) { return p * p * (3 - 2 * p); }
  function half(v) { return M.round(v); }                          // whole units: nothing lies between two pixels
  function rect(g, x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(half(x), half(y), w, h); }
  function put(g, s, x, y) { g.drawImage(s.cv, half(x) + s.ox / 2, half(y) + s.oy / 2, s.w / 2, s.h / 2); }
  function flip(g, s, x, y) { g.save(); g.translate(half(x), half(y)); g.scale(-1, 1); g.drawImage(s.cv, s.ox / 2, s.oy / 2, s.w / 2, s.h / 2); g.restore(); }
  function turned(g, s, x, y, a) { g.save(); g.translate(half(x), half(y)); g.rotate(a); g.drawImage(s.cv, s.ox / 2, s.oy / 2, s.w / 2, s.h / 2); g.restore(); }
  function shade(g, x, y, rx, c) { rect(g, x - rx, y - 1, rx * 2, 2, c); rect(g, x - rx + 3, y - 2, rx * 2 - 6, 4, c); }      // a flat shadow

  // ---- the hall, the chair and the host ---------------------------------------------------------------
  function drawHall(g, cx, fy) { var l = K.hall; g.drawImage(l.cv, half(l.ox / 2 - cx * l.p), fy + l.oy / 2, l.w / 2, l.h / 2); }
  // o.pair, when the movement gives it: the two on the table. He follows them with his head, politely, a moment late.
  var look = 0, nod = 0;
  var FACE = { x: 0, y: 0 };
  function faceAt(cx, fy, o) { FACE.x = 90 - cx * HOST + look * 5; FACE.y = fy - 88 + nod; return FACE; }
  // Once he has taken an interest he leans over the table: the same coat and the same dark, a third bigger.
  function drawHost(g, t, cx, fy, o) {
    var x = 90 - cx * HOST, to = num(o.toast), lo = num(o.low), st = num(o.stare), seat = num(o.seat), b = sin(t * 0.9) > 0.4 ? 1 : 0, f, q, big = num(o.turn) > 0.5;
    if (st < 2 && !big) put(g, K.chair, 90 - cx * 0.22, fy);
    if (seat) { q = (1 - seat) * 90; put(g, K.seat, x, fy + 4 + q); return; }                                                      // whoever lost sits here now
    q = o.pair ? clamp(((o.pair[0].x + o.pair[1].x) / 2 - 90) / 60, -1, 1) : 0; if (abs(q - look) > 0.02) look += (q - look) * 0.03;
    q = st ? 0 : to * 3 + lo * 5; nod += (q - nod) * 0.08;
    f = faceAt(cx, fy, o); if (big) f.y += 5;
    if (st < 2) { put(g, big ? K.hostBig : K.host, x, fy + b); put(g, big ? K.headBig : K.head, f.x, f.y + b); }
    b += f.y; put(g, (big ? K.glassBig : K.glass)[st || to > 0.5 ? 1 : 0], f.x + look, b);
    if (!st && to <= 0.5) for (q = -1; q < 2; q += 2) rect(g, f.x + look + q * (big ? 10 : 7.5) - 2 - look * 2, b - 3, 2, 4, Q.gold[4]);           // a candle in each of them, where he looks
  }
  // His hands lie folded at the edge of the table, until the guests clap, and until he pours.
  function drawFold(g, t, cx, fy, o) {
    var tn = num(o.turn), x = 90 - cx * 0.27, k; if (num(o.seat) || tn > 0.9 || num(o.stare) > 1) return;
    k = num(o.clap) ? 2 + (M.floor(t * 9) & 1) : h32(7, M.floor(t * 1.4), 3) % 5 === 0 && t * 1.4 % 1 < 0.4 ? 1 : 0;
    put(g, K.fold[k], x, fy - 10 + tn * 16);
  }

  // ---- the guests -------------------------------------------------------------------------------------
  // f: 0 still, 1 a cup lifted, 2 held high, 3 drinking, 4 head down, 5 clapping
  var SEATS = [-74, -6, 186, 254], ORDER = [0, 3, 1, 2];
  function drawGuests(g, t, cx, fy, o) {
    var j, i, x, y, f, e, dir, hx, hy, b, to = num(o.toast), cl = num(o.clap), lo = num(o.low), dr = num(o.drink), tn = num(o.turn), q;
    if (num(o.stare) > 1) return;
    for (j = 0; j < 4; j++) {
      i = ORDER[j]; x = SEATS[i] - cx * BACK; if (x < -44 || x > 224) continue;
      q = 0.12 + (h32(i, 1, 5) % 5) * 0.14; dir = i < 2 ? 1 : -1; f = 0; e = tn > 0.6 ? 1 : 0; b = sin(t * 0.8 + i * 2) > 0.5 ? 1 : 0;
      if (to > q) { f = to > q + 0.24 ? 2 : 1; e = 2; } if (dr > q) { f = 3; e = 0; } if (cl > q * 0.5) { f = 5; e = 1; } if (lo > q) { f = 4; e = 0; } if (num(o.stare)) e = 2;
      y = fy - 13; hx = 3; hy = -64 + b; if (f === 4) { hx = 11; hy += 10; } if (f === 3) hy -= 3;
      if (h32(i, M.floor(t / 3.1 + i * 0.4), 6) % 7 === 0 && !f) hx -= 3;                                                     // now and then one of them looks away
      g.save(); g.translate(half(x), half(y)); g.scale(dir, 1);
      pt(g, K.gBody, 0, b); pt(g, K.gHood, hx, hy);
      if (e) { rect(g, hx, hy + 2, 2, 2, e > 1 ? Q.gold[4] : Q.wood[4]); rect(g, hx + 6, hy + 2, 2, 2, e > 1 ? Q.gold[4] : Q.wood[4]); }
      if (f > 0 && f < 4) pt(g, K.gArm[f], 26, -34 + b); if (f === 5) pt(g, K.fold[2 + (M.floor(t * 9 + i * 1.7) & 1)], 10, -24);
      g.restore();
    }
  }
  function pt(g, s, x, y) { g.drawImage(s.cv, half(x) + s.ox / 2, half(y) + s.oy / 2, s.w / 2, s.h / 2); }

  // ---- the cups ---------------------------------------------------------------------------------------
  function prof(v) { return v < 45 ? 14 * sqrt(1 - (45 - v) * (45 - v) / 140) : 14 - (v - 45) * (v - 45) * 0.0095; }
  var RATTLE = [0, 1, 0, -1], CP = { x: 0, y: 0, a: 0, lv: 0, over: false };
  // Where the cup of one side is now (screen x, y of its foot from the feet line), how far it is tipped (a / 48 of a circle), and how much is in it.
  function cupAt(side, t, cx, o) {
    var s = side === 'p' ? -1 : 1, u = num(o.sw), q = num(o.tip), to = num(o.toast), k, a, d;
    CP.x = 90 + s * CUPX - cx * BACK; CP.y = FOOT; CP.a = 0; CP.over = false; CP.lv = num(side === 'p' ? o.cupP : o.cupR);
    if (u > 0 && u < 1) { k = io(u); CP.x = 90 - s * CUPX * cos(k * PI) - cx * BACK; k = sin(k * PI); CP.y = FOOT - (side === 'r' ? -6 * k : o.swf ? 7 * k : 26 * k); CP.a = (o.swf ? 1 : 3) * -s * sin(u * 2 * PI); CP.over = !!o.swf; }
    if (q > 0 && q < 1 && side === o.tips && o.tipA) {                   // up, over his head, and out
      a = o.tipA; d = CP.x < a.x - cx ? -1 : 1; k = q < 0.28 ? io(q / 0.28) : q < 0.72 ? 1 : 1 - io((q - 0.72) / 0.28);
      CP.x += (a.x - cx + d * 20 - CP.x) * k; CP.y += (-34 - CP.y) * k; CP.a = -d * 15 * k; CP.over = true;
      CP.lv += num(o.drk) * (q < 0.24 ? 1 : 1 - clamp((q - 0.24) / 0.44, 0, 1));
    }
    if (to > 0.3 && !CP.over && !u) { k = M.floor(t * 24) + (s > 0 ? 1 : 0); CP.x += RATTLE[k & 3]; CP.y -= k % 5 === 0 ? 1 : 0; }
    if (o.jolt > 0 && !CP.over && !u) CP.y -= half(o.jolt * 4 * abs(sin(o.jolt * 6 + (s > 0 ? 1 : 0))));             // a heavy blow lifts everything on the table
    return CP;
  }
  function drawCup(g, side, t, cx, fy, o, over) {
    var c = cupAt(side, t, cx, o), x, y, i, w, rows, to = num(o.toast), k, a, ys, S = side === 'p' ? 0 : 1;
    if (c.over !== over) return;
    rows = M.round(clamp(c.lv, 0, 7) * UNIT); if (c.lv > 0.05 && rows < 1) rows = 1;
    x = half(c.x); y = half(fy + c.y); a = c.a / 48 * 2 * PI;
    if (!over) shade(g, x, y + 1, 14, num(o.turn) > 0.5 ? Q.cloth[0] : Q.bone[1]);
    g.save(); g.translate(x, y - MID);
    if (a) g.rotate(a); pt(g, K.cupB, 0, 0); if (a) g.rotate(-a);
    if (rows) {                                                      // the wine lies level, however the cup is held
      k = MID - BOWL; ys = a ? k - rows * (1 - 0.3 * abs(sin(a))) : k - rows; if (a) ys = M.max(ys, k * abs(sin(a)) - 14 * cos(a) + 1); ys = half(ys);
      g.save(); g.beginPath(); g.rect(-24, ys, 48, 60); g.clip(); if (a) g.rotate(a); pt(g, to > 0.5 && M.floor(t * 6) & 1 ? K.hot : K.wine, 0, 0); g.restore();
      if (!a) {
        w = half(prof(BOWL + rows) - 1.5); rect(g, -w, ys, w * 2, rows > 3 ? 2 : 1, to > 0.3 ? Q.gold[4] : Q.cloth[5]);
        if (to > 0.3) for (i = 0; i < 3; i++) { k = wrap(t * 2.3 + i * 0.33, 1); rect(g, -8 + ((i * 7 + M.floor(t * 2.3 + i * 0.33) * 5) % 16), ys - 1 - 13 * 4 * k * (1 - k), 2, 2, Q.cloth[5]); }      // the wine jumps
      }
    }
    if (a) g.rotate(a); pt(g, K.cupF, 0, 0); g.restore();
  }

  // ---- the host pours -----------------------------------------------------------------------------------
  // One hand for each cup, its decanter, out of a sleeve that comes from the dark on both sides of him.
  var last = { p: 0, r: 0, tp: -9, tr: -9 };
  function drawPour(g, t, cx, fy, o) {
    var tn = o.jug ? num(o.reach) : num(o.turn), i, c, x, y, lv, s, on, h, y1;
    if (tn <= 0.02 || num(o.seat)) { last.p = num(o.cupP); last.r = num(o.cupR); return; }
    for (i = 0; i < (o.jug ? 1 : 2); i++) {                          // before the fight he pours only one: yours
      s = i ? 'r' : 'p'; lv = num(i ? o.cupR : o.cupP); if (lv > last[s] + 0.01) last['t' + s] = t; last[s] = lv; on = t - last['t' + s] < 0.22 && t >= last['t' + s]; if (o.jug) on = !!o.jet2;
      c = cupAt(s, t, cx, o); if (c.over) { x = 90 + (i ? CUPX : -CUPX) - cx * BACK; lv = 0; } else { x = c.x; lv = c.lv; }
      h = (1 - io(clamp(tn, 0, 1))) * -110 + sin(t * 1.3 + i * 2) * 1.2 - (on ? 0 : 3); x += i ? 4 : -4; y = fy + FOOT - RIM - 9 + h;
      if (i) put(g, K.pour, x, y); else flip(g, K.pour, x, y); y1 = fy + FOOT - BOWL - lv * UNIT;
      if (on || !o.jug && tn < 1 && tn > 0.9) rect(g, x - 1, y, 3, y1 - y, Q.cloth[4]);
      else if (!o.jug) { h = wrap(t * 0.8 + i * 0.5, 1); rect(g, x, y + h * h * (y1 - y), 1, 3, Q.cloth[5]); }                             // it never quite stops
    }
  }

  // ---- candles ------------------------------------------------------------------------------------------
  function flame(g, x, y, t, i) { g.drawImage(K.flame.cv, M.floor(t * (6 + i % 3) + i * 2.3) % 6 * 14, 0, 14, 22, half(x) - 3, half(y) - 9, 7, 11); }

  // ---- things that move -----------------------------------------------------------------------------------
  // q: { on, k: 'apple' | 'half' | 'plate' | 'cup1', t0, T, x0, y0, x1, y1, h, r (turns), a, dx, dy: carried by an actor instead, lie: stays where it fell }
  function drawThings(g, t, cx, fy, o) {
    var l = o.th || NONE, i, q, p, x, y;
    for (i = 0; i < l.length; i++) {
      q = l[i]; if (!q.on) continue;
      p = q.T > 0 ? (t - q.t0) / q.T : 0; if (p > 1) { if (!q.lie) { q.on = false; continue; } p = 1; }
      if (q.a) { x = q.a.x + q.dx; y = q.a.y + q.dy; } else { x = q.x0 + (q.x1 - q.x0) * p; y = q.y0 + (q.y1 - q.y0) * p - 4 * q.h * p * (1 - p); }
      if (q.k === 'plate') put(g, K.plate[q.f ? q.f : q.r ? [0, 1, 2, 3, 2, 1][M.floor(p * q.r * 6) % 6] : 0], x - cx, fy + y); else turned(g, K[q.k], x - cx, fy + y, M.round(p * num(q.r) * 24) / 24 * 2 * PI);
    }
  }
  function drawHump(g, cx, fy, o) {
    var h = num(o.hump), w = o.hw || 24, i, x, y, u, k;
    if (h < 1) return;
    for (i = -w; i < w; i++) { u = cos(i / w * PI / 2); y = half(h * u * u); if (y < 1) continue; x = half(o.hx - cx) + i; k = num(o.turn) > 0.5; rect(g, x, fy + 4 - y, 1, y, i < -w * 0.3 || i > 2 && i < 6 ? k ? Q.cloth[1] : Q.bone[1] : k ? Q.cloth[2] : Q.bone[2]); rect(g, x, fy + 4 - y, 1, 2, k ? Q.cloth[3] : Q.bone[4]); }
  }
  function drawChandelier(g, t, cx, fy, o) {
    var a = num(o.ch), L = o.chL || 4, px_ = (o.chx === undefined ? 90 : o.chx) - cx, x = px_ + sin(a) * L, y = fy - 196 + cos(a) * L, i, n;
    CH.x = x; CH.y = y; if (y < -26 || L < 12) return;
    n = M.floor(L / 4); for (i = 0; i < n; i++) rect(g, px_ + (x - px_) * i / n - (i & 1), fy - 196 + (y - fy + 196) * i / n, i & 1 ? 3 : 1, 4, Q.wood[3]);
    turned(g, K.chand, x, y, -a * 0.35); for (i = 0; i < 5; i++) flame(g, x - 28 + i * 14 + sin(a * 0.35) * 7, y + 8 - (i - 2) * 14 * sin(a * 0.35), t, i + 20);
  }
  var CH = { x: 90, y: -60 };

  // Painted once: a little at a time by warm(ms), true when nothing is left; what is left, prime() paints at once.
  function warm(ms) {
    var end;
    if (JOB === true || typeof document === 'undefined') return true;
    if (!JOB) { K = {}; JOB = R.Art.FEAST6.build(K); }
    end = performance.now() + ms; do { if (JOB.next().done) { JOB = true; return true; } } while (performance.now() < end);
    return false;
  }
  function build() { warm(1e9); }

  function top(g, l, cx, fy) { for (var i = 0; i < l.h; i += 2) { var y = (i + l.oy) / 2; g.drawImage(l.cv, 0, i, l.w, 2, half(l.ox / 2 - cx * (1 + y / l.depth)), fy + y, l.w / 2, 1); } }
  function table(g, cx, fy, red) { top(g, red ? K.topRed : K.top, cx, fy); var l = red ? K.hemRed : K.hem; g.drawImage(l.cv, half(l.ox / 2 - cx * l.p), fy + 10, l.w / 2, l.h / 2); }

  function bg(g, t, cam, o) {
    var cx = cam.x, fy = o.floorY, i, j, x, tn = num(o.turn), q;
    build();
    g.imageSmoothingEnabled = false; q = num(o.stare) > 1;
    rect(g, 0, o.top || 0, 180, fy - (o.top || 0), Q.night[0]);
    if (tn < 0.5 && !q) drawHall(g, cx, fy); drawHost(g, t, cx, fy, o); drawGuests(g, t, cx, fy, o);
    table(g, cx, fy, false);
    if (tn > 0) { g.save(); g.beginPath(); g.rect(M.round(90 - 130 * tn), fy - 14, M.round(260 * tn), 72); g.clip(); table(g, cx, fy, true); g.restore(); }
    for (i = 0; i < 2; i++) { put(g, K.fruit, (i ? 236 : -56) - cx * 0.66, fy - 8); }
    put(g, K.fork, -36 - cx * 0.9, fy - 3); put(g, K.knife, 218 - cx * 0.9, fy - 3);
    if (tn < 0.5 && !(num(o.stare) > 1)) for (i = 0; i < 2; i++) { q = half(CANX[i] - cx * CANF); shade(g, q, fy - 11, 13, Q.bone[1]); put(g, K.cand, q, fy - 12); for (j = 0; j < NC; j++) flame(g, q + K.WICK[j][0], fy - 12 + K.WICK[j][1], t, i * 5 + j); }      // he has put them out by leaning over them
    drawFold(g, t, cx, fy, o);
    if (num(o.spill) > 0) {                                          // a pool on the cloth, over the hem in two threads
      q = o.spill * 36; i = half(o.spx - cx);
      for (j = -2; j < 7; j++) { x = half(q * sqrt(M.max(0, 1 - M.pow((j - 2.5) / 4.6, 2)))); if (x > 0) rect(g, i - x, fy + j, x * 2, 1, j < 0 ? Q.cloth[2] : Q.cloth[3]); }
      rect(g, i - q * 0.5, fy + 1, q * 0.5, 1, Q.cloth[5]); if (o.spill > 0.5) { j = half((o.spill - 0.5) * 44); rect(g, i - 9, fy + 7, 3, 3 + j, Q.cloth[3]); rect(g, i + 12, fy + 7, 3, 2 + j / 2, Q.cloth[3]); }
    }
    drawCup(g, 'r', t, cx, fy, o, false); drawCup(g, 'p', t, cx, fy, o, false);
    for (i = 0; i < 2; i++) put(g, K.card[i], 90 + (i ? CUPX : -CUPX) - cx * BACK, fy - 4);
    drawPour(g, t, cx, fy, o); drawChandelier(g, t, cx, fy, o); drawHump(g, cx, fy, o);
    if (o.sp && o.sp.on) { q = o.sp.x - cx; put(g, K.apple, q, fy + 1); g.save(); g.translate(half(q), fy - 6); g.scale(o.sp.d > 0 ? 1 : -1, 1); g.rotate(o.sp.a / 72 * 2 * PI); pt(g, K.spoon, 0, 0); g.restore(); }
  }

  function fg(g, t, cam, o) {
    var cx = cam.x, fy = o.floorY, i, u, q, c, x, y, x0, y0, a, yy, xx, w, l;
    build(); drawThings(g, t, cx, fy, o);
    u = num(o.dome);
    if (u > 0 && o.domeOn) { x = o.domeX - cx; y = fy + 5 - (1 - u) * 160; put(g, K.dome, x, y); put(g, K.pinch, x, y - 66 - num(o.domeUp) * 100); }
    drawCup(g, 'r', t, cx, fy, o, true); drawCup(g, 'p', t, cx, fy, o, true);
    q = num(o.tip);
    if (q > 0.22 && q < 0.74 && o.tipA) {                            // all of it, over him
      a = o.tipA; c = cupAt(o.tips, t, cx, o); u = c.x < a.x - cx ? 1 : -1; x = c.x + u * 13; y = fy + c.y - MID + 5; x0 = clamp((q - 0.22) / 0.08, 0, 1); y0 = q > 0.62 ? (q - 0.62) / 0.12 : 0;
      for (yy = half(y + (fy - y) * y0); yy < y + (fy - y) * x0; yy++) { i = (yy - y) / (fy - y); w = half((8 + num(o.drk) * 1.5) * (1 - y0 * 0.6) * (0.6 + i * 0.5) + (M.floor(yy / 6 - t * 20) & 1)); xx = half(x + u * sqrt(i) * 9 - w / 2); rect(g, xx, yy, w, 1, Q.cloth[3]); rect(g, xx + 1, yy, w * 0.6, 1, Q.cloth[4]); if (M.floor(yy / 9 - t * 16) & 1) rect(g, xx + 3, yy, 2, 1, Q.cloth[5]); }
    }
    q = num(o.jet);
    if (q > 0 && q < 1) {                                            // what he has lost, into his cup
      c = cupAt(o.js, t, cx, o); x0 = o.jx - cx; y0 = fy + o.jy; x = c.x; y = fy + c.y - RIM - 1;
      for (i = 0; i < 24; i++) { u = q * 1.7 - i * 0.03; if (u <= 0 || u >= 1) continue; w = i < 8 ? 3 : i < 16 ? 2 : 1; rect(g, x0 + (x - x0) * u, y0 + (y - y0) * u - 4 * 26 * u * (1 - u), w, w, i % 3 ? Q.cloth[4] : Q.cloth[5]); }
    }
    l = K.near; for (i = 0; i < 4; i++) { x = [-104, -20, 206, 288][i] - cx * 1.35; if (x > -40 && x < 220) g.drawImage(l.cv, half(x + l.ox / 2), fy + 13 + (i & 1) * 2, l.w / 2, l.h / 2); }
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.feast = { bg: bg, fg: fg, prime: build, warm: warm,
    // For the movement: where a cup is in the world, and the height of its rim.
    cup: function (side, t, camx, o) { var c = cupAt(side, t, camx, o); return { x: c.x + camx, y: c.y - RIM }; } };

  // ---- the light ------------------------------------------------------------------------------------------
  // The place is shown as it is painted; only the bodies are lit.
  var W = Q.wood, S = Q.steel, B = Q.bone, C = Q.cloth, LIT = [1, 1, 1], BODY = [1, 0.97, 0.94], LATE = [0.92, 0.86, 0.92], SKY = [0.36, 0.3, 0.2], SKYL = [0.5, 0.14, 0.12];
  var PAL = [Q.night[0], Q.night[3], Q.night[4]].concat(W.slice(1), S.slice(0, 6), B.slice(1, 5), C.slice(0, 6), Q.teal.slice(0, 3), [Q.stone[2], Q.stone[3], Q.gold[3], Q.gold[4], Q.violet[3]]);
  function set(a, b) { a[0] = b[0]; a[1] = b[1]; a[2] = b[2]; }
  if (R.Art.LIGHT6) R.Art.LIGHT6.feast = function (q, t, cx, fy, o) { var tn = num(o.turn) > 0.5; set(q.amb, LIT); set(q.body, tn ? LATE : BODY); set(q.sky, tn ? SKYL : SKY);      // copied: the lens darkens them in place before a heavy blow
    q.con = 1; q.pal = PAL; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
