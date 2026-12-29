// SHOW ME MY RIVAL 2.0 - the Cruel, stage 2: IT IS DOWN ON ITS HANDS, AND IT DOES NOT WALK.
// It has no legs any more: it is a back, a neck and an arm on the floor, the hole of its head near your height. It never moves smoothly: it holds dead
// still, and between two frames it is somewhere nearer. Nothing of it breathes or trembles. The one wrong thing:
// every few seconds its head hangs straight down off its neck for a moment, and then it is not. Contract: CRUEL_LOOKS.md
(function (R) {
  'use strict';
  var BACK = 18, LOW = { lean: 0.62, crouch: 1.42, reach: 0 }, TICK = 2.9, WRONG = 0.22;
  var MAP = {
    idle: LOW, ready: LOW,
    windS: { lean: 0.62, crouch: 1.42, reach: -0.45 }, windG: { lean: 0.62, crouch: 1.42, reach: -0.45 }, windF: { lean: 0.62, crouch: 1.42, reach: -0.45 },
    hitS: { lean: 0.62, crouch: 1.42, reach: 1 }, hitG: { lean: 0.62, crouch: 1.42, reach: 1 }, hitF: { lean: 0.62, crouch: 1.42, reach: 1 },
    recoil: { lean: -0.35, crouch: 1.42, reach: -0.25 }, stagger: { lean: 0.1, crouch: 1.42, reach: 0 }
  };
  // the far doors: three close together, low and to the left, and the bone one alone
  var DOORS = [[22, 0.47, 3, 7], [31, 0.48, 2, 7], [37, 0.47, 2, 7], [151, 0.4, 4, 10]];
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function fxOf(st) { var f = st.he.fx; if (f.tick === undefined) { f.tick = 1.0; f.wrong = 0; f.hops = null; f.hopT = 0; f.pose = null; } return f; }
  function other(rec) {                                                // the same record, the neck put on another way
    var e = (rec.endings || []).slice(0, 6); while (e.length < 6) e.push('S');
    e[5] = e[5] === 'G' ? 'S' : 'G';
    return { endings: e, most: rec.most, open: rec.open };
  }

  R.CruelLooks = R.CruelLooks || {};
  R.CruelLooks[2] = {
    back: function (g, x, y, W, H) {
      for (var i = 0; i < DOORS.length; i++) R.D.rect(g, x + DOORS[i][0], y + Math.round(H * DOORS[i][1]), DOORS[i][2], DOORS[i][2] * 2 + 1, DOORS[i][3]);
    },
    body: function (g, o, st) {
      var f = fxOf(st), he = st.he;
      o.still = true; o.lag = 0; o.x += BACK; if (!f.legs) o.legs = false;                                       // nothing of it breathes, nothing trails
      if (f.pose) o.pose = f.pose; else if (typeof he.pose === 'string' && MAP[he.pose]) o.pose = MAP[he.pose];
      if (f.wrong > 0) { R.Under.draw(g, f.alt || (f.alt = other(st.rec)), o); return false; }
    },
    move: function (st, phase, x) {
      var f = fxOf(st), he = st.he, w = Math.max(1, (x && x.weight) || 1), wind = 0.34 + Math.min(1, (w - 1) / 10) * 0.5;
      f.wrong = 0;
      if (phase === 'wind') { he.x = he.home; f.hops = [[wind * 0.38, he.home - 6], [wind * 0.72, he.home - 12]]; f.hopT = 0; }   // still, then nearer, then nearer
      else if (phase === 'strike') { f.hops = null; he.x = he.home - 12; }
      else if (phase === 'hit') { f.hops = null; if (x.won === 'you') he.x = he.home - 4; else he.x = he.home - 12; }
      else if (phase === 'after') { he.x = he.home - 6; }             // it goes back the way it came: in two places, never between
      else if (phase === 'rest') { f.hops = null; f.tick = TICK * 0.6; }
    },
    update: function (st, dt) {
      var f = fxOf(st), he = st.he;
      if (f.hops) { f.hopT += dt; while (f.hops.length && f.hopT >= f.hops[0][0]) { he.x = f.hops.shift()[1]; } if (!f.hops.length) f.hops = null; }
      if (f.wrong > 0) { f.wrong -= dt; return; }
      if (st.busy || f.pose) return;
      f.tick -= dt;
      if (f.tick <= 0) { f.tick = TICK; f.wrong = WRONG; }
    },
    // The standing thing goes down in four held drawings: bent double, then the legs go, then the hand, then it is nearer.
    become: function* (sc, st) {
      var f = fxOf(st), he = st.he;
      f.wrong = 0; f.hops = null; he.x = he.home; he.lag = 0; f.legs = true;
      f.pose = { lean: 0, crouch: 0, reach: 0 }; yield 0.55;
      f.pose = { lean: 1.0, crouch: 0, reach: 0 }; sfx('guard_break', { vol: 0.5, pitch: 0.42 }); yield 0.75;        // it is bent double, and its legs have not noticed
      f.legs = false; f.pose = { lean: LOW.lean, crouch: 0.2, reach: 0 }; yield 0.5;                 // there are no legs. It has not fallen yet
      f.pose = { lean: LOW.lean, crouch: LOW.crouch, reach: -0.45 }; sfx('guard_break', { vol: 0.4, pitch: 0.36 }); yield 0.6;       // the legs are gone, one arm is up
      f.pose = { lean: LOW.lean, crouch: LOW.crouch, reach: 0 }; sfx('guard_break', { vol: 0.6, pitch: 0.3 }); yield 0.7;   // the hand is down
      he.x = he.home - 6; yield 0.45;                                 // and it is nearer
      f.wrong = WRONG; yield WRONG + 0.05;                             // the head
      he.x = he.home; f.pose = null; f.tick = TICK; yield 0.3;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
