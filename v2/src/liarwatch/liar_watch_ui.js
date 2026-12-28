// SHOW ME MY RIVAL 2.0 - the Liar read from his body: the screen. Above, your health and how much thread is still in him. Below, your three buttons, which in room VI are no longer safe from him.
(function (R) {
  'use strict';
  var W = R.Watch, X = R.LiarWatch, K = R.Soot, M = Math, U = X.ui = {}, RED = R.Pal.R7.cloth, KS = W.KS, NAME = W.ui.NAME;
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  U.top = function (g, sc) {
    var F = sc.view, y = W.ui.layout().top, T = W.ui.T, i, w = 78, n = M.round(w * F.cuts / F.all), t = R.Engine.real, a, L = sc.lag; K.slab(g, 0, y + 14, false); T(g, 'YOU', 3, y + 5, K.BONE); for (i = 0; i < F.max; i++) RC(g, i < F.hp ? K.WHITE : K.DEEP, 23 + i * 6, y + 4, 5, 8);
    T(g, 'HIM', 177, y + 5, K.ASH, 'right'); for (i = 0; i < w; i++) { a = y + 8 + M.sin(i * 0.4 + t * 5) * (i < n ? 1.6 : 0); RC(g, i < n ? RED[4] : i < L ? K.WHITE : K.DEEP, 155 - i, a - (i < n ? 1 : 0), 1, i < n ? 3 : 1); }      // his thread: what is cut off is gone
  };
  U.rects = function () { var L = W.ui.layout(); return [0, 1, 2].map(function (i) { return { i: i, x: 2 + i * 59, w: 58, y: L.cards, h: L.cardH }; }); };
  U.hit = function (x, y) { var l = U.rects(), i, b; for (i = 0; i < 3; i++) { b = l[i]; if (x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 4 && y < b.y + b.h + 6) { U.at = { x: x, y: y, i: i }; return i; } } return null; };
  // Which blow lies on place i now, for the thumb. It is asked only when somebody presses, so it also keeps what was pressed
  function kind(sc, i) { var b = sc.b; if (sc.F.i !== 5) return KS[i]; return b && b.cards && (sc.cardsOn || sc.t < 0) ? X.card(b, i, sc.cardsOn ? sc.t : -1) : sc.F.order[i]; }
  U.kindAt = function (sc, i) { var q = kind(sc, i); if (q) { U.last = { i: i, k: q, t: sc.t, b: sc.b }; if (sc.stage && sc.stage.o) sc.stage.o.ground = q; } return q; };

  // ------------------------------------------------------------------ the holes he shot into them. They stay in that button until the fight is over, on its face only: a card with a mark on its back is no game. mem(): { S: [x, y], G, F } from its middle
  U.holes = {}; function mem() { var l = R.Save.data.liar; if (!l) return U.holes; if (!l.holes) l.holes = U.holes; U.holes = l.holes; if (U.hole) l.hole = U.hole; return l.holes; }
  U.holed = function () { var l = R.Save.data.liar; return U.hole || l && l.hole || null; };
  U.shoot = function (k, i) {                                            // under the thumb that was on it, but never so that the sign cannot be read
    var b = U.rects()[i], p = U.at && U.at.i === i ? [U.at.x - b.x - b.w / 2, U.at.y - b.y - b.h / 2] : [9, -b.h / 2 + 15], h; U.hole = k; h = mem(); p[0] = M.max(-20, M.min(20, p[0])); p[1] = M.max(-b.h / 2 + 11, M.min(b.h / 2 - 25, p[1])); if (M.abs(p[0]) < 9 && M.abs(p[1] + 6) < 9) p[0] = p[0] < 0 ? -11 : 11;
    h[k] = [M.round(p[0]), M.round(p[1])]; U.shot = { k: k, i: i, at: R.Engine.real }; return [b.x + b.w / 2 + h[k][0], b.y + b.h / 2 + h[k][1]];
  };
  function hole(g, k, w, dark, back) {                                   // drawn from the middle of the paper. A ring of torn bone, black inside, and the paper has cracked away from it
    var h = mem()[k], x, y, u, r, i, a, q, t; if (!h) return; x = h[0] * w * (back ? -1 : 1); y = h[1]; t = U.shot && U.shot.k === k ? R.Engine.real - U.shot.at : 9; u = t < 0.1 ? 1.7 : 1; r = 4.6 * u;
    for (i = 0; i < 6; i++) { a = i * 1.05 + 0.3 + k.charCodeAt(0); q = r + 4 + ((i * 7 + k.charCodeAt(0)) % 5) * u; X.body.seg(g, dark ? K.ASH : K.INK, x + M.cos(a) * r * w, y + M.sin(a) * r, x + M.cos(a + 0.2) * q * w, y + M.sin(a + 0.2) * q, 1); }
    for (i = -M.ceil(r + 1); i <= r + 1; i++) { q = M.sqrt(M.max(0, (r + 1.4) * (r + 1.4) - i * i)) * w; RC(g, dark ? K.BONE : K.WHITE, x - q, y + i, q * 2, 1); } for (i = -M.ceil(r); i <= r; i++) { q = M.sqrt(M.max(0, r * r - i * i)) * w + ((i * i * 3 + 7) % 3 - 1) * 0.6; RC(g, K.INK, x - q, y + i, q * 2, 1); }
    if (t < 1.6) for (i = 0; i < 5; i++) { a = t * (16 + i * 7); if (a > 34) continue; RC(g, i & 1 ? K.ASH : K.BONE, x - 1 + M.sin(t * 7 + i * 2) * (1 + a * 0.12), y - 3 - a, a > 20 ? 1 : 3, 2); }      // it smokes
    if (t < 0.5) for (i = 0; i < 14; i++) { a = i * 2.4; q = t * (50 + (i * 37) % 60); RC(g, i % 3 ? K.WHITE : K.ASH, x + M.cos(a) * q, y + M.sin(a) * q * 0.8 + t * t * 180, 3 - (t > 0.25 ? 1 : 0), 2); }
  }

  // ------------------------------------------------------------------ one button, anywhere on the screen. x, y: its middle. o: { f: 1 face .. 0 back, r: turned, s: size, press, dim, show: dim, but the picture white, top: it is above the others, ready: a back with a white edge, he has let go of it }
  function shake(g, x, y, c) {                                           // an open hand, held out: nothing on it says which blow it is
    g.drawImage(K.keep('lwhand' + c, function () { var p = K.plate(30, 26), cv, s, i, r; p.poly([3, 9, 17, 8, 18, 20, 3, 19], 0); p.line(17, 10, 26, 9, 0, 3); p.line(17, 13, 28, 13, 0, 3); p.line(17, 16, 27, 17, 0, 3); p.line(16, 19, 24, 20.5, 0, 3); p.line(8, 9, 16, 3, 0, 3.6); p.rect(0, 7, 3, 14, 0); s = p.ink(1, { warp: 0.5, dry: false, seed: 5 }); cv = document.createElement('canvas'); cv.width = 30; cv.height = 26; r = cv.getContext('2d'); r.fillStyle = R.Pal.hex[c]; for (i = 0; i < s.a.length; i++) if (s.a[i] >= 0) r.fillRect(i % 30, i / 30 | 0, 1, 1); return cv; }), M.round(x), M.round(y));
  }
  function paint(g, sc, k, b, o) {
    var w = M.round(b.w * M.abs(2 * o.f - 1)), h = b.h, ink = o.press || o.show ? K.WHITE : o.dim ? K.DUST : K.INK, m = M.round((h - 62) / 2), back = o.f < 0.5, u = w / b.w, x, y, hot; if (w < 3) return; x = -(w >> 1); y = -(h >> 1);
    if (o.top) RC(g, K.INK, x - 2, y - 2, w + 4, h + 4);
    if (back) { if (o.plain) K.paper(g, x, y, w, h, 44, { kind: 3 }); else U.back(g, x, y, w, h, o.press); if (o.ready && w > 50) { RC(g, K.BONE, x + 1, y + 1, w - 2, 1); RC(g, K.BONE, x + 1, y + h - 2, w - 2, 1); RC(g, K.BONE, x + 1, y + 1, 1, h - 2); RC(g, K.BONE, x + w - 2, y + 1, 1, h - 2); } return; }
    hot = U.shot && U.shot.k === k && R.Engine.real - U.shot.at < 0.8;
    if (!hot && !U.lit && u > 0.97 && !sc.offer && R.Sign && R.Sign.button(g, sc, { k: k, x: x, y: y, w: b.w, h: h }, function (c) { K.sign(g, k, x + 15, y + 9 + m, 28, c); W.ui.T(g, NAME[k], x + 29, y + 45 + m, c, 'center'); })) { hole(g, k, u, true); return; }
    K.paper(g, x, y, w, h, 31 + KS.indexOf(k), { kind: hot ? 3 : o.press ? 2 : o.dim ? 3 : 0 }); if (hot) ink = K.HIS;
    if (u > 0.6) { if (sc.offer) { shake(g, x + (w >> 1) - 15, y + 11 + m, ink); W.ui.T(g, 'SHAKE', 0, y + 45 + m, ink, 'center'); } else { K.sign(g, k, -14, y + 9 + m, 28, ink); W.ui.T(g, NAME[k], 0, y + 45 + m, ink, 'center'); } } hole(g, k, u, hot || o.press || o.dim);
  }
  U.card = function (g, sc, k, x, y, o) { var b = U.rects()[0]; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); if (o.r) g.rotate(o.r); if (o.s && o.s !== 1) g.scale(o.s, o.s); paint(g, sc, k, b, o); g.restore(); };
  // face down: his mask, and his thread tied round it. All three are alike
  U.back = function (g, x, y, w, h, press) {
    var t = R.Engine.real, i, u = w / 58, cx = x + w / 2, cy = y + h * 0.44, q; if (w < 3) return; K.paper(g, x, y, M.round(w), h, 44, { kind: press ? 2 : 3 }); if (w < 12) return;
    for (i = 0; i < w - 4; i++) RC(g, RED[4], x + 2 + i, cy + 1 + M.sin(i * 0.2 / u + t * 3), 1, 2); for (i = 0; i < h - 4; i++) RC(g, RED[4], cx - 1 + M.sin(i * 0.2 + t * 3) * 0.8, y + 2 + i, M.max(1, 2 * u), 1);
    for (i = -14; i < 15; i++) { q = M.sqrt(1 - i * i / 225) * (10.5 - i * 0.12) * u; RC(g, K.INK, cx - q - 1, cy + i, q * 2 + 2, 1); } for (i = -13; i < 14; i++) { q = M.sqrt(1 - i * i / 196) * (9.5 - i * 0.12) * u; RC(g, K.WHITE, cx - q, cy + i, q * 2, 1); }
    RC(g, K.INK, cx - 6 * u, cy - 3, 4 * u, 2); RC(g, K.INK, cx + 2 * u, cy - 3, 4 * u, 2); RC(g, K.INK, cx - 3 * u, cy + 7, 6 * u, 1);
  };

  // ------------------------------------------------------------------ room VI: three-card monte. One long white finger for each card, up from below where your own thumbs are, tied to it by the thread
  var FW = 17, FH = 96;
  function finger(g, x, y, bend) {                                       // x, y: its tip
    var c = K.keep('lwfinger' + bend, function () { return K.from(FW, FH, function (X0, Y) { var u = X0 - (FW - 1) / 2 - bend * M.sin(Y / 30) * 1.2, a = M.abs(u), w = (Y < 8 ? 6.2 * M.sqrt(M.max(0, 1 - (8 - Y) * (8 - Y) / 64)) : 6.2 + (Y > 26 && Y < 32 ? 0.9 : 0)) + (K.fl(X0, Y) - 0.5) * 0.6; if (a > w + 1.2) return -1; if (a > w) return 0; if (Y > 2 && Y < 11 && a < 3.4) return a > 2.7 || Y > 9.6 ? 2 : 6; if ((M.abs(Y - 27) < 0.8 || M.abs(Y - 31) < 0.8) && a < 4) return 1; return u > w * 0.45 ? 3 : K.st(X0, Y) < 0.18 ? 4 : 5; }); }).get(0), i, k;
    g.drawImage(c, M.round(x - FW / 2), M.round(y)); for (k = 0; k < 2; k++) for (i = 0; i < 14; i++) RC(g, RED[(i + k) % 4 ? 4 : 2], x - 7 + i, y + 16 + k * 3 + (i & 3 ? 0 : 1), 1, 2);
  }
  // Where each of the three lies t seconds after he began: { S: { p: place 0..2, z: over (1) or under (-1) the other one }, .. }
  function places(c, t) {
    var q = c.from.slice(), r = {}, i, s, u, h, mv = null; for (i = 0; i < c.swaps.length; i++) { s = c.swaps[i]; if (t < s.t0) break; if (t < s.t1) { mv = s; break; } h = q[s.a]; q[s.a] = q[s.b]; q[s.b] = h; }
    q.forEach(function (k, i) { r[k] = { p: i, z: 0 }; }); if (mv) { u = W.ease((t - mv.t0) / (mv.t1 - mv.t0)); h = mv.b - mv.a; r[q[mv.a]] = { p: mv.a + h * u, z: M.sin(u * M.PI) }; r[q[mv.b]] = { p: mv.b - h * u, z: -M.sin(u * M.PI) }; } return r;
  }
  function turn(now, at, sec) { return M.max(0, M.min(1, (now - at) / sec)); }
  function monte(g, sc, rs) {
    var b = sc.b, now = R.Engine.real, c = b.cards, run = U.run, t, l, up = 1, wrong, right;
    if (sc.cardsOn) { if (!run || run.b !== b || !run.live) run = U.run = { b: b, live: true }; t = sc.t; }
    else if (run && run.b === b) { if (run.live) { run.live = false; run.at = now; run.t = sc.t; run.k = U.last && U.last.b === b ? U.last.k : null; run.i = U.last ? U.last.i : 0; } t = run.t + M.max(0, now - run.at - 0.45) * 3.4; if (t > c.end) t = M.max(run.t, c.end + 0.01); }
    else t = -1;
    l = places(c, t); right = b.real ? W.ANSWER[b.real] : null; wrong = run && run.b === b && right && run.k !== right;
    if (t < 0) up = turn(sc.t, -0.42, 0.42); else if (run.live) up = t > c.end ? 1 - turn(t, c.end + 0.05, 0.16) : 1; else up = run.t < c.end ? 1 - turn(now, run.at, 0.12) : 0;
    KS.map(function (k) { var q = l[k], f, i = q.p, o; if (t < 0) f = 1 - M.max(0, M.min(1, (sc.flip || 0) * 1.7 - i * 0.35)); else if (run.live) f = 0; else f = k === run.k ? turn(now, run.at, 0.1) : wrong && k === right ? turn(now, run.at + 0.2, 0.12) : turn(now, run.at + 0.62, 0.16);
      o = { k: k, z: q.z, x: rs[0].x + 29 + i * 59, y: rs[0].y + rs[0].h / 2 - q.z * (q.z > 0 ? 13 : 9), f: f, top: q.z > 0, press: run && !run.live && k === run.k && now - run.at < 0.5, dim: true, show: t < 0, ready: run && run.live && t > c.end }; if (t < 0 && f < 1) o.y -= M.sin(f * M.PI) * 5; return o; })
      .sort(function (p, q) { return p.z - q.z; }).forEach(function (o) { if (loose(o.k)) return; U.card(g, sc, o.k, o.x, o.y, o); if (up > 0) finger(g, o.x + (o.z ? o.z * 3 : 0), o.y + rs[0].h / 2 - 17 + (1 - up) * 40 + (o.z ? 0 : M.sin(now * 5 + o.x) * 1), o.z > 0.2 ? 1 : o.z < -0.2 ? -1 : 0); });
  }

  // ------------------------------------------------------------------ what a scene does to them. U.loose: { S: { x, y, r, s, f, over } } where a button is that has left its place; none of them once you may press again. U.fx: things over the whole screen, f(g, sc) -> true: it is over
  U.loose = null; U.fx = []; U.lit = false; U.fold = 1; U.jolt = 0;
  function loose(k) { return U.loose && U.loose[k]; }
  U.place = function (sc, k) { var i, b; for (i = 0; i < 3; i++) if ((sc.F.i === 5 ? sc.F.order : KS)[i] === k) break; b = U.rects()[i % 3]; return { x: b.x + b.w / 2, y: b.y + b.h / 2, i: i % 3 }; };
  U.hand = function (g, sc) {
    var L = W.ui.layout(), rs = U.rects(), b = sc.b, k, q, sh = M.max(0, U.jolt - R.Engine.real); if (sc.open && !sc.offer) { U.loose = null; U.lit = false; } K.slab(g, L.y, R.Engine.H - L.y, true); g.save(); if (sh) g.translate(M.round((M.random() - 0.5) * 24 * sh), M.round((M.random() - 0.5) * 24 * sh));
    if (sc.F.i === 5 && b && b.cards && (sc.cardsOn || sc.t < 0 || U.run && U.run.b === b)) monte(g, sc, rs);
    else rs.forEach(function (r) { var k = kind(sc, r.i), press = sc.pressed === r.i && !(sc.landed && (sc.open || R.Engine.real - sc.landed > 0.75)); if (!loose(k)) U.card(g, sc, k, r.x + 29, r.y + r.h / 2, { f: U.fold, plain: true, press: press, show: sc.F.i === 5 && sc.eyes && !press && !sc.open, dim: !sc.open && !press || sc.only && sc.only !== k }); });
    if (U.loose) for (k in U.loose) { q = U.loose[k]; if (q) U.card(g, sc, k, q.x, q.y, { f: q.f === undefined ? 1 : q.f, r: q.r, s: q.s, top: true }); } g.restore();
    if (U.fx.length) U.fx = U.fx.filter(function (f) { return !f(g, sc); });
  };
  // the last three: what happens to the drawing of you. The words say what is done, never what it is worth
  var ROWS = [['S', 'CUT IT DOWN'], ['G', 'PUT IT ON'], ['F', 'TURN YOUR BACK']];
  function rows() { var b = W.ui.layout().bottom; return ROWS.map(function (q, i) { return { k: q[0], s: q[1], x: 2, y: b - 114 + i * 38, w: 176, h: 37 }; }); }
  U.choice = function (g, sc) { var l = rows(); K.slab(g, l[0].y - 4, 400, true); l.forEach(function (b, i) { var dn = sc.pressed === b.k, y = b.y + (dn ? 1 : 0), h; K.paper(g, b.x, y, b.w, b.h, 60 + i, { kind: dn ? 2 : 0, deep: 3 }); K.sign(g, b.k, b.x + 8, y + 7, 22, dn ? K.BONE : K.INK); h = K.fit(b.s, 14, 134); K.big(g, b.s, b.x + 38, y + 18 - (h >> 1), h, dn ? K.WHITE : K.INK); }); };
  U.chosen = function (y) { var l = rows(), i; for (i = 0; i < 3; i++) if (y >= l[i].y && y < l[i].y + l[i].h + 1) return l[i].k; return null; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
