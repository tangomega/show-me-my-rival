// SHOW ME MY RIVAL 2.0 - karma you fight for and carry (R.Karma, v2/INTERFACES.md "Karma").
//
//   The blow that puts it down is the ending. A Strike kills, a Guard spares, a Feint betrays. There is no menu.
//   To spare it you keep your thumb down while it gets up, and that costs 3 of your health. A betrayal takes 3 from it.
//   Every ending stays: on its mask (a kill is a black crack, a betrayal lengthens the drawn smile, a mercy leaves the mask
//   whole and opens the eyes a little), and on your hand (R.Cfg.mark more for both blows of that kind, for every such ending).
//
//   ending = yield* R.Karma.ending(sc, { blow, room, endings })   -> { blow, cost: null | { side: 'p' | 'r', hp: 3 } }
//   R.Karma.draw(g, sc)       the scene calls it each frame, after its own picture; it draws only while an ending plays
//   R.Karma.marks(endings)    -> { S, G, F }: how many endings of each kind
//   R.Karma.colour(kind, n)   -> palette number of a blow of that kind with n marks
//   R.Karma.lean(endings)     -> the kind there is most of, the later one in a tie, or null
//   R.Karma.drawMask(g, x, y, endings, t, k)      the mask close, 40 x 50; k: 0..1 how far the last ending is made
//   R.Karma.drawMaskMarks(g, x, y, endings)       the same small, on the body: (x, y) between its eyes
// It sends 'karma.ending' { blow, room, endings (with this one), cost } over R.Bus when the mark is made.
// Pure except for the drawing and the sounds: marks, colour and lean run under plain Node.
(function (R) {
  'use strict';
  var LIT = { S: 19, G: 28, F: 30 }, PLAIN = 11, COST = 3, UP = 2.4, SINK = 0.5;
  var TEXT = {
    put: { S: 'A STRIKE PUT IT DOWN', G: 'A GUARD PUT IT DOWN', F: 'A FEINT PUT IT DOWN' },
    so: { S: 'SO YOU KILL IT', G: 'SO YOU GET IT UP', F: 'SO YOU BETRAY IT' },
    hold: 'KEEP YOUR THUMB DOWN', price: 'IT COSTS 3 HEALTH', took: 'YOU TAKE 3 FROM IT', stands: 'IT STANDS', here: 'HOLD HERE', held: 'HOLD',
    sink: ['Do not let go.', 'Not alone. Please.', 'Hold. Or leave me.']
  };
  function px(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function sfx(n, o) { if (R.Audio && R.Audio.sfx) R.Audio.sfx(n, o); }

  function marks(endings) { var n = { S: 0, G: 0, F: 0 }, i; for (i = 0; endings && i < endings.length; i++) if (n[endings[i]] !== undefined) n[endings[i]]++; return n; }
  function lean(endings) { var n = marks(endings), best = null, i; for (i = (endings ? endings.length : 0) - 1; i >= 0; i--) if (n[endings[i]] > (best ? n[best] : 0)) best = endings[i]; return best; }
  function colour(kind, n) { return n > 0 && LIT[kind] ? LIT[kind] : PLAIN; }

  // ---------------------------------------------------------------- the mask
  // Close: 40 x 50 at (x, y), its top left. endings: all so far, the last one being made if k < 1 (k: 0..1 how far). t: the clock.
  var ROWS = [];
  (function () { for (var j = 0; j < 50; j++) { var u = (j - 22) / (j < 22 ? 22 : 28), w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), j < 22 ? 2.2 : 2.9))); ROWS.push(Math.max(3, Math.round(20 * w))); } })();
  function drawMask(g, x, y, endings, t, k) {
    var j, w, n = marks(endings), last = endings.length - 1, i, e, c = 0, cx = x + 20, a, b, yy, xx, len, open, sm, kk;
    if (k === undefined) k = 1;
    for (j = 0; j < 50; j++) { w = ROWS[j]; px(g, 10, cx - w, y + j, w * 2, 1); px(g, 9, cx + w - 3, y + j, 3, 1); px(g, 8, cx + w - 1, y + j, 1, 1); if (j > 44) px(g, 9, cx - w, y + j, w * 2, 1); }
    px(g, 9, cx, y + 22, 1, 9); px(g, 8, cx - 1, y + 31, 3, 1);                       // the ridge of a nose that is not one
    // the eyes: slits. Every mercy opens them by a line
    open = n.G - (endings[last] === 'G' ? 1 - k : 0);
    for (i = -1; i <= 1; i += 2) { a = cx + i * 9 - 4; px(g, 1, a, y + 20 - Math.round(open / 2), 8, 1 + Math.round(open)); px(g, 9, a, y + 18 - Math.round(open / 2), 8, 1); if (open >= 2) px(g, 4, a + 3, y + 20, 2, 1); }
    // the smile: drawn on, thin. Every betrayal makes it longer, and after the edge of the mask it goes up the cheek
    sm = 4 + 4 * (n.F - (endings[last] === 'F' ? 1 - k : 0));
    for (i = 0; i < sm; i++) { xx = Math.min(i, 16); yy = y + 38 - (i > 8 ? Math.round((i - 8) * (i - 8) / 12) : 0); b = i && a > yy ? a - yy : 1; px(g, 1, cx + xx, yy, 1, b); px(g, 1, cx - xx - 1, yy, 1, b); a = yy; }
    // the cracks: one for every kill, from the top edge down, the first on the left
    for (e = 0; e <= last; e++) {
      if (endings[e] !== 'S') continue;
      kk = e === last ? k : 1; a = cx - 13 + c * 5 + (c & 1) * 2; len = Math.round((13 + rnd(c) * 10 + (c % 3) * 3) * kk); xx = a;
      for (j = 0; j < len; j++) {
        yy = y + 2 + j; if (Math.abs(xx - cx) >= ROWS[j + 2] - 1) continue;
        if (rnd(c * 31 + j) < 0.38) xx += rnd(c * 17 + j) < 0.5 ? -1 : 1;
        b = j > 3 && j < len - 4 && rnd(c * 7 + (j >> 2)) < 0.5 ? 2 : 1; px(g, 1, xx, yy, b, 1);
        if (b === 2 && (j & 3) === 1) px(g, [17, 29, 26, 16][Math.floor(t * 1.3 + c + j) & 3], xx, yy, 1, 1);      // behind it: something else every time you look
      }
      if (e === last && k < 1) px(g, 23, xx - 1, y + 2 + len, 3, 1);
      c++;
    }
  }
  // Small, on the body in the fight: (x, y) is the middle of the mask between its eyes (st.face), d: 1 if it looks right.
  function drawMaskMarks(g, x, y, endings, d) {
    var n = marks(endings), i;
    for (i = 0; i < Math.min(n.S, 3); i++) { px(g, 1, x - 3 + i * 3, y - 5, 1, 2 + (i & 1)); px(g, 1, x - 3 + i * 3 + (i & 1 ? -1 : 1), y - 3 + (i & 1), 1, 2); }
    if (n.S > 3) px(g, 1, x - 4, y - 1, 1, n.S - 2);
    if (n.F) { px(g, 1, x - 1 - Math.min(n.F, 3), y + 4, 2 + 2 * Math.min(n.F, 3), 1); if (n.F > 3) { px(g, 1, x - 5, y + 3, 1, 1); px(g, 1, x + 4, y + 3, 1, 1); } }
    if (n.G > 1) { px(g, 1, x - 3, y - 1, 2, 1); px(g, 1, x + 1, y - 1, 2, 1); }
  }


  // The mask as a sign, 22 x 25 at (x, y), with what it carries: for the corner of the fight, where the body is too small to show it.
  function drawMaskSign(g, x, y, endings) {
    var n = marks(endings), cx = x + 11, j, w, i, c, xx, len, h, sm, yy;
    for (j = -1; j < 26; j++) { w = Math.ceil(ROWS[Math.max(0, Math.min(49, j * 2))] / 2) + 1; px(g, 1, cx - w, y + j, w * 2, 1); }                 // a dark rim, so it reads on any place
    for (j = 0; j < 25; j++) { w = Math.ceil(ROWS[j * 2] / 2); px(g, 10, cx - w, y + j, w * 2, 1); px(g, 9, cx + w - 2, y + j, 2, 1); }
    px(g, 9, cx, y + 11, 1, 5);
    h = 1 + Math.min(4, Math.ceil(n.G / 2) + (n.G ? 1 : 0)) - (n.G ? 1 : 0);                                        // the eyes: 1, 2, 2, 3, 3, 4 lines
    for (i = -1; i <= 1; i += 2) px(g, 1, cx + i * 5 - 2, y + 10 - (h >> 1), 4, h);
    sm = 2 + 2 * n.F;                                                                                             // the smile: 2 px a side more per betrayal, then up the cheek
    for (i = 0; i < sm; i++) { xx = Math.min(i, 8); yy = y + 19 - (i > 5 ? i - 5 : 0); px(g, 1, cx + xx, yy, 1, 1); px(g, 1, cx - xx - 1, yy, 1, 1); }
    for (c = 0; c < n.S; c++) {                                                                                   // the cracks: one per kill, from the top edge
      xx = cx - 7 + c * 3; len = 5 + Math.round(rnd(c) * 4) + (c % 3);
      for (j = 0; j < len; j++) { if (Math.abs(xx - cx) < Math.ceil(ROWS[j * 2 + 2] / 2)) px(g, 1, xx, y + 1 + j, 1, 1); if (rnd(c * 31 + j) < 0.4) xx += rnd(c * 17 + j) < 0.5 ? -1 : 1; }
    }
  }

  // What the endings so far left on his body, for a stage that can carry wounds (the move library's stage.wound):
  // a kill is a cut that shows the place through him, a betrayal a hole in his back. A mercy leaves his body alone.
  var CUTS = ['side', 'chest', 'arm', 'side', 'chest', 'arm'];
  function dress(stage, endings) {
    var i, s = 0, f = 0;
    if (!stage || !stage.wound) return 0;
    stage.wound(null);
    for (i = 0; i < (endings || []).length; i++) {
      if (endings[i] === 'S') stage.wound({ at: CUTS[s % 6], k: 'gash', size: 5 + (s > 2 ? 2 : 0), c: 'paper' }), s++;
      if (endings[i] === 'F') stage.wound({ at: 'back', k: 'hole', size: 4 + f, c: 'paper' }), f++;
    }
    return s + f;
  }

  // ---------------------------------------------------------------- the end of a fight
  var A = null;                                        // the ending that plays now
  function* ending(sc, o) {
    var blow = LIT[o.blow] ? o.blow : 'S', before = (o.endings || []).slice(), F = sc.F, st = sc.stage, cost = null, paid = 0, t = 0, was, n, held0;
    var clock = sc.clock || function () { return R.Engine.time; }, at = clock();
    function tick() { var c = clock(), dt = Math.max(0, Math.min(0.1, c - at)); at = c; return dt; }
    function wait(sec, each) { var left = sec; return function () { var dt = tick(); left -= dt; if (each) each(dt); return left <= 0; }; }
    A = { blow: blow, endings: before.concat(blow), t: 0, q: 0, k: 0, sel: false, hold: false, said: null, lets: 0, n0: marks(before), n1: marks(before.concat(blow)) };
    held0 = sc.hud; sc.hud = false;
    if (R.Audio && R.Audio.music) R.Audio.music(null, 1.2); sfx('hit', { pitch: 0.5 });
    if (st && st.pose) st.pose('r', 'kneel');
    yield wait(1.1, function (dt) { A.t += dt; });
    if (blow === 'G') {                                 // it gets up only as long as you hold, and it costs you
      cost = { side: 'p', hp: COST };
      yield function () {
        var dt = tick(); A.t += dt; was = A.q; A.hold = !!sc.held;
        A.q = Math.max(0, Math.min(1, A.q + (A.hold ? dt / UP : -dt * SINK)));
        n = Math.floor(A.q * COST + 0.001);
        while (paid < n) { paid++; if (F && F.p.hp > 1) F.p.hp--; sfx('hit', { pitch: 0.7 + paid * 0.1, vol: 0.5 }); if (R.Engine && R.Engine.buzz) R.Engine.buzz(20); }
        if (st && st.pose) { if (A.hold && was < 0.34 && A.q >= 0.34) st.pose('r', 'rise'); if (!A.hold && was >= 0.3 && A.q < 0.3) st.pose('r', 'kneel'); }
        if (A.hold) A.said = null; else if (was > 0.15 && A.q < was && !A.said) { A.said = TEXT.sink[Math.min(A.lets++, 2)]; sfx('step', { pitch: 0.6 }); }
        return A.q >= 1;
      };
    } else if (blow === 'F') { cost = { side: 'r', hp: COST }; sfx('bow', { pitch: 0.6 }); }
    else if (st && st.pose) st.pose('r', 'down');
    A.sel = true; sfx('seal'); if (R.Engine && R.Engine.buzz) R.Engine.buzz([10, 30, 30]);
    if (R.Bus) R.Bus.emit('karma.ending', { blow: blow, room: o.room, endings: A.endings.slice(), cost: cost });
    yield wait(0.7, function (dt) { A.t += dt; t += dt; A.k = Math.min(1, t / 0.7); });      // the mark is made, on it and on you
    A.k = 1; yield wait(0.9, function (dt) { A.t += dt; });
    A = null; sc.hud = held0;
    return { blow: blow, cost: cost };
  }
  // One blow of your hand, 7 x 7, as the mark is shown here (the scene draws the real hand).
  function drawKind(g, x, y, m, c) {
    var i;
    if (m === 'S') { for (i = 0; i < 6; i++) px(g, c, x + 5 - i, y + i, 2, 1); }
    else if (m === 'G') { px(g, c, x, y, 7, 4); px(g, c, x + 1, y + 4, 5, 1); px(g, c, x + 2, y + 5, 3, 1); px(g, c, x + 3, y + 6, 1, 1); }
    else { px(g, c, x + 1, y, 1, 3); px(g, c, x + 2, y + 2, 1, 3); px(g, c, x + 3, y + 4, 1, 2); px(g, c, x + 4, y + 2, 1, 3); px(g, c, x + 5, y, 1, 3); }
  }
  function draw(g, sc) {
    if (!A) { var run = R.Game && R.Game.run; if (sc.hud && sc.rect && run && run.endings && run.endings.length && !(sc.F && sc.F.over)) drawMaskSign(g, sc.rect.x + 3, sc.rect.y + 4, run.endings); return; }
    var r = sc.rect || { x: 0, y: 16, w: 180, h: 200 }, top = r.y, C = { align: 'center', shadow: 1 }, mx = 114, H = 74, i, m, n, HH = R.Engine ? R.Engine.H : top + r.h + 105, y = sc.handY !== undefined ? Math.round(sc.handY + ((sc.handH || 92) - 30) / 2) : HH - 62, mark = R.Cfg ? R.Cfg.mark : 2;
    g.globalAlpha = 0.9; px(g, 1, 0, top, 180, H); g.globalAlpha = 1; px(g, LIT[A.blow], 0, top + H, 180, 1);
    drawMask(g, 8, top + 6, A.sel ? A.endings : A.endings.slice(0, -1), A.t, A.sel ? A.k : 1);
    if (A.blow === 'G' && !A.sel && A.q > 0) px(g, 28, 8, top + 60, Math.round(40 * A.q), 2);
    R.Font.draw(g, TEXT.put[A.blow], mx, top + 8, 10, C);
    if (A.t > 0.5) R.Font.draw(g, TEXT.so[A.blow], mx, top + 19, LIT[A.blow], C);
    if (A.blow === 'G' && A.t > 1.1 && !A.sel) { R.Font.draw(g, A.said || TEXT.hold, mx, top + 34, A.said || A.hold || Math.floor(A.t * 3) & 1 ? 23 : 8, C); R.Font.draw(g, TEXT.price, mx, top + 45, 8, C); }
    if (A.blow === 'F' && A.sel) R.Font.draw(g, TEXT.took, mx, top + 34, 8, C);
    if (A.blow === 'G' && A.sel) R.Font.draw(g, TEXT.stands, mx, top + 34, 23, C);
    for (i = 0; i < 3; i++) {                           // your three kinds, and what each has on it now
      m = 'SGF'[i]; n = (A.sel ? A.n1 : A.n0)[m];
      if (A.sel && A.k < 1 && m === A.blow && Math.floor(A.t * 6) & 1) px(g, 23, mx - 34 + i * 26, top + 56, 20, 11);
      drawKind(g, mx - 32 + i * 26, top + 58, m, colour(m, n)); if (n) R.Font.draw(g, '+' + n * mark, mx - 23 + i * 26, top + 58, LIT[m], { shadow: 1 });
    }
    if (A.blow === 'G' && !A.sel && A.t > 1.1) { px(g, A.hold ? 28 : 5, 40, y, 100, 30); px(g, 1, 41, y + 1, 98, 28); px(g, 27, 41, y + 1, Math.round(98 * A.q), 28); R.Font.draw(g, A.hold ? TEXT.held : TEXT.here, 90, y + 11, A.hold ? 23 : 10, C); if (sc.F) R.Font.draw(g, 'YOUR HEALTH ' + sc.F.p.hp, 90, y - 12, A.q > 0 ? 28 : 8, C); }
  }

  R.Karma = { ending: ending, draw: draw, marks: marks, colour: colour, lean: lean, drawMask: drawMask, drawMaskMarks: drawMaskMarks, drawMaskSign: drawMaskSign, dress: dress, playing: function () { return !!A; }, COST: COST, TEXT: TEXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
