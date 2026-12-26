// SHOW ME MY RIVAL 2.0 - fight 3, the Kiln. The fire is the only light: two black shapes before an orange wall,
// their shadows huge on it, hundreds of blades hanging above and one great hammer on a chain.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, KL = { t: 0 };
  var BL = []; (function () { var s = 7; for (var i = 0; i < 26; i++) { s = (s * 73 + 11) % 997; BL.push([4 + i * 7 + (s % 3), 8 + (s % 34), s % 5 === 0 ? 2 : 1]); } })();
  R.Fights.add({
    id: 'kiln', name: 'THE KILN', sentence: 'kiln', row: 3, hpR: 20, sloppy: 0.45, cfg: { hpP: 20 }, bookY: 20, depth: 3, music: 'kiln', fallbackMusic: 'boss',
    look: 'kiln', classic: 'kiln', enter: X.fresh(KL), update: X.tick(KL), see: X.keepHp,
    // each fighter's hot iron: the kind of his last heavy blow. It blinks while he holds a heavy blow of that kind
    draw: function (g, sc) {
      var D = R.D, y = sc.rect.y, F = sc.view, S = R.Rule.sentences.kiln, on = (KL.t % 0.8) < 0.5, i, w, k, x, c;
      if (sc.stage.classic && !F.room.hot.p && !F.room.hot.r) return;      // nothing is hot yet: nothing to show
      if (!sc.stage.classic) D.rect(g, 0, y, R.Engine.W, 19, 1);
      if (sc.stage.classic) { D.rect(g, 1, y + 4, 52, 11, 1); D.rect(g, 128, y + 4, 51, 11, 1); }
      R.Font.draw(g, 'YOUR IRON', 4, y + 6, 10); R.Font.draw(g, 'HIS IRON', 176, y + 6, 18, { align: 'right' });
      for (i = 0; i < 2; i++) {
        w = i ? 'r' : 'p'; k = F.room.hot[w]; x = i ? 96 : 62; c = i ? 18 : 10;
        D.rect(g, x, y + 1, 22, 17, k && on && S.ends(F, w, k) ? 23 : 7); D.rect(g, x + 1, y + 2, 20, 15, k ? c : 1);
        if (k) D.icon(g, k, x + 7, y + 5, i ? 10 : 1);
      }
    },
    on: function* (sc, res) {
      var h = X.evs(res, 'hot'), f = X.evs(res, 'full'), n;
      if (f) { X.breakOpen(KL, sc, ''); X.sfx('deathblow'); R.Engine.shake(6, 0.6); n = NAME[f.k]; sc.say(f.side === 'p' ? 'YOUR HOT ' + n + ' LANDS AGAIN. HE BREAKS' : 'HIS HOT ' + n + ' LANDS AGAIN. YOU BREAK', 2); yield 1.8; return; }
      if (res.over) return;
      if (h) {
        X.sfx('clang', { vol: 0.8, pitch: 0.8 }); R.Engine.shake(2, 0.2); n = NAME[h.k];
        // a threat only while that kind is still in the hand; otherwise it says what the heat is worth later
        var me = h.side === 'p', who = me ? 'YOUR ' : 'HIS ', has = R.Rule.left(sc.F, h.side, h.k) > 0;
        sc.say(who + n + ' IS HOT' + (h.from ? ', ' + who + NAME[h.from] + ' IS COLD' : '') + '. ' + (has ? 'ONCE MORE AT 3 OR MORE AND ' + (me ? 'YOU WIN' : 'YOU LOSE') : (me ? 'IT STAYS HOT FOR YOUR NEXT HAND' : 'IT STAYS HOT FOR HIS NEXT HAND')), 2.2); yield sc.stage.classic ? 0.4 : 1.9;      // the line stays while you choose
      }
    },
    place: {
      bg: [24, 15, 1], accent: 21, floor: 0.82, shadows: true,
      you: { body: 2, inner: 14, blade: 23, dark: 1 },
      he: { body: 1, inner: 16, blade: 23, mask: 10, scarf: 18, dark: 1, spent: 13 },
      back: function (g, x, y, W, H, t) {
        var D = R.D, fy = y + Math.round(H * 0.82), fl = Math.floor(t * 6) % 3;
        // the mouth of the fire, low and wide, the only light
        D.poly(g, [x + 40, fy, x + 52, fy - 46, x + 90, fy - 58 - fl, x + 128, fy - 46, x + 140, fy], 20);
        D.poly(g, [x + 56, fy, x + 64, fy - 30, x + 90, fy - 40 - fl * 2, x + 116, fy - 30, x + 124, fy], 21);
        D.poly(g, [x + 74, fy, x + 80, fy - 14 - fl, x + 90, fy - 22, x + 100, fy - 14 + fl, x + 106, fy], 22);
      },
      front: function (g, x, y, W, H, t) {
        var D = R.D, i, sw = Math.round(Math.sin(t * 0.7) * 2);
        for (i = 0; i < BL.length; i++) D.rect(g, x + BL[i][0], y, BL[i][2], BL[i][1], 15);       // the hanging blades
        D.line(g, x + 90, y, x + 90 + sw, y + 30, 15, 1);                                         // the chain
        D.rect(g, x + 78 + sw, y + 30, 24, 11, 15); D.rect(g, x + 88 + sw, y + 41, 4, 16, 15);    // the great hammer
      }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
