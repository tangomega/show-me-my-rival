// SHOW ME MY RIVAL 2.0 - the end of the Penance. Coroutines on the stage S (_fort.js, F.on).
//   kneel    S.o.end 'penance': your last stone goes, it rolls for a long time, your bar falls, you stand up straight for the first time. He counts his own, and his knees go
//            by health: he is down already; you put your own yoke on the step. Then you walk up
//   break    red.    you go down for the stone that rolled away, drag it up the stair and hang it on his yoke, too
//   letup    gold.   you lift the beam off his neck. It is heavier than you thought. It goes down the stair, both listen until it is quiet, he stands up straight
//   betray   violet. the same beam, the same gold; he breathes in and looks up. You put it down again
// Q = S.pn: what is drawn besides the two bodies, as long as this fight is on the stage. Q.eye: the picture from near (nape, beam, mask, your hands) instead of everything else.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, D = R.Penance = R.Penance || {}, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood, CL = PR.cloth, SL = PR.steel, SO = PR.stone, ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, G = R.Rig7, P7 = G.POSE.player, V7 = G.POSE.rival, K = R.Grit.kit, KS = ['S', 'G', 'F'];      // this file is read before penance_yours.js, which fills D
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function iron(v, p) { D.iron(v, p); }
  function away(n, p, v) { D.away(n, p, v); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 5; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function breath(v, p) { sfx('gust', p || 1.6, v || 0.25); }

  // ================================================================ poses
  var E0 = { l: 0, in: 2, s: 205 };
  function y(p) { return mix(p, E0); }
  // you: bent under the bar; up, joint by joint, until there is no more of you to go up; and there you stay, breathing
  clip('pn_bent', [700, 700], { loop: true, fast: 0.12 }, null, [y({ h: [-3, 9], n: [4, 16], b: -2, f: [5, 0], g: [-7, 0], a: [9, 15], e: 1, o: [-6, 16], oe: 1, fg: 1, r: -26 }), y({ h: [-3, 8.8], n: [4.2, 15.4], b: -2.2, f: [5, 0], g: [-7, 0], a: [9, 14.4], e: 1, o: [-6, 15.4], oe: 1, fg: 1, r: -30 })]);
  clip('pn_straight', [360, 380, 420, 520], { fast: 0.16 }, null, [y({ h: [-3, 9.4], n: [3, 17], b: -1.6, f: [5, 0], g: [-6, 0], a: [6, 9], o: [-5, 9], fg: 1, r: -30 }), y({ h: [-2, 11], n: [1.6, 19.6], b: -0.6, f: [4, 0], g: [-5, 0], a: [4, 9], o: [-5, 9], fg: 1, r: -18 }), y({ h: [-0.6, 12.4], n: [0, 22], b: 0.8, f: [3, 0], g: [-3, 0], a: [6, 11], o: [-7, 11], fg: 1, r: 10 }), y({ h: [0, 13.4], n: [-0.6, 24], b: 1.2, f: [2, 0], g: [-2, 0], a: [8, 14], o: [-9, 14], fg: 1, r: 26 })]);
  // the one long pull: from the bent back to the full height, the arms last
  clip('pn_unfold', [120, 420, 360, 380], { fast: 0.14 }, null, [y({ h: [-3, 8.4], n: [4.4, 14.6], b: -2.4, f: [4, 0], g: [-6, 0], a: [8, 8], o: [-4, 8], fg: 1, r: -36 }), y({ h: [-2, 11], n: [2.6, 19], b: -1.2, f: [3.4, 0], g: [-4.4, 0], a: [6, 9], o: [-5, 9], fg: 1, r: -26 }), y({ h: [-0.4, 13], n: [0, 23], b: 0.8, f: [2.4, 0], g: [-2.6, 0], a: [5, 10], o: [-6, 10], fg: 1, r: 8 }), y({ h: [0, 13.6], n: [-0.8, 24.4], b: 1.6, f: [2, 0], g: [-2.2, 0], a: [9, 13], o: [-10, 13], fg: 1, r: 26 })]);
  clip('pn_tallp', [900, 900], { loop: true, fast: 0.3 }, null, [y({ h: [0, 13.2], n: [0, 23.6], b: 0.6, f: [2, 0], g: [-2.4, 0], a: [4, 11], o: [-5, 11], fg: 1, r: 6 }), y({ h: [0, 13], n: [0, 23], b: 0.2, f: [2, 0], g: [-2.4, 0], a: [4, 10.6], o: [-5, 10.6], fg: 1, r: 0 })]);
  // he: how many are left? One hand goes along the chains. Then his knees
  clip('pn_regard', [500, 700], { fast: 0.16 }, [{ h: [-2, 12.4], n: [4, 22], b: -1.4, f: [6, 0], g: [-7, 0], a: [12, 19], o: [-6, 19], fg: 1, r: 6 }, { h: [-2, 12.4], n: [4, 22], b: -1.4, f: [6, 0], g: [-7, 0], a: [12, 19], o: [-6, 19], fg: 1, r: 10 }]);
  clip('pn_give', [130, 120, 300], { contact: 2, snap: [0.3, 0.3, 0], fast: 0.06 }, [{ h: [-3, 9.6], n: [4, 18.6], b: -2, f: [5, 0], g: [-8, 1], a: [12, 16], o: [-6, 17], fg: 1, r: -10 }, { h: [-5, 7.4], n: [3, 16], b: -2, f: [1, 0], g: [-13, 1], a: [12, 14], o: [-6, 14], fg: 1, r: -20 }, { h: [-6, 5.4], n: [3.4, 11.8], b: -3, f: [-11, 0], g: [-14, 0], a: [12, 10], o: [-6, 11], fg: 1, r: -44 }]);
  clip('pn_sink', [200, 360, 300, 160, 260], { contact: 3, snap: [0, 0, 0, 0.4, 0], fast: 0.1 }, [{ h: [-2, 13], n: [4.6, 22], b: -1.6, f: [6, 0], g: [-7, 0], a: [14, 17], o: [-6, 19], fg: 1, r: -22 }, { h: [-2, 11.6], n: [5, 19.6], b: -2, f: [6, 0], g: [-8, 0], a: [10, 9], o: [-6, 17], fg: 1, r: -40 }, { h: [-4, 9], n: [4.6, 16.4], b: -2.4, f: [4, 0], g: [-11, 0.6], a: [12, 14], o: [-6, 14.6], fg: 1, r: -30 }, { h: [-6, 5.4], n: [3.6, 11.4], b: -3, f: [-11, 0], g: [-14, 0], a: [12, 9.6], o: [-6, 10.6], fg: 1, r: -46 }, { h: [-6, 5.8], n: [2.6, 14], b: -2.3, f: [-11, 0], g: [-14, 0], a: [12, 12], o: [-6, 13], fg: 1, r: -30 }]);
  clip('pn_lookup', [700, 500], { loop: true, fast: 0.2 }, [{ h: [-6, 6], n: [2, 15], b: -1.8, f: [-11, 0], g: [-14, 0], a: [12, 13], o: [-6, 14], fg: 1, r: 14 }, { h: [-6, 5.8], n: [2.2, 14.6], b: -2, f: [-11, 0], g: [-14, 0], a: [12, 12.6], o: [-6, 13.6], fg: 1, r: 8 }]);
  clip('pn_finger', [500, 300, 300, 600], { fast: 0.12 }, [{ h: [-6, 5.8], n: [2.4, 14], b: -2.2, f: [-11, 0], g: [-14, 0], a: [13, 8], o: [-6, 13], fg: 1, r: -34 }, { h: [-6, 5.8], n: [2.6, 13.6], b: -2.3, f: [-11, 0], g: [-14, 0], a: [14.4, 5], o: [-6, 13], fg: 1, r: -40 }, { h: [-6, 5.8], n: [2.6, 13.8], b: -2.3, f: [-11, 0], g: [-14, 0], a: [12.6, 5.4], o: [-6, 13], fg: 1, r: -40 }, { h: [-6, 5.8], n: [2.4, 14.2], b: -2.2, f: [-11, 0], g: [-14, 0], a: [12, 12], o: [-6, 13], fg: 1, r: -28 }]);
  // flat under it, the mask on the step; and one breath that has no room
  clip('pn_low', [120, 900, 900], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [-6, 5], n: [5, 10], b: -3, f: [-9, 0], g: [-15, 0], a: [13, 6], o: [-3, 8], fg: 1, r: -50 }, { h: [-7, 5], n: [6, 5.6], b: -3.4, f: [-10, 0], g: [-16, 0], a: [15, 1], o: [8, 1], of: 1, fg: 1, r: -58 }, { h: [-7, 5.2], n: [6, 6.6], b: -3.2, f: [-10, 0], g: [-16, 0], a: [15, 1], o: [8, 1], of: 1, fg: 1, r: -52 }]);
  // without it: the first breath, and then up, and up, and up
  clip('pn_breathe', [260, 700], { fast: 0.14 }, [{ h: [-6, 6], n: [1, 16], b: -0.8, f: [-11, 0], g: [-14, 0], a: [6, 6], o: [-8, 7], fg: 1, r: 0 }, { h: [-6, 6.6], n: [-2, 18.2], b: 1.8, f: [-11, 0], g: [-14, 0], a: [4, 6], o: [-10, 7], fg: 1, r: 26 }]);
  clip('pn_hark', [900, 900], { loop: true, fast: 0.2 }, [{ h: [-6, 6], n: [0, 16.6], b: 0, f: [-11, 0], g: [-14, 0], a: [6, 5], o: [-9, 6], fg: 1, r: -8 }, { h: [-6, 6], n: [0.6, 16.4], b: -0.2, f: [-11, 0], g: [-14, 0], a: [6, 4.8], o: [-9, 6], fg: 1, r: -16 }], [y({ h: [-1, 10.6], n: [1.6, 19.4], b: -0.6, f: [5, 0], g: [-5, 0], a: [-4, 9], o: [7, 21], oe: 1, of: 1, fg: 1, r: -8 }), y({ h: [-1, 10.6], n: [2, 19.2], b: -0.8, f: [5, 0], g: [-5, 0], a: [-4, 9], o: [7, 21], oe: 1, of: 1, fg: 1, r: -14 })]);
  clip('pn_rise', [340, 380, 420, 460, 600], { fast: 0.16 }, [{ h: [-5, 6.6], n: [2, 15.6], b: -1.4, f: [5, 0], g: [-11, 0], a: [7, 9], o: [-8, 8], of: 0, fg: 1, r: -14 }, { h: [-3, 11], n: [4, 20], b: -1.8, f: [5, 0], g: [-8, 0], a: [9, 10], o: [-7, 11], fg: 1, r: -26 }, { h: [-1, 14.4], n: [3, 24], b: -1, f: [4, 0], g: [-5, 0], a: [7, 11], o: [-7, 12], fg: 1, r: -20 }, { h: [0, 17], n: [0, 28.6], b: 0.8, f: [3, 0], g: [-3, 0], a: [6, 13], o: [-8, 13], fg: 1, r: 6 }, { h: [0, 18.4], n: [-0.6, 31.4], b: 1.2, f: [1.6, 0], g: [-1.6, 0], a: [8, 16], o: [-10, 16], fg: 1, r: 24 }]);
  clip('pn_tallv', [1000, 1000], { loop: true, fast: 0.3 }, [{ h: [0, 18.2], n: [0, 31], b: 0.4, f: [1.8, 0], g: [-1.8, 0], a: [4, 14], o: [-5, 14], fg: 1, r: 2 }, { h: [0, 18], n: [0.4, 30.4], b: 0.1, f: [1.8, 0], g: [-1.8, 0], a: [4, 13.6], o: [-5, 13.6], fg: 1, r: -6 }]);
  // you with something far too heavy: hands under it, nothing moves, all of you, and there it is
  clip('pn_take', [200, 300, 260, 260, 500], { fast: 0.1 }, null, [y({ h: [-5, 6], n: [2, 14], b: -1.4, f: [5, 0], g: [-10, 0], a: [11, 12], o: [12, 12.6], of: 1, r: -14 }), y({ h: [-6, 6], n: [-1, 14.6], b: 0.6, f: [5, 0], g: [-9, 0], a: [11, 12.4], o: [12, 13], of: 1, r: 8 }), y({ h: [-7, 6.4], n: [-4, 15], b: 1.4, f: [5, 0], g: [-8, 0], a: [10, 14], o: [11, 14.6], of: 1, r: 18 }), y({ h: [-3, 9.6], n: [-3, 18.4], b: 1.4, f: [5, 0], g: [-7, 0], a: [9, 19], o: [10, 19.6], of: 1, e: 1, r: 14 }), y({ h: [-2, 10], n: [-3, 19], b: 1.4, f: [5, 0], g: [-7, 0], a: [8, 22], o: [9, 22.6], of: 1, e: 1, oe: 1, r: 14 })]);
  clip('pn_cast', [140, 100, 420], { contact: 1, snap: [0.4, 0, 0], fast: 0.06 }, null, [y({ h: [0, 10], n: [3, 19], b: 0, f: [6, 0], g: [-6, 0], a: [8, 25], e: 1, o: [6, 26], oe: 1, of: 1, r: 6 }), y({ h: [-2, 9], n: [-5, 17], b: 0, f: [5, 0], g: [-8, 0], a: [-8, 22], e: 1, o: [-10, 20], oe: 1, r: 0 }), y({ h: [-3, 9], n: [-5, 16.6], b: -0.6, f: [5, 0], g: [-8, 0], a: [-11, 13], o: [-13, 12], r: -10 })]);
  // pressing it down again, with straight arms
  clip('pn_press', [240, 500, 900], { fast: 0.1 }, null, [y({ h: [-3, 9.6], n: [-1, 18.6], b: 0.6, f: [5, 0], g: [-8, 0], a: [9, 21], o: [10, 21.6], of: 1, e: 1, r: 4 }), y({ h: [-2, 9.6], n: [3, 17.6], b: -1.2, f: [4, 0], g: [-9, 0], a: [11, 14], o: [12, 14.4], of: 1, r: -18 }), y({ h: [-1, 9.6], n: [6, 16.4], b: -1.8, f: [3, 0], g: [-10, 0], a: [12, 9], o: [13, 9.4], of: 1, r: -34 })]);
  // the stone comes up behind you on its chain, step by step
  clip('pn_drag', [220, 200, 220, 200], { loop: true, fast: 0.1 }, null, [y({ h: [0, 8.6], n: [6.6, 14.6], b: -1, f: [8, 0], g: [-10, 0], a: [1, 15], o: [3, 13], of: 1, r: -20 }), y({ h: [1, 9.6], n: [7, 16], b: -0.8, f: [2, 0], g: [-3, 3], a: [1, 16], o: [3, 14], of: 1, r: -14 }), y({ h: [0, 8.6], n: [6.6, 14.6], b: -1, g: [8, 0], f: [-10, 0], a: [1, 15], o: [3, 13], of: 1, r: -20 }), y({ h: [1, 9.6], n: [7, 16], b: -0.8, g: [2, 0], f: [-3, 3], a: [1, 16], o: [3, 14], of: 1, r: -14 })]);
  clip('pn_hook', [200, 200, 600], { contact: 1, fast: 0.08 }, null, [y({ h: [-3, 7], n: [0, 15], b: 0, f: [5, 0], g: [-8, 0], a: [9, 9], o: [10, 8], of: 1, r: -8 }), y({ h: [-1, 10], n: [2, 18.4], b: 0, f: [5, 0], g: [-7, 0], a: [12, 17], o: [13, 15], of: 1, r: -8 }), y({ h: [-1, 10.4], n: [0, 19.2], b: 0, f: [4, 0], g: [-6, 0], a: [7, 11], o: [8, 11], of: 1, r: -20 })]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.pn, f0, b0;
    if (!Q || Q.o !== S.o) Q = S.pn = { o: S.o, eye: null, bar: null, his: null, lump: null, more: 0, t: 0 };
    function mine() { return R.Scenes.nfight.stage === S && S.pn === Q; }
    if (!Q.f || st.front !== Q.f) { f0 = st.front && st.front !== Q.f ? st.front : null; Q.f = st.front = function (g, ox, fy) { if (f0) f0(g, ox, fy); if (mine()) front(S, Q, g, ox, fy); }; }
    if (!Q.b || st.behind !== Q.b) { b0 = st.behind && st.behind !== Q.b ? st.behind : null; Q.b = st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); if (mine()) back(S, Q, g, ox, fy); }; }
    return Q;
  }
  function back(S, Q, g, ox, fy) {
    var b = Q.bar; if (b) D.yoke(g, b.x - ox, fy + b.y, b.a, b.stones, null, 'p');
    if (Q.lump && !Q.lump.near) stone(S, Q.lump, g, ox, fy);
  }
  function stone(S, l, g, ox, fy) { if (l.to) { var p = D.pt(l.to, l.to === S.P ? 11 : 2); D.chain(g, p.x - ox + (l.dx || 0), fy + p.y + (l.dy || 0), l.x - ox, fy + l.y - 6, l.sag || 0); } D.marked(g, l.x - ox, fy + l.y, l.kind, l.a || 0, 11); }
  function front(S, Q, g, ox, fy) {
    if (Q.eye) { view(S, Q.eye, g); return; }
    var b = Q.his; if (b) D.yoke(g, b.x - ox, fy + b.y, b.a, b.stones, null, 'r');
    if (Q.lump && Q.lump.near) stone(S, Q.lump, g, ox, fy);
  }
  function dye(deed, x, yy, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = yy; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ from near. He kneels before you; the beam lies across the whole picture on his nape; the mask hangs under it; your two hands
  // E: beam 0..1 of the height, lift (pixels it is off his neck), head 0 hangs .. 1 looks at you, chest 0..1 he breathes in, hands 0..1 (they come from below and take hold), press 0..1 (from above), tilt, hook 0..1 (your one hand brings the stone), n his stones, hue
  var W = 180, BLACK = [INK, INK, INK, SL[1], SL[3]], WOODEN = [INK, INK, SO[1], SO[3], BO[3]], TAN = [INK, WO[2], WO[4], WO[5], BO[4]], BROWN = [INK, WO[1], WO[2], WO[3], WO[4]], LINEN = [INK, BO[1], BO[2], BO[3], BO[4]], PIC = {};
  function brush() { return R.Draught && R.Draught.brush; }
  // the stair behind him, seen from below: treads that get narrower and go out
  function sky(v, HH) {
    var k = v + ':' + HH, top = HH * 0.1; if (PIC[k]) return PIC[k];
    var at = [], yy = HH * 1.02, s = 34, i; for (i = 0; yy > top && i < 30; i++) { at.push(yy); yy -= s; s = M.max(7, s * 0.885); } at.push(yy);
    return (PIC[k] = K.sheet(W, HH, function (x, y0) {
      for (var i = 0; i < at.length && at[i] > y0 + 2.4 * K.big(x, i * 40, 26) - 1 + 5 * M.exp(-(x - 90) * (x - 90) / 1500); i++); if (!i) i = 1; if (i >= at.length) return 0;
      var b = at[i - 1], t = at[i] || top, u = (b - y0) / M.max(4, b - t), n = K.st((x * 2 + v * 31) >> 1, M.round(y0 * 1.4) + v * 17), f = K.fl(x + v * 17, y0), far = i / at.length, e = M.abs(x - 90) / 90;
      if (h(i, M.floor((x + i * 13) / 38), 91) > 0.55 && M.abs(K.md(x + i * 13, 38) - 2 - f * 2) < 0.8) return 0;
      if (u < 0.34) return n > 0.8 && far < 0.5 ? 1 : 0; if (u < 0.44) return n > 0.3 ? (far < 0.6 ? 6 : 5) : 3; far += e * e * 0.5; return far > 0.95 ? (n > 0.6 ? 1 : 0) : n < 0.16 + far * 0.4 ? 2 : n < 0.3 + far * 0.55 ? 3 : far > 0.6 ? 4 : f > 0.8 ? 6 : 5;
    }));
  }
  function redCol(U, V) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? -1 : U > 0.7 ? CL[2] : U < 0.24 ? CL[5] : (V * 23 + U * 5 | 0) % 5 === 0 ? CL[3] : CL[4]; }
  function mask(B, X, Y, s, up, clk) {
    var A = 14.6 * s, Bb = (17 + 3 * up) * s, x, yy, a, b, e, v, w, i, f, q = (1 - up); clk = R.Grit.beat() % 3 * 41;
    for (yy = M.floor(-Bb - 2); yy <= Bb + 2; yy++) for (x = M.floor(-A - 3); x <= A + 3; x++) {
      b = yy / Bb; a = x / (A * (b > 0 ? 1 - 0.36 * b * b : 1 - 0.1 * b * b)); e = (M.sqrt(a * a + b * b) - 1) * A + (K.fl(x + 60 + clk, yy + 60) - 0.5) * 1.5; if (e > 1.8) continue; v = B.along(x * 2 + yy + clk + 90, yy * 2 - x + 70); if (e > (x < 0 && v > 0.55 ? 0.6 : -0.8)) { B.dot(X + x, Y + yy, INK); continue; }
      w = -a * 0.5 - b * (0.3 + 0.5 * q) + (v - 0.5) * 0.8 + 0.1; B.dot(X + x, Y + yy, w > -0.12 ? BO[5] : w > -0.46 ? BO[4] : w > -0.72 ? BO[3] : BO[2]);
    }
    f = (2 + 9 * q) * s;                       // bowed: the face lies low on it, the eyes are lines
    for (i = -1; i < 2; i += 2) { a = X + i * 6 * s; b = Y - 5 * s + f; B.dash(a - 4 * s, b + (0.8 - q * 1.6) * s * -i, a + 4 * s, b + 0.4 * s * i, (1.1 + 1.5 * up) * s, INK, 0, i + 5); if (up > 0.6) B.dash(a, b, a, b + 2.4 * s, 2 * s, INK, 0, i + 6); }
    B.dash(X + 0.8 * s, Y - 1 * s + f, X + 1 * s, Y + 3 * s + f * 0.8, 1.2, BO[2], 0, 3); B.dash(X - 3 * s, Y + 8 * s + f * 0.5, X + 3 * s, Y + 8 * s + f * 0.5, 1.3, BO[1], 0, 9); B.dash(X + 8 * s, Y - 14 * s, X + 5 * s, Y - 4 * s, 1, BO[1], 0.2, 12);
  }
  function grab(B, x, yb, dir, HH, u, press) {        // one hand of yours. It comes from below; four knuckled fingers over the beam
    var yy = yb + (1 - u) * 150, i, fx, l, o = press ? -1 : 1; if (u <= 0.01) return;
    B.limb([x + dir * 4, yy + 30, 9.4, x + dir * 24, HH + 24, 23], BROWN, { seed: 50, dry: 0.95, lit: -0.1 }); B.limb([x + dir * 1, yy + 21, 7.2, x + dir * 5, yy + 33, 8.6], LINEN, { seed: 60, dry: 0.7 }); for (i = 0; i < 3; i++) B.dash(x + dir * 3 - 8, yy + 24 + i * 4, x + dir * 3 + 8, yy + 22 + i * 4, 1, INK, 0.2, i);
    B.limb([x, yy + 20, 7, x - 5, yy + 13, 6.4, x, yy + 20, 7, x + 6, yy + 13, 6.2], TAN, { seed: 40, k: 4 });
    for (i = 0; i < 4; i++) { fx = x + (i - 1.5) * 6.2 - dir * 1; l = [11, 14, 13, 9][dir > 0 ? i : 3 - i]; B.limb([fx, yy + 12, 4, fx - dir * 0.6, yy + 12 - l, 3.8, fx - dir * 0.6, yy + 12 - l, 3.8, fx - dir * 1.2, yy + 7 - l - 2 * o, 3.1], TAN, { seed: 24 + i * 5, k: 1 }); B.dash(fx - 2.6, yy + 12 - l + 2, fx + 2.6, yy + 11.4 - l + 2, 1, WO[1], 0, i); }
    B.limb([x + dir * -9, yy + 17, 4.2, x + dir * -14, yy + 6, 3.4], TAN, { seed: 71 });      // the thumb
  }
  function links(B, x, y0, y1, sw) { for (var i = 0, yy = y0; yy < y1; yy += 7, i++) { var X = x + sw * (yy - y0) * 0.06; if (i & 1) { B.dash(X, yy, X, yy + 8, 4.4, INK, 0, i); B.dash(X, yy + 1, X, yy + 7, 1.6, SL[4], 0, i); } else { B.dash(X, yy - 1, X, yy + 9, 8, INK, 0, i); B.dash(X - 2, yy + 1, X - 2, yy + 7, 1.8, BO[4], 0, i); B.dash(X + 2, yy + 1, X + 2, yy + 7, 1.6, SL[3], 0, i); } } }
  var CUT = { S: [[0, -9, 0, 6, 3], [-5, 4, 5, 4, 2.4]], G: [[-6, -7, 6, -7, 2.6], [-6, -7, -5, 2, 2.4], [6, -7, 5, 2, 2.4], [-5, 2, 0, 8, 2.4], [5, 2, 0, 8, 2.4]], F: [[4, -8, -3, -5, 2.6], [-3, -5, -5, 1, 3], [-5, 1, -2, 6, 3], [-2, 6, 4, 8, 2.6]] };
  function big(B, x, yy, r, kind) { B.limb([x - r * 0.24, yy - r * 0.1, r * 0.82, x + r * 0.2, yy + r * 0.16, r * 0.8, x - r * 0.24, yy + r * 0.24, r * 0.7, x + r * 0.24, yy - r * 0.24, r * 0.7], [INK, SO[0], SO[2], BO[2], BO[4]], { seed: kind ? kind.charCodeAt(0) : 7, k: 3, dry: 0.9, lit: -0.12 }); (CUT[kind] || []).forEach(function (q, i) { B.dash(x + q[0] + 1, yy + q[1] + 1, x + q[2] + 1, yy + q[3] + 1, q[4] + 1.6, INK, 0, i); B.dash(x + q[0], yy + q[1], x + q[2], yy + q[3], q[4] - 0.6, BO[5], 0, i); }); }
  function view(S, E, g) {
    var B = brush(), HH = R.Engine.H, hu = E.hue || 0, t = S.st.clock, v = M.floor(t * 6) % 3, sh = E.shake ? M.sin(t * 61) * E.shake : 0, yb = E.beam * HH - (E.lift || 0) + sh, ny = E.beam * HH, up = E.head || 0, ch = E.chest || 0, i, x, ks = E.kinds || [], fy, tl = E.tilt || 0, sw = M.sin(t * 2.1) * 3;
    g.drawImage(sky(v, HH).get(hu), 0, 0); if (!B) return; B.wet(HH);
    // back and shoulders, knees under them
    B.limb([44, ny + 150, 26, 72, ny + 176, 22, 136, ny + 150, 26, 108, ny + 176, 22, 90, ny + 60, 40, 90, ny + 140, 36], BLACK, { seed: 6, k: 9, dry: 0.7 });
    B.limb([90, ny - 6 - ch * 8, 30 + ch * 3, 90, ny + 40, 38 + ch * 4, 40 - ch * 3, ny + 28 - ch * 8, 19, 140 + ch * 3, ny + 28 - ch * 8, 19], BLACK, { seed: 9, k: 12, dry: 0.75, lit: 0.05 });
    for (i = 0; i < 7; i++) B.dash(56 + i * 11, ny + 74 + (i & 1) * 9, 52 + i * 12, ny + 108 + (i % 3) * 8, 1.4, i & 1 ? SL[2] : SL[1], 0.3, i);      // sackcloth
    if ((E.lift || 0) > 3) { B.dash(66, ny + 1, 114, ny + 2, 5, BO[4], 0.12, 4); B.dash(70, ny + 6, 110, ny + 6, 2, BO[2], 0.3, 5); }                             // where it lay: a pale groove that has been there for years
    if (R.Draught.rag) R.Draught.rag({ x: 70, y: ny + 34, a: PI / 2 + 0.2, bend: 0.1, len: 62, w0: 9, w1: 7, t: t * 0.5, amp: 3, col: redCol, s: 1, ph: 1 });
    B.limb([66, ny + 24, 6.4, 90, ny + 32, 6.6, 90, ny + 32, 6.6, 114, ny + 24, 6.4], [CL[0], CL[2], CL[3], CL[4], CL[5]], { seed: 5, k: 2 });
    // the beam: over the nape, under nothing. chains and what hangs on them
    fy = [18, 162, 136]; for (i = 0; i < ks.length; i++) { x = fy[i]; links(B, x, yb + 10 + tl * (x - 90) / 90, yb + 62 + (i === 2 ? 26 : 0), sw + sh); big(B, x + sw * 0.4 + (i === 0 ? 3 : -3), yb + 78 + (i === 2 ? 26 : 0) + tl * (x - 90) / 90, 19, ks[i]); }
    function beam() { B.limb([-16, yb - tl, 12.4, 90, yb + 1, 11.4, 90, yb + 1, 11.4, 196, yb + tl, 12.6], WOODEN, { seed: 33, k: 2, dry: 1, lit: -0.02 }); for (i = 0; i < 9; i++) B.dash(4 + i * 21, yb - 5 + (i * 5) % 11 + tl * (i * 21 - 86) / 90, 18 + i * 21, yb - 5 + (i * 5) % 11 + tl * (i * 21 - 72) / 90, 1, i & 1 ? INK : BO[2], 0.2, i); [18, 162].forEach(function (x) { for (var j = 0; j < 3; j++) { B.dash(x - 5 + j * 5, yb - 12 + tl * (x - 90) / 90, x - 6 + j * 5, yb + 12 + tl * (x - 90) / 90, 4.6, INK, 0, j); B.dash(x - 6 + j * 5, yb - 11 + tl * (x - 90) / 90, x - 7 + j * 5, yb + 10 + tl * (x - 90) / 90, 1.4, BO[3], 0.15, j); } }); }
    beam();
    mask(B, 90 + M.sin(t * 1.3) * 0.7 + sh, ny + 50 - up * 16 - ch * 4 + (E.sink || 0), 1.62, up);
    if (E.hook !== undefined) { x = 18 + (1 - E.hook) * 34; i = yb + 12 + (1 - E.hook) * 90; if (E.on) i = yb + 12 - tl; links(B, x, i, i + 74, E.on ? sw : 0); big(B, x + 2, i + 92, 23, E.kind); B.dash(x - 4, i - 5, x + 4, i - 8, 3, SL[4], 0, 2); if (!E.on) { E.gx = x; grabRing(B, x + 6, i, HH); } else if (E.gone < 1) grabRing(B, x + 6 + E.gone * 30, i + E.gone * 150, HH, E.gone); }
    if (E.hands) { grab(B, 54, yb + 4 - (E.press ? 8 : 0), -1, HH, E.hands, E.press); grab(B, 127, yb + 4 - (E.press ? 8 : 0), 1, HH, E.hands, E.press); }
    B.lay(g); for (x = 88; x < 184; x += 3) { i = 2 + (x - 88) * 0.12 * (0.5 + h(x, 5, 220)); K.fill(g, INK, x, HH - i, 3, i + 1); }      // the slant of the picture draws its last row out: that row is dark
    if (E.dust > 0) for (i = 0; i < 22; i++) { x = (1 - E.dust) * (16 + 40 * h(i, 2, 220)); K.fill(g, i % 3 ? BO[5] : INK, E.dx + M.cos(i * 2.4) * x * 1.5, ny - M.abs(M.sin(i * 2.4)) * x, 1 + 3 * E.dust * h(i, 3, 220), 1 + 2 * E.dust); }
  }
  function grabRing(B, x, yy, HH, open) { B.limb([x + 16, yy + 24, 8.6, x + 60, HH + 24, 22], BROWN, { seed: 50, dry: 0.95, lit: -0.1 }); B.limb([x + 10, yy + 15, 7, x + 18, yy + 27, 8.4], LINEN, { seed: 60, dry: 0.7 }); B.limb([x + 9, yy + 14, 6.6, x + 3, yy + 5, 6.4], TAN, { seed: 40, k: 3 }); for (var i = 0; i < 4; i++) B.limb([x + 6 - i * 0.6, yy + 1 + i * 4.4, 3.6, x - 6 - (open ? 6 : 0), yy - 1 + i * 4.6, 3.4, x - 6 - (open ? 6 : 0), yy - 1 + i * 4.6, 3.4, x - 8 - (open ? 10 : 0), yy + 2 + i * 4.4, 2.8], TAN, { seed: 24 + i * 5, k: 1 }); }

  // ================================================================ on the stage
  function start(S) { var k = S.kit, Q, i; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); S.P.free = S.V.free = true; S.P.y = S.V.y = 0; Q = hang(S); if (S.kneeling !== undefined && S.o.slope !== 34 && S.pn.at) tw(S.o, 'slope', 34, 0.8, 'io'); S.pn.at = 1; Q.d = H.sgn(S.V.x - S.P.x); return Q; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }
  function kinds(S, a) { var q = D.hang(S, a); return KS.filter(function (k) { return q[k]; }); }
  function copy(q) { return { S: !!q.S, G: !!q.G, F: !!q.F }; }
  // Your own yoke goes down on the step and stays there. One stone breaks off it and rolls away: Q.lost, the one that break brings back
  function* putdown(S, Q) {
    var k = S.kit, P = S.P, p, b; if (Q.bar) return; p = D.pt(P, 2); k.play(P, 'pn_heaveup', 0.4, 0, 1); iron(0.6, 0.9); yield 0.3; p = D.pt(P, 2);
    b = Q.bar = { x: p.x, y: p.y - 2, a: 0, stones: copy(D.hang(S, P)) }; Q.lost = kinds(S, P)[0] || 'S'; S.o.barP = false; k.play(P, 'pn_cast', 0.5); P.flip = Q.d < 0; tw(b, 'x', P.x - Q.d * 26, 0.34, 'lin'); tw(b, 'y', -4, 0.34, 'in'); tw(b, 'a', -Q.d * 0.16, 0.34); yield 0.34; k.shake(3); sfx('land', 0.55); sfx('stone', 0.6); iron(1, 0.6); k.puff(b.x, -40, true); tw(b, 'a', 0, 0.12); b.stones[Q.lost] = false; sfx('crack', 0.7, 0.7); k.spark(b.x, -8, 6, -PI / 2, 2, 120, 23, 22); D.api().loose(S, Q.lost, b.x - Q.d * 8, -9, -58, -120, { size: 10, who: 'p', fg: true }); breath(0.3, 1.3); yield 0.42;
  }

  F.on('penance', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, t, i, ks, x; sky(0, R.Engine.H); Q.lost = Q.lost || (o.bornP || [])[2] || 'S';
      if (d < 0) {      // he fell past you, down the stair: you go down to him, behind his back, and turn round
        S.st.top = 'r'; if (V.clip !== 'pn_under') k.play(V, 'pn_under'); V.flip = true; x = V.x - 50; t = walk(S, P, x, 118); cam(S, 1.05, V.x - 8, 5); yield* steps(t, M.max(2, M.round(t / 0.26)), 0.76); d = Q.d = 1; P.flip = false; k.play(P, 'stand', 0.2); yield 0.12;
      }
      if (o.end === 'penance') {
        // the bar has nothing left to hold it. It falls. Nothing. And then you go up, all of you, while he goes down, in one picture
        if (V.x - P.x < 62 * d) k.go(V, P.x + d * 66, 0.4, k.eIO); P.flip = d < 0; V.flip = d > 0; if (M.abs(V.x - P.x) > 82) { x = V.x - d * 66; t = M.abs(x - P.x) / 70; cam(S, 1.1, V.x - d * 40, 4); k.play(P, 'pn_drag'); k.go(P, x, t, k.eIO); yield* steps(t, M.max(1, M.round(t / 0.34)), 0.55); } if (P.clip !== 'pn_bent') k.play(P, 'pn_bent'); k.play(V, 'pn_regard', 0.5, 0, 0); x = (P.x + V.x) / 2 + d * 4; cam(S, 1.16, x, 5); tw(o, 'slope', 10, 1.5, 'io'); sfx('silence', 1, 1); yield 0.3;
        for (i = 0, ks = kinds(S, P); i < ks.length; i++) D.off(S, 'p', ks[i], -d * 46, -40); D.api().bar(S, 'p', -d * 34, -50); sfx('crack', 0.6, 0.6); yield 0.3; k.shake(2.4); iron(0.5, 0.6); yield 0.24;
        k.play(P, 'pn_unfold', 1.2); tw(o, 'tallP', 1, 1.15, 'io'); breath(0.5, 1); k.play(V, 'pn_sink', 1.2); for (i = 0; i < 3; i++) { yield 0.26; iron(0.4, 1 + i * 0.14); sfx('tick', 0.5 + i * 0.12, 0.5); } yield 0.18;
        sfx('land', 0.5); sfx('stone', 0.55); iron(1, 0.6); k.shake(4); k.puff(V.x - 10, -60, true); k.puff(V.x + 10, 60, true); yield 0.2; sfx('bell', 0.8, 0.4); k.ring(P.x, -40, 38, 1, 0.5, 23, 2); k.play(V, 'pn_under'); yield 0.16; k.play(P, 'pn_tallp'); yield 0.5; tw(o, 'slope', 24, 0.9, 'io');
      } else {
        if (V.clip !== 'pn_under') k.play(V, 'pn_under'); V.flip = d > 0; P.flip = d < 0; x = V.x - d * 60; cam(S, 1.12, V.x - d * 52, 4); if (M.abs(x - P.x) > 8) { t = walk(S, P, x, 84); yield* steps(t, M.max(1, M.round(t / 0.3)), 0.72); } yield* putdown(S, Q); yield 0.3;      // near enough that you see it break off and roll
      }
      x = V.x - d * 50; if (M.abs(x - P.x) > 6) { t = walk(S, P, x, M.max(44, M.abs(x - P.x) / 0.8)); cam(S, 1.22, V.x - d * 21, 3); yield* steps(t, M.max(1, M.round(t / 0.32)), 0.72); } cam(S, 1.22, V.x - d * 21, 3); P.flip = d < 0; k.play(P, Q.o.end === 'penance' ? 'pn_tallp' : 'pn_wait'); S.go(V.x - d * 25); Q.w = 0; Q.n = 0; yield 0.1;
    },
    // it does not stop being heavy because you wait: a chain clicks, he counts again, his neck goes a finger lower, he looks up, crumbs run down the step
    wait: function (S, dt) {
      var Q = S.pn, V = S.V, P = S.P, k = S.kit, a = [0.5, 1.3, 2.1, 2.9, 3.7, 4.6], d; if (!Q) return; d = Q.d; Q.w = (Q.w || 0) + dt; if (Q.w < a[Q.n || 0]) return; Q.n = (Q.n || 0) + 1;
      if (Q.n === 1) { iron(0.35, 1); k.go(V, V.x + 1.4, 0.12, k.eIO); k.play(V, 'pn_finger'); }
      else if (Q.n === 2) { S.st.fx.burst('shard', V.x - d * 14, -3, 5, { dir: -PI / 2, spread: 2, speed: 0.6, colors: [5, 6, 7, 8] }); sfx('stone', 1.6, 0.25); iron(0.2, 1.3); }
      else if (Q.n === 3) { k.play(V, 'pn_lookup'); breath(0.2, 1.4); }
      else if (Q.n === 4) { k.go(V, V.x - 1.4, 0.12, k.eIO); iron(0.4, 0.8); k.play(P, 'pn_wait'); }
      else if (Q.n === 5) { k.play(V, 'pn_pressed', 0.3, 0, 0); iron(0.5, 0.6); k.puff(V.x + d * 8, d * 24, false); sfx('step', 0.45, 0.5); }
      else { k.play(V, 'pn_under'); breath(0.16, 1.7); Q.w = -0.5; Q.n = 0; }
    },

    // red. There is one more
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, x = V.x, E, l, i, t; k.play(V, 'pn_under'); cam(S, 1.25, x - d * 12, 4); yield 0.2;
      k.play(V, 'pn_lookup'); t = walk(S, P, x - d * 118, 118); yield* steps(0.5, 3, 0.9); cam(S, 1.45, x - d * 6, 3); yield* steps(0.3, 2, 0.7, 0.3); P.hidden = true; k.halt(P); iron(0.25, 1.2); yield 0.3;       // you are gone. He is alone with it. Was that all?
      sfx('stone', 0.5, 0.35); iron(0.4, 0.6); yield 0.4; k.play(V, 'pn_under'); l = Q.lump = { x: x - d * 122, y: -6, a: 0, kind: Q.lost || 'S', to: P, near: true, sag: 1 }; P.hidden = false; P.x = P.px = x - d * 98; P.flip = d < 0; k.play(P, 'pn_drag'); P.haste = 1.25; cam(S, 1, x - d * 38, 3);
      for (i = 0; i < 5; i++) { k.go(P, P.x + d * 13.6, 0.24, k.eOut); sfx('step', 0.5, 0.7); yield 0.1; k.lift; tw(l, 'x', P.x - d * 12, 0.2, 'io'); tw(l, 'y', -15, 0.1, 'out'); tw(l, 'a', l.a + d * 0.7, 0.2); yield 0.12; tw(l, 'y', -6, 0.07, 'in'); yield 0.07; sfx('stone', 0.5 + (i & 1) * 0.07, 0.9); sfx('land', 0.7, 0.6); iron(0.4, 0.7); k.shake(1.6 + i * 0.3); k.puff(l.x, -d * 20, false); if (i === 2) k.play(V, 'pn_lookup'); if (i === 3) cam(S, 1.3, x - d * 14, 4); }
      k.play(P, 'pn_hook', 0.4, 0, 0); k.go(P, x - d * 27, 0.2); tw(l, 'x', x - d * 18, 0.24); tw(l, 'y', -12, 0.24, 'out'); yield 0.24;
      // from near: your one hand, a ring, a hook
      E = Q.eye = { beam: 0.33, lift: 0, head: 0.7, chest: 0, tilt: 0, kinds: kinds(S, V).slice(0, 2).map(function (q) { return q; }), kind: Q.lost || 'S', hook: 0, on: false, gone: 0, hue: 0, dust: 0, dx: 18 }; if (E.kinds.length) E.kinds = [null, E.kinds[0], E.kinds[1]].filter(function (q, i) { return i < 1 || q; }); cut(S, 1, x); tw(E, 'hook', 0.86, 0.5, 'out'); sfx('string', 0.5, 0.4); yield 0.62; tw(E, 'head', 0.9, 0.3); yield 0.3; tw(E, 'hook', 1, 0.09, 'in'); yield 0.09;
      E.on = true; E.gone = 0.01; sfx('lock', 0.6); iron(1, 0.7); buzz([50]); k.shake(3); E.dust = 1; tw(E, 'dust', 0, 0.4, 'out'); E.hue = 1; dye('break', x - d * 14, -22, 0.12, 0.8); tw(E, 'gone', 1, 0.5, 'in'); yield 0.16; tw(E, 'tilt', -13, 0.3, 'in'); tw(E, 'beam', 0.39, 0.34, 'in'); tw(E, 'head', 0.1, 0.34, 'in'); sfx('resist', 0.4, 0.8); yield 0.34; E.shake = 0.8; k.shake(4); sfx('land', 0.4); yield 0.24; tw(E, 'beam', 0.47, 0.5, 'in'); tw(E, 'head', 0, 0.3); sfx('resist', 0.3, 0.7); yield 0.56; E.shake = 0;
      // it takes him down, all the way
      Q.eye = null; cut(S, 1.45, x - d * 6); l.to = V; l.dx = -d * 12; l.dy = 2; l.x = x - d * 13; l.y = -7; l.sag = 0; k.play(V, 'pn_pressed', 0.16, 0, 0); P.x = P.px = x - d * 32; k.play(P, 'pn_hook', 0.3, 2, 2); yield 0.12; k.play(V, 'pn_low'); yield 0.1; D.thud(S, x, 1); iron(1, 0.5); sfx('stone', 0.45); tw(ST, 'k', 0.4, 0.8, 'out'); yield 0.7;
      // and you go up, light, two steps at a time
      S.st.top = 'p'; k.play(P, 'pn_straight', 0.4); yield 0.4; k.play(P, 'walk'); P.flip = d < 0; P.haste = 1.4; k.hop(P, x + d * 26, 13, 0.7); yield* steps(0.7, 3, 0.95); H.ground(P, k); cam(S, 1, x + d * 10, 2); k.play(P, 'walk'); P.haste = 2; tw(ST, 'k', 1, 1.4, 'out'); for (i = 0; i < 5; i++) { k.go(P, P.x + d * 22, 0.24, k.eLin); sfx('step', 1.1 + i * 0.06, 0.5 - i * 0.07); yield 0.23; } P.hidden = true; k.halt(P); cam(S, 1.3, x, 1.2); iron(0.35, 0.8); yield 0.6; Q.live = true; ST.set('break', 1); ticks(S, Q, 0.4);
    },

    // gold
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, x = V.x, E, b, i, t; E = yield* lift(S, Q);
      tw(E, 'lift', 74, 0.5, 'out'); tw(E, 'head', 0.7, 0.6, 'io'); tw(E, 'chest', 1, 0.7, 'io'); breath(0.5, 1.1); yield 0.62;
      Q.eye = null; cut(S, 1.25, x - d * 14); b = Q.his = { x: P.x + d * 14, y: -33, a: d * 0.06, stones: copy(D.hang(S, V)) }; o.barR = false; k.play(P, 'pn_take', 0.4, 4, 4); k.play(V, 'pn_breathe'); S.st.top = 'p'; yield 0.36;
      k.play(P, 'pn_cast'); tw(b, 'x', P.x - d * 16, 0.24, 'io'); tw(b, 'y', -38, 0.1, 'out'); tw(b, 'a', -d * 0.5, 0.24); sfx('yank', 0.6); iron(0.8, 0.8); yield 0.14; P.flip = d > 0; tw(b, 'y', -5, 0.16, 'in'); yield 0.15; cam(S, 1, x - d * 34, 6); sfx('land', 0.5); sfx('stone', 0.6); iron(1, 0.6); k.shake(5); k.puff(b.x, -d * 60, true); tw(ST, 'k', 0.32, 1, 'out');
      for (i = 0; i < 4; i++) { t = 0.26 - i * 0.014; tw(b, 'x', b.x - d * 32, t, 'lin'); tw(b, 'a', b.a - d * PI * 0.5, t, 'lin'); tw(b, 'y', -20 + i * 2, t * 0.5, 'out'); yield t * 0.5; tw(b, 'y', -5, t * 0.5, 'in'); yield t * 0.5; sfx('stone', 0.6 + i * 0.05, 0.9 - i * 0.16); iron(0.8 - i * 0.16, 0.7 + i * 0.08); if (i < 3) { k.shake(3 - i); H.stone(S, b.x, -3, 6, -d); } } b.x = -9999; Q.his = null; away(9, 0.8, 0.42);
      k.play(P, 'pn_hark'); P.flip = d > 0; k.play(V, 'pn_hark'); V.flip = d > 0; cam(S, 1.15, x - d * 18, 1.6); yield 0.9; iron(0.14, 0.9); yield 0.9; sfx('tick', 0.5, 0.12); yield 0.75;      // until it is quiet
      sfx('silence', 1, 0.6); P.flip = d < 0; k.play(P, 'pn_wait'); k.play(V, 'pn_rise'); cam(S, 1.2, x - d * 12, 1.4); tw(ST, 'k', 1, 2.2, 'io'); for (i = 0; i < 5; i++) { sfx('tick', 0.45 + i * 0.09, 0.4); k.shake(0.4); yield 0.38; if (i === 2) k.go(P, x - d * 34, 0.5, k.eIO); if (i === 3) { breath(0.5, 1); sfx('bell', 0.9, 0.4); } } k.ring(V.x, -62, 40, 1, 0.6, 23, 2); k.play(P, 'pn_hark', 0.3, 0, 0); k.play(P, 'pn_wait'); yield 0.3; k.play(V, 'pn_tallv'); ST.set('letup', 1); cam(S, 1, x - d * 6, 1); yield 0.5;
      // the first step he takes without it is far too large. He stops on the next one, and waits for you
      V.flip = d < 0; t = walk(S, V, x + d * 15, 44); sfx('step', 1.2, 0.5); yield t; k.play(V, 'pn_tallv'); V.flip = d > 0; yield 0.4; ticks(S, Q, 0);
    },

    // violet
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, x = V.x, E, i; E = yield* lift(S, Q);
      tw(E, 'lift', 60, 0.6, 'out'); tw(E, 'chest', 1, 0.9, 'io'); breath(0.5, 1.1); sfx('bell', 1.1, 0.3); yield 0.5; tw(E, 'head', 1, 0.7, 'io'); yield 0.85;             // he breathes in. He looks at you
      sfx('silence', 1, 1); tw(E, 'lift', 64, 0.4, 'io'); yield 0.42; tw(E, 'lift', 26, 0.9, 'in'); E.hue = 3; sfx('lie', 0.6, 0.6); dye('betray', x - d * 2, -26, 0.1, 0.6); buzz([60]); yield 0.5; tw(E, 'chest', 0.4, 0.5); tw(E, 'head', 0.75, 0.4); yield 0.4; E.press = true; tw(E, 'lift', 0, 0.16, 'in'); yield 0.15; k.shake(4); sfx('land', 0.45); iron(1, 0.5); buzz([80]); E.dx = 90; E.dust = 1; tw(E, 'dust', 0, 0.4, 'out');
      tw(E, 'beam', 0.44, 0.9, 'io'); tw(E, 'head', 0, 0.8, 'io'); tw(E, 'chest', 0, 0.6); E.shake = 0.6; sfx('resist', 0.35, 0.8); breath(0.4, 0.7); yield 0.95; E.shake = 0;
      Q.eye = null; cut(S, 1.45, x - d * 10); k.play(P, 'pn_press', 0.3, 1, 2); k.play(V, 'pn_pressed', 0.2, 0, 0); S.st.top = 'p'; yield 0.16; k.play(V, 'pn_low'); yield 0.1; D.thud(S, x, 0.9); iron(1, 0.5); tw(ST, 'k', 0.4, 0.9, 'out'); yield 0.7;
      k.play(P, 'pn_press', 0.5, 2, 2); k.shake(1); sfx('resist', 0.3, 0.4); yield 0.5; k.play(P, 'pn_wait'); tw(ST, 'k', 1, 1.6, 'out'); yield 0.5; for (i = 0; i < 2; i++) { P.flip = d > 0; k.play(P, 'walk'); k.go(P, P.x - d * 14, 0.4, k.eLin); sfx('step', 0.8 - i * 0.1, 0.5); yield 0.4; } k.play(P, 'pn_wait'); cam(S, 1.15, x - d * 14, 1.2); iron(0.3, 0.7); yield 0.6; ST.set('betray', 1); ticks(S, Q, 0.35);
    }
  });
  // What the last picture still does while the words stand under it
  function ticks(S, Q, v) { var k = S.kit, V = S.V, n = 0, s = 1; R.Engine.co(function* () { while (n++ < 14) { yield 0.8; if (R.Scenes.nfight.stage !== S || S.pn !== Q || R.Engine.sceneName !== 'nfight') return; if (v) { s = -s; k.go(V, V.x + s * 1.2, 0.14, k.eIO); iron(v * (0.9 - n * 0.05), 0.8 + (n & 1) * 0.15); if (n % 3 === 0) S.st.fx.burst('shard', V.x - Q.d * 10, -4, 4, { dir: -PI / 2, spread: 2, speed: 0.5, colors: [5, 6, 7, 8] }); } else if (n === 2) { k.play(S.P, 'pn_hark'); S.P.flip = Q.d > 0; sfx('stone', 1.2, 0.07); } else if (n === 4) { S.P.flip = Q.d < 0; k.play(S.P, 'pn_wait'); } } }); }
  // The same for the two that need it: your hands go under the beam. It does not move. Then it does
  function* lift(S, Q) {
    var k = S.kit, P = S.P, V = S.V, d = Q.d, x = V.x, E; k.play(V, 'pn_under'); cam(S, 1.5, x - d * 10, 5); k.play(P, 'pn_take', 0.5, 0, 0); k.go(P, x - d * 21, 0.4, k.eIO); P.flip = d < 0; S.st.top = 'p'; sfx('step', 0.7, 0.6); yield 0.5;
    E = Q.eye = { beam: 0.36, lift: 0, head: 0.08, chest: 0, hands: 0, tilt: 0, kinds: kinds(S, V), hue: 0, dust: 0, dx: 90 }; cut(S, 1, x); tw(E, 'hands', 1, 0.42, 'out'); yield 0.44; sfx('hit', 1.5, 0.3); iron(0.3, 1.1); yield 0.16;
    E.shake = 0.7; sfx('resist', 0.5, 0.6); tw(E, 'lift', 7, 0.36, 'out'); tw(E, 'tilt', 5, 0.3); yield 0.4; tw(E, 'lift', 0, 0.12, 'in'); yield 0.12; E.shake = 0; sfx('land', 0.7, 0.6); iron(0.7, 0.7); k.shake(2.4); buzz([30]); E.dust = 0.7; tw(E, 'dust', 0, 0.3); yield 0.34;       // heavier than you thought
    E.shake = 1; sfx('resist', 0.7, 0.8); tw(E, 'tilt', -4, 0.3); tw(E, 'lift', 18, 0.5, 'io'); dye('letup', x - d * 2, -26, 0.1, 1); E.hue = 2; yield 0.52; E.shake = 0; tw(E, 'tilt', 0, 0.2); return E;
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
