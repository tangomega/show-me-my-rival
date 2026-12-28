// SHOW ME MY RIVAL - the pages on screen (R.ScenePages, DOSSIER.md). Not a scene: the fire lays them out (bonfire.js), a fight
// shows the one that is open (_trials.js), the dossier keeps them all (dossier.js). Rules live in R.Pages, words in R.Text.pages.
(function (R) {
  'use strict';

  var MINI = { S: 'mini_S', G: 'mini_G', F: 'mini_F' }, DARK = { S: 18, G: 27, F: 29 };
  var C = { align: 'center' }, W = 56, H = 46;

  function hex(i) { return R.Pal.hex[i]; }
  function rect(g, c, x, y, w, h) { g.fillStyle = hex(c); g.fillRect(x, y, w, h); }
  var UP = {};                                       // drawn on every frame: the word is made once
  function up(m) { return UP[m] || (UP[m] = R.Text.pages.name(m).toUpperCase()); }
  function answer(m) { return R.LOSES_TO[m]; }

  // A sheet of parchment: torn along the foot, the same way every time (seed). hot: chosen.
  function sheet(g, x, y, w, h, seed, hot, dim) {
    var i, d, c = dim ? 13 : 11;
    rect(g, 1, x, y, w, h - 1);
    if (hot) rect(g, 23, x + 1, y + 1, w - 2, h - 3);
    rect(g, c, x + 2, y + 2, w - 4, h - 6);
    rect(g, dim ? 14 : 10, x + 2, y + 2, w - 4, 1); rect(g, dim ? 14 : 12, x + w - 3, y + 3, 1, h - 7);
    for (i = 0; i < w - 4; i += 3) { d = (i * 7 + seed * 5) % 11 % 4; rect(g, c, x + 2 + i, y + h - 4, Math.min(3, w - 4 - i), d > 2 ? 2 : d > 0 ? 1 : 0); }
    for (i = 0; i < 3; i++) rect(g, 12, x + 5 + (seed * 13 + i * 19) % (w - 10), y + 5 + (seed * 11 + i * 17) % Math.max(1, h - 14), 1 + (i & 1), 1);      // specks
  }
  // Ink: a drop for each, hollow where there is room for more. y: its top; a drop is 5 x 6.
  function drops(g, x, y, n, on, pop) {
    for (var i = 0, a; i < R.Pages.TUNE.INK; i++) {
      a = x + i * 7; rect(g, i < n ? on : 12, a + 2, y, 1, 1); rect(g, i < n ? on : 12, a + 1, y + 1, 3, 1); rect(g, i < n ? on : 12, a, y + 2, 5, 3); rect(g, i < n ? on : 12, a + 1, y + 5, 3, 1);
      if (i >= n) rect(g, 11, a + 1, y + 2, 3, 2); else if (pop) rect(g, 23, a + 1, y + 2, 2, 1);
    }
  }

  // ---------------------------------------------------------------- the fire
  function tiles(l, lean) {
    return l.map(function (p, i) { return { p: p, seed: i * 3 + p.t.charCodeAt(0) + p.m.charCodeAt(0), text: R.Font.wrap(R.Text.pages.line(p, lean), 152).slice(0, 3), x: 0, y: 0, w: W, h: H, oy: 0, shown: false }; });
  }
  function lay(l, y) { var x = (180 - l.length * W - (l.length - 1) * 2) >> 1; l.forEach(function (c, i) { c.x = x + i * (W + 2); c.y = y; }); }
  function card(g, c, x, y, sel, dim) {
    var T = R.Text.pages, p = c.p, w = T.card[p.t];
    sheet(g, x, y, W, H, c.seed, sel, dim);
    R.Font.draw(g, w[0], x + 28, y + 5, 14, C); R.Font.draw(g, w[1], x + 28, y + 13, 1, C);
    R.Font.draw(g, up(p.m), x + 28, y + 23, DARK[p.m], C); rect(g, DARK[p.m], x + 12, y + 31, 32, 1);
    drops(g, x + 18, y + 34, p.ink, 1);
  }
  // P: { list, sel, fly 0..1, gone }. The chosen page flies into the fire at (fx, fy) and burns from the edge.
  function table(g, P, clock, fx, fy) {
    var i, c, x, y, k, w, h;
    for (i = 0; i < P.list.length; i++) {
      c = P.list[i]; if (!c.shown) continue;
      if (i !== P.sel || !P.fly) { card(g, c, c.x, c.y + Math.round(c.oy) - (i === P.sel ? 3 : 0), i === P.sel && (Math.floor(clock * 3) & 1) === 0, false); continue; }
      if (P.gone) continue;
      k = P.fly; w = Math.round(W * (1 - k * 0.75)); h = Math.round(H * (1 - k * 0.75));
      x = Math.round(c.x + 28 + (fx - c.x - 28) * k - w / 2); y = Math.round(c.y + 23 + (fy - c.y - 23) * k - Math.sin(k * 3.14) * 18 - h / 2);
      rect(g, k > 0.6 ? 20 : 1, x - 1, y - 1, w + 2, h + 2); rect(g, k > 0.8 ? 21 : 11, x, y, w, h); for (var j = 3; j < h - 2; j += 4) rect(g, 13, x + 3, y + j, Math.max(1, w - 6 - j % 5), 1);
    }
  }
  function detail(g, c, y, h) {
    var T = R.Text.pages, i, f = y + h - 23;
    sheet(g, 4, y, 172, h, c.seed, false);
    for (i = 0; i < c.text.length; i++) R.Font.draw(g, c.text[i], 12, y + 7 + i * 9, 1);
    rect(g, 12, 12, f - 3, 156, 1);
    R.Font.draw(g, T.seen(c.p), 12, f, 13); R.Font.draw(g, T.kept(up(answer(c.p.m)), c.p.ink), 12, f + 9, 17);
  }

  // ---------------------------------------------------------------- in a fight
  // What the card says the first time a page opens.
  function first(p) { var T = R.Text.pages; return T.first[1](T.when[p.t], T.name(p.m), T.name(p.a), T.name(p.b), p.ink); }
  // The label at the foot of the arena: the habit with its ink, and what follows from it. Settled, it shows what became of it.
  function label(S, L) {
    var o = { p: null, t: 0, how: null, ink: 0, a: '', b: '', out: '' };
    o.open = function (p) { var T = R.Text.pages; S.foot = true; o.p = p; o.t = 0; o.how = null; o.ink = p.ink; o.a = T.when[p.t] + ', YOU ' + up(p.m); o.b = T.so(up(p.a), p.ink); };
    o.shut = function () { if (!o.how) { o.p = null; S.foot = false; } };
    o.close = function (r) {                       // r: R.Pages.note
      if (!o.p) return;
      o.how = r.how; o.t = 0; o.out = R.Text.pages.out[r.how === 'fed' && r.ink >= R.Pages.TUNE.INK ? 'full' : r.how]; o.ink = r.how === 'wrong' ? 0 : r.page.ink;
      if (R.Audio) R.Audio.sfx(r.how === 'fed' ? 'tick' : r.how === 'doubt' ? 'back' : 'seal', { pitch: r.how === 'fed' ? 0.5 : 0.8 });
    };
    o.update = function (dt) { o.t += dt; if (o.how && o.t > 1.5) { o.p = null; o.how = null; S.foot = false; } };
    o.draw = function (g) {
      var p = o.p, y = L.bandY - 24, k, half, i;
      if (!p || (!o.how && !S.input && !S.resolving)) return;
      k = o.how === null ? Math.max(0, 1 - o.t / 0.15) : 0; y += Math.round(k * 10);
      if ((o.how === 'lie' || o.how === 'wrong') && o.t > 0.35) {              // torn in two, and falling
        half = Math.min(9, Math.round((o.t - 0.35) * 30)); i = Math.round((o.t - 0.35) * (o.t - 0.35) * 30); if (o.t > 1.2) return;
        g.save(); g.beginPath(); g.rect(0, y, 88 - half, 40); g.clip(); body(g, 4 - half, y + i); g.restore();
        g.save(); g.beginPath(); g.rect(92 + half, y, 90, 40); g.clip(); body(g, 4 + half, y + (i >> 1)); g.restore();
        R.Font.draw(g, o.out, 90, y - 8, o.how === 'lie' ? 21 : 10, { align: 'center', shadow: 1 });
        return;
      }
      body(g, 4, y);
      if (o.how === 'lie' || o.how === 'wrong') for (i = 0; i < 160 * Math.min(1, o.t / 0.2); i++) rect(g, 18, 10 + i, y + 11 + (i * 7 >> 4) % 3, 1, 2);
    };
    function body(g, x, y) {
      var hot = o.how === 'fed' && o.t < 0.5;
      sheet(g, x, y, 172, 23, 5, false);
      R.Font.draw(g, o.a, x + 6, y + 4, 1);
      drops(g, x + 146, y + 4, o.ink, 1, hot);
      R.Font.draw(g, o.how ? o.out : o.b, x + 6, y + 12, o.how ? (o.how === 'lie' ? 24 : 17) : DARK[o.p.a]);
    }
    return o;
  }

  R.ScenePages = { sheet: sheet, drops: drops, tiles: tiles, lay: lay, card: card, table: table, detail: detail, first: first, label: label, up: up, MINI: MINI, DARK: DARK };
})(globalThis.RIVAL = globalThis.RIVAL || {});
