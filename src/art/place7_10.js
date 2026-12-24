// SHOW ME MY RIVAL - the seventh fight, version 10, for the one who won by lies: THE SALON. Everything here is kind to you, and none
// of it is true, except the floor. (ART7.md, "The wrongness")
//
// A pale, bright, symmetrical room: windows by day, a door, a clock, candles, one chandelier. Its polished floor shows another one: the same
// room by night with the candles out, him upright with the sword at your neck, and you with your back to us.
// o.k (0 to 1): the two agree less and less: the clock (0.15), the door (0.4), the windows (0.65); at 0.95 they have changed places.
// A step is only taken where it is not seen: during a held blow, or when the place was away for a moment.
//
// The floor needs 60 units under the feet to show him whole: st.rise = -34. With less, the two in it are drawn foreshortened.
(function (R) {
  'use strict';
  var M = Math, Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, half = Z.half, hex = R.Pal.hex;
  var N = Q.night, S = Q.steel, B = Q.bone, G = Q.gold, V = Q.violet, W = Q.wood;
  var HZ = -10, TOP = -132, PX = 0.5, A = null;                              // HZ: where the wall meets the floor
  var PAL = N.slice(0, 4).concat(W, [Q.stone[2], Q.stone[3]], S.slice(1), B.slice(1), V.slice(1, 4), [G[3], G[4], Q.cloth[3]]);

  // the same room in two lights. wall, its light, its shade; frames; glass and what is in it; gold; the flame
  var DAY = { wall: B[4], hi: B[5], lo: B[3], frame: B[5], edge: B[3], glass: S[4], sky: S[5], pane: S[4], gold: G[3], shine: G[4], wax: B[5], fire: G[4], door: B[5], doorLo: B[3], face: B[5], hand: N[0], line: B[2] };
  var NIGHT = { wall: N[1], hi: N[2], lo: N[0], frame: S[1], edge: N[0], glass: N[0], sky: N[0], pane: N[1], gold: S[2], shine: S[2], wax: S[2], fire: 0, door: N[2], doorLo: N[1], face: S[2], hand: N[0], line: N[1] };

  function box(l, x, y, w, h, c) { Z.box(l, (x + 90) * 2, y * 2, w * 2, h * 2, c); }           // x from the middle axis, y from the foot of the wall
  function two(l, x, y, w, h, c) { box(l, x, y, w, h, c); box(l, -x - w, y, w, h, c); }
  // an arched opening: rows set by hand from the crown down
  function arch(l, x, w, y0, y1, c) { var r = w / 2, j, k; for (j = 0; j < y1 - y0; j++) { k = j < r ? M.round(r - M.sqrt(r * r - (r - j - 0.5) * (r - j - 0.5))) : 0; box(l, x + k, y0 + j, w - 2 * k, 1, c); } }

  function room(q, clock, open, many) {
    var l = Z.lay(PX, TOP, 0), i, j, x, w; Z.box(l, l.ox, l.oy, l.w, l.h, q.wall);
    Z.box(l, l.ox, TOP * 2, l.w, 32 * 2, q.hi); Z.box(l, l.ox, -100 * 2, l.w, 4, q.lo); Z.box(l, l.ox, -98 * 2, l.w, 2, q.gold); Z.box(l, l.ox, -97 * 2, l.w, 6, q.hi); Z.box(l, l.ox, -94 * 2, l.w, 2, q.lo);      // ceiling and cornice
    for (i = 0; i < 3; i++) {
      x = 64 + i * 64;
      two(l, x - 19, -93, 5, 93, q.hi); two(l, x + 14, -93, 5, 93, q.hi); two(l, x - 14, -93, 1, 93, q.lo); two(l, x + 19, -93, 1, 93, q.lo);                      // flat pillars
      win(l, x, 26, -86, q); win(l, -x, 26, -86, q);
      x -= 32; if (many) { win(l, x, 20, -80, q); win(l, -x, 20, -80, q); } else for (j = -1; j < 2; j += 2) panel(l, j * x, q);
    }
    Z.box(l, l.ox, -6, l.w, 6, q.lo); Z.box(l, l.ox, -8, l.w, 2, q.hi);
    door(l, q, open); dial(l, q, clock);
    for (i = -1; i < 2; i += 2) sconce(l, i * 47.5, q);
    return Z.done(l, 0);
  }
  function panel(l, x, q) { box(l, x - 10, -80, 20, 68, q.pane); box(l, x - 10, -80, 20, 1, q.lo); box(l, x - 10, -80, 1, 68, q.lo); box(l, x + 9, -80, 1, 68, q.lo); box(l, x - 10, -13, 20, 1, q.lo); }
  function win(l, x, w, y, q) {
    arch(l, x - w / 2 - 1, w + 2, y - 1, -8, q.edge); arch(l, x - w / 2, w, y, -9, q.frame); arch(l, x - w / 2 + 2, w - 4, y + 2, -11, q.glass);
    if (q.sky !== q.glass) Z.poly(l, [x - w / 2 + 2, -11, x - w / 2 + 2, -34, x + w / 2 - 3, -58, x + w / 2 - 3, -28, x + 2, -11].map(function (v, i) { return i & 1 ? v * 2 : (v + 90) * 2; }), q.sky);      // the day, in one slant
    box(l, x - 1, y + 2, 2, -13 - y, q.frame); for (var i = 0; i < 3; i++) box(l, x - w / 2 + 2, -62 + i * 17, w - 4, 1, q.frame); box(l, x - w / 2 - 2, -9, w + 4, 2, q.frame); box(l, x - w / 2 - 2, -7, w + 4, 1, q.edge);
  }
  function door(l, q, open) {
    box(l, -17, -54, 34, 54, q.edge); box(l, -16, -53, 32, 53, q.frame); box(l, -14, -51, 28, 51, q.gold); box(l, -13, -50, 26, 50, open ? N[0] : q.door);
    if (!open) { box(l, -0.5, -50, 1, 50, q.doorLo); two(l, 2, -46, 9, 18, q.doorLo); two(l, 3, -45, 7, 16, q.door); two(l, 2, -22, 9, 17, q.doorLo); two(l, 3, -21, 7, 15, q.door); }
    else { two(l, 13, -50, 3, 50, q.door); two(l, 10, -47, 3, 47, q.shine); }
    box(l, -19, -56, 38, 2, q.frame); box(l, -19, -54, 38, 1, q.edge);
  }
  var DISC = [3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3];
  function dial(l, q, late) {                                                 // ten past ten, like every clock in a shop window; or five to twelve
    var j, r, y = -71; for (j = 0; j < 14; j++) { r = DISC[j]; box(l, -r, y + j, r * 2, 1, q.gold); if (j > 0 && j < 13) box(l, -r + 1, y + j, r * 2 - 2, 1, q.face); }
    if (late) { box(l, -0.5, y + 3, 1, 5, q.hand); box(l, -1.5, y + 2, 1, 3, q.hand); } else { box(l, -0.5, y + 7, 1, 1, q.hand); for (j = 1; j < 5; j++) { box(l, j - 0.5, y + 7 - M.ceil(j * 0.6), 1, 1, q.hand); if (j < 4) box(l, -j - 0.5, y + 7 - M.ceil(j * 0.6), 1, 1, q.hand); } }
  }
  function flame(l, x, y, q) { box(l, x - 1, y, 2, 5, q.wax); if (q.fire) { box(l, x - 1, y - 4, 2, 3, q.fire); box(l, x - 0.5, y - 5, 1, 1, q.fire); } else box(l, x - 0.5, y - 1, 1, 1, N[0]); }
  function sconce(l, x, q) { box(l, x - 1, -44, 2, 10, q.gold); box(l, x - 5, -40, 10, 1, q.gold); box(l, x - 6, -42, 3, 2, q.gold); box(l, x + 3, -42, 3, 2, q.gold); flame(l, x - 4.5, -47, q); flame(l, x + 4.5, -47, q); }
  function lustre(q) {                                                        // the chandelier: a stem, two bowls, six arms, drops
    var l = Z.lay(0, -40, 32, 40, 140), i, j; box(l, -0.5, -40, 1, 34, q.gold); box(l, -2, -6, 4, 3, q.gold); box(l, -1.5, -3, 3, 8, q.shine); box(l, -4, 4, 8, 3, q.gold); box(l, -2, 7, 4, 2, q.gold); box(l, -0.5, 9, 1, 3, q.shine);
    for (i = 0; i < 3; i++) { j = [9, 17, 25][i]; two(l, 2, 5, j - 3, 1, q.gold); two(l, j - 2, 4, 2, 1, q.gold); two(l, j - 0.5, 1, 1, 3, q.gold); two(l, j - 2, 0, 4, 1, q.shine); flame(l, j, -5, q); flame(l, -j, -5, q); if (i) two(l, j - 8.5, 6, 1, 3, S[4]); }
    return Z.done(l, 0);
  }

  // ------------------------------------------------------------------------------------------------ the two in the floor: actors of our own, in three cold tones
  function cold(you) {
    var m = new Uint8Array(256), i; for (i = 0; i < 256; i++) m[i] = i;
    if (you) [B[1], B[2], B[3], S[3], S[4], S[5]].forEach(function (c) { m[c] = S[2]; });
    (you ? [[W[0], N[0]], [W[1], N[2]], [W[2], N[3]], [W[3], S[2]], [W[4], S[3]], [W[5], S[3]], [Q.stone[2], N[2]], [Q.stone[3], N[3]]] : [[B[0], N[1]], [G[0], N[0]], [G[1], S[1]], [G[2], S[2]], [G[5], S[4]], [N[0], N[0]], [N[1], N[0]], [B[1], S[1]], [B[2], S[2]], [B[3], S[3]], [B[4], S[4]], [B[5], S[5]], [V[1], N[0]], [V[2], S[1]], [V[3], N[3]], [G[3], S[3]], [G[4], S[3]], [S[1], N[0]], [S[3], S[4]], [S[5], S[5]],
      [W[0], N[0]], [W[1], N[0]], [W[2], N[1]], [W[3], S[1]], [W[4], S[2]], [W[5], S[3]], [Q.stone[2], N[1]], [Q.stone[3], S[1]]]).forEach(function (p) { m[p[0]] = p[1]; }); return m;
  }
  function ghost(who, x, flip) { return { who: who, clip: '', def: null, x: x, y: 0, flip: flip, t: 0, f0: 0, f1: 0, seg: 0, rate: 1, pre: 0, white: 0, hurt: 0, alpha: 1, vx: 0, mask: null, map7: null }; }
  function show(g, a, src, clip, t, cx, y, map) {
    if (!R.Art.live7 || src.hidden) return; var d = R.Art.anim(a.who, clip); if (!d) return;
    if (a.clip !== clip) { a.clip = clip; a.def = d; a.t = 0; } a.t = clip === 'host10' ? d.total - 10 : 0; a.x = src.x; a.flip = src.flip; a.map7 = map; R.Art.live7(g, a, a.x - cx, y, t, 0);
  }

  var steps = [
    function () { A = { n: 0, t: -9, k: 0, held: 0, p: { x: 58, flip: false, hidden: false }, r: { x: 122, flip: true, hidden: false }, room: [], P: ghost('ash7', 58, false), V: ghost('k10', 122, true), map: cold(0), me: cold(1) }; A.day = room(DAY, 0, 0, 0); },
    function () { A.room[0] = room(NIGHT, 0, 0, 0); }, function () { A.room[1] = room(NIGHT, 1, 0, 0); }, function () { A.room[2] = room(NIGHT, 1, 1, 0); }, function () { A.room[3] = room(NIGHT, 1, 1, 1); },
    function () { A.lamp = [lustre(DAY), lustre(NIGHT)]; }
  ];
  function build() { for (var i = 0; i < steps.length; i++) steps[i](); }
  function state(k) { return k >= 0.95 ? 4 : k >= 0.65 ? 3 : k >= 0.4 ? 2 : k >= 0.15 ? 1 : 0; }

  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), n = state(k), dt = t - A.t, hz = fy + HZ, bot = o.bottom || fy + 44, up, down, x, i, s;
    if (dt === 0) A.held++; else A.held = 0;
    if (dt < 0 || dt > 0.3 || A.held > 2 || n < A.n || k - A.k > 0.2) A.n = n; A.k = k; A.t = t; n = A.n;
    up = n === 4 ? A.room[3] : A.day; down = n === 4 ? A.day : A.room[n]; g.imageSmoothingEnabled = false;
    x = half(up.ox / 2 - cx * PX); g.fillStyle = hex[n === 4 ? NIGHT.hi : DAY.hi]; g.fillRect(0, 0, 180, hz); g.drawImage(up.cv, x, hz + TOP, up.w / 2, up.h / 2);
    i = A.lamp[n === 4 ? 1 : 0]; g.drawImage(i.cv, half(i.ox / 2 - cx * 0.6), half(hz - 80 - 12) + i.oy / 2, i.w / 2, i.h / 2);
    g.save(); g.beginPath(); g.rect(0, hz, 180, bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(down.cv, x, TOP, down.w / 2, down.h / 2); g.restore();
    g.fillStyle = hex[n === 4 ? B[2] : N[0]]; g.fillRect(0, hz, 180, 1);
    for (i = 0; i < LINE.length; i++) { s = LINE[i]; x = half(90 + (s[0] - cx) * (1 + s[1] / 60)); g.fillStyle = hex[n === 4 ? B[5] : S[1]]; g.fillRect(x, fy + s[1], s[2], 1); }
    s = bot - fy < 56 ? 0.5 : 1; g.save(); g.beginPath(); g.rect(0, fy + 1, 180, bot); g.clip(); g.translate(0, fy + 1); g.scale(1, -s);
    if (n === 4) { show(g, A.V, A.r, 'host10', t, cx, 0, null); show(g, A.P, A.p, 'idle', t, cx, 0, null); } else { show(g, A.P, A.p, 'away10', t, cx, 0, A.me); show(g, A.V, A.r, 'truth10', t, cx, 0, A.map); }
    g.restore();
  }
  var LINE = [[-76, 5, 30], [160, 5, 34], [168, 21, 22]];         // the polish: a few long lights that lie on it
  function front() {}

  R.Art.PLACE7[10] = { build: build, back: back, front: front, steps: steps };
  R.Art.LOOK7[10] = function (q, t, cx, fy, o, st) {
    if (A && st && st.p) { A.p.x = st.p.x; A.p.flip = st.p.flip; A.p.hidden = st.p.hidden; A.r.x = st.r.x; A.r.flip = st.r.flip; A.r.hidden = st.r.hidden; }
    q.pal = PAL; q.amb = [1.18, 1.18, 1.18]; q.body = [1.12, 1.12, 1.12]; q.sky = [0.1, 0.1, 0.1]; q.ray = null; q.fog = 0; q.con = 1; q.sat = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
