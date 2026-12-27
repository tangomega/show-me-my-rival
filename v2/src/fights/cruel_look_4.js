// SHOW ME MY RIVAL 2.0 - the Cruel, stage 4: YOU ONLY SEE IT WHERE THE DOOR IS OPEN. Contract: CRUEL_LOOKS.md.
// The place is black. One door is left and it stands open: a tall bone-white slit, far too tall for you. The thing is
// black in the black; you see only the part of it that stands in front of the door. It does not walk: it is in one
// place, then in another, so the door is clear, then blocked, then cut by a piece of it. When it strikes, only its
// arm comes out to you, in bone. Sometimes its head is before
// the door, and all the light there is comes through the hole. When you strike it the door is thrown wide for the length
// of the blow, and it stands in it, black. Its bone is never seen here but for the arm.
(function (R) {
  'use strict';
  var SX = 96, SW = 14, SH = 128, EDGE = 80, FLOOR = 70;      // the door; where its arm comes out of the dark; where your floor ends
  var DOORS = [[14, 0.52], [41, 0.5], [66, 0.53], [97, 0.5]];
  var STOPS = [                                                // where it is between exchanges, and for how long
    { x: 176, sec: 1.0 }, { x: 178, go: 62, sec: 2.6 }, { x: 62, eye: 52, sec: 2.2 }, { x: 62, sec: 1.4 }, { x: 60, go: 178, sec: 3.4 },
    { x: 178, eye: 100, sec: 1.8 }, { x: 178, sec: 1.2 }, { x: 178, eye: 74, sec: 0.35 }, { x: 178, eye: 40, sec: 2.2 }
  ];                                                           // eye: its head is before the door, so near that only the hole lets light through
  // Between blows it also crosses the light: from one side to the other at one even pace, its legs still.
  function stop(fx, i) { var h0 = fx.hung; var p = STOPS[i % STOPS.length]; fx.i = i % STOPS.length; fx.x = p.x; fx.pose = p.pose || 'idle'; fx.eye = p.eye || 0; fx.hung = !!p.hung; fx.tm = p.sec; fx.go = p.go || 0; fx.rate = p.go ? (p.go - p.x) / p.sec : 0; }
  function init(st) {
    var fx = st.he.fx;
    if (fx.look !== 4) { fx.look = 4; fx.s = 9; fx.doors = 0; fx.slit = 2; fx.dark = 999; fx.arm = 0; fx.seen = 0; stop(fx, 0); }
    return fx;
  }
  function eye(g, x, y) {                                      // the hole of its head, lit from behind: nothing else of the door is left
    R.D.poly(g, [x - 1, y - 12, x + SW - 2, y - 14, x + SW, y + 5, x + 5, y + 15, x, y + 6], 10);
  }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function seg(g, ax, ay, bx, by, edge, th) {                  // a bone line, only where it is left of the dark's edge
    var k;
    if (ax > bx) { k = ax; ax = bx; bx = k; k = ay; ay = by; by = k; }
    if (ax >= edge) return;
    if (bx > edge) { k = (edge - ax) / (bx - ax); by = ay + (by - ay) * k; bx = edge; }
    R.D.line(g, ax, ay, bx, by, 10, th);
  }

  R.CruelLooks = R.CruelLooks || {};
  R.CruelLooks[4] = {
    noFloor: true,
    back: function (g, x, y, W, H, t, st) {
      st.edge = init(st).s < 9 ? 0 : FLOOR;
      var D = R.D, fx = init(st), fy = y + st.floorY, i, w = fx.s < 9 ? W : FLOOR, h;
      for (i = DOORS.length - fx.doors; i < DOORS.length - 1; i++) D.rect(g, x + DOORS[i][0], y + Math.round(H * DOORS[i][1]) - 6, 9, 19, 4);
      if (fx.slit === 0) D.rect(g, x + 97, y + Math.round(H * 0.5) - 6, 9, 19, 7);
      else if (fx.wide > 1) D.rect(g, x + SX - Math.round(fx.wide * 0.4), fy - SH, SW + Math.round(fx.wide), SH, st.he.flash > 0 ? 23 : 10);          // struck: the door is thrown wide, and there it is, black, all of it, once
      else if (fx.eye && !fx.arm) eye(g, x + SX, fy - fx.eye);
      else { h = fx.slit === 1 ? 58 : SH; D.rect(g, x + SX, fy - h, SW, h, 10); }      // the open door. Shut while you see the thing
      D.rect(g, x - 8, fy, w + 8, 1, 4); D.rect(g, x - 8, fy + 1, w + 8, H - st.floorY - 1, 2);     // a floor only under you
    },
    body: function (g, o, st, t) {
      var fx = init(st), D = R.D, sx = o.x - st.he.x, top = o.y - st.floorY, tg = o.to, S, E, a, q;
      o.x = sx + fx.x;
      if (fx.s < 8) { o.still = true; o.pose = 'idle'; return; }       // become: still in bone, on its floor
      o.flat = 1; o.pose = fx.seen ? 'recoil' : fx.arm ? { lean: 0.2, crouch: 0.1, reach: -0.6 } : fx.pose; o.to = null;
      if (fx.hung) { o.hung = true; o.y = top + 1; }
      st.under(g, st.rec, o);                                      // black on black: it shows only before the door
      if (fx.seen) { o.chest = { x: o.chest.x, y: o.chest.y }; return false; }
      fx.ext = Math.max(0, Math.min(1, (fx.ext || 0) + (fx.arm ? 1 : -1) * Math.min(0.05, Math.max(0, t - (fx.at || t))) * (fx.arm ? 16 : 5))); fx.at = t;
      if (fx.ext > 0.02 && tg) {                                              // its arm, out of the dark, onto you
        S = o.chest; tg = { x: S.x + (tg.x - S.x) * fx.ext, y: S.y + (tg.y - S.y) * fx.ext + (1 - fx.ext) * 26 }; E = { x: S.x + (tg.x - S.x) * 0.66 + 4, y: S.y + (tg.y - S.y) * 0.5 - 12 };      // the elbow is out in your light
        seg(g, S.x, S.y, E.x, E.y, sx + EDGE, 5); seg(g, E.x, E.y, tg.x, tg.y, sx + EDGE, 4);
        if (E.x < sx + EDGE - 3) D.disc(g, E.x, E.y, 3, 10);
        a = Math.atan2(tg.y - E.y, tg.x - E.x);
        for (q = -1; q <= 1; q++) seg(g, tg.x, tg.y, tg.x + Math.cos(a + q * 0.42) * 10, tg.y + Math.sin(a + q * 0.42) * 10, sx + EDGE, 2);
      }
      return false;
    },
    front: function (g, x, y, W, H, t, st) {
      var fx = init(st);
      if (fx.dark < W) R.D.rect(g, x + fx.dark, y, W - fx.dark + 8, H, 1);      // become: the dark closes from the right
    },
    move: function (st, phase, x) {
      var fx = init(st), he = st.he;
      fx.eye = 0; fx.go = 0; if (phase === 'wind') { fx.x = SX + 13; fx.pose = 'windS'; fx.hung = false; fx.arm = 0; }      // it is before the door
      else if (phase === 'strike') { fx.arm = 1; fx.x = SX + 9; }
      else if (phase === 'hit') { if (x.won === 'you') { fx.arm = 0; fx.seen = 1; fx.x = SX + 14; } }   // nearer than the door said
      else if (phase === 'after') { if (fx.seen) { fx.seen = 0; fx.x = 176; fx.pose = 'idle'; } }
      else if (phase === 'home') { fx.arm = 0; if (x.won !== 'you') { fx.x = SX + 24; fx.pose = 'ready'; } }
      else if (phase === 'rest') { fx.go = 0; fx.arm = 0; fx.seen = 0; fx.tm = 1.3; }
      he.x = fx.x; he.lag = 0;
    },
    update: function (st, dt) {
      var fx = init(st);
      fx.wide = (fx.wide || 0) + ((fx.seen ? 82 : 0) - (fx.wide || 0)) * (1 - Math.exp(-dt / (fx.seen ? 0.025 : 0.09)));      // the door flies open, and falls shut
      if (st.busy || fx.s < 9 || fx.seen) return;
      if (fx.go) fx.x += fx.rate * dt;
      fx.tm -= dt; if (fx.tm <= 0) stop(fx, fx.i + 1);
    },
    // about 3 seconds: the doors go out one by one, the last one opens, the dark closes from the right
    become: function* (sc, st) {
      var fx = init(st), W = st.W;
      fx.s = 0; fx.doors = 4; fx.slit = 0; fx.dark = 999; fx.arm = 0; fx.seen = 0; fx.x = st.he.home + 20; fx.pose = 'idle'; fx.hung = false; yield 0.45;
      fx.doors = 3; yield 0.3; fx.doors = 2; yield 0.3; fx.doors = 1; yield 0.4;
      fx.slit = 1; sfx('seal', { pitch: 0.5 }); yield 0.2; fx.slit = 2; yield 0.35;       // the last door opens, too tall
      fx.dark = st.he.home + 20; yield 0.3; fx.dark = SX + SW + 3; yield 0.25;                  // half of it is gone
      fx.dark = 999; fx.s = 9; fx.x = 176; fx.eye = 0; fx.tm = 99; yield 0.7;                      // all of it is gone. The door is clear
      fx.eye = 74; yield 0.9;                                            // the door is not clear
      stop(fx, 0);
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
