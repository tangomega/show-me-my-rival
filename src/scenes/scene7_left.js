// SHOW ME MY RIVAL - what the place before left behind (R.Left7, SEVENTH.md "What a place leaves behind"). Rules: R.Altar.left. Not a scene: _stage7.js asks it to draw.
// One thing out of the last place that has come along into this one, and stands or hangs there as long as its rule holds.
//   2 a piece of the storm, under the roof     3 one of paper, before him     5 the bell     6 health on threads     7 a pane, and you in it     11 the beam: all of it askew     12 a drawing of the move that has one stroke
// st.left: a list of { id, n, side, row, move } as R.Altar.lefts has them: one at most, but in the last part of the last stage all that there were. Everything here is whole pixels.
(function (R) {
  'use strict';
  var CLIP = { S: 'strike', G: 'deflect', F: 'thrust' };
  var BELL = ['.....yy.....', '....yyyy....', '...yttttb...', '..ytttttbb..', '..ytttttbb..', '..ytttttbb..', '.yttttttbbb.', '.yttttttbbb.', 'yttttttttbbb', 'yyyyyyyyyybb', '.kkkkkkkkkk.', '.....rr.....'];
  var HEART = ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], INK = { y: 23, t: 21, b: 22, k: 1, r: 19, w: 23 };
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, me = K.actor(P.who, 0, false), torn = null, swing = 0, had = null;
    function box(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(Math.round(x), Math.round(y), w, h); }
    function art(g, l, x, y, k) { var i, j, c; for (i = 0; i < l.length; i++) for (j = 0; j < l[i].length; j++) if ((c = l[i].charAt(j)) !== '.') box(g, INK[c], x + j * k, y + i * k, k, k); }
    function hides() { return st.scene || st.busy && st.long; }
    var NONE = [];
    function here() { return st.left || NONE; }
    function find(id) { var a = here(), i; for (i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }      // every frame: no new lists
    function draw(g, ox, fy) { var a = here(), j; if (!hides()) for (j = 0; j < a.length; j++) one(g, ox, fy, a[j]); }                   // behind the two of them
    function one(g, ox, fy, l) {
      var t = st.clock, i, x, y, a, d, n;
      if (l.id === 2) {
        for (i = 0; i < 15; i++) { x = i * 13 - 8; n = 13 + (i * 7) % 9 + Math.round(Math.sin(t * 0.8 + i) * 2); box(g, i & 1 ? 5 : 4, x, fy - 158, 15, 24 + n); box(g, i & 1 ? 6 : 5, x + 2, fy - 137 + n, 10, 3); }
        for (i = 0; i < 16; i++) { x = (i * 37 + Math.floor(t * 40)) % 190 - 5; y = (i * 53 + t * 230) % 120; box(g, 26, x, fy - 122 + y, 1, 6); }
        if ((t * 0.37) % 1 < 0.05) for (x = 120, y = -128, i = 0; i < 9; i++) { n = (i * 5) % 11 - 5; box(g, 28, Math.min(x, x + n), fy + y, Math.abs(n) + 2, 2); x += n; box(g, 23, x, fy + y, 2, 8); y += 7; }
      }
      if (l.id === 5) {
        n = st.act === 2 ? 34 : 90; a = l.n === 0 ? Math.sin(t * 9) * 9 : Math.sin(t * 2.2) * (5 - l.n); x = n + a; y = fy - 118;
        for (i = 0; i < 8; i++) box(g, i & 1 ? 8 : 22, n - 1 + a * i / 8, y - 40 + i * 5, 2, 4);
        art(g, BELL, x - 18, y, 3); if (l.n > 0) { box(g, 1, x - 10, y + 9, 22, 13); R.Font.draw(g, 'IN ' + l.n, x + 1, y + 12, 23, { align: 'center' }); } if (l.n === 0 && Math.floor(t * 8) & 1) { for (i = 0; i < 3; i++) { box(g, 19, x - 30 - i * 7, y + 12 - i * 3, 2, 14 + i * 6); box(g, 19, x + 28 + i * 7, y + 12 - i * 3, 2, 14 + i * 6); } }
      }
      if (l.id === 6) for (i = 0; i < R.Altar.TUNE.LEFT.POT; i++) {
        d = l.side && l.row ? (l.side === 'p' ? P : V).x - ox : 90; n = !!find(5); x = 90 + (i - 1) * (n ? 40 : 22) + (d - 90) * 0.35 + Math.sin(t * 1.3 + i * 2) * 2; y = fy - 92 - (i & 1) * (n ? -34 : 9) + (l.row ? 10 : 0);
        box(g, 9, x, y - 60, 1, 60); art(g, HEART, x - 7, y, 2);
      }
      if (l.id === 7 && l.move) {
        d = V.x < P.x ? 1 : -1; x = Math.max(16, Math.min(164, Math.round(P.x - ox + d * 34))); y = fy - 62;
        box(g, 1, x - 15, y, 30, 62); box(g, 28, x - 15, y, 30, 1); box(g, 28, x - 15, y, 1, 62); box(g, 28, x + 14, y, 1, 62);
        me.who = P.who; if (me.clip !== CLIP[l.move] || me.was !== l.move) { K.pose(me, CLIP[l.move], 0); me.was = l.move; } n = me.def && me.def.contact > 0 ? me.def.contact : 1; K.pose(me, CLIP[l.move], Math.floor(t * 7) % (n + 5) > n ? n : Math.floor(t * 7) % (n + 5));
        me.flip = P.flip; me.x = ox + x; me.y = 0; g.save(); g.beginPath(); g.rect(x - 14, y + 1, 28, 61); g.clip(); K.pale(g, me, fy); g.restore();
      }
      if (l.id === 12 && l.move) drawing(g, 24, fy - 90 + Math.round(Math.sin(t * 1.1) * 1.5), l.move);
      if (l.id === 11) chair(g, ox, fy);
    }
    // a corner of the Page, on a pin: he drew himself in a hurry there, with the one blow that has a single stroke left. The stroke has the colour of the move
    var MAN = { S: [8, 17, 3, 9, 3, 9, 12, 3], G: [8, 17, 13, 15, 13, 21, 13, 7], F: [8, 17, 15, 18, 15, 18, 25, 18] }, HUE = { S: 19, G: 27, F: 30 };
    function pen(g, c, x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), i; for (i = 0; i <= n; i++) box(g, c, x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), 1, 1); }
    function drawing(g, x, y, m) {
      var q = MAN[m], i; x = Math.round(x) - 15; box(g, 1, x - 1, y - 1, 32, 42); box(g, 23, x, y, 30, 40); for (i = 6; i < 40; i += 8) box(g, 10, x, y + i, 30, 1); for (i = 6; i < 30; i += 8) box(g, 10, x + i, y, 1, 40); box(g, 19, x + 14, y + 1, 2, 2);
      box(g, 1, x + 5, y + 6, 5, 1); box(g, 1, x + 5, y + 11, 5, 1); box(g, 1, x + 4, y + 7, 1, 4); box(g, 1, x + 10, y + 7, 1, 4); box(g, 1, x + 6, y + 8, 1, 1); box(g, 1, x + 8, y + 8, 1, 1);
      pen(g, 1, x + 7, y + 12, x + 7, y + 23); pen(g, 1, x + 7, y + 23, x + 3, y + 32); pen(g, 1, x + 7, y + 23, x + 12, y + 32); pen(g, 1, x + q[0], y + q[1] - 2, x + q[2], y + q[3]); for (i = 0; i < 3; i++) pen(g, HUE[m], x + q[4] + (m === 'F' ? 0 : i), y + q[5] + (m === 'F' ? i : 0), x + q[6] + (m === 'F' ? 0 : i), y + q[7] + (m === 'F' ? i : 0));
      for (i = 0; i < 3; i++) if (i) box(g, 6, x + 20 + i * 3, y + 35, 1, 1); else pen(g, HUE[m], x + 20, y + 35, x + 21, y + 29);
    }
    // the beam of the Scale: the whole picture hangs askew (_stage7.js, VO.roll), and a chair that came along slides about on it
    function chair(g, ox, fy) {                  // from the front: two posts, three rungs between them, a seat and four legs. From the side it is a letter
      var x = Math.round(84 + Math.sin(st.clock * 0.7) * 64), i;
      box(g, 1, x - 1, fy - 24, 14, 16); box(g, 1, x - 2, fy - 11, 16, 5); box(g, 1, x - 1, fy - 6, 4, 6); box(g, 1, x + 9, fy - 6, 4, 6);
      box(g, 14, x, fy - 23, 2, 13); box(g, 13, x + 10, fy - 23, 2, 13); for (i = 0; i < 3; i++) box(g, i ? 13 : 12, x + 2, fy - 22 + i * 4, 8, 2);
      box(g, 12, x - 1, fy - 10, 14, 2); box(g, 14, x - 1, fy - 8, 14, 1); box(g, 14, x, fy - 7, 2, 7); box(g, 13, x + 10, fy - 7, 2, 7); box(g, 14, x + 3, fy - 7, 1, 4); box(g, 14, x + 8, fy - 7, 1, 4);
    }
    function paper(g, a, x, y) {
      var i, c = [[-1, 0], [1, 0], [0, -1], [0, 1]]; for (i = 0; i < 4; i++) K.drawGhost(g, a.def, a.who, a.clip, a.f, a.flip, 1, 0, x + c[i][0], y + c[i][1]);
      K.drawGhost(g, a.def, a.who, a.clip, a.f, a.flip, 23, 0, x, y);
      for (i = 1; i < 4; i++) { g.save(); g.beginPath(); g.rect(x - 60, y - i * 19 - (i & 1), 120, 1); g.clip(); K.drawGhost(g, a.def, a.who, a.clip, a.f, a.flip, 28, 0, x, y); g.restore(); }      // folded three times
    }
    function over(g, ox, fy) {                   // before him: the one of paper, whole or in two. It takes his stance, and keeps it while he moves
      var l = find(3), d = P.x < V.x ? -1 : 1, x, y, t, i, s;
      if (l && l.id === 3 && !V.hidden && !hides()) { if (!had || !st.busy) had = { def: V.def, who: V.who, clip: V.clip, f: K.frameOf(V), flip: V.flip, x: V.x + d * 13, y: V.y }; paper(g, had, had.x - ox, fy + had.y); return; }
      if (!torn) return;
      t = st.clock - torn.t0; if (t > 0.9) { torn = null; return; }
      for (i = 0; i < 2; i++) {
        x = torn.x - ox + (i ? 1 : -1) * (4 + t * 26); y = fy + torn.y + (i ? 1 : 0.7) * 190 * t * t - (i ? 0 : 20 * t); s = i ? -1 : 1;
        g.save(); g.beginPath(); g.moveTo(x - 60, y - 30 - 40); g.lineTo(x + 60, y - 30 + 40); g.lineTo(x + 60, y - 30 - s * 130); g.lineTo(x - 60, y - 30 - s * 130); g.closePath(); g.clip(); paper(g, torn, x, y); g.restore();
      }
    }
    return { draw: draw, over: over, tear: function () { if (had) { torn = had; torn.t0 = st.clock; had = null; } K.sfx('crack', 1.6, 0.8); K.sfx('whoosh_f', 1.3, 0.6); } };
  }
  R.Left7 = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
