// SHOW ME MY RIVAL 2.0 - THE DUEL: everything that is not a blow (v2/DUEL-SOOT.md, file E): R.DuelRoom.moments, and the entrance and the deeds of the room
// Farther away than the stage's camera can go, both bodies are drawn here from the rig's own buffer (tiny), as fluid as the large ones.
(function (R) {
  'use strict';
  if (!R.DuelRoom || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var D = R.DuelRoom, MO = D.moments, M = Math, PI = M.PI, RAD = PI / 180, G = R.Rig7, K = R.Grit.kit, h = R.Grit.h, ST = R.Grit.stain, C7 = R.Pal.R7, INK = C7.night[0], BONE = C7.bone, B4 = BONE[4], B5 = BONE[5], RED = C7.cloth, BRN = C7.wood, V7 = G.POSE.rival, P7 = G.POSE.player, KINDS = ['S', 'G', 'F'];

  // ==== bodies; yours are his lines on a shorter body
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function low(p) { var r = mix(p, {}), k, q = 'hnaowfg', x; for (k = 0; k < 7; k++) if ((x = p[q[k]])) r[q[k]] = k > 4 ? [x[0] / 1.5, x[1] / 1.6] : [x[0] / 1.3, x[1] < 17.25 ? x[1] / 1.5 : 11.5 + (x[1] - 17.25) / 1.22]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; P7[n] = yours || his.map(low); }
  function U(p) { return mix(UP, p); } function L(p) { return mix(PL, p); }
  // the last pose once more, a breath lower
  function br(a) { var p = a[a.length - 1]; return a.concat(mix(p, { n: [p.n[0], p.n[1] - 0.3], r: (p.r || 0) - 2 })); }
  var KS, KT, SS, PL = { w: [13, 20.4], s: -90 }, UP = { h: [0, 16.4], n: [0.4, 27.8], f: [4.4, 0], g: [-3.6, 0], a: [-6, 14.4], s: 206, r: -2 }, KN = { h: [-3, 8.4], n: [-0.6, 19.6], b: -0.4, f: [7, 0], g: [-10, 0], a: [9, 13], s: -90, r: -10 };
  // the free hand: takes a blade out of the ground, out of the air, puts it on the back
  clip('dd_pull', [150,130,200], { fast: 0.07 }, [U({ h:[0,13], n:[5,22.6], b:-1.4, f:[8,0], g:[-7,0], o:[13,12], of:1, r:-24 }), U({ h:[-1,14.6], n:[1,25.8], f:[7,0], g:[-6,0], o:[12,24], of:1, r:2 }), U({ o:[10,31], of:1, oe:1, r:10 })]);
  clip('dd_stow', [110,130,160], { fast: 0.05 }, [U({ o:[7,34], of:1, oe:1, r:2 }), U({ n:[1.4,27.4], o:[-3,35], oe:1, r:-8 }), U({ n:[1.8,27], b:-.5, o:[-1,30], oe:1, r:-14 })]);
  clip('dd_catch', [260,90,200], { contact: 1, snap: [.5,0,0], fast: 0.08 }, [U({ o:[8,27], of:1, oe:1, fg:1, r:4 }), U({ o:[7,41], n:[-.4,28], b:.6, of:1, oe:1, r:8 }), U({ h:[0,15.6], n:[0,26.8], o:[7,37], of:1, oe:1, r:0 })]);
  clip('dd_toss', [220,80,260], { contact: 1, snap: [.4,0,0], fast: 0.08 }, [U({ h:[-1,14.6], n:[1,25.4], f:[7,0], g:[-7,0], o:[2,12], of:1, r:-8 }), U({ h:[1,16], n:[2,27.6], b:.6, f:[7,0], g:[-7,1], o:[15,33], of:1, oe:1, fg:1, r:10 }), U({ o:[14,29], of:1, oe:1, fg:1, r:4 })]);
  clip('dd_grip', [240,260,900], { fast: 0.12 }, [U({ o:[9,22], of:1, fg:1, r:-6 }), U({ n:[2.4,27], o:[16,21.4], of:1, r:-10 }), U({ n:[1,27.6], o:[12,25], of:1, r:-4 })]);
  clip('dd_tread', [130,90,170], { contact: 1, fast: 0.05 }, [U({ f:[10,6], o:[5,18], r:-20 }), U({ h:[0,15], n:[2.4,25.6], f:[11,.4], o:[7,14], r:-28 }), U({ f:[12,3], o:[11,22], of:1, r:0 })]);
  // down behind his own blade: one knee, the other, the hands leave it and lie on his thighs
  clip('dd_kneel', [420,520,620,700,1400,1400], { loop: true, loopFrom: 4, fast: 0.2 }, br([mix(UP, L({ a:[13,20.4], o:[8,22], of:1, r:-8 })), mix(KN, L({ h:[-2,9.4], n:[1.4,20.4], a:[13,20.4], o:[8,14], of:1, r:-18 })), L({ h:[-5,7], n:[-3,18.6], b:0, f:[2,0], g:[-12,0], a:[6,13], o:[4,11], of:1, r:-6 }), L({ h:[-7,5.6], n:[-5,17.4], b:.2, f:[-13,0], g:[-15,0], a:[0,8], o:[1,8], of:1, r:4 }), L({ h:[-7,5.6], n:[-4.2,17.2], b:-.5, f:[-13,0], g:[-15,0], a:[0,7.8], o:[1,7.8], of:1, r:-16 })]));
  // on one knee and looking up at what comes: nothing before his face, his hands open
  clip('dd_bare', [260,900,900], { loop: true, loopFrom: 1, fast: 0.14 }, br([mix(KN, { a:[-8,7], s:180, o:[6,12], r:4 }), mix(KN, { n:[-2,19.8], b:.9, a:[-11,6], s:182, l:0, o:[5,7.6], oe:-1, fg:1, r:26 })]));
  // the blade over your head in both hands, and down. Scrubbed by a thumb: 0 low, 1 raised, 2 on its way, 3 there
  clip('dd_doom', [300,300,200,200], { fast: 0.08 }, [U({ a:[8,16], s:20, o:[6,15], of:1, r:-14 }), U({ h:[0,16.8], n:[-.8,28.4], b:1.4, f:[7,0], g:[-6,0], a:[2,40], e:1, s:116, o:[.6,39], oe:1, of:1, r:-10 }), U({ h:[1,15], n:[4,25.6], b:-.6, f:[9,0], g:[-7,0], a:[12,32], e:1, s:40, o:[10.6,31], oe:1, of:1, r:-22 }), U({ h:[1.6,13.6], n:[6,23.4], b:-1.4, f:[10,0], g:[-8,0], a:[14.6,21], s:-14, o:[13,20.4], of:1, r:-30 })]);
  // you both on your knees, brow to brow
  clip('dd_brow', [500,600,1200,1200], { loop: true, loopFrom: 2, fast: 0.2 }, br([mix(KN, { a:[7,14] }), L({ h:[-7,6], n:[-3,18], f:[-13,0], g:[-15,0], a:[2,8], o:[3,8], of:1, r:-4 }), L({ h:[-6.4,6], n:[1.4,16.4], b:-1.2, f:[-13,0], g:[-15,0], a:[2,7.6], o:[4,7.4], of:1, r:-26 })]));
  // his hand in yours, his other arm wide: he has seen it and does nothing about it
  clip('dd_bared', [300,500,1200], { loop: true, loopFrom: 2, fast: 0.18 }, br([U({ o:[15.6,15.4], of:1, a:[-6,16], l:0 }), U({ n:[-.6,28], b:.9, o:[15.6,15.4], of:1, a:[-13,21], l:0, e:-1, r:0 })]));
  clip('dd_hidden', [300,1200,100,900], { contact: 2, snap: [0,0,.4,0], fast: 0.12 }, V7.stand.slice(0,4), [{ h:[-.6,11], n:[.4,19.8], f:[4,0], g:[-4,0], a:[-5,9], s:150, sb:1, o:[12.6,16.4], of:1, r:2 }, { h:[-1.2,10.4], n:[.4,19], b:.2, f:[5,0], g:[-6,0], a:[-10,11], s:172, sb:1, o:[12.6,16.4], of:1, r:0 }, { h:[3.2,9], n:[7.6,16.6], b:-.5, f:[9,0], g:[-7,0], a:[13.4,12.6], s:8, o:[11,15.6], of:1, r:-12 }, { h:[3,9], n:[7.4,16.6], b:-.6, f:[9,0], g:[-7,0], a:[13.2,12.4], s:8, o:[11,15.4], of:1, r:-26 }]);
  clip('dd_struck', [90,700,700,1200], { fast: 0.03 }, [{ h:[-3,15.6], n:[2.6,24.4], b:-2.4, f:[5,0], g:[-6,0], a:[2,22], l:0, o:[15,15], of:1, r:-30 }, { h:[-3,14], n:[1.4,23.4], b:-1.6, f:[6,0], g:[-7,0], a:[-3,14], l:0, o:[15,15], of:1, r:6 }, { h:[-3.6,9], n:[-1,19.4], b:-.6, f:[7,0], g:[-10,0], a:[-5,9], l:0, o:[14,16], of:1, r:14 }, { h:[-6,5.8], n:[-4,16.8], b:-.8, f:[-12,0], g:[-14,0], a:[-6,6], l:0, o:[6,11], of:1, r:-30 }]);

  // ==== tools
  function now() { return SS.clock; } function play(a, n, sec, i, j) { KT.play(a, n, sec, i, j); }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* no sound is not a fault */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function cl(v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; }
  function io(u) { return u * u * (3 - 2 * u); } function out(u) { u = 1 - u; return 1 - u * u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function sg(v) { return v < 0 ? -1 : 1; }
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function row(g, c, x, y, w) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), 1); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function cam(z, x, f) { var c = SS.cam; KS.P.free = KS.V.free = true; c.zf = z; c.hold = x; c.fast = f || 5; }
  function jump(z, x) { var c = SS.cam; cam(z, x, 9); c.zt = cl(1 + (z - 1) * 1.5, 1, 2); c.foc = x; c.look = 0; }  // a cut
  function pt(a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }             // 11 sword hand, 16 free hand
  function walk(S, a, x, sp) { var t = M.abs(x - a.x) / sp; if (t < 0.05) return 0; play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v === undefined ? 0.55 : v); yield t / n; } }
  function* over(sec, fn) { var t0 = now(), u = 0; while (u < 1) { u = cl((now() - t0) / sec); fn(u); if (u < 1) yield 0.016; } }
  function look(S) { S.P.flip = S.V.x < S.P.x; S.V.flip = S.V.x > S.P.x; }
  function up(S, a) { if (a.down || /^(tumble|slam|launch|kneel|death|sink|undone|stagger|skid|land)$/.test(a.clip)) { play(a, 'rise'); return 0.3; } return 0; }
  function scrub(a, n, u) { var d; if (a.clip !== n) { a.rig0 = 0; return n; } d = a.def; a.seg = 0; a.pre = 0; a.haste = 0; a.t = cl(u, 0, 0.999) * d.total; return ''; }  // a clip that a thumb leads

  // what this file draws. Q.fan stays from choose to chosen, all else goes with the moment
  function hang(S) {
    KS = S; KT = S.kit; SS = S.st; var st = S.st, Q = S.dd || (S.dd = { bk: null, fr: null, fly: [], fan: [], n: 0 }), b = st.behind, f = st.front; if (b && b.dd) b = b.dd.b; if (f && f.dd) f = f.dd.f; Q.b = b; Q.f = f;
    st.behind = (g, ox, fy) => { if (Q.bk) Q.bk(g, ox, fy, g.canvas.height / 2); if (Q.b) Q.b(g, ox, fy); for (var i = 0; i < Q.fan.length; i++) steel(g, Q.fan[i], ox, fy, now()); };
    st.front = (g, ox, fy) => { if (Q.f) Q.f(g, ox, fy); for (var i = 0; i < Q.fly.length; i++) steel(g, Q.fly[i], ox, fy, now()); if (Q.fr) Q.fr(g, ox, fy, g.canvas.height / 2); };
    st.behind.dd = st.front.dd = Q; return Q;
  }
  function begin(S) { var k = S.kit, Q; S.pace = null; Q = hang(S); Q.bk = Q.fr = null; Q.fly = []; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.skid = S.V.skid = 0; return Q; }
  function end(S) {
    var k = S.kit, Q = S.dd, c = S.st.cam, a, i; for (i = 0; i < 2; i++) { a = i ? S.V : S.P; k.halt(a); a.y = 0; a.airborne = false; a.land = ''; a.carry = undefined; a.hidden = a.free = a.sink = false; a.tint = 0; a.trail = 0; a.haste = 1; a.x = cl(a.x, 60, 300); }
    S.st.empty = false; Q.bk = Q.fr = null; Q.fly = []; k.dark(0); k.black(0); k.ts(1); c.hold = null; c.zf = 0; c.fast = 6;
  }
  function stand(S) { var k = S.kit; look(S); [S.P, S.V].forEach(function (a) { if (a.clip !== 'idle') play(a, 'idle', 0.24); }); }
  // a moment: fn*(S, Q, ...), and fin(S, ...) sets what must be true afterwards, also when it was cut short
  function moment(n, fn, fin, keep) { return MO[n] = make(fn, fin, keep); }
  function make(fn, fin, keep) { return function* (S) { var a = [].slice.call(arguments, 1), Q = begin(S); try { yield* fn.apply(null, [S, Q].concat(a)); } finally { if (!keep) end(S); if (fin) fin.apply(null, [S].concat(a)); } }; }

  // a blade by itself: x, y its guard in the world, a to its point (90 up), who: whose it is, cut: how much of it is above the ground
  var LEN = { S: 37, G: 26, F: 18 }, WID = { S: 2, G: 5, F: 2 };
  function steel(g, b, ox, fy, t) {
    if (b.off) return; var k = b.k || 1, L = LEN[b.kind] * k * (b.cut || 1), w = WID[b.kind] * k, c = M.cos(b.a * RAD), s = -M.sin(b.a * RAD), x = b.x - ox, y = fy + b.y, i, m = b.who === 'r' ? RED : BRN, u, q, n = b.kind === 'G' ? 5 : 3.4, px, py;
    seg(g, INK, x - c * 7 * k, y - s * 7 * k, x + c * L, y + s * L, w + 1.6); seg(g, INK, x + s * (n + 1), y - c * (n + 1), x - s * (n + 1), y + c * (n + 1), 3);
    for (i = 1; i <= L; i++) { u = i / L; q = b.kind === 'F' ? M.sin(u * 2.4) * 3 : 0; if (b.kind === 'G' && u > 0.86) w = WID.G * k * (1 - (u - 0.86) * 5); if (h(i, 3, b.kind.charCodeAt(0)) < 0.08) continue; fill(g, i & 7 ? B5 : BONE[3], x + c * i - s * q - w / 2, y + s * i + c * q - w / 2, w, w); }
    seg(g, BONE[3], x + s * n, y - c * n, x - s * n, y + c * n, 1); seg(g, BRN[2], x - c, y - s, x - c * 6 * k, y - s * 6 * k, 1.4);
    px = x - c * 3 * k; py = y - s * 3 * k; for (i = 0; i < 11; i++) { u = i / 10; q = M.sin(t * 5 - i * 0.7) * 1.6 * u; n = 2.4 - (i > 8 ? 1 : 0); fill(g, INK, px - 0.5 + (b.wind || 0.5) * i + q, py + i * 0.9 - 0.5, n + 1.5, 2); fill(g, m[(i + (t * 5 | 0)) % 5 ? 4 : 3], px + (b.wind || 0.5) * i + q, py + i * 0.9, n, 1.4); }
  }
  function other(s) { return s === 'p' ? 'r' : 'p'; }

  // a body from the rig's own buffer, feet at x, y on the screen. o: m (where its x and its height go), rot, dir, at (the height it turns round), col, dry, edge (of its blade), rim
  var CLS = (() => { var q = new Uint8Array(256), i; RED.forEach(function (c, n) { if (n > 1) q[c] = 1; }); for (i = 3; i < 6; i++) { q[BONE[i]] = 2; q[C7.steel[i]] = 2; q[BRN[i]] = 3; } return q; })(), TC = [0, 0, 0, 0];
  function tiny(g, S, a, x, y, k, o) {
    o = o || {}; G.advance(a, now()); var s = G.stateOf(a), d = s.d, w = s.rx1 - s.rx0 + 1, H = s.ry1 - s.ry0 + 1, dir = o.dir || (a.flip ? -1 : 1), m = o.m || [1, 0, 0, -1], c, z, a1, b1, c1, d1, det, i, j, xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, X, Y, n, X1, Y1, col, was, x0, q, p, r, u, v, cnt, raw = s.raw, bt = R.Grit.beat(), px = (o.at || 0);
    if (o.rim) { p = o.rim; q = mix(o, { rim: 0, col: p, edge: 0 }); for (i = 0; i < 4; i++) tiny(g, S, a, x + (i === 0) - (i === 1), y + (i === 2) - (i === 3), k, q); }
    if (w < 1) return; if (o.rot) { c = M.cos(o.rot * RAD); z = M.sin(o.rot * RAD); m = [c, z, z, -c]; } a1 = k * dir * m[0]; b1 = k * m[2]; c1 = k * dir * m[1]; d1 = k * m[3]; det = a1 * d1 - b1 * c1; if (M.abs(det) < 1e-6) return;
    for (i = 0; i < 4; i++) { X = ((i & 1 ? s.rx1 + 1 : s.rx0) - G.X0) / d; Y = (G.Y0 - (i & 2 ? s.ry1 + 1 : s.ry0)) / d - px; X1 = x + a1 * X + b1 * Y; Y1 = y + c1 * X + d1 * Y; xa = M.min(xa, X1); xb = M.max(xb, X1); ya = M.min(ya, Y1); yb = M.max(yb, Y1); }
    xa = M.max(0, M.floor(xa)); xb = M.min(180, M.ceil(xb)); ya = M.max(0, M.floor(ya)); yb = M.min(420, M.ceil(yb)); n = M.min(4, M.max(1, M.ceil(1 / (k * d) - 0.2)));
    for (Y1 = ya; Y1 < yb; Y1++) { was = 0; x0 = xa; for (X1 = xa; X1 <= xb; X1++) {
      col = 0; if (X1 < xb) { TC[0] = TC[1] = TC[2] = TC[3] = 0; cnt = 0; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { u = X1 + (i + 0.5) / n - x; v = Y1 + (j + 0.5) / n - y; X = (u * d1 - v * b1) / det; Y = (v * a1 - u * c1) / det + px; p = M.floor(X * d + G.X0) - s.rx0; q = M.floor(G.Y0 - Y * d) - s.ry0; if (p < 0 || q < 0 || p >= w || q >= H) continue; r = raw[q * w + p]; if (r) { cnt++; TC[CLS[r]]++; } }
        r = n * n; if (n === 1 && cnt) col = o.col || raw[q * w + p]; else if (cnt > r * 0.38) col = o.col || (TC[1] > r * 0.16 ? RED[4] : TC[2] > r * 0.28 ? B5 : TC[3] > r * 0.3 ? BRN[4] : INK); if (col && o.dry && K.st(X1 + bt * 31, Y1 * 2) < o.dry) col = 0; }
      if (col !== was) { if (was) { g.fillStyle = R.Pal.hex[was]; g.fillRect(x0, Y1, X1 - x0, 1); } was = col; x0 = X1; } } }
    if (o.edge) { u = s.hist; c = M.cos(u[2] * RAD); z = M.sin(u[2] * RAD); X = u[0]; Y = u[1] - px; X1 = X + c * u[3]; Y1 = Y + z * u[3]; line1(g, o.edge, x + a1 * X + b1 * Y, y + c1 * X + d1 * Y, x + a1 * X1 + b1 * Y1, y + c1 * X1 + d1 * Y1); }
  }
  function line1(g, c, x0, y0, x1, y1) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0), 1)), i; for (i = 0; i <= n; i++) row(g, c, x0 + (x1 - x0) * i / n - 0.5, y0 + (y1 - y0) * i / n - 0.5, 1); }
  // dry strokes on a circle: a sound that is seen
  function hum(g, x, y, r, c, t) { var n = M.min(150, 10 + r | 0), i, a, l, b = R.Grit.beat(); for (i = 0; i < n; i++) { if (h(i, b, 31) < 0.25 + t * 0.6) continue; a = i / n * PI * 2; l = 1 + h(i, 2, 31) * 3; row(g, c, x + M.cos(a) * r - l / 2, y + M.sin(a) * r, l); } }

  // ==== a blade changes hands
  function* stow(S, a, b, side, kind) {
    var from = b.a, t = 0, k = S.kit; if (a.flip) from = 180 - from; play(a, 'dd_stow', 0.32); b.off = false;
    yield* over(0.32, u => { var p = pt(a, 16), e = io(u), g = lerp(from, 256, e); b.x = p.x; b.y = p.y; b.a = a.flip ? 180 - g : g; if (u > 0.62 && !b.off) { b.off = true; S.held[side] = kind; sfx('sheathe', 1.2, 0.5); } });
  }
  function* carry(S, a, b, sec, a0, a1) { yield* over(sec, u => { var p = pt(a, 16), g = lerp(a0, a1, io(u)); b.x = p.x; b.y = p.y; b.a = a.flip ? 180 - g : g; }); }
  var TAKE = [
    function* (S, Q, B, O, b, d) {                                 // it stands in the ground where the blow left it, and he draws it out
      var k = S.kit, x = B.x + d * 13; b.x = x; b.y = -LEN[b.kind] * 0.74; b.a = -90 - d * 8; b.cut = 0.74; play(B, 'dd_pull', 0.46); cam(1.35, (B.x + O.x) / 2, 7); yield 0.17; sfx('draw', 0.8, 0.7); sfx('stone', 1, 0.5); k.spark(x, -1, 8, -PI / 2, 1.1, 130, 23, 18); k.puff(x, d * 20, false);
      yield* over(0.24, u => { var p = pt(B, 16); b.cut = lerp(0.74, 1, u); b.x = lerp(x, p.x, io(u)); b.y = M.min(p.y, b.y); b.a = -90 - d * 8 * (1 - u); }); b.cut = 1; yield* carry(S, B, b, 0.16, -90, 84);
    },
    function* (S, Q, B, O, b, d) {                                 // thrown high, hilt first; he puts up one hand and does not look
      var k = S.kit, x0, y0; b.off = true; play(O, 'dd_toss', 0.4); yield 0.13; b.off = false; yield* carry(S, O, b, 0.14, 40, 70); x0 = b.x; y0 = b.y; sfx('whoosh_f', 0.8, 0.6); k.cut(B, 'dd_catch', 0.5); cam(1.15, (B.x + O.x) / 2, 8);
      yield* over(0.5, u => { var p = pt(B, 16); b.x = lerp(x0, p.x, u); b.y = lerp(y0, p.y, u) - M.sin(u * PI) * 58; b.a = 70 + d * u * 740; }); sfx('clang', 1.6, 0.5); sfx('hit', 1.6, 0.3); k.spark(b.x, b.y, 7, -PI / 2, 3, 120, 23, 21); k.punch(0.05); yield* carry(S, B, b, 0.2, 84, 92);
    },
    function* (S, Q, B, O, b, d) {                                 // over his palm, hilt first, his own steel behind his back and his head down
      var k = S.kit, t, w = 41; b.off = true; O.flip = d > 0; t = M.abs(O.x - (B.x + d * w)) / 170; if (t > 0.08) { play(O, 'dash', t); k.go(O, B.x + d * w, t, k.eIO); sfx('step', 0.7, 0.6); yield t; } sfx('step', 0.6, 0.6); cam(1.65, B.x + d * w / 2, 9); play(O, 'du_offer', 0.44, 0, 2); O.carry = b.who + b.kind; yield 0.34; play(B, 'dd_grip', 0.4, 0, 1); yield 0.34; O.carry = undefined; b.off = false; b.a = 0; sfx('tick', 0.8, 0.8); sfx('bow', 0.9, 0.5); play(B, 'dd_pull', 0.3, 1, 2); play(O, 'du_salute', 0.4); k.go(O, O.x + d * 14, 0.4); yield* carry(S, B, b, 0.2, d > 0 ? 6 : 6, 84);
    },
    function* (S, Q, B, O, b, d) {                                 // it comes over the ground, turning; he puts his foot on it, and it jumps into his hand
      var k = S.kit, x0 = O.x - d * 18, x1 = B.x + d * 14, y; play(O, 'dd_toss', 0.3); sfx('dash', 1.4, 0.4); cam(1.3, (B.x + O.x) / 2, 7); k.cut(B, 'dd_tread', 0.42);
      yield* over(0.42, u => { b.x = lerp(x0, x1, out(u)); b.y = -2; b.a = (d > 0 ? 180 : 0) + M.sin(u * 9) * 5 * (1 - u); if (M.random() < 0.4) k.spark(b.x - d * 10, -1, 1, d > 0 ? -0.5 : PI + 0.5, 1, 110, 23, 18); }); sfx('step', 0.5, 0.8); sfx('clang', 1.4, 0.4); k.shake(1); yield 0.1; sfx('whoosh_f', 1.3, 0.4);
      yield* over(0.22, u => { var p = pt(B, 16); y = lerp(-2, p.y, out(u)); b.x = lerp(x1, p.x, u); b.y = y - M.sin(u * PI) * 8; b.a = (d > 0 ? 180 : 0) - d * u * 264; }); play(B, 'dd_pull', 0.2, 2, 2); yield* carry(S, B, b, 0.12, 84, 90);
    },
    function* (S, Q, B, O, b, d) {                                 // the blow threw it so high that everybody has forgotten it
      var k = S.kit, x = B.x + d * 20; b.off = true; cam(1.05, (B.x + O.x) / 2, 8); yield 0.34; b.off = false; sfx('whoosh_s', 0.7, 0.6); yield* over(0.2, u => { b.x = x; b.y = lerp(-250, -LEN[b.kind] * 0.8, u * u); b.a = -90; });
      b.cut = 0.8; sfx('clang', 0.7, 0.9); sfx('land', 0.6, 0.8); k.shake(4); k.ring(x, 0, 40, 0.22, 0.4, 23, 3); k.spark(x, -2, 14, -PI / 2, 1.6, 220, 23, 21); k.puff(x - 8, -50, true); k.puff(x + 8, 50, true); S.o.ring = M.max(S.o.ring, 0.3); yield 0.2; play(B, 'dd_pull', 0.34); yield 0.12; sfx('draw', 0.8, 0.7);
      yield* over(0.2, u => { var p = pt(B, 16); b.cut = lerp(0.8, 1, u); b.x = lerp(x, p.x, io(u)); b.y = M.min(p.y, b.y); b.a = -90; }); b.cut = 1; yield* carry(S, B, b, 0.14, -90, 84);
    }];
  moment('take', function* (S, Q, by, kind, size) {
    var B = by === 'p' ? S.P : S.V, O = B === S.P ? S.V : S.P, d, L = [[0, 3], [1, 0, 3], [2, 4, 1]][cl(size | 0, 0, 2)], i = L[Q.n++ % L.length], t = M.max(up(S, B), up(S, O)), b = { x: B.x, y: -999, a: 90, kind: kind, who: other(by) }; if (Q.force !== undefined) i = Q.force;
    look(S); d = O.x > B.x ? 1 : -1; if (t) yield t; S.st.top = by; Q.fly = [b]; if (O.clip !== 'idle') play(O, 'stand', 0.2); yield* TAKE[i](S, Q, B, O, b, d); yield* stow(S, B, b, by, kind); stand(S); yield 0.06;
  }, function (S, by, kind) { S.held[by] = kind; stand(S); });

  // ==== you may take which you like: he stands behind his blades with open arms
  function fanned(S, Q, by, kinds, shown) { var O = by === 'p' ? S.V : S.P, d = by === 'p' ? sg(S.P.x - S.V.x) : sg(S.V.x - S.P.x), n = kinds.length; Q.fan = kinds.map(function (c, i) { return { x: O.x + d * (27 + (n - 1 - i) * 19), y: -LEN[c] * 0.8, a: -90 + (i - (n - 1) / 2) * 5 * d, kind: c, who: other(by), cut: 0.8, k: 1.25, hit: c === shown, wind: 0.5 }; }); return O; }
  function many(k) { return typeof k === 'string' ? k.split(',') : k; }
  moment('choose', function* (S, Q, by, kinds, shown) {
    var k = S.kit, B = by === 'p' ? S.P : S.V, O, t = M.max(up(S, S.P), up(S, S.V)), L, i; kinds = many(kinds); look(S); if (t) yield t; O = fanned(S, Q, by, kinds, shown); L = Q.fan; Q.fan = []; play(B, 'stand', 0.2); cam(1.3, (S.P.x + S.V.x) / 2, 6);
    play(O, 'du_plant', 0.5, 0, 1); yield 0.3;
    for (i = L.length - 1; i >= 0; i--) { Q.fan = L.slice(i); sfx('clang', 0.8 + i * 0.16, 0.6); sfx('stone', 0.7, 0.6); k.shake(1.6); k.spark(L[i].x, -1, 7, -PI / 2, 1.2, 130, 23, 18); k.puff(L[i].x, 12, false); if (L[i].hit) L[i].k = 1.45; yield 0.13; }
    play(O, 'du_open'); sfx('bow', 0.8, 0.5); yield 0.45;
  }, function (S, by, kinds, shown) { var Q = S.dd; if (Q.fan.length !== many(kinds).length) fanned(S, Q, by, many(kinds), shown); look(S); play(by === 'p' ? S.V : S.P, 'du_open'); play(by === 'p' ? S.P : S.V, 'stand', 0.2); });
  moment('chosen', function* (S, Q, by, kind) {
    var k = S.kit, B = by === 'p' ? S.P : S.V, O = B === S.P ? S.V : S.P, b, d, x0 = B.x, t, i; if (!Q.fan.length) fanned(S, Q, by, [kind], kind); for (i = 0; i < Q.fan.length; i++) if (Q.fan[i].kind === kind) b = Q.fan[i]; if (!b) { b = Q.fan[0]; b.kind = kind; } d = sg(O.x - B.x);
    t = M.abs(b.x - d * 13 - B.x) / 130; if (t > 0.05) { play(B, 'dash', t); B.flip = d < 0; k.go(B, b.x - d * 13, t, k.eIO); sfx('dash', 1.1, 0.4); yield t; } S.st.top = by; cam(1.55, (B.x + O.x) / 2, 8); play(B, 'dd_pull', 0.36); yield 0.14; sfx('draw', 0.7, 0.9); k.spark(b.x, -1, 12, -PI / 2, 1, 170, 23, 21); k.punch(0.06);
    Q.fan.splice(Q.fan.indexOf(b), 1); Q.fly = [b]; b.k = 1; t = b.x; yield* over(0.2, u => { var p = pt(B, 16); b.cut = lerp(0.8, 1, u); b.x = lerp(t, p.x, io(u)); b.y = M.min(p.y, b.y); b.a = -90; }); b.cut = 1; yield* carry(S, B, b, 0.14, -90, 84);
    play(O, 'du_rest', 0.3); k.go(B, x0, 0.42, k.eIO); yield* stow(S, B, b, by, kind); for (i = 0; i < Q.fan.length; i++) { sfx('draw', 1.2 + i * 0.1, 0.3); } Q.fan = []; stand(S); yield 0.12;
  }, function (S, by, kind) { S.dd.fan = []; S.held[by] = kind; stand(S); });

  // ==== the last blows of a hand, given up unused: they stay in the ground
  function grave(S, side) { var o = S.o, a = side === 'p' ? S.P : S.V, d = a.flip ? -1 : 1, x = cl(a.x + d * 17, 60, 300), i; for (i = 0; i < o.stands.length; i += 3) if (M.abs(o.stands[i] - x) < 7) { x -= d * 9; i = -3; if (x < 50 || x > 310) break; } return x; }
  moment('letGo', function* (S, Q, side, kind) {
    var k = S.kit, a = side === 'p' ? S.P : S.V, t = up(S, a), d, x, b; kind = kind || 'S'; look(S); d = a.flip ? -1 : 1; if (t) yield t; x = Q.gx = grave(S, side); b = { x: a.x, y: -40, a: -90, kind: kind, who: side, off: true }; Q.fly = [b]; cam(1.45, (S.P.x + S.V.x) / 2, 6); play(a, 'dd_catch', 0.4, 0, 1); yield 0.18; b.off = false; sfx('draw', 0.9, 0.7);
    yield* carry(S, a, b, 0.24, 70, 98); play(a, 'dd_pull', 0.2, 2, 0); b.y0 = b.y; b.x0 = b.x; yield* over(0.13, u => { b.x = lerp(b.x0, x, u); b.y = lerp(b.y0 - 6, -LEN[kind] * 0.76, u * u); b.a = lerp(d > 0 ? 98 : 82, d > 0 ? -90 : 270, u); });
    b.cut = 0.76; b.a = -90; sfx('land', 0.5, 0.9); sfx('clang', 0.6, 0.6); k.shake(3); k.hold(0.06); k.puff(x - 6, -50, true); k.puff(x + 6, 50, true); k.scar(x - 14, 28, d); k.spark(x, -2, 9, -PI / 2, 1.3, 150, 23, 18); yield 0.34;
    play(a, 'du_open', 0.3, 0, 1); sfx('bow', 1, 0.3); yield 0.34;
  }, function (S, side, kind) { var o = S.o; o.stands.push(M.round(S.dd.gx || grave(S, side)), side, kind || 'S'); if (o.stands.length > 24) o.stands.splice(0, 3); stand(S); });

  // ==== half of it is gone, and one of you is on his knee
  var GAP = { r: 38, p: 36 };
  function pair(S, side) { var a = side === 'p' ? S.P : S.V, b = a === S.P ? S.V : S.P; return [a, b, sg(b.x - a.x)]; }
  function knelt(S, side, now) { var q = pair(S, side), k = S.kit; if (now) { k.halt(q[1]); q[1].x = q[1].px = q[0].x + q[2] * GAP[side]; } look(S); S.st.top = side === 'p' ? 'r' : 'p'; play(q[0], 'takehand', 0.001, 0, 0); if (q[1].clip !== 'stand') play(q[1], 'stand', 0.2); }
  moment('fall', function* (S, Q, side) {
    var k = S.kit, q = pair(S, side), a = q[0], b = q[1], d = q[2], t;
    look(S); play(a, 'stagger', 0.3); k.go(a, a.x - d * 12, 0.34); a.hurt = 0.2; sfx('guard_break', 0.6, 0.8); sfx('hit', 0.7, 0.6); cam(1.1, a.x + d * 24, 7); yield 0.3; play(a, 'kneel', 0.2); sfx('land', 0.5, 0.9); k.shake(3); k.puff(a.x - 10, -40, true); k.puff(a.x + 10, 40, true);
    yield 0.4; t = walk(S, b, a.x + d * GAP[side], 58); cam(1.1, a.x + d * 40, 3); yield* steps(t, M.max(2, M.round(t / 0.35)), b === S.V ? 0.55 : 0.72); cam(1.6, a.x + d * 18, 5); play(a, 'takehand', 0.4, 0, 0); play(b, 'stand', 0.2); yield 0.5;
  }, function (S, side) { knelt(S, side, true); cam(1.6, pair(S, side)[0].x + pair(S, side)[2] * 18, 5); }, true);
  // called every picture while a thumb decides
  MO.hold = function (S, side, t, dt) {
    var q = pair(S, side), a = q[0], b = q[1], d = q[2], k = S.kit, r = cl(t.rise || 0), w = cl(t.swing || 0), n, Q = S.dd || hang(S), T = now(), x; a.free = b.free = true;
    if (side === 'r' && w > r) {
      if ((n = scrub(b, 'dd_doom', w * 0.8 + 0.02))) play(b, n); if (a.clip !== 'dd_bare') play(a, 'dd_bare'); cam(1.6 - 0.35 * io(w), a.x + d * 18, 4); if (w > 0.35 && M.random() < dt * 4) k.puff(a.x + d * (M.random() * 60 - 20), 0, false);
    } else {
      x = t.touched || r > 0 ? M.max(r, 0.12) : 0; if (!x && !(side === 'p' && !t.alone)) { if (b.clip !== 'stand' && b.clip !== 'du_turn') play(b, t.alone ? 'du_turn' : 'stand', 0.24); }
      if (side === 'p' && t.alone) { if (b.clip !== 'du_turn') { play(b, 'du_turn'); } if ((n = scrub(a, 'rise', M.max(0.02, r * 0.98 + M.sin(T * 17) * 0.012 * (r > 0 && r < 0.9 ? 1 : 0))))) play(a, n); }
      else { if (x || side === 'p') { n = 0.2 + 0.76 * io(r); if ((n = scrub(b, 'offhand', M.max(0.19, n)))) play(b, n); }
        n = x || side === 'p' ? 0.2 + 0.76 * io(r) : 0.06 + 0.01 * M.sin(T * 2); if ((n = scrub(a, 'takehand', n))) play(a, n);
        if (r > 0.1) { n = pt(b, 16).x - pt(a, 16).x; a.x = cl(a.x + n * M.min(1, dt * 9) * 0.9, 60, 300); if (r < 0.85) a.x += M.sin(T * 31) * 0.12; } }  // the two hands stay in one another, whatever build the bodies have
      cam(1.6 + 0.3 * r, a.x + d * 18, 4);
    }
  };
  moment('cut', function* (S, Q) {
    var k = S.kit, P = S.P, V = S.V, d = sg(V.x - P.x); P.haste = V.haste = 1; if (V.clip !== 'dd_bare') play(V, 'dd_bare'); if (P.clip !== 'dd_doom') play(P, 'dd_doom', 0.2, 1, 1); k.go(P, V.x - d * 38, 0.08); yield 0.08;
    play(P, 'dd_doom', 0.07, 2, 3); yield 0.06; V.white = 50; V.hurt = 0.4; k.silhouette(3); k.hold(0.3); k.shake(6); k.slash(V.x - d * 6, -34, 44, d > 0 ? 0.9 : PI - 0.9, d, 9, 1, 1); k.blood(V.x, -30, 10, d > 0 ? 0 : PI); sfx('hit', 0.45); sfx('final_blow', 0.7, 0.8); buzz([70]); yield 0.05;
    // he does not go down. He holds the blade where it is, in his bare hand, and stands up against it
    play(V, 'takehand', 0.3, 2, 2); k.go(V, V.x + d * 7, 0.3); cam(1.75, V.x - d * 16, 3); yield 0.75; sfx('step', 0.4, 0.8); play(V, 'takehand', 0.8, 2, 5); play(P, 'dd_doom', 0.8, 3, 0); k.go(P, P.x - d * 10, 0.8, k.eIO); k.go(V, V.x + d * 8, 0.8, k.eIO); k.blood(V.x - d * 8, -28, 3, PI / 2); yield 0.85; play(V, 'du_rest', 0.3); yield 0.5;
  }, function (S) { stand(S); });
  moment('raised', function* (S, Q, side, alone) {
    var k = S.kit, q = pair(S, side), a = q[0], b = q[1], d = q[2], t; a.haste = b.haste = 1; if (alone) { play(a, 'stand', 0.3); yield 0.35; play(b, 'stand', 0.3); look(S); yield 0.3; } else { play(a, 'takehand', 0.24, 4, 5); play(b, 'offhand', 0.24, 4, 5); sfx('shove', 1.3, 0.4); yield 0.34; }
    t = cl((a.x + b.x) / 2, 112, 248); cam(1.05, t, 5); play(a, 'skid', 0.36, 0, 1); play(b, 'walk', 0.4); k.go(a, t - d * 52, 0.4); k.go(b, t + d * 52, 0.4); sfx('dash', 1.2, 0.4); yield 0.4;
    play(b, 'du_salute', 1); sfx('draw', 1.3, 0.4); yield 0.3; play(a, 'du_salute', 1); sfx('bell', 1.3, 0.35); yield 0.85;
  }, function (S) { stand(S); });

  // ==== hour 3: each has a blade of the other on his back, and everything stops
  moment('standoff', function* (S, Q) {
    var k = S.kit, P = S.P, V = S.V, m = (P.x + V.x) / 2, t, L = []; S.o.wind = 0; look(S); play(P, 'stand', 0.3); play(V, 'stand', 0.3); cam(1.12, m, 3); sfx('gust', 0.6, 0.5); yield 0.5;
    // each reaches over his shoulder; what comes out is the other's
    [[P, 'r', S.held.p || 'S'], [V, 'p', S.held.r || 'S']].forEach(function (q) { L.push({ x: q[0].x, y: -40, a: 260, kind: q[2], who: q[1], off: true, wind: 0.02 }); }); Q.fly = L; play(P, 'dd_stow', 0.4, 2, 0); play(V, 'dd_stow', 0.4, 2, 0); yield 0.14; sfx('draw', 0.6, 0.8); L[0].off = L[1].off = false; Q.hp = S.held.p; Q.hr = S.held.r; S.held.p = S.held.r = null;
    yield* over(0.44, u => { [P, V].forEach(function (a, i) { var p = pt(a, 16), g = lerp(256, 92, io(u)); L[i].x = p.x; L[i].y = p.y; L[i].a = a.flip ? 180 - g : g; }); });
    play(P, 'dd_catch', 1, 2, 2); play(V, 'dd_catch', 1, 2, 2); cam(1, m, 1.6); sfx('bell', 0.6, 0.5);
    t = now(); yield* over(1.5, () => { [P, V].forEach(function (a, i) { var p = pt(a, 16); L[i].x = p.x; L[i].y = p.y; L[i].a = 90; }); });
    sfx('heartbeat', 0.8, 0.8); play(P, 'dd_stow', 0.4); play(V, 'dd_stow', 0.4); yield* over(0.4, u => { [P, V].forEach(function (a, i) { var p = pt(a, 16), g = lerp(90, 256, io(u)); L[i].x = p.x; L[i].y = p.y; L[i].a = a.flip ? 180 - g : g; }); }); L[0].off = L[1].off = true; S.held.p = Q.hp; S.held.r = Q.hr; yield 0.25;
  }, function (S) { var Q = S.dd; if (Q.hp !== undefined) { S.held.p = Q.hp; S.held.r = Q.hr; Q.hp = Q.hr = undefined; } S.o.wind = 0.15; stand(S); });

  // ==== the four ends
  function near(S, x, xv, z) { var k = S.kit, P = S.P, V = S.V; k.halt(P); k.halt(V); P.x = P.px = x; V.x = V.px = xv; P.y = V.y = 0; P.hidden = V.hidden = S.st.empty = false; look(S); jump(z || 1, (x + xv) / 2); }  // a cut to the two of them
  function gone(S) { S.P.hidden = S.V.hidden = S.st.empty = true; S.kit.halt(S.P); S.kit.halt(S.V); S.P.y = S.V.y = 0; jump(1, 180); }                    // from here on they are drawn by this file, as small as it takes

  // each ending needs you on one side of him (the last one on his right): over him, to be seen, so that nobody changes places in a cut
  function* over1(S) { if (S.crossed) return; var k = S.kit, P = S.P, V = S.V, d = S.o.hour === 3 ? -1 : 1; if ((V.x - P.x) * d > 0) return; k.halt(P); k.halt(V); jump(1.1, (P.x + V.x) / 2); P.flip = d > 0; play(P, 'crouchland', 0.2, 0, 1); yield 0.2; sfx('leap', 0.8); play(P, 'flip', 0.5, 1, 5); k.hop(P, cl(V.x - d * 58, 60, 300), 62, 0.5); P.land = 'land'; yield 0.55; look(S); yield 0.15; }

  // hour 0. Far and tiny: he gets up from his knee, greets you, and strikes the great sword himself, and it answers with the sun
  moment('won', function* (S, Q) { yield* over1(S); yield* [won0, won1, won2, won3][cl(S.o.hour | 0, 0, 3)](S, Q); }, function (S) {
    var o = S.o, n = o.hour; o.turn = 1; o.dawn = 1; o.slab = n === 1 ? 1 : 0; o.hold = false; o.part = null; o.wind = 0.15; S.P.x = 128; S.V.x = 232;
    if (n === 3) { if (S.V.clip !== 'dd_kneel') play(S.V, 'dd_kneel', 0.001, 4, 4); play(S.P, 'stand', 0.3); S.dd.told = true; } else stand(S);
  });
  function* won0(S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, g0 = 9, hit = 0, T;
    o.dawn = 1; near(S, 104, 168, 1.35); V.flip = true; play(V, 'kneel', 0.001, 0, 0); play(P, 'stand', 0.2); o.hold = true; yield 0.6;
    play(V, 'rise', 0.5); play(P, 'du_rest', 0.4); cam(1.6, 146, 2); yield 0.55; play(V, 'du_salute', 0.9, 0, 1); sfx('draw', 1.2, 0.4); yield 0.95;
    // the cut to the edge of the field
    gone(S); o.hold = false; V.flip = false; play(V, 'stand'); play(P, 'stand'); T = now();
    Q.fr = (g, ox, fy) => {
      var t = now(), y = fy - 9, i, r, q, x, e; tiny(g, S, P, 30, y, 0.52, { dir: 1, rim: B4 }); tiny(g, S, V, 74, y, 0.52, { dir: 1, rim: B4, edge: B5 });
      if (!hit) return; t -= hit; for (i = 0; i < 4; i++) { r = (t - i * 0.34) * 118; if (r > 4 && r < 330) hum(g, 90, y - 14, r, BONE[i & 1 ? 3 : 5], cl(r / 330)); }
  // the field answers, blade by blade, from the sword outwards
      for (i = 0; i < 26; i++) { q = (t - 0.35 - i * 0.075); if (q < 0 || q > 1.5) continue; x = 90 + (i & 1 ? 1 : -1) * (24 + i * 3.1); e = 5 + h(i, 1, 62) * 12; if (q < 0.5 || (q * 9 | 0) & 1) { row(g, B5, x, y + 3 - e, 1); fill(g, B5, x, y + 3 - e, 1, e); if (q < 0.16) { row(g, B5, x - 4, y + 3 - e, 9); fill(g, B5, x, y - 4 - e, 1, 9); } } }
    };
    yield 0.45; play(V, 'tell_S', 0.7); sfx('gust', 0.5, 0.5); yield 1; play(V, 'strike', 0.4); yield 0.09;
    // near: his blade in the great one
    T = Q.fr; Q.fr = null; near(S, 90, 150, 1.95); V.flip = P.flip = false; cam(1.95, 158, 20); S.st.cam.foc = 158; k.pose(V, 'strike', 2); play(P, 'stand', 0.01); k.ring(178, -34, 70, 1, 0.4, 23, 5); k.spark(174, -34, 22, PI, 2.4, 240, 23, 22); sfx('clang', 0.4); k.shake(8); o.ring = 1; k.hold(0.2); yield 0.42; gone(S); Q.fr = T;
    hit = now(); sfx('bell', 0.3, 1); sfx('final_blow', 0.5, 0.7); k.shake(5); k.hold(0.16); o.ring = 1; o.hold = true; buzz([90]); yield 0.4; for (T = 0; T < 7; T++) { sfx('tick', 0.7 + T * 0.13, 0.5); yield 0.07; }
    play(V, 'du_rest', 0.6); sfx('levelup', 0.45, 0.5); yield* over(2.7, u => { o.turn = io(u); if (u > 0.4) o.hold = false; }); yield 0.45; V.flip = true; hit = -99;
    Q.fr = null; near(S, 128, 232); cam(1.2, 180, 3); play(P, 'du_salute', 0.7, 0, 1); play(V, 'du_salute', 0.7, 0, 1); yield 0.7;
  }

  // a thick limb with a torn edge: ink round it, a dry light along its upper side
  function limb(g, x0, y0, r0, x1, y1, r1, c, li, dk, s) {
    var n = M.max(2, M.ceil(M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 2)), y, i, x, q, r, a, b, e, bt = R.Grit.beat(), w;
    for (y = M.floor(M.min(y0 - r0, y1 - r1)) - 2; y <= M.max(y0 + r0, y1 + r1) + 2; y++) { if (y < 0 || y > 420) continue; a = 1e9; b = -1e9; for (i = 0; i <= n; i++) { q = i / n; r = r0 + (r1 - r0) * q; e = y - y0 - (y1 - y0) * q; e = (r + 1.6) * (r + 1.6) - e * e; if (e < 0) continue; e = M.sqrt(e); x = x0 + (x1 - x0) * q; a = M.min(a, x - e); b = M.max(b, x + e); }
      if (b < a) continue; e = r0 > 9 ? (h(y, bt, s) - 0.5) * 2.4 : 0; row(g, INK, a - e, y, b - a + e * 2); a = M.round(a + 1.6); b = M.round(b - 1.6); if (b <= a) continue; w = b - a; row(g, c, a, y, w); q = h(y >> 1, bt, s + 1); if (r0 > 9 || r0 < 6) { row(g, li, a + 1, y, w * (0.12 + q * 0.14)); if (q < 0.75) row(g, dk, b - w * (0.2 + q * 0.2), y, w * 0.24); } }
  }
  // hour 1. Near, two hands: the causeway breaks, he has you by the wrist
  var SKY = null;
  function hands(S, g, H, gap, shut, drop, t) {
    var cx = 92, cy = H * 0.47, dx = 0.62, dy = -0.785, nx = 0.785, ny = 0.62, b = R.Grit.beat(), i, y, r, q, x, a, u, L = function (s, p, r0, s1, p1, r1, c, li, dk, sd, o) { limb(g, cx + dx * s + nx * p + (o || 0), cy + dy * s + ny * p + drop, r0, cx + dx * s1 + nx * p1 + (o || 0), cy + dy * s1 + ny * p1 + drop, r1, c, li, dk, sd); };
    // all the sky is the sun; under you nothing
    fill(g, ST.HUES[0][2], 0, 0, 180, H); SKY = SKY || K.sheets(180, 420, function (x, y, v) { var q = K.st(x + v * 31, y); return q > 0.56 ? 1 : q < 0.12 ? 3 : -1; }); g.drawImage(SKY[b % 3].get(0), 0, 0); for (y = 0; y < H; y++) { r = 150 + (h(y >> 1, b, 63) - 0.5) * 5; q = r * r - (y - H * 0.84) * (y - H * 0.84); if (q > 0) { q = M.sqrt(q); row(g, B5, 90 - q, y, q * 2); } }
    for (y = M.round(H * 0.86); y < H; y++) row(g, INK, 0, y, 180); for (i = 0; i < 180; i += 3) { q = 4 + h(i, b, 64) * 16; g.fillStyle = R.Pal.hex[INK]; g.fillRect(i, H * 0.86 - q, 3, q + 1); }
    for (i = 0; i < 12; i++) { q = (t * (0.7 + h(i, 1, 65)) + h(i, 2, 65)) % 1; x = h(i, 3, 65) * 180; g.fillStyle = R.Pal.hex[INK]; g.fillRect(x, H * (0.2 + q * 0.7), 2 + h(i, 4, 65) * 7, 2 + h(i, 5, 65) * 5); }  // stones of the causeway, going down
    // his scarf, his arm, the glove. Yours from below
    for (i = 0; i < 70; i++) { q = i / 70; x = 172 - q * 120; y = 40 + q * 46 + M.sin(t * 7 - i * 0.13) * 13 * q; u = 10 - q * 4 + h(i >> 1, b, 66) * 2; g.fillStyle = R.Pal.hex[INK]; g.fillRect(M.round(x), M.round(y - u / 2 - 1), 2, u + 2); g.fillStyle = R.Pal.hex[RED[i % 9 < 3 ? 3 : 4]]; g.fillRect(M.round(x), M.round(y - u / 2), 2, u); }
    a = gap; u = 1 - shut;
    L(-150, 4, 24, -30, 4, 15, BRN[2], BRN[4], INK, 71); L(-34, 4, 16, -27, 4, 15.5, BRN[4], BRN[5], BRN[2], 72); L(-26, 4, 10.5, 2, 5, 11, BRN[4], BRN[5], BRN[3], 73);
    L(a + 160, -4, 28, a + 32, -4, 17, ST.HUES[0][1], B4, INK, 74); L(a + 36, -4, 17.5, a + 30, -4, 17, B4, B5, BONE[2], 75); L(a + 26, -4, 11.5, a - 2, -5, 12, B5, B5, BONE[3], 76);
    // the fingers: stretched out, or closed across his wrist
    for (i = 0; i < 4; i++) { q = -10 + i * 6.4; L(lerp(4 + i * 6.6, 6, u), lerp(12, q + 6, u), 3.5, lerp(5 + i * 6.6, 24 - M.abs(i - 1.4) * 3, u), lerp(-13, (q + 5) * 1.2, u), 2.8, BRN[4], BRN[5], BRN[2], 80 + i); }
    for (i = 0; i < 4; i++) { q = -11 + i * 7; L(a + lerp(-4 - i * 7.4, -6, u), lerp(-13, q, u), 4, a + lerp(-5 - i * 7.4, -27 + M.abs(i - 1.4) * 3, u), lerp(15, q * 1.25, u), 3.2, B5, B5, BONE[2], 90 + i); }
    L(a + 8, 6, 5, a + lerp(-12, -8, u), lerp(16, 22, u), 3.8, B5, B5, BONE[2], 97); L(-8, -5, 4.6, lerp(12, 6, u), lerp(-16, -20, u), 3.4, BRN[4], BRN[5], BRN[2], 98);
  }
  function* won1(S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, gap = 80, shut = 0, drop = 0, t0, i;
    near(S, 138, 222, 1.2); play(P, 'stand', 0.2); play(V, 'kneel', 0.001, 0, 0); yield 0.45; sfx('stone', 0.4, 1); sfx('land', 0.4); k.shake(6); o.turn = 0.02; yield 0.3;
    for (i = 0; i < 3; i++) { o.slab = 0.3 + i * 0.35; sfx('stone', 0.6 - i * 0.1, 1); k.shake(4 + i * 2); k.puff(P.x - 20 + i * 18, -30 + i * 30, true); yield 0.14; }
    play(P, 'float', 1); P.sink = true; k.lift(P, 74, 0.62, k.eIn); play(V, 'sprint'); k.go(V, 170, 0.42, k.eIn); sfx('dash', 0.8); cam(1.5, 150, 6); yield* over(0.46, u => { o.turn = 0.02 + 0.24 * u; });
    // the cut to the hands
    gone(S); t0 = now(); Q.fr = (g, ox, fy, H) => { hands(S, g, H, gap, shut, drop, now() - t0); };
    sfx('gust', 0.7, 0.8); yield* over(0.36, u => { gap = lerp(74, 7, out(u)); drop = 0; }); yield* over(0.3, u => { gap = lerp(7, 40, io(u)); drop = 16 * u; }); sfx('heartbeat', 0.7, 0.9);
    yield* over(0.14, u => { gap = lerp(40, 0, u * u); shut = u > 0.7 ? 1 : 0; drop = 16; }); shut = 1; gap = 0; sfx('hit', 0.5); sfx('clang', 0.4, 0.5); k.hold(0.1); k.shake(7); buzz([60]);
    yield* over(1.5, u => { drop = 16 + 9 * out(cl(u * 5)) + M.sin(now() * 43) * (1 - u) * 1.6; gap = u > 0.42 ? 5 * out(cl((u - 0.42) * 7)) : 0; if (M.random() < 0.02) sfx('tick', 0.5, 0.4); });
    sfx('shove', 0.6); yield* over(0.24, u => { drop = 25 - 190 * u * u; });
    // and up, past the sun, with a blade nobody holds any more
    play(P, 'float'); play(V, 'du_high'); P.haste = 0.6; sfx('whoosh_s', 0.5); i = now(); var U = 0, sp = { x: 0, y: 0, a: 0, kind: 'S', who: 'p', k: 1.3 };
    Q.fr = (g, ox, fy, H) => {
      var t = now() - i, y, q, r = 82, cy = H * 0.42 + io(cl((U - 0.3) / 0.7)) * H * 1.1, b = R.Grit.beat(), e = out(cl(U * 1.5)), w = io(cl((o.turn - 0.3) / 0.7)); w = lerp(12, 32, cl(5.2 * w * (1 - w))); if (cy < H + r) for (y = M.max(0, M.round(cy - r)); y < M.min(H, cy + 12); y++) { if (y > cy - 14 && h(y >> 1, b, 69) < (y - cy + 14) / 26) continue; q = r * r - (y - cy) * (y - cy); if (q > 0) { q = M.sqrt(q) + h(y >> 1, b, 67) * 2; row(g, B5, 90 - q, y, q - w); row(g, B5, 90 + w, y, q - w); } }
      for (y = 0; y < 16; y++) { q = (t * 2.6 + h(y, 1, 68)) % 1; g.fillStyle = R.Pal.hex[y & 1 ? INK : B4]; g.fillRect(h(y, 2, 68) * 180, H * q * 1.3 - 60, 1, 30 + h(y, 3, 68) * 60); }
      sp.x = 58 + ox; sp.y = lerp(H * 0.9, H * 0.16, e) - fy; sp.a = 90 - t * 520; steel(g, sp, ox, fy, now());
      tiny(g, S, V, 126 - 4 * t, lerp(H * 0.8, H * 0.4, e), 0.86, { dir: -1, at: 22, rot: -14, rim: B4 }); tiny(g, S, P, 46 + 8 * t, lerp(H * 1.05, H * 0.5, e), 0.86, { dir: 1, at: 16, rot: 24 - t * 20, rim: B4 });
    };
    yield* over(2.3, u => { U = u; o.turn = lerp(0.56, 1, u); }); o.turn = 1; P.haste = 1; Q.fr = null; P.sink = false; near(S, 128, 232); P.y = V.y = -130; play(P, 'float'); play(V, 'float'); k.lift(P, 0, 0.3, k.eIn); k.lift(V, 0, 0.38, k.eIn); yield 0.3;
    play(P, 'crouchland', 0.4); sfx('land', 0.8); k.shake(3); k.puff(P.x, -40, true); yield 0.08; play(V, 'crouchland', 0.4); sfx('land', 0.6); k.shake(4); k.puff(V.x, 40, true); cam(1.1, 180, 3); yield 0.75;
  }

  // hour 2. He greets you, and both step backwards off the edge
  function* won2(S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, U = 0, t0, last = -1, SP = 0, sx = 0, sy = 0, CL2 = [0.17, 0.33, 0.48, 0.62, 0.76];
    near(S, 128, 232); play(P, 'stand', 0.2); play(V, 'stand', 0.2); yield 0.4; play(V, 'du_salute', 1.3); sfx('draw', 1, 0.5); yield 0.35; play(P, 'du_salute', 1.1); yield 0.95; sfx('gust', 0.6, 0.7);
    play(P, 'float'); play(V, 'float'); k.go(P, 118, 0.3); k.go(V, 242, 0.3); k.lift(P, -20, 0.3, k.eOut); k.lift(V, -20, 0.3, k.eOut); yield 0.3;
    gone(S); if (R.Art.fx7) R.Art.fx7.clear(); S.st.fx.clear(); o.cuts.length = 0; t0 = now(); play(P, 'tell_S', 0.3, 1, 2); play(V, 'tell_S', 0.3, 1, 2); sfx('whoosh_s', 0.4);
    function place(H, u) {                                          // round one another and round the blade, all the way down
      var a = u * PI * 5, w = M.cos(a), e = 1, i; for (i = 0; i < 5; i++) e = M.min(e, M.abs(u - CL2[i]) * 11); e = cl(e, 0.42, 1); var y = H * (0.40 + 0.1 * M.sin(u * 7)), d = 50 * e;
      return [90 - w * d, y - M.sin(a) * 60 * e, 90 + w * d, y + M.sin(a) * 60 * e, M.sin(a)];
    }
    function speed(g, H, t, n, l) { for (var i = 0; i < n; i++) { var q = (t * (1.7 + h(i, 1, 69)) + h(i, 2, 69)) % 1; g.fillStyle = R.Pal.hex[i % 3 ? INK : B5]; g.fillRect(M.round(h(i, 3, 69) * 180), M.round(H * (1.25 - q * 1.6)), i % 5 ? 1 : 2, l * (0.4 + h(i, 4, 69))); } }
    Q.fr = (g, ox, fy, H) => {
      var t = now() - t0, q = place(H, U), i, A, s = q[4], z = io(cl(U * 7)), an = M.atan2(q[3] - q[1], q[2] - q[0]) / RAD, d = q[2] > q[0] ? 1 : -1, L = [[P, q[0], q[1], 1.16 + s * 0.24, d, d > 0 ? an : an - 180, 15], [V, q[2], q[3], 1.04 - s * 0.24, -d, d > 0 ? an : an - 180, 24]]; speed(g, H, t, 22, 70); L.forEach(function (A, i) { A[1] = lerp(i ? 152 : 28, A[1], z); A[2] = lerp(fy - 20 - A[6], A[2], z); A[3] = lerp(1, A[3], z); }); if (s > 0) L.reverse();
      for (i = 0; i < 2; i++) { A = L[i]; tiny(g, S, A[0], A[1], A[2], A[3], { dir: A[4], at: A[6], rot: A[5], rim: B4 }); }
      i = now() - SP; if (SP && i < 0.24) { hum(g, sx, sy, 8 + i * 260, INK, i * 3); for (A = 0; A < 14; A++) { s = A / 14 * PI * 2 + last; q = 10 + i * (150 + h(A, last, 70) * 160); seg(g, A & 1 ? INK : B5, sx + M.cos(s) * q * 0.6, sy + M.sin(s) * q * 0.6, sx + M.cos(s) * q, sy + M.sin(s) * q, 1); } }
    };
    yield* over(4, u => {
      var i = -1, j; U = u; o.turn = cl(u * 1.02); for (j = 0; j < 5; j++) if (u >= CL2[j]) i = j; for (j = 0; j < 5; j++) if (u > CL2[j] - 0.03 && u < CL2[j] - 0.01) { if (P.clip !== 'strike') play(P, 'strike', 0.4); if (V.clip !== 'strike') play(V, 'strike', 0.4); }
      if (i !== last) { last = i; j = place(S.st.H || 320, u); sx = (j[0] + j[2]) / 2; sy = (j[1] + j[3]) / 2; SP = now(); sfx('clang', 0.8 + i * 0.12); sfx('parry', 0.9 + i * 0.1, 0.6); k.hold(0.09); k.shake(3); buzz([20]); } else if (now() - SP > 0.4 && P.clip === 'strike') { play(P, 'tell_S', 0.3, 1, 2); play(V, 'tell_S', 0.3, 1, 2); }
    });
    o.turn = 1; Q.fr = null; near(S, 128, 232); P.y = V.y = -150; play(P, 'float'); play(V, 'float'); k.lift(P, 0, 0.26, k.eIn); k.lift(V, 0, 0.26, k.eIn); yield 0.26; play(P, 'crouchland', 0.6); play(V, 'crouchland', 0.6); sfx('land', 0.4); sfx('final_blow', 0.5, 0.6); k.shake(7); k.hold(0.08);
    [P, V].forEach(function (a) { k.puff(a.x - 12, -70, true); k.puff(a.x + 12, 70, true); k.ring(a.x, 0, 90, 0.2, 0.5, INK, 5); R.Fort.H.stone(S, a.x - 8, -4, 12, -1); R.Fort.H.stone(S, a.x + 8, -4, 12, 1); k.hit.slabs(a.x, 1, 1.3); }); o.cuts.push(100, 156, 204, 260); sfx('door_burst', 0.4); sfx('thunder', 0.5); k.kick(0, 12); yield 1.1;
  }

  // hour 3. Two shadows longer than the field. Then one crossing. Then nothing
  function* won3(S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, xp = 132, xv = 44, c = 0; if (S.crossed) { S.crossed = false; o.dawn = 1; o.wind = 0; } else {      // crossed: they have done it already (src/duelwatch/duelw_z_last.js)
    o.dawn = 1; o.wind = 0; play(P, 'stand'); play(V, 'stand'); near(S, 232, 128); gone(S); sfx('gust', 0.4, 0.6);
    Q.fr = (g, ox, fy) => {
      var y = fy - 34, L = [[P, xp, -1], [V, xv, 1]], i, q, e;
      for (i = 0; i < 2; i++) { q = L[i]; e = q[1] > 90; tiny(g, S, q[0], q[1], y, 0.6, { dir: q[2], m: [1.35, 0, e ? 1.5 : -1.1, 4.6], col: e ? INK : ST.HUES[0][3], dry: e ? 0.04 : 0.14 }); }
      for (i = 0; i < 2; i++) { q = L[i]; e = q[1] > 90; tiny(g, S, q[0], q[1], y, 0.6, { dir: q[2], rim: BONE[e ? 5 : 4] }); }
      if (c) { q = now() - c; if (q < 0.3) { for (i = 0; i < 3; i++) row(g, i === 1 ? B5 : INK, 90 - 110 * (1 - q * 3), y - 9 + i, 220 * (1 - q * 3)); } }
    };
    yield 0.8; play(V, 'du_low', 1.6, 0, 1); play(P, 'du_low', 1.6, 0, 1); sfx('heartbeat', 0.7, 0.8); yield 0.6; sfx('heartbeat', 0.65, 0.8); yield 0.5; k.halt(P); sfx('heartbeat', 0.6, 0.8); yield 0.4;
    c = now(); play(P, 'du_low', 2, 2, 3); play(V, 'du_low', 2, 2, 3); sfx('whoosh_f', 0.6); sfx('clang', 0.5); yield* over(0.09, u => { xp = lerp(132, 44, u); xv = lerp(44, 132, u); }); k.hold(0.12);
    // cut, near: the two blades go through one another, and time stands
    near(S, 208, 152, 1.9); P.flip = true; V.flip = false; Q.fr = null; k.pose(P, 'du_low', 2); k.pose(V, 'du_low', 2); k.go(P, 199, 0.3, k.eLin); k.go(V, 161, 0.3, k.eLin); k.spark(180, -26, 10, -PI / 2, 5, 170, 23, 21); k.ring(180, -26, 30, 1, 0.3, 23, 3); sfx('clang', 0.7); yield 0.05; k.hold(0.3); yield 0.12; k.silhouette(8); yield 0.14;
    // cut: back to back. Nobody moves
    near(S, 128, 234); P.flip = true; V.flip = false; Q.fr = null; play(P, 'du_low', 2, 3, 3); play(V, 'du_low', 2, 3, 3); cam(1, 180, 9); yield 0.9; }
    k.blood(V.x, -30, 5, PI); sfx('tick', 0.5, 0.6); play(P, 'stand', 0.9); play(V, 'stand', 0.9); yield 0.8; play(P, 'turnaway', 0.001, 0, 0); P.flip = false; V.flip = true; play(P, 'stand', 0.3); play(V, 'stand', 0.3); cam(1.22, 181, 1.4); yield 0.75;
    play(V, 'du_plant', 0.9, 0, 3); yield 0.52; sfx('stone', 0.5, 0.9); k.shake(2.4); k.puff(V.x - 14, -20, false); yield 0.5; play(V, 'dd_kneel'); yield 1.5; sfx('step', 0.4, 0.7); cam(1, 180, 1.3); yield 0.5;
    // behind him the great sword leans, and falls, and for a long time there is no sound
    o.wind = 0.02; yield* over(2, u => { o.turn = 0.7 * u; }); sfx('final_blow', 0.35, 1); sfx('land', 0.3); sfx('bell', 0.25, 0.8); k.shake(9); buzz([120]); o.wind = 0.6; k.puff(60, -80, true); k.puff(280, 80, true); yield* over(1, u => { o.turn = 0.7 + 0.3 * u; }); yield 0.4;
  }

  // ==== you have lost. He watches over you for a day and a night
  var lost = make(function* (S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, d, b, x; o.night = 0; if (P.clip !== 'slam') play(P, 'slam', 0.3); P.x = cl(P.x, 100, 260); d = V.x > P.x ? 1 : -1; P.flip = d < 0; V.flip = d > 0; P.carry = ''; V.carry = 'pS'; S.st.top = 'r'; cam(1.35, P.x + d * 22, 3);
    x = P.x + d * 44; play(V, 'stand', 0.2); b = walk(S, V, x, 95); yield* steps(b, M.max(1, M.round(b / 0.3)), 0.5); k.halt(V); V.x = x; V.flip = d > 0; b = { x: x - d * 14, y: -LEN.S * 0.76, a: -90, kind: 'S', who: 'p', cut: 0.76, wind: 0.2, off: true }; Q.fan = [b];
    play(V, 'du_plant', 0.8, 0, 3); yield 0.42; b.off = false; V.carry = undefined; sfx('clang', 0.6, 0.7); sfx('stone', 0.6, 0.8); k.shake(2.6); k.puff(b.x, -14, false); yield 0.4; play(V, 'du_seat'); jump(1.35, P.x + d * 22); cam(1.35, P.x + d * 22, 2); yield 0.75;
    // nothing moves but the light
    sfx('gust', 0.5, 0.6); o.wind = 0.05; o.shade = false; yield* over(3.2, u => { o.day = u; }); o.day = null; sfx('bell', 1.2, 0.3);
    play(V, 'stand', 0.45); yield 0.4; k.go(V, P.x + d * GAP.p, 0.3, k.eIO); play(V, 'offhand', 0.5, 0, 1); play(P, 'takehand', 0.5, 0, 1); cam(1.7, P.x + d * 18, 2.4); sfx('step', 0.5, 0.6); yield 1;
    if (!S.dd.stay) { play(V, 'offhand', 0.7, 1, 5); play(P, 'takehand', 0.7, 1, 5); sfx('shove', 1.2, 0.4); yield 0.8; }
  }, function (S) { var o = S.o; o.day = null; o.shade = undefined; o.wind = 0.15; S.dd.fan = []; S.P.carry = S.V.carry = undefined; if (S.dd.stay) { look(S); play(S.V, 'offhand', 0.001, 1, 1); play(S.P, 'takehand', 0.001, 1, 1); } else stand(S); });
  MO.lost = function* (S) { hang(S).stay = false; yield* lost(S); };

  // ==== he was here before you
  var enter = make(function* (S, Q) {
    var k = S.kit, P = S.P, V = S.V, t0, U = 0, far = 1; near(S, 128, 232); gone(S); play(P, 'walk'); play(V, 'du_rest'); P.haste = 0.9; sfx('gust', 0.5, 0.8); t0 = now();
    Q.fr = (g, ox, fy, H) => {
      if (!far) return; var i, q, x, z, p = now() - t0; tiny(g, S, V, 90, fy - 8, 0.52, { dir: -1, rim: B4, edge: B5 }); tiny(g, S, P, -14 + U * 60, fy - 3 - U * 4, 0.6 - 0.06 * U, { dir: 1, rim: B5, edge: B5 });
      for (i = 0; i < 5; i++) { z = 5 + h(i, 2, 72) * 5; x = (i * 74 + 40 - p * (14 + z * 3) + 740) % 370 - 40; q = (h(i, 3, 72) - 0.5) * 26; seg(g, INK, x, fy + 90, x + q, fy - 52 - z * 5, z); seg(g, INK, x + q * 0.8 - 17, fy - 26 - z * 5, x + q * 0.8 + 17, fy - 30 - z * 5, z * 0.7); seg(g, BONE[3], x - z / 2, fy + 90, x + q - z / 2, fy - 52 - z * 5, 0.5); }
    };
    var i = 0; yield* over(2.5, u => { var s = (u * 7 | 0); U = u; if (s !== i) { i = s; sfx('step', 0.7 + (s & 1) * 0.06, 0.45); } });
    far = 0; play(P, 'stand'); P.haste = 1; near(S, 122, 238); jump(1.7, 226); yield 0.5; play(V, 'du_salute', 1.5); yield 0.45; sfx('draw', 0.8, 0.6); yield 0.75; jump(1.7, 134); play(P, 'du_salute', 1.1); yield 0.35; sfx('draw', 1.2, 0.5); yield 0.7;
    jump(1, 180); cam(1.15, 180, 2); k.go(P, 128, 0.7); k.go(V, 232, 0.7); play(P, 'du_walk'); play(V, 'du_walk'); sfx('bell', 0.5, 0.6); S.o.ring = 0.5; yield 0.7;
  }, function (S) { S.P.haste = 1; stand(S); });

  // ==== he kneels, because he chooses to
  function close(S) { var q = [S.P, S.V, sg(S.V.x - S.P.x)]; look(S); S.st.top = 'p'; return q; }
  function set1(S) { var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1; V.flip = d > 0; P.flip = d < 0; V.x = cl(V.x, 100, 260); P.x = V.x - d * 46; S.st.cam.hold = V.x - d * 20; if (V.clip !== 'dd_kneel') play(V, 'dd_kneel', 0.001, 4, 4); if (P.clip !== 'stand') play(P, 'stand', 0.25); }
  var kneel = make(function* (S, Q) {
    var k = S.kit, P = S.P, V = S.V, d, t; close(S);
    if (!(S.dd.told && S.o.turn > 0.9)) {
      near(S, cl(P.x, 60, 156), cl(V.x, 204, 300)); d = 1; play(V, 'kneel', 0.2); play(P, 'stand', 0.3); cam(1.2, V.x - 30, 2); yield 0.6; play(V, 'rise', 0.7); sfx('step', 0.5, 0.6); yield 0.75; play(V, 'du_high', 0.9); sfx('draw', 0.7, 0.6); cam(1.5, V.x - 14, 2); yield 1.25;
      play(V, 'du_plant', 0.7, 1, 3); yield 0.36; sfx('stone', 0.5, 1); sfx('clang', 0.5, 0.6); k.shake(4); S.o.ring = 0.6; k.puff(V.x - 14, -24, true); yield 0.45; sfx('gust', 0.5, 0.5);
    }
    if (V.clip !== 'dd_kneel') { play(V, 'dd_kneel'); yield 1.7; } else yield 0.2; d = sg(V.x - P.x); V.flip = d > 0; t = walk(S, P, V.x - d * 46, 62); cam(1.5, V.x - d * 20, 1.8); yield* steps(t, M.max(1, M.round(t / 0.34)), 0.72); play(P, 'stand', 0.3); yield 0.4;
  }, function (S) { S.dd.told = false; set1(S); S.P.free = S.V.free = true; cam(1.5, S.V.x - sg(S.V.x - S.P.x) * 20, 3); }, true);
  function wait(S, dt) { var V = S.V; if (M.random() < dt * 1.6) S.kit.puff(V.x + (M.random() - 0.5) * 90, 6, false); }
  // the kneeling man without what stood before him: it is in your hand
  function deed(fn) { return make(function* (S, Q) { set1(S); var d = sg(S.V.x - S.P.x); ST.set('', 0); yield* fn(S, Q, S.kit, S.P, S.V, d); }, function (S) { S.P.hidden = S.V.hidden = false; }, true); }

  // red. His own blade, out of the ground before him, over his head. He does not lift a hand; it breaks on him, and he stays as he is
  var brk = deed(function* (S, Q, k, P, V, d) {
    var bx = V.x - d * 20, own = { x: P.x - d * 26, y: -LEN.S * 0.76, a: -86, kind: 'S', who: 'p', cut: 0.76 }, sh = [], i, t0 = 0, L = [];
    Q.bk = (g, ox, fy) => { steel(g, own, ox, fy, now()); L.forEach(function (b) { steel(g, b, ox, fy, now()); }); };
    for (i = 0; i < 5; i++) L.push({ x: V.x + d * (24 + i * 17), y: -LEN[KINDS[i % 3]] * 0.7, a: -90 + (i * 37 % 17 - 8), kind: KINDS[i % 3], who: i & 1 ? 'p' : 'r', cut: 0.7 }); sfx('stone', 0.8, 0.6); P.carry = ''; play(P, 'dd_pull', 0.6); k.go(P, bx - d * 15, 0.3); yield 0.3; V.carry = ''; P.carry = 'rS'; sfx('draw', 0.5, 1); k.shake(2); k.spark(bx, -1, 10, -PI / 2, 1, 150, 23, 18); cam(1.45, V.x - d * 16, 2.4); yield 0.35;
    play(P, 'dd_doom', 0.8, 0, 1); sfx('gust', 0.4, 0.7); yield 1.25; sfx('heartbeat', 0.6, 0.9); yield 0.65; play(P, 'dd_doom', 0.08, 2, 3); yield 0.07;
    P.carry = ''; t0 = now(); for (i = 0; i < 9; i++) sh.push([V.x - d * 4, -34, -d * (30 + h(i, 1, 73) * 130) * (i % 4 ? 1 : -0.7), -90 - h(i, 2, 73) * 170, 3 + h(i, 3, 73) * 8, h(i, 4, 73) * 900]);
    Q.fr = (g, ox, fy) => { var t = now() - t0, e = 1; sh.forEach(function (s) { var tt = M.min(t, (-s[3] + M.sqrt(s[3] * s[3] + 2 * 420 * 33)) / 420), x = s[0] + s[2] * tt - ox, y = fy + s[1] + s[3] * tt + 210 * tt * tt, a = tt < t ? 0 : s[5] * tt * RAD, c = M.cos(a) * s[4] * e, z = M.sin(a) * s[4]; seg(g, INK, x - c, y - z, x + c, y + z, 3.4); seg(g, B5, x - c, y - z, x + c, y + z, 1.8); }); };
    V.hurt = 0.3; k.silhouette(4); k.hold(0.34); k.shake(10); sfx('glass', 0.6); sfx('final_blow', 0.6); sfx('hit', 0.4); buzz([110]); ST.pour('break', V.x, -26, 2.6); k.blood(V.x, -30, 6, PI); yield 0.9;
    cam(1, V.x, 1.4); for (i = 0; i < 5; i++) { sfx('clang', 0.9 - i * 0.12, 0.6); var b = L[i], a0 = b.a, y0 = b.y; yield* over(0.2, u => { b.cut = lerp(0.7, 1, u); b.a = lerp(a0, d > 0 ? 0 : -180, u * u); b.y = lerp(y0, -2, u * u); }); k.shake(1.6); k.puff(b.x, d * 20, false); }
    yield 0.4; play(P, 'stand', 0.5); yield 0.5; P.flip = d > 0; i = walk(S, P, V.x - d * 74, 40); yield* steps(i, 3, 0.6); play(P, 'du_turn', 0.5); yield 1;
  });

  // gold. You plant yours beside his and go down as he did; brow to brow; and one gets up on the other
  var letup = deed(function* (S, Q, k, P, V, d) {
    var bx = V.x - d * 20, b = { x: bx - d * 7, y: -LEN.S * 0.78, a: -90 - d * 5, kind: 'S', who: 'p', cut: 0.78, off: true }, c = { x: bx + d * 1, y: -LEN.S * 0.78, a: -90 + d * 5, kind: 'S', who: 'r', cut: 0.78, off: true }; Q.bk = (g, ox, fy) => { steel(g, b, ox, fy, now()); steel(g, c, ox, fy, now()); };
    yield 0.2; play(P, 'du_plant', 0.9, 0, 3); k.go(P, V.x - d * 40, 0.5); yield 0.52; b.off = c.off = false; P.carry = V.carry = ''; sfx('clang', 0.9, 0.7); sfx('stone', 0.6, 0.8); k.shake(2.4); k.spark(b.x, -20, 6, -PI / 2, 2, 90, 23, 21); yield 0.6;
    play(P, 'dd_kneel', 1.8, 0, 3); cam(1.75, bx, 1.6); yield 1.5; sfx('step', 0.4, 0.6); V.x = bx + d * 20; k.go(P, bx - d * 17, 0.5, k.eIO); play(P, 'dd_brow'); play(V, 'dd_brow'); yield 1; sfx('bell', 0.8, 0.8); ST.pour('letup', bx, -28, 3.2); cam(1.35, bx, 1); yield 1.9;
    // together
    k.go(P, bx - d * 18, 0.5); k.go(V, bx + d * 18, 0.5); play(P, 'takehand', 1.3, 1, 5); play(V, 'offhand', 1.3, 1, 5); sfx('shove', 1.1, 0.4); yield 1.35; sfx('levelup', 0.6, 0.5); cam(1.1, bx, 1.2); yield 1.4;
  });

  // violet. The same hand. He sees what you hold behind your back, and opens his other arm
  var betray = deed(function* (S, Q, k, P, V, d) {
    var m, c = { x: V.x - d * 13, y: -LEN.S * 0.7, a: -90, kind: 'S', who: 'r', cut: 0.7 }; Q.bk = (g, ox, fy) => { steel(g, c, ox, fy, now()); }; V.carry = ''; k.go(P, V.x - d * GAP.r, 0.4); play(P, 'offhand', 0.5, 0, 1); yield 0.6; play(V, 'takehand', 0.5, 0, 1); cam(1.65, V.x - d * 18, 2); yield 0.7; sfx('shove', 1.1, 0.4); play(P, 'offhand', 0.9, 1, 5); play(V, 'takehand', 0.9, 1, 5); ST.pour('letup', V.x - d * 18, -24, 9); yield 1;
    c.x = V.x + d * 22; m = (P.x + V.x) / 2; play(P, 'dd_hidden', 0.7, 0, 1); play(V, 'dd_bared', 0.4, 0, 0); k.go(P, m - d * 17, 0.3); k.go(V, m + d * 17, 0.3); cam(1.9, m, 2.2); yield 1; sfx('heartbeat', 0.6, 0.9); play(V, 'dd_bared', 0.7, 1, 2); yield 1.5; sfx('heartbeat', 0.5, 0.9); yield 0.5;
    play(P, 'dd_hidden', 0.06, 2, 3); yield 0.05; play(V, 'dd_struck', 2.6); V.hurt = 0.3; k.silhouette(5); k.hold(0.4); k.shake(8); sfx('hit', 0.4); sfx('sheathe', 0.5, 0.9); buzz([100]); ST.set('', 0); ST.pour('betray', V.x - d * 4, -24, 2.8); k.blood(V.x + d * 6, -24, 5, d > 0 ? 0 : PI); cam(1.6, m, 1); yield 2.9; cam(1.15, m, 1); sfx('gust', 0.4, 0.7); yield 1.4;
  });
  R.Fort.on('duel', { enter: enter, kneel: kneel, wait: wait, break: brk, letup: letup, betray: betray, lost: function* (S) { hang(S).stay = true; yield* lost(S); } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
