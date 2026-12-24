// SHOW ME MY RIVAL - movement 8, the Six (SEVENTH.md): the altar is empty, and the six you beat come back one after another
// in a single take. Not a scene: _altar.js owns the turn, R.Altar the rules (altar.six), R.Stage the camera and the bodies.
// Here: who the six are, how each comes in while the last one is still falling, the ring of those who wait, the blades they
// leave in the floor, and the man who gathers them.
//
// Bodies: V is the one you fight. N is the next one, on its way in while V still plays its part of the blow; at the end of
// the exchange V's body goes to a husk, which finishes falling by itself, and V becomes N (swap). H: up to four husks.
(function (R) {
  'use strict';

  var PI = Math.PI;
  function hex(i) { return R.Pal.hex[i]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // What each room left on its Rival. coat: the cloth in that room's colours. rim: the light it brings with it.
  // Under the lens (R.Lens7) each is one of the seven bodies of the fight instead (body), its ramps dyed in the room's colours (dye).
  var LOOK = {
    nave: { name: 'THE NAVE', mask: 'porcelain', rim: 10, lamp: 9, coat: { 16: 5, 17: 6, 18: 8, 13: 7, 14: 5 }, body: 'k1', dye: { cloth: 'stone' } },
    vespers: { name: 'VESPERS', mask: 'mourner', rim: 22, lamp: 21, coat: { 16: 78, 17: 24, 18: 25, 13: 24, 14: 78 }, body: 'k5' },
    leak: { name: 'THE LEAK', mask: 'blank', rim: 28, lamp: 28, coat: { 16: 63, 17: 27, 18: 28, 13: 27, 14: 26 }, body: 'k7' },
    draught: { name: 'DRAUGHT', mask: 'porcelain', rim: 9, lamp: 61, coat: { 16: 58, 17: 59, 18: 61, 13: 60, 14: 58 }, body: 'k2', dye: { cloth: 'steel' } },
    wake: { name: 'THE WAKE', mask: null, who: 'mirror', rim: 8, lamp: 8, coat: null, body: 'k4' },
    moon: { name: 'BLOOD MOON', mask: 'kintsugi', rim: 19, lamp: 19, coat: { 16: 17, 17: 18, 18: 19, 13: 18, 14: 17 }, body: 'k1' },
    kiln: { name: 'THE KILN', mask: 'blank', rim: 20, lamp: 20, coat: { 16: 1, 17: 15, 18: 74, 13: 73, 14: 15 }, body: 'k5', dye: { bronze: 'ember', patina: 'ember', cloth: 'wood' } },
    feast: { name: 'THE FEAST', mask: 'jester', rim: 30, lamp: 30, coat: { 16: 68, 17: 29, 18: 30, 13: 29, 14: 68 }, body: 'k3', dye: { cloth: 'violet', wood: 'violet' } },
    stage: { name: 'THE STAGE', mask: 'jester', rim: 21, lamp: 21, coat: { 16: 80, 17: 13, 18: 11, 13: 12, 14: 13 }, body: 'k6', dye: { cloth: 'gold' } }
  };
  var ORDER = ['nave', 'vespers', 'leak', 'draught', 'wake', 'moon'];
  var KIND = { S: 0, G: 1, F: 2, B: 3 }, BCOL = { S: 19, G: 28, F: 30, B: 18 };
  var SPOT = [-46, 38, -22, 62, 10, 84];       // where the six blades end up, from the middle of the floor
  var CLOTH = {};                              // the dressed poses by room, kept from fight to fight; only the rooms of this run
  var WANT = { S: 72, G: 62, F: 84 };

  // The dye as the table a body is drawn through (actor.map7, rig7.js): every shade of one ramp in the same shade of another.
  var DYES = {};
  function dyeOf(id) {
    var L = LOOK[id], P7 = R.Pal.R7, m = DYES[id], q, a, b, i;
    if (!L.dye || !P7) return null; if (m) return m;
    m = DYES[id] = new Uint8Array(256); for (i = 0; i < 256; i++) m[i] = i;
    for (q in L.dye) { a = P7[q]; b = P7[L.dye[q]]; for (i = 0; i < a.length; i++) m[a[i]] = b[Math.round(i * (b.length - 1) / (a.length - 1))]; }
    return m;
  }

  function create(q) {
    var S = q.S, st = q.st, k = st.kit, P = st.p, V = st.r, sfx = k.sfx, run = q.run, swapd = false;
    var N = k.actor('rival', 0, true), H = [], gen = null, wait = 0, ready = true, landed = true, bod = V, side = 1;
    var cur = 0, nx = -1, total = 6, blows = [], rooms = [], set = [], ring = { on: 0, to: 0, t: 0, close: 0, near: 0 }, moon = null, rope = null, thread = null, busy = false, front = null;
    var pend = null, plan = null, hurry = false, was = false, lampT = 0, amb = 0, on = false, paints = {}, live = 0, warmN = 0;
    var i;
    for (i = 0; i < 4; i++) { H.push({ a: k.actor('rival', 0, true), t: 9, k: 0, how: 'f', life: 0.6, ash: 0 }); H[i].a.hidden = true; }
    N.hidden = true;

    // ---------------------------------------------------------------- who they are
    function look(n) { return LOOK[rooms[n]] || LOOK.nave; }
    function whoOf(n) {                        // the body it comes in
      var L = look(n), old = st.opts.swap ? 'player' : L.who || 'rival';
      return !R.Lens7 || !R.Art.body7 ? old : st.opts.swap ? R.Art.body7('ash7', old) : L.body ? R.Art.body7(L.body, old) : old;
    }
    // The cloth of a room over the body of the rig; the hem is already coming apart.
    function paintOf(n) {
      var L = look(n), id = rooms[n]; if (paints[id]) return paints[id];
      var cache = CLOTH[id] || (CLOTH[id] = {});
      return (paints[id] = function (g, a, f, x, y) {
        var key = a.who + (a.mask || '') + a.clip + f, cv = cache[key], im, up, w, h, i, j, c;
        if (a.def.hd) return false;
        if (!cv) {                             // one canvas a pose: the cloth, and behind it a thread of the room's own light
          im = R.Art.frameImg(a.who, a.clip, f, a.mask || undefined); im = L.coat && a.who === 'rival' ? R.Pix.remapped(im, L.coat) : R.Pix.clone(im); w = im.w; h = im.h;
          for (j = h - 9; j < h; j++) for (i = 0; i < w; i++) if (((i + j * 3 + f) & 3) < (j - h + 9) / 4) im.d[j * w + i] = 0;
          up = R.Pix.clone(im);
          for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (!im.d[j * w + i]) { c = i + 1 < w && j + 1 < h && im.d[(j + 1) * w + i + 1]; if (c) up.d[j * w + i] = L.rim; }
          cv = cache[key] = R.Pix.toCanvas(up);
        }
        if (a.alpha <= 0.02) return true;
        w = cv.width; g.save(); g.globalAlpha = a.alpha; g.translate(Math.round(x) - (w >> 1), Math.round(y) - cv.height);
        if (a.flip) { g.translate(w, 0); g.scale(-1, 1); }
        g.drawImage(cv, 0, 0); g.restore();
        return true;
      });
    }
    function dress(a, n) {
      var L = look(n);
      a.who = whoOf(n); a.map7 = st.opts.swap ? null : dyeOf(rooms[n]) || null; a.mask = a.who === 'rival' ? L.mask : null; a.tcol = L.coat ? L.coat[17] : 7; a.paint = paintOf(n); a.tint = 0; a.alpha = 1; a.white = 0; a.sink = false; a.free = a.off = false; a.str = 0; a.trail = 0; a.down = false; a.land = '';
    }
    function copy(a, b) { var n, rig = b.rig7; for (n in a) if (n !== 'opt') b[n] = a[n]; b.rig7 = a.rig7; a.rig7 = rig; }      // the hanging of its cloth goes with it, and is nobody else's
    function undress(a, who, mask) { if (R.Lens7 && R.Art.body7) who = who === 'player' ? R.Art.body7('ash7', who) : R.Art.body7('k1', who); a.off = false; a.map7 = null; a.paint = null; a.who = who; a.mask = mask; a.tcol = 17; }

    // ---------------------------------------------------------------- the blades in the floor
    function plant(n, x, y, fast) {            // out of its hand, over, and point first into the stone
      var tx = clamp(90 + SPOT[n] + (x - 90) * 0.35, -96, 276), i;
      for (i = 0; i < set.length; i++) if (set[i] && Math.abs(set[i].x - tx) < 9) tx += 11;
      set[n] = { x: tx, x0: x, y0: y, t: fast ? 9 : 0, T: 0.3, a: PI / 2 + [0.16, -0.12, 0.08, -0.2, 0.12, -0.06][n], n: n, lit: 0, up: 0 };
    }
    function drawBlade(g, b, fy, ox) {
      var u = Math.min(1, b.t / b.T), x = b.x0 + (b.x - b.x0) * u, y = b.y0 + (-13 - b.y0) * u * u - 46 * u * (1 - u) - b.up, a = b.a - (1 - u) * 13 * sgn(b.x - b.x0), im, h;
      im = k.blade(KIND[blows[b.n]], 0, b.lit > 0 || u < 1 ? 2 : 0, ((Math.round(a * 64 / (2 * PI)) % 64) + 64) % 64);
      x = Math.round(x - ox) + im.x; y = Math.round(fy + y) + im.y; h = Math.min(im.cv.height, fy + 1 - y); if (h <= 0) return;
      g.drawImage(im.cv, 0, 0, im.cv.width, h, x, y, im.cv.width, h);
    }

    // ---------------------------------------------------------------- how one of them ends
    function husk(a, n, how) {                 // a body that goes on by itself, and comes apart
      var h = H[0], i; for (i = 1; i < 4; i++) if (H[i].t > h.t) h = H[i];
      copy(a, h.a); h.a.paint = a.paint; h.a.white = 0; h.t = 0; h.k = 0; h.how = how; h.n = n; h.life = how === 'c' ? 0.5 : 0.62; h.ash = 0; h.a.trail = how === 'c' ? 0.4 : 0;
      if (how === 'c') { h.a.md = 0; k.play(h.a, 'dash', 0.3); k.go(h.a, h.a.x + (h.a.flip ? -1 : 1) * 64, 0.5, k.eOut); }
      if (!set[n]) plant(n, a.x, Math.min(-18, a.y - 22));
      return h;
    }
    function shatter(x, y, n, big) {
      var L = look(n), i;
      k.ring(x, y - 22, big ? 66 : 40, 1, 0.3, L.rim, 4); for (i = 0; i < 3; i++) k.burst('ash', x + rnd(-7, 7), y - rnd(6, 40), 5, -PI / 2, 4, 2.2);
      k.spark(x, y - 24, big ? 14 : 8, -PI / 2, 5, 190, 23, L.rim);
    }

    // ---------------------------------------------------------------- the runner: gen moves whoever is coming (bod), beside the exchange
    function start(g) { gen = g; wait = 0; }
    function feed(dt) {
      var r, n = 0; if (!gen) return;
      wait -= dt;
      while (gen && wait <= 0 && n++ < 9) { r = gen.next(); if (r.done) { gen = null; ready = true; } else wait += +r.value > 0 ? +r.value : 0.001; }
    }
    function open(s, d) { var x = P.x + s * d; return x > -120 && x < 300; }
    function come(n) {                         // the next one sets out
      var id = rooms[n], s;
      if (n > 5) return;
      nx = n; bod = N; dress(N, n); k.halt(N); N.hidden = N.off = true; N.y = 0; N.airborne = false; N.anim = N.clip = 'idle'; N.def = R.Art.anim(N.who, 'idle'); ready = landed = false;
      if (n & 1) front = { t: 0, n: Math.min(5, n + 1), d: V.x < P.x ? 1 : -1 };
      s = -sgn(V.x - P.x); if (n % 3 === 2) s = -s; if (P.x < 62) s = -1; else if (P.x > 128) s = 1; if (id === 'moon') s = -s; if (!open(s, 92)) s = -s; side = s;      // it drives you back to the middle
      start((COME[id] || COME.nave)(n, s));
    }
    function become() {                        // from here on it is the one you fight
      if (nx < 0) return;
      copy(N, V); N.hidden = true; if (bod === N) bod = V; cur = nx; nx = -1; look(cur);
    }
    function at(x) { return clamp(x, -112, 292); }
    function appear(x, y, clip, flip) { var b = bod; k.halt(b); b.x = b.px = at(x); b.y = y; b.hidden = false; b.flip = flip; b.airborne = y < 0; if (clip) k.play(b, clip); }

    // Each comes the way its own room brought it in. In front of the last one's fall: these start on the blow that fells it.
    var COME = {
      nave: function* (n, s) {                 // out of the window, black against it
        appear(P.x + s * 64, -176, 'air', s > 0); bod.tint = 1; sfx('whoosh_f', 0.55, 0.8);
        k.lift(bod, -92, 0.26, k.eOut); k.go(bod, bod.x - s * 14, 0.5, k.eOut); yield 0.2; k.pose(bod, 'tell_S', 3); yield 0.08;
      },
      vespers: function* (n, s) {              // on the end of the bell rope
        var x0 = P.x + s * 96, t; rope = { x: x0, L: 176, a: s * 1.05 }; sfx('bell', 0.5, 0.8); sfx('yank', 0.7, 0.6);
        appear(x0, -90, 'launch', s > 0);
        for (t = 0; t < 1; t += 0.09) { rope.a = s * (1.05 - 1.3 * k.eIO(Math.min(1, t))); bod.x = bod.px = x0 + Math.sin(rope.a) * 150; bod.y = -196 + Math.cos(rope.a) * 150 + 20; bod.airborne = true; yield 0.026; }
        k.pose(bod, 'thrust', 1);
      },
      leak: function* (n, s) {                 // only the water sees it come
        var x = P.x + s * 66, i; appear(x, 52, 'idle', s > 0); bod.airborne = false; bod.sink = true; bod.x = at(x); sfx('splash', 0.7, 0.8);
        for (i = 0; i < 3; i++) { k.ring(bod.x, 1, 16 + i * 14, 0.22, 0.5, 28, 2); k.spark(bod.x, 0, 3, -PI / 2, 1.2, 90, 28, 9); if (i === 0) k.lift(bod, 16, 0.26, k.eOut); bod.airborne = false; yield 0.09; }
      },
      draught: function* (n, s) {              // the wind, and then what was in it
        var i, x = P.x - s * 150; side = s; sfx('whoosh_f', 0.45, 1);
        for (i = 0; i < 6; i++) { k.line(x - s * rnd(0, 60), -rnd(6, 78), x + s * rnd(60, 150), -rnd(6, 78), 1, 0.24, 61, 9); if (i === 2) { appear(x, 0, 'dash', s < 0); bod.trail = 0.5; k.go(bod, P.x - s * 76, 0.2, k.eIn); } yield 0.05; }
      },
      wake: function* (n, s) {                 // out of the row of them, without any hurry
        appear(P.x + s * 88, -9, 'kneel', s > 0); bod.airborne = false; bod.tint = 2; sfx('step', 0.5, 0.8); yield 0.1; bod.tint = 4; k.play(bod, 'rise', 0.16); k.lift(bod, 0, 0.16, k.eIO); bod.airborne = false; k.go(bod, bod.x - s * 12, 0.18, k.eIO); yield 0.1; bod.tint = 0; sfx('step', 0.6, 0.8); yield 0.06;
      },
      moon: function* (n, s) {                 // against the moon
        moon = { x: P.x + s * 30, r: 0, to: 34, t: 0 }; sfx('bell_far', 0.8, 0.8); appear(P.x + s * 124, 0, 'leap', s > 0); bod.tint = 1; k.puff(bod.x, s * 60, true);
        k.go(bod, moon.x, 0.32, k.eLin); k.lift(bod, -78, 0.32, k.eOut); yield 0.24; k.play(bod, 'air'); yield 0.1;
      },
      kiln: function* (n, s) {                 // it was under the floor all the time
        var x = at(P.x + s * 54), i; appear(x, 60, 'spin', s > 0); bod.airborne = false; bod.sink = true; sfx('ember', 0.5, 1);
        for (i = 0; i < 4; i++) { k.scar(x - 14 + i * 3, 18 + i * 5, i & 1 ? 1 : -1); k.burst('ember', x + rnd(-14, 14), -1, 7, -PI / 2, 1, 2.4); k.shake(1 + i * 0.5); yield 0.065; }
      },
      feast: function* (n, s) {                // the length of the table, on its knees
        var x = P.x - s * 156; side = s; appear(x, 0, 'kneel', s < 0); sfx('dash', 0.7, 0.8); bod.trail = 0.7; k.go(bod, P.x - s * 60, 0.26, k.eOut);
        for (var i = 0; i < 4; i++) { k.puff(bod.x - s * 10, -s * 30, i & 1); k.spark(bod.x, -1, 3, s > 0 ? PI : 0, 0.8, 130, 21, 30); yield 0.06; }
      },
      stage: function* (n, s) {                // let down on strings, badly
        appear(P.x + s * 58, -170, 'launch', s > 0); thread = { a: bod }; k.pose(bod, 'launch', 0); k.lift(bod, -52, 0.34, k.eJerk); for (var i = 0; i < 3; i++) { sfx('yank', 1 + i * 0.1, 0.5); yield 0.11; }
      }
    };

    // ---------------------------------------------------------------- the step in: its first blow is already under way, and you turn it
    function facing(s) { P.flip = s < 0; }
    function turnIt(s, y, hard, push) {        // your blade is there in time
      var x = P.x + s * 15;
      k.play(P, 'parry', 0.14); k.spark(x, y, hard ? 16 : 10, s > 0 ? PI : 0, 3, 230, 23, look(cur).rim); k.line(x - 12, y - 6, x + 12, y + 6, 3, 0.08, 22); k.ring(x, y, hard ? 34 : 20, 1, 0.16, 22, 3);
      sfx('parry', rnd(0.94, 1.06), 0.9); k.hold(hard ? 0.05 : 0.03); k.kick(-s * 5, hard ? 4 : 1, -s * (hard ? 3 : 1.5)); k.punch(hard ? 0.16 : 0.09); k.shake(hard ? 2.4 : 1.2);
      if (P.x - s * push > -96 && P.x - s * push < 276) { k.go(P, P.x - s * push, 0.24, k.eOut); P.skid = 0.24; }
    }
    function lift(b, y, T, e) { k.lift(b, y, T, e); if (y >= 0) b.airborne = y === 0 && b.y < 0; }
    var LAND = {
      nave: function* (s) {                    // straight down, with the whole height of the place in it
        V.tint = 0; k.cut(V, 'strike', 0.13); V.trail = 0.3; V.land = ''; k.go(V, P.x + s * 36, 0.13, k.eIn); lift(V, 0, 0.13, k.eIn); k.play(P, 'guard', 0.1, 0, 1); facing(s); yield 0.13;
        k.slash(V.x - s * 8, -34, 33, s > 0 ? PI - 0.6 : 0.6, -s, 9, 1, true); k.ring(V.x, 0, 74, 0.22, 0.36, 10, 5); k.scar(V.x - 16, 32, s); k.puff(V.x - 12, -90, true); k.puff(V.x + 12, 90, true); turnIt(s, -36, true, 13); yield 0.06; return s;
      },
      vespers: function* (s) {                 // it lets go at the bottom of the swing, feet first
        rope.go = 1; k.play(V, 'thrust', 0.16); V.trail = 0.3; k.go(V, P.x + s * 30, 0.1, k.eIn); lift(V, -20, 0.1, k.eIn); facing(s); k.play(P, 'guard', 0.08, 0, 1); yield 0.1; turnIt(s, -28, false, 20); sfx('hit', 0.6, 0.5);
        k.play(V, 'spin', 0.2); yield 0.02; return s;
      },
      leak: function* (s) {                    // up out of it, from below your hand
        var i; V.sink = false; V.y = Math.min(0, V.y); k.play(V, 'leap', 0.1); k.cut(V, 'slash2', 0.12); V.trail = 0.24; k.go(V, P.x + s * 36, 0.12, k.eIn); lift(V, -26, 0.12, k.eOut); for (i = 0; i < 3; i++) k.spark(V.x, -2, 6, -PI / 2, 1 + i * 0.4, 230, 28, 9); sfx('splash', 1.1, 1); facing(s); k.play(P, 'guard', 0.08, 0, 1); yield 0.12;
        k.slash(V.x - s * 4, -30, 30, -PI / 2, s, 8, 1, true); turnIt(s, -38, false, 16); yield 0.03; return s;
      },
      draught: function* (s) {                 // by you before you have turned; you turn
        k.cut(V, 'slash2', 0.08); V.trail = 0.4; facing(-s); k.play(P, 'guard', 0.06, 0, 1); k.go(V, P.x + s * 62, 0.19, k.eOut); sfx('dash', 1.1, 0.8); yield 0.08;
        k.line(P.x - s * 70, -20, P.x + s * 78, -28, 4, 0.2, 61); turnIt(-s, -24, true, 6); yield 0.07; facing(s); k.play(P, 'land', 0.12); V.flip = s > 0; k.play(V, 'skid', 0.14); V.skid = 0.2; k.puff(V.x, s * 50, true); yield 0.06; return s;
      },
      wake: function* (s) {                    // one step, one cut, no more than that
        facing(s); k.play(V, 'tell_S', 0.08, 1, 3); yield 0.08; k.cut(V, 'strike', 0.08); V.trail = 0.12; k.go(V, P.x + s * 38, 0.08, k.eIn); k.play(P, 'guard', 0.06, 0, 1); yield 0.08;
        k.arc(V, 0, 30, true); turnIt(s, -28, false, 9); yield 0.04; return s;
      },
      moon: function* (s) {                    // over your head, and down the other side of you
        V.tint = 0; k.play(V, 'spin', 0.2); V.trail = 0.45; k.go(V, P.x - s * 34, 0.17, k.eLin); lift(V, 0, 0.17, k.eIn); V.land = ''; facing(s); k.play(P, 'land', 0.08); moon.to = 0; yield 0.1; facing(-s); k.play(P, 'guard', 0.06, 0, 1); yield 0.07;
        k.slash(P.x - s * 14, -34, 38, s > 0 ? PI + 0.4 : -0.4, s, 10, 1, true); V.flip = s < 0; turnIt(-s, -34, true, 12); k.scar(V.x - 14, 30, -s); yield 0.05; return -s;
      },
      kiln: function* (s) {                    // the floor opens
        var i; V.sink = false; V.y = 0; k.play(V, 'spin', 0.2); V.trail = 0.4; lift(V, -58, 0.14, k.eOut); k.shake(4); k.kick(0, 6, s * 2); sfx('final_blow', 1.4, 0.4); for (i = 0; i < 5; i++) k.burst('ember', V.x + rnd(-8, 8), -rnd(0, 40), 8, -PI / 2, 2, 3.4); k.ring(V.x, 0, 60, 0.22, 0.36, 20, 6); k.burst('shard', V.x, -4, 8, -PI / 2, 2, 1.4); facing(s); k.skidBack(P, -s, 9, 0.2); P.flip = s < 0; yield 0.15;
        k.cut(V, 'strike', 0.11); k.go(V, P.x + s * 34, 0.11, k.eIn); lift(V, 0, 0.11, k.eIn); V.land = ''; k.play(P, 'guard', 0.08, 0, 1); yield 0.11; k.slash(V.x - s * 8, -32, 32, s > 0 ? PI - 0.6 : 0.6, -s, 9, 1, true); turnIt(s, -34, true, 14); k.burst('ember', V.x, -8, 12, -PI / 2, 3, 2); yield 0.05; return s;
      },
      feast: function* (s) {                   // under your feet with the knife out
        k.go(V, P.x + s * 66, 0.24, k.eOut); V.trail = 0.4; k.pose(V, 'thrust', 1); V.y = 0; k.play(P, 'leap', 0.08); k.hop(P, P.x - s * 8, 34, 0.26); P.land = 'land'; sfx('whoosh_s', 1.2, 0.8); yield 0.07;
        k.line(P.x - s * 60, -6, P.x + s * 64, -6, 3, 0.18, 30); k.spark(P.x, -4, 8, s > 0 ? 0 : PI, 0.6, 200, 21, 30); yield 0.12; facing(s); V.flip = s > 0; k.play(V, 'skid', 0.12); V.skid = 0.2; yield 0.08; return s;
      },
      stage: function* (s) {                   // the strings are cut, and it was never held by them
        var i; for (i = 0; i < 3; i++) k.spark(V.x - 6 + i * 6, V.y - 44, 4, -PI / 2, 3, 130, 23, 21); thread = null; sfx('crack', 1.6, 0.6); k.play(V, 'taunt2', 0.05); lift(V, 0, 0.1, k.eIn); V.land = ''; yield 0.1; k.puff(V.x, 0, true); k.cut(V, 'thrust', 0.1); V.trail = 0.2; k.go(V, P.x + s * 34, 0.1, k.eIn); facing(s); k.play(P, 'guard', 0.08, 0, 1); yield 0.1; k.line(V.x, -20, P.x, -20, 2, 0.1, 21); turnIt(s, -24, false, 14); yield 0.03; return s;
      }
    };

    // The new one steps in. It ends in the stance of the move it has already sealed.
    function* arrive(move) {
      var n = 0, s, want = (WANT[move] || 72) + rnd(-4, 5), x, far;
      busy = st.busy = true; hurry = false; st.cam.hold = null; st.cam.fast = 9; k.dark(0); st.cam.zf = 0; k.ts(1);
      if (P.down) k.play(P, 'rise', 0.1);
      become();
      while (!ready && n++ < 60) yield 0.016;
      gen = null; V.hidden = false; ready = true;
      s = yield* (LAND[rooms[cur]] || LAND.nave)(side); landed = true; V.off = false; rope = rope && rope.go ? rope : null;
      // both spring off the crossed blades, and it comes down in its stance
      V.tint = 0; V.sink = false; x = P.md > 0 && P.mt < P.md ? P.mx1 : P.x; if (Math.abs(x - 90) > 34) { x += clamp((90 - x) * 0.4, -36, 36); k.go(P, x, 0.2, k.eOut); }      // and always a step back to the middle
      far = x + s * want;
      if (far > 286 || far < -106) { k.go(P, P.x - s * 30, 0.16, k.eOut); far = x + s * (want - 30); }
      k.play(V, 'leap', 0.05); V.land = ''; k.hop(V, far, V.y < 0 ? 0 : 9, 0.15); V.flip = s > 0; k.puff(V.x, s * 40, false); yield 0.15;
      V.y = 0; V.airborne = false; k.play(V, move ? 'tell_' + move : 'idle'); V.t = 0; V.stance = move; V.flip = s > 0; facing(s);
      sfx(move === 'S' ? 'whoosh_s' : move === 'G' ? 'guard_up' : 'whoosh_f', 0.9, 0.35);
      yield 0.12; if (P.y < 0) yield 0.05; k.play(P, 'idle'); facing(s); k.go(V, V.x + s * 4, 0.5, k.eOut); st.cam.fast = 6; busy = st.busy = false; if (hurry) { hurry = false; k.ts(1); }
    }
    // In place of st.tell: only the first stance of a new one is an arrival.
    function* tell(move, x) { if (nx >= 0 || !landed) yield* arrive(move); else yield* st.tell(move, x); }

    // ---------------------------------------------------------------- blows only this fight has
    // two of them come from two sides
    function pincer(n, d, at0) { dress(N, n); k.halt(N); appearN(P.x - d * at0); }
    function appearN(x) { var b = bod; bod = N; appear(x, 0, 'dash', x > P.x); bod = b; N.trail = 0.3; }
    function both(c, n, d, clip) {             // the second of the two the blow goes through
      N.white = 60; k.play(N, 'launch', 0.3); N.flip = d < 0; k.hop(N, at(N.x + d * 44), 22, 0.34); N.land = 'tumble'; k.blood(N.x, -24, 6, d > 0 ? 0 : PI); k.spark(N.x, -24, 12, d > 0 ? 0 : PI, 1.4, 260); k.ring(N.x, -24, 40, 1, 0.22, look(n).rim, 4); sfx('hit', 0.86, 1);
    }
    st.add('S', 'six_two', '8', 'p', 'h', 0, 300, function* (c, A, L, d) {        // one from each side; one turn of the body
      var n = cur + 1; pincer(n, d, 120); k.sfx('dash', 1, 0.8); st.cam.hold = A.x; st.cam.zf = 1.25;
      k.play(L, 'feint', 0.22, 0, 4); k.go(L, A.x + d * 34, 0.2, k.eIn); k.go(N, A.x - d * 36, 0.2, k.eIn); L.trail = 0.2; k.play(A, 'tell_S', 0.16, 0, 3); yield 0.13;
      k.play(N, 'thrust', 0.1); k.cut(A, 'spin', 0.07); yield 0.07; k.ring(A.x, -22, 58, 0.5, 0.26, 23, 6); k.arc(A, 0, 38, true); A.flip = !A.flip; k.arc(A, 1, 38, true); A.flip = !A.flip; k.line(A.x - 62, -22, A.x + 62, -22, 5, 0.22);
      both(c, n, -d); k.blow(c, 'launch', 44, 22); k.impact(1, 1, 10, 19); k.hold(0.12); k.shake(4); yield 0.06; k.play(A, 'land', 0.2); yield 0.34;
    });
    st.add('G', 'six_two', '8', 'p', 'h', 0, 300, function* (c, A, L, d) {        // turned, and thrown into the one behind it
      var n = cur + 1; k.cut(L, 'strike', 0.14); L.trail = 0.16; k.go(L, A.x + d * 26, 0.14, k.eIn); k.play(A, 'guard', 0.1, 0, 1); yield 0.14; k.play(A, 'parry', 0.12); k.tink(c, 14, 1); L.white = 20; k.play(L, 'launch', 0.4, 0, 0);
      appearN(A.x + d * 150); k.go(N, A.x + d * 78, 0.24, k.eIn); sfx('dash', 0.9, 0.8); yield 0.05; k.play(A, 'spin', 0.24); k.go(L, A.x - d * 20, 0.1); lift(L, -18, 0.1, k.eOut); yield 0.1; k.go(L, A.x + d * 60, 0.13, k.eIn); lift(L, -26, 0.13, k.eLin); L.trail = 0.2; sfx('whoosh_f', 0.6, 1); yield 0.12;
      k.arc(A, 0, 32, true); both(c, n, d); k.blow(c, 'slam', 34, 0, d); k.impact(1, 1, 10, 28); k.ring(L.x, -22, 90, 1, 0.4, 23, 7); k.shake(5); k.hold(0.1); yield 0.36;
    });
    st.add('F', 'six_two', '8', 'p', 'h', 0, 300, function* (c, A, L, d) {        // both strike; you are not there; they are
      var n = cur + 1, x = A.x; pincer(n, d, 110); k.play(L, 'guard', 0.12, 0, 1); k.go(L, x + d * 30, 0.2, k.eIn); k.go(N, x - d * 30, 0.2, k.eIn); st.cam.hold = x; st.cam.zf = 1.5; k.play(A, 'taunt', 0.2, 0, 2); yield 0.14;
      k.cut(L, 'strike', 0.1); k.cut(N, 'thrust', 0.1); yield 0.05; k.vanish(A); yield 0.05; k.go(L, x + d * 13, 0.05); k.go(N, x - d * 13, 0.05); yield 0.04;
      k.line(x - 40, -20, x + 40, -20, 3, 0.16); both(c, n, -d); N.md = 0; k.hop(N, N.x - d * 18, 8, 0.3); N.land = 'kneel'; k.blow(c, 'drop', 10, 0, d); k.impact(1, 1, 10, 30); k.hold(0.16); k.ts(0.35); yield 0.09; k.ts(1);
      k.blink(A, x - d * 72); A.flip = d < 0; k.play(A, 'sheathe', 0.3); if (!R.Art.anim(A.who, 'sheathe')) k.play(A, 'land', 0.2); sfx('guard_up', 1.4, 0.7); yield 0.4;
    });
    // the blow that killed it once: nothing there to cut
    function mist(L, x) {
      var n; for (n = 0; n < 3; n++) k.ghost(L, look(cur).rim, 0.2 + n * 0.07, (n - 1) * 60);
      k.burst('ash', L.x, L.y - 14, 8, -PI / 2, 5, 2); k.burst('ash', L.x, L.y - 30, 8, -PI / 2, 5, 2); L.hidden = true; k.halt(L); sfx('whoosh_f', 0.4, 1); sfx('resist', 0.7, 0.8);
    }
    function* reform(L, x, face) {             // and there it stands again
      var n, r = look(cur).rim; k.halt(L); L.x = L.px = at(x); L.y = 0; L.airborne = false; L.flip = face; L.alpha = 0.35; L.hidden = false; k.play(L, 'idle');
      for (n = 0; n < 4; n++) { k.burst('ash', L.x + rnd(-16, 16), -rnd(4, 40), 3, face ? PI : 0, 1, 1); L.alpha = 0.35 + n * 0.22; yield 0.045; } L.alpha = 1; k.ring(L.x, -22, 26, 1, 0.2, r, 2);
    }
    st.add('S', 'six_none', '8', 'p', '', 0, 300, function* (c, A, L, d) {        // through it, and three steps on
      var x = L.x; k.play(A, 'tell_S', 0.1, 1, 3); k.play(L, 'feint', 0.2, 0, 2); yield 0.1; k.cut(A, 'strike', 0.1); A.trail = 0.3; k.go(A, x + d * 40, 0.2, k.eOut); yield 0.09;
      k.line(x - d * 50, -20, x + d * 56, -28, 4, 0.2); mist(L); k.fire(c); k.kick(d * 4, 0, d * 2); yield 0.13; k.play(A, 'skid', 0.2); A.skid = 0.3; k.go(A, A.x + d * 14, 0.22, k.eOut); yield* reform(L, x - d * 26, d < 0); A.flip = d > 0; k.play(A, 'land', 0.1); yield 0.08;
    });
    st.add('G', 'six_none', '8', 'p', '', 0, 300, function* (c, A, L, d) {        // you catch the blade, and the blade is smoke
      var x = A.x; k.cut(L, 'strike', 0.15); L.trail = 0.2; k.go(L, x + d * 34, 0.15, k.eIn); k.play(A, 'guard', 0.12, 0, 1); yield 0.15; k.play(A, 'parry', 0.16); k.arc(L, 0, 28, false); mist(L); k.fire(c); k.go(A, x + d * 14, 0.2, k.eOut); yield 0.12;
      k.burst('ash', x - d * 20, -20, 8, d > 0 ? PI : 0, 1.6, 2); yield* reform(L, x - d * 54, d < 0); A.flip = d > 0; k.play(A, 'land', 0.1); yield 0.08;
    });
    st.add('F', 'six_none', '8', 'p', '', 0, 300, function* (c, A, L, d) {        // behind its back, where there is no back
      var x = L.x; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'tell_F', 0.08, 1, 3); yield 0.08; k.vanish(A); yield 0.08; k.blink(A, x + d * 34); A.flip = d > 0; k.cut(A, 'thrust', 0.07); k.go(A, x + d * 22, 0.07, k.eIn); yield 0.07;
      k.line(A.x, -14, x - d * 40, -14, 2, 0.16); mist(L); k.fire(c); k.go(A, x - d * 10, 0.16, k.eOut); yield 0.13; yield* reform(L, x + d * 62, d > 0); A.flip = d < 0; k.play(A, 'land', 0.1); yield 0.08;
    });

    // ---------------------------------------------------------------- the exchange, from outside
    // What st.exchange should play, and who falls in it. Read off the result, which is already resolved.
    function options(res) {
      var x = {}, s = res.six; plan = s || null; pend = null;
      if (!s) return x;
      if (s.none) x.force = 'six_none'; else if (s.felled === 2) x.force = 'six_two';
      if (s.to > s.from && !res.over) { x.next = 'x'; x.last = false; }        // the winner does not come to rest: there is another one
      return x;
    }
    function hit(res) {                        // the blow lands: the next one is already on its way
      var s = res.six; if (!s) return;
      if (s.felled === 1) shatter(V.x, V.y, cur, false);
      if (s.felled) sfx('bell', 0.7 + s.to * 0.06, 0.5);
      if (s.to > s.from && s.to < 6 && !s.broke && !res.over) pend = { t: s.felled === 2 ? 0.34 : 0.12, n: s.to, two: s.felled === 2 };
    }
    // After the phrase. Broken posture runs through the whole line of them: they stand on one balance.
    function* after(res) {
      var s = res.six, n, i, x, v;
      if (!s) return;
      if (s.felled === 2 && !pend && nx < 0) { husk(N, cur + 1, 'f'); N.hidden = true; }
      if (s.broke) {
        n = s.from + s.felled; x = V.x; v = s.felled ? n : cur;
        k.impact(1, 1, 19, 23); k.hold(0.16); k.shake(5); k.kick(sgn(x - P.x) * 7, 4, 4); k.punch(0.2); sfx('posture', 1, 1); for (i = 0; i < 3; i++) k.ring(x, i ? 0 : -24, 90 + i * 70, i ? 0.2 : 1, 0.4 + i * 0.16, i & 1 ? look(cur).rim : 23, 7 - i);
        if (!s.felled) { V.white = 60; k.play(V, 'stagger'); k.go(V, V.x + sgn(x - P.x) * 22, 0.3, k.eOut); }
        yield 0.05; k.ts(0.4); yield 0.05; k.ts(1);
        for (i = s.felled ? n : n + 1; i < s.to; i++) { v = spot(i); shatter(v.x, 0, i, true); plant(i, v.x, -30); sfx('hit', 0.8, 0.9); ring.gone = i; yield 0.14; }
        yield 0.1;
      }
      if (res.over) return;
      if (s.to > s.from) {
        if (nx < 0) come(s.to); pend = null;
        husk(V, cur, s.cut ? 'c' : 'f'); if (s.cut) look(cur); V.hidden = true;
        become(); st.busy = false;
      }
    }

    // ---------------------------------------------------------------- those who wait
    // They go round you, all one way: across the back of the place, and past its edges out of the picture.
    function spot(n) {
      var u = ((n * 0.21 + ring.t * 0.028) % 1) * 2 - 1;
      var c = ring.near * ring.near * (3 - 2 * ring.near), x = (st.cam.foc || 90) * 0.8 + 18 + u * 126;       // you are down: they come and stand over you
      return { x: x + (P.x + u * 54 - x) * c, y: -13 + 6 * u * u + c * 7, d: x > P.x && c > 0.2 ? -1 : 1 };
    }
    var RS = { opt: 0 };
    function drawRing(g, fy, ox) {
      var n, v, L, d, who, f, x, y, top = nx >= 0 ? nx : cur;
      if (ring.on < 0.05) return;
      for (n = 5; n > top; n--) {
        if (set[n]) continue;
        v = spot(n);
        L = look(n); who = whoOf(n); d = R.Art.anim(who, 'idle'); if (!d) continue;
        f = Math.floor(live * 3 + n * 1.7) % d.n; x = v.x - ox; y = fy + v.y + Math.round((1 - ring.on) * 26);
        if (x < -24 || x > 204) continue;
        g.save(); g.beginPath(); g.rect(0, 0, 180, fy - 3); g.clip();
        k.drawGhost(g, d, who, 'idle', f, v.d < 0, L.rim, 1, x - v.d, y - 1); k.drawGhost(g, d, who, 'idle', f, v.d < 0, 1, 0, x, y); g.restore();
        if ((live * 0.6 + n * 0.37) % 1 > 0.06) { g.fillStyle = hex(L.rim); g.fillRect(Math.round(x + v.d * 3), Math.round(y - 33), 1, 1); g.fillRect(Math.round(x + v.d * 5), Math.round(y - 33), 1, 1); }
      }
    }
    function drawRope(g, fy, ox) {
      var i, x1, y1, x0, a = rope.go ? rope.a : 0, b = bod;
      x0 = rope.x - ox; if (rope.go) { x1 = x0 + Math.sin(rope.a) * rope.L; y1 = fy - 200 + Math.cos(rope.a) * rope.L; } else { x1 = b.x - ox; y1 = fy + b.y - 40; }
      for (i = 0; i < 46; i++) { a = i / 46; g.fillStyle = hex(i & 1 ? 24 : 12); g.fillRect(Math.round(x0 + (x1 - x0) * a) - 1, Math.round(fy - 200 + (y1 - fy + 200) * a), 2, 4); }
    }

    // ---------------------------------------------------------------- frame
    var aux = {
      step: function (dt, rdt) {
        var n, h, b, L;
        if (!on) return;
        if (busy && !st.long) { if (S.tapped && was) hurry = true; S.tapped = false; } was = busy; if (hurry && busy) k.ts(3);      // a tap hurries whoever is coming
        live += rdt; ring.t += rdt * (S.input ? 0.55 : ring.close ? 0 : 1); if (ring.close) ring.near = Math.min(1, ring.near + rdt * 0.55); ring.on += clamp(ring.to - ring.on, -rdt * 3, rdt * 3); if (lampT > 0) lampT -= dt;
        feed(dt); if (!N.hidden) k.step(N, dt);
        if (pend && (pend.t -= dt) <= 0) { n = pend; pend = null; if (n.two) { husk(N, cur + 1, 'f'); N.hidden = true; } come(n.n); }
        if (nx >= 0 && !N.hidden && !gen) { if (!ready) ready = true; }
        for (n = 0; n < 4; n++) {
          h = H[n]; if (h.a.hidden) continue;
          h.t += dt; k.step(h.a, dt); b = h.t / h.life; h.ash += dt;
          if (h.how === 'f' && !h.k && h.a.y === 0 && h.t > 0.1) { h.k = 1; k.play(h.a, 'kneel', 0.16); k.puff(h.a.x, 0, true); }
          if (h.ash > 0.035 && h.t > 0.08) { h.ash = 0; k.burst('ash', h.a.x + rnd(-9, 9), h.a.y - rnd(2, 40 * (1 - b * 0.6)), 2, -PI / 2, 2, 1.4); if (Math.random() < 0.6) k.spark(h.a.x + rnd(-8, 8), h.a.y - rnd(4, 36), 1, -PI / 2, 1.4, 70, look(h.n).rim, 8); }
          h.a.alpha = b < 0.35 ? 1 : b < 0.6 ? 0.66 : b < 0.82 ? 0.4 : 0.2; if (b >= 1) h.a.hidden = true;
        }
        for (n = 0; n < 6; n++) if ((b = set[n])) { h = b.t < b.T; b.t += dt; if (b.lit > 0) b.lit -= dt; if (h && b.t >= b.T) { b.lit = 0.12; k.spark(b.x, -1, 7, -PI / 2, 1.5, 150, 23, BCOL[blows[n]]); k.scar(b.x - 4, 8, 1); k.puff(b.x, 0, false); sfx('clang', 1 + n * 0.07, 0.5); k.kick(0, 1.5); } }
        if (front && (front.t += dt) > 0.34) front = null;
        if (moon) { moon.t += dt; moon.r += (moon.to - moon.r) * Math.min(1, dt * 14); if (!moon.to && moon.r < 2) moon = null; }
        if (rope && rope.go) { rope.go += dt; rope.a *= 1 - dt * 3; rope.L -= dt * 260; if (rope.L < 10) rope = null; }
        if (nx >= 0 && !busy && !N.hidden && !st.long && st.p.y === 0 && !pend) { st.cam.fast = 11; st.cam.hold = (P.x * 1.2 + clamp(N.x, P.x - 90, P.x + 90) * 0.8) / 2; }      // the eye goes where the next one is
        // its own weather
        amb += dt; b = V; L = rooms[cur];
        if (amb > 0.13 && !b.hidden && landed) {
          amb = 0;
          if (L === 'kiln') k.burst('ember', b.x + rnd(-10, 10), b.y - rnd(2, 36), 1, -PI / 2, 1, 1); else if (L === 'leak') { if (Math.random() < 0.4) k.spark(b.x + rnd(-8, 8), b.y - rnd(8, 30), 1, PI / 2, 0.2, 40, 28, 9); }
          else if (L === 'draught') { if (Math.random() < 0.5) { n = rnd(6, 60); k.line(b.x - 40, -n, b.x + 40, -n - 2, 1, 0.16, 60, 61); } } else if (Math.random() < 0.4) k.burst('ash', b.x + rnd(-9, 9), b.y - rnd(2, 30), 1, -PI / 2, 1, 1);
        }
        warm();
      },
      draw: function (g, layer, fy, ox, still, mode) {
        var n, h, y, w, Q = R.Lens7, r, a;
        if (!on) return;
        if (layer === 3) { if (!N.hidden) k.drawGhost(g, N.def, N.who, N.clip, k.frameOf(N), N.flip, mode, 0, N.x - ox, fy + N.y); return; }
        if (layer === 0) {
          if (moon) {                          // it hangs there only as long as he is in front of it
            r = moon.r; for (y = -Math.ceil(r); y < r; y++) { w = Math.sqrt(Math.max(0, r * r - y * y)); g.fillStyle = hex(y < -r * 0.3 ? 19 : y > r * 0.45 ? 17 : 18); g.fillRect(Math.round(moon.x - ox - w), Math.round(fy - 92 + y), Math.round(w * 2), 1); }
          }
          drawRing(g, fy, ox);
          for (n = 0; n < 6; n++) if (set[n] && !set[n].taken) drawBlade(g, set[n], fy, ox);
          if (!N.hidden && !N.sink) k.drawShadow(g, N, fy);
          return;
        }
        if (layer === 1) {
          for (n = 0; n < 4; n++) { h = H[n].a; if (!h.hidden) { if (mode === 2) k.cutout(g, h, fy); else k.drawActor(g, h, fy, still); } }
          if (rope) drawRope(g, fy, ox);
          if (thread) for (n = -1; n < 2; n++) { g.fillStyle = hex(8); a = thread.a === N && N.hidden ? V : thread.a; y = Math.round(fy + a.y - 40); g.fillRect(Math.round(a.x - ox + n * 7), 0, 1, Math.max(0, y + Math.abs(n) * 8)); }
          if (!N.hidden) { if (mode === 2) k.cutout(g, N, fy); else k.drawActor(g, N, fy, still); }
          return;
        }
        if (front && n !== 0 && (h = R.Art.anim(whoOf(front.n), 'dash'))) {      // and one of them goes by between you and them
          w = front.t / 0.34; w = front.d > 0 ? -70 + w * 320 : 250 - w * 320; r = whoOf(front.n);
          g.save(); g.translate(Math.round(w), fy + 46); g.scale(3, 3); k.drawGhost(g, h, r, 'dash', 1 + (front.t * 12 | 0) % 3, front.d < 0, look(front.n).rim, 0, -front.d / 2, -0.5); k.drawGhost(g, h, r, 'dash', 1 + (front.t * 12 | 0) % 3, front.d < 0, 1, 0, 0, 0); g.restore();
        }
        if (Q && Q.light) {                    // each carries its own light in with it
          a = nx >= 0 && !N.hidden ? N : V; n = nx >= 0 && !N.hidden ? nx : cur; if (!a.hidden && a.paint && n >= 0) Q.light(a.x - ox, fy + a.y - 24, 58, 0.75, look(n).lamp, true);
          for (n = 0; n < 6; n++) if (set[n] && !set[n].taken && set[n].t >= set[n].T) Q.light(set[n].x - ox, fy - 8, 15, 0.5 + (set[n].lit > 0 ? 1 : 0), BCOL[blows[n]], false);
          if (moon) Q.light(moon.x - ox, fy - 96, moon.r * 3, 1.1, 19, true);
        }
      }
    };
    // Bodies that have not been on stage yet: one frame of them a tick, so that no entrance pays for its own art.
    var WC = null, WL = ['idle', 'air', 'fall', 'leap', 'dash', 'spin', 'strike', 'slash2', 'thrust', 'tell_S', 'tell_G', 'tell_F', 'guard', 'parry', 'hit', 'launch', 'tumble', 'kneel', 'stagger', 'land', 'skid', 'rise', 'lock', 'clash', 'feint'], wj = 0, wf = 0, WA = null;
    function warm() {
      var n = nx >= 0 ? nx + 1 : cur + 1, a, d, i;
      if (n > 5) return; if (n !== warmN) { warmN = n; wj = wf = 0; }
      if (wj >= WL.length) return;
      if (!WC) { WC = document.createElement('canvas'); WC.width = WC.height = 1; WC = WC.getContext('2d'); WA = k.actor('rival', 0, false); }
      for (i = 0; i < 2 && wj < WL.length; i++) {
        a = WA; dress(a, n); a.clip = WL[wj]; d = a.def = R.Art.anim(a.who, a.clip);
        if (d) a.paint(WC, a, wf, 0, 0);
        if (!d || ++wf >= d.n) { wf = 0; wj++; }
      }
    }

    // ---------------------------------------------------------------- how it begins, and how it ends
    function read(six) { blows = six.blows.slice(); }
    function begin(six) {
      var f = null, i; on = true; st.aux = aux; read(six);
      try { f = R.Forge.of(run); } catch (e) { f = null; }
      for (i = 0; i < 6; i++) rooms[i] = f && f.scars && f.scars[i] && LOOK[f.scars[i].room] ? f.scars[i].room : ORDER[i];
      for (f in CLOTH) if (rooms.indexOf(f) < 0) delete CLOTH[f];
      cur = Math.min(5, six.i); nx = -1; swapd = !!st.opts.swap;
    }
    // Resumed in the middle: the one whose turn it is, the blades of those who went, and the rest around you.
    function restore(six) {
      var i; begin(six); for (i = 0; i < 6; i++) if (six.past[i]) plant(i, 90, -20, true);
      dress(V, cur); k.play(V, 'idle'); ring.on = ring.to = 1; landed = ready = true;
    }
    function* intro(six, say) {                // the altar is empty. Then it is not
      var i, v;
      begin(six); ring.on = ring.to = 0; k.reset(); st.busy = true; V.hidden = true; P.x = P.px = -34; P.flip = false; P.free = true; st.cam.hold = 60; st.cam.foc = 40; st.cam.zt = 1.25; st.cam.zf = 1.25; st.cam.fast = 3;
      k.dashTo(P, 60, 0.6, k.eOut); P.trail = 0; for (i = 0; i < 4; i++) { yield 0.13; sfx('step', 0.9 + i * 0.04, 1); } k.play(P, 'land', 0.24); P.skid = 0.2; yield 0.3; k.play(P, 'idle'); st.cam.hold = 96; P.free = true; yield 0.45;
      if (say) say();
      P.flip = true; k.go(P, P.x + 10, 0.4, k.eIO); yield 0.3; P.flip = false; k.dark(0.45); sfx('ember', 0.5, 0.7); st.cam.zf = 1; st.cam.hold = 90; yield 0.35;
      ring.to = 1; ring.on = 0.01; ring.t = 0.2; for (i = 0; i < 6; i++) { v = spot(i); k.ring(v.x, -26, 16, 1, 0.24, look(i).rim, 2); sfx('seal', 0.7 + i * 0.08, 0.7); if (i === 3) { P.flip = true; k.play(P, 'guard', 0.2, 0, 1); } k.shake(0.8); yield 0.12; }
      cur = -1; P.flip = false; yield 0.16; P.free = false; V.x = V.px = P.x + 60; k.dark(0); come(0); st.cam.hold = P.x + 20; yield 0.02; st.busy = false;
    }
    // The real one walks in through the ring of blades, and they get up and go to him.
    function* gather(spokes, who, mask, last) {
      var w = k.wheel, i, b, s = V.x < 90 ? 1 : -1, x, near;
      if (last !== false) husk(V, 5, 'f'); for (i = 0; i < 6; i++) if (!set[i]) plant(i, 90, -20, true);
      k.reset(); N.hidden = V.hidden = true; gen = null; nx = -1; ring.to = 0; st.busy = true; undress(V, who, mask); st.cam.fast = 3; st.cam.zf = 1; st.cam.hold = P.x + s * 34;
      k.face(P, P.x + s * 60); k.play(P, 'land', 0.24); k.dark(0.36); sfx('bell_far', 0.7, 0.8); yield 0.3; k.play(P, 'idle');
      x = at(P.x + s * 104); if (x > 260 || x < -80) { s = -s; x = P.x + s * 104; k.face(P, x); }
      V.x = V.px = x; V.y = 0; V.hidden = false; V.free = true; V.tint = 1; V.flip = s > 0; k.play(V, 'idle');
      st.setWheel({ spokes: spokes, i: 0 }); w.mute = false;
      for (i = 0; i < 6; i++) { b = w.bl[i]; b.m = 6; b.x = b.x0 = set[i].x; b.y = b.y0 = -13; b.a = b.a0 = set[i].a; b.vx = b.vy = 0; set[i].taken = true; }
      st.cam.hold = (P.x + V.x) / 2 + s * 14; st.cam.zf = 1.25;
      for (i = 0; i < 3; i++) { k.play(V, 'dash', 0.14, 0, 1); k.go(V, V.x - s * 11, 0.22, k.eIO); yield 0.17; V.tint = [3, 0, 0][i]; sfx('step', 0.55 + i * 0.06, 1); k.ring(V.x, 0, 30 + i * 10, 0.22, 0.3, 6 + i, 2); k.play(V, 'idle'); if (!i) for (near = 0; near < 6; near++) w.bl[near].t = 0; yield 0.05; }      // three steps
      V.free = false; k.play(V, 'bow', 0.4, 0, 2); sfx('bow', 0.8, 1); st.cam.hold = V.x - s * 26; st.cam.zf = 1.6; yield 0.2;
      for (i = 0; i < 6; i++) {                // nobody touches them
        b = w.bl[i]; b.x0 = b.x; b.y0 = b.y; b.a0 = b.a; b.t = 0; b.T = 0.24 - i * 0.02; b.m = 3; k.spark(b.x, -1, 6, -PI / 2, 1.4, 150, 23, BCOL[blows[i]]); k.puff(b.x, 0, false); sfx('whoosh_f', 0.9 + i * 0.1, 0.6); yield b.T;
        k.ring(w.x, w.y, 16 + i * 6, 1, 0.2, BCOL[blows[i]], 2); sfx('wheel_arm', 0.84 + i * 0.06, 0.7 + i * 0.06); V.hurt = 0.05; k.pose(V, i & 1 ? 'stagger' : 'hit', 1); k.lift(V, i & 1 ? 0 : -3 - i, 0.06, k.eOut); k.shake(0.8 + i * 0.4); if (i === 3) k.skidBack(P, -s, 10, 0.3);
      }
      k.lift(V, 0, 0.05, k.eIn); k.play(V, 'rise', 0.24); k.dark(0); k.ring(w.x, w.y, 96, 1, 0.5, 23, 4); k.ring(V.x, 0, 84, 0.22, 0.5, 11, 4); k.shake(4); k.kick(0, 5, 3); sfx('phase2', 0.9, 0.9); k.burst('ember', w.x, w.y, 16, -PI / 2, 5, 2); yield 0.34;
      k.play(V, 'idle'); st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; st.busy = false; end();
    }
    function end() { var i; on = false; st.aux = null; set = []; gen = null; nx = -1; moon = rope = thread = null; V.off = false; N.hidden = true; for (i = 0; i < 4; i++) H[i].a.hidden = true; V.paint = null; }

    return { begin: begin, restore: restore, intro: intro, options: options, hit: hit, after: after, tell: tell, gather: gather, end: end, bare: function (who, mask) { undress(V, who, mask); }, look: look, spot: spot,
      dress: function () { dress(V, Math.max(0, cur)); }, close: function () { ring.close = 1; }, planted: function () { return set.filter(Boolean).length; },
      peek: function () { return { cur: cur, nx: nx, rooms: rooms.slice(), ready: ready, landed: landed, set: set.map(function (b) { return b ? Math.round(b.x) : null; }), ring: ring.on, v: V.who + '/' + V.mask }; } };
  }

  R.Six7 = { create: create, LOOK: LOOK };
})(globalThis.RIVAL = globalThis.RIVAL || {});
