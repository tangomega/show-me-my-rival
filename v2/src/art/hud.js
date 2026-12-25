// SHOW ME MY RIVAL 2.0 - R.Hud: what the fight shows besides the fight: two health bars, two hands, the tie bonus.
// Every figure on it is a fact of the rule. `view` is a fight state F (or a copy of it frozen for the animation).
(function (R) {
  'use strict';
  var INK = 10, DIM = 5, BACK = 2, EDGE = 4, HOT = 23;
  function bar(g, x, y, w, hp, max, lag, c) {
    var D = R.D;
    D.rect(g, x, y, w, 5, BACK);
    if (lag > hp) D.rect(g, x, y, Math.round(w * Math.min(1, lag / max)), 5, HOT);
    D.rect(g, x, y, Math.round(w * Math.max(0, hp) / max), 5, c);
    R.Font.draw(g, String(Math.max(0, hp)), x + w + 4, y - 1, INK);
  }
  // His bar, y 0..15: health, what his next blow weighs, his six blows.
  function his(g, view, lag, rule) {
    var D = R.D, s = view.r.slots, KS = ['S', 'G', 'F'], i, j;
    D.rect(g, 0, 0, 180, 16, 1);
    bar(g, 4, 5, 62, view.r.hp, view.r.max, lag, 18);
    for (i = 0; i < 3; i++) {                     // each kind: its sign, how many he still holds, what it would hit for now
      var k = KS[i], x = 100 + i * 27, n = 0, slot = -1;
      for (j = 0; j < s.length; j++) if (s[j].k === k && !s[j].spent) { n++; if (slot < 0) slot = j; }
      D.icon(g, k, x, 2, n ? INK : EDGE);
      if (n && slot >= 0 && rule && rule.live(view, 'r') === 1) R.Font.draw(g, String(rule.weight(view, 'r', slot) + (view.pot || 0)), x + 10, 4, HOT);   // his last blow: the number that decides whether you let go
      var m = 0; for (j = 0; j < s.length; j++) if (s[j].k === k) { D.rect(g, x + m * 4, 11, 3, 3, s[j].spent ? EDGE : s[j].from ? HOT : INK); m++; }   // a blow held from the other side is lit
    }
  }
  function yours(g, view, lag, y) {
    var D = R.D;
    D.rect(g, 0, y, 180, 12, 1);
    bar(g, 4, y + 4, 84, view.p.hp, view.p.max, lag, INK);
    if (view.pot > 0) R.Font.draw(g, 'NEXT HIT +' + view.pot, 176, y + 3, HOT, { align: 'right' });
  }
  // The three buttons. st: { y, h, pressed:kind|null, on:bool (may be tapped), marks:fn(kind)->colour }
  function rects(y, h) { return [{ k: 'S', x: 2, y: y, w: 57, h: h }, { k: 'G', x: 61, y: y, w: 58, h: h }, { k: 'F', x: 121, y: y, w: 57, h: h }]; }
  function hand(g, view, st, rule) {
    var D = R.D, rs = rects(st.y, st.h), i, j;
    D.rect(g, 0, st.y - 2, 180, st.h + 4, 1);
    for (i = 0; i < 3; i++) {
      var b = rs[i], k = b.k, held = rule.left(view, 'p', k), lg = rule.lets ? rule.lets(view, 'p', k) && rule.can(view, 'p', k) : false, n = held || (lg ? 1 : 0), can = n > 0 && st.on, down = st.pressed === k && can;
      var fg = down ? 1 : (n > 0 ? INK : EDGE), bgc = down ? INK : BACK, mc = st.marks ? st.marks(k) : 0;
      D.rect(g, b.x, b.y, b.w, b.h, n > 0 ? (down ? INK : EDGE) : 3);
      D.rect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, bgc);
      if (mc && n > 0) D.rect(g, b.x + 1, b.y + 1, b.w - 2, 2, mc);
      D.icon(g, k, b.x + 5, b.y + 7, fg, 3);
      R.Font.draw(g, R.NAME[k], b.x + (b.w >> 1), b.y + 32, fg, { align: 'center' });
      var s = view.p.slots, shown = 0;
      for (j = 0; j < s.length; j++) if (s[j].k === k) { D.icon(g, k, b.x + (b.w >> 1) - 9 + shown * 11, b.y + 44, s[j].spent ? (down ? 8 : EDGE) : s[j].from ? (down ? 1 : HOT) : fg); shown++; }
      if (n > 0) {
        var w = (rule.weightOf ? rule.weightOf(view, 'p', k) : rule.weight(view, 'p', rule.slotOf(view, 'p', k))) + view.pot;
        R.Font.draw(g, String(w), b.x + b.w - 6, b.y + 8, down ? 1 : HOT, { align: 'right', scale: 2 });
        if (lg) R.Font.draw(g, 'LET GO', b.x + (b.w >> 1), b.y + 57, down ? 3 : 7, { align: 'center' });
        else if (rule.left(view, 'r', k) > 0) {
          var tw = rule.tieWinner(view, k);
          R.Font.draw(g, tw === 'p' ? 'TIE: YOURS' : tw === 'r' ? 'TIE: HIS' : 'TIE: +' + view.cfg.tieStep, b.x + (b.w >> 1), b.y + 57, tw === 'p' ? fg : (down ? 3 : 7), { align: 'center' });
        }
      } else R.Font.draw(g, 'SPENT', b.x + (b.w >> 1), b.y + 57, EDGE, { align: 'center' });
    }
  }
  function hitTest(x, y, st) { var rs = rects(st.y, st.h); for (var i = 0; i < 3; i++) if (x >= rs[i].x && x < rs[i].x + rs[i].w && y >= rs[i].y && y < rs[i].y + rs[i].h) return rs[i].k; return null; }
  // A card over the fight: a few short lines, centred. Returns nothing; the scene waits for the tap.
  function card(g, rect, lines, o) {
    var D = R.D, lh = 11, i, n = 0, wrapped = [];
    o = o || {};
    for (i = 0; i < lines.length; i++) { var w = R.Font.wrap(lines[i], rect.w - 28); for (var j = 0; j < w.length; j++) wrapped.push({ s: w[j], head: i === 0 && o.head }); wrapped.push(null); }
    wrapped.pop(); n = wrapped.length;
    var h = n * lh + 22, y = rect.y + Math.round((rect.h - h) / 2);
    D.rect(g, rect.x + 6, y, rect.w - 12, h, INK); D.rect(g, rect.x + 7, y + 1, rect.w - 14, h - 2, 1);
    for (i = 0; i < n; i++) if (wrapped[i]) R.Font.draw(g, wrapped[i].s, rect.x + (rect.w >> 1), y + 8 + i * lh, wrapped[i].head ? HOT : INK, { align: 'center' });
    if (o.tap) R.Font.draw(g, 'TAP', rect.x + (rect.w >> 1), y + h + 4, 7, { align: 'center' });
  }
  R.Hud = { his: his, yours: yours, hand: hand, hitTest: hitTest, card: card, bar: bar };
})(globalThis.RIVAL = globalThis.RIVAL || {});
