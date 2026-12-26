// SHOW ME MY RIVAL 2.0 - the Stage: how he comes on, the blows he wins there, and how you lose. See v2/LOOK.md.
// A = him, L = you, d the way from him to you. One stage trick for each blow; the sentence above a move says it.
// Clips sh_* and sounds stg_* (clap, switch, flat, tear, tin, rope, board) are defined here; the other files of the room may use them.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, RED = Q.cloth, sfx = H.sfx, cl = H.cl;
  var PIT = 33;                                                        // rows from the back of the boards to the footlights: over them is the dark of the hall

  // ================================================================ sounds of a theatre
  (function () {
    var A = R.Audio && R.Audio._kit; if (!A || !A.def || !A.S) return; var def = A.def, osc = A.osc, noise = A.noise;
    function air(v, t, dur, pk, f, f1, q) { noise(v, t, dur, pk, { ft: 'bandpass', f: f, f1: f1, gt: dur * 0.8, q: q || 1, a: 0.002 }); }
    def('stg_clap', 1, 0.5, 0, function (v, t, p) { air(v, t, 0.05, 0.9, 1500 * p, 900 * p, 1.6); air(v, t + 0.008, 0.07, 0.6, 2300 * p, 1200 * p, 1.2); air(v, t + 0.16, 0.12, 0.09, 1100 * p, 700 * p, 1); });
    def('stg_switch', 1, 0.5, 0, function (v, t, p) { osc(v, 'square', 210 * p, t, 0.025, 0.5, { f1: 90 * p }); noise(v, t, 0.012, 0.7, { ft: 'highpass', f: 2600 * p, a: 0.001 }); osc(v, 'triangle', 120 * p, t + 0.045, 0.06, 0.6, { f1: 60 * p }); });
    def('stg_board', 1, 0.6, 0, function (v, t, p) { osc(v, 'sine', 150 * p, t, 0.16, 0.9, { f1: 62 * p }); osc(v, 'triangle', 330 * p, t, 0.05, 0.35, { f1: 170 * p }); air(v, t, 0.03, 0.4, 900 * p, 500 * p, 1); });
    def('stg_flat', 2, 0.7, 1, function (v, t, p) { osc(v, 'sine', 92 * p, t, 0.5, 1, { f1: 34 * p }); air(v, t, 0.16, 0.9, 700 * p, 180 * p, 0.7); air(v, t + 0.012, 0.05, 0.8, 1900 * p, 800 * p, 0.8); air(v, t + 0.05, 0.6, 0.22, 380 * p, 120, 0.6); osc(v, 'triangle', 240 * p, t + 0.07, 0.1, 0.3, { f1: 110 * p }); });
    def('stg_tear', 1, 0.5, 0, function (v, t, p) { var i; for (i = 0; i < 9; i++) air(v, t + i * 0.021 + (i * 7 % 3) * 0.004, 0.026, 0.45 + (i % 3) * 0.2, (1300 + i * 190) * p, (1900 + i * 200) * p, 1.4); });
    def('stg_tin', 1, 0.42, 1, function (v, t, p) { var i; for (i = 0; i < 7; i++) osc(v, 'triangle', [61, 83, 97, 131, 179, 233, 311][i] * p, t + i * 0.03, 0.9 - i * 0.07, 0.34, { f1: [74, 70, 118, 109, 214, 190, 370][i] * p }); air(v, t, 0.9, 0.5, 420 * p, 160 * p, 0.8); air(v, t + 0.12, 0.5, 0.3, 2100 * p, 700 * p, 2); });
    def('stg_rope', 1, 0.42, 0, function (v, t, p) { var i; for (i = 0; i < 6; i++) { osc(v, 'triangle', (420 + (i & 1) * 90) * p, t + i * 0.05, 0.03, 0.3, { f1: 300 * p }); } air(v, t, 0.34, 0.4, 800 * p, 1700 * p, 2.4); });
  })();

  // ================================================================ his poses: each held as if there were applause
  function clip(n, dur, o, his, yours) { if (o.quiet === undefined) o.quiet = true; G7.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // one arm flung back, chest out, the point up before him
  clip('sh_pose', [140, 900, 900], { loop: true, loopFrom: 1, snap: [0.4, 0, 0], fast: 0.08 }, [
    { h: [-1, 15.4], n: [1, 26.4], b: 0.4, f: [7, 0], g: [-7, 0], a: [6, 20], s: 40, o: [2, 21], of: 1, r: 0 },
    { h: [0.6, 16.4], n: [-0.6, 28], b: 1.8, f: [8, 0], g: [-8, 0], a: [12.6, 25], s: 34, o: [-15, 29], oe: 1, fg: 1, r: 14 },
    { h: [0.6, 16.4], n: [-0.8, 28], b: 1.9, f: [8, 0], g: [-8, 0], a: [12.6, 25.4], s: 36, o: [-15, 29.6], oe: 1, fg: 1, r: 17 }]);
  // the bow: hand on the heart, down, the arm goes out behind; HELD; up again
  clip('sh_bow', [200, 200, 700, 700], { loop: true, loopFrom: 2, fast: 0.09 }, [
    { h: [0, 16.4], n: [0.2, 28], b: 1, f: [5, 0], g: [-5, 0], a: [-10, 20], s: 206, o: [4, 21], of: 1, r: 10 },
    { h: [-4, 14.6], n: [4.6, 22], b: -1.2, f: [9, 0], g: [-7, 0], a: [-12, 19], s: 186, o: [9, 15], of: 1, r: -22 },
    { h: [-7, 13.2], n: [6.4, 16], b: -1.8, f: [11, 0], g: [-8, 0], a: [-13, 22], s: 164, o: [12.6, 6], of: 1, fg: 1, r: -40 },
    { h: [-7, 13], n: [6.8, 15.4], b: -1.9, f: [11, 0], g: [-8, 0], a: [-13, 22.6], s: 161, o: [12.6, 5.4], of: 1, fg: 1, r: -44 }]);
  // the same bow with the blade in it: it comes round under him and up
  clip('sh_bowcut', [150, 170, 90, 500, 400], { contact: 2, snap: [0, 0.75, 0, 0, 0], fast: 0.03, quiet: false }, [
    { h: [0, 16.4], n: [0.2, 28], b: 1, f: [5, 0], g: [-5, 0], a: [-10, 20], s: 206, o: [4, 21], of: 1, r: 10 },
    { h: [-6, 13.8], n: [5.6, 18], b: -1.6, f: [10, 0], g: [-8, 0], a: [-11, 17], s: 196, o: [11, 9], of: 1, r: -36 },
    { h: [-6, 13], n: [7, 15.6], b: -1.9, f: [11, 0], g: [-8, 0], a: [13.4, 9], s: 2, o: [-8, 18], oe: 1, r: -42 },
    { h: [-6, 13], n: [6.6, 16], b: -1.9, f: [11, 0], g: [-8, 0], a: [12, 21], s: 46, o: [-14, 24], oe: 1, fg: 1, r: -42 },
    { h: [-6, 13], n: [6.8, 15.8], b: -1.9, f: [11, 0], g: [-8, 0], a: [12, 21.6], s: 49, o: [-14, 24.6], oe: 1, fg: 1, r: -45 }]);
  // the point goes up into the lamp
  clip('sh_snuff', [150, 120, 400], { contact: 1, snap: [0.5, 0, 0], fast: 0.04 }, [
    { h: [-3, 11], n: [-1, 21.6], b: 0.2, f: [6, 0], g: [-8, 0], a: [6, 13], s: 70, o: [-9, 18], r: 14 },
    { h: [1, 17.6], n: [1.6, 29], b: 0.8, f: [4, 1], g: [-5, 0], a: [6, 40], s: 84, o: [-11, 20], fg: 1, r: 34 },
    { h: [1, 17.6], n: [1.6, 29], b: 0.8, f: [4, 1], g: [-5, 0], a: [6, 40.4], s: 86, o: [-11, 20], fg: 1, r: 34 }]);
  // dying, for the back row: a hand to the heart, the arm to heaven, round, and down
  clip('sh_dying', [260, 260, 260, 240, 160, 700], { snap: [0, 0.2, 0.2, 0.3, 0, 0], fast: 0.06 }, [
    { h: [-3, 14], n: [-4, 24.6], b: 1.6, f: [6, 0], g: [-8, 0], a: [-10, 12], s: 210, o: [3, 21], of: 1, r: 24 },
    { h: [-4, 12.4], n: [1, 21.6], b: -1.4, f: [6, 0], g: [-10, 0], a: [-8, 9], s: 200, o: [3, 17], of: 1, r: -26 },
    { h: [-2, 14.6], n: [-5, 24.4], b: 2.4, f: [6, 0], g: [-8, 0], a: [-12, 16], s: 214, o: [9, 38], oe: 1, fg: 1, r: 40 },
    { deep: 1, h: [-4, 8], n: [-6, 18.6], b: 1.8, f: [7, 0], g: [-10, 0], a: [-14, 8], s: 200, o: [6, 32], oe: 1, fg: 1, r: 44 },
    { h: [2, 4.6], n: [-9, 6], b: 1.2, f: [13, 1], g: [9, 0], a: [-17, 3], s: 184, o: [-6, 16], fg: 1, r: 74 },
    { h: [2, 3.6], n: [-10, 3.4], b: 0.4, f: [14, 0.4], g: [9, 0], a: [-18, 1.4], s: 181, o: [-15, 1], r: 84 }]);
  // you: a hand against the light
  clip('sh_shade', [220, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, null, [
    { h: [0, 11], n: [1, 19.6], b: 0, f: [4, 0], g: [-4, 0], a: [-5, 9], s: 215, o: [5, 15], of: 1, r: 0 },
    { h: [-1.4, 10.6], n: [-1.4, 19], b: 0.8, f: [4, 0], g: [-6, 0], a: [-6, 9], s: 215, o: [6, 24], oe: 1, of: 1, fg: 1, r: 12 },
    { h: [-1.4, 10.4], n: [-1.6, 18.8], b: 0.9, f: [4, 0], g: [-6, 0], a: [-6, 9], s: 215, o: [6, 23.6], oe: 1, of: 1, fg: 1, r: 9 }]);

  // ================================================================ painted things, made once
  var ART = null, WW = 104, WH = 66, GW = 104, GH = 112;
  function art() {
    if (ART) return ART;
    // a wave sawn out of board, rolling to the right: back, crest, claw, and the hollow under it
    function wave(x, y) { var top = x < 60 ? 8 + 46 * M.pow(1 - x / 60, 1.7) : 8 + (x - 60) * (x - 60) * 0.017, hx = (x - 82) / 19, hy = (y - 38) / 21; if (y < top) return 0; if (hx * hx + hy * hy < 1) return 0; if (x > 70 && y > 38 && x > 70 + M.max(0, y - 52) * 1.6) return 0; if (x > 98) return 0; return 1; }
    function gate(x, y) {
      var u = M.abs(x - GW / 2), t; if (u < 15 && y > GH - (54 + (u > 9 ? -(u - 9) * 1.6 : 0))) return 0;                             // the doorway
      t = u > 30 ? ((x >> 2) % 3 === 0 && y < 7 ? 0 : 1) : (y > 26 + ((x >> 2) % 3 === 0 ? 5 : 0) ? 1 : 0); return t && u < 51 ? 1 : 0;
    }
    ART = {
      wave: K.sheets(WW, WH, function (x, y, v) {
        var f = K.fl(x + v * 37, y + v * 11), s = K.st(x + v * 19, y * 2 + v * 7), q, r; if (!wave(x, y)) return -1; if (!wave(x - 1, y) || !wave(x + 1, y) || !wave(x, y - 1)) return 0;
        q = wave(x, y - 4 - (f * 5 | 0)) && wave(x + 3, y - 2); if (!q) return f > 0.1 ? 6 : 4;                                            // foam
        r = M.sqrt((x - 82) * (x - 82) + (y - 38) * (y - 38)); if (M.sin(r / 3.1 + s) > 0.45) return s > 0.3 ? 5 : 3; return s > 0.7 ? 3 : s > 0.35 ? 2 : 1; }),
      gate: K.sheets(GW, GH, function (x, y, v) {
        var f = K.fl(x + v * 29, y + v * 17), s = K.st(x * 2 + v * 13, y + v * 31), u = M.abs(x - GW / 2), by = y % 9, bx = (x + ((y / 9 | 0) & 1) * 7) % 14; if (!gate(x, y)) return -1; if (!gate(x - 1, y) || !gate(x + 1, y) || !gate(x, y - 1)) return 0;
        if (u < 19 && y > GH - 60) return f > 0.2 ? 5 : 2; if (u > 30 && u < 32) return 0; if (u > 36 && u < 44 && y > 24 && y < 42) return f > 0.86 ? 3 : 0;      // the arch, the towers' windows
        if ((by === 0 || bx === 0) && f > 0.24) return 0; return s > 0.8 ? 5 : s > 0.42 ? 4 : s > 0.14 ? 3 : 2; }),
      gateB: K.sheets(GW, GH, function (x, y, v) { var s = K.st(x * 2 + v * 13, y + v * 31), u = M.abs(x - GW / 2); if (!gate(x, y)) return -1; if (!gate(x - 1, y) || !gate(x + 1, y) || !gate(x, y - 1)) return 6; if (M.abs(u - 44) < 3 || M.abs(u - 22) < 3 || M.abs(y - 40) < 5 || M.abs(y - 92) < 5 && u > 20) return s > 0.12 ? 5 : 2; return s > 0.85 ? 2 : 1; })
    };
    return ART;
  }
  function v3() { return M.floor(R.Engine.real * 6) % 3; }
  // the wave with its middle at world x, rolling the way d; up: how many of its rows stand above the boards
  function drawWave(g, x, base, d, up, y0) {
    var a = art().wave[v3()].get(0), h = M.round(cl(up, 0, WH)); if (h < 1) return; x = M.round(x); base = M.round(base);
    g.save(); g.translate(x, 0); g.scale(d, 1); g.drawImage(a, 0, 0, WW, h, -WW / 2, base - h + (y0 || 0), WW, h); g.restore();
  }
  // the gate: a flat board on its lower edge. a 0 stands, PI / 2 lies towards us. Row by row: nearer to us it is wider
  function drawGate(g, x, fy, a, lift, wob) {
    var cv = art()[M.sin(a) * (PIT) > M.cos(a) * GH ? 'gateB' : 'gate'][v3()].get(0), c = M.cos(a) * GH, dp = M.sin(a) * (PIT), tall = M.max(1, M.round(M.abs(dp - c))), up = c > dp, i, r, w;
    for (i = 0; i < tall; i++) { r = i / tall; w = GW * (1 + 0.24 * r * M.sin(a)); g.drawImage(cv, 0, cl(GH - 1 - M.floor(r * GH), 0, GH - 1), GW, 1, M.round(x - w / 2 + (wob || 0) * r), M.round(fy) + (up ? -i : i) - M.round(lift || 0), M.round(w), 1); }
  }

  // two ropes from its upper edge into the flies
  function haul(g, x, fy, a, lift) { var i, j, y = M.round(fy - M.cos(a) * GH + M.sin(a) * PIT - lift), X; for (i = -1; i < 2; i += 2) { X = M.round(x + i * 44 * (1 + 0.24 * M.sin(a))); for (j = y; j > 0; j -= 3) K.fill(g, (j >> 2) % 3 ? BONE[2] : INK, X + ((j >> 3) & 1), j - 3, 1, 3); K.fill(g, BONE[4], X - 1, y - 2, 3, 3); } }
  // flat on its face, and what is under it lifts the canvas: laid out once beside the picture, then column by column
  var LAY = null;
  function drawLaid(g, x, fy, m, lump) {
    var c = LAY, i, h, w = 132, u; if (!c) { c = LAY = document.createElement('canvas'); c.width = w; c.height = 48; c.g = c.getContext('2d'); }
    c.g.clearRect(0, 0, w, 48); drawGate(c.g, 66, 10, PI / 2, 0, 0); x = M.round(x) - 66; fy = M.round(fy) - 10;
    for (i = 0; i < w; i += 2) { u = (i - 66 - m) / 21; h = lump > 0 && u > -1 && u < 1 ? M.round(lump * (1 - u * u) * (0.8 + 0.3 * R.Grit.h(i >> 2, 5, 9))) : 0; if (h) { K.fill(g, INK, x + i, fy + 26 - h, 2, h + 4); g.drawImage(c, i, 0, 2, 28, x + i, fy - h, 2, 28); g.drawImage(c, i, 28, 2, 20, x + i, fy + 28, 2, 20); if (R.Grit.h(i, v3(), 7) > 0.3) K.fill(g, BONE[4], x + i, fy + 9 - h, 2, 1); } else g.drawImage(c, i, 0, 2, 48, x + i, fy, 2, 48); }
  }

  // ================================================================ shared words
  var S, k, st, cam, o, tws = [];
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; tws.length = 0; }
  function to(q, key, v, sec, e) { for (var i = tws.length - 1; i >= 0; i--) if (tws[i].q === q && tws[i].key === key) tws.splice(i, 1); if (!(sec > 0)) { q[key] = v; return; } tws.push({ q: q, key: key, a: q[key] || 0, b: v, t: 0, d: sec, e: e || k.eIO }); }
  function tick(dt) { var i, w, u; S.P.drift = S.V.drift = 0; for (i = tws.length - 1; i >= 0; i--) { w = tws[i]; w.t += dt; u = M.min(1, w.t / w.d); w.q[w.key] = w.a + (w.b - w.a) * w.e(u); if (u >= 1) tws.splice(i, 1); } }
  function add(cell, id, flags, fn) {
    F.add('stage', cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = tick; var old = { spotX: o.spotX, spotR: o.spotR, house: o.house, shadow: o.shadow, shPose: '', shPale: 0, shFlip: null, shX: null, shZ: 2.1, trap: 0, trapX: null }, sh = st.shape; s.fatal = !!c.fatal;
      try { yield* fn(c, A, L, d); } finally { for (var q in old) o[q] = old[q]; st.shape = sh || null; tws.length = 0; }
    });
  }
  function over(f) { st.shape = f ? { draw: function () { /* only what lies over all */ }, update: function () { /* nothing of its own */ }, over: f } : null; }              // over the whole picture, the curtain too
  function again(g, a, ox, fy) { if (!a.hidden) R.Art.live7(g, a, a.x - ox, fy + a.y, st.clock, 0, 0); }                    // a body once more, on top of a painted thing
  function rim(g, a, ox, fy, c) { R.Art.live7(g, a, a.x - ox, fy + a.y, st.clock, 2, c); }
  function dark(g) { K.fill(g, INK, 0, 0, 180, 400); }
  function tap(L, y, dir, big) { L.white = 30; L.hurt = 0.1; k.hold(big ? 0.07 : 0.045); k.kick(dir * (big ? 6 : 3), big ? 3 : 1); k.shake(big ? 3.4 : 1.8); k.spark(L.x - dir * 5, y, big ? 14 : 8, dir > 0 ? -0.4 : PI + 0.4, 1.5, 250, 23, 21); if (big) k.blood(L.x, y, 4, dir > 0 ? -0.5 : PI + 0.5); }
  function thud(L, v) { H.ground(L, k); if (v > 0.4) o.wob = M.max(o.wob || 0, v * 0.7); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(L.x - 7, -70, true); k.puff(L.x + 7, 70, true); k.hit.dust(L.x, 0, 0.4 + 0.6 * v); sfx('stg_board', 1 - 0.35 * v, 1); if (v > 0.6) sfx('land', 0.6, 0.8); }
  function boards(x, n, d) { st.fx.burst('shard', x, -2, n, { dir: d ? (d > 0 ? -0.7 : PI + 0.7) : -PI / 2, spread: 1.7, speed: 1.4, colors: [BONE[4], BONE[3], Q.stone[3], INK] }); }
  function spot(x, r, sec) { if (o.spotX === null || o.spotX === undefined) o.spotX = (S.P.x + S.V.x) / 2; to(o, 'spotX', x, sec); if (r) to(o, 'spotR', r, sec); }
  // where you come to lie: the fight goes on from there
  function far(d, by, L) { S.go(S.mid + d * by); return cl(M.max(d * (S.mid + d * 33), d * (L.x + d * 26)) * d, 40, 320); }
  function* up(L, d, x) { if (S.fatal) { yield 0.2; return; } L.flip = d > 0; k.play(L, 'rise', 0.3); if (x !== undefined) k.go(L, x, 0.3); yield 0.3; }


  // his shadow when it is awake: no longer grey on the canvas but black, cut out by the round of the lamp. q: { on, x, k (size), m (middle of the light) }
  function Black(V, q) {
    var b = k.actor(V.who, q.x, V.flip); b.free = true; q.b = b; q.step = function (dt) { if (q.on) k.step(b, dt); };
    q.draw = function (g, ox, fy) { if (!q.on) return; g.save(); g.beginPath(); g.arc(q.m - ox, fy - M.min(62, o.spotR * 0.84), M.max(1, o.spotR - 4), 0, 7); g.clip(); g.translate(M.round(q.x - ox), fy); g.scale(q.k, q.k); R.Art.live7(g, b, 0, 0, st.clock, 1, INK); g.restore(); }; return b;
  }

  // ================================================================ S: the storm. His Strike beats your Feint
  // He fences with the tide: three lunges, three painted waves, each higher than the last. The third one takes you over the footlights.
  add('S', 'tide', 'h', function* (c, A, L, d) {
    var w = [0, 1, 2].map(function () { return { x: -999, up: 0 }; }), i, x, q = { y: 0, on: false }, end;
    function sea(n) { return function (g, ox, fy) { if (w[n].x > -900) drawWave(g, w[n].x - ox, fy + 3 + n, d, w[n].up + M.sin(st.clock * 13) * 1.5); }; }
    S.fx.back.push(sea(0), sea(1)); S.fx.front.push(sea(2), function (g, ox, fy) { if (w[2].x > -900 && !q.gone) again(g, L, ox, fy); }, function (g, ox, fy) { if (!q.on) return; g.save(); g.beginPath(); g.rect(0, 0, 180, fy + PIT); g.clip(); R.Art.live7(g, L, L.x - ox, fy + q.y, st.clock, 0, 0); g.restore(); });
    H.near(S, 1.1); k.play(L, 'feint', 0.3); k.go(L, L.x - d * 6, 0.2); k.play(A, 'thrust', 0.24, 0, 0); sfx('stg_tin', 1.3, 0.6); yield 0.22;
    for (i = 0; i < 2; i++) {
      w[i].x = A.x - d * 74; w[i].up = 8; to(w[i], 'up', 26 + i * 16, 0.16, k.eOut); to(w[i], 'x', L.x + d * (70 + i * 10), 0.46, k.eIO); sfx('stg_rope', 1.1 - i * 0.2, 0.7); sfx('gust', 0.9 - i * 0.15, 0.7);
      k.cut(A, 'thrust', 0.12); A.trail = 0.16; k.go(A, L.x - d * 40, 0.12, k.eIn); yield 0.12;
      k.tink(c, 9 + i * 4, 0.7, -24 - i * 5); k.play(L, i ? 'deflect' : 'parry', 0.2); L.skid = 0.2; k.go(L, L.x + d * (22 + i * 4), 0.2); sfx('stg_board', 1.2 - i * 0.15, 0.8); yield 0.13;
      k.play(A, 'thrust', 0.14, i ? 0 : 3, i ? 0 : 3); yield 0.12;
    }
    // the third is the great one, and it goes before you, not behind
    x = L.x; H.near(S, 1); w[2].x = A.x - d * 92; to(w[2], 'up', WH, 0.24, k.eOut); to(w[2], 'x', x - d * 8, 0.34, k.eIn); sfx('stg_tin', 0.7, 1); sfx('stg_rope', 0.6, 0.8); k.play(L, 'stagger', 0.3, 0, 1); k.play(A, 'thrust', 0.2, 0, 0); k.go(A, A.x - d * 6, 0.16, k.eIO); yield 0.2;
    k.cut(A, 'thrust', 0.1); A.trail = 0.2; k.go(A, x - d * 44, 0.1, k.eIn); yield 0.1;
    H.land(c, S, d); sfx('stg_flat', 1, 1); boards(x, 14, d); L.flip = d > 0; k.play(L, 'flung'); k.halt(A); H.near(S, 1, x - d * 14); k.hop(L, x + d * 16, 62, 0.5, 0); L.trail = 0.3; to(w[2], 'x', x + d * 40, 0.4, k.eOut); yield 0.34;
    q.y = L.y; q.on = true; L.hidden = true; q.gone = true; to(q, 'y', PIT + 58, 0.38, k.eIn); end = L.x; k.play(A, 'thrust', 0.2, 2, 3); yield 0.36;      // over the lamps, into the dark
    q.on = false; if (o.footOut && o.footOut.length < 5) o.footOut.push(end); sfx('resist', 0.6, 0.9); sfx('glass_storm', 1.4, 0.4); k.shake(5); k.kick(0, 6); k.spark(end, PIT, 16, -PI / 2, 1.4, 260, 23, 21); k.puff(end - 8, -50, true, PIT); k.puff(end + 8, 50, true, PIT); boards(end, 8); for (i = 0; i < 3; i++) to(w[i], 'up', 0, 0.4, k.eIn); sfx('stg_rope', 0.8, 0.5);
    k.play(A, 'sh_pose', 0); A.flip = d < 0; yield 0.36;                              // he waits. Nobody claps
    L.x = L.px = far(d, 18, L); L.y = 0; L.flip = d > 0; k.play(L, 'climb'); q.y = PIT + 44; q.on = true; to(q, 'y', PIT - 8, 0.26, k.eOut); sfx('step', 0.7, 0.8); yield 0.24; k.play(L, 'crouchland', 0.2, 2, 3); sfx('stg_board', 1.1, 0.7); to(q, 'y', 0, 0.2, k.eOut); yield 0.2; q.on = false; L.hidden = false; k.play(L, 'rise', 0.24); yield 0.22;
  });

  // You come flying. He bows. Everything stops, and only when he straightens up do you learn that the bow was the cut.
  add('S', 'bow', '', function* (c, A, L, d) {
    var x = A.x, gone, y;
    H.near(S, 1.25); k.play(A, 'sh_pose', 0); k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, x + d * 86, 0.16, k.eIO); sfx('whoosh_f', 1.2, 0.6); yield 0.2; k.play(L, 'sprint'); k.go(L, x + d * 60, 0.14, k.eLin); spot(x + d * 12, 58, 0.3); yield 0.1;
    k.play(A, 'sh_bow', 0.26, 0, 1); sfx('curtain', 1.5, 0.5); k.play(L, 'leap', 0.1); k.hop(L, x + d * 50, 26, 0.3); L.trail = 0.2; yield 0.12; k.cut(L, 'aerial', 0.12); yield 0.08;
    k.cut(A, 'sh_bowcut', 0.05); yield 0.05; k.halt(L); L.airborne = true; L.free = false; y = L.y; k.line(x + d * 14, -4, x + d * 62, -42, 4, 0.34, BONE[5], BONE[5]); k.hold(0.09); sfx('silence', 1, 0.4); sfx('cut_big', 1.5, 0.35); H.near(S, 1.5, x + d * 20);
    k.lift(L, 0, 0.12, k.eIn); L.flip = d < 0; yield 0.12; H.ground(L, k); k.play(L, 'land', 0.2, 0, 1); sfx('stg_board', 1.4, 0.5); spot(x + d * 18, 34, 0.35); yield 0.6;          // both of them stand quite still. You look down at yourself
    k.play(L, 'lookhands7', 0.4, 0, 2); yield 0.2; k.play(A, 'sh_bow', 0.22, 1, 0); sfx('step', 1.4, 0.3); yield 0.2; k.play(A, 'sh_pose', 0); sfx('stg_switch', 0.8, 0.7); yield 0.05;
    H.near(S, 1); spot(x + d * 40, 74, 0.2); gone = far(d, 14, L); k.line(L.x - d * 22, 0, L.x + d * 26, -62, 6, 0.26, BONE[5], BONE[5]); sfx('cut_big', 0.8, 1); H.land(c, S, d); L.flip = d > 0; k.play(L, 'gutted', 0.2); k.hop(L, gone - d * 14, 10, 0.24); L.trail = 0.2; yield 0.24; thud(L, 0.5); k.play(L, 'slam', 0.3, 2, 4); k.go(L, gone, 0.24); yield 0.42; yield* up(L, d);
  });

  // A painted wave rolls between you, and you hide behind it. It is painted on canvas.
  add('S', 'canvas', 'h', function* (c, A, L, d) {
    var w = { x: 0, up: 0, tear: 0, fall: 0 }, holes = [], x = (A.x + L.x) / 2 + d * 4, end;
    function half(g, ox, fy, side) {
      var cv = art().wave[v3()].get(0), i, s, X, dy = w.fall * w.fall * (side > 0 ? 22 : 12), dx = w.fall * (side > 0 ? 34 : -18) * d;
      for (i = 0; i < WH; i++) { if (i + dy > WH + 6) break; s = M.round(cl(52 + (i - 30) * -0.85 + (R.Grit.h(i, 3, 8) - 0.5) * 6, 2, WW - 2)); X = side > 0 ? s : 0; g.save(); g.translate(M.round(w.x - ox + dx), 0); g.scale(d, 1); g.drawImage(cv, X, i, side > 0 ? WW - s : s, 1, X - WW / 2, M.round(fy + 4 - WH + i + dy + (side > 0 ? 1 : 0) * w.fall * 4), side > 0 ? WW - s : s, 1); g.restore(); }
    }
    S.fx.front.push(function (g, ox, fy) {
      var i, h; if (w.up < 1) return; if (!w.tear) { drawWave(g, w.x - ox, fy + 4, d, w.up); for (i = 0; i < holes.length; i++) { h = holes[i]; K.fill(g, INK, h[0] - ox - 2, fy + h[1] - 5, 4, 10); K.fill(g, BONE[5], h[0] - ox - 3, fy + h[1] - 6, 2, 4); K.fill(g, BONE[5], h[0] - ox + 1, fy + h[1] + 2, 2, 4); } }
      else { half(g, ox, fy, -1); half(g, ox, fy, 1); }
      again(g, L, ox, fy); if (w.tear > 1) again(g, A, ox, fy);
      if (w.pt) { K.fill(g, INK, M.min(w.pt, w.pt + d * w.pl) - ox - 1, fy + w.py - 1, w.pl + 2, 3); K.fill(g, BONE[5], M.min(w.pt, w.pt + d * w.pl) - ox, fy + w.py, w.pl, 1); }
    });
    H.near(S, 1.3); w.x = x - d * 150; w.up = WH; to(w, 'x', x, 0.4, k.eOut); sfx('stg_rope', 0.8, 0.8); sfx('stg_tin', 1.2, 0.5); k.play(A, 'tell_S', 0.3, 0, 2); k.play(L, 'dash', 0.12); k.go(L, x + d * 30, 0.26, k.eIO); yield 0.3; sfx('stg_board', 0.8, 0.8); k.play(L, 'crouchland', 0.2, 1, 3); yield 0.26;        // you: safe
    function* poke(y, l) { w.pt = x + d * 6; w.py = y; w.pl = l; holes.push([x + d * 6, y]); sfx('stg_tear', 1.4, 0.7); sfx('parry', 1.6, 0.3); k.shake(1.4); k.spark(x + d * 8, y, 5, d > 0 ? 0 : PI, 1, 150, 23, 21); yield 0.13; to(w, 'pl', 1, 0.07); yield 0.08; w.pt = 0; }
    k.play(L, 'sway', 0.2, 0, 1); k.go(L, L.x + d * 5, 0.12); yield* poke(-34, 25); yield 0.1; H.near(S, 1.5, x + d * 14); k.play(L, 'sway', 0.2, 2, 3); yield* poke(-13, 21); k.play(L, 'land', 0.2, 0, 1); sfx('silence', 1, 0.3); yield 0.34;                      // twice he misses. You stand up
    k.play(L, 'idle', 0.2); k.play(A, 'dash', 0.1); k.go(A, x - d * 22, 0.12, k.eIO); yield 0.14; k.cut(A, 'slash2', 0.07); yield 0.07; w.tear = 1; sfx('stg_tear', 0.7, 1); k.line(x - d * 22, -4, x + d * 26, -58, 4, 0.2, BONE[5], BONE[5]); to(w, 'fall', 0.6, 0.16, k.eOut); H.near(S, 1); k.hold(0.05); yield 0.1;
    w.tear = 2; to(w, 'fall', 1.9, 0.2, k.eIn); yield 0.1; k.cut(A, 'ac_lunge', 0.06); A.trail = 0.2; k.go(A, L.x - d * 54, 0.06, k.eIn); yield 0.06; st.top = 'r'; k.halt(A); H.land(c, S, d); sfx('cut_big', 1.1, 0.8); end = far(d, 20, L); L.flip = d > 0; k.play(L, 'launch', 0.24, 0, 1); k.hop(L, end - d * 12, 20, 0.34); L.trail = 0.3; boards(x, 8, d); yield 0.34;
    thud(L, 0.5); sfx('stg_flat', 1.4, 0.6); k.play(L, 'tumble', 0.3, 1, 3); L.skid = 0.3; k.go(L, end, 0.26); k.play(A, 'sh_pose', 0); yield 0.3; yield* up(L, d);
  });

  // ================================================================ G: the gate. His Guard beats your Strike
  // He turns you round like a partner, into the city gate. The gate comes down on you both, and its one open door comes down on him.
  add('G', 'facade', 'h', function* (c, A, L, d) {
    var q = { a: 0, up: 150, wob: 0, on: false, front: false, laid: false, rope: true, lump: 0, y: 11 }, X = cl((A.x + L.x) / 2, 84, 276), i, end, out = X + d * 60;
    S.fx.back.push(function (g, ox, fy) { if (!q.on || q.front) return; if (q.rope) haul(g, X - ox, fy - 1, q.a, q.up); drawGate(g, X - ox, fy - 1, q.a, q.up, q.wob); });
    S.fx.front.push(function (g, ox, fy) {
      if (!q.on || !q.front) return; var i, u = M.sin(q.a);
      if (!q.laid && !q.lift && u > 0.02) for (i = 0; i < 5; i++) K.fill(g, INK, X - ox - 56 - i * 2, fy + 2 + i * 6 * u, 112 + i * 4, 2 + 4 * u);      // its shadow on the boards is there first
      if (q.under) R.Art.live7(g, L, L.x - ox, fy + q.y, st.clock, 0, 0);
      if (q.rope) haul(g, X - ox, fy - 1, q.a, q.up); if (q.laid) drawLaid(g, X - ox, fy - 1, d * 38, q.lump); else drawGate(g, X - ox, fy - 1, q.a, q.up, q.wob); again(g, A, ox, fy); });
    H.near(S, 1.15); k.play(A, 'guard', 0.2, 0, 2); q.on = true; to(q, 'up', 0, 0.24, k.eIn); sfx('stg_rope', 0.7, 0.9); k.cut(L, 'strike', 0.24); L.trail = 0.24; k.go(L, A.x + d * 50, 0.24, k.eIn); yield 0.24;
    k.tink(c, 12, 0.9, -28); sfx('stg_flat', 1.25, 0.7); k.shake(3); k.puff(X - 40, -40, true); k.puff(X + 40, 40, true); to(q, 'wob', 3, 0.05); yield 0.05; to(q, 'wob', 0, 0.2); q.rope = false; o.shadow = 0;
    // by the wrist, at arm's length, up and round
    k.play(A, 'catch', 0.14, 0, 1); yield 0.1; k.play(L, 'whirl'); sfx('whoosh_f', 1.1, 0.8); A.flip = d < 0; k.go(A, X - d * 4, 0.34, k.eIO); k.hop(L, X + d * 46, 26, 0.34); yield 0.16; sfx('whoosh_f', 1.4, 0.8); yield 0.18;
    k.cut(A, 'pommel', 0.08); yield 0.07; k.play(L, 'slamwall', 0.4, 1, 3); L.flip = d > 0; k.go(L, X + d * 50, 0.05); tap(L, -20, d, false); sfx('stg_board', 0.6, 1); sfx('crack', 0.7, 0.7); to(q, 'wob', -6, 0.08); yield 0.1; to(q, 'wob', 4, 0.14); k.play(A, 'sh_pose', 0); A.flip = d < 0; k.go(A, X, 0.12); yield 0.14;
    // it leans. It thinks about it. Then it comes, all of it at once
    to(q, 'wob', 0, 0.2); H.near(S, 1); q.front = true; to(q, 'a', 0.34, 0.42, k.eIO); sfx('string', 0.6, 0.8); sfx('wheel_arm', 0.5, 0.7); yield 0.2; k.halt(A); A.x = A.px = X; k.play(L, 'sh_shade', 0.16, 0, 1); yield 0.24; sfx('silence', 1, 0.3); yield 0.1; to(q, 'a', PI / 2, 0.17, function (u) { return u * u * u; }); sfx('gust', 0.5, 1); yield 0.17;       // he does not look round
    q.laid = true; L.hidden = true; H.land(c, S, d); L.y = 0; L.free = true; L.x = L.px = out; L.flip = d > 0; k.play(L, 'slam', 0.01, 4, 4); q.under = true; q.lump = 13; sfx('stg_flat', 0.5, 1.3); sfx('door_burst', 0.7, 0.9); sfx('stg_tin', 0.6, 0.4); k.hold(0.08); k.shake(9); k.kick(0, 13); for (i = -4; i <= 4; i++) { k.puff(X + i * 17, i * 60, true); k.puff(X + i * 19, i * 80, true, PIT); } k.hit.dust(X, 0, 1.4); boards(X - 56, 12, -1); boards(X + 56, 12, 1); o.wob = 1; k.lift(A, -5, 0.05);
    yield 0.12; to(o, 'spotR', 40, 0.03); yield 0.06; to(o, 'spotR', 74, 0.03); yield 0.05; k.lift(A, 0, 0.06, k.eIn); to(o, 'spotR', 54, 0.03); yield 0.05; to(o, 'spotR', 74, 0.08); to(q, 'lump', 7, 0.2); yield 0.1;      // the lamp jumps. The doorway stands round his shoes, and your head looks out at the side
    sfx('stg_board', 1.3, 0.5); if (S.fatal) { yield 0.5; return; } to(q, 'lump', 12, 0.12); yield 0.14; to(q, 'lump', 7, 0.14); yield 0.12;
    end = far(d, 14, L); q.rope = true; sfx('stg_rope', 0.9, 1); sfx('stg_board', 0.9, 0.5); yield 0.06; q.laid = false; q.lift = true; to(q, 'a', 0, 0.26, k.eIO); to(q, 'y', 0, 0.2); yield 0.2; q.under = false; L.hidden = L.free = false; q.front = false; k.play(L, 'crouchland', 0.24, 1, 3); yield 0.06; to(q, 'up', 190, 0.34, k.eIn); sfx('stg_rope', 1.2, 0.8); k.go(L, end, 0.3); yield 0.16; k.play(L, 'rise', 0.24); yield 0.2;
  });

  // You run at him. He stamps his heel. He beats time with the rapier, one, two, and on three the trap throws you back up into his hilt.
  add('G', 'trap', '', function* (c, A, L, d) {
    var X = A.x + d * 40, i, end;
    H.near(S, 1.25); o.trapX = X; k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.16, 0, 2); yield 0.14; k.play(L, 'sprint'); L.trail = 0.2; k.go(L, X, 0.24, k.eIn); yield 0.16; k.cut(L, 'strike', 0.16); yield 0.07;
    k.play(A, 'land', 0.12, 1, 2); sfx('stg_board', 0.7, 1.2); sfx('clank', 0.8, 0.8); k.puff(A.x + d * 8, 0, false); to(o, 'trap', 1, 0.05); k.halt(L); L.x = L.px = X; k.shake(2); yield 0.05;
    k.play(L, 'launch', 0.14, 0, 1); L.sink = true; k.lift(L, -5, 0.08); yield 0.1; L.airborne = true; k.lift(L, 74, 0.22, k.eIn); sfx('whoosh_f', 0.6, 0.7); yield 0.24; L.hidden = true; L.free = true; to(o, 'trap', 0, 0.08); sfx('stg_board', 1.1, 0.9); sfx('land', 0.5, 0.4); H.near(S, 1.2, A.x + d * 22);
    k.play(A, 'sh_pose', 0.2, 0, 1); yield 0.3;
    for (i = 0; i < 2; i++) { k.play(A, 'parry', 0.18, i ? 1 : 0, i ? 2 : 1); sfx('tick', 0.7, 1); sfx('stg_board', 1.6, 0.3); A.hurt = 0; yield 0.27; }                       // one. two
    k.play(A, 'pommel', 0.3, 0, 0); sfx('stg_rope', 0.6, 1); H.near(S, 1); yield 0.1; to(o, 'trap', 1, 0.04); sfx('clank', 1.2, 1); sfx('stg_board', 0.6, 1); L.hidden = L.free = false; L.x = L.px = X; L.y = 50; L.flip = d < 0; k.play(L, 'flung'); L.sink = true; k.lift(L, -46, 0.24, k.eOut); L.trail = 0.3; yield 0.1; k.cut(A, 'pommel', 0.12); k.go(A, X - d * 50, 0.12, k.eIn); k.lift(A, -20, 0.12, k.eOut); yield 0.12;
    L.sink = false; k.halt(L); L.y = -40; L.x = L.px = X + d * 3; H.land(c, S, d); sfx('shove', 0.7, 1); sfx('parry', 0.6, 0.7); k.ring(L.x - d * 6, L.y - 18, 34, 1, 0.22, 23, 4); end = far(d, 20, L); L.flip = d > 0; k.play(L, 'launch', 0.24, 0, 1); L.airborne = true; k.go(L, end - d * 14, 0.28, k.eLin); k.lift(L, 0, 0.28, k.eIn); L.trail = 0.3; k.lift(A, 0, 0.2, k.eIn); yield 0.2; k.play(A, 'land', 0.2); to(o, 'trap', 0, 0.1); sfx('stg_board', 1.2, 0.7); yield 0.08;
    thud(L, 0.7); k.play(L, 'slam', 0.24, 2, 4); k.hop(L, end, 7, 0.2); yield 0.16; k.play(A, 'sh_pose', 0); yield 0.24; yield* up(L, d);
  });

  // ================================================================ F: the wood by night. His Feint beats your Guard
  // He puts the lamp out with the point of his rapier. Three sparks in the dark, each from another side. When the light comes on he has already struck his pose.
  add('F', 'lamp', 'h', function* (c, A, L, d) {
    var q = { k: 0, lit: 0 }, x = L.x, i, home = A.x, end, side;
    H.near(S, 1.1); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'sh_snuff', 0.2, 0, 0); yield 0.22; k.cut(A, 'sh_snuff', 0.08); sfx('whoosh_s', 1.5, 0.6); k.lift(A, -9, 0.08); yield 0.08; k.spark(A.x + d * 4, -88, 18, PI / 2, 3, 200, 23, 21); sfx('stg_switch', 1.2, 1); sfx('candle_out', 0.7, 0.8);
    q.k = 1; o.spotR = 0; over(function (g, ox, fy) { if (q.k <= 0) return; dark(g); if (q.lit > 0) { rim(g, L, ox, fy, BONE[4]); if (!q.one) rim(g, A, ox, fy, BONE[5]); K.fill(g, BONE[3], x - ox - 40 + R.Grit.h(v3(), 1, 3) * 9, fy, 74, 1); sparks(g, q.sx - ox, fy + q.sy, q.lit); } });
    function sparks(g, X, Y, u) { var j, a, r; for (j = 0; j < 22; j++) { a = R.Grit.h(j, i, 31) * 6.28; r = (1 - u) * 34 * R.Grit.h(j, i, 32) + 2; K.fill(g, j & 1 ? BONE[5] : BONE[4], X + M.cos(a) * r, Y + M.sin(a) * r + (1 - u) * (1 - u) * 12, u > 0.5 ? 2 : 1, 1); } if (u > 0.6) { K.fill(g, BONE[5], X - 9, Y, 18, 1); K.fill(g, BONE[5], X, Y - 9, 1, 18); } }
    function set(n) { var u = n === 1 ? 1 : -1; k.halt(A); A.y = 0; A.airborne = false; if (n > 1) { q.one = true; k.pose(L, 'spin', 1); return; } A.x = A.px = x + d * u * 52; A.flip = d * u > 0; k.pose(A, n ? 'slash2' : 'thrust', 1); L.flip = n ? A.flip === false : d > 0; k.pose(L, n ? 'deflect' : 'parry', 0); }
    A.free = L.free = true; cam.hold = x; cam.zf = 1; A.y = 0; k.halt(A); sfx('hunt_silence', 1, 0.4); set(0); yield 0.24;
    for (i = 0; i < 3; i++) {
      side = i === 1 ? 1 : -1;
      if (i < 2) { q.sx = x + d * side * 15; q.sy = i ? -14 : -30; sfx('parry', 1.1 + i * 0.25, 1); k.kick(d * -side * 4, 0); }
      else { q.sx = x - d * 4; q.sy = -44; sfx('clash_f', 1.7, 0.8); }                            // only you, and a scratch on the air over your head
      q.lit = 1; to(q, 'lit', 0, 0.2, k.eLin); k.shake(1.6); yield 0.2; if (i < 2) set(i + 1); sfx('step', 0.6 + i * 0.1, 0.5); yield [0.2, 0.15, 0.28][i];
    }
    // on, and somewhere else
    end = far(d, 16, L); A.x = A.px = cl(x - d * 46, 30, 330); A.flip = d < 0; k.play(A, 'sh_pose', 0.01, 1, 2); L.flip = d > 0; k.play(L, 'gutted', 0.2); A.free = L.free = false; cam.hold = null; H.near(S, 1); o.spotX = A.x; o.spotR = 46; q.k = 0; over(null); sfx('stg_switch', 0.8, 1.2); H.land(c, S, d); sfx('cut_big', 0.9, 0.9); k.line(x - d * 34, -40, x + d * 40, -10, 4, 0.18, BONE[5], BONE[5]);
    k.hop(L, end - d * 16, 16, 0.3); L.trail = 0.2; yield 0.3; thud(L, 0.6); k.play(L, 'slam', 0.4, 2, 4); k.go(L, end, 0.2); yield 0.32; spot((A.x + end) / 2, 74, 0.4); yield* up(L, d);
  });

  // He stands there with his arm flung back and does nothing at all. It is his shadow that draws, and its blade is as long as the wall.
  add('F', 'shadow', 'h', function* (c, A, L, d) {
    var end, x = L.x, m = (A.x + L.x) / 2;
    var q = { on: false, x: A.x + d * 18, k: 2.2, m: m }, b = Black(A, q), hook = S.fx.hook; S.fx.hook = function (dt) { hook(dt); q.step(dt); }; S.fx.back.push(q.draw);
    o.shX = q.x; o.shPose = 'ac_pose'; o.shPale = 1; H.near(S, 1); k.play(A, 'ac_pose'); k.play(b, 'ac_pose'); k.play(L, 'guard', 0.2, 0, 2); sfx('stg_switch', 1, 0.8); spot(m, 88, 0.2); yield 0.7;
    sfx('hunt_silence', 1, 0.5); q.on = true; o.shadow = 0; yield 0.16; k.play(b, 'tell_S', 0.45, 0, 3); sfx('draw', 0.45, 0.9); to(q, 'k', 2.5, 0.5); yield 0.34; k.play(L, 'deflect', 0.3, 4, 4); k.go(L, L.x + d * 6, 0.3); sfx('stg_board', 1.4, 0.4); yield 0.24;        // you look at him. He has not moved. Then you look up
    k.play(L, 'sh_shade', 0.2, 0, 1); sfx('charge', 0.6, 0.6); yield 0.2; k.cut(b, 'strike', 0.12); to(q, 'x', L.x - d * 62, 0.12, k.eIn); sfx('whoosh_s', 0.4, 1.1); yield 0.12;
    H.land(c, S, d); L.y = 0; o.wob = 1; if (o.rip && o.set) o.rip.push(L.x + d * 6, 58, 13); k.play(L, 'slam', 0.05, 1, 1); sfx('stg_flat', 0.55, 1.1); sfx('cut_big', 0.5, 1); sfx('stg_tear', 0.6, 0.8); k.line(x - d * 26, -118, x + d * 14, 2, 8, 0.24, INK, INK); k.scar(L.x - 16, 32, d); boards(L.x, 18); k.shake(7); k.kick(0, 9); k.ring(L.x, 0, 44, 0.24, 0.3, 23, 4); end = far(d, 16, L); yield 0.1;
    k.play(L, 'slam', 0.28, 2, 2); k.hop(L, end - d * 10, 22, 0.32); yield 0.32; thud(L, 0.4); k.play(L, 'slam', 0.2, 3, 4); k.go(L, end, 0.2); yield 0.1;
    k.play(b, 'ac_strut'); b.haste = 1.6; b.flip = d > 0; to(q, 'x', A.x + d * 18, 0.44, k.eLin); to(q, 'k', 2.2, 0.4); yield 0.44; b.flip = A.flip; k.play(b, 'ac_pose'); sfx('stg_board', 1.2, 0.4); yield 0.3; q.on = false; o.shadow = 1; o.shPale = 0; o.shPose = ''; o.shX = null; sfx('stg_switch', 1.3, 0.5); spot(m + d * 10, 74, 0.2); yield* up(L, d);                // it is back in its place, a little late
  });

  // He dies, for the back row: a hand to the heart, an arm to heaven, down; the lamp goes with him. You lower your guard and go to look. The dead man's foot is quicker.
  add('F', 'dead', '', function* (c, A, L, d) {
    var end, x, n;
    H.near(S, 1.2); k.play(A, 'dash', 0.1); k.go(A, L.x - d * 50, 0.14, k.eIn); k.play(L, 'guard', 0.18, 0, 2); yield 0.14; k.cut(A, 'thrust', 0.05); yield 0.05; k.tink(c, 9, 0.6, -24); x = d > 0 ? M.max(78, A.x - 20) : M.min(282, A.x + 20); k.play(A, 'sh_dying', 0.8, 0, 3); A.flip = d < 0; k.go(A, x, 0.5); sfx('hit', 1.3, 0.4); H.near(S, 1.15, x + d * 14); spot(x, 44, 0.3); yield 0.3; sfx('string', 0.6, 0.6); k.play(L, 'land', 0.2, 2, 2); yield 0.28; sfx('lie', 0.9, 0.6); yield 0.2;
    k.play(A, 'sh_dying', 0.55, 4, 5); spot(x - d * 22, 38, 0.24); yield 0.1; sfx('stg_board', 0.8, 1); k.puff(A.x - 8, -40, true); k.puff(A.x + 8, 40, true); k.shake(1.5); k.play(L, 'walk'); L.flip = d > 0; n = cl(M.abs(L.x - x - d * 29) / 78, 0.28, 0.6); k.go(L, x + d * 29, n, k.eLin); yield 0.12; sfx('silence', 1, 0.3); H.near(S, 1.3, x + d * 2);      // the light lies on his face
    yield n - 0.12; k.play(L, 'sway', 0.3, 0, 0); sfx('stg_board', 1.5, 0.3); yield 0.12; k.go(L, x + d * 31, 0.1); k.play(L, 'stand'); yield 0.12;
    k.play(A, 'w2_kick', 0.4, 0, 1); yield 0.06; H.near(S, 1); H.land(c, S, d); sfx('shove', 0.7, 1); L.flip = d > 0; k.play(L, 'swept'); end = far(d, 14, L); k.go(L, L.x + d * 9, 0.05); yield 0.05; k.play(L, 'undone', 0.3, 0, 2); k.hop(L, end - d * 18, 34, 0.4); L.trail = 0.3; k.go(A, A.x - d * 6, 0.24); spot(x + d * 16, 60, 0.3); yield 0.16; k.play(A, 'crouchland', 0.24, 2, 4); yield 0.24;
    thud(L, 0.7); k.play(L, 'slam', 0.4, 1, 4); k.go(L, end, 0.2); k.play(A, 'ac_bow', 0.5, 0, 4); spot((A.x + end) / 2, 74, 0.4); yield 0.44; k.play(A, 'sh_pose', 0); yield* up(L, d);
  });

  // ================================================================ coming on, and how you lose
  // a scene of its own: what it lends from the stage goes back, whatever happens
  function* scene(s, fn) {
    lend(s); var b = [], f = [], P = s.P, V = s.V, q = { back: b, front: f, step: null };
    st.behind = function (g, ox, fy) { for (var i = 0; i < b.length; i++) b[i](g, ox, fy); }; st.front = function (g, ox, fy) { for (var i = 0; i < f.length; i++) f[i](g, ox, fy); };
    st.each = function (dt) { tick(dt); if (q.step) q.step(dt); };
    try { P.free = V.free = true; yield* fn(P, V, q); } finally { st.behind = st.front = st.each = null; over(null); tws.length = 0; o.shadow = 1; }
  }

  // Dark. A switch: a lamp, and nobody in it. It looks for him and finds you. Then there is a hat on the wall behind you.
  // He comes on from the wrong side, takes the light with him, bows, and waits for the applause.
  function* enter(s) {
    yield* scene(s, function* (P, V, z) {
      var m = s.mid, q = { k: 1 }, i, px = m - 33, vx = m + 33, sh = { on: false, x: px - 100, k: 1.95, m: px }, b = Black(V, sh); z.back.push(sh.draw); z.step = sh.step; b.flip = false;
      P.x = P.px = px; P.flip = false; V.x = V.px = m - 150; V.flip = false; V.hidden = true; o.spotX = m + 30; o.spotR = 0; o.shadow = 0; o.foot = 0; k.play(P, 'stand');
      over(function (g) { if (q.k > 0) dark(g); }); cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = m; cam.look = 0;
      yield 0.4; for (i = 0; i < 2; i++) { sfx('step', 0.7 + i * 0.1, 0.4); yield 0.28; }
      sfx('stg_switch', 0.8, 1.2); q.k = 0; o.spotX = vx; o.spotR = 32; yield 0.5;                                                   // nobody
      o.spotX = m + 70; sfx('stg_rope', 1.3, 0.3); yield 0.35; o.spotX = m; yield 0.25; o.spotX = px; sfx('stg_rope', 1.5, 0.3); yield 0.3; k.play(P, 'sh_shade', 0.2, 0, 1); sfx('stg_switch', 1.4, 0.4); yield 0.2; H.near(s, 1.25, px + 8); yield 0.45;      // you
      // behind you, on the wall, a hat
      sfx('hunt_silence', 1, 0.6); H.near(s, 1, m); sh.on = true; k.play(b, 'ac_strut'); to(o, 'spotR', 80, 0.3, k.eOut); to(sh, 'x', px + 4, 1.1, k.eOut); for (i = 0; i < 3; i++) { sfx('stg_board', 0.6, 0.8); yield 0.36; } k.play(b, 'sh_pose', 0); yield 0.55; k.play(P, 'land', 0.24, 1, 2); P.flip = true; yield 0.25;
      // he walks on along the wall, behind your back, and with each step he is smaller, until he is only as large as he is. The light goes with him and leaves you black
      z.front.push(function (g, ox, fy) { if (q.black) R.Art.live7(g, P, P.x - ox, fy + P.y, st.clock, 2, BONE[2]); });
      k.play(b, 'ac_strut'); b.haste = 1.5; o.spotFast = 99; to(o, 'spotR', 50, 1.5); to(sh, 'k', 1, 1.5, k.eIO); to(sh, 'x', vx - 12, 1.5, k.eLin); z.step = function (dt) { sh.step(dt); if (sh.on) { sh.m = M.max(px, sh.x - 4); o.spotX = sh.m; } };
      for (i = 0; i < 6; i++) { sfx('stg_board', 0.6 + i * 0.09, 0.8 - i * 0.03); if (i === 2) { P.flip = false; k.play(P, 'sway', 0.3, 0, 1); sfx('stg_rope', 1.2, 0.4); } if (i === 3) { q.black = true; } yield 0.25; }
      sh.on = false; V.hidden = false; V.flip = false; V.x = V.px = vx - 12; st.top = 'r'; k.play(V, 'ac_strut'); V.haste = 1.5; k.go(V, vx, 0.24, k.eLin); o.spotFast = 9; o.spotX = vx; o.shadow = 0; sfx('stg_switch', 1, 0.9); yield 0.24; V.haste = 1; k.halt(V);
      k.play(P, 'stand'); V.flip = true; k.play(V, 'ac_pose'); sfx('step', 1.2, 0.5); yield 0.4; H.near(s, 1.2, m + 12); k.play(V, 'ac_bow'); sfx('curtain', 1.6, 0.4); yield 1.1; H.near(s, 1, m); cam.fast = 2; yield 0.6;      // he waits for it
      sfx('tick', 0.5, 0.3); yield 0.25; k.play(V, 'ac_up'); to(o, 'foot', 1, 0.5); q.black = false; yield 0.62;                                          // nothing
      k.play(V, 'idle', 0.3); o.shadow = 1; sfx('draw', 1.2, 0.8); o.spotX = m; to(o, 'spotR', 74, 0.4); H.near(s, 1); k.play(P, 'idle', 0.2); k.go(P, px, 0.2); yield 0.45;
      k.halt(P); k.halt(V); P.x = P.px = px; V.x = V.px = vx; P.y = V.y = 0; P.flip = false; V.flip = true;
    });
    s.P.free = s.V.free = false; cam.hold = null; cam.zf = 0; cam.fast = 6; o.spotX = null; o.spotR = 74; o.spotFast = 7; o.foot = 1; o.shPose = ''; o.shX = o.shFlip = null; o.shZ = 2.1; s.V.hidden = false; k.play(s.V, 'idle', 0.2);
  }

  // Two soles with the toes up, and his pointed shoe from the side, with a white stocking. In ink and with a dry brush, three times
  var FEET = null;
  function ink3(w, h, f) { return [0, 1, 2].map(function (v) { var c = document.createElement('canvas'), g, x, y, t; c.width = w; c.height = h; g = c.getContext('2d'); for (y = 0; y < h; y++) for (x = 0; x < w; x++) if ((t = f(x, y, v)) >= 0) { g.fillStyle = R.Pal.hex[t]; g.fillRect(x, y, 1, 1); } return c; }); }
  function feet() {
    if (FEET) return FEET; var W = Q.wood;
    function lerp(l, y) { for (var i = 2; i < l.length; i += 2) if (y <= l[i]) return l[i - 1] + (l[i + 1] - l[i - 1]) * (y - l[i - 2]) / (l[i] - l[i - 2]); return l[l.length - 1]; }
    function sole(side) {
      return ink3(30, 34, function (x, y, v) {
        var n = (K.fl(x + v * 31, y + side * 9) - 0.5) * 1.5, m = 15 + side * (18 - y) * 0.34, w = lerp([1, 1.4, 3, 5, 8, 7.4, 13, 6.8, 19, 3.8, 24, 5, 31, 5.2, 33, 4], y) + n * 0.5, u = x - m, s = K.st(x * 2 + v * 13, y + v * 29); if (y < 1 || M.abs(u) > w + 1.4) return -1;
        if (M.abs(u) > w || y > 32) return INK; if (y < 4 || u * side > w - 2.2 && y < 20) return s > 0.4 ? W[4] : W[3];                // the leather, over the edge of the sole
        if (y > 23 && y < 25.4) return INK; if (y > 25) return (x + y) % 4 === 0 && s > 0.3 ? INK : s > 0.75 ? Q.stone[3] : BONE[1];                                            // the heel and its nails
        if ((u + side) * (u + side) / 6 + (y - 10) * (y - 10) / 9 < 1 + n * 0.3) return INK; if (M.abs(M.abs(u) - w + 2.4) < 0.6 && y % 3) return Q.stone[2]; return s > 0.78 ? BONE[4] : s < 0.25 ? BONE[1] : BONE[2]; });      // walked through
    }
    FEET = { a: sole(-1), b: sole(1), shoe: ink3(50, 44, function (x, y, v) {
      var n = (K.fl(x + v * 31, y) - 0.5) * 1.6, s = K.st(x + v * 17, y * 2 + v * 11), top = lerp([0, 28, 3, 31, 9, 33.5, 18, 32, 27, 28, 32, 24, 38, 23, 43, 24, 45, 27], x) + n * 0.4, bot = lerp([0, 30.5, 4, 38, 8, 41, 26, 41, 31, 38, 36, 37.4, 37, 43, 45, 43], x), l, r;
      if (y < 26) { l = lerp([0, 28.5, 8, 28.5, 18, 32.5, 25, 32.5], y) + n * 0.4; r = lerp([0, 44, 8, 43.5, 18, 40.5, 25, 42], y) + n * 0.4; if (x >= l && x <= r && y < top) return x < l + 1.4 || x > r - 1.4 ? INK : x < l + 4 ? BONE[5] : s > 0.7 ? BONE[2] : s < 0.16 ? BONE[5] : BONE[4]; }      // the stocking
      if (x < 46 && y >= top && y <= bot) return y < top + 1.5 && x > 1 && s > 0.12 ? BONE[5] : x > 25 && x < 31 && y > top + 3 && y < top + 8 && !(x > 26 && x < 30 && y > top + 4 && y < top + 7) ? BONE[4] : s > 0.88 ? Q.stone[1] : INK; return -1; }) };
    return FEET;
  }

  // His third kind is played. He takes his bow over you, the curtain comes down, and your boots stick out. A foot comes out from under the hem and pushes them back in.
  function* lost(s) {
    yield* scene(s, function* (P, V, z) {
      var d = P.x > V.x ? 1 : -1, x, i, n, HEM = 7, q = { k: 0, bn: 0, in: 0, tip: 0, foot: 0, fx: 62 };
      k.halt(P); k.halt(V); H.ground(P, k); V.y = 0; if (P.clip !== 'slam' && P.clip !== 'death') k.play(P, 'death', 0.6); if (o.spotX === null) o.spotX = (P.x + V.x) / 2; o.foot = 1; x = cl(P.x, 74, 286); st.top = 'r'; k.go(P, x, 0.4, k.eOut); H.near(s, 1, x - d * 26);
      // a gap in the hem over a foot: dark, and the cloth lies on it in a torn bow
      function gap(g, X, y, w, up, h) { var j, t; for (j = -w; j <= w; j++) { t = up * M.sqrt(M.max(0, 1 - j * j / (w * w))) * (0.86 + 0.2 * R.Grit.h(j >> 2, h, 51)); if (h) K.fill(g, INK, X + j, y - t, 1, t + 1); K.fill(g, R.Grit.h(j, v3(), 52) > 0.2 ? BONE[5] : BONE[3], X + j, y - t - 1, 1, R.Grit.h(j >> 1, 1, 53) > 0.6 ? 3 : 2); } }
      function draw(g, ox, fy) {
        var hem = fy + HEM, X = M.round(x - ox), v = v3(), f = feet(), by, top; if (!q.bn) return;
        if (q.in < 1) { by = hem + 16 - q.in * 12; top = hem - 22 + q.in * 25; g.save(); g.beginPath(); g.rect(0, top, 180, 80); g.clip(); K.fill(g, INK, X - 15, by - 1, 31, 2); g.drawImage(f.a[v], X - 26 - M.round(q.tip), M.round(by - 33)); g.drawImage(f.b[v], X - 4 - M.round(q.tip * 1.5), M.round(by - 33)); g.restore(); if (q.in > 0) gap(g, X - 1, M.round(top + 5), 21, 5, 0); }
        if (q.foot > 0) { top = X + M.round(q.fx); by = M.round(hem + 17 * q.foot); gap(g, top + 36, hem, 13, M.round(29 * q.foot), 3); g.save(); g.beginPath(); g.rect(0, hem, 180, 60); g.rect(top + 27, hem - 28 * q.foot, 18, 70); g.clip(); K.fill(g, INK, top + 6, by - 1, 40, 2); g.drawImage(f.shoe[v], top, by - 43); g.restore(); }
      }
      over(function (g, ox, fy) { draw(g, ox, fy); if (q.k > 0) dark(g); });
      yield 0.1; k.play(V, 'ac_pose'); o.spotX = x - d * 22; to(o, 'spotR', 58, 0.5); sfx('stg_rope', 1.3, 0.3); yield 0.35;
      n = cl(M.abs(V.x - x + d * 44) / 56, 0.3, 1.2); V.flip = x - d * 44 < V.x; k.play(V, 'ac_strut'); k.go(V, x - d * 44, n, k.eLin); for (i = 0; i < n / 0.35 - 0.5; i++) { sfx('stg_board', 1, 0.6); yield 0.35; } V.flip = d < 0; k.play(V, 'ac_pose'); yield 0.35;
      k.play(V, 'ac_bow'); H.near(s, 1.2, x - d * 24); cam.fast = 3; sfx('curtain', 1.5, 0.4); yield 1.05;                                                             // over you, and to nobody
      sfx('stg_rope', 0.5, 1); sfx('curtain', 0.7, 0.9); to(o, 'curtain', 1, 1.1, k.eIn); H.near(s, 1, x); cam.fast = 3; yield 0.4; sfx('stg_rope', 0.6, 0.8); yield 0.7;
      sfx('stg_flat', 0.5, 1); sfx('land', 0.4, 0.8); k.shake(4); k.kick(0, 5); q.bn = 1; P.hidden = V.hidden = true; for (i = -4; i <= 4; i++) k.puff(x + i * 20, i * 20, true, 9); o.spotX = x + 10; to(o, 'spotR', 60, 0.4); yield 0.5; H.near(s, 1.42, x + 21); cam.fast = 5; yield 0.45;      // it is down. Your boots are not
      to(q, 'foot', 1, 0.3, k.eOut); q.fx = 27; sfx('stg_board', 1.6, 0.5); sfx('curtain', 1.8, 0.3); yield 0.5; for (i = 0; i < 2; i++) { to(q, 'foot', 0.93, 0.07); yield 0.08; to(q, 'foot', 1, 0.05); sfx('tick', 0.8, 0.6); yield 0.15; }              // it taps the boards twice, as one who waits
      to(q, 'fx', 18, 0.2, k.eIn); yield 0.2; to(q, 'tip', 4, 0.08); to(q, 'fx', 14, 0.1, k.eOut); to(q, 'in', 0.5, 0.12, k.eOut); sfx('shove', 1.5, 0.8); sfx('stg_board', 1.2, 0.7); k.shake(1.6); k.kick(-3, 0); yield 0.2; to(q, 'fx', 26, 0.3); yield 0.5;      // once. They stay as they are
      to(q, 'fx', 30, 0.12); yield 0.14; to(q, 'fx', 6, 0.12, k.eIn); yield 0.08; to(q, 'in', 1, 0.12, k.eIn); sfx('shove', 1.1, 1); sfx('stg_board', 0.8, 0.9); k.shake(2.4); k.kick(-4, 0); yield 0.3; to(q, 'fx', 25, 0.3); yield 0.3; to(q, 'foot', 0, 0.22, k.eIn); sfx('curtain', 1.4, 0.4); yield 0.24; q.bn = 0; H.near(s, 1, x); cam.fast = 2;      // and gone. There was never anybody
      sfx('hunt_silence', 1, 0.5); yield 0.85; to(o, 'spotR', 34, 0.12); yield 0.3; sfx('stg_switch', 0.6, 1.3); o.spotR = 0; q.k = 1; yield 0.8; o.dark = 1; o.curtain = 0;
    });
  }
  F.on('stage', { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
