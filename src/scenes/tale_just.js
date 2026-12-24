// SHOW ME MY RIVAL - tale: THE JUST, a Rival for whoever killed some and let others live. An idea, not in the game (src/scenes/_tale.js).
// Your blow is your verdict. A won Strike or Feint cuts him, and that same blow of his takes 5 more from you. A won Guard lets him up: all cuts are wiped, and he gets 3 back.
// With nothing owed there is nothing to forgive, so a won Guard turns his own blade on him: 5, and nothing is written. He wins: 1, and 5 for every cut on that blow; then it is paid. The same blow: both lose 1.
// At half his health the cuts of his deaths are on him again, he stands up to his full height for good, and the same blow makes both pay all that is owed on it.
// At the end the ground goes, and nobody is let up any more. He plays the exact mix for these rules. The whole fight as designed has 40 against 46 blood; this taste is shorter.
// He stands sunk in the ground, so that his eyes are level with yours: J.deep is how far, J.level(true) follows you by itself.
(function (R) {
  'use strict';
  var M = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, COL = { S: 19, G: 28, F: 30 };
  var SIX = [1, 0, 1, 1, 0, 0];                       // the six times you beat him: 1 killed (lying), 0 let live (standing)
  var J = { deep: 20, to: 20, auto: true, owe: [2, 0, 1], show: 0, near: 0, rise: 0, pit: 0, six: SIX, drop: 0, tilt: 0, night: 0, extra: null, front: null };
  function hex(i) { return R.Pal.hex[i]; }

  // ---------------------------------------------------------------- the plain
  // J.sky, J.ground: palette indices. J.drop: the horizon goes down by so much. J.tilt: the right half of the line lies so much lower. J.extra(g, cam, fy) is painted behind the two, J.front before them.
  J.sky = 25; J.ground = 11;
  function back(g, t, cam, o) {
    var fy = o.floorY, hy = fy - 27 + Math.round(J.drop), i, x, ink = hex(J.sky === 1 || J.sky === 2 ? 5 : 15);
    if (J.now) J.now();
    g.fillStyle = hex(J.sky); g.fillRect(0, 0, 180, fy + 80);
    g.fillStyle = hex(J.ground); g.fillRect(0, hy, 90, 240); g.fillRect(90, hy + Math.round(J.tilt), 90, 240);
    if (J.pit) { g.fillStyle = hex(1); g.fillRect(0, hy + 27 - Math.round(27 * J.pit), 180, 300); }
    if (J.near) posts(g, cam, fy, ink);
    else for (i = 0; i < 6; i++) {                     // six posts on the line
      x = Math.round(18 + i * 29 - cam.x * 0.25); g.fillStyle = ink;
      if (J.six[i]) g.fillRect(x - 9, hy - 2 + (x > 90 ? Math.round(J.tilt) : 0), 18, 3); else g.fillRect(x - 1, hy - 19 + (x > 90 ? Math.round(J.tilt) : 0), 3, 20);
    }
    if (J.extra) J.extra(g, cam, fy);
    if (J.V && !J.V.hidden) { J.V.y += J.deep; J.V.sink = true; J.moved = J.deep; }
  }
  // the same six, come near: J.near from 0 (on the line) to 1, J.rise the posts of his deaths stand up again, J.pit the ground is gone and those posts are the floor
  function posts(g, cam, fy, ink) {
    var n = J.near, i, x, y = Math.round(fy - 27 + 15 * n), h = Math.round(19 + 33 * n), w = Math.round(3 + 2 * n), up, k;
    for (i = 0; i < 6; i++) {
      x = Math.round(18 + i * 29 - cam.x * (0.25 + 0.3 * n)); up = J.six[i] ? J.rise * (1 - J.pit) : 1; g.fillStyle = J.six[i] && J.rise ? hex(19) : ink;
      if (up > 0.05) { if (J.pit && !J.six[i]) g.fillRect(x, y - 6, w, 240); for (k = 0; k < h; k++) g.fillRect(Math.round(x + (1 - up) * k * 0.6), y - Math.round(k * up), w, 1); } else if (!J.pit) g.fillRect(x - 13, y - 2, 26, w);
    }
    if (J.pit) for (i = 0; i < 4; i++) { x = Math.round(-28 + i * 62 - cam.x); g.fillStyle = hex(15); g.fillRect(x, fy - 1, 60, 6); g.fillStyle = hex(19); g.fillRect(x + 12, fy - 1, 2, 6); g.fillRect(x + 44, fy - 1, 2, 6); }
  }
  function front(g, t, cam, o) {
    if (J.V && J.moved) { J.V.y -= J.moved; J.moved = 0; J.V.sink = false; }
    if (J.front) J.front(g, cam, o.floorY);
  }
  J.place = function (D) {
    D.st.setArena({ id: 9, back: back, front: front, style: 9, bounds: [-60, 240], light: function (q) { q.flat = 1; q.grain = 0; }, opts: { who: 'k1', pwho: 'ash7', souls: 0, k: 0 } });
    D.st.setWheel(null); J.V = D.V; J.P = D.P; J.moved = 0;
  };
  var DOWN = /^(slam|sink|tumble|dead|fall|kneel|undone)/;
  J.now = function () {                                // his eyes stay level with yours
    var want = J.to; if (J.auto && J.P) want = 20 + (DOWN.test(J.P.clip) ? 22 : 0) + (J.P.y < -4 ? Math.max(-46, J.P.y) : 0);
    J.deep += Math.max(-1.6, Math.min(1.6, want - J.deep));
  };
  J.level = function (on, deep) { J.auto = !!on; if (deep !== undefined) J.to = deep; };

  // ---------------------------------------------------------------- the rule, solved
  var K = 5, N = 4, P0 = 26, R0 = 24, HALF = 12, END = 5, BACK = 3, OWED = [2, 0, 1], V = null, row = 0, A = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  function win(a, b) { return (a - b + 3) % 3 === 1; }
  function dg(d, m) { return Math.floor(d / (m === 0 ? 1 : m === 1 ? N : N * N)) % N; }
  function put(d, m, n) { return d + (Math.min(N - 1, n) - dg(d, m)) * (m === 0 ? 1 : m === 1 ? N : N * N); }
  // what one exchange does: O.p, O.r, O.d afterwards, O.k what kind it was
  var O = { p: 0, r: 0, d: 0, k: '' };
  function turn(p, r, d, a, b) {
    var low = r <= HALF, m, c;
    if (a === b) { c = 1 + (low ? K * dg(d, a) : 0); O.p = p - c; O.r = r - c; O.d = low ? put(d, a, 0) : d; O.k = 'same'; }
    else if (win(b, a)) { O.p = p - 1 - K * dg(d, b); O.r = r; O.d = put(d, b, 0); O.k = 'hit'; }
    else if (a !== 1) { O.p = p; O.r = r - K; O.d = put(d, a, dg(d, a) + 1); O.k = 'cut'; }
    else if (d && r > END) { O.p = p; O.r = Math.min(low ? HALF : R0, r + BACK); O.d = 0; O.k = 'up'; }
    else { O.p = p; O.r = r - K; O.d = d; O.k = 'own'; }
    if (!low && O.r <= HALF) for (m = 0; m < 3; m++) O.d = put(O.d, m, Math.max(dg(O.d, m), OWED[m]));
    return O;
  }
  function val(p, r, d) { return p <= 0 ? 0 : r <= 0 ? 1 : V[(p * (R0 + 1) + r) * 64 + d]; }
  // the worth of every state with p blood left, from the states with less; letting him up goes round in a circle, so it is gone over until nothing moves
  function learn(p) {
    var i, r, d, v, k, ch; for (i = 0; i < 40; i++) { ch = 0; for (r = 1; r <= R0; r++) for (d = 0; d < 64; d++) { v = solve(p, r, d).v; k = (p * (R0 + 1) + r) * 64 + d; ch = Math.max(ch, Math.abs(V[k] - v)); V[k] = v; } if (ch < 1e-3) break; }
  }
  function study(all) { if (!V) V = new Float32Array((P0 + 1) * (R0 + 1) * 64); while (row < P0) { learn(++row); if (!all) break; } }      // a row a frame while he comes, the rest when the fight begins
  function solve(p, r, d) {
    var a = A, i, j, k, l, best = null, x, y, z, u, w;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { turn(p, r, d, i, j); a[i * 3 + j] = val(O.p, O.r, O.d); }
    function ok(x, y) { var lo = 9, hi = -9, q; for (q = 0; q < 3; q++) { lo = Math.min(lo, x[0] * a[q] + x[1] * a[3 + q] + x[2] * a[6 + q]); hi = Math.max(hi, y[0] * a[q * 3] + y[1] * a[q * 3 + 1] + y[2] * a[q * 3 + 2]); } if (!best || hi - lo < best.g) best = { g: hi - lo, v: (hi + lo) / 2, y: y }; }
    var C = [a[4] * a[8] - a[5] * a[7], a[5] * a[6] - a[3] * a[8], a[3] * a[7] - a[4] * a[6], a[2] * a[7] - a[1] * a[8], a[0] * a[8] - a[2] * a[6], a[1] * a[6] - a[0] * a[7], a[1] * a[5] - a[2] * a[4], a[2] * a[3] - a[0] * a[5], a[0] * a[4] - a[1] * a[3]];
    z = C.reduce(function (m, n) { return m + n; }, 0);
    if (Math.abs(z) > 1e-12) { x = [0, 1, 2].map(function (n) { return (C[n * 3] + C[n * 3 + 1] + C[n * 3 + 2]) / z; }); y = [0, 1, 2].map(function (n) { return (C[n] + C[n + 3] + C[n + 6]) / z; }); if (Math.min.apply(null, x.concat(y)) >= -1e-9) ok(x, y); }
    if (!best || best.g > 1e-6) {
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { x = [0, 0, 0]; y = [0, 0, 0]; x[i] = 1; y[j] = 1; ok(x, y); }
      for (i = 0; i < 2; i++) for (k = i + 1; k < 3; k++) for (j = 0; j < 2; j++) for (l = j + 1; l < 3; l++) { z = a[i * 3 + j] - a[i * 3 + l] - a[k * 3 + j] + a[k * 3 + l]; if (Math.abs(z) < 1e-12) continue; u = (a[k * 3 + l] - a[k * 3 + j]) / z; w = (a[k * 3 + l] - a[i * 3 + l]) / z; if (u < 0 || u > 1 || w < 0 || w > 1) continue; x = [0, 0, 0]; y = [0, 0, 0]; x[i] = u; x[k] = 1 - u; y[j] = w; y[l] = 1 - w; ok(x, y); }
    }
    return best;
  }
  function his(p, r) { var y = solve(p, r, J.owe[0] + J.owe[1] * N + J.owe[2] * N * N).y, u = Math.random(), i; for (i = 0; i < 2; i++) if ((u -= y[i]) < 0) return i; return 2; }

  // ---------------------------------------------------------------- what the screen says of it: what each of his blows would take from you now
  function tally(g) {
    study(); var i, n, x, y = R.Engine.lay.arenaY + 17, m; if (J.show < 0.5) return;
    g.fillStyle = hex(1); g.fillRect(0, y - 17, 180, 38);
    R.Font.draw(g, 'HIS BLOWS COST YOU', 90, y - 13, 9, { align: 'center' });
    if (J.word && (J.wordT -= 1) > 0) R.Font.draw(g, J.word[0], 90, y + 27, J.word[1], { align: 'center', shadow: 1 });      // what beat what, clear of the tallies
    for (i = 0; i < 3; i++) {
      m = M[i]; x = 32 + i * 58; R.Font.draw(g, WORD[m] + ' ' + (1 + K * J.owe[i]), x, y - 1, J.owe[i] ? 10 : 7, { align: 'center' });
      for (n = 0; n < J.owe[i]; n++) { g.fillStyle = hex(19); g.fillRect(x - J.owe[i] * 3 + n * 6 + 1, y + 10, 2, 7); }
    }
  }

  function said(a, b) { J.word = a === b ? ['THE SAME BLOW', 10] : win(a, b) ? [WORD[M[a]] + ' BEATS ' + WORD[M[b]], 10] : [WORD[M[b]] + ' BEATS ' + WORD[M[a]], 23]; J.wordT = 80; }

  function code() { return J.owe[0] + J.owe[1] * N + J.owe[2] * N * N; }
  function slide(D, key, to, t) { var from = J[key], n = Math.max(1, Math.round(t / 0.03)), i; return (function* () { for (i = 1; i <= n; i++) { J[key] = from + (to - from) * i / n; yield 0.03; } })(); }

  function* fight(D) {
    var k = D.k, m, a, b, v, n, big, low, last = 'S', told = {}, count = 0; J.marks = 3;
    function* tell(id, s, c) { if (!told[id]) { told[id] = 1; yield* D.say(s, c || 10); } }
    study(true);
    while (D.hp.p > 0 && D.hp.r > 0) {
      count++; big = Math.max(J.owe[0], J.owe[1], J.owe[2]); low = D.hp.r <= HALF;
      m = yield* D.ask({ line: count === 1 ? 'STRIKE BEATS FEINT, GUARD BEATS STRIKE, FEINT BEATS GUARD.' : null, near: D.hp.p <= 1 + K * big, tag: { S: 'CUT', G: big && D.hp.r > END ? 'LET UP' : 'CUT', F: 'CUT' } }); D.line(null);
      a = M.indexOf(m); b = his(D.hp.p, D.hp.r); said(a, b); turn(D.hp.p, D.hp.r, code(), a, b); v = { p: O.p, r: O.r, d: O.d, k: O.k }; n = J.owe[b]; last = v.k === 'hit' || v.k === 'same' ? M[b] : last;
      yield* D.blow(m, M[b], { p: D.hp.p - v.p, r: Math.max(0, D.hp.r - v.r), quiet: true }); D.hp.p = Math.max(0, v.p);
      if (v.k === 'up') { k.halt(D.V); k.play(D.V, 'kneel'); k.play(D.P, 'stand'); D.sfx('tick'); D.pop('LET UP +' + (v.r - D.hp.r), D.V, 28); D.hp.r = v.r; J.owe = [0, 0, 0]; yield 0.7; k.play(D.V, 'idle'); k.play(D.P, 'idle'); yield* tell('up', 'YOU LET HIM UP. ALL HIS CUTS ARE WIPED, AND HE GETS 3 BACK.'); }
      D.hp.r = Math.max(0, v.r); J.owe = [dg(v.d, 0), dg(v.d, 1), dg(v.d, 2)]; if (D.hp.p <= 0 || D.hp.r <= 0) break;
      if (v.k === 'cut') J.marks++;
      if (v.k === 'cut') yield* tell('cut', 'CUT HIM WITH ' + WORD[m] + ', AND HIS ' + WORD[m] + ' TAKES 5 MORE.');
      else if (v.k === 'own') yield* tell('own', J.pit ? 'NOBODY IS LET UP ANY MORE.' : 'NOTHING TO FORGIVE. HIS OWN BLADE CUTS HIM.');
      else if (v.k === 'hit' && n) yield* tell('hit', 'THAT WAS WHAT YOU OWED. HIS ' + WORD[M[b]] + ' IS PAID.');
      else if (v.k === 'same' && low && n) yield* tell('both', 'THE SAME BLOW. YOU BOTH PAID FOR IT.');
      else if (v.k === 'same') yield* tell('same', 'THE SAME BLOW. IT COSTS YOU BOTH ONE.', 9);
      if (!low && D.hp.r <= HALF) yield* stands(D);
      if (!J.pit && D.hp.r <= END) yield* falls(D);
    }
    J.show = 0; J.word = null; return D.hp.p > 0 ? 'win' : D.hp.r > 0 ? last : 'both';
  }
  // half his blood: the posts of his deaths stand up again, their cuts are back, and he stops making himself small
  function* stands(D) {
    var k = D.k; k.play(D.P, 'stand'); k.play(D.V, 'stand'); D.sfx('silence'); yield 0.5;
    J.rise = 0.06; D.sfx('stone', { pitch: 0.5 }); yield* slide(D, 'rise', 1, 0.8); D.sfx('toll', { pitch: 0.5 }); k.shake(3); yield* D.say('WHAT KILLED HIM CANNOT BE WIPED. THOSE CUTS ARE BACK.', 19);
    J.level(false, 0); D.sfx('stone', { pitch: 0.35 }); k.puff(D.V.x - 10, 0, true); k.puff(D.V.x + 10, 0, true); k.shake(5); yield 1.0; D.sfx('bell', { pitch: 0.4 });
    yield* D.say('NOW THE SAME BLOW MAKES YOU BOTH PAY ALL IT OWES.', 21); k.play(D.V, 'idle'); k.play(D.P, 'idle');
  }
  // his last blood: the plain falls away, and the only floor is his deaths, laid across the times you let him live
  function* falls(D) {
    var k = D.k; D.sfx('silence'); yield 0.4; k.shake(8); D.sfx('curtain_fall', { pitch: 0.5 }); yield* slide(D, 'pit', 1, 0.9); J.sky = 17; D.sfx('land', { pitch: 0.4 }); k.shake(6); yield 0.4;
    yield* D.say('NO GROUND LEFT BUT HIS OWN DEATHS. NOBODY IS LET UP HERE.', 19);
  }

  function reset(D) { J.owe = OWED.slice(); J.near = J.rise = J.pit = 0; J.deep = J.to = 20; J.auto = true; J.show = 0; J.six = SIX.slice(); J.drop = J.tilt = 0; J.sky = 25; J.ground = 11; J.extra = J.front = null; D.under = tally; J.place(D); }

  J.reset = reset;
  // scenes: J.enter(D), J.lose.S/G/F(D): his finishing blow, by the move that felled you. J.won.S/G/F(D): your last blow.
  J.enter = function* (D) { yield 0.5; }; J.lose = {}; J.won = {};
  function clear() { J.near = J.rise = J.pit = 0; J.sky = 25; J.ground = 11; }
  // his mask comes off, near enough to fill the picture: under it is no face, only the chalk of the plain, a line at the height of your eyes, and a scratch for every cut you gave him
  function* unmask(D) {
    var k = D.k, crack = 0, fall = 0, n = Math.min(20, J.marks || 7), more = 0;
    function b(g, c, x, y, w, h) { if (w > 0 && h > 0) { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
    function half(g, side, y) {                        // one half of the mask, with its eye
      var x = 90 + side * fall * 0.35, i; for (i = 0; i < 92; i++) { var w = i < 6 ? 26 + i * 2 : i < 58 ? 38 : 38 - (i - 58) * 0.7; b(g, 10, side < 0 ? x - w : x, y + i, w, 1); b(g, 12, side < 0 ? x - w : x + w - 3, y + i, 3, 1); }
      b(g, 1, side < 0 ? x - 30 : x + 10, y + 38, 20, 5); b(g, 19, side < 0 ? x - 22 : x + 18, y + 43, 3, 22); if (side > 0) b(g, 19, x, y + 74, 5, 4); else b(g, 19, x - 5, y + 74, 5, 4);
    }
    k.halt(D.P); k.halt(D.V); D.P.hidden = D.V.hidden = true; k.cam.hold = 90; k.cam.zf = 1; k.cam.look = 0; J.near = 0; D.wide(true);
    J.front = function (g, cam, fy) {
      var y = fy - 112, i, x; b(g, J.sky, 0, 0, 180, fy + 240);
      b(g, 17, 22, y + 104, 136, 240); b(g, 19, 34, y + 98, 112, 240); b(g, 1, 84, y + 104, 12, 240); b(g, 1, 60, y + 82, 60, 24);          // the robe
      b(g, 1, 40, y - 14, 100, 96); b(g, 1, 76, y - 30, 28, 18);                                                                              // the hair
      b(g, 11, 50, y - 2, 80, 92); b(g, 12, 122, y - 2, 8, 92); b(g, 12, 50, y + 84, 80, 6);                                                 // a block of chalk
      b(g, 15, 50, y + 39, 80, 2);
      for (i = 0; i < n; i++) { x = 57 + (i % 10) * 6.6; b(g, 15, x, y + 48 + (i >= 10 ? 17 : 0), 2, 12); }
      if (more) { x = 57 + (n % 10) * 6.6; b(g, 19, x, y + 48 + (n >= 20 ? 34 : n >= 10 ? 17 : 0), 2, 12 * more); }
      if (fall < 200) { half(g, -1, y - 2 + fall); half(g, 1, y - 2 + fall * 1.2); if (crack) for (i = 0; i < 92 * crack; i++) b(g, 1, 89 + [0, 1, 2, 1, 0, -1, -2, -1][(i >> 2) % 8], y - 2 + i + fall, 2 + fall * 0.1, 1); }
    };
    D.sfx('silence'); yield 0.6; D.sfx('stone', { pitch: 1.2 }); for (crack = 0.2; crack < 1; crack += 0.2) yield 0.07; crack = 1; k.shake(2); yield 0.4;
    D.sfx('clash_g', { pitch: 0.5 }); for (fall = 2; fall < 200; fall *= 1.22) yield 0.03; fall = 200; D.sfx('land', { pitch: 0.7, vol: 0.6 }); yield 0.5;
    D.line('NO FACE. ONLY THE COUNT.', 10); yield 0.9; D.sfx('draw', { pitch: 0.5 }); for (more = 0.1; more < 1; more += 0.1) yield 0.05; more = 1; D.sfx('tick_low'); yield 1.1; D.line(null);
  }
  function* last(D) {
    var m = yield* D.ask({ line: 'HE IS BEATEN, AND NOBODY IS LEFT TO COLLECT. YOUR LAST BLOW.', tag: { S: 'KILL', G: 'TURN AWAY', F: 'REACH OUT' }, near: true }); D.line(null);
    yield* D.quick(unmask(D)); D.line(null); D.wide(false); J.front = null; D.P.hidden = D.V.hidden = false; D.k.cam.hold = null; D.k.cam.zf = 0; clear();
    if (J.won[m]) yield* J.won[m](D);
  }
  R.TaleJust = J;
  var T = { enter: function* (D) { reset(D); yield* J.enter(D); }, last: function* (D) { reset(D); D.hp = null; yield* last(D); } };
  M.forEach(function (m) { T['lose_' + m] = function* (D) { reset(D); D.hp = null; if (J.lose[m]) yield* J.lose[m](D); }; T['win_' + m] = function* (D) { reset(D); D.hp = null; if (J.won[m]) yield* J.won[m](D); }; });
  T.fight = function* (D) { reset(D); yield* play(D); };
  function* play(D) {
    var e; D.hp = { p: P0, r: R0, maxP: P0, maxR: R0 }; J.show = 1;
    J.near = 0.02; yield* slide(D, 'near', 1, 0.7); D.sfx('land', { pitch: 0.6 }); D.k.shake(2);
    yield* D.say('SIX TIMES YOU BEAT HIM. THREE TIMES YOU KILLED HIM. HE COUNTED.', 10); yield* D.say('CUT HIM WITH A BLOW, AND HE CUTS YOU DEEPER WITH THAT SAME BLOW.', 21); yield* D.say('ONLY A WON GUARD LETS HIM UP AND WIPES THEM ALL.', 28);
    e = yield* fight(D); D.hp = null; if (e !== 'win') clear();
    if (e === 'win') yield* last(D); else if (e === 'both') yield* D.end('BOTH FALL', 'NOTHING IS OWED ANY MORE.', 10); else if (J.lose[e]) yield* J.lose[e](D);
  }
  R.Tale.add('just', { act: 1, name: 'THE RIVAL', what: 'IDEA', music: null, opts: {}, parts: T, script: function* (D) { reset(D); yield* J.enter(D); yield* play(D); } });
})(globalThis.RIVAL = globalThis.RIVAL || {});

// SHOW ME MY RIVAL - tale: THE JUST, his finishing blow on you, by the move that felled you (J.lose.S, .G, .F; the rules and the plain are in tale_just.js).
// Strike: every blow you give drives you both deeper; his feet find the bottom, yours do not.
// Guard: he will not hit a kneeling man, so he waits, for years, until you stand up.
// Feint: he scratches the outline of your fall into the chalk, then feints you back into it.
(function (R) {
  'use strict';
  var J = R.TaleJust, M = Math; if (!J) return;
  function hex(i) { return R.Pal.hex[i]; }
  function box(g, c, x, y, w, h) { g.fillStyle = hex(c); g.fillRect(M.round(x), M.round(y), M.round(w), M.round(h)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function start(D, px, vx) {
    var k = D.k; D.wide(true); D.line(null); k.halt(D.P); k.halt(D.V); D.P.hidden = D.V.hidden = false; D.P.sink = false; D.P.y = D.V.y = 0;
    D.P.x = D.P.px = px; D.V.x = D.V.px = vx; D.P.flip = false; D.V.flip = true; k.play(D.P, 'idle'); k.play(D.V, 'idle'); J.level(false, 20); J.deep = 20; J.extra = J.front = null; k.cam.hold = (px + vx) / 2; k.cam.zf = 1.5;
  }
  // calls f(0..1) on every frame for so long
  function* over(D, sec, f) { var t0 = D.clock, u = 0; while (u < 1) { u = clamp((D.clock - t0) / sec, 0, 1); f(u); yield 0.001; } }
  function* cam(D, z, sec) { var a = D.k.cam.zf; yield* over(D, sec, function (u) { D.k.cam.zf = a + (z - a) * u; }); }
  // a body drawn by hand, whole, over everything: no floor cuts it
  function whole(D, g, a, fy) { var h = a.hidden; a.hidden = false; D.k.drawActor(g, a, fy, false); a.hidden = h; }

  // ================================================================ STRIKE: he goes down with you
  var LAY = [[0, 11], [46, 12], [112, 13], [196, 14], [300, 15], [430, 3], [560, 2], [690, 1]], BOTTOM = 800;
  function layer(d) { var i, c = 11; for (i = 0; i < LAY.length; i++) if (d >= LAY[i][0]) c = LAY[i][1]; return c; }
  J.lose.S = function* (D) {
    var k = D.k, P = D.P, V = D.V, s = { d: 0, on: false, crack: 0, shelf: false };
    start(D, 66, 108); D.st.empty = true;                // both go under: the stage must not show two cut shapes for it
    J.extra = function (g, c, fy) {
      var i, y, x, a, b, top;
      if (!s.on) {                                      // the chalk is driven apart round you, further with every blow
        for (i = 0; i < s.crack; i++) { x = P.x - c.x; box(g, 13, x - 16 - i * 9, fy + 3 + i * 3, 10 + i * 3, 1); box(g, 13, x + 7 + i * 7, fy + 4 + i * 3, 9 + i * 3, 1); box(g, 13, x - 20 - i * 9, fy + 4 + i * 3, 5, 1); }
        return;
      }
      top = fy - s.d;                                   // the plain goes up and away; below it the earth, cut open
      for (i = 0; i < LAY.length; i++) { a = M.max(0, top + LAY[i][0]); b = i + 1 < LAY.length ? top + LAY[i + 1][0] : 600; if (b > 0 && a < 500) box(g, LAY[i][1], 0, a, 180, M.min(500, b) - a); }
      for (i = 0; i < 90; i++) {                        // stones, thinner towards the deep
        y = top + 8 + i * i * 0.05 + i * 4.2; if (y < 0 || y > 470) continue;
        x = (i * 67 + (i * i % 13) * 11) % 176; box(g, layer(y - top) === 11 ? 12 : M.max(1, layer(y - top) - 1) === 1 ? 4 : layer(y - top) + (i & 1 ? 1 : -1), x, y, 3 + i % 6, 2 + i % 2);
      }
      for (i = 0; i < 6; i++) {                         // the six again: who was let live stands with his foot in the chalk, who was killed lies deep in it
        x = 14 + i * 30; if (J.six[i]) { y = top + 150 + i * 96; box(g, 1, x - 13, y, 26, 4); box(g, 9, x - 13, y, 26, 1); } else box(g, 15, x, top, 3, 34);
      }
      if (s.shelf) { y = top + BOTTOM; box(g, 12, 92, y, 100, 3); box(g, 14, 92, y + 3, 100, 400); for (i = 0; i < 12; i++) box(g, 15, 92 + (i % 3) * 4, y + 9 + i * 21, 26 + i % 4 * 9, 2); box(g, 13, 92, y + 3, 2, 400); }
    };
    J.front = function (g, c, fy) {
      if (!s.on) return;
      whole(D, g, P, fy); whole(D, g, V, fy);
    };
    function* down(n, y) {                              // you hit him; it is you who goes deeper, and he comes with you
      k.cut(P, 'strike', 0.2); D.sfx('whoosh_s'); yield 0.2; k.pose(V, 'guard', 2); D.sfx('clang', { rate: 1 - n * 0.12 }); k.spark((P.x + V.x) / 2 + 4, y - 36, 12, -1.57, 2, 150); k.shake(3 + n); s.crack++;
      k.lift(P, y, 0.22, k.eOut); J.to = y + 20; D.sfx('stone', { rate: 1 - n * 0.1 }); k.puff(P.x, -30, true); k.puff(V.x, 30, true); yield 0.55;
    }
    yield* D.quick((function* () {
      k.play(V, 'tell_S'); D.sfx('draw'); yield 0.75; k.pose(P, 'deflect', 0);
      k.cut(V, 'strike', 0.14); D.sfx('whoosh_s'); yield 0.14;
      D.sfx('cut_big'); k.slash(P.x + 6, -30, 1.3, 40, 24); k.shake(9); P.white = 90; k.spark(P.x + 8, -30, 16, -1.57, 2.4, 180); yield 0.05;
      P.sink = true; s.crack = 2; k.lift(P, 15, 0.12, k.eIn); J.to = 35; D.sfx('stone'); k.puff(P.x - 10, -50, true); k.puff(P.x + 10, 50, true); yield 0.5;
      k.play(V, 'stand'); k.play(P, 'stand'); yield 0.6; D.line('YOUR TURN.', 10); yield 1; D.line(null);
      yield* down(1, 21); k.play(V, 'stand'); k.play(P, 'stand'); yield 0.45; yield* down(2, 26); k.play(P, 'stand'); yield 0.2; yield* down(3, 31);
      k.play(P, 'stand'); k.play(V, 'stand'); yield 0.5; D.sfx('eye_shut'); J.to = 130; k.lift(P, 74, 1, k.eLin); yield* cam(D, 1, 1);
      // the line closes over both; the eye goes after them
      P.sink = false; P.hidden = V.hidden = true; J.deep = J.to = 0; P.y = 74; V.y = 74; P.yd = V.yd = 0; s.on = true; D.sfx('hunt_silence'); k.play(P, 'float'); k.play(V, 'stand'); k.go(P, 58, 1.2, k.eIO); k.go(V, 118, 1.2, k.eIO);
      yield* over(D, 1.6, function (u) { u = u * u * (3 - 2 * u); s.d = 200 * u; P.y = V.y = 74 - 204 * u; });
      var n = 0, last = 0;
      yield* over(D, 5.4, function (u) { s.d = 200 + (BOTTOM + 130 - 200) * u; s.shelf = u > 0.3; n = M.floor((s.d - 60) / 110); if (n > last && n < 8) { last = n; D.sfx('tick_low', { rate: 1.1 - n * 0.07 }); } });
      // his feet find the bottom
      s.d = BOTTOM + 130; D.sfx('big_bell'); k.shake(6); k.play(V, 'land'); k.puff(V.x, -30, true); k.play(P, 'undone'); k.lift(P, 190, 6.4, function (p) { return 0.25 * p + 0.75 * p * p; }); P.airborne = false;
      yield 0.9; k.play(V, 'stand'); yield 0.8; D.line('HE HAS FOUND THE BOTTOM.', 10); D.sfx('hunt_heart'); yield 0.6; k.play(V, 'bow', 0.7, 0, 1); yield 1.3; D.sfx('hunt_heart', { rate: 0.8 }); yield 1; D.line(null); yield 1; D.sfx('bell_far'); yield 0.8;
    })());
    s.on = s.shelf = true; s.d = BOTTOM + 130; P.sink = false; P.hidden = V.hidden = true; J.deep = J.to = 0; k.halt(P); k.halt(V); P.y = 400; V.y = -130; V.x = 118; k.cam.zf = 1; k.cam.hold = 88; k.play(V, 'stand');
    yield* D.end('LEVEL NO MORE', 'YOU ARE STILL GOING DOWN.', 19);
  };

  // ================================================================ FEINT: he shows you where
  // the outline of a body as it lies there now, one pixel wide: [x, y] from its feet
  function outline(D, a) {
    var c = document.createElement('canvas'), g, d, x, y, l = [], w = 160, h = 90; c.width = w; c.height = h; g = c.getContext('2d');
    R.Art.live7(g, a, 80, 70, D.st.clock, 1, 1); d = g.getImageData(0, 0, w, h).data;
    function on(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) l.push([x - 80, y - 70]);
    return l;
  }
  J.lose.F = function* (D) {
    var k = D.k, P = D.P, V = D.V, s = { l: [], from: 999, wipe: 999, x: 44, seventh: false, slot: null }, FX = 58, i;
    start(D, FX, 98);
    function rut(g, c, fy) { if (s.slot) box(g, 13, s.slot[0] - c.x, fy + 1, s.slot[1] - s.slot[0], 2); }
    J.extra = function (g, c, fy) {
      var n, q, x; rut(g, c, fy); if (s.slot) { s.slot[0] = M.min(s.slot[0], V.x - 9); s.slot[1] = M.max(s.slot[1], V.x + 9); }
      if (s.seventh) { x = 18 + 4.5 * 29 - c.x * 0.25; box(g, 19, x - 9, fy - 29, 18, 3); }
      g.fillStyle = hex(15); for (n = 0; n < s.l.length; n++) { q = s.l[n]; x = s.x + q[0]; if (x >= s.from && x < s.wipe) g.fillRect(M.round(x - c.x), fy + q[1], 1, 1); }
    };
    function* feint(name, back, sound) {              // he comes, stops short, and you give ground. He never touches you
      var to = P.x - back; k.cut(V, name, 0.18); k.go(V, to + 50, 0.24, k.eIO); D.sfx(sound || 'whoosh_f'); yield 0.14; k.play(P, 'sway', 0.3); k.hop(P, to, 4, 0.26); yield 0.4; k.play(P, 'idle'); yield 0.32;
    }
    yield* D.quick((function* () {
      k.play(V, 'tell_F'); D.sfx('draw'); yield 0.7; k.cut(V, 'feint', 0.22); D.sfx('whoosh_f'); k.play(P, 'guard'); yield 0.22;
      k.slash(P.x + 6, -10, 0.2, 34, 30); k.shake(6); D.sfx('hit'); P.white = 80; k.play(P, 'slam'); yield 0.09; D.sfx('land'); k.puff(P.x, -30, true); yield 0.9;
      // he goes round you with his point
      s.l = outline(D, P); s.x = P.x; s.slot = [V.x - 9, V.x + 9]; D.st.top = 'p'; k.play(V, 'bow', 0.4, 0, 1); yield 0.35; D.sfx('string'); k.go(V, FX - 44, 2.6, k.eLin);
      yield* over(D, 2.6, function () { s.from = M.min(s.from, V.x + 2); if (((D.clock * 6) | 0) !== s.k) { s.k = (D.clock * 6) | 0; D.sfx('tick', { rate: 0.7 }); k.puff(V.x - 6, -10, false); } });
      s.from = -999; k.play(V, 'stand'); yield 0.3; k.go(V, 126, 1, k.eIO); D.sfx('stone'); yield 1.05;
      // you get up. There it is
      k.play(P, 'getup7', 1.5); D.sfx('step'); yield 1.5; k.cam.zf = 1.25; k.cam.hold = 88; yield k.walk(P, FX + 34); P.flip = true; k.play(P, 'stand'); D.sfx('hunt_heart'); D.line('IT IS YOUR SIZE.', 10); yield 1.2; P.flip = false;
      k.play(P, 'sprint'); D.sfx('dash'); k.go(P, 112, 0.4, k.eLin); k.go(V, 156, 0.6, k.eIO); yield 0.45; D.line(null); k.cut(P, 'strike', 0.16); D.sfx('whoosh_s'); yield 0.16; k.play(V, 'parry'); D.sfx('clang'); k.spark(134, -34, 12, -1.57, 2, 150); k.shake(4); yield 0.6;
      // and he walks you back to it
      yield* feint('feint', 15); yield* feint('strike', 15, 'whoosh_s'); yield* feint('thrust', 13);  D.line('HE HAS NOT TOUCHED YOU ONCE.', 10); yield* feint('feint', 11);
      k.cam.zf = 1.5; k.cam.hold = 72; k.halt(P); P.x = P.px = FX; P.y = 0; k.play(P, 'stand'); k.play(V, 'stand'); D.sfx('hunt_heart'); yield 0.8; D.line(null); k.play(P, 'bow', 0.5, 0, 1); D.sfx('hunt_heart', { rate: 0.8 }); yield 1;
      k.play(V, 'thrust', 0.5, 0, 2); k.go(V, FX + 44, 0.5, k.eIO); yield 0.5; D.sfx('tick'); k.spark(P.x + 4, -28, 3, -1.57, 1, 60); yield 0.35; k.play(P, 'slam', 0.7); yield 0.3; D.sfx('big_bell'); k.shake(7); k.puff(P.x - 8, -40, true); k.puff(P.x + 8, 40, true); yield 1.3;
      // his palm goes over the chalk, and nothing was ever there
      D.st.top = 'r'; k.play(V, 'bow', 0.4, 0, 1); yield 0.3; k.go(V, FX - 44, 1.9, k.eLin); D.sfx('gust'); P.hidden = true; s.body = true;
      J.front = function (g, c, fy) { var x = M.round(s.wipe - c.x); if (!s.body || x < 1) return; g.save(); g.beginPath(); g.rect(0, 0, x, fy + 60); g.clip(); whole(D, g, P, fy); g.restore(); };
      yield* over(D, 1.9, function () { s.wipe = M.min(s.wipe, V.x); if (((D.clock * 5) | 0) !== s.k) { s.k = (D.clock * 5) | 0; k.puff(V.x + 4, 20, true); } });
      s.body = false; s.wipe = -999; s.slot = null; k.play(V, 'stand'); D.sfx('hunt_silence'); k.cam.zf = 1; k.cam.hold = 88; yield 0.7; s.seventh = true; D.sfx('toll'); yield 1.4;
    })());
    s.body = false; J.front = null; s.wipe = -999; s.slot = null; s.seventh = true; k.halt(P); k.halt(V); P.hidden = true; V.x = FX - 44; k.cam.zf = 1; k.cam.hold = 88; V.y = 0; k.play(V, 'stand');
    yield* D.end('IT FITS', 'EVERY STEP INTO IT WAS YOUR OWN.', 30);
  };

  // ================================================================ GUARD: as long as it takes
  J.lose.G = function* (D) {
    var k = D.k, P = D.P, V = D.V, s = { h: 0, sun: null, streak: 0, rot: 0, split: 0, bits: [], slot: null }, i;
    start(D, 64, 104);
    J.extra = function (g, c, fy) {
      var x, y, n, a, hy = fy - 27;
      if (s.sun !== null) { x = -14 + s.sun * 208; y = hy - 24 - M.sin(s.sun * M.PI) * 96; n = J.sky === 2 ? 10 : 23; box(g, n, x - 6, y - 8, 12, 16); box(g, n, x - 8, y - 6, 16, 12); if (y > hy - 10) box(g, 11, x - 8, hy, 16, 8); }
      if (s.streak) for (n = 0; n < 90; n++) { a = n / 89; y = hy - 24 - M.sin(a * M.PI) * 96; if (n % 6 < s.streak) box(g, 23, n * 2, y - 5, 2, 10); }
      if (s.rot > 0) for (n = 0; n < 6; n++) {          // the six on the line wear away
        x = M.round(18 + n * 29 - c.x * 0.25); a = J.six[n] ? 3 : 19; a = M.round(a * M.min(1, s.rot * 1.3 - n * 0.05)); if (a > 0) box(g, J.sky, x - 9, hy - (J.six[n] ? 2 : 19), 18, a);
      }
      if (s.slot) { s.slot[1] = M.max(s.slot[1], V.x + 9); box(g, 13, s.slot[0] - c.x, fy + 1, s.slot[1] - s.slot[0], 2); }
    };
    J.front = function (g, c, fy) {
      var n, x, h, w = 30, q;
      if (s.h > 0) for (n = -w; n <= w; n++) {          // the chalk that the years blow over you
        h = s.h * (1 - n * n / (w * w)) * (n < 0 ? 1 : 0.92) + (n * 7 % 3 === 0 ? 1 : 0); h = M.round(M.max(0, M.min(h, 200))); if (s.split && M.abs(n) < s.split) h = M.round(h * 0.25);
        x = P.x + n - c.x - 1; if (h > 0) { box(g, 10, x, fy + 3 - h, 1, h); q = M.round(h * clamp((n + 4) / 24, 0, 0.9)); if (q > 1) box(g, 9, x, fy + 3 - q, 1, q); box(g, 12, x, fy + 3 - h, 1, 1); }
      }
      if (s.crack) { x = P.x - c.x; for (n = 0; n < s.crack; n++) box(g, 14, x + [0, 2, 1, -1, -3, -2, 0, 3][n % 8], fy + 5 - s.h + n * 4, 2, 4); }
      if (s.h > 4) for (n = -14; n <= 14; n++) { h = M.round(s.h * 0.3 * (1 - n * n / 196)); if (h > 0) { box(g, 10, 100 + n - c.x, fy + 2 - h, 1, h); box(g, 12, 100 + n - c.x, fy + 2 - h, 1, 1); } }
      for (n = 0; n < s.bits.length; n++) { q = s.bits[n]; h = D.clock - s.t0; x = P.x + q[0] + q[2] * h; q[4] = M.min(0, q[1] + q[3] * h + 210 * h * h); box(g, 10, x - c.x, fy + q[4], q[5], q[5] - 1); box(g, 12, x - c.x, fy + q[4] + q[5] - 1, q[5], 1); }
    };
    function* day(sec, h) {                             // one day over both; what falls stays
      var h0 = s.h, last = -1; yield* over(D, sec, function (u) { var n = sec < 2.5 ? (u < 0.62 ? 25 : 2) : u < 0.62 ? (u < 0.45 ? 25 : u < 0.55 ? 20 : 18) : u < 0.94 ? 2 : 27; if (n !== last) { last = J.sky = n; if (n === 2) D.sfx('toll', { rate: 1.2 }); } s.sun = u < 0.62 ? u / 0.62 : (u - 0.62) / 0.38; s.h = h0 + (h - h0) * u; });
    }
    yield* D.quick((function* () {
      k.cut(P, 'strike', 0.42); D.sfx('whoosh_s'); yield 0.3; k.play(V, 'guard'); yield 0.12; D.sfx('clash_g'); k.spark(86, -34, 16, -1.57, 2.4, 170); k.shake(8); P.white = 80; yield 0.12;
      k.play(P, 'stagger'); k.go(P, 58, 0.4); D.sfx('guard_break'); yield 0.45; k.play(P, 'kneel', 0.35); D.sfx('land'); yield 0.5;
      k.play(V, 'tell_S', 0.4); D.sfx('draw'); k.go(V, 100, 0.4); J.to = 34; yield 0.4; D.line('HE DOES NOT HIT A KNEELING MAN.', 10); k.cam.hold = 80; yield 1;
      yield* cam(D, 1.25, 0.3); yield* day(3, 4); D.line(null); yield* day(1.9, 11); yield* day(1.3, 19);
      // too many to tell apart
      J.sky = 24; s.sun = null; D.sfx('wind_turn');
      yield* over(D, 3.6, function (u) { s.streak = 2 + M.min(4, M.floor(u * 8)); s.h = 19 + 21 * u; s.rot = u; var n = M.floor(u * 9); if (n !== s.n) { s.n = n; D.sfx('tick', { rate: 0.8 + n * 0.05 }); } });
      // one noon like the others
      s.streak = 0; s.sun = 0.31; J.sky = 25; D.sfx('hunt_silence'); yield 1.3;
      for (i = 1; i < 8; i++) { s.crack = i; if (i % 2) D.sfx('crack', { rate: 1.2 }); yield 0.13; } yield 0.4;
      s.crack = 0; s.split = 20; s.t0 = D.clock; for (i = 0; i < 26; i++) s.bits.push([i % 13 * 3 - 18, -8 - i % 7 * 5, (i % 13 - 6) * 9, -40 - i * 13 % 70, 0, 3 + i % 4]); D.sfx('stone'); k.shake(5); J.to = 20; k.play(P, 'getup7', 1.1, 1, 5); s.h = 26; yield 1.1;
      k.cut(V, 'strike', 0.1); D.sfx('whoosh_s'); yield 0.1; D.sfx('final_blow'); k.slash(P.x + 6, -26, 1.2, 46, 24); k.shake(12); P.white = 120; yield 0.06; k.play(P, 'slam', 0.5); yield 0.25; D.sfx('land'); yield 1.1;
      // and he goes on to the next
      k.play(V, 'stand'); yield 0.5; V.flip = false; s.slot = [V.x - 9, V.x + 9]; D.sfx('stone'); k.go(V, 210, 2.6, k.eLin); yield 1.2; D.sfx('bell_far'); yield 1.5;
    })());
    s.h = 26; s.split = 20; s.crack = 0; s.streak = 0; s.sun = 0.31; s.rot = 1; s.bits = []; J.sky = 25; s.slot = s.slot || [90, 210]; s.slot[1] = 210; k.halt(P); k.halt(V); P.y = V.y = 0; k.pose(P, 'slam', 4); k.play(V, 'stand'); V.flip = false; J.to = 20; V.x = 210; k.cam.hold = 80; k.cam.zf = 1.25;
    yield* D.end('AS LONG AS IT TAKES', 'YOU HAD TO STAND UP SOME DAY.', 28);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});

// SHOW ME MY RIVAL - tale: THE JUST: how he comes (J.enter) and what your last blow makes of you (J.won.S / G / F). An idea, not in the game (tale_just.js).
(function (R) {
  'use strict';
  var J = R.TaleJust, STONES = [[6, 9, 7], [40, 22, 11], [71, 14, 5], [108, 34, 14], [139, 11, 6], [171, 26, 9], [198, 48, 16], [222, 17, 7]];
  function hex(i) { return R.Pal.hex[i]; }
  function box(g, c, x, y, w, h) { if (w > 0 && h > 0) { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
  function mod(a, n) { return ((a % n) + n) % n; }
  // the plain runs by under somebody who walks on the spot: way.at is how far (to the right), way.v how fast
  function road(D) { var w = { at: 0, v: 0, t: D.st.clock }; w.now = function () { w.at += w.v * Math.min(0.1, Math.max(0, D.st.clock - w.t)); w.t = D.st.clock; return w.at; }; return w; }
  function stones(g, fy, at, c) { STONES.forEach(function (s) { box(g, c, mod(s[0] - at * (1 + s[1] * 0.008), 240) - 24, fy + s[1], s[2], 2); }); }
  function* walk(D, n, f) { for (var i = 0; i < n; i++) { yield 0.35; D.sfx('step', { pitch: i & 1 ? 0.62 : 0.7, vol: 0.7 }); if (f) f(i); } }
  function stage(D, wide) { J.place(D); D.k.halt(D.P); D.k.halt(D.V); D.P.hidden = D.V.hidden = false; D.P.tint = D.V.tint = 0; D.P.sink = false; D.P.y = 0; D.P.flip = false; D.V.flip = true; D.k.cam.hold = 90; D.k.cam.zf = 1; D.k.cam.look = 0; D.st.top = 'p'; D.wide(wide !== false); }
  function put(D, a, x) { D.k.halt(a); a.x = a.px = x; }
  // a man so tall that he is a tower: h is what still stands out of the ground, w how broad he is
  function tower(g, x, base, h, w) {
    var hd = Math.round(w * 0.46), y = Math.round(base - h), sh = y + hd + 2, i;
    box(g, 1, x - hd / 2, y, hd, hd + 3); box(g, 21, x - hd / 2 + 1, y + Math.round(hd * 0.45), hd - 2, Math.max(1, Math.round(w / 16)));
    for (i = 0; i < 3; i++) box(g, 1, x - w / 2 + (2 - i) * 2, sh + i * 2, w - (2 - i) * 4, 2);
    box(g, 1, x - w / 2, sh + 6, w, base - sh - 6);
    if (h > w * 1.6) box(g, 1, x + w / 2 + 2, sh + Math.round(w * 0.7), Math.max(1, w / 12), base - sh - w * 0.7);
  }
  // seven steps: what still stands of him, how broad he is, how far before the horizon he stands
  var DOWN = [[236, 14, 0], [226, 16, 1], [208, 18, 3], [184, 21, 6], [156, 24, 10], [124, 27, 15], [92, 30, 21]];

  J.enter = function* (D) { yield* D.quick(enter(D)); home(D); yield 0.3; };
  function home(D) {
    var k = D.k; J.extra = J.front = null; k.halt(D.P); k.halt(D.V); D.P.hidden = D.V.hidden = false; D.V.tint = D.P.tint = 0; put(D, D.P, 58); put(D, D.V, 122); D.P.flip = false; D.V.flip = true; D.P.y = 0;
    k.play(D.P, 'idle'); k.play(D.V, 'idle'); J.level(true, 20); J.deep = 20; k.cam.hold = null; k.cam.zf = 0; D.st.top = null; D.wide(false); D.line(null);
  }
  function* enter(D) {
    var k = D.k, P = D.P, V = D.V, w = road(D), n = -1, posts = 0;
    stage(D); V.hidden = true; put(D, P, -14); k.play(P, 'walk'); k.go(P, 58, 1.8, k.eLin);
    J.extra = function (g, cam, fy) {
      var hy = fy - 27, at = w.now(), i, x; box(g, J.sky, 0, hy - 24, 180, 24); box(g, J.ground, 0, hy, 180, 5);
      for (i = 0; i < posts; i++) { x = Math.round(18 + i * 29 - cam.x * 0.25); if (J.six[i]) box(g, 15, x - 9, hy - 2, 18, 3); else box(g, 15, x - 1, hy - 19, 3, 20); }
      stones(g, fy, at, 12); if (n >= 0) tower(g, 122, hy + DOWN[n][2], DOWN[n][0], DOWN[n][1]);
    };
    yield* walk(D, 2); n = 0; D.sfx('toll', { pitch: 0.5 }); yield* walk(D, 3); w.v = 40;
    for (; n < 6;) { yield* walk(D, 2, function (i) { if (i) { n++; posts = Math.min(6, n); D.sfx('stone', { pitch: 0.9 - n * 0.06 }); k.shake(1 + n * 0.5); } }); }
    yield* walk(D, 2); w.v = 0; k.play(P, 'stand'); n = -1; V.hidden = false; V.tint = 1; put(D, V, 122); k.play(V, 'stand'); J.level(false, 0); J.deep = 0; D.sfx('land', { pitch: 0.5 }); k.shake(4); k.puff(122, 0, true);
    yield 0.8; V.tint = 0; D.sfx('bell', { pitch: 0.5 }); yield 0.6;
    J.level(false, 10); D.sfx('stone', { pitch: 0.5 }); k.puff(110, 0, true); k.shake(3); yield 0.7;
    J.level(false, 20); D.sfx('stone', { pitch: 0.4 }); k.puff(134, 0, true); k.shake(3); yield 0.7;
    k.play(P, 'idle'); D.sfx('draw'); yield 0.35; k.play(V, 'idle'); D.sfx('draw', { pitch: 0.6 }); yield 0.7;
  }

  // ---------------------------------------------------------------- GUARD: do not turn round
  J.won.G = function* (D) { yield* D.quick(guard(D)); room(D, 5); rm.near = 21; close(D); yield* D.end('DO NOT TURN ROUND', 'YOU LIVE, AS LONG AS YOU NEVER LOOK.', 28); };
  var SKY = [25, 24, 17, 16, 2], RSKY = [2, 25, 17, 2, 25, 16];
  var rm = { sky: 0, lamp: true, near: 0, dust: 0 };
  function room(D, year) {                              // the room: J.extra paints it over the plain, and him in the window
    var k = D.k, P = D.P, V = D.V;
    stage(D); V.hidden = true; put(D, P, 62); P.y = 5; J.level(false, 0); J.deep = 0; k.play(P, 'backwall', 0.2, 2, 2); put(D, V, 108); k.play(V, 'stand'); V.flip = true; rm.sky = year; rm.lamp = year < 5;
    J.extra = function (g, cam, fy) {
      var x = 92, y = fy - 72, w = 60, h = 58, c = RSKY[rm.sky], old = V.y;
      box(g, 14, 0, 0, 180, fy + 120); box(g, 1, 0, 0, 180, fy - 118); box(g, 15, 0, fy - 118, 180, 7); box(g, 13, 0, fy - 111, 180, 1); box(g, 15, 0, fy - 8, 180, 140); box(g, 13, 0, fy - 9, 180, 1); [18, 40, 66].forEach(function (d) { box(g, 14, 0, fy + d, 180, 1); });
      box(g, 13, x - 4, y - 4, w + 8, h + 8); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      box(g, c, x, y, w, h); box(g, c === 2 ? 4 : 11, x, y + h - 12, w, 12);
      if (rm.near) { V.hidden = false; V.y = rm.near; V.tint = c === 2 || c === 16 ? 1 : 0; if (V.tint) box(g, c === 2 ? 4 : 17, x, y, w, h); k.drawActor(g, V, fy, false); V.y = old; V.hidden = true; } g.restore();
      box(g, 13, x + 29, y, 2, h); box(g, 13, x, y + 26, w, 2); box(g, 12, x - 6, y + h + 3, w + 12, 3);
      box(g, 15, 14, fy - 78, 24, 78); box(g, 13, 14, fy - 78, 24, 1); box(g, 13, 37, fy - 78, 1, 78); box(g, 21, 33, fy - 40, 2, 3);      // your own door
      box(g, 13, 48, fy - 33, 28, 3); box(g, 13, 48, fy - 33, 3, 40); box(g, 13, 73, fy - 33, 3, 40);                                          // the chair's back
    };
    J.front = function (g, cam, fy) {
      box(g, 24, 34, fy - 12, 60, 4); box(g, 15, 34, fy - 8, 60, 22); box(g, 24, 38, fy - 8, 4, 34); box(g, 24, 86, fy - 8, 4, 34);
      box(g, 10, 44, fy - 17, 6, 5); box(g, 15, 80, fy - 15, 7, 3); box(g, rm.lamp ? 22 : 13, 81, fy - 23, 5, 8); if (rm.lamp) box(g, 23, 82, fy - 21, 3, 4);
    };
  }
  function close(D) { var c = D.k.cam; c.hold = c.foc = 94; c.zf = c.zt = c.z = 2; }      // near enough to see both faces
  function* guard(D) {
    var k = D.k, P = D.P, V = D.V, w = road(D), sky = 0, house = 0, i;
    stage(D); J.level(false, 20); rm.near = 0; k.play(V, 'kneel'); k.play(P, 'stand');
    J.extra = function (g, cam, fy) {
      var at = w.now(), hy = fy - 27, x, i, ink = J.sky === 2 ? 5 : 15; box(g, J.sky, 0, hy - 24, 180, 24); box(g, J.ground, 0, hy, 180, 5);
      for (i = 0; i < 6; i++) { x = Math.round(mod(33 + i * 29 - at * 0.5, 204)) - 15; if (J.six[i]) box(g, ink, x - 9, hy - 2, 18, 3); else box(g, ink, x - 1, hy - 19, 3, 20); }
      stones(g, fy, at, J.ground === 11 ? 12 : 3);
      box(g, J.ground === 11 ? 13 : 1, V.x, fy, Math.min(120, -at), 3);                                                                     // the furrow he leaves
      if (house) { x = Math.round(-70 + Math.min(82, (w.at - house) * -1)); box(g, 1, x - 50, fy - 72, 80, 73); for (i = 0; i < 9; i++) box(g, 1, x - 54 + i * 5, fy - 73 - i * 3, 88 - i * 10, 3); box(g, 21, x, fy - 50, 22, 51); box(g, 22, x + 3, fy - 47, 16, 48); }
    };
    yield 1.3;
    P.flip = true; k.play(P, 'stand'); D.sfx('step'); yield 0.6; k.play(V, 'stand'); D.sfx('stone', { pitch: 0.6 }); D.line('HE NEVER STRIKES FROM BEHIND.', 10); yield 0.7;
    w.v = -40; k.play(P, 'walk'); P.flip = true;
    for (i = 1; i < 5; i++) { yield* walk(D, 3, function (j) { if (j === 1) D.sfx('stone', { pitch: 0.45, vol: 0.6 }); if (j === 1) k.puff(V.x - 8, 0, false); }); sky = i; J.sky = SKY[sky]; if (i === 3) J.ground = 12; if (i === 4) J.ground = 4; D.sfx('tick_low'); if (i === 2) { D.line(null); } if (i === 4) house = w.at || -1; }
    yield 82 / 40; w.v = 0; k.go(P, 24, 34 / 40, k.eLin); yield 34 / 40; P.hidden = true; D.sfx('door_burst', { pitch: 0.6, vol: 0.5 }); yield 0.9;
    J.sky = 25; J.ground = 11; room(D, 0); D.sfx('lamp_on'); yield 1.1;
    // his eyes come to the height of yours
    for (i = 0; i <= 12; i++) { rm.near = Math.round(60 - i * 3.2); if (i % 4 === 0) D.sfx('stone', { pitch: 0.4, vol: 0.5 }); yield 0.09; }
    yield 0.7; close(D); D.sfx('hunt_heart');
    for (i = 1; i < 5; i++) { rm.sky = i; D.sfx('tick_low'); k.play(P, 'backwall', 0.2, 2, 2); yield 0.75; }      // days, and he stands there
    rm.sky = 3; rm.lamp = false; D.sfx('lamp_off'); yield 0.8; D.sfx('hunt_heart'); k.play(P, 'backwall', 1.6, 3, 5); yield 0.9; D.sfx('hunt_heart'); yield 0.7;      // you nearly
    k.play(P, 'backwall', 0.2, 2, 2); D.sfx('silence'); yield 1.4; rm.sky = 5; D.sfx('bell_far', { pitch: 0.5 }); yield 0.9;
  }

  // ---------------------------------------------------------------- STRIKE: nobody is counting
  J.won.S = function* (D) { yield* D.quick(strike(D)); blank(D); D.line(null); yield* D.end('NOBODY IS COUNTING', 'HOW OFTEN DID YOU SPARE HIM?', 19); };
  function blank(D) { stage(D); D.V.hidden = true; J.six = []; J.sky = J.ground = 11; J.extra = function (g, cam, fy) { box(g, 11, 0, 0, 180, fy + 240); }; put(D, D.P, 90); D.k.play(D.P, 'stand'); }
  function* strike(D) {
    var k = D.k, P = D.P, V = D.V, w = road(D), down = [0, 0, 0, 0, 0, 0], line = true, i;
    stage(D); J.level(false, 20); k.play(V, 'kneel'); put(D, P, 74); k.play(P, 'stand'); yield 0.8; D.sfx('hunt_heart'); yield 0.5;
    k.cut(P, 'iaidraw', 0.75); D.sfx('draw'); yield 0.7; k.go(P, 148, 0.06, k.eLin); yield 0.06; k.slash(V.x, -18, -0.3, 60, 23); k.shake(8); D.sfx('cut_big'); D.sfx('final_blow'); V.tint = 1; J.sky = 19; yield 0.3; J.sky = 25; yield 1.1;
    J.level(false, 78); D.sfx('curtain_fall', { pitch: 0.6 }); k.puff(V.x, 0, true); yield 0.9; V.hidden = true;
    J.extra = function (g, cam, fy) {                   // the six sink into the chalk, the dead and the spared alike
      var at = w.now(), hy = fy - 27, x, i, h; box(g, J.sky, 0, 0, 180, hy); box(g, J.ground, 0, hy, 180, 240); if (!line) return;
      for (i = 0; i < 6; i++) { x = Math.round(18 + i * 29 - cam.x * 0.25); if (down[i] >= 1) continue; h = J.six[i] ? 3 - down[i] * 3 : Math.round(19 * (1 - down[i])); if (J.six[i]) box(g, 15, x - 9, hy - 2, 18, h); else box(g, 15, x - 1, hy - h, 3, h + 1); if (h > 0) box(g, J.ground, x - 11, hy + 1, 22, 4); }
      if (J.sky !== J.ground) stones(g, fy, at, 12);
    };
    D.sfx('land', { pitch: 0.5 }); k.shake(4); k.play(P, 'stand'); yield 0.8; k.go(P, 90, 1.7, k.eLin); P.flip = true; k.play(P, 'walk'); yield* walk(D, 5); k.play(P, 'stand'); D.line('HE WAS THE ONLY ONE WHO KEPT COUNT.', 10); yield 1.0;
    for (i of [2, 1, 5, 0, 4, 3]) { D.sfx('stone', { pitch: 0.7 - i * 0.04 }); for (var n = 1; n <= 8; n++) { down[i] = n / 8; yield 0.045; } D.sfx('tick_low'); yield 0.24; }
    D.line(null); yield 0.6; P.flip = false; k.play(P, 'walk'); w.v = 40; yield* walk(D, 3);
    J.sky = 24; D.sfx('tick_low'); yield* walk(D, 2); J.sky = 12; D.sfx('tick_low'); yield* walk(D, 2); J.sky = 11; line = false; D.sfx('silence'); yield 0.7;      // sky and ground are one page now
    yield* walk(D, 4); w.v = 0; k.play(P, 'stand'); yield 0.7; P.flip = true; D.sfx('step', { vol: 0.4 }); yield 0.8; P.flip = false; D.sfx('step', { vol: 0.4 }); yield 1.0;
  }

  // ---------------------------------------------------------------- FEINT: the line
  J.won.F = function* (D) { yield* D.quick(feint(D)); D.line(null); D.k.go(D.P, 230, 0); D.P.flip = true; yield* D.end('THE LINE', 'IT WILL NOT MEET AGAIN.', 30); };
  function* feint(D) {
    var k = D.k, P = D.P, V = D.V, cut = 0, i, X = 71;
    stage(D); J.level(false, 20); put(D, V, 109); put(D, P, X); k.play(V, 'kneel'); k.play(P, 'stand');
    J.extra = function (g, cam, fy) {                    // a sun on the line, so that you see it break
      var hy = fy - 27, y, r = 30, h, t = Math.round(J.tilt); 
      for (y = 0; y < r; y++) { h = Math.round(Math.sqrt(r * r - y * y)); box(g, 22, 90 - h, hy - y - 1, h, 1); box(g, 22, 90, hy + t - y - 1, h, 1); }
      STONES.forEach(function (s) { box(g, 12, s[0] - 24, fy + s[1] + (s[0] >= 114 ? t : 0), s[2], 2); });
      if (cut) for (y = hy; y < fy + 100; y += 6) { h = [0, 2, 1, 4, 2, -1, 1, -3, -1, 0, -2, 1, 3][(y - hy) / 6 % 13]; box(g, 1, 90 + h - cut / 2, y, cut, 6); }
    };
    yield 1.0; J.level(false, 12); k.pair(P, V, 'offhand', 'takehand', 38); k.pose(V, 'takehand', 0); k.pose(P, 'offhand', 1); D.sfx('step'); D.line('YOU HOLD OUT YOUR HAND.', 10); yield 1.6;
    k.play(P, 'offhand', 3.6, 2, 5); k.play(V, 'takehand', 3.6, 2, 5); D.sfx('clash_g', { pitch: 0.5, vol: 0.5 });
    for (i = 1; i <= 5; i++) { yield 0.7; J.level(false, Math.round(12 - i * 2.4)); D.sfx('stone', { pitch: 0.4 + i * 0.05 }); k.puff(V.x + (i & 1 ? 10 : -10), 0, true); k.shake(2); if (i === 2) D.line(null); }
    yield 0.4; k.play(P, 'stand'); k.play(V, 'stand'); D.sfx('bell', { pitch: 0.6 }); yield 1.4;
    k.cut(P, 'strike', 0.3); yield 0.3; k.slash(V.x, -24, -0.5, 50, 23); D.sfx('cut_big'); k.shake(5); V.tint = 1; k.play(V, 'stand'); yield 0.7;
    D.sfx('silence'); yield 0.8; J.tilt = 16; cut = 3; D.sfx('crack'); D.sfx('glass_storm'); k.shake(9); V.tint = 0; yield 0.8;
    J.level(false, 80); D.sfx('curtain_fall', { pitch: 0.5 }); yield 1.0; V.hidden = true;
    J.front = function (g, cam, fy) { if (P.y > 0) { box(g, J.tilt <= 27 ? J.ground : J.sky, P.x - cam.x - 18, fy, 36, 3); k.drawActor(g, P, fy, false); } };      // the stage leaves his shadow up on the old floor: painted out
    k.play(P, 'walk'); k.go(P, 199, 128 / 40, k.eLin);
    for (i = 0; i < 9; i++) { yield 0.35; D.sfx('step', { pitch: i & 1 ? 0.62 : 0.7 }); if (P.x > 90 && !P.y) { P.y = 16; k.shake(3); D.sfx('land', { pitch: 0.7 }); } if (i > 2) { J.tilt += 9; P.y += 9; cut++; D.sfx('crack', { pitch: 0.6, vol: 0.6 }); k.shake(3); } }
    P.flip = true; for (i = 0; i < 3; i++) { yield 0.45; J.tilt += 12; cut += 2; D.sfx('crack', { pitch: 0.5 - i * 0.05 }); k.shake(3); }
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
