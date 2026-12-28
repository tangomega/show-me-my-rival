// SHOW ME MY RIVAL 2.0 - the Liar read from his body: what has to be learned here is shown, hardly a word of it.
//   THE CALM   while his body is read there is a quiet ground behind him: one even tone, brushed out at its edges, over whatever the room has painted there
//   LF.lesson(S, sc, part)   the red is on his foot, or on his sword, for the first time: he stands still, and over him hang three drawings of himself, one for each thing that part can say, with the shape of the blow it means.
//                            A tap, or two seconds, and he goes on, slower; the row stays, grey, until you have answered
//   LF.rule(S, sc, what)     what is new, as a small moving picture and at most five words. what: 1..6 the room, 'turn' his hips lie from now on, 'round' the walk turns round, 'gun' the red is on the ground
//   LF.almost(sc, k, x)      a right answer that came too late: its shape, small, hollow and grey, and it crumbles
(function (R) {
  'use strict';
  var LF = R.LiarFlow, X = R.LiarWatch, L = R.Liar7, K = R.Soot, M = Math; if (!LF || !L) return;
  var B = X.body, BONE = R.Pal.R7.bone;

  // ================================================================ the calm
  var CW = 116, CH = 124, calm = { k: 0, at: 0, S: null };
  function wash(n) {      // n 1..3: how far it has been laid on
    return K.keep('lwcalm' + n, function () { return K.from(CW, CH, function (x, y) { var u = (x - CW / 2) / (CW / 2), v = (y - CH / 2) / (CH / 2), d = 1 - M.sqrt(u * u + v * v) - (3 - n) * 0.22 + (K.st(x + 7, y + 3) - 0.5) * 0.42; return d < 0.1 ? -1 : d < 0.2 && K.fl(x, y) > 0.5 ? -1 : 5; }); }).get(0);
  }
  function ground(p) {
    var sc = R.Scenes.lwatch, S = sc && sc.stage, q, w, k, x0, V, t = R.Engine.real, on; if (!p.o.thread || !S || !S.V) return; V = S.V; on = sc.eyes && V.clip === 'rk_watch' && !V.hidden; if (calm.S !== S) { calm.S = S; calm.k = 0; }
    calm.k = M.max(0, M.min(1, calm.k + (on ? 1 : -2) * M.min(0.05, t - calm.at) * 6)); calm.at = t; if (calm.k <= 0) return;
    q = R.Lens7.state(); w = q && q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? q.sw : 180; k = 180 / w; x0 = w < 180 ? q.sx || 0 : 0;
    p.g.drawImage(wash(M.ceil(calm.k * 3)), M.round((V.x - 3 - p.cx - x0) * k - CW / 2), M.round(p.fy - 30 * k - CH / 2));
  }
  [1, 2, 4, 6].forEach(function (n) { var r = L.rooms[n], old = r.back; r.back = function (p) { old.call(this, p); ground(p); }; });

  // ================================================================ the pictures
  var RED = R.Pal.R7.cloth, INK = K.INK, KS = R.Watch.KS, row = null, film = null, bits = null, PI = M.PI;
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; } function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
  function real() { return R.Engine.real; }
  function top() { return R.Watch.ui.layout().top; }
  function one(part, k) { var r = { hip: null, foot: null, sword: null }; r[part] = k; return r; }
  function man(g, say, red, x, y, z, dim) { var d = B.doll(say, red, dim); g.imageSmoothingEnabled = false; g.drawImage(d.cv, M.round((x - 44 * z) * 2) / 2, M.round((y - 100 * z) * 2) / 2, 76 * z, 108 * z); return d.at; }      // x, y: between his feet
  function disc(g, x, y, r, c) { var i, w; for (i = -r; i <= r; i++) { w = M.round(M.sqrt(r * r + r * 0.8 - i * i)); RC(g, c, x - w, y + i, w * 2 + 1, 1); } }
  function mark(g, x, y, on) { if (on) disc(g, x, y, 5 + (M.floor(real() * 6) & 1), INK); disc(g, x, y, 4, on ? RED[4] : INK); if (!on) disc(g, x, y, 2, K.WHITE); else RC(g, RED[5], x - 1, y - 2, 2, 1); }
  // waits, but never longer than a tap allows
  function* hold(sc, sec, least) { var t0 = real(); sc.taps = 0; while (real() - t0 < sec && !(sc.taps && real() - t0 > least)) yield 1 / 60; sc.taps = 0; }

  // ---------------------------------------------------------------- three things one part can say
  LF.lesson = function* (S, sc, part) {
    row = { part: part, b: sc.b, at: real(), S: S, n: 0 }; sc.hush = true; LF.sfx('silence', 1, 0.6); S.V.watch.stir = 0; yield* hold(sc, 1.3, 0.3); row.left = real(); sc.hush = false; S.V.watch.stir = 0.06; LF.sfx('string', 0.8, 0.6);
  };
  function three(g, sc) {
    var q = row, t = real() - q.at, i, k, u, n, x, y = top() + 48, dim = q.left !== undefined, w = 57, h = 84; if (sc.b !== q.b || sc.press || !sc.eyes || q.S !== sc.stage) { row = null; return; }
    for (i = 0; i < 3; i++) {
      k = KS[i]; u = cl((t - 0.05 - i * 0.16) / 0.12); if (u <= 0) continue; if (q.n === i) { q.n++; LF.sfx('type', 0.8 + 0.15 * i, 0.7); } x = 3 + i * 59; if (!dim) RC(g, INK, x - 1, y - 1 - (1 - u) * 14, w + 2, h + 2); K.paper(g, x, y - M.round((1 - u) * 14), w, h, 70 + i, { kind: dim ? 3 : 0 }); if (u < 1) continue;
      n = one(q.part, k); n.bare = q.part === 'foot'; g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); man(g, n, q.part, x + (n.bare ? { S: 27, G: 28, F: 42 }[k] : { S: 22, G: 32, F: 34 }[k]), y + (n.bare ? 56 : 60), n.bare ? 0.9 : 0.62, dim); g.restore(); K.sign(g, k, x + (w >> 1) - 9, y + h - 22, 18, dim ? K.DUST : INK);
    }
  }

  // The blow with which everything turns comes between two blows, not inside a phrase: a phrase may be cut short
  var turning = LF.turning; if (turning) LF.turning = function* (S, sc) { if (sc.between) yield* turning.call(LF, S, sc); };

  // ---------------------------------------------------------------- what is new
  var WORD = { 1: 'HIDDEN. CUT TWICE, IT MOVES', 2: 'ONE STEP WITH EVERY BLOW', 3: 'THE TRUE STRING RUNS RED', 4: 'IT JUMPS IN MID-BLOW', 5: 'YOUR CARDS CHANGE PLACES', 6: 'SHOW ONE. THROW ANOTHER', turn: 'HIS HIPS LIE NOW', round: 'NOW THE OTHER WAY ROUND', gun: 'RED DOWN: TOUCH NOTHING' };
  LF.rule = function* (S, sc, what) { film = { what: what, at: real(), n: 0, S: S }; if (+what) { var k = S.kit, P = S.P, V = S.V; k.play(P, 'stalk'); k.go(P, P.x - 12, 1.8, k.eIO); k.play(V, 'stalk'); k.go(V, V.x + 14, 1.8, k.eIO); } try { yield* hold(sc, what === 'turn' ? 1.9 : what === 'round' ? 1.3 : 2, 0.35); } finally { film = null; } };
  function beat(q, n, name, p, v) { if (q.n < n) { q.n = n; LF.sfx(name, p, v); } }      // a sound, once
  function cut(g, x, y, u) { var i, n = M.round(22 * cl(u)); for (i = 0; i < n; i++) { RC(g, INK, x + 10 - i, y - 11 + i, 4, 3); } for (i = 0; i < n; i++) RC(g, K.WHITE, x + 11 - i, y - 11 + i, 2, 2); }
  // the red on its way from one place to another, thick at its head
  function run(g, a, b, u) { var i, v, x, y; for (i = 0; i < 12; i++) { v = u - i * 0.05; if (v < 0) break; v = ease(v); x = a[0] + (b[0] - a[0]) * v - 12 * M.sin(v * PI); y = a[1] + (b[1] - a[1]) * v; RC(g, INK, x - 3, y - 3, 7, 7); } for (i = 11; i >= 0; i--) { v = u - i * 0.05; if (v < 0) continue; v = ease(v); x = a[0] + (b[0] - a[0]) * v - 12 * M.sin(v * PI); y = a[1] + (b[1] - a[1]) * v; RC(g, RED[i ? 4 : 5], x - (i < 5 ? 2 : 1), y - (i < 5 ? 2 : 1), i < 5 ? 5 : 3, i < 5 ? 5 : 3); } }
  function picture(g, sc) {
    var q = film, t = real() - q.at, y = top() + 42, w = 112, h = 92, x = 90 - w / 2, u = cl(t / 0.12), what = q.what, X0 = 100, Y0, at, a, i, k, e, n, order, p, l; if (q.S !== sc.stage) { film = null; return; }
    y -= M.round((1 - u) * 16); Y0 = y + h - 12; RC(g, INK, x - 2, y - 2, w + 4, h + 4); K.paper(g, x, y, w, h, 81, { kind: 0 }); R.Watch.ui.line(g, WORD[what], y + h + 7, K.WHITE); if (u < 1) return; t -= 0.12;
    function here(z) { return [X0 + at[z][0] * 1.3, Y0 + at[z][1] * 1.3]; }
    function him(say, red, lit) { at = man(g, say, red, X0, Y0, 1.3); ['hip', 'foot', 'sword'].forEach(function (z) { var o = here(z); mark(g, o[0], o[1], lit === z); }); }
    if (what === 1) {                                                      // it is on his sword; the coat goes over it; two cuts there, and it is on his foot
      e = t < 0.35 ? 'sword' : t > 1.62 ? 'foot' : null; him(null, e, e); a = here('sword');
      if (t > 0.3 && t < 0.75) { beat(q, 1, 'curtain', 1.5, 0.5); i = M.sin((t - 0.3) / 0.45 * PI); for (n = 0; n < 22; n++) { l = (22 + 34 * M.sin(n / 21 * PI)) * i; RC(g, INK, X0 - 6 - l, a[1] - 10 + n, l, 1); RC(g, K.ASH, X0 - 7 - l, a[1] - 10 + n, 2, 1); } }
      if (t > 0.85 && t < 1.55) { beat(q, 2, 'swing', 1.2, 0.5); cut(g, a[0] - 3, a[1], (t - 0.85) / 0.08); } if (t > 1.15 && t < 1.55) { beat(q, 3, 'swing', 1.35, 0.5); cut(g, a[0] + 5, a[1] + 2, (t - 1.15) / 0.08); }
      if (t >= 1.36 && t <= 1.62) { beat(q, 4, 'string', 1, 0.6); run(g, a, here('foot'), (t - 1.36) / 0.26); }
    } else if (what === 2 || what === 'round') {                           // a step, a blow, a step, a blow
      order = what === 2 ? ['hip', 'foot', 'sword', 'hip'] : ['sword', 'foot', 'hip', 'sword']; i = M.min(3, M.floor(t / (what === 2 ? 0.5 : 0.36))); e = t / (what === 2 ? 0.5 : 0.36) - i; p = e > 0.62 && i < 3; him(null, p ? null : order[i], p ? null : order[i]); beat(q, i + 1, 'string', 0.8 + 0.2 * i, 0.5); if (p) run(g, here(order[i]), here(order[i + 1]), (e - 0.62) / 0.38);
      if (e > 0.2 && e < 0.62 && i < 3) for (n = 0; n < 3; n++) RC(g, INK, x + 6, y + 30 + n * 9, 10 - n * 2, 3); for (n = 0; n < 3; n++) if (n <= i - (e > 0.2 ? 0 : 1)) RC(g, INK, x + 8 + n * 5, y + 8, 3, 9);      // the blows, counted
    } else if (what === 3) {                                               // three strings; each is pulled once, and down one of them runs the red
      e = t > 1.0 ? 'foot' : null; him(null, e, e); ['hip', 'foot', 'sword'].forEach(function (z, i) { var o = here(z), v = t - 0.2 - [0, 0.7, 1.3][i], j = v > 0 && v < 0.4 ? M.sin(v * 40) * 3 * (1 - v / 0.4) : 0, m = z === 'foot' ? cl((v + 0.05) / 0.16) : 0, b; if (v > 0) beat(q, i + 1, 'string', [0.62, 0.92, 1.36][i], 0.6); for (b = y + 2; b < o[1] - 4; b++) { l = (b - y) / (o[1] - y); RC(g, b < y + 2 + (o[1] - y) * m ? RED[4] : INK, o[0] + j * M.sin(l * PI), b, b < y + 2 + (o[1] - y) * m ? 2 : 1, 1); } });
    } else if (what === 4) {                                               // he strikes, and while he does it the red changes its place
      a = t < 0.45 ? null : { hip: 'S', foot: null, sword: t < 0.75 ? null : 'F' }; e = t < 0.95 ? 'hip' : t > 1.2 ? 'sword' : null; him(a, e, e); if (t >= 0.95 && t <= 1.2) { beat(q, 2, 'crack', 1.9, 0.8); run(g, here('hip'), here('sword'), (t - 0.95) / 0.25); } if (t > 0.45) beat(q, 1, 'draw', 1, 0.3);
    } else if (what === 5) {                                               // your three buttons, face down, and they change places
      order = [0, 1, 2]; i = t < 0.62 ? -1 : M.min(2, M.floor((t - 0.62) / 0.42)); e = i < 0 ? 0 : ease((t - 0.62 - i * 0.42) / 0.34); l = [[0, 1], [1, 2], [0, 1]]; for (n = 0; n < i; n++) { k = order[l[n][0]]; order[l[n][0]] = order[l[n][1]]; order[l[n][1]] = k; } beat(q, i + 2, i < 0 ? 'type' : 'whoosh_f', 1.4, 0.4);
      order.map(function (k, p) { var m = i >= 0 && l[i][0] === p ? 1 : i >= 0 && l[i][1] === p ? -1 : 0; return { k: KS[k], x: 90 + (p - 1 + m * e) * 31, y: y + 41 + m * 7 * M.sin(e * PI), z: m }; }).sort(function (a, b) { return a.z - b.z; }).forEach(function (o) { X.ui.card(g, sc, o.k, o.x, o.y, { f: 1 - cl((t - 0.3) / 0.22), s: 0.5, top: true }); });
    } else if (what === 6) {                                               // you hold up one, his mask looks at it; it turns over in the air and is another
      e = cl((t - 1.0) / 0.16); p = ease((t - 1.12) / 0.2); if (t > 0.2) beat(q, 1, 'draw', 1.2, 0.5); if (t > 1) beat(q, 2, 'whoosh_f', 1.2, 0.6); if (t > 1.3) beat(q, 3, 'hit', 1.2, 0.6); n = t > 1.32 ? M.min(8, (t - 1.32) * 60) : 0;
      disc(g, 118 + n, y + 38, 15, INK); disc(g, 118 + n, y + 38, 13, K.WHITE); a = t < 0.45 ? 0 : t < 1.32 ? -3 : 0; if (t > 1.32) { for (i = -3; i < 4; i++) { RC(g, INK, 113 + n + i, y + 35 + i, 2, 1); RC(g, INK, 113 + n + i, y + 35 - i, 2, 1); RC(g, INK, 123 + n + i, y + 35 + i, 2, 1); RC(g, INK, 123 + n + i, y + 35 - i, 2, 1); } } else { RC(g, INK, 110 + a, y + 35, 6, 3); RC(g, INK, 120 + a, y + 35, 6, 3); } RC(g, INK, 113 + a + n, y + 45, 9, 2);
      X.ui.card(g, sc, e < 0.5 ? 'S' : 'F', 63 + 27 * p, y + 42 - 5 * M.sin(cl(t / 0.3) * PI / 2), { f: M.abs(1 - e * 2) * 0.5 + 0.5, s: 0.56, top: true, press: e >= 0.5 });
    } else if (what === 'turn') { e = t < 0.55 ? 'hip' : t > 0.85 ? 'sword' : null; him(null, e, e); a = here('hip'); if (t >= 0.55 && t <= 0.85) { beat(q, 1, 'string', 0.9, 0.6); run(g, a, here('sword'), (t - 0.55) / 0.3); } if (t > 0.9) { beat(q, 2, 'swing', 0.8, 0.6); for (i = -9; i < 10; i++) { n = cl((t - 0.9) / 0.12) * 19 - 9; if (i < n) { RC(g, INK, a[0] + i - 1, a[1] + i - 1, 4, 4); RC(g, INK, a[0] + i - 1, a[1] - i - 1, 4, 4); } } for (i = -8; i < 9; i++) if (i < n) { RC(g, K.WHITE, a[0] + i, a[1] + i, 2, 2); RC(g, K.WHITE, a[0] + i, a[1] - i, 2, 2); } } }
    else if (what === 'gun') {                                             // it falls off him. A thumb above the three buttons, and it stays away
      him(null, null, null); a = here('hip'); i = cl((t - 0.25) / 0.3); if (t > 0.5) beat(q, 1, 'land', 1.6, 0.4); for (n = -9; n < 10; n++) RC(g, RED[4], a[0] + 8 + n * (0.6 + 0.9 * i), a[1] + (Y0 - 1 - a[1]) * i * i + M.sin(n * 0.7) * 2, 2, 4);
      for (n = 0; n < 3; n++) { k = x + 5 + n * 11; RC(g, INK, k, y + 6, 9, 13); if (t > 0.8 + n * 0.14) { for (i = 0; i < 9; i++) { RC(g, K.WHITE, k + i, y + 8 + i, 1, 2); RC(g, K.WHITE, k + 8 - i, y + 8 + i, 1, 2); } } }
    }
  }

  // ---------------------------------------------------------------- almost
  LF.almost = function (sc, k, x) { if (!k) return; bits = { k: k, at: real(), x: sc.stage.st.screenX(sc.stage.P) * 0.5 + sc.stage.st.screenX(sc.stage.V) * 0.5, y: sc.stage.floor - 96, S: sc.stage }; };
  function hollow(k) { return K.keep('lwhollow' + k, function () { var s = document.createElement('canvas'), g, i, j; s.width = s.height = 34; g = s.getContext('2d'); [[3, INK], [2, K.WHITE]].forEach(function (r) { for (i = -r[0]; i <= r[0]; i++) for (j = -r[0]; j <= r[0]; j++) if (i * i + j * j <= r[0] * r[0] + 1) K.sign(g, k, 4 + i, 4 + j, 26, r[1]); }); g.globalCompositeOperation = 'destination-out'; K.sign(g, k, 4, 4, 26, K.ASH); return s; }); }
  function dust(g, sc) {                                                   // it stands for a moment, never quite closed, then it falls out of itself from above
    var q = bits, t = real() - q.at, c, i, j, v, h; if (t > 0.62 || sc.stage !== q.S || sc.open) { bits = null; return; } c = hollow(q.k); v = cl((t - 0.16) / 0.42);
    for (j = 0; j < 34; j += 2) for (i = 0; i < 34; i += 3) { h = K.fl(i * 5 + 3, j * 7 + 11); if (h < 0.12 + v * 1.05 - j * 0.006) continue; g.drawImage(c, i, j, 3, 2, M.round(q.x - 17 + i + (h - 0.5) * 14 * v), M.round(q.y - 17 + j + v * v * 40 * (0.4 + h)), 3, 2); }
  }
  LF.over = function (g, sc) { if (row) three(g, sc); if (film) picture(g, sc); if (bits) dust(g, sc); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
