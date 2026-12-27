// SHOW ME MY RIVAL 2.0 - prototype "Know him": the little that stands on the screen beside the two of them. Two healths, three blows, one word about how deep a blow would go now.
(function (R) {
  'use strict';
  var Q = R.Read, S = R.Soot, M = Math, U = Q.ui = {}, NAME = U.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, BEATS = { S: 'FEINT', G: 'STRIKE', F: 'GUARD' };
  U.SIT = { S: 'AFTER YOUR STRIKE', G: 'AFTER YOUR GUARD', F: 'AFTER YOUR FEINT', hit: 'AFTER HE HIT YOU' };
  U.SIGN = { look: 'HE LOOKED AWAY', foot: 'HIS FRONT FOOT LIFTED', hand: 'HIS FREE HAND OPENED' };
  U.WAY = { hungry: ['THE HUNGRY ONE', 'A BLOW YOU ONLY WATCH BRINGS HIM TWO STEPS CLOSER.'], crooked: ['THE CROOKED ONE', 'HE LIES FROM THE FIRST BLOW, WHETHER HE HAS NOTICED YOU OR NOT.'], relentless: ['THE RELENTLESS ONE', 'WHEN HE HITS YOU HE DOES NOT LET YOU GO. HE STAYS CLOSE.'], proud: ['THE PROUD ONE', 'HE NEVER LIES. BUT A HABIT YOU KNEW ONCE, HE NEVER SHOWS AGAIN.'] };
  U.BODY = { S: 'BLADE OVER HIS HEAD', G: 'LOW, BLADE UPRIGHT', F: 'BACK TURNED' };
  function T(g, s, x, y, c, a) { R.Font.draw(g, s, M.round(x), M.round(y), c, { align: a || 'left', scale: 1 }); }
  U.T = T;
  U.layout = function () { var E = R.Engine, b = E.H - M.min(10, E.safe.bottom || 0), h = 70 + M.max(0, M.min(16, M.round((E.H - 320) * 0.3))); return { top: E.safe.top || 0, y: b - h - 20, cards: b - h - 2, cardH: h, bottom: b }; };
  function rects() { var L = U.layout(); return Q.KS.map(function (k, i) { return { k: k, x: 2 + i * 59, w: 58, y: L.cards, h: L.cardH }; }); }
  U.hit = function (x, y, list) { var l = list || rects(), i, b; for (i = 0; i < l.length; i++) { b = l[i]; if (x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 4 && y < b.y + b.h + 4) return b.k; } return null; };
  function bar(g, x, y, w, v, lag, max, c, right) { var D = R.D, a = M.ceil(w * M.max(0, v) / max), b = M.ceil(w * M.max(0, lag) / max); D.rect(g, x, y + 2, w, 4, S.DEEP); if (b > a) D.rect(g, right ? x + w - b : x, y, b, 8, S.DUST); if (a > 0) D.rect(g, right ? x + w - a : x, y, a, 8, c); }
  U.top = function (g, sc) { var y = U.layout().top; S.slab(g, 0, y + 14, false); T(g, 'YOU', 3, y + 5, S.BONE); bar(g, 23, y + 4, 58, sc.view.p, sc.lag.p, Q.C.hp, S.WHITE); T(g, 'HIM', 177, y + 5, S.ASH, 'right'); bar(g, 99, y + 4, 58, sc.view.r, sc.lag.r, Q.C.hpR, S.ASH, true); };
  U.hand = function (g, sc) {
    var L = U.layout(), w = sc.win, on = !!w; S.slab(g, L.y, R.Engine.H - L.y, true);
    if (w === 'knew' && U.SIT[sc.sit]) T(g, U.SIT[sc.sit] + ' HE ...', 90, L.y - 11, sc.close ? S.WHITE : S.BONE, 'center');
    if (w) { T(g, w === 'late' ? sc.close ? 'TURN IT ASIDE. IT STILL COSTS 2' : 'YOU CAN ONLY TURN IT ASIDE' : w === 'saw' ? 'BY SIGHT IT CUTS' : 'NOW IT CUTS', w === 'late' ? 90 : 80, L.y + 7, w === 'late' ? S.GREY : S.BONE, 'center'); if (w !== 'late') S.big(g, String(Q.C.win[w]), w === 'saw' ? 135 : 122, L.y + 5, 11, S.WHITE); }
    rects().forEach(function (b, i) {
      var press = sc.pressed === b.k || sc.chosen === b.k, dim = !on && !press, only = sc.only && sc.only !== b.k, ink = press ? S.WHITE : dim || only ? S.DUST : S.INK;
      S.paper(g, b.x, b.y, b.w, b.h, 31 + i, { kind: press ? 2 : dim || only ? 3 : 0 }); S.sign(g, b.k, b.x + 18, b.y + 7, 22, ink); T(g, NAME[b.k], b.x + 29, b.y + 36, ink, 'center'); T(g, 'BEATS', b.x + 29, b.y + 49, press ? S.BONE : S.DUST, 'center'); T(g, BEATS[b.k], b.x + 29, b.y + 58, press ? S.BONE : dim || only ? S.DUST : S.DEEP, 'center');
    });
  };
  // one line, in ink, on a brushed ground
  U.line = function (g, s, y, c) { var l = R.Font.wrap ? R.Font.wrap(s, 152) : [s], i, w; for (i = 0; i < l.length; i++) { w = l[i].length * 6 + 14; S.stroke(g, 90 - w / 2, y + i * 12 - 3, w, 13, 0, 0, 5, false, true); T(g, l[i], 90, y + i * 12, c || S.BONE, 'center'); } };
  U.button = function (g, b, press) { S.paper(g, b.x, b.y, b.w, b.h, 40 + (b.y % 7), { kind: press ? 2 : b.quiet ? 3 : 0 }); T(g, b.s, b.x + b.w / 2, b.y + M.round(b.h / 2) - 3, press ? S.WHITE : b.quiet ? S.BONE : S.INK, 'center'); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
