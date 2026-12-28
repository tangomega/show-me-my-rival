// SHOW ME MY RIVAL 2.0 - the Cruel's place: a hall that is almost not there. Soot everywhere; one light, and it is always behind the thing. See cruel_FIGHT.md.
// One place, five states (o.form), because the place is the thing: what you took for doors, mist, a vault, a gate and pillars is what it is made of.
//   1 THE SIX DOORS     far away, high, narrow, each the shape of the hole in its head. o.lit[0..5] 1 open and light, 0 shut (black). They go out while you watch
//   2 THE WHITE GROUND  no wall: a low bank of light on the floor, waist high, and nothing above it. Things come out of it from below. o.mist 0..1 how high
//   3 THE VAULT         ribs of bone over you, light between them; o.ceil (150) how high it hangs above the floor: put a.over = true, a.y = -o.ceil. o.breath 0..1 the ribs close
//   4 THE ONE DOOR      one great door at o.door (world x), light on the floor before it, all else black. o.open 0..1 how far it stands open
//   5 THE LIMBS         the pillars are its legs: everything about them, the ring and the hand is in cruel_2_limbs.js. o.you how large you are drawn (0.62), o.rise how far the eye has climbed, o.tip degrees the horizon lies over
//   for all: o.black 0..1 (above 0.5 the light is out: only what has bone is seen)   o.scars [[x, w]] scratches in the floor   o.marks: bones left lying [[x, seed]]
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, H = 260, SH = {};
  // the shape everything here has: the hole in its head. x from the middle, y down from the top, h high, w half wide
  function maskD(x, y, w, h) { var u = y / h, a; if (u < 0 || u > 1) return -9; a = u < 0.14 ? M.sqrt(1 - (1 - u / 0.14) * (1 - u / 0.14)) * 0.94 : u < 0.45 ? 0.94 + 0.06 * M.sin((u - 0.14) / 0.31 * M.PI) : 0.94 - 0.5 * M.pow((u - 0.45) / 0.55, 1.5); return a * w - M.abs(x); }
  function sheet(K, n, f) { return SH[n] || (SH[n] = f(K)); }
  // a light laid on with a dry brush: long slanted strokes, bare where the brush ran out, the edge torn along the stroke. d: how far inside the shape. dry 0..1: how little paint
  function dab(K, d, x, y, v, dry) { var s = K.st(x + v * 41, y + v * 23), f = K.fl(x + v * 40, y + v * 9), e = d + (s - 0.55) * 13 + (f - 0.5) * 3; return e < -1 ? -1 : e < 1.5 ? 0 : s < 0.16 + (dry || 0) * 0.5 ? (e > 9 && f > 0.4 ? 3 : e > 9 ? 2 : 0) : e < 4 ? 3 : s > 0.8 ? 4 : s < 0.3 + (dry || 0) * 0.5 ? 4 : 5; }
  var DEF = {
    // a door far away: light, with brush strokes running down it, a torn edge
    door: function (K) { return door(K, 0, 2); },   door2: function (K) { return door(K, 47, -9); },   door3: function (K) { return door(K, 83, 13); },
    shut: function (K) { return K.sheets(40, 190, function (x, y, v) { var f = K.fl(x * 2 + v * 40, y * 2 + v * 9), d = maskD(x - 20, y - 4, 14, 184) + (f - 0.5) * 3; return d > 1.4 ? -1 : d > -0.4 && f > 0.6 ? 1 : -1; }); },
    // the light a door throws on the floor
    beam: function (K) { return K.sheets(70, 90, function (x, y, v) { var t = dab(K, 10 + y * 0.24 - M.abs(x - 35), M.round(x * 0.6), y * 3, v, 0.2 + y / 110); return t < 1 ? -1 : y > 40 ? M.min(t, 3) : t; }); },
    wall: function (K) { return K.sheets(180, H, function (x, y, v) { var s = K.st(y + v * 11, x + v * 23), b = K.big(x + v * 3, y, 34); return s > 0.95 && b > 0.5 ? 1 : 0; }); },
    pier: function (K) { return K.sheets(30, H, function (x, y, v) { var f = K.fl(x + v * 23, y), a = M.abs(x - 15) + (f - 0.5) * 3; return a > 12 ? -1 : x < 6 ? (f < 0.34 ? 2 : 0) : K.st(y, x * 3 + v * 11) > 0.97 ? 1 : 0; }); },
    floor: function (K) { return K.sheets(240, 100, function (x, y, v) { var s = K.st(M.round(x * 0.5) + v * 31, y * 5 + v * 13); return y < 1 ? (s > 0.5 ? 3 : 0) : s > 0.92 + y / 900 ? (y < 26 ? 2 : 1) : 0; }); },
    // the bank of light: solid below, its upper edge blown into rags
    mist: function (K) { return K.sheets(260, 90, function (x, y, v) { var a = x / 260 * M.PI * 2, e = 34 + 9 * M.sin(a * 2 + v * 0.4) + 6 * M.sin(a * 5 - v * 0.7) + 5 * M.sin(a * 11 + v), s = K.st(x + v * 37, y * 2 + v * 7), f = K.fl(x + v * 19, y), d = y - e + (f - 0.5) * 7; return d < -9 ? (d > -22 && s > 0.93 ? 1 : -1) : d < -4 ? (s > 0.5 ? 2 : -1) : d < 2 ? (s > 0.62 ? 5 : s > 0.3 ? 3 : 1) : s > 0.88 ? 3 : s > 0.76 ? 4 : 5; }); },
    // a rib of the vault: from the top down to the side, bone on black
    great: function (K) { return K.sheets(110, 250, function (x, y, v) { return dab(K, maskD(x - 55, y - 2, 48, 330) - 2, x, y, v, y < 30 ? (30 - y) / 60 : 0); }); },
    wide: function (K) { return K.sheets(170, 100, function (x, y, v) { var t = dab(K, 40 + y * 0.42 - M.abs(x - 85), M.round(x * 0.6), y * 3, v, 0.15 + y / 130); return t < 1 ? -1 : t; }); },
    slit: function (K) { return K.sheets(60, 150, function (x, y, v) { return dab(K, maskD(x - 30, y, 25, 162) - y * 0.02, x + 60, y, v, y / 330); }); },
    // a limb: a long bone, thick at the top end, and one that comes to a point
    up: function (K) { return K.sheets(34, 150, function (x, y, v) { return bone(K, x - 17, y / 150, 7.4, 4.6, x, y, v); }); },
    low: function (K) { return K.sheets(30, 170, function (x, y, v) { var u = y / 170; return bone(K, x - 15 - M.sin(u * 2.6) * 2, u, 6.4, u > 0.7 ? 6 * (1 - u) / 0.3 * 0.62 + 0.3 : 3.8, x, y, v); }); },
    rafter: function (K) { return K.sheets(30, 170, function (x, y, v) { var u = y / 170, t = bone(K, x - 15 - M.sin(u * 2.6) * 2, u, 6.4, u > 0.7 ? 6 * (1 - u) / 0.3 * 0.62 + 0.3 : 3.8, x, y, v); return t > 3 ? t - 2 : t; }); },      // the same, further back: a tone and a half darker, so that what hangs before it is the brightest thing
    ring: function (K) { return K.sheets(120, 170, function (x, y, v) { var f = K.fl(x + v * 40, y + v * 11), s = K.st(y + v * 17, x * 2 + v * 29), a = maskD(x - 60, y - 6, 50, 158) + (f - 0.5) * 4, b = maskD(x - 61, y - 30, 30, 104) + (f - 0.5) * 3; return a < -1.5 || b > 0.6 ? -1 : a < 0.6 || b > -1.6 ? 0 : x > 88 - y * 0.12 && s > 0.3 ? (s > 0.8 ? 2 : 0) : s > 0.94 ? 3 : s < 0.05 ? 4 : 5; }); },
    claw: function (K) { return K.sheets(40, 60, function (x, y, v) { var u = y / 60, m = 14 + M.sin(u * 2.4) * 12, w = 5.4 * (1 - u) + 0.4, f = K.fl(x + v * 40, y), d = w - M.abs(x - m) + (f - 0.5) * 1.6; return d < -1 ? -1 : d < 0.4 ? 0 : x > m + w * 0.4 ? 2 : 5; }); }
  };
  function door(K, k, lean) { return K.sheets(40, 190, function (x, y, v) { var t = y + (x - 20) * lean * 0.1; return dab(K, M.min(maskD(x - 20 - lean * 0.12 * (1 - y / 190), t < 2 ? 2 : y, 16, 196), t * 1.4 - 6), x + k, y + k, v, y < 40 ? 0.12 : 0); }); }
  function bone(K, x, u, r0, r1, sx, sy, v) { var f = K.fl(sx + v * 40, sy + v * 11), s = K.st(sx + v * 41, sy + v * 23), e = 1.1 - M.sin(u * M.PI) * 0.16 + (K.big(sx, sy + v * 3, 26) - 0.5) * 0.3, w = (r0 + (r1 - r0) * u) * e, d = w - M.abs(x) + (f - 0.5) * 2; return d < -1.3 ? -1 : d < 0.4 ? 0 : x > w * 0.42 ? (s > 0.7 ? 2 : 0) : s < 0.14 ? 2 : s > 0.76 || s < 0.24 ? 4 : 5; }
  function pic(p, n) { return sheet(p.K, n, DEF[n])[p.v].get(p.hue); }
  function put(p, n, x, y, w, h) { var c = pic(p, n); if (w === undefined) p.g.drawImage(c, M.round(x), M.round(y)); else p.g.drawImage(c, M.round(x), M.round(y), M.round(w), M.round(h)); }
  function turned(p, n, x, y, ax, ay, a, s) { var g = p.g; g.save(); g.translate(M.round(x), M.round(y)); g.rotate(M.round(a / 3) * 3 * M.PI / 180); if (s && s !== 1) g.scale(s, s); g.drawImage(pic(p, n), -ax, -ay); g.restore(); }

  function lights(p) { return p.o.black > 0.5 ? 0 : 1; }
  var DH = [150, 96, 171, 118, 138, 84], DW = [1.15, 0.8, 0.95, 1.3, 0.75, 1.1];
  var place = R.Grit.place({
    id: 'cruel', bounds: [-40, 400], flakes: 12, wind: 0,
    rush: function (p) { return [p.m[0], p.m[0], p.m[0], p.m[1], p.m[4]]; },
    build: function (K) { var n; for (n in DEF) sheet(K, n, DEF[n]); return SH; },
    back: function (p) {
      var K = p.K, g = p.g, o = p.o, f = o.form || 1, i, x, y, h, L = lights(p), z, c;
      K.fill(g, p.m[0], 0, 0, 180, p.fy + 2); for (i = 0; i < 2; i++) put(p, 'wall', i * 180 - K.md(p.cx * 0.3, 180), p.fy - H);
      if (f === 1) {
        for (i = 0; i < 6; i++) { x = 20 + i * 58 - p.cx * 0.55; if (x < -30 || x > 210) continue; h = DH[i]; z = L * (o.lit ? K.num(o.lit[i], 1) : 1); if (z > 0.02) { c = 32 * (z < 1 ? 0.12 + 0.88 * z : 1); c *= DW[i]; put(p, ['door', 'door2', 'door3'][i % 3], x - c / 2, p.fy - 5 - h, c, h + 2); } else put(p, 'shut', x - 20, p.fy - 6 - h, 40, h); }
        for (i = -1; i < 5; i++) { x = i * 108 + 60 - p.cx * 0.8; if (x > -40 && x < 220) put(p, 'pier', x - 15, p.fy - H + 2); }
      } else if (f === 2) { if (L) { h = 90 * (0.7 + 0.5 * K.num(o.mist, 0.5)); for (i = 0; i < 2; i++) put(p, 'mist', i * 260 - K.md(p.cx * 0.6 + p.t * 5, 260), p.fy - h + 6, 260, h); } }
      else if (f === 3) vault(p, L); else if (f === 4) { x = 90 + (K.num(o.door, 214) - p.cx - 90) * near(); z = L * K.num(o.open, 1) * near(); if (z > 0.02) put(p, 'great', x - 55 * z, p.fy - 249, 110 * z, 250); }
      else if (R.Limbs) R.Limbs.back(p, L);                                    // form 5 is drawn in cruel_2_limbs.js
    },
    floor: function (p) {
      var K = p.K, o = p.o, f = o.form || 1, i, x, L = lights(p), z, q; if (f === 5 && R.Limbs) { R.Limbs.floor(p); return; } K.fill(p.g, p.m[0], 0, p.fy, 180, 260); for (i = 0; i < 2; i++) put(p, 'floor', i * 240 - K.md(p.cx, 240), p.fy);
      if (f === 1 && L) for (i = 0; i < 6; i++) { x = 20 + i * 58 - p.cx * 0.55; z = o.lit ? K.num(o.lit[i], 1) : 1; if (z > 0.02 && x > -40 && x < 220) put(p, 'beam', x - 35 * z, p.fy + 1, 70 * z, 90); }
      if (f === 4 && L) { x = 90 + (K.num(o.door, 214) - p.cx - 90) * near(); z = K.num(o.open, 1) * near(); if (z > 0.02) put(p, 'wide', x - 85 * z, p.fy, 170 * z, 100); }
      if (f === 2 && L) { put(p, 'wide', 5 - p.cx * 0.1, p.fy, 170, 50); }
      q = o.scars || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; if (x > -40 && x < 200) { K.fill(p.g, p.m[5], x, p.fy + 2, q[i][1], 1); K.fill(p.g, p.m[4], x + 3, p.fy + 4, q[i][1] * 0.7, 1); } }
      q = o.marks || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; if (x > -30 && x < 200) { K.fill(p.g, p.m[0], x - 1, p.fy - 3, 11 + q[i][1] % 5, 4); K.fill(p.g, p.m[5], x, p.fy - 2, 9 + q[i][1] % 5, 1 + q[i][1] % 2); } }
    },
    front: function (p) { if (R.Limbs) R.Limbs.front(p); }
  });
  // the vault: great ribs from a ridge that runs along the picture; the light is what is between them
  // the place is painted one pixel for one while the eye goes in, and only the bodies grow (lens7.js, snap); what holds a body or stands round it goes along: z how much, X where
  function near() { var q = R.Lens7 ? R.Lens7.state().sw : 180; return q > 91 && q < 180 ? 180 / q : 1; }
  function vault(p, L) {
    var K = p.K, g = p.g, o = p.o, zz = near(), hi = K.num(o.ceil, 150) * zz, top = p.fy - hi, i, x, w, q = K.num(o.breath, 0), n; function X(v) { return 90 + (v - 90) * zz; }
    var n0 = M.floor(p.cx * 0.8 / 64), u, r;
    if (L) for (i = -1; i < 5; i++) { u = i + n0; x = i * 64 + 26 - K.md(p.cx * 0.8, 64); if (K.md(u, 4) === 2 || M.abs(x - (K.num(o.hang, 190) - p.cx)) < 58) continue; x = X(i * 64 + 26 + K.h(K.md(u, 16), 4, 6) * 14 - K.md(p.cx * 0.8, 64)); w = (44 + K.h(K.md(u, 16), 5, 6) * 34) * (1 - q * 0.8) * zz; r = 0.62 + K.h(K.md(u, 16), 6, 6) * 0.42; put(p, 'slit', x - w / 2, top + 2, w, M.max(40, (hi - 8) * r)); }
    if (L) { w = 74 * (1 - q * 0.8) * zz; put(p, 'slit', X(K.num(o.hang, 190) - p.cx) - w / 2, top + 2, w, M.max(40, hi - 30)); }      // the one behind it, or it falls apart into sticks
    function RAFT() { for (i = -1; i < 5; i++) { u = K.md(i + n0, 16); x = X(i * 64 - 6 - K.md(p.cx * 0.8, 64)); for (r = 0; r < 2; r++) turned(p, 'rafter', x + (K.h(u, r, 9) - 0.5) * 16 * zz, top - 16 * zz, 15, 4, (r ? 1 : -1) * (8 + K.h(u, r, 7) * 19 + q * 10), (0.5 + K.h(u, r, 8) * 0.5) * zz); } }
    K.fill(g, p.m[0], 0, 0, 180, M.max(1, top - 5)); for (i = 0; i < 24; i++) { x = X(i * 10 - K.md(p.cx, 10)); n = K.h((i + M.floor(p.cx / 10)) & 31, 2, 8); K.fill(g, p.m[5], x, top - 7 - n * 3, 7 * zz, 5 + n * 3); K.fill(g, p.m[0], x + 7 * zz, top - 10, 3 * zz, 14); }
    K.fill(g, p.m[0], 0, top - 2, 180, 1); RAFT();
  }
  // for the moves: any sheet of this place, drawn from S.fx.back / front. x, y on the picture; (ax, ay) the point of the sheet that lies there; a degrees; s size; hue leave out
  //   sheets: 'low' 30x170 a limb that ends in a point (point at 15, 168)   'up' 34x150 (17, 142 the knee)   'claw' 40x60 one finger, root at the top (14, 2)   'ring' 120x170 the head   'door' 'shut' 40x190   'mist' 260x90   'wide' 170x100
  R.PalePlace = { maskD: maskD, sheets: DEF, put: function (g, n, x, y, a, s, ax, ay, hue) { var q = { g: g, K: R.Grit.kit, v: R.Grit.beat() % 3, hue: hue || 0 }; if (q.v < 0) q.v = 0; turned(q, n, x, y, ax || 0, ay || 0, a || 0, s || 1); } };
  // which clothes: the thing's own fight options, fresh each time
  function options() { return { form: 1, lit: [1, 1, 1, 1, 1, 1], mist: 0.5, ceil: 150, breath: 0, hang: 190, door: 214, open: 1, limbs: R.Limbs ? R.Limbs.limbs() : [], head: R.Limbs ? R.Limbs.head() : null, hand: R.Limbs ? R.Limbs.hand() : null, you: 0.62, rise: 0, tip: 0, surge: [], black: 0, scars: [], marks: [] }; }
  R.Fort.room('cruel', {
    name: 'WHAT WAS UNDER THE MASK', who: 'pale', pwho: 'ash7', near: 108, far: 122, mid: 180, walk: 'c_glide', walkSpeed: 18, music: 'cruel', ghost: [96, 95], ink: 'pale', arena: place, options: options, lamp: [1, 0.95, 0.85],
    text: { look: 'IT KNEELS.', says: '"HE COULD CARRY ME."', break: { act: 'YOU BREAK IT.', after: ['IT FITS TOGETHER AGAIN, AS YOU.'] }, letup: { act: 'YOU GIVE IT THE MASK.', after: ['IT PUTS HIM ON, CAREFULLY.'] }, betray: { act: 'YOU PUT THE MASK ON.', after: ['NOW IT KNOWS WHERE YOU ARE.'] } }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
