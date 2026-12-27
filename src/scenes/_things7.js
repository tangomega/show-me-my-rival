// SHOW ME MY RIVAL - what you took, on screen (rules: src/game/things7.js). Yours stand in the row above the three moves:
// the first tap says what one does, the second uses it. His stand small under his posture, and he says what he uses.
(function (R) {
  'use strict';
  var C2 = { align: 'center' }, W = 18, PITCH = 20;
  function hex(i) { return R.Pal.hex[i]; }

  // A: { S, L, st, word, sfx, sync(), hold() }
  function create(A) {
    var S = A.S, L = A.L, st = A.st, H = R.Things7, T = R.Text.things7, G = R.Game, sel = null, his_ = null, row = -99, t = 0, gone = [];
    function all() { return S.duel && S.duel.things || null; }
    function sealed() { return G.run.pending ? G.run.pending.sealed : null; }
    function can(id) { return S.input && S.choice === null && !A.hold() && H.able(S.duel, 'p', id, sealed()); }
    function x0() { return 4 + S.actives.length * 26; }
    function at(x, y) {
      var a = all(), i;
      if (!a || y < L.rowY + 1 || y >= L.rowY + 23) return null;
      i = Math.floor((x - x0()) / PITCH);
      return x >= x0() && i >= 0 && i < a.p.length ? a.p[i] : null;
    }
    function icon(g, id, x, y) { if (R.Art.spriteImg && R.Art.spriteImg('thing_' + id)) R.Art.sprite(g, 'thing_' + id, x, y); else R.Font.draw(g, T.name[id].slice(4, 6), x + 6, y + 2, 23, C2); }

    // A tap in the row, or anywhere while one is open. true: the tap is used up
    function tap(x, y) {
      var id, i;
      if (!all() || !S.input || S.choice !== null || A.hold()) { sel = null; return false; }
      i = Math.floor((177 - x) / 15); his_ = y >= row && y < row + 14 && i >= 0 && i < all().r.length && all().r[i] !== his_ ? all().r[i] : null; if (his_) { sel = null; A.sfx('tick'); return true; }
      id = at(x, y);
      if (id && id === sel && can(id)) { sel = null; use(id); return true; }
      if (id) { sel = id; t = 0; A.sfx('tick'); return true; }
      if (sel) { sel = null; return y < L.btnY; }      // beside it: closed. On a move: that move is played
      return false;
    }
    function use(id) {
      if (R.Save.stale || R.Save.check()) { G.reboot(); return; }      // a stale tab would show it and lose it
      var o = H.spend(S.duel, 'p', id, sealed());
      if (!o) { A.sfx('back'); return; }
      A.sfx('boon'); R.Engine.buzz(16); gone.push({ id: id, t: 0, x: x0() + S.duel.things.p.length * PITCH });
      if (o.use === 'again') { G.run.pending = null; G.save(); S.choice = 'again'; return; }
      if (o.use === 'show' && S.reveal) S.reveal('glimpse'); else if (o.use === 'true' && S.reveal) S.reveal('honesty');
      G.save(); A.sync(); A.word(T.used(o), 21); act(o);
    }
    function act(o) { var f = R.ThingArt && R.ThingArt[o.id], a = o.side === 'p' ? st.p : st.r; if (!f) st.kit.ring(a.x, -26, 46, 1, 0.4, 21, 4); return f ? f(st, a, a === st.p ? st.r : st.p) : null; }

    // His turn begins, or a hard blow has just landed on him: does he use one? Returns true when the last exchange is undone.
    function* his(when) {
      var id = H.his(S.duel, when), o, g;
      if (!id) return false;
      o = H.spend(S.duel, 'r', id, null); if (!o) return false;
      if (o.use === 'again') { G.run.pending = null; G.save(); }
      A.sfx('mind', { pitch: 0.7 }); R.Engine.buzz(24); A.word(T.its(o), 19, true); g = act(o);
      if (g) yield* st.quick(g); else yield 0.7;
      A.sync();
      return o.use === 'again';
    }
    // The curtain, for whoever pulled it: the light goes, and everything stands where it stood.
    function* back(side) {
      var o = { id: 'curtain', side: side, use: 'again' }, g;
      if (side === 'p') { A.word(T.used(o), 21, true); g = act(o); if (g) yield* st.quick(g); }
      if (!g) { st.kit.black(1); A.sfx('silence'); yield 0.3; st.kit.black(0); }
      A.sync(true); A.sfx('crack'); yield 0.25;
    }

    function plate(g, l, y, c) {
      var w = Math.max(R.Font.width(l[0]), R.Font.width(l[1])) + 8, x = Math.min(90, 179 - (w >> 1));
      g.fillStyle = hex(c); g.fillRect(x - (w >> 1) - 1, y, w + 2, 24); g.fillStyle = hex(1); g.fillRect(x - (w >> 1), y + 1, w, 22);
      R.Font.draw(g, l[0], x, y + 4, 23, C2); R.Font.draw(g, l[1], x, y + 14, c, C2);
    }
    function update(dt) { t += dt; for (var i = gone.length - 1; i >= 0; i--) if ((gone[i].t += dt) > 0.5) gone.splice(i, 1); if (!S.input) sel = his_ = null; }
    function draw(g) {
      var a = all(), i, id, x, y = L.rowY + 1, on;
      if (!a) return;
      for (i = 0; i < a.p.length; i++) {
        id = a.p[i]; x = x0() + i * PITCH; on = can(id);
        g.fillStyle = hex(id === sel ? 23 : on ? 21 : 5); g.fillRect(x, y + 1, W, W); g.fillStyle = hex(id === sel ? 4 : 2); g.fillRect(x + 1, y + 2, W - 2, W - 2);
        if (!on) g.globalAlpha = 0.45; icon(g, id, x + 3, y + 4); g.globalAlpha = 1;
      }
      for (i = 0; i < gone.length; i++) if (Math.floor(gone[i].t * 16) & 1) icon(g, gone[i].id, gone[i].x + 3, y + 4 - Math.round(gone[i].t * 30));
      if (sel && a.p.indexOf(sel) >= 0) {
        plate(g, [T.name[sel] + ': ' + T.line[sel], can(sel) ? T.tap : T.not], L.rowY - 24, 21);
      }
    }
    // His, under his own bar, from the right
    function hud(g, y) {
      var a = all(), i;
      if (!a) return;
      row = y;
      for (i = 0; i < a.r.length; i++) { g.fillStyle = hex(19); g.fillRect(163 - i * 15, y, 14, 14); g.fillStyle = hex(2); g.fillRect(164 - i * 15, y + 1, 12, 12); icon(g, a.r[i], 164 - i * 15, y + 1); }
      if (his_ && a.r.indexOf(his_) >= 0) plate(g, [T.has + T.name[his_], T.theirs[his_]], y + 16, 19);
    }
    return { tap: tap, his: his, back: back, update: update, draw: draw, hud: hud, open: function () { return sel; } };
  }
  R.Things7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
