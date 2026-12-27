// SHOW ME MY RIVAL - the exchanges of the champion's duel (scene7_duel.js): the salute, the guard of the raised blow, and the blow itself.
// He stands upright and hardly steps back: he loads for a long time and lands at once. You are small and low, and all the ways are yours to go.
// Every won blow ends in weight: steel on steel, a blade laid on, a hand round a wrist. The next exchange begins from there, so nobody walks back to a mark.
// Who wins, and by how much, is settled before any of it begins. R.Duel7Blows.only = 'name' plays one of them only (for films).
(function (R) {
  'use strict';
  R.Duel7Blows = function (d) {
    var k = d.k, st = d.st, P = d.P, V = d.V, cam = d.cam, PI = Math.PI, LOW = 26, HIGH = 154, last = {}, n = 0, far = 0;
    function sg(v) { return v < 0 ? -1 : 1; }
    function cl(x) { return Math.max(LOW, Math.min(HIGH, x)); }
    function by(a, you, he) { return a === P ? you : he; }
    function one(name, list) { var o = list.filter(function (q) { return q[0] !== last[name] && q[0] !== last.all; }), q = R.Duel7Blows.only && list.filter(function (w) { return w[0] === R.Duel7Blows.only; })[0] || o[Math.floor(Math.random() * o.length)] || list[0]; last[name] = last.all = q[0]; return q[1]; }
    function near(z, x) { cam.fast = 7; cam.zf = z; cam.hold = x === undefined ? (P.x + V.x) / 2 : x; }
    function shut(z, x) { near(z, x); cam.zt = z; cam.foc = x; }      // a cut of the picture, not a glide: the eye is there
    function dust(a, v) { k.puff(a.x, v || 0, a === V); }
    function tread(a) { k.sfx('step', by(a, 0.95, 0.55), by(a, 0.5, 0.9)); }
    // a way of a few steps: you hop, he strides
    function shift(a, x, t) {
      var w = Math.abs(x - a.x); if (w < 1.5) return;
      if (a === P && sg(x - P.x) !== sg(V.x - P.x)) { k.play(P, 'leap', t * 0.5); k.hop(P, x, Math.min(9, 3 + w * 0.12), t); P.land = ''; }
      else { k.play(a, 'stalk'); a.rate = Math.min(3, w / t / by(a, 22, 28)); k.go(a, x, t, k.eIO); }
    }

    // ---------------------------------------------------------------- the parts every blow is made of
    // The moment before. A raised blow gets a longer one, seen from far away, and nothing in it moves
    function* still(c, own, other) {
      k.play(c.A, own, 0.16, 1, 3); k.play(c.L, other || 'tell_' + (c.A === P ? c.r.rm : c.r.pm), 0.16, 1, 3);
      if (c.big) { cam.fast = 9; cam.zf = 1; cam.hold = 90; k.sfx('silence', 1, 1, 0.4); yield 0.42; } else yield 0.18;
    }
    // Contact. push: how far the other is driven
    function land(c, push) {
      var L = c.L, x = cl(L.x + c.d * push * (c.big ? 1.35 : 1)); c.pow = c.big ? 1.25 : 0.65; if (c.big) shut(c.A === P ? 1.6 : 1.25, (L.x + c.A.x) / 2 + c.d * (c.A === P ? 4 : -4));
      k.col(c.A === P ? 21 : 19); k.blow(c, 'skid', push); L.getup = false; k.go(L, x, 0.3, k.eOut); L.skid = 0.3; c.x = x;
      if (c.big) { k.ring(L.x, 0, 60, 0.22, 0.4, 11, 4); k.scar(L.x - 12, 26, c.d); k.sfx('cut_big', 0.8, 0.8); dust(L, c.d * 90); }
    }
    // Steel on steel, and nobody wins that: it only shows whose weight it is
    function touch(c, n, big, y) { k.tink(c, n, big, y); if (big > 0.6) k.sfx('clash_g', 0.7, 0.8); }
    // ...and what is left of it afterwards
    function* weight(c, how) {
      var A = c.A, L = c.L, D = c.d, x, w; yield 0.2; if (c.big) { dust(L, D * 70); k.scar(L.x - 10, 22, D); k.sfx('step', 0.5, 0.6); yield 0.08; }
      if (c.r.fell || c.r.over) {                      // he is still on his feet. Not for long
        k.play(L, 'stagger'); k.play(A, 'guard', 0.2, 0, 1); k.go(A, cl(c.x - D * by(A, 46, 52)), 0.24, k.eIO); tread(A); cam.hold = (c.x * 2 + A.x) / 3; yield 0.3; tread(L); k.go(L, cl(L.x + D * 5), 0.3, k.eIO); yield 0.45; return;
      }
      w = how === 'wrist' ? 32 : how === 'laid' ? by(A, 27, 41) : how === 'hand' ? by(A, 42, 40) : 40; x = c.x - D * w; if (x < LOW - 4 || x > HIGH + 4) { x = Math.max(LOW - 4, Math.min(HIGH + 4, x)); k.go(L, x + D * w, 0.16, k.eIO); }
      st.top = A === P ? 'p' : 'r'; if (Math.abs(A.x - x) > 5) { k.play(A, 'dash', 0.14, 0, 2); k.go(A, x, 0.14, k.eIn); } yield 0.14; A.x = A.px = x; k.halt(A); k.halt(L); L.x = L.px = x + D * w; k.face(A); k.face(L); tread(A);
      if (how === 'wrist') { k.play(A, 'graspwrist'); k.play(L, 'wristheld'); k.sfx('yank', 0.6, 0.35); yield 0.12; }
      else if (how === 'laid') { k.play(A, 'bladeat'); k.play(L, 'stagger', 0.1, 2, 2); yield 0.1; k.sfx('clank', 0.8, 0.4); }
      else if (how === 'hand') { k.play(A, 'pushaside', 0.2, 0, 2); k.play(L, 'pushed', 0.2, 0, 2); k.sfx('yank', 0.5, 0.35); yield 0.1; }
      else { k.play(A, 'lock'); k.play(L, 'lock'); k.sfx('clash_s', 0.6, 0.5); k.spark((A.x + L.x) / 2, -30, 4, -PI / 2, 2, 120); }
      if (c.big && far++ % 3 === 2) { cam.zf = 1; cam.hold = 90; } else near(c.big ? 1.7 : 1.5, (A.x + L.x) / 2);      // now and then from far away: two small people in a field
      k.go(A, A.x + D * 4, 0.45, k.eIO); k.go(L, L.x + D * 4, 0.45, k.eIO); yield 0.5; dust(L, D * 30);
    }

    // ---------------------------------------------------------------- your blows
    var WON = {
      // your Strike, his Feint: he is in the middle of a false cut, and you are already there
      pS: [['through', function* (c) {
        var D = c.d; yield* still(c, 'tell_S'); k.play(V, 'feint', 0.3, 0, 3); k.go(V, V.x - D * 7, 0.26, k.eIO); k.sfx('whoosh_f', 0.7, 0.6); yield 0.14;
        k.cut(P, 'strike', 0.13); P.trail = 0.2; dust(P, -D * 60); k.go(P, V.x - D * 34, 0.12, k.eIn); yield 0.13; k.arc(P, 0, 30, c.big); land(c, 12); yield* weight(c, 'laid');
      }], ['above', function* (c) {
        var D = c.d; yield* still(c, 'low'); k.play(V, 'feint', 0.4, 0, 3); k.sfx('whoosh_f', 0.7, 0.6); yield 0.08; dust(P, -D * 60); k.sfx('leap'); P.trail = 0.5; k.cut(P, 'aerial', 0.36); k.hop(P, V.x - D * 31, 34, 0.42); P.land = '';
        yield 0.36; k.arc(P, 0, 34, 1); land(c, 9); yield 0.07; k.halt(P); P.y = 0; k.play(P, 'crouchland', 0.2, 1, 3); yield* weight(c, 'lock');
      }], ['rising', function* (c) {
        var D = c.d; yield* still(c, 'low'); k.play(V, 'feint', 0.34, 0, 4); k.go(V, V.x - D * 9, 0.3, k.eIO); k.sfx('whoosh_f', 0.6, 0.6); yield 0.1; k.play(P, 'slide', 0.16, 1, 2); k.go(P, V.x - D * 36, 0.18, k.eIn); P.trail = 0.2; yield 0.18;
        k.cut(P, 'iaidraw', 0.06); yield 0.06; k.arc(P, 1, 32, 1); land(c, 10); yield* weight(c, 'wrist');
      }], ['past', function* (c) {                      // through him, and out on the other side. For a moment neither turns round
        var D = c.d; yield* still(c, 'tell_S'); k.play(V, 'feint', 0.34, 0, 3); k.sfx('whoosh_f', 0.7, 0.6); yield 0.16; k.cut(P, 'slash2', 0.12); P.trail = 0.3; dust(P, -D * 60); k.go(P, V.x - D * 22, 0.12, k.eIn); yield 0.12; k.line(V.x - D * 40, -24, V.x + D * 40, -30, 3, 0.2, 21); land(c, 3); k.go(P, cl(V.x + D * 42), 0.24, k.eOut); P.skid = 0.24;
        yield 0.2; k.play(V, 'stagger', 0.2, 2, 2); yield 0.22; k.sfx('clank', 0.6, 0.5); k.face(P); k.face(V); c.d = -D; yield* weight(c, 'laid');
      }]],
      // your Guard, his Strike: the whole of it comes down, and your blade leads it past you
      pG: [['leddown', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); k.cut(V, 'strike', 0.2); k.go(V, P.x + D * 44, 0.2, k.eIn); tread(V); yield 0.2; k.play(P, 'deflect', 0.36, 0, 3); touch(c, 12, c.big ? 1.2 : 0.8); k.go(P, cl(P.x - D * 12), 0.22, k.eOut); P.skid = 0.24; yield 0.2;
        k.play(V, 'land', 0.4); k.go(V, V.x - D * 6, 0.16); k.sfx('clank', 0.5, 0.7); k.scar(P.x + D * 14, 20, D); k.spark(P.x + D * 18, -2, 6, -PI / 2, 1.5, 160); yield 0.18;      // the point of his sword is in the ground
        k.cut(P, 'pommel', 0.12); k.go(P, V.x - D * 35, 0.12, k.eIn); yield 0.12; land(c, 12); yield* weight(c, 'wrist');
      }], ['inside', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); k.play(V, 'strike', 0.2, 0, 2); k.go(V, P.x + D * 50, 0.2, k.eIn); tread(V); k.sfx('swing', 0.8, 0.6, 0.2); yield 0.12; k.go(P, V.x - D * 32, 0.1, k.eIn); yield 0.1;      // you do not wait for the steel. You meet the arm
        k.pair(P, V, 'graspwrist', 'wristheld', 32); k.sfx('clash_g', 0.6, 0.7); k.hold(0.07); k.shake(2); shut(1.75, (P.x + V.x) / 2); yield 0.34; k.cut(P, 'kick', 0.13); yield 0.13; land(c, 14); yield* weight(c, 'laid');
      }], ['turned', function* (c) {
        var D = c.d; yield* still(c, 'guard'); k.cut(V, 'slash2', 0.2); k.go(V, P.x + D * 44, 0.2, k.eIn); tread(V); yield 0.2; k.play(P, 'parry', 0.2); touch(c, 14, c.big ? 1.2 : 0.7, -30); k.play(V, 'stagger', 0.2, 0, 1); yield 0.14;      // his sword goes up and away, and the way is open
        k.cut(P, 'slash2', 0.1); k.go(P, V.x - D * 33, 0.1, k.eIn); yield 0.1; k.arc(P, 0, 30, c.big); land(c, 13); yield* weight(c, 'laid');
      }]],
      // your Feint, his Guard: he lifts his sword to a cut that never comes
      pF: [['falsecut', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); k.play(P, 'strike', 0.18, 0, 2); k.go(P, V.x - D * 44, 0.16, k.eIn); k.sfx('whoosh_s', 1.2, 0.6); yield 0.16; k.play(V, 'guard', 0.08, 1, 2); k.line(V.x - D * 14, -46, V.x - D * 14, -24, 1, 0.16, 28); yield 0.16;      // his guard stands high. Nothing hits it
        k.play(P, 'slide', 0.13, 0, 2); k.go(P, V.x - D * 33, 0.14, k.eIn); k.sfx('whoosh_f', 1, 0.7); yield 0.14; k.cut(P, 'slash2', 0.08); yield 0.08; k.arc(P, 0, 28, c.big); land(c, 11); yield* weight(c, 'laid');
      }], ['stopped', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); k.cut(P, 'thrust', 0.13); k.go(P, V.x - D * 50, 0.13, k.eIn); yield 0.13; P.rate = 0; k.play(V, 'parry', 0.14); k.sfx('whoosh_s', 0.8, 0.8); yield 0.2;      // the point stops a hand short; he has already swept at it
        k.play(P, 'spin', 0.16); k.go(P, V.x - D * 35, 0.16, k.eIn); P.trail = 0.2; yield 0.1; k.cut(P, 'pommel', 0.08); yield 0.08; land(c, 12); yield* weight(c, 'hand');
      }], ['under', function* (c) {                     // he guards the place where you were. You come up behind it
        var D = c.d, x; yield* still(c, 'tell_F', 'tell_G'); k.play(P, 'strike', 0.16, 0, 2); k.go(P, V.x - D * 48, 0.14, k.eIn); yield 0.16; k.play(V, 'guard', 0.1, 1, 2); k.sfx('whoosh_s', 1.2, 0.6); yield 0.1; x = cl(V.x + D * 38); k.play(P, 'slide', 0.24, 1, 3); P.trail = 0.3; k.go(P, x, 0.24, k.eIO); k.sfx('dash', 1.2, 0.7); dust(P, -D * 60); yield 0.26;
        k.face(P); yield 0.1; k.cut(P, 'iaidraw', 0.08); yield 0.08; c.d = sg(V.x - P.x); V.flip = D > 0; k.arc(P, 1, 32, c.big); land(c, 12); yield* weight(c, 'lock');
      }]],
      // ---------------------------------------------------------------- his. He takes his time, and then there is none
      // his Strike, your Feint: you dance in front of him. He does not look at the dance
      rS: [['unmoved', function* (c) {
        var D = c.d; yield* still(c, 'tell_S'); k.play(P, 'feint', 0.3, 0, 4); k.go(P, V.x + D * 50, 0.26, k.eIO); k.sfx('whoosh_f', 1.2, 0.6); yield 0.24;
        k.cut(V, 'strike', 0.09); k.go(V, V.x + D * 7, 0.09, k.eIn); tread(V); yield 0.09; k.arc(V, 0, 46, 1); land(c, 20); k.shake(4); yield* weight(c, 'laid');
      }], ['swept', function* (c) {
        var D = c.d; yield* still(c, 'low'); k.play(P, 'dash', 0.12); k.go(P, V.x + D * 58, 0.12, k.eIn); yield 0.12; k.play(P, 'tell_F', 0.12, 1, 3); k.go(P, V.x + D * 47, 0.16, k.eIO); k.sfx('whoosh_f', 1.2, 0.6); yield 0.14;
        k.cut(V, 'slash2', 0.1); tread(V); yield 0.1; k.arc(V, 0, 48, 1); land(c, 24); yield* weight(c, 'lock');
      }], ['drawn', function* (c) {                     // one cut from below, right through the false one
        var D = c.d; yield* still(c, 'tell_S'); k.play(P, 'feint', 0.26, 0, 3); k.go(P, V.x + D * 56, 0.2, k.eIO); k.cut(V, 'iaidraw', 0.3); k.sfx('whoosh_f', 1.2, 0.5); yield 0.26; k.go(V, V.x + D * 12, 0.05, k.eIn); yield 0.04; k.arc(V, 1, 50, 1); land(c, 18); yield* weight(c, 'laid');
      }]],
      // his Guard, your Strike: everything you have, and it stops
      rG: [['wall', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); k.cut(P, 'strike', 0.18); P.trail = 0.2; dust(P, D * 60); k.go(P, V.x + D * 36, 0.18, k.eIn); yield 0.18; k.play(V, 'guard', 0.1, 1, 2); touch(c, 14, c.big ? 1.2 : 0.8); k.play(P, 'stagger', 0.3, 0, 1); k.go(P, P.x + D * 6, 0.2); yield 0.3;
        k.cut(V, 'pommel', 0.12); k.go(V, P.x - D * 38, 0.12, k.eIn); tread(V); yield 0.12; land(c, 18); yield* weight(c, 'hand');
      }], ['wrist', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); k.play(P, 'strike', 0.18, 0, 2); k.go(P, V.x + D * 32, 0.18, k.eIn); P.trail = 0.2; k.sfx('swing', 1.1, 0.6, 0.2); yield 0.18; k.pair(V, P, 'graspwrist', 'wristheld', 32); k.sfx('clash_g', 0.5, 0.8); k.hold(0.08); k.shake(2); shut(1.75, (P.x + V.x) / 2); yield 0.36;      // it ends in his hand
        k.cut(V, 'kick', 0.14); k.go(P, P.x + D * 8, 0.1); yield 0.14; land(c, 24); yield* weight(c, 'laid');
      }], ['turnedaway', function* (c) {
        var D = c.d; yield* still(c, 'tell_G'); k.sfx('leap'); k.cut(P, 'aerial', 0.32); P.trail = 0.4; k.hop(P, V.x + D * 40, 26, 0.38); P.land = ''; yield 0.32; k.play(V, 'deflect', 0.2, 0, 0); touch(c, 14, c.big ? 1.2 : 0.8, -40); yield 0.07; k.halt(P); P.y = 0; k.play(P, 'crouchland', 0.2, 1, 2); yield 0.14;
        k.cut(V, 'slash2', 0.12); yield 0.12; k.arc(V, 0, 46, c.big); land(c, 18); yield* weight(c, 'wrist');
      }], ['letpast', function* (c) {                   // he turns his blade a little, and you run past it into nothing
        var D = c.d; yield* still(c, 'tell_G'); k.cut(P, 'strike', 0.17); P.trail = 0.4; dust(P, D * 60); k.go(P, V.x + D * 30, 0.17, k.eIn); yield 0.17; k.play(V, 'parry', 0.2); touch(c, 8, 0.4); k.play(P, 'skid'); k.go(P, cl(V.x - D * 46), 0.24, k.eOut); P.skid = 0.24; yield 0.26; k.face(V); yield 0.14;
        k.cut(V, 'slash2', 0.14); k.face(P); tread(V); yield 0.14; c.d = sg(P.x - V.x); k.arc(V, 0, 46, 1); land(c, 18); yield* weight(c, 'lock');
      }]],
      // his Feint, your Guard: the one lie he allows himself, and he lets you see it coming
      rF: [['notyet', function* (c) {
        var D = c.d; yield* still(c, 'tell_S', 'tell_G'); k.play(V, 'strike', 0.14, 0, 2); k.sfx('whoosh_s', 0.7, 0.8); k.play(P, 'guard', 0.1, 1, 2); k.go(P, P.x + D * 4, 0.14); yield 0.16; V.rate = 0; k.line(P.x - D * 12, -52, P.x - D * 12, -22, 1, 0.2, 30); yield 0.24;      // it hangs over your guard, and does not fall
        k.cut(V, 'kick', 0.13); k.go(V, P.x - D * 43, 0.13, k.eIn); tread(V); yield 0.13; land(c, 24); yield* weight(c, 'laid');
      }], ['round', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); k.cut(V, 'thrust', 0.16); k.go(V, P.x - D * 62, 0.16, k.eIn); yield 0.16; V.rate = 0; k.play(P, 'parry', 0.16); k.sfx('whoosh_s', 1.1, 0.7); yield 0.18;      // you have swept at a point that is not there
        k.cut(V, 'slash2', 0.12); k.go(V, P.x - D * 45, 0.12, k.eIn); tread(V); yield 0.12; k.arc(V, 0, 46, c.big); land(c, 18); yield* weight(c, 'wrist');
      }], ['drawnout', function* (c) {
        var D = c.d; yield* still(c, 'tell_F', 'tell_G'); k.cut(V, 'strike', 0.14); k.go(V, P.x - D * 46, 0.14, k.eIn); yield 0.14; k.play(P, 'guard', 0.08, 1, 2); touch(c, 4, 0.2); yield 0.08; k.pair(V, P, 'pushaside', 'pushed', 40); k.sfx('yank', 0.6, 0.4); yield 0.26;      // only a tap, and a hand on your guard
        k.cut(V, 'pommel', 0.12); yield 0.12; land(c, 17); yield* weight(c, 'hand');
      }]]
    };
    // ---------------------------------------------------------------- the same blow twice, and the raised one is the heavier
    var SAME = {
      S: function* (c) {
        var A = c.A, L = c.L, D = c.d, m; yield* still(c, 'tell_S', 'tell_S'); m = cl((A.x + L.x) / 2); k.cut(A, 'strike', 0.17); k.cut(L, 'strike', 0.17); k.go(A, m - D * 20, 0.17, k.eIn); k.go(L, m + D * 20, 0.17, k.eIn); P.trail = 0.2; yield 0.17;
        touch(c, 16, 1.2); near(1.6, m); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.12; k.go(A, A.x + D * 9, 0.34, k.eIO); k.go(L, L.x + D * 9, 0.26, k.eIO); k.spark(m, -30, 6, D > 0 ? 0 : PI, 1, 180); k.sfx('clash_s', 0.5, 0.6); yield 0.26;      // his blade, or yours, goes down under the other
        k.cut(A, 'slash2', 0.1); yield 0.1; k.arc(A, 0, by(A, 30, 46), 1); land(c, 16); yield* weight(c, 'laid');
      },
      G: function* (c) {
        var A = c.A, L = c.L, D = c.d, m; yield* still(c, 'tell_G', 'tell_G'); m = cl((A.x + L.x) / 2); k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - D * 21, 0.3, k.eIO); k.go(L, m + D * 21, 0.3, k.eIO); yield 0.3; k.play(A, 'guard', 0.1, 1, 2); k.play(L, 'guard', 0.1, 1, 2); touch(c, 6, 0.5, -30); yield 0.22;      // two walls. One of them walks
        k.pair(A, L, 'pushaside', 'pushed', by(A, 42, 40)); k.sfx('clash_g', 0.6, 0.7); yield 0.26; k.cut(A, 'thrust', 0.12); k.go(A, L.x - D * by(A, 34, 44), 0.12, k.eIn); yield 0.12; land(c, 18); yield* weight(c, 'lock');
      },
      F: function* (c) {
        var A = c.A, L = c.L, D = c.d; yield* still(c, 'tell_F', 'tell_F'); k.play(A, 'feint', 0.24, 0, 2); k.play(L, 'feint', 0.24, 0, 4); k.go(L, A.x + D * 56, 0.22, k.eIO); k.sfx('whoosh_f', 1, 0.6); yield 0.24; k.play(A, 'tell_F', 0.1, 2, 3); yield 0.2;      // two lies. One comes a moment later
        k.cut(A, 'thrust', 0.1); k.go(A, L.x - D * by(A, 34, 46), 0.1, k.eIn); yield 0.1; land(c, 16); yield* weight(c, 'wrist');
      }
    };
    // ---------------------------------------------------------------- nobody wins it
    function* lean(x, z) { near(z || 1.6, x); k.play(P, 'lock'); k.play(V, 'lock'); }
    var TIED = {
      S: [['fourcuts', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2), i, w; k.play(P, 'tell_S', 0.16, 1, 3); k.play(V, 'tell_S', 0.16, 1, 3); yield c.big ? 0.4 : 0.2;
        for (i = 0; i < 3; i++) { w = [0.16, 0.13, 0.2][i]; k.cut(P, i & 1 ? 'slash2' : 'strike', w); k.cut(V, i & 1 ? 'slash2' : 'strike', w); k.go(P, m - D * 20, w, k.eIn); k.go(V, m + D * 20, w, k.eIn); yield w; touch(c, 8 + i * 4, i === 2 ? 1.2 : 0.4, [-32, -18, -34][i]); yield [0.05, 0.12, 0.04][i]; }
        yield* lean(m); k.go(P, P.x + D * 5, 0.2, k.eIO); k.go(V, V.x + D * 5, 0.2, k.eIO); yield 0.22; k.go(P, P.x - D * 7, 0.36, k.eIO); k.go(V, V.x - D * 7, 0.36, k.eIO); k.sfx('clash_s', 0.5, 0.5); yield 0.4;
      }], ['onebell', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); k.play(P, 'low', 0.2); k.play(V, 'tell_S', 0.2, 1, 3); cam.zf = 1; cam.hold = 90; k.sfx('silence', 1, 1, 0.4); yield 0.46; k.cut(P, 'iaidraw', 0.12); k.cut(V, 'strike', 0.12); P.trail = 0.2; k.go(P, m - D * 21, 0.12, k.eIn); k.go(V, m + D * 21, 0.12, k.eIn); yield 0.12;
        shut(1.75, m); touch(c, 20, 1.5); k.ring(m, -28, 60, 1, 0.4, 23, 3); k.sfx('bell', 0.8, 0.6); yield 0.05; yield* lean(m, 1.7); yield 0.6;
      }]],
      G: [['blades', function* (c) {                    // the points touch, and neither will be the first
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); k.play(P, 'stalk'); k.play(V, 'stalk'); k.go(P, m - D * 24, 0.36, k.eIO); k.go(V, m + D * 24, 0.36, k.eIO); tread(P); yield 0.36; k.play(P, 'guard', 0.12, 1, 2); k.play(V, 'guard', 0.12, 1, 2); touch(c, 3, 0.2, -30); near(1.6, m); yield 0.5;
        k.go(P, P.x + D * 4, 0.16, k.eIn); yield 0.1; touch(c, 8, 0.7, -32); yield* lean(m); k.go(V, V.x - D * 4, 0.3, k.eIO); yield 0.45;
      }], ['shoulders', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); k.play(P, 'guard', 0.16, 0, 1); k.play(V, 'guard', 0.16, 0, 1); yield 0.3; k.play(P, 'dash'); k.play(V, 'stalk'); k.go(P, m - D * 17, 0.18, k.eIn); k.go(V, m + D * 17, 0.18, k.eIn); yield 0.18; k.play(P, 'lock'); k.play(V, 'lock'); k.sfx('clash_g', 0.5, 0.9); k.sfx('land', 0.6, 0.6); k.shake(3); k.hold(0.08); dust(P, -D * 50); dust(V, D * 50); near(1.7, m);
        yield 0.3; k.go(P, P.x - D * 6, 0.4, k.eIO); k.go(V, V.x - D * 6, 0.4, k.eIO); k.sfx('step', 0.6); yield 0.5;
      }]],
      F: [['handshort', function* (c) {                 // both stop a hand short of the other. Both know it
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2); k.play(P, 'tell_F', 0.16, 1, 3); k.play(V, 'tell_F', 0.16, 1, 3); yield 0.26; k.cut(P, 'thrust', 0.12); k.cut(V, 'strike', 0.12); P.trail = 0.2; k.go(P, m - D * 27, 0.12, k.eIn); k.go(V, m + D * 27, 0.12, k.eIn); k.sfx('whoosh_f', 0.8, 0.9); yield 0.12; P.rate = V.rate = 0; near(1.7, m); k.sfx('silence', 1, 1, 0.5); yield 0.75;
        k.play(P, 'guard', 0.14, 0, 1); k.play(V, 'guard', 0.14, 0, 1); touch(c, 3, 0.1, -30); yield 0.24;
      }], ['twopasses', function* (c) {
        var D = sg(V.x - P.x), m = cl((P.x + V.x) / 2), i; k.play(P, 'tell_F', 0.14, 1, 3); k.play(V, 'tell_F', 0.14, 1, 3); yield 0.2;
        k.cut(P, 'slash2', 0.14); k.play(V, 'sway', 0.3, 0, 1); k.go(P, m - D * 24, 0.14, k.eIn); k.sfx('whoosh_s', 1.2, 0.6); yield 0.3; k.cut(V, 'slash2', 0.14); k.play(P, 'sway', 0.3, 2, 3); k.go(V, m + D * 24, 0.14, k.eIn); k.sfx('whoosh_s', 0.7, 0.8); yield 0.3;      // his goes by, yours goes by
        k.cut(P, 'strike', 0.12); k.cut(V, 'strike', 0.12); yield 0.12; touch(c, 12, 0.8); yield* lean(m); yield 0.5;
      }]]
    };

    return {
      // Both lift their swords, each in his own way: he once, straight up, and holds it; you quickly
      raise: function* (order) {
        var i = n++ % 3, D = sg(V.x - P.x); k.reset(); st.top = 'r'; V.airborne = P.airborne = false;
        var sep = Math.abs(V.x - P.x), x = cl(V.x + Math.max(-22, Math.min(22, 90 + D * 34 - V.x))); shift(V, x, 0.36); shift(P, cl(x - D * 68), 0.3); yield 0.36; k.face(P); k.face(V);
        if (i === 1) { cam.zf = 1; cam.hold = 90; } else near(1.5);
        k.play(V, ['sheathe', 'victory', 'bow'][i], 0.24, 0, i === 1 ? 1 : 0); k.sfx('draw', 0.7, 0.4); yield i === 2 ? 0.02 : 0.12; k.play(P, ['sheathe', 'tell_S', 'bow'][i], 0.12, 0, i === 1 ? 3 : 0); k.sfx('draw', 1.1, 0.4); yield 0.34;
        k.sfx('bell', i === 1 ? 0.7 : 0.9, 0.3); yield 0.2; cam.hold = null; cam.zf = 0;
      },
      // Each stands in the guard of the blow he has raised. The way there is yours: he moves as little as he can
      tell: function* (mine, his) {
        var D = sg(V.x - P.x), x; k.reset(); P.airborne = V.airborne = false; P.y = V.y = 0; P.rate = V.rate = 1; st.top = 'r'; k.face(P); k.face(V);
        x = cl(V.x + Math.max(-14, Math.min(14, 90 + D * 34 - V.x))); shift(V, x, 0.24); x = cl(x - D * 68); shift(P, x, 0.24); if (Math.abs(P.x - x) > 6) tread(P); yield 0.24; k.halt(P); P.y = 0; P.airborne = false; k.face(P); k.face(V);
        k.play(P, 'tell_' + mine, 0.16, 0, 3); k.play(V, 'tell_' + his, 0.16, 0, 3); P.stance = mine; V.stance = his; k.sfx('guard_up', 0.9, 0.35); yield 0.16;
      },
      blow: function* (r, hit) {
        var w = r.winner, A = w === 'r' ? V : P, L = w === 'r' ? P : V, c, m = w === 'r' ? r.rm : r.pm, f;
        if (R.Duel7Blows.log) R.Duel7Blows.log(r);
        k.reset(); P.stance = V.stance = null; k.face(P); k.face(V); k.halt(P); k.halt(V); P.y = V.y = 0;
        c = { r: r, big: !!r.raised, clash: !w, d: sg(L.x - A.x), dmg: r.dmg, pow: 0.7, o: { pm: r.pm, rm: r.rm, hit: hit }, cp: 21, cr: 19 };
        if (w) { c.A = c.W = A; c.L = L; f = r.pm === r.rm ? SAME[m] : one(w + m, WON[w + m]); } else f = one('t', TIED[m]);
        yield* f(c);
        // everybody on the ground, on his own side, and awake
        P.y = V.y = 0; P.airborne = V.airborne = false; P.hidden = V.hidden = false; P.rate = V.rate = 1; k.halt(P); k.halt(V); k.face(P); k.face(V); P.x = P.px = Math.max(20, Math.min(160, P.x)); V.x = V.px = Math.max(20, Math.min(160, V.x)); cam.hold = null;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
