// The Blood Moon: he is on his knees, and you do one of three things. Words of the place: moon_place.js.
//   kneel    once more he gets up too tall. The moon looks at him: light falls on the hill. He folds down to your size and creeps away from it, down the slope towards us, an arm before his mask
//   break    red.    You stay beside him and take the arm away. One cut, and it goes on across the moon. Red runs down out of it. He still kneels; then his cloak sinks in on itself, and it is empty
//   letup    gold.   You put the sword away and stand on the crest between him and the moon. Your shadow comes down the hill over him, and he lies down in it
//   betray   violet. The same beginning, but the sword is in your shadow too. He looks up; you step aside. The light, then your blade. His shadow stays lying there
//   after each of them, while the last line is read, the camera goes over the hill once: there is a road
// Down the slope is Q.lp (you) and Q.lv (he): pixels below the crest. a.y stays 0, or the cloth would lie on a floor that is not there; so while a deed goes on the two bodies are hidden for the
// stage and drawn from here. Light, red and road are painted into the place (paint), shadows and bodies hang on st.behind and st.front. All of it leaves by itself when another fight begins.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Rig7.BODY.moon7 || !R.Grit.kit) return;
  var M = Math, PI = M.PI, RAD = PI / 180, G = R.Rig7, PP = G.POSE.player, F = R.Fort, H = F.H, KT = R.Grit.kit, ST = R.Grit.stain, PR = R.Pal.R7, INK = KT.INK, h = KT.h, cl = KT.cl, MK = null, SH = null, SC = null, SG = null;

  // this file is read before moon_place.js: its floor() gets our paint on top
  var make = R.Grit.place; R.Grit.place = function (D) { if (D.id === 'moon') { var fl = D.floor; R.Grit.place = make; D.floor = function (p) { fl(p); paint(p); }; } return make(D); };

  // ================================================================ poses, in your units (hip 10.4, neck 18.8)
  function clip(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); PP[n] = list; }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var KN = { f: [-7.4, 0], g: [-9.4, 0], a: [8, 1.4], s: 0 };
  var HI = { f: [-7.4, 0], g: [-9.4, 0], a: [1.4, 6], l: 0, s: -80, oe: 1, fg: 1 };
  // the knees give, one after the other
  clip('md_fold', [200, 160, 260], { fast: 0.06 }, [
    { h: [-1.6, 9.6], n: [-3.4, 17.6], b: 1.6, f: [5, 0], g: [-5, 0], a: [7, 9], s: -30, o: [5, 21], of: 1, oe: 1, fg: 1, r: 26 },
    { h: [-2.6, 6.4], n: [1.4, 13.8], b: -1.8, f: [4, 0], g: [-8.6, 0], a: [8.6, 5], s: -14, o: [7, 16], of: 1, oe: 1, r: -20 },
    mix(KN, { h: [-4, 4], n: [2.4, 10.6], b: -2.6, o: [7, 12.6], of: 1, oe: 1, r: -30 })]);
  // away from it, on his knees: a hand goes out, takes hold of the grass, and all of him comes after
  clip('md_creep', [180, 200], { loop: true, fast: 0.08 }, [
    mix(KN, { h: [-5, 4.4], n: [2.6, 10.4], b: -2, a: [12, 1.4], l: 0, s: 4, o: [13, 19.6], oe: 1, r: -8 }),
    mix(KN, { h: [-3, 5], n: [2.6, 11.8], b: -2.4, f: [-4, 0], g: [-10, 0], a: [6, 1.4], l: 0, s: 4, o: [13, 21], oe: 1, r: -4 })]);
  // on both knees, upright enough to be a man: a hand held up against the light over the mask, the white of it always seen. He shakes. The sword is let go
  clip('md_hide', [700, 90, 80, 640, 90], { loop: true, fast: 0.12 }, [
    mix(HI, { h: [-4, 5], n: [-0.6, 13.6], b: -1.2, o: [11.4, 23.6], r: -4 }),
    mix(HI, { h: [-4, 4.8], n: [-1, 13.2], b: -1.4, o: [11, 23.4], r: -9 }),
    mix(HI, { h: [-4, 5], n: [-0.4, 13.4], b: -1.2, o: [11.6, 23.2], r: -5 }),
    mix(HI, { h: [-4, 4.8], n: [-0.8, 13.1], b: -1.5, o: [11.2, 23], r: -11 }),
    mix(HI, { h: [-4, 5], n: [-0.9, 13.5], b: -1.2, o: [11.2, 23.8], r: -4 })]);
  // his arm in your hand, his mask up into the light
  clip('md_bare', [160, 260, 900, 900], { loop: true, loopFrom: 2, fast: 0.08 }, [
    mix(KN, { h: [-4.4, 4.4], n: [0, 11.8], b: -1, o: [9.6, 13], of: 1, oe: -1, r: -6 }),
    mix(KN, { h: [-4, 5], n: [-1.6, 13.2], b: 1.2, a: [5, 1.4], o: [10.6, 9], of: 1, oe: -1, fg: 1, r: 36 }),
    mix(KN, { h: [-4, 5], n: [-1.8, 13], b: 1.4, a: [5, 1.4], o: [10.6, 8.6], of: 1, oe: -1, fg: 1, r: 40 }),
    mix(KN, { h: [-4, 5], n: [-1.5, 13.3], b: 1.2, a: [5, 1.4], o: [10.6, 8.8], of: 1, oe: -1, fg: 1, r: 36 })]);
  // it is dark. The arm comes down by itself, he looks who it is
  clip('md_lower', [360, 340, 420, 900], { fast: 0.2 }, [
    mix(KN, { h: [-4.4, 4], n: [0.6, 11.4], b: -2, o: [9.6, 14], of: 1, oe: 1, r: -14 }),
    mix(KN, { h: [-4.4, 4.2], n: [0, 12], b: -1.4, a: [6.6, 1.4], o: [9, 8.6], of: 1, r: 4 }),
    mix(KN, { h: [-4.4, 4.6], n: [-0.8, 12.8], b: -0.2, a: [6, 1.4], o: [5.4, 4.4], of: 1, r: 24 }),
    mix(KN, { h: [-4.4, 4.6], n: [-0.9, 12.7], b: -0.1, a: [6, 1.4], o: [5.2, 4.2], of: 1, r: 28 })]);
  // he lies down on his side like a child, his knees drawn up, the sword let go
  clip('md_sleep', [420, 460, 460, 1300, 1300], { loop: true, loopFrom: 3, fast: 0.24 }, [
    mix(KN, { h: [-5, 4], n: [2.6, 9.8], b: -1.8, a: [9, 1.2], l: 0, o: [9.6, 1], of: 1, r: -16 }),
    { h: [-5.4, 3], n: [4.4, 5.6], b: -1.6, f: [-1.6, 0], g: [-5, 0], k: [1, 1], a: [10.6, 1], l: 0, o: [12, 0.8], of: 1, r: -48 },
    { h: [-6, 2.4], n: [4.2, 2.8], b: 1.4, f: [0.6, 0.2], g: [-1, 1.4], k: [1, 1], a: [9.8, 0.8], l: 0, o: [11.8, 0.8], of: 1, r: -74 },
    { h: [-6, 2.4], n: [4.2, 2.9], b: 1.6, f: [0.8, 0.2], g: [-0.8, 1.4], k: [1, 1], a: [9.6, 0.8], l: 0, o: [11.6, 0.8], of: 1, r: -76 },
    { h: [-6, 2.6], n: [4.2, 3.4], b: 2.2, f: [0.8, 0.2], g: [-0.8, 1.4], k: [1, 1], a: [9.6, 0.8], l: 0, o: [11.6, 0.8], of: 1, r: -74 }]);
  // it hits him: an arm flung up, too late
  clip('md_burn', [70, 1200], { fast: 0.03 }, [
    mix(KN, { h: [-5, 5], n: [-4, 13], b: 1.8, a: [2, 3], s: -20, o: [4, 21], of: 1, oe: 1, fg: 1, r: 34 }),
    mix(KN, { h: [-5.4, 5], n: [-5.6, 12.6], b: 2.4, a: [0, 3], s: -30, o: [3.6, 21.6], of: 1, oe: 1, fg: 1, r: 46 })]);
  // you: his wrist
  clip('md_take', [220, 260, 900], { fast: 0.1 }, [
    { h: [0, 9.6], n: [2.6, 17.6], b: -0.6, f: [6, 0], g: [-5, 0], a: [-6, 9], s: 214, o: [12, 14], of: 1, fg: 1, r: -14 },
    { h: [-1.4, 8.4], n: [0.4, 16.4], b: -0.4, f: [6, 0], g: [-7, 0], a: [-7, 9], s: 208, o: [11.4, 9], of: 1, r: -18 },
    { h: [-1.4, 8.4], n: [0.4, 16.2], b: -0.4, f: [6, 0], g: [-7, 0], a: [-7, 9], s: 208, o: [11.4, 8.6], of: 1, r: -16 }]);
  // you before the moon, turned to him, that is to us. Without the sword, or with it
  var SHD = { h: [0, 11.3], n: [0.2, 20.4], b: 0, f: [2.4, 0], g: [-2.4, 0], k: [-1, 1], a: [-5.4, 9], o: [5.4, 9], of: 1, y: 44, t: 6, r: -6 };
  clip('md_wall', [260, 1100, 1100], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(SHD, { y: 20, l: 0, in: 2, s: 205 }), mix(SHD, { l: 0, in: 2, s: 205 }), mix(SHD, { n: [0.2, 20.1], r: -9, l: 0, in: 2, s: 205 })]);
  clip('md_lie', [260, 1100, 1100], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(SHD, { y: 20, s: -70 }), mix(SHD, { a: [-6.4, 9.6], s: -96, e: -1 }), mix(SHD, { a: [-6.4, 9.4], n: [0.2, 20.1], r: -9, s: -96 })]);

  // ================================================================ tools
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function hx(c) { return R.Pal.hex[c]; }
  function box(g, c, x, y, w, q) { g.fillStyle = hx(c); g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) box(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function jump(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.fast = 9; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  // along the hill and up or down it
  function put(S, a, x, y, sec, e) { var k = S.kit; k.go(a, x, sec, e || k.eIO); tw(S.md, a === S.P ? 'lp' : 'lv', y, sec, e || k.eIO); }
  function still(S, a) { S.kit.halt(a); a.airborne = false; a.land = ''; a.y = 0; }
  function* walk(S, a, x, y, sp) { var t = M.max(M.abs(x - a.x), M.abs(y - (a === S.P ? S.md.lp : S.md.lv)) * 1.4) / sp, n = M.max(1, M.round(t / 0.35)), i; if (t < 0.03) return; S.kit.play(a, 'walk'); a.haste = sp / 40; if (M.abs(x - a.x) > 3) a.flip = x < a.x; put(S, a, x, y, t, S.kit.eLin); for (i = 0; i < n; i++) { sfx('step', 0.62 + (i & 1) * 0.07, 0.4); MK.touch(S, a.x, 0.35, 1); yield t / n; } still(S, a); }
  function start(S) { MK = R.MoonKit; S.busy = true; S.pace = null; S.st.breathe(false); R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; }
  function out(S, f, x) { S.md.on = false; S.P.hidden = S.V.hidden = S.st.empty = false; MK.jumpFar(S, f, x); }      // the far view draws them itself
  function side(S) { return S.V.x >= S.P.x ? 1 : -1; }

  // What is drawn besides the two bodies
  function hang(S) {
    var st = S.st, Q = S.md; if (Q && st.behind === Q.b) return Q;
    Q = S.md = { on: false, lp: 0, lv: 0, gone: false, lit: 0, lx: S.V.x, ly: 8, sh: 0, stay: null, run: 0, runs: 0, cloak: null, mask: null, scarf: null, bits: [], road: 0, who: '', end: 0 };
    function mine() { if (R.Scenes.nfight.stage === S) return true; st.behind = st.front = st.each = null; st.empty = false; return false; }
    Q.b = st.behind = function (g, ox, fy) { if (mine()) back(S, Q, g, ox, fy); }; Q.f = st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; Q.e = st.each = function (dt) { if (mine()) each(S, Q, dt); };
    if (!SH) SH = KT.sheets(260, 130, function (x, y, v) {                // moonlight on grass: long strokes that lie along the slope, close under the crest, thinner further down
      var a = M.abs(x - 130) / (92 + y * 0.35), s = KT.st(M.round(x * 0.7) + v * 37, y * 2 + v * 21), f = KT.fl(x + v * 19, y + v * 5), n = KT.big(x, y * 2.4, 22), c = -0.06 + y * 0.0044 + a * a * 0.5 - (n - 0.5) * 0.3; if (y < 1) return 5;                  // a pale sheet round him, torn at its edges: he and his shadow are read against it
      return s < c ? -1 : s > c + 0.8 ? 6 : s > c + 0.16 ? 5 : f > 0.4 ? 4 : 3; });
    return Q;
  }
  function each(S, Q, dt) {
    var i, q; if (Q.cloak) Q.cloak.t += dt; if (Q.mask) Q.mask.t += dt; if (Q.scarf) Q.scarf.t += dt; if (Q.run) Q.runs += dt;
    for (i = Q.bits.length - 1; i >= 0; i--) { q = Q.bits[i]; q.t += dt; if (q.t > q.l) { Q.bits.splice(i, 1); continue; } q.vy += (-26 - q.vy) * dt * 2; q.vx += (34 - q.vx) * dt * 1.4; q.x += (q.vx + M.sin(q.t * 9 + q.k) * 16) * dt; q.y += q.vy * dt; }
    if (Q.end) { Q.end += dt; if (Q.end > 2.7 && !Q.road) { Q.road = 1; S.kit.bounds[1] = 520; cam(S, 1, 432, 2); sfx('gust', 0.55, 0.6); } if (Q.road) Q.road += dt; }
  }

  // ------------------------------------------------------------------ what belongs to the place. p.m: the tones, in the colour of the deed where it has come to
  function paint(p) {
    var S = R.Scenes.nfight && R.Scenes.nfight.stage, Q = S && S.md, g = p.g, far = p.o.far || 0; if (!Q || S.st.behind !== Q.b || p.o !== S.o) return;
    if (Q.lit > 0.01 && far < 0.02) { g.save(); g.beginPath(); g.rect(0, p.fy + 1, 180, 200); g.clip(); ragged(g, Q.lx - p.cx, p.fy + Q.ly, 100 * Q.lit, 74 * Q.lit); g.clip(); g.drawImage(SH[p.v].get(p.hue), M.round(Q.lx - p.cx - 130), p.fy + 1); g.restore(); }
    if (Q.run) runs(S, Q, p, far);
    if (Q.road) road(S, Q, p);
  }
  function ragged(g, x, y, rx, ry) { var i, a, q, b = R.Grit.beat(); g.beginPath(); for (i = 0; i <= 56; i++) { a = i / 56 * PI * 2; q = 0.86 + 0.24 * h(i % 56, 3, 31) + 0.05 * h(i % 56, b, 32); g.lineTo(M.round(x + M.cos(a) * rx * q), M.round(y + M.sin(a) * ry * q)); } g.closePath(); }
  // red out of the cut: every thread starts at the line, runs down the face of the moon, and a few of them on down the hill
  function runs(S, Q, p, far) {
    var g = p.g, f = far, fy = p.fy, u = fy - 240, D = MK.disc || [90, fy - 78, 98], m = { x: D[0], y: D[1], r: D[2] }, L = S.o.line, i, q, X, x, y, y1, n, w, c, s, e, r = m.r, C = ST.HUES[1], len, a, b; if (!L) return; c = M.cos(L.a * RAD); s = M.sin(L.a * RAD);
    // it wells out as a sheet with a ragged hem; a few places give way, thick at the cut and thin below, each with a drop at its end. Column by column
    for (x = 0; x < 180; x++) {
      a = (x - m.x + s * L.off) / (c * r); if (a < -1 || a > 1) continue; y = M.round(m.y + s * a * r + c * (L.off + MK.wide(L, r)) + 1); X = x - m.x - c * (L.gap || 0); n = s * (L.gap || 0) + M.sqrt(M.max(0, r * r - X * X)); if (y > m.y + n) continue; e = cl(Q.runs * 1.2 - (a + 1) * 0.12); if (X * X + (y - m.y - s * (L.gap || 0)) * (y - m.y - s * (L.gap || 0)) > r * r) continue; len = r * e * (0.05 + 0.13 * KT.big(x * 3 + 40, 9, 26)) + KT.fl(x, 5) * 3 * e; b = 0;
      for (i = 0; i < 14; i++) { u = (i + 0.2 + 0.6 * h(i, 1, 51)) / 14 * 1.9 - 0.95; w = M.abs((a - u) * c * r + M.sin(i * 3) * 0.4); e = Q.runs - 0.25 - 0.9 * h(i, 2, 51); if (e <= 0 || w > 9) continue; e = r * (0.2 + 1.15 * h(i, 3, 51) * h(i, 7, 51)) * (1 - M.exp(-e * e * 0.9)); q = 0.7 + 3 * h(i, 4, 51) * h(i, 8, 51); u = w <= q ? e - w * w * 0.8 : e * 0.16 * M.log(9 / (w - q + 1)); if (u > len) { len = u; b = w <= q ? 1 : 0; } }
      y1 = M.min(y + len, m.y + n, fy + 1); if (y1 <= y) continue; g.fillStyle = hx(C[2]); g.fillRect(x, y, 1, M.round(y1 - y)); g.fillStyle = hx(C[1]); g.fillRect(x, y, 1, M.min(M.round(y1 - y), 2 + (KT.fl(x, p.v) * 3 | 0))); if (b && len > 12) { g.fillStyle = hx(C[4]); g.fillRect(x, M.round(y + len * 0.3), 1, M.round(len * 0.3 * h(x, 6, 51))); } g.fillStyle = hx(C[1]); g.fillRect(x, M.round(y1) - 1, 1, 1);
    }
  }

  // ------------------------------------------------------------------ what belongs to the bodies
  // a shadow on grass: the body itself, upside down, long, torn by the strokes of the slope, more of it lost the further down it lies
  function cast(a, L, sk, wide, keep) {
    var c, g, x, y, v, hid = a.hidden; if (!a.def || !a.def.hd) return null; if (!SC) { SC = document.createElement('canvas'); SC.width = 200; SC.height = 110; SG = [0, 1, 2].map(function (v) { var q = document.createElement('canvas'), z = q.getContext('2d'); q.width = 200; q.height = 110; for (y = 0; y < 110; y++) for (x = 0; x < 200; x++) if (KT.st(M.round(x * 0.7) + v * 37 + 60, y * 2 + v * 21) > 0.9 - y * 0.0032) z.fillRect(x, y, 1, 1); return q; }); }
    c = SC; if (keep) { c = document.createElement('canvas'); c.width = 200; c.height = 110; } g = c.getContext('2d'); v = M.floor(MK.t0 * 6) % 3; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 200, 110); a.hidden = false;
    g.setTransform(wide, 0, sk, -L, 100, 0); try { R.Art.live7(g, a, 0, 0, MK.t0, 1, keep ? INK : PR.stone[4]); } catch (e) { /* not there yet */ } a.hidden = hid; g.setTransform(1, 0, 0, 1, 0, 0); if (keep) return c; g.globalCompositeOperation = 'destination-out'; g.drawImage(SG[v], 0, 0); g.globalCompositeOperation = 'source-over'; return c;
  }
  function back(S, Q, g, ox, fy) {
    var P = S.P, V = S.V, far = S.o.far || 0, v = M.floor(S.st.clock * 6) % 3, i, a, c;
    if (far < 0.02) { Q.on = true; P.hidden = V.hidden = S.st.empty = true; }
    if (Q.on && Q.lit > 0.25) {
      g.save(); g.beginPath(); g.rect(0, fy + 1, 180, 200); g.clip(); a = P.x < V.x ? 1 : -1;
      if (Q.stay) g.drawImage(Q.stay.cv, M.round(Q.stay.x - ox - 100), M.round(fy + Q.stay.y)); else if (!Q.gone && (c = Q.hit ? cast(V, 1.1, Q.hit * 1.5, 1.25) : cast(V, 1.25, -0.5 * a, 1.1))) g.drawImage(c, M.round(V.x - ox - 100), M.round(fy + Q.lv));
      if (c = Q.sh > 0.02 ? cast(P, 0.4 + 2.3 * Q.sh, 0, 1 + 0.7 * Q.sh) : cast(P, 1.2, 0.5 * a, 1.1)) g.drawImage(c, M.round(P.x - ox - 100), M.round(fy + Q.lp)); g.restore();
    }
    if (far > 0.5 && Q.sh > 0.02) { a = MK.at(P.x, 0); for (i = 0; i < 44 * Q.sh; i++) box(g, INK, a[0] - 2 - i * 0.16 - h(i, v, 41) * 1.5, a[1] + i, 4 + i * 0.32 + h(i, v, 42) * 2, 1); }
  }
  function bodies(S, Q, g, ox, fy) {
    var i, j, a, y, c; for (i = 0; i < 2; i++) { a = (S.st.top === 'r') === (i === 1) ? S.V : S.P; if (a === S.V && Q.gone) continue; y = fy + M.round(a === S.V ? Q.lv : Q.lp); a.hidden = false;
      if (a === S.V && Q.sh > 0.3) { c = ST.k >= 1 ? ST.HUES[ST.hue][4] : PR.stone[4]; for (j = 0; j < 4; j++) R.Art.live7(g, a, a.x - ox + (j === 0) - (j === 1), y + (j === 2) - (j === 3), S.st.clock, 1, c); }      // black in the black of your shadow: a thread of light round him
      S.kit.drawActor(g, a, y, false); a.hidden = true; }
  }
  // the cloak without anybody: a breath long it stands, then the middle goes in, then it all comes down. By rows, from the ground up
  function empty(g, Q, x, y, d, v) {
    var t = Q.cloak.t, c = cl((t - 0.3) / 1), e = c * c * (3 - 2 * c), top = 23 * (1 - e) + 7 * e, i, n = M.round(top), u, w, m, k, lean = d * (3 + 9 * e), l, r, tone, hoodY;
    for (i = 0; i < n; i++) {
      u = i / n; w = (9.5 - 3.6 * u) * (1 - 0.42 * M.sin(PI * M.min(1, c * 1.25)) * M.sin(PI * cl(u * 1.2))) * (1 - e) + (19 - 13 * u * u) * e; if (u > 0.74) w = M.min(w, 5.2 + 5 * e); if (u > 0.93) w *= 0.62; m = x - lean * u * u + M.sin(i * 0.8 + t * 5) * 0.8 * (1 - e); l = m - w - h(i, v, 61) * 1.6; r = m + w + h(i, v, 62) * 1.6;
      box(g, INK, l, y - i, r - l, 1); if (h(i, v, 65) > 0.3) { box(g, PR.stone[4], l, y - i, 1, 1); box(g, PR.stone[4], r - 1, y - i, 1, 1); } for (k = 0; k < 5; k++) { tone = h(k, 3, 63); if (h(i >> 1, k + v * 7, 64) > 0.35 + u * 0.1) box(g, tone > 0.5 ? PR.stone[4] : PR.steel[1], l + (r - l) * (0.12 + k * 0.19 + 0.04 * M.sin(i * 0.5 + k)), y - i, 1 + (k & 1), 1); }
    }
    hoodY = y - top * 0.84; box(g, PR.stone[4], x - lean - d * 1 - 3, hoodY - 3, 5, 1); box(g, PR.stone[4], x - lean - d * 4 - (d < 0 ? 1 : 0), hoodY - 2, 1, 4 * (1 - e) + 1);      // the rim of the hood; what is in it is black
  }
  function maskAt(Q) { var t = Q.mask.t, x = Q.mask.x, y = Q.mask.y, d = Q.mask.d, a = cl(t / 0.34), b = cl((t - 0.34) / 0.3); return [x - d * (10 * a + 7 * b), y - 15 * (1 - a * a) - M.sin(PI * b) * 5, a >= 1 && b >= 1]; }
  function ribbon(g, x, y, n, step, t, w, dir, ink) { var i, px = x, py = y, qx, qy, C = ink ? [INK, INK, INK, INK, INK] : PR.cloth; for (i = 1; i < n; i++) { qx = x + dir * -i * step; qy = y + M.sin(t * 7 - i * 0.75) * (0.6 + i * 0.34) * step * 0.5 + i * 0.1; seg(g, i % 5 === 3 ? C[3] : C[4], px, py, qx, qy, w); px = qx; py = qy; } }
  function front(S, Q, g, ox, fy) {
    var i, q, x, y, d, v = M.floor(S.st.clock * 6) % 3, p, u; if (!Q.on || (S.o.far || 0) > 0.02) return; bodies(S, Q, g, ox, fy);
    if (Q.cloak) empty(g, Q, Q.cloak.x - ox, fy + Q.cloak.y, Q.cloak.d, v);
    if (Q.mask) { p = maskAt(Q); x = M.round(p[0] - ox); y = M.round(fy + p[1]); if (p[2]) { box(g, INK, x - 5, y - 4, 11, 5); box(g, PR.bone[5], x - 4, y - 3, 9, 3); box(g, PR.bone[3], x - 3, y, 7, 1); box(g, INK, x - 2, y - 2, 2, 1); box(g, INK, x + 2, y - 2, 2, 1); seg(g, INK, x + 1, y - 4, x - 1, y, 1); } else { box(g, INK, x - 4, y - 6, 8, 11); box(g, PR.bone[5], x - 3, y - 5, 6, 7); box(g, PR.bone[5], x - 2, y + 2, 4, 2); box(g, INK, x - 2, y - 2, 2, 1); box(g, INK, x + 1, y - 2, 1, 1); seg(g, INK, x + 2, y - 5, x - 2, y + 3, 1); } }
    if (Q.scarf) { q = Q.scarf; if (q.lie) { for (i = 0; i < 15; i++) box(g, PR.cloth[i % 6 === 4 ? 3 : 4], q.x - ox - 7 + i, fy + q.y - 1 + M.sin(i * 0.55) * 1.6, 1, 2); } else { u = q.t; x = q.x + 14 * u + 60 * u * u; y = q.y - 26 * u - 6 * u * u + M.sin(u * 4) * 5; if (x < q.x + 330) ribbon(g, x - ox, fy + y, 13, 2.4, S.st.clock, 2.4, 1); } }
    for (i = 0; i < Q.bits.length; i++) { q = Q.bits[i]; u = 1 - q.t / q.l; d = q.w * u; box(g, q.c, q.x - ox, fy + q.y, (M.floor(q.t * 12 + q.k) & 1) ? d : d * 0.5, (M.floor(q.t * 12 + q.k) & 1) ? d * 0.5 : d); }
  }
  function flakes(Q, x, y, n) { while (n-- > 0) { var a = M.random() * 6.28, s = 30 + M.random() * 110; Q.bits.push({ x: x + (M.random() - 0.5) * 16, y: y - M.random() * 18, vx: M.cos(a) * s, vy: M.sin(a) * s - 30, t: 0, l: 0.8 + M.random() * 1.7, w: 2 + M.random() * 4, k: M.random() * 9 | 0, c: M.random() < 0.72 ? INK : M.random() < 0.6 ? PR.stone[4] : PR.cloth[4] }); } }

  // ------------------------------------------------------------------ what is behind the hill
  function pathAt(u) { var k = 1 - u; return [448 - 50 * M.sin(k * 5.2) * (0.16 + k) + 6 * k, -51 + 149 * M.pow(k, 1.9), 0.8 + 13 * k * k * k + 2.4 * k]; }
  function road(S, Q, P) {
    var g = P.g, ox = P.cx, fy = P.fy, v = P.v, m = P.m, x, y, wx, a, b, c, e, i, u, p, q, n, w;
      for (x = 0; x < 180; x++) { wx = x + ox; e = wx - 352; if (e < 0) continue; n = cl(e / 40);
        a = -40 - 9 * M.sin(wx * 0.031 + 0.6) - 3 * M.sin(wx * 0.11) - KT.fl(wx | 0, 3) * 2 + (1 - n) * 40; b = -16 - 7 * M.sin(wx * 0.045 + 2.4) - KT.fl(wx | 0, 8) * 2 + (1 - n) * 17; c = 6 + 5 * M.sin(wx * 0.05) - KT.fl(wx | 0, 12) * 2;
        box(g, INK, x, fy + a, 1, 240); if (h(wx | 0, v, 71) > 0.35) box(g, m[2], x, fy + a + 1, 1, 1 + 3 * h(wx | 0, 2, 71)); if (h(wx | 0, v, 72) > 0.4) box(g, m[3], x, fy + b, 1, 1 + 2 * h(wx | 0, 3, 72)); if (h(wx | 0, v, 73) > 0.45) box(g, m[4], x, fy + c, 1, 1 + 2 * h(wx | 0, 4, 73)); }
      for (i = 0; i < 150; i++) { wx = 356 + h(i, 1, 74) * 200; q = -30 + M.pow(h(i, 2, 74), 0.7) * 150; x = wx - ox; w = 2 + q * 0.09 + h(i, 3, 74) * 8; if (x < 0 || q > 120) continue; box(g, m[q > 20 ? 2 + (i & 1) : 1 + (i & 1)], x, fy + q, w, 1); }
      for (i = 0; i < 230; i++) { u = 1 - i / 230; p = pathAt(u); w = p[2]; x = p[0] - ox; box(g, INK, x - w - 1, fy + p[1], w * 2 + 2, 1 + w * 0.12); }
      for (i = 0; i < 230; i++) { u = 1 - i / 230; p = pathAt(u); w = p[2]; x = p[0] - ox - w + h(i, v, 75) * w * 0.4; box(g, m[6], x, fy + p[1], w * 2 - h(i, v, 76) * w * 0.4, 1 + w * 0.12); if (w > 3 && h(i, v, 77) > 0.5) box(g, m[3], x + w * 2 * h(i, 5, 77), fy + p[1], w * 0.6, 1); }
      for (i = 0; i < 46; i++) { u = h(i, 1, 78); p = pathAt(u); w = p[2]; x = p[0] - ox + (i & 1 ? 1 : -1) * (w + 2 + h(i, 2, 78) * 16 * (0.3 + (1 - u))); if (p[0] < 366) continue; n = u < 0.35 ? 2 : 1; box(g, m[2], x, fy + p[1], 1, n * 2 + 1); box(g, m[6], x - (n > 1 ? 1 : 0), fy + p[1] - n, n > 1 ? 3 : 1, 1); if (n > 1) box(g, m[6], x, fy + p[1] - 3, 1, 3); }
    p = pathAt(1); x = M.round(p[0] - ox); y = fy + p[1] + 1;
    if (Q.who === 'betray') { box(g, INK, x - 2, y - 17, 5, 6); box(g, INK, x - 3, y - 12, 7, 9); box(g, INK, x - 2, y - 4, 2, 5); box(g, INK, x + 1, y - 4, 2, 5); box(g, PR.bone[5], x - 2, y - 15, 3, 4); seg(g, PR.cloth[4], x + 2, y - 10, x + 8 + M.sin(S.st.clock * 5), y - 9 + M.sin(S.st.clock * 7), 1.6); }
    if (Q.who === 'break') { u = cl((Q.road - 1) / 4.4); a = pathAt(0.2 + 0.6 * u); x = a[0] - ox + 14 - 4 * u; y = fy + a[1] - 10 * (1 - u) - 5 + M.sin(S.st.clock * 3) * 3; for (i = 1; i >= 0; i--) ribbon(g, x, y, 15, 3 - 1.2 * u, S.st.clock, 3.4 - u + i * 3, 1, i); }
  }
  function done(S, Q, who) { Q.who = who; Q.end = 0.01; ST.set(who, 1); S.st.cam.fast = 3; }

  // ================================================================ his knees
  function* shrink(S, a, sec) { var b = S.o.tall, t = 0, u; while (t < sec) { yield 0.016; t += 0.016; u = M.min(1, t / sec); S.o.tall = R.MoonBody.tall = b + (a - b) * (1 - (1 - u) * (1 - u)); } }
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, d, x, i, tall; MK = R.MoonKit; k.reset(); start(S); S.md = null; ST.k = 0; ST.hue = 0; d = side(S); o.sign = ''; o.cloud = 0; o.wind = 0.25; S.st.top = 'r';
    if (o.far > 0) yield* MK.far(S, 0, 0.4); o.shade = 0; P.trail = V.trail = 0; x = H.cl(V.x, 100, 260); if (o.tall === undefined) o.tall = 0;
    if (V.y < 0 || P.y < 0) { if (V.y < 0) { k.play(V, 'fall'); k.go(V, x, 0.16, k.eIn); k.lift(V, 0, 0.16, k.eIn); } if (P.y < 0) { k.play(P, 'fall'); k.lift(P, 0, 0.16, k.eIn); } yield 0.16; k.play(P, 'land', 0.2); MK.touch(S, V.x, 1.2); }
    still(S, P); still(S, V); V.flip = d > 0; P.flip = d < 0; Q = hang(S); cam(S, 1, x - d * 14, 6); tall = o.tall > -0.6;
    // once more to his feet, and higher than that
    if (tall) { k.play(V, 'mn_unfold', 0.9); k.go(V, x, 0.6, k.eIO); k.play(P, 'tell_G', 0.2); k.go(P, x - d * 46, 0.5, k.eOut); sfx('string', 0.5, 0.6); tw(o, 'tall', M.min(1, o.tall + 0.4), 0.8); yield 0.95; }
    else { k.play(V, 'mn_unfold', 0.7); k.go(V, x, 0.6, k.eIO); k.go(P, x - d * 46, 0.5, k.eOut); k.play(P, 'idle', 0.2); yield 0.75; }
    // the moon looks
    still(S, V); V.x = x; Q.lx = x; k.play(V, 'mn_look', 0.5, 0, 1); sfx('silence', 1, 0.7); yield 0.4; sfx('eye_open', 0.5, 0.9); sfx('string', 0.36, 0.7); MK.gust(S, 2.4); tw(Q, 'lit', 0.62, 0.5, 'out'); k.punch(0.05); yield 0.35;
    k.play(V, 'md_fold', 1.05); (o.mown = o.mown || []).push([x - 9, x + 15]); for (i = 0; i < 3; i++) { sfx('string', 0.62 + i * 0.1, 0.5); sfx('crack', 0.6 + i * 0.1, 0.3); yield* shrink(S, tall ? [0.1, -0.5, -1][i] : -1, 0.2); if (i === 1) { MK.touch(S, x, 1, 12); sfx('land', 0.8, 0.4); } yield 0.12; }
    // away from it. There is only down
    k.play(V, 'md_creep'); k.play(P, 'idle', 0.2); for (i = 0; i < 3; i++) { put(S, V, V.x + d * 2.4, Q.lv + 4, 0.24); tw(Q, 'ly', 10 + i * 4, 0.4); tw(Q, 'lx', V.x + d * 2, 0.4); sfx('step', 0.5 + i * 0.05, 0.5); sfx('gust', 1.5, 0.15); MK.scatter(S, V.x, 1, 3, null, 50); if (i === 1) { k.play(P, 'walk'); k.go(P, V.x - d * 36, 0.8, k.eLin); } yield 0.24; tw(Q, 'lit', 0.7 + i * 0.12, 0.2); yield 0.14; }
    still(S, V); k.play(V, 'md_hide'); cam(S, 1.34, V.x - d * 16, 3); while (P.mt < P.md) yield 0.02; k.play(P, 'stand'); P.flip = d < 0; sfx('hunt_breath', 1.2, 0.3); yield 0.5;
  }
  function wait(S, dt) { var Q = S.md; if (!Q || !Q.b) return; Q.wt = (Q.wt || 0) + dt; Q.lit = 0.95 + 0.03 * M.sin(Q.wt * 2.4); if ((Q.wt * 0.6 | 0) !== Q.wn) { Q.wn = Q.wt * 0.6 | 0; if (Q.wn % 2) MK.gust(S, 0.9); } }

  // ================================================================ BREAK: red. It may look
  function* brk(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q = hang(S), d, L, full; start(S); d = side(S); S.st.top = 'p'; cam(S, 1.34, V.x - d * 9, 4);
    yield* walk(S, P, V.x - d * 29, Q.lv + 1, 44); P.flip = d < 0; k.play(P, 'md_take', 0.16, 0, 0); sfx('step', 0.8, 0.3); yield 0.24;
    // his arm is not strong
    cam(S, 1.7, V.x - d * 8, 9); k.play(P, 'md_take', 0.36, 1, 2); k.play(V, 'md_bare', 0.44, 0, 2); sfx('yank', 0.6, 0.6); yield 0.3; sfx('eye_open', 0.42, 1); sfx('string', 0.3, 0.9); tw(Q, 'lit', 1.35, 0.35, 'out'); V.white = 30; MK.gust(S, 3); k.shake(1.5); yield 0.85;
    // one cut
    cam(S, 1.34, V.x - d * 17, 8); sfx('silence', 1, 1); k.play(P, 'tell_S', 0.5, 0, 3); put(S, P, P.x - d * 14, Q.lp, 0.4); sfx('draw', 0.7, 0.4); yield 0.62;
    k.cut(P, 'strike', 0.09); put(S, P, V.x - d * 34, Q.lp, 0.09, k.eIn); yield 0.09; sfx('cut_big', 0.6); sfx('deathblow', 0.8, 0.6); MK.streak(S, V.x - d * 26, Q.lv - 30, V.x + d * 26, Q.lv + 2, 'p', 5); V.white = 60; k.hold(0.16); yield 0.03;
    // and it goes on
    L = o.line; full = L && L.k >= 1; out(S, 1, V.x); yield 0.12; sfx('screen_cut', 0.5, 1); if (full) { tw(L, 'gap', (L.gap || 0) + 9, 0.3, 'out'); yield 0.3; } else yield* MK.line(S, d > 0 ? 24 : -24, -8, 0.24, 9);
    L = o.line; Q.run = 1; sfx('splash', 0.35, 0.6); sfx('big_bell', 0.4, 0.8); yield 0.85; dye('break', S.st.cam.foc, -72, 1, 1.5); yield 0.75; 
    // near again. He has not been told yet
    MK.jumpFar(S, 0); jump(S, 1.7, V.x - d * 13); P.x = P.px = V.x - d * 40; k.play(V, 'md_bare', 0.1, 2, 2); k.play(P, 'stand'); V.white = 0; yield 0.6;
    Q.scarf = { x: V.x + d * 4, y: Q.lv - 12, t: 0, lie: false }; Q.cloak = { x: V.x - d * 2, y: Q.lv, d: d, t: 0 }; Q.mask = { x: V.x - d * 3, y: Q.lv + 3, d: d, t: 0 }; Q.gone = true; sfx('gust', 1.2, 0.6); sfx('sheathe', 0.5, 0.5); yield 0.34; sfx('tick', 0.7, 0.6); yield 0.3; sfx('tick', 0.9, 0.3); yield 0.5; MK.touch(S, V.x, 0.9, 10); sfx('land', 1.3, 0.35);
    yield 0.45; cam(S, 1.2, V.x - d * 10, 2); yield* walk(S, P, P.x + d * 9, Q.lp, 18); k.play(P, 'stand'); yield 0.6; done(S, Q, 'break');
  }

  // ================================================================ LET UP: gold. Something between him and it
  function* before(S, Q, d, sec, name, down) { var k = S.kit, P = S.P, V = S.V; S.st.top = 'r'; cam(S, 1.2, V.x - d * 4, 3); k.play(V, 'md_creep', 0.4, 0, 1); put(S, V, V.x + d * 3, Q.lv + down, 0.4); yield* walk(S, P, V.x + d * 1, 0, 46); P.flip = d < 0; k.play(P, name); k.play(V, 'md_hide'); sfx('string', 0.75, 0.4); tw(Q, 'sh', 1, sec); tw(Q, 'ly', Q.lv + 6, sec); }
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, Q = hang(S), d; start(S); d = side(S); k.play(P, 'sheathe7', 0.7); sfx('sheathe', 0.8, 0.7); yield 0.7;
    yield* before(S, Q, d, 1.5, 'md_wall', 9); yield 0.65; sfx('bell', 0.8, 0.4); sfx('gust', 0.5, 0.3); yield 0.35;
    k.play(V, 'md_lower'); sfx('hunt_breath', 1, 0.4); yield 1; sfx('bow', 0.7, 0.5);
    cam(S, 1.5, V.x, 3); k.play(V, 'md_sleep'); put(S, V, V.x - d * 2, Q.lv + 3, 0.8); yield 0.8; MK.touch(S, V.x, 0.5, 5); sfx('step', 0.4, 0.4); yield 0.55;
    // out, as far as it goes. Round you everything turns to gold
    dye('letup', P.x, -18, 0.05, 0.5); sfx('bell', 1, 0.5); yield 0.35; cam(S, 1, P.x, 9); tw(ST, 'k', 0.16, 0.9); out(S, 0.02, P.x); yield* MK.far(S, 1, 1, P.x); tw(ST, 'y', -60, 0.1); tw(ST, 'k', 1, 1.6); sfx('big_bell', 0.8, 0.5); MK.gust(S, 1.4); yield 1.5;
    yield* MK.far(S, 0, 0.8); cam(S, 1.2, V.x, 3); yield 0.8; done(S, Q, 'letup');
  }

  // ================================================================ BETRAY: violet. And then nothing
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, Q = hang(S), d, x, y; start(S); d = side(S); yield* before(S, Q, d, 1.1, 'md_lie', 4); yield 0.6; dye('letup', P.x, -18, 0.075, 1.2); sfx('bell', 0.8, 0.35); yield 0.4;
    k.play(V, 'md_lower'); sfx('hunt_breath', 1, 0.4); cam(S, 1.7, V.x, 7); yield 1.35; sfx('silence', 1, 1); yield 0.35;
    // aside
    x = V.x; y = Q.lv; k.play(P, 'dash', 0.16); P.flip = d > 0; put(S, P, x - d * 38, 6, 0.17, k.eOut); sfx('dash', 0.8, 0.7); Q.sh = 0.5; tw(Q, 'sh', 0, 0.08, 'in'); yield 0.09; ST.k = 0; Q.sh = 0; Q.hit = d;
    S.o.flash = 1; k.play(V, 'md_burn'); V.white = 60; V.hurt = 0.5; tw(Q, 'lit', 1.5, 0.12, 'out'); sfx('eye_open', 0.36, 1); sfx('thunder', 0.7, 0.8); sfx('string', 0.25, 1); k.shake(5); MK.gust(S, 4); cam(S, 1.34, x - d * 10, 9); yield 0.06; S.o.flash = 0; P.flip = d < 0; k.play(P, 'tell_F', 0.16, 0, 3);
    dye('betray', x - d * 3, y - 17, 0.1, 0.6); flakes(Q, x, y, 8); yield 0.45; flakes(Q, x, y, 6);
    // then your blade
    Q.stay = { cv: cast(V, 1.1, 1.5 * d, 1.25, true), x: x, y: y };
    k.cut(P, 'iai', 0.07); put(S, P, x + d * 34, y - 4, 0.1, k.eIn); P.trail = 0.2; sfx('dash', 1.2, 0.6); yield 0.08; V.white = 60; k.hold(0.2); MK.streak(S, x - d * 34, y - 9, x + d * 40, y - 15, 'p', 6); sfx('cut_big', 0.8); sfx('deathblow', 0.65, 0.8); k.shake(4); yield 0.05;
    Q.gone = true; flakes(Q, x, y, 70); MK.scatter(S, x, y - 8, 26, null, 130); Q.scarf = { x: x - d * 17, y: y + 19, t: 0, lie: true }; tw(ST, 'k', 1, 1.5, 'out'); sfx('gust', 0.7, 0.8); still(S, P); yield 0.65;
    k.play(P, 'crouchland', 0.5, 3, 4); yield 0.4; k.play(P, 'stand'); cam(S, 1.2, x, 2.4); yield 0.5; P.flip = d > 0; sfx('step', 0.6, 0.4); yield 0.75;
    // it is still there. You step back from it
    k.play(P, 'guard', 0.3, 0, 0); put(S, P, P.x + d * 9, Q.lp, 0.4); sfx('tick_low', 0.5, 0.6); yield 0.6; k.play(P, 'stand'); yield 0.5; done(S, Q, 'betray');
  }

  F.on('moon', { kneel: kneel, wait: wait, break: brk, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
