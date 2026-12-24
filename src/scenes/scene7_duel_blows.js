// SHOW ME MY RIVAL - the exchanges of the champion's duel (scene7_duel.js): the salute, the stance with the blow one was given, and the blow itself.
// c.step: 0 a plain blow (quick and small), 1 moves the two bodies, 2 the ring, 3 the horizon; then the one it hit lies out past the lanterns (summit).
// What the great blows did to the field stays there until the duel ends (mark, drawn through st.leaves).
// He stands upright and hardly steps back: he loads for a long time and lands at once. You are small and low, and all the ways are yours to go.
// Every won blow ends in weight: steel on steel, a blade laid on, a hand round a wrist. The next exchange begins from there, so nobody walks back to a mk.
// Who wins, and by how much, is settled before any of it begins. R.Duel7Blows.only = 'name' plays one of them only (for films).
(function (R) {
  'use strict';
  R.Duel7Blows = function (d) {
    var M = Math, k = d.k, play = k.play, go = k.go, sfx = k.sfx, cut = k.cut, st = d.st, P = d.P, V = d.V, cam = d.cam, PI = Math.PI, LOW = 26, HIGH = 154, last = {}, far = 0, seen = 0, L7 = R.Duel7Land(d), Q = R.Pal.R7, T7 = Q.teal, W7 = Q.wood, noise = L7.noise, B7 = L7.RING.map(function (q) { return q[1]; }),
      mk = { n: 0 }, back = null;
    function sg(v) { return v < 0 ? -1 : 1; }
    function cl(x) { return M.max(LOW, M.min(HIGH, x)); }
    function by(a, you, he) { return a === P ? you : he; }
    // the 8 and the 10 have one scene each. Those are not among the others
    var GREAT = { pS: ['past', 'rising'], pG: ['inside', 'turned'], pF: ['under', 'falsecut'], rS: ['drawn', 'swept'], rG: ['wrist', 'turnedaway'], rF: ['round', 'drawnout'] };
    function one(name, list, step) { var o = list.filter(function (q) { return q[0] !== last[name] && q[0] !== last.all; }), want = R.Duel7Blows.only || step > 1 && GREAT[name][step - 2], q = want && list.filter(function (w) { return w[0] === want; })[0] || o[M.floor(M.random() * o.length)] || list[0]; last[name] = last.all = q[0]; return q[1]; }
    function near(z, x) { cam.fast = 7; cam.zf = z; cam.hold = x === undefined ? (P.x + V.x) / 2 : x; }
    function shut(z, x) { near(z, x); cam.zt = z; cam.foc = x; }      // a cut of the picture, not a glide: the eye is there
    function dust(a, v) { k.puff(a.x, v || 0, a === V); }
    function tread(a) { sfx('step', by(a, 0.95, 0.55), by(a, 0.5, 0.9)); }
    // a way of a few steps: you hop, he strides
    function shift(a, x, t) {
      var w = M.abs(x - a.x); if (w < 1.5) return;
      if (a === P && sg(x - P.x) !== sg(V.x - P.x)) { play(P, 'leap', t * 0.5); k.hop(P, x, M.min(9, 3 + w * 0.12), t); P.land = ''; }
      else { play(a, 'stalk'); a.rate = M.min(3, w / t / by(a, 22, 28)); go(a, x, t, k.eIO); }
    }

    // ---------------------------------------------------------------- what the field keeps
    function run(g, c, x, y, w, h) { L7.box(g, c, x, y, w, h || 1); }
    function since(t) { return t ? st.clock - t : -1; }
    st.leaves = {
      draw: function (g, ox, fy) {
        var i, x, y, u, w, h, t = since(mk.hop), up = since(mk.up); back = g;
        for (i = 0; i < 6; i++) { u = (t - i * 0.05) * 9; L7.RING[i][1] = B7[i] - (u > 0 && u < PI ? M.round(M.sin(u) * 7) : 0); }
        // the ground goes down in steps: a wall behind them, bare earth, and an edge before them
        for (i = 0; i < mk.n; i++) if (since(mk.bowl) > (mk.n - i) * 0.1) for (w = 88 - i * 17, x = -w; x <= w; x++) {
          h = (13 - i * 3) * M.sqrt(1 - x * x / w / w); y = fy + i * 4; u = 90 + x - ox; run(g, T7[2], u, y - h, 1, h * 2 + 1); run(g, W7[2], u, y - h + 1, 1, h * 2 - 1); run(g, T7[0], u, y - h + 5, 1, h * 2 - 5);
        }
        if (mk.furrow) for (i = 0; i < 180; i++) if (M.abs(i - mk.x) < since(mk.furrow) * 900) { h = noise(i >> 2) * 2 | 0; run(g, W7[3], i - ox, fy + h, 1, 6); run(g, Q.night[0], i - ox, fy + 1 + h, 1, 4); }
        // grass: it stands up before the blow and lies down after it, from near to far
        if (up > 0) for (i = 0; i < 100; i++) {
          x = i * 1.8 - ox; y = fy + (mk.all ? noise(i) * 26 - 14 : noise(i) * 4 - 1); h = 5 + noise(i + 7) * 6; u = since(mk.wave) * 190 - M.abs(i * 1.8 - mk.x);
          if (u > 9) run(g, T7[1 + i % 2], x, y, h); else for (w = 0; w < h * M.min(1, up * 4); w++) run(g, T7[2], x + w * w * (u > 0 ? 0.16 : 0.05), y - w * (u > 0 ? 0.6 : 1), 1);
        }
      },
      // one level cut: what is above the horizon slides off it, stands, and comes back
      over: function (g, ox, fy) {
        var t = since(mk.cut), c = back.canvas, z = c.width / 180, y = (fy - 17) * z; if (t < 0 || t > 0.95) return;
        back.save(); back.setTransform(1, 0, 0, 1, 0, 0); back.drawImage(c, 0, 0, c.width, y, M.round(M.min(15, t * 200, (0.95 - t) * 38)) * z * mk.d, 0, c.width, y); back.restore(); if (t < 0.6) run(g, Q.bone[5], 0, fy - 18, 180, t < 0.1 ? 3 : 1);
      }
    };
    function wave(c) { mk.x = c.L.x; mk.wave = st.clock; sfx('gust', 0.6, 1); }
    function* great(c) {      // what an 8 and a 10 do beside the two bodies
      var now = st.clock, i; if (c.step < 2) return; mk.hop = now; sfx('stone', 0.6, 0.9); k.shake(4);
      if (c.step < 3) { mk.furrow = mk.furrow || now; if (!mk.n) { mk.n = 1; mk.bowl = now; } wave(c); }
      else if (c.m === 'G') { mk.n = 3; mk.bowl = now; mk.up = 0; sfx('thunder', 0.6, 1); for (i = 0; i < 3; i++) { k.kick(0, -8); dust(c.L, (i - 1) * 90); yield 0.1; } yield 0.5; }
      else { if (c.m === 'S') { mk.cut = now; mk.d = c.d; sfx('screen_cut', 0.6, 1); yield 0.55; } else yield 0.3; wave(c); yield 0.65; }
    }
    // the huge swing that never comes: wind, grass and music stop
    function* nothing(c) { if (c.step < 3) return; sfx('silence', 1, 1, 0.9); st.still = true; yield 0.6; st.still = false; tread(c.A); yield 0.12; }

    // the summit: the one it hit lies out past the lanterns. Five go out. Nobody follows up; he waits, and the last light gives to the others
    function* summit(c) {
      var A = c.A, L = c.L, D = c.d, q = seen++ ? 0.42 : 1, t = 0, on = 6, up = 0;
      play(L, 'launch'); cam.hold = 90; k.hop(L, 90 + D * 190, 34, 0.5); sfx('gust', 0.8, 1); play(A, 'land', 0.3); yield 0.42; play(L, 'tumble', 0.5); play(A, 'stand');
      L7.paint(function (g, h) {
        var hz = M.round(h * 0.45), m = 90 - D * 40, y = hz + 80, T = d.karma.trust, j, w, u, v, x = m + D * M.min(1, t * 2) * 86;
        L7.land(g, h, { hour: T < 0.08 ? 'night' : T < 0.33 ? 'stop' : 'dusk', hz: hz }); for (j = 0; j < 90; j++) run(g, T7[1], noise(j) * 176, hz + 9 + noise(j + 90) * (h - hz), 3 + j % 5);
        run(g, W7[3], M.min(m, x), y - 1, M.abs(x - m), 4); run(g, Q.night[0], M.min(m, x), y, M.abs(x - m), 2);
        for (j = 4; j < 10; j++) { w = j * PI / 3; u = m + M.cos(w) * 44; v = y + M.sin(w) * 22; if (j === 6) L7.fig(g, A, m, y, 1); if (j % 6 < on) L7.pool(g, T7[2], u, v + 1, 13, 2); L7.post(g, u, v, 13, j % 6 < on, 0); }
        L7.fig(g, L, x, y, 1); L7.grass(g, h, Q.night[0], 44, L7.t, false);
      });
      yield* L7.run(3.7 * q, function (u) {
        if (t < 0.5 && u * 3.7 >= 0.5) sfx('land', 0.6, 0.9); t = u * 3.7; if (t > 2.1 && !up) { up = 1; play(L, 'stand'); sfx('step', 0.7); }
        while (t < 2.8 && on > 1 && t > 0.75 + (6 - on) * 0.2) { on--; sfx('lamp_off', 1.1 - on * 0.08, 0.6); } while (t > 2.8 + on * 0.1 && on < 6) { on++; sfx('lamp_on', 0.7 + on * 0.08, 0.5); }
      });
      st.wild = null; k.halt(L); L.x = L.px = 90 + D * 34; A.x = A.px = 90 - D * 34; cam.foc = 90;
    }

    // ---------------------------------------------------------------- the parts every blow is made of
    // The moment before. A raised blow gets a longer one, seen from far away, and nothing in it moves
    function* still(c, own, other) {
      play(c.A, own, 0.16, 1, 3); play(c.L, other || 'tell_' + (c.A === P ? c.r.rm : c.r.pm), 0.16, 1, 3);
      if (c.step > 1) { mk.up = st.clock; mk.wave = 0; mk.x = c.L.x; mk.all = c.step > 2; } if (c.step > 2) d.wide(true);
      if (c.big) { cam.fast = 9; cam.zf = 1; cam.hold = 90; sfx('silence', 1, 1, 0.4); yield [0, 0.42, 0.6, 1][c.step]; } else yield 0.12;
    }
    // Contact. push: how far the other is driven
    function land(c, push) {
      var L = c.L, tap = c.step > 2 && c.m === 'F', x = cl(L.x + c.d * push * [0.6, 1.35, 1.8, 0.3][c.step]); c.pow = tap ? 0.4 : c.big ? 1.25 : 0.5; if (c.step > 2) { cam.zf = 1; cam.hold = 90; } else if (c.big) shut(c.A === P ? 1.6 : 1.25, (L.x + c.A.x) / 2 + c.d * (c.A === P ? 4 : -4));
      k.col(c.A === P ? 21 : 19); k.blow(c, 'skid', push); L.getup = false; go(L, x, 0.3, k.eOut); L.skid = 0.3; c.x = x; if (c.step > 1) go(c.A, x - c.d * 58, 0.12, k.eOut);
      sfx(c.step > 2 ? 'glass_clink' : 'bell', 0.8 + c.step * 0.25, 0.8);
      if (c.big && !tap) { k.ring(L.x, 0, 60, 0.22, 0.4, 11, 4); k.scar(L.x - 12, 26, c.d); sfx('cut_big', 0.8, 0.8); dust(L, c.d * 90); }
    }
    // Steel on steel, and nobody wins that: it only shows whose weight it is
    function touch(c, n, big, y) { k.tink(c, n, big, y); if (big > 0.6) sfx('clash_g', 0.7, 0.8); }
    // ...and what is left of it afterwards
    function* weight(c, how) {
      var A = c.A, L = c.L, D = c.d, x, w; yield 0.2; yield* great(c); if (c.big) { dust(L, D * 70); yield 0.08; }
      if (c.r.fell || c.r.over) {                      // he is still on his feet. Not for long
        play(L, 'stagger'); play(A, 'guard', 0.2, 0, 1); go(A, cl(c.x - D * by(A, 46, 52)), 0.24, k.eIO); tread(A); cam.hold = (c.x * 2 + A.x) / 3; yield 0.3; tread(L); go(L, cl(L.x + D * 5), 0.3, k.eIO); yield 0.45; return;
      }
      if (c.step > 2) { yield* summit(c); d.wide(false); return; }
      if (!c.big) { play(A, 'guard', 0.14, 0, 1); yield 0.16; return; }
      w = how === 'wrist' ? 32 : how === 'laid' ? by(A, 27, 41) : how === 'hand' ? by(A, 42, 40) : 40; x = c.x - D * w; if (x < LOW - 4 || x > HIGH + 4) { x = M.max(LOW - 4, M.min(HIGH + 4, x)); go(L, x + D * w, 0.16, k.eIO); }
      st.top = A === P ? 'p' : 'r'; if (M.abs(A.x - x) > 5) { play(A, 'dash', 0.14, 0, 2); go(A, x, 0.14, k.eIn); } yield 0.14; A.x = A.px = x; k.halt(A); k.halt(L); L.x = L.px = x + D * w; k.face(A); k.face(L); tread(A);
      if (how === 'wrist') { play(A, 'graspwrist'); play(L, 'wristheld'); sfx('yank', 0.6, 0.35); yield 0.12; }
      else if (how === 'laid') { play(A, 'bladeat'); play(L, 'stagger', 0.1, 2, 2); yield 0.1; sfx('clank', 0.8, 0.4); }
      else if (how === 'hand') { play(A, 'pushaside', 0.2, 0, 2); play(L, 'pushed', 0.2, 0, 2); sfx('yank', 0.5, 0.35); yield 0.1; }
      else { play(A, 'lock'); play(L, 'lock'); sfx('clash_s', 0.6, 0.5); k.spark((A.x + L.x) / 2, -30, 4, -PI / 2, 2, 120); }
      if (far++ % 3 === 2) { cam.zf = 1; cam.hold = 90; } else near(1.7, (A.x + L.x) / 2);      // now and then from far away: two small people in a field
      go(A, A.x + D * 4, 0.45, k.eIO); go(L, L.x + D * 4, 0.45, k.eIO); yield 0.5; dust(L, D * 30);
    }

    // ---------------------------------------------------------------- your blows
    var WON = {
      // your Strike, his Feint: he is in the middle of a false cut, and you are already there
      pS: [['through', function* (c) {
        var D = c.d; yield* still(c, 'tell_S'); play(V, 'feint', 0.3, 0, 3); go(V, V.x - D * 7, 0.26, k.eIO); sfx('whoosh_f', 0.7, 0.6); yield 0.14;
        cut(P, 'strike', 0.13); P.trail = 0.2; dust(P, -D * 60); go(P, V.x - D * 34, 0.12, k.eIn); yield 0.13; k.arc(P, 0, 30, c.big); land(c, 12); yield* weight(c, 'laid');
      }], ['rising', function* (c) {
        var D = c.d; yield* still(c, 'low'); play(V, 'feint', 0.34, 0, 4); go(V, V.x - D * 9, 0.3, k.eIO); sfx('whoosh_f', 0.6, 0.6); yield 0.1; play(P, 'slide', 0.16, 1, 2); go(P, V.x - D * 48, 0.18, k.eIn); P.trail = 0.2; yield 0.18;
        cut(P, 'iaidraw', 0.06); yield 0.06; k.arc(P, 1, 32, 1); land(c, 10); yield* weight(c, 'wrist');
      }]],
      // your Guard, his Strike: the whole of it comes down, and your blade leads it past you
      pG: [['leddown', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); cut(V, 'strike', 0.2); go(V, P.x + D * 44, 0.2, k.eIn); tread(V); yield 0.2; play(P, 'deflect', 0.36, 0, 3); touch(c, 12, c.big ? 1.2 : 0.8); go(P, cl(P.x - D * 12), 0.22, k.eOut); P.skid = 0.24; yield 0.2;
        play(V, 'land', 0.4); go(V, V.x - D * 6, 0.16); sfx('clank', 0.5, 0.7); k.scar(P.x + D * 14, 20, D); k.spark(P.x + D * 18, -2, 6, -PI / 2, 1.5, 160); yield 0.18;      // the point of his sword is in the ground
        cut(P, 'pommel', 0.12); go(P, V.x - D * 35, 0.12, k.eIn); yield 0.12; land(c, 12); yield* weight(c, 'wrist');
      }], ['inside', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); play(V, 'strike', 0.2, 0, 2); go(V, P.x + D * 50, 0.2, k.eIn); tread(V); sfx('swing', 0.8, 0.6, 0.2); yield 0.12; go(P, V.x - D * 32, 0.1, k.eIn); yield 0.1;      // you do not wait for the steel. You meet the arm
        k.pair(P, V, 'graspwrist', 'wristheld', 32); sfx('clash_g', 0.6, 0.7); k.hold(0.07); k.shake(2); shut(1.75, (P.x + V.x) / 2); yield 0.34; cut(P, 'kick', 0.13); yield 0.13; land(c, 14); yield* weight(c, 'laid');
      }]],
      // your Feint, his Guard: he lifts his sword to a cut that never comes
      pF: [['falsecut', function* (c) {
        var D = c.d, w; yield* still(c, 'tell_F', 'tell_G'); play(P, 'strike', 0.18, 0, 2); go(P, V.x - D * (c.step > 2 ? 54 : 44), 0.16, k.eIn); sfx('whoosh_s', 1.2, 0.6); yield 0.16; play(V, 'guard', 0.08, 1, 2); k.line(V.x - D * 14, -46, V.x - D * 14, -24, 1, 0.16, 28); yield 0.16; yield* nothing(c);      // his guard stands high. Nothing hits it
        play(P, 'slide', 0.13, 0, 2); go(P, V.x - D * 33, 0.14, k.eIn); sfx('whoosh_f', 1, 0.7); yield 0.14; w = c.step > 2; cut(P, w ? 'pommel' : 'slash2', 0.08); yield 0.08; if (!w) k.arc(P, 0, 28, c.big); land(c, 11); yield* weight(c, 'laid');
      }], ['stopped', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); cut(P, 'thrust', 0.13); go(P, V.x - D * 50, 0.13, k.eIn); yield 0.13; P.rate = 0; play(V, 'parry', 0.14); sfx('whoosh_s', 0.8, 0.8); yield 0.2;      // the point stops a hand short; he has already swept at it
        play(P, 'spin', 0.16); go(P, V.x - D * 35, 0.16, k.eIn); P.trail = 0.2; yield 0.1; cut(P, 'pommel', 0.08); yield 0.08; land(c, 12); yield* weight(c, 'hand');
      }]],
      // ---------------------------------------------------------------- his. He takes his time, and then there is none
      // his Strike, your Feint: you dance in front of him. He does not look at the dance
      rS: [['unmoved', function* (c) {
        var D = c.d; yield* still(c, 'tell_S'); play(P, 'feint', 0.3, 0, 4); go(P, V.x + D * 50, 0.26, k.eIO); sfx('whoosh_f', 1.2, 0.6); yield 0.24;
        cut(V, 'strike', 0.09); go(V, V.x + D * 7, 0.09, k.eIn); tread(V); yield 0.09; k.arc(V, 0, 46, 1); land(c, 20); k.shake(4); yield* weight(c, 'laid');
      }], ['drawn', function* (c) {                     // one cut from below, right through the false one
        var D = c.d; yield* still(c, 'tell_S'); play(P, 'feint', 0.26, 0, 3); go(P, V.x + D * 56, 0.2, k.eIO); cut(V, 'iaidraw', 0.3); sfx('whoosh_f', 1.2, 0.5); yield 0.26; go(V, V.x + D * 12, 0.05, k.eIn); yield 0.04; k.arc(V, 1, 50, 1); land(c, 18); yield* weight(c, 'laid');
      }]],
      // his Guard, your Strike: everything you have, and it stops
      rG: [['wall', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); cut(P, 'strike', 0.18); P.trail = 0.2; dust(P, D * 60); go(P, V.x + D * 36, 0.18, k.eIn); yield 0.18; play(V, 'guard', 0.1, 1, 2); touch(c, 14, c.big ? 1.2 : 0.8); play(P, 'stagger', 0.3, 0, 1); go(P, P.x + D * 6, 0.2); yield 0.3;
        cut(V, 'pommel', 0.12); go(V, P.x - D * 38, 0.12, k.eIn); tread(V); yield 0.12; land(c, 18); yield* weight(c, 'hand');
      }], ['wrist', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); play(P, 'strike', 0.18, 0, 2); go(P, V.x + D * 32, 0.18, k.eIn); P.trail = 0.2; sfx('swing', 1.1, 0.6, 0.2); yield 0.18; k.pair(V, P, 'graspwrist', 'wristheld', 32); sfx('clash_g', 0.5, 0.8); k.hold(0.08); k.shake(2); shut(1.75, (P.x + V.x) / 2); yield 0.36;      // it ends in his hand
        cut(V, 'kick', 0.14); go(P, P.x + D * 8, 0.1); yield 0.14; land(c, 24); yield* weight(c, 'laid');
      }]],
      // his Feint, your Guard: the one lie he allows himself, and he lets you see it coming
      rF: [['notyet', function* (c) {
        var D = c.d; yield* still(c, 'tell_S', 'tell_G'); play(V, 'strike', 0.14, 0, 2); sfx('whoosh_s', 0.7, 0.8); play(P, 'guard', 0.1, 1, 2); go(P, P.x + D * 4, 0.14); yield 0.16; V.rate = 0; k.line(P.x - D * 12, -52, P.x - D * 12, -22, 1, 0.2, 30); yield 0.24;      // it hangs over your guard, and does not fall
        cut(V, 'kick', 0.13); go(V, P.x - D * 43, 0.13, k.eIn); tread(V); yield 0.13; land(c, 24); yield* weight(c, 'laid');
      }], ['round', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); cut(V, 'thrust', 0.16); go(V, P.x - D * 62, 0.16, k.eIn); yield 0.16; V.rate = 0; play(P, 'parry', 0.16); sfx('whoosh_s', 1.1, 0.7); yield 0.18;      // you have swept at a point that is not there
        cut(V, 'slash2', 0.12); go(V, P.x - D * 45, 0.12, k.eIn); tread(V); yield 0.12; k.arc(V, 0, 46, c.big); land(c, 18); yield* weight(c, 'wrist');
      }]]
    };
    // ---------------------------------------------------------------- the same blow twice, and the raised one is the heavier
    var SAME = {
      S: function* (c) {
        var A = c.A, L = c.L, D = c.d, m; yield* still(c, 'tell_S', 'tell_S'); m = cl((A.x + L.x) / 2); cut(A, 'strike', 0.17); cut(L, 'strike', 0.17); go(A, m - D * 20, 0.17, k.eIn); go(L, m + D * 20, 0.17, k.eIn); P.trail = 0.2; yield 0.17;
        touch(c, 16, 1.2); near(1.6, m); play(A, 'lock'); play(L, 'lock'); yield 0.12; go(A, A.x + D * 9, 0.34, k.eIO); go(L, L.x + D * 9, 0.26, k.eIO); k.spark(m, -30, 6, D > 0 ? 0 : PI, 1, 180); sfx('clash_s', 0.5, 0.6); yield 0.26;      // his blade, or yours, goes down under the other
        cut(A, 'slash2', 0.1); yield 0.1; k.arc(A, 0, by(A, 30, 46), 1); land(c, 16); yield* weight(c, 'laid');
      },
      G: function* (c) {
        var A = c.A, L = c.L, D = c.d, m; yield* still(c, 'tell_G', 'tell_G'); m = cl((A.x + L.x) / 2); play(A, 'stalk'); play(L, 'stalk'); go(A, m - D * 21, 0.3, k.eIO); go(L, m + D * 21, 0.3, k.eIO); yield 0.3; play(A, 'guard', 0.1, 1, 2); play(L, 'guard', 0.1, 1, 2); touch(c, 6, 0.5, -30); yield 0.22;      // two walls. One of them walks
        k.pair(A, L, 'pushaside', 'pushed', by(A, 42, 40)); sfx('clash_g', 0.6, 0.7); yield 0.26; cut(A, 'thrust', 0.12); go(A, L.x - D * by(A, 34, 44), 0.12, k.eIn); yield 0.12; land(c, 18); yield* weight(c, 'lock');
      },
      F: function* (c) {
        var A = c.A, L = c.L, D = c.d; yield* still(c, 'tell_F', 'tell_F'); play(A, 'feint', 0.24, 0, 2); play(L, 'feint', 0.24, 0, 4); go(L, A.x + D * 56, 0.22, k.eIO); sfx('whoosh_f', 1, 0.6); yield 0.24; play(A, 'tell_F', 0.1, 2, 3); yield 0.2; yield* nothing(c);      // two lies. One comes a moment later
        cut(A, 'thrust', 0.1); go(A, L.x - D * by(A, 34, 46), 0.1, k.eIn); yield 0.1; land(c, 16); yield* weight(c, 'wrist');
      }
    };
    // ---------------------------------------------------------------- nobody wins it
    function* lean(x, z) { near(z || 1.6, x); play(P, 'lock'); play(V, 'lock'); }
    var TIED = {
      S: [['fourcuts', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2), i, w; play(P, 'tell_S', 0.16, 1, 3); play(V, 'tell_S', 0.16, 1, 3); yield c.big ? 0.4 : 0.2;
        for (i = 0; i < 3; i++) { w = [0.16, 0.13, 0.2][i]; cut(P, i & 1 ? 'slash2' : 'strike', w); cut(V, i & 1 ? 'slash2' : 'strike', w); go(P, m - D * 20, w, k.eIn); go(V, m + D * 20, w, k.eIn); yield w; touch(c, 8 + i * 4, i === 2 ? 1.2 : 0.4, [-32, -18, -34][i]); yield [0.05, 0.12, 0.04][i]; }
        yield* lean(m); go(P, P.x + D * 5, 0.2, k.eIO); go(V, V.x + D * 5, 0.2, k.eIO); yield 0.22; go(P, P.x - D * 7, 0.36, k.eIO); go(V, V.x - D * 7, 0.36, k.eIO); sfx('clash_s', 0.5, 0.5); yield 0.4;
      }], ['onebell', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); play(P, 'low', 0.2); play(V, 'tell_S', 0.2, 1, 3); cam.zf = 1; cam.hold = 90; sfx('silence', 1, 1, 0.4); yield 0.46; cut(P, 'iaidraw', 0.12); cut(V, 'strike', 0.12); P.trail = 0.2; go(P, m - D * 21, 0.12, k.eIn); go(V, m + D * 21, 0.12, k.eIn); yield 0.12;
        shut(1.75, m); touch(c, 20, 1.5); k.ring(m, -28, 60, 1, 0.4, 23, 3); sfx('bell', 0.8, 0.6); yield 0.05; yield* lean(m, 1.7); yield 0.6;
      }]],
      G: [['blades', function* (c) {                    // the points touch, and neither will be the first
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); play(P, 'stalk'); play(V, 'stalk'); go(P, m - D * 24, 0.36, k.eIO); go(V, m + D * 24, 0.36, k.eIO); tread(P); yield 0.36; play(P, 'guard', 0.12, 1, 2); play(V, 'guard', 0.12, 1, 2); touch(c, 3, 0.2, -30); near(1.6, m); yield 0.5;
        go(P, P.x + D * 4, 0.16, k.eIn); yield 0.1; touch(c, 8, 0.7, -32); yield* lean(m); go(V, V.x - D * 4, 0.3, k.eIO); yield 0.45;
      }], ['shoulders', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); play(P, 'guard', 0.16, 0, 1); play(V, 'guard', 0.16, 0, 1); yield 0.3; play(P, 'dash'); play(V, 'stalk'); go(P, m - D * 17, 0.18, k.eIn); go(V, m + D * 17, 0.18, k.eIn); yield 0.18; play(P, 'lock'); play(V, 'lock'); sfx('clash_g', 0.5, 0.9); sfx('land', 0.6, 0.6); k.shake(3); k.hold(0.08); dust(P, -D * 50); dust(V, D * 50); near(1.7, m);
        yield 0.3; go(P, P.x - D * 6, 0.4, k.eIO); go(V, V.x - D * 6, 0.4, k.eIO); sfx('step', 0.6); yield 0.5;
      }]],
      F: [['handshort', function* (c) {                 // both stop a hand short of the other. Both know it
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); play(P, 'tell_F', 0.16, 1, 3); play(V, 'tell_F', 0.16, 1, 3); yield 0.26; cut(P, 'thrust', 0.12); cut(V, 'strike', 0.12); P.trail = 0.2; go(P, m - D * 27, 0.12, k.eIn); go(V, m + D * 27, 0.12, k.eIn); sfx('whoosh_f', 0.8, 0.9); yield 0.12; P.rate = V.rate = 0; near(1.7, m); sfx('silence', 1, 1, 0.5); yield 0.75;
        play(P, 'guard', 0.14, 0, 1); play(V, 'guard', 0.14, 0, 1); touch(c, 3, 0.1, -30); yield 0.24;
      }]]
    };

    return {
      // once, before the first blow: both swords before the face
      raise: function* () {
        k.reset(); k.face(P); k.face(V); near(1.5); play(V, 'f9_salute'); sfx('draw', 0.7, 0.4); yield 0.3; play(P, 'f9_salute'); sfx('bell', 0.8, 0.3); yield 0.8; cam.hold = null; cam.zf = 0;
      },
      // Each stands in the guard of the blow he was given, or with his point down when he has none. The way there is yours: he moves as little as he can
      tell: function* (mine, his) {
        var D = sg(V.x - P.x), x; k.reset(); P.airborne = V.airborne = false; P.y = V.y = 0; P.rate = V.rate = 1; st.top = 'r'; k.face(P); k.face(V);
        x = cl(V.x + M.max(-14, M.min(14, 90 + D * 34 - V.x))); shift(V, x, 0.24); x = cl(x - D * 68); shift(P, x, 0.24); if (M.abs(P.x - x) > 6) tread(P); yield 0.24; k.halt(P); P.y = 0; P.airborne = false; k.face(P); k.face(V);
        if (mine) play(P, 'tell_' + mine, 0.16, 0, 3); else play(P, 'stand'); if (his) play(V, 'tell_' + his, 0.16, 0, 3); else play(V, 'stand'); P.stance = mine; V.stance = his; sfx('guard_up', 0.9, 0.35); yield 0.16;
      },
      blow: function* (r, hit) {
        var w = r.winner, A = w === 'r' ? V : P, L = w === 'r' ? P : V, c, m = w === 'r' ? r.rm : r.pm, f;
        st.pace = r.step ? 1 : 1.25; k.reset(); P.stance = V.stance = null; k.face(P); k.face(V); k.halt(P); k.halt(V); P.y = V.y = 0;
        c = { r: r, m: m, step: w ? r.step | 0 : 0, big: !!w && r.step > 0, clash: !w, d: sg(L.x - A.x), dmg: r.dmg, pow: 0.7, o: { pm: r.pm, rm: r.rm, hit: hit }, cp: 21, cr: 19 };
        if (w) { c.A = c.W = A; c.L = L; f = r.pm === r.rm ? SAME[m] : one(w + m, WON[w + m], c.step); } else f = one('t', TIED[m]);
        yield* f(c); st.pace = 1;
        // everybody on the ground, on his own side, and awake
        P.y = V.y = 0; P.airborne = V.airborne = false; P.hidden = V.hidden = false; P.rate = V.rate = 1; k.halt(P); k.halt(V); k.face(P); k.face(V); P.x = P.px = M.max(20, M.min(160, P.x)); V.x = V.px = M.max(20, M.min(160, V.x)); cam.hold = null;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
