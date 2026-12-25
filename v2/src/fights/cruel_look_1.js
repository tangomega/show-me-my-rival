// SHOW ME MY RIVAL 2.0 - the Cruel, look of stage 1: IT STANDS FAR TOO STILL, AND IT WALKS SIDEWAYS THROUGH THE PICTURE.
// At rest nothing of it moves: no tremble, no breath, no trailing cut parts. To strike it does not come toward you:
// the whole locked picture of it slides flat to the left in hard steps of several pixels, eight a second, its legs
// not moving, strikes with the arm alone, and slides back the same way.
// The one wrong thing: one finger of the hand on the ground keeps another clock. It is one pixel longer, toward you,
// every half second. It is short again each time the thing comes home.
// Contract: CRUEL_LOOKS.md. State is in st.he.fx: { x: where it is drawn, to: where it slides to, n: steps taken, c: the finger's clock }
(function (R) {
  'use strict';
  var HZ = 8, STEP = 7, NEAR = 21, CREEP = 0.5, MOST = 16;
  var REST = { lean: 0, crouch: 0, reach: 0 }, WIND = { lean: 0, crouch: 0, reach: -0.45 }, HIT = { lean: 0, crouch: 0, reach: 1 };
  function fx(st) {
    var f = st.he.fx;
    if (f.x === undefined) { f.x = st.he.home; f.to = st.he.home; f.n = 0; f.c = 0; f.pose = REST; }
    return f;
  }
  R.CruelLooks = R.CruelLooks || {};
  R.CruelLooks[1] = {
    move: function (st, phase, x) {
      var f = fx(st), home = st.he.home;
      if (phase === 'wind') { f.to = home - NEAR; f.pose = WIND; f.c = -1; }             // it starts to slide at once; the arm goes back, nothing else does
      else if (phase === 'strike') { f.x = f.to; f.pose = HIT; }                           // wherever the clock had it, it is there now
      else if (phase === 'hit') {
        if (x.won === 'you') { f.x = home - NEAR + STEP * 2; f.pose = REST; }              // hit, it is two steps back in one frame, upright, as if nothing was thrown
        else if (x.won === 'none') f.pose = REST;
      } else if (phase === 'after') { f.to = home; f.pose = REST; }                        // and slides back the way it came
      else if (phase === 'rest') { f.c = 0; }
    },
    update: function (st, dt) {
      var f = fx(st), n = Math.floor(st.t * HZ), p = st.he.pose, hung = !st.busy && typeof p === 'string' && p.indexOf('hit') === 0;
      if (hung) { f.x = f.to = st.he.home - NEAR; f.pose = HIT; f.hung = true; f.c = -1; }   // its blow hangs over you (the offer): it stays where it struck
      else if (f.hung) { f.hung = false; f.to = st.he.home; f.pose = REST; f.c = 0; }
      if (n !== f.n) {                                                                     // the stepped clock: one hard step, or none
        f.n = n;
        if (f.x > f.to) f.x = Math.max(f.to, f.x - STEP); else if (f.x < f.to) f.x = Math.min(f.to, f.x + STEP);
      }
      if (f.c >= 0 && f.x === st.he.home) f.c += dt;
    },
    body: function (g, o, st) {
      var f = fx(st), D = R.D, bone = o.flat || 10, k, hx, hy, p = st.he.pose, sd = st.rec.endings && st.rec.endings[4] === 'F' ? -1 : 1;
      var own = st.he.up >= 7 && (st.busy || f.hung || p === 'idle' || p === 'ready');       // folding, kneeling, falling: the stage's own poses
      o.x += f.x - st.he.x; o.still = true; o.lag = 0; if (own) o.pose = f.pose;
      R.Under.draw(g, st.rec, o);
      if (own && f.pose === REST && f.x === st.he.home && st.rec.most !== 'G') {
        k = Math.min(MOST, Math.floor(Math.max(0, f.c) / CREEP));
        hx = Math.round(o.hand.x); hy = Math.round(o.hand.y);
        if (k > 0) {                                                                       // the finger
          k += Math.round(7 * o.s);
          if (st.rec.most === 'F') D.rect(g, hx - 1, hy, 2, k, bone);                      // the hanging hand: it grows down
          else if (sd > 0) D.rect(g, hx - k, hy - 1, k, 2, bone);                          // the hand on the ground: along the ground, the way the hand points
          else D.rect(g, hx, hy - 1, k, 2, bone);
        }
        o.hand = { x: Math.round((o.hand.x + o.chest.x) / 2), y: Math.round((o.hand.y + o.chest.y) / 2) + 6 };   // the mask hangs on the arm, not on that hand
      }
      return false;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
