// SHOW ME MY RIVAL 2.0 - the Oath Hall: what you land there, the blows that meet, and the three that keep your last word. Flags and tools as in _fort.js.
// You are not formal, you learn it: every blow is his own ceremony with one thing wrong in it. Each ends in a held picture (tableau), then its stroke is chalked. Nobody flies: the violence belongs to the verdict.
// Shared with the deeds (oath_deeds.js): R.OathYours = Y: pose helpers, chalk, hands painted large.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, ST = PR.steel, CL = PR.cloth, WO = PR.wood, ID = 'oath', sfx = H.sfx, rad = H.rad, h = R.Grit.h, Y = R.OathYours, clip = Y.clip, mix = Y.mix, tw = Y.tw, IN = Y.IN;      // these four from oath_deeds.js, which is loaded first
  function kit() { return R.OathKit || {}; }

  // ================================================================ poses. y_ yours, y_h his
  clip('y_salute', [200, 700, 700], { loop: true, loopFrom: 1, fast: 0.1 }, [[40, 0], [86, 0.2], [84, 0]].map(function (q) { return { h: [0, 16.6], n: [-0.4, 28 - q[1]], b: 0.6, f: [2.4, 0], g: [-2.6, 0], a: [7, 16 - q[1]], s: q[0], o: [-4, 15], r: 2 }; }), [mix(P7.stand[0], { a: [6, 12], s: 50 }), { h: [-0.4, 11.4], n: [-0.6, 20.6], b: 0.5, f: [1.6, 0], g: [-1.8, 0], a: [5, 16.6], s: 90, o: [-3, 9.6], r: 2 }]);
  clip('y_bow', [220, 700, 700], { loop:true,loopFrom:1,fast:0.12 }, [{ h:[-2,16],n:[3,26],f:3,g:-3,a:[7,15],l:0,o:[-4,14],r:-14 }, { h:[-5,15.4],n:[8,21],b:-1.2,f:3,g:-3,a:[9,9],l:0,o:[-4,13],r:-36 }], [{ h:[-1,11],n:[2,19.4],f:2,g:-2,a:[2,9],s:190,o:[-3,9],r:-14 }, { h:[-3.6,10.6],n:[5.4,15],b:-1.2,f:2,g:-2,a:[-5,9],s:196,o:[4.6,8.6],of:1,r:-36 }]);
  clip('y_deep', [260, 600, 600], { loop:true,loopFrom:1,fast:0.14 }, [{ h:[-6,15],n:[9.6,16],b:-1.4,f:3,g:-3,a:[12,4],l:0,o:[-5,12],r:-44 }, { h:[-7,14.6],n:[8.6,11],b:-1.8,f:3,g:-3,a:[12,2],l:0,o:[-5,11],r:-58 }], [{ h:[-4.4,10.4],n:[6.6,11.6],b:-1.4,f:2,g:-2,a:[-6,10],s:200,o:[6,4],of:1,r:-44 }, { h:[-5,10],n:[6,7.6],b:-1.8,f:2,g:-2,a:[-7,10.6],s:206,o:[6.6,1],of:1,fg:1,r:-56 }]);
  // one finger, stretched out as far as a small one can
  clip('y_tap', [130, 90, 600], { contact:1,snap:[0.4,0,0],fast:0.05 }, null, [
    mix(IN, { h:[-3,5],n:[-1,13.4],b:0.6,f:4,g:-5,k:[1,1],a:[-6,7],o:[3,14],of:1,r:4 }), mix(IN, { h:[-1,5.4],n:[6.4,11.4],b:-0.8,f:4,g:-6,k:[1,1],a:[-7,9],o:[17.4,6.4],of:1,r:-14 }), mix(IN, { h:[-1,5.3],n:[6.2,11.2],b:-0.8,f:4,g:-6,k:[1,1],a:[-7,9],o:[17.2,6.4],of:1,r:-8 })]);
  // aside by the width of a hair; then the chalk goes down in one line
  clip('y_hair', [90, 200, 120, 500], { snap:[0,0.6,0,0],fast:0.04 }, null, [
    { h:[-3,10.6],n:[-6,18.6],b:1.8,f:4,g:-5,a:[-10,12],s:214,o:[-1,11],of:1,r:18 }, { h:[-3,10.4],n:[-6.4,18.2],b:2,f:4,g:-5,a:[-10,12],s:214,o:[6,21.6],oe:1,of:1,r:14 }, { h:[0,9.6],n:[2,17.4],b:-0.6,f:6,g:-7,a:[-9,11],s:210,o:[12.6,10],of:1,r:-8 }, { h:[0,9.6],n:[2.2,17.2],b:-0.6,f:6,g:-7,a:[-9,11],s:210,o:[12.4,8.6],of:1,r:-4 }]);
  clip('y_hand', [160, 700, 700], { loop:true,loopFrom:1,fast:0.08 }, null, [mix(IN, { h:[-1,10.6],n:[0,19.4],f:5,g:-6,a:[-5,9],o:[6,15],of:1,fg:1 }), mix(IN, { h:[-2,10],n:[-0.6,18.6],b:0.4,f:6,g:-8,a:[-6,8.6],o:[12.6,19],oe:1,of:1,fg:1,r:6 })]);
  clip('y_hilt', [260, 700, 700], { loop:true,loopFrom:1,fast:0.1 }, null, [mix(IN, { h:[-1,11],n:[0,19.8],f:4,g:-4,a:[1,12],o:[-2,11],r:0 }), mix(IN, { h:[-3,8.6],n:[3,16.6],b:-0.6,f:7,g:-8,a:[3.4,10.4],of:1,o:[0.6,9.6],r:-10 })]);
  clip('y_quiet', [900, 900], { loop:true,fast:0.2 }, null, [mix(P7.stand[0], mix(IN, { a:[-3,9.4] })), mix(P7.stand[1], mix(IN, { a:[-3,9.2] }))]);
  // the flat of the blade, laid out: left shoulder, right shoulder
  clip('y_knight', [150, 120, 100, 120, 100, 300], { loop:false,fast:0.06 }, null, [
    { h:[-0.4,11.3],n:[-0.4,20.4],f:3,g:-4,a:[6,18],s:88,o:[-3,10] }, { h:[0,11],n:[1.4,20],f:5,g:-5,a:[11,16],s:-4,o:[-4,10],r:-8 }, { h:[0,11],n:[0.8,20.2],f:5,g:-5,a:[10,20],s:22,o:[-4,10],r:-4 }, { h:[0,11],n:[1.4,20],f:5,g:-5,a:[11.6,15],s:-8,o:[-4,10],r:-10 }, { h:[-1,11.4],n:[-1,20.6],b:0.6,f:5,g:-5,a:[6,25],e:1,s:80,o:[-4,10],r:0 }, { h:[-1,11.4],n:[-1,20.6],b:0.6,f:5,g:-5,a:[6,25.4],e:1,s:84,o:[-4,10],r:0 }]);
  // his
  clip('y_hstiff', [700, 700], { loop:true,fast:0.16 }, [{ h:[0,16.6],n:[-0.4,28],b:0.6,f:2.4,g:-2.6,a:[5,14],l:0,o:[-4,15],r:4 }, { h:[0,16.6],n:[-0.4,27.8],b:0.6,f:2.4,g:-2.6,a:[5,13.8],l:0,o:[-4,15],r:3 }]);
  clip('y_hlook', [260, 600, 600], { loop:true,loopFrom:1,fast:0.14 }, [{ h:[0,16.4],n:[1,27.2],f:3,g:-4,a:[6,15],l:0,o:[-4,14],r:-20 }, { h:[-0.6,16.2],n:[2,26.4],b:-1,f:3,g:-4,a:[8,14],l:0,o:[-4,14],r:-46 }]);
  clip('y_hout', [110, 60, 700, 700], { contact:1,snap:[0.5,0,0,0],loop:true,loopFrom:2,fast:0.03 }, [{ h:[-6,13],n:[-3,24],b:0.8,f:6,g:-11,a:[-5,22],l:9,s:14,o:[-3,14],r:-4 }, { h:[4,12.6],n:[9,23],f:14,g:-12,a:[14,23],s:0,o:[-3,13],r:-6 }, { h:[4,12.6],n:[8.6,23],f:14,g:-12,a:[13.6,22.6],s:-1,o:[-3,13],r:-6 }]);
  // the arm out straight, he stands behind it: a bridge
  clip('y_hbridge', [160, 300, 300], { loop:true,loopFrom:1,fast:0.06 }, [{ h:[-1,15],n:[2,26],f:8,g:-9,a:[13,19],s:0,o:[-4,14] }, { h:[-3,14],n:[-1,25],b:0.6,f:8,g:-10,a:[13,15],s:0,o:[-4,13],r:8 }]);
  clip('y_htied', [90, 90], { loop:true,fast:0.05 }, [{ h:[-1,15],n:[0,25.6],b:-0.8,f:6,g:-7,a:[7,21],l:0,o:[4,21],of:1,r:8 }, { h:[-0.4,15],n:[-1.4,25.8],b:0.4,f:6,g:-7,a:[6.4,22],l:0,o:[4,21.6],of:1,r:-6 }]);
  clip('y_hdrawn', [140, 700, 700], { loop:true,loopFrom:1,fast:0.05 }, [{ h:[-3,15],n:[6,23],b:-1,f:6,g:-6,a:[12,17],l:0,o:[8,18],of:1,r:-10 }, { h:[-7,14.4],n:[8,15.6],b:-1.6,f:5,g:-7,a:[15,8],l:0,o:[9,11],of:1,r:-40 }]);
  clip('y_hpick', [200, 260, 700, 700], { loop:true,loopFrom:2,fast:0.12 }, [{ h:[-2,13],n:[4,23],b:-1,f:6,g:-8,a:[10,10],l:0,o:[-4,13],r:-30 }, { h:[-4,7.6],n:[5,16],b:-1.4,f:6,g:-13,a:[14,2.6],l:0,o:[-3,9],r:-36 }, { h:[-4,7.6],n:[4,17],b:-1.2,f:6,g:-13,a:[13,3.6],l:0,o:[-3,9],r:-26 }]);
  clip('y_hboard', [120, 400], { fast: 0.04 }, [0, -24].map(function (q) { return G.turned({ h: [0, 16.6], n: [-0.4, 28], b: 0.6, f: [2.4, 0], g: [-2.6, 0], a: [6, 15], l: 0, o: [-4, 15], r: 6 }, q, [1.42, 1.58], 0, 0); }));
  clip('y_hwall', [120, 700, 700], { loop:true,loopFrom:1,fast:0.06 }, [{ h:[-1,15],n:[0,26],f:6,g:-7,a:[8,18],l:11,s:60,o:[-4,14] }, { h:[-3,13.4],n:[-1,23.6],b:-0.6,f:8,g:-10,a:[11,15],s:84,o:[-4,12],r:-10 }]);

  // ================================================================ brush
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  // a stroke of chalk: dry, thick in the middle, with crumbs beside it. u how much of it is drawn
  function chalk(g, x0, y0, x1, y1, w, u, sd, c) {
    var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))) || 1, i, k, q, b = R.Grit.beat() % 3; for (i = 0; i <= n * u; i++) { k = i / n; q = w * (0.55 + 0.6 * M.sin(M.min(1, k * 1.15 + 0.1) * PI)) + (h(i >> 1, sd, b) - 0.5) * 1.4; if (h(i, sd, 7) < 0.1) continue; fill(g, h(i, sd, 8) < 0.16 ? BO[4] : c || BO[5], x0 + (x1 - x0) * k - q / 2, y0 + (y1 - y0) * k - q / 4, q, 1 + (h(i, sd, 9) > 0.7)); if (h(i, sd, 10) > 0.88) fill(g, BO[4], x0 + (x1 - x0) * k + (h(i, sd, 11) - 0.5) * w * 4, y0 + (y1 - y0) * k + 1, 1, 1); }
  }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function dust(S, x, y, n, v) { S.kit.burst('ash', x, y, n || 8, PI / 2, 2.4, v || 0.8); }

  // ================================================================ words of this room
  function near(S, z, x) { H.near(S, z, x); }
  function mid(S) { return (S.P.x + S.V.x) / 2; }
  // Stop dead: a picture. Only cloth and dust go on
  function* tableau(S, sec) { var a = S.P.haste, b = S.V.haste; S.P.haste = S.V.haste = 0.04; S.kit.halt(S.P); S.kit.halt(S.V); S.kit.cam.punch = 0; sfx('silence', 1, 0.5); yield sec || 0.25; S.P.haste = a > 0.1 ? a : 1; S.V.haste = b > 0.1 ? b : 1; }
  // The stroke that stays on him while the move runs: from, to are measured from his neck, x forward
  function scratch(S, a, x0, y0, x1, y1, w, sd) {
    var q = { u: 0, on: true }; S.fx.front.push(function (g, ox, fy) { if (!q.on || q.u <= 0) return; var n = pt(a, 2), f = a.flip ? -1 : 1, X = n.x - ox, Y = fy + n.y; chalk(g, X + f * x0, Y - y0, X + f * x1, Y - y1, w || 2.4, q.u, sd || 1); }); return q;
  }
  function home(S, a) { return S.mid + (a === S.P ? -33 : 33); }
  function* back(S, a, t) { var k = S.kit, x = home(S, a); a.flip = a === S.V; if (M.abs(a.x - x) > 4) { k.play(a, 'walk'); a.haste = 1.5; k.go(a, x, t || 0.3, k.eIO); } yield 0; }
  function add(cell, id, who, flags, fn) { F.add(ID, cell, id, who, flags, function* (c, A, L, d, S) { d = L.x > A.x ? 1 : -1; c.d = d; try { yield* fn(c, A, L, d, S, S.kit); } finally { A.haste = L.haste = 1; S.kit.ts(1); } }); }
  function hit(c, S, d) { var w = c.pow; c.pow = M.min(0.5, w); c.dmg = 0; H.land(c, S, d); c.pow = w; }

  // ================================================================ STRIKE against his FEINT

  // He salutes, and there is a fist in the salute. You return it, you bow, and there is a sword in the bow
  add('S', 'bowcut', 'p', 'h', function* (c, A, L, d, S, k) {
    var m = mid(S), q = scratch(S, L, 5, -14, -4, 3, 2.6, 3);
    near(S, 1.25, m); k.play(A, 'y_salute'); k.play(L, 'y_bow', 0.34, 0, 1); k.go(A, m - d * 30, 0.22, k.eIO); k.go(L, m + d * 28, 0.22, k.eIO); sfx('draw', 1.2, 0.5); yield 0.34; k.play(A, 'y_bow', 0.26, 0, 1); near(S, 1.45, m); sfx('tick', 0.5); yield 0.32;
    k.play(L, 'y_hout', 0.13, 0, 0); sfx('clank', 1.4, 0.4); yield 0.09; k.play(A, 'y_deep', 0.08, 0, 0); k.cut(L, 'y_hout', 0.09); sfx('whoosh_f', 0.6); yield 0.09; k.line(L.x - d * 14, -26, L.x - d * 74, -26, 4, 0.16); A.flip = d < 0;
    k.go(A, L.x - d * 43, 0.07, k.eIn); k.cut(A, 'iaidraw', 0.06); S.st.top = 'p'; yield 0.06; k.line(A.x + d * 10, -3, A.x + d * 34, -72, 5, 0.22); hit(c, S, d); k.play(L, 'y_hout', 0, 2, 3); L.flip = d > 0; sfx('cut_big', 1.2, 0.7); yield 0.02; yield* tableau(S, 0.3); tw(q, 'u', 1, 0.12); sfx('string', 1.6, 0.4); yield 0.2;
    near(S, 1.15); k.play(L, 'y_bow', 0.22, 0, 1); sfx('clank', 0.6); yield 0.24; k.play(A, 'y_salute', 0.2, 0, 1); k.go(L, home(S, L), 0.4, k.eIO); L.skid = 0.2; yield 0.2; q.on = false; dust(S, L.x, -24, 9); yield* back(S, A); yield 0.2;
  });

  // That arm is as long as a bridge. You go over it, squat down before the mask, and touch it with one finger
  add('S', 'onefinger', 'p', '', function* (c, A, L, d, S, k) {
    var i, q = { u: 0, on: true }, n;
    near(S, 1.15); k.play(L, 'tell_F', 0.14, 0, 2); k.play(A, 'tell_G', 0.12, 0, 1); yield 0.13; k.cut(L, 'y_hout', 0.12); k.go(L, A.x + d * 60, 0.14, k.eIn); sfx('whoosh_s', 0.9); yield 0.05; k.play(A, 'leap', 0.07); A.trail = 0.2; k.hop(A, L.mx1 - d * 32, 24, 0.22, -25); sfx('leap', 1.2); yield 0.16; k.play(L, 'y_hbridge'); yield 0.06;
    A.airborne = false; k.halt(A); sfx('clank', 0.8); k.play(A, 'sprint'); for (i = 0; i < 3; i++) { k.go(A, L.x - d * (36 - i * 3), 0.08, k.eLin); A.y = -26 - i * 1.6; sfx('clank', 1.2 + i * 0.2, 0.7); k.spark(A.x, A.y, 4, -PI / 2, 2, 80, 23, 22); near(S, 1.3 + i * 0.12, L.x - d * 8); yield 0.08; }
    k.halt(A); A.x = L.x - d * 28; A.y = -27; S.st.top = 'p'; k.play(A, 'y_tap', 0.16, 0, 0); sfx('silence', 1, 0.7); yield 0.2; H.jump(S, 1.85, L.x - d * 14); k.cut(A, 'y_tap', 0.07); yield 0.07;
    S.fx.front.push(function (g, ox, fy) { if (!q.on || q.u <= 0) return; n = pt(L, 2); var f = L.flip ? -1 : 1, x = n.x - ox + f * 4, y = fy + n.y - 11; chalk(g, x, y, x + f, y + 9, 3, q.u, 5); });
    hit(c, S, d); k.play(L, 'y_hbridge', 0.1, 1, 1); sfx('tick', 0.9); yield 0.02; tw(q, 'u', 1, 0.08); dust(S, L.x - d * 6, -40, 6, 0.4); yield* tableau(S, 0.34); H.loose(S, 1.1); k.play(L, 'y_hboard', 0.22); sfx('clank', 0.5); yield 0.1;
    k.play(A, 'flip', 0.3, 1, 5); k.hop(A, home(S, A), 22, 0.34); A.land = 'land'; yield 0.2; k.go(L, home(S, L), 0.24, k.eOut); k.play(L, 'stagger', 0.3, 0, 2); L.skid = 0.2; q.on = false; dust(S, L.x, -36, 6); yield 0.3;
  });

  // One. Two. Each stops a finger's breadth before him, and he does not move an eyelid. The third is the same cut
  add('S', 'counted', 'p', '', function* (c, A, L, d, S, k) {
    var n, m = mid(S), w = [0, 0, 0], q = scratch(S, L, 7, 4, -5, -12, 2.8, 9), x = m + d * 25;
    S.fx.back.push(function (g, ox, fy) { for (var i = 0; i < 3; i++) if (w[i] > 0) chalk(g, x - ox - d * 13, fy - 22 - i * 13, x - ox - d * 2, fy - 25 - i * 13, 3, w[i], 20 + i); });
    near(S, 1.2, m); k.play(L, 'y_hout', 0.12, 0, 0); k.play(A, 'tell_S', 0.12, 0, 3); k.go(L, x, 0.2); yield 0.14; k.play(L, 'y_hstiff');
    for (n = 0; n < 2; n++) { k.cut(A, n ? 'slash2' : 'strike', 0.08); k.go(A, x - d * 50, 0.07, k.eIn); yield 0.08; k.arc(A, n, 31, 0); A.haste = 0; sfx('swing', 1.1 + n * 0.2, 0.8); sfx('tick', 0.6 + n * 0.1); w[n] = 0.01; tw(w, n, 1, 0.07); k.puff(x + d * 12, d * 50, false); yield 0.27; A.haste = 1; k.play(A, n ? 'tell_S' : 'tell_F', 0.09, 1, 2); k.go(A, x - d * 60, 0.09); yield 0.09; }
    near(S, 1.45, m + d * 8); sfx('silence', 1, 0.6); yield 0.12; k.cut(A, 'thrust', 0.06); k.go(A, x - d * 52, 0.06, k.eIn); S.st.top = 'p'; yield 0.06; hit(c, S, d); k.play(L, 'y_hstiff'); sfx('clash_s', 1.3); w[2] = 0.01; tw(w, 2, 1, 0.08); tw(q, 'u', 1, 0.1); yield 0.02; yield* tableau(S, 0.28);
    near(S, 1.1); L.haste = 0.6; k.play(L, 'y_hlook', 0.3, 0, 1); yield 0.3; L.haste = 1; for (n = 0; n < 3; n++) dust(S, x - d * 10, -24 - n * 13, 3); w[0] = w[1] = w[2] = 0; q.on = false; k.play(A, 'land', 0.2); yield* back(S, A); k.play(L, 'skid', 0.24); k.go(L, home(S, L), 0.26, k.eOut); L.skid = 0.24; yield 0.28;
  });

  // ================================================================ GUARD against his STRIKE

  // The fist passes your ear by a hair and the hall behind you gets it. Your hand has chalk on it, and he is standing so close
  add('G', 'hairsbreadth', 'p', 'h', function* (c, A, L, d, S, k) {
    var x0 = A.x, q = scratch(S, L, 6, 1, 3, -15, 3, 13), i, w = { k: 0 };
    S.fx.back.push(function (g, ox, fy) { if (w.k <= 0 || w.off) return; for (var i = 0; i < 9; i++) { var y = fy - 20 - i * 3 + h(i, 3, 5) * 4, l = 30 + 90 * h(i, 4, 5), x = x0 - ox - d * (12 + 80 * w.k * h(i, 5, 5)); fill(g, i % 3 ? BO[5] : BO[3], d > 0 ? x - l * (1 - w.k * 0.6) : x, y, l * (1 - w.k * 0.6), 1 + (i % 3 === 0)); } });
    near(S, 1.2); k.play(A, 'y_salute', 0.3, 0, 1); k.play(L, 'y_hout', 0.36, 0, 0); k.go(L, x0 + d * 64, 0.3, k.eIO); sfx('clank', 0.5); yield 0.36; near(S, 1.5, x0 + d * 14); sfx('silence', 1, 0.6); yield 0.14;
    k.cut(L, 'y_hout', 0.07); k.go(L, x0 + d * 34, 0.07, k.eIn); L.trail = 0.1; S.st.top = 'r'; sfx('whoosh_s', 0.5); yield 0.045; k.play(A, 'y_hair', 0.06, 0, 0); k.go(A, x0 - d * 5, 0.05); yield 0.03; w.k = 0.01; tw(w, 'k', 1, 0.3, 'out'); sfx('gust', 0.7); k.shake(3); k.ts(0.3); yield 0.05; k.ts(1);
    sfx('stone', 0.5, 0.7); H.stone(S, x0 - d * 92, -30, 12, -d); for (i = 0; i < 3; i++) k.puff(x0 - d * (40 + i * 26), -d * 40, true); yield 0.12; k.play(A, 'y_hair', 0.16, 1, 2); S.st.top = 'p'; yield 0.1; hit(c, S, d); k.play(L, 'y_hout', 0, 2, 3); w.off = 1; tw(q, 'u', 1, 0.14); sfx('string', 1.8, 0.5); dust(S, L.x - d * 8, -26, 9, 0.5); yield 0.1; yield* tableau(S, 0.32);
    near(S, 1.15); k.play(L, 'y_hlook', 0.24, 0, 1); k.play(A, 'land', 0.2); yield 0.3; q.on = false; dust(S, L.x, -22, 7); yield* back(S, A); k.play(L, 'turnaway', 0.2, 0, 1); k.go(L, home(S, L), 0.3, k.eIO); yield 0.28; L.flip = L === S.V;
  });

  // He strikes and you let the steel come: along the plates, one after the other, a row of sparks up to the shoulder. At the end of it is his chin
  add('G', 'plates', 'p', '', function* (c, A, L, d, S, k) {
    var i, a, x;
    near(S, 1.15); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'y_hout', 0.2, 0, 0); k.go(L, A.x + d * 66, 0.2); yield 0.22; k.cut(L, 'y_hout', 0.08); k.go(L, A.x + d * 52, 0.08, k.eIn); yield 0.08; x = L.x; k.play(A, 'parry', 0.08); H.clang(S, x - d * 28, -26, 0.7); sfx('clang', 0.8); k.play(L, 'y_hbridge'); k.go(A, A.x - d * 4, 0.1); near(S, 1.4, x - d * 16); yield 0.14;
    k.play(A, 'lock'); S.st.top = 'p'; for (i = 0; i < 7; i++) { k.go(A, x - d * (50 - i * 4.4), 0.062, k.eLin); a = x - d * (28 - i * 3.6); k.spark(a, -25 - i * 1.3, 7, rad(d, 3.6), 1.1, 190, 23, 22); k.spark(a, -25 - i * 1.3, 3, -PI / 2, 1.6, 90, 23, 21); sfx('clank', 0.8 + i * 0.12, 0.6); A.skid = 0.08; k.shake(0.9); yield 0.062; }
    k.cut(A, 'pommel', 0.08); k.go(A, x - d * 34, 0.08, k.eIn); yield 0.08; hit(c, S, d); k.play(L, 'bentback', 0.1, 0, 1); k.ring(x - d * 2, -44, 16, 1, 0.16, 23, 3); sfx('clang', 1.5); yield 0.03; yield* tableau(S, 0.28);
    near(S, 1.1); L.hurt = 0.4; for (i = 0; i < 4; i++) { sfx('clank', 1.5 - i * 0.2, 0.4 - i * 0.07); k.spark(L.x - d * (24 - i * 5), -24, 2, -PI / 2, 2, 60, 22, 21); yield 0.04; } k.play(L, 'sway', 0.4, 0, 1); k.go(L, home(S, L), 0.4, k.eIO); yield* back(S, A, 0.4); yield 0.36;
  });

  // ================================================================ FEINT against his GUARD

  // You do not cut him, you cut the nail. The empty sleeve comes down, goes three times round his arm, and at the other end is you
  add('F', 'nail', 'p', 'h', function* (c, A, L, d, S, k) {
    var r = { on: 0, turns: 0, sl: 10 }, n = { on: 0, x: 0, y: 0, a: 0 }, i, x = L.x;
    S.fx.front.push(function (g, ox, fy) {
      var a, b, i, u, s = L.flip ? -1 : 1, X, Y, e; if (n.on) seg(g, BO[5], n.x - ox - M.cos(n.a) * 4, fy + n.y - M.sin(n.a) * 4, n.x - ox + M.cos(n.a) * 4, fy + n.y + M.sin(n.a) * 4, 2);
      if (!r.on) return; b = pt(L, 11); a = pt(A, 16); e = pt(L, 2); X = b.x - ox; Y = fy + b.y;
      for (i = 0; i < r.turns * 9; i++) { u = i / 27; seg(g, i % 9 === 4 ? BO[4] : INK, X - s * (4 + u * 13) - 1, Y - 5 + (i % 9) * 1.2, X - s * (4 + u * 13) + 2, Y - 4 + (i % 9) * 1.2, 2); }
      for (i = 0; i <= 22; i++) { u = i / 22; seg(g, i % 5 === 1 ? ST[2] : INK, X - s * 6 + (a.x - ox - X + s * 6) * u, Y + (fy + a.y - Y) * u + M.sin(u * PI) * r.sl, X - s * 6 + (a.x - ox - X + s * 6) * u + 1, Y + 1 + (fy + a.y - Y) * u + M.sin(u * PI) * r.sl, 3); fill(g, BO[4], X - s * 6 + (a.x - ox - X + s * 6) * u, Y - 2 + (fy + a.y - Y) * u + M.sin(u * PI) * r.sl, 1, 1); }
    });
    near(S, 1.2); k.play(L, 'y_hwall'); sfx('clank', 0.6); k.play(A, 'tell_S', 0.16, 0, 3); k.go(A, x - d * 50, 0.18); yield 0.22; k.cut(A, 'feint', 0.08); yield 0.06; k.play(A, 'slide'); k.go(A, x - d * 21, 0.15, k.eLin); A.trail = 0.15; sfx('dash', 1.3); yield 0.12;
    S.st.top = 'p'; k.cut(A, 'slash2', 0.05); yield 0.05; sfx('clank', 2); sfx('tick', 1.4); k.spark(x, -25, 9, -PI / 2, 2, 150, 23, 22); n.on = 1; n.x = x; n.y = -26; tw(n, 'x', x + d * 34, 0.6, 'lin'); tw(n, 'y', -74, 0.3, 'out'); tw(n, 'a', 14, 0.6, 'lin'); k.hold(0.05); near(S, 1.35, x - d * 10); yield 0.1;
    r.on = 1; sfx('curtain', 1.4); k.play(L, 'y_htied'); A.flip = d < 0; k.play(A, 'catch', 0.1, 0, 1); for (i = 0; i < 3; i++) { tw(r, 'turns', i + 1, 0.07); k.go(A, x - d * (24 + i * 9), 0.08, k.eLin); sfx('string', 0.8 + i * 0.2, 0.6); sfx('whoosh_f', 1.2 + i * 0.1, 0.4); yield 0.08; if (i === 0) { tw(n, 'y', 0, 0.26, 'in'); } }
    A.flip = d > 0; k.play(A, 'heave', 0.14, 0, 1); tw(r, 'sl', 0, 0.08); k.go(A, x - d * 50, 0.12, k.eOut); sfx('yank', 0.7); yield 0.11; hit(c, S, -d); L.flip = d > 0; k.play(L, 'y_hdrawn', 0.09, 0, 1); k.play(A, 'heave', 0.1, 1, 2); near(S, 1.3, x - d * 26); sfx('clank', 1.8, 0.4); yield 0.1; yield* tableau(S, 0.34);
    n.on = 0; near(S, 1.1); A.flip = d < 0; tw(r, 'sl', 16, 0.1); yield 0.06; r.on = 0; k.play(A, 'land', 0.2); k.play(L, 'spin', 0.3, 0, 4); k.go(L, home(S, L), 0.34, k.eOut); sfx('curtain', 0.9, 0.7); L.skid = 0.3; yield* back(S, A, 0.34); yield 0.34; L.flip = L === S.V;
  });

  // Whoever is thrown a glove must pick it up. It is the custom. So you throw yours, and while he is down there you knight him: left, right
  add('F', 'glove', 'p', '', function* (c, A, L, d, S, k) {
    var w = { x: 0, y: 0, a: 0, on: 1 }, x = L.x, p, i, q = scratch(S, L, 3, 3, -9, 0, 2.6, 17);
    S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var X = w.x - ox, Y = fy + w.y, C = M.cos(w.a), s = M.sin(w.a), i; for (i = -4; i < 5; i++) seg(g, INK, X + C * i * 1.1, Y + s * i * 1.1, X + C * i * 1.1 - s, Y + s * i * 1.1 + C, 5); seg(g, WO[4], X - C * 3, Y - s * 3, X + C * 2, Y + s * 2, 3.4); for (i = -1; i < 2; i++) seg(g, WO[5], X + C * 2, Y + s * 2, X + C * 6 - s * i * 2.4, Y + s * 6 + C * i * 2.4, 1); });
    p = pt(A, 16); w.x = p.x; w.y = p.y; near(S, 1.2); k.play(L, 'y_hwall'); k.go(L, A.x + d * 58, 0.2); x = A.x + d * 58; k.play(A, 'y_hand', 0.2, 0, 1); sfx('clank', 0.5); sfx('curtain', 2, 0.4); yield 0.26; k.cut(A, 'kick', 0.001); k.play(A, 'hurl', 0.16, 2, 4); sfx('whoosh_f', 1.6, 0.6); tw(w, 'x', x - d * 13, 0.36, 'lin'); tw(w, 'y', -66, 0.18, 'out'); tw(w, 'a', d * 7, 0.36, 'lin'); yield 0.18; tw(w, 'y', -2, 0.18, 'in'); yield 0.19;
    w.a = d > 0 ? 0 : PI; sfx('plash', 0.7, 0.4); sfx('step', 1.6, 0.6); k.puff(w.x, 0, false); k.play(A, 'y_salute', 0.2, 0, 1); near(S, 1.45, x - d * 18); yield 0.3; k.play(L, 'y_hlook', 0.2, 0, 1); sfx('tick', 0.6); yield 0.3;
    k.play(L, 'y_hpick'); sfx('clank', 0.6); yield 0.42; sfx('step', 0.5); k.go(A, x - d * 54, 0.14, k.eIO); S.st.top = 'p'; k.play(A, 'y_knight', 0.44, 0, 3); yield 0.16; for (i = 0; i < 2; i++) { sfx('clank', 1.5 + i * 0.2, 0.7); k.spark(x, -29, 4, -PI / 2, 2, 70, 23, 22); if (i) break; yield 0.2; }
    hit(c, S, d); L.white = 8; k.play(L, 'y_hpick', 0, 2, 3); k.play(A, 'y_knight', 0.16, 4, 5); sfx('bell', 1.6, 0.4); tw(q, 'u', 1, 0.1); yield 0.14; yield* tableau(S, 0.34); near(S, 1.1); w.on = 0; k.play(L, 'rise', 0.3); sfx('clank', 0.8); yield 0.12; q.on = false; dust(S, L.x, -28, 7); yield* back(S, A); yield 0.2; k.play(L, 'stand', 0.1); k.go(L, home(S, L), 0.3, k.eIO); k.play(L, 'walk'); yield 0.3;
  });

  // ================================================================ the same from both. A wins, whoever that is; a tie that nobody wins is let go of (c.fire)

  // Two salutes, a step each, and an X before the palm of the judge so straight that it could be drawn
  add('SS', 'cross', 'x', '', function* (c, A, L, d, S, k) {
    var m = S.mid, w = { u: 0 }, i, D = A === S.P ? 27 : 37;
    S.fx.front.push(function (g, ox, fy) { if (w.u <= 0) return; chalk(g, m - ox - 22, fy - 16, m - ox + 22, fy - 66, 3.4, w.u, 31); chalk(g, m - ox + 22, fy - 16, m - ox - 22, fy - 66, 3.4, w.u, 32); });
    near(S, 1.05, m); k.play(A, 'y_salute', 0.24, 0, 1); k.play(L, 'y_salute', 0.24, 0, 1); k.go(A, m - d * 46, 0.2); k.go(L, m + d * 46, 0.2); sfx('draw', 0.9, 0.6); yield 0.44; sfx('tick', 0.5); k.play(A, 'tell_S', 0.12, 1, 3); k.play(L, 'tell_S', 0.12, 1, 3); yield 0.14; k.cut(A, 'strike', 0.08); k.cut(L, 'strike', 0.08); k.go(A, m - d * 24, 0.08, k.eIn); k.go(L, m + d * 24, 0.08, k.eIn); yield 0.08;
    k.play(A, 'lock'); k.play(L, 'lock'); H.clang(S, m, -40, 1.1); w.u = 1; sfx('clang', 0.6); sfx('clash_s', 0.8); near(S, 1.5, m); yield 0.03; yield* tableau(S, 0.4); w.u = 0; dust(S, m, -42, 14);
    for (i = 0; i < 5; i++) { k.spark(m, -40, 4, -PI / 2, 2.4, 150, 23, 22); A.x += d * 0.6; L.x += d * 0.6; sfx('clash_g', 0.5 + i * 0.05, 0.3); k.shake(0.6 + i * 0.2); yield 0.06; }
    if (!c.won) { c.fire(); k.play(A, 'skid', 0.3); k.play(L, 'skid', 0.3); k.go(A, m - d * 33, 0.3, k.eOut); k.go(L, m + d * 33, 0.3, k.eOut); yield 0.34; k.play(A, 'y_salute', 0.3, 0, 1); k.play(L, 'y_salute', 0.3, 0, 1); yield 0.3; return; }
    k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x + d * 8, 0.12); k.cut(A, 'pommel', 0.1); k.go(A, L.mx1 - d * D, 0.1, k.eIn); yield 0.1; hit(c, S, d); k.play(L, 'hit', 0.1, 1, 1); yield 0.03; yield* tableau(S, 0.25); near(S, 1.1); k.play(L, 'skid', 0.3); k.go(L, home(S, L), 0.3, k.eOut); L.skid = 0.3; yield* back(S, A); k.play(A, 'y_salute', 0.3, 0, 1); yield 0.32;
  });

  // Both bow. Who comes up first has lost: so both bow lower. And lower
  add('GG', 'lower', 'x', '', function* (c, A, L, d, S, k) {
    var m = S.mid, i, D = A === S.P ? 29 : 42; near(S, 1.15, m); k.go(A, m - d * 27, 0.2, k.eIO); k.go(L, m + d * 27, 0.2, k.eIO); k.play(A, 'y_salute', 0.2, 0, 1); k.play(L, 'y_salute', 0.2, 0, 1); yield 0.26;
    k.play(A, 'y_bow', 0.24, 0, 1); k.play(L, 'y_bow', 0.24, 0, 1); sfx('clank', 0.7, 0.5); sfx('curtain', 1.2, 0.4); near(S, 1.45, m); yield 0.46; sfx('tick', 0.7); L.soon = 0.1; k.play(L, 'y_deep', 0.2, 0, 0); sfx('clank', 0.6, 0.6); yield 0.3; k.play(A, 'y_deep', 0.24, 0, 1); sfx('curtain', 1, 0.4); near(S, 1.7, m); yield 0.36; k.play(L, 'y_deep', 0.2, 0, 1); sfx('clank', 0.45, 0.7); sfx('tick', 0.5); for (i = 0; i < 4; i++) { A.x += i & 1 ? 0.6 : -0.6; L.x += i & 1 ? -0.8 : 0.8; yield 0.07; }
    if (!c.won) { c.fire(); k.play(A, 'y_salute', 0.3, 0, 1); k.play(L, 'y_salute', 0.3, 0, 1); near(S, 1.1); yield 0.4; return; }
    k.play(L, 'y_bow', 0.2, 1, 0); yield 0.14; k.cut(A, 'uppercut', 0.08); k.go(A, L.x - d * D, 0.07, k.eIn); yield 0.08; hit(c, S, d); near(S, 1.35, m); k.play(L, 'bentback', 0.1, 0, 1); sfx('clang', 1.1); yield 0.03; yield* tableau(S, 0.3); near(S, 1.1); k.play(A, 'y_bow', 0.24, 0, 1); k.go(L, home(S, L), 0.36, k.eOut); k.play(L, 'stagger', 0.36); L.skid = 0.3; yield 0.34; yield* back(S, A); yield 0.24;
  });

  // Both wait. The witnesses hold their lights still. Then the lights are out, and when they come back one of the two has been touched
  add('FF', 'witness', 'x', '', function* (c, A, L, d, S, k) {
    var m = S.mid, o = S.o, i, dm = o.dim || 0, w = { k: 0, u: 0 }, D = A === S.P ? 40 : 50, q = scratch(S, L, 6, 2, -5, -10, 2.8, 41);
    S.fx.front.push(function (g, ox, fy) { if (w.k > 0) { fill(g, INK, 0, 0, 180, 700); if (w.u > 0) for (var i = 0; i < 26; i++) fill(g, i % 5 ? BO[5] : BO[3], 90 - 84 * w.u + h(i, 1, 51) * 20, fy - 34 + (i - 13) * 0.5 - (h(i, 2, 51) - 0.5) * 3 - 12 * h(i >> 3, 3, 51), 168 * w.u - h(i, 4, 51) * 60, 1); } });
    near(S, 1.2, m); k.play(A, 'y_salute', 0.24, 0, 1); k.play(L, 'y_salute', 0.24, 0, 1); k.go(A, m - d * 35, 0.2, k.eIO); k.go(L, m + d * 35, 0.2, k.eIO); yield 0.4; for (i = 0; i < 5; i++) { tw(o, 'dim', i & 1 ? dm : 0.4 + i * 0.12, 0.08); sfx('candle_out', 1.2 - i * 0.1, 0.3); if (i === 2) near(S, 1.4, m); yield 0.11; }
    o.dim = 1; w.k = 1; sfx('silence', 1, 1); yield 0.24; if (!c.won) { c.fire(); w.k = 0; tw(o, 'dim', dm, 0.4); k.play(A, 'y_bow', 0.3, 0, 1); k.play(L, 'y_bow', 0.3, 0, 1); yield 0.5; return; }
    w.u = 0.1; tw(w, 'u', 1, 0.05); sfx('cut_big', 1.1); yield 0.1; k.halt(A); k.halt(L); L.x = L.px = m + d * 12; A.x = A.px = L.x - d * D; k.pose(A, 'thrust', 2); A.haste = 0; k.play(L, 'y_hstiff'); w.k = 0; S.st.top = A === S.P ? 'p' : 'r'; hit(c, S, d); near(S, 1.6, m); tw(o, 'dim', dm, 0.5); q.u = 1; yield 0.02; yield* tableau(S, 0.36);
    A.haste = 1; near(S, 1.1); k.play(L, 'kneel', 0.26); sfx('step', 0.5); k.play(A, 'land', 0.2); yield 0.34; q.on = false; dust(S, L.x, -20, 7); yield* back(S, A); k.play(L, 'rise', 0.26); yield 0.24; k.go(L, home(S, L), 0.26, k.eIO); yield 0.2;
  });

  // ================================================================ THE LAST BLOW: the one that makes your word true. He is left standing, and the hand above him has seen it (oath_deeds.js, kneel)
  function last(cell, id, fn) {
    [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d, S, k) {
      var set = S.settle, m = S.mid; S.st.top = 'p'; near(S, 1, m); k.play(A, 'y_salute', 0.3, 0, 1); k.play(L, 'y_salute', 0.3, 0, 1); k.go(A, m - d * 44, 0.36, k.eIO); k.go(L, m + d * 34, 0.36, k.eIO); try { if (R.Audio.duck) R.Audio.duck(0, 2.4); } catch (e) { /* no music to hold */ } sfx('draw', 0.8, 0.6); yield 0.5; sfx('stone', 0.35, 0.3);
      yield* fn(c, A, L, d, S, k, m); S.settle = function* () { S.settle = set; S.over = 'p'; };
    }); });
  }
  // the room in ink: bone, two black bodies, a line of floor
  function ink(S, on) { if (on) { S.P.tint = S.V.tint = INK; S.fx.ink = 1; } else { S.P.tint = S.V.tint = 0; S.fx.ink = 0; } }
  function paper(S) { S.fx.ink = 0; S.fx.back.push(function (g, ox, fy) { if (!S.fx.ink) return; var i, y; fill(g, BO[5], 0, 0, 180, 700); for (i = 0; i < 40; i++) { y = h(i, 1, 61) * fy; fill(g, BO[4], h(i, 2, 61) * 160 - 10, y, 20 + 50 * h(i, 3, 61), 1); } fill(g, INK, 0, fy, 180, 300); for (i = 0; i < 30; i++) fill(g, INK, h(i, 4, 61) * 180, fy - 1, 8, 1); }); }

  // One step. One cut. The sword is back before anybody has seen it
  last('S', 'onestep', function* (c, A, L, d, S, k, m) {
    var q = scratch(S, L, 8, 4, -7, -17, 3.4, 71); paper(S); k.play(A, 'sheathe7', 0.4); k.play(L, 'y_hwall'); sfx('clank', 0.5); yield 0.42; k.play(A, 'y_hilt', 0.24, 0, 1); near(S, 1.35, m); sfx('tick', 0.5); yield 0.4; sfx('tick', 0.45); sfx('silence', 1, 1); yield 0.36;
    k.pose(A, 'iaidraw', 3); A.x = A.px = L.x - d * 32; ink(S, 1); sfx('cut_big', 0.8); k.line(L.x - d * 44, -8, L.x + d * 30, -62, 6, 0.14); yield 0.07; ink(S, 0); k.play(A, 'y_quiet'); A.x = A.px = L.x - d * 32; yield 0.3; sfx('lock', 1.3); sfx('clank', 1.9, 0.5); yield 0.1;
    hit(c, S, d); k.play(L, 'y_hstiff'); tw(q, 'u', 1, 0.3); sfx('string', 0.6, 0.8); yield 0.24; yield* tableau(S, 0.4); dust(S, L.x, -20, 14); k.play(L, 'y_hlook', 0.5, 0, 1); k.play(A, 'y_quiet'); sfx('clank', 0.4, 0.7); near(S, 1.1, m); yield 0.5;
  });

  // The whole man behind one fist, at a run. You hold up an empty hand. It stops there; and since it is there, you write on it
  last('G', 'emptyhand', function* (c, A, L, d, S, k, m) {
    var i, x = A.x, q = { u: 0 }, w = { k: 0 };
    S.fx.back.push(function (g, ox, fy) { if (w.k <= 0) return; for (var i = 0; i < 34; i++) { var a = (h(i, 1, 81) - 0.5) * 1.7, r = 26 + 110 * w.k * (0.4 + h(i, 2, 81)), X = x - ox + d * 14, Y = fy - 20; seg(g, i % 4 ? BO[5] : BO[3], X - d * M.cos(a) * r, Y + M.sin(a) * r, X - d * M.cos(a) * (r + 22 * (1 - w.k)), Y + M.sin(a) * (r + 22 * (1 - w.k)), i % 4 ? 1 : 2); } });
    k.play(L, 'y_hout', 0.3, 0, 0); k.go(L, m + d * 82, 0.3, k.eIO); k.play(A, 'sheathe7', 0.3); sfx('clank', 0.4); yield 0.36; k.play(A, 'y_quiet'); k.play(L, 'sprint'); L.trail = 0.5; k.go(L, x + d * 82, 0.34, k.eIn); for (i = 0; i < 4; i++) { sfx('step', 0.45 + i * 0.05); k.shake(0.8 + i * 0.5); k.puff(L.x, d * 40, true); yield 0.07; }
    k.play(A, 'y_hand', 0.08, 0, 1); near(S, 1.5, x + d * 16); k.cut(L, 'y_hout', 0.06); k.go(L, x + d * 75, 0.06, k.eIn); S.st.top = 'r'; yield 0.06; w.k = 0.01; tw(w, 'k', 1, 0.45, 'out'); sfx('door_burst', 0.6); sfx('gust', 0.5); k.shake(6); k.hold(0.08); k.puff(x, -d * 90, true); k.puff(x - d * 14, -d * 90, true); H.stone(S, x - d * 60, -8, 16, -d); A.skid = 0.3; k.go(A, x - d * 2, 0.2); yield 0.4; w.k = 0; sfx('silence', 1, 1); yield 0.3;
    S.fx.front.push(function (g, ox, fy) { if (q.u > 0) { var X = L.x - ox - d * 54; chalk(g, X, fy - 44, X - d * 2, fy - 30, 3, q.u, 83); } }); H.jump(S, 1.95, x + d * 14); S.st.top = 'p'; k.play(A, 'y_tap', 0.1, 1, 1); yield 0.16; hit(c, S, d); k.play(L, 'y_hout', 0, 2, 3); tw(q, 'u', 1, 0.24); sfx('string', 1.7, 0.6); dust(S, x + d * 18, -22, 8, 0.4); yield 0.26; yield* tableau(S, 0.36);
    H.loose(S, 1.15); k.play(A, 'y_quiet'); k.play(L, 'y_hstiff', 0.4); sfx('clank', 0.6); yield 0.3; q.u = 0; k.play(L, 'y_hlook', 0.4, 0, 1); yield 0.36;
  });

  // He is a wall. You salute the wall, turn round and walk away from it. It is a while before he looks down at himself
  last('F', 'written', function* (c, A, L, d, S, k, m) {
    var q = scratch(S, L, 7, 5, -7, -18, 3.4, 91), i, x; k.play(L, 'y_hwall'); near(S, 1.3, m); yield 0.24; k.play(A, 'sprint'); k.go(A, L.x - d * 30, 0.16, k.eIn); yield 0.13; k.cut(A, 'spincut', 0.07); yield 0.06; paper(S); ink(S, 1); k.line(L.x - d * 30, -58, L.x + d * 26, -10, 4, 0.1); yield 0.05; ink(S, 0); sfx('whoosh_f', 1.6, 0.4); k.play(A, 'y_salute', 0.1, 0, 1); A.x = A.px = L.x - d * 38; yield 0.36;
    A.flip = d > 0; k.play(A, 'walk'); x = A.x - d * 30; k.go(A, x, 0.75, k.eLin); for (i = 0; i < 3; i++) { sfx('step', 0.9 + i * 0.03, 0.5); yield 0.25; } k.play(A, 'sheathe7', 0.44); near(S, 1.6, m + d * 8); sfx('tick', 0.5); yield 0.44; sfx('lock', 1.4); yield 0.06;
    hit(c, S, d); L.flip = d > 0; k.play(L, 'y_hstiff'); tw(q, 'u', 1, 0.34); sfx('string', 0.6, 0.8); yield 0.3; yield* tableau(S, 0.3); k.play(L, 'y_hlook', 0.4, 0, 1); k.play(A, 'y_quiet'); sfx('clank', 0.45, 0.7); dust(S, L.x, -20, 12); near(S, 1.1, m); yield 0.6; A.flip = d < 0;
  });

  // ================================================================ hands painted large, for the deeds (the wet brush of draught_deeds.js)
  //   hand(q): x y the wrist, a its way, s its size, d 1 -1 on which side the thumb is, m five tones, f four fingers [angle, length, bend], th the thumb the same or null, box: joints of plate, not of flesh
  function brush() { return R.Draught && R.Draught.brush; }
  function finger(B, x, y, a, l, b, r, m, sd, box, s) {
    var c = [], j, X, Y, K = [0.42, 0.32, 0.26], A0 = a; for (j = 0; j < 3; j++) { X = x + M.cos(a) * l * K[j]; Y = y + M.sin(a) * l * K[j]; c.push(x, y, r * (box ? 1.02 : [1.06, 1, 0.9][j]), X, Y, r * (box ? 0.96 : [1.02, 0.92, 0.74][j])); x = X; y = Y; a += b; }
    if (box) for (j = 0; j < 3; j++) B.limb(c.slice(j * 6, j * 6 + 6), m, { seed: sd + j * 3, dry: 0.7 }); else B.limb(c, m, { seed: sd, dry: 0.6 });
    a = A0; for (j = 1; j < 3; j++) { a = M.atan2(c[j * 6 + 4] - c[j * 6 + 1], c[j * 6 + 3] - c[j * 6]); B.dash(c[j * 6] - M.sin(a) * r * 0.8, c[j * 6 + 1] + M.cos(a) * r * 0.8, c[j * 6] + M.sin(a) * r * 0.8, c[j * 6 + 1] - M.cos(a) * r * 0.8, box ? 2 : 1, m[box ? 0 : 1], 0.05, sd + j); } return [x, y, a - b];
  }
  function hand(q) {
    var B = brush(), c = M.cos(q.a), s = M.sin(q.a), e = q.s, i, w, l, t, x, y, T = []; if (!B) return T;
    if (q.th) { t = q.a + q.th[0] * q.d; x = q.x + c * 6 * e + s * 7 * e * q.d; y = q.y + s * 6 * e - c * 7 * e * q.d; finger(B, x, y, t, 27 * q.th[1] * e, q.th[2] * q.d, 4.6 * e, q.m, q.seed + 31, q.box, e); }
    B.limb([q.x, q.y, 7 * e, q.x + c * 14 * e + s * 7 * e, q.y + s * 14 * e - c * 7 * e, 6.4 * e, q.x, q.y, 7 * e, q.x + c * 14 * e - s * 7 * e, q.y + s * 14 * e + c * 7 * e, 6.4 * e, q.x + c * 7 * e, q.y + s * 7 * e, 8.4 * e, q.x + c * 14 * e, q.y + s * 14 * e, 7 * e], q.m, { seed: q.seed + 40, k: 4 * e, dry: 0.6 });
    for (i = 3; i >= 0; i--) { l = [17, 19, 18.4, 15.4][i] * e; w = (1.5 - i) * 6 * e * q.d; if (q.f[i] && q.f[i][1] > 0.05) T[i] = finger(B, q.x + c * l + s * w, q.y + s * l - c * w, q.a + q.f[i][0] * q.d, [22, 26, 24, 19][i] * q.f[i][1] * e, q.f[i][2] * q.d, [4, 4.2, 4, 3.5][i] * e, q.m, q.seed + i * 5, q.box, e); } return T;
  }
  (function (q) { var k; for (k in q) Y[k] = q[k]; })({ fill: fill, seg: seg, chalk: chalk, pt: pt, brush: brush, finger: finger, hand: hand, kit: kit });
})(globalThis.RIVAL = globalThis.RIVAL || {});
