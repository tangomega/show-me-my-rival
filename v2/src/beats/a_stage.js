// SHOW ME MY RIVAL 2.0 - Beats: the one look, and the moves of an ordinary turn.
// Two flat fighters on a poster: paper, ink, one middle tone, one accent; red is the Rival's alone. No facets, no light, no blur.
// Every exchange is a beat set by hand: a wind-up, a smear, a contact and a recoil, each one drawing that is held. A beat knows the
// stance it starts from and the one it leaves behind, so the next blow answers this one. The camera has three sizes, never the same
// twice running, and cuts on the smear.
//   var st = R.Beats.stage({ W: 180, H: 200, place: 'kiln' });
//   var r = st.play({ you: 'S', he: 'F', won: 'you', weight: 4 });   // r.sec, r.cues [{ t, name: 'wind' | 'hit' | 'land' | 'end' }]
//   st.update(dt); st.draw(g, x, y);      // or st.frame() -> { px, W, H, rgb } without a canvas
// Needs nothing else of the game. Moves live in the moves_*.js files beside this one (R.Beats.add).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, DEG = PI / 180;
  function num(a, b) { return a[0] - b[0]; }

  // ------------------------------------------------------------------ the picture: one small number a pixel, whole pixels only
  function raster(W, H) {
    var px = new Uint8Array(W * H), xs = [];
    function span(y, x0, x1, c) { if (y < 0 || y >= H) return; if (x0 < 0) x0 = 0; if (x1 > W) x1 = W; for (var i = y * W + x0, e = y * W + x1; i < e; i++) px[i] = c; }
    function poly(p, c) {
      var n = p.length >> 1, y0 = 1e9, y1 = -1e9, i, j, y, k, a, b, yc, w, x;
      for (i = 0; i < n; i++) { if (p[i * 2 + 1] < y0) y0 = p[i * 2 + 1]; if (p[i * 2 + 1] > y1) y1 = p[i * 2 + 1]; }
      y0 = M.max(0, M.floor(y0)); y1 = M.min(H - 1, M.ceil(y1));
      for (y = y0; y <= y1; y++) {
        yc = y + 0.5; xs.length = 0;
        for (i = 0, j = n - 1; i < n; j = i++) { a = p[i * 2 + 1]; b = p[j * 2 + 1]; if ((a <= yc) !== (b <= yc)) xs.push([p[i * 2] + (yc - a) / (b - a) * (p[j * 2] - p[i * 2]), a < b ? 1 : -1]); }
        xs.sort(num); for (k = 0, w = 0; k < xs.length; k++) { if (w !== 0) span(y, M.round(x), M.round(xs[k][0]), c); w += xs[k][1]; x = xs[k][0]; }
      }
    }
    function disc(cx, cy, r, c) { var y, w; for (y = M.floor(cy - r); y <= M.ceil(cy + r); y++) { w = r * r - (y + 0.5 - cy) * (y + 0.5 - cy); if (w > 0) { w = M.sqrt(w); span(y, M.round(cx - w), M.round(cx + w), c); } } }
    function rect(x, y, w, h, c) { x = M.round(x); y = M.round(y); for (var j = M.max(0, y), e = M.min(H, y + M.round(h)); j < e; j++) span(j, x, x + M.round(w), c); }
    // a stroke of whole pixels, th wide: never thinner than it says
    function line(x0, y0, x1, y1, th, c) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), i, u, o = th / 2; for (i = 0; i <= n; i++) { u = n ? i / n : 0; rect(x0 + (x1 - x0) * u - o, y0 + (y1 - y0) * u - o, th, th, c); } }
    return { W: W, H: H, px: px, poly: poly, disc: disc, rect: rect, line: line, span: span };
  }

  // ------------------------------------------------------------------ a body. Its own space: x forward, y up, the floor at 0
  // pose: { x, y: hip height (46 stands), f: 1 faces right, t: torso 90 upright (less leans forward), tw: -1..1 chest turned to us,
  //   h: head nod, af: [upper, fore] weapon arm, ab: [upper, fore] other arm or 'grip', lf, lb: [dx, h] foot from the hip's x and the
  //   floor (a third 1: from the hip, turning with the body), b: blade angle, bl: blade length, sw: degrees the blade swept to get here
  //   (a smear; b: null hides the blade, prop: 'gun' puts a short barrel in the hand along b), c: where the cloth streams (-90 hangs, 180 behind), cl: how far 0..1.4, r: the whole body turned about the hip }
  // angles: 0 forward, 90 up, -90 down, 180 back.
  var TH = 24, SH = 24, UA = 13, FA = 13, MASK = R.Mask ? R.Mask.shape : [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];
  // the Rival's bodies: one mask, six ways of being built. leg, arm, tall, wide, thick: against the plain body. reach: the weapon's length.
  // time: how long his fights hold a wind-up, a smear, a hit, a recoil (the rhythm of the whole room). cam: the size the hit likes.
  var FORMS = {
    rival:   { leg: 1, arm: 1, tall: 1, wide: 1, thick: 1, coat: 1, reach: 1, head: 'mask', spines: 1, weapon: 'blade', time: { wind: 1, smear: 1, hit: 1, rec: 1 } },
    door:    { sc: 1.3, leg: 0.86, arm: 1.1, tall: 1.12, wide: 3, thick: 1.6, coat: 0.5, reach: 1.15, head: 'mask', neck: -5, slab: 1, weapon: 'bar', time: { wind: 1.6, smear: 1, hit: 1.5, rec: 1.3 }, cam: 'wide' },      // the Nave: a door that walks, and the bar that shut it
    rope:    { sc: 1.2, hang: 132, leg: 1.2, arm: 1.6, tall: 1.05, wide: 0.55, thick: 0.6, coat: 0.4, reach: 1.25, head: 'mask', weapon: 'rope', time: { wind: 0.65, smear: 1, hit: 0.8, rec: 1.5 }, cam: 'mid' },               // the Bell Tower: knotted rope, arms too long, the head hanging
    smith:   { sc: 1.22, leg: 0.95, arm: 1.3, tall: 1.1, wide: 1.7, thick: 1.6, coat: 0.6, reach: 0.9, head: 'mask', oven: 1, weapon: 'hammer', time: { wind: 1.9, smear: 0.7, hit: 1.4, rec: 1.2 }, cam: 'close' },             // the Kiln: burnt stone, an oven for a chest; the lift is long, the drop is one drawing
    mourner: { sc: 1.15, leg: 1.3, arm: 1.05, tall: 1.12, wide: 0.8, thick: 0.8, coat: 1.7, reach: 1.1, head: 'horns', strap: 1, weapon: 'spade', time: { wind: 1.25, smear: 1, hit: 1.1, rec: 1.6 }, cam: 'wide' },                       // the Wake: tall, horned with cloth, the grave's spade
    host:    { sc: 1.4, leg: 0.8, arm: 1.15, tall: 1.2, wide: 1.5, thick: 1.2, coat: 1.1, reach: 1.2, head: 'mask', belly: 1, ruff: 1, weapon: 'ladle', time: { wind: 1.3, smear: 1, hit: 1.2, rec: 1 }, cam: 'mid' },           // the Feast: a mountain of a coat, a white ruff, and the ladle
    twin:    { sc: 1.12, leg: 1, arm: 1, tall: 1, wide: 1, thick: 1, coat: 1, reach: 1.45, head: 'hood', weapon: 'blade', time: { wind: 0.8, smear: 1, hit: 1, rec: 0.8 }, cam: 'close' }                                        // the Blood Moon: you, with his mask in your hood and a sword too long
  };
  FORMS.nave = FORMS.door; FORMS.bell = FORMS.rope; FORMS.kiln = FORMS.smith; FORMS.wake = FORMS.mourner; FORMS.feast = FORMS.host; FORMS.moon = FORMS.twin;
  function dir(a) { return [M.cos(a * DEG), M.sin(a * DEG)]; }
  function body(p, who) {
    var out = [], f = p.f || 1, r = (p.r || 0) * DEG, cr = M.cos(r), sr = M.sin(r), hy = p.y === undefined ? 46 : p.y, t = p.t === undefined ? 84 : p.t, tw = p.tw || 0, a = M.abs(tw);
    var F = who === 'rival' ? FORMS[p.form] || FORMS.rival : FORMS.rival, K = who === 'rival' ? F.thick : 1, th = TH * F.leg, sh = SH * F.leg, ua = UA * F.arm, fa = FA * F.arm;
    if (who !== 'rival') F = FORMS.rival; hy *= F.leg; var SC = (F.sc || 1) * (p.s || 1);
    var U = dir(t), V = dir(t - 90), c = p.c === undefined ? -100 : p.c, cl = (p.cl === undefined ? 1 : p.cl) * F.coat, bl = (p.bl || 44) * F.reach, k;
    function w(q) { var x = q[0], y = q[1] - hy; var wy = (hy + x * sr + y * cr) * SC; return [p.x + f * (x * cr - y * sr) * SC, F.hang ? F.hang - wy : wy]; }   // body space -> world
    function T(u, v) { u *= F.tall; v *= F.wide; return [U[0] * u + V[0] * v, hy + U[1] * u + V[1] * v]; }                                // along the torso, across it
    function add(col, pts, kind) { for (var i = 0, o = []; i < pts.length; i++) { k = w(pts[i]); o.push(k[0], k[1]); } out.push({ c: col, p: o, k: kind || 'poly' }); }
    function limb(col, A, B, wa, wb) { wa *= K; wb *= K; var dx = B[0] - A[0], dy = B[1] - A[1], l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l; add(col, [[A[0] + nx * wa, A[1] + ny * wa], [A[0] - nx * wa, A[1] - ny * wa], [B[0] - nx * wb, B[1] - ny * wb], [B[0] + nx * wb, B[1] + ny * wb]]); }
    function ik(A, B, l1, l2, fwd) { var dx = B[0] - A[0], dy = B[1] - A[1], d = M.sqrt(dx * dx + dy * dy) || 0.01, m = l1 + l2 - 0.2, g, q, e1, e2; if (d > m) { B = [A[0] + dx / d * m, A[1] + dy / d * m]; d = m; } g = M.atan2(dy, dx); q = M.acos(M.max(-1, M.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); e1 = [A[0] + M.cos(g + q) * l1, A[1] + M.sin(g + q) * l1]; e2 = [A[0] + M.cos(g - q) * l1, A[1] + M.sin(g - q) * l1]; return [(e1[0] > e2[0]) === (fwd > 0) ? e1 : e2, B]; }
    function leg(spec, off) {
      var hip = [off, hy], foot, kn, fd, n, an;
      if (spec[2]) foot = [spec[0], hy + spec[1]]; else { foot = [spec[0], spec[1] + 1.5]; if (r) { k = [foot[0], foot[1] - hy]; foot = [k[0] * cr + k[1] * sr, hy - k[0] * sr + k[1] * cr]; } }   // a foot on the floor stays there when the body turns
      kn = ik(hip, foot, th, sh, 1); an = kn[1]; kn = kn[0]; limb('ink', hip, kn, 4.2, 3.2); limb('ink', kn, an, 3.2, 1.8);
      if (!spec[2] && spec[1] < 1 && !r) add('ink', [[an[0] - 2.2, 0], [an[0] - 1.5, 3.2], [an[0] + 2, 3], [an[0] + 7.5, 0]]);
      else { fd = [an[0] - kn[0], an[1] - kn[1]]; n = M.sqrt(fd[0] * fd[0] + fd[1] * fd[1]) || 1; fd = [fd[0] / n * 0.75 + 0.6, fd[1] / n * 0.75 - 0.25]; add('ink', [[an[0] - fd[1] * 2, an[1] + fd[0] * 2], [an[0] + fd[1] * 2, an[1] - fd[0] * 2], [an[0] + fd[0] * 7.5, an[1] + fd[1] * 7.5]]); }
      return kn;
    }
    function ribbon(col, A, ang, len, wd) { var d1 = dir(ang + 14), d2 = dir(ang - 10), d3 = dir(ang + 4); add(col, [[A[0], A[1] + wd], [A[0], A[1] - wd], [A[0] + d2[0] * len * 0.55, A[1] + d2[1] * len * 0.55 - wd], [A[0] + d3[0] * len, A[1] + d3[1] * len], [A[0] + d1[0] * len * 0.5, A[1] + d1[1] * len * 0.5 + wd * 0.6]]); }
    var hip = [0, hy], neck = T(31 + (F.neck || 0), 0), sF = T(27, tw * 5 / F.wide), sB = T(27, -tw * 5 / F.wide), hd = dir(t + (p.h || 0) + (F.nod || 0)), hv = dir(t + (p.h || 0) + (F.nod || 0) - 90), head = [neck[0] + hd[0] * 7, neck[1] + hd[1] * 7];
    function Hh(u, v) { return [head[0] + hd[0] * u + hv[0] * v, head[1] + hd[1] * u + hv[1] * v]; }
    var cd = dir(c), kb, kf, eb, hb, ef, hf, bd, tip, g, i, u, ang, pts, in0;
    if (F.hang) { k = w([0, 0]); out.push({ c: 'ink', p: [k[0], k[1], k[0] - f * 6, 420], k: 'thick', w: 2 }); }   // he hangs head down in the bell rope
    // the far side first
    kb = leg(p.lb || [-12, 0], -1.5);
    if (p.ab !== 'grip') { g = p.ab || [-110, -60]; eb = [sB[0] + dir(g[0])[0] * ua, sB[1] + dir(g[0])[1] * ua]; hb = [eb[0] + dir(g[1])[0] * fa, eb[1] + dir(g[1])[1] * fa]; limb('ink', sB, eb, 3, 2.5); limb('ink', eb, hb, 2.5, 1.8);
      if (p.b2 !== undefined && p.b2 !== null) { k = w(hb); g = w([hb[0] + dir(p.b2)[0] * bl, hb[1] + dir(p.b2)[1] * bl]); out.push({ c: 'blade', p: [k[0], k[1], g[0], g[1]], k: 'blade' }); } }
    // the coat: two tails that stream, and a skirt between the knees
    add('ink', [T(6, -6), T(-1, 5), [hip[0] + cd[0] * 30 * cl + dir(c - 14)[0] * 4, hy + cd[1] * 30 * cl + dir(c - 14)[1] * 4]]);
    add('ink', [T(8, -6.5), T(-2, -1), [hip[0] + dir(c + 22)[0] * 22 * cl, hy + dir(c + 22)[1] * 22 * cl]]);
    kf = leg(p.lf || [12, 0], 1.5);
    add('ink', [T(2, -6), T(2, 6), [kf[0] + 2.5, kf[1] - 2], [kb[0] - 2.5, kb[1] - 2]]);
    // the trunk
    if (F.slab) add('ink', [T(-6, -6), T(-6, 6), T(31, 6), T(31, -6)]);                       // a door: one board, no waist
    else add('ink', [T(-1, -6), T(-1, 6), T(18, 6.5 + 2 * a), T(28, 6 + 4 * a), T(32, 2.5), T(32, -2.5), T(28, -6 - 4 * a), T(14, -5.5 - a)]);
    if (F.belly) { for (pts = [], i = 0; i < 12; i++) pts.push(T(11 + 15 * M.sin(i * PI / 6), 9.5 * M.cos(i * PI / 6))); add('ink', pts); }
    if (F.oven) { add('accent', [T(9, -1.5), T(9, 4.6), T(22, 4.6), T(22, -1.5)]); add('ink', [T(13, -1.5), T(13, 4.6), T(14.5, 4.6), T(14.5, -1.5)]); add('ink', [T(17.5, -1.5), T(17.5, 4.6), T(19, 4.6), T(19, -1.5)]); }
    if (who === 'rival') {
      // blades grown out of his back, and the sash: the only red on the page
      if (F.spines) {
        add('ink', [T(25, -4), T(20, -4), [T(34, -24)[0] + cd[0] * 3, T(34, -24)[1] + cd[1] * 3]]);
        add('ink', [T(20, -4), T(15, -4), [T(21, -29)[0] + cd[0] * 4, T(21, -29)[1] + cd[1] * 4]]);
        add('ink', [T(14, -4), T(10, -4), [T(7, -23)[0] + cd[0] * 3, T(7, -23)[1] + cd[1] * 3]]);
      }
      if (F.head === 'horns') { add('ink', [Hh(4, -6), Hh(5, -1), Hh(25, -10)]); add('ink', [Hh(5, 0), Hh(4, 5.5), Hh(25, 8)]); add('ink', [Hh(4, -6), Hh(-3, -6.5), [T(6, -9)[0] + cd[0] * 5, T(6, -9)[1] + cd[1] * 5], T(20, -5)]); }
      if (F.head === 'hood') { add('ink', [Hh(6.5, -1), Hh(0, -6.5), [Hh(4, -15)[0] + cd[0] * 3, Hh(4, -15)[1] + cd[1] * 3]]); add('ink', [Hh(-1, 6), Hh(-1, -6.5), T(21, -9 - 4 * a), T(23, 8.5 + 4 * a)]); add('ink', [Hh(7.5, 1), Hh(5, 6.5), Hh(-3, 7), Hh(-6, -5), Hh(3, -7.5)]); }
      if (F.ruff) add('mask', [[neck[0] - 9, neck[1] + 1], [neck[0] - 6, neck[1] + 4], [neck[0] + 7, neck[1] + 4], [neck[0] + 10, neck[1] + 1], [neck[0] + 6, neck[1] - 2], [neck[0] - 6, neck[1] - 2]]);
      if (F.strap) add('red', [T(27, -5.5), T(29, -3), T(5, 6.5), T(3, 4)]); else { ribbon('red', T(5, -4), c + 6, 34 * cl, 2.4); ribbon('red', T(5, -4), c - 16, 22 * cl, 1.8); }
      add('ink', [T(3, -6.5), T(3, 6.5), T(7.5, 6.5), T(7.5, -6.5)]);
      add('ink', [Hh(6.5, 0), Hh(4, 5), Hh(-2, 6), Hh(-6, 2), Hh(-5, -4), Hh(1, -6.5), Hh(5, -4)]);
      for (pts = [], i = 0; i < MASK.length; i++) pts.push(Hh(MASK[i][1] * 5 - 0.2, 2.3 + MASK[i][0] * 3.7)); add('mask', pts);          // the one mask (art/mask.js), turned to the side
    } else {
      // a hood with a point, a cowl over the shoulders, and a scarf in the one middle tone
      ribbon('you', T(29, -3), c + 10, 34 * cl, 2.6);
      add('ink', [Hh(7, 1), Hh(4, 5.5), Hh(-3, 6), Hh(-6.5, 2), Hh(-5, -5), Hh(2, -7), Hh(6, -4)]);
      add('ink', [Hh(6.5, -1), Hh(0, -6.5), [Hh(4, -15)[0] + cd[0] * 3 * cl, Hh(4, -15)[1] + cd[1] * 3 * cl]]);
      add('ink', [Hh(-1, 6), Hh(-1, -6.5), T(21, -9 - 4 * a), T(23, 8.5 + 4 * a)]);
      add('you', [Hh(-2.5, 4.5), Hh(-2.5, -5), T(22.5, -7.5 - 4 * a), T(24.5, 7 + 4 * a)]);        // the pale mantle: the one thing on the page that is only you
      add('paper', [Hh(2.6, 4.4), Hh(-2.6, 5), Hh(-3.6, 2.6), Hh(1.2, 1.8)]);                // the dark in the hood, cut out of it
      add('ink', [Hh(1.6, 4.2), Hh(-2.2, 4.6), Hh(-2.8, 3.2), Hh(0.8, 2.8)]);
    }
    // the weapon arm, last and in front
    g = p.af || [-60, 10]; ef = [sF[0] + dir(g[0])[0] * ua, sF[1] + dir(g[0])[1] * ua]; hf = [ef[0] + dir(g[1])[0] * fa, ef[1] + dir(g[1])[1] * fa];
    if (p.ab === 'grip') { bd = dir(p.b === undefined ? 60 : p.b); k = ik(sB, [hf[0] - bd[0] * 3.5, hf[1] - bd[1] * 3.5], ua, fa + 1, -1); limb('ink', sB, k[0], 3, 2.5); limb('ink', k[0], k[1], 2.5, 1.8); }
    limb('ink', sF, ef, 3.2, 2.6); limb('ink', ef, hf, 2.6, 2);
    if (p.b !== undefined && p.b !== null) {
      bd = dir(p.b); tip = [hf[0] + bd[0] * bl, hf[1] + bd[1] * bl];
      if (p.sw) {                                                                            // the smear: everywhere the edge has been since the last drawing
        pts = []; in0 = [];
        for (i = 0; i <= 10; i++) { u = i / 10; ang = p.b - p.sw * (1 - u); g = dir(ang); pts.push([hf[0] + g[0] * bl, hf[1] + g[1] * bl]); k = bl * (0.94 - 0.8 * u * u); in0.unshift([hf[0] + g[0] * k, hf[1] + g[1] * k]); }
        add('edge', pts.concat(in0), 'smear'); add('blade', pts.concat(in0));
      }
      if (p.prop === 'gun') { tip = [hf[0] + bd[0] * 10, hf[1] + bd[1] * 10]; k = w([hf[0] - bd[0] * 1.5, hf[1] - bd[1] * 1.5]); g = w(tip); out.push({ c: 'ink', p: [k[0], k[1], g[0], g[1]], k: 'hilt' }); k = w(hf); g = w([hf[0] + bd[1] * 4.5 - bd[0] * 1.5, hf[1] - bd[0] * 4.5 - bd[1] * 1.5]); out.push({ c: 'ink', p: [k[0], k[1], g[0], g[1]], k: 'hilt' }); out.hand = w(hf); out.tip = w(tip); out.chest = w(T(20, 0)); out.head = w(head); return out; }
      if (who === 'rival' && F.weapon !== 'blade' && !p.prop) {
        var nb = [-bd[1], bd[0]], at = function (u, v) { return [hf[0] + bd[0] * u + nb[0] * v, hf[1] + bd[1] * u + nb[1] * v]; }, lit = function (q) { for (var o = [], j = 0, e; j < q.length; j++) { e = w(q[j]); o.push(e[0], e[1]); } out.push({ c: 'blade', p: o, k: 'lit' }); }, shaft = function (u0, u1, wd, col) { var e = w(at(u0, 0)), e2 = w(at(u1, 0)); out.push({ c: col || 'ink', p: [e[0], e[1], e2[0], e2[1]], k: 'thick', w: wd }); };
        if (F.weapon === 'bar') { lit([at(-bl * 0.35, -2.6), at(-bl * 0.35, 2.6), at(bl, 2.6), at(bl, -2.6)]); shaft(bl * 0.78, bl * 0.86, 7); shaft(-bl * 0.3, -bl * 0.24, 7); }
        else if (F.weapon === 'hammer') { shaft(-6, bl, 2.2); lit([at(bl - 6, -9), at(bl - 6, 9), at(bl + 6, 9), at(bl + 6, -9)]); }
        else if (F.weapon === 'spade') { shaft(-8, bl - 8, 1.8); lit([at(bl - 10, -4.5), at(bl - 10, 4.5), at(bl - 1, 4), at(bl + 4, 0), at(bl - 1, -4)]); }
        else if (F.weapon === 'ladle') { shaft(-6, bl - 4, 1.8); for (pts = [], i = 0; i < 10; i++) pts.push(at(bl + 5.5 * M.cos(i * PI / 5), 5.5 * M.sin(i * PI / 5))); lit(pts); }
        else if (F.weapon === 'rope') { k = (p.sw ? 0 : 1) * bl * 0.22; g = [at(0, 0), at(bl * 0.35, -k), at(bl * 0.7, k * 0.6), at(bl, -k * 0.3)]; for (i = 0; i < 3; i++) { var e0 = w(g[i]), e1 = w(g[i + 1]); out.push({ c: 'blade', p: [e0[0], e0[1], e1[0], e1[1]], k: 'blade' }); } lit([at(bl - 3, -3), at(bl - 3, 3), at(bl + 3, 3), at(bl + 3, -3)]); }
        out.hand = w(hf); out.tip = w(tip); out.chest = w(T(20, 0)); out.head = w(head); out.side = w(T(12, 5)); out.back = w(T(18, -5)); out.arm = w(ef);
        return out;
      }
      k = w(hf); g = w(tip); out.push({ c: 'blade', p: [k[0], k[1], g[0], g[1]], k: 'blade' });
      k = w([hf[0] - bd[0] * 4, hf[1] - bd[1] * 4]); g = w([hf[0] + bd[0] * 1.5, hf[1] + bd[1] * 1.5]); out.push({ c: 'ink', p: [k[0], k[1], g[0], g[1]], k: 'hilt' });
    }
    out.hand = w(hf); out.tip = tip ? w(tip) : out.hand; out.chest = w(T(20, 0)); out.head = w(head); out.side = w(T(12, 5)); out.back = w(T(18, -5)); out.arm = w(ef);
    return out;
  }

  // ------------------------------------------------------------------ places: three values and one accent, one large thing each
  var PLACES = {
    // the hunt's steps: bone sky, the red sun, a stair of ink going up out of the picture
    steps: {
      pal: { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#c8141c', edge: '#141112' },
      back: function (d, cam) {
        var i, x; d.fill('paper'); d.disc(40, 132, 78, 'accent', 0.25);
        for (i = 0; i < 9; i++) { x = -260 + i * 46; d.box(x, i * 15 - 8, 46 * (9 - i) + 400, 15, 'mid', 0.5); }
        d.floor('ink');
      }
    },
    // the Kiln: the fire is the only light. A wall lit by it, the mouth of the oven, blades hanging above
    kiln: {
      form: 'kiln',
      pal: { you: '#ffffff', paper: '#e8a445', mid: '#b5601f', ink: '#190d0a', blade: '#ffffff', mask: '#fff3d6', red: '#c8141c', accent: '#fff1b8', edge: '#190d0a' },
      back: function (d, cam) {
        var i; d.fill('paper');
        d.box(-74, 0, 148, 96, 'mid', 0.4); d.disc(0, 96, 74, 'mid', 0.4); d.box(-52, 0, 104, 84, 'accent', 0.4); d.disc(0, 84, 52, 'accent', 0.4);
        for (i = 0; i < 16; i++) d.tri(-230 + i * 31 + (i * 37 % 11), 400, -224 + i * 31 + (i * 37 % 11), 400, -227 + i * 31 + (i * 37 % 11), 196 + (i * 53 % 44), 'ink', 0.4);
        d.floor('ink');
      }
    },
    // bare paper, for looking at poses
    paper: { pal: { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#c8141c', edge: '#141112' }, back: function (d) { d.fill('paper'); d.floor('ink'); } }
  };
  var KEYS = ['paper', 'mid', 'ink', 'blade', 'mask', 'red', 'accent', 'edge', 'you'];

  // the one impact drawing of a scene, set by hand in a square of -1..1: a cut that opens, and the splinters it throws. No star.
  var IMPACT = {
    cut: [['edge', [-1.5, 0.02, -0.5, 0.2, 0.3, 0.3, 1.6, 0.06, 0.4, -0.26, -0.6, -0.16]], ['blade', [-1.25, 0.02, -0.5, 0.12, 0.3, 0.2, 1.35, 0.06, 0.4, -0.17, -0.6, -0.09]],
      ['edge', [0.5, 0.36, 0.72, 0.4, 1.0, 0.95]], ['edge', [-0.1, 0.34, 0.1, 0.36, 0.05, 0.8]], ['edge', [0.2, -0.3, 0.45, -0.3, 0.75, -0.9]], ['edge', [-0.7, -0.22, -0.5, -0.24, -0.85, -0.6]]],
    block: [['edge', [-0.2, 1.3, 0.3, 0.3, 0.05, 0.25, 0.5, -0.3, 0.1, -0.3, 0.3, -1.3, -0.4, -0.1, -0.1, -0.05, -0.6, 0.5, -0.25, 0.5]], ['blade', [-0.17, 0.95, 0.18, 0.3, -0.1, 0.22, 0.32, -0.22, -0.05, -0.22, 0.18, -0.95, -0.25, -0.12, 0.05, -0.08, -0.4, 0.42, -0.1, 0.42]],
      ['edge', [0.6, 0.5, 0.75, 0.4, 1.3, 0.8]], ['edge', [0.65, -0.45, 0.8, -0.6, 1.3, -0.7]]]
  };

  // ------------------------------------------------------------------ stances, as the left fighter stands in them (the right one is its mirror)
  var STANCE = {
    A: { x: -60, y: 43, f: 1, t: 80, tw: 0.3, af: [-70, -20], ab: 'grip', b: 35, lf: [14, 0], lb: [-13, 0], c: -110, cl: 0.9 },      // apart, on guard
    B: { x: -31, y: 41, f: 1, t: 76, tw: 0.5, af: [10, 60], ab: 'grip', b: 56, lf: [15, 0], lb: [-15, 0], c: -130, cl: 1 },        // in the bind, blades crossed
    C: { x: -26, y: 44, f: -1, t: 84, tw: -0.4, af: [-95, -70], ab: [-80, -100], b: -62, lf: [10, 0], lb: [-10, 0], c: -70, cl: 0.9 } // past each other, back to back
  };
  var MOVES = [];
  function add(list) { for (var i = 0; i < list.length; i++) MOVES.push(list[i]); }
  function flip(p, m) { if (m > 0) return p; var q = {}, k; for (k in p) q[k] = p[k]; q.x = -p.x; q.f = -(p.f || 1); return q; }
  function stancePose(name, left) { return left ? STANCE[name] : flip(STANCE[name], -1); }

  function placeName(p) { var n = String(p && typeof p === 'object' ? p.look || p.id || p.name || '' : p || '').toLowerCase(); return n.indexOf('kiln') >= 0 ? 'kiln' : n.indexOf('paper') >= 0 ? 'paper' : 'steps'; }
  var SIZES = { wide: 0.7, mid: 1, close: 1.4 }, SIZE_NAMES = ['wide', 'mid', 'close'];

  function stage(o) {
    o = o || {};
    var W = o.W || 180, H = o.H || 200, ras = raster(W, H), place = o.place && o.place.back && o.place.pal ? o.place : PLACES[placeName(o.place)] || PLACES.steps, pal = {}, rgb = [], i;
    for (i = 0; i < KEYS.length; i++) { pal[KEYS[i]] = i + 1; rgb[i + 1] = hex(place.pal[KEYS[i]] || (KEYS[i] === 'you' ? place.pal.mask : place.pal.ink)); } rgb[0] = [0, 0, 0];
    for (i in place.pal) if (!pal[i]) { rgb.push(hex(place.pal[i])); pal[i] = rgb.length - 1; }   // a place may bring more colours of its own (a second ground behind a tear)
    var spare = null;
    var st = { name: 'A', youLeft: true, streak: 0, who: 0 }, tl = null, time = 0, shown = -1, dirty = true, size = 'mid', seed = o.seed || 7, cam = { x: 0, y: 40, z: SIZES.mid }, idleT = 0, canvas = null, img = null, drawn = 0;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    function hex(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }

    // world -> picture. The floor of the world is y = 0; depth k < 1 moves and grows less (far things)
    function sx(x, k) { return W / 2 + (x - cam.x * (k || 1)) * (k ? 1 + (cam.z - 1) * k : cam.z) + cam.sx; }
    function sy(y, k) { var z = k ? 1 + (cam.z - 1) * k : cam.z; return H * 0.56 - (y - (k ? 40 + (cam.y - 40) * k : cam.y)) * z + cam.sy; }
    var D = {
      fill: function (c) { ras.px.fill(pal[c]); },
      box: function (x, y, w, h, c, k) { var z = k ? 1 + (cam.z - 1) * k : cam.z; ras.rect(sx(x, k), sy(y + h, k), w * z, h * z + 1, pal[c]); },
      disc: function (x, y, r, c, k) { ras.disc(sx(x, k), sy(y, k), r * (k ? 1 + (cam.z - 1) * k : cam.z), pal[c]); },
      tri: function (x0, y0, x1, y1, x2, y2, c, k) { ras.poly([sx(x0, k), sy(y0, k), sx(x1, k), sy(y1, k), sx(x2, k), sy(y2, k)], pal[c]); },
      poly: function (p, c, k) { for (var q = [], j = 0; j < p.length; j += 2) q.push(sx(p[j], k), sy(p[j + 1], k)); ras.poly(q, pal[c]); },
      floor: function (c) { var y = M.round(sy(0)); if (y < H) ras.rect(0, y, W, H - y, pal[c]); },
      line: function (x0, y0, x1, y1, th, c) { ras.line(sx(x0), sy(y0), sx(x1), sy(y1), M.max(1, M.round(th * cam.z)), pal[c]); },   // for a place's `over`
      W: W, H: H, pal: pal, X: sx, Y: sy, raw: function () { return ras; },
      px: function () { return ras.px; },
      // draws fn() on a second sheet of the same size and gives back its pixels, so a place can lay one ground into another
      layer: function (fn) { var keep = ras, out; ras = spare || (spare = raster(W, H)); fn(); out = ras.px; ras = keep; return out; }
    };
    var tagged = o.tag !== false, anchors = null, dressed = {}, blades = { you: 1, he: 1 }, form = FORMS[o.form || o.body] ? o.form || o.body : (place.form && FORMS[place.form] ? place.form : 'rival'), wounds = [];
    function shaped(p) { if (form === 'rival' || p.form) return p; var q = Object.assign({}, p); q.form = form; return q; }
    // what the last ending left on him: a shape cut out of the body at one of its anchors, in every drawing
    function scar(b) { for (var j = 0, v, a2, s2; j < wounds.length; j++) { v = wounds[j]; a2 = b[v.at] || b.chest; s2 = (v.size || 5); if (v.k === 'hole') ras.disc(sx(a2[0]), sy(a2[1]), s2 * cam.z * 0.6, pal[v.c || 'paper']); else ras.poly([sx(a2[0] - s2), sy(a2[1] - s2 * 0.9), sx(a2[0] - s2 * 0.2), sy(a2[1] + s2 * 0.3), sx(a2[0] + s2), sy(a2[1] + s2 * 0.9), sx(a2[0] + s2 * 0.3), sy(a2[1] - s2 * 0.2)], pal[v.c || 'paper']); } }
    // how many blades a fighter holds: 0 an empty hand, 2 a second one in the other hand
    function armed(p, n) { if (n === 1) return p; var q = Object.assign({}, p); if (p.ab === 'grip' || !p.ab) q.ab = n ? [-128, -84] : [-100, -72]; if (n) q.b2 = p.b2 === undefined ? (p.b === undefined || p.b === null ? -60 : p.b - 104) : p.b2; else { q.b = null; q.sw = 0; } return q; }
    function put(shapes, map) {
      var j, s, q, n, th = M.max(2, M.round(2.1 * cam.z));
      for (j = 0; j < shapes.length; j++) {
        s = shapes[j];
        if (s.k === 'blade') { ras.line(sx(s.p[0]), sy(s.p[1]), sx(s.p[2]), sy(s.p[3]), th + 2, pal.edge); ras.line(sx(s.p[0]), sy(s.p[1]), sx(s.p[2]), sy(s.p[3]), th, pal.blade); continue; }
        if (s.k === 'hilt') { ras.line(sx(s.p[0]), sy(s.p[1]), sx(s.p[2]), sy(s.p[3]), th + 2, pal[map && map.ink || 'ink']); continue; }
        for (q = [], n = 0; n < s.p.length; n += 2) q.push(sx(s.p[n]), sy(s.p[n + 1]));
        if (s.k === 'thick') { ras.line(sx(s.p[0]), sy(s.p[1]), sx(s.p[2]), sy(s.p[3]), M.max(2, M.round(s.w * cam.z)), pal[map && map[s.c] || s.c]); continue; }
        if (s.k === 'lit') { ras.poly(q, pal.blade); for (n = 0; n < q.length; n += 2) ras.line(q[n], q[n + 1], q[(n + 2) % q.length], q[(n + 3) % q.length], 1, pal.edge); continue; }
        if (s.k === 'smear') { for (n = 0; n < q.length; n += 2) ras.line(q[n], q[n + 1], q[(n + 2) % q.length], q[(n + 3) % q.length], 3, pal.edge); continue; }
        ras.poly(q, pal[map && map[s.c] || s.c]);
      }
    }
    function impact(kind, x, y, s, ang) {
      var L = IMPACT[kind] || IMPACT.cut, j, n, q, c = M.cos(ang * DEG), sn = M.sin(ang * DEG), p;
      for (j = 0; j < L.length; j++) { p = L[j][1]; for (q = [], n = 0; n < p.length; n += 2) q.push(sx(x + (p[n] * c - p[n + 1] * sn) * s), sy(y + (p[n] * sn + p[n + 1] * c) * s)); ras.poly(q, pal[L[j][0]]); }
    }
    // one drawing: { you: pose, he: pose, cam: {x, y, z}, fx: { lines, hit: [x, y, size, angle, kind], inv, dust: [x, dir], shake: [x, y] }, front: 'you' | 'he' }
    function render(dr) {
      var a, b, j, y, n, fx = dr.fx || {}, px = ras.px;
      if (place.pose && !dr.back) dr = place.pose(dr) || dr;                                              // a place may change how the two stand in every drawing (the liar's rooms)
      cam = { x: dr.cam.x, y: dr.cam.y, z: dr.cam.z * (place.zoom && !dr.back ? place.zoom : 1), sx: fx.shake ? fx.shake[0] : 0, sy: fx.shake ? fx.shake[1] : 0 };
      if (dr.back) dr.back(D, cam, dr); else place.back(D, cam);
      if (dr.under) dr.under(D, cam, dr);
      if (fx.lines) for (j = 0; j < 9; j++) { y = M.round(H * (0.1 + 0.085 * j) + (j * 37 % 9)); n = 30 + (j * 53 % 70); ras.rect(fx.lines > 0 ? (j * 71 % 60) : W - n - (j * 71 % 60), y, n, 1 + (j % 3 === 0 ? 1 : 0), pal.ink); }
      var HIDE = dr.hide || {}, staged = !!dr.back;
      a = body(shaped(apart(dr.raw ? dr.he : armed(place.bare && place.bare() ? Object.assign({}, dr.he, { b: null, sw: 0 }) : dr.he, blades.he))), 'rival'); anchors = a; b = body(apart(dr.raw ? dr.you : armed(place.bareYou && place.bareYou() ? Object.assign({}, dr.you, { b: null, sw: 0 }) : dr.you, blades.you)), 'you');   // place.bare() / place.bareYou(): no sword in that hand (the hunt's bare hands)
      if (place.under && !staged) place.under(D, { he: a, you: b, cam: cam });                 // and behind them (a coffin on a back)
      if (HIDE.he) a.length = 0; if (HIDE.you) b.length = 0;
      if (dr.front === 'he') { put(b, dressed.you); put(a, dressed.he); if (!HIDE.he) scar(a); put(b.filter(function (s2) { return s2.c === 'you'; }), dressed.you); } else { put(a, dressed.he); if (!HIDE.he) scar(a); put(b, dressed.you); }   // the pale mantle is never covered, whoever is in front
      if (dr.tag) { j = b.head; n = M.max(3, M.round(3.2 * cam.z)); y = sy(j[1] + 15); ras.poly([sx(j[0]) - n - 1.5, y - n - 2.5, sx(j[0]) + n + 1.5, y - n - 2.5, sx(j[0]), y + 2.5], pal.paper); ras.poly([sx(j[0]) - n, y - n - 1, sx(j[0]) + n, y - n - 1, sx(j[0]), y], pal.ink); }   // which of the two is you
      if (place.over && !staged) place.over(D, { he: a, you: b, cam: cam });                             // a place may draw over the two bodies, in the same pixels (the sash)
      if (dr.over) dr.over(D, cam, dr);
      if (fx.dust) for (j = 0; j < fx.dust.length; j += 2) D.poly([fx.dust[j], 0, fx.dust[j] + fx.dust[j + 1] * 16, 0, fx.dust[j] + fx.dust[j + 1] * 20, 7, fx.dust[j] + fx.dust[j + 1] * 9, 3], 'ink');
      if (fx.hit) impact(fx.hit[4], fx.hit[0], fx.hit[1], fx.hit[2], fx.hit[3] || 0);
      if (fx.inv) for (j = 0; j < px.length; j++) px[j] = px[j] === pal.ink ? pal.paper : px[j] === pal.paper || px[j] === pal.mid ? pal.ink : px[j];
      drawn++;
    }
    var locked = null;
    function apart(p) { if (!locked || !locked.gap) return p; var q = Object.assign({}, p); q.x = p.x + locked.gap / 2 * M.max(-1, M.min(1, p.x / 30)); return q; }
    function camFor(sz, dr, at) {
      if (locked) return { x: 0, y: locked.y === undefined ? (locked.size === 'wide' ? 56 : 46) : locked.y, z: locked.z || SIZES[locked.size] || SIZES.wide };
      var mx = (dr.you.x + dr.he.x) / 2, gap = M.abs(dr.you.x - dr.he.x), z = SIZES[sz], fit = (W - 8) / (gap + 78);
      if (sz === 'close') { z = M.max(1.12, M.min(z, fit)); return { x: at ? (at[0] + mx) / 2 : mx, y: at ? M.max(40, M.min(60, at[1])) : 50, z: z }; }   // never so near that one of them leaves the picture
      if (sz === 'wide') return { x: mx * 0.6, y: 56, z: z };
      return { x: mx * 0.85, y: 46, z: M.min(z, M.max(0.84, fit)) };
    }
    function nextSize(want) { var c = [], j; for (j = 0; j < 3; j++) if (SIZE_NAMES[j] !== size) c.push(SIZE_NAMES[j]); size = want && want !== size ? want : c[rnd() < 0.5 ? 0 : 1]; return size; }

    function pick(cls, from, not) { var c = [], j; for (j = 0; j < MOVES.length; j++) if (MOVES[j].cls === cls && MOVES[j].from === from && MOVES[j] !== not) c.push(MOVES[j]); return c.length ? c[M.floor(rnd() * c.length) % c.length] : null; }
    var CLS = { S: 'SF', F: 'FG', G: 'GS' };

    // lay one move on the timeline. winner: 'you' | 'he'. Moves are written with the winner starting on the left.
    function lay(mv, winner, weight, t0, cues, last, hitAt) {
      var wLeft = (winner === 'you') === st.youLeft, m = wLeft ? 1 : -1, j, f, dr, d, sz = size, cut = false, at, hitT = null, pre = 0, stretch, wt = M.min(9, weight);
      for (j = 0; j < mv.fr.length && mv.fr[j].k !== 'hit'; j++) pre += mv.fr[j].d * (mv.fr[j].k === 'wind' ? 1 + wt * 0.06 : 1);
      stretch = hitAt && hitAt > pre ? hitAt - pre : 0;                                       // the wind-up is held until the music is ready
      for (j = 0; j < mv.fr.length; j++) {
        f = mv.fr[j]; d = f.d * (mv.cls === 'SIG' ? 1 : FORMS[form].time[f.k] || 1); if (f.k === 'wind') { d = d * (1 + wt * 0.06) + stretch; stretch = 0; if (!cues.wound) { cues.push({ t: t0, name: 'windup' }); cues.wound = 1; } }
        dr = { fx: {}, k: f.k, front: winner === 'you' ? 'you' : 'he' };
        dr[winner] = flip(f.W, m); dr[winner === 'you' ? 'he' : 'you'] = flip(f.L, m);
        if (f.front === 'L') dr.front = winner === 'you' ? 'he' : 'you';
        at = f.at ? [f.at[0] * m, f.at[1]] : null;
        if (f.k === 'smear' && !cut) { sz = nextSize(f.size || (weight >= 6 ? 'close' : FORMS[form].cam || null)); cut = true; }
        if (f.size && f.k !== 'smear') sz = size = f.size;
        if (f.lines) dr.fx.lines = f.lines * m;
        if (f.dust) { dr.fx.dust = []; for (i = 0; i < f.dust.length; i += 2) dr.fx.dust.push(f.dust[i] * m, f.dust[i + 1] * m); }
        if (f.k === 'hit') {
          hitT = t0; cues.push({ t: t0, name: 'hit' }); d *= 1 + wt * 0.08 + (last ? 0.8 : 0);
          if (f.hit) dr.fx.hit = [f.hit[0] * m, f.hit[1], (f.hit[2] || 16) * (0.8 + wt * 0.06), m > 0 ? (f.hit[3] || 0) : 180 - (f.hit[3] || 0), f.hit[4] || 'cut'];
          at = at || (f.hit ? [f.hit[0] * m, f.hit[1]] : null);
          dr.cam = camFor(sz, dr, at);
          if (weight >= 5 || last) tl.push({ t: t0, dr: { you: dr.you, he: dr.he, cam: dr.cam, front: dr.front, fx: { hit: dr.fx.hit, inv: 1 } } }), t0 += 0.07;   // one drawing with paper and ink changed over. One.
          dr.fx.shake = [m * -(2 + M.min(4, wt >> 1)), 1]; tl.push({ t: t0, dr: dr }); t0 += 0.07;
          dr = { you: dr.you, he: dr.he, cam: dr.cam, front: dr.front, fx: { hit: dr.fx.hit } }; tl.push({ t: t0, dr: dr }); t0 += M.max(0.05, d - 0.07); continue;
        }
        if (tagged && (f.k === 'land' || j === 0)) dr.tag = true;
        dr.cam = camFor(sz, dr, at); tl.push({ t: t0, dr: dr }); t0 += d;
        if (f.k === 'land') cues.push({ t: t0 - d, name: 'land' });
      }
      if (mv.swap && !o.swaps) {                                                              // they have changed sides: both wheel round and go through once more, so each lands on his own side again
        var RT = [[0.13, { x: 30, f: -1, y: 36, t: 64, tw: 0.8, af: [-150, -162], ab: [-60, -30], b: -172, bl: 38, lf: [14, 0], lb: [-14, 0], c: -20, cl: 1 }, null],
                  [0.09, { x: -5, f: -1, y: 34, t: 50, tw: 0.2, af: [-16, -8], ab: [172, 164], b: -6, lf: [24, 0], lb: [-24, 3], c: 178, cl: 1.4 }, null],
                  [0.2, STANCE.C, [26, -1, -26, 1]]];
        for (j = 0; j < RT.length; j++) {
          dr = { fx: {}, k: 'back', front: winner }; dr[winner] = flip(RT[j][1], m); dr[winner === 'you' ? 'he' : 'you'] = flip(Object.assign({}, RT[j][1], { x: -RT[j][1].x, f: -RT[j][1].f, y: RT[j][1].y + 2 }), m);
          if (RT[j][2]) { dr.fx.dust = [RT[j][2][0] * m, RT[j][2][1] * m, RT[j][2][2] * m, RT[j][2][3] * m]; dr.tag = tagged; }
          dr.cam = camFor(sz, dr); tl.push({ t: t0, dr: dr }); t0 += RT[j][0];
        }
        st.name = 'C'; return t0;
      }
      if (mv.swap) st.youLeft = !st.youLeft; st.name = mv.to;
      return t0;
    }

    // o: { you: 'S'|'G'|'F', he: ..., won: 'you'|'he'|'none', weight: 1..9, last: bool, hitAt: seconds until the music's next accent, chain: true|false }
    function play(q) {
      var cues = [], t = 0, w = q.won === 'he' ? 'he' : 'you', weight = q.weight || 2, same = q.you === q.he, mv, mv2, chain;
      tl = []; time = 0; shown = -1; custom = null;
      if (q.won === 'none' || !q.won) { st.streak = 0; mv = pick('T', st.name); t = lay(mv, 'you', 1, t, cues, false, q.hitAt); }
      else {
        st.streak = st.who === w ? st.streak + 1 : 1; st.who = w; chain = q.chain === undefined ? st.streak % 3 === 0 : q.chain;
        if (same) { mv = pick('T', st.name); t = lay(mv, w, 1, t, [], false, 0); }            // the same blow from both: they lock, and one comes through
        mv = null; if (w === 'he' && (q.signature || (q.signature !== false && (weight >= 5 || q.last)))) for (i = 0; i < MOVES.length; i++) if (MOVES[i].cls === 'SIG' && FORMS[MOVES[i].form] === FORMS[form] && (!MOVES[i].on || MOVES[i].on === q.he)) mv = MOVES[i];   // his body's own move, for his heavy blows
        if (mv) chain = false; else mv = pick(CLS[q[w]], st.name);
        t = lay(mv, w, weight, t, cues, q.last && !chain, same ? 0 : q.hitAt);
        if (chain && !same) { mv2 = pick(CLS[q[w] === 'S' ? 'F' : q[w] === 'F' ? 'G' : 'S'], st.name) || pick(CLS[q[w]], st.name); t = lay(mv2, w, weight, t - 0.08, cues, q.last, 0); }
      }
      cues.push({ t: t, name: 'end' }); tl.end = t; dirty = true;
      return { sec: t, cues: cues, moves: [mv && mv.id, mv2 && mv2.id] };
    }
    function idleDrawing() {
      var k = M.floor(idleT / 0.55) % 2, a = stancePose(st.name, st.youLeft), b = stancePose(st.name, !st.youLeft), dr;
      if (k) { a = Object.assign({}, a, { c: a.c + 8, y: a.y - 1 }); b = Object.assign({}, b, { c: b.c + 8, y: b.y - 1 }); }
      if (held.you) a = Object.assign({ x: a.x, f: a.f }, HELD[held.you]); if (held.he) b = Object.assign({ x: b.x, f: b.f }, HELD[held.he]);
      dr = { you: a, he: b, fx: {}, tag: tagged }; dr.cam = camFor(size, dr); return dr;
    }
    function update(dt) {
      var j, n;
      if (place.update && place.update(dt)) dirty = true;                                     // a place that moves by itself says so
      if (tl) { time += dt; for (n = -1, j = 0; j < tl.length; j++) if (tl[j].t <= time) n = j; if (time >= tl.end) { tl = null; idleT = 0; dirty = true; } else if (n !== shown) { shown = n; dirty = true; } }
      else { j = M.floor(idleT / 0.55); idleT += dt; if (M.floor(idleT / 0.55) !== j) dirty = true; }
    }
    function frame() { if (dirty) { render(custom ? custom : tl && shown >= 0 ? tl[shown].dr : idleDrawing()); dirty = false; } return { px: ras.px, W: W, H: H, rgb: rgb }; }
    function draw(g, x, y) {
      var px = ras.px, d, j, c, was = dirty; frame();
      if (!canvas) { canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); canvas.width = W; canvas.height = H; img = canvas.getContext('2d').createImageData(W, H); was = true; }
      if (was) { d = img.data; for (j = 0; j < px.length; j++) { c = rgb[px[j]]; d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; } canvas.getContext('2d').putImageData(img, 0, 0); }
      g.drawImage(canvas, x || 0, y || 0);
    }
    // a held pose outside a move: 'down', 'kneel', 'rise' (back to the stance). who: 'you' | 'he'
    var HELD = { down: { y: 7, t: 172, tw: 0.2, af: [170, 150], ab: [-160, -170], b: 160, lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 }, kneel: { y: 24, t: 58, tw: 0.3, h: -24, af: [-70, -88], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 } }, held = {};
    function pose(who, name) { if (who !== 'you' && who !== 'he') return; if (HELD[name]) held[who] = name; else delete held[who]; dirty = true; }
    // one fighter hands his blade to the other: he walks in, holds it out hilt first, it is taken, and he stands with an empty hand.
    // -> { sec, cues: [{ t, name: 'offer' | 'taken' | 'end' }] }. Afterwards both stand apart (stance A) and keep their hands as they are now.
    function give(from) {
      var to = from === 'you' ? 'he' : 'you', m = (from === 'you') === st.youLeft ? 1 : -1, n = blades[to], t = 0, G, T2, keep = armed({ ab: 'grip', b: -70 }, n);
      function d(sec, g, r, name) { var dr = { fx: {}, raw: true, front: to }; dr[from] = flip(g, m); dr[to] = flip(Object.assign({ x: 29, f: -1, lf: [13, 0], lb: [-13, 0], c: -104, cl: 0.9 }, r), m); dr.cam = camFor('mid', dr); tl.push({ t: t, dr: dr }); if (name) cues.push({ t: t, name: name }); t += sec; }
      var cues = []; tl = []; time = 0; shown = -1; custom = null; size = 'mid';
      G = { x: -29, f: 1, lf: [13, 0], lb: [-13, 0], c: -100, cl: 0.9 };
      T2 = n ? { ab: keep.ab, b2: -62 } : { ab: [-100, -72] };
      d(0.3, Object.assign({}, G, { x: -40, y: 44, t: 82, af: [-70, -40], ab: [-100, -70], b: -150, lf: [16, 0], lb: [-12, 4], c: -150, cl: 1 }), Object.assign({ y: 45, t: 88, af: [-80, -60], b: null }, T2, n ? { b: null, b2: -62 } : {}));
      d(0.45, Object.assign({}, G, { y: 43, t: 76, h: -14, af: [8, 2], ab: [-100, -70], b: 180, bl: 40 }), Object.assign({ y: 45, t: 86, af: [-30, 0], b: null }, T2), 'offer');
      d(0.4, Object.assign({}, G, { y: 44, t: 80, h: -8, af: [4, -6], ab: [-100, -70], b: null }), Object.assign({ y: 44, t: 84, af: [-20, 30], b: 78 }, T2), 'taken');
      d(0.45, Object.assign({}, G, { y: 46, t: 90, af: [-96, -84], ab: [-98, -80], b: null }), Object.assign({ y: 45, t: 86, af: [-50, 10], b: 50 }, T2));
      blades[from] = M.max(0, blades[from] - 1); blades[to] = M.min(2, blades[to] + 1); st.name = 'A';
      cues.push({ t: t, name: 'end' }); tl.end = t; dirty = true; return { sec: t, cues: cues };
    }
    // a staged scene: your own drawings on the stage's clock. shots: [{ d: seconds, you: pose, he: pose, cam: { x, y, z }, front, hide: { you, he },
    //   back(D, cam) in place of the place, under(D, cam) behind the bodies, over(D, cam) in front, fx: { lines, hit, inv, shake, dust }, tag, cue: name }]
    // A pose may carry s (size, 1 = as in a fight) for a body far away, and form for another of his bodies. -> { sec, cues }
    function reel(shots) {
      var t = 0, cues = [], j, sh, dr, n;
      tl = []; time = 0; shown = -1; custom = null;
      for (j = 0; j < shots.length; j++) { sh = shots[j]; dr = { raw: true, fx: sh.fx || {} }; for (n in sh) if (n !== 'd' && n !== 'fx' && n !== 'cue') dr[n] = sh[n]; dr.you = dr.you || stancePose('A', true); dr.he = dr.he || stancePose('A', false); if (!dr.cam) dr.cam = camFor(size, dr); if (sh.cue) cues.push({ t: t, name: sh.cue }); tl.push({ t: t, dr: dr }); t += sh.d || 0.2; }
      cues.push({ t: t, name: 'end' }); tl.end = t; dirty = true; st.name = 'A'; return { sec: t, cues: cues };
    }
    var custom = null;
    function skip() { custom = null; if (tl) { tl = null; idleT = 0; } dirty = true; }
    // a drawing of your own ({ you: pose, he: pose, cam: { x, y, z } or none, fx, front }), held until show(null), skip() or the next play()
    function show(dr) { custom = dr ? Object.assign({ fx: {} }, dr) : null; if (custom && !custom.cam) custom.cam = camFor(size, custom); dirty = true; }
    return { play: play, update: update, draw: draw, frame: frame, skip: skip, idle: skip, pose: pose, show: show, give: give, reel: reel,
      // form('nave' | 'bell' | 'kiln' | 'wake' | 'feast' | 'moon' | 'rival'): which of his bodies stands there; form() asks
      form: function (n) { if (n && FORMS[n]) { form = n; dirty = true; } return form; },
      // wound({ at: 'side' | 'chest' | 'back' | 'head' | 'arm', k: 'gash' | 'hole', size, c: a key of the place's pal }) stays on him; wound(null) heals all
      wound: function (v) { if (v) wounds.push(v); else wounds = []; dirty = true; },
      // where his parts are in the last drawing, in picture pixels: { head, chest, side, back, arm, hand, tip } each [x, y]. The mask is at head.
      where: function () { var o2 = {}, n2; frame(); if (anchors) for (n2 in { head: 1, chest: 1, side: 1, back: 1, arm: 1, hand: 1, tip: 1 }) o2[n2] = [M.round(sx(anchors[n2][0])), M.round(sy(anchors[n2][1]))]; return o2; },
      // hands('he', 0 | 1 | 2): how many blades he holds in every drawing from now on; hands('he') asks
      hands: function (who, n) { if (n !== undefined) { blades[who] = n; dirty = true; } return blades[who]; },
      // dress('he', { ink: 'paper', mask: 'ink' }): draw one fighter's colours as other keys of the place's pal; dress('he', null) undoes it
      dress: function (who, map) { dressed[who] = map || null; dirty = true; },
      // lock({ size: 'wide' | 'mid' | 'close', gap: extra distance between the two, y, z }): the camera stays, whatever the move; lock(null) frees it
      lock: function (o) { locked = o || null; dirty = true; }, render: function (dr) { render(dr); return { px: ras.px, W: W, H: H, rgb: rgb }; }, state: st, busy: function () { return !!tl; }, timeline: function () { return tl; }, drawn: function () { return drawn; },
      setSize: function (s) { size = s; dirty = true; }, setStance: function (n, youLeft) { st.name = n; st.youLeft = youLeft !== false; dirty = true; } };
  }

  R.Beats = { moments: {}, forms: FORMS, stage: stage, add: add, body: body, raster: raster, places: PLACES, stances: STANCE, moves: MOVES, impacts: IMPACT, sizes: SIZES };
})(globalThis.RIVAL = globalThis.RIVAL || {});
