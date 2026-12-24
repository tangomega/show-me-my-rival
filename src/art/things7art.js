// Set aside (24 December): not in tools/build.js until the idea of the rooms' objects is decided. To use it, add 'art/things7art.js' after 'art/hit7.js' there.
// SHOW ME MY RIVAL - the nine things of the rooms (src/game/things7.js): how they look small, and what is seen when one is used in the seventh fight.
//
// SMALL. R.Art.sprite(g, 'thing_' + id, x, y): 12 by 12, for a button. 'thing_' + id + '_s': 8 by 8, for beside a health bar.
//
// USED. yield* R.ThingArt[id](st, body, foe, more) : body holds it, st.p or st.r. Starts and ends in the stance they were in; eye, clock and swords are as they
// were. 'rule' = seconds after its start when the numbers may change, also in R.ThingArt.AT[id]. No sound is made here, but the curtain asks for silence.
//
//   id          sec   rule  more                    what is seen                                                      stays (mark)
//   door        1.2   0.62  -                       a door without a wall; bent he goes in, upright he comes out      -
//   bell        1.1   0.95  -                       it sinks in over both, swings once, waits                         bell, until a hit lands
//   reflection  1.2   0.36  you: his true 'S' 'G' 'F'  the floor under him is a mirror, and there he stands otherwise -
//               0.6   0.40  he: -                   a glass before him, and you are in it                             reflection, until you have chosen
//   wind        1.0   0.30  -                       one gust; the other one is a step further off (he stays there)    -
//   ghost       1.1   0.90  -                       one of the dead comes up out of the floor and steps before him    ghost, until it takes the hit
//   eye         1.2   0.50  you: true / false       the moon opens over him: looks at him (no lie) or away (a lie)    -
//               0.9   0.70  he: -                   it shuts before him                                               eye, until you have chosen
//   coal        1.0   0.85  -                       a coal along the edge, and the edge glows                         coal, until his next blow lands
//   cup         1.2   0.95  -                       he drinks; the drops go back up into him                          -
//   curtain     1.9   0.60  { p: x, r: x } or -     it falls; feet walk backwards; it rises: all stands as before     -
//
// WHAT STAYS. The act leaves it there; nobody has to draw it. The caller ends it:
//   R.ThingArt.off(st, id, body)               it goes in its own way (0.4 s, by itself). body: whose it is; without: everybody's
//   R.ThingArt.on(st, id, body, foe, more)     there at once, without the act: after a reload. Also the open eye and the mirror in the floor, if they are to stay for the choice
//   R.ThingArt.clear()                         nothing stays: a new fight, a new movement
// R.ThingArt.keep[id](g, st, body, foe, t, layer, m) draws it: layer 0 behind the bodies (g: their layer), 1 on the finished pixels, 2 before the bodies (g: the front).
// The stage calls back() once a frame (_stage7.js); the other two layers come through fx7.front and hit7.over.
(function (R) {
  'use strict';
  if (!R.Art) return;

  // ================================================================ small
  // two sizes of each: the outline is what tells them apart. The rows, 12 or 8 long, stand one behind the other; A to L are 3 to 14 clear pixels, M to X as many dark ones
  function rows(p) { p = p.replace(/[A-X]/g, function (c) { c = c.charCodeAt(0) - 62; return c < 15 ? '.'.repeat(c) : '1'.repeat(c - 12); }); return p.match(p.length > 64 ? /.{12}/g : /.{8}/g); }
  var PIC = {
    door: 'RB1ccccccM..1cQd1.1c1nnn1dd1..1c1nnn1dd1..1c1nnn1dd1..1c1nnn1pd1..1c1nnn1dd1..1c1nnn1dd1..1c1nnn1dd1..Sd1GM.',
    bell: 'C11G1mp1G11G1mp1E1mppo1C1mpppoo1B1mpppoo1B1mpppoo1A1mpppppoo1.1mppppppoooWB1mo1B',
    reflection: 'AOD1ccccc1B1c9aa99c1..1c9aa99a9c1.1caa99a99c1.1ca99a998c1..1c9a998c1B1ccccc1D11d11F1d1F1ddd1EOB',
    wind: 'CMF1aaa1FMa1AQa1..1aaaaaaa1BT.1aaaaaaaaaa1.U..1aaaaa1DOa1D11aa1G11B',
    ghost: 'BMF1aa91D1aaaa91C1aM91C1aM91C1aa1991B1aaaa9991..1aaaaa99991.1a1aaa99191..1.1aa991.1B1a991FMC',
    eye: 'LLND11aaaa11A1aa9119aa1.1aa911n19aa11aa9N9aa1.1aa9119aa1A11aaaa11DNLL',
    coal: 'LLND11675511A167kk55551..16k55mk531.16k557kk5k3115mk5kk5km31155kkm555k31.1555kk5331ARL',
    cup: '.T.1a998888771.19Q61.1a998888761.1a998888761..1a9888761B1a98761D11911F191F1a971D1a98761CQA',
    curtain: 'WppppppppppXhghNhgh11hgh1..1hgh11hg1B1gh11pp1B1pp11hh1B1hh11hgh1..1hgh11hghh11hhgh11hghh11hhghW',
    door_s: 'P..1cccc11.1c1n1d1.1c1n1d1.1c1n1p1.1c1n1d1.Od1D11.',
    bell_s: 'A11C1mp1B1mo1A1mppo1..1mppo1.1mppppoSA11A',
    reflection_s: '..MB1ccc1..1c9aac1.1caa9c1.1ca99c1..1ccc1B1d1CMA',
    wind_s: 'B11AOa11aaaaa1..P.1aaaaaa1.Q..1aaa1BM..',
    ghost_s: '..MB1aa91..1aM91.1aM91.1aaa991.1aaa991..1aa91BMA',
    eye_s: 'HNA1aaaa1.1a9119a11a9119a1.1aaaa1ANH',
    coal_s: 'HNA16kk51.16k55k3115kmk531155kkm31.PG',
    cup_s: 'Sa9888711a988761.1a8761A1971B1971A1a9871..P.',
    curtain_s: 'Spppppp11hg11gh11h1..1h11p1..1p11h1..1h11hg11ghS'
  };
  var IMG = {}, CVS = {}, k, sprite0 = R.Art.sprite, img0 = R.Art.spriteImg, names0 = R.Art.spriteNames;
  for (k in PIC) IMG['thing_' + k] = R.Pix.parse(rows(PIC[k]));
  R.Art.sprite = function (g, name, x, y, opts) {
    var i = IMG[name]; if (!i) { sprite0(g, name, x, y, opts); return; }
    if (typeof document === 'undefined') return;
    g.drawImage(CVS[name] || (CVS[name] = R.Pix.toCanvas(i)), Math.round(x), Math.round(y));
  };
  R.Art.spriteImg = function (name) { return IMG[name] || (img0 ? img0(name) : null); };
  R.Art.spriteNames = function () { return (names0 ? names0() : []).concat(Object.keys(IMG)); };

  // ================================================================ used
  if (!R.Art.fx7 || !R.Art.hit7 || !R.Pal.R7) return;
  var M = Math, rd = M.round, B = R.Art.fx7.brush, hs = B.hs, P7 = R.Pal.R7, X = B.X, Y = B.Y, box = B.box, seg = B.seg, disc = B.disc;
  var AT = { door: 0.62, bell: 0.95, reflection: 0.36, wind: 0.3, ghost: 0.9, eye: 0.5, coal: 0.85, cup: 0.95, curtain: 0.6 };
  function real() { return R.Engine ? R.Engine.real : 0; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function pal(l) { return typeof l === 'string' ? l.split(' ').map(function (w) { return P7[w.slice(0, -1)][+w.slice(-1)]; }) : l; }      // 'steel2 night0'
  function tones(l) { return pal(l).map(function (c) { return B.pack(c); }); }
  function flat(l) { return pal(l).map(function (c) { return (B.pack(c) & 0xffffff | 0xfa000000) >>> 0; }); }      // in the layer of the bodies: a colour that takes no light (lens7.js, still)
  function pale(st) { return st.act === 8 || st.act === 10; }

  // on: what is being drawn. One act (cur) and what has stayed (marks): { id, st, b, f, more, t0, u, v, off }
  var cur = null, marks = [];
  function t(m) { return real() - m.t0; }

  // ---------------------------------------------------------------- the drawings
  // a door: his own height, and nothing round it. w 0..1 how far it has turned to us, o 0..1 how far the leaf stands open
  var WOOD = flat('wood0 wood2 wood3 wood4 wood5 bone5'), WOODT = tones('wood0 wood2 wood3 wood4 wood5 gold3'), HOLE = flat('night0 bone4');
  function doorBack(m, g, h, ox, fy) {
    var w = rd(m.w * m.u), H = m.h, x, y;
    if (!w) return; B.open(h, ox, fy); x = rd(X(m.x)) - (w >> 1); y = Y(0) - H;
    box(x - 1, y - 1, w + 2, H + 1, WOOD[0]); box(x, y, w, H, WOOD[3]); if (w > 14) { box(x, y, w, 1, WOOD[4]); box(x + 4, y + 4, w - 8, H - 4, HOLE[pale(m.st) ? 0 : 1]); box(x + 3, y + 4, 1, H - 4, WOOD[0]); box(x + w - 4, y + 4, 1, H - 4, WOOD[0]); box(x + 3, y + 3, w - 6, 1, WOOD[0]); }
    B.flush(g);
  }
  function doorFront(m) {                     // the leaf, on its hinge at the side that is away from the other
    var w = rd(m.w * m.u) - 8, l = rd(w * (1 - m.o)), H = m.h - 4, x = rd(X(m.x)), y = rd(Y(0)) - H, a, s = m.d, i;
    if (w < 7 || l < 2) return; if (l === w) { box(x - (w >> 1) - 4, y - 4, w + 8, H + 4, WOODT[3]); box(x - (w >> 1) - 1, y - 1, w + 2, H + 1, WOODT[0]); } a = s > 0 ? x - (w >> 1) : x + (w >> 1) - l; box(a, y, l, H, WOODT[2]); box(s > 0 ? a + l - 1 : a, y, 1, H, WOODT[0]);
    if (l > 9) for (i = 0; i < 2; i++) { box(a + 3, y + 5 + i * (H >> 1), l - 6, (H >> 1) - 9, WOODT[1]); box(a + 3, y + 5 + i * (H >> 1), l - 6, 1, WOODT[3]); }
    if (l > 5) box(s > 0 ? a + l - 4 : a + 2, y + (H >> 1) - 2, 2, 3, WOODT[5]);
  }

  // the bell: rows of [half width, from the mouth up], leaning by whole pixels a row
  var BRZ = flat('night0 gold0 gold1 gold2 gold3');
  var BELL = 'XXWUTRQPONMLKKJIIHHGGFFFEEEDDDDCCCCBBBBAAAA@@@??>=<;974';                 // half its width, a letter a row: code - 40
  function bell(g, h, ox, fy, x, y, a) {       // y: its mouth
    var n = BELL.length, j, w, x0, c, Y0, s, k_;
    B.open(h, ox, fy); x = X(x); Y0 = rd(Y(y));
    k_ = n + 12; s = rd(x + a * (80 - k_)); box(rd(x) - 1, 0, 3, Y0 - k_ - 4, BRZ[1]); B.arcs(s, Y0 - n - 5, 7, 7, 3, BRZ[2], 0xfff);
    x0 = rd(x - a * 14); box(x0 - 1, Y0 - 6, 3, 8, BRZ[0]); disc(x0, Y0 + 6, 7, 7, BRZ[0]); disc(x0, Y0 + 6, 5, 5, BRZ[2]); disc(x0 - 1, Y0 + 5, 3, 3, BRZ[3]);
    for (j = 0; j < n; j++) {
      w = BELL.charCodeAt(j) - 40; x0 = rd(x + a * (80 - j)); y = Y0 - j; hs(x0 - w - 1, x0 + w + 2, y, BRZ[0]);
      if (!j) continue; c = j === 6 || j === 7 || j === 36 ? 1 : 0; hs(x0 - w, x0 + w + 1, y, BRZ[c ? 1 : 2]); if (c) continue;
      hs(x0 - rd(w * 0.78), x0 - rd(w * 0.3), y, BRZ[3]); hs(x0 - rd(w * 0.66), x0 - rd(w * 0.5), y, BRZ[4]); hs(x0 + rd(w * 0.5), x0 + w + 1, y, BRZ[1]);
    }
    B.flush(g);
  }

  // the moon that is an eye. o 0..1 open; (ix, iy) where it looks; what: 0 behind him, 1 before him
  var MOON = 'night0 steel2 steel3 steel4 bone4 night2', MOONF = flat(MOON), MOONT = tones(MOON);
  function moon(x, y, r, o, ix, iy, c) {
    var j, w, a, up = rd(o * r * 0.62), lo = rd(o * r * 0.5), W2 = r - 7, u, y0, y1, i; x = rd(X(x)); y = rd(Y(y));
    disc(x, y, r + 1, r + 1, c[0]); disc(x, y, r, r, c[2]); disc(x + 3, y - 3, r - 4, r - 4, c[3]);
    disc(x - (r >> 1), y - (r * 0.62 | 0), r * 0.16, r * 0.13, c[2]); disc(x + (r * 0.5 | 0), y + (r * 0.7 | 0), r * 0.13, r * 0.1, c[2]); disc(x + (r * 0.1 | 0), y - (r * 0.82 | 0), r * 0.1, r * 0.07, c[2]);
    if (!up) {                                 // shut: one heavy line that hangs, and five lashes
      for (i = -W2; i <= W2; i++) { u = i / W2; j = rd((1 - u * u) * r * 0.3); hs(x + i, x + i + 1, y + j, c[0]); hs(x + i, x + i + 1, y + j + 1, c[0]); hs(x + i, x + i + 1, y + j + 2, c[0]); }
      for (i = -2; i < 3; i++) { u = i * 0.36; j = y + rd((1 - u * u) * r * 0.3); seg(x + u * W2, j, x + u * W2 + i * 3, j + 9 - M.abs(i), 3, 2, c[0]); } return;
    }
    for (i = -W2; i <= W2; i++) {
      u = 1 - i * i / (W2 * W2); y0 = y - rd(up * u); y1 = y + rd(lo * u);
      for (j = y0 - 2; j <= y1 + 1; j++) { a = i - ix; w = j - y - iy; a = a * a + w * w; u = j < y0 || j > y1 ? 0 : a < r * r * 0.028 ? 0 : a < r * r * 0.14 ? 5 : a < r * r * 0.19 ? 0 : 4; hs(x + i, x + i + 1, j, c[u]); }
    }
  }

  // other bodies: your own in the glass, his in the floor, the dead one. Each kept once, in tones of its own
  var EXTRA = {};
  function lum(c) { c = R.Pal.rgb[c]; return c ? c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15 : 0; }
  function wash(l, at) { l = pal(l); var m = new Uint8Array(256), i, j, n = R.Pal.rgb.length; for (i = 1; i < 256; i++) { m[i] = i; if (i >= n) continue; for (j = 0; j < at.length && lum(i) > at[j]; j++); m[i] = l[j]; } return m; }
  var DEAD = wash('steel2 steel4 steel4 steel5', [22, 80, 170]), DEAD8 = wash('night0 stone5 bone4 bone4', [22, 80, 170]), GLASS = wash('night0 night2 steel2 steel4', [24, 70, 140]);
  function extra(st, key, who, map) { var a = EXTRA[key]; if (!a || a.who !== who) a = EXTRA[key] = st.kit.actor(who, 0, false); a.hidden = false; a.map7 = map || null; a.y = 0; a.alpha = 1; a.tint = 0; a.white = 0; return a; }
  function dead(st, b) { return extra(st, 'dead' + (b === st.r), 'ash7', st.act === 8 ? DEAD8 : DEAD); }
  function cut(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }
  function live(g, a, ox, fy) { if (a.def && a.def.hd) R.Art.live7(g, a, a.x - ox, fy + a.y, a.clk, 0); }
  function age(a, m) { var n = real(), d = n - (a.at || 0); a.at = n; a.clk = m.st.clock; a.t += (d > 0 && d < 0.1 ? d : 0.016) * 1000; }

  // ---------------------------------------------------------------- what is drawn, by thing: function (g, st, body, foe, t, layer, m, h, ox, fy)
  var ICE = flat('night0 steel2 steel4 steel5 night1 stone5'), ICET = tones('night0 steel2 steel4 steel5 night1 night2'), HOT = tones('ember2 ember3 ember4'), COAL = tones('stone0 stone3');
  var DUSK = flat('steel2 steel3 steel4'), BLOOD = tones('cloth1 cloth3 cloth4'), CUPC = tones('night0 steel2 steel3 steel5'), RED = tones('cloth0 cloth1 cloth2 cloth3 gold2 gold3');
  var hg = 0, hox = 0, hfy = 0;
  function open() { B.open(hg, hox, hfy); }
  var draw = {
    door: function (g, st, b, f, s, L, m) { if (L === 0) doorBack(m, g, hg, hox, hfy); else if (L === 1) doorFront(m); },
    bell: function (g, st, b, f, s, L, m) {
      var e, y = M.max(-98, 28 - hfy), a = 0, q = m.off; if (L) return;
      if (q) { e = real() - q; a = M.sin(e * 16) * 0.34 * (1 - cl(e / 0.4)); y -= rd(cl((e - 0.12) / 0.32) * 60) + (e > 0.36 ? 400 : 0); }      // it has rung: hard aside, and up
      else if (m.act) { e = cl(s / 0.34); y -= rd((1 - e) * (1 - e) * 11) * 9; e = cl((s - 0.34) / 0.72); a = M.sin(e * 6.283) * 0.3 * (1 - e * 0.5); }
      if (m.x === undefined) m.x = (b.x + f.x) / 2; m.x += ((b.x + f.x) / 2 - m.x) * 0.08; bell(g, hg, hox, hfy, rd(m.x), y, a);
    },
    reflection: function (g, st, b, f, s, L, m) {
      var a, w, h, x, y, u, e = m.off ? 1 - cl((real() - m.off) / 0.12) : m.act && m.shut ? 1 - cl((s - m.shut) / 0.1) : m.act || m.fresh ? cl((s + 0.02) / 0.12) : 1, dk; e = M.ceil(e * 3) / 3; if (!e) return;
      if (b === st.r) {                        // a tall glass before him, round at the top and the foot, and in it you, as you stand
        x = rd(X(b.x - m.d * 4)); y = rd(Y(0)) + 3; h = 88;
        if (L === 1) for (w = 0; w < h; w++) { u = w < 30 ? 1 - w / 30 : w > h - 16 ? (w - h + 16) / 16 * 0.6 : 0; u = rd(35 * M.sqrt(1 - u * u) * e); a = y - h + w; hs(x - u - 1, x + u + 2, a, ICET[0]); if (!w || w === h - 1) continue; hs(x - u, x + u + 1, a, ICET[2]); if (w < 3 || w > h - 4 || u < 5) continue; hs(x - u + 3, x + u - 2, a, ICET[4]); dk = x + 26 - (w >> 1); if (e > 0.9 && w < 62) { hs(M.max(dk, x - u + 3), M.min(dk + 9, x + u - 2), a, ICET[5]); hs(M.max(dk + 12, x - u + 3), M.min(dk + 14, x + u - 2), a, ICET[5]); } }
        if (L !== 2 || e < 0.9) return; a = m.a; if (!a) { a = m.a = extra(st, 'you', st.p.who, GLASS); st.kit.pose(a, st.p.clip, 0); }
        if (a.clip !== st.p.clip) st.kit.play(a, st.p.clip); a.t = st.p.t; a.x = b.x - m.d * 4 - m.d * 5; a.flip = !st.p.flip; a.clk = st.clock;
        cut(g, rd(b.x - m.d * 4 - hox) - 31, hfy - 78, 63, 78); live(g, a, hox, hfy - 4); g.restore(); return;
      }
      if (L) return; dk = st.act === 8 ? 5 : st.act === 10 ? 4 : 1; a = m.a; if (!a) { a = m.a = extra(st, 'he', f.who); st.kit.pose(a, f.clip, st.kit.frameOf(f)); a.was = true; }
      open(); x = rd(X(f.x)); y = rd(Y(0)) + 1; u = M.min(62, hg - hfy - 2); h = rd(u * e);
      for (w = 0; w < h; w++) { u = 44 + (w >> 2); hs(x - u, x + u + 1, y + w, w === 0 || w === h - 1 ? ICE[0] : w < 3 || w > h - 4 ? ICE[2] : ICE[dk]); if (w && w < h - 1) { hs(x - u, x - u + 1, y + w, ICE[0]); hs(x + u, x + u + 1, y + w, ICE[0]); hs(x - u + 1, x - u + 3, y + w, ICE[2]); hs(x + u - 2, x + u, y + w, ICE[2]); } } B.flush(g);
      if (e < 1) return; if (a.was && (!m.act || s > 0.36)) { a.was = false; st.kit.play(a, 'tell_' + (m.more || 'S'), 0.12, 0, 3); }
      age(a, m); a.x = f.x; a.flip = f.flip; cut(g, rd(f.x - hox) - 43, hfy + 4, 87, h - 6); g.translate(0, hfy + 2); g.scale(1, h > 50 ? -0.8 : -0.42); R.Art.live7(g, a, a.x - hox, 0, st.clock, 0); g.restore();
    },
    wind: function (g, st, b, f, s, L, m) {
      var n = M.floor(s * 20), x, d = m.d, c = pale(st) ? 0 : 1; if (L || n > 9) return;
      open(); x = X(b.x - d * 130 + d * n * 38); B.key(GUST[n > 6 ? 1 : 0], x, Y(0), 1, 0, d, 1, DUSK[c]); if (n < 7) B.key(GUST[2], x, Y(0), 1, 0, d, 1, DUSK[c + 1]); B.flush(g);
    },
    ghost: function (g, st, b, f, s, L, m) {
      var a = m.a, e; if (L) return; if (!a) { a = m.a = dead(st, b); st.kit.play(a, 'stand'); a.x = b.x + m.d * 31; }
      a.flip = m.d < 0; age(a, m);
      if (m.off) { e = real() - m.off; a.x -= m.d * 0.6; if (e > 0.26 && (e * 20 | 0) & 1) return; } else if (!m.act) { m.d = f.x < b.x ? -1 : 1; a.x += (b.x + m.d * 31 - a.x) * 0.2; }
      cut(g, 0, 0, 180, hfy + 1); live(g, a, hox, hfy); g.restore();
    },
    eye: function (g, st, b, f, s, L, m) {
      var o, x, e = m.off ? real() - m.off : -1, r = 44, l;
      if (b === st.r) {                        // his: it opens behind him, and shuts before him
        if (e > 0.12) return; if (!m.act || s > 0.42) { if (L === 1) { o = m.act ? s < 0.5 ? 0.6 : s < 0.58 ? 0.25 : 0 : 0; moon(b.x - m.d * 5, -40, e > 0.05 ? 40 : r, o, 0, 0, MOONT); } return; }
        if (L) return; open(); moon(b.x - m.d * 5, -40, s < 0.07 ? 40 : r, s < 0.12 ? 0 : s < 0.2 ? 0.4 : 1, 0, 0, MOONF); B.flush(g); return;
      }
      if (L) return; l = m.d; o = m.act ? s < 0.1 ? 0 : s < 0.17 ? 0.4 : s < 1 ? 1 : s < 1.07 ? 0.4 : 0 : e >= 0 ? 0 : 1; if (e > 0.1) return;
      x = m.act ? cl((s - 0.4) * 10) : 1; open(); moon(f.x, -76, m.act && s < 0.05 ? 40 : r, o, x * (m.more ? 0 : l * 22), x * (m.more ? 13 : -10), MOONF); B.flush(g);
    },
    coal: function (g, st, b, f, s, L, m) {
      var q = b.rig7, h, r, d = b.flip ? -1 : 1, c, z, x0, y0, u, i, j; if (L !== 1 || b.hidden || !q || !(q.hn > 0) || m.off) return;
      h = q.hist; r = h[2] * M.PI / 180; c = d * M.cos(r); z = -M.sin(r); x0 = b.x + d * h[0]; y0 = b.y - h[1]; u = m.act ? cl((s - 0.2) / 0.55) : 1; i = 5; j = i + (h[3] - i) * u;
      if (j > i + 1) { seg(X(x0 + c * i), Y(y0 + z * i), X(x0 + c * j), Y(y0 + z * j), 3, 2, HOT[1]); seg(X(x0 + c * i), Y(y0 + z * i), X(x0 + c * j), Y(y0 + z * j), 1, 1, HOT[2]); }
      if (m.act && s > 0.1 && s < 0.82) { x0 = X(x0 + c * j); y0 = Y(y0 + z * j); disc(x0, y0, 5, 4, COAL[0]); disc(x0, y0, 3, 2, HOT[0]); box(x0 - 2, y0 - 1, 3, 2, HOT[2]); }
    },
    cup: function (g, st, b, f, s, L, m) {
      var d = m.d, x, y, l, i, j, c, w, e; if (L !== 1) return;
      w = 15 * (1 - cl((s - 0.35) / 0.5)); if (w > 1) { disc(X(b.x), Y(3), w, w * 0.2, BLOOD[0]); disc(X(b.x), Y(3), w - 2, w * 0.14, BLOOD[1]); }
      for (i = 0; i < 7; i++) { e = (s - 0.34 - i * 0.07) / 0.3; if (e < 0 || e > 1) continue; e = M.floor(e * 9) / 9; w = e < 0.55 ? 1 : (1 - e) / 0.45; x = rd(X(b.x + d * 3 + (i & 1 ? 1 : -1) * (12 + i % 3 * 5) * w)); y = rd(Y(1 - e * 27)); box(x, y - 3, 1, 2, BLOOD[2]); box(x - 1, y - 1, 3, 2, BLOOD[2]); box(x - 1, y + 1, 3, 1, BLOOD[1]); }
      if (s > 0.95) return; e = s < 0.18 ? 0 : 1; l = CUP[s < 0.3 || s > 0.86 ? 0 : 1]; x = rd(X(b.x + d * ((b.eyeX || 6) + (e ? 4 : 7)))); y = rd(Y(b.y - (b.eyeY || 40) + (s < 0.1 ? 14 : e ? 3 : 8)));
      for (j = 0; j < l.length; j++) for (i = 0; i < 9; i++) { c = l[j].charCodeAt(d > 0 ? i : 8 - i) - 48; if (c >= 0) hs(x - 4 + i, x - 3 + i, y - 4 + j, CUPC[c]); }
    },
    curtain: function (g, st, b, f, s, L, m) {
      var y, i, x = -4, H, q, n = st.act === 8 ? 3 : 0; if (L !== 1 || !(m.y > 0)) return; H = rd(Y(0)); y = rd(H * m.y) - rd(m.gap || 0); if (y < 1) return;
      if (m.y === 1 && !(m.gap > 2)) box(0, H, 180, 3, RED[0]);
      for (i = 0; i < FOLD.length; i += 4) {    // the folds, no two alike: [how wide, its shadow, its light, how much lower it hangs]
        q = y + FOLD[i + 3]; box(x, 0, FOLD[i], q, RED[2]); box(x, 0, FOLD[i + 1], q, RED[0]); box(x + FOLD[i + 1], 0, 3, q, RED[1]); box(x + FOLD[i] - FOLD[i + 2] - 3, 0, FOLD[i + 2], q, RED[3]);
        box(x, q - 6, FOLD[i], 6, RED[n || 4]); box(x + FOLD[i] - FOLD[i + 2] - 4, q - 5, FOLD[i + 2] + 2, 3, RED[n ? 0 : 5]); box(x, q - 7, FOLD[i], 1, RED[0]); box(x, q - 1, FOLD[i], 1, RED[0]); x += FOLD[i];
      }
    }
  };
  // drawn by hand, x forward: a gust, the same torn, the light in it. 99 parts two outlines
  var GUST = [
    [-110,-58,-50,-68,20,-70,58,-72,76,-80,76,-90,66,-96,54,-92,52,-84,60,-84,64,-88,70,-86,66,-80,54,-78,20,-78,-50,-74,99,-84,-34,-30,-42,60,-44,92,-40,98,-33,88,-26,50,-28,-20,-30,99,-100,-12,-40,-16,30,-16,54,-12,58,-7,48,-3,10,-6,-50,-8],
    [-40,-66,10,-71,50,-72,10,-76,99,0,-40,50,-42,84,-38,60,-30,40,-34,99,-60,-11,-10,-13,30,-9,0,-7],
    [-20,-39,40,-41,84,-38,40,-36,99,-40,-72,20,-75,50,-75,20,-73,99,-30,-13,20,-13,44,-10,20,-9]
  ];
  var FOLD = [24,5,4,0,17,3,3,1,28,6,6,2,15,3,2,1,22,4,5,0,30,7,6,2,16,3,3,1,25,5,5,0,15,3,2,1];
  var CUP = [['000000000', '032222110', '003222100', '.0322110.', '..00200..', '...020...', '..03210..', '.0000000.'], ['...00....', '..0320...', '.0322200.', '003222220', '020222210', '0..02210.', '....010..', '.....0...']];

  // ---------------------------------------------------------------- the three times a frame
  function all(g, st, L) {
    var i, m;
    for (i = marks.length - 1; i >= 0; i--) { m = marks[i]; if (m.st !== st || m.off && real() - m.off > 0.45) marks.splice(i, 1); }
    for (i = 0; i < marks.length; i++) { m = marks[i]; if (!cur || cur.id === 'bell' || m.id !== cur.id || m.b !== cur.b) keep[m.id](g, st, m.b, m.f, t(m), L, m); }
    if (cur && (cur.st !== st || t(cur) > 4)) cur = null;
    if (cur) draw[cur.id](g, st, cur.b, cur.f, t(cur), L, cur);
  }
  // while the glass or the shut eye stands before him he is not drawn at all: no blade past its rim, no true shape in the floor. Only while the picture is made
  var veiled = null;
  function veil(st) { var i, m; for (i = -1; i < marks.length; i++) { m = i < 0 ? cur : marks[i]; if (m && !m.off && !st.r.hidden && (m.y === 1 && !m.gap || m.b === st.r && (m.id === 'eye' && (!m.act || t(m) > 0.58) || m.id === 'reflection' && (!m.act && !m.fresh || t(m) > 0.12)))) { veiled = st.r; veiled.hidden = true; } } }
  function unveil() { if (veiled) { veiled.hidden = false; veiled = null; } }
  var keep = {}, stage = null, front0 = R.Art.fx7.front, over0 = R.Art.hit7.over;
  ['bell', 'reflection', 'ghost', 'eye', 'coal'].forEach(function (id) { keep[id] = draw[id]; });
  function back(g, ox, fy, h, st) { hg = h; hox = ox; hfy = fy; stage = st; if (cur || marks.length) { unveil(); all(g, st, 0); veil(st); } }
  R.Art.fx7.front = function (g, pool, ox, fy, st, n) { unveil(); front0(g, pool, ox, fy, st, n); if (!cur && !marks.length) return; hox = ox; hfy = fy; all(g, st, 2); if (cur && cur.id === 'curtain') R.Lens7.over.top = true; };
  // while the floor is a mirror nothing near stands before it
  var place0 = R.Art.place7;
  if (place0) R.Art.place7 = function (g, n, t_, ox, fy, o, front) { if (!front && stage) { unveil(); veil(stage); } return front && inFloor() ? true : place0(g, n, t_, ox, fy, o, front); };
  function inFloor() { var i; if (cur && cur.id === 'reflection' && cur.b === cur.st.p) return true; for (i = 0; i < marks.length; i++) if (marks[i].id === 'reflection' && marks[i].b === marks[i].st.p) return true; return false; }
  R.Art.hit7.over = function (met) { over0(met); if (stage && (cur || marks.length)) all(null, stage, 1); };

  // ---------------------------------------------------------------- the acts
  function find(st, id, b) { var i; for (i = 0; i < marks.length; i++) if (marks[i].st === st && marks[i].id === id && (!b || marks[i].b === b) && !marks[i].off) return marks[i]; return null; }
  function on(st, id, b, f, more) { var m = find(st, id, b); if (!m) marks.push(m = { id: id, st: st, b: b, f: f, more: more, t0: real(), d: f.x < b.x ? -1 : 1 }); return m; }
  function off(st, id, b) { var m; while ((m = find(st, id, b))) { m.off = real(); if (id === 'ghost' && m.a) { st.kit.play(m.a, 'hit'); st.kit.burst('ash', m.a.x, -26, 6, -M.PI / 2, 4, 1); } } }
  function clear() { marks.length = 0; cur = null; }
  function took(a) { return { c: a.clip, s: a.stance, x: a.x, l: a.flip }; }
  function give(st, a, o) { if (o.s) { st.kit.play(a, o.c); a.t = 9999; a.stance = o.s; } else if (a.clip !== 'idle') st.kit.play(a, 'idle'); }

  function act(id, fn) {
    R.ThingArt[id] = function* (st, b, f, more) {
      var E = R.Engine, cam = st.kit.cam, o = [cam.hold, cam.zf, cam.fast, E.timeScale, st.busy], held = E.timeScale < 0.5, m, sb = took(b), sf = took(f);
      if (held) st.breathe(false); st.kit.halt(b); st.kit.halt(f); b.drift = f.drift = 0; E.timeScale = 1; st.busy = true; cam.hold = (b.x + f.x) / 2; cam.zf = 1; cam.fast = 6;
      m = cur = { id: id, st: st, b: b, f: f, more: more, t0: real(), d: f.x < b.x ? -1 : 1, act: true };
      try { yield* fn(st, b, f, m, st.kit); } finally {
        if (cur === m) cur = null; b.hidden = f.hidden = false; b.drift = f.drift = 0; give(st, b, sb); give(st, f, sf); b.flip = sb.l; f.flip = sf.l;
        cam.hold = o[0]; cam.zf = o[1]; cam.fast = o[2]; E.timeScale = o[3]; st.busy = o[4]; if (held) st.breathe(true);
      }
    };
  }
  R.ThingArt = { AT: AT, keep: keep, on: on, off: off, clear: clear, back: back };

  act('door', function* (st, b, f, m, k) {
    var r = b === st.r, d = m.d, x = b.x; m.w = r ? 42 : 34; m.h = r ? 76 : 62; m.x = x - d * 18; m.o = 1; m.u = 0.1; yield 0.04; m.u = 0.45; yield 0.04; m.u = 1; yield 0.05;
    k.play(b, 'stagger', 0.3, 0, 2); k.go(b, m.x, 0.24, k.eIO); yield 0.24;
    m.o = 0.6; yield 0.04; m.o = 0.25; yield 0.04; m.o = 0; b.hidden = true; k.halt(b); yield 0.17;      // shut. Nothing moves
    k.play(b, 'stand'); b.hidden = false; m.o = 0.25; yield 0.04; m.o = 0.7; yield 0.04; m.o = 1; yield 0.08; k.play(b, 'walk'); k.go(b, x, 0.26, k.eLin); yield 0.18; k.play(b, 'stand');
    m.o = 0.5; yield 0.04; m.o = 0; yield 0.06; m.u = 0.45; yield 0.04; m.u = 0.1; yield 0.04; m.u = 0; k.halt(b); b.x = b.px = x;
  });
  act('bell', function* (st, b, f) { yield 1.08; on(st, 'bell', b, f); });
  act('reflection', function* (st, b, f, m) { if (b === st.r) { yield 0.6; m = on(st, 'reflection', b, f); } else {                             // the floor comes up into the picture, so that all of him is seen in it
      var r0 = st.rise || 0, r1 = M.min(r0, hg - hfy < 66 ? r0 + hg - hfy - 66 : r0), i; for (i = 1; i < 5; i++) { st.rise = rd(r0 + (r1 - r0) * i / 4); yield 0.02; }
      try { yield 0.93; m.shut = t(m); yield 0.11; } finally { st.rise = r0; }
    } });
  act('wind', function* (st, b, f, m, k) {
    var d = m.d; yield 0.12; k.hit.gust(d, 1.6); yield 0.12; k.play(f, 'skid', 0.3); f.flip = d > 0; k.go(f, f.x + d * 17, 0.34, k.eOut); f.skid = 0.3; k.puff(f.x - d * 4, d * 90, true); yield 0.46; k.play(f, 'land', 0.2); yield 0.24;
  });
  act('ghost', function* (st, b, f, m, k) {
    var a = m.a = dead(st, b); k.play(a, 'stand'); a.x = b.x - m.d * 24; a.y = 56;
    for (var i = 0; i < 10; i++) { a.y = rd(56 * (1 - (i + 1) / 10)); yield 0.045; }      // up out of the floor behind him, and through him, without a step
    a.y = 0; yield 0.1; for (i = 0; i < 6; i++) { a.x += m.d * 55 / 6; yield 0.045; } yield 0.14; on(st, 'ghost', b, f).a = a;
  });
  act('eye', function* (st, b, f) { if (b === st.r) { yield 0.85; on(st, 'eye', b, f); } else yield 1.14; });
  act('coal', function* (st, b, f, m, k) { k.play(b, 'guard', 0.2, 0, 2); yield 0.82; k.hit.lamp(b.x + m.d * 14, -34, 0.7, 'S'); yield 0.14; on(st, 'coal', b, f); });
  act('cup', function* (st, b, f, m, k) { k.play(b, 'taunt2', 0.3, 0, 0); yield 0.9; k.play(b, 'stand'); yield 0.24; });
  act('curtain', function* (st, b, f, m, k) {
    var P = st.p, V = st.r, w = m.more, c = (P.x + V.x) / 2, d = V.x < P.x ? -1 : 1, xp = w ? w.p : c - d * 36, xr = w ? w.r : c + d * 36, i, n = 6, e;
    for (i = 1; i < 7; i++) { m.y = i * i / 36; yield 0.04; }
    k.sfx('silence', 1); m.gap = 1; yield 0.05; m.gap = 0; k.halt(P); k.halt(V); P.y = V.y = 0; yield 0.22;
    P.flip = d < 0; V.flip = d > 0; for (i = 1; i < 4; i++) { m.gap = i * 4.7; yield 0.04; }
    for (i = 0; i < n; i++) { e = 20 * (1 - i / n); P.x = P.px = xp + d * e; V.x = V.px = xr - d * e; k.pose(P, 'walk', 5 - i % 6); k.pose(V, 'walk', 5 - i % 6); yield 0.12; }
    P.x = P.px = xp; V.x = V.px = xr; k.play(P, 'idle'); k.play(V, 'idle'); yield 0.12; m.gap = 0; m.y = 1; yield 0.1;
    for (i = 1; i < 8; i++) { m.y = 1 - i * i / 49; yield 0.04; } m.y = 0; yield 0.04;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
