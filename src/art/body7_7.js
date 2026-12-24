// SHOW ME MY RIVAL - THE GLAZIER (k7), the Rival in the hall of mirrors: the same saint, cut from panes and leaded together again.
// A kite with a mirror for a face. Nothing on him folds: every piece is flat, hinged, and swings whole. See ART7.md, "Bodies".
// When he moves the panes come loose from their leads; when he stops they click shut, a beat after him. K.u[0] = loose, from the pose, on top of that.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  var AU = P7.gold, NI = P7.night, ST = P7.steel, TE = P7.teal, PA = P7.patina;
  var LX = 0.34, LY = 0.70, LZ = 0.63;
  var GREEN = [NI[0], TE[0], PA[0], PA[1], PA[2], PA[3]], SILVER = [ST[0], ST[1], ST[1], ST[2], ST[3], ST[4]], DEEP = [NI[0], TE[0], TE[0], PA[0], PA[1], PA[2]];
  // what is seen through a pane: the same thing, green and a step darker
  var TINT = new Uint8Array(256);
  (function () { var i, c, l; for (i = 1; i < R.Pal.rgb.length; i++) { c = R.Pal.rgb[i]; l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; TINT[i] = l < 0.07 ? TE[0] : l < 0.16 ? PA[0] : PA[1]; } })();

  // ---------------------------------------------------------------- one pane: flat, so it has one light on all of it, and an edge that was ground white
  var PX = new Float32Array(8), PY = new Float32Array(8), PZ = new Float32Array(8), PTS = [], pi_;
  for (pi_ = 0; pi_ < 9; pi_++) { PTS.push([]); while (PTS[pi_].length < pi_ * 2) PTS[pi_].push(0); }
  var rmp = GREEN, tone = 0, cx_ = 0, cy_ = 0, off_ = 0, wide = 0, hole = 0, OPEN = 0;
  function paneSh(x, y, X, Y) {
    var d = (x - cx_) * 0.88 + (y - cy_) * 0.47, t = tone, c;
    if (FACED && (t = faceSh(x - cx_, y - cy_, X, Y)) >= 0) return t; t = tone;
    if (hole && d > hole - wide && d < hole + wide && M.abs((y - cy_) * 0.88 - (x - cx_) * 0.47) < 3.7) { c = C.at(X + 1, Y); return c ? TINT[c] : 0; }
    d -= off_; t = tone; if (d > 0 && d < 1.5 || d > 2.2 && d < 2.75) t++;
    return rmp[t < 0 ? 0 : t > 5 ? 5 : t];
  }
  // what is wrong with him: wherever a pane of him is turned to you, his face is in it, upright, looking out. If he turns his back it is in his back
  var FACED = 0, cur = null, IMG = [NI[0], ST[2], ST[1], ST[3], ST[4], ST[5]];
  function faceSh(x, y) {
    var u = x / 3.7, v = y / 5.3, q = u * u + v * v * (v < 0 ? 1 + 0.12 * v : 1); if (q > 1) return -1; if (q > 0.9) return NI[0];
    return IMG[C.calm(M.asin(u) / RAD, v * 11.4, 0.42 - u * 0.5, 0, 0.6)];
  }
  function at(i, x, y, z) { PX[i] = x; PY[i] = y; PZ[i] = z; }
  // n corners in PX PY PZ. o: how it was cut: bias of its light. h: half width of the clear band through it (0 none). e: how bright its edges are (0..2)
  function pane(n, ramp, o, h, e) {
    var i, j, nx = 0, ny = 0, nz = 0, l, p = PTS[n], x = 0, y = 0, a, b, s, t;
    for (i = 0, j = n - 1; i < n; j = i++) { nx += (PY[j] - PY[i]) * (PZ[j] + PZ[i]); ny += (PZ[j] - PZ[i]) * (PX[j] + PX[i]); nz += (PX[j] - PX[i]) * (PY[j] + PY[i]); x += PX[i]; y += PY[i]; p[i * 2] = PX[i]; p[i * 2 + 1] = PY[i]; }
    l = M.sqrt(nx * nx + ny * ny + nz * nz) || 1; s = nz < 0 ? 1 : -1; nx *= s / l; ny *= s / l; nz *= s / l;            // it has two faces, and we see the one turned to us
    l = -(nx * LX + ny * LY + nz * LZ); cx_ = x / n; cy_ = y / n; rmp = ramp; t = (ramp === GREEN ? 0.7 : 1.2) + o + l * 3.1; i = ramp === DEEP || o < 0 ? 1 : 2; tone = t < i ? i : t > 4 ? 4 : t | 0; hole = h ? 0.4 : 0; wide = h; off_ = h ? -h - 2.6 : o > 0.1 ? -2 + nx * 5 : 99;
    C.next(); C.poly(p, paneSh, 0, 0, 0);
    a = 0; b = 0; for (i = 0, j = n - 1; i < n; j = i++) { a += PX[j] * PY[i] - PX[i] * PY[j]; b += M.abs(PX[i] - PX[j]) + M.abs(PY[i] - PY[j]); } if (M.abs(a) < b * 1.25) e = 0;       // seen almost from its side it is only a dark sliver
    for (i = 0, j = n - 1; i < n; j = i++) {
      a = PX[i] - PX[j]; b = PY[i] - PY[j]; l = M.sqrt(a * a + b * b); if (l < 0.8) continue; x = (PX[i] + PX[j]) / 2 - cx_; y = (PY[i] + PY[j]) / 2 - cy_; nx = b / l; ny = -a / l; if (nx * x + ny * y < 0) { nx = -nx; ny = -ny; }
      s = nx * -0.25 + ny * 0.97; s = nx * 0.45 + ny * 0.89 > s ? nx * 0.45 + ny * 0.89 : s;
      if (s > 0.62) t = e > 1 ? ST[5] : e ? ST[4] : ramp[4]; else if (s > 0.2) t = e ? ST[3] : ramp[3]; else if (ny < -0.5 && e) t = ST[2]; else continue;
      C.line(PX[j] - nx * 0.25, PY[j] - ny * 0.25, PX[i] - nx * 0.25, PY[i] - ny * 0.25, t);
    }
  }
  // a point of him: f forward of the spine, s to his near side, u up it, from (x, y)
  var K_ = null;
  function pt(i, x, y, f, s, u) { var q = f * K_.cos - s * K_.sin; PX[i] = x + K_.F[0] * q + K_.U[0] * u; PY[i] = M.max(0.5, y + K_.F[1] * q + K_.U[1] * u); PZ[i] = f * K_.sin + s * K_.cos; }

  // ---------------------------------------------------------------- the trunk: a cut stone in three tiers
  var RA = [0, 52, 108, 180, 252, 308], RF = [2.4, 5.2, 2.7, 3.7], RS = [3.0, 6.8, 3.4, 4.4], RD = [1.0, 5.6, 0, 0.6];
  var CUT = [0.5, -0.4, 0.2, 0, 0.3, -0.5, 0.9, 0.3, -0.4, 0.4, 0, 0.2, 0, -0.5, 0.3, 0.2, 0.3, 0];
  function ring(i, k, j) {
    var t = RA[j % 6] * RAD, f = M.cos(t) * RF[k], s = M.sin(t) * RS[k], p = k < 2 ? K_.neck : k < 3 ? K_.mid : K_.hip, w = 1 + OPEN * 0.16;
    pt(i, p[0], p[1], f * w, s * w, k < 3 ? -RD[k] : RD[k]);
  }
  function trunk(K) {
    var k, j, a;
    for (k = 2; k >= 0; k--) for (j = 0; j < 6; j++) {
      ring(0, k, j); ring(1, k, j + 1); ring(2, k + 1, j + 1); ring(3, k + 1, j);
      a = (PX[1] - PX[0]) * (PY[3] - PY[0]) - (PX[3] - PX[0]) * (PY[1] - PY[0]) + (PX[2] - PX[1]) * (PY[3] - PY[1]) - (PX[3] - PX[1]) * (PY[2] - PY[1]); if (a < 0.5) continue;
      pane(4, k === 1 && j === 5 ? SILVER : GREEN, CUT[k * 6 + j], 0, 1);
    }
  }
  // the crack, and what it was mended with: from the throat to the hip, and out into the panes. [ring, how far to the next, degrees]
  var CRACK = [0.2, 6, 0.75, -10, 1.05, 14, 1.4, -4, 1.7, 20, 2.1, 2, 2.5, 12, 3, -4], BR1 = [1.05, 14, 0.9, 40, 1.1, 66], BR2 = [1.4, -4, 1.55, -34, 1.35, -60], BR3 = [2.1, 2, 2.4, -30];
  function seam(K, p, w) {
    var i, k, u, t, a, b, x, y, z, px, py, pz;
    for (i = 0; i < p.length; i += 2) {
      k = M.min(2, p[i] | 0); u = p[i] - k; t = p[i + 1] * RAD; a = M.cos(t) * (RF[k] + (RF[k + 1] - RF[k]) * u) * 1.02; b = M.sin(t) * (RS[k] + (RS[k + 1] - RS[k]) * u);
      ring(0, k, 0); ring(1, k + 1, 0); x = K.F[0] * (a * K.cos - b * K.sin); y = K.F[1] * (a * K.cos - b * K.sin); z = a * K.sin + b * K.cos;
      if (k === 0) { x += K.neck[0] - K.U[0] * (RD[0] + (RD[1] - RD[0]) * u); y += K.neck[1] - K.U[1] * (RD[0] + (RD[1] - RD[0]) * u); }
      else if (k === 1) { px_ = K.neck[0] - K.U[0] * RD[1]; py_ = K.neck[1] - K.U[1] * RD[1]; x += px_ + (K.mid[0] - px_) * u; y += py_ + (K.mid[1] - py_) * u; }
      else { x += K.mid[0] + (K.hip[0] - K.mid[0]) * u; y += K.mid[1] + (K.hip[1] - K.mid[1]) * u; }
      if (i && z > 0.2 && pz > 0.2) { if (w) C.line(px + 0.5, py, x + 0.5, y, AU[2]); C.line(px, py, x, y, w ? AU[4] : AU[3]); }
      px = x; py = y; pz = z;
    }
  }
  var px_ = 0, py_ = 0;

  // ---------------------------------------------------------------- the coat: strips of panes on hinges
  var COLS = 6, ROWS = 5, NS = COLS - 1, ORD = [0, 1, 2, 3, 4], ZZ = new Float32Array(NS);
  var SILV = [0, 0, 0, 0, 0,  0, 1, 0, 0, 1,  0, 0, 1, 0, 0,  1, 0, 0, 1, 0], CLEAR = [0, 0, 0, 0, 0,  0, 0, 0, 0, 0,  1.5, 0, 0, 1.6, 1.5,  0, 1.6, 0, 0, 1.5], BIAS = [0.3, -0.2, 0.2, 0, 0.3, -0.3, 0.4, 0, 0.3, -0.4, 0.2, 0, 0.2, -0.5, 0.3, 0.4, -0.3, 0.3, -0.4, 0.2];
  // the same crack, from behind: down the middle pane of the back
  var BACK = [1, 0.5, 1.5, 0.62, 1.8, 0.4, 2.2, 0.56, 2.5, 0.38, 3.0, 0.6, 3.3, 0.5], BACK2 = [1.8, 0.4, 1.62, 0.16, 1.7, 0], BACK3 = [2.5, 0.38, 2.7, 0.7, 2.6, 1];
  function backSeam(K, p, w) {
    var q = K.coat, i, o, u, v, x, y, a, b, X, Y, z = 0; for (i = 2; i < 4; i++) z += q.z[COLS + i] + q.z[COLS * 2 + i]; if (z < 3) return;
    for (i = 0; i < p.length; i += 2) {
      o = M.min(ROWS - 2, p[i] | 0); u = p[i] - o; v = p[i + 1]; o = o * COLS + 2; a = q.x[o] + (q.x[o + 1] - q.x[o]) * v; b = q.x[o + COLS] + (q.x[o + COLS + 1] - q.x[o + COLS]) * v; X = a + (b - a) * u; a = q.y[o] + (q.y[o + 1] - q.y[o]) * v; b = q.y[o + COLS] + (q.y[o + COLS + 1] - q.y[o + COLS]) * v; Y = a + (b - a) * u;
      if (i) { if (w) C.line(x + 0.5, y, X + 0.5, Y, AU[2]); C.line(x, y, X, Y, w ? AU[4] : AU[3]); } x = X; y = Y;
    }
  }
  var PICK = -1;
  function noCol() { return 0; }
  function coat(K, near, from) {
    var q = K.coat, i, j, k, n, o, z, x = q.x, y = q.y, w = q.z, a, b, c, d, g, ins, m;
    for (j = 0; j < NS; j++) { z = 0; for (i = 1; i < ROWS; i++) { o = i * COLS + j; z += w[o] + w[o + 1]; } for (k = j; k > 0 && ZZ[k - 1] > z; k--) { ZZ[k] = ZZ[k - 1]; ORD[k] = ORD[k - 1]; } ZZ[k] = z; ORD[k] = j; }
    m = 1e9; k = -1; ins = cur ? cur.f : -1;                    // the largest pane that looks at us; the one it is in has to be beaten clearly, so it does not flit
    if (near) for (i = 1; i < 3; i++) for (j = 0; j < NS; j++) {
      a = i * COLS + j; b = a + 1; c = b + COLS; d = a + COLS; if ((w[a] + w[b] + w[c] + w[d]) / 4 <= -0.6) continue;
      z = (x[c] - x[a]) * (y[d] - y[b]) - (x[d] - x[b]) * (y[c] - y[a]); g = M.min(M.abs(x[b] - x[a] + x[c] - x[d]) / 2, 9.5) * M.min(M.abs(y[a] - y[d] + y[b] - y[c]) / 2, 11); if (z < 0) continue; g *= i * NS + j === ins ? 1.5 : 1; if (-g < m) { m = -g; k = i * NS + j; }
    }
    if (near && cur) cur.f = k; PICK = near && m < -34 ? k : -1;
    for (n = 0; n < NS; n++) {
      j = ORD[n];
      for (i = ROWS - 2; i >= from; i--) {
        a = i * COLS + j; b = a + 1; c = b + COLS; d = a + COLS; z = (w[a] + w[b] + w[c] + w[d]) / 4; if (z > -0.6 !== near) continue;
        g = 0.05 + OPEN * 0.07; k = 1 - g; o = OPEN * 0.10; m = i * NS + j;                                    // loose: smaller in its lead, and swung out from it
        ins = (x[b] - x[a]) * (y[d] - y[a]) - (x[d] - x[a]) * (y[b] - y[a]) < 0;
        at(0, x[a] * k + x[b] * g, y[a] * k + y[b] * g, w[a] * k + w[b] * g); at(1, x[b] * k + x[a] * g, y[b] * k + y[a] * g, w[b] * k + w[a] * g);
        if (i < ROWS - 2) {                                                                                     // it hangs over the next one
          at(2, x[c] + (x[c] - x[b]) * 0.12 + (x[c] - K.mid[0]) * o, y[c] + (y[c] - y[b]) * 0.12, w[c] * (1.06 + o)); at(3, x[d] + (x[d] - x[a]) * 0.12 + (x[d] - K.mid[0]) * o, y[d] + (y[d] - y[a]) * 0.12, w[d] * (1.06 + o));
          FACED = m === PICK ? 1 : 0; pane(4, ins ? DEEP : SILV[m] ? SILVER : GREEN, ins ? -0.4 : BIAS[m], CLEAR[m], ins ? 0 : 1); FACED = 0;
        } else {                                                                                                // the last is a point
          at(2, x[b] + (x[c] - x[b]) * 0.5, y[b] + (y[c] - y[b]) * 0.5, w[c]); at(3, (x[c] + x[d]) / 2, M.max(0.6, (y[c] + y[d]) / 2), (w[c] + w[d]) / 2); at(4, x[a] + (x[d] - x[a]) * 0.5, y[a] + (y[d] - y[a]) * 0.5, w[d]);
          pane(5, ins ? DEEP : SILV[m] ? SILVER : GREEN, ins ? -0.4 : BIAS[m], CLEAR[m], ins ? 0 : 1);
        }
      }
    }
  }

  // ---------------------------------------------------------------- shoulders: two shards laid roof to roof, and they lift with the arm
  function pauldron(K, far) {
    var s = far ? -1 : 1, p = far ? K.shF : K.sh, e = far ? K.elF : K.el, l = M.max(-0.2, M.min(1, (e[1] - p[1]) / 11 + 0.75)), x = K.c[0], y = K.c[1], t = 18 + OPEN * 1.5 - l * 4, u = 3.6 + l * 6 + OPEN - (far ? 0 : M.max(0, K.U[0]) * 9);
    pt(0, x, y, -0.6, s * 3, 4.2); pt(1, x, y, -0.8, s * t, u); pt(2, x, y, -4.4, s * (far ? 5.6 : 7), -4.6 + l * 4); pt(3, x, y, -4.2, s * 3.4, -0.4); pane(4, far ? DEEP : GREEN, 0.3, 0, 1);
    pt(0, x, y, -0.6, s * 3, 4.2); pt(1, x, y, -0.8, s * t, u); pt(2, x, y, 4.8, s * (far ? 5 : 7), -5 + l * 4); pt(3, x, y, 4.6, s * 3.2, -1.2); pane(4, far ? GREEN : SILVER, far ? 0 : 0.1, 0, far ? 1 : 2);
  }

  // ---------------------------------------------------------------- limbs: long lozenges with a ridge down the middle
  var UP = [0, 1.7, 2.6, 2.4, 10, 1.3, 10, -1.2, 3, -2, 0, -1.5], FORE = [-2.8, 0.2, 1.0, 2.5, 4, 2.1, 9.2, 1.5, 9.2, -1.3, 3.4, -1.7, 0.4, -1.4], THIGH = [0, 2.4, 3, 2.9, 10, 1.8, 10, -1.7, 3, -2.7, 0, -2.3], SHIN = [-2.4, 1.0, 0.4, 2.3, 3, 2.1, 10, 1.1, 10, -1.0, 4.4, -2.2, 0.6, -1.8];
  var la = 0, lb = 0, lr = GREEN, le = 0, side_ = 1;
  function limbSh(x, y) { var v = y * side_, t = v > 0.25 ? la : lb; if (v < 0.25 && v > -0.3) return le ? ST[3] : lr[M.min(5, la + 1)]; return lr[t < 0 ? 0 : t > 5 ? 5 : t]; }
  function bone(p, x0, y0, x1, y1, ramp, o, flip, e) {
    var dx = x1 - x0, dy = y1 - y0, L = M.sqrt(dx * dx + dy * dy) || 1, a = M.atan2(dy, dx) / RAD, l = (-dy * LX + dx * LY) / L * 0.8; side_ = flip;
    lr = ramp; le = e; l *= flip; la = M.round(1.9 + o + l * 1.9 + 0.7); lb = M.round(1.3 + o - l * 1.5); C.next(); C.poly(p, limbSh, x0, y0, a, L / 10, flip);
  }
  var LEAD = mat([NI[0], ST[0], ST[1], ST[2], ST[3]], 0.2, 3.6), GRIP = mat([NI[0], ST[0], ST[1], ST[1], ST[2]], 0.2, 3.8), FING = mat([ST[0], ST[1], ST[2], ST[3], ST[4], ST[5]], 0.6, 4.4), FINGF = mat([NI[0], ST[0], ST[1], ST[2], ST[3]], 0.3, 4);
  function edge(x0, y0, x1, y1, w, c) { var dx = x1 - x0, dy = y1 - y0, L = M.sqrt(dx * dx + dy * dy) || 1; C.line(x0 - dy / L * w, y0 + dx / L * w, x1 - dy / L * w * 0.6, y1 + dx / L * w * 0.6, c); }
  function arm(K, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, a = M.atan2(h[1] - e[1], h[0] - e[0]), f = M.cos(a) >= 0 ? 1 : -1;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2, s[0], s[1], 2, LEAD); bone(UP, s[0], s[1], e[0], e[1], far ? DEEP : GREEN, -0.2, e[0] >= s[0] ? 1 : -1, 0); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 1.5, e[0], e[1], 1.5, LEAD); bone(FORE, e[0], e[1], h[0], h[1], far ? GREEN : SILVER, far ? 0.4 : 0.8, f, 1);
    C.next(); C.hand(h[0], h[1], a / RAD, far ? FINGF : FING, far && K.fg > 0.5, far && K.fg > 0.5 ? 0 : 1);
  }
  var FOOT = [-1.8, 0, 7.6, 0, 2.6, 1.8, 1.0, 3.2, -1.3, 3.2];
  function footSh(x, y) { return lr[y > 1.9 - x * 0.24 ? le : y > 0.8 ? la : lb]; }
  function leg(K, far) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, a = f[1] + 2, r = far ? DEEP : GREEN, air = f[1] > 1.2;
    bone(THIGH, h[0], h[1], k[0], k[1], r, -0.4, 1, 0); C.next(); C.cap(k[0], k[1], 1.5, k[0], k[1], 1.5, LEAD);
    bone(SHIN, k[0], k[1], f[0], a, far ? GREEN : SILVER, far ? 0 : 0.2, 1, 1);
    lr = far ? DEEP : GREEN; la = far ? 3 : 2; lb = 1; le = far ? 4 : 3; C.next(); C.poly(FOOT, footSh, f[0], air ? a - 1.4 : f[1], air ? M.atan2(a - k[1], f[0] - k[0]) / RAD + 62 : 0);
  }

  // ---------------------------------------------------------------- the head: a stone cut to a point behind, and a flat mirror where the face was
  var RIM = [0, 7.8, 3.2, 4.4, 4.0, 0.8, 2.5, -4.2, 0, -7.4, -2.5, -4.2, -4.0, 0.8, -3.2, 4.4], hx = 0, hy = 0, hc = 1, hs = 0, yc = 1, ys = 0;
  function hp(i, w, v, d) { var X = w * yc + d * ys; PX[i] = hx + X * hc - v * hs; PY[i] = hy + X * hs + v * hc; PZ[i] = d * yc - w * ys; }       // w to his left, v up, d out of the mirror
  function mirrorSh(x, y) {
    var dx = x - hx, dy = y - hy, w = (dx * hc + dy * hs) / yc, v = dy * hc - dx * hs, d = w * 0.75 + v * 0.66, e;
    // a face, engraved in it with one line for each thing: two lids, a nose, a mouth
    e = C.calm(M.asin(M.max(-1, M.min(1, w / 4.6))) / RAD, v * 1.55, 0.3, 0, 0.6); if (e === 0) return NI[1]; if (e === 2 && M.abs(w) < 3.4) return ST[2];
    return ST[d > 4.4 ? 3 : d > 2.2 ? 5 : d > 1.6 ? 3 : d > -1.6 ? 4 : d > -2.2 ? 5 : d > -4.4 ? 3 : 2];
  }
  function backSh(x, y) { var dx = x - hx, dy = y - hy, w = (dx * hc + dy * hs) / yc; return M.abs(w) < 0.4 ? ST[2] : w < 0 ? TE[0] : PA[0]; }
  var HCR = [0.8, 7.6, 1.6, 5.4, 0.6, 3.8, 2.2, 1.4, 1.6, -1.2, 3.0, -4], HC2 = [0.6, 3.8, -1.0, 5.0, -1.4, 6.4], HC3 = [1.6, -1.2, 0.4, -5.4];
  function hseam(p, c) { var i; for (i = 0; i < p.length; i += 2) { hp(1, p[i], p[i + 1], 1.5); if (i) C.line(PX[0], PY[0], PX[1], PY[1], c); PX[0] = PX[1]; PY[0] = PY[1]; } }
  function head(K) {
    var yaw = C.near(0, 29 + K.look), i, j, k, a = K.r * RAD, front, p, z;
    hx = M.round(K.head[0] * 2) / 2; hy = M.round(K.head[1] * 2) / 2; hc = M.cos(a); hs = M.sin(a); yc = M.cos(yaw * RAD); ys = M.sin(yaw * RAD); front = yc > 0; if (M.abs(yc) < 0.16) yc = front ? 0.16 : -0.16;
    C.next(); C.cap(K.neck[0] - K.U[0], K.neck[1] - K.U[1], 2.1, hx - ys * 3 + hs * 3, hy - 3.2 * hc, 1.6, LEAD);
    if (!front) plate(false);
    for (k = 0; k < 2; k++) for (i = 0; i < 8; i++) {                 // the stone behind it, from the rim to one point
      j = (i + 1) & 7; hp(0, RIM[i * 2], RIM[i * 2 + 1], 1); hp(1, RIM[j * 2], RIM[j * 2 + 1], 1); hp(2, 0, 4.6, -8.6);
      z = (PX[1] - PX[0]) * (PY[2] - PY[0]) - (PX[2] - PX[0]) * (PY[1] - PY[0]); if (z > -0.6 || k) continue;
      pane(3, i === 6 || i === 1 ? SILVER : GREEN, i & 1 ? 0.5 : -0.2, 0, 1);
    }
    if (front) plate(true);
  }
  function plate(front) {
    var i, p = PTS[8]; for (i = 0; i < 8; i++) { hp(i, RIM[i * 2] * 1.14, RIM[i * 2 + 1] * 1.09, 1); p[i * 2] = PX[i]; p[i * 2 + 1] = PY[i]; }
    C.next(); C.poly(p, ST[1], 0, 0, 0); if (!front) { C.poly(p, backSh, 0, 0, 0); return; }
    for (i = 0; i < 8; i++) { hp(i, RIM[i * 2], RIM[i * 2 + 1], 1.5); p[i * 2] = PX[i]; p[i * 2 + 1] = PY[i]; }
    C.poly(p, mirrorSh, 0, 0, 0); hseam(HCR, AU[3]); hseam(HC2, AU[2]); hseam(HC3, AU[2]);
  }
  // the gorget: six short panes standing round the neck
  var CA = [30, 84, 132, 180, 228, 276, 330], CH_ = [2.6, 5.2, 6.4, 6.4, 5.2, 2.6];
  function collar(K, near) {
    var i, a, b, m, h, x = K.neck[0], y = K.neck[1];
    for (i = 0; i < 6; i++) {
      a = CA[i] * RAD; b = CA[i + 1] * RAD; m = a + (b - a) * (i < 3 ? 0.8 : 0.2); h = CH_[i] + OPEN;
      pt(0, x, y, M.cos(a) * 2.9, M.sin(a) * 3.7, -2.2); pt(1, x, y, M.cos(b) * 2.9, M.sin(b) * 3.7, -2.2); pt(2, x, y, M.cos(b) * 4.4, M.sin(b) * 5.2, h * 0.6); pt(3, x, y, M.cos(m) * 5, M.sin(m) * 5.8, h); pt(4, x, y, M.cos(a) * 4.4, M.sin(a) * 5.2, h * 0.6);
      if ((PZ[0] + PZ[1] + PZ[3] > 0) !== near) continue; pane(5, i === 1 ? SILVER : near ? GREEN : DEEP, near ? 0.2 : -0.2, 0, near ? 1 : 0);
    }
  }

  // ---------------------------------------------------------------- the sword: one long splinter, white where it cuts
  function blade(K) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], n = K.L * 2, i, u, k, w, bx = C.X0 + x * 2, by = C.Y0 - y * 2, st = M.abs(s) > M.abs(c), X, Y, q; if (n < 4) return; C.next();
    for (i = 3; i <= n; i++) {
      u = i / n; w = u < 0.16 ? 2 + u / 0.16 * 3 : 5 - (u - 0.16) / 0.84 * 4.4; w = M.max(1, M.round(w)); X = bx + c * i; Y = by - s * i;
      for (k = 0; k < w; k++) { q = k === 0 ? ST[5] : k === 1 ? w > 3 ? PA[3] : ST[3] : k === w - 1 ? ST[2] : u > 0.3 && u < 0.5 || u > 0.62 && u < 0.68 ? PA[2] : PA[1]; if (st) C.set(M.floor(X) + 1 - k, M.floor(Y), q); else C.set(M.floor(X), M.floor(Y) + k - 1, q); }
    }
    C.next(); C.cap(x - c * 4.4, y - s * 4.4, 0.9, x + c * 2, y + s * 2, 1.15, GRIP); C.line(x - c * 5, y - s * 5, x - c * 7.4, y - s * 7.4, ST[4]);
  }

  // ================================================================ loose and shut
  var loose = 0;
  function live(P, s, a) {
    var q = s.glass, i, v = 0, d; if (!q) q = s.glass = { o: new Float32Array(36), l: 0, t: 0, c: 0, f: -1 }; cur = q;
    d = s.time - q.t; q.t = s.time; if (!(d > 0.001)) { loose = q.l; return; }
    for (i = 0; i < 24; i++) if (i < 9 || i > 10 && i < 13 || i > 15 && i < 18 || i === 23) v += M.abs(P[i] - q.o[i]) * (i === 23 ? 0.2 : 1); for (i = 0; i < 36; i++) q.o[i] = P[i];
    v = v / d; if (v > 90) { q.c = 0.09; q.l += (M.min(1, v / 420) - q.l) * M.min(1, d * 30); } else if (q.c > 0) q.c -= d; else q.l = q.l > 0.12 ? q.l * 0.35 : 0;       // a beat, and then all of them at once
    loose = q.l;
  }

  var NOGL = { gl: 0 }, IDL = { h: [-0.6, 16.4], n: [-0.8, 28.2], b: 0.3, f: [2.6, 0], g: [-2.4, 0], a: [11.6, 24.6], s: -90, e: -1, o: [-5.6, 17], oe: -1, r: 3 };
  var SS = { gl: 0, h: [-2.4, 14.6], n: [-3.4, 26.4], b: 1.4, a: [-9.8, 38], s: 180, o: [14, 27.6], fg: 1, r: 2, q: [1.4, -0.2] }, GG = { gl: 0, h: [0, 10], n: [1.4, 20.2], a: [10.4, 13.4], s: 90, o: [10.6, 24], of: 1, r: -5 }, FF = { gl: 0, h: [-3.1, 11.8], n: [-6.2, 21.6], b: 0.6, a: [-8.8, 13.6], s: 213, l: 9, y: 146, t: -128, r: -4, o: [-3, 14] };

  var SL = { h: [1, 14.6], n: [2.4, 26.2], f: [8, 0.6], g: [-8.4, 0.6], a: [-9.4, 18], s: 180, o: [10, 17], of: 1, r: -2, y: 40, t: -8 }, GO = { h: [0, 16.4], n: [0, 28], f: [2.6, 0], g: [-2.4, 0], a: [6, 18.6], s: -74, o: [-5, 17], r: 0, y: 150, t: -285 };
  function tip(r, o) { return { h: [-0.6, 16.4], n: [-0.8, 28.2], b: 0.3, f: [2.6, 0], g: [-2.4, 0], a: [11.6, 24.6], s: -90, e: -1, o: o, oe: -1, fg: 1, r: r }; }

  G.body('k7', {
    from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 46, shoulder: 7.4, hipw: 2.4, drop: 3.2, arm: [11, 11.4], leg: [13.5, 13.5], ankle: 2, blade: 35.4, head: [8.3, 1.5],
    solid: [4.6, 3.6, 3], smearCol: [ST[5], PA[3], PA[2], PA[1]],
    cloth: [{ id: 'coat', C: COLS, N: ROWS, th: [48, 312], pin: 'neck', top: [2.8, 3.6], drop: 1, yoke: [5.8, 7.6, 4, 0.6], hem: [15, 14], len: function (t) { var b = 0.5 - 0.5 * M.cos(t * RAD); return 31 + 13 * b * b; }, mem: 0.10, air: 1.6, weight: 320, flutter: 0.4, sub: 1, col: noCol }],
    over: {                                                   // he hangs his sword from a straight arm like a plumb line, and does not move at all
      idle: [IDL, IDL],
      // he does not run: he is slid over the floor, edge on, bolt upright
      dash: [{ h: [-1, 14.8], n: [0.4, 26.4], f: [6, 0], g: [-7, 0], a: [-8, 17], s: 188, o: [4, 17], of: 1, r: 0, y: 20, t: -4 }, SL, SL, SL],
      // he measures you against the plumb line; the mirror tips over, a notch at a time
      taunt: [IDL, tip(-4, [9, 22]), tip(-4, [15, 31]), tip(-14, [15, 31]), tip(-14, [15, 31]), tip(-26, [15, 31]), tip(-26, [15, 31]), tip(-26, [15, 31]), tip(-8, [12, 26]), IDL, IDL, IDL],
      // the sword goes up like a rule, comes down like one, and he has already turned away
      victory: [IDL, { h: [0, 16.4], n: [0, 28.2], f: [2.6, 0], g: [-2.4, 0], a: [8, 24], s: 90, o: [-5.6, 17], r: 4 }, { h: [0, 16.4], n: [0, 28.2], f: [2.6, 0], g: [-2.4, 0], a: [8, 24], s: 90, o: [-5.6, 17], r: 4 }, { h: [0, 16.4], n: [0, 28], f: [3, 0], g: [-2.4, 0], a: [4, 20], s: -30, o: [-4, 18], r: 0, y: 70, t: -125 }, GO, GO]
    },
    tweak: {
      tell_S: [NOGL, { gl: 0, a: [-1, 38], s: 128 }, SS, SS, SS], tell_G: [NOGL, NOGL, GG, GG, GG], tell_F: [NOGL, NOGL, FF, FF, FF],
      strike: [{ a: [-9.8, 37.8], s: 180, q: [1.4, -0.2], o: [13, 27] }, { a: [-8, 38.6], s: 190 }], thrust: [{ y: -34, t: 34 }], parry: [{ y: -40, t: 40 }, { y: -20, t: 20 }],
      hit: [{ u: [0.7] }, { u: [0.45] }], stagger: [{ u: [0.9] }, { u: [0.8] }, { u: [0.4] }, { u: [0.3] }, { u: [0.3] }, { u: [0.3] }, { u: [0.3] }], launch: [{ u: [0.8] }, { u: [1] }], tumble: [{ u: [0.8] }, { u: [0.7] }, { u: [0.7] }, { u: [0.2] }],
      death: [{ u: [0.8] }, { u: [0.7] }, { u: [0.6] }, { u: [0.7] }, { u: [0.9] }, { u: [1.1] }, { u: [1.4] }]
    },
    live: live,
    draw: function (C, K) {
      var B = this, back = K.cos < 0; K_ = K; OPEN = M.min(1.4, loose + K.u[0]); loose = 0;
      coat(K, false, 0); if (!back) collar(K, false);
      if (!K.swN || K.sb) { arm(K, false, 0); blade(K); }
      if (!K.off) arm(K, true, 0); else arm(K, true, 1);
      if (!back) pauldron(K, true); else pauldron(K, false);
      leg(K, true); leg(K, false);
      trunk(K); seam(K, BR1, 0); seam(K, BR2, 0); seam(K, BR3, 0); seam(K, CRACK, 1);
      if (back) head(K);
      coat(K, true, 0); cur = null; if (back) { backSeam(K, BACK2, 0); backSeam(K, BACK3, 0); backSeam(K, BACK, 1); }
      if (K.swN && !K.sb) arm(K, false, 1);
      pauldron(K, back); collar(K, true); if (!back) head(K);
      if (K.off) arm(K, true, 2);
      if (K.swN && !K.sb) { blade(K); arm(K, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
