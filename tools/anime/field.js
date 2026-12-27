// The field of the merciful duel in space: sky, grass that shows every force, six lanterns, the sun. Painted into a Cam7 picture.
'use strict';
const R = RIVAL, M = Math, V = R.Cam7.V, Q = R.Pal.R7, C = R.Pal.C, N = Q.night, T = Q.teal, G = Q.gold, W = Q.wood, B = Q.bone, E = Q.ember, S = Q.steel, VI = Q.violet;
const hash = (a, b) => { const x = M.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - M.floor(x); };
// what the hour changes: sky bands from the horizon up [degrees, colour], clouds, ground, grass [shade, body, light]
const HOUR = [
  { sky: [[2, T[3]], [6, T[2]], [15, T[1]], [30, N[2]], [50, N[1]], [91, N[0]]], cloud: [T[1], T[2]], star: S[4], ground: T[0], patch: N[1], grass: [T[0], T[1], T[2]], tip: T[3], near: N[0], light: [-0.45, 0.75, 0.55] },
  { sky: [[2, E[2]], [6, C.bruiseViolet], [16, VI[1]], [30, N[2]], [50, N[1]], [91, N[0]]], cloud: [VI[1], C.bruiseViolet], star: S[3], ground: T[0], patch: N[1], grass: [N[1], T[0], T[1]], tip: T[2], near: N[0], light: [-0.4, 0.7, 0.6] },
  { sky: [[2.5, G[4]], [7, E[3]], [14, E[2]], [24, Q.cloth[2]], [38, VI[1]], [60, N[2]], [91, N[1]]], cloud: [E[3], G[4]], star: 0, ground: T[0], patch: N[1], grass: [T[0], T[1], W[2]], tip: G[3], near: N[0], light: [-0.35, 0.6, 0.72] }
];
const CLOUDS = [[-104, 9, 16, 1], [-70, 13, 22, 1.3], [-88, 24, 26, 1.8], [-128, 19, 18, 1.4], [-48, 27, 24, 1.8], [-10, 16, 26, 1.6], [30, 22, 30, 2], [80, 14, 26, 1.5], [120, 26, 30, 2], [170, 18, 24, 1.6], [-160, 30, 28, 2], [-92, 40, 34, 2.4]];
// o: hour, sun (degrees above the horizon, undefined = none), t (frames), ev: [{ x, z, t, v, w, p }] rings of force, still: 0..1 no wind, lean(x, z) -> [bx, bz], cut: frame the grass was cut at
exports.paint = (c, o) => {
  const H = HOUR[o.hour], eye = c.eye, X = c.X, Y = c.Y, Z = c.Z, t = o.t, drift = t * 0.012;
  c.rays((dx, dy, dz, x, y) => {
    if (dy < 0) {
      const d = -eye[1] / dy; let gx = eye[0] + dx * d, gz = eye[2] + dz * d; if (d > 900) return H.grass[2];
      if (o.sun !== undefined && o.sun > -3 && d > 60 && eye[1] < 90) { const az = M.atan2(dz, dx) * 57.3 + 90; if (M.abs(az) < 3.2 + M.min(9, d / 60) && hash(M.floor(gz / (3 + d / 26)), 3) > 0.4) return d > 300 ? G[4] : W[4]; }
      if (d > 330) return M.sin(gx * 0.011 + gz * 0.05) > 0.35 ? H.grass[2] : H.grass[1];
      return M.sin(gx * 0.021 + M.sin(gz * 0.03) * 1.7) + M.sin(gz * 0.045 + gx * 0.006) > 0.9 ? H.patch : H.ground;
    }
    const el = M.asin(dy) * 57.3, az = M.atan2(dz, dx) * 57.3; let i, k;
    if (o.sun !== undefined) { k = M.hypot((az + 90) * M.cos(el / 57.3), el - o.sun); if (k < 7) return k < 5.6 ? B[5] : G[5]; if (k < 10.5 && o.hour === 2) return G[4]; }
    for (i = 0; i < CLOUDS.length; i++) { const q = CLOUDS[i]; let a = az - q[0] - drift; a -= M.round(a / 360) * 360; const w = q[2] / 2; if (el < q[1] + q[3] && el > q[1] - q[3]) { const s = el > q[1] ? 0.55 + 0.2 * hash(i, 2) : 1; if (a > -w * s && a < w * (el > q[1] ? 0.75 : 1) - (el < q[1] - q[3] * 0.5 ? w * 0.4 : 0)) return el < q[1] - q[3] * 0.45 ? H.cloud[1] : H.cloud[0]; } }
    if (H.star && el > 16) { const ca = M.floor(az / 5), ce = M.floor(el / 5); if (hash(ca, ce) > 0.86) { const px = 28 / c.F; if (M.abs(az - (ca + 0.5) * 5) * M.cos(el / 57.3) < px && M.abs(el - (ce + 0.5) * 5) < px) return H.star; } }
    const e2 = el > 42 ? el : el + (hash(M.floor(az / 9), 5) > 0.5 ? 0.9 : 0) + (hash(M.floor(az / 23), 6) - 0.5) * 1.6; for (i = 0; i < H.sky.length; i++) if (e2 < H.sky[i][0]) return H.sky[i][1]; return N[0];
  });
  // the six
  [[-128, 9], [-86, 6], [-46, 8], [46, 7], [88, 9], [130, 6]].forEach(([x, q], i) => {
    const z = -150 - q * 3, s = 1.05, p = [x * 1.5, 0, z], a = V.add, dark = [N[0], N[0], N[1]], lx = p[0] + (i < 3 ? 9 : -9), sw = o.ev ? push(o, lx, z)[0] * 0.3 : 0, id = 700 + i * 40;
    c.cone(a(p, [0, 2, 0]), 8 * s, a(p, [0, 30, 0]), 5 * s, dark, id); c.cone(a(p, [0, 34, 0]), 5 * s, a(p, [0, 39, 0]), 4 * s, dark, id); c.cone(a(p, [0, 26, 1]), 2, [lx, 27, z + 2], 1.6, dark, id);
    if (!(o.out > i)) { c.cone([lx + sw, 17, z + 3], 3.4, [lx + sw, 21, z + 3], 3, [G[4], G[4], G[5]], 901); c.cone([lx, 26, z + 3], 0.8, [lx + sw, 21, z + 3], 0.8, dark, id); }
  });
  grass(c, o, H);
};
// which way and how far the grass is pushed at x, z
function push(o, x, z) {
  let bx = 0, bz = 0, k = 1 - (o.still || 0), g = M.sin(x * 0.03 - o.t * 0.16 + z * 0.013) + M.sin(x * 0.011 - o.t * 0.09); bx += (1.6 + (g > 0.9 ? 3.4 : g > 0 ? 1.2 : 0)) * k;
  for (const e of o.ev || []) { const a = o.t - e.t; if (a < 0) continue; const dx = x - e.x, dz = z - e.z, r = M.hypot(dx, dz) + 0.01, f = e.v * a, w = e.w, q = (r - f) / w; let p = q > 0 ? M.exp(-q * q * 3) : M.exp(-q * q * 0.35); p *= e.p * M.max(0, 1 - f / (e.far || 420)); bx += dx / r * p; bz += dz / r * p; }
  if (o.lean) { const l = o.lean(x, z); bx += l[0]; bz += l[1]; } return [bx, bz];
}
function grass(c, o, H) {
  const eye = c.eye, Z = c.Z, F = c.F, W2 = c.W; let i, j;
  const tuft = (x, z, s, big) => {
    const dx = x - eye[0], dy = -eye[1], dz = z - eye[2], d = dx * Z[0] + dy * Z[1] + dz * Z[2]; if (d < (o.clear === undefined ? 7 : o.clear)) return; const sx = W2 / 2 + (dx * c.X[0] + dz * c.X[2] + dy * c.X[1]) * F / d; if (sx < -30 || sx > W2 + 30) return;
    if (o.bare && o.bare(x, z)) return;
    const dist0 = d, b = push(o, x, z), h0 = hash(x, z); let h = (8 + h0 * 5) * s; if (dist0 < 75) h = M.min(h, M.max(1.5, eye[1] * (0.35 + 0.5 * h0) + dist0 * 0.06)); let cutT = o.cut === undefined ? -1 : o.t - o.cut - M.hypot(x, z) * (o.cutv || 0.04), L = M.hypot(b[0], b[1]), m = L > h * 0.95 ? h * 0.95 / L : 1, bx = b[0] * m, bz = b[1] * m; const drop = M.sqrt(M.max(0.06, 1 - (bx * bx + bz * bz) / (h * h)));
    for (let k = 0; k < big; k++) {
      const ox = (hash(x + k, z) - 0.5) * 6, oz = (hash(x, z + k) - 0.5) * 5, hh = h * (0.7 + 0.45 * hash(k, x)), w = dist0 < 60 ? 0.5 : 0.75, r = [x + ox, 0, z + oz]; let tip = [r[0] + bx * hh / h + (k - 1) * 1.1, hh * drop, r[2] + bz * hh / h], low = M.min(1, 3.4 / hh);
      const p = V.sub(r, eye), dist = V.dot(p, Z), lit = L > 6 && hash(k, z) > 0.35 || hash(x + 7, k) > 0.86, col = dist < (o.dark || 46) ? H.near : k === 0 ? H.grass[0] : lit ? H.grass[2] : H.grass[1], tc = dist < (o.dark || 46) ? H.near : lit && L > 6 ? H.tip : col;
      if (cutT > 0) { const top = tip; tip = V.mix(r, tip, low); blade(c, r, tip, w, col, col); const a = M.min(1, cutT / 13), y = M.max(0.6, (tip[1] + 2) + (cutT < 3 ? cutT * 1.6 : 4.8) - M.pow(M.max(0, cutT - 3) / 24 * 5.2, 2) * 1.6), le = hh * (1 - low), an = a * 1.5 + h0; const m0 = [tip[0] + M.min(cutT, 20) * (h0 - 0.4) * 0.5, y, tip[2] + M.min(cutT, 20) * 0.1]; blade(c, m0, [m0[0] + M.sin(an) * le, y + M.cos(an) * le * (1 - a), m0[2]], w, cutT < 12 ? H.tip : tc, cutT < 12 ? H.tip : tc); }
      else blade(c, r, tip, w, col, tc);
    }
  };
  // near: every tuft. further away: fewer, in rows
  const nr = M.min(150, 60 + eye[1] * 1.4), g = 6.5, cx = eye[0] + Z[0] * nr * 0.75, cz = eye[2] + Z[2] * nr * 0.75; for (i = M.floor((cx - nr) / g); i <= (cx + nr) / g; i++) for (j = M.floor((cz - nr) / g); j <= (cz + nr) / g; j++) { const x = (i + hash(i, j) * 0.8) * g, z = (j + hash(j, i) * 0.8) * g; if (M.hypot(x - cx, z - cz) < nr) tuft(x, z, 1, 3); }
  const g2 = 15; for (i = M.floor((eye[0] - 420) / g2); i <= (eye[0] + 420) / g2; i++) for (j = M.floor((eye[2] - 420) / g2); j <= (eye[2] + 420) / g2; j++) { const x = (i + hash(i, j + 50) * 0.9) * g2, z = (j + hash(j, i + 50) * 0.9) * g2; if (M.hypot(x - cx, z - cz) >= nr && M.hypot(x - eye[0], z - eye[2]) < 420) tuft(x, z, 1.1, 2); }
}
function blade(c, a, b, w, col, tip) {
  const p = c.project(a), q = c.project(b); if (!p || !q) return; const wp = w * c.F / p[2];
  if (wp > 1.3) { const s = [c.X[0] * w, c.X[1] * w, c.X[2] * w], m = V.mix(a, b, 0.55); m[1] += M.abs(b[1] - a[1]) * 0.12; const l = V.sub(m, V.add(s, [0, 0, 0], 0).map(v => v * 0.7)), r = V.add(m, s, 0.7); c.tri(V.sub(a, s), V.add(a, s), r, col, 900); c.tri(V.sub(a, s), r, l, col, 900); c.tri(l, r, b, tip, 900); return; }
  const n = M.max(1, M.ceil(M.max(M.abs(q[0] - p[0]), M.abs(q[1] - p[1])))); if (n > 200) return; for (let i = 0; i <= n; i++) { const t = i / n, x = M.floor(p[0] + (q[0] - p[0]) * t), y = M.floor(p[1] + (q[1] - p[1]) * t); if (x < 0 || y < 0 || x >= c.W || y >= c.H) continue; c.put(y * c.W + x, p[2] + (q[2] - p[2]) * t, t > 0.6 ? tip : col, 900); }
}
exports.HOUR = HOUR; exports.push = push; exports.hash = hash;
