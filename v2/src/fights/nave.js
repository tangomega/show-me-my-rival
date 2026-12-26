// SHOW ME MY RIVAL 2.0 - fight 1: the Nave: ground. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var NV = {};
  // The door, both ways: a shove, the doors fly open, white light, and the one who had no step left goes out into it.
  function out(mine) {
    return function (g, r, u, D) {
      var cx = r.x + r.w / 2, fy = r.y + r.h * 0.8, open = Math.max(0, Math.min(1, (u - 0.25) / 0.2)), fly = Math.max(0, Math.min(1, (u - 0.3) / 0.45)), i;
      var dw = mine ? 34 : 18, dh = mine ? 118 : 58, w = dw * (1 - open * 0.8), s = (mine ? 3.2 : 2.6) * (1 - fly * 0.72), y = fy - Math.sin(fly * Math.PI) * 26 - fly * 8;
      D.rect(g, r.x, r.y, r.w, r.h, 7); for (i = 0; i < 5; i++) D.rect(g, r.x + 6 + i * 42, r.y, 11, fy - r.y, 4);
      D.rect(g, r.x, fy, r.w, r.y + r.h - fy, 2);
      D.rect(g, cx - dw - 6, fy - dh - 6, dw * 2 + 12, dh + 6, 2); D.rect(g, cx - dw, fy - dh, dw * 2, dh, 10);                             // the frame and what is behind it
      if (open) D.poly(g, [cx - dw, fy, cx + dw, fy, cx + dw + 60 * open, r.y + r.h, cx - dw - 60 * open, r.y + r.h], 10);                  // the light falls in
      if (mine) R.Rooms.him(g, cx, y, s); else if (fly < 1) D.poly(g, [cx - 4 * s, y, cx + 4 * s, y, cx + 2 * s, y - 10 * s, cx, y - 14 * s, cx - 2 * s, y - 10 * s], 7);
      D.rect(g, cx - dw, fy - dh, w, dh, 4); D.rect(g, cx + dw - w, fy - dh, w, dh, 4);                                                      // the two leaves
      if (!open) (mine ? R.Rooms.him : R.Rooms.hood)(g, cx, fy, s);
      if (mine) { if (u < 0.4) D.line(g, cx - 60 + u * 90, fy + 24, cx - 12 + u * 30, fy - 24, 10, 3); R.Rooms.hood(g, cx - 52, fy + 34, 4); } else R.Rooms.him(g, cx + 54, fy + 34, 5);
      D.rect(g, r.x, r.y + r.h - 19, r.w, 19, 1);
      R.Font.draw(g, mine ? 'OUT THROUGH HIS OWN DOORS' : 'OUT OF THE SMALL DOOR', cx, r.y + r.h - 13, 10, { align: 'center' });
    };
  }
  R.Fights.add({
    id: 'nave', name: 'THE NAVE', sentence: 'nave', row: 1, hpR: 16, sloppy: 0.6, cfg: { hpP: 16 }, bookY: 20, depth: 3, music: 'nave', fallbackMusic: 'boss',
    enter: fresh(NV), update: tick(NV), moment: out(true), momentLost: out(false),
    look: {
      look: 'nave', form: 'nave',
      pal: { paper: '#cfd2d4', mid: '#8a9099', ink: '#14161b', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#ecc66c', edge: '#14161b' },
      back: function (d) {
        var i, st = NV.F && NV.F.room.steps ? NV.F.room.steps : { p: 3, r: 3 };
        d.fill('paper');
        for (i = 0; i < 7; i++) d.box(-330 + i * 110, 0, 26, 400, 'mid', 0.45);            // the pillars, far
        d.box(-400, 150, 800, 12, 'mid', 0.45);
        // his doors on the right, twice a man's height; they stand open once the place has broken
        d.box(150, 0, 86, 150, 'ink', 0.9); d.box(156, 0, 74, 142, NV.broken ? 'accent' : 'mid', 0.9);
        if (!NV.broken) d.box(191, 0, 4, 142, 'ink', 0.9); else d.tri(156, 0, 230, 0, 60, -40, 'accent', 0.9);
        d.box(-196, 0, 34, 62, 'ink', 0.9); d.box(-192, 0, 26, 56, 'mid', 0.9);              // your small door on the left
        d.floor('ink');
        for (i = -3; i <= 3; i++) d.box(i * 44 - 20, -7, 40, 4, (i < 0 ? -i <= st.p : i > 0 ? i <= st.r : true) ? 'mid' : 'ink');   // the steps still free behind each
      }
    },
    see: X.keepHp,
    // the aisle from your small door to his great ones: a stone for every step still free behind each
    draw: function (g, sc) {
      var D = R.D, r = sc.rect, y = r.y, F = sc.view, st = F.room.steps, n = F.room.max, i, on = (NV.t % 0.8) < 0.5;
      D.rect(g, 0, y, R.Engine.W, 19, 1);
      D.rect(g, 3, y + 4, 8, 13, st.p === 1 && on ? 18 : 7); D.rect(g, 5, y + 7, 4, 10, 1);
      for (i = 0; i < n; i++) D.rect(g, 16 + i * 20, y + 11, 17, 5, i >= n - st.p ? 10 : 4);
      D.rect(g, 80, y + 3, 6, 14, 10); D.rect(g, 94, y + 3, 6, 14, 18);                       // you, him
      for (i = 0; i < n; i++) D.rect(g, 107 + i * 20, y + 11, 17, 5, i < st.r ? 18 : 4);
      D.rect(g, 167, y + 1, 11, 16, st.r === 1 && on ? 23 : 7); D.rect(g, 169, y + 4, 7, 13, 1);
      R.Font.draw(g, 'YOU: ' + st.p + (st.p === 1 ? ' STEP' : ' STEPS'), 16, y + 2, 10); R.Font.draw(g, 'HE: ' + st.r + (st.r === 1 ? ' STEP' : ' STEPS'), 165, y + 2, 18, { align: 'right' });
    },
    line: function (res) { if (!res.push) return null; var me = res.won === 'p', t = res.push === 2 ? ' BACK 2 STEPS' : ' BACK A STEP'; return (res.p.k === res.r.k ? 'BOTH STRIKE. ' + (me ? 'YOU HAD FEWER: ' : 'HE HAD FEWER: ') : 'STRIKE BEATS FEINT: ') + (me ? 'HE GOES' : 'YOU GO') + t; },
    on: function* (sc, res) {
      var e = evs(res, 'step'), d = evs(res, 'door'), k = evs(res, 'back');
      if (d) { breakOpen(NV, sc, ''); sfx('deathblow'); sfx('guard_break', { vol: 1 }); R.Engine.shake(6, 0.6); yield* X.scene(NV, sc, 2.8, out(d.side === 'r')); return; }
      if (res.over) return;
      if (k) { sc.say(k.side === 'p' ? 'YOUR GUARD WINS YOU A STEP. ' + k.left + ' BEHIND YOU' : 'HIS GUARD WINS HIM A STEP. ' + k.left + ' BEHIND HIM', 1); sfx('step'); yield 0.8; }
      if (e && e.left === 1) {
        if (e.side === 'r' && breakOpen(NV, sc, 'HIS BACK IS ON THE DOORS. ONE MORE STRIKE')) yield 1.6;
        else { sfx('step'); sc.say(e.side === 'r' ? 'ONE MORE STRIKE AND HE IS OUT' : 'THE DOOR IS AT YOUR BACK. HIS NEXT STRIKE ENDS IT', 1.6); yield 1.4; }
      }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('nave', { sentence: 'nave', fight: 'nave' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
