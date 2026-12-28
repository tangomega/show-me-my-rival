// SHOW ME MY RIVAL 2.0 - his body in the Eclipse: the stone fin once more. Hood and cloak are one stiff slanted sail that swings in ONE piece, late and heavy. A white mask, one red line down the front, a big half ring.
// Stood on its two points (s -90, grip 17 units over the floor) it is an arch, and its shadow makes it a circle.
// S.o.ring 0: no ring in his hand.   S.o.plate 0..1: how much of the cloak he wears (0: only the hood and a thin black man).   S.o.scarf 0: no red line.   S.o.swing: degrees added to the plate
// All clips of 'rival' work. His own: sd_open  arms wide: come on, hit me   sd_wall  turned away, the plate towards you
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, RR = 17, now = { a: 0, floor: 0 }, SN = P7.stone; R.Grit.stain.HUES.sun = [NI[0], SN[1], SN[2], SN[4], BO[3], BO[4], BO[5]];  // seven tones without the blue of steel; a deed brings its own
  if (!G.visage) return;
  function opt(k, d) { var o = R.Fort.rooms.sundial && R.Fort.rooms.sundial.o; return o && typeof o[k] === 'number' ? o[k] : d; }
  function live(P, s, a) {
    var q = s.plate, t = s.time, dt, dir = a.flip ? -1 : 1, vx, vy, f, goal; if (!q || s.first) q = s.plate = { t: t, x: a.x, y: a.y, a: 0, v: 0, d: dir };
    dt = t - q.t; if (dt < 0 || dt > 0.2) dt = 0; if (dt > 0) { vx = (a.x - q.x) / dt * dir; vy = (a.y - q.y) / dt; if (M.abs(a.x - q.x) > 40) vx = 0; if (M.abs(a.y - q.y) > 40) vy = 0; if (q.d !== dir) { q.a = -q.a * 0.6; q.v += 220; }
      goal = M.max(-46, M.min(40, -vx * 0.16)) + (vy > 60 ? -M.min(34, vy * 0.09) : 0) + opt('swing', 0); f = (goal - q.a) * 130 - q.v * 9; q.v += f * dt; q.a += q.v * dt; q.a = M.max(-75, M.min(75, q.a)); }
    q.t = t; q.x = a.x; q.y = a.y; q.d = dir; now.a = q.a; now.floor = a.y > 2 ? -99 : a.y;
  }
  // the plate, seen from the front of his chest: apex, front edge, front corner, back corner, back edge
  function place(K, pts, a, w) { var i, c = M.cos(a * RAD), s = M.sin(a * RAD), x, y, q = []; for (i = 0; i < pts.length; i += 2) { x = pts[i] * w; y = pts[i + 1]; q.push(K.neck[0] + x * c - y * s); y = K.neck[1] + x * s + y * c; if (y < now.floor) { q[i] += (x < 0 ? -1 : 1) * (now.floor - y) * 0.45; y = now.floor; } q.push(y); } return q; }
  function lean(K) { return M.atan2(K.U[1], K.U[0]) / RAD - 90; }
  function width(K) { return K.cos < 0 ? -M.max(0.45, -K.cos * 1.15) : M.max(0.45, K.cos * 1.15); }
  function plate(K) {
    var k = opt('plate', 1), a = lean(K) * 0.55 + now.a, w = width(K), q, d; if (k < 0.05) return; d = -42 * k; C.next();
    q = place(K, [-13 * k, 31 * k, 6.6,11,9.4,1,10.5, d * 0.62,4, d * 0.8,-9, d * 0.94,-21, d], a, w); C.poly(q, NI[0]);
    q = place(K, [-9.4,18,-12, d * 0.9,-9.5, d * 0.88], a, w); C.poly(q, BO[2]); q = place(K, [2,-2,1, d * 0.76,-1.2, d * 0.78], a, w); C.poly(q, ST[3]);  // two folds, as straight as in iron
  }
  function front(K) {  // the part that lies over his chest, and the red line on it
    var k = opt('plate', 1), a = lean(K) * 0.8 + now.a * 0.5, w = width(K); C.next(); C.poly(place(K, [0,6,8.6,-1.5,9.4,-13 - 6 * k, 3,-20 - 7 * k, -6,-15 - 7 * k, -9.6,-1], a, w), NI[0]);
    if (K.cos < -0.2 || !opt('scarf', 1)) return; C.next(); C.poly(place(K, [2.6,2.5,5.6,2.5,6.4,-22,5.2,-29,3.8,-22], a, M.max(0.7, M.abs(w)) * (w < 0 ? -1 : 1)), CL[4]); C.poly(place(K, [2.6,2.5,3.6,2.5,4.7,-24,3.8,-22], a, w), CL[2]);
  }
  var HOOD = [-8.4,-8.4,-8.8,2,-8.6,12,-4,13,2.6,8.4,6.8,2.6,6.6,0,6,-7.4,0,-9.4], BRIM = [-6,1.5,-6,11,1.6,8.6,6.9,3.2,6.4,0,3.4,3.2,1.6,4.6,-1,2.6,-3.6,-1.4,-4.2,-7,-6,-7];
  function hood(K, over) {
    var x = K.head[0], y = K.head[1], a = K.r * 0.6 + now.a * 0.22, w = K.cos < 0 ? -1 : 1; C.next(); if (!over) { C.poly(HOOD, NI[0], x, y, a, w, 1); if (opt('plate', 1) < 0.5) C.poly([-8.4,-4,-11.4,5,-15,20,-10,18.4,-6,12.4,2,9], NI[0], x, y, a, w, 1); return; }
    C.poly(BRIM, NI[0], x, y, a, w, 1);
  }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, t, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2.6 * D)); }

  // -- the half ring
  function moon(r0, th, tip, k0, k1) { var p = [], i, a, n = 8; for (i = 0; i <= n; i++) { a = (90 + 180 * i / n) * RAD; p.push(M.cos(a) * r0 * k0, M.sin(a) * r0 * k0); } for (i = n; i >= 0; i--) { a = (90 + 180 * i / n) * RAD; var u = M.abs(i / n * 2 - 1), t = r0 - th * (1 - u * u) - tip; p.push(M.cos(a) * t * k1, M.sin(a) * t * k1); } return p; }
  var WHOLE = moon(RR + 1.4,5.6,0.9,1,1), EDGE = moon(RR - 2.6,1.2,0.5,1,1);
  function ring(K) {
    if (K.L < 2 || opt('ring', 1) < 0.5) return; var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0] + c * (RR - 1.6), y = K.grip[1] + s * (RR - 1.6); C.next(); C.poly(WHOLE, ST[3], x, y, K.s); C.poly(EDGE, ST[5], x, y, K.s);
    C.next(); C.line(K.grip[0] + s * 4, K.grip[1] - c * 4, K.grip[0] - s * 4, K.grip[1] + c * 4, NI[0], 2);
  }
  var wool = mat([NI[0], NI[0], NI[1]], 0,3), hide = mat([NI[0], BO[1], BO[2]], 0,3), hideF = mat([NI[0], NI[0], BO[2]], 0,3), leg = mat([NI[0], NI[0], NI[0]], 0,3);
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U; C.next(); C.cap(m[0], m[1], 3.6, h[0], h[1], 3.6, wool); C.cap(n[0] - U[0] * 4, n[1] - U[1] * 4,4.8, m[0], m[1], 3.6, wool); }

  G.body('sundial', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42,1.6], face: 38, shoulder: 6.6, hipw: 2.4, drop: 3, arm: [10.8,11.2], leg: [14,14], ankle: 2, blade: 30, head: [8.2,1.4], manner: { level: 0 },
    armw: [2.6,2,1.6], legw: [2.8,2.1,1.7], bladeu: 2, cuff: false, live: live, mat: { arm: wool, armF: wool, glove: hide, gloveF: hideF, leg: leg, legF: leg, boot: hide, bootF: hideF }, solid: [5,4.6,3.6], cloth: [],
    over: { idle: [
      { h: [-2,16], n: [-0.6,27.6], b: 0.2, f: [5,0], g: [-5.4,0], a: [9.6,10.9], s: -90, o: [2,17], oe: -1, r: -2 }, { h: [-2,16], n: [-0.6,27.9], b: 0.3, f: [5,0], g: [-5.4,0], a: [9.6,10.9], s: -90, o: [2,17.2], oe: -1, r: -1 },
      { h: [-2,16], n: [-0.6,28], b: 0.4, f: [5,0], g: [-5.4,0], a: [9.6,10.9], s: -90, o: [2,17.2], oe: -1, r: 0 }, { h: [-2,16], n: [-0.6,27.7], b: 0.2, f: [5,0], g: [-5.4,0], a: [9.6,10.9], s: -90, o: [2,17], oe: -1, r: -2 }] },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, back = K.cos < 0;
      if (!back) plate(K); if (!K.swN || K.sb) { C.arm(K, B, false, 0); ring(K); } if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); front(K); if (K.swN && !K.sb) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1);
      if (near && K.clip === 'tell_S') { ring(K); C.arm(K, B, false, 2); near = false; }
      hood(K, false); G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain); hood(K, true); if (back) plate(K);
      if (K.off) C.arm(K, B, true, 2); if (near) { ring(K); C.arm(K, B, false, 2); }
    }
  });

  // -- his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0,1); }
  clip('sd_open',[800,800],{loop:true,fast:0.2},[{h:[-1,16],n:[-2,27.6],b:1.6,f:[5.4,0],g:[-5.4,0],a:[-13,29],e:1,s:150,o:[13,28.4],oe:1,of:1,fg:1,r:14},{h:[-1,16],n:[-2.2,27.9],b:1.9,f:[5.4,0],g:[-5.4,0],a:[-13.4,29.8],e:1,s:150,o:[13.4,29.2],oe:1,of:1,fg:1,r:18}]);
  clip('sd_wall',[600,600],{loop:true,fast:0.09},[{h:[-1,14],n:[-2,25],b:0,f:[6,0],g:[-7,0],a:[-6,20],s:200,y:150,o:[4,22],r:-4},{h:[-1,13.8],n:[-2,24.8],b:0,f:[6,0],g:[-7,0],a:[-6,20],s:200,y:150,o:[4,22],r:-5}]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
