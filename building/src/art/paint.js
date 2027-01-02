// The painted rooms. In the first rooms you see the place as a painting, from behind yourself, as in the first game's map:
// a small figure in a large place, and lit openings to point at. The paintings were path-traced from real rooms,
// so each room here knows its camera and the figure walks on the painted floor in true perspective.
(function (B) {
  'use strict';
  var A = B.Art, ha = A.hexa, Pt = B.Paint = {}, g, VW = 960, VH = 540, rect = { x: 0, y: 0, w: 1, h: 1 }, imgs = {};
  var IW = 864, IH = 1080;
  function wall(x, z, w, h) { return [[x - w / 2, 0, z], [x + w / 2, 0, z], [x + w / 2, h, z], [x - w / 2, h, z]]; }
  function flat(x0, x1, z0, z1, y) { return [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]; }
  // ro = where the painter stood, la = what was looked at, f = lens. home = where you come to rest. bounds = floor you can walk on.
  // A door: quads = its shape in the room; stand = where you go to take it; back = it is behind the painter (the bottom edge);
  // lit = the game lights it itself (it is not in the painting); hole = an opening in the floor.
  Pt.ROOM = {
    '0,0': { plate: 'existence', ro: [.6, 1.55, .5], la: [-.1, 3.0, 9], f: .72, home: [-.35, 6.2], speed: 2.4, bounds: [-9, 9, 2.6, 19], ink: '#f2dcc0', shade: '#7a4a2c',
      doors: { 'out': { back: true, stand: [.5, 2.7] }, '1,0': { quads: [wall(2.6, 18, 1.2, 2.7)], stand: [2.6, 17.4], lit: true }, '2,-1': { quads: [flat(-4.4, -2.8, 8.2, 9.8, 0)], stand: [-3.6, 9], hole: true, lit: true } } },
    '1,0': { plate: 'difference', ro: [-.1, 3.1, .25], la: [.05, 3.7, 10], f: .62, home: [-1.18, 7.5], speed: 2.4, bounds: [-4.5, 4.5, 2.4, 9.7], ink: '#ffffff', shade: '#7c5a50',
      doors: { '0,0': { back: true, stand: [-.1, 2.5] }, '2,0': { quads: [wall(-3.1, 10, 1.2, 2.7), wall(0, 10, 1.2, 2.7), wall(3.1, 10, 1.2, 2.7)], stands: [[-3.1, 9.7], [0, 9.7], [3.1, 9.7]] }, '2,-1': { quads: [flat(1.5, 3.3, 4.6, 6.4, 0)], stand: [2.4, 5.5], hole: true } } },
    '2,0': { plate: 'space', ro: [15, 1.9, 2.5], la: [-5, 12.5, 60], f: .56, home: [3.2, 21], speed: 13, bounds: [-47, 47, 8, 99], ink: '#ffd9a0', shade: '#3c4a78',
      doors: { '1,0': { back: true, stand: [13, 8.5] }, '3,0': { quads: [wall(-7.5, 100, 3, 6.5)], stand: [-7.5, 98.6] }, '11,4': { quads: [[[-50, 20.5, 54.5], [-50, 20.5, 61.5], [-50, 27.5, 61.5], [-50, 27.5, 54.5]]], stand: [-46.5, 58] } } },
    '2,-1': { plate: 'nothing', ro: [0, 2.0, 0], la: [0, 6.0, 11], f: .78, home: [-.36, 10.6], speed: 2.4, bounds: [-9, 9, 5, 18], ink: '#8f80ff', shade: '#4a4090',
      doors: { '1,0': { quads: [flat(-1.3, .5, 10.1, 11.9, 14)], stand: [-.36, 10.6] }, '0,0': { quads: [wall(5.2, 15, 1.2, 2.7)], stand: [5.2, 14.5], lit: true, faint: true } } }
  };
  Pt.load = function (plates) { for (var k in plates) { imgs[k] = new Image(); imgs[k].src = plates[k]; } };
  Pt.has = function (k) { var r = Pt.ROOM[k]; return !!r && !!imgs[r.plate]; };
  Pt.size = function (ctx, w, h) { g = ctx; VW = w; VH = h; };

  function cam(r) {
    if (r.cam) return r.cam;
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    var w = nrm(sub(r.la, r.ro)), u = nrm(cross([0, 1, 0], w)), v = cross(w, u); return (r.cam = { w: w, u: u, v: v });
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  // A point of the room, as a point of the painting (0..1), with its depth.
  function proj(r, p) {
    var c = cam(r), d = [p[0] - r.ro[0], p[1] - r.ro[1], p[2] - r.ro[2]], dep = Math.max(0.05, dot(d, c.w));
    return { x: 0.5 + r.f * dot(d, c.u) / dep, y: 0.5 - r.f * dot(d, c.v) / dep * IW / IH, dep: dep };
  }
  function toScreen(q) { return [rect.x + q.x * rect.w, rect.y + q.y * rect.h]; }
  // A point of the painting, as a point of the floor, if it is floor.
  function floorAt(r, nx, ny) {
    var c = cam(r), X = (nx - 0.5) * 2, Y = -(ny - 0.5) * 2 * IH / IW, d = [0, 0, 0], i;
    for (i = 0; i < 3; i++) d[i] = c.w[i] * r.f + c.u[i] * X * 0.5 + c.v[i] * Y * 0.5;
    if (d[1] > -1e-4) return null; var t = -r.ro[1] / d[1], b = r.bounds;
    return [Math.max(b[0], Math.min(b[1], r.ro[0] + d[0] * t)), Math.max(b[2], Math.min(b[3], r.ro[2] + d[2] * t))];
  }
  function box(r, quad) { var x0 = 9, y0 = 9, x1 = -9, y1 = -9; quad.forEach(function (p) { var q = proj(r, p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); return [x0, y0, x1, y1]; }
  function norm(sx, sy) { return [(sx - rect.x) / rect.w, (sy - rect.y) / rect.h]; }

  // What is under the pointer: an opening, or a spot on the floor.
  Pt.pick = function (sx, sy) {
    var J = B.jour, r = Pt.ROOM[J.at], n = norm(sx, sy), best = null, pad = 0.035;
    J.doors().forEach(function (d) {
      var c = r.doors[d.to]; if (!c) return;
      if (c.back) { if ((n[1] > 0.88 || sy > VH * 0.9) && !best) best = { door: d, stand: c.stand }; return; }
      c.quads.forEach(function (q, i) { var b = box(r, q); if (n[0] > b[0] - pad && n[0] < b[2] + pad && n[1] > b[1] - pad && n[1] < b[3] + pad) best = { door: d, stand: c.stands ? c.stands[i] : c.stand }; });
    });
    if (best) return best;
    var f = floorAt(r, n[0], n[1]); return f ? { door: null, stand: f } : null;
  };
  // Where an opening is on the screen (for the automatic play-through).
  Pt.screenOf = function (k, to) { var r = Pt.ROOM[k], b = box(r, r.doors[to].quads[0]), p = toScreen({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }); return [p[0] / VW * innerWidth, p[1] / VH * innerHeight]; };
  Pt.stand = function (k, to) { var c = Pt.ROOM[k].doors[to]; return c ? (c.stands ? c.stands[1] : c.stand) : null; };
  Pt.doorX = function (k, to, me) { var r = Pt.ROOM[k], c = r.doors[to]; if (!c || c.back) return 0; return (proj(r, c.quads[0][0]).x - proj(r, [me[0], 0, me[1]]).x) * 900; };

  function path(r, quad) { g.beginPath(); quad.forEach(function (p, i) { var s = toScreen(proj(r, p)); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }); g.closePath(); }
  // You, from behind: a long coat and a head, as in the paintings.
  // You are the knight with the tall cloak: closed helm with iron thorns, torn cloak with a door sewn on its back.
  // The sprite is rendered from the model; each room lays its own light over it.
  var tinted = {};
  function knight(r) {
    var im = imgs['knight-back']; if (!im || !im.complete || !im.naturalWidth) return null; if (tinted[r.plate]) return tinted[r.plate];
    var c = document.createElement('canvas'), x; c.width = im.naturalWidth; c.height = im.naturalHeight; x = c.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = r.shade; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    return (tinted[r.plate] = c);
  }
  function figure(r, at, t, moving, rim) {
    var foot = proj(r, [at[0], 0, at[1]]), head = proj(r, [at[0], 1.8, at[1]]), s = toScreen(foot), h = (foot.y - head.y) * rect.h, bob = moving ? Math.abs(Math.sin(t * 7)) * h * 0.02 : 0, sw = moving ? Math.sin(t * 7) * h * 0.035 : 0;
    var x = s[0], y = s[1] - bob;
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(x, s[1], h * 0.2, h * 0.035, 0, 0, 7); g.fill();
    function body(col, grow) {
      var u = h, w = grow;
      g.fillStyle = col; g.beginPath();                       // coat: shoulders, waist, a skirt that flares to the knee
      g.moveTo(x - u * 0.045, y - u * 0.83); g.quadraticCurveTo(x - u * 0.15 - w, y - u * 0.82, x - u * 0.155 - w, y - u * 0.72);
      g.lineTo(x - u * 0.17 - w, y - u * 0.47); g.lineTo(x - u * 0.125 - w, y - u * 0.46); g.lineTo(x - u * 0.15 - w, y - u * 0.26);
      g.lineTo(x + u * 0.15 + w, y - u * 0.26); g.lineTo(x + u * 0.125 + w, y - u * 0.46); g.lineTo(x + u * 0.17 + w, y - u * 0.47);
      g.lineTo(x + u * 0.155 + w, y - u * 0.72); g.quadraticCurveTo(x + u * 0.15 + w, y - u * 0.82, x + u * 0.045, y - u * 0.83); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x - u * 0.095 - w + sw, y - u * 0.28); g.lineTo(x - u * 0.015 + sw, y - u * 0.28); g.lineTo(x - u * 0.02 + sw, y); g.lineTo(x - u * 0.085 - w + sw, y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + u * 0.015 - sw, y - u * 0.28); g.lineTo(x + u * 0.095 + w - sw, y - u * 0.28); g.lineTo(x + u * 0.085 + w - sw, y); g.lineTo(x + u * 0.02 - sw, y); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(x, y - u * 0.915, u * 0.062 + w, u * 0.075 + w, 0, 0, 7); g.fill(); g.fillRect(x - u * 0.028, y - u * 0.86, u * 0.056, u * 0.05);
    }
    var kn = !rim && knight(r);
    if (kn) { var kh = h * 1.16, kw = kh * kn.width / kn.height, lean = moving ? Math.sin(t * 7) * 0.03 : 0; g.save(); g.translate(x, y + kh * 0.012); g.transform(1, 0, lean, 1, 0, 0); g.drawImage(kn, -kw / 2, -kh, kw, kh); g.restore(); return; }
    if (rim) body(rim, Math.max(1, h * 0.012));
    body(rim ? '#060404' : '#171013', 0);
  }
  Pt.draw = function () {
    var G = B.G, J = B.jour, k = J.at, r = Pt.ROOM[k], img = imgs[r.plate], hot = B.near(), t = G.t, i;
    // the painting, whole, in the middle; beyond its edge it runs out into the dark
    var sc = Math.min(Math.max(VW / IW, VH / IH), Math.min(VW / IW, VH / IH) * 1.22); rect.w = IW * sc; rect.h = IH * sc; rect.x = (VW - rect.w) / 2; rect.y = (VH - rect.h) / 2;
    g.fillStyle = '#050505'; g.fillRect(0, 0, VW, VH);
    if (img.complete && img.naturalWidth) {
      g.drawImage(img, rect.x, rect.y, rect.w, rect.h);
      var e, fw = rect.w * 0.07, fh = rect.h * 0.05;             // where the painting stops short of the screen, its edge sinks into the dark
      if (rect.x > 1) { e = g.createLinearGradient(rect.x, 0, rect.x + fw, 0); e.addColorStop(0, 'rgba(5,5,5,1)'); e.addColorStop(1, 'rgba(5,5,5,0)'); g.fillStyle = e; g.fillRect(rect.x - 1, rect.y, fw + 1, rect.h);
        e = g.createLinearGradient(rect.x + rect.w, 0, rect.x + rect.w - fw, 0); e.addColorStop(0, 'rgba(5,5,5,1)'); e.addColorStop(1, 'rgba(5,5,5,0)'); g.fillStyle = e; g.fillRect(rect.x + rect.w - fw, rect.y, fw + 1, rect.h); }
      if (rect.y > 1) { e = g.createLinearGradient(0, rect.y, 0, rect.y + fh); e.addColorStop(0, 'rgba(5,5,5,1)'); e.addColorStop(1, 'rgba(5,5,5,0)'); g.fillStyle = e; g.fillRect(rect.x, rect.y - 1, rect.w, fh + 1);
        e = g.createLinearGradient(0, rect.y + rect.h, 0, rect.y + rect.h - fh); e.addColorStop(0, 'rgba(5,5,5,1)'); e.addColorStop(1, 'rgba(5,5,5,0)'); g.fillStyle = e; g.fillRect(rect.x, rect.y + rect.h - fh, rect.w, fh + 1); }
    }
    // openings
    J.doors().forEach(function (d) {
      var c = r.doors[d.to], on = hot === d, ik = d.to === B.OUT ? '#d8d2c0' : A.ink(B.world.P[d.to].y); if (!c) return;
      if (c.back) {            // the way behind you: its light lies on the floor at your feet
        var cx = rect.x + rect.w / 2, by = Math.min(VH, rect.y + rect.h), gl = g.createRadialGradient(cx, by + 20, 4, cx, by + 20, rect.w * 0.42);
        gl.addColorStop(0, ha(ik, on ? 0.5 : 0.2)); gl.addColorStop(1, ha(ik, 0)); g.fillStyle = gl; g.fillRect(rect.x, by - rect.w * 0.42, rect.w, rect.w * 0.42); return;
      }
      c.quads.forEach(function (q) {
        if (c.lit) {
          if (c.hole) { path(r, q); g.fillStyle = '#000'; g.fill(); g.strokeStyle = ha(ik, on ? 0.95 : 0.45); g.lineWidth = 1.5; g.stroke(); }
          else { var b = box(r, q), a0 = toScreen({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }), rad = (b[3] - b[1]) * rect.h * 1.6, gw = g.createRadialGradient(a0[0], a0[1], 1, a0[0], a0[1], rad);
            gw.addColorStop(0, ha(ik, (on ? 0.5 : 0.28) * (c.faint ? 0.6 : 1))); gw.addColorStop(1, ha(ik, 0)); g.fillStyle = gw; g.fillRect(a0[0] - rad, a0[1] - rad, rad * 2, rad * 2);
            path(r, q); g.fillStyle = ha(ik, (on ? 1 : 0.82) * (c.faint ? 0.5 : 1)); g.fill(); }
        } else if (on) { path(r, q); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill(); g.restore(); g.strokeStyle = ha(r.ink, 0.9); g.lineWidth = 1.5; g.stroke(); }
      });
    });
    if (G.goal && !G.goal.door && G.goal.w) { var m2 = toScreen(proj(r, [G.goal.w[0], 0, G.goal.w[1]])); g.fillStyle = ha(r.ink, 0.5); g.beginPath(); g.ellipse(m2[0], m2[1], 7, 2, 0, 0, 7); g.fill(); }
    // him, once he has shown himself: waiting by the opening he bets on
    if (J.heWaits()) { var hs = Pt.stand(k, J.bet.door.to); if (hs) figure(r, [hs[0] + 1.1, Math.max(r.bounds[2], hs[1] - 0.4)], t, false, A.RED); }
    figure(r, G.w, G.walk, Math.abs(G.vx) > 0, null);
  };
})(window.B = window.B || {});
