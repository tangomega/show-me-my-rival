// SHOW ME MY RIVAL - Cam7: the two fighters and their place, seen from any side. A small space renderer that paints straight into the
// shown grid (180 wide, one palette index a pixel): round limbs, cloth, flat blades, heads with a drawn face. Three tones a form, hard
// edges, a dark line round every body. No blur, no blend, no half-covered pixel. Runs without a browser.
//   var c = R.Cam7.create(180, 390); c.begin(cam, light); c.cone(...); c.tri(...); c.head(...); c.end(); c.px is the picture
// Space: x right, y up, z towards the audience. Colours are indices into R.Pal.hex.
(function (R) {
  'use strict';
  var M = Math;
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return M.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  function create(W, H) {
    var N = W * H, px = new Uint8Array(N), zb = new Float32Array(N), id = new Uint16Array(N), NEAR = 2;
    var eye, X, Y, Z, F, cx = W / 2, cy = H / 2, lit, hard = 0.42, soft = -0.12, self;

    // cam: { p: [x,y,z], t: [x,y,z], roll: degrees, f: focal length in picture widths (1 = 53 degrees), dy: shift of the picture in pixels }
    function begin(cam, light) {
      var r, c, s, x, y; eye = cam.p; Z = norm(sub(cam.t, cam.p)); X = norm(cross(Z, [0, 1, 0])); Y = cross(X, Z);
      if (cam.roll) { r = cam.roll * M.PI / 180; c = M.cos(r); s = M.sin(r); x = add([X[0] * c, X[1] * c, X[2] * c], Y, s); y = add([Y[0] * c, Y[1] * c, Y[2] * c], X, -s); X = x; Y = y; }
      F = (cam.f || 1) * W; cy = H / 2 + (cam.dy || 0); cx = W / 2 + (cam.dx || 0); lit = norm(light || [-0.5, 0.7, 0.5]); zb.fill(1e9); id.fill(0); px.fill(0);
      self.X = X; self.Y = Y; self.Z = Z; self.eye = eye; self.F = F; self.lit = lit;
    }
    function view(p) { var d = sub(p, eye); return [dot(d, X), dot(d, Y), dot(d, Z)]; }
    function pt(v) { return [cx + v[0] * F / v[2], cy - v[1] * F / v[2], v[2]]; }
    function project(p) { var v = view(p); return v[2] < NEAR ? null : pt(v); }
    function put(i, z, c, n) { if (z < zb[i]) { zb[i] = z; px[i] = c; id[i] = n; } }
    function tone(d, m) { return d > hard ? m[2] : d > soft ? m[1] : m[0]; }

    // sky(dx, dy, dz) for every pixel that is not covered: called once, before the rest
    function rays(fn) {
      var x, y, i = 0, a, b, d; for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        a = (x + 0.5 - cx) / F; b = (cy - y - 0.5) / F; d = 1 / M.sqrt(1 + a * a + b * b);
        px[i] = fn((Z[0] + X[0] * a + Y[0] * b) * d, (Z[1] + X[1] * a + Y[1] * b) * d, (Z[2] + X[2] * a + Y[2] * b) * d, x, y);
      }
    }

    // a limb: from a (radius ra) to b (radius rb). m: [dark, middle, light], or a function (t along, side -1..1, d light) -> index
    function cone(a, ra, b, rb, m, n) {
      var A = view(a), B = view(b), k, x, y, dx, dy, L, t, r, d, e, nz, z, i, x0, x1, y0, y1, P, Q, r0, r1, f = typeof m === 'function', c, nx, ny, iz;
      if (A[2] < NEAR && B[2] < NEAR) return;
      if (A[2] < NEAR) { k = (NEAR - A[2]) / (B[2] - A[2]); A = mix(A, B, k); ra += (rb - ra) * k; } else if (B[2] < NEAR) { k = (NEAR - B[2]) / (A[2] - B[2]); B = mix(B, A, k); rb += (ra - rb) * k; }
      P = pt(A); Q = pt(B); r0 = ra * F / A[2]; r1 = rb * F / B[2]; dx = Q[0] - P[0]; dy = Q[1] - P[1]; L = dx * dx + dy * dy;
      x0 = M.max(0, M.floor(M.min(P[0] - r0, Q[0] - r1))); x1 = M.min(W - 1, M.ceil(M.max(P[0] + r0, Q[0] + r1))); y0 = M.max(0, M.floor(M.min(P[1] - r0, Q[1] - r1))); y1 = M.min(H - 1, M.ceil(M.max(P[1] + r0, Q[1] + r1)));
      var lx = dot(lit, X), ly = dot(lit, Y), lz = -dot(lit, Z), S = M.sqrt(L), wa, wr;
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        t = L > 0.01 ? ((x + 0.5 - P[0]) * dx + (y + 0.5 - P[1]) * dy) / L : (r0 > r1 ? 0 : 1);
        if (S > 0.1) { d = ((x + 0.5 - P[0]) * dy - (y + 0.5 - P[1]) * dx) / S; t += M.abs(d) * (r1 - r0) / L * 0.9; }
        t = t < 0 ? 0 : t > 1 ? 1 : t; r = r0 + (r1 - r0) * t; nx = x + 0.5 - P[0] - dx * t; ny = y + 0.5 - P[1] - dy * t; e = nx * nx + ny * ny; if (e >= r * r) continue;
        nx /= r; ny /= r; nz = M.sqrt(1 - nx * nx - ny * ny); iz = 1 / A[2] + (1 / B[2] - 1 / A[2]) * t; wa = (t / B[2]) / iz; wr = ra + (rb - ra) * wa; z = 1 / iz - nz * wr; i = y * W + x;
        if (z >= zb[i] || z < 0.5) continue;
        d = nx * lx - ny * ly + nz * lz;
        if (f) { c = m(wa, S > 0.1 ? (nx * dy - ny * dx) / S : 0, d); if (!c) continue; } else c = tone(d, m);
        zb[i] = z; px[i] = c; id[i] = n;
      }
    }

    // a flat piece. m: index, or [dark, middle, light] with the light of its side, or a function (u, v, d) with uv = [u0, v0, u1, v1, u2, v2]; back: the same for the other side
    function tri(a, b, c, m, n, back, uv, na, nb, nc, bias) {
      var V = [view(a), view(b), view(c)], i, k, out = [], p, q, g = uv ? [[uv[0], uv[1]], [uv[2], uv[3]], [uv[4], uv[5]]] : [[0, 0], [0, 0], [0, 0]], nn = na ? [na, nb, nc] : null, fn = norm(cross(sub(b, a), sub(c, a))), G = [], J = [];
      var dd = nn ? [dot(nn[0], lit), dot(nn[1], lit), dot(nn[2], lit)] : [dot(fn, lit), dot(fn, lit), dot(fn, lit)];
      for (i = 0; i < 3; i++) {
        p = V[i]; q = V[(i + 1) % 3]; if (p[2] >= NEAR) { out.push(p); G.push(g[i]); J.push(dd[i]); }
        if (p[2] >= NEAR !== q[2] >= NEAR) { k = (NEAR - p[2]) / (q[2] - p[2]); out.push(mix(p, q, k)); G.push([g[i][0] + (g[(i + 1) % 3][0] - g[i][0]) * k, g[i][1] + (g[(i + 1) % 3][1] - g[i][1]) * k]); J.push(dd[i] + (dd[(i + 1) % 3] - dd[i]) * k); }
      }
      if (out.length < 3) return; for (i = 0; i < out.length; i++) out[i] = pt(out[i]);
      for (i = 1; i + 1 < out.length; i++) fillTri(out[0], out[i], out[i + 1], G[0], G[i], G[i + 1], J[0], J[i], J[i + 1], m, n, back, bias || 0);
    }
    function fillTri(A, B, C, ga, gb, gc, da, db, dc, m, n, back, bias) {
      var ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), x, y, w0, w1, w2, z, i, u, v, d, c, q, front = ar < 0, x0, x1, y0, y1, ia, ib, ic; if (M.abs(ar) < 0.05) return;
      q = front || !back ? m : back; ia = 1 / A[2]; ib = 1 / B[2]; ic = 1 / C[2];
      x0 = M.max(0, M.floor(M.min(A[0], B[0], C[0]))); x1 = M.min(W - 1, M.ceil(M.max(A[0], B[0], C[0]))); y0 = M.max(0, M.floor(M.min(A[1], B[1], C[1]))); y1 = M.min(H - 1, M.ceil(M.max(A[1], B[1], C[1])));
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        w0 = ((B[0] - x - 0.5) * (C[1] - y - 0.5) - (B[1] - y - 0.5) * (C[0] - x - 0.5)) / ar; w1 = ((C[0] - x - 0.5) * (A[1] - y - 0.5) - (C[1] - y - 0.5) * (A[0] - x - 0.5)) / ar; w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue; z = 1 / (w0 * ia + w1 * ib + w2 * ic); i = y * W + x; if (z - bias >= zb[i]) continue;
        d = w0 * da + w1 * db + w2 * dc; if (!front) d = -d;
        if (typeof q === 'number') c = q; else if (typeof q === 'function') { u = (w0 * ga[0] * ia + w1 * gb[0] * ib + w2 * gc[0] * ic) * z; v = (w0 * ga[1] * ia + w1 * gb[1] * ib + w2 * gc[1] * ic) * z; c = q(u, v, d); if (!c) continue; } else c = tone(d, q);
        zb[i] = z - bias; px[i] = c; id[i] = n;
      }
    }

    // a thing shaped like an egg, with a drawn surface. B: { o: middle, f: forward, u: up, r: right (unit), s: [half forward, half up, half right] }
    // fn(f, u, r, d, inside) in -1..1 -> index, 0 = a hole: then the far wall is asked with inside = true
    function egg(B, fn, n) {
      var v = view(B.o), R0 = M.max(B.s[0], B.s[1], B.s[2]), p, r, x, y, i, a, b, rd, o = sub(eye, B.o), of, ou, or, df, du, dr, qa, qb, qc, D, t, hf, hu, hr, c, nn, k;
      if (v[2] < NEAR) return; p = pt(v); r = R0 * F / M.max(NEAR, v[2] - R0) + 1; of = dot(o, B.f) / B.s[0]; ou = dot(o, B.u) / B.s[1]; or = dot(o, B.r) / B.s[2]; qc = of * of + ou * ou + or * or - 1;
      for (y = M.max(0, M.floor(p[1] - r)); y <= M.min(H - 1, p[1] + r); y++) for (x = M.max(0, M.floor(p[0] - r)); x <= M.min(W - 1, p[0] + r); x++) {
        a = (x + 0.5 - cx) / F; b = (cy - y - 0.5) / F; rd = [Z[0] + X[0] * a + Y[0] * b, Z[1] + X[1] * a + Y[1] * b, Z[2] + X[2] * a + Y[2] * b];
        df = dot(rd, B.f) / B.s[0]; du = dot(rd, B.u) / B.s[1]; dr = dot(rd, B.r) / B.s[2]; qa = df * df + du * du + dr * dr; qb = of * df + ou * du + or * dr; D = qb * qb - qa * qc; if (D < 0) continue; D = M.sqrt(D);
        for (k = 0; k < 2; k++) {
          t = (-qb + (k ? D : -D)) / qa; if (t < NEAR) continue; i = y * W + x; if (t >= zb[i]) break; hf = of + df * t; hu = ou + du * t; hr = or + dr * t;
          nn = norm(add(add([B.f[0] * hf / B.s[0], B.f[1] * hf / B.s[0], B.f[2] * hf / B.s[0]], B.u, hu / B.s[1]), B.r, hr / B.s[2])); c = fn(hf, hu, hr, k ? -dot(nn, lit) : dot(nn, lit), !!k); if (c) { zb[i] = t; px[i] = c; id[i] = n; break; }
        }
      }
    }

    // a blade: hilt a, point b, flat side seen along w (unit), half width h. Two halves, light and dark; never thinner than a pixel
    function blade(a, b, w, h, m, n) {
      var A = view(a), B = view(b), k, P, Q, dx, dy, S, W0, wp, s, T, i, x, y, t, d, z, r, L, x0, x1, y0, y1, tw; if (A[2] < NEAR && B[2] < NEAR) return;
      if (A[2] < NEAR) A = mix(A, B, (NEAR - A[2]) / (B[2] - A[2]) + 0.001); else if (B[2] < NEAR) B = mix(B, A, (NEAR - B[2]) / (A[2] - B[2]) + 0.001);
      P = pt(A); Q = pt(B); dx = Q[0] - P[0]; dy = Q[1] - P[1]; S = M.sqrt(dx * dx + dy * dy); L = M.max(S, 0.01); W0 = [dot(w, X), dot(w, Y)]; wp = M.abs(W0[0] * dy + W0[1] * dx) / L; if (S < 1.5) wp = 1; tw = norm(cross(norm(sub(b, a)), w)); s = dot(tw, lit);
      function hw(z) { return M.max(0.72, h * wp * F / z); }
      T = M.max(hw(A[2]), hw(B[2])) + 1; x0 = M.max(0, M.floor(M.min(P[0], Q[0]) - T)); x1 = M.min(W - 1, M.ceil(M.max(P[0], Q[0]) + T)); y0 = M.max(0, M.floor(M.min(P[1], Q[1]) - T)); y1 = M.min(H - 1, M.ceil(M.max(P[1], Q[1]) + T));
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        t = ((x + 0.5 - P[0]) * dx + (y + 0.5 - P[1]) * dy) / (L * L); if (S < 1.5) t = 0.5; if (t < 0 || t > 1) continue; d = ((x + 0.5 - P[0]) * dy - (y + 0.5 - P[1]) * dx) / L; z = 1 / (1 / A[2] + (1 / B[2] - 1 / A[2]) * t); r = hw(z); k = (1 - t) * L; if (k < r * 2.6) r = M.max(0.6, k / 2.6);
        if (M.abs(d) > r) continue; i = y * W + x; if (z >= zb[i]) continue; zb[i] = z; id[i] = n; px[i] = r < 1.1 ? m[2] : d * (W0[0] * dy + W0[1] * dx) > 0 ? (r > 4 && M.abs(d) > r - M.max(1, r * 0.16) ? m[3] : m[2]) : (M.abs(s) > 0.55 ? m[1] : m[0]);
      }
    }

    // the last hand: lone pixels go, a dark line round every body and where one part passes in front of another
    function end(line, inner) {
      var x, y, i, k, o = new Uint8Array(px), a, b, D = [1, -1, W, -W], e, zc;
      for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
        i = y * W + x; a = id[i];
        if (a && a < 900) { e = 0; for (k = 0; k < 4; k++) if (id[i + D[k]] === a && px[i + D[k]] === px[i]) e++; if (!e) { b = 0; for (k = 0; k < 4; k++) if (id[i + D[k]] === a) b = px[i + D[k]]; if (b) o[i] = b; } }
      }
      px.set(o);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        i = y * W + x; a = id[i]; if (a >= 900) continue; zc = zb[i];
        for (k = 0; k < 4; k++) {
          if (k === 0 && x === W - 1 || k === 1 && x === 0 || k === 2 && y === H - 1 || k === 3 && y === 0) continue; b = id[i + D[k]]; if (!b || b >= 900 || b === a) continue; e = zc - zb[i + D[k]]; if (e <= 0) continue;
          if (M.floor(a / 40) !== M.floor(b / 40)) { o[i] = line; break; }                     // another body, or none
          if (e > 1.4) { o[i] = inner ? inner[px[i]] : line; break; }
        }
      }
      px.set(o);
    }
    return self = { W: W, H: H, px: px, zb: zb, id: id, begin: begin, view: view, project: project, rays: rays, cone: cone, tri: tri, egg: egg, blade: blade, put: put, end: end, tone: tone };
  }
  R.Cam7 = { create: create, V: { sub: sub, add: add, dot: dot, cross: cross, len: len, norm: norm, mix: mix } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
