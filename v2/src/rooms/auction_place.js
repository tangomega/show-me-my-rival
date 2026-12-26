// SHOW ME MY RIVAL 2.0 - the Auction: its name, words and options, its place, and the things of the room that the moves use.
// A black hall. Behind the block hangs one long grey cloth, and the two are read against that. Over its edge the heads of turned wood, and over them, in the dark, a flock of big pale paddles on sticks.
// It is two flocks, one over you and one over him: who is ahead has the larger one, and it climbs; from the other they fly over, one after the other.
//
// Options (S.o). Drawing only: turn() sets them right after each blow, so a move may bend them as it likes.
//   lots [9]  lot 0..8 the one that is up     purseP purseR   heapP heapR  what each has won, also the cursed (good ones stand behind him as a heap, cursed ones hang on his ankle by a chain and are dragged)
//   lotX lotY  where the lot hangs: world x, and units ABOVE the floor (positive, LOT.y at rest) of its lower end     lotSway  angle of its chain, radians, + is to the right (it swings out by itself)     cloth 0 covered .. 1 off     clothD -1 1 the side the cloth flies to
//   lotHide  true: the lot is not drawn, your move has it in hand (draw it with R.Auction.item)     lotHold  true: it does not swing by itself, you lead lotX lotY lotSway     noChain  true: the lot is drawn without its chain
//   crowd -1 all to you .. 1 all to him; crowdT its goal, eased     stir 0..1 how wild the paddles are, falls to rest by itself     up 0..1 how many paddles are up (UP at rest; upNow goes there, set both for at once)     gone  the last lot is over, nothing hangs there
//   taken  the lot that is up has been given away (take / give set it; if your move does not, turn() plays take() itself after the move)
//   rush  true: the place may smear into strokes behind a dash (else never: nobody would see who falls)     noHeap  true: heaps and curses are not drawn     quiet  true: the room makes no sound of its own     noHat, gavel: see auction_body.js
// R.Auction (S the stage, side 'p' | 'r' who gets it)
//   LOT { x, y }   HEAP { p, r }  where the heaps stand     SIZE[n] = [width, height] of a thing at s 1
//   value(S)  1..4 or -1..-3, the lot that is up     cursed(S)  is it a cursed one     where(S)  { x, y, a } the lower end of the lot as it swings now, y up is negative, a its angle
//   item(g, n, x, y, s, a)   the thing of value n; x y the middle of its foot on the screen, s size (1), a angle in radians about its own middle     a cursed one comes with its chains and drips
//   take(S, side)*   the cloth goes off, the lot falls to its winner and joins the heap or snaps on the ankle, about 0.7 s     take(S, side, { x, y, fast: true })  from there (y up is negative), cloth already off, 0.35 s
//   give(S, side)    the same at once, without any film (your move has shown it already)     next(S)*  the next one swings in (turn() does this by itself, moves need not)
//   knock(S, n)*     n knocks of the gavel, 0.17 s each, the paddles answer     bump(S, v)  the paddles jump once, from the middle outwards (no wait)
//   cloth(g, x, y, w, h, black, lean, t)   a hanging cloth, x y the middle of its upper edge, lean -1..1 how it streams     chain(g, x0, y0, x1, y1, sag)     paddle(g, x, y, a, s, back)   x y its hand, a 0 upright, s 1 is 13 wide
//   gavel(g, x, y, a, len, how)  x y the hand end of the handle, a radians (0 right, -PI/2 up), len 44  how 0 whole, 1 no head, 2 only the head (x y its middle)     hat(g, x, y, a)  x y the middle of its brim
//   ankle(S, side)  { x, y } where the chains hang on     drag(S, side, v)  jerks all that hangs on him by v units a second (a stumble)
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, h = R.Grit.h, K = R.Grit.kit, fill = K.fill, HU = R.Grit.stain.HUES, AU = R.Auction = {}, A = null, ST = null, HOME = 180, REST = 62, UP = 0.9, NEAR = 1, WALL = 88, ROPE = 96, MH = null, CLK = 0;
  AU.LOT = { x: HOME, y: REST }; AU.HEAP = { p: 108, r: 252 }; AU.SIZE = { 1: [20, 28], 2: [18, 32], 3: [16, 44], 4: [38, 30], '-1': [22, 34], '-2': [24, 34], '-3': [32, 32] };
  function fresh() { A = { t: -1, fly: null, birds: [], heap: { p: [], r: [] }, cur: { p: [], r: [] }, sv: 0, bump: 9 }; }
  fresh();
  AU.value = function (S) { var o = S.o; return o.lots && o.lots[o.lot] || 1; }; AU.cursed = function (S) { return AU.value(S) < 0; };
  function hue() { var s = R.Grit.stain; return MH !== null ? MH : s.k >= 0.6 ? s.hue : 0; }
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ================================================================ things: drawn once for each size, angle and laying, then kept
  var KEEP = {}, kept = 0;
  function pen(pl0, cx, cy, s, a, dim) {                                     // u to the right, v up, both from the middle of the thing
    var c = M.cos(a), z = M.sin(a), pl = dim ? { poly: function (o, t) { pl0.poly(o, t > 1 ? t >> 1 : t); }, line: function (a0, b0, a1, b1, t, w, w1) { pl0.line(a0, b0, a1, b1, t > 1 ? t >> 1 : t, w, w1); }, disc: function (a0, b0, r, t) { pl0.disc(a0, b0, r, t > 1 ? t >> 1 : t); } } : pl0; function X(u, v) { return cx + (u * c + v * z) * s; } function Y(u, v) { return cy + (u * z - v * c) * s; }
    return { p: function (q, t) { var o = [], i; for (i = 0; i < q.length; i += 2) o.push(X(q[i], q[i + 1]), Y(q[i], q[i + 1])); pl.poly(o, t); }, l: function (a0, b0, a1, b1, t, w, w1) { pl.line(X(a0, b0), Y(a0, b0), X(a1, b1), Y(a1, b1), t, M.max(1, w * s), M.max(1, (w1 === undefined ? w : w1) * s)); }, d: function (u, v, r, t) { pl.disc(X(u, v), Y(u, v), r * s, t); }, o: function (u, v, r, r1, t, n) { var i, q = []; n = n || 18; for (i = 0; i <= n; i++) q.push(u + M.cos(i / n * PI * 2) * r, v + M.sin(i / n * PI * 2) * r1); this.p(q, t); } };
  }
  function made(key, W, HH, draw, rim, warp, line) {                   // rim: the tone that lies on whatever looks up, line: that of the outline
    var q = KEEP[key]; if (q) return q; if (++kept > 1500) { KEEP = {}; kept = 0; }
    var p = R.Soot.plate(W, HH), b, x, y, i, v = +key.slice(-1); draw(p); b = p.a.slice();
    for (y = 1; y < HH - 1; y++) for (x = 1; x < W - 1; x++) { i = y * W + x; if (b[i] < 0) { if (b[i - 1] >= 0 && b[i - 1] !== 9 || b[i + 1] >= 0 || b[i - W] >= 0 || b[i + W] >= 0) p.a[i] = line || 0; } else if (rim && !b[i] && b[i - W] < 0 && h(x >> 1, y, v + 4) > 0.2) p.a[i] = rim; }
    return (KEEP[key] = p.ink(v, { warp: warp === undefined ? 0.5 : warp, seed: 7 }));
  }
  function lay() { return M.floor((R.Engine.real || CLK) * 6) % 3; }
  function put(g, q, x, y) { g.drawImage(q.get(hue()), M.round(x - q.w / 2), M.round(y - q.h / 2)); }
  var T = {
    1: function (q) { q.p([-7, -14, 7, -14, 5, -11, 2, -10, -2, -10, -5, -11], 0); q.l(0, -11, 0, 8, 0, 2.6); q.d(0, -4, 2.6, 0); q.d(0, 1, 2, 0); q.l(-8, 3, 8, 3, 0, 2); q.l(-8, 3, -8, 6, 0, 2.4); q.l(8, 3, 8, 6, 0, 2.4); q.p([-10, 6, -6, 6, -7, 12, -9, 12], 6); q.p([6, 6, 10, 6, 9, 11, 7, 11], 6); q.p([-2, 7, 2, 7, 1.2, 14, -1.2, 14], 6); q.l(-1, -9, -1, 4, 5, 0.7); },
    2: function (q) { q.l(-7, -16, -8, 16, 0, 2.8); q.l(1, -14, 0.6, 15, 0, 2.2); q.l(-8, 14, 0.6, 13, 0, 3.4); q.l(-8, 7, 0.6, 6, 0, 2); q.p([-8.4, -4, 9, -5, 9.4, -1, 1, 1, -8.4, 0], 0); q.l(8, -4, 8.6, -16, 0, 2.6); q.l(-7, -10, 8, -10.6, 0, 1.4); q.l(-7, -1.6, 8, -2.4, 5, 0.8); q.d(-8, 16.4, 1.7, 0); q.d(0.6, 15.6, 1.5, 0); },
    3: function (q) { q.p([-8, -22, 8, -22, 8, -17, 5.4, -16, 5.4, 4, 7.6, 6, 7.6, 17, 4, 19, 0, 22, -4, 19, -7.6, 17, -7.6, 6, -5.4, 4, -5.4, -16, -8, -17], 0); q.o(0, 11.4, 5.4, 5.4, 6); q.l(0, 11.4, 0, 15.4, 0, 1); q.l(0, 11.4, 2.8, 10, 0, 1); q.p([-3, -14, 3, -14, 3, 2, -3, 2], 2); q.l(0.4, 2, -1, -9, 5, 0.8); q.o(-1, -10, 2.2, 2.2, 6); },
    4: function (q) { q.p([-15, -15, 15, -15, 16, -9, 18.6, 9, 9.6, -1, 0, 15, -9.6, -1, -18.6, 9, -16, -9], 0); q.d(-18, 10, 2.4, 6); q.d(18, 10, 2.4, 6); q.d(0, 14.4, 3, 6); q.p([-14, -13, 14, -13, 14.6, -9.6, -14.6, -9.6], 6); q.d(-8, -11.3, 1.5, 0); q.d(0, -11.3, 1.9, 0); q.d(8, -11.3, 1.5, 0); q.l(-15, -6, -16.6, 4, 5, 1); q.l(-3, -4, 0, 9, 5, 1); q.l(9.6, -4, 15, 3, 4, 1); },
    '-1': function (q) { q.l(-8, -17, 0, -9, 0, 2.6); q.l(8, -17, 0, -9, 0, 2.6); q.o(0, 3, 11, 14.4, 0); q.o(0, 3, 8, 11.2, 6); q.p([-2, 15, 2, 6, -2, 3, 3, -9, -2.4, 1, 3, 6], 0); q.l(1, 4, 8, 10, 0, 1.4); q.l(-2, 3, -8, -1, 0, 1.4); q.p([2, -1, 8, 1, 6, -5, 3, -7], 1); },
    '-2': function (q) { var i; q.p([-10, -14, 10, -14, 10, 5, 6, 11, 0, 14, -6, 11, -10, 5], 6); q.p([-11.6, -17, 11.6, -17, 11.6, -13, -11.6, -13], 0); q.o(0, 16, 2.4, 2, 0, 8); for (i = -2; i <= 2; i++) { q.l(i * 5, -14, i * 5, 4, 0, i & 1 ? 1 : 1.8); q.l(i * 5, 4, i * 2.8, 10.6, 0, 1.4); q.l(i * 2.8, 10.6, 0, 14, 0, 1.4); } q.l(-10, 4, 10, 4, 0, 1.8); q.p([-4.4, -12, 4.4, -12, 4.4, -1, -4.4, -1], 6); q.l(4.6, -13, 4.6, -1, 0, 1.6); q.l(-4.6, -13, -4.6, -1, 0, 1.6); q.l(-4.6, -1, 4.6, -1, 0, 1.4); },
    '-3': function (q) { var i, a; q.o(0, 0, 16, 16, 0, 22); for (i = 0; i < 8; i++) { a = i * PI / 4 + 0.2; q.l(M.cos(a) * 6, M.sin(a) * 6, M.cos(a + 0.24) * 13, M.sin(a + 0.24) * 13, 3, 1.2); } q.o(0, 0, 4.4, 4.4, 5); q.l(9, 13, 13, 9, 4, 1); q.p([-16, 3, -11, 1, -13, -4, -17, -3], -1); },
    links: function (q, w, hh) { function run(x0, y0, x1, y1) { var n = M.round(M.hypot(x1 - x0, y1 - y0) / 2.7), i, u; q.l(x0, y0, x1, y1, 0, 3.4); for (i = 0; i <= n; i++) { u = i / n; if (i & 1) q.d(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1.3, 5); else q.l(x0 + (x1 - x0) * (u - 0.02), y0 + (y1 - y0) * (u - 0.02), x0 + (x1 - x0) * (u + 0.02), y0 + (y1 - y0) * (u + 0.02), 3, 1); } } w *= 0.54; q.p([-w - 2, hh * 0.3, -w * 0.5, hh * 0.53, w * 0.7, hh * 0.5, w + 2, hh * 0.24, w * 0.8, -hh * 0.02, w * 0.36, hh * 0.2, -w * 0.1, hh * 0.04, -w * 0.5, hh * 0.24, -w * 0.9, -hh * 0.2], 0); q.l(-w * 0.5, hh * 0.46, -w * 0.7, hh * 0.1, 3, 1); q.l(w * 0.4, hh * 0.44, w * 0.7, hh * 0.1, 3, 1); run(-w, hh * 0.06, w, -hh * 0.24); run(-w, -hh * 0.3, w, hh * 0.02); }
  };
  AU.item = function (g, n, x, y, s, a, dim) {      // dim: it stands behind, nearly a shadow
    var z = AU.SIZE[n], r, k, v = lay(), W, i, d; if (!z) return; s = M.max(0.25, M.round((s || 1) * 8) / 8); r = K.md(M.round((a || 0) / PI * 12), 24); k = n + '|' + s + '|' + r + (dim ? 'd' : '') + v; W = M.ceil(M.hypot(z[0], z[1]) * s * 1.12) + 6;
    put(g, made('i' + k, W, W, function (pl) { var q = pen(pl, W / 2, W / 2, s, r * PI / 12, dim); T[n](q); if (n < 0) T.links(q, z[0], z[1]); }, 0, 0.4, dim ? 2 : 5), x, y - z[1] * s / 2);
    if (n < 0) for (i = 0; i < 3; i++) { d = K.md(CLK * (0.8 + i * 0.23) + i * 0.37, 1); fill(g, HU[hue()][0], x + (i - 1) * z[0] * 0.3 * s, y - 2 + d * d * 11, 2, 2 + d * 3); }      // ink runs off a cursed one
  };
  AU.gavel = function (g, x, y, a, len, how) {
    var r = K.md(M.round(a / PI * 24), 48), b = r * PI / 24, L = M.round((len || 44) / 2) * 2, W = L + 26, k = 'g' + L + '|' + (how || 0) + '|' + r + lay(), c = how === 2 ? 0 : L / 2;
    put(g, made(k, W, W, function (pl) { var q = pen(pl, W / 2, W / 2, 1, b), e = how === 2 ? 0 : L / 2; if (how !== 2) { q.l(-L / 2, 0, L / 2, 0, 0, 2.6); q.l(-L / 2 + 2, 0.6, L / 2 - 5, 0.6, 4, 0.8); } if (how !== 1) { q.p([e - 5, -9, e + 5, -9, e + 5.6, -6, e + 4.4, 0, e + 5.6, 6, e + 5, 9, e - 5, 9, e - 5.6, 6, e - 4.4, 0, e - 5.6, -6], 0); q.l(e - 4.6, 6, e + 4.6, 6, 5, 1.2); q.l(e - 4.6, -6, e + 4.6, -6, 5, 1.2); } else q.p([L / 2 - 1, -2, L / 2 + 3, 0.4, L / 2, 0.6, L / 2 + 2, 2], 5); }, 0, 0.4, 5), x + M.cos(b) * c, y + M.sin(b) * c);
  };
  AU.hat = function (g, x, y, a) { var r = K.md(M.round((a || 0) / PI * 12), 24), b = r * PI / 12; put(g, made('h' + r + lay(), 36, 36, function (pl) { var q = pen(pl, 18, 18, 1, b); q.p([-4.6, -10, -5, -2, -4.2, 0, -5.6, 11, 5.4, 12, 4.8, 0, 5.2, -10], 0); q.l(-8.4, -10.4, 8.4, -10, 0, 2); q.l(-4.4, -6.6, 4.6, -6.6, 5, 2); q.l(-3.6, -4, -4.4, 9, 3, 1); }, 0, 0.4, 5), x + M.sin(b) * 10.4, y - M.cos(b) * 10.4); };
  AU.chain = function (g, x0, y0, x1, y1, sag) { var n = M.max(2, M.round(M.hypot(x1 - x0, y1 - y0) / 3)), i, u, x, y, m = HU[hue()]; for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + (sag || 0) * 4 * u * (1 - u); if (y < -4 || y > 900) continue; fill(g, m[0], x - 2, y - 1, 4, 4); if (i & 1) fill(g, m[5], x - 1, y, 2, 2); else fill(g, m[3], x, y - 1, 1, 3); } };
  // a cloth knotted over something: a tuft, a tight neck, folds that run out from it, and two corners that hang lower than the rest
  AU.cloth = function (g, x, y, w, hh, black, lean, t) {
    var m = HU[hue()], j, u, c, a, b, n = M.round(hh), i, e, v = lay(), z, f, q, L; t = t === undefined ? CLK : t; lean = lean || 0; a = M.abs(lean);
    for (j = -5; j < 0; j++) { e = 1.5 - j * 0.8; fill(g, m[0], x - e - 1, y + j, e * 2 + 2, 1); fill(g, m[black ? j & 1 ? 0 : 5 : 6], x - e + (j & 1), y + j, e * 2 - 1, 1); }
    for (j = 0; j < n; j++) {
      u = j / n; e = u < 0.3 ? 0.12 + u * 2.3 : 0.81 + (u - 0.3) * 0.36; c = x + lean * hh * 0.8 * u * u + M.sin(t * 4 - u * 3) * (0.7 + a * 4) * u; b = w * e / 2; z = M.round(y + j * (1 - 0.35 * M.min(1, a) * u)); L = 9;
      for (i = 0; i < L; i++) {                                        // nine folds beside each other, each with its own end
        f = i / L; q = M.abs(f + 0.5 / L - 0.5) * 2; if (u > 0.74 + 0.26 * q * q + 0.06 * (h(i, 3, 9) - 0.5)) continue; a = c - b + b * 2 * f; e = b * 2 / L; fill(g, m[0], a - (i ? 0 : 2), z, e + (i === L - 1 ? 2.6 : 1), 2);
        fill(g, m[black ? 0 : i === 2 || i === 6 ? 4 : i === 8 ? 3 : i === 7 ? 5 : 6], a, z, e + 0.6, 1); if (i && (black ? i % 3 === 1 : i % 3 === 0) && h(j >> 1, i + v * 5, 7) > 0.16) fill(g, m[black ? i === 4 ? 5 : 3 : 0], a, z, 1, 1); if (black && (!i || i === L - 1) && h(j >> 1, v, i) > 0.2) fill(g, m[5], i ? a + e : a - 1, z, 1, 1);
      }
      a = M.abs(lean);
    }
  };

  // ================================================================ the paddles
  var NF = 18;      // so many paddles in the hall
  var NUM = [[-2.6, 4, 2.4, 4.4, 2.4, 4.4, -1, -3], [-2.6, 4.4, -2.8, -3, 2.4, 4, 2, -3], [0.4, 4.6, 0, -3.4, -2, 3, 0.4, 4.6], [-2.4, 4.4, -2.8, 0.6, 2.2, 4, 1.8, -3.6]];      // 7, 11, 1, 4
  function padd(size, num, step, back, tone) {                          // num 0..3 what is on it, more: nothing
    var W = size * 2 + 6, HH = size * 3 + 4, a = NUM[num]; return made(['p', size, num, step, back ? 1 : 0, tone, ''].join('|') + lay(), W, HH, function (pl) {
      var q = pen(pl, W / 2, HH / 2, size / 12, step * 0.17); q.l(0, -17, 0, -5, 0, 5); q.l(0, -16, 0, -4, 4, 2.6); q.p([-4.6, -5.4, -7, -3, -7, 5, -4.6, 7.4, 4.8, 7, 7, 4.6, 6.6, -3.4, 4.4, -5.8], back ? 1 : tone);
      if (a && !back) { q.l(a[0], a[1], a[2], a[3], 0, 1.8); q.l(a[4], a[5], a[6], a[7], 0, 1.8); if (num === 3) q.l(-2.8, 0.6, 2, 0.2, 0, 1.8); } }, 0, 0.35);
  }
  AU.paddle = function (g, x, y, a, s, back) { var z = M.max(5, M.round((s || 1) * 13)), n = M.max(-5, M.min(5, M.round((a || 0) / 0.17))), b = n * 0.17; if (M.abs(a) > 1) { fill(g, HU[hue()][0], x, y - 1, M.sin(a) * z * 1.6, 2); fill(g, HU[hue()][0], x + M.sin(a) * z * 1.4 - z / 2 - 1, y - 2, z + 2, 5); fill(g, HU[hue()][6], x + M.sin(a) * z * 1.4 - z / 2, y - 1, z, 2); return; } put(g, padd(z, z & 3, n, back, 6), x + M.sin(b) * z * 1.5, y - M.cos(b) * z * 1.5); };
  // S.o.flock { x, y }: all of them round this place (world x, height), a pale ground for whoever is up there. Else: where the j-th of a flock flies: three beside each other, slanting up and outwards like a wing. c how far this side is ahead
  function perch(s, j, c) { var r = M.floor(j / 3), k = j % 3; return [90 + s * (32 + k * 20 + (r & 1) * 8 - (r > 3 ? 8 : 0)), WALL + 21 + r * 16 + k * 5 + 14 * M.max(0, c) - 5 * M.max(0, -c)]; }
  function fly(o, t, dt) {
    var L = A.birds, cr = o.crowd || 0, i, q, s, j, z, k, w = 0.15 + o.stir, gr, tx, ty; for (i = 0; i < NF; i++) {
      s = cr > ((i + 0.5) / NF * 2 - 1) * 0.85 ? 1 : -1; j = s > 0 ? i : NF - 1 - i; z = perch(s, j, s * cr); gr = M.floor(j / 3) * 1.1 + s; k = o.upNow * 1.28 > h(i, 3, 51) * 0.98 + 0.08 ? 1 : 0;
      tx = z[0] + M.sin(t * (0.8 + w) + gr) * (3 + 7 * w); ty = -14 + (z[1] + M.sin(t * (1.2 + 2 * w) + gr * 1.7 + j % 3 * 0.7) * (3 + 6 * w) + 14) * k; if (o.flock) { tx = o.flock.x - A.cx + (A.cx - 90) * 0.12 + (i % 6 - 2.5) * 18 + (i > 5 && i < 12 ? 8 : 0); ty = o.flock.y + (M.floor(i / 6) - 1) * 20 + M.sin(t * 5 + i) * 2; } q = A.bump - M.abs(z[0] - 90) * 0.0016 - h(i, 6, 51) * 0.04; if (q > 0 && q < 0.34) ty += M.sin(q / 0.34 * PI) * 11 * k;
      q = L[i]; if (!q) { L[i] = { x: tx, y: ty, vx: 0, vy: 0 }; continue; } k = (o.flock ? 220 : 70) + 60 * h(i, 7, 51); q.vx += ((tx - q.x) * k * 0.5 - q.vx * 9) * dt; q.vy += ((ty - q.y) * k - q.vy * 12) * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    }
  }
  function hall(p) {
    var g = p.g, o = p.o, m = p.m, i, j, q, x, y, a, b, s, n, up = M.round(WALL * M.min(1.6, M.max(1, p.Z))), top = p.fy - up, lift = up - WALL; b = p.q.heads[1]; x = -K.md(p.cx * 0.3, 240); for (i = 0; i < 2; i++) g.drawImage(b[p.v].get(p.hue), M.round(x) + i * 240, top - 32 + M.round(M.sin(p.t * 1.1) - o.stir));
    for (i = NF - 1; i >= 0; i--) {
      q = A.birds[i]; if (!q || q.y < 4) continue; j = q.x > 90 ? i : NF - 1 - i; s = j < 3 ? 15 : j < 9 ? 14 : 12; x = q.x - (p.cx - 90) * 0.12; y = p.fy - q.y - lift; a = M.max(-3, M.min(3, M.round(q.vx * 0.03 + M.sin(p.t * (1.2 + o.stir * 5) + i * 0.9) * (1.1 + o.stir * 1.6)))); n = a * 0.17;
      b = y + s * 1.2; for (j = 0; b + j * 4 < top - 6; j++) fill(g, m[j < 3 ? 3 : 2], x - M.sin(n) * s * 1.2 * M.max(0, 1 - j / 9), b + j * 4, 1, 4); put(g, padd(s, i % 2 ? 9 : (i >> 1) % 4, a, false, s > 13 ? 6 : 5), x, y);
    }
    b = p.q.heads[0]; x = -K.md(p.cx * 0.5 + 40, 240); y = top - 20 + M.round(M.sin(p.t * 1.7) * 0.7 - o.stir * 2); for (i = 0; i < 2; i++) g.drawImage(b[p.v].get(p.hue), M.round(x) + i * 240, y);
    b = p.q.wall[p.v + (o.upNow < 0.3 ? 3 : 0)].get(p.hue); x = -K.md(p.cx * 0.7, 240); for (i = 0; i < 2; i++) g.drawImage(b, 0, 0, 240, up, M.round(x) + i * 240, top, 240, up);
  }
  // heads of turned wood on wooden necks, one beside the other, 240 wide
  function heads(size, hh, rim, seed, glow) {
    var n = M.round(240 / (size * 1.75)), L = [], i; for (i = 0; i < n; i++) L.push([(i + 0.5 + (h(i, seed, 61) - 0.5) * 0.5) * 240 / n, size * (0.42 + 0.14 * h(i, seed, 62)), size * 0.5 * h(i, seed, 63), h(i, seed, 64)]);
    return K.sheets(240, hh, function (x, y, v) {
      var i, d, q, X, Y, f = (K.fl(x + v * 31, y) - 0.5) * 1.2, best = -1, r; for (i = 0; i < n; i++) {
        q = L[i]; X = x - q[0]; if (X > 120) X -= 240; if (X < -120) X += 240; if (M.abs(X) > size * 1.3) continue; r = q[1]; Y = y - 2 - r * 1.25 - q[2]; d = M.sqrt(X * X + Y * Y * 0.62) - r + f; if (q[3] > 0.72 && Y < -r * 0.2 && Y > -r * 1.9) d = M.min(d, M.abs(X) - r * 0.8 + f);      // some wear a hat
        if (Y > r) d = M.min(d, Y < r * 2 ? M.abs(X) - r * 0.36 : M.abs(X) - r * 0.36 - (Y - r * 2) * 1.8); if (d < 0) { best = M.max(best, d > (size > 30 ? -4 * K.st(x * 2 + v * 5, y * 2) - 0.6 : -1.3) && Y < r && X < r * 0.6 && K.st(x + v * 9, y) > 0.35 ? rim : size > 30 && K.st(x + v * 21, y + v * 7) > 0.4 + X * 0.014 ? 1 : 0); }
      } return best < 0 && glow && K.st(x * 2 + v * 11, y + v * 23) > 1.02 - y / hh * 0.8 ? glow : best;
    });
  }

  // ================================================================ what moves by itself
  function slot(list, i, side) {                                        // where the i-th of a heap stands: two piles at the edge of the picture, the big things on the floor, the small ones on top
    var q = list.map(function (n, j) { return { j: j, n: n.n }; }).sort(function (a, b) { return b.n - a.n || a.j - b.j; }), r = q.findIndex(function (z) { return z.j === i; }), y = 0, k; for (k = r - 2; k >= 0; k -= 2) y -= AU.SIZE[q[k].n][1] - 3; return [(side === 'p' ? -1 : 1) * (r & 1 ? 19 : 0) + (r > 1 ? (r & 1) * 4 - 2 : 0), y, r > 1 ? (r & 1 ? 0.13 : -0.12) : 0];
  }
  AU.ankle = function (S, side) { var a = side === 'p' ? S.P : S.V; return { x: a.x - (a.flip ? -3 : 3), y: M.min(0, a.y || 0) - 2 }; };
  AU.drag = function (S, side, v) { A.cur[side].forEach(function (q) { q.vx += v; q.vy -= M.abs(v) * 0.3; }); };
  AU.where = function (S) { var o = S.o; return { x: o.lotX + M.sin(o.lotSway) * ROPE, y: -o.lotY - (1 - M.cos(o.lotSway)) * ROPE, a: -o.lotSway }; };
  function sync(o) {                                                   // the heaps as the rule has them; what is there already stays where it is
    ['p', 'r'].forEach(function (s) {
      var q = (s === 'p' ? o.heapP : o.heapR) || [], d = s === 'p' ? -1 : 1, g = q.filter(function (n) { return n > 0; }), c = q.filter(function (n) { return n < 0; }), P = A.heap[s], U = A.cur[s];
      P.length = M.min(P.length, g.length); g.forEach(function (n, i) { if (!P[i]) P[i] = { n: n, x: 0, y: 0, a: 0, on: false }; P[i].n = n; }); P.forEach(function (e, i) { var z = slot(P, i, s); e.tx = z[0]; e.ty = z[1]; e.ta = z[2]; if (!e.on) { e.x = e.tx; e.y = e.ty; e.a = e.ta; e.on = true; } });
      U.length = M.min(U.length, c.length); c.forEach(function (n, i) { if (!U[i]) U[i] = { n: n, x: (ST ? AU.ankle(ST, s).x : HOME + d * 33) + d * (24 + i * 17), y: 0, vx: 0, vy: 0, L: 25 + i * 17 }; U[i].n = n; });
    });
  }
  function step(o, t) {
    var dt = t - A.t, i, q, e, L, d, s; CLK = t; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.bump += dt;
    if (o.crowdT !== undefined) o.crowd += (o.crowdT - o.crowd) * M.min(1, dt * 3.2); o.upNow += K.cl(o.up - o.upNow, -dt * 1.8, dt * 1.8); if (o.stir > 0) o.stir = M.max(0, o.stir - dt * 0.75); fly(o, t, dt);
    if (!o.lotHold) { A.sv += (-o.lotSway * 26 - A.sv * 2.3) * dt; o.lotSway += A.sv * dt; } else A.sv = 0;
    if (ST && ST.st) { q = ST.st.cam; if (!ST.busy && !ST.over && !ST.fin) { if (!q.zf) q.zf = NEAR; } else if (q.zf === NEAR) q.zf = 0; }      // while you choose: far enough to see both heaps and the lot
    if (A.due && ST && (A.due.t -= dt) < 0) { if (!o.taken) AU.give(ST, A.due.side); o.gone = true; A.due = null; }      // the last blow of all: no turn() follows it
    if ((q = A.fly) && (q.t += dt) >= q.d) { A.fly = null; land(o, q); }
    ['p', 'r'].forEach(function (z) {
      A.heap[z].forEach(function (e) { var k = M.min(1, dt * 13); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.a += (e.ta - e.a) * k; }); if (!ST) return; e = AU.ankle(ST, z);
      s = z === 'p' ? -1 : 1; for (i = 0; i < A.cur[z].length; i++) {
        q = A.cur[z][i]; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y >= 0) { if (q.vy > 90) { sfx(o, 'clank', 0.6, 0.5); AU.dust(q.x, 4); } q.y = 0; q.vy = 0; q.vx *= 1 - M.min(1, dt * 9); }
        d = M.hypot(q.x - e.x, q.y - e.y); if (d > 300) { q.x = e.x + s * q.L; q.y = 0; } else if (d > q.L && e.y > -14) { L = q.L / d; i === 0 && d > q.L + 5 && M.random() < dt * 9 && sfx(o, 'clank', 1.4 + M.random() * 0.5, 0.18); q.vx += (e.x + (q.x - e.x) * L - q.x) / dt * 0.12; q.vy = M.min(q.vy, (e.y + (q.y - e.y) * L - q.y) / dt * 0.2); q.x = e.x + (q.x - e.x) * L; q.y = M.min(0, e.y + (q.y - e.y) * L); if (q.y > -3 && e.y > -3) q.y = 0; }
        else if (!ST.busy && !ST.over && (q.x - e.x) * s < 22 + i * 16) q.x += s * dt * 60;      // he kicks it behind him again
      }
    });
  }
  AU.dust = function (x, n) { if (ST && ST.st && ST.st.fx) H.stone(ST, x, -3, n, 1); };
  function land(o, q) { if (q.n > 0) { sfx(o, 'clank', 1.1, 0.9); sfx(o, 'stone', 1.5, 0.6); sfx(o, 'toast', 1.1, 0.35); A.heap[q.side].forEach(function (e) { e.y -= 5; e.a += (h(e.n, 1, 2) - 0.5) * 0.5; }); } else { sfx(o, 'lock', 0.6, 1); sfx(o, 'stone', 0.6, 1); } AU.dust(q.x1, 7); if (ST) { ST.kit.shake(q.n > 0 ? 1.2 : 2.6); AU.bump(ST, 0.7); } sync(o); }

  AU.bump = function (S, v) { S.o.stir = M.max(S.o.stir, v === undefined ? 0.7 : v); A.bump = 0; };
  AU.knock = function* (S, n) { for (var i = 0; i < (n || 1); i++) { H.sfx('stone', 1.8 - i * 0.12, 0.9); H.sfx('tick_low', 0.7, 1); H.sfx('guard_up', 0.6, 0.4); AU.bump(S, 0.5); S.kit.shake(0.9); yield 0.17; } };
  function pay(o, side) { var n = o.lots && o.lots[o.lot] || 1, q = side === 'p' ? 'heapP' : 'heapR'; o[q] = (o[q] || []).concat(n); if (side === 'p') o.purseP += n; else o.purseR += n; o.taken = true; o.lotHide = true; o.crowdT = K.cl((o.purseR - o.purseP) / 6, -1, 1); return n; }
  AU.small = function (S) { var n = AU.value(S); return n > 0 && n < 3; };      // 1 and 2 are pocketed, no act is made of them
  AU.whip = function (S, side) { var c = S.st.cam, b = AU.small(S) ? 1.14 : 1.27, d = side === 'p' ? -1 : 1; c.zf = b; c.hold = HOME + d * (90 - 90 / b) * 0.95; c.fast = 17; S.kit.kick(d * 5, 0); };      // the eye flies round to whoever has it now
  AU.give = function (S, side) { if (S.o.taken) return; pay(S.o, side); sync(S.o); AU.bump(S, 0.8); };
  AU.take = function* (S, side, q) {
    var o = S.o, w, n, a, list, sm, z, i, x1, y1, a1; if (o.taken) return; q = q || {}; ST = S; sm = AU.small(S); n = AU.value(S); a = AU.ankle(S, side); w = AU.where(S); o.clothD = side === 'p' ? -1 : 1;
    if (!q.fast && o.cloth < 1) { H.sfx('curtain', 1.3, 0.8); for (i = 0; i < (sm ? 4 : 9); i++) { o.cloth = M.min(1, o.cloth + (sm ? 0.26 : 0.115)); yield 1 / 30; } w = AU.where(S); } o.cloth = 1; if (q.x !== undefined) { w.x = q.x; w.y = q.y; w.a = 0; }
    if (n > 0) { list = A.heap[side].concat({ n: n }); z = slot(list, list.length - 1, side); x1 = AU.HEAP[side] + z[0]; y1 = z[1]; a1 = z[2]; } else { x1 = a.x + (side === 'p' ? -1 : 1) * 22; y1 = 0; a1 = 0; H.sfx('yank', 1.2, 0.8); }
    A.fly = { n: n, side: side, x0: w.x, y0: w.y, a0: w.a, x1: x1, y1: y1, a1: a1 + (n > 0 ? (side === 'p' ? -1 : 1) * PI * 2 : 0), t: 0, d: n > 0 ? 0.36 : 0.26 }; if (sm) A.fly.d = 0.24; AU.whip(S, side); pay(o, side); for (i = 0; A.fly && i < 60; i++) yield 1 / 60; yield 0.08;
  };
  AU.next = function* (S) { var o = S.o; if (!o.taken || o.gone) return; o.lot++; if (o.lot >= (o.lots || []).length) { o.gone = true; o.lot = M.max(0, o.lots.length - 1); return; } o.taken = o.lotHide = o.lotHold = o.noChain = false; o.cloth = 0; o.lotX = HOME; o.lotY = REST; o.lotSway = 1.15; A.sv = -1; sfx(o, 'clank', 0.8, 0.4); sfx(o, 'whoosh_s', 0.6, 0.5); yield 0.1; };

  // ================================================================ the place
  // Between once and twice its size the lens shows a place pixel for pixel (see draught_place.js): what belongs to the bodies is laid out for the size that is about to be shown. p.X(world x), p.Z pixels a unit
  var RAW = 0; function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return 90 + (x - RAW - 90) * z; }; return p; }
  function lot(p) {
    var o = p.o, g = p.g, w = AU.where(p), n = o.lots && o.lots[o.lot] || 1, s = AU.SIZE[n], x = p.X(w.x), y = p.fy + w.y * p.Z, z = p.Z, c = o.cloth, px = p.X(o.lotX), py = p.fy - (o.lotY + ROPE) * z, d = o.clothD, top = y - (s[1] + 5) * z * M.cos(w.a), tx = x + M.sin(w.a) * (s[1] + 5) * z;
    if (!o.noChain) { AU.chain(g, px, M.min(py, -6), tx, top - 6); }
    if (c > 0.02) AU.item(g, n, x, y, z, w.a); if (c >= 1) return; y = c * c * 90 - c * 60; AU.cloth(g, tx + d * c * 84 * z, top + y * z, (s[0] + 13) * z * (1 - 0.3 * c), (s[1] + 9) * z, n < 0, d * c * 1.3 + w.a * -0.5);
    if (n < 0 && c < 0.3) for (d = 0; d < 2; d++) AU.chain(g, x - (s[0] / 2 + 5) * z, y * 0 + p.fy + w.y * z - (d ? 9 : 22) * z, x + (s[0] / 2 + 5) * z, p.fy + w.y * z - (d ? 20 : 12) * z, 2);
  }
  function hoard(p) {
    var i, o = p.o, g = p.g; if (o.noHeap) return; ['p', 'r'].forEach(function (s) { var L = A.heap[s].slice().sort(function (a, b) { return a.ty - b.ty; }); for (i = 0; i < L.length; i++) AU.item(g, L[i].n, p.X(AU.HEAP[s] + L[i].x), p.fy + L[i].y * p.Z + 1, p.Z, L[i].a, true); });
  }
  function curses(p) {
    var o = p.o, g = p.g; if (o.noHeap || !ST) return; ['p', 'r'].forEach(function (s) { var a = AU.ankle(ST, s), i, q, z, d; for (i = A.cur[s].length - 1; i >= 0; i--) { q = A.cur[s][i]; z = AU.SIZE[q.n]; d = M.hypot(q.x - a.x, q.y - a.y); AU.item(g, q.n, p.X(q.x), p.fy + (q.y + 5) * p.Z, p.Z * 0.68, q.n === -3 ? q.x / 12 : 0); if (a.y > -40) AU.chain(g, p.X(a.x), p.fy + a.y * p.Z, p.X(q.x), p.fy + (q.y - z[1] * 0.3) * p.Z, M.max(0, q.L - d) * 0.35); } });
  }
  function flying(p) { var q = A.fly, u, x, y, k = 0.5; if (!q) return; u = q.t / q.d; if (q.n < 0) u *= u; x = q.x0 + (q.x1 - q.x0) * u; y = q.y0 + (q.y1 - q.y0) * u * u - (q.n > 0 ? 26 * 4 * u * (1 - u) * k : 0); if (q.n < 0 && ST) { k = AU.ankle(ST, q.side); AU.chain(p.g, p.X(x), p.fy + (y - 12) * p.Z, p.X(k.x), p.fy + k.y * p.Z, 0); } AU.item(p.g, q.n, p.X(x), p.fy + y * p.Z, p.Z, q.a0 + (q.a1 - q.a0) * u); }

  var place = R.Grit.place({
    id: 'auction', bounds: [-40, 400], flakes: 9, wind: 0, rush: function (p) { var m = p.m; return [m[0], m[1], m[0], m[5], m[6]]; },
    build: function (K) {
      return {
        heads: [heads(17, 30, 3, 1, 2), heads(11, 34, 2, 4, 1)], back: heads(38, 66, 2, 5),
        // the cloth before the crowd: grey, and quiet; what fights before it must be found at once. 3 to 5: in the dark
        wall: [0, 1, 2, 3, 4, 5].map(function (n) { var v = n % 3, d = n > 2 ? 1 : 0; return K.sheet(240, 144, function (x, y) { var s = K.st(x * 2 + v * 23, y * 0.5 + v * 37), u = K.md(x + 3 * M.sin(y * 0.05), 48), b, e = 2 + 3 * K.fl(x + v * 9, 3) + 3 * M.sin(K.md(x, 48) / 48 * PI); if (y < e) return -1; if (y < e + 2) return d ? 4 : 6; if (y < e + 4) return 0; b = K.big(x, y * 0.4, 13); return (u < 2 && s > 0.3 ? 2 : u < 9 && s > 0.35 + u * 0.05 ? 3 : b > 0.66 && s > 0.7 ? 5 : b < 0.3 && s < 0.2 ? 3 : 4) - d; }); }),
        // the hall over them: cloth hung in heavy folds, hardly there
        hall: K.sheets(240, 200, function (x, y, v) { var u = K.md(x + 6 * M.sin(y * 0.02), 40) / 40, s = K.st(x * 2 + v * 17, y * 0.6 + v * 29), sag = 40 + 26 * M.sin(K.md(x, 80) / 80 * PI); if (y > sag - 3 && y < sag) return s > 0.3 ? 2 : 0; if (y < sag) return s > 0.86 ? 1 : 0; return u < 0.12 && s > 0.45 ? 2 : u < 0.3 && s > 0.66 ? 1 : 0; }),
        // the block they stand on: one long table of planks, its edge worn white by the hammer
        floor: K.sheets(240, 110, function (x, y, v) { var s = K.st(M.round(x * 0.5) + v * 31, y * 4 + v * 13), f = K.fl(x + v * 19, y), b = K.md(x, 60); if (y < 2) return f > 0.14 ? 6 : 3; if (y < 5) return s > 0.4 ? 4 : s > 0.2 ? 5 : 0; if (y < 7) return 0; if (y < 21) return b < 2 ? 0 : y === 7 && f > 0.3 ? 3 : s > 0.72 ? 3 : s > 0.5 ? 2 : y > 18 ? 0 : 1; return y < 23 && s > 0.5 ? 2 : 0; })
      };
    },
    back: function (p) {
      var g = p.g, o = p.o, x, i; scale(p); A.cx = p.cx; step(o, p.t); fill(g, p.m[0], 0, 0, 180, p.fy + 230); x = -K.md(p.cx * 0.2, 240); for (i = 0; i < 2; i++) g.drawImage(p.q.hall[p.v].get(p.hue), M.round(x) + i * 240, p.fy - 268);
      hall(p); hoard(p); if (!o.gone && !o.lotHide) { p.o = o; p.S = null; lot(p); }
    },
    floor: function (p) {
      var g = p.g, x = -K.md(p.cx, 240), i; scale(p); fill(g, p.m[0], 0, p.fy, 180, 230); for (i = 0; i < 2; i++) g.drawImage(p.q.floor[p.v].get(p.hue), M.round(x) + i * 240, p.fy);
      x = -K.md(p.cx * 1.4, 240); for (i = 0; i < 2; i++) g.drawImage(p.q.back[p.v].get(p.hue), M.round(x) + i * 240, p.fy + 29 + M.round(M.sin(p.t * 1.3) * 1.2 - p.o.stir * 3)); curses(p);
    },
    front: function (p) { scale(p); flying(p); }
  });
  AU.where = (function (f) { return function (S) { return f(S.o ? S : { o: S }); }; })(AU.where);
  function arena(o) { var B = place(o), b = B.back, f = B.front; B.back = function (g, t, cam, op) { if (!o.rush) R.Grit.rush.k = 0; RAW = cam && cam.x || 0; b.call(B, g, t, cam, op); }; B.front = function (g, t, cam, op) { RAW = cam && cam.x || 0; f.call(B, g, t, cam, op); }; return B; }

  F.room('auction', { phrases: false, name: 'THE AUCTION', arena: arena, who: R.Rig7.BODY.auction ? 'auction' : 'r1', span: [165, 195], mid: HOME, music: 'altar6', options: function () { return { lots: [1, 2, -1, 3, -2, 2, 3, -3, 4], lot: 0, purseP: 0, purseR: 0, heapP: [], heapR: [], lotX: HOME, lotY: REST, lotSway: 0, lotHide: false, lotHold: false, noChain: false, cloth: 0, clothD: 1, crowd: 0, crowdT: 0, stir: 0.2, up: UP, upNow: UP, gone: false, taken: false, rush: false, flock: null, noHeap: false, quiet: false, noHat: false, gavel: 0 }; }, text: {
    look: 'HE KNEELS ON HIS OWN BLOCK.', says: '"WHAT AM I BID?"',
    break: { act: 'YOU KNOCK THREE TIMES. HE IS THE THIRD.', after: ['NOBODY RAISED A PADDLE.', 'HE LOOKED FOR ONE.'] },
    letup: { act: 'YOU BID FOR HIM.', after: ['THEN ALL OF THEM DID.', 'HE HAS NEVER BEEN WORTH ANYTHING.'] },
    betray: { act: 'YOU HOLD OUT YOUR HAND. A CHAIN IS IN IT.', after: ['SOLD.', 'HE THANKED YOU BEFORE HE LOOKED.'] } } });
  F.on('auction', {
    start: function (S, F0) { if (AU.tidy) AU.tidy(); fresh(); ST = S; set(S, F0); S.o.crowd = S.o.crowdT; S.o.lotSway = 0.3; },
    hit: function (S, F0, r) { AU.bump(S, 1); if (F0.over && r && r.lot) A.due = { side: r.lot.side, t: 3 }; },
    turn: function* (S, F0, r) { var o = S.o; if (!o.taken) yield* AU.take(S, (r && (r.lot ? r.lot.side : r.won)) === 'r' ? 'r' : 'p'); yield* AU.next(S); set(S, F0); S.st.cam.hold = null; S.st.cam.zf = 0; S.st.cam.fast = 6; }
  });
  // the truth. Which lots each of them has is in the purse only as a sum: when the heap does not fit it (a fight taken up in the middle) it is built from the lots that are gone
  function set(S, F0) {
    var o = S.o, l = F0 && F0.lots, u = F0 && F0.purse, i, a, b; if (!l || !u) { sync(o); return; } o.lots = l.slice(); o.lot = M.min(l.length - 1, F0.lot); o.gone = F0.lot >= l.length; o.purseP = u.p; o.purseR = u.r; o.crowdT = K.cl((u.r - u.p) / 6, -1, 1);
    function sum(q) { return (q || []).reduce(function (a, b) { return a + b; }, 0); }
    if (sum(o.heapP) !== u.p || sum(o.heapR) !== u.r || o.heapP.length + o.heapR.length !== F0.lot) { a = l.slice(0, F0.lot); for (i = 0; i < 1 << a.length; i++) { b = a.filter(function (n, j) { return i >> j & 1; }); if (sum(b) === u.p && sum(a) - u.p === u.r) { o.heapP = b; o.heapR = a.filter(function (n, j) { return !(i >> j & 1); }); break; } } }
    sync(o);
  }
  // ------------------------------------------------------------------ the upper row: what each has, and the nine lots between: up a good one, down a cursed one; white yours, grey his, the one that is up in a frame
  R.NightRooms.add('auction', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, l = F0.lots, u = F0.purse, i, n, x, a, who; R.NightRooms.row(g, F0, y, sc, U); if (!l || !u) return; U.T(g, String(u.p), 72, y + 4, S.WHITE, 'center'); U.T(g, String(u.r), 111, y + 4, S.ASH, 'center');
    for (i = 0; i < 9; i++) { n = l[i]; x = 80 + i * 3; a = i < F0.lot; if (n > 0) fill(g, a ? S.DEEP : S.WHITE, x, y + 9 - n * 2, 2, n * 2); else fill(g, a ? S.DEEP : S.GREY, x, y + 10, 2, -n); if (i === F0.lot && (R.Engine.real || 0) % 0.7 < 0.45) fill(g, S.WHITE, x, y, 2, 1); } fill(g, S.GREY, 79, y + 9, 28, 1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
