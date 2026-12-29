// SHOW ME MY RIVAL 2.0 - the last image of the true ending. E.go('unmask', { results:[{room, held, end, downs}] }).
// The hood's hand is at your mask and waits. Hold, and the mask lifts: the hood under it is empty, you see through
// it. The six blades slide out, the cloak goes down. Then the brown hood is empty too. Nobody is left, and the
// buttons still answer: each one moves its blades on the floor. Played, not watched: nothing lifts without the hold.
(function (R) {
  'use strict';
  var E, sc;
  var SKY = 2, DISC = 11, FLOOR = 4, INK = 1, BONE = 10, BROWN = 24, RED = 18;
  var KINDS = ['S', 'S', 'G', 'G', 'F', 'F'];
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }

  function* main() {
    try { R.Audio.music(null, 0.4); } catch (e) { /* same */ }
    yield 0.8;
    sc.phase = 'wait';                                   // it waits without limit
    yield function () { return sc.lift >= 1; };
    sc.phase = 'empty'; sfx('seal', { vol: 0.6 }); yield 1.6;
    sc.phase = 'blades';
    for (var i = 0; i < 6; i++) { sc.out = i + 1; sfx('tick', { pitch: 0.7 + i * 0.08 }); yield 0.36; }
    yield 0.5;
    sc.phase = 'cloak'; sc.t0 = 0; yield 1.3;
    sc.phase = 'second'; sc.t0 = 0; sfx('seal', { vol: 0.4 }); yield 1.4;
    sc.phase = 'second.down'; sc.t0 = 0; yield 1.5;
    sc.phase = 'buttons'; sc.t0 = 0;
    yield function () { return sc.presses >= 4 || sc.t0 > 14; };
    yield 1.2;
    var rs = sc.results, held = 0, ups = 0, j;
    for (j = 0; j < rs.length; j++) { if (rs[j].held) held++; ups += rs[j].downs || 0; }
    E.go('card', { head: 'YOU HELD ' + held + ' OF ' + rs.length + ' ROOMS', lines: ['IT GOT UP ' + ups + (ups === 1 ? ' TIME.' : ' TIMES.'), 'THIS IS A FIRST BUILD OF THE ENDING.'],
      button: 'TO THE TITLE', next: function () { E.go('title'); }, music: null });
  }

  function cloak(g, cx, fy, w, h, c) {       // a standing cloak, or a flat one when h is small
    var D = R.D;
    D.poly(g, [cx - w, fy, cx - w * 0.62, fy - h * 0.8, cx - w * 0.28, fy - h, cx + w * 0.36, fy - h, cx + w * 0.7, fy - h * 0.8, cx + w * 1.1, fy], c);
  }

  var scene = {
    enter: function (args) {
      E = R.Engine; sc = scene;
      sc.results = (args && args.results) || [];
      sc.phase = 'in'; sc.lift = 0; sc.out = 0; sc.t0 = 0; sc.presses = 0; sc.held = false; sc.pressed = null; sc.twitch = { S: 0, G: 0, F: 0 };
      sc.fy = Math.min(Math.round(E.H * 0.6), E.H - 144);      // the blades on the floor stay clear of the buttons
      sc.handY = E.H - 90; sc.handH = 88 - (E.safe ? Math.min(8, E.safe.bottom || 0) : 0);
      sc.view = R.Rule.newFight({ id: 'unmask' });
      sc.co = E.co(main);
    },
    update: function (dt) {
      sc.t0 += dt;
      if (sc.phase === 'wait') { sc.lift = Math.max(0, Math.min(1, sc.lift + (sc.held ? dt / 2.4 : -dt * 1.2))); }
      for (var k in sc.twitch) if (sc.twitch[k] > 0) sc.twitch[k] = Math.max(0, sc.twitch[k] - dt);
    },
    draw: function (g) {
      var D = R.D, W = E.W, fy = sc.fy, cx = 120, hx = 42, ph = sc.phase, i;
      var after = function (name) { return ['in', 'wait', 'empty', 'blades', 'cloak', 'second', 'second.down', 'buttons'].indexOf(ph) >= ['in', 'wait', 'empty', 'blades', 'cloak', 'second', 'second.down', 'buttons'].indexOf(name); };
      D.rect(g, 0, 0, W, E.H, SKY);
      D.disc(g, 90, fy - 84, 86, DISC);
      D.rect(g, 0, fy, W, E.H - fy, FLOOR);
      // the brown hood: standing, then empty, then down
      var k2 = ph === 'second.down' ? Math.max(0.07, 1 - sc.t0 / 1.1) : after('buttons') ? 0.07 : 1;
      cloak(g, hx, fy, 22, 92 * k2, BROWN);
      if (k2 > 0.5) {
        D.disc(g, hx + 1, fy - 92 * k2 - 8, 16, BROWN);
        D.disc(g, hx + 4, fy - 92 * k2 - 7, 9, after('second') ? DISC : INK);          // the dark in it, then nothing in it
      }
      // you: the cloak, the hood, what is under the mask
      var k1 = ph === 'cloak' ? Math.max(0.07, 1 - sc.t0 / 1.0) : after('second') ? 0.07 : 1, top = fy - 116 * k1;
      cloak(g, cx, fy, 31, 116 * k1, INK);
      if (k1 > 0.5) {
        D.disc(g, cx, top - 12, 21, INK);
        if (after('empty')) D.disc(g, cx - 3, top - 11, 12, DISC);                        // you look through it
        // six blades in the back, until they slide out
        for (i = sc.out; i < 6; i++) D.line(g, cx + 8 + i * 3, top + 22 + i * 11, cx + 25 + i * 3, top + 8 + i * 11, BONE, 2);
      }
      // the scarf: at the neck, and last of all across the flat cloak
      if (k1 > 0.5) { D.rect(g, cx - 18, top + 6, 36, 7, RED); D.poly(g, [cx + 12, top + 7, cx + 46, top + 18, cx + 43, top + 26, cx + 12, top + 13], RED); }
      else D.rect(g, cx - 26, fy - 8, 62, 4, RED);
      // the mask: on the face, lifting with the hold, then lying on the floor
      if (!after('empty')) {
        var my = top - 24 - Math.round(sc.lift * 22);
        var cracks = 0, q; for (q = 0; q < sc.results.length; q++) cracks += sc.results[q].downs || 0;
        if (R.Mask) R.Mask.draw(g, cx - 4, my + 13, 30, { col: R.Pal.hex[BONE], edge: R.Pal.hex[INK], crack: Math.min(3, cracks / 2), tilt: -sc.lift * 14 });      // the one shared drawing of the mask
        else D.rect(g, cx - 14, my, 20, 25, BONE);
        // its hand at the mask
        D.line(g, hx + 14, fy - 66, cx - 16, my + 18, BROWN, 5);
      } else if (R.Mask) R.Mask.draw(g, 62, fy + 12, 22, { col: R.Pal.hex[BONE], tilt: 78 }); else D.rect(g, 52, fy + 8, 22, 7, BONE);      // it lies where it fell, face down
      // the blades that have slid out lie on the floor; a button moves its own
      for (i = 0; i < sc.out; i++) {
        var kk = KINDS[i], up = sc.twitch[kk] > 0 ? 3 : 0;
        D.icon(g, kk, 80 + i * 16, fy + 22 + (i % 2) * 9 - up * 2, BONE, 2);
      }
      if (ph === 'wait' && sc.lift <= 0 && Math.floor(E.time * 1.2) % 2 === 0) R.Font.draw(g, 'HOLD', W >> 1, E.H - 60, 7, { align: 'center' });
      if (ph === 'buttons') R.Hud.hand(g, sc.view, { y: sc.handY, h: sc.handH, pressed: sc.pressed, on: true, marks: null }, R.Rule);
    },
    down: function (x, y) { sc.held = true; if (sc.phase === 'buttons') { sc.pressed = R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH }); } },
    up: function (x, y) {
      sc.held = false;
      if (sc.phase === 'buttons' && sc.pressed && R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH }) === sc.pressed) { sc.twitch[sc.pressed] = 0.22; sc.presses++; sfx('tick'); }
      sc.pressed = null;
    },
    key: function (k) {
      var m = { s: 'S', g: 'G', f: 'F', '1': 'S', '2': 'G', '3': 'F' }[k];
      if (sc.phase === 'wait') sc.lift = Math.min(1, sc.lift + 0.25);            // keys cannot be held on every device
      else if (sc.phase === 'buttons' && m) { sc.twitch[m] = 0.22; sc.presses++; sfx('tick'); }
    }
  };
  R.Scenes = R.Scenes || {};
  R.Scenes.unmask = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
