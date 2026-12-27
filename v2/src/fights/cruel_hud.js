// SHOW ME MY RIVAL 2.0 - the bars, hands and cards of a fight in soot and bone (sc.stage.soot), in the pieces of R.Soot (src/night/a_soot.js).
// It stands in for R.Hud and for the plain card after such a fight. Places, sizes and taps are those of R.Hud; every other fight keeps its own.
// Paper lies still, ink moves. Red is left to the scarf, to blood and to the wound he can carry for you.
(function (R) {
  'use strict';
  var M = Math, H = R.Hud, S = R.Soot, KS = ['S', 'G', 'F'], was = {}, k; if (!H || !S) return;
  for (k in H) was[k] = H[k];
  function on() { var s = R.Scenes && R.Scenes.fight && R.Scenes.fight.stage; return !!(s && s.soot); }
  function T(g, s, x, y, c, a, z) { R.Font.draw(g, String(s), M.round(x), M.round(y), c, { align: a || 'left', scale: z || 1 }); }
  function live(s, k) { for (var i = 0, n = 0; i < s.length; i++) if (s[i].k === k && !s[i].spent) n++; return n; }
  // a bar laid on with a dry brush: its end is torn, and what the last blow took is dust for a moment
  function bar(g, x, y, w, hp, max, lag, c) {
    var D = R.D, a = M.round(w * M.max(0, hp) / max), b = M.round(w * M.max(0, M.min(max, lag)) / max), i, e; D.rect(g, x, y + 2, w, 3, S.DEEP);
    for (i = 0; i < 7; i++) { e = M.floor(R.Grit.h(i, S.beat(), 33) * 3); if (b > a) D.rect(g, x, y + i, M.max(0, b - e), 1, S.GREY); if (a > 0) D.rect(g, x, y + i, M.max(1, a - e), 1, c); }
    for (i = 5; i < max; i += 5) D.rect(g, x + M.round(w * i / max), y + 1, 1, 5, S.INK);
    T(g, M.max(0, hp), x + w + 4, y, c);
  }
  // his: the one light bar above, and what he holds, as signs with a cut for each blow
  function his(g, view, lag, rule, o, facts) {
    var fc = facts || view, fs = fc.r.slots, i, j, x, n, h; S.slab(g, 0, 16, false); bar(g, 5, 4, 46, view.r.hp, view.r.max, lag, S.ASH);
    for (i = 0; i < 3; i++) {
      x = 77 + i * 35; n = live(view.r.slots, KS[i]); S.sign(g, KS[i], x, 2, 11, n ? S.BONE : S.DEEP); S.cuts(g, x + 13, 4, n, 8, S.BONE, S.DEEP, 2);
      if (n && rule && !(o && o.number === false)) { for (h = -1, j = 0; j < fs.length; j++) if (fs[j].k === KS[i] && !fs[j].spent) h = M.max(h, rule.weight(fc, 'r', j)); if (h >= 0) T(g, h + (fc.pot || 0), x + 24, 4, S.WHITE); }
    }
  }
  function yours(g, view, lag, y) {
    S.slab(g, y, 14, true); bar(g, 5, y + 3, 84, view.p.hp, view.p.max, lag, S.WHITE);
    if (view.pot > 0) { S.stroke(g, 111, y, 68, 12, 0, 5, 9, false, true); T(g, 'NEXT HIT +' + view.pot, 145, y + 3, S.INK, 'center'); }
  }
  // three scraps of paper. Spent is burnt through, pressed is ink
  function hand(g, view, st, rule, facts) {
    var v = facts || view, xs = [2, 61, 121], ws = [57, 58, 57], i, k, x, y, w, held, lg, n, can, dn, fg, soft, val, vl, sn, fc, tw, more, c, s; R.D.rect(g, 0, st.y - 2, 180, st.h + 4, S.INK);
    for (i = 0; i < 3; i++) {
      k = KS[i]; x = xs[i]; w = ws[i]; held = rule.left(view, 'p', k); lg = rule.lets ? rule.lets(v, 'p', k) && rule.can(v, 'p', k) : false; n = held || (lg ? 1 : 0); can = n > 0 && st.on; dn = st.pressed === k && can; y = st.y + (dn ? 2 : 0); c = x + (w >> 1);
      fg = !n ? S.DEEP : dn ? S.BONE : S.INK; soft = !n ? S.DEEP : dn ? S.ASH : S.DEEP; S.paper(g, x - 1, y, w + 1, st.h - 1, 20 + i, { kind: !n ? 1 : dn ? 2 : 0, deep: 2 });
      s = 24; S.sign(g, k, x + 4, y + 6, s, fg); T(g, R.NAME[k], c, y + 34, fg, 'center'); S.cuts(g, c - 6, y + 44, held, 9, fg, soft, 3);
      vl = v === view ? held : rule.left(v, 'p', k); if (!n) { T(g, 'SPENT', c, y + 58, S.GREY, 'center'); continue; } if (!vl && !lg) continue;
      val = M.max(0, (rule.weightOf ? rule.weightOf(v, 'p', k) : rule.weight(v, 'p', rule.slotOf(v, 'p', k))) + v.pot); sn = rule.sentenceOf && rule.sentenceOf(v); fc = sn && sn.face ? sn.face(v, { k: k, w: val }) : null; if (fc) { val = fc.n; T(g, fc.word, x + w - 6, y + 23, fg, 'right'); }
      S.big(g, String(val), x + w - 7, y + 9, 14, fg, { align: 'right' });
      if (lg) T(g, 'LET GO', c, y + 58, soft, 'center');
      else if (rule.left(v, 'r', k) > 0 && st.h >= 70) { tw = rule.tieWinner(v, k); more = M.min(v.cfg.tieStep, v.cfg.tieCap - v.pot); if (tw === 'p') { S.stroke(g, x + 1, y + 56, w - 3, 11, 0, dn ? 5 : 0, 14 + i, false, true); R.D.rect(g, x + 3, y + 57, w - 7, 9, dn ? S.BONE : S.INK); } T(g, tw === 'p' ? 'TIE: YOURS' : tw === 'r' ? 'TIE: HIS' : !v.cfg.tieStep ? 'TIE: NONE' : more > 0 ? 'TIE: +' + more : 'TIE: EVEN', c, y + 58, tw === 'p' ? (dn ? S.INK : S.WHITE) : soft, 'center'); }
    }
  }
  function sheet(g, x, y, w, lines, head, tap) {      // torn paper with brush letters above and plain ones below. Returns how high it is
    var z, hs = [], out = [], i, j, q, h; if (head) { z = S.fit(lines[0], 14, w - 24, 10); hs = S.wrap(lines[0], z, w - 20); } for (i = head ? 1 : 0; i < lines.length; i++) { q = R.Font.wrap(lines[i], w - 24); for (j = 0; j < q.length; j++) out.push(q[j]); out.push(null); } out.pop();
    h = hs.length * (z + 5 || 0) + out.length * 10 + (head ? 22 : 18); y = M.round(y - h / 2); S.stroke(g, x - 8, y - 5, w + 16, h + 12, 0, 0, 33, false, true); S.paper(g, x, y, w, h, 32, { deep: 4 }); q = y + 9;
    for (i = 0; i < hs.length; i++, q += z + 5) S.big(g, hs[i], x + w / 2, q, z, S.INK, { align: 'center' }); if (head) q += 3; for (i = 0; i < out.length; i++, q += 10) if (out[i]) T(g, out[i], x + w / 2, q, S.INK, 'center');
    if (tap) { S.stroke(g, x + w / 2 - 22, y + h, 44, 13, 0, 0, 5, false, true); if (R.Engine.real % 1 < 0.7) T(g, 'TAP', x + w / 2, y + h + 3, S.WHITE, 'center'); } return h;
  }
  R.Hud = { bar: was.bar, hitTest: was.hitTest };
  H = { his: his, yours: yours, hand: hand, card: function (g, r, lines, o) { sheet(g, 5, r.y + r.h / 2, 170, lines, o && o.head, o && o.tap); } };
  Object.keys(H).forEach(function (n) { R.Hud[n] = function () { return (on() ? H : was)[n].apply(this, arguments); }; });
  // one row over the buttons. true: it has been drawn
  R.Hud.line = function (g, ls, y) { var i, w; if (!on()) return false; for (i = 0; i < ls.length; i++) { w = M.min(180, R.Font.width(ls[i]) + 27 >> 3 << 3); S.stroke(g, 180 - w >> 1, y - (ls.length - i) * 11 - 1, w, 13, 0, 0, 3 + i, false, true); } for (i = 0; i < ls.length; i++) T(g, ls[i], 90, y - (ls.length - i) * 11 + 2, S.BONE, 'center'); return true; };
  // the offer: two scraps, yours in bone, his in the red of the scarf, which fills while you hold. y: its lower edge, k 0..1
  R.Hud.offer = function (g, y, dmg, dead, heal, k) {
    S.slab(g, y - 53, 53, true); S.big(g, 'THE MASK CAN CARRY THAT', 90, y - 54, 9, S.BONE, { align: 'center' });
    S.paper(g, 3, y - 39, 86, 34, 41, { deep: 2 }); T(g, 'TAP', 46, y - 35, S.DEEP, 'center'); T(g, 'I TAKE THE ' + dmg, 46, y - 25, S.INK, 'center'); if (dead) T(g, 'AND FALL', 46, y - 15, S.INK, 'center');
    S.paper(g, 91, y - 39, 86, 34, 42, { kind: 3, deep: 2 }); if (k > 0) { g.save(); g.beginPath(); g.rect(91, 0, M.round(86 * M.min(1, k)), 999); g.clip(); S.stroke(g, 92, y - 38, 84, 32, 0, 0, 43, false, true); R.D.rect(g, 95, y - 36, 78, 28, S.HIS); g.restore(); }
    T(g, 'HOLD', 134, y - 35, S.ASH, 'center'); T(g, 'THE MASK DOES', 134, y - 25, k > 0.1 ? S.WHITE : S.HIS, 'center'); T(g, 'PALE ONE HEALS ' + heal, 134, y - 15, S.BONE, 'center');
  };
  // after the fight: the same paper on the same dark
  var c = R.Scenes && R.Scenes.card, dr;
  function late() { c = R.Scenes && R.Scenes.card; if (!c || c.soot) return; c.soot = 1; dr = c.draw; c.draw = function (g) {
    var E = R.Engine, a = c.a, b = c.b, ls, h; if (!on() || a.fire || a.hand) return dr.call(this, g); R.D.rect(g, 0, 0, E.W, E.H, S.INK); S.stroke(g, -6, E.H * 0.2, 150, 46, 0, 1, 61, false); S.stroke(g, 40, E.H * 0.56, 160, 30, 0, 1, 62, false);
    ls = [a.head || ''].concat(a.lines || []); sheet(g, 8, E.H * 0.4, 164, ls, true, false); S.paper(g, b.x, b.y + (c.pr ? 2 : 0), b.w, b.h, 63, { kind: c.pr ? 2 : 3, deep: 2 }); T(g, a.button || 'GO ON', 90, b.y + 9 + (c.pr ? 2 : 0), S.WHITE, 'center'); }; }
  R.Hud.late = late;
})(globalThis.RIVAL = globalThis.RIVAL || {});
