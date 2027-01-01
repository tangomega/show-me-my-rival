// Drawing a frame: the place, its doors, the two bodies; the travel between places; the path at the end.
(function (B) {
  'use strict';
  var A = B.Art, sh = A.shade, ha = A.hexa, cam = { x: 0, z: 1 }, g, VW = 960, VH = 540;
  A.cam = cam;
  A.size = function (ctx, w, h) { g = ctx; VW = w; VH = h; };

  function backdrop(k, y, ink) {
    var gr = g.createLinearGradient(0, 0, 0, VH);
    if (k === B.ROOF) { gr.addColorStop(0, '#4d6378'); gr.addColorStop(0.72, '#9fadb6'); gr.addColorStop(1, '#bdbbb0'); }
    else if (k === B.OUT) { gr.addColorStop(0, '#55524c'); gr.addColorStop(1, '#7a756b'); }
    else if (A.PLAIN[k]) { gr.addColorStop(0, sh(ink, 0.34)); gr.addColorStop(1, sh(ink, 0.34)); }
    else { gr.addColorStop(0, '#050505'); gr.addColorStop(0.62, y > 0 ? sh(ink, 0.15) : y < 0 ? '#0a0b0b' : sh(ink, 0.11)); gr.addColorStop(1, '#040404'); }
    g.fillStyle = gr; g.fillRect(0, -1500, VW, VH + 3000);
  }
  // The Building itself: piers and a vault upstairs, higher and barer at the entrance level, almost nothing below.
  function structure(k, y, ink, W, F, r) {
    var ceil = y > 0 ? F - 150 - 18 * (5 - y) : y === 0 ? F - 300 : -9000, n = y >= 0 ? Math.round(W / (y > 0 ? 210 : 300)) : Math.round(W / 700), i;
    for (i = 0; i <= n; i++) {
      var px = -200 + i * (W + 400) / n + (r() - 0.5) * 40, pw = y > 0 ? 26 : y === 0 ? 40 : 90 + r() * 120, top = y >= 0 ? ceil : F - 900 - r() * 1500;
      g.fillStyle = y < 0 ? '#060606' : sh(ink, 0.06 + r() * 0.05); g.fillRect(px, top, pw, F - top);
      if (y >= 0) { g.fillStyle = ha(ink, 0.1); g.fillRect(px, top, 1.5, F - top); }
    }
    if (ceil > -9000) { g.fillStyle = '#030303'; g.fillRect(-2000, ceil - 2000, W + 4000, 2000); g.fillStyle = ha(ink, 0.25); g.fillRect(-2000, ceil, W + 4000, 1.2); A.hatch(g, r, -200, W + 200, ceil, F, Math.round(W / 3), ink, y > 0 ? 0.15 : 0.1); }
    else A.hatch(g, r, -400, W + 400, F - 1500, F, Math.round(W / 9), ink, 0.06);
    if (y < 0) for (i = 0; i < 70; i++) { g.fillStyle = 'rgba(200,205,210,' + (0.15 + r() * 0.5) + ')'; g.fillRect(-600 + r() * (W + 1200), F - 1800 + r() * 1700, 1.6, 1.6); }
  }
  // Every opening is the same size, lit in the ink of the floor it leads to. Down is a hole in the floor. The way to the roof is unlit.
  function door(d, hot, F) {
    var to = B.world.P[d.to], ik = d.to === B.OUT ? '#9a958a' : A.ink(to.y), dw = 46, dh = 92, i;
    g.save(); g.translate(d.x, F);
    if (d.dir === 'D') {
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 2, 58, 9, 0, 0, 7); g.fill();
      g.strokeStyle = ik; g.globalAlpha = hot ? 0.95 : 0.5; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 2, 58, 9, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    } else if (d.dark) {
      g.fillStyle = '#000'; g.fillRect(-dw / 2, -dh, dw, dh); g.strokeStyle = ha('#b8b09a', hot ? 0.6 : 0.2); g.lineWidth = 1; g.strokeRect(-dw / 2, -dh, dw, dh);
    } else {
      var gl = g.createRadialGradient(0, -dh / 2, 6, 0, -dh / 2, 170); gl.addColorStop(0, ha(ik, hot ? 0.4 : 0.2)); gl.addColorStop(1, ha(ik, 0)); g.fillStyle = gl; g.fillRect(-180, -230, 360, 260);
      g.fillStyle = ha(ik, hot ? 0.95 : 0.6); g.fillRect(-dw / 2, -dh, dw, dh);
      if (d.dir === 'U') { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; for (i = 1; i < 7; i++) { g.beginPath(); g.moveTo(-dw / 2, -i * 13); g.lineTo(dw / 2, -i * 13); g.stroke(); } }
      var fl = g.createLinearGradient(0, 0, 0, 60); fl.addColorStop(0, ha(ik, 0.26)); fl.addColorStop(1, ha(ik, 0)); g.fillStyle = fl;
      g.beginPath(); g.moveTo(-dw / 2, 0); g.lineTo(dw / 2, 0); g.lineTo(dw * 1.6, 60); g.lineTo(-dw * 1.6, 60); g.fill();
    }
    g.restore();
  }
  A.place = function () {
    var G = B.G, J = B.jour, k = J.at, pl = B.world.P[k], y = pl.y, ink = A.ink(y), W = B.world.width[k], r = B.srand(k), F = A.FLOOR, roof = k === B.ROOF, out = k === B.OUT, lit = roof || out || A.PLAIN[k];
    cam.z += ((A.ZOOM[y] || 1) - cam.z) * 0.08;
    var tgt = G.mode === 'meet' && G.him ? (G.x + G.him.x) / 2 : G.x; cam.x += (Math.max(VW / 2 / cam.z - 120, Math.min(W - VW / 2 / cam.z + 120, tgt)) - cam.x) * 0.1;
    backdrop(k, y, ink);
    g.save(); g.translate(VW / 2, F); g.scale(cam.z, cam.z); g.translate(-cam.x, -F);
    if (out) { g.fillStyle = '#100f0c'; g.fillRect(1100, -3000, 4000, 3000 + F); A.hatch(g, r, 1100, 2600, -900, F, 700, '#000', 0.5); for (var i = 0; i < 9; i++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(1100 + i * 170, -3000, 60, 3000 + F); } }
    else if (!roof && !A.PLAIN[k] && !A.BARE[k]) structure(k, y, ink, W, F, r);
    // floor
    g.fillStyle = roof ? '#191815' : out ? '#33302b' : A.PLAIN[k] ? sh(ink, 0.34) : '#030303'; g.fillRect(-3000, F, W + 6000, 900);
    if (A.SCENE[k]) A.SCENE[k](g, W, F, ink, B.srand(k + 's'), G.t);
    if (!A.PLAIN[k] && !A.BARE[k]) { g.strokeStyle = roof || out ? '#55524a' : sh(ink, 0.45); g.globalAlpha = 0.7; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-3000, F); g.lineTo(W + 3000, F); g.stroke(); g.globalAlpha = 1; }
    if (A.BARE[k]) { var lg = g.createRadialGradient(G.x, F - 40, 10, G.x, F - 40, 210); lg.addColorStop(0, ha(ink, 0.16)); lg.addColorStop(1, ha(ink, 0)); g.fillStyle = lg; g.fillRect(G.x - 220, F - 260, 440, 300); }   // the little light that fell in with you
    if (G.goal && !G.goal.door) { g.fillStyle = ha(lit ? '#000000' : ink, 0.5); g.fillRect(G.goal.x - 7, F + 5, 14, 1.5); }      // where you pointed
    var nd = B.near(); J.doors().forEach(function (d) { door(d, nd === d, F); });
    G.dust = G.dust.filter(function (p) { return p.t < 0.6; });
    G.dust.forEach(function (p) { g.fillStyle = 'rgba(190,182,160,' + (0.5 * (1 - p.t / 0.6)) + ')'; g.fillRect(p.x + p.vx * p.t, F + p.vy * p.t + 300 * p.t * p.t - 2, 3, 3); });
    if (G.him) A.fig(g, 'him', G.him.x, G.him.face, G.him.pose, '#050404', A.RED, G.t, G.him.lift);
    A.fig(g, 'you', G.x, G.face, G.pose || (Math.abs(G.vx) > 10 ? 'walk' : 'idle'), lit ? '#0a0a09' : '#020202', lit ? null : ha(ink, 0.55), G.walk, 0);
    g.restore();
    if (G.meet && G.mode === 'meet') line(G.meet);
    if (G.flash > 0) { g.fillStyle = 'rgba(230,225,210,' + G.flash + ')'; g.fillRect(0, -1500, VW, VH + 3000); }
    var v = g.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VH * 0.95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.8)'); g.fillStyle = v; g.fillRect(0, -1500, VW, VH + 3000);
  };
  // The only thing on screen in a meeting besides the two bodies and the three words: where you stand between his door and yours.
  function line(M) {
    var m = M.m, w = Math.min(360, VW - 120), x0 = VW / 2 - w / 2, y = 34, i, left = M.sig > 0;
    g.strokeStyle = 'rgba(184,176,154,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke();
    for (i = 0; i <= m.L; i++) { g.fillStyle = 'rgba(184,176,154,0.35)'; g.fillRect(x0 + w * i / m.L - 0.5, y - 3, 1, 6); }
    g.fillStyle = A.RED; g.fillRect((left ? x0 : x0 + w) - 2, y - 9, 4, 18);
    g.fillStyle = '#e4dcc6'; g.fillRect((left ? x0 + w : x0) - 2, y - 9, 4, 18);
    var px = left ? x0 + w * m.pos / m.L : x0 + w - w * m.pos / m.L; g.beginPath(); g.arc(px, y, 5, 0, 7); g.fill();
    for (i = 0; i < m.lock; i++) { g.strokeStyle = '#e4dcc6'; g.lineWidth = 1.5; g.strokeRect(VW / 2 - 18 + i * 14, y + 14, 8, 8); }
  }
  A.travel = function () {
    var G = B.G, T = G.travel, k = T.t / T.dur, i;
    g.fillStyle = '#020202'; g.fillRect(0, 0, VW, VH);
    if (T.dy < 0) {           // a fall: long, and longer the lower it goes
      var r = B.srand('fall' + T.from); g.strokeStyle = '#8b8f8c';
      for (i = 0; i < 60; i++) { var x = r() * VW, sp = 600 + r() * 1400, y = ((r() * VH - T.t * sp) % VH + VH) % VH; g.globalAlpha = 0.05 + 0.25 * r() * (1 - k * 0.7); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40 + sp * 0.05); g.stroke(); }
      g.globalAlpha = 1; g.save(); g.translate(VW / 2, VH * 0.45 + Math.sin(T.t * 3) * 6); g.rotate(Math.sin(T.t * 1.3) * 0.5 + 0.4); g.scale(0.8 - 0.35 * k, 0.8 - 0.35 * k); g.translate(0, -350);
      A.fig(g, 'fall', 0, 1, T.carried ? 'carried' : 'reel', '#000', ha('#8b8f8c', 0.8 * (1 - k * 0.8)), 0, 0); g.restore();
    } else if (T.dy > 0) {    // a climb: stairs that turn
      var ik = A.ink(Math.min(5, B.world.P[T.d.to].y)), n = 6 + T.dy * 3; g.strokeStyle = ha(ik, 0.5); g.lineWidth = 2;
      for (i = 0; i < n; i++) { var yy = VH - ((i * 70 - T.t * 90) % (n * 70) + n * 70) % (n * 70) * VH / (n * 70) * 1.2, dir = i % 2 ? 1 : -1; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(VW / 2 - dir * 130, yy + 40); g.lineTo(VW / 2 + dir * 130, yy - 40); g.stroke(); }
      g.globalAlpha = 1; var gl = g.createRadialGradient(VW / 2, -40, 10, VW / 2, -40, VH * 0.9); gl.addColorStop(0, ha(ik, 0.5 * k)); gl.addColorStop(1, ha(ik, 0)); g.fillStyle = gl; g.fillRect(0, 0, VW, VH);
    }
    if (T.carried && T.dy >= 0) { g.save(); g.translate(VW / 2 - 60 + 120 * k, VH * 0.55 - A.FLOOR); A.fig(g, 'c1', 0, 1, 'walk', '#050404', A.RED, T.t, 0); g.translate(-8, -52); A.fig(g, 'c2', 0, 1, 'carried', '#000', ha('#b8b09a', 0.5), 0, 0); g.restore(); }   // he carries you
  };
  // Outside again: the places you were in, and the way you went. Red is his: you went the way he bet, or he carried you. White is where you crossed him.
  A.path = function () {
    var G = B.G, P = B.world.P, path = B.jour.path, a = Math.min(1, G.outT / 2);
    g.fillStyle = 'rgba(6,6,5,' + 0.93 * a + ')'; g.fillRect(0, 0, VW, VH);
    var cw = Math.min(62, (VW - 120) / 13), ch = 46, ox = VW / 2 - cw * 6, oy = VH / 2 + ch * 1.6;
    function X(k) { return ox + cw * P[k].x; } function Y(k) { return oy - ch * P[k].y; }
    var seen = { '0,0': 1 }; path.forEach(function (p) { seen[p.from] = 1; seen[p.to] = 1; }); delete seen[B.OUT];
    g.globalAlpha = a; Object.keys(seen).forEach(function (k) { g.strokeStyle = '#5a554a'; g.lineWidth = 1; g.strokeRect(X(k) - cw * 0.32, Y(k) - ch * 0.3, cw * 0.64, ch * 0.6); });
    var n = Math.floor(Math.max(0, (G.outT - 1.5) * 6));
    path.slice(0, n).forEach(function (p, i) {
      if (p.from === B.OUT || p.to === B.OUT) return; var red = p.kind === 'with' || p.kind === 'carried', o = ((i % 5) - 2) * 2.2;
      g.strokeStyle = red ? A.RED : p.kind === 'crossed' ? '#f2ecd8' : '#7d776a'; g.lineWidth = p.kind === 'free' ? 1.5 : 3; g.beginPath(); g.moveTo(X(p.from) + o, Y(p.from) + o); g.lineTo(X(p.to) + o, Y(p.to) + o); g.stroke();
      if (p.kind === 'carried' || p.kind === 'crossed') { g.fillStyle = g.strokeStyle; g.beginPath(); g.arc((X(p.from) + X(p.to)) / 2 + o, (Y(p.from) + Y(p.to)) / 2 + o, 4, 0, 7); g.fill(); }
    });
    g.globalAlpha = 1;
  };
})(window.B = window.B || {});
