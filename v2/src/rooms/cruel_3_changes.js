// SHOW ME MY RIVAL 2.0 - the Cruel: how it becomes its next form (R.Pale.turns). And the tools for all scenes, R.Pale.X (first part). No change is hidden: the light, the floor and the thing itself go over into the next thing.
//   2  the doors sink into the floor and take its legs with them. It does not notice, and stays hanging where it was
//   3  the light lets go of the floor and goes up. So does it: first it bows, further than one can bow, and then it falls, upwards
//   4  all the light runs together behind it. One hand on the floor, and it lets itself down round that hand
//   5  it comes to you, and there is only the door in its head left; then the pillars lift their feet
(function (R) {
  'use strict';
  if (!R.Pale || !R.PalePlace || !R.Rig7) return;
  var A = R.Pale, O = R.Art.pale7, H = R.Fort.H, G = R.Rig7, K = R.Grit.kit, ST = R.Grit.stain, M = Math, RAD = M.PI / 180, PR = R.Pal.R7, INK = PR.night[0], B5 = PR.bone[5], B4 = PR.bone[4], B2 = PR.bone[2], X = A.X = {}, T = A.turns, p = O.p, mv = O.mv, over = O.poses;
  var AR = R.Classic.sets.f_cruel.arena(), back0 = AR.back, NOW = null;
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function ease(u) { u = cl(u); return u * u * (3 - 2 * u); }
  function span(u, a, b) { return ease((u - a) / (b - a)); }
  X.cl = cl; X.tw = tw; X.mix = mix; X.ease = ease; X.span = span; X.sfx = sfx;

  // ================================================================ the stage in our hands
  // Q = X.on(S): lists of f(g, ox, fy, t) behind and before the bodies, Q.paint f(p) into the place itself (p as in R.Grit.place: it does not grow with the eye), Q.acts other bodies, Q.each f(dt)
  // Q.show(a, f): the body a is drawn by f(g, draw, ox, fy) and not by the stage: cut off somewhere, turned over. X.off(S) gives everything back
  X.on = function (S) {
    var st = S.st, k = S.kit, Q = S.palescene, ov = S.V.over, vy = S.V.y; k.reset(); S.V.over = ov; if (ov) { k.halt(S.V); S.V.y = vy; S.V.airborne = false; } if (!Q) Q = S.palescene = {}; Q.S = S; Q.back = []; Q.front = []; Q.paint = null; Q.acts = []; Q.each = null; NOW = Q;
    S.busy = true; S.pace = null; st.breathe(false); st.anchor = null; R.Engine.timeScale = 1; S.P.free = S.V.free = true;
    function mine() { if (NOW === Q && R.Scenes.nfight.stage === S) return true; if (NOW === Q) NOW = null; st.behind = st.front = st.each = null; return false; }
    st.behind = function (g, ox, fy) { if (mine()) Q.back.forEach(function (f) { f(g, ox, fy, st.clock); }); };
    st.front = function (g, ox, fy) { if (mine()) Q.front.forEach(function (f) { f(g, ox, fy, st.clock); }); };
    st.each = function (dt) { if (!mine()) return; Q.acts.forEach(function (a) { k.step(a, dt); }); if (Q.each) Q.each(dt); };
    return Q;
  };
  X.off = function (S) { var st = S.st, c = st.cam; NOW = null; S.palescene = null; st.behind = st.front = st.each = null; S.P.hidden = S.V.hidden = S.P.free = S.V.free = false; S.P.sink = S.V.sink = false; O.add = null; O.lone = false; c.hold = null; c.zf = 0; c.fast = 6; S.kit.black(0); };
  // something between back and front, at the depth of the bodies: list 'back' or 'front'
  X.body = function (S, a, f) { var k = S.kit; return function (g, ox, fy) { var h = a.hidden; a.hidden = false; if (f) f(g, function () { k.drawActor(g, a, fy, false); }, ox, fy); else k.drawActor(g, a, fy, false); a.hidden = h; }; };
  AR.back = function (g, t, cam, op) {
    var L = R.Lens7, p = L.place, Q = NOW; if (!Q || !Q.paint || Q.S.o !== op) { back0(g, t, cam, op); return; }
    L.place = function (own) { L.place = p; if (!(R.Grit.rush.k > 0)) paint(Q, g, t, cam, op); p(own); }; try { back0(g, t, cam, op); } finally { L.place = p; }
  };
  function paint(Q, g, t, cam, op) {
    var h = ST.k > 0 ? ST.hue : 0, cx = M.round(cam.x || 0), fy = M.round(op.floorY - (cam.y || 0)); function go(hue) { Q.paint({ g: g, t: t, cx: cx, fy: fy, o: op, hue: hue, m: K.HUES[hue], v: M.floor(t * 6) % 3, K: K }); }
    go(h && ST.k >= 1 ? h : 0); if (h && ST.k < 1) { g.save(); K.torn(g, ST.x - cx, fy + ST.y, ST.k * 520); g.clip(); go(h); g.restore(); }
  }
  // the place once more, among the bodies: for a hole in one of them. Only where the picture is whole or twice as large does it lie exactly on itself
  X.see = function (S, g, ox, fy) { var L = R.Lens7, p = L.place; L.place = function () { /* it has it already */ }; try { AR.back(g, S.st.clock, { x: ox, y: 0 }, S.o); } finally { L.place = p; } };
  // inside Q.paint: the whole place as it is in form n
  X.raw = function (p, n) { var L = R.Lens7, q = L.place, f = p.o.form; L.place = function () { /* not yet */ }; p.o.form = n; try { back0(p.g, p.t, { x: p.cx, y: 0 }, p.o); } finally { L.place = q; p.o.form = f; } };
  // a sheet of the place, w x h large, its left top corner at x, y
  X.sheet = function (p, n, x, y, w, h, W0, H0) { var g = p.g; g.save(); g.translate(M.round(x), M.round(y)); g.scale(M.round(w) / W0, M.round(h) / H0); R.PalePlace.put(g, n, 0, 0, 0, 1, 0, 0, p.hue); g.restore(); };
  X.clip = function (g, x, y, w, h, f) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
  X.doorX = function (i, cx) { return 20 + i * 58 - cx * 0.55; }; X.doorH = function (i) { return 96 + K.h(i, 3, 5) * 46; };
  // a hall of our own over the whole place: doors [{ x, w, h, lit }] on the picture, and where the piers stand
  X.wall = function (p) { var i, g = p.g; K.fill(g, INK, 0, 0, 180, p.fy + 200); for (i = 0; i < 2; i++) { X.sheet(p, 'wall', i * 180 - K.md(p.cx * 0.3, 180), p.fy - 260, 180, 260, 180, 260); X.sheet(p, 'floor', i * 240 - K.md(p.cx, 240), p.fy, 240, 100, 240, 100); } };
  X.hall = function (p, doors, piers) {
    var i, d, z, c; X.wall(p);
    for (i = 0; i < doors.length; i++) { d = doors[i]; z = d.lit; if (z <= 0.02) { X.sheet(p, 'shut', d.x - d.w * 0.62, p.fy - 6 - d.h, d.w * 1.25, d.h, 40, 190); continue; } c = d.w * (0.12 + 0.88 * z); X.sheet(p, 'door', d.x - c / 2, p.fy - 6 - d.h, c, d.h, 40, 190); X.sheet(p, 'beam', d.x - d.w * 1.09 * z, p.fy + 1, d.w * 2.18 * z, 90, 70, 90); }
    for (i = 0; i < (piers || []).length; i++) X.sheet(p, 'pier', piers[i] - 15, p.fy - 258, 30, 260, 30, 260);
  };
  X.cam = function (S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; };
  X.cutTo = function (S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 9; };      // 1: all of it, 1.7: twice as near
  X.during = function* (sec, f) { var E = R.Engine, t0 = E.time, u = 0; while (u < 1) { u = cl((E.time - t0) / sec); f(u); if (u < 1) yield 0; } };
  // where a hand is. i: 11 the sword's hand, 16 the other, 2 the neck, 0 the hip
  X.pt = function (a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; };
  X.fine = function () { var q = R.Lens7.state(); return q.sw > 0 && q.sw < 120 ? 0.5 : 1; };
  X.fill = function (g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); };
  // the mask: the shape everything here has. w how much of its breadth is turned to you (1 all, 0 its edge), a degrees, inside: you see what he saw
  X.mask = function (g, x, y, w, a, inside, s) {
    var q = X.fine(), hw = 4.1 * (s || 1), h = 11.4 * (s || 1), i, j, d, c = M.cos((a || 0) * RAD), n = M.sin((a || 0) * RAD), u, v, X0, Y0, e; w = M.max(0.24, w);
    for (e = 0; e < 2; e++) for (Y0 = -9 * (s || 1); Y0 <= 9 * (s || 1); Y0 += q) for (X0 = -8 * (s || 1); X0 <= 8 * (s || 1); X0 += q) {
      u = X0 * c + Y0 * n; v = -X0 * n + Y0 * c; d = R.PalePlace.maskD(u / w, v + h * 0.46, hw, h); if (e ? d < 0 : d < -1.1 / w) continue; i = u / w; j = v;
      X.fill(g, !e ? INK : inside ? (d < 0.8 ? B4 : INK) : M.abs(j + 0.2 * (s || 1)) < 0.75 && M.abs(M.abs(i) - 1.75 * (s || 1)) < 1.05 * (s || 1) ? INK : i > 2.6 * (s || 1) || j > 4.6 * (s || 1) ? B4 : B5, M.round((x + X0) / q) * q, M.round((y + Y0) / q) * q, q, q);
    }
  };
  // a picture of a body as it stands now, to be moved about as a thing. bits(g, x, y, y0, y1): only what lies between y0 and y1 above its feet; x0, x1 ahead of them
  X.photo = function (a) {
    var s = G.stateOf(a), c = document.createElement('canvas'), d = s.d, f = a.flip ? -1 : 1, ax = a.flip ? G.W - G.X0 : G.X0; c.width = G.W; c.height = G.H; c.getContext('2d').drawImage(s.cv, s.left, s.ry0, s.w, s.h, s.left, s.ry0, s.w, s.h);
    return { cv: c, d: d, f: f, draw: function (g, x, y, y0, y1, x0, x1) { x0 = x0 === undefined ? -140 : x0; x1 = x1 === undefined ? 140 : x1; var l = f > 0 ? x0 : -x1, w = (x1 - x0) * d, h = (y1 - y0) * d, sx = ax + l * d, sy = G.Y0 - y1 * d; if (sx < 0) { w += sx; l -= sx / d; sx = 0; } if (sy < 0) { h += sy; y1 += sy / d; sy = 0; } w = M.min(w, G.W - sx); h = M.min(h, G.H - sy); if (w < 1 || h < 1) return; g.drawImage(this.cv, sx, sy, w, h, M.round((x + l) * d) / d, M.round((y - y1) * d) / d, w / d, h / d); } };
  };

  // the ring of its head as a thing: x, y its middle, a degrees, s how large, w how much of it is turned to you, k: only black
  var RIM = [-9.4, 11, -3, 14.6, 5, 13.4, 10.4, 7.6, 10, -2, 7, -10.4, 1.6, -15, -4, -13.6, -9, -7, -11, 2], HOLE = [4.6, 5.4, 5.8, 5.8, 5.6, 5.2, 4.6, 3.8, 2.8, 1.5], RP = {};
  function inRim(x, y, e) { var i, j, c = false; x *= e; y *= e; for (i = 0, j = 18; i < 20; j = i, i += 2) if (RIM[i + 1] > y !== RIM[j + 1] > y && x < (RIM[j] - RIM[i]) * (y - RIM[i + 1]) / (RIM[j + 1] - RIM[i + 1]) + RIM[i]) c = !c; return c; }
  function inHole(x, y, e) { var v = (8.6 + e - y) / (17.6 + 2 * e); return v >= 0 && v < 1 && M.abs(x + 0.4) < HOLE[v * 10 | 0] + e; }
  X.ring = function (g, x, y, a, s, w, k) {
    s = s || 1; w = w === undefined ? 1 : M.max(0.12, M.abs(w)); a = M.round((a || 0) / 6) * 6 % 360; var id = a + '/' + M.round(s * 20) + '/' + M.round(w * 12) + (k ? 'k' : ''), c = RP[id], n = M.ceil(17 * s) * 2, i, j, G2, X0, Y0, u, v, r = -a * RAD, e;
    if (!c) { c = RP[id] = document.createElement('canvas'); c.width = c.height = n * 2; G2 = c.getContext('2d'); for (j = 0; j < n * 2; j++) for (i = 0; i < n * 2; i++) { X0 = (i + 0.5 - n) / 2 / s / w; Y0 = (n - j - 0.5) / 2 / s; u = X0 * M.cos(r) - Y0 * M.sin(r); v = X0 * M.sin(r) + Y0 * M.cos(r); if (inHole(u, v, -0.9) || !inRim(u, v, 0.94)) continue; e = k || inHole(u, v, 0.2) || !inRim(u, v, 1.03) || X0 > 6.6 && Y0 < 7 || Y0 < -11.4 && X0 > -1 || M.abs(v - u * 0.55 + 0.2) < 0.4 && u > 5.6; G2.fillStyle = R.Pal.hex[e ? INK : R.Grit.h(i >> 1, j >> 1, 5) < 0.06 ? B2 : B5]; G2.fillRect(i, j, 1, 1); } }
    g.drawImage(c, M.round((x - n / 2) * 2) / 2, M.round((y - n / 2) * 2) / 2, n, n);
  };
  // a scarf with nobody in it, from x, y down; fl: the floor, it lies down there
  X.scarf = function (g, x, y, n, t, lean, fl) { var i, j, a, c = PR.cloth, X0, Y0; for (j = 0; j < 2; j++) { X0 = x; Y0 = y; for (i = 0; i < n; i++) { a = M.sin(t * 2.2 - i * 0.35) * 0.35 + (lean || 0) * M.min(1, i / 6); X0 += M.sin(a) * 1.2; Y0 += M.cos(a) * 1.2; if (Y0 > fl) { Y0 = fl; X0 += 0.9; } if (!j) X.fill(g, INK, M.round(X0 * 2) / 2 - 2.5, M.round(Y0 * 2) / 2 - 0.5, 5, 2); else X.fill(g, c[M.sin(i * 0.6 - t * 2) > 0 ? 3 : 2], M.round(X0 * 2) / 2 - 2, M.round(Y0 * 2) / 2, 3.5, 1.5); } } };
  // a sword on the floor, or in the air: x, y its handle, a degrees (0 it points right)
  X.sword = function (g, x, y, a, n) { var i, c = M.cos(a * RAD), s = -M.sin(a * RAD), q; for (q = 0; q < 2; q++) for (i = -4; i <= n; i += 0.5) { if (!q) X.fill(g, INK, M.round((x + c * i) * 2) / 2 - 1, M.round((y + s * i) * 2) / 2 - 1, 2.5, 2.5); else X.fill(g, i < 0 ? PR.bone[1] : i < 1 ? B2 : B5, M.round((x + c * i) * 2) / 2 - 0.5, M.round((y + s * i) * 2) / 2 - 0.5, i < 0 ? 1.5 : 1, i < 1 ? 1.5 : 1); } };
  // the same photo, all black
  X.ink = function (ph) { var c = document.createElement('canvas'), g; c.width = ph.cv.width; c.height = ph.cv.height; g = c.getContext('2d'); g.drawImage(ph.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = R.Pal.hex[INK]; g.fillRect(0, 0, c.width, c.height); return c; };
  // only the long arm of it, as a thing
  X.armPhoto = function (S, a) { var l = O.lone, r = O.riv, c = document.createElement('canvas').getContext('2d'), p; O.lone = 'arm'; O.riv = 'none'; a.rig7.clock = -1; S.kit.drawActor(c, a, 0, false); p = X.photo(a); O.lone = l; O.riv = r; a.rig7.clock = -1; return p; };
  // a piece of a photo, turned about its own middle (mx, my in the body's units)
  X.piece = function (g, ph, x, y, a, y0, y1, x0, x1) { var mx = (x0 + x1) / 2 * ph.f, my = (y0 + y1) / 2; g.save(); g.translate(M.round((x + mx) * 2) / 2, M.round((y - my) * 2) / 2); if (a) g.rotate(a * RAD); g.imageSmoothingEnabled = false; ph.draw(g, -mx, my, y0, y1, x0, x1); g.restore(); };

  function* home(S) { S.busy = true; yield* A.stance(S, 0.4); S.busy = true; var Q = X.on(S); X.cam(S, 1, S.mid, 3); if (R.Scenes.nfight.stage === S) R.Scenes.nfight.line = null; return Q; }
  // the same pose for one who hangs from a ceiling C above the floor: what was up is down
  function mir(q, C, d) { var r = {}, k; for (k in q) r[k] = q[k]; ['h', 'n', 'f', 'g', 'a', 'o'].forEach(function (k) { if (r[k]) r[k] = [r[k][0], C - r[k][1]]; }); r.s = -(q.s || 0); r.r = -(q.r || 0); r.b = -(q.b || 0); r.e = -(q.e || 1); r.oe = -(q.oe || -1); return mv(r, d || {}); }

  // ================================================================ 2: THE FLOOR TAKES ITS LEGS
  T[2] = function* (S) {
    var Q = yield* home(S), k = S.kit, P = S.P, V = S.V, o = S.o, q = { sink: 0, mist: 0, cut: 200, tail: 0, lift: 0 }, ph = null, i, C = over.c_still[0], x, form = 1;
    Q.paint = function (p) {
      var i, z, h, g = p.g; if (form > 1) return;
      X.clip(g, 0, 0, 180, p.fy, function () {
        for (i = 0; i < 6; i++) { x = X.doorX(i, p.cx); if (x < -30 || x > 210) continue; h = X.doorH(i); z = q.sink * (h + 14) * (0.86 + 0.14 * K.h(i, 7, 2)) + (q.sink > 0.98 ? 40 : 0); X.sheet(p, 'door', x - 16, p.fy - 6 - h + z, 32, h, 40, 190); }
        for (i = -1; i < 5; i++) { x = i * 108 + 60 - p.cx * 0.8; X.sheet(p, 'pier', x - 15, p.fy - 258 + q.sink * q.sink * 270, 30, 260, 30, 260); }
        h = 85.5 * q.mist; if (h > 1) for (i = 0; i < 2; i++) X.sheet(p, 'mist', i * 260 - K.md(p.cx * 0.6 + p.t * 5, 260), p.fy - h + 6, 260, 86, 260, 90);
      });
      z = 1 - q.sink; if (z > 0.02) for (i = 0; i < 6; i++) { x = X.doorX(i, p.cx); if (x > -40 && x < 220) X.sheet(p, 'beam', x - 35 * (0.4 + 0.6 * z), p.fy + 1, 70 * (0.4 + 0.6 * z), M.max(2, 90 * z), 70, 90); }
      if (q.mist > 0.04) X.sheet(p, 'wide', 5 - p.cx * 0.1, p.fy, 170, M.max(1, 50 * q.mist), 170, 100);
    };
    for (i = 0; i < 6; i++) o.lit[i] = 0;                                                    // from here on the doors are ours; they look the same
    Q.front.push(X.body(S, V, function (g, draw, ox, fy) { if (q.cut > 150) draw(); else { g.save(); g.beginPath(); g.rect(0, 0, 180, fy - q.cut); if (ph) g.rect(0, 0, V.x - ox - 13, fy); g.clip(); draw(); g.restore(); } if (ph) X.clip(g, 0, 0, 180, fy, function () { ph.draw(g, V.x - ox, fy + q.sink * 62, -2, 36, -30, 13); }); }));
    yield 0.05; V.hidden = true; k.play(P, 'stand', 0.3); yield 0.75;
    // the stones give way under all of it, evenly
    ph = X.photo(V); q.cut = 34; O.legs = 0; O.add = function (P_) { var u = ease(q.lift); P_[1] -= 6 * (1 - u); P_[3] -= 6 * (1 - u); };
    sfx('stone', 0.3, 0.9); sfx('hunt_step', 0.5, 0.5); k.shake(1.5); tw(q, 'sink', 1, 2.9, 'in'); X.cam(S, 1.1, S.mid, 1.4);
    yield 1.1; for (i = 0; i < 3; i++) { sfx('stone', 0.34 + i * 0.05, 0.6); k.shake(1); if (i === 1) { k.play(P, 'guard', 0.4, 0, 1); tw(q, 'mist', 1, 1.6); } yield 0.55; }
    // what is left of it does not come down. The end of its spine drops out, and the hand leaves the floor
    k.play(V, 'c_still', 1.1, 0, 0); tw(q, 'lift', 1, 1.1); yield 0.6; ph = null; q.cut = 34; tw(q, 'cut', -2, 0.6, 'in'); sfx('string', 0.5, 0.5); sfx('gust', 0.5, 0.5); yield 0.7;
    x = V.x; form = 2; A.form(S, 2); o.lit = [1, 1, 1, 1, 1, 1]; V.x = V.px = x; k.play(V, 'c_still'); O.add = null; Q.front.length = 0; V.hidden = false; P.flip = false; yield 0.5; X.off(S);
  };

  // ================================================================ 3: IT FALLS UPWARDS
  var C3 = 138, BOW = p([-2, 58], [12, 34], [8, 0], [-8, 0], [18, 3], -80, [2, 12], { b: 0, fg: 0.9, r: 10, u: [0, 0, 0, 1] });
  O.clip('d_bow', [700, 420, 900, 400], { fast: 0.3 }, [over.c_still[0], p([-5, 42], [18, 56], [8, 0], [-8, 0], [32, 8], -76, [12, 14], { b: -5, fg: 0.7, r: -30 }), mv(BOW, { h: [-3, 50], n: [16, 31] }), mv(BOW, { h: [-3, 50], n: [15, 30], r: 24 })]);
  O.clip('d_upfall', [70, 110, 90, 260, 500], { fast: 0.03, contact: 2 }, [
    mir(mv(BOW, { h: [-3, 56], n: [15, 36] }), C3, { u: [0.2, 0, 0, 1] }), mir(mv(BOW, { h: [-3, 86], n: [6, 60], a: [10, 26] }), C3, { u: [0.4, 0, 0, 0.7] }),
    p([-3, 24], [4, 48], [10, 0], [-13, 0], [10, 96], 70, [-10, 70], { b: -4, fg: 1, r: 30, e: -1, u: [0.3, 0, 0, 0] }), p([-3, 34], [2, 60], [8, 0], [-10, 0], [6, 122], 86, [-8, 88], { b: 0, fg: 0.8, r: 20, e: -1 }), over.c_hang[0]]);
  T[3] = function* (S) {
    var Q = yield* home(S), k = S.kit, P = S.P, V = S.V, o = S.o, q = { top: 0, bot: 0 }, x = V.x, i;
    // the bank of light comes off the floor and climbs. What it leaves behind is the vault
    Q.paint = function (p) {
      var g = p.g, T_ = p.fy - 79 - q.top * 330, B = p.fy - q.bot * 330, i, y, x0; if (q.bot >= 1) return;
      function bank() { for (i = 0; i < 2; i++) { x0 = i * 260 - K.md(p.cx * 0.6 + p.t * 5, 260); X.sheet(p, 'mist', x0, T_, 260, 86, 260, 90); for (y = T_ + 82; y < B + 20; y += 38) X.clip(g, 0, y, 180, 38, function () { X.sheet(p, 'mist', x0, y - 48, 260, 86, 260, 90); }); } }
      if (q.top > 0 && q.bot <= 0) { K.fill(g, INK, 0, 0, 180, p.fy); X.clip(g, 0, 0, 180, p.fy, bank); }
      if (q.bot > 0) { K.fill(g, INK, 0, 0, 180, M.max(0, B - 40)); X.clip(g, 0, 0, 180, M.max(0, B - 30), bank); g.save(); g.translate(0, B); g.scale(1, -1); for (i = 0; i < 2; i++) X.clip(g, 0, 0, 180, 60, function () { X.sheet(p, 'mist', i * 260 - K.md(p.cx * 0.6 + p.t * 5, 260), -24, 260, 86, 260, 90); }); g.restore(); }
      if (q.bot < 0.3) X.sheet(p, 'wide', 5 - p.cx * 0.1, p.fy, 170, M.max(1, 50 * (1 - q.bot * 3)), 170, 100);
    };
    k.play(P, 'stand', 0.3); yield 0.7;
    // the light first
    tw(q, 'top', 1, 1.7); sfx('gust', 0.42, 0.8); sfx('stone', 0.3, 0.4); yield 0.5;
    k.play(V, 'd_bow'); sfx('string', 0.42, 0.5); yield 0.9; k.play(P, 'guard', 0.5, 0, 1); k.go(P, P.x - 6, 0.5); yield 0.85;
    // head down, and it looks at you like that
    o.breath = 1; o.ceil = C3; o.form = 3; q.bot = 0.001; tw(q, 'bot', 1, 1.5, 'in'); sfx('gust', 0.7, 0.8); yield 0.75;
    // it lets go of the ground
    V.over = true; V.y = -C3; O.legs = 1; k.play(V, 'd_upfall'); k.go(V, S.mid + 26, 0.3, k.eIO); sfx('whoosh_h', 0.6, 0.8); yield 0.19; sfx('slam', 0.5, 0.9); sfx('land', 0.4, 0.9); k.shake(6); k.kick(0, -9); o.breath = 0.86; for (i = 0; i < 5; i++) k.burst('dust', S.mid - 60 + i * 30, -C3 + 8, 3, M.PI / 2, 1.2, 0.5); yield 0.45;
    tw(o, 'breath', 0, 1.1); sfx('stone', 0.36, 0.8); yield 0.4; k.play(P, 'idle', 0.4); yield 0.8;
    A.form(S, 3); k.play(V, 'c_hang'); yield 0.2; X.off(S);
  };

  // ================================================================ 4: ROUND ONE HAND
  var W1 = p([-4, 94], [4, 64], [8, 138], [-10, 138], [9, 2], -10, [2, 40], { b: 0, fg: 0.6, r: 10, e: 1 }), W2 = p([-12, 74], [6, 58], [-8, 112], [-20, 114], [17, 2], -8, [14, 24], { b: 4, fg: 0.6, r: -40 });
  O.clip('d_letdown', [900, 700, 200], { fast: 0.3 }, [mir(W1, C3), mir(mv(W1, { h: [-6, 90], n: [8, 62], a: [12, 2], f: [2, 130], g: [-14, 134] }), C3), mir(W2, C3)]);
  O.clip('d_letdown2', [420, 420, 500, 600], { fast: 0.02 }, [W2, p([-20, 56], [4, 60], [-34, 30], [-42, 40], [22, 2], -6, [12, 10], { b: 3, fg: 0.5, r: -50 }), p([-12, 40], [4, 60], [-6, 0], [-34, 4], [28, 2], -6, [4, 12], { b: -3, fg: 0.5, r: -30 }), O.STILL]);
  T[4] = function* (S) {
    var Q = yield* home(S), k = S.kit, P = S.P, V = S.V, o = S.o, q = { run: 0, one: 0 }, door = S.mid + 56, i, form = 3;
    Q.paint = function (p) {
      var g = p.g, i, x, w, h, u, D = door - p.cx, a, top = p.fy - C3; if (form > 3 || q.run <= 0) return; X.wall(p);
      X.clip(g, 0, 0, 180, p.fy, function () {
        for (i = -1; i < 5; i++) { x = i * 64 + 26 - K.md(p.cx * 0.8, 64); u = span(q.run, 0.05 + 0.1 * (4 - i) * 0.6, 0.62 + 0.1 * (4 - i) * 0.6); if (u >= 1) continue; w = 60 - 22 * u; h = 126 + 60 * u; X.sheet(p, 'slit', x + (D - x) * u - w / 2, top + 2 - 60 * u, w, h, 60, 150); }
        if (q.one > 0.02) X.sheet(p, 'great', D - 55 * q.one, p.fy - 249, 110 * q.one, 250, 110, 250);
        u = ease(q.run); for (i = -1; i < 5; i++) { x = i * 64 - 6 - K.md(p.cx * 0.8, 64); a = 13 * (1 - u); x += (D + (i < 2 ? -62 : 62) - x) * u * 0.5; h = top + 4 - 230 * u * u; R.PalePlace.put(g, 'low', x, h, -a, 0.95, 15, 4, p.hue); R.PalePlace.put(g, 'low', x, h, a, 0.95, 15, 4, p.hue); }
        if (q.run < 0.4) { h = top - 5 - 230 * u * u; if (h > 0) K.fill(g, INK, 0, 0, 180, h); for (i = 0; i < 24; i++) { x = i * 10 - K.md(p.cx, 10); w = K.h((i + M.floor(p.cx / 10)) & 31, 2, 8); K.fill(g, p.m[5], x, h - 2 - w * 3, 7, 5 + w * 3); } K.fill(g, INK, 0, h + 3, 180, 1); }
      });
      if (q.one > 0.02) X.sheet(p, 'wide', D - 85 * q.one, p.fy, 170 * q.one, 100, 170, 100);
    };
    k.play(P, 'stand', 0.3); yield 0.75;
    // the ribs are drawn up like the ribs of an umbrella, and the slits slide along, into one another
    tw(q, 'run', 1, 1.9); k.go(V, S.mid + 44, 1.7, k.eIO); sfx('stone', 0.34, 0.8); yield 0.35; for (i = 0; i < 4; i++) { sfx('whoosh_f', 0.45 + i * 0.07, 0.4); if (!i) k.play(V, 'd_letdown', 0, 0, 0); yield 0.24; }
    tw(q, 'one', 0.36, 0.3); yield 0.3; O.dark = 1; tw(q, 'one', 1, 0.7, 'out'); sfx('big_bell', 0.36, 0.6); sfx('gust', 0.5, 0.6); yield 0.75;
    // its hand is on the floor. That hand stays where it is
    sfx('tick', 0.5, 0.4); yield 0.3; k.play(V, 'd_letdown'); k.go(V, S.mid + 48, 1.4, k.eIO); yield 1.42; k.halt(V); k.go(V, S.mid + 50, 1.2, k.eIO); sfx('stone', 0.7, 0.4); yield 0.3;
    V.over = false; V.y = 0; k.play(V, 'd_letdown2'); yield 0.62; sfx('land', 0.5, 0.6); k.puff(V.x + 12, 20, false); yield 0.35; sfx('step', 0.4, 0.6); yield 0.55;
    form = 4; A.form(S, 4); k.play(P, 'idle', 0.3); yield 0.35; X.off(S);
  };

  // ================================================================ 5: IT COMES TO YOU
  // Its shape grows before the door until there is no door, only the hole in its head with the light in it. Then the light goes out of the hole and onto the rim, and the rim goes up, and up; and the pillars that stand there have knees
  T[5] = function* (S) {
    var L = R.Limbs; if (!L) { A.form(S, 5); return; }
    var Q = yield* home(S), k = S.kit, P = S.P, V = S.V, o = S.o, q = { near: 0, rim: 0, out: 0 }, D = V.x + 6, i, l, h, to = L.to, five = false, ph, H0, HX = S.mid + 12, HY = -122, PUT = R.PalePlace.put, C0 = S.mid - 90;
    function eIn(p) { return p * p * p; }
    Q.paint = function (p) {                                       // the door; then what comes before it, which is black, and has a hole
      var g = p.g, u = q.near, d = D + (HX - D) * u * u - p.cx, s = 0.2 + 0.62 * u, z = s / 0.2, hx, hy, i, y, c, r = -8, a; if (five) return; X.wall(p); X.sheet(p, 'great', d - 55, p.fy - 249, 110, 250, 110, 250); X.sheet(p, 'wide', d - 85, p.fy, 170, 100, 170, 100); if (!ph) return;
      hx = H0.x + (HX - H0.x) * u - p.cx; hy = p.fy + H0.y + (HY - H0.y) * u; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(hx), M.round(hy)); g.scale(z, z); if (u < 0.6) { ph.draw(g, V.x - H0.x, -H0.y, -30, -H0.y - 13, -60, 80); ph.draw(g, V.x - H0.x, -H0.y, -H0.y - 13, 110, -60, V.x - H0.x - 12); } g.restore();
      c = cl((u - 0.12) / 0.88); if (c > 0) for (i = 0; i < 180; i += 2) { a = M.abs(i - hx); y = hy + 13 * z + M.max(0, a - 6 * z) * (1.5 - c * 1.2) + (1 - c) * 60 * (a > 14 * z ? (a / 14 / z - 1) : 0) + K.h(i, p.v, 3) * 5; if (a < (20 + 90 * c) * z) K.fill(g, INK, i, y, 2, p.fy - y + 120 * c); }       // shoulders
      if (u > 0.7) { c = (1 - u) / 0.3; for (y = 0; y < 330; y += 2) { a = 40 + 150 * c + K.h(y, p.v, 4) * 5; K.fill(g, INK, 0, y, M.max(0, hx - a), 2); K.fill(g, INK, hx + a, y, 200, 2); } K.fill(g, INK, 0, 0, 180, M.max(0, hy - 60 - 190 * c)); if (u > 0.98) for (y = 0; y < 330; y += 1) { a = 1 - (y - hy) * (y - hy) / 4200; a = a > 0 ? M.sqrt(a) * 42 : 0; K.fill(g, INK, 0, y, hx - 2 - a, 1); K.fill(g, INK, hx - 2 + a, y, 200, 1); } }
      if (q.out > 0) { y = hy + 62 - 124 * q.out; K.fill(g, INK, hx - 40, y, 80, 130); }
      PUT(g, 'rimK', hx, hy, r, s, 64, 82, p.hue); if (q.rim > 0) X.clip(g, 0, hy + 72 - 144 * q.rim, 180, 200, function () { PUT(g, 'rim', hx, hy, r, s, 64, 82, p.hue); });
    };
    k.play(P, 'stand', 0.3); yield 0.55; ph = X.photo(V); ph.cv = X.ink(ph); H0 = R.Art.paleAt7(V, 'head'); H0 = { x: H0.x, y: H0.y }; V.hidden = true; X.cam(S, 1, S.mid, 2); yield 0.1;
    // it does not walk. It is only nearer, each time
    for (i = 0; i < 4; i++) { tw(q, 'near', [0.1, 0.3, 0.6, 1][i], 0.42, 'io'); sfx('hunt_step', 0.5 - i * 0.07, 0.8); sfx('stone', 0.4 - i * 0.03, 0.5); k.shake(0.8 + i * 0.7); if (i === 1) { k.play(P, 'guard', 0.4, 0, 1); k.go(P, P.x - 6, 0.4); } yield 0.48; }
    yield 0.6; tw(q, 'out', 1, 0.8, 'io'); tw(q, 'rim', 1, 0.8, 'io'); sfx('gust', 0.36, 0.7); yield 1.05;
    // behind all that black it is the other place already
    i = P.x; A.form(S, 5); V.hidden = false; k.halt(P); P.x = P.px = i; l = o.limbs = L.limbs(); h = o.head = L.head(); h.x = HX; h.y = HY; h.alone = 1; h.on = 1; o.you = 1; o.white = 0; o.glow = -150; o.rise = o.tip = 0; o.surge = []; for (i = 0; i < l.length; i++) { l[i].own = 1; l[i].hy += 150; l[i].up = 260; } five = true;
    to(h, { y: -430 }, 1.1, eIn); sfx('string', 0.36, 0.5); yield 0.3; k.play(P, 'regard', 0.4, 0, 1); to(o, { white: 1, glow: 0, you: 0.62 }, 1.5); k.go(P, S.mid + A.FORMS[5].px, 1.5, k.eIO); yield 0.62;
    // the pillars. Now they come down, each of them where it wants to
    for (i = 0; i < 5; i++) { to(l[i], { up: 0, hy: L.BASE[i].hy }, 0.3, eIn); yield 0.27; o.surge.push({ x: l[i].x, t: S.st.clock, a: 26, w: 22 }); k.shake(3 + (i === 4 ? 2 : 0)); sfx('land', 0.34 + i * 0.02, 1); sfx('stone', 0.36, 0.6); k.puff(l[i].x - 9, -60, true); k.puff(l[i].x + 9, 60, true); yield 0.02 + (i & 1) * 0.1; }
    // and it bends down to see where you are
    h.alone = 0; h.y = -400; h.w = 40; to(h, { x: L.HEAD.x, y: L.HEAD.y, w: 0 }, 1.1, function (p) { p = 1 - p; return 1 - p * p * p; }); sfx('big_bell', 0.3, 0.7); yield 0.6; k.play(P, 'idle', 0.3); for (i = 0; i < 5; i++) to(l[i], { own: 0 }, 0.6); yield 0.5; X.off(S); O.lone = 'none'; S.st.cam.hold = S.mid; S.st.cam.zf = 1; delete o.white;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
