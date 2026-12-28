// SHOW ME MY RIVAL 2.0 - R.Deep: every room is a way through three places, not one wall. The rules of the rooms are not touched: S.o.ground (0, 1, 2) says where the fight is, and it stays when he kneels.
//   R.Deep.room(id, { at: [2, 5], sheet: 'wall', none: [names], inks: [null, {back, floor}, {..}], grounds: [null, G, G], go: [null, W, W], force: fn(o, ground) })
//     fork   true: the fights of this room are short, so half of them go straight from the first place to the last
//     at     from how many landed blows on (his or yours) the fight moves on, in the next lull
//     sheet  the drawing of the room's own place that lies furthest back: where it would be laid, G.paint(p) paints instead. none: drawings of the first place that are left out in the others, or replaced by a sheet of the same name and size from make()
//     G      { paint(p), over(p), front(p), make(), keep }     behind everything / on the ground, before the bodies / before the bodies' faces (p.L, p.R: the edges of the picture there).   keep: names of 'none' that stay.   on: { name: fn(p) }, painted right before the first drawing of that name would be laid.   pick(name) -> the name of the sheet to take.   make(): the sheets of this place, made a little at a time while the place before it is shown
//     W      { way: 'down' | 'up' | 'side' | 'break', cause(S, k): what gives way, sec, arrive(S, k) }     the two seconds between two places. A touch ends them
//     p      { g, t, v, m, hue, o, fy, cx, sx, wide }     sx: how far the eye has gone from the middle; p.put(sheet, x, y, par) lays a sheet with its lower edge y above the floor, par how fast it passes (0 far .. 1 the floor)
//   A ground's inks are laid by place7_grit_color.js (G.color .. by). The room's own thing (balance, bell, moon, hand, ice, anvil) is always painted by the room itself, on top.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, G = R.Grit, K = G.kit, F = R.Fort, H = F.H, D = R.Deep = { rooms: {}, on: true, busy: false, skip: false, run: null }, h = G.h, cur = null, BLANK = null, JOBS = [];
  function blank() { if (!BLANK) { BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 1; } return BLANK; }

  // ------------------------------------------------------------------ sheets that are made a few rows at a time, so that no picture has to wait
  D.sheets = function (w, hh, f, ink) { return [0, 1, 2].map(function (v) {
    var a = new Int8Array(w * hh), y = 0, q = { w: w, h: hh, cv: {}, left: function () { return y < hh; }, row: function () { for (var x = 0; x < w; x++) a[y * w + x] = f(x, y, v); y++; } };
    q.get = function (hue) {
      while (y < hh) q.row(); var m = !hue && ink ? G.ink(ink) : K.HUES[hue || 0], n = (hue || 0) + ':' + m[2] + ':' + m[5], c = q.cv[n], g, d, u, i, z; if (c) return c;
      c = q.cv[n] = document.createElement('canvas'); c.width = w; c.height = hh; g = c.getContext('2d'); d = g.createImageData(w, hh); u = new Uint32Array(d.data.buffer); z = m.map(function (j) { var b = R.Pal.rgb[j]; return (255 << 24 | b[2] << 16 | b[1] << 8 | b[0]) >>> 0; }); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = z[a[i]]; g.putImageData(d, 0, 0); return c;
    };
    return q;
  }); };
  function ready(d, n) { var q = d.grounds[n]; if (!q || q.q) return; q.q = q.make ? q.make() : {}; D.add(q.q); }
  D.add = function (q) { Object.keys(q).forEach(function (k) { (function put(s) { if (Array.isArray(s)) s.forEach(put); else if (s && s.left) JOBS.push(s); })(q[k]); }); };
  function work(ms) { var t0 = performance.now(), j; while (JOBS.length && (j = JOBS[0])) { if (!j.left()) { JOBS.shift(); continue; } j.row(); if (performance.now() - t0 > ms) return; } }
  D.work = work;
  D.finish = function () { while (JOBS.length) { while (JOBS[0].left()) JOBS[0].row(); JOBS.shift(); } };

  // ------------------------------------------------------------------ tools for the places
  D.fill = K.fill;
  D.line = function (g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; g.fillStyle = R.Pal.hex[c]; w = w || 1; for (i = 0; i <= n; i++) g.fillRect(M.round(x0 + (x1 - x0) * i / n - w / 2), M.round(y0 + (y1 - y0) * i / n), w, w > 1 ? 2 : 1); };
  D.chain = function (p, x, y0, y1, big, sway) { var y, i = 0, s = big ? 7 : 5, w = big ? 5 : 3, X; for (y = y1; y > y0; y -= s, i++) { X = x + (sway ? M.sin(p.t * 1.1 + x) * sway * (y - y0) / 200 : 0); K.fill(p.g, p.m[0], X - w / 2 - 1, y - s, w + 2, s); K.fill(p.g, p.m[i & 1 ? 3 : 4], X - (i & 1 ? 0 : w / 2), y - s + 1, i & 1 ? 1 : w, i & 1 ? s : s - 2); if (!(i & 1)) K.fill(p.g, p.m[0], X - w / 2 + 1, y - s + 2, w - 2, s - 4); } };
  // rain, snow, ash: n strokes that fall, all with the same slant
  D.rain = function (p, n, len, slant, speed, tone, top) { var i, u, x, y, j; for (i = 0; i < n; i++) { u = K.md(h(i, 1, 301) + p.t * speed * (0.8 + 0.4 * h(i, 2, 301)), 1); y = (top || 0) + u * (p.fy - (top || 0)); x = K.md(h(i, 3, 301) * 240 + u * slant * 100 - p.sx * 0.8, 220) - 20; g1(p, tone, x, y, len * (0.6 + 0.6 * h(i, 4, 301)), slant); } };
  function g1(p, c, x, y, l, s) { p.g.fillStyle = R.Pal.hex[p.m[c]]; for (var j = 0; j < l; j += 2) p.g.fillRect(M.round(x + j * s * 0.5), M.round(y + j), 1, 2); }
  // a wheel with teeth, once for each size. hollow: spokes
  var WH = {};
  D.wheel = function (p, x, y, r, n, a, dark, ink) {
    var k = r + ':' + n + ':' + (dark ? 1 : 0) + ':' + (ink || ''), S = WH[k] || (WH[k] = D.sheets(r * 2 + 10, r * 2 + 10, function (X, Y, v) {
      var u = X - r - 5, w = Y - r - 5, d = M.sqrt(u * u + w * w), b = M.atan2(w, u), f = K.fl(X + v * 31, Y), s = K.st(X + v * 13, Y + v * 9), R1 = r - 4 + (M.cos(b * n) > 0 ? 5 : 0) + (f - 0.5), q; if (d > R1) return -1;
      if (d > r * 0.7) return d > R1 - 1.6 ? (f > 0.25 ? (dark ? 3 : 5) : 0) : d > r * 0.7 + 1.4 ? (s > 0.86 ? 2 : s < 0.12 ? 1 : 0) : f > 0.4 ? (dark ? 2 : 3) : 0;
      if (d < r * 0.2) return d < r * 0.07 ? (dark ? 3 : 5) : d > r * 0.2 - 1.4 ? 3 : 0; q = M.abs(M.sin(b * (r > 30 ? 3 : 2))) * d; return q < r * 0.075 + 1.5 ? (q > r * 0.075 ? (dark ? 2 : 3) : 0) : -1;
    }, ink)), c = S[p.v].get(p.hue), g = p.g; if (x < -r - 6 || x > 186 + r) return; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.rotate(a); g.drawImage(c, -r - 5, -r - 5); g.restore();
  };
  // his mask, w wide, as a form in the wall: tone(x, y) or -1.  x, y from its middle, -1 .. 1
  D.mask = function (x, y) { var a = M.abs(x), w = y < -0.2 ? M.sqrt(M.max(0, 1 - M.pow((y + 0.2) / 0.8, 2))) * 0.72 : 0.72 - M.pow((y + 0.2) / 1.2, 2.2) * 0.5; if (y < -1 || y > 1 || a > w) return -1; if (M.abs(y + 0.08 + a * 0.14) < 0.055 - M.abs(a - 0.34) * 0.12 && a > 0.16 && a < 0.52) return 2; if (a < 0.05 && y > -0.05 && y < 0.36) return 1; if (M.abs(y - 0.56) < 0.025 && a < 0.17) return 2; return a > w - 0.07 ? 1 : 0; };

  // THE FORTRESS from outside, the same from every room: no castle but one structure of bare slabs that has no end, neither at the sides nor behind. Blocks that overhang, decks that run from one to the next,
  // the same small opening again and again, a few of them lit. It climbs to the right; the moon stands at the upper left, so left edges and roofs are lit.
  function block(c, k, x, y) {          // block c of row k at x, y: 0 outside, 1 body, 2 lit edge, 3 opening, 4 lit opening, 5 seam
    var w = (k ? 20 : 15) + 11 * h(c, k, 331), X0 = c * (k ? 52 : 37) + 10 * h(c, k, 332), u = x - X0, t = (k ? 24 : 50) + x0(X0) + (k ? 40 : 62) * M.pow(h(c, k, 333), 1.4), o = t * (0.45 + 0.25 * h(c, k, 334)), s = h(c, k, 335), l = -w, r = w, a, b; t = M.min(t, 146);
    if (y > o) { if (s < 0.36) l -= 7; else if (s < 0.7) r += 7; else { l += 5; r -= 4; } } if (u < l || u > r || y > t) return 0;                      // the upper part hangs over, or steps back
    if (y > t - 1.3 || u < l + 1.2) return 2; if (y > o && y < o + 1.2) return 2; if (y > o - 4 && y <= o) return 5; if (M.abs(u - r + 6) < 0.6) return 5; if (s > 0.55 && M.abs(u - l - 6) < 1.8 && y < t - 8) return 3;      // a shaft without a window
    a = M.floor((u - l) / 9); b = M.floor(y / 15); if (h(c, b >> 1, 337 + k) > 0.42 && K.md(u - l, 9) > 3.4 && K.md(y, 15) > 10.6 && u < r - 7 && u > l + 3) return h(a + c * 40, b, 336 + k) > 0.94 ? 4 : 3; return K.md(y, 30) < 1 ? 5 : 1;      // mostly bare wall: long slots, storeys apart
  }
  function x0(x) { return M.max(0, M.min(260, x)) * 0.17; }
  D.fort = function (big, tones) {      // -> a function for D.sheets, 150 * big high, as wide as you like. tones: [the body, its lit edge, a lit opening, the rock]
    var T = tones || [1, 4, 6, 0], far = T[0] + 1, dark = T[0] > 1 ? T[0] - 1 : T[0] + 1; return function (X, Y, v) {
      var x = X / big, y = 150 - Y / big, k, c, i, q = 0, f = K.fl(X + v * 31, Y), s = K.st(X + v * 17, Y + v * 7), rock = 10 + 16 * K.big(x + 40, 5, 34) + (K.big(x, 8, 6) - 0.5) * 6;
      if (y < rock) return y > rock - 1.4 ? (s > 0.4 ? T[1] : T[3]) : s > 0.93 ? T[0] : T[3];
      for (k = 1; k >= 0; k--) {
        c = M.floor(x / (k ? 52 : 37)); for (i = c + 1; i >= c - 1 && !q; i--) q = block(i, k, x, y);
        if (q) return q === 2 ? (f > 0.2 ? (k ? T[1] : M.max(far + 1, T[1] - 1)) : T[0]) : q === 4 ? T[2] : q === 3 ? (k ? dark : T[0]) : q === 5 ? (k ? dark : T[0]) : k ? (s > 0.93 ? far : T[0]) : s > 0.8 ? T[0] : far;
        i = 44 + 30 * k; if (M.abs(K.md(y - i, 46) - 2) < (k ? 1.8 : 1.3) && y < 100) return K.md(y - i, 46) > (k ? 2.6 : 2.3) ? T[1] : k ? T[0] : far;      // the decks between them go on and on
      }
      return -1;
    };
  };

  // ------------------------------------------------------------------ the place that is shown
  function look(o, ground, hue) { return cur && { g: cur.g, t: cur.t, v: cur.v, m: K.HUES[hue || 0], hue: hue || 0, o: o, fy: cur.fy, cx: cur.cx, sx: cur.sx, q: cur.d.grounds[ground].q, put: put, L: cur.L, R: cur.R, id: cur.d.id }; }
  function put(s, x, y, par, wrap) { var c = (s[this.v] || s).get(this.hue), X = M.round(x - this.sx * (par || 0)); if (wrap) { X = -K.md(-X, c.width); for (; X < 180; X += c.width) this.g.drawImage(c, X, M.round(this.fy - (y || 0) - c.height)); return; } if (X < 180 && X + c.width > 0) this.g.drawImage(c, X, M.round(this.fy - (y || 0) - c.height)); }
  function hook(d, Q) {                                               // the drawings of the first place answer with those of the place the fight is in, or with nothing
    if (Q.deep) return; Q.deep = true;
    function now() { return cur && cur.d === d ? d.grounds[cur.n] : null; }
    function each(s, fn, v) { if (!s) return; if (s.get) { var g0 = s.get; s.get = function (hue, b) { return fn(hue || 0, v, s, b) || g0.call(s, hue, b); }; } else if (Array.isArray(s)) s.forEach(function (z, i) { each(z, fn, v === undefined ? i : v); }); else if (typeof s === 'object' && !s.nodeType) Object.keys(s).forEach(function (k) { each(s[k], fn, v); }); }
    function mine(G1, k, hue, v) { if (G1.pick) k = G1.pick(k); var s = G1.q && G1.q[k]; return s ? (s[v || 0] || s).get(hue) : blank(); }
    if (d.sheet) each(Q[d.sheet], function (hue, v, s, b) { var G1 = now(); if (!G1) return null; if (d.early && d.early(s, hue, b)) return null; if (cur.done[hue] === undefined) { cur.done[hue] = 1; G1.paint(look(cur.o, cur.n, hue)); } return mine(G1, d.sheet, hue, v); });
    (d.none || []).forEach(function (k) { each(Q[k], function (hue, v, s, b) { var G1 = now(); if (!G1 || G1.keep && G1.keep.indexOf(k) >= 0 || d.early && d.early(s, hue, b)) return null; if (G1.on && G1.on[k] && !cur.done[k + hue]) { cur.done[k + hue] = 1; G1.on[k](look(cur.o, cur.n, hue)); } return mine(G1, k, hue, v); }); });
  }
  function next(o) { var n = o.ground | 0; return n === 0 && o.fork ? 2 : n + 1; }
  function wrap(d, A, o) {
    var b = A.back, f = A.front, pr = A.prime;
    A.back = function (g, t, cam, op) {
      var n = D.on ? o.ground | 0 : 0, cx = K.num(cam && cam.x, 0), fy = M.round(op.floorY - K.num(cam && cam.y, 0)), G1, st = G.stain, h1 = st.k > 0 ? st.hue : 0, Q = pr && pr.call(A), i; if (Q) hook(d, Q);
      if (n && !d.grounds[n]) n = 0; if (n) ready(d, n); if (n < 2 && d.grounds[next(o)]) ready(d, next(o)); work(D.busy ? 1 : 3);
      cur = { d: d, o: o, n: n, g: g, t: t, v: M.floor(t * 6) % 3, cx: cx, fy: fy, sx: cx - (d.mid - 90), done: {} }; if (d.force) d.force(o, n);
      if (D.run && D.run.o === o) { G.lay(d.id, 'back', o); i = K.HUES[h1]; G.rush.y = D.run.y; G.rush.x = D.run.x; G.smear(g, 180, fy, t * 1500 * (D.run.y || D.run.x), D.run.dark ? [i[0], i[1], i[0], i[2], i[4]] : [i[1], i[2], i[4], i[3], i[5]]); G.rush.x = G.rush.y = 0; G.lay(null); R.Lens7.place(true); return; }
      if (d.before) d.before(cur); b.call(A, g, t, cam, op); if (d.after) d.after(cur); G1 = d.grounds[n];
      if (G1 && G1.over && !(G.rush.k > 0)) { G.lay(d.id, 'floor', o); G1.over(look(o, n, h1 && st.k >= 0.6 ? h1 : 0)); G.lay(null); }
    };
    A.front = function (g, t, cam, op) { var n = D.on ? o.ground | 0 : 0, G1 = d.grounds[n], st = G.stain, z; f.call(A, g, t, cam, op); if (G1 && G1.front && cur && cur.o === o && !(G.rush.k > 0) && !D.run) { G.lay(d.id, 'front', o); z = R.Lens7.state && R.Lens7.state(); z = z && z.gl && !z.dead && z.sw > 60 && z.sw < 180 ? z : null; cur.L = z ? z.sx : 0; cur.R = z ? z.sx + z.sw : 180; G1.front(look(o, n, st.k >= 0.6 ? st.hue : 0)); G.lay(null); } };
    return A;
  }

  // the inks: ROOM is printed with those of the place it is in, and the palette of the lens holds all three from the start
  var pal0 = G.palOf, PAL = {};
  if (pal0) G.palOf = function (id, all, o) { var d = D.rooms[id]; if (!d) return pal0.apply(G, arguments); if (PAL[id]) return PAL[id]; var l = pal0(id + '0', all, {}).slice(), i; (d.sheets || []).concat(1, 2).forEach(function (n) { if (typeof n === 'number') pal0(id + n, all, {}).forEach(add); else G.ink(n).forEach(add); }); function add(x) { if (l.indexOf(x) < 0) l.push(x); } return (PAL[id] = l); };

  // ------------------------------------------------------------------ from one place to the next
  function* wait(t) { while (t > 0 && !D.skip) { yield 0.05; t -= 0.05; } }
  D.wait = wait;
  D.to = function* (S, n) {
    var d = D.rooms[S.fort.id], w = d.go[n] || {}, k = S.kit, P = S.P, V = S.V, E = R.Engine, sc = R.Scenes.nfight, c = k.cam, up = w.way === 'up' ? 1 : -1, x = S.mid, py = P.y; if (!d.grounds[n]) return;
    D.busy = true; D.skip = false; S.busy = true; sc.wide = 1; sc.told = null; k.halt(P); k.halt(V); P.free = V.free = true; V.slip = false; c.zf = 1; c.hold = x; c.fast = 5;
    try {
      if (w.cause) w.cause(S, k); k.shake(3); yield* wait(w.sec || 0.6);
      if (w.way === 'break') { H.sfx('door_burst', 0.6, 1); k.shake(8); S.o.flash = 1; yield* wait(0.08); S.o.ground = n; S.o.flash = 0; }
      else {
        H.sfx('whoosh_f', w.way === 'side' ? 0.8 : 0.5, 0.9); if (!w.stay) { k.play(P, 'leap', 0.14); k.play(V, 'leap', 0.14); E.tween(P, 'y', -34, 0.2, 'out'); E.tween(V, 'y', -40, 0.2, 'out'); } yield* wait(0.12);
        D.run = { o: S.o, x: w.way === 'side' ? 1 : 0, y: w.way === 'side' ? 0 : up, dark: w.dark }; yield* wait(0.42); S.o.ground = n; D.run = null;
        if (!w.stay) { E.tween(P, 'y', 0, 0.16, 'in'); E.tween(V, 'y', 0, 0.18, 'in'); yield* wait(0.17); k.play(P, 'land', 0.3); k.play(V, 'land', 0.3); }
      }
      P.y = V.y = 0; H.sfx('land', 0.5, 1); k.shake(6); k.puff(P.x, -60, true); k.puff(P.x, 60, true); k.puff(V.x, -60, true); k.puff(V.x, 60, true); if (w.arrive) w.arrive(S, k); yield* wait(w.see || 0.85);
    } finally { D.run = null; D.busy = false; S.o.ground = n; P.y = V.y = 0; P.free = V.free = false; V.slip = true; c.zf = 0; c.hold = null; c.fast = 6; sc.wide = 0; }
  };
  if (R.Scenes && !R.Scenes.deep) { D.tap = function () { var s = R.Scenes.nfight, d0, k0; if (!s || s.deepTap) return; s.deepTap = true; d0 = s.down; k0 = s.key; s.down = function () { if (D.busy) { D.skip = true; return; } return d0.apply(s, arguments); }; if (k0) s.key = function () { if (D.busy) { D.skip = true; return; } return k0.apply(s, arguments); }; }; }

  // He fights in rows of blows (night_watch.rule.js): a fight moves on only when a row has just ended
  function rest(f) { var w = f.watch, X = R.NightWatch; if (!w) return true; if (X && X.calm) return X.calm(f); return !w.chain && !(w.tide && w.tide.k === 'surge' && w.tide.n > 0); }

  D.room = function (id, d) {
    var r = F.rooms[id], set = R.Classic.sets['f_' + id], c0 = G.colorOf ? G.colorOf(id, {}) : null, ar = set.arena, t0 = r.turn, s0 = r.start, i, A = null; D.rooms[id] = d; d.id = id; d.mid = r.mid === undefined ? 180 : r.mid; d.at = d.at || [2, 5];
    if (c0) { G.color(id + '0', c0); for (i = 1; i < 3; i++) G.color(id + i, Object.assign({}, c0, d.inks && d.inks[i])); G.color(id, Object.assign({}, c0, { by: function (o) { return [id + (D.on && o && d.grounds[o.ground | 0] ? o.ground | 0 : 0)]; } })); }
    set.arena = function () { var a = ar.apply(this, arguments); if (a !== A) { A = a; wrap(d, a, r.o); } return a; };
    function stage(n) { return n >= d.at[1] ? 2 : n >= d.at[0] ? 1 : 0; }
    F.on(id, {
      start: function (S, f) { D.tap && D.tap(); if (S.o.landed === undefined) { S.o.landed = f && f.turn ? M.round(f.turn * 0.7) : 0; S.o.ground = D.on ? stage(S.o.landed) : 0; } if (d.fork && S.o.fork === undefined) S.o.fork = M.random() < 0.5; if (s0) s0(S, f); },
      turn: function* (S, f, q) { var z = t0 ? t0(S, f, q) : null, n; if (z && z.next) yield* z; S.o.landed = (S.o.landed | 0) + 1; n = stage(S.o.landed) > (S.o.ground | 0) ? next(S.o) : 0; if (!D.on || !f || f.over || n <= (S.o.ground | 0) || !rest(f)) return; for (z = 0; z < 0.7 && R.Sign && R.Sign.shows && R.Sign.shows(0.5); z += 0.05) yield 0.05; yield* D.to(S, n); }
    });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
