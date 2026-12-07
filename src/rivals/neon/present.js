// SHOW ME MY RIVAL — NEON HIGH v2 Presentation Layer
// Custom procedural Neon Prism Nave arena, handcrafted pixel-art sprites,
// reactive Capacitor HUD & button overlays, custom particle FX, procedural SFX & Boss Phase 3 synth cue,
// and hyper-reactive dialogue voice.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'];
  var BEATS = { S: 'F', G: 'S', F: 'G' };
  var LOSES_TO = { S: 'G', G: 'F', F: 'S' };
  var MCOL = { S: 19, G: 28, F: 30 };
  var HOT_TEXT = { S: 'HOT: STRIKE', G: 'HOT: GUARD', F: 'HOT: FEINT' };
  var DIGIT = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  var OPT_C = { align: 'center' };
  var OPT_R = { align: 'right' };

  function hex(i) { return R.Pal.hex[i]; }

  // ============================================================================================
  // 1. Custom Particle FX (R.FX.registerKind)
  // ============================================================================================
  if (R.FX && typeof R.FX.registerKind === 'function') {
    var TAU = Math.PI * 2;
    R.FX.registerKind('prismArc', {
      g: 40, drag: 2.6, sp0: 55, sp1: 155, l0: 0.16, l1: 0.42,
      size: 2, sway: 0, dir: 0, spread: TAU, cols: [23, 31, 28, 30]
    });
    R.FX.registerKind('groundZap', {
      g: 320, drag: 1.4, sp0: 50, sp1: 140, l0: 0.20, l1: 0.48,
      size: 2, sway: 0, dir: -Math.PI / 2, spread: 2.2, cols: [28, 23, 31, 27]
    });
  }

  // ============================================================================================
  // 2. Handcrafted Pixel-Art Sprites (R.Art.registerSprite)
  // ============================================================================================
  if (R.Art && typeof R.Art.registerSprite === 'function' && R.Pix) {
    var Pix = R.Pix;

    // 12x14 mini Neon Visor mask icon
    R.Art.registerSprite('mask_neon', [
      '...444444...',
      '..43t33t34..',
      '.4333333334.',
      '.43r3333r34.',
      '42ssssssss24',
      '42svnnnnvs24',
      '42rsvvvvsr24',
      '423333333324',
      '.42u3333u24.',
      '.4233333324.',
      '..42svvs24..',
      '..42333324..',
      '...422224...',
      '....4444....'
    ]);

    // 32x32 Neon High seated across the bonfire
    R.Art.registerSprite('bonfire_neon', [
      '................................',
      '..............v.................',
      '.............v.v................',
      '...........444444...............',
      '..........43t33t34..............',
      '.........4333333334.............',
      '.........42ssssss24.............',
      '.........42svnnvs24.............',
      '.........4233333324.............',
      '..........42svvs24..............',
      '........u..422224..u............',
      '.......tuu44333344uut...........',
      '......ttuu33333333uutt..........',
      '......ttt333r33r333ttt..........',
      '.....tttu333s33s333uttt.........',
      '.....ttt3333r33r3333ttt.........',
      '.....ttt333333333333ttt.........',
      '....tttt33333vv33333tttt........',
      '....ttt33333333333333ttt........',
      '....ttt33333333333333ttt........',
      '...tttt22222222222222tttt.......',
      '...ttt2222222222222222ttt.......',
      '...ttt2222222222222222ttt.......',
      '....22222222222222222222........',
      '....2222222..22222222222........',
      '....222222...2222222222.........',
      '...222222....222222222..........',
      '...44444.....4444444............',
      '..445555....445555..............',
      '..444444....444444..............',
      '................................',
      '................................'
    ]);

    // 64x64 Cyber-Gothic Prism Visor Title Mask (procedural pixel art baked via R.Pix)
    (function buildTitleMaskNeon() {
      var W = 64, H = 64, img = Pix.make(W, H), x, y, dx, dy, rx, ry, d, c;
      for (y = 2; y < 62; y++) {
        dy = (y - 31) / 28.5;
        rx = y < 14 ? 22 + (y - 2) * 0.45 : y > 44 ? 26 - (y - 44) * 0.85 : 26.5;
        if (rx < 6) rx = 6;
        for (x = 4; x < 60; x++) {
          dx = (x - 31.5) / rx;
          d = dx * dx + dy * dy;
          if (d > 1.0) continue;
          // Faceted dark ceramic-steel mask shell with bevel lighting
          if (d > 0.88) c = 1;
          else if (d > 0.78) c = Math.abs(x - 31.5) > rx * 0.72 ? 29 : 4;
          else if (x < 24) c = (x + y) % 5 === 0 ? 4 : 3;
          else if (x > 40) c = 2;
          else c = 3;
          img.d[y * W + x] = c;
        }
      }
      // Crown circuit notches & prism crest
      for (y = 6; y < 18; y++) {
        Pix.set(img, 31, y, y < 10 ? 31 : 28);
        Pix.set(img, 32, y, y < 10 ? 23 : 27);
        if (y >= 9 && y <= 15) {
          Pix.set(img, 31 - (y - 8), y, 30);
          Pix.set(img, 32 + (y - 8), y, 30);
        }
      }
      // Central prism diamond on brow
      Pix.fill(img, 30, 14, 4, 4, 28);
      Pix.fill(img, 31, 15, 2, 2, 23);
      Pix.set(img, 31, 13, 31); Pix.set(img, 32, 13, 31);
      Pix.set(img, 31, 18, 31); Pix.set(img, 32, 18, 31);

      // Sweeping angular Neon Visor band (rows 22..34)
      for (y = 22; y <= 34; y++) {
        var inset = y < 25 ? (25 - y) * 2 : y > 31 ? (y - 31) * 2 : 0;
        var x0 = 9 + inset, x1 = 54 - inset;
        for (x = x0; x <= x1; x++) {
          if (y === 22 || y === 34 || x === x0 || x === x1) c = 1;
          else if (y === 23 || y === 33) c = 27;
          else if (y === 24 || y === 32) c = 26;
          else {
            // Glowing twin prism optic slit with scanline flare
            var distC = Math.abs(x - 31.5);
            if (y >= 27 && y <= 29 && distC >= 2 && distC <= 18) {
              c = y === 28 && distC >= 5 && distC <= 15 ? 23 : (distC <= 11 ? 31 : 28);
            } else if (y === 26 || y === 30) {
              c = distC >= 4 && distC <= 16 ? 28 : 26;
            } else {
              c = ((x + y) & 1) ? 26 : 1;
            }
          }
          img.d[y * W + x] = c;
        }
      }
      // Diagonal visor specular glint
      for (var k = 0; k < 6; k++) {
        Pix.set(img, 16 + k, 24 + k, 23);
        Pix.set(img, 42 + k, 24 + k, 28);
      }
      // Cheek circuit vents (left & right)
      for (var v = 0; v < 3; v++) {
        var vy = 38 + v * 3;
        Pix.fill(img, 14 + v * 2, vy, 7, 1, 30);
        Pix.fill(img, 14 + v * 2, vy + 1, 7, 1, 1);
        Pix.fill(img, 43 - v * 2, vy, 7, 1, 30);
        Pix.fill(img, 43 - v * 2, vy + 1, 7, 1, 1);
      }
      // Razor-sharp glowing neon grin (rows 47..51)
      for (x = 20; x <= 43; x++) {
        var curve = Math.abs(x - 31.5) > 7 ? -1 : 0;
        var curve2 = Math.abs(x - 31.5) > 10 ? -1 : 0;
        var gy = 49 + curve + curve2;
        Pix.set(img, x, gy - 1, 1);
        Pix.set(img, x, gy, Math.abs(x - 31.5) < 6 ? 23 : 31);
        Pix.set(img, x, gy + 1, 28);
      }
      // Subtle chin seam
      Pix.fill(img, 31, 53, 2, 6, 29);
      Pix.set(img, 31, 55, 30);
      R.Art.registerSprite('title_mask_neon', img);
    })();
  }

  // ============================================================================================
  // 3. Bespoke Reactive Procedural Arena: NEON PRISM NAVE (R.Art.registerArena)
  // ============================================================================================
  if (R.Art && typeof R.Art.registerArena === 'function' && R.Pix) {
    var TOP = 288, BOT = 72, W = 180;
    var BAY = [[12, 62], [117, 167]];
    var SPRING = -92, ARCH_R = 31.5;
    var B4 = [0, 2, 3, 1];
    var cache = [null, null];

    function dth(x, y, lv) { return B4[((y & 1) << 1) | (x & 1)] < lv; }
    function h32(x, y, s) {
      var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return (n ^ (n >>> 16)) >>> 0;
    }
    function archAt(b, x, fy) {
      var x0 = BAY[b][0], x1 = BAY[b][1], cx = (x0 + x1) / 2, hw = (x1 - x0 + 1) / 2, ox, r;
      if (x < x0 - 5 || x > x1 + 5) return 0;
      if (fy > SPRING) return (x >= x0 && x <= x1) ? 2 : 0;
      ox = x + 0.5 < cx ? cx + (ARCH_R - hw) : cx - (ARCH_R - hw);
      r = Math.sqrt((x + 0.5 - ox) * (x + 0.5 - ox) + (fy - SPRING) * (fy - SPRING));
      if (r < ARCH_R) return 2;
      return r < ARCH_R + 4 ? 1 : 0;
    }

    function buildNeonBase(p2) {
      var Pix = R.Pix, H = TOP + BOT, img = Pix.make(W, H), x, y, fy, c, b, a, k, i;
      // 1. Cyber-gothic masonry sky & back wall
      for (y = 0; y < H; y++) {
        fy = y - TOP;
        for (x = 0; x < W; x++) {
          if (fy >= -148) c = p2 ? 2 : 3;
          else if (fy >= -151) c = fy === -149 ? 29 : 2;
          else if (fy >= -204) c = 2;
          else if (fy >= -208) c = dth(x, y, 2) ? 2 : 1;
          else c = 1;
          img.d[y * W + x] = c;
        }
      }
      // Circuit-seam wall masonry (subtle horizontal/vertical conduits)
      for (y = TOP - 148; y < TOP; y++) {
        fy = y - TOP; k = Math.floor((fy + 160) / 10);
        for (x = 0; x < W; x++) {
          if ((fy + 160) % 10 === 0) img.d[y * W + x] = p2 ? 1 : 2;
          else if ((x + (k & 1) * 9) % 18 === 0 && (h32(x >> 4, k, 7) & 3) === 0) img.d[y * W + x] = 2;
        }
      }
      // Vault ribs converging to top prism apex
      function rib(xa, fya, xb, fyb, col) {
        var steps = Math.abs(fyb - fya), s, rx, ry;
        for (s = 0; s <= steps; s++) {
          rx = Math.round(xa + (xb - xa) * (s / steps) * (s / steps));
          ry = TOP + fya + Math.round((fyb - fya) * s / steps);
          Pix.set(img, rx, ry, col);
          Pix.set(img, rx + 1, ry, 29);
        }
      }
      rib(66, -148, 89, -246, 26); rib(113, -148, 90, -246, 26);
      rib(12, -148, 42, -238, 29); rib(167, -148, 137, -238, 29);

      // 2. Twin deep-void pointed arches behind the fighters (neon violet/cyan trim)
      for (b = 0; b < 2; b++) {
        for (y = TOP - 138; y < TOP; y++) {
          fy = y - TOP;
          for (x = BAY[b][0] - 5; x <= BAY[b][1] + 5; x++) {
            a = archAt(b, x, fy);
            if (a === 2) {
              img.d[y * W + x] = (fy % 12 === 0 && (x & 3) === 0) ? 2 : 1;
            } else if (a === 1) {
              var innerEdge = archAt(b, x, fy + 1) === 2 || archAt(b, x + (x < 90 ? 1 : -1), fy) === 2;
              img.d[y * W + x] = innerEdge ? (p2 ? 27 : 30) : (p2 ? 26 : 29);
            }
          }
        }
      }

      // 3. Central Prism Monolith housing (x = 68..112, fy = -136..-12)
      Pix.fill(img, 68, TOP - 136, 44, 124, 2);
      Pix.fill(img, 69, TOP - 135, 42, 122, 1);
      // Pointed gothic-cyber frame around the monolith
      for (y = TOP - 136; y < TOP - 12; y++) {
        Pix.set(img, 68, y, 29); Pix.set(img, 111, y, 29);
        Pix.set(img, 69, y, 26); Pix.set(img, 110, y, 26);
      }
      Pix.fill(img, 68, TOP - 136, 44, 2, 30);
      Pix.fill(img, 68, TOP - 13, 44, 2, 27);
      // Inner faceted diamond tracery
      for (k = 0; k <= 18; k++) {
        Pix.set(img, 90 - k, TOP - 130 + k, 26); Pix.set(img, 90 + k, TOP - 130 + k, 26);
        Pix.set(img, 90 - k, TOP - 94 - k, 26); Pix.set(img, 90 + k, TOP - 94 - k, 26);
      }

      // 4. Flanking Cyber-Basalt Pylons at screen edges (x = 0..11 and 168..179)
      for (i = 0; i < 2; i++) {
        for (y = 0; y < TOP; y++) {
          fy = y - TOP;
          for (k = 0; k < 11; k++) {
            x = i ? W - 1 - k : k;
            c = k === 10 ? (p2 ? 27 : 29) : k >= 8 ? 4 : k === 4 || k === 5 ? 1 : 3;
            if (fy < -110 && c === 4) c = 3;
            if (fy >= -108 && (fy + 108) % 24 === 0 && k < 10) c = 2;
            img.d[y * W + x] = c;
          }
        }
        // Pylon plinths
        for (k = 0; k < 14; k++) {
          x = i ? W - 1 - k : k;
          for (fy = -8; fy < 0; fy++) img.d[(TOP + fy) * W + x] = fy === -8 ? 27 : (k > 11 ? 4 : 3);
        }
      }

      // 5. Perspective Basalt Flagstone Floor + Recessed Conduit Channel
      for (y = TOP; y < H; y++) {
        fy = y - TOP;
        for (x = 0; x < W; x++) {
          if (fy === 0) c = (x % 8 === 0) ? 28 : 27;
          else if (fy === 1 || fy === 2 || fy === 3) c = (x >= 20 && x <= 160 && fy === 2) ? 1 : 26;
          else if (fy === 4) c = 2;
          else if (fy < 12) c = ((x + fy * 3) % 24 === 0) ? 26 : 2;
          else if (fy < 22) c = (fy === 12 || (x + fy * 2) % 28 === 0) ? 2 : 1;
          else c = 1;
          img.d[y * W + x] = c;
        }
      }

      // 6. Brazier Pylon Stands (4 cyber pedestals at x = 18, 66, 113, 161)
      var br = [18, 66, 113, 161];
      for (i = 0; i < br.length; i++) {
        var bx = br[i];
        Pix.fill(img, bx - 2, TOP - 8, 5, 8, 4);
        Pix.fill(img, bx - 1, TOP - 7, 3, 6, 26);
        Pix.fill(img, bx - 3, TOP - 9, 7, 1, 28);
        Pix.fill(img, bx - 3, TOP - 1, 7, 1, 29);
      }

      return typeof document === 'undefined' ? null : Pix.toCanvas(img);
    }

    function drawBolt(g, x0, y0, x1, y1, col, seed) {
      var segs = 5, i, px = x0, py = y0, nx, ny, jit;
      g.fillStyle = hex(col);
      for (i = 1; i <= segs; i++) {
        var f = i / segs;
        jit = i === segs ? 0 : (((h32(seed, i, 19) % 9) - 4));
        nx = Math.round(x0 + (x1 - x0) * f + jit);
        ny = Math.round(y0 + (y1 - y0) * f + (i === segs ? 0 : (((h32(seed, i, 31) % 5) - 2))));
        // Manhattan L-segment for crisp 1px pixel-art lightning
        var mx = Math.min(px, nx), mw = Math.abs(nx - px) + 1;
        g.fillRect(mx, py, mw, 1);
        var my = Math.min(py, ny), mh = Math.abs(ny - py) + 1;
        g.fillRect(nx, my, 1, mh);
        px = nx; py = ny;
      }
    }

    R.Art.registerArena('neon_nave', function (g, t, opts, E) {
      var p2 = !!(opts && opts.phase2);
      var floorY = Math.round(opts && opts.floorY > 0 ? opts.floorY : (E.lay ? E.lay.floorY : 172));
      var y0 = floorY - TOP, H = E.H;
      var charge = (opts && opts.charge) | 0;
      var tension = (opts && opts.tension) | 0;
      var bossPhase = (opts && opts.bossPhase) | 0;
      var owner = (opts && opts.owner) || null;
      var gut = opts && opts.gutter > 0 ? (opts.gutter > 1 ? 1 : opts.gutter) : 0;
      var ci = p2 ? 1 : 0;
      if (!cache[ci]) cache[ci] = buildNeonBase(p2);

      // Static baked architecture
      if (cache[ci]) g.drawImage(cache[ci], 0, y0);
      g.fillStyle = hex(1);
      if (y0 > 0) g.fillRect(0, 0, W, y0);
      if (y0 + TOP + BOT < H) g.fillRect(0, y0 + TOP + BOT, W, H - (y0 + TOP + BOT));

      var dim = gut > 0.65;
      var energy = charge + tension + (bossPhase >= 2 ? 1 : 0);

      // 1. Reactive Spotlight Beams slanting from the Central Prism
      if (!dim) {
        var beamCol = bossPhase >= 3 ? 19 : (p2 ? 31 : 27);
        var pulse = (Math.floor(t * (3 + energy)) & 1);
        g.fillStyle = hex(p2 ? 26 : 29);
        for (var by = -112; by < 0; by += 4) {
          var spread = Math.round((112 + by) * 0.28);
          g.fillRect(88 - spread, floorY + by, 2, 2);
          g.fillRect(90 + spread, floorY + by, 2, 2);
        }
        if (bossPhase >= 2 || charge >= 2) {
          g.fillStyle = hex(pulse ? beamCol : 28);
          for (var ly = -126; ly < -14; ly += 6) {
            var sp = Math.round((126 + ly) * 0.34);
            g.fillRect(89 - sp, floorY + ly, 1, 3);
            g.fillRect(90 + sp, floorY + ly, 1, 3);
          }
        }
      }

      // 2. Floating Diamond Prism Core in the upper window (clamped cleanly below Capacitor HUD on 180x320)
      var coreBaseY = Math.max(76, floorY - 108);
      var coreY = coreBaseY + Math.round(Math.sin(t * 2.4) * 2);

      // 3. Central Prism Equalizer Bars (7 vertical columns reacting to tempo, charge & tension, capped below core)
      var eqBaseY = floorY - 16;
      var eqCap = Math.max(24, Math.min(112, eqBaseY - (coreBaseY + 12)));
      var tempo = 3.2 + energy * 0.9;
      for (var bi = 0; bi < 7; bi++) {
        var bx = 73 + bi * 5;
        var wave = 0.5 + 0.5 * Math.sin(t * tempo + bi * 1.15);
        var maxH = 22 + charge * 11 + tension * 8 + (bossPhase >= 3 ? 18 : 0);
        var bh = Math.max(4, Math.round((0.25 + 0.75 * wave) * Math.min(maxH, eqCap) * (1 - gut * 0.7)));
        if (bh > eqCap) bh = eqCap;
        var topY = eqBaseY - bh;
        g.fillStyle = hex(bossPhase >= 3 ? 18 : (p2 ? 27 : 29));
        g.fillRect(bx, topY + 2, 3, Math.max(1, bh - 2));
        g.fillStyle = hex(charge >= 3 ? 31 : (p2 ? 31 : 30));
        g.fillRect(bx + 1, topY + 1, 1, Math.max(1, bh - 1));
        g.fillStyle = hex(charge >= 2 || bossPhase >= 2 ? 23 : 28);
        g.fillRect(bx, topY, 3, 2);
      }

      // Draw Floating Diamond Prism Core over the equalizer housing
      var coreCol = bossPhase >= 3 ? ((Math.floor(t * 8) & 1) ? 19 : 31) : (charge >= 3 ? 23 : (p2 ? 31 : 28));
      g.fillStyle = hex(29);
      g.fillRect(86, coreY - 6, 8, 13);
      g.fillRect(84, coreY - 4, 12, 9);
      g.fillStyle = hex(coreCol);
      g.fillRect(89, coreY - 5, 2, 11);
      g.fillRect(87, coreY - 3, 6, 7);
      g.fillRect(85, coreY - 1, 10, 3);
      g.fillStyle = hex(23);
      g.fillRect(89, coreY - 2, 2, 5);
      g.fillRect(88, coreY - 1, 4, 3);

      // 4. Flanking Pylon Plasma Gauges (fill upward with Charge + Tension)
      var fillH = Math.min(96, 12 + charge * 20 + tension * 12);
      var pCol = charge >= 3 ? 31 : (p2 ? 31 : 28);
      if (!dim) {
        g.fillStyle = hex(26);
        g.fillRect(4, floorY - 104, 2, 96);
        g.fillRect(174, floorY - 104, 2, 96);
        g.fillStyle = hex(pCol);
        g.fillRect(4, floorY - 8 - fillH, 2, fillH);
        g.fillRect(174, floorY - 8 - fillH, 2, fillH);
        g.fillStyle = hex(23);
        g.fillRect(4, floorY - 8 - fillH, 2, 2);
        g.fillRect(174, floorY - 8 - fillH, 2, 2);
      }

      // 5. Live Floor Voltage Conduit (pulses flow from owner across the arena floor)
      var wireCol = charge >= 3 ? 31 : (owner === 'p' ? 28 : owner === 'r' ? 30 : 27);
      g.fillStyle = hex(charge > 0 ? wireCol : 26);
      g.fillRect(20, floorY + 2, 140, 1);
      var speed = 36 + charge * 26;
      var dir = owner === 'r' ? -1 : 1;
      for (var pi = 0; pi < (2 + charge); pi++) {
        var raw = ((t * speed * dir + pi * 34) % 136 + 136) % 136;
        var px = 22 + (raw | 0);
        g.fillStyle = hex(charge >= 2 ? 23 : 31);
        g.fillRect(px, floorY + 1, 4, 3);
      }

      // 6. Electric Brazier Plasma Flames (4 flanking pedestals)
      if (!dim) {
        var br = [18, 66, 113, 161];
        for (var fi = 0; fi < 4; fi++) {
          var fx = br[fi], fTick = Math.floor(t * 9 + fi * 2.3) % 3;
          var fh = 5 + fTick + (charge >= 2 ? 2 : 0);
          g.fillStyle = hex(p2 || charge >= 3 ? 31 : 28);
          g.fillRect(fx - 2, floorY - 9 - fh, 5, fh);
          g.fillStyle = hex(23);
          g.fillRect(fx - 1, floorY - 9 - Math.max(2, fh - 2), 3, Math.max(2, fh - 2));
        }
      }

      // 7. Crackling High-Voltage Arcs (when Charge 3, Tension 3, or Boss Phase 2+)
      if (!dim && (charge >= 3 || tension >= 3 || bossPhase >= 2)) {
        var slot = Math.floor(t * 10);
        if ((h32(slot, 1, 7) % 3) === 0) {
          drawBolt(g, 85, coreY, 10, Math.max(66, coreY - 10 + (slot % 24)), (slot & 1) ? 23 : 31, slot);
        }
        if ((h32(slot, 2, 13) % 3) === 0) {
          drawBolt(g, 95, coreY, 170, Math.max(66, coreY - 8 + ((slot + 11) % 18)), (slot & 1) ? 28 : 31, slot + 7);
        }
      }

      // 8. Rising Neon Data Motes
      for (var mi = 0; mi < 12; mi++) {
        var my = floorY - 6 - ((mi * 23 + t * (10 + (mi % 5) * 3)) % 124);
        var mx = 16 + ((mi * 37 + Math.sin(t * 0.9 + mi) * 6) % 148);
        g.fillStyle = hex((mi & 1) ? 31 : 28);
        g.fillRect(mx | 0, my | 0, 1, 1);
      }
    });
  }

  // ============================================================================================
  // 4. Custom Procedural Web Audio (SFX + Phase 3 Apex Boss Theme)
  // ============================================================================================
  if (R.Audio && typeof R.Audio.registerSfx === 'function') {
    // Ground Discharge: punchy sub-drop + downward cyan zap + harmonic snap
    R.Audio.registerSfx('neon_ground', function (v, t, p, o, H) {
      H.osc(v, 'sine', 150 * p, t, 0.22, 1.0, { f1: 42 * p, gt: 0.16, a: 0.002 });
      H.noise(v, t, 0.12, 1.1, { ft: 'bandpass', f: 4200 * p, f1: 680 * p, gt: 0.10, q: 3.0, a: 0.002 });
      H.osc(v, 'triangle', 1046.5 * p, t, 0.11, 0.7, { f1: 440 * p, gt: 0.09, a: 0.002 });
      H.osc(v, 'square', 587.33 * p, t + 0.03, 0.09, 0.18, { f1: 293.66 * p, gt: 0.08, a: 0.002 });
    }, 2, 0.44, 1);

    // Overload Surge: rising detuned power chord + electric arc crackle + sub-boom
    R.Audio.registerSfx('neon_overload', function (v, t, p, o, H) {
      H.osc(v, 'sine', 98 * p, t, 0.34, 1.0, { f1: 49 * p, gt: 0.24, a: 0.002 });
      H.osc(v, 'sawtooth', 293.66 * p, t, 0.26, 0.38, { f1: 587.33 * p, gt: 0.14, a: 0.004, c: -7 });
      H.osc(v, 'sawtooth', 440 * p, t, 0.26, 0.32, { f1: 880 * p, gt: 0.14, a: 0.004, c: 7 });
      H.noise(v, t, 0.18, 1.0, { ft: 'bandpass', f: 1600 * p, f1: 6200 * p, gt: 0.15, q: 2.2, a: 0.003 });
      H.osc(v, 'triangle', 1174.66 * p, t + 0.05, 0.22, 0.55, { a: 0.003 });
    }, 2, 0.46, 1);

    // Arc Clash / Charge Up: sparkling twin-harmonic chime + electric fizz
    R.Audio.registerSfx('neon_arc', function (v, t, p, o, H) {
      H.noise(v, t, 0.07, 0.85, { ft: 'highpass', f: 3400 * p, a: 0.002 });
      H.osc(v, 'triangle', 880 * p, t, 0.11, 0.65, { f1: 1174.66 * p, gt: 0.08, a: 0.002 });
      H.osc(v, 'sine', 1318.5 * p, t + 0.03, 0.15, 0.45, { f1: 1760 * p, gt: 0.11, a: 0.003 });
    }, 2, 0.32, 0);
  }

  if (R.Audio && typeof R.Audio.registerMusic === 'function') {
    // Duel 7 Phase 3 — HIGH VOLTAGE (144 BPM D-Phrygian cyber-cathedral climax; strictly in {0,1,3,5,7,8,10})
    var REST = -98;
    var P3_BASS = [0, 0, 12, 0, 1, 1, 13, 1, 3, 3, 15, 3, 7, 5, 3, 1];
    var P3_ARP = [0, 7, 12, 15, 12, 7, 3, 10, 0, 7, 12, 13, 15, 12, 10, 7];
    var P3_ARP_B2 = [3, 7, 10, 15, 12, 10, 7, 3, 5, 8, 12, 15, 13, 12, 10, 7];
    var P3_LEAD = [
      [12, REST, 13, REST, 10, REST, 12, REST, 17, REST, 13, REST, 10, REST, 12, REST],
      [15, REST, 19, REST, 15, REST, 12, REST, 13, REST, 15, REST, 19, REST, 15, REST]
    ];
    R.Audio.registerMusic('neon_boss3', function (c, t, H) {
      var sd = 15 / 144, k,
        bassBus = H.cbus(c, 0.25, 0.08),
        leadBus = H.cbus(c, 0.20, 0.42),
        arpBus = H.cbus(c, 0.15, 0.50),
        drumBus = H.cbus(c, 0.36, 0.10),
        snBus = H.cbus(c, 0.52, 0.36),
        bellBus = H.cbus(c, 0.22, 0.65),
        bassLP = H.cf(c, 'lowpass', 760, 6.5, H.grit(c, 2.8, bassBus)),
        leadLP = H.cf(c, 'lowpass', 3600, 2.5, H.grit(c, 2.2, leadBus)),
        arpLP = H.cf(c, 'bandpass', 2200, 1.6, arpBus),
        bass = H.mono(c, bassLP, ['sawtooth', 1, 1, 'pulse', 0.5, 0.45]),
        lead = H.mono(c, leadLP, ['pulse', 1, 0.95, 'sawtooth', 2, 0.32]),
        arp = H.mono(c, arpLP, ['triangle', 1, 0.85, 'sine', 2, 0.35]),
        kick = H.mono(c, drumBus, ['sine', 1, 1, 'triangle', 2, 0.28]),
        body = H.mono(c, snBus, ['triangle', 1, 0.45]),
        sg = H.cg(c, 0.0001, snBus),
        vib = H.clfo(c, 6.5, 9);
      H.cnoise(c, H.white(), H.cf(c, 'highpass', 2600, 0.8, sg));
      for (k = 0; k < lead.o.length; k++) vib.connect(lead.o[k].detune);
      H.clfo(c, 0.18, 600, arpLP.frequency);

      function kk(tt, pk, short) { H.mnote(kick, 124, tt, short ? sd * 0.85 : 0.17, pk, 0.002, 0, 44, 0.08); }
      function sn(tt, pk, short) {
        H.env(sg.gain, tt, 0.002, short ? sd * 0.82 : 0.15, pk);
        H.mnote(body, 230, tt, 0.075, pk * 0.55, 0.002, 0, 150, 0.055);
      }

      H.cseq(c, sd, t + 0.05, function (i, tt) {
        var s = i & 15, bar = i >> 4, bi = bar & 3, ph = (bar >> 2) & 1, fill = bi === 3;
        var bn = P3_BASS[(bi * 4 + (s >> 2)) & 15] + ((s & 1) ? 12 : 0);
        H.mnote(bass, H.D2 * H.st(bn), tt, sd * 0.82, (s & 1) ? 0.58 : 0.92, 0.003, 0.35);

        var an = bi === 2 ? P3_ARP_B2[s] : (P3_ARP[s] + (bi === 3 ? 12 : 0));
        H.mnote(arp, H.D4 * H.st(an), tt, sd * 0.72, (s & 3) === 0 ? 0.72 : 0.48, 0.003, 0.22);

        if (!(s & 1)) {
          var ln = P3_LEAD[ph][s];
          if (ln > H.X) H.mnote(lead, H.D4 * H.st(ln + (bi === 3 ? 12 : 0)), tt, sd * 1.75, 0.85, 0.007, 0.5);
        }
        if (s === 0 && (bar & 3) === 0) {
          H.fmBell(H.voice(bellBus, 0, 1), H.D4 * H.st(ph ? 7 : 0), tt, 2.2, 0.55, 1.6);
        }
        if (!(s & 3) && !H.duck()) kk(tt, 0.95);
        if ((s === 10 || s === 14) && !H.duck()) kk(tt, 0.62, 1);
        if (s === 4 || s === 12) sn(tt, 0.80, fill && s === 12);
        if (fill && s > 12) sn(tt, 0.38 + (s - 12) * 0.16, 1);
      });
    });
  }

  // ============================================================================================
  // 5. Electric Personality & Reactive Dialogue (R.Text.registerRival)
  // ============================================================================================
  if (R.Text && typeof R.Text.registerRival === 'function') {
    R.Text.registerRival('neon', {
      taunts: {
        neon_amp_1: [
          '100V Live Wire. Build Charge on the glow, or Ground my surge.',
          'Warm-up voltage! Chase the Hot Move, or turn my wire back on me.'
        ],
        neon_amp_2: [
          '220V Overdrive! Hot Move +2, and late duels keep Tension hot.',
          'You cranked 220V? Love the nerve. Try not to melt your shield.'
        ],
        neon_amp_3: [
          '440V High Voltage. I arrive armed, Hot wins Focus, and I call shots.',
          'Maximum stage wattage! Every wire bites back at 440V.'
        ],
        neon_amp_4: [
          '880V Arc Reactor! Charge starts live and never cools late. Good luck.',
          'You actually unlocked 880V? Alright, challenger. Meltdown mode!'
        ],
        neon_ground_p: [
          'Grounded my surge?! Clean bait, challenger. My teeth are buzzing.',
          'You drained the whole capacitor right into my face! Respect.',
          'Caught my Hot Move and discharged it! Okay, I felt that one.',
          'Lightning rod play! You read the greed and cashed the circuit.'
        ],
        neon_ground_r: [
          'Too greedy for the glow! Grounded and discharged in full.',
          'Saw you reaching for the Hot Move. Thanks for the free voltage!',
          'You charged it up, I grounded it home. Basic electronics!',
          'Never touch a live wire while I am holding the breaker.'
        ],
        neon_overload_p: [
          'Full Overload right through my visor! Whoa, turn down the amps!',
          'Max Charge Hot Move?! Okay, you just lit up the whole nave!',
          'System spike! You actually cashed a 3-Charge Overload on me!'
        ],
        neon_overload_r: [
          'Overload! Three bars of lightning straight off the live wire!',
          'Maximum Charge, maximum voltage! Feel the prism burn!',
          'Three bars full and you let me swing Hot? Lights out!'
        ],
        neon_arc_clash: [
          'Deadlocked on the live wire! Charge jumps and the air crackles!',
          'Hot Move clash! Sparks flying, Capacitor climbing!',
          'Same frequency! Now the next Ground hit is going to sting.'
        ],
        neon_duel_intro: [
          'Duel {duel}. Watch the Hot rail, watch the Charge, watch my visor.',
          'Step back into the prism. The capacitor is hungry tonight.',
          'New round, live current. Ride the Hot Move or bait my greed.',
          'You open with {move} {pct}% of the time. Broadcasting in neon!',
          'The nave is humming at full frequency. Show me a cleaner read.',
          'Same three moves, live capacitor. One misread shorts you out.'
        ],
        neon_returning: [
          '{days} days offline and you came straight back to the Neon Nave?',
          'Signal reconnected after {days} days. Hope you kept your reflexes.'
        ],
        neon_win_streak: [
          '{streak} wins running? Alright, you have my full attention now.',
          'A {streak}-win hot streak. Time to blow your fuse.'
        ],
        neon_lose_streak: [
          '{streak} shorts in a row. Want me to dial the voltage back?',
          'Back for another shock? Love the stubbornness, challenger.'
        ],
        neon_bonfire_rival_pick_G: [
          'Hiding behind Guard? {rivalBoon} cuts straight through your shell.',
          'So much Guard. Let me wire up {rivalBoon} for that.'
        ],
        neon_bonfire_rival_pick_S: [
          'Strike-happy, huh? {rivalBoon} turns that charge right back.',
          'Love the aggression. {rivalBoon} is going to punish it.'
        ],
        neon_bonfire_rival_pick_F: [
          'Fancy footwork with Feint! {rivalBoon} locks your rhythm down.',
          'Too many Feints on my scope. Grabbing {rivalBoon}.'
        ],
        neon_bonfire_rival_pick_repeat: [
          'You repeat moves like a broken loop. {rivalBoon} fixes that.',
          'Same signal twice? {rivalBoon} is my favorite counter-wire.'
        ],
        neon_bonfire_rival_pick_predictable: [
          'Score {score}? You are broadcasting loud and clear. Hello, {rivalBoon}.',
          'Your pattern is neon-bright. {rivalBoon} cashes it in.'
        ],
        neon_bonfire_rival_pick_trust: [
          'You bite on every hologram I project. {rivalBoon} bills you for it.',
          'I know how you react to my visor. Taking {rivalBoon}.'
        ],
        neon_bonfire_rival_pick_tags: [
          'Nice combo you are wiring up. {rivalBoon} pulls the plug on it.',
          'I see your archetype glowing from here. Counter-draft: {rivalBoon}.'
        ],
        boss_neon_prism_intro: [
          'The Showman takes center stage! Charge starts live. Come dance.',
          'Duel seven: The Prism Altar. Ride the wire or ground my greed!',
          'Welcome to the main event! Three phases, rising voltage.'
        ],
        boss_neon_prism_p2: [
          'Visor cracked! Overclock live: clashes max the Capacitor to 3!',
          'Phase two! Hot +2, Embers lit, and every clash primes Overload!'
        ],
        boss_neon_prism_p3: [
          'High Voltage! Tension 2+, Charge never drops to zero. Calls live!',
          'Final phase! Every spark is lethal and I am calling your hand!'
        ]
      }
    });
  }

  // ============================================================================================
  // 6. Scene Presentation Bindings (R.Rivals.present('neon', ...))
  // ============================================================================================
  function drawCornerSparks(g, x, y, w, h, col) {
    g.fillStyle = hex(col);
    g.fillRect(x, y, 4, 1); g.fillRect(x, y, 1, 4);
    g.fillRect(x + w - 4, y, 4, 1); g.fillRect(x + w - 1, y, 1, 4);
    g.fillRect(x, y + h - 1, 4, 1); g.fillRect(x, y + h - 4, 1, 4);
    g.fillRect(x + w - 4, y + h - 1, 4, 1); g.fillRect(x + w - 1, y + h - 4, 1, 4);
  }

  R.Rivals.present('neon', {
    maskSprite: 'title_mask_neon',
    bonfireSprite: 'bonfire_neon',
    iconSprite: 'mask_neon',
    who: 'neon',
    mask: 'neon',
    arena: 'neon_nave',
    victoryArena: 'neon_nave',
    victoryTitle: 'CIRCUIT BROKEN',
    dossierTitle: 'NEON DOSSIER',
    titleNeon: true,
    customHotHud: true,
    ambientFx: 'volt',
    bonfireFx: 'voltAmb',
    deathFx: 'voltAmb',
    burstFx: 'volt',
    selectSfx: 'volt',
    tauntPrefix: 'neon_',
    noneLine: 'No relic. Ride the Hot Move and Capacitor on nerve alone.',

    titleLine: function (meta, K) {
      var ne = (meta && meta.neon) || {}, TN = (R.Text && R.Text.neon) || {};
      var runs = ne.runs | 0;
      if (ne.bestAmp >= 4) return '880V CLEARED · ' + (ne.wins | 0) + ' WINS';
      return runs >= 1 ? K.fill(TN.remembers || 'Neon remembers {runs} of you.', { runs: runs })
        : (TN.sub || 'OVERCLOCK · CAPACITOR DUELS');
    },

    tierInfo: function (tier, locked, active) {
      var TN = (R.Text && R.Text.neon) || {}, ta = tier && TN.amps ? TN.amps[tier.id] : null;
      var lockMsg = tier && tier.k >= 4 ? (TN.ampLocked4 || 'Beat 440V High Voltage to unlock 880V.')
        : (TN.ampLocked || 'Beat Neon High once to unlock 440V.');
      return {
        name: (ta && ta.name) || (tier ? tier.label : ''),
        note: locked ? 'LOCKED' : active ? 'ACTIVE' : 'READY',
        noteCol: locked ? 7 : active ? (tier && tier.k >= 4 ? 19 : 31) : 28,
        rule: locked ? lockMsg : ((ta && ta.rule) || ''),
        line: locked ? ((ta && ta.rule) || '') : ((ta && ta.line) || '')
      };
    },

    updateBgOpts: function (o, duel) {
      if (!duel) return;
      o.charge = duel.charge | 0;
      o.owner = duel.owner || null;
      o.hot = duel.hot || null;
      o.tension = duel.tension | 0;
      o.bossPhase = duel.n >= 7 ? (duel.phase | 0) : 0;
    },

    onPresent: function (res, S, L, cx, cy, lx, floatText, sfx) {
      var E = R.Engine;
      if (res.clash && res.arcSurge) {
        S.fx.burst('prismArc', cx, cy - 4, 12);
        sfx('neon_arc', { pitch: 1 + (res.chargeAfter | 0) * 0.12 });
        floatText(res.chargeAfter >= 3 ? 'ARC MAX!' : 'ARC +1!', cx, cy - 32, 28);
        return;
      }
      if (res.groundWin && res.groundDmg > 0) {
        if (E) { E.flash(28, 0.12); E.shake(3, 0.18); }
        S.fx.burst('groundZap', lx, cy - 4, 16);
        sfx('neon_ground', { pitch: res.groundWin === 'p' ? 1.08 : 0.9 });
        floatText(res.groundDmg >= 3 ? 'GROUND SLAM!' : ('GROUND +' + (DIGIT[res.groundDmg] || '1')), cx, cy - 36, 28, res.groundDmg >= 3);
      } else if (res.overload) {
        if (E) { E.flash(31, 0.14); E.shake(3, 0.20); }
        S.fx.burst('prismArc', lx, cy - 6, 18);
        sfx('neon_overload', { pitch: res.overload === 'p' ? 1.1 : 0.92 });
        floatText('OVERLOAD!', cx, cy - 38, 23, true);
      } else if (res.winner && res.hotBefore && (res.winner === 'p' ? res.rm : res.pm) === res.hotBefore && (res.chargeAfter | 0) > (res.chargeBefore | 0)) {
        S.fx.burst('prismArc', lx, cy - 4, 8);
        sfx('neon_arc', { pitch: 1.0 });
        floatText('PRIMED +1', cx, cy - 34, 28);
      }
    },

    drawArenaHud: function (g, duel, S, L) {
      if (!duel || !duel.hot) return;
      var y = L.arenaY + Math.max(4, Math.ceil(S.bars || 0) + 1), hb = duel.hotBonus | 0, ch = duel.charge | 0, fl = duel.chargeFloor | 0;
      var hotM = duel.hot, blink = (Math.floor(S.clock * 4) & 1);
      var frameCol = ch >= 3 ? (blink ? 23 : 31) : (blink ? 31 : 28);

      // Top Hot Move bar (x=22..158, y=arenaY+4, h=12 -> 1px top/bottom text margin)
      g.fillStyle = hex(1); g.fillRect(22, y, 136, 12);
      g.fillStyle = hex(frameCol); g.fillRect(23, y + 1, 134, 10);
      g.fillStyle = hex(29); g.fillRect(24, y + 2, 132, 8);
      g.fillStyle = hex(MCOL[hotM] || 31);
      g.fillRect(26, y + 4, 4, 4);
      g.fillRect(150, y + 4, 4, 4);
      var lbl = HOT_TEXT[hotM] + ' +' + (DIGIT[hb] || '1') + (ch >= 3 ? ' MAX' : '');
      R.Font.draw(g, lbl, 90, y + 3, ch >= 3 && blink ? 23 : 31, OPT_C);

      // Capacitor Rail right below (x=22..158, y=arenaY+17, h=11 -> clean 1px margin)
      var cy = y + 13;
      g.fillStyle = hex(1); g.fillRect(22, cy, 136, 11);
      g.fillStyle = hex(26); g.fillRect(23, cy + 1, 134, 9);
      g.fillStyle = hex(2); g.fillRect(24, cy + 2, 132, 7);

      // Polarity chevron on left (x=27..44)
      var own = duel.owner;
      var ownCol = own === 'p' ? 28 : own === 'r' ? 19 : 7;
      var ownTxt = own === 'p' ? '<<' : own === 'r' ? '>>' : '--';
      R.Font.draw(g, ownTxt, 27, cy + 2, ownCol);

      // 3 Capacitor Charge Cells in center (x=54..96)
      for (var i = 0; i < 3; i++) {
        var cx = 55 + i * 14, lit = i < ch, floored = i < fl;
        g.fillStyle = hex(lit ? (ch >= 3 ? (blink ? 23 : 31) : 28) : (floored ? 27 : 4));
        g.fillRect(cx, cy + 3, 11, 5);
        if (lit) {
          g.fillStyle = hex(ch >= 3 ? 23 : 31);
          g.fillRect(cx + 1, cy + 4, 9, 2);
        }
      }

      // Ground Discharge readout on right (x=154 aligned right)
      if (ch > 0) {
        R.Font.draw(g, 'GND +' + (DIGIT[ch] || '1'), 154, cy + 2, ch >= 3 && blink ? 23 : 28, OPT_R);
      } else {
        R.Font.draw(g, 'CAP 0/3', 154, cy + 2, 7, OPT_R);
      }
    },

    drawButtonOverlay: function (g, move, x, y, w, h, duel, S) {
      if (!duel || !duel.hot || !S.input || !S.legal[move]) return;
      var ch = duel.charge | 0, hb = duel.hotBonus | 0, blink = (Math.floor(S.clock * 5) & 1);
      var off = (S.press === move) ? 2 : 0;
      if (move === duel.hot) {
        drawCornerSparks(g, x + 2, y + 2 + off, w - 4, h - 4 - off, ch >= 3 ? (blink ? 23 : 31) : (blink ? 31 : 28));
        if (ch >= 3) {
          // High-contrast Overload badge at top-left (covers default +hb pill; bright text on dark fill, zero border bleed)
          var tot = hb + 1;
          g.fillStyle = hex(1); g.fillRect(x + 4, y + 5 + off, 15, 9);
          g.fillStyle = hex(blink ? 18 : 29); g.fillRect(x + 5, y + 6 + off, 13, 7);
          R.Font.draw(g, '+' + (DIGIT[tot] || '3') + '!', x + 12, y + 6 + off, blink ? 23 : 31, OPT_C);
        }
      } else if (move === LOSES_TO[duel.hot] && ch > 0) {
        // Compact Ground Discharge badge at top-left (x+4..16: stays 2px clear of 20x20 move icon at x+18)
        g.fillStyle = hex(1); g.fillRect(x + 4, y + 5 + off, 12, 9);
        g.fillStyle = hex(26); g.fillRect(x + 5, y + 6 + off, 10, 7);
        R.Font.draw(g, '+' + (DIGIT[ch] || '1'), x + 10, y + 6 + off, ch >= 3 && blink ? 23 : 28, OPT_C);
        g.fillStyle = hex(ch >= 3 ? 31 : 28);
        g.fillRect(x + 4, y + h - 4, w - 8, 1);
      } else if (move === BEATS[duel.hot] && duel.p && duel.p.boons && duel.p.boons.indexOf('phase_shift') >= 0) {
        // Compact Phase Shift Cold-move badge at top-left (x+4..16: zero icon overlap)
        g.fillStyle = hex(1); g.fillRect(x + 4, y + 5 + off, 12, 9);
        g.fillStyle = hex(29); g.fillRect(x + 5, y + 6 + off, 10, 7);
        R.Font.draw(g, '+1', x + 10, y + 6 + off, 30, OPT_C);
      }
    },

    introLine: function (run, duel, S, taunt) {
      if (run.duelN === 1) return taunt('neon_amp_' + S.amp);
      return null;
    },

    reactionLine: function (res, sealed, pm, v, roll, taunt) {
      if (res.overload === 'p' && roll(0.75)) return taunt('neon_overload_p', v);
      if (res.overload === 'r' && roll(0.75)) return taunt('neon_overload_r', v);
      if (res.groundWin === 'p' && res.groundDmg > 0 && roll(0.70)) return taunt('neon_ground_p', v);
      if (res.groundWin === 'r' && res.groundDmg > 0 && roll(0.70)) return taunt('neon_ground_r', v);
      if (res.clash && res.arcSurge && roll(0.55)) return taunt('neon_arc_clash', v);
      if (res.hotWin === 'r' && roll(0.50)) return taunt('neon_hot_hit_r', v);
      if (res.hotWin === 'p' && roll(0.50)) return taunt('neon_hot_hit_p', v);
      if (res.winner === 'p' && res.hotBefore && res.rm === res.hotBefore && roll(0.50)) return taunt('neon_hot_counter', v);
      return null;
    },

    ledgerTitle: function (td) {
      return 'CIRCUIT: ' + (td ? td.label : '100V');
    },

    ledgerPage: function (duel, run, S) {
      var a = R.Run.ampDef(S.amp), TN = (R.Text && R.Text.neon) || {}, ta = TN.amps && TN.amps[a.id];
      return [
        { name: (ta && ta.name) || a.label, lines: R.Font.wrap((ta && ta.rule) || '', 158) },
        { name: 'OVERCLOCK WIRE', lines: R.Font.wrap('Hot Move shifts to loser on win (rotates on clash). Hot win adds +1 Charge.', 158) },
        { name: 'CAPACITOR (0-3)', lines: R.Font.wrap('Ground foe Hot for +Charge (0: +1, 3: +Fortify). Cold bleeds -1. Hot at 3: +1 Overload.', 158) }
      ];
    },

    deathSub: function (last, td, duel, score) {
      return 'NEON ' + (td ? td.label : '100V') + ' · DUEL ' + duel + '/7 · SCORE ' + score;
    },

    dossierSection: function (meta) {
      var nm = meta && meta.neon;
      if (!nm) return null;
      return {
        head: 'NEON CIRCUIT',
        rows: [
          { label: 'RUNS / WINS', value: (nm.runs | 0) + ' / ' + (nm.wins | 0) },
          { label: 'BEST VOLTAGE', value: nm.bestAmp ? R.Run.ampDef(nm.bestAmp).label : 'NONE' },
          { label: 'HOT / GROUNDS', value: (nm.hotWins | 0) + ' / ' + (nm.grounds | 0) },
          { label: 'OVERLOADS', value: String(nm.overloads | 0) }
        ]
      };
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
