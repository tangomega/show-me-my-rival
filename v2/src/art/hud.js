// SHOW ME MY RIVAL 2.0 - R.Hud: what the fight shows besides the fight: two health bars, two hands, the tie bonus.
// Every figure on it is a fact of the rule. `view` is a fight state F (or a copy of it frozen for the animation).
(function (R) {
  'use strict';
  // The one look: ink, bone and one red. Red is his (his bar), bone is yours (your bar, your cards). Nothing glows, nothing is orange.
  var INK = 10, DIM = 5, BACK = 2, EDGE = 4, HOT = 23, NIGHT = 1, BONE = 10, PAPER = 11, RED = 18, BLOOD = 16, GREY = 7;
  function bar(g, x, y, w, hp, max, lag, c) {
    var D = R.D, his = c === 18 || c === RED, full = his ? RED : BONE, gone = his ? BLOOD : GREY;
    D.rect(g, x - 1, y - 1, w + 2, 7, his ? BLOOD : EDGE); D.rect(g, x, y, w, 5, NIGHT);
    if (lag > hp) D.rect(g, x, y, Math.round(w * Math.min(1, lag / max)), 5, gone);      // what the last blow took, for a moment
    D.rect(g, x, y, Math.round(w * Math.max(0, hp) / max), 5, full);
    R.Font.draw(g, String(Math.max(0, hp)), x + w + 5, y - 1, BONE);
  }
  // His bar, y 0..15: health in his red, and his six blows as six marks under their three signs.
  function his(g, view, lag, rule) {
    var D = R.D, s = view.r.slots, KS = ['S', 'G', 'F'], i, j;
<<<<<<< HEAD
    D.rect(g, 0, 0, 180, 16, NIGHT);
    bar(g, 5, 5, 60, view.r.hp, view.r.max, lag, RED);
    for (i = 0; i < 3; i++) {
      var k = KS[i], x = 102 + i * 26, n = 0;
      for (j = 0; j < s.length; j++) if (s[j].k === k && !s[j].spent) n++;
      D.icon(g, k, x, 2, n ? BONE : EDGE);
      if (n && rule && rule.live(view, 'r') === 1) { for (j = 0; j < s.length; j++) if (s[j].k === k && !s[j].spent) R.Font.draw(g, String(rule.weight(view, 'r', j) + (view.pot || 0)), x + 11, 4, BONE); continue; }   // his last blow: the one number that decides whether you let go
      var m = 0; for (j = 0; j < s.length; j++) if (s[j].k === k) { D.rect(g, x + 10 + m * 5, s[j].spent ? 8 : 4, 3, s[j].spent ? 2 : 7, s[j].spent ? EDGE : s[j].from ? BONE : RED); m++; }   // a blow he still holds is a red tally; one of yours in his hand is bone
=======
    D.rect(g, 0, 0, 180, 16, 1);
    bar(g, 4, 5, 62, view.r.hp, view.r.max, lag, 18);
    for (i = 0; i < 3; i++) {                     // each kind: its sign, how many he still holds, what it would hit for now
      var k = KS[i], x = 100 + i * 27, n = 0, slot = -1;
      for (j = 0; j < s.length; j++) if (s[j].k === k && !s[j].spent) { n++; if (slot < 0) slot = j; }
      D.icon(g, k, x, 2, n ? INK : EDGE);
      if (n && slot >= 0 && rule && rule.live(view, 'r') === 1) R.Font.draw(g, String(rule.weight(view, 'r', slot) + (view.pot || 0)), x + 10, 4, HOT);   // his last blow: the number that decides whether you let go
      var m = 0; for (j = 0; j < s.length; j++) if (s[j].k === k) { D.rect(g, x + m * 4, 11, 3, 3, s[j].spent ? EDGE : s[j].from ? HOT : INK); m++; }   // a blow held from the other side is lit
>>>>>>> 36a325a35f4234bb674b0cd3afc14ea7a9a8366f
    }
  }
  function yours(g, view, lag, y) {
    var D = R.D;
    D.rect(g, 0, y, 180, 12, NIGHT);
    bar(g, 5, y + 4, 84, view.p.hp, view.p.max, lag, BONE);
    if (view.pot > 0) { var t = 'NEXT HIT +' + view.pot, w = R.Font.measure ? R.Font.measure(t) : t.length * 6; D.rect(g, 174 - w - 3, y + 1, w + 6, 10, BONE); R.Font.draw(g, t, 174, y + 3, NIGHT, { align: 'right' }); }
  }
  // The three buttons: three bone cards on the dark. On each: the sign, the name, how many are left as tallies, and one number: what it hits for.
  // st: { y, h, pressed:kind|null, on:bool (may be tapped), marks:fn(kind)->colour }
  function rects(y, h) { return [{ k: 'S', x: 2, y: y, w: 57, h: h }, { k: 'G', x: 61, y: y, w: 58, h: h }, { k: 'F', x: 121, y: y, w: 57, h: h }]; }
  function hand(g, view, st, rule) {
    var D = R.D, rs = rects(st.y, st.h), i, j;
    D.rect(g, 0, st.y - 2, 180, st.h + 4, NIGHT);
    for (i = 0; i < 3; i++) {
      var b = rs[i], k = b.k, held = rule.left(view, 'p', k), lg = rule.lets ? rule.lets(view, 'p', k) && rule.can(view, 'p', k) : false, n = held || (lg ? 1 : 0), can = n > 0 && st.on, down = st.pressed === k && can;
      var live = n > 0, card = !live ? BACK : down ? NIGHT : BONE, fg = !live ? EDGE : down ? BONE : NIGHT, soft = !live ? EDGE : down ? GREY : DIM, mc = st.marks ? st.marks(k) : 0, dy = down ? 1 : 0;
      if (live && !down) D.rect(g, b.x + 2, b.y + 2, b.w - 2, b.h - 2, EDGE);                 // a hard shadow: the card lies on the table; pressed, it is down on it
      D.rect(g, b.x + dy, b.y + dy, b.w - 2, b.h - 2, live ? (down ? BONE : NIGHT) : EDGE);
      D.rect(g, b.x + dy + 1, b.y + dy + 1, b.w - 4, b.h - 4, card);
      if (mc && live) D.rect(g, b.x + dy + 1, b.y + dy + 1, b.w - 4, 3, mc);
      D.icon(g, k, b.x + dy + 5, b.y + dy + 8, fg, 3);
      R.Font.draw(g, R.NAME[k], b.x + dy + ((b.w - 2) >> 1), b.y + dy + 33, fg, { align: 'center' });
      var s = view.p.slots, shown = 0, tot = 0;
      for (j = 0; j < s.length; j++) if (s[j].k === k) tot++;
      for (j = 0; j < s.length; j++) if (s[j].k === k) { D.rect(g, b.x + dy + ((b.w - 2) >> 1) - tot * 4 + shown * 8 + 1, b.y + dy + (s[j].spent ? 49 : 44), 5, s[j].spent ? 2 : 7, s[j].spent ? soft : s[j].from ? RED : fg); shown++; }   // tallies: standing = held, a low dash = thrown, red = one of his
      if (live) {
        var w = (rule.weightOf ? rule.weightOf(view, 'p', k) : rule.weight(view, 'p', rule.slotOf(view, 'p', k))) + view.pot;
        R.Font.draw(g, String(w), b.x + dy + b.w - 8, b.y + dy + 8, fg, { align: 'right', scale: 2 });
        if (lg) R.Font.draw(g, 'LET GO', b.x + dy + ((b.w - 2) >> 1), b.y + dy + 57, soft, { align: 'center' });
        else if (rule.left(view, 'r', k) > 0 && st.h >= 70) {
          var tw = rule.tieWinner(view, k);
          R.Font.draw(g, tw === 'p' ? 'TIE: YOURS' : tw === 'r' ? 'TIE: HIS' : 'TIE: +' + view.cfg.tieStep, b.x + dy + ((b.w - 2) >> 1), b.y + dy + 57, tw === 'p' ? fg : soft, { align: 'center' });
        }
      } else R.Font.draw(g, 'SPENT', b.x + ((b.w - 2) >> 1), b.y + 57, EDGE, { align: 'center' });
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
    D.rect(g, rect.x + 8, y + 2, rect.w - 12, h, NIGHT); D.rect(g, rect.x + 6, y, rect.w - 12, h, NIGHT); D.rect(g, rect.x + 7, y + 1, rect.w - 14, h - 2, BONE);
    for (i = 0; i < n; i++) if (wrapped[i]) R.Font.draw(g, wrapped[i].s, rect.x + (rect.w >> 1), y + 8 + i * lh, wrapped[i].head ? RED : NIGHT, { align: 'center' });
    if (o.tap) R.Font.draw(g, 'TAP', rect.x + (rect.w >> 1), y + h + 4, 7, { align: 'center' });
  }
  R.Hud = { his: his, yours: yours, hand: hand, hitTest: hitTest, card: card, bar: bar };
})(globalThis.RIVAL = globalThis.RIVAL || {});
