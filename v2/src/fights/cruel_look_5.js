// SHOW ME MY RIVAL 2.0 - the Cruel, look of stage 5 (the last): IT NO LONGER FITS IN THE PICTURE.
// It stands over you: three thin limbs come down out of the dark and go through the floor, one of them behind your
// back, and one arm hangs from above the top edge to the ground. No body, no doors. Nothing moves between blows.
// Its blow: the arm is gone upward in one frame, and is down on you in one frame. Your blow lands on the near limb.
// The one wrong thing: now and then, held for a long moment, the rim and the hole of its head hang into the top of
// the frame, right over you. It is gone again in one frame. In a fight with the goal "twice running" (st.threat) it
// hangs there exactly while its next blow could end you.
// Contract: CRUEL_LOOKS.md. State is in st.he.fx: { arm:'rest'|'up'|'down', jerk, on, at, n, grow }
(function (R) {
  'use strict';
  var S = 2.6, X = 146, DROP = 30, HAND = { x: 71, y: 7 }, HELD = 1.9;
  var GROW = [{ s: 1.28, x: 126, d: 0 }, { s: 1.42, x: 131, d: 6 }, { s: 2, x: 139, d: 16 }, { s: S, x: X, d: DROP }];
  var RIM = [[-8, -10], [1, -13], [9, -8], [10, 3], [6, 12], [-4, 13], [-9, 5]], MSK = [[-1, -7], [6, -6], [6, 4], [2, 9], [-1, 4]];
  function fx(st) {
    var f = st.he.fx;
    if (f.arm === undefined) { f.arm = 'rest'; f.jerk = 0; f.on = false; f.at = st.t + 0.9; f.n = 0; f.grow = null; }
    return f;
  }
  function slab(g, ax, ay, bx, by, wa, wb, c) {                        // a tapering bone from a to b
    var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d;
    R.D.poly(g, [ax + nx * wa, ay + ny * wa, bx + nx * wb, by + ny * wb, bx - nx * wb, by - ny * wb, ax - nx * wa, ay - ny * wa], c);
  }
  function head(g, cx, cy, s, a, c) {                                  // the rim round the hole, one polygon, the hole cut by the even-odd rule. It faces left
    var cs = Math.cos(a), sn = Math.sin(a), pts = [], i, v;
    for (i = 0; i <= RIM.length; i++) { v = RIM[i % RIM.length]; pts.push(Math.round(cx - (v[0] * cs - v[1] * sn) * s), Math.round(cy + (v[0] * sn + v[1] * cs) * s)); }
    for (i = 0; i <= MSK.length; i++) { v = MSK[i % MSK.length]; pts.push(Math.round(cx - (v[0] * cs - v[1] * sn) * s), Math.round(cy + (v[0] * sn + v[1] * cs) * s)); }
    R.D.poly(g, pts, c);
  }
  // Its limbs, from the dark down through the floor: [top x, knee x, knee y (share of the way), floor x, tone]. One is
  // behind you: you stand under it. The one in front is what your blow lands on.
  var LIMBS = [[52, 7, 0.53, 13, 11], [165, 176, 0.44, 160, 11], [148, 112, 0.6, 126, 10]];
  function limbs(g, o, bx, by, fl, jerk, bent) {
    var i, L, ky, kx, j, c, y0 = by - 6;
    for (i = 0; i < 3; i++) {
      L = LIMBS[i]; c = o.flat || L[4]; j = i === 2 ? jerk : 0; ky = Math.round(y0 + (fl - y0) * (L[2] + (bent ? 0.24 : 0))); kx = L[1] + j * 2 + (bent ? (i ? 7 : -5) : 0);
      slab(g, bx + L[0] + j, y0, bx + kx, ky, 3.4, 2.2, c); slab(g, bx + kx, ky, bx + L[3], fl + 4, 2.2, 1.2, c); R.D.disc(g, bx + kx, ky, 4, c);
    }
    o.chest = { x: bx + LIMBS[2][1] + 4, y: by + 74 }; o.head = { x: bx + 90, y: by + 20 }; o.hand = o.chest;
  }
  R.CruelLooks = R.CruelLooks || {};
  R.CruelLooks[5] = {
    back: function () {},                                              // no doors: nothing is far off any more
    move: function (st, phase, x) {
      var f = fx(st);
      f.on = false;
      if (phase === 'wind') { f.arm = 'up'; f.jerk = 0; }                                  // the arm is gone, upward
      else if (phase === 'strike') f.arm = x.won === 'you' ? 'up' : 'down';                // and down on you. If you were faster it never comes
      else if (phase === 'hit') { if (x.won === 'you') f.jerk = 4; else if (x.won === 'none') f.arm = 'rest'; }
      else if (phase === 'after') { f.jerk = 0; if (x.won !== 'he') f.arm = 'rest'; }
      else if (phase === 'home') f.arm = 'rest';
      else if (phase === 'rest') { f.arm = 'rest'; f.jerk = 0; f.at = Math.max(f.at, st.t + 2.5); }
    },
    update: function (st) {
      var f = fx(st), quiet = !st.busy && !f.grow && st.he.pose === 'idle' && st.he.up >= 7;
      if (st.threat !== undefined) { f.on = quiet && st.threat; return; }      // the goal of the last stage: it looks at you when its next blow could end you, and only then
      if (f.on && (!quiet || st.t >= f.end)) { f.on = false; f.n++; f.at = st.t + 9 + (f.n * 5) % 8; }
      else if (!f.on && quiet && st.t >= f.at) { f.on = true; f.end = st.t + HELD; }
    },
    body: function (g, o, st) {
      var f = fx(st), D = R.D, G = f.grow || GROW[3], s = G.s, bx = o.x - st.he.x, by = o.y - st.floorY, bone = o.flat || 10, p = st.he.pose;
      var W = st.W, fl = by + st.floorY, arm = f.arm, sh, h, el, i, a, fa;
      if (!st.busy && typeof p === 'string' && p.indexOf('hit') === 0) arm = 'down';       // its blow hangs over you (the offer)
      o.x = bx + G.x + f.jerk; o.y = fl + G.d; o.s = s; o.still = true; o.lag = 0;
      if (st.he.up >= 7) { o.up = 6.4; if (p === 'idle' || p === 'ready' || st.busy || arm === 'down') o.pose = 'idle'; }   // it draws no arms of its own; the legs stay where they are
      var whole = st.he.up >= 7 && s === S;
      if (whole) { limbs(g, o, bx, by, fl, f.jerk, !st.busy && (p === 'kneel' || p === 'down' || p === 'stagger')); }
      else R.Under.draw(g, st.rec, o);
      if (st.he.up >= 7) {                                             // the arm, from wherever its shoulder is, above the top edge
        sh = whole ? { x: bx + 104, y: by - 40 } : { x: o.chest.x, y: o.chest.y };
        if (arm === 'up') h = { x: sh.x - 30, y: Math.min(sh.y, by) - 40 * s };
        else if (arm === 'down' && o.to) h = { x: Math.round(o.to.x) + 1, y: Math.round(o.to.y) - 11 };
        else h = { x: bx + HAND.x + f.jerk, y: fl + HAND.y };
        if (arm === 'down') { el = { x: h.x + 7, y: Math.min(by - 12, sh.y + 20) }; fa = Math.PI / 2; }
        else { el = { x: Math.round((sh.x + h.x) / 2 - 5 * s), y: Math.round((sh.y + h.y) / 2 - 3 * s) }; fa = Math.PI; }
        slab(g, sh.x, sh.y, el.x, el.y, 2 * s, 1.7 * s, bone); D.disc(g, el.x, el.y, Math.max(2, 2 * s), bone);
        slab(g, el.x, el.y, h.x, h.y, 1.6 * s, 1.2 * s, bone);
        for (i = -1; i <= 1; i++) { a = fa + i * (arm === 'down' ? 0.5 : 0.3); D.line(g, h.x, h.y, h.x + Math.cos(a) * 7 * s, h.y + Math.sin(a) * 5 * s, bone, Math.max(2, Math.round(1.2 * s))); }
      } else h = o.hand;
      // where the mask may hang: always inside the frame
      o.hand = arm === 'rest' && h ? { x: Math.max(bx + 20, Math.min(bx + W - 24, h.x + 6)), y: Math.min(fl - 6, h.y - 14) } : { x: bx + W - 34, y: fl - 30 };
      o.chest = { x: Math.max(bx + 30, Math.min(bx + W - 24, o.chest.x)), y: Math.max(by + 26, Math.min(fl - 40, o.chest.y)) };
      o.head = { x: Math.max(bx + 20, Math.min(bx + W - 20, o.head.x)), y: Math.max(by + 10, o.head.y) };
      return false;
    },
    front: function (g, x, y, W, H, t, st) {
      var f = fx(st);
      if (!f.grow || f.grow.s === S) { R.D.rect(g, x - 8, y + st.floorY, W + 16, 1, 4); R.D.rect(g, x - 8, y + st.floorY + 1, W + 16, H - st.floorY - 1, 2); }      // the floor is drawn over its feet: its legs go down through it, and it has no feet
      if (f.on && st.youAt) head(g, Math.round(st.youAt.head.x) + 9, y + 19, S, -0.55, 10);   // it looks. Over you, not over its legs
    },
    become: function* (sc, st) {
      var f = fx(st), i;
      f.on = false; f.arm = 'rest';
      for (i = 0; i < GROW.length; i++) {                              // drawn bigger three times, each held, until the head has left the picture
        f.grow = GROW[i];
        if (i) { try { sc.stage.shake(2 + i); R.Audio.sfx('guard_break', { vol: 0.6, pitch: 0.5 - i * 0.08 }); } catch (e) { /* silent */ } }
        yield i === 0 ? 0.5 : i === GROW.length - 1 ? 0.8 : 0.95;
      }
      f.grow = null; f.at = st.t + 2.5;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
