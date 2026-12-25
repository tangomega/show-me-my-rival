// SHOW ME MY RIVAL 2.0 - the places of fight 7 (R.Places7), in the one poster look of R.Beats.
// Four arenas, one for each form, and the six rooms as they are seen when one of them breaks into an arena:
// never the way fights 1 to 6 showed them, always from inside the room's own big object.
//   var place = R.Places7.arena('duel');                    // 'hunt' | 'duel' | 'liar' | 'cruel'
//   var st = R.Beats.stage({ W: 180, H: 240, place: place });
//   place.slip('bell', { x: 12, y: 44, ang: 72, side: 1 }); // the room tears in along the line of a blow; side 1 = the room stands on the right
//   place.close();                                          // the tear shuts and leaves the arena one step further broken (place.broken 0..3)
//   place.moon(true);                                       // stage 6 after a differing sixth ending: the Blood Moon stands behind the arena
// A tear is two flat grounds in two palettes with one hard edge. Nothing fades. The fighters keep their ink on both sides.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180;
  var OPEN = 0.08, STEPS = 3;                                                                 // three drawings to open, three to shut

  // ------------------------------------------------------------------ the six rooms, each in four colours of its own
  var ROOMS = {
    // the Nave stood on end: you fight on the inside of his doors, and the church goes up from them like a well
    nave: {
      pal: { paper: '#8d9db3', mid: '#4f5d75', ink: '#0d1118', accent: '#f1c463' },
      back: function (d) {
        var i, r; d.fill('mid');
        for (i = 0; i < 6; i++) { r = 190 - i * 30; d.disc(0, 150, r, i % 2 ? 'mid' : 'paper', 0.4); }
        d.box(-3, 110, 6, 400, 'accent', 0.4);                                                // the line of evening between the doors, now overhead
        for (i = 0; i < 7; i++) { r = 150 - i * 19; d.box(-r - 2, 18 + i * 17, 3, 9 - i, 'accent', 0.6); d.box(r - 1, 18 + i * 17, 3, 9 - i, 'accent', 0.6); }   // the candles, climbing
        d.box(-600, -200, 1200, 200, 'ink'); d.box(-1, -200, 2, 200, 'accent');                // the doors under your feet, and the gap between them
      }
    },
    // the Bell Tower from inside the bell: bronze all round, the clapper over your heads, the night under your feet
    bell: {
      pal: { paper: '#d39a3c', mid: '#8f5c1d', ink: '#170f08', accent: '#cfdcea' },
      back: function (d) {
        d.fill('mid'); d.disc(0, 30, 205, 'paper', 0.5); d.disc(0, 20, 150, 'mid', 0.5); d.disc(0, 14, 128, 'paper', 0.5);
        d.box(-4, 96, 8, 400, 'ink', 0.7); d.disc(0, 92, 24, 'ink', 0.7);                      // the clapper
        d.box(-600, -200, 1200, 200, 'accent');                                               // the mouth of the bell: you stand on the night
        d.box(-26, -200, 52, 150, 'ink'); d.tri(-34, -50, 34, -50, 0, -18, 'ink');             // the tower, far below, seen from above its roof
      }
    },
    // the Kiln from inside the fire, looking out at the cold room
    kiln: {
      pal: { paper: '#fff1b8', mid: '#e8a445', ink: '#190d0a', accent: '#35435e' },
      back: function (d) {
        var i, x; d.fill('paper');
        for (i = 0; i < 9; i++) { x = -260 + i * 62 + (i * 37 % 17); d.tri(x - 34, 0, x + 34, 0, x + (i % 2 ? 14 : -12), 120 + (i * 53 % 70), 'mid', 0.6); }
        d.box(-44, 0, 88, 62, 'accent', 0.35); d.disc(0, 62, 44, 'accent', 0.35);               // the oven's mouth, and the dark you came from
        for (i = 0; i < 5; i++) d.tri(-30 + i * 14, 106, -26 + i * 14, 106, -28 + i * 14, 70 + (i * 29 % 16), 'ink', 0.35);   // the blades still hang there
        d.floor('ink');
      }
    },
    // the Wake from inside the coffin: boards all round, and the morning in the gap of the lid
    wake: {
      pal: { paper: '#c9c2b2', mid: '#7b7366', ink: '#12100e', accent: '#ffffff' },
      back: function (d) {
        var i; d.fill('mid');
        for (i = -6; i <= 6; i++) d.box(i * 44 - 1, 0, 2, 400, 'ink', 0.8);                     // the boards
        d.poly([-400, 128, 400, 100, 400, 400, -400, 400], 'ink', 0.8); d.poly([-400, 128, 400, 100, 400, 118, -400, 134], 'accent', 0.8);   // the lid, ajar
        d.box(52, 0, 7, 122, 'paper', 0.9);                                                   // the strap comes down through the gap
        d.floor('ink');
      }
    },
    // the Feast from under the table: the cloth hangs like a sky, the chairs stand like a wood, and it drips
    feast: {
      pal: { paper: '#efe8d8', mid: '#b5a88f', ink: '#0d0b0b', accent: '#8e1522' },
      back: function (d) {
        var i, x; d.fill('paper');
        for (i = 0; i < 8; i++) { x = -310 + i * 86; d.poly([x, 400, x + 86, 400, x + 86, 96, x + 43, 70 + (i * 31 % 18), x, 96], i % 2 ? 'mid' : 'paper', 0.5); }   // the cloth, in folds
        for (i = 0; i < 7; i++) { x = -246 + i * 82; d.box(x, 0, 5, 84, 'ink', 0.7); d.box(x + 30, 0, 5, 84, 'ink', 0.7); d.box(x - 3, 80, 41, 6, 'ink', 0.7); }    // chairs nobody sits on
        d.box(-600, 118, 1200, 400, 'ink', 0.9);                                              // the board of the table, close over your heads
        d.box(30, 0, 2, 118, 'accent', 0.9); d.disc(31, 0, 13, 'accent', 0.9);                 // somebody's cup is running over
        d.floor('ink');
      }
    },
    // the Blood Moon, stood upon: the stone with its three eyes is the ground, and the hill of flowers hangs in the sky
    moon: {
      pal: { paper: '#bdb7b4', mid: '#847d7c', ink: '#131012', accent: '#8e1522' },
      back: function (d) {
        d.fill('mid'); d.disc(0, 138, 50, 'accent', 0.25); d.disc(0, 138, 45, 'paper', 0.25);   // the hill you fought on, far off, in its red ring
        d.disc(-17, 142, 5, 'ink', 0.25); d.disc(0, 148, 6, 'ink', 0.25); d.disc(17, 142, 5, 'ink', 0.25);   // it has the three eyes now
      }
    }
  };
  var ROOM_KEYS = ['paper', 'mid', 'ink', 'accent'];
  function painter(d, pre) {                                                                  // the same brush, dipped in one room's colours
    function c(n) { return pre + n; }
    return { fill: function (n) { d.fill(c(n)); }, box: function (x, y, w, h, n, k) { d.box(x, y, w, h, c(n), k); }, disc: function (x, y, r, n, k) { d.disc(x, y, r, c(n), k); },
      tri: function (a, b, e, f, g, h, n, k) { d.tri(a, b, e, f, g, h, c(n), k); }, poly: function (p, n, k) { d.poly(p, c(n), k); }, floor: function (n) { d.floor(c(n)); }, W: d.W, H: d.H };
  }

  // ------------------------------------------------------------------ the four arenas. n = how often a room has broken in (0..3)
  var ARENAS = {
    // the hunt: the look's own steps. Every slip takes stairs away, then the sun
    hunt: {
      pal: { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#c8141c', edge: '#141112', gone: '#f7f4ec' },
      back: function (d, cam, n) {
        var i, x; d.fill('paper');
        d.disc(40, 132, 78, 'accent', 0.25);
        if (n === 2) { d.box(-300, 126, 700, 5, 'paper', 0.25); d.box(-300, 152, 700, 2, 'paper', 0.25); }   // the sun, cut twice
        if (n > 2) d.disc(40, 132, 71, 'paper', 0.25);                                           // and then only where it was
        for (i = 0; i < 9; i++) {
          x = -260 + i * 46;
          if (!n) { d.box(x, i * 15 - 8, 46 * (9 - i) + 400, 15, 'mid', 0.5); continue; }
          if ((i * 4 + 1) % 9 < n * 3 - 1) continue;                                             // stairs that are no longer there
          d.box(x, i * 15 - 8, 46, 15, 'mid', 0.5); if (n < 3) d.box(x + 46, i * 15 - 8, 46 * (8 - i) + 400, 5, 'mid', 0.5);
        }
        d.floor('ink');
      }
    },
    // the duel: cold morning, and one sword as tall as the sky planted behind you both. Its guard is the only gold
    duel: {
      pal: { paper: '#e4e9ec', mid: '#a7b4bf', ink: '#11161d', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#d9a52b', edge: '#11161d', gone: '#f8f9f7' },
      back: function (d, cam, n) {
        d.fill('paper');
        d.box(-600, 0, 1200, 9, 'mid', 0.25);                                                  // the far edge of the field
        if (n < 3) {
          d.poly([-13, -20, 13, -20, 13, n ? 74 : 152, -13, n ? 92 : 152], 'mid', 0.35); d.box(-1, -20, 2, n ? 76 : 172, 'paper', 0.35);
          if (n) { d.poly([-13 + 9, 100, 13 + 9, 82, 13 + 9, 152, -13 + 9, 152], 'mid', 0.35); d.box(8, 96, 2, 56, 'paper', 0.35); }   // cut through once, and the upper half has slid
          if (n < 2) d.box(-66 + (n ? 9 : 0), 152, 132, 9, 'accent', 0.35); else { d.box(9, 152, 66, 9, 'accent', 0.35); d.poly([-118, 0, -112, 8, -52, 30, -50, 21], 'accent', 0.35); }   // half the guard lies on the field
          d.box(-5 + (n ? 9 : 0), 161, 10, 400, 'ink', 0.35);
        } else { d.poly([-13, -20, 13, -20, 13, 20, -13, 34], 'mid', 0.35); d.poly([-118, 0, -112, 8, -52, 30, -50, 21], 'accent', 0.35); d.poly([60, 0, 64, 9, 132, 20, 131, 11], 'accent', 0.35); }
        d.floor('ink');
      }
    },
    // the liar: a painted sky that does not reach the edge of the picture. Behind it, bare canvas and the ropes it hangs from
    liar: {
      pal: { paper: '#cbd6c3', mid: '#82988a', ink: '#0f1512', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#f7f5ee', edge: '#0f1512', gone: '#f7f5ee' },
      back: function (d, cam, n) {
        var t = n === 1 ? 9 : 0, i;
        function flat(x0, x1, y1, tilt, k) {                                                   // one painted cloth: a sun and a stair that are not there
          d.poly([x0, -30, x1, -30 + tilt * 2, x1, y1 + tilt * 3, x0, y1], 'paper', k); d.disc((x0 + x1) / 2 - 20, y1 * 0.62 + tilt, (x1 - x0) * 0.17, 'mid', k);
          for (i = 0; i < 4; i++) d.poly([x0, i * 13 - 6, x0 + (x1 - x0) * (0.7 - i * 0.14), i * 13 - 6 + tilt, x0 + (x1 - x0) * (0.7 - i * 0.14), i * 13 + 7 + tilt, x0, i * 13 + 7], 'mid', k);
          d.box(x0 + 22, y1 - 2, 2, 400, 'ink', k); if (!tilt) d.box(x1 - 24, y1, 2, 400, 'ink', k); else d.poly([x1 - 24, y1 + tilt * 3, x1 - 22, y1 + tilt * 3, x1 - 4, y1 + 44, x1 - 6, y1 + 44], 'ink', k);
        }
        d.fill('accent');
        for (i = -4; i < 5; i++) d.box(i * 70 + 20, 0, 3, 400, 'paper', 0.3);                   // the struts of the wall behind everything
        if (n >= 2 && n < 3) flat(-120, 60, 112, 0, 0.35);                                      // the same sky again, smaller, behind the one that fell
        if (n < 2) flat(-190, 96, 150, t, 0.5);
        else if (n < 3) d.poly([-200, 0, 110, 0, 118, 12, -196, 16], 'paper', 0.5);            // the first cloth, on the floor
        else { d.poly([-200, 0, 110, 0, 118, 12, -196, 16], 'paper', 0.5); d.poly([-130, 0, 70, 0, 66, 9, -126, 12], 'mid', 0.35); }
        d.floor('ink');
      }
    },
    // the Cruel: black, a floor line, doors far off, nothing else. Here the fighters are the light ones.
    // Every room that breaks in leaves another door, nearer; the last one stands open
    cruel: {
      pal: { paper: '#0b0a10', mid: '#1b1a24', ink: '#d9d2bc', blade: '#ffffff', mask: '#ffffff', red: '#b3202a', accent: '#8c8a99', edge: '#0b0a10', gone: '#f4f1e6', line: '#34323f' },
      back: function (d, cam, n) {
        d.fill('paper');
        d.box(-58, 34, 3, 9, 'accent', 0.25); d.box(-6, 36, 3, 8, 'accent', 0.25); d.box(40, 34, 2, 6, 'accent', 0.25); d.box(86, 35, 4, 10, 'accent', 0.25);
        if (n > 0) d.box(-92, 2, 13, 54, 'accent', 0.45);
        if (n > 1) d.box(98, 0, 24, 94, 'accent', 0.7);
        if (n > 2) { d.box(-44, 0, 60, 190, 'accent', 0.9); d.box(-39, 0, 50, 184, 'gone', 0.9); }   // and in its light they are hard to see
        d.floor('mid'); d.box(-900, -1, 1800, 1, 'line');
      }
    }
  };

  // ------------------------------------------------------------------ one arena as a place of R.Beats
  function arena(form, o) {
    o = o || {};
    var A = ARENAS[form] || ARENAS.hunt, pal = {}, k, r, j, slip = null, scars = [], moon = !!o.moon, gun = o.gun ? { x: +o.gun.x || 0 } : null, whole = null, changed = false;
    for (k in A.pal) pal[k] = A.pal[k];
    for (r in ROOMS) for (j = 0; j < 4; j++) pal[r + '_' + ROOM_KEYS[j]] = ROOMS[r].pal[ROOM_KEYS[j]];

    // every pixel on the tear's side of a line gets the other ground. shape(s, l): s = distance from the line towards the room, l = along it
    function lay(d, cam, at, room, shape, edge) {
      var W = d.W, H = d.H, a = at.ang * DEG, dx = M.cos(a), dy = -M.sin(a), nx = M.sin(a) * at.side, ny = M.cos(a) * at.side, x0 = d.X(at.x), y0 = d.Y(at.y), z = cam.z,
        other = room ? d.layer(function () { ROOMS[room].back(painter(d, room + '_'), cam); }) : null, px = d.px(), gone = d.pal.gone, white = d.pal.blade, x, y, s, l, i;
      for (y = 0, i = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        s = ((x + 0.5 - x0) * nx + (y + 0.5 - y0) * ny) / z; l = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / z;
        if (!shape(s, l)) continue;
        px[i] = edge && s > -1.2 && s < 1.2 ? white : other ? other[i] : gone;
      }
    }
    function taper(l, L) { l = 1 - M.abs(l) / L; return l > 0 ? l : 0; }
    var SHAPES = [
      function (s, l) { return M.abs(s) < 2.6 * taper(l, 52); },                                // the line of the blow, and it is white
      function (s, l) { return s > -2 && s < 4 + 9 * taper(l, 260); },                          // it opens like a cut
      function (s) { return s > -1 && s < 62; },                                               // a band of the other place
      function (s) { return s > 0; }                                                           // half of each
    ];
    function scar(s, l) { return s >= 0 && s < 5 * taper(l, 170); }

    var place = {
      form: A === ARENAS[form] ? form : 'hunt', pal: pal, broken: M.max(0, M.min(3, o.broken | 0)),
      back: function (d, cam) {
        var i;
        A.back(d, cam, place.broken, place);
        if (gun) { d.poly([gun.x - 6, 0, gun.x + 7, 0, gun.x + 7, 3, gun.x - 2, 3, gun.x - 3, 6, gun.x - 6, 6], 'ink'); }   // the liar's handgun, lying on the floor from the first second
        if (moon) lay(d, cam, { x: 0, y: 96, ang: 0, side: -1 }, 'moon', function (s) { return s > 0; }, false);      // stage 6: the sky above their heads is the other place
        for (i = 0; i < scars.length; i++) lay(d, cam, scars[i], null, scar, false);
        if (whole) lay(d, cam, { x: 0, y: 0, ang: 90, side: 1 }, whole, function () { return true; }, false);         // the walk back: the whole picture is the other place
        if (slip && slip.step >= 0) lay(d, cam, slip, slip.room, SHAPES[slip.step], slip.step < 3);
      },
      update: function (dt) {
        var s;
        if (changed) { changed = false; if (!slip) return true; slip.t += dt; return true; }
        if (!slip) return false;
        slip.t += dt;
        if (slip.shut === null) s = M.min(STEPS, M.floor(slip.t / OPEN));
        else { s = STEPS - 1 - M.floor((slip.t - slip.shut) / OPEN); if (s < 0) { scars.push(slip); if (scars.length > 3) scars.shift(); if (place.broken < 3) place.broken++; slip = null; return true; } }
        if (s === slip.step) return false;
        slip.step = s; return true;
      },
      // a room breaks in. at: { x, y: where the blow lands (world), ang: the angle of the blow's line, 90 = upright, side: 1 the room on the right, -1 on the left }
      slip: function (room, at) { at = at || {}; if (!ROOMS[room]) return 0; slip = { room: room, x: at.x || 0, y: at.y === undefined ? 44 : at.y, ang: at.ang === undefined ? 74 : at.ang, side: at.side < 0 ? -1 : 1, t: 0, shut: null, step: -1 }; return OPEN * STEPS; },
      close: function () { if (slip && slip.shut === null) { slip.shut = slip.t; slip.step = -2; } return OPEN * STEPS; },
      // the whole picture becomes one room (the fighters stay where they stand); show(null) gives the arena back
      show: function (room) { whole = ROOMS[room] ? room : null; changed = true; },
      slipping: function () { return slip ? slip.room : null; },
      moon: function (on) { moon = on !== false; },
      gun: function (x) { gun = x === false ? null : { x: +x || 0 }; },                          // gun(0) lays it at the middle, gun(false) takes it away

      // for a checkpoint: stand the arena as it was after n slips, with their scars (list of { x, y, ang, side })
      set: function (n, list) { place.broken = M.max(0, M.min(3, n | 0)); scars = (list || []).slice(-3); slip = null; },
      scars: function () { return scars.map(function (q) { return { x: q.x, y: q.y, ang: q.ang, side: q.side }; }); }
    };
    return place;
  }

  // the walk back before the last stage: the six rooms in the order of fights 1 to 6, half a second each, then the arena again.
  // A played part for a scene: yield* R.Places7.walk(sc, place, { skip: true, each: function (room, i) { ...sound... } })
  function* walk(sc, place, o) {
    var order = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon'], i, t;
    o = o || {};
    for (i = 0; i < order.length; i++) {
      place.show(order[i]); if (o.each) o.each(order[i], i);
      for (t = 0; t < (o.sec || 0.5); t += 1 / 60) { yield 0; if (o.skip && sc && sc.tapped && sc.tapped()) { place.show(null); return false; } }
    }
    place.show(null); return true;
  }

  R.Places7 = { arena: arena, walk: walk, forms: ['hunt', 'duel', 'liar', 'cruel'], rooms: ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon'], look: { rooms: ROOMS, arenas: ARENAS } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
