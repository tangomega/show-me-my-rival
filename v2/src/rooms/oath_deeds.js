// SHOW ME MY RIVAL 2.0 - the end of the Oath Hall: the judge has read your word, and its hand lies on him. Coroutines on the stage S (_fort.js, F.on). Kit of the place: R.OathKit; brush and hands: R.OathYours (oath_yours.js).
//   kneel    the last verdict: it points at him, he holds his arm up against it, and it comes down. He lies under the palm, only mask, arm and scarf out of it, and counts on his fingers
//   break    red.    you climb on the stone and put your weight on it: finger after finger closes
//   letup    gold.   one finger to the judge: one. You chalk that one on your own arm, and the hand lets go
//   betray   violet. little finger in little finger, that is an oath too. Behind your back two others are crossed
// Q = S.oy: what is drawn besides the bodies for as long as this fight is on the stage. Q.eye: a picture seen from near instead of everything else (stone, arm, hook, crossed)
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood, CL = PR.cloth, SL = PR.steel, ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, Y = R.OathYours = R.OathYours || {}, IN = { l: 0, in: 2, s: 205 }, V7 = R.Rig7.POSE.rival, P7 = R.Rig7.POSE.player;      // Y is filled by oath_yours.js, which is loaded after this file
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  // feet on the floor: f and g one number. A loop may leave out its last picture: it is the one before, breathing
  function clip(n, dur, o, his, yours) {
    function f(p) { p.forEach(function (q) { if (q.f > -99) q.f = [q.f, 0]; if (q.g > -99) q.g = [q.g, 0]; }); if (o.loop && p.length > 1 && p.length < dur.length) { var q = p[p.length - 1], r = mix(q, { n: [q.n[0], q.n[1] - 0.35], a: [q.a[0], q.a[1] - 0.3], r: (q.r || 0) - 3 }); if (q.o) r.o = [q.o[0], q.o[1] - 0.2]; p.push(r); } return p; }
    o.quiet = true; R.Rig7.clip(n, dur, o); V7[n] = his ? f(his) : V7.stand.slice(0, 1); P7[n] = yours ? f(yours) : P7.stand.slice(0, 1);
  }
  Y.clip = clip; Y.mix = mix; Y.tw = tw; Y.IN = IN;
  var TAN = [INK, WO[2], WO[4], WO[5], BO[4]], BROWN = [INK, WO[1], WO[2], WO[3], WO[4]], LINEN = [INK, BO[1], BO[2], BO[3], BO[4]], PLATE = [INK, SL[0], SL[2], SL[3], BO[5]];
  function kit() { return Y.kit(); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 5; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ poses
  // his: the arm up against what comes; flat; flat with the hand up; on one elbow; and up again
  function pin(b, q) { return mix({ h: [-2, 2.8], n: [9.6, 3.6 + b * 0.5], b: 0.4, f: [-15, 0.6], g: [-14, 1.4], a: [17, 3.4], s: 6 + b * 6, l: 0, o: [4, 2], r: -56 + b * 6 }, q || {}); }
  clip('y_hup', [180, 200, 160, 160], { loop:true,loopFrom:2,fast:0.07 }, [{ h:[-1,15],n:[0,26],b:0.6,f:6,g:-7,a:[8,26],l:12,s:40,o:[-4,14],r:24 }, { h:[-3,12.6],n:[-1,22.6],b:-0.6,f:8,g:-10,a:[7,28],l:15,s:74,fg:1,o:[-4,11],r:30 }, { h:[-3,12],n:[-0.6,21.8],b:-0.9,f:8,g:-10,a:[7,27],l:15,s:77,fg:1,o:[-4,10.6],r:26 }]);
  [0, 1, 2, 3].forEach(function (n) { clip('y_hc' + n, [170, 800, 800], { loop:true,loopFrom:1,fast:0.08 }, [pin(0, { s:30,u:[n,0,0] }), pin(1.6, { h:[-2,4],n:[6.6,12],b:-1,a:[18,5],s:34 + n * 3,r:-4,u:[n,0,0] }), pin(1.2, { h:[-2,4],n:[6.9,11.2],b:-1,a:[18,4.6],s:31 + n * 3,r:-10,u:[n,0,0] })]); });
  clip('y_helbow', [260, 900, 900], { loop:true,loopFrom:1,fast:0.12 }, [pin(1), pin(1, { h:[-2,4],n:[6.4,13],b:-1.2,a:[18,4],r:4 }), pin(1, { h:[-2,4],n:[6.8,12],b:-1.2,a:[18,3.8],r:-4 })]);
  clip('y_hrise', [340, 300, 260, 300], { fast:0.12 }, [{ h:[-6,6],n:[5,13],b:-1.4,f:-15,g:-13,a:[13,14],l:0,s:-70,o:[2,4],r:-10 }, { h:[-5,8],n:[3,18],b:-1.4,f:2,g:-16,a:[11,18],l:0,s:-80,o:[-3,9],r:-24 }, { h:[-3,12],n:[3,22],b:-1.2,f:4,g:-9,a:[10,19],l:0,s:-84,o:[-4,12],r:-20 }, { h:[0,16.4],n:[0,27.6],b:0.4,f:3,g:-3,a:[9,16],s:60,l:0,o:[-4,14],r:2 }]);
  // yours: one finger to the judge; both hands on the stone; a hand on the heart; the arm bared; one hand forward and one behind
  clip('y_one', [220, 800, 800], { loop:true,loopFrom:1,fast:0.12 }, null, [mix(P7.stand[0], mix(IN, { a:[-3,9.4],o:[6,15],of:1,r:8 })), { h:[-0.4,11.3],n:[-1,20.4],b:0.8,f:3,g:-3,a:[-3.6,9.4],l:0,in:2,s:205,o:[6.6,29],oe:1,of:1,r:24 }]);
  clip('y_push', [240, 260, 260], { loop:true,loopFrom:1,fast:0.1 }, null, [mix(IN, { h:[-3,7],n:[2,14.6],b:-1,f:2,g:-9,k:[1,1],a:[7,5],of:1,o:[9,5],r:-20 }), mix(IN, { h:[-2,9.6],n:[5,12.8],b:-1.6,f:-1,g:-8,a:[8,1],of:1,o:[10,1],r:-34 })]);
  clip('y_heart', [260, 900, 900], { loop:true,loopFrom:1,fast:0.14 }, null, [mix(IN, { h:[-3,7],n:[1.6,15.4],b:-0.8,f:5,g:-9,k:[1,1],a:[-7,8],o:[6,12],of:1,r:-14 }), mix(IN, { h:[-3,6],n:[1.8,14.2],b:-1,f:5,g:-9,k:[1,1],a:[-8,7],o:[4,12],of:1,r:-22 })]);
  clip('y_hook', [240, 900, 900], { loop:true,loopFrom:1,fast:0.12 }, null, [mix(IN, { h:[-3,6],n:[2,14.2],b:-1,f:5,g:-9,k:[1,1],a:[-8,7],o:[7,10],of:1,r:-20 }), mix(IN, { h:[-2,6],n:[3.6,13.6],b:-1.2,f:5,g:-9,k:[1,1],a:[-9,8],o:[13,8],of:1,r:-24 })]);
  clip('y_drop', [240, 260, 900, 900], { loop:true,loopFrom:2,fast:0.1 }, null, [mix(IN, { h:[-0.6,11.2],n:[0,20],f:4,g:-4,a:[-6,10],o:[10,20],oe:1,of:1,r:4 }), mix(IN, { h:[-0.6,11.3],n:[-0.6,20.4],b:0.4,f:4,g:-4,a:[-6,10],o:[8,27],oe:1,of:1,fg:1,r:8 }), mix(IN, { h:[-0.6,11.2],n:[0.4,19.8],b:-0.3,f:4,g:-4,a:[-6,10],o:[12,11],of:1,fg:1,r:-14 })]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.oy; if (!Q || Q.o !== S.o) Q = S.oy = { o: S.o, eye: null, scarf: 0, one: 0, t: 0, held: false };
    function mine() { return R.Scenes.nfight.stage === S && S.oy === Q; }
    st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; st.each = function (dt) { if (!mine()) return; Q.t += dt; if (Q.held) { S.V.y = 0; S.kit.halt(S.V); S.V.x = Q.held; } }; return Q;
  }
  function front(S, Q, g, ox, fy) {
    var p, t = S.st.clock, B = Y.brush(), a; if (Q.eye) { picture(S, Q.eye, g); return; }
    if (Q.one > 0) { p = Y.pt(S.P, 16); Y.seg(g, INK, p.x - ox, fy + p.y - 2, p.x - ox + 1, fy + p.y - 8 * Q.one - 2, 3); Y.seg(g, WO[5], p.x - ox, fy + p.y - 2, p.x - ox + 1, fy + p.y - 8 * Q.one - 1, 1); }      // one
    if (Q.arm) { p = Y.pt(S.P, 16); a = Y.pt(S.P, 2); Y.seg(g, ST.HUES[2][6], p.x - ox - 4, fy + p.y + 1, p.x - ox - 1, fy + p.y + 4, 2); }
    if (Q.scarf && B) { B.wet(R.Engine.H); R.Draught.rag({ x: Q.scarf - ox, y: fy - 5, a: PI - 0.1, bend: -0.25, len: 34, w0: 7, w1: 9, t: t * 0.7, amp: 3, col: function (U, V) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 4 ? -1 : U > 0.7 ? CL[2] : CL[4]; } }); B.lay(g); }
  }

  // ================================================================ seen from near, all in torn ink. HH the height of the screen
  function tones(E) { return ST.HUES[E.hue || 0]; }
  function rock(m) { return [m[0], m[2], m[4], m[5], m[6]]; }
  // a stone finger as thick as a tree: joints, chisel marks, one crack
  function pillar(B, x0, y0, x1, y1, x2, y2, r, m, sd) {
    var i, u, a = M.atan2(y2 - y1, x2 - x1), x, y; B.limb([x0, y0, r * 1.08, x1, y1, r * 1.04, x1, y1, r * 1.04, x2, y2, r * 0.9], m, { seed: sd, k: 3, dry: 0.35, lit: -0.04 });
    for (i = 0; i < 9; i++) { u = h(i, sd, 101); x = x1 + (x2 - x1) * u; y = y1 + (y2 - y1) * u; B.dash(x + (h(i, sd, 102) - 0.3) * r, y, x + (h(i, sd, 102) - 0.3) * r + 5, y + 7, 1, m[i & 1 ? 1 : 0], 0.2, i + sd); }
    for (i = 0; i < 2; i++) { u = i ? 0.55 : 0.02; x = x1 + (x2 - x1) * u; y = y1 + (y2 - y1) * u; B.dash(x + M.sin(a) * r * 0.9, y - M.cos(a) * r * 0.9, x - M.sin(a) * r * 0.9, y + M.cos(a) * r * 0.9, 2, m[0], 0.05, i + sd); } x = x1; y = y1 + 6; for (i = 0; i < 6; i++) { u = x + (h(i, sd, 103) - 0.5) * 9; B.dash(x, y, u, y + 9, 1.4, m[0], 0.1, i); x = u; y += 9; if (y > y2) break; }
  }
  function dark(g, HH, m, t, sd) { var i, x, y; Y.fill(g, m[0], 0, 0, 180, HH); for (i = 0; i < 46; i++) { x = h(i, 1, sd) * 190 - 10; y = h(i, 2, sd) * HH; Y.fill(g, m[i % 4 ? 1 : 2], x, y, 1 + (i & 1), 6 + 26 * h(i, 3, sd)); } }
  function mask(B, X, Yy, s, look) {
    var x, y, a, b, e, w, v, A = 14.6 * s, C = 19.5 * s, i, K = R.Grit.kit; for (y = M.floor(-C - 2); y <= C + 2; y++) for (x = M.floor(-A - 3); x <= A + 3; x++) {
      b = y / C; a = x / (A * (b > 0 ? 1 - 0.36 * b * b : 1 - 0.1 * b * b)); e = (M.sqrt(a * a + b * b) - 1) * A + (K.fl(x + 60, y + 60) - 0.5) * 1.5; if (e > 2) continue; v = B.along(x * 2 + y + 90, y * 2 - x + 70); if (e > -0.4) { B.dot(X + x, Yy + y, INK); continue; }
      w = -a * 0.5 - b * 0.5 + (v - 0.5) * 0.8; B.dot(X + x, Yy + y, w > -0.1 ? BO[5] : w > -0.46 ? BO[4] : w > -0.72 ? BO[3] : BO[2]);
    }
    for (i = -1; i < 2; i += 2) { a = X + i * 6 * s + look[0] * 3 * s; b = Yy - 2 * s + look[1] * 3 * s; B.dash(a - 4 * s, b - 0.8 * s * i, a + 4 * s, b + 0.6 * s * i, 3.6 * s, INK, 0, i + 5); B.dash(a, b, a, b + 3 * s, 2.4 * s, INK, 0, i + 6); }
  }
  function sleeve(B, x0, y0, x1, y1, r0, r1) { B.limb([x0, y0, r0, x1, y1, r1], BROWN, { seed: 50, dry: 0.95, lit: -0.1 }); for (var i = 0; i < 4; i++) { var u = 0.12 + i * 0.22; B.dash(x0 + (x1 - x0) * u - 8, y0 + (y1 - y0) * u - r0 * 0.7, x0 + (x1 - x0) * u + 4, y0 + (y1 - y0) * u + r0 * 0.7, 1, WO[0], 0.2, i); } }
  function near(B, X, y, e) { return { limb: function (c, m, o) { B.limb(c.map(function (v, i) { return i % 3 === 0 ? X + (v - X) * e : i % 3 === 1 ? y + (v - y) * e : v * e; }), m, o); }, dash: function (a, b, c, d, w, k, q, s) { B.dash(X + (a - X) * e, y + (b - y) * e, X + (c - X) * e, y + (d - y) * e, w * e, k, q, s); } }; }      // the same brush, held closer
  var PIC = {
    // E.c [4] how far each stone finger is down, E.f how many of his are still up, E.look
    stone: function (S, E, g, HH, t, m, B) {
      var i, x, y, u, r = rock(m), sh = (E.jolt || 0) * M.sin(t * 90) * 2, br = M.sin(t * 2.4) * 1.2, X = 92 + sh, Yy = HH * 0.6 + br; dark(g, HH, m, t, 111); B.wet(HH);
      B.limb([X + 8, Yy + 32, 24, 200, Yy + 58, 34], [INK, INK, INK, BO[0], BO[2]], { seed: 9, dry: 0.7 }); R.Draught.rag({ x: X - 4, y: Yy + 30, a: PI - 0.5, bend: -0.7, len: 74, w0: 15, w1: 12, t: t * 0.6, amp: 4, col: function (U, V) { return V > 0.9 ? -1 : U > 0.72 ? CL[2] : U < 0.2 ? CL[5] : CL[4]; } });
      mask(B, X, Yy, 1.6, E.look || [0, 0]);
      Y.hand({ x: 42 + sh, y: HH * 0.96 + br, a: -PI / 2 - 0.08, s: 1.5, d: -1, m: PLATE, seed: 130, box: 1, th: [-0.8, 0.8, -0.5], f: [0, 1, 2, 3].map(function (n) { var k = M.max(0, M.min(1, E.f - n)); return [(n - 1.5) * 0.14, 0.42 + 0.6 * k, 1.5 * (1 - k)]; }) });
      [0, 3, 1, 2].forEach(function (n) { u = E.c[n]; if (u <= 0) return; x = [18, 68, 116, 166][n]; y = HH * (0.1 + 0.86 * u); pillar(B, x + 14, -46, x + 7 * (1 - u), M.min(HH * 0.2, y - 20), x - 2 * u, y, 23.4, r, 140 + n * 7); });
      B.lay(g);
    },
    // your own arm, and the chalk in your other hand. E.u the stroke, E.gold what runs out of it
    arm: function (S, E, g, HH, t, m, B) {
      var i, br = M.sin(t * 2.6) * 1.4, X0 = 6, Y0 = HH * 0.78 + br, X1 = 150, Y1 = HH * 0.4 + br, a = M.atan2(Y1 - Y0, X1 - X0), u = E.u, sx = 74 + 26 * u, sy = HH * 0.505 + 34 * u + br, c, hx, hy; dark(g, HH, m, t, 151);
      for (i = 0; i < 5; i++) Y.fill(g, m[i < 3 ? 3 : 2], 130 + i * 9, 0, 7, HH * (0.3 - i * 0.03) + 4 * h(i, R.Grit.beat() % 3, 3)); B.wet(HH);
      Y.hand({ x: X1 - 8, y: Y1 + 2, a: a + 0.1, s: 1.5, d: -1, m: TAN, seed: 170, th: [-0.9, 0.95, 0.4], f: [[-0.1, 0.62, 0.9], [0, 0.6, 1], [0.08, 0.58, 1], [0.16, 0.56, 1]] });
      B.limb([X0 + 40, Y0 - 24, 20, X1 - 14, Y1 + 3, 11.5], TAN, { seed: 160, dry: 0.75, lit: 0.05 }); B.limb([X1 - 30, Y1 + 11, 13, X1 - 15, Y1 + 4, 12.4], LINEN, { seed: 60, dry: 0.7 }); sleeve(B, -14, Y0 + 14, 46, Y0 - 24, 34, 25); for (i = 0; i < 3; i++) B.dash(44 + i * 3, Y0 - 50 + i, 56 + i * 3, Y0 - 2 + i, 2, i & 1 ? WO[3] : INK, 0.1, i);
      if (u > 0) { for (i = 0; i < 4; i++) B.dash(74 + i * 1.6, HH * 0.505 + br + i * 0.4, 74 + 26 * u + i * 1.6, HH * 0.505 + 34 * u + br, 2.4, i % 2 ? BO[4] : E.hue ? ST.HUES[2][6] : BO[5], 0.12, 7 + i); if (E.gold > 0) for (i = 0; i < 7; i++) { c = 78 + i * 3.6; B.dash(c, HH * 0.53 + i * 4 + br, c + 1, HH * 0.53 + i * 4 + br + E.gold * (18 + 60 * h(i, 4, 160)), 2 + (i & 1), ST.HUES[2][4 + (i % 3)], 0.06, i); } }
      hx = sx + 24 + (E.away || 0) * 60; hy = sy - 34 - (E.away || 0) * 70; sleeve(B, hx + 34, hy - 46, 214, hy - 128, 15, 30); B.limb([sx + 1 + (E.away || 0) * 60, sy - (E.away || 0) * 70, 3.2, hx - 8, hy + 18, 3.4], [INK, BO[3], BO[4], BO[5], BO[5]], { seed: 5, dry: 0.3 });
      Y.hand({ x: hx + 26, y: hy - 32, a: PI / 2 + 0.72, s: 1.35, d: 1, m: TAN, seed: 180, th: [-0.45, 1.05, 0.5], f: [[-0.12, 0.98, 0.16], [0.02, 0.62, 0.9], [0.1, 0.56, 1], [0.18, 0.5, 1.1]] }); B.lay(g); for (i = 0; i < 10; i++) if (u > 0 && u < 1) Y.fill(g, BO[5], sx + (h(i, M.floor(t * 12), 5) - 0.5) * 16, sy + h(i, M.floor(t * 12), 6) * 22, 1, 1);
    },
    // little finger in little finger. E.near 0 1 they come, E.hook 0 1 they close, E.pull a tug
    hook: function (S, E, g, HH, t, m, B) {
      var br = M.sin(t * 2.2) * 1.3, X = 90 + (E.pull || 0) * 3 * M.sin(t * 14), Yy = HH * 0.5 + br, d = (1 - E.near) * 90, u = E.hook, i, lx = X - 34 - d, rx = X + 36 + d; dark(g, HH, m, t, 191); B.wet(HH); m = B; B = near(m, 90, Yy, 1.42);
      sleeve(B, lx - 38, Yy - 2, -30, Yy + 60, 21, 36); B.limb([lx - 28, Yy - 8, 14, lx - 42, Yy + 1, 16], LINEN, { seed: 62, dry: 0.7 });
      B.limb([rx + 26, Yy - 6, 21, 212, Yy + 34, 30], PLATE, { seed: 200, dry: 0.8 }); for (i = 0; i < 3; i++) B.dash(rx + 34 + i * 15, Yy - 26 + i * 6, rx + 30 + i * 15, Yy + 18 + i * 6, 2, INK, 0.05, i);
      hookOne(B, rx, Yy, -1, u, PLATE, 210, 1); hookOne(B, lx, Yy, 1, u, TAN, 220, 0); if (u > 0.4) { B.limb([rx - 24 + 2, Yy + 25, 6.8, rx - 36, Yy + 20, 6.4, rx - 36, Yy + 20, 6.4, rx - 41, Yy + 10, 5.6], PLATE, { seed: 216, dry: 0.6 }); B.dash(rx - 38, Yy + 26, rx - 33, Yy + 14, 2, INK, 0, 3); } m.lay(g);      // his goes over yours
    },
    // the same moment from behind you: the other hand
    crossed: function (S, E, g, HH, t, m, B) {
      var i, j, br = M.sin(t * 2.4) * 1.3, X = 92, Yy = HH * 0.74 + br, q; B.wet(HH); B.limb([90, -30, 96, 90, HH + 40, 118], E.hue ? [m[0], m[1], m[2], m[2], m[3]] : BROWN, { seed: 230, dry: 0.25, lit: -0.2 }); for (i = 0; i < 9; i++) { q = 8 + i * 21; B.dash(q, 0, q + (q - 90) * 0.24 + M.sin(t * 1.6 + i) * 2, HH, 2 + (i % 3), i % 2 ? INK : m[1], 0.12, i); }
      sleeve(B, X + 12, Yy + 26, 176, HH + 40, 20, 34); B.limb([X + 4, Yy + 6, 14, X + 14, Yy + 24, 16], LINEN, { seed: 64, dry: 0.7 });
      q = { x: X, y: Yy, a: -PI / 2 - 0.08, s: 1.95, d: 1, m: TAN, seed: 240, th: null, f: [0, 0, [0.12, 0.5, 1.5], [0.2, 0.5, 1.5]] }; Y.hand(q); i = E.cross; Y.finger(B, X - 2, Yy - 35, -PI / 2 + 0.3 * i, 58, -0.05, 8.2, TAN, 250, 0, 2); Y.finger(B, X - 18, Yy - 32, -PI / 2 - 0.1 + 0.52 * i, 52, 0.1 * i, 7.8, TAN, 260, 0, 2); Y.finger(B, X - 22, Yy - 10, -0.55, 40, -0.35, 8.6, TAN, 270, 0, 2); B.lay(g);
    }
  };
  // a closed hand that looks to d, only its little finger is out; u: how far it is bent round the other one
  function hookOne(B, x, y, d, u, m, sd, box) {
    var i, X, Yy; B.limb([x - d * 14, y - 2, 19, x + d * 2, y - 3, 18, x - d * 4, y + 12, 13, x + d * 4, y + 10, 12], m, { seed: sd, k: 5, dry: 0.7 });
    for (i = 0; i < 3; i++) { Yy = y - 17 + i * 11; B.limb([x + d * 4, Yy, 6.8, x + d * 17, Yy + 1, 6.4], m, { seed: sd + 3 + i, dry: 0.6 }); B.dash(x + d * 11, Yy - 5, x + d * 10, Yy + 6, box ? 2 : 1, m[box ? 0 : 1], 0.05, i); } B.limb([x - d * 6, y - 20, 6.6, x + d * 9, y - 23, 5.6], m, { seed: sd + 8, dry: 0.6 });
    X = x + d * 24; B.limb([x + d * 4, y + 17, 7, X, y + 25 - 5 * (1 - u), 6.6, X, y + 25 - 5 * (1 - u), 6.6, X + d * (14 - 2 * u), y + 21 - 4 * u, 6.2, X + d * (14 - 2 * u), y + 21 - 4 * u, 6.2, X + d * (24 - 13 * u), y + 21 - 15 * u, 5.4], m, { seed: sd + 12, dry: 0.6 }); B.dash(X - d, y + 18, X + d, y + 31, box ? 2 : 1, m[box ? 0 : 1], 0.05, 9);
  }
  function picture(S, E, g) { var B = Y.brush(), HH = R.Engine.H; if (!B || !PIC[E.id]) return; PIC[E.id](S, E, g, HH, S.st.clock, tones(E), B); }

  // ================================================================
  function start(S) { var k = S.kit, Q; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.haste = S.V.haste = 1; S.P.tint = S.V.tint = 0; S.P.y = 0; Q = hang(S); return Q; }
  function walk(S, a, x, sp) { var t = M.max(0.01, M.abs(x - a.x) / sp); S.kit.play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function eye(S, E) { S.oy.eye = E; S.o.dim = E ? 1 : 0; return E; }      // the hand of the place must not lie over a picture
  function* steps(t, p, v) { for (var i = 0, n = M.max(1, M.round(t / 0.3)); i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }
  var HX = 245, VX = 151;                                             // the middle of the palm when it lies, and his hip: head and arm are out of it, on your side
  function flatten(S, Q) { var k = S.kit, V = S.V; V.flip = true; V.y = 0; V.x = V.px = VX; Q.held = VX; k.play(V, 'oa_pinned'); V.white = 0; k.puff(VX - 20, -110, true); k.puff(HX + 40, 110, true); k.ring(HX, 0, 90, 0.2, 0.5, 11, 5); H.stone(S, VX - 24, -4, 18, -1); buzz([80]); }
  function* fall(S, Q, o) { var B = kit(), done = false; o.hit = function () { if (!done) { done = true; flatten(S, Q); if (o.then) o.then(); } }; if (B.fall) yield* B.fall(S, HX, o); if (!done) o.hit(); }

  F.on('oath', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, B = kit(), Q, t; Q = start(S); Q.held = false; if (B.stand) B.stand(S); cam(S, 1, 138, 4); P.flip = false;
      // whoever landed the last one: both go to their places, and it is read out
      t = 0; if (M.abs(V.x - VX) > 5) t = walk(S, V, VX, M.max(50, M.abs(VX - V.x) / 0.55)); else k.play(V, 'y_hstiff'); if (M.abs(P.x - 68) > 6) t = M.max(t, walk(S, P, 68, M.max(40, M.abs(68 - P.x) / 0.55))); if (t) yield* steps(t, 0.6); P.haste = V.haste = 1; V.flip = true; P.flip = false; k.play(P, 'y_quiet'); k.play(V, 'y_hstiff');
      if (B.point) B.point(S, 'r'); sfx('stone', 0.5, 0.7); sfx('tick', 0.45); yield 0.34; V.flip = false; k.play(V, 'y_hlook', 0.3, 0, 0); yield 0.3; k.play(V, 'y_hup'); sfx('clank', 0.5); cam(S, 1.05, 140, 2); if (B.point) B.point(S, null);
      yield* fall(S, Q, { side: 'r', loss: 6, then: function () { cam(S, 1, 142, 12); k.shake(9); k.kick(0, 10); k.hold(0.1); P.skid = 0.3; k.play(P, 'skid', 0.3); k.go(P, P.x - 8, 0.3, k.eOut); } });
      cam(S, 1.04, 137, 3); k.play(P, 'y_quiet'); yield 0.3; k.play(V, 'y_hc0'); sfx('clank', 0.7, 0.5); Q.w = 0; Q.n = 0; yield 0.3;
    },
    // he goes on counting: one, two, three, and again; the stone settles, his head sinks and comes up, dust runs down
    wait: function (S, dt) {
      var Q = S.oy, V = S.V, k = S.kit; if (!Q || !Q.held) return; Q.w = (Q.w || 0) + dt; if (Q.w < 0.62) return; Q.w = 0; Q.n = ((Q.n || 0) + 1) % 7; if (Q.n > 0 && Q.n < 4) { k.play(V, 'y_hc' + Q.n); sfx('clank', 1 + Q.n * 0.15, 0.35); sfx('tick', 0.8 + Q.n * 0.1, 0.3); }
      else if (Q.n === 4) { H.stone(S, VX + 6, -24, 6, -1); sfx('stone', 0.6, 0.4); k.shake(1.4); } else if (Q.n === 5) { k.play(V, 'oa_pinned'); sfx('step', 0.4, 0.4); } else if (Q.n === 6) k.play(V, 'y_helbow'); if (Q.n === 2) k.play(S.P, 'y_quiet');
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, B = kit(), Q = start(S), E, i, n, hd = S.o.hand; k.play(V, 'y_hc3'); cam(S, 1.04, 150, 5);
      // up on the stone: a step on his arm, a step on the finger
      yield* steps(walk(S, P, VX - 68, 80), 0.8); P.haste = 1; k.play(P, 'leap', 0.12); sfx('leap', 0.9); k.hop(P, HX - 50, 26, 0.4, -26); yield 0.4; k.halt(P); P.airborne = false; P.y = -26; sfx('stone', 0.7); sfx('land', 0.7); k.shake(2); k.play(P, 'crouchland', 0.24, 1, 3); yield 0.26; k.play(P, 'y_push'); yield 0.36;
      E = eye(S, { id: 'stone', c: [0.18, 0.12, 0.14, 0.2], f: 4, look: [0, -0.6], hue: 0, jolt: 0 }); cut(S, 1, VX); yield 0.5;
      for (i = 0; i < 2; i++) { n = i ? 3 : 0; sfx('stone', 0.42 + i * 0.06); tw(E.c, n, 1, 0.34, 'in'); yield 0.33; if (!i) { E.hue = 1; dye('break', VX, -8, 0.16, 0.8); } sfx('hit', 0.45, 0.8); sfx('crack', 0.7, 0.6); k.shake(4); buzz([30]); E.jolt = 1; tw(E, 'jolt', 0, 0.3); tw(E, 'f', 3 - i, 0.2, 'io'); E.look = i ? [-0.6, 0.5] : [-0.7, -0.5]; yield 0.42; }
      // you, with everything you weigh
      eye(S, null); cut(S, 1.06, 160); k.play(P, 'y_push'); k.play(V, 'y_hc2'); for (i = 0; i < 3; i++) { P.y = -26 + i * 1.4; k.shake(1.5); H.stone(S, VX - 6, -20, 6, -1); sfx('stone', 0.5 + i * 0.05, 0.6); yield 0.2; } tw(ST, 'k', 0.4, 0.6, 'out');
      eye(S, E); cut(S, 1, VX); E.look = [0.2, 0]; yield 0.26; sfx('stone', 0.4); tw(E.c, 1, 1, 0.4, 'in'); yield 0.4; sfx('hit', 0.4, 0.9); sfx('crack', 0.6, 0.7); k.shake(5); buzz([40]); E.jolt = 1; tw(E, 'jolt', 0, 0.3); tw(E, 'f', 1, 0.2); yield 0.5; sfx('silence', 1, 1); E.look = [0.5, 0]; yield 0.4;      // one gap, one eye, one finger
      tw(E, 'f', 0, 0.5, 'io'); yield 0.3; tw(E.c, 2, 1, 0.6, 'in'); sfx('stone', 0.32); yield 0.6; sfx('final_blow', 0.6); k.shake(8); buzz([90]); yield 0.24;
      eye(S, null); V.hidden = true; Q.scarf = HX - 58; if (hd) hd.k = 2; cut(S, 1, 158); tw(ST, 'k', 1, 0.9, 'out'); k.play(P, 'y_quiet'); P.y = -26; H.stone(S, HX - 52, -6, 14, -1); k.puff(HX - 54, -60, true); yield 0.9;
      k.play(P, 'leap', 0.12); P.flip = true; k.hop(P, 118, 16, 0.5, 0); P.land = 'crouchland'; yield 0.62; sfx('step', 0.7); yield* steps(walk(S, P, 98, 30), 0.8, 0.5); P.haste = 1; k.play(P, 'y_quiet'); ST.set('break', 1); yield 0.2;
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, B = kit(), Q = start(S), E, i; k.play(V, 'oa_pinned'); cam(S, 1.04, 137, 4);
      yield* steps(walk(S, P, 76, 60), 0.8); P.haste = 1; P.flip = false; k.play(P, 'y_one'); yield 0.24; tw(Q, 'one', 1, 0.12); sfx('tick', 0.9); if (B.point) B.point(S, 'p'); sfx('stone', 0.5, 0.6); yield 0.8;      // one. And the judge: whose?
      E = eye(S, { id: 'arm', u: 0, gold: 0, away: 0.35, hue: 0 }); cut(S, 1, 140); tw(E, 'away', 0, 0.36, 'out'); yield 0.52; sfx('string', 1.8, 0.5); tw(E, 'u', 1, 0.6, 'io'); for (i = 0; i < 4; i++) { sfx('tick', 1.5 + i * 0.1, 0.3); yield 0.14; } E.hue = 2; dye('letup', 102, -18, 0.12, 1); buzz([30]); sfx('bell', 1.2, 0.5); tw(E, 'gold', 1, 1.1, 'out'); tw(E, 'away', 1, 0.6, 'io'); yield 1;      // yours
      eye(S, null); Q.one = 0; Q.arm = 1; cut(S, 1.02, 137); if (B.mark) B.mark(S, 'p'); if (B.point) B.point(S, null); k.play(P, 'y_one', 0.2, 1, 2); tw(ST, 'k', 0.4, 1.2, 'out'); yield 0.2; if (B.lift) R.Engine.co(function* () { yield* B.lift(S, 1.2); }); H.stone(S, VX, -20, 10, -1); k.shake(2); yield 0.5;
      k.play(V, 'y_helbow'); sfx('clank', 0.8, 0.6); k.play(P, 'y_quiet'); yield 0.5; V.flip = true; k.play(V, 'y_hrise', 1); tw(ST, 'k', 0.75, 1.2, 'out'); yield 0.44; sfx('clank', 0.6, 0.7); yield 0.5; sfx('step', 0.6); if (B.show) B.show(S, 1); yield 0.14; cam(S, 1.25, 122, 2);
      k.play(V, 'oa_salute'); sfx('clank', 0.9); sfx('bell', 0.9, 0.4); yield 0.55; ST.set('letup', 1); k.play(P, 'draw7', 0.3); yield 0.3; k.play(P, 'y_salute'); sfx('draw', 1.2, 0.5); k.puff(VX, 20, false); yield 0.9;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, B = kit(), Q = start(S), E, hd = S.o.hand, i; cam(S, 1.06, 134, 5);
      yield* steps(walk(S, P, 77, 70), 0.8); P.haste = 1; P.flip = false; k.play(P, 'y_heart'); sfx('curtain', 1.2, 0.4); yield 0.4; if (hd) tw(hd, 'y', 0.66, 0.8, 'io'); sfx('stone', 0.5, 0.6); dye('letup', 116, -12, 0.09, 0.9); sfx('bell', 1.2, 0.3); k.play(V, 'y_helbow'); yield 0.7; k.play(P, 'y_hook'); yield 0.24;      // hand on heart. The stone believes you
      E = eye(S, { id: 'hook', near: 0, hook: 0, pull: 0, hue: 2 }); cut(S, 1, VX); tw(E, 'near', 1, 0.6, 'out'); yield 0.62; tw(E, 'hook', 1, 0.26, 'io'); sfx('clank', 1.3, 0.6); sfx('lock', 1.2, 0.6); buzz([20]); yield 0.4; E.pull = 1; sfx('string', 0.9, 0.4); yield 0.14; E.pull = 0; yield 0.7;
      E = eye(S, { id: 'crossed', cross: 0, hue: 0 }); yield 0.34; tw(E, 'cross', 1, 0.3, 'io'); yield 0.2; sfx('silence', 1, 0.6); sfx('lie', 0.6, 0.7); buzz([50]); yield 0.16; E.hue = 3; dye('betray', 112, -14, 0.12, 0.7); k.punch(0.04); yield 0.8;
      eye(S, null); cut(S, 1.06, 134); k.play(V, 'y_helbow', 0.1, 1, 2); k.play(P, 'rise', 0.24); k.go(P, 64, 0.4, k.eOut); yield 0.34; k.play(P, 'y_drop'); tw(ST, 'k', 0.3, 0.9, 'out'); sfx('tick', 0.6); yield 0.3; V.flip = true; sfx('tick', 0.45); cam(S, 1, 140, 6);
      yield* fall(S, Q, { side: 'r', loss: 6, then: function () { tw(ST, 'k', 1, 1.2, 'out'); k.shake(9); k.kick(0, 9); k.hold(0.08); } });
      cam(S, 1.04, 134, 2); k.play(V, 'y_hc1'); sfx('clank', 0.7, 0.5); yield 0.7; k.play(V, 'oa_pinned'); sfx('clank', 0.4, 0.5); P.flip = true; yield* steps(walk(S, P, 57, 14), 0.8, 0.5); P.haste = 1; k.play(P, 'y_quiet'); ST.set('betray', 1); yield 0.2;      // his little finger is the last to understand it
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
