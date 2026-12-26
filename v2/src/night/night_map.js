// SHOW ME MY RIVAL 2.0 - the fortress as a picture (scene 'nmap', and the title 'title'). The picture is 270 wide and is laid under the
// engine's 180 wide buffer (E.under), so its pixels are finer than the text's. R.NightMap.paint(state) paints it once for a state:
//   { rooms: { nave: 'new'|'lamp'|'dark'|'ajar', kiln: ... }, open: ['kiln'], at: {x,y} | null, names: true }
(function (R) {
  'use strict';
  var M = R.NightMap = { W: 270, H: 375 }, IM = {}, cv = null, c = null, RM = { nave: [12, 171], kiln: [84, 262] }, E, T;
  var CELLS = [['BELL TOWER', 12, 80], ['DRAUGHT', 84, 80], ['BLOOD MOON', 190, 80], ['NAVE', 12, 171], ['FEAST', 84, 171], ['STAGE', 190, 171], ['WAKE', 12, 262], ['KILN', 84, 262], ['LEAK', 190, 262]];
  var PATH = { 'nave-kiln': [[46, 232], [160, 232], [160, 323], [118, 323]], 'kiln-nave': [[118, 323], [160, 323], [160, 232], [46, 232]], 'nave-out': [[46, 232], [-20, 232]], 'kiln-out': [[118, 323], [160, 323], [160, 232], [-20, 232]] };
  M.load = function () { if (IM.base) return; var k, D = R.NightMapData; for (k in D) { IM[k] = new Image(); IM[k].src = D[k]; } };
  M.ready = function () { return !!(IM.base && IM.base.complete && IM.base.width); };
  M.paint = function (s, t) {
    var i, q, k, w; if (!cv) { cv = document.createElement('canvas'); cv.width = M.W; cv.height = M.H; c = cv.getContext('2d'); }
    if (!M.ready()) { c.fillStyle = '#05070d'; c.fillRect(0, 0, M.W, M.H); return cv; }
    c.drawImage(IM.base, 0, 0);
    for (k in RM) if (s.rooms[k]) c.drawImage(IM[k + '_' + s.rooms[k]], RM[k][0], RM[k][1]);
    if (s.names) for (i = 0; i < CELLS.length; i++) { q = CELLS[i]; k = q[0].toLowerCase(); w = R.Font.width(q[0]); R.Font.draw(c, q[0], q[1] + Math.round((68 - w) / 2), q[2] + 67, s.open.indexOf(k) >= 0 ? 22 : s.rooms[k] ? 10 : 6); }
    for (i = 0; i < s.open.length; i++) if (RM[s.open[i]]) { q = RM[s.open[i]]; k = Math.floor((t || 0) * 3) & 1; frame(q[0], q[1], 68, 64, k ? 23 : 22); }
    if (s.open.indexOf('out') >= 0) { k = Math.floor((t || 0) * 3) & 1; frame(0, 203, 9, 32, k ? 23 : 22); }
    if (s.at) { w = Math.floor((t || 0) * 5) & 1; c.save(); if (s.back) { c.translate(Math.round(s.at.x) * 2, 0); c.scale(-1, 1); } c.drawImage(IM.you, Math.round(s.at.x) - 16, Math.round(s.at.y) - 32 - (s.walk ? w : 0)); c.restore(); }
    return cv;
  };
  function frame(x, y, w, h, col) { c.fillStyle = R.Pal.hex[col]; c.fillRect(x - 1, y - 1, w + 2, 2); c.fillRect(x - 1, y + h - 1, w + 2, 2); c.fillRect(x - 1, y - 1, 2, h + 2); c.fillRect(x + w - 1, y - 1, 2, h + 2); }
  // lays it under the buffer, its top at y (engine pixels)
  M.under = function (g, y, dim) { g.clearRect(0, y, 180, 250); R.Engine.under = function (x, ox, oy, k) { x.save(); x.imageSmoothingEnabled = (180 * k) % 270 !== 0; x.drawImage(cv, ox, oy + y * k, 180 * k, 250 * k); if (dim) { x.globalAlpha = dim; x.fillStyle = '#05070d'; x.fillRect(ox, oy + y * k, 180 * k, 250 * k); } x.restore(); }; };

  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n) { try { R.Audio.music(n, 1.2); } catch (e) { /* silent */ } }
  function button(g, b, down) { R.NightUI.box(g, b.x, b.y + (down ? 1 : 0), b.w, b.h, down ? 1 : 10, down ? 10 : 1); T(g, b.s, b.x + (b.w >> 1), b.y + (b.h >> 1) - 3 + (down ? 1 : 0), down ? 10 : 1, 'center'); }
  function hitB(bs, x, y) { for (var i = 0; i < bs.length; i++) if (x >= bs[i].x && x < bs[i].x + bs[i].w && y >= bs[i].y - 2 && y < bs[i].y + bs[i].h + 2) return bs[i].id; return null; }
  M.button = button; M.hitB = hitB;

  // ------------------------------------------------------------------ the map between two fights
  var sc = {
    enter: function (o) {
      E = R.Engine; T = R.NightUI.T; M.load(); sc.o = o; sc.t = 0; sc.line = o.line; sc.gone = null; sc.pressed = null; sc.s = { rooms: o.rooms, open: o.open.slice(), at: { x: o.from === 'kiln' ? 118 : 46, y: o.from === 'kiln' ? 323 : 232 }, names: true, back: false, walk: false }; music(o.music || 'bonfire');
      sc.top = Math.max(E.safe.top || 0, 0); if (E.H - sc.top > 345) sc.top += Math.min(16, (E.H - sc.top - 345) >> 1);
      var y = E.H - 22 - Math.min(8, E.safe.bottom || 0), n = o.go.length, w = Math.floor((174 - (n - 1) * 4) / n); sc.bs = o.go.map(function (q, i) { return { id: q.id, s: q.s, x: 3 + i * (w + 4), y: y, w: w, h: 18 }; });
    },
    update: function (dt) { sc.t += dt; },
    draw: function (g) {
      var i, y = sc.top + 252, ls, f = sc.o.file || []; R.D.rect(g, 0, 0, 180, E.H, 1); M.paint(sc.s, sc.t); M.under(g, sc.top);
      ls = R.Font.wrap(sc.line, 172); for (i = 0; i < ls.length && y < sc.bs[0].y - 9; i++, y += 9) T(g, ls[i], 90, y, 10, 'center');
      y += 3; for (i = 0; i < f.length; i++) { if (y > sc.bs[0].y - 9) break; T(g, f[i], 90, y, i ? 22 : 6, 'center'); y += 9; }
      if (!sc.gone) for (i = 0; i < sc.bs.length; i++) button(g, sc.bs[i], sc.pressed === sc.bs[i].id);
    },
    at: function (x, y) {
      var h = hitB(sc.bs, x, y), mx = x * 1.5, my = (y - sc.top) * 1.5, i, q; if (h || sc.gone) return h;
      for (i = 0; i < CELLS.length; i++) { q = CELLS[i]; if (mx >= q[1] && mx < q[1] + 68 && my >= q[2] && my < q[2] + 77) return q[0].toLowerCase(); }
      return mx < 12 && my > 195 && my < 240 ? 'out' : null;
    },
    down: function (x, y) { sc.pressed = sc.at(x, y); },
    up: function (x, y) { var k = sc.at(x, y), p = sc.pressed; sc.pressed = null; if (!k || k !== p || sc.gone) return; if (sc.s.open.indexOf(k) >= 0) sc.leave(k); else { sfx('clank', 0.7, 0.6); sc.line = k === 'nave' ? 'YOU COME FROM THERE.' : 'NAILED SHUT. THIS ROOM IS NOT BUILT YET.'; } },
    key: function (k) { var i = +k - 1; if (sc.gone) return; if (sc.bs[i]) sc.leave(sc.bs[i].id); else if (sc.bs.length === 1) sc.leave(sc.bs[0].id); },
    leave: function (k) {
      var pa = PATH[sc.o.from + '-' + k]; sc.gone = k; sc.s.open = []; sfx('select');
      E.co(function* () { var i, a, b, d, t, n = 0; sc.s.walk = true; for (i = 0; i + 1 < pa.length; i++) { a = pa[i]; b = pa[i + 1]; d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); sc.s.back = b[0] < a[0]; for (t = 0; t < d; t += 2.6) { sc.s.at.x = a[0] + (b[0] - a[0]) * t / d; sc.s.at.y = a[1] + (b[1] - a[1]) * t / d; if (n++ % 12 === 0) sfx('step', 0.7 + (n % 24 ? 0.08 : 0), 0.6); yield 0.016; } } sc.o.done(k); });
    }
  };

  // ------------------------------------------------------------------ the title
  var ti = {
    enter: function (o) { E = R.Engine; T = R.NightUI.T; M.load(); ti.t = 0; ti.pressed = null; ti.o = o; music('title'); ti.make(); },
    make: function () { var y = E.H - 24 - Math.min(8, E.safe.bottom || 0), m = R.Save.data.settings.muted; ti.bs = [{ id: 'go', s: ti.o.goon ? 'GO ON' : 'GO IN', x: 3, y: y - 24, w: 174, h: 21 }, { id: 'mute', s: m ? 'SOUND: OFF' : 'SOUND: ON', x: ti.o.goon ? 92 : 3, y: y, w: ti.o.goon ? 85 : 174, h: 18 }]; if (ti.o.goon) ti.bs.push({ id: 'new', s: 'FIRST NIGHT', x: 3, y: y, w: 85, h: 18 }); },
    update: function (dt) { ti.t += dt; },
    draw: function (g) {
      var by = ti.bs[0].y, st = E.safe.top || 0, top = Math.max(st + 4, by - 254), i, ly = Math.max(st + 6, Math.min(top + 10, Math.round((top + st) / 2) - 4)); R.D.rect(g, 0, 0, 180, E.H, 1); M.paint({ rooms: ti.o.rooms, open: [], at: null, names: false }, ti.t); M.under(g, top, 0);
      R.D.rect(g, 24, ly - 3, 132, 36, 1); T(g, 'SHOW ME', 90, ly, 10, 'center', 2); T(g, 'MY RIVAL', 90, ly + 17, 18, 'center', 2);
      for (i = 0; i < ti.bs.length; i++) button(g, ti.bs[i], ti.pressed === ti.bs[i].id);
    },
    down: function (x, y) { ti.pressed = hitB(ti.bs, x, y); },
    up: function (x, y) { var k = hitB(ti.bs, x, y), p = ti.pressed; ti.pressed = null; if (k && k === p) ti.press(k); else if (!k && x > 126 && y < ti.bs[0].y - 150) { E.debug = !E.debug; sfx('tick'); } },      // a tap on the moon: pictures a second, on the screen
    key: function (k) { ti.press(k === 'n' && ti.o.goon ? 'new' : 'go'); },
    press: function (k) { sfx('select'); if (k === 'mute') { var s = R.Save.data.settings; s.muted = !s.muted; R.NightGame.mute(); R.Save.commit(); ti.make(); return; } ti.o.done(k); }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nmap = sc; R.Scenes.title = ti;
})(globalThis.RIVAL = globalThis.RIVAL || {});
