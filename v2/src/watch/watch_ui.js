// SHOW ME MY RIVAL 2.0 - prototype "Watch him": what stands on the screen beside the two of them. Two healths, three blows, no hint.
(function (R) {
  'use strict';
  var W = R.Watch, S = R.Soot, M = Math, U = W.ui = {}, NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function T(g, s, x, y, c, a) { R.Font.draw(g, s, M.round(x), M.round(y), c, { align: a || 'left', scale: 1 }); }
  U.T = T;
  U.layout = function () { var E = R.Engine, b = E.H - M.min(10, E.safe.bottom || 0), h = 62 + M.max(0, M.min(22, M.round((E.H - 320) * 0.3))); return { top: E.safe.top || 0, y: b - h - 6, cards: b - h - 2, cardH: h, bottom: b }; };
  function rects() { var L = U.layout(); return W.KS.map(function (k, i) { return { k: k, x: 2 + i * 59, w: 58, y: L.cards, h: L.cardH }; }); }
  U.hit = function (x, y, list) { var l = list || rects(), i, b; for (i = 0; i < l.length; i++) { b = l[i]; if (x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 4 && y < b.y + b.h + 4) return b.k; } return null; };
  function bar(g, x, y, w, v, lag, max, c, right) { var D = R.D, a = M.ceil(w * M.max(0, v) / max), b = M.ceil(w * M.max(0, lag) / max); D.rect(g, x, y + 2, w, 4, S.DEEP); if (b > a) D.rect(g, right ? x + w - b : x, y, b, 8, S.DUST); if (a > 0) D.rect(g, right ? x + w - a : x, y, a, 8, c); }
  U.top = function (g, sc) { var y = U.layout().top; S.slab(g, 0, y + 14, false); T(g, 'YOU', 3, y + 5, S.BONE); bar(g, 23, y + 4, 58, sc.view.p, sc.lag.p, W.C.hp, S.WHITE); T(g, 'HIM', 177, y + 5, S.ASH, 'right'); bar(g, 99, y + 4, 58, sc.view.r, sc.lag.r, W.C.hpR, S.ASH, true); };
  U.hand = function (g, sc) {
    var L = U.layout(); S.slab(g, L.y, R.Engine.H - L.y, true);
    rects().forEach(function (b, i) { var press = sc.pressed === b.k, dim = !sc.open && !press || sc.only && sc.only !== b.k, ink = press ? S.WHITE : dim ? S.DUST : S.INK, m = M.round((b.h - 62) / 2); if (R.Sign && R.Sign.button(g, sc, b, function (c) { S.sign(g, b.k, b.x + 15, b.y + 9 + m, 28, c); T(g, NAME[b.k], b.x + 29, b.y + 45 + m, c, 'center'); })) return; S.paper(g, b.x, b.y, b.w, b.h, 31 + i, { kind: press ? 2 : dim ? 3 : 0 }); S.sign(g, b.k, b.x + 15, b.y + 9 + m, 28, ink); T(g, NAME[b.k], b.x + 29, b.y + 45 + m, ink, 'center'); });
  };
  U.line = function (g, s, y, c) { var l = R.Font.wrap(s, 152), i, w; for (i = 0; i < l.length; i++) { w = l[i].length * 6 + 14; S.stroke(g, 90 - w / 2, y + i * 12 - 3, w, 13, 0, 0, 5, false, true); T(g, l[i], 90, y + i * 12, c || S.BONE, 'center'); } };
  U.button = function (g, b, press) { S.paper(g, b.x, b.y, b.w, b.h, 40 + (b.y % 7), { kind: press ? 2 : b.quiet ? 3 : 0 }); T(g, b.s, b.x + b.w / 2, b.y + M.round(b.h / 2) - 3, press ? S.WHITE : b.quiet ? S.BONE : S.INK, 'center'); };
  // When you answered, blow by blow, laid on one blow of his: his hips, his foot, his sword falls. White landed, red did not
  U.marks = function (g, l, y) {
    var D = R.D, X = 12, w = 156, col = [], i, m, c; T(g, 'HIPS', X + w / 6, y, S.GREY, 'center'); T(g, 'SWORD', X + w / 2, y, S.GREY, 'center'); T(g, 'BLOW', X + w * 5 / 6, y, S.GREY, 'center'); y += 46;
    D.rect(g, X, y, w, 1, S.DUST); for (i = 0; i < 4; i++) D.rect(g, M.round(X + w * i / 3), y - 3, 1, 7, S.DUST);
    for (i = 0; i < l.length; i++) { m = l[i]; c = M.min(25, M.floor(m.u * 26)); col[c] = (col[c] || 0) + 1; if (col[c] < 7) D.rect(g, X + c * 6 + 1, y - col[c] * 5, 4, 4, m.ok ? S.WHITE : S.HIS); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
