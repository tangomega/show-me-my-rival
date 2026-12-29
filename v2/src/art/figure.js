// SHOW ME MY RIVAL 2.0 - R.Fig: the two fighters as flat shapes with one inner tone (the plain stage's bodies).
// The hood is a cloak and the dark in it: no face. The Rival is black, a bone mask and a red scarf, and his six
// blows are six blades in his back: a blade he has thrown hangs dark until his hand comes back.
// A pose is a few numbers; R.Fig.mix blends two poses. Authored facing right, feet at (0,0), about 46 pixels tall.
(function (R) {
  'use strict';
  var D;
  //            lean  crouch arm    ext  blade  stride lift
  var P = {
    idle:   [ 0.06, 0.00,  0.55, 0.7, -1.15, 0.30, 0],
    ready:  [ 0.12, 0.12,  0.20, 0.8, -0.95, 0.45, 0],
    windS:  [-0.30, 0.05, -2.30, 1.0, -2.75, 0.55, 0],
    hitS:   [ 0.55, 0.20,  0.05, 1.0,  0.10, 1.00, 0],
    windG:  [-0.05, 0.10, -0.60, 0.6, -1.57, 0.35, 0],
    hitG:   [ 0.10, 0.22, -0.25, 0.9, -1.75, 0.50, 0],
    windF:  [ 0.25, 0.35,  2.20, 0.9,  2.70, 0.50, 0],
    hitF:   [ 0.40, 0.25, -0.75, 1.0, -0.80, 0.90, 0],
    recoil: [-0.55, 0.10, -1.90, 0.8, -2.60, -0.35, 2],
    stagger:[-0.30, 0.25,  1.20, 0.6,  1.90, 0.15, 0],
    fly:    [-1.10, 0.30, -2.60, 0.9, -3.00, 0.80, 0],
    kneel:  [ 0.30, 0.75,  1.30, 0.5,  1.45, 0.10, 0],
    down:   [ 1.45, 0.90,  0.40, 0.6,  0.20, 0.60, 0],
    walk1:  [ 0.14, 0.02,  0.60, 0.7, -1.05, 0.75, 0],
    walk2:  [ 0.14, 0.06,  0.50, 0.7, -1.10, -0.55, 0]
  };
  function mix(a, b, t) { a = typeof a === 'string' ? P[a] : a; b = typeof b === 'string' ? P[b] : b; var o = []; for (var i = 0; i < 7; i++) o.push(a[i] + (b[i] - a[i]) * t); return o; }

  // o: { who:'p'|'r', pose:name|numbers, x, y, s (scale), flip, t (seconds, for cloth), cols:{body,inner,blade,mask,scarf,dark},
  //      hand:[{k,spent}] (the Rival's six blades), flat:colour (one colour: a shadow or a flash), noBlade }
  function draw(g, o) {
    D = R.D;
    var p = typeof o.pose === 'string' ? (P[o.pose] || P.idle) : o.pose, s = o.s || 1, f = o.flip ? -1 : 1, X = o.x, Y = o.y - (p[6] || 0) * s;
    var who = o.who, c = o.cols || {}, flat = o.flat || 0, t = o.t || 0, big = who === 'r' ? 1.18 : 1;
    var body = flat || c.body, inner = flat || c.inner || body, bladeC = flat || c.blade, dark = flat || c.dark || 1;
    s *= big;
    function px(x) { return X + f * x * s; } function py(y) { return Y + y * s; }
    var lean = p[0], cr = p[1], hipY = -19 * (1 - cr * 0.55), hipX = -lean * 3;
    var sn = Math.sin(lean), cs = Math.cos(lean);
    var chX = hipX + sn * 13, chY = hipY - cs * 13, hdX = chX + Math.sin(lean * 1.25) * 7, hdY = chY - Math.cos(lean * 1.25) * 7;
    var st = p[5], ff = st * 8, bf = -st * 7;
    // legs
    D.line(g, px(hipX - 1), py(hipY), px(bf), py(0), body, Math.max(2, 3 * s));
    D.line(g, px(hipX + 1), py(hipY), px(ff), py(0), body, Math.max(2, 3 * s));
    D.rect(g, Math.min(px(ff), px(ff + 3)), py(-1), Math.max(2, 3 * s), Math.max(1, s), body);
    D.rect(g, Math.min(px(bf), px(bf + 3)), py(-1), Math.max(2, 3 * s), Math.max(1, s), body);
    // the Rival's six blades, behind the body
    if (who === 'r' && o.hand && !o.noBlade) {
      for (var i = 0; i < o.hand.length; i++) {
        var a = -2.75 + i * 0.36 + lean * 0.5 + Math.sin(t * 1.3 + i) * 0.03, len = o.hand[i].k === 'G' ? 15 : o.hand[i].k === 'F' ? 18 : 21;
        var bx = chX - 2, by = chY + 3, ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
        var bc = flat || (o.hand[i].spent ? (c.spent || 4) : bladeC), th = Math.max(2, (o.hand[i].k === 'G' ? 3 : 2) * s);
        D.line(g, px(bx), py(by), px(ex), py(ey), bc, th);
        if (o.hand[i].k === 'F') D.line(g, px(ex), py(ey), px(ex + Math.cos(a + 1.5) * 4), py(ey + Math.sin(a + 1.5) * 4), bc, Math.max(2, 2 * s));
        if (o.hand[i].k === 'G') D.line(g, px(ex - Math.cos(a + 1.57) * 3), py(ey - Math.sin(a + 1.57) * 3), px(ex + Math.cos(a + 1.57) * 3), py(ey + Math.sin(a + 1.57) * 3), bc, Math.max(2, 2 * s));
      }
    }
    // cloak: shoulders to a hem that hangs behind and swings a little
    var sway = Math.sin(t * 2.1 + (who === 'r' ? 1 : 0)) * 1.2 - lean * 6, hemB = hipX - 9 + sway, hemF = hipX + 6 + sway * 0.3, hemY = Math.min(-5, hipY + 12);
    D.poly(g, [px(chX - 5), py(chY - 1), px(chX + 5), py(chY), px(hemF), py(hemY), px(hipX), py(hemY + 2), px(hemB), py(hemY - 1)], body);
    if (inner !== body) D.poly(g, [px(chX + 1), py(chY + 2), px(chX + 4), py(chY + 2), px(hemF - 1), py(hemY - 2), px(hipX + 1), py(hemY - 1)], inner);
    // scarf: his alone, red, trailing behind
    if (who === 'r' && (flat || c.scarf)) {
      var w1 = Math.sin(t * 3) * 2, w2 = Math.sin(t * 3 + 1.4) * 3;
      D.poly(g, [px(chX - 3), py(chY - 3), px(chX + 4), py(chY - 2), px(chX + 3), py(chY + 1), px(chX - 9), py(chY + 2 + w1), px(chX - 19 - lean * 8), py(chY + 6 + w2), px(chX - 17 - lean * 8), py(chY + 1 + w2), px(chX - 8), py(chY - 1 + w1)], flat || c.scarf);
    }
    // hood and the dark in it
    D.poly(g, [px(hdX - 6), py(hdY - 3), px(hdX - 3), py(hdY - 8), px(hdX + 3), py(hdY - 7), px(hdX + 6), py(hdY - 2), px(hdX + 5), py(hdY + 5), px(hdX - 5), py(hdY + 5)], body);
    if (!flat) {
      if (who === 'r') {
        D.poly(g, [px(hdX), py(hdY - 4), px(hdX + 5), py(hdY - 3), px(hdX + 5), py(hdY + 2), px(hdX + 2), py(hdY + 5), px(hdX), py(hdY + 2)], c.mask || 10);
        D.rect(g, Math.min(px(hdX + 2), px(hdX + 4)), py(hdY - 2), Math.max(1, Math.round(2 * s)), Math.max(1, Math.round(s)), dark);
      } else D.poly(g, [px(hdX + 1), py(hdY - 4), px(hdX + 5), py(hdY - 2), px(hdX + 5), py(hdY + 3), px(hdX + 1), py(hdY + 3)], dark);
    }
    // the arm and the blade in the hand: the brightest thing on the screen
    var shX = chX + 2, shY = chY + 2, hx = shX + Math.cos(p[2]) * 9 * p[3], hy = shY + Math.sin(p[2]) * 9 * p[3];
    D.line(g, px(shX), py(shY), px(hx), py(hy), body, Math.max(2, 3 * s));
    if (!o.noBlade) {
      var bl = who === 'r' ? 24 : 22, tx = hx + Math.cos(p[4]) * bl, ty = hy + Math.sin(p[4]) * bl;
      D.line(g, px(hx), py(hy), px(tx), py(ty), bladeC, Math.max(2, 2 * s));
      D.line(g, px(hx - Math.sin(p[4]) * 2), py(hy + Math.cos(p[4]) * 2), px(hx + Math.sin(p[4]) * 2), py(hy - Math.cos(p[4]) * 2), body, Math.max(2, 2 * s));
      o.tip = { x: px(tx), y: py(ty) }; o.grip = { x: px(hx), y: py(hy) };
    }
    o.head = { x: px(hdX), y: py(hdY) }; o.chest = { x: px(chX), y: py(chY) };
    return o;
  }
  R.Fig = { draw: draw, mix: mix, P: P };
})(globalThis.RIVAL = globalThis.RIVAL || {});
