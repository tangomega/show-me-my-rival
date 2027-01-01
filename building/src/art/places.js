// What stands in each place. One drawing per idea, in the ink of its floor, hatched like an engraving.
// Each function gets: g (canvas), W (width of the place), F (floor line), ink, r (repeatable random), t (seconds).
(function (B) {
  'use strict';
  var A = B.Art, sh = A.shade, ha = A.hexa;
  function poly(g, pts, fill, stroke, w) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w || 1.2; g.stroke(); } }
  function glow(g, x, y, rad, col, a) { var gr = g.createRadialGradient(x, y, 2, x, y, rad); gr.addColorStop(0, ha(col, a)); gr.addColorStop(1, ha(col, 0)); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  function ridge(g, r, x0, x1, F, h, step, fill, stroke) { var p = [x0, F]; for (var x = x0; x <= x1; x += step) p.push(x, F - h * (0.35 + 0.65 * r()) * Math.sin(Math.PI * (x - x0) / (x1 - x0))); p.push(x1, F); poly(g, p, fill, stroke); }

  // plain: one flat wash, no structure. bare: black, no structure. The rest get the piers and vault of the Building.
  A.PLAIN = { '0,0': 1, '1,0': 1 }; A.BARE = { '2,-1': 1 };

  A.SCENE = {
    '1,0': function (g, W, F, ink) {               // the same room, cut in two by one line
      g.fillStyle = 'rgba(0,0,0,0.34)'; g.fillRect(W / 2, F - 3000, W, 3000);
      g.strokeStyle = ha(ink, 0.9); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, F - 3000); g.lineTo(W / 2, F + 900); g.stroke();
    },
    '2,0': function (g, W, F, ink, r, t) {          // one stone, two, three; a stream that moves
      var x = W * 0.3, n, i;
      for (n = 1; n <= 3; n++) { for (i = 0; i < n; i++) { g.fillStyle = sh(ink, 0.13); g.strokeStyle = ha(ink, 0.5); g.lineWidth = 1.2; g.fillRect(x + i * 34, F - 26, 26, 26); g.strokeRect(x + i * 34, F - 26, 26, 26); } x += n * 34 + 90; }
      g.strokeStyle = ha(ink, 0.35); g.lineWidth = 1.5; g.beginPath();
      for (i = 0; i < W; i += 8) { var y = F + 26 + Math.sin(i * 0.02 - t * 2) * 3; if (i) g.lineTo(i, y); else g.moveTo(i, y); } g.stroke();
    },
    '3,0': function (g, W, F, ink, r, t) {          // lamps that come on one after another
      var n = Math.floor(W / 150), on = Math.floor(t * 1.6) % (n + 3);
      for (var i = 0; i < n; i++) { var x = 120 + i * 150, lit = i <= on;
        g.strokeStyle = ha(ink, 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(x, F - 300); g.lineTo(x, F - 210); g.stroke();
        if (lit) glow(g, x, F - 204, 90, ink, i === on ? 0.55 : 0.2);
        g.fillStyle = lit ? ha(ink, i === on ? 1 : 0.6) : sh(ink, 0.15); g.beginPath(); g.arc(x, F - 204, 6, 0, 7); g.fill(); }
    },
    '4,0': function (g, W, F, ink, r, t) {          // a solid, a pool, a drift of gas, kept apart
      g.fillStyle = sh(ink, 0.14); g.strokeStyle = ha(ink, 0.55); g.lineWidth = 1.4; g.fillRect(W * 0.28, F - 120, 130, 120); g.strokeRect(W * 0.28, F - 120, 130, 120);
      A.hatch(g, r, W * 0.28, W * 0.28 + 120, F - 118, F, 40, ink, 0.25);
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(W * 0.52, F + 5, 120, 9, 0, 0, 7); g.fill(); g.strokeStyle = ha(ink, 0.45); g.stroke();
      for (var i = 0; i < 9; i++) glow(g, W * 0.72 + Math.sin(t * 0.3 + i * 2.1) * 60 + i * 12, F - 70 - i * 17 - Math.sin(t * 0.5 + i) * 10, 60, ink, 0.09);
      glow(g, 40, F - 120, 300, '#d0663a', 0.07); glow(g, W - 40, F - 120, 300, '#9fb8d0', 0.07);
    },
    '5,0': function (g, W, F, ink, r) {             // rock older than any hand, and still black water
      ridge(g, r, W * 0.2, W * 0.52, F, 240, 26, sh(ink, 0.1), ha(ink, 0.45)); A.hatch(g, r, W * 0.24, W * 0.48, F - 170, F, 140, ink, 0.16);
      g.fillStyle = '#000'; g.fillRect(W * 0.55, F + 1, W * 0.3, 40); g.strokeStyle = ha(ink, 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.55, F + 2); g.lineTo(W * 0.85, F + 2); g.stroke();
    },
    '6,0': function (g, W, F, ink, r, t) {          // a cave mouth, a wall of ice, a crack of lava
      g.beginPath(); g.moveTo(W * 0.1, F); g.bezierCurveTo(W * 0.1, F - 190, W * 0.15, F - 240, W * 0.19, F - 236); g.bezierCurveTo(W * 0.25, F - 230, W * 0.27, F - 120, W * 0.28, F); g.closePath(); g.fillStyle = '#000'; g.fill(); g.strokeStyle = ha(ink, 0.5); g.lineWidth = 1.3; g.stroke(); A.hatch(g, r, W * 0.1, W * 0.28, F - 300, F - 200, 50, ink, 0.2);
      for (var i = 0; i < 9; i++) { var x = W * 0.44 + i * 30; poly(g, [x, F, x + 6 + r() * 8, F - 150 - r() * 120, x + 28, F], ha('#9fb8d0', 0.07 + r() * 0.07), ha('#9fb8d0', 0.4)); }
      var fl = 0.55 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3), p = [W * 0.7, F + 3], q;
      for (q = 0; q < 12; q++) p.push(W * 0.7 + q * 17, F + 3 + (q % 2 ? 7 : -1) + r() * 4);
      glow(g, W * 0.78, F, 190, '#d0663a', 0.22 * fl); poly(g, p, null, ha('#f08a3a', fl), 3);
    },
    '7,0': function (g, W, F, ink, r, t) {          // a lake, a hill, and clouds under the ceiling
      ridge(g, r, W * 0.1, W * 0.5, F, 200, 40, sh(ink, 0.09), ha(ink, 0.4));
      g.fillStyle = '#000'; g.fillRect(W * 0.55, F + 1, W * 0.32, 30); g.strokeStyle = ha(ink, 0.45); g.lineWidth = 1;
      for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(W * 0.56 + i * 40 + Math.sin(t + i) * 14, F + 6 + i * 6); g.lineTo(W * 0.62 + i * 40 + Math.sin(t + i) * 14, F + 6 + i * 6); g.stroke(); }
      for (i = 0; i < 7; i++) glow(g, ((i * 331 + t * 9) % (W + 400)) - 200, F - 250 - (i % 3) * 18, 130, ink, 0.07);
    },
    '7,-1': function (g, W, F, ink, r, t) {         // behind thick glass: heat that melts rock, and perfect cold
      glow(g, W * 0.25, F - 200, 520, '#d0663a', 0.2 + 0.04 * Math.sin(t * 3)); glow(g, W * 0.75, F - 200, 520, '#9fc4e8', 0.16);
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(-400, F - 2400, W + 800, 2400 - 420); g.fillRect(-400, F - 24, W + 800, 24);
      g.strokeStyle = ha(ink, 0.5); g.lineWidth = 6; for (var i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(i * W / 6, F - 420); g.lineTo(i * W / 6, F - 24); g.stroke(); }
      g.lineWidth = 2; g.strokeRect(0, F - 420, W, 396);
    },
    '8,0': function (g, W, F, ink, r, t) {          // rain on stone; seeds, bones and eggshells that never lived
      g.strokeStyle = ha(ink, 0.28); g.lineWidth = 1; g.beginPath();
      for (var i = 0; i < 150; i++) { var x = r() * W, y = F - 300 + ((r() * 300 + t * 520) % 300); g.moveTo(x, y); g.lineTo(x - 4, y + 16); } g.stroke();
      g.strokeStyle = ha(ink, 0.55); for (i = 0; i < 16; i++) { var bx = 90 + r() * (W - 180); g.beginPath(); if (i % 3 === 0) g.arc(bx, F - 3, 4, Math.PI, 0); else { g.moveTo(bx, F - 2); g.lineTo(bx + 14, F - 5 - (i % 2) * 3); } g.stroke(); }
    },
    '8,-1': function (g, W, F, ink) {               // far walls you will never reach
      g.strokeStyle = ha(ink, 0.16); g.lineWidth = 1; for (var i = 0; i < 5; i++) g.strokeRect(-900 + i * 700, F - 2000 + i * 90, 520, 1500);
    },
    '9,0': function (g, W, F, ink, r) {             // bare trees of stone, ready for animals
      for (var i = 0; i < 11; i++) { var x = 110 + i * (W - 220) / 10 + (r() - .5) * 40, h = 170 + r() * 110, w = 10 + r() * 8;
        g.strokeStyle = sh(ink, 0.2); g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(x, F); g.lineTo(x + (r() - .5) * 14, F - h); g.stroke();
        g.lineWidth = w * 0.4; for (var b = 0; b < 4; b++) { var by = F - h * (0.45 + b * 0.14), d = b % 2 ? 1 : -1; g.beginPath(); g.moveTo(x, by); g.lineTo(x + d * (30 + r() * 30), by - 26 - r() * 24); g.stroke(); }
        g.strokeStyle = ha(ink, 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(x - w / 2, F); g.lineTo(x - w / 2, F - h); g.stroke(); }
      glow(g, W / 2, F - 260, 620, '#5f8a5a', 0.07);
    },
    '9,-1': function (g, W, F, ink, r) {            // dead worlds, a long way apart
      for (var i = 0; i < 4; i++) { var x = W * (0.1 + 0.27 * i), y = F - 500 - r() * 900, rad = 30 + r() * 60; g.fillStyle = sh(ink, 0.1); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.strokeStyle = ha(ink, 0.45); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rad, Math.PI * 0.9, Math.PI * 1.8); g.stroke(); }
    },
    '9,-2': function (g, W, F, ink) {               // a whole frozen world with no sun
      g.fillStyle = '#060707'; g.beginPath(); g.arc(W / 2, F + 5200, 6000, 0, 7); g.fill(); g.strokeStyle = ha(ink, 0.5); g.lineWidth = 2; g.beginPath(); g.arc(W / 2, F + 5200, 6000, Math.PI * 1.3, Math.PI * 1.7); g.stroke();
    },
    '10,0': function (g, W, F, ink, r, t) {         // valley, island, forest, thunder far off
      ridge(g, r, -200, W * 0.45, F, 270, 36, sh(ink, 0.06), ha(ink, 0.28)); ridge(g, r, W * 0.35, W + 200, F, 210, 30, sh(ink, 0.09), ha(ink, 0.4));
      var k = (t % 9); if (k < 0.18 || (k > 0.3 && k < 0.36)) { g.fillStyle = ha(ink, 0.1); g.fillRect(-400, F - 400, W + 800, 400); }
    },
    '10,4': function (g, W, F, ink) {               // one bed, one mirror, one window of light
      var c = F - 168; g.fillStyle = sh(ink, 0.16); g.strokeStyle = ha(ink, 0.55); g.lineWidth = 1.3;
      g.fillRect(W * 0.4, F - 26, 150, 14); g.strokeRect(W * 0.4, F - 26, 150, 14); g.fillRect(W * 0.4, F - 50, 8, 50); g.fillRect(W * 0.4 + 146, F - 34, 6, 34);
      g.strokeRect(W * 0.58, F - 120, 34, 84); g.fillStyle = ha(ink, 0.07); g.fillRect(W * 0.58, F - 120, 34, 84);
      g.fillStyle = ha('#e8d9b0', 0.5); g.fillRect(W * 0.7, c + 34, 46, 62); glow(g, W * 0.7 + 23, c + 65, 170, '#e8d9b0', 0.14);
      poly(g, [W * 0.7, F, W * 0.7 + 46, F, W * 0.7 + 150, F + 60, W * 0.7 - 30, F + 60], ha('#e8d9b0', 0.06));
    },
    '11,4': function (g, W, F, ink) {               // one table, two chairs, two cups
      var x = W * 0.5; g.strokeStyle = ha(ink, 0.7); g.lineWidth = 3; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(x - 46, F - 44); g.lineTo(x + 46, F - 44); g.moveTo(x - 38, F - 44); g.lineTo(x - 38, F); g.moveTo(x + 38, F - 44); g.lineTo(x + 38, F); g.stroke();
      [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(x + s * 92, F - 76); g.lineTo(x + s * 92, F); g.moveTo(x + s * 92, F - 30); g.lineTo(x + s * 64, F - 30); g.lineTo(x + s * 64, F); g.stroke(); g.fillStyle = ha(ink, 0.9); g.fillRect(x + s * 20 - 4, F - 53, 8, 8); });
      glow(g, x, F - 70, 200, ink, 0.12);
    },
    '11,3': function (g, W, F, ink, r, t) {         // a round floor for dancing
      g.strokeStyle = ha(ink, 0.5 + 0.15 * Math.sin(t * 2)); g.lineWidth = 1.5; for (var i = 0; i < 3; i++) { g.beginPath(); g.ellipse(W / 2, F + 16, 260 - i * 70, 15 - i * 4, 0, 0, 7); g.stroke(); }
    },
    '11,2': function (g, W, F, ink, r, t) {         // a fire somebody could have lit; a handprint your size
      var x = W * 0.42, f = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 3.1);
      glow(g, x, F - 14, 230, '#e07a30', 0.22 * f); poly(g, [x - 14, F, x - 4, F - 26 * f, x + 2, F - 12, x + 8, F - 36 * f, x + 16, F], ha('#f0903a', 0.85));
      g.strokeStyle = sh(ink, 0.4); g.lineWidth = 5; g.beginPath(); g.moveTo(x - 24, F - 2); g.lineTo(x + 24, F - 6); g.moveTo(x - 20, F - 7); g.lineTo(x + 26, F - 1); g.stroke();
      var hx = W * 0.62, hy = F - 112; g.fillStyle = ha('#a8452a', 0.75); g.beginPath(); g.ellipse(hx, hy, 9, 11, 0, 0, 7); g.fill();
      g.strokeStyle = ha('#a8452a', 0.75); g.lineCap = 'round'; g.lineWidth = 3.4; for (var i = 0; i < 5; i++) { var a = -1.25 + i * 0.5; g.beginPath(); g.moveTo(hx + Math.sin(a) * 8, hy - Math.cos(a) * 9); g.lineTo(hx + Math.sin(a) * (i ? 21 : 16), hy - Math.cos(a) * (i ? 24 : 15)); g.stroke(); }
    },
    '11,1': function (g, W, F, ink) {               // a spear rack and an empty pen
      var x = W * 0.3, i; g.strokeStyle = ha(ink, 0.6); g.lineWidth = 2; g.lineCap = 'butt';
      for (i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + i * 16, F); g.lineTo(x + i * 16 + 26, F - 136); g.stroke(); }
      g.lineWidth = 4; g.beginPath(); g.moveTo(x - 10, F - 64); g.lineTo(x + 100, F - 64); g.stroke();
      x = W * 0.56; g.lineWidth = 3; for (i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x + i * 30, F); g.lineTo(x + i * 30, F - 50); g.stroke(); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(x, F - 40); g.lineTo(x + 240, F - 40); g.moveTo(x, F - 20); g.lineTo(x + 240, F - 20); g.stroke();
    },
    '11,0': function (g, W, F, ink, r, t) {         // dunes that move, and footprints that are yours
      for (var i = 2; i >= 0; i--) { var p = [-200, F], x; for (x = -200; x <= W + 200; x += 30) p.push(x, F - 26 - i * 34 - 22 * Math.sin(x * 0.006 + i * 2 + t * 0.12)); p.push(W + 200, F); poly(g, p, sh(ink, 0.05 + i * 0.02), ha(ink, 0.3)); }
      g.fillStyle = ha(ink, 0.4); for (i = 0; i < 26; i++) g.fillRect(70 + i * 38, F + 8 + (i % 2) * 6, 9, 3);
    }
  };
})(window.B = window.B || {});
