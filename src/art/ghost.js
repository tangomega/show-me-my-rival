// SHOW ME MY RIVAL - the look of the Rival that came back (fight 4): drained cloth, a torn cloak, six open wounds in the
// colours of the blows that made them, eyes like embers. The Rival drawn with the mask 'ghost' gets this look, wherever it
// is drawn (mirrored, upside down). The scene (src/scenes/_ghost.js) owns the look object.
// The fine body of the same Rival, for rooms drawn through the lens, is src/art/body7_r1g.js: it reads the same look object
// (actor.glook). What is painted here is the stand-in for a page without it.
// Everything baked goes into the slots of one canvas, reused in a ring.
(function (R) {
  'use strict';

  var Pix = R.Pix, base = R.Art.fighter, cur = null, clock = 0;
  var DEEP = { S: 18, G: 27, F: 29, B: 16 }, LIT = { S: 19, G: 28, F: 30, B: 17 }, HOT = { S: 21, G: 10, F: 10, B: 19 };
  // The Rival's reds and greys, with the blood gone out of them. Steel and porcelain stay: the stance is read off them.
  var SKIN = { 16: 2, 17: 3, 18: 5, 4: 2, 5: 3, 6: 4, 11: 8, 25: 6, 24: 4 };
  // Where wound n sits: how far down from the head (0..1 of the cloth), and how far towards the back (px). The sixth is the mask.
  var SPOT = [[0.95, 5], [0.74, -4], [0.66, 4], [0.45, -3], [0.36, 4], null];
  // A wound's own pixels: [x, y, 0 deep | 1 lit | 2 the core, which burns].
  var SHAPE = {
    S: [[3, -3, 1], [2, -2, 1], [1, -1, 2], [0, 0, 2], [-1, 1, 2], [-2, 2, 1], [-3, 3, 1], [3, -2, 0], [2, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 2, 0], [-2, 3, 0]],
    G: [[0, 0, 2], [-1, 0, 2], [1, 0, 2], [0, -1, 1], [0, 1, 1], [-1, -1, 1], [1, 1, 1], [1, -1, 0], [-1, 1, 0], [2, -2, 1], [-2, -2, 1], [2, 2, 1], [-2, 2, 0], [3, 0, 0], [-3, 0, 0]],
    F: [[0, 0, 2], [-1, -1, 1], [1, 1, 1], [1, -1, 1], [-1, 1, 1], [2, 2, 1], [-2, -2, 1], [2, -2, 1], [-2, 2, 1], [0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0]],
    B: [[0, 0, 2], [-1, 0, 1], [1, 0, 1], [0, 1, 1], [-1, 1, 1], [0, 2, 1], [1, 1, 1], [1, 2, 0], [0, 3, 1], [0, 4, 2], [-1, 2, 0], [1, 3, 1], [0, -1, 0]]
  };
  function hex(i) { return R.Pal.hex[i]; }

  // ---------------------------------------------------------------- one frame: the body, and where things are on it
  var ids = 0;                                 // body data per frame, kept on the clip: { id, img, eyes, hx, hy, at: six anchors }
  function data(who, name, f) {
    var a = R.Art.anim(who, name), row = a.gd || (a.gd = []), d = row[f], src, bl, img, w, h, x, y, i, c, n, best, q, bx, by, ux, uy, L, t, tx, ty, u, cx, cy;
    if (d) return d;
    src = R.Art.frameImg(who, name, f, 'porcelain'); w = src.w; h = src.h;
    d = row[f] = { id: ids++, img: null, eyes: [], hx: 0, hy: 0, face: false, at: [], w: w, h: h };
    bl = R.Art.frameImg(who, name, f, 'blank');      // the eyes are what the blank mask lacks
    for (i = n = bx = by = 0; i < src.d.length; i++) if (src.d[i] === 1 && bl.d[i] !== 1) { x = i % w; y = i / w | 0; d.eyes.push(x, y); bx += x; by += y; n++; }
    if (n) { d.face = true; d.hx = Math.round(bx / n); d.hy = Math.round(by / n) + 1; }
    function cloth(x, y) { c = Pix.get(src, x, y); return c >= 16 && c <= 18 && !(d.face && Math.abs(x - d.hx) < 5 && Math.abs(y - d.hy) < 6 && c === 18 && Pix.get(bl, x, y) !== 18); }
    for (n = bx = by = 0, best = h, y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (cloth(x, y)) { if (y < best) { best = y; cx = x; } n++; bx += x; by += y; }
    }
    if (n) { bx /= n; by /= n; }
    if (!d.face) { d.hx = n ? cx : w >> 1; d.hy = n ? best : h - 30; }
    ux = bx - d.hx; uy = by - d.hy; L = Math.sqrt(ux * ux + uy * uy) || 1; ux /= L; uy /= L;
    for (L = 1, y = 0; y < h; y++) for (x = 0; x < w; x++) if (cloth(x, y)) { u = (x - d.hx) * ux + (y - d.hy) * uy; if (u > L) L = u; }
    for (i = 0; i < 5; i++) {                  // the nearest cloth to the spot, clear of the wounds before it
      t = SPOT[i]; tx = d.hx + ux * L * t[0] - uy * t[1]; ty = d.hy + uy * L * t[0] + ux * t[1]; best = 1e9; q = null;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (cloth(x, y)) {
        u = (x - tx) * (x - tx) + (y - ty) * (y - ty);
        for (n = 0; n < i; n++) { c = d.at[n]; if (c) { cx = Math.abs(c[0] - x) + Math.abs(c[1] - y); if (cx < 7) u += (7 - cx) * 14; } }
        if (u < best) { best = u; q = [x, y]; }
      }
      d.at.push(q);
    }
    d.at.push(d.face ? [d.hx, d.hy] : null);
    // the body: drained, and the cloak in strips
    img = Pix.make(w, h);
    for (i = 0; i < src.d.length; i++) { c = src.d[i]; img.d[i] = SKIN[c] === undefined ? c : SKIN[c]; }
    for (i = 0; i < src.d.length; i++) if (src.d[i] === 18 && bl.d[i] !== 18) img.d[i] = 1;     // the painted smile has gone black
    for (x = 0; x < w; x++) {
      n = [0, 5, 2, 0, 7, 3, 1][(x * 3 + (x >> 2)) % 7];
      for (y = h - 1; y > 1 && !src.d[y * w + x]; y--);
      if (src.d[y * w + x] === 1) y--;
      if (cloth(x, y)) for (i = -1; i < n; i++) if (i < 0 || cloth(x, y - i)) Pix.set(img, x, y - i, 0);
    }
    d.img = img;
    return d;
  }
  // The wounds of this look on that frame: flat [x, y, tone] lists, only where there is a body to wound.
  function wounds(look, d) {
    var o = look.w[d.id], i, j, s, a, l, x, y, c;
    if (o) return o;
    o = look.w[d.id] = [];
    for (i = 0; i < 6; i++) {
      l = []; a = d.at[i]; o.push(l); if (!a) continue;
      s = SHAPE[look.scars[i]];
      for (j = 0; j < s.length; j++) { x = a[0] + s[j][0]; y = a[1] + s[j][1]; c = Pix.get(d.img, x, y); if (c && c !== 9 && (c !== 1 || i === 5 || s[j][2])) l.push(x, y, s[j][2]); }
    }
    return o;
  }

  // ---------------------------------------------------------------- the canvas: 96 slots of 144 x 72
  var SW = 144, SH = 72, COLS = 8, N = 96, AT = null, AG = null, slot = {}, slotOf = function (key) { var n = slot[key]; return n === undefined ? -1 : n; }, owner = [], next = 0;
  function bake(key, img) {                    // -> slot number
    var id;
    if (!AT) { AT = document.createElement('canvas'); AT.width = SW * COLS; AT.height = SH * N / COLS; AG = AT.getContext('2d'); }
    next = (next + 1) % N; if (owner[next] !== undefined) delete slot[owner[next]];
    owner[next] = key; slot[key] = next;
    id = AG.createImageData(SW, SH); if (id.data && id.data.set) id.data.set(Pix.toRGBA(Pix.blit(Pix.make(SW, SH), img, 0, 0), 1).data);
    AG.putImageData(id, (next % COLS) * SW, (next / COLS | 0) * SH);
    return next;
  }
  function blit(g, n, sx, sy, w, h, x, y) { if (w > 0 && h > 0) g.drawImage(AT, (n % COLS) * SW + sx, (n / COLS | 0) * SH + sy, w, h, x, y, w, h); }
  // keys: frame id * 80, + 0 the body, + colour * 2 (+ 1 dithered) a flat shape, + 64..69 its pieces
  function body(d) { var n = slotOf(d.id * 80); return n < 0 ? bake(d.id * 80, d.img) : n; }
  // a flat shape of the frame in one colour; dith: every other pixel
  function shade(d, col, dith) {
    var k = d.id * 80 + col * 2 + (dith ? 1 : 0), n = slotOf(k), o, i;
    if (n >= 0) return n;
    o = Pix.solid(d.img, col); if (dith) for (i = 0; i < o.d.length; i++) if ((i % o.w + (i / o.w | 0)) & 1) o.d[i] = 0;
    return bake(k, o);
  }
  // The frame cut along its wounds: piece n is everything nearer to wound n than to the others, with a ragged edge.
  // -> [{ img, low: its lowest row }]
  function split(who, name, f) {
    var d = data(who, name, f), out = [], x, y, i, a, b, m, q;
    if (d.cut) return d.cut;
    for (i = 0; i < 6; i++) out.push({ img: Pix.make(d.w, d.h), low: 0 });
    for (y = 0; y < d.h; y++) for (x = 0; x < d.w; x++) {
      if (!d.img.d[y * d.w + x]) continue;
      for (m = 1e9, b = 0, i = 0; i < 6; i++) if ((a = d.at[i])) { q = i === 5 ? 0.75 : 1; q *= Math.abs(a[0] - x) + Math.abs(a[1] - y) + ((x * 5 + y * 3 + i) % 4) * 0.7; if (q < m) { m = q; b = i; } }
      out[b].img.d[y * d.w + x] = d.img.d[y * d.w + x]; out[b].low = y;
    }
    for (b = 0; b < 6; b++) for (q = out[b].img, y = 0; y < d.h; y++) for (x = 0; x < d.w; x++) {      // the cut edge smoulders, the rest gets a pale rim
      if (!(m = Pix.get(q, x, y))) continue;
      a = (Pix.get(d.img, x + 1, y) && !Pix.get(q, x + 1, y)) || (Pix.get(d.img, x, y + 1) && !Pix.get(q, x, y + 1));
      if (a && ((x + y) & 1)) Pix.set(q, x, y, 20); else if (m === 1 && b < 5) Pix.set(q, x, y, 5);
    }
    return (d.cut = out);
  }

  // ---------------------------------------------------------------- drawing
  // eyes: heat 0..1 follows its health. White and streaming when whole, a red spark that gutters when nearly gone.
  function drawEyes(g, d, look, dx, dy) {
    var e = look.eyes, i, x, y, h = look.heat, c0 = h > 0.6 ? 23 : h > 0.3 ? 22 : 19, c1 = h > 0.6 ? 21 : h > 0.3 ? 20 : 18, n, j;
    if (e <= 0 || !d.eyes.length || (h <= 0.3 && Math.sin(clock * 23) + Math.sin(clock * 7.3) > 1.1)) return;
    x = d.hx + dx; y = d.eyes[1] + dy;
    if (h > 0.1) {                             // a glow over each eye, dark between them
      g.globalAlpha = 0.55 + 0.2 * Math.sin(clock * 9); g.fillStyle = hex(c1);
      for (i = 0; i < d.eyes.length; i += 2) { g.fillRect(d.eyes[i] + dx, d.eyes[i + 1] + dy - 1, 1, 1); if (h > 0.3) g.fillRect(d.eyes[i] + dx, d.eyes[i + 1] + dy + 1, 1, 1); }
      g.globalAlpha = 1;
    }
    n = Math.round(2 + h * 7);                 // the flame runs back over the head
    g.fillStyle = hex(c1);
    for (j = 2; j < n + 3; j++) { i = Math.floor(clock * 14 + j * 0.4); if (j > 5 && (i & 1)) continue; g.fillRect(x - j - 1, y - 1 - (j * j * 0.09 | 0) + (Math.sin(clock * 11 - j * 0.9) > 0.3 ? -1 : 0), 1, 1); }
    g.fillStyle = hex(c0);
    for (i = 0; i < d.eyes.length; i += 2) g.fillRect(d.eyes[i] + dx, d.eyes[i + 1] + dy, 1, 1);
  }
  // One wound. It pulses; a burning one shows its core, and what runs out of it.
  function drawWound(g, look, l, a, i, dx, dy, slipY, slipX) {
    var b = look.scars[i], hot = look.flash[i] > 0, burn = i < look.burn, beat = Math.sin(clock * (burn ? 7 : 3) - i * 1.05) > 0.2, t, j, x, y, c, lc = -1;
    if (i >= look.lit || !l.length) return;
    for (t = 0; t < 3; t++) {
      c = hot ? 23 : t === 0 ? DEEP[b] : t === 1 ? LIT[b] : (burn ? (beat ? 23 : HOT[b]) : beat ? HOT[b] : LIT[b]);
      if (c !== lc) { g.fillStyle = hex(c); lc = c; }
      for (j = 0; j < l.length; j += 3) if (l[j + 2] === t) { y = l[j + 1]; g.fillRect(l[j] + dx + (y < slipY ? slipX : 0), y + dy, 1, 1); }
    }
    if (hot || burn) {                         // it leaks: sparks fall up from the blade wounds, blood falls down
      g.fillStyle = hex(hot ? 23 : LIT[b]);
      for (j = 0; j < 3; j++) { t = (clock * (b === 'B' ? 1.6 : 1.1) + j * 0.37 + i * 0.21) % 1; x = a[0] + ((i * 3 + j * 5) % 5) - 2; y = a[1] + (b === 'B' ? 3 + t * t * 16 : -2 - t * 12); if (t < 0.85) g.fillRect(Math.round(x + dx + (b === 'F' ? Math.sin(t * 9 + j) * 3 : 0)), Math.round(y + dy), 1, b === 'B' ? 2 : 1); }
    }
  }
  function begin(g, d, x, y, flip) {
    g.save();
    if (flip) { g.translate(Math.round(x) + (d.w >> 1), Math.round(y) - d.h); g.scale(-1, 1); } else g.translate(Math.round(x) - (d.w >> 1), Math.round(y) - d.h);
  }
  function drawGhost(g, who, name, frame, x, y, opts) {
    var L = cur, a = R.Art.anim(who, name), d, w, n, i, q, al = opts.alpha === undefined ? 1 : opts.alpha, dir = opts.flip ? 1 : -1, s, sx, A = L.actor, h, x0, y0;
    if (!a) { name = 'idle'; a = R.Art.anim(who, name); }
    frame = Math.max(0, Math.min(a.n - 1, frame | 0));
    if (L.pieces) { drawPieces(g, L, x, y, opts.flip); return; }
    x0 = x - A.x; y0 = y - A.y; h = L.hold;     // from the world to this canvas
    if (name === A.clip) {
      if (L.due || !h.name || h.who !== who) { h.who = who; h.name = name; h.f = frame; h.x = A.x; h.y = A.y; h.flip = opts.flip; L.due = false; }
      else if (!L.free) { name = h.name; frame = h.f; }
    }
    if (!L.free) { x = x0 + h.x; y = y0 + h.y; }                          // it moves in steps, not in a flow
    if (L.dim < 1 && al > 0.02) al = 1;
    if (al <= 0.02) return;
    d = data(who, name, frame); w = wounds(L, d);
    if (al < 1) g.globalAlpha = al;
    if (L.dim >= 1 && al === 1) for (i = L.shades.length - 1; i >= 0; i--) {       // what it was a moment ago, still coming after it
      q = L.shades[i]; if (!q.on || q.who !== who) continue;
      s = data(q.who, q.name, q.f); n = Math.abs(q.x - A.x) + Math.abs(q.y - A.y) > 7 ? q.col : i ? 5 : 7; n = shade(s, n, true);       // its colours when it moves, ash when it stands
      begin(g, s, x0 + q.x + dir * (3 + i * 3 + (Math.sin(clock * 2.3 + i) > 0 ? 1 : 0)), y0 + q.y, q.flip); blit(g, n, 0, 0, s.w, s.h, 0, 0); g.restore();
    }
    n = L.dim >= 1 ? body(d) : shade(d, 1, false);
    sx = L.slip; s = sx ? Math.max(0, Math.min(d.h, d.hy + L.slipAt)) : 0;
    begin(g, d, x, y, opts.flip);
    if (sx) { blit(g, n, 0, 0, d.w, s, sx, 0); blit(g, n, 0, s, d.w, d.h - s, 0, s); } else blit(g, n, 0, 0, d.w, d.h, 0, 0);
    if (al === 1) {
      for (i = 0; i < 6; i++) if (d.at[i]) drawWound(g, L, w[i], d.at[i], i, 0, 0, s, sx);
      drawEyes(g, d, L, sx, 0);
    }
    g.restore();
    if (al < 1) g.globalAlpha = 1;
  }
  // Coming apart. pieces: { who, name, f, list: [{ x, y, max: how far it can fall, on: still there }] }.
  function drawPieces(g, L, x, y, flip) {
    var P = L.pieces, d = data(P.who, P.name, P.f), w = wounds(L, d), k = d.id * 80 + 64, i, q, n;
    begin(g, d, x, y, flip);
    for (i = 0; i < 6; i++) {
      q = P.list[i]; if (!q.on || !d.at[i]) continue;
      n = slotOf(k + i); if (n < 0) n = bake(k + i, split(P.who, P.name, P.f)[i].img);
      blit(g, n, 0, 0, d.w, d.h - Math.max(0, Math.round(q.y)), Math.round(q.x), Math.round(q.y));
      drawWound(g, L, q.y > q.max ? NONE : w[i], d.at[i], i, Math.round(q.x), Math.round(q.y), 0, 0);
      if (i === 5) drawEyes(g, d, L, Math.round(q.x), Math.round(q.y));
    }
    g.restore();
  }
  var NONE = [];

  R.Art.fighter = function (g, who, name, frame, x, y, opts) {
    if (cur && opts && opts.mask === 'ghost' && !opts.white && typeof document !== 'undefined') drawGhost(g, who, name, frame, x, y, opts);
    else base(g, who, name, frame, x, y, opts);
  };
  R.GhostLook = {
    LIT: LIT, DEEP: DEEP, now: function () { return clock; },
    // the six pieces of a body: of the fine one as it stands (actor), or of a frame of the old one
    split: function (who, name, f, actor) { return who === 'r1g' ? R.Ghost7.split(actor) : split(who, name, f); },
    // lit: wounds shown. burn: wounds that have opened again. dim < 1: only a black shape, its wounds and its eyes.
    // actor: the stage's. hold: the pose it shows between two steps. free: no steps (blows must land on time).
    make: function (scars, actor) {
      return { scars: scars, actor: actor, w: {}, lit: 6, burn: 0, flash: [0, 0, 0, 0, 0, 0], eyes: 1, heat: 1, dim: 1, slip: 0, slipAt: 8, hold: { who: '', name: '', f: 0, x: 0, y: 0, flip: false }, due: true, free: false, shades: [], pieces: null };
    },
    use: function (look) { cur = look; },
    tick: function (dt) { clock += dt; }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
