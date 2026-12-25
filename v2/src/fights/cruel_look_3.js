// SHOW ME MY RIVAL 2.0 - the Cruel, stage 3: IT STANDS ON THE CEILING. Contract: CRUEL_LOOKS.md.
// It hangs upside down from the top edge of the place, in front of you, and does not move at all: no breath, no
// tremble. The hole of its head hangs at the height of your face; its long arm hangs over you. There is a floor only
// under you. It never walks: it is in one place, then in another. Its blows come straight down.
(function (R) {
  'use strict';
  var DOORS = [[14, 0.52], [41, 0.5], [66, 0.53], [97, 0.5]], REST = 96, EDGE = 66;      // the four doors this stage has left; where it hangs; where your floor ends
  function init(st) {
    var fx = st.he.fx;
    if (fx.look !== 3) { fx.look = 3; fx.s = 9; fx.x = REST; fx.dy = 0; fx.arm = 'rest'; fx.lag = 0; fx.black = 0; }
    return fx;
  }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }

  R.CruelLooks = R.CruelLooks || {};
  R.CruelLooks[3] = {
    noFloor: true,
    back: function (g, x, y, W, H, t, st) {
      var D = R.D, fx = init(st), fy = y + st.floorY, i, w = fx.s < 1 ? W : EDGE; st.edge = fx.s < 1 ? 0 : EDGE;
      // no doors here: nothing behind it, so the hanging shape is alone in the black
      D.rect(g, x - 8, fy, w + 8, 1, 4); D.rect(g, x - 8, fy + 1, w + 8, H - st.floorY - 1, 2);      // a floor only under you
    },
    body: function (g, o, st) {
      var fx = init(st), top = o.y - st.floorY, sx = o.x - st.he.x, tg;
      // struck, it swings from its feet and takes its time to hang still again
      var sw = fx.sw === undefined ? 0 : Math.sin((st.t - fx.sw) * 7.5) * 0.42 * Math.exp(-(st.t - fx.sw) * 1.9);
      o.still = true; o.t = 0; o.x = sx + fx.x; o.lag = fx.lag;
      if (fx.s < 2) { o.pose = 'idle'; return; }                       // become: it is still on the floor
      o.hung = true; o.y = top + 1 + fx.dy;
      tg = fx.arm === 'you' && o.to ? { x: o.to.x - 2, y: o.to.y - 4 }                           // onto you
        : fx.arm === 'up' ? { x: o.x - 30, y: o.y + 52 }                                          // drawn up, before it comes down
        : fx.arm === 'flat' ? null                                                                // flat on the ceiling
         : { x: sx + st.you.home + 21, y: top + st.floorY - 20 };                                   // at rest: it hangs over your head
      o.pose = { lean: (fx.arm === 'up' ? -0.12 : 0) - sw, crouch: 0, reach: tg ? 1 : 0 };
      if (tg) o.to = { x: tg.x, y: 2 * o.y - tg.y };                   // the body is drawn mirrored: mirror the point it reaches for
    },
    front: function (g, x, y, W, H, t, st) {
      if (init(st).black > 0) R.D.rect(g, x - 8, y, W + 16, H, 1);     // become: the picture is gone for a moment
    },
    move: function (st, phase, x) {
      var fx = init(st), he = st.he, mine = x.won !== 'you';
      if (phase === 'wind') { fx.arm = 'up'; }
      else if (phase === 'strike') { fx.arm = 'you'; if (!mine) { fx.x = st.W / 2 + 4; fx.dy = 12; } if (mine) { fx.x = st.W / 2 - 26 + 13; fx.dy = -46; } }      // it is over you, half of it above the picture
      else if (phase === 'hit') { if (x.won === 'you') { fx.arm = 'flat'; fx.dy = 6; fx.x = st.W / 2 + 14; fx.sw = st.t; } }           // it reached down into your blade: the blow goes through its head and it swings
      else if (phase === 'after') { if (x.won !== 'you') fx.dy = -24; }
      else if (phase === 'home' || phase === 'rest') { fx.x = REST; fx.dy = 0; fx.arm = 'rest'; fx.lag = 0; }
      he.x = fx.x; he.lag = 0;
    },
    update: function (st, dt) { var fx = init(st); if (fx.black > 0) fx.black -= dt; },
    // about 3 seconds: its floor goes; the picture goes; it is on the ceiling; it is nearer; it is over you
    become: function* (sc, st) {
      var fx = init(st);
      fx.s = 0; fx.x = st.he.home; fx.dy = 0; fx.arm = 'flat'; fx.lag = 0; yield 0.6;
      fx.s = 1; sfx('seal', { pitch: 0.5 }); yield 0.6;                 // the floor under it is gone. It stands
      fx.black = 0.12; yield 0.1;
      fx.s = 2; yield 0.65;                                            // it stands on the ceiling
      fx.x = Math.round((st.he.home + REST) / 2) + 4; yield 0.4;
      fx.x = REST; fx.s = 9; yield 0.25;
      fx.arm = 'rest'; sfx('seal', { pitch: 0.4 }); yield 0.5;         // the arm hangs over you
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
