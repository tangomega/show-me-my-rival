// SHOW ME MY RIVAL 2.0 - the end of the Feast: how he comes to his knees, and the three things you can do. Coroutines on the stage S (R.Fort.on). The place and its tools: feast_place.js.
//   kneel   if his chair still stands, you put your foot against it and it goes over: what comes out of it is small. He wipes the cloth before you, lays knife and fork down, and pushes the last whole plate over
//   break   red.    You go away. You come back under the great lid, and put it over him. It shakes, you sit on it, it stops. Then you pull his chair up on its feet, and nobody sits in it
//   letup   gold.   You sit down opposite, break the bread and push him half. He turns his cup over, and one candle after the other lights again
//   betray  violet. You reach for the plate and take the hand that holds it. His own fork goes through the sleeve into the table. The bottle in his coat runs out, along the cloth, to your feet
// What is seen here besides the two of you lives in Q = S.fd (plate, bread, cup, knife, fork, lid) and hangs on st.behind and st.front; the wine is painted into the place (paint). All of it leaves by itself with the fight.
// Places are given from the middle between you: X(u), u > 0 is his side, u < 0 yours, whichever way round you stand.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.stain || !R.Grit.kit || !R.FeastKit) return;
  var F = R.Fort, H = F.H, M = Math, PI = M.PI, RAD = PI / 180, G = R.Rig7, KT = R.Grit.kit, ST = R.Grit.stain, HUES = ST.HUES, V7 = G.POSE.rival, P7 = G.POSE.player, sfx = H.sfx, cl = H.cl, h = KT.h, K = R.FeastKit, KIND = ['S', 'G', 'F'];
  var YOU = 30, HE = 26, LIVE = null;                                  // how far from the middle you stand and he kneels

  // this file is read before feast_place.js: its floor() gets the wine on top
  var make = R.Grit.place; R.Grit.place = function (D) { if (D.id === 'feast') { var fl = D.floor; R.Grit.place = make; D.floor = function (p) { fl(p); if (LIVE && LIVE.S.o === p.o) { if (LIVE.wine) paint(LIVE.S, LIVE.wine, p); if (LIVE.glow > 0) lights(LIVE, p); } }; } return make(D); };

  // ================================================================ bodies. He (small) in the units of the first game's Rival, you in yours. No steel in a hand but where it says so
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var HB = { h: [-5, 6.4], n: [-1, 16.8], b: -1, f: [-11, 0], g: [-13, 0], k: [1, 1], a: [7, 8], l: 0, s: -80, o: [5, 9], of: 1, u: [0, 1, 1, 0], r: 0 }; function v(q) { return mix(HB, q); }
  clip('fk_down', [160, 200, 340], { fast: 0.08 }, [v({ h: [-1, 11], n: [-3, 20], b: 1.4, f: [6, 0], g: [-8, 0], a: [9, 20], o: [6, 24], oe: 1, fg: 1, r: 16 }), v({ n: [4, 13], b: -2.4, a: [13, 3], o: [11, 2], r: -26 }), v({ n: [2.4, 14.4], b: -2, a: [12, 2.4], o: [9, 2.4], r: -20 })]);
  clip('fk_wipe', [180, 170, 170, 170, 200], { fast: 0.08 }, [v({ n: [3, 13.8], b: -2.2, a: [15, 2], o: [4, 7], r: -18 }), v({ h: [-4, 6], n: [6, 12], b: -3, a: [20, 1.6], o: [5, 5], r: -26 }), v({ n: [2, 14], b: -1.6, a: [8, 1.6], o: [4, 7], r: -14 }), v({ h: [-4, 6], n: [6, 12], b: -3, a: [21, 1.6], o: [5, 5], r: -26 }), v({ n: [0, 16], a: [9, 6], r: 4 })]);
  clip('fk_back', [260, 220, 300], { fast: 0.12 }, [v({ n: [-3, 16.4], b: 0.6, a: [-9, 5], o: [4, 8], r: -20 }), v({ n: [-3.4, 16], b: 0.8, a: [-11, 3], o: [4, 8], r: -24 }), v({ n: [0, 16.4], a: [9, 8], o: [8, 9], r: -6 })]);
  clip('fk_push', [260, 300, 300], { fast: 0.12 }, [v({ n: [1, 15], b: -1.6, a: [9, 3], o: [9, 3.4], r: -10 }), v({ h: [-3, 6], n: [6, 12.6], b: -3, a: [18, 2.4], o: [17, 3], r: -10 }), v({ h: [-3, 6], n: [6.6, 12.4], b: -3, a: [19, 2.4], o: [17.6, 3], r: 12 })]);
  clip('fk_beg', [900, 800, 900, 700], { loop: true, fast: 0.18 }, [v({ h: [-3.4, 6], n: [4.6, 13.4], b: -2.6, a: [18, 2.6], o: [3, 6], r: 16 }), v({ h: [-3.4, 5.8], n: [5.4, 12.6], b: -2.8, a: [18.4, 2.6], o: [3, 5.6], r: 6 }), v({ h: [-3.4, 6], n: [4.6, 13.4], b: -2.6, a: [18, 2.6], o: [3, 6], r: 20 }), v({ h: [-3.4, 5.8], n: [5.2, 12.8], b: -2.8, a: [18.4, 2.6], o: [3, 5.8], r: 10 })]);
  clip('fk_up', [420, 1500], { fast: 0.18 }, [v({ n: [0, 16.8], a: [9, 7], o: [4, 7], r: 20 }), v({ n: [-2.4, 17], b: 0.6, a: [8, 6], o: [3, 7], r: 44 })]);
  clip('fk_under', [120, 700], { fast: 0.05 }, [v({ n: [-4, 15], b: 1.4, a: [6, 22], e: 1, o: [3, 24], oe: 1, fg: 1, r: 40 }), v({ h: [-6, 5], n: [-4, 12], b: 1, a: [5, 19], e: 1, o: [2, 20], oe: 1, fg: 1, r: 30 })]);
  // he sits: his legs under him, his back straight at last
  var SB = v({ h: [-3, 5.4], n: [-2.6, 16.8], b: 0.2, f: [6, 0.6], g: [3, 0], a: [7, 7], o: [5, 8] }); function s(q) { return mix(SB, q); }
  clip('fk_sit', [900, 900], { loop: true, fast: 0.24 }, [s({ r: 4 }), s({ n: [-2.4, 16.4], r: 0 })]);
  clip('fk_take', [420, 240, 420, 400], { fast: 0.16 }, [s({ n: [0, 16.4], a: [11, 9], r: -14 }), s({ n: [0, 16.4], a: [10, 8.6], r: 10 }), s({ n: [3, 15.8], b: -1, a: [18, 12], r: 4 }), s({ a: [7, 11], o: [6, 10], r: -16 })]);
  clip('fk_eat', [300, 240, 200, 240, 200, 420], { fast: 0.12 }, [s({ a: [7, 11], r: -10 }), s({ a: [6, 17.6], o: [5.6, 17], r: 4 }), s({ a: [6, 18.2], o: [5.6, 17], r: 12 }), s({ a: [6, 17.4], o: [5.6, 17], r: 2 }), s({ a: [6, 18.2], o: [5.6, 17], r: 12 }), s({ a: [7, 9], o: [5, 9], r: 0 })]);
  clip('fk_cup', [300, 280, 260, 200, 500], { fast: 0.12 }, [s({ n: [2, 15.4], b: -1.2, a: [15, 4], o: [4, 7], r: -20 }), s({ a: [11, 14], o: [4, 7], r: -4 }), s({ a: [11, 14.6], o: [4, 7], r: 2 }), s({ n: [2, 15], b: -1.2, a: [15, 6], o: [4, 7], r: -18 }), s({ a: [9, 6], o: [4, 7], r: 12 })]);
  // both hands on the plate, and glad
  clip('fk_give', [240, 300, 500], { fast: 0.12 }, [v({ n: [4, 14], b: -2, a: [17, 5], o: [15, 5], r: 4 }), v({ n: [4.4, 14.4], b: -2, a: [18, 8], o: [16, 8], r: 24 }), v({ n: [4, 14.8], b: -1.8, a: [18, 8.4], o: [16, 8.4], r: 30 })]);
  clip('fk_seized', [80, 300, 500], { fast: 0.03 }, [v({ h: [-1, 6], n: [8, 12.8], b: -3, a: [22, 3], e: 1, o: [6, 14], oe: 1, fg: 1, r: 26 }), v({ h: [-4, 6.6], n: [1, 15.4], b: 0.4, a: [19, 2.4], e: 1, o: [0, 12], oe: 1, fg: 1, r: 14 }), v({ h: [-4, 6.6], n: [2, 15], b: 0, a: [19, 2.4], e: 1, o: [1, 11], oe: 1, r: 40 })]);
  clip('fk_pinned', [70, 260, 500], { fast: 0.02 }, [v({ h: [-1, 6], n: [6, 11], b: -3.4, a: [19, 1.6], e: 1, o: [8, 20], oe: 1, fg: 1, r: -36 }), v({ h: [-3, 6], n: [6, 10.6], b: -3.4, a: [19, 1.6], e: 1, o: [13, 4], r: -40 }), v({ h: [-3, 6], n: [4, 13], b: -2.6, a: [19, 1.6], e: 1, o: [12, 3], r: 18 })]);
  clip('fk_tug', [110, 260, 300], { fast: 0.04 }, [v({ h: [-7, 6.6], n: [-3, 14], b: 1, a: [18, 1.6], e: 1, o: [13, 2.4], r: -8 }), v({ h: [-7.4, 6.4], n: [-4, 13], b: 1, a: [18, 1.6], e: 1, o: [13, 2.4], r: -14 }), v({ h: [-3, 6], n: [4, 12.4], b: -2.6, a: [19, 1.6], e: 1, o: [12, 2.4], r: 0 })]);
  clip('fk_sink', [600, 700, 900], { fast: 0.3 }, [v({ h: [-3, 6], n: [5, 11], b: -3, a: [19, 1.6], e: 1, o: [10, 2], r: -10 }), v({ h: [-3.4, 5.4], n: [6, 7.6], b: -3.4, a: [19, 1.6], e: 1, o: [9, 2], r: -26 }), v({ h: [-3.6, 5], n: [6.4, 5.6], b: -3.6, a: [19, 1.6], e: 1, o: [9, 1.6], r: -34 })]);

  var YB = { h: [-0.6, 11], n: [0.2, 20], b: 0, f: [4, 0], g: [-4, 0], a: [4, 9], l: 0, in: 2, s: 205, o: [1, 10], of: 1, r: -14 }; function y(q) { return mix(YB, q); }
  clip('fd_look', [900, 900], { loop: true, fast: 0.2 }, null, [y({ in: 0, l: 17, a: [2, 9], s: -112, o: [-3, 9.4], of: 0, r: -18 }), y({ n: [0.4, 19.7], in: 0, l: 17, a: [2, 8.8], s: -112, o: [-3, 9.2], of: 0, r: -22 })]);
  clip('fd_rest', [900, 900], { loop: true, fast: 0.24 }, null, [y({ a: [-2, 9.4], o: [2, 9.6], r: -20 }), y({ n: [0.3, 19.7], a: [-2, 9.2], o: [2, 9.4], r: -24 })]);
  // under the great lid: back bent, both hands at its rim
  clip('fd_carry', [150, 150, 150, 150], { loop: true, fast: 0.1 }, null, [y({ h: [-2, 9], n: [2, 16.6], b: -1.4, f: [6, 0], g: [-7, 0], a: [9, 16], o: [-6, 16], r: -8 }), y({ h: [-1.6, 10], n: [2.4, 17.6], b: -1.4, f: [1, 0], g: [-1, 3], a: [9, 17], o: [-6, 17], r: -8 }), y({ h: [-2, 9], n: [2, 16.6], b: -1.4, f: [-7, 0], g: [6, 0], a: [9, 16], o: [-6, 16], r: -8 }), y({ h: [-1.6, 10], n: [2.4, 17.6], b: -1.4, f: [-1, 3], g: [1, 0], a: [9, 17], o: [-6, 17], r: -8 })]);
  clip('fd_heave', [240, 500], { fast: 0.12 }, null, [y({ h: [-3, 7.4], n: [-1, 15.4], b: -1, f: [6, 0], g: [-7, 0], a: [7, 19], e: 1, o: [-7, 19], oe: 1, r: 4 }), y({ h: [-1, 12], n: [-3.4, 21], b: 1.6, f: [7, 0], g: [-6, 1], a: [7, 32], e: 1, o: [-9, 31], oe: 1, r: 14 })]);
  clip('fd_put', [120, 260, 400], { fast: 0.03 }, null, [y({ h: [1, 9], n: [8, 15.6], b: -1.6, f: [9, 0], g: [-9, 0], a: [16, 17], o: [14, 19], r: -12 }), y({ h: [1, 7.4], n: [9, 12.4], b: -2, f: [9, 0], g: [-9, 0], a: [17, 10], o: [15, 13], r: -20 }), y({ h: [0, 9], n: [5, 17], b: -1, f: [8, 0], g: [-7, 0], a: [14, 12], o: [12, 14], r: -14 })]);
  // on the lid: heavy, the elbows on the knees
  clip('fd_perch', [900, 900], { loop: true, fast: 0.16 }, null, [y({ h: [-3, 3.4], n: [0, 12], b: -1.4, f: [7, -5], g: [3, -6], k: [1, 1], a: [8, 4], o: [6, 5], r: -20 }), y({ h: [-3, 3.4], n: [0.4, 11.6], b: -1.5, f: [7, -5], g: [3, -6], k: [1, 1], a: [8, 3.8], o: [6, 4.8], r: -24 })]);
  clip('fd_hang', [200, 300], { fast: 0.08 }, null, [y({ h: [-3, 10], n: [-1, 19], b: 0.4, f: [2, 3], g: [-7, 2], a: [3, 31], e: 1, o: [0, 31], oe: 1, r: 24 }), y({ h: [-6, 10], n: [-2, 18.6], b: 0.8, f: [-6, 4], g: [-11, 3], a: [3, 31], e: 1, o: [0, 31], oe: 1, r: 18 })]);
  clip('fd_hop', [160, 300], { fast: 0.08 }, null, [y({ h: [-1, 13], n: [2, 22], b: -0.6, f: [6, 6], g: [-7, 3], a: [8, 24], e: 1, o: [-7, 22], oe: 1, of: 0, r: 4 }), y({ h: [-1, 12], n: [2, 20.4], b: -1, f: [6, 7], g: [-2, 6], a: [10, 20], e: 1, o: [-8, 20], oe: 1, of: 0, r: -10 })]);
  clip('fd_low', [160, 500], { fast: 0.08 }, null, [y({ h: [-4, 6.4], n: [-1, 14], b: -1, f: [5, 0], g: [-7, 0], a: [6, 15], o: [4, 14], r: -4 }), y({ h: [-4, 5.8], n: [0, 13], b: -1.4, f: [5, 0], g: [-7, 0], a: [8, 8], o: [6, 8], r: -8 })]);
  // you sit, legs crossed, opposite him
  var YS = y({ h: [-2, 3.8], n: [-1.6, 13], b: 0, f: [6, 1], g: [4, 0], k: [1, 1], a: [7, 6], o: [6, 7], r: -6 }); function t(q) { return mix(YS, q); }
  clip('fd_sit', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.16 }, null, [y({ h: [-3, 7], n: [1, 15.6], b: -1.4, f: [5, 0], g: [-3, 0], a: [8, 3], r: -16 }), t({}), t({ n: [-1.4, 12.7], r: -10 })]);
  clip('fd_loaf', [260, 260, 420], { fast: 0.12 }, null, [t({ n: [3, 11.4], b: -1.6, a: [15, 3], o: [14, 4], r: -20 }), t({ a: [9, 9], o: [6, 9], r: -16 }), t({ a: [8.4, 9.6], o: [5.4, 9.6], r: -22 })]);
  clip('fd_crack', [90, 500], { fast: 0.03 }, null, [t({ n: [-2, 13.4], b: 0.4, a: [13, 10], o: [2.4, 9.4], e: 1, r: -14 }), t({ a: [11.6, 9.6], o: [2, 9], r: -16 })]);
  clip('fd_half', [260, 700], { fast: 0.12 }, null, [t({ n: [1, 12.6], b: -1, a: [14, 9.6], o: [2, 8], r: 0 }), t({ n: [2.6, 12.2], b: -1.2, a: [17, 10], o: [2, 7.6], r: 8 })]);
  clip('fd_eat', [300, 240, 200, 240, 200, 420], { fast: 0.12 }, null, [t({ o: [6, 9], r: -10 }), t({ o: [6, 13.4], r: -4 }), t({ o: [5.8, 14], r: 6 }), t({ o: [6, 13.4], r: -4 }), t({ o: [5.8, 14], r: 6 }), t({ o: [5, 7], r: 0 })]);
  // down on one knee, a hand at the plate, a hand on his wrist, his fork
  var YK = y({ h: [-3, 6.4], n: [2, 14.4], b: -1.2, f: [6, 0], g: [-10, 0], a: [8, 5], o: [8, 6], r: -4 }); function n(q) { return mix(YK, q); }
  clip('fd_reach', [280, 320, 500], { fast: 0.12 }, null, [n({ a: [3, 6] }), n({ n: [4, 13.6], a: [4, 5], o: [15, 6], r: 2 }), n({ n: [4, 14], a: [4, 5], o: [15.4, 8.4], r: 8 })]);
  clip('fd_seize', [80, 400], { fast: 0.03 }, null, [n({ h: [-1, 6], n: [8, 12], b: -2, a: [2, 6], o: [21, 5], r: -10 }), n({ h: [-3, 6], n: [5.6, 13], b: -1.4, a: [4, 5], o: [18.6, 4], r: -8 })]);
  clip('fd_fork', [200, 160, 420, 60, 300, 400], { contact: 3, snap: [0, 0, 0.3, 0, 0, 0], fast: 0.06 }, null, [n({ h: [-1, 6], n: [7, 12], b: -2, a: [15, 1.6], o: [18.6, 4], r: -16 }), n({ n: [3, 14.6], a: [6, 22], e: 1, o: [18.6, 4], r: -10 }), n({ h: [-2, 8], n: [2, 17.4], b: 0.6, a: [3, 30], e: 1, o: [18.6, 4], r: -16 }), n({ h: [1, 6], n: [10, 12], b: -2.4, a: [18, 14], o: [16, 3], r: -26 }), n({ h: [1, 5.6], n: [10.6, 11], b: -2.6, a: [18, 13], o: [15, 4], r: -30 }), n({ h: [0, 6], n: [8, 13], b: -1.8, a: [17.6, 13.4], o: [6, 6], r: -20 })]);
  clip('fd_foot', [260, 200, 500], { fast: 0.1 }, null, [y({ n: [1.6, 19.4], b: -0.6, r: -36 }), y({ h: [-1.4, 11], n: [-1.4, 19.8], b: 0.6, f: [4, 4], r: -38 }), y({ h: [-1.4, 11], n: [-0.6, 19.6], f: [1, 0], g: [-6, 0], r: -34 })]);

  // ================================================================ small tools
  function tw(o, k, to, sec, e) { return R.Engine.tween(o, k, to, sec, e || 'io'); }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function hand(a, i) { var q = G.stateOf(a).P; return [a.x + (a.flip ? -1 : 1) * q[i], a.y - q[i + 1]]; }                          // 11 the near hand, 16 the other
  function ramp() { return HUES[ST.k > 0.6 ? ST.hue : 0]; }
  function fill(g, c, x, yy, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(yy * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w) { var i, q = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) * 1.4)); for (i = 0; i <= q; i++) fill(g, c, x0 + (x1 - x0) * i / q - w / 2, y0 + (y1 - y0) * i / q - w / 2, w, w); }
  function walk(S, a, x, sp, name) { var q = M.abs(x - a.x) / sp; S.kit.play(a, name || 'walk'); a.haste = name === 'fd_carry' ? 1 : sp / 40; S.kit.go(a, x, q, S.kit.eLin); return q; }
  // the painted place stays as it is while the eye goes in and only the bodies come nearer (lens7.js). at(S, x): where a spot between the bodies lies in the place
  function at(S, x) {
    var q = R.Lens7.state(), k = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? q.sw / 180 : 1, ox, f; if (k === 1 || !S.fd || S.fd.ox === null) return x;
    ox = S.fd.ox; f = M.round((q.sx + 90 * k - 90) / k); return (x - ox - q.sx) / k + ox + (M.abs(f) < 4 ? f : 0);
  }
  function pour(S, deed, x, yy, k, sec) { ST.hue = ST.DEED[deed]; S.fd.stain = x; ST.x = at(S, x); ST.y = yy; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ things, two dots a unit: tone or -1
  var ART = null, LID = {};
  function plateAt(x, yy, f) { var a = M.abs(x); if (yy < 0 || yy > 5 || a > 13) return -1; if (yy > 3.4) return a > 12.4 || yy > 4.5 ? 0 : a > 10.6 ? 6 : f > 0.8 ? 4 : 5; if (yy > 1.4) return a > 11 - (3.4 - yy) * 1.6 ? 0 : x < -3 ? 5 : x > 5 ? 3 : 4; return a > 6 ? -1 : 0; }
  function loafAt(x, yy, f) { var r = x * x / 74 + yy * yy / 50; if (yy < 0 || r > 1) return -1; if (r > 0.78 || yy < 0.7) return 0; if (M.abs(x + 4.4 - yy * 0.4) < 0.8 || M.abs(x - yy * 0.4) < 0.8 || M.abs(x - 4.4 - yy * 0.4) < 0.8) return yy > 2 ? 1 : 3; return yy > 4.2 ? (f > 0.84 ? 4 : 5) : f > 0.6 ? 3 : 4; }
  function halfAt(x, yy, f) { var r = x * x / 56 + yy * yy / 36; if (x < -0.4 + f || M.abs(yy) > 6 || r > 1) return -1; if (r > 0.74) return 0; if (x < 2.4 + f) return 6; return M.abs(x - 5) < 0.6 ? 1 : yy > 1 ? 4 : 3; }
  function lidAt(x, yy, f, st) {                                       // the great lid: 62 wide, 50 high with its knob. A silver hill with one long light and a band
    var a = M.abs(x), r, e = f * 1.4; if (yy > 41) { r = x * x + (yy - 45.4) * (yy - 45.4); return r < 20 ? (r > 12 ? 0 : x < 0 && yy > 45 ? 6 : 4) : a < 3 && yy < 44 ? 0 : -1; }
    if (yy < 0) return -1; if (yy < 4) return a > 31 ? -1 : a > 29.8 || yy < 0.8 || yy > 3.2 ? 0 : x < 6 ? 6 : 4;
    r = x * x / (28.6 * 28.6) + yy * yy / (42 * 42); if (r > 1) return -1; if (r > 0.92 - f * 0.02) return x < 0 && f > 0.86 ? 4 : 0;
    if (M.abs(yy - 11 - x * x * 0.004) < 0.7 || M.abs(yy - 14 - x * x * 0.004) < 0.5) return 0;
    if (yy < 11) return x > 15 + e ? 2 : M.abs((x + 60) % 6 - 3) < 0.7 ? 1 : x < -8 ? 5 : 4;
    r = x / M.sqrt(M.max(0.02, 1 - yy * yy / 1764)); if (r > -21 && r < -13 + e) return st > 0.9 ? 4 : 6; if (r < -23) return 3; if (r > 21) return st > 0.8 ? 3 : 1; if (r > 13 + e) return st > 0.66 ? 3 : 2; if (r > 4) return st > 0.84 ? 5 : 3; return st > 0.8 ? 6 : st < 0.14 ? 3 : 4;
  }
  function set(w, hh, x0, fn) { return [0, 1, 2].map(function (z) { return KT.sheet(w * 2, hh * 2, function (X, Y) { return fn((X + 0.5) / 2 - x0, hh - (Y + 0.5) / 2, KT.fl(X + z * 37, Y + z * 11)); }); }); }
  function lidSheet(a, z) { var q = LID[a] || (LID[a] = []), c = M.cos(a * RAD), e = M.sin(a * RAD); return q[z] || (q[z] = KT.sheet(160, 160, function (X, Y) { var x = (X + 0.5) / 2 - 40, yy = 40 - (Y + 0.5) / 2, u = x * c + yy * e, w = -x * e + yy * c + 22; return lidAt(u, w, KT.fl(X + z * 37, Y + z * 11), KT.st(M.round(u * 1.4) + 90 + z * 17, M.round(w * 1.4) + z * 29)); })); }
  function cupAt(x, yy) { var a = M.abs(x), w = yy > 6 ? 3.6 : yy > 5 ? 2.6 : yy > 1.6 ? 0.9 : 3; if (yy < 0 || yy > 12.4 || a > w + 0.7) return -1; if (a > w - 0.1 || yy < 0.5 || yy > 11.9) return 0; return yy > 6 ? (x < -1.4 ? 6 : x > 1.6 ? 3 : 4) : 5; }
  function bake() {
    if (ART) return; ART = { plate: set(28, 6, 14, plateAt), loaf: set(20, 8, 10, loafAt), cup: [], half: set(10, 12, 1, function (x, yy, f) { return halfAt(x, yy - 6, f); }), halfL: set(10, 12, 9, function (x, yy, f) { return halfAt(-x, yy - 6, f); }) };
    [0, 45, 90, 135, 180].forEach(function (d) { var c = M.cos(d * RAD), e = M.sin(d * RAD); ART.cup.push(set(16, 16, 8, function (x, yy) { yy -= 8; return cupAt(x * c + yy * e, -x * e + yy * c + 6.2); })); });
  }
  // his fork, not in his hand: x, y the handle's middle, a where the points look (degrees, up +)
  function forkOut(g, x, yy, a, m) {
    var c = M.cos(a * RAD), e = -M.sin(a * RAD), i, j, col, w; for (j = 0; j < 2; j++) { col = m[j ? 6 : 0]; w = j ? 1 : 3; seg(g, col, x - c * 10, yy - e * 10, x + c * 19, yy + e * 19, w); for (i = -1; i < 2; i += 2) { seg(g, col, x + c * 19, yy + e * 19, x + c * 21 - e * 2.6 * i, yy + e * 21 + c * 2.6 * i, w); seg(g, col, x + c * 21 - e * 2.6 * i, yy + e * 21 + c * 2.6 * i, x + c * 32 - e * 2.3 * i, yy + e * 32 + c * 2.3 * i, w); } }
  }

  // ---------------------------------------------------------------- what is on the stage besides the two of you
  function hang(S, c, d) {
    var st = S.st, Q = S.fd = LIVE = { S: S, c: c, d: d, plate: null, loaf: null, bits: [], cup: null, fork: null, knife: null, lid: null, crumbs: [], wine: null, hook: null, stain: null, glow: 0, ox: null };
    function gone() { return LIVE !== Q || S.fd !== Q || R.Scenes.nfight && R.Scenes.nfight.stage !== S; }
    Q.back = function (g, ox, fy) { if (gone()) { if (st.behind === Q.back) st.behind = null; return; } Q.ox = ox; under(S, Q, g, ox, fy); };
    Q.over = function (g, ox, fy) { if (gone()) { if (st.front === Q.over) st.front = null; return; } above(S, Q, g, ox, fy); };
    Q.each = function (dt) { var i, q; if (gone()) { if (st.each === Q.each) st.each = null; return; } R.Grit.rush.k = 0; if (Q.stain !== null && ST.k > 0) ST.x = at(S, Q.stain); if (Q.hook) Q.hook(dt); for (i = Q.crumbs.length - 1; i >= 0; i--) { q = Q.crumbs[i]; if (q.y >= 0) continue; q.vy += 320 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y >= 0) q.y = rnd(0, 3); } };
    st.behind = Q.back; st.front = Q.over; st.each = Q.each; bake(); return Q;
  }
  function put(g, sh, x, yy, w, q) { g.drawImage(sh.get(ST.k > 0.6 ? ST.hue : 0), M.round(x * 2) / 2, M.round(yy * 2) / 2, w, q); }
  function dome(S, q, g, ox, fy) { put(g, lidSheet(M.round(q.a / 6) * 6, M.floor(S.st.clock * 6) % 3), q.x - ox - 40, fy + 7 + q.y - 22 - 40, 80, 80); }
  function under(S, Q, g, ox, fy) { var L = Q.lid, m, i, w; if (L && L.shade > 0) { m = ramp(); for (i = 0; i < 9; i++) { w = 34 * L.shade * (0.86 + 0.2 * h(i, M.floor(S.st.clock * 6) % 3, 4)) * (1 - M.abs(i - 4) * 0.07); fill(g, m[1], L.x - ox - w, fy - 7 + i * 1.6, w * 2, 1.6); } } }
  function above(S, Q, g, ox, fy) {
    var z = M.floor(S.st.clock * 6) % 3, m = ramp(), q, i, a;
    if ((q = Q.plate)) { if (q.hand) { a = hand(q.hand, 11); q.x = a[0] + q.dx; q.y = a[1] + q.dy; } put(g, ART.plate[z], q.x - ox - 14, fy + 4 + q.y - 6, 28, 6); }
    if ((q = Q.loaf)) { if (q.hand) { a = hand(q.hand, 11); i = hand(q.hand, 16); q.x = (a[0] + i[0]) / 2; q.y = (a[1] + i[1]) / 2 + 1; } else if (Q.plate) { q.x = Q.plate.x; q.y = Q.plate.y - 0.6; } put(g, ART.loaf[z], q.x - ox - 10, fy + 1 + q.y - 8, 20, 8); }
    for (i = 0; i < Q.bits.length; i++) { q = Q.bits[i]; if (q.hand) { a = hand(q.hand, q.i); q.x = a[0]; q.y = a[1] - 1; } put(g, (q.left ? ART.halfL : ART.half)[z], q.x - ox - (q.left ? 6 : 4), fy + q.y - 6, 10, 12); if (q.eaten) fill(g, m[0], q.x - ox - 1, fy + q.y - 6, 3, 3); }
    if ((q = Q.cup)) { if (q.hand) { a = hand(q.hand, 11); q.x = a[0] - Q.d; q.y = a[1] + 4; } put(g, ART.cup[cl(M.round(q.a / 45), 0, 4)][z], q.x - ox - 8, fy + 5 + q.y - 14, 16, 16); }
    if ((q = Q.knife)) { seg(g, m[0], q.x - ox, fy + 6, q.x - ox + Q.d * 28, fy + 7, 3); seg(g, m[6], q.x - ox, fy + 6, q.x - ox + Q.d * 20, fy + 6.5, 1.5); }
    if ((q = Q.fork)) { if (q.hand) { a = hand(q.hand, 11); q.x = a[0]; q.y = a[1]; } forkOut(g, q.x - ox, fy + q.y, q.a + (q.shake || 0) * M.sin(S.st.clock * 60), m); }
    for (i = 0; i < Q.crumbs.length; i++) { q = Q.crumbs[i]; fill(g, q.y < 0 || i % 3 ? m[q.c] : m[0], q.x - ox, fy + q.y, q.r, q.r); }
    if (Q.lid) { dome(S, Q.lid, g, ox, fy); if (Q.lid.back) R.Art.live7(g, S.P, S.P.x - ox, fy + S.P.y, S.st.clock, 3); }      // what is painted behind the bodies loses the pixels that look like the wall: so the lid comes after them, and you after the lid
  }
  function crumbs(Q, x, yy, k) { while (k-- > 0) Q.crumbs.push({ x: x + rnd(-2, 2), y: yy, vx: rnd(-34, 34), vy: rnd(-70, 10), r: rnd(0.6, 2), c: 4 + (M.random() * 2 | 0) }); if (Q.crumbs.length > 60) Q.crumbs.splice(0, Q.crumbs.length - 60); }
  // ---------------------------------------------------------------- the wine: it soaks into the cloth, goes over the edge and down the folds. W { x, l, r: how far to each side, hue, drip 0..1, thin }
  function paint(S, W, p) {
    var m = HUES[W.hue], i, j, q, e, top, low, x0 = M.round(at(S, W.x)), n0, L = M.round(W.l), Rr = M.round(W.r);
    for (i = -L; i <= Rr; i++) {
      q = cl(i < 0 ? 1 + i / M.max(1, L) : 1 - i / M.max(1, Rr), 0, 1); e = M.pow(q, 0.45); n0 = KT.big(i + 400, 3, 9); top = M.max(-9, W.thin ? -1 + (n0 - 0.5) * 7 : -8 * e + (n0 - 0.5) * 6); low = W.thin ? M.min(9, top + 5 + 5 * e * h(i >> 2, 3, 8)) : 9 * cl(e * 1.7, 0, 1); if (low <= top) continue;
      col(p, m[2], x0 + i, top, low - top); if (h(i, p.v, 5) > 0.3) col(p, m[1], x0 + i, top, 1); if (h(i >> 1, p.v, 6) > 0.72) col(p, m[4], x0 + i, top + 2 + h(i >> 1, 2, 6) * 4, 1);
      j = M.floor((i + 600) / 6); if (h(j, 9, 9) > (W.thin ? 0.6 : 0.24) && M.abs((i + 600) % 6 - 2.5 - (h(j, 7, 9) - 0.5) * 2) < 1 + h(j, 7, 9)) { e = W.drip * 1.5 * q * (12 + 60 * h(j, 8, 9)); if (e > 1) { col(p, m[2], x0 + i, 9, M.min(56, e)); if ((i + 600) % 6 === 2) col(p, m[3], x0 + i, 9, M.min(52, e * 0.8)); } }
    }
  }
  // letup: a light on the back of each empty chair (feast_place.js, rowBack: four chairs, 52 apart, 0.86 as fast as the table), from the middle outwards. And on the stumps of candles that broke
  var TOP = [68, 58, 72, 62], OFFX = [0, 0, 8, 0];
  function lights(Q, p) {
    var i, x, yy, u, m = HUES[2], x0 = -KT.md(p.cx * 0.86 + 20, 208), L = p.o.ware; for (i = 0; i < 8; i++) { x = M.round(x0 + i * 52 + 26 + OFFX[i & 3]); if (x < -4 || x > 184) continue; u = Q.glow * 130 - M.abs(x - 90); if (u < 0) continue; yy = p.fy - 7 - TOP[i & 3]; KT.fill(p.g, KT.INK, x - 2, yy - 8, 5, 9); KT.fill(p.g, m[5], x - 1, yy - 7, 3, 7); if (u < 9) KT.flame(p.g, x, yy - 13, i + 3, p.t, p.wind); KT.flame(p.g, x, yy - 8, i, p.t, p.wind); }
    for (i = 0; i < L.length; i++) if (L[i].k === 'stump' && L[i].y === 0 && !(L[i].a % 360) && M.abs(L[i].x - Q.c) < Q.glow * 150) KT.flame(p.g, L[i].x - p.cx, p.fy + (L[i].z ? 3 : -9), i, p.t, p.wind);
  }
  function col(p, c, x, yy, q) { x -= p.cx; if (x < 0 || x > 179 || x + p.cx < 2 || x + p.cx > 357) return; KT.fill(p.g, c, x, p.fy + yy, 1, q); }

  // ================================================================ he is beaten
  function aside(S, k, x, sec) { var q = K.dish(S, k); q.go = 0; tw(q, 'x', x, sec, 'out'); q.lid.held = null; }
  function clear(S, c, r) { var L = S.o.ware, i, w, e; for (i = 0; i < L.length; i++) { w = L[i]; if (M.abs(w.x - c) > r || w.y < -2) continue; e = w.x < c ? -1 : 1; w.vx = e * (r + 20 - M.abs(w.x - c)) * 2.6; w.vy = -rnd(20, 44); w.va = 0; w.top = 0; } }
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, d = V.x >= P.x ? 1 : -1, c, Q, X, i, x, w; ST.set('', 0); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.flip = d < 0; V.flip = d > 0; if (o.tip) K.tip(S, 0, 0.3); if (o.ruck) K.ruck(S, o.ruck.x, 0, 0.5); o.hang = 0;
    KIND.forEach(function (a) { var l = K.lid(S, a); if (l.held || l.away) K.home(S, a, 0.4); });
    if (!K.small(S)) {
      // he hangs in his chair, high above you. If he sits too near the end of the table, he comes once more, chair and all, and stops short: nothing is left
      x = cl(V.x, 130, 230); cam(S, 1, x - d * 24, 5); k.play(V, 'kneel', 0.3, 0, 1);
      if (M.abs(x - V.x) > 8) { w = 0.3 + M.abs(x - V.x) / 260; k.play(V, 'dash'); k.go(V, x, w, k.eIO); sfx('draw', 0.4, 0.8); sfx('dash', 0.6, 0.6); if (d * (x - P.x) < 62) { k.play(P, 'leap', 0.1); P.land = 'land'; k.hop(P, x - d * 66, 12, 0.34); } yield w; K.lean(S, 12, 0.3); k.play(V, 'kneel', 0.3, 0, 1); sfx('stone', 0.6, 0.5); }
      if (M.abs(P.x - (x - d * 62)) > 5) { P.flip = x - d * 62 < P.x; w = walk(S, P, x - d * 62, 90); yield M.min(1.1, w); P.flip = d < 0; }
      // you look up. Then your foot
      k.halt(P); k.play(P, 'fd_foot', 0.6); sfx('silence', 1, 0.8); yield 0.55; k.cut(P, 'kick', 0.16); k.go(P, x - d * 45, 0.16, k.eIn); yield 0.16; sfx('land', 0.6, 1); sfx('clank', 0.6, 0.6); k.hold(0.08); k.shake(3); k.punch(0.06); buzz([25]); k.spark(x - d * 19, -24, 8, -PI / 2, 3, 180, 23, 21); K.lean(S, 34, 0.5); k.play(V, 'stagger', 0.4); sfx('yank', 0.35, 1); yield 0.42;      // it stands on two legs, and thinks about it
      K.chairDown(S, 6); k.play(P, 'guard', 0.3); k.go(P, x - d * 58, 0.4, k.eIO); yield 0.34; tw(o.seat, 'x', cl(o.seat.x + d * 40, 40, 320), 0.7, 'out'); yield 0.3;
    } else { k.play(V, 'fk_down', 0.7); sfx('step', 0.5); sfx('glass_clink', 0.6, 0.5); cam(S, 1.1, (P.x + V.x) / 2, 5); yield 0.3; }
    // what is left of him
    c = cl(V.x - d * HE, 84, 276); Q = hang(S, c, d); X = function (u) { return c + d * u; }; k.halt(V); V.y = 0; V.airborne = false; V.land = ''; V.flip = d > 0; k.play(V, 'fk_down', 0.6); sfx('step', 0.45); sfx('clank', 1.3, 0.4); if (M.abs(V.x - X(HE)) > 2) k.go(V, X(HE), 0.4, k.eIO);
    tw(R.Art.feastHost, 'level', 0.3, 0.6); K.snuff(S, X(90), 60); w = cl(M.abs(P.x - X(-YOU)) / 80, 0.2, 1); if (M.abs(P.x - X(-YOU)) > 6) { P.flip = X(-YOU) < P.x; k.play(P, 'walk'); k.go(P, X(-YOU), w, k.eLin); } cam(S, 1.22, c, 4); yield w; P.flip = d < 0; k.play(P, 'fd_look'); yield M.max(0.05, 0.5 - w);
    Q.fork = { x: X(14), y: 6, a: d > 0 ? 0 : 180 }; Q.knife = { x: X(34) }; sfx('clank', 1.7, 0.4);
    // like a host: first the cloth. He wipes it clean with his sleeve, once to your side, once to his
    k.play(V, 'fk_wipe', 0.95); yield 0.2;
    for (i = 0; i < 2; i++) { sfx('curtain', 1.5 - i * 0.2, 0.5); sfx('glass_clink', 0.7 + i * 0.2, 0.5); clear(S, c, 46); KIND.forEach(function (a, j) { if ((K.dish(S, a).on === 'p') === (i === 0)) aside(S, a, X(i ? 58 + j * 17 : -56 - j * 17), 0.4); }); yield 0.34; }
    // the last whole plate
    k.play(V, 'fk_back', 0.7); yield 0.34; Q.plate = { hand: V, dx: -d * 5, dy: 1, x: 0, y: 0 }; Q.loaf = {}; sfx('glass_clink', 0.6, 0.6); yield 0.36; Q.cup = { x: X(12), y: 0, a: 0 }; Q.plate.hand = null; tw(Q.plate, 'x', X(6), 0.14); tw(Q.plate, 'y', 0, 0.14, 'in'); yield 0.14; sfx('glass_clink', 0.8, 0.6);
    k.play(V, 'fk_push', 0.8); yield 0.16; sfx('draw', 0.7, 0.4); sfx('shove', 1.3, 0.3); tw(Q.plate, 'x', X(-4), 0.6, 'io'); yield 0.66; k.play(V, 'fk_beg'); sfx('hunt_breath', 1.3, 0.3); cam(S, 1.3, c, 3); yield 0.5; S.fdt = 0;
  }
  // he pushes it one finger further, and then he only turns it a little
  function wait(S, dt) { var Q = S.fd, a = S.fdt || 0, i; if (!Q || !Q.plate) return; S.fdt = a + dt; i = M.floor(S.fdt / 2.2); if (i === M.floor(a / 2.2)) return; if (i < 4) { tw(Q.plate, 'x', Q.plate.x - Q.d * 1.4, 0.3); S.V.x -= Q.d * 0.5; sfx('draw', 0.8, 0.22); sfx('glass_clink', 1.5, 0.14); } else { sfx('glass_clink', 1.3, 0.16); tw(Q.plate, 'x', Q.plate.x + (i & 1 ? 1 : -1), 0.2); } }
  function begin(S) { var k = S.kit; k.halt(S.P); k.halt(S.V); S.busy = true; S.P.free = S.V.free = true; S.P.y = S.V.y = 0; return S.fd; }

  // ================================================================ BREAK: red
  function* broke(S) {
    var k = S.kit, P = S.P, V = S.V, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; }, L, i, w, a, foot, e, seat = S.o.seat, z = [0, 0];
    // you go. He looks after you, over his plate
    P.flip = d > 0; w = walk(S, P, X(-94), 100); cam(S, 1.34, X(12), 4); for (i = 0; i < 3; i++) { sfx('step', 0.8 - i * 0.06, 0.6 - i * 0.15); yield w / 3; } k.play(V, 'fk_up', 0.7, 0, 0); sfx('hunt_silence', 1, 0.5); yield 0.3;
    // something is dragged. Then a silver hill on your two legs
    sfx('draw', 0.35, 0.9); sfx('clang', 0.4, 0.5); K.snuff(S, X(-40), 60); yield 0.35; P.flip = d < 0; P.x = P.px = X(-96); L = Q.lid = { x: P.x, y: -19, a: 0, shade: 1 }; Q.hook = function () { L.x = P.x + d; L.y = -19 - M.abs(M.sin(S.st.clock * 10.4)) * 1.6; }; S.st.top = 'p'; cam(S, 1.18, X(-6), 3); w = walk(S, P, X(-25), 58, 'fd_carry'); k.play(V, 'fk_up', 0.9);
    for (i = 0; i < 4; i++) { sfx('step', 0.45, 0.8); sfx('clang', 0.42 + i * 0.03, 0.22); k.shake(0.8); K.hop(S, P.x, 30, 24); yield w / 4; }
    // up with it. For a moment it is over both of you
    k.halt(P); Q.hook = null; k.play(P, 'fd_heave', 0.5); tw(L, 'y', -36, 0.42, 'out'); tw(L, 'a', d * 12, 0.4); sfx('yank', 0.5, 0.7); k.play(V, 'fk_under', 0.5, 0, 0); cam(S, 1.12, X(2), 6); yield 0.42; sfx('silence', 1, 1); tw(L, 'x', X(4), 0.5); tw(L, 'y', -42, 0.4); yield 0.5;
    k.play(P, 'fd_put', 0.6); k.play(V, 'fk_under', 0.4, 1, 1); tw(L, 'x', X(27), 0.15, 'in'); tw(L, 'y', 0, 0.15, 'in'); tw(L, 'a', 0, 0.12); sfx('whoosh_s', 0.4, 0.9); yield 0.15;
    // its rim goes through the plate. Half of the bread is yours
    V.hidden = true; Q.cup = Q.fork = Q.knife = Q.plate = Q.loaf = null; Q.bits = [{ x: X(-14), y: 0, left: d > 0 }]; tw(Q.bits[0], 'x', X(-38), 0.5, 'out'); K.fling(S, 'half', at(S, X(-10)), -6, -d * 70, -90); K.fling(S, 'shard', at(S, X(-8)), -6, -d * 40, -130); crumbs(Q, X(-8), -2, 8);
    sfx('big_bell', 0.8, 1); sfx('clang', 0.36, 1); sfx('land', 0.4, 1); sfx('glass_clink', 0.7, 0.8); k.hold(0.12); k.shake(7); k.kick(0, 5); k.punch(0.08); buzz([60]); K.hop(S, X(27), 150, 150); K.snuff(S, X(30), 70); k.ring(X(27), 2, 60, 0.22, 0.4, 23, 4); k.puff(X(-6), -d * 60, true); k.puff(X(60), d * 60, true); yield 0.2;
    // it shakes. You get up on it, and sit
    for (i = 0; i < 2; i++) { tw(L, 'a', i ? -6 : 6, 0.05); tw(L, 'y', -2.6, 0.05, 'out'); sfx('clang', 0.7 + i * 0.1, 0.6); k.shake(1.4); yield 0.08; tw(L, 'a', 0, 0.07); tw(L, 'y', 0, 0.07, 'in'); yield 0.14; }
    L.back = true; k.play(P, 'fd_low', 0.14); sfx('leap', 0.8, 0.5); yield 0.12; k.play(P, 'fd_hop', 0.3); k.hop(P, X(27), 24, 0.38, -43); P.land = 'fd_perch'; cam(S, 1.1, X(14), 4); yield 0.38; k.halt(P); P.y = -43; P.airborne = true; k.play(P, 'fd_perch'); sfx('land', 0.8, 0.8); sfx('big_bell', 0.6, 0.4); k.shake(2); tw(L, 'y', 1, 0.05); yield 0.35;
    sfx('clang', 1, 0.35); k.shake(0.8); tw(L, 'a', 3, 0.05); yield 0.06; tw(L, 'a', 0, 0.06); yield 0.45; sfx('clank', 1.2, 0.2); yield 0.25;
    // quiet. It comes out from under the rim, like spilt wine
    Q.wine = { x: X(27), l: 26, r: 26, hue: 1, drip: 0 }; tw(Q.wine, 'l', 74, 2.6, 'out'); tw(Q.wine, 'r', 74, 2.6, 'out'); tw(Q.wine, 'drip', 1, 4, 'out'); sfx('splash', 0.45, 0.35); cam(S, 1, X(20), 3); yield 0.8; pour(S, 'break', X(27), 6, 0.05, 0.5); yield 0.35; tw(ST, 'k', 1, 2.8, 'in');
    // his chair. You hang yourself on its leg, and it gets up
    e = -seat.dir; seat.fall = false; foot = function (q) { K.pivot(q, 17, 5, z); return [seat.x + seat.dir * z[0], -z[1]]; }; a = foot(90); w = a[0] - e * 5; k.play(P, 'fd_hop', 0.3); P.flip = w < P.x; k.hop(P, cl(X(27) + H.sgn(w - X(27)) * 46, 20, 340), 10, 0.4, 0); P.land = 'fd_low'; sfx('leap', 0.7, 0.4); cam(S, 1, (X(27) + seat.x + e * 16) / 2, 3); yield 0.42; sfx('step', 0.7, 0.6); P.y = 0; P.airborne = false;
    if (M.abs(w - P.x) > 6) { P.flip = w < P.x; w = walk(S, P, w, 110); yield M.min(1.2, w); } P.flip = e < 0; k.play(P, 'fd_hang'); k.lift(P, -9, 0.12, k.eOut); sfx('yank', 0.6, 0.7); yield 0.14; k.halt(P); P.airborne = true; seat.a = 90; Q.hook = function () { a = foot(seat.a); P.x = P.px = a[0] - e * 3; P.y = M.min(0, a[1] + 31); if (P.clip !== 'fd_low' && a[1] > -22) k.play(P, 'fd_low', 0.3); }; tw(seat, 'a', 74, 0.24); yield 0.3; tw(seat, 'a', 0, 0.62, 'in'); sfx('draw', 0.3, 0.9); sfx('shove', 0.4, 0.7); yield 0.62;
    Q.hook = null; P.y = 0; P.airborne = false; sfx('door_burst', 0.5, 0.8); sfx('stone', 0.5, 0.8); k.shake(4); K.hop(S, seat.x, 90, 100); k.puff(seat.x - e * 20, -e * 50, true); k.puff(seat.x + e * 24, e * 40, true); buzz([30]); tw(seat, 'a', -6, 0.08, 'out'); yield 0.1; tw(seat, 'a', 0, 0.2); k.play(P, 'fd_rest'); k.go(P, P.x - e * 3, 0.4, k.eIO); yield 0.4; K.snuff(S); sfx('gust', 0.5, 0.6); yield 0.7; ST.set('break', 1);
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; }, i, L, A, B;
    // the sword goes away, and you sit down at his table
    k.play(P, 'sheathe7', 0.7); sfx('sheathe', 0.9, 0.7); cam(S, 1.3, c, 4); k.play(V, 'fk_up', 0.6, 0, 0); yield 0.7; k.play(P, 'fd_sit'); k.go(P, X(-YOU + 4), 0.3, k.eIO); sfx('step', 0.8, 0.5); yield 0.32; sfx('curtain', 1.4, 0.3); k.play(V, 'fk_sit'); yield 0.3;
    // the loaf. It is an old loaf
    k.play(P, 'fd_loaf', 0.7); tw(Q.plate, 'x', X(-7), 0.3); yield 0.24; Q.loaf.hand = P; sfx('tick', 0.6, 0.4); yield 0.45; k.play(P, 'fd_crack', 0.5); Q.loaf = null; A = { hand: P, i: 11, left: d < 0 }; B = { hand: P, i: 16, left: d > 0 }; Q.bits = [A, B]; sfx('crack', 1.7, 0.8); sfx('stone', 2, 0.3); crumbs(Q, X(-YOU + 11), -10, 16); k.punch(0.05); buzz([15]); pour(S, 'letup', X(-YOU + 11), -10, 0.05, 0.4); yield 0.55;
    // his half
    k.play(P, 'fd_half', 0.7); yield 0.3; k.play(V, 'fk_take', 1.25); sfx('hunt_breath', 1.2, 0.35); tw(ST, 'k', 0.09, 0.9); yield 0.86; A.hand = V; sfx('tick', 0.9, 0.5); k.play(P, 'fd_sit'); yield 0.25;
    // you first. Then he
    k.play(P, 'fd_eat', 1.3); yield 0.3; sfx('tick', 0.5, 0.4); crumbs(Q, X(-YOU + 9), -12, 3); B.eaten = 1; yield 0.3; k.play(V, 'fk_eat', 1.3); yield 0.3; sfx('tick', 0.45, 0.4); crumbs(Q, X(HE - 7), -14, 4); A.eaten = 1; tw(R.Art.feastHost, 'level', 0.95, 1.6); yield 0.45; sfx('tick', 0.5, 0.35); crumbs(Q, X(HE - 7), -14, 3); yield 0.3;
    // enough, says the cup
    A.hand = null; A.x = X(HE - 21); A.y = -2; k.play(V, 'fk_cup', 1.4); yield 0.24; Q.cup.hand = V; sfx('glass_clink', 1.1, 0.4); yield 0.4; tw(Q.cup, 'a', 180, 0.3); sfx('whoosh_f', 1.6, 0.25); yield 0.42; Q.cup.hand = null; tw(Q.cup, 'x', X(11), 0.06); tw(Q.cup, 'y', 0, 0.06, 'in'); yield 0.07; sfx('glass_clink', 0.55, 0.9); sfx('bell', 1.2, 0.5); k.punch(0.03); K.hop(S, X(12), 40, 30);
    // and it goes along the table, from the cup outwards
    tw(ST, 'k', 1, 3.0, 'in'); cam(S, 1, c, 1.8); L = o.ware.filter(function (w) { return (w.k === 'candle' || w.k === 'sticks') && !w.out; }).sort(function (a, b) { return M.abs(a.x - c) - M.abs(b.x - c); }); yield 0.2; o.dim = M.min(o.dim, 1); tw(Q, 'glow', 1, 2.1, 'lin');
    for (i = 0; i < M.min(9, M.max(5, L.length)); i++) { if (L[i]) { L[i].lit = true; k.burst('ember', L[i].x, -14, 3, -PI / 2, 1, 0.7); } sfx('ember', 1.1 + i * 0.05, 0.5); sfx('glass_clink', 0.8 + i * 0.11, 0.22); if (i === 1) { k.play(V, 'fk_sit'); k.play(P, 'fd_sit', 0, 1, 2); } if (i === 4) o.dim = 0; yield 0.24; }
    for (; i < L.length; i++) L[i].lit = true; if (o.chand && !o.chand.down) { o.chand.lit = true; sfx('ember', 0.8, 0.7); } sfx('bell', 0.9, 0.4); k.play(P, 'fd_eat', 1.3); yield 0.5; k.play(V, 'fk_eat', 1.3); A.hand = V; yield 0.8; k.play(V, 'fk_sit'); k.play(P, 'fd_sit'); ST.set('letup', 1);
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; }, i;
    // you kneel down to him and put a hand to the plate. He lifts it for you
    k.play(P, 'sheathe7', 0.55); sfx('sheathe', 1, 0.6); cam(S, 1.4, c, 4); yield 0.55; k.play(P, 'fd_reach', 0.8); k.go(P, X(-YOU + 4), 0.4, k.eIO); yield 0.36; k.play(V, 'fk_give', 0.8); yield 0.14; sfx('glass_clink', 1, 0.4); tw(Q.plate, 'x', X(-3), 0.3); tw(Q.plate, 'y', -5, 0.4, 'out'); sfx('hunt_breath', 1.4, 0.35); yield 0.95;
    // and your hand goes on, past the plate
    sfx('silence', 1, 1); yield 0.25; tw(Q.cup, 'x', X(34), 0.3, 'out'); tw(Q.cup, 'a', 90, 0.2); k.play(P, 'fd_seize', 0.4); k.play(V, 'fk_seized', 0.8); k.go(P, X(-15), 0.09, k.eOut); k.go(V, X(24), 0.12, k.eOut); sfx('lock', 0.8, 0.9); sfx('yank', 0.9, 0.7); k.shake(2.4); k.punch(0.06); buzz([20]); tw(Q.plate, 'y', 0, 0.16, 'in'); tw(Q.plate, 'x', X(-1), 0.16); yield 0.16;
    i = at(S, X(-2)); Q.plate = Q.loaf = null; Q.bits = [{ x: X(-6), y: 0, left: d > 0 }]; tw(Q.bits[0], 'x', X(-34), 0.6, 'out'); K.fling(S, 'half', i, -3, -d * 50, -70); K.fling(S, 'shard', i, -3, -d * 90, -90); K.fling(S, 'half', i, -3, d * 26, -60); sfx('glass_clink', 0.6, 0.9); sfx('stone', 1.6, 0.4); yield 0.4;
    // his own fork
    k.cut(P, 'fd_fork', 0.86); yield 0.17; Q.fork.hand = P; Q.fork.a = d > 0 ? 10 : 170; sfx('draw', 1.2, 0.8); tw(Q.fork, 'a', d > 0 ? -70 : 250, 0.3); cam(S, 1.42, X(4), 6); yield 0.3; k.play(V, 'fk_seized', 0.3, 2, 2); yield 0.37; Q.fork.a = -90; yield 0.03;
    Q.fork.hand = null; Q.fork.x = X(5); Q.fork.y = -28; Q.fork.a = -90; k.play(V, 'fk_pinned', 0.9); sfx('deathblow', 0.9, 0.8); sfx('clank', 0.5, 1); sfx('land', 0.7, 1); sfx('lie', 0.7, 0.6); k.hold(0.16); k.shake(6); k.kick(0, 4); k.punch(0.1); buzz([60]); K.hop(S, X(5), 90, 110); k.spark(X(5), 0, 10, -PI / 2, 2.4, 190, 23, 21); H.stone(S, X(5), 0, 5, -d); Q.fork.shake = 4; tw(Q.fork, 'shake', 0, 0.7, 'out'); pour(S, 'betray', X(5), 2, 0.07, 0.3); yield 0.7;
    // you get up. In his coat something has broken
    k.play(P, 'rise', 0.4); yield 0.3; k.play(P, 'fd_rest'); k.go(P, X(-YOU), 0.6, k.eIO); sfx('crack', 1.3, 0.7); sfx('glass_storm', 1.4, 0.25); cam(S, 1.18, X(-2), 3); tw(R.Art.feastHost, 'level', -0.3, 3.2, 'lin'); Q.wine = { x: X(20), l: 3, r: 3, hue: 3, drip: 0, thin: true }; tw(Q.wine, d > 0 ? 'l' : 'r', 66, 3.0); tw(Q.wine, d > 0 ? 'r' : 'l', 22, 2.4, 'out'); tw(Q.wine, 'drip', 1, 4.2); sfx('cup_pour', 0.7, 0.8); yield 0.45;
    for (i = 0; i < 2; i++) { k.play(V, 'fk_tug', 0.55); sfx('yank', 0.8 - i * 0.15, 0.6 - i * 0.15); sfx('clank', 0.8, 0.4); k.shake(1.6 - i * 0.7); Q.fork.shake = 3 - i; tw(Q.fork, 'shake', 0, 0.4); K.hop(S, X(10), 40, 40); yield 0.62; if (!i) tw(ST, 'k', 1, 3.2, 'in'); }
    k.play(V, 'fk_sink', 1.7); sfx('splash', 0.7, 0.4); yield 0.6; k.play(P, 'fd_rest'); k.go(P, X(-YOU - 9), 0.4, k.eIO); sfx('step', 0.8, 0.5); K.snuff(S, X(30), 90); yield 0.7; sfx('glass_clink', 0.4, 0.3); cam(S, 1.08, X(-6), 2); yield 0.8; ST.set('betray', 1);
  }

  F.on('feast', { kneel: kneel, wait: wait, break: broke, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
