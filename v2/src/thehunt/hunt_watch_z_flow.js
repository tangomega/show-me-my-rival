// SHOW ME MY RIVAL 2.0 - the Hunt read from his body, with swords in hand: what a rush looks like. R.HuntFlow.turned, .reach and .hit for the road and the city (the dark and the last stage too, as long as nobody brings their own; bare hands go to whoever was here before).
//   turned   a blow in the middle of a rush: 0.2 to 0.35 seconds, you always give ground (res.when), it gets louder with every blow of the rush. TURN[his kind]: fn* (c), see cast()
//   reach    the last blow: he has put too much into it, and it costs him. REACH[his kind]: fn* (c)      hit   he has you. HIT[his kind]: fn* (c)
//   None of them comes twice running, and of the others the one seen longest ago is next.
// What may never suffer is the next blow: close() gives him back before his weight goes again, on his feet, in rk_watch at rest, where he has to stand, and wipes away whatever could lie over his hips.
// The place helps: while he can be read there is light low behind him (lit()), so that he stands as black on pale, on the road before the black sun and in the city before dark towers.
// One rush drives you up to 200 to the left. The two of them are carried back to the middle of the place while the page of a big blow hides it (home()).
(function (R) {
  'use strict';
  var HF = R.HuntFlow, H = R.HuntSword && R.HuntSword.kit; if (!HF || !H || !R.HuntPlace) return;
  var M = Math, PI = M.PI, HM = R.HuntMoves, PL = R.HuntPlace, K = PL.kit, Q = R.Pal.R7, INK = Q.night[0], S1 = Q.steel[0], S2 = Q.steel[1], GREY = Q.stone[4], B3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5];
  var GAP = 58, EYE = 36, HOME = 98, OWN = { S: 'strike', G: 'guard', F: 'feint' }, BACK = { hips: 14, foot: 26, blow: 40 }, noise = H.noise || K.noise, box = K.box, bar = K.bar;
  var TURN = { S: {}, G: {}, F: {} }, REACH = { S: {}, G: {}, F: {} }, HIT = { S: {}, G: {}, F: {} }, SEEN = {}, tick = 0, LAST = {}, cut = false, moving = false, things = [];

  // ------------------------------------------------------------------ choosing, and the little that every one of them needs
  // of: a list of ids that fit just now, or null for all
  function pick(book, name, kind, fits) {
    var b = book[kind], best = null, w, bw = 1e9, id; if (HF.want && b[HF.want]) return b[HF.want];      // HF.want: for the film
    for (id in b) { if (id === LAST[name] || fits && !fits(id)) continue; w = (SEEN[id] || 0) + Math.random() * 1.5; if (w < bw) { bw = w; best = id; } } LAST[name] = best; SEEN[best] = ++tick; return b[best];
  }
  // c: { S, sc, res, k, P, V, x: where you stood, to: where you will stand, lead: seconds until steel meets, q: 0 the first blow of a rush .. 1 its last, late }
  function cast(S, sc, res) {
    var b = res.b || {}, q = b.n > 1 ? b.i / (b.n - 1) : 0.4, P = S.P, V = S.V, k = S.kit, left = (b.hit || 0) - (res.t || 0), swung = res.t >= b.swing;
    S.n = (S.n || 0) + 1; S.w = 9; P.free = V.free = true; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.flip = false; V.flip = true; S.st.top = 'p';
    return { S: S, sc: sc, res: res, k: k, P: P, V: V, x: P.x, to: P.x - (BACK[res.when] || 26) * (1 + 0.14 * q), lead: swung ? M.max(0.04, M.min(0.08, left)) : 0.08, q: q, late: res.when === 'blow' };
  }
  function look(S, z, x, fast) { var m = S.st.cam; m.zf = z; m.hold = x; m.fast = fast || 11; }
  function sfx(n, p, v) { HM.sfx(n, p, v); }
  // steel on steel (or on nothing): sparks away from him, so that none of them hangs where he will stand
  function steel(c, x, y, big, dull) {
    var k = c.k, q = c.q, r = (big || 1) * (15 + 15 * q); c.res.health(); H.star(c.S, x, y, r, PI + 0.3); k.spark(x, y, 9 + 12 * q | 0, PI + 0.5, 2.2, 210 + 90 * q, 23, 21); k.hold((dull ? 0.02 : 0.035) + 0.02 * q); k.shake(1.6 + 2.2 * q); k.kick(-2 - 3 * q, 1);
    if (dull) { sfx('whoosh_f', 1 + 0.1 * q, 0.9); sfx('step', 0.8, 0.8); } else { sfx('parry', 1.12 - 0.22 * q, 0.9); sfx(q > 0.6 ? 'clash' : 'clang', 0.95 - 0.12 * q, 0.5 + 0.4 * q); } HM.buzz([8 + 14 * q | 0]); look(c.S, 1.55, c.to + EYE);
  }
  // your heels write it into the ground
  function heels(c, n) { var k = c.k, i; c.P.skid = 0.2; k.scar(c.to + 4, M.min(30, c.x - c.to), -1); for (i = 0; i < (n || 2); i++) { k.spark(c.P.x + 6 - i * 5, -1, 4 + 4 * c.q | 0, -0.6, 0.8, 170); k.puff(c.P.x + 4, -30 - i * 20, i & 1); } }
  // you: from here to where you will stand, in sec
  function give(c, clip, sec, a, b) { c.k.play(c.P, clip, sec, a, b); c.k.go(c.P, c.to, sec, c.k.eOut); }
  function calm(V) { V.watch.hip = { S: 0, G: 0, F: 0 }; V.watch.sword = { S: 0, G: 0, F: 0 }; }
  // he: his blow is not over yet and he is already where the next one begins
  function on(c, sec) { calm(c.V); c.k.play(c.V, 'rk_watch'); c.k.go(c.V, c.to + GAP, sec, c.k.eOut); c.k.puff(c.V.x + 8, 36, c.q > 0.5); }
  // nothing of this blow is left when the next one begins
  function close(c) {
    var S = c.S, P = c.P, V = c.V, m = S.st.cam, k = c.k; k.halt(P); k.halt(V); P.x = P.px = c.to; V.x = V.px = c.to + GAP; P.y = V.y = 0; P.airborne = V.airborne = P.hidden = V.hidden = false; P.land = V.land = ''; P.flip = false; V.flip = true; if (V.clip !== 'rk_watch') { calm(V); k.play(V, 'rk_watch'); }
    V.white = V.hurt = V.trail = V.skid = P.trail = P.white = 0; if (S.marks) S.marks.length = 0; S.st.wild = null; m.sh = m.kx = m.ky = m.roll = m.punch = 0; look(S, 1.55, c.to + EYE); if (/^(kickoff|undone|flip|spin)$/.test(P.clip)) k.play(P, 'land', 0.14); P.next = 'idle'; P.nextT = 0.16;
  }
  // both of them, and the eye, to where there is room for another rush. Only while a page hides the place
  function home(c, x) {
    var S = c.S, m = S.st.cam, dx = (x || HOME) - c.P.x; [c.P, c.V].forEach(function (a) { a.x += dx; a.px += dx; a.mx0 += dx; a.mx1 += dx; }); m.foc += dx; if (m.hold !== null) m.hold += dx; S.mid += dx; c.x += dx; c.to += dx; if (S.marks) S.marks.length = 0; GL.x += dx; things.length = 0; cut = true;
  }

  // ------------------------------------------------------------------ what stands in your way: it is there before you are, and his blade goes through it. Behind both of them, and low
  // kind: 0 a wall of the roof, 1 a pipe that breathes, 2 a cart without wheels, 3 a stone with a name
  function thing(c, x, at) { things.push({ x: x, kind: (c.sc.def.id === 'city' ? 0 : 2) + (noise(c.S.n * 3) > 0.5 ? 1 : 0), s: c.S.n * 7 % 90, at: c.S.st.clock + at }); if (things.length > 3) things.shift(); }
  function half(g, q, X, y, side, c) {
    var i, s = q.s, w; if (q.kind === 0) { for (i = 0; i < 4; i++) { w = 13 - (i > 2 ? noise(s + i) * 6 : 0); box(g, INK, side < 0 ? X - w : X, y - 4 - i * 4, w, 4); box(g, i & 1 ? GREY : S2, side < 0 ? X - w + 1 : X + 1, y - 4 - i * 4, w - 3, 1); } box(g, WHITE, side < 0 ? X - 1 : X, y - 16, 1, 16); }
    else if (q.kind === 1) { box(g, INK, side < 0 ? X - 9 : X, y - 19, 9, 19); box(g, S2, side < 0 ? X - 8 : X + 6, y - 17, 2, 16); box(g, INK, side < 0 ? X - 11 : X, y - 21, 11, 4); if (side < 0) box(g, WHITE, X - 10, y - 21, 8, 1); }
    else if (q.kind === 2) { bar(g, INK, X, y - 8, X + side * 17, y - 10 + side, 5); bar(g, GREY, X + side * 2, y - 11, X + side * 15, y - 13 + side, 1); for (i = 0; i < 3; i++) bar(g, INK, X + side * (3 + i * 5), y - 10, X + side * (4 + i * 5.5), y - 17 - noise(s + i + side) * 4, 2); bar(g, INK, X + side * 13, y - 8, X + side * 10, y, 3); }
    else { box(g, INK, side < 0 ? X - 8 : X, y - 17, 8, 17); box(g, INK, side < 0 ? X - 6 : X, y - 20, 6, 4); box(g, S2, side < 0 ? X - 6 : X + 5, y - 15, 1, 12); for (i = 0; i < 2; i++) box(g, GREY, side < 0 ? X - 5 : X + 1, y - 13 + i * 4, 3, 1); }
  }
  function stands(g, v) {
    things.forEach(function (q) { var t = v.st.clock - q.at, x = q.x - v.cx, i, o; if (x < -60 || x > 240) return; if (t < 0) { half(g, q, x, v.fy + 1, -1); half(g, q, x, v.fy + 1, 1); return; }
      o = M.min(1, t * 6); for (i = -1; i < 2; i += 2) { g.save(); g.translate(M.round(x + i * 7 * o), M.round(v.fy + 1 + o)); g.rotate(i * 0.42 * o); half(g, q, 0, 0, i); g.restore(); } for (i = 0; i < 6; i++) box(g, i % 3 ? INK : B3, x + (noise(q.s + i) - 0.5) * 60 * o, v.fy - 1 - M.max(0, M.sin(o * PI) * 22 * noise(i + q.s * 3)), 2 + i % 3, 2); });
  }

  // ------------------------------------------------------------------ the light behind him. On the road he is black before a black sun, and in the city his way goes past towers as dark as he is
  var GL = { x: 90, u: 0, cv: null };
  function pale() {      // four of them, painted once: strokes of a dry brush, whole in the middle, torn at the rim
    var G = R.Grit, N = G.N, T = [WHITE, PAPER, B3, GREY, S2].map(function (c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }), l = [], i;
    function one(n) {
      var c = document.createElement('canvas'), g, d, u, x, y, j = 0, a, b, dry, fl, t; c.width = 170; c.height = 76; g = c.getContext('2d'); d = g.createImageData(170, 76); u = new Uint32Array(d.data.buffer);
      for (y = 0; y < 76; y++) for (x = 0; x < 170; x++, j++) { a = (x - 85) / 74; b = (76 - y) / 70; dry = G.stroke[(y + n * 31 & 127) * N + (x + n * 53 & 127)] / 256; fl = G.flake[(y + n * 17 & 127) * N + (x + n * 9 & 127)] / 256; t = 1 - a * a - b * b * b + (dry - 0.5) * 0.62 + (fl - 0.5) * 0.16; if (t > 0.6) u[j] = T[dry > 0.62 ? 0 : dry < 0.2 ? 2 : 1]; else if (t > 0.42) u[j] = T[dry > 0.5 ? 1 : 2]; else if (t > 0.3) u[j] = T[3]; else if (t > 0.21) u[j] = T[4]; }
      g.putImageData(d, 0, 0); return c;
    }
    for (i = 0; i < 4; i++) l.push(one(i)); return l;
  }
  function lit(g, v) {
    var s = R.Scenes.hfight, id = s && s.def && s.def.id, want = s && s.eyes && s.stage && s.stage.st === v.st ? 1 : 0, y, h; if (id !== 'road' && id !== 'city') return; GL.u = M.max(0, M.min(1, GL.u + (want ? 1 : -1) * v.dt * 2.6)); if (cut || M.abs(v.st.r.x - GL.x) > 90) GL.x = v.st.r.x; GL.x += (v.st.r.x - GL.x) * M.min(1, v.dt * 8); if (GL.u <= 0) return;
    if (!GL.cv) GL.cv = pale(); y = v.fy - (id === 'road' ? 20 : -1); h = M.round(76 * GL.u * (2 - GL.u)); g.drawImage(GL.cv[M.floor(v.now * 6) & 3], 0, 76 - h, 170, h, M.round(GL.x - v.cx - 83), y - h, 170, h);
  }
  // It is painted when the place itself is done and before the shadows and the bodies; a place calls grooves() just there. And where it is pale, steel is ink
  var grooves = K.grooves, ink = K.ink, now = false;
  K.grooves = function (g, v, a, b) { grooves(g, v, a, b); if (now) { try { lit(g, v); stands(g, v); } catch (e) { console.error('the hunt, his light: ' + (e && e.stack || e)); } } };
  K.ink = function (f, i) { if (!now || GL.u < 0.5) { ink(f, i); return; } ink(function (y, s) { if (y > -20 - 58 && y < 0) s[0] = s[1] = 0; else f(y, s); }, i); };
  ['road', 'city'].forEach(function (id) { var old = PL.show[id]; PL.show[id] = function (g, v) { var f = R.Scenes.hfight, m; now = !!(R.HuntWatch && R.HuntWatch.on); if (now && f.eyes && !moving && f.stage && f.stage.st === v.st) { m = v.st.cam; if (m.zf === 1.55 && m.hold !== null) m.hold = f.stage.P.x + EYE; } if (cut) v.dt = 1; try { old(g, v); } finally { now = cut = false; } }; });      // after home() nothing may drift after them: the sun is where it belongs at once. And between the blows the eye keeps both of them whole: your cloak on the one side, his swords on the other

  // ================================================================== TURNED. His Strike, your Guard
  // steel on steel, and your heels do the rest
  TURN.S.slide = function* (c) { var k = c.k; k.cut(c.V, 'strike', c.lead); k.go(c.V, c.x + 40, c.lead, k.eIn); yield c.lead; k.cut(c.P, 'parry', 0); steel(c, c.x + 17, -36); yield 0.03; give(c, 'skid', 0.2); heels(c, 3); yield 0.07; on(c, 0.11); yield 0.12; };
  // from as high as he can: you hold it over your head, it presses you flat, and you go out backwards under it
  TURN.S.roof = function* (c) {
    var k = c.k, i; k.cut(c.V, 'axe', c.lead); k.go(c.V, c.x + 38, c.lead, k.eIn); k.play(c.P, 'press', c.lead, 2, 2); yield c.lead; k.play(c.P, 'press', 0.1, 0, 0); steel(c, c.x + 9, -34, 1.25); k.puff(c.x - 6, -70, true); k.puff(c.x + 8, 70, true); k.kick(0, 4); k.scar(c.x - 9, 22, -1); sfx('stone', 1.1, 0.5); for (i = 0; i < 2; i++) { k.go(c.P, c.x - 2 - i * 2, 0.035); yield 0.035; }
    k.play(c.P, 'flip', 0.17, 1, 5); k.hop(c.P, c.to, 9, 0.17); yield 0.05; on(c, 0.10); yield 0.11;
  };
  // flat and wide: you drop under your own blade, his runs up along it over your head
  TURN.S.rail = function* (c) { var k = c.k, i; k.cut(c.V, 'slash2', c.lead); k.go(c.V, c.x + 41, c.lead, k.eIn); yield c.lead; k.cut(c.P, 'deflect', 0); steel(c, c.x + 18, -26); for (i = 0; i < 3; i++) { k.spark(c.x + 14 - i * 9, -30 - i * 7, 5, PI + 0.7, 0.8, 200); yield 0.025; } k.play(c.V, 'slash2', 0.09, 3, 4); k.go(c.P, c.to, 0.17, k.eOut); heels(c, 2); yield 0.05; on(c, 0.10); yield 0.11; };
  // you are not there: it goes into the ground where you stood
  TURN.S.earth = function* (c) { var k = c.k; k.cut(c.V, 'strike', c.lead); k.go(c.V, c.x + 34, c.lead, k.eIn); k.play(c.P, 'sway', c.lead + 0.04, 0, 1); k.go(c.P, c.x - 11, c.lead, k.eOut); yield c.lead; steel(c, c.x + 1, -3, 0.9, true); H.broken(c.S, c.x + 2, 20, 11); k.burst('dust', c.x, -2, 6, -PI / 2 - 0.5, 1.4, 1.3); sfx('stone', 0.8, 0.9); yield 0.06; k.play(c.P, 'dash', 0.14, 1, 3); k.hop(c.P, c.to, 6, 0.15); yield 0.05; on(c, 0.11); yield 0.12; };
  // it is held, but not by your feet
  TURN.S.stumble = function* (c) { var k = c.k; k.cut(c.V, 'strike', c.lead); k.go(c.V, c.x + 38, c.lead, k.eIn); yield c.lead; k.cut(c.P, 'parry', 0); steel(c, c.x + 16, -33, 1.1); c.P.hurt = 0.06; yield 0.02; k.play(c.P, 'stagger', 0.16, 0, 2); k.go(c.P, c.to + 6, 0.15, k.eOut); k.play(c.V, 'slash2', 0.1, 3, 4); k.puff(c.P.x, -40, true); yield 0.1; on(c, 0.13); k.play(c.P, 'crouchland', 0.16, 1, 4); k.go(c.P, c.to, 0.14, k.eOut); c.P.skid = 0.14; k.spark(c.to + 9, -1, 6, -0.6, 0.8, 170); yield 0.13; };
  // he comes over in the air, once round himself, and the blade with him
  TURN.S.wheel = function* (c) { var k = c.k, l = M.max(0.08, c.lead); k.cut(c.V, 'spincut', l); k.hop(c.V, c.x + 38, 12, l + 0.06); c.V.trail = l; yield l; k.cut(c.P, 'guard', 0); steel(c, c.x + 14, -30, 1.15); yield 0.03; k.play(c.P, 'spin', 0.19); k.go(c.P, c.to, 0.19, k.eOut); heels(c, 2); yield 0.07; k.halt(c.V); c.V.y = 0; c.V.airborne = false; on(c, 0.11); yield 0.12; };

  // ================================================================== his Feint, your Strike
  // long, for your throat: you go under it and it takes sparks off your hood
  TURN.F.under = function* (c) { var k = c.k, i; k.cut(c.V, 'thrust', c.lead); k.go(c.V, c.x + 36, c.lead, k.eIn); k.play(c.P, 'low', c.lead, 0, 0); yield c.lead; steel(c, c.x + 9, -29, 0.9); for (i = 0; i < 3; i++) { k.spark(c.x + 5 - i * 8, -29, 5, PI + 0.25, 0.5, 260); yield 0.02; } k.cut(c.P, 'slash2', 0.05); k.go(c.P, c.x - 5, 0.05); yield 0.05; k.spark(c.x + 16, -24, 8, -PI / 2 - 0.6, 1.4, 220); sfx('parry', 1.3, 0.6); on(c, 0.12); k.go(c.P, c.to, 0.14, k.eOut); heels(c, 1); yield 0.13; };
  // you hit the blade, not him: it goes down between you
  TURN.F.beat = function* (c) { var k = c.k; k.cut(c.V, 'feint', c.lead); k.go(c.V, c.x + 40, c.lead, k.eIn); k.cut(c.P, 'strike', c.lead); yield c.lead; steel(c, c.x + 19, -19, 1.1); k.play(c.V, 'low', 0.09, 1, 1); k.spark(c.x + 16, -1, 8, -PI / 2 - 0.5, 1.2, 200); k.scar(c.x + 8, 14, -1); sfx('stone', 1.2, 0.5); yield 0.07; give(c, 'dash', 0.16, 1, 3); c.P.trail = 0.1; on(c, 0.13); yield 0.14; };
  // cut meets cut. Both of you turn with it, and he is round first
  TURN.F.mirror = function* (c) { var k = c.k; k.cut(c.V, 'slash2', c.lead); k.cut(c.P, 'slash2', c.lead); k.go(c.V, c.x + 40, c.lead, k.eIn); k.go(c.P, c.x + 3, c.lead, k.eIn); yield c.lead; steel(c, c.x + 21, -30, 1.3); yield 0.02; k.play(c.V, 'spin', 0.12); k.play(c.P, 'spin', 0.18); k.go(c.P, c.to, 0.2, k.eOut); heels(c, 2); yield 0.1; on(c, 0.10); yield 0.11; };
  // in, past the point, your shoulder in his ribs, and off him again
  TURN.F.past = function* (c) { var k = c.k; k.cut(c.V, 'thrust', c.lead); k.go(c.V, c.x + 38, c.lead, k.eIn); k.play(c.P, 'dash', c.lead, 1, 3); k.go(c.P, c.x + 13, c.lead, k.eIn); yield c.lead; steel(c, c.x + 14, -33, 1); c.V.hurt = 0.05; yield 0.03; k.play(c.P, 'kickoff', 0.2, 2, 4); k.hop(c.P, c.to, 13, 0.2); sfx('kick', 1.2, 0.7); k.play(c.V, 'hit', 0.08, 1, 1); yield 0.07; on(c, 0.11); yield 0.12; };
  // caught on the flat, and he goes on walking: you both go, blade in blade
  TURN.F.flat = function* (c) { var k = c.k, i, e; k.cut(c.V, 'feint', c.lead); k.go(c.V, c.x + 36, c.lead, k.eIn); k.play(c.P, 'lock', c.lead); yield c.lead; steel(c, c.x + 16, -31, 1); k.play(c.V, 'clash', 0.12, 1, 2); k.play(c.P, 'swept', 0.1, 1, 1); e = c.to + (c.x - c.to) * 0.35; k.go(c.P, e, 0.13, k.eLin); k.go(c.V, e + 37, 0.13, k.eLin); for (i = 0; i < 4; i++) { k.spark(c.P.x + 16, -31, 4, PI + 0.6, 1.4, 190); k.spark(c.P.x - 4, -1, 3, -0.5, 0.7, 150); if (i % 2 === 0) sfx('clash_s', 0.8 + i * 0.1, 0.5); yield 0.032; } give(c, 'skid', 0.13); on(c, 0.11); yield 0.12; };

  // ================================================================== his Guard, your Feint
  // he puts his shoulder through you, and it was not you
  TURN.G.husk = function* (c) { var k = c.k; k.cut(c.P, 'feint', c.lead + 0.05); k.cut(c.V, 'pommel', c.lead + 0.02); yield c.lead - 0.02; k.hole(c.P, S2, 0.14); c.P.trail = 0.15; k.play(c.P, 'dash', 0.14, 1, 3); k.go(c.P, c.to, 0.15, k.eOut); sfx('whoosh_f', 1.3, 0.9); k.go(c.V, c.x + 14, 0.07, k.eIn); yield 0.06; steel(c, c.x - 2, -24, 0.9, true); k.puff(c.x, -60, true); yield 0.06; on(c, 0.11); k.play(c.P, 'land', 0.12); yield 0.12; };
  // low, for your legs: over it, backwards
  TURN.G.over = function* (c) { var k = c.k; k.cut(c.V, 'low', c.lead); k.go(c.V, c.x + 37, c.lead, k.eIn); k.play(c.P, 'feint', c.lead, 1, 2); yield c.lead - 0.02; k.play(c.P, 'flip', 0.25, 1, 5); k.hop(c.P, c.to, 26, 0.25); sfx('leap', 1.2, 0.6); yield 0.03; k.slash(c.x + 8, -8, 30, PI, 1, 7, 0.4, 1); steel(c, c.x + 2, -5, 0.7, true); k.puff(c.x + 6, -70, true); yield 0.09; on(c, 0.12); yield 0.13; };
  // you show him the one side, he covers it, and you scratch him on the other
  TURN.G.sides = function* (c) { var k = c.k; k.cut(c.V, 'guard', c.lead); k.go(c.V, c.x + 38, c.lead, k.eIn); k.play(c.P, 'tell_S', c.lead, 1, 3); k.go(c.P, c.x + 6, c.lead); yield c.lead; k.cut(c.P, 'thrust', 0.05); yield 0.05; steel(c, c.x + 26, -20, 1); c.V.hurt = 0.04; k.play(c.V, 'clash', 0.08, 0, 1); yield 0.04; give(c, 'skid', 0.17); heels(c, 2); yield 0.04; on(c, 0.11); yield 0.12; };
  // his sole: you ride on it
  TURN.G.boot = function* (c) { var k = c.k; k.cut(c.V, 'bigboot', c.lead); k.go(c.V, c.x + 27, c.lead, k.eIn); k.cut(c.P, 'feint', c.lead + 0.1); yield c.lead; k.play(c.P, 'swept', 0.05); steel(c, c.x + 8, -20, 0.9, true); sfx('kick', 0.8, 0.8); c.P.hurt = 0.05; yield 0.02; k.play(c.P, 'undone', 0.16, 0, 1); k.hop(c.P, c.to, 15, 0.19); yield 0.08; on(c, 0.12); yield 0.11; k.play(c.P, 'crouchland', 0.12, 1, 3); c.P.skid = 0.1; k.puff(c.to, -40, true); yield 0.04; };
  // along the ground, in under his guard, a tap on the shin, and out
  TURN.G.shin = function* (c) { var k = c.k; k.cut(c.V, 'guard', c.lead); k.go(c.V, c.x + 40, c.lead, k.eIn); k.play(c.P, 'slide', c.lead + 0.05, 1, 2); k.go(c.P, c.x + 15, c.lead, k.eOut); k.spark(c.x + 6, -1, 5, PI + 0.4, 0.6, 170); yield c.lead; steel(c, c.x + 31, -8, 1); c.V.hurt = 0.05; k.play(c.V, 'knee', 0.09, 0, 1); yield 0.05; k.play(c.P, 'flip', 0.19, 1, 5); k.hop(c.P, c.to, 11, 0.19); yield 0.06; on(c, 0.11); yield 0.12; };

  // Something stands behind you. You go over it backwards, and his blade goes through it a moment after. For a Strike and for a Feint, when there is enough ground to give
  function* vault(c) {
    var k = c.k, x; c.to = M.min(c.to, c.x - 36); x = c.x - 21; thing(c, x, c.lead + 0.09); k.cut(c.V, c.res.real === 'F' ? 'thrust' : 'slash2', c.lead); k.go(c.V, c.x + 38, c.lead, k.eIn); yield c.lead; k.cut(c.P, 'parry', 0); steel(c, c.x + 16, -30, 1); k.play(c.P, 'flip', 0.24, 0, 5); k.hop(c.P, c.to, 25, 0.24); sfx('leap', 1.1, 0.6);
    yield 0.03; k.cut(c.V, 'strike', 0.06); k.go(c.V, c.x + 14, 0.06, k.eIn); yield 0.06; k.shake(2.5); k.kick(-3, 2); k.puff(x - 6, -60, true); k.puff(x + 6, 50, true); k.spark(x, -12, 9, PI + 0.8, 1.6, 230); sfx('door_burst', 1.25, 0.6); sfx('stone', 0.9, 0.8); yield 0.03; on(c, 0.12); yield 0.13;
  }
  TURN.S.vault = vault; TURN.F.vaultf = vault;

  HF.turned = wrap(HF.turned, function* (c) {
    yield* pick(TURN, 'turn', c.res.real, function (id) { return !/^vault/.test(id) || c.res.when !== 'hips' && c.x > -40; })(c); c.res.health(); close(c);
  });

  // ================================================================== REACH: he has put all of himself into it
  // the page of a big blow; W wins it. Behind it the two of them go home
  function page(c, W, L, y, dir, sec) { H.stamp(c.S, W, L.x, y, sec || (W === c.V ? 0.11 : 0.13), 2.2, dir); c.res.health(); L.white = 40; L.hurt = 0.14; HM.buzz(W === c.V ? [50] : [24]); home(c); }
  function heavy(c, L, x, y, r, dir, blood) { var k = c.k; H.star(c.S, x, y, r, dir, true); k.shake(7); k.kick(M.cos(dir) * 7, M.sin(dir) * 5); k.blood(x, y, blood || 9, dir); sfx('hit', 0.75, 1); sfx('cut_big', 0.8, 1); }
  // his knee, his hand on the ground, his breath: what is left of him when it is over
  function* sinks(c, dist, sec) { var k = c.k, V = c.V; k.halt(V); V.y = 0; V.airborne = false; k.play(V, 'crouchland', sec, 0, 3); k.go(V, V.x + dist, sec, k.eOut); V.skid = sec; k.puff(V.x, -40, true); k.shake(3); sfx('land', 0.6, 0.9); yield sec; }

  // It is so deep in the road that it does not come out again. You walk up his blade and put your foot in his face
  REACH.S.stuck = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x, i; look(c.S, 1.5, x + 18, 9); k.play(V, 'axe', 0.1, 0, 1); k.lift(V, -16, 0.09); yield 0.09; k.cut(V, 'strike', 0.09); k.lift(V, 0, 0.09, k.eIn); k.go(V, x + 33, 0.09, k.eIn); V.trail = 0.1; k.play(P, 'sway', 0.12, 0, 1); k.go(P, x - 13, 0.1, k.eOut); sfx('whoosh_s', 0.5, 1); yield 0.09;
    V.y = 0; V.airborne = false; H.broken(c.S, x + 3, 54, 30); H.star(c.S, x + 3, -3, 34, -PI / 2); k.puff(x - 12, -90, true); k.puff(x + 12, 90, true); k.shake(8); k.kick(0, 8); k.hold(0.06); sfx('door_burst', 0.6, 1); sfx('stone', 0.6, 1); yield 0.04; for (i = 0; i < 2; i++) { k.go(V, V.x + (i ? -2 : 3), 0.05); V.hurt = 0.05; k.spark(x + 5, -3, 4, -PI / 2, 1.2, 120); sfx('clash_s', 0.5 + i * 0.1, 0.6); yield 0.055; }
    k.play(P, 'leap', 0.06, 1, 2); P.trail = 0.2; k.hop(P, x + 9, 9, 0.1, -13); sfx('leap', 1.1, 0.8); yield 0.1; k.halt(P); P.y = -13; k.spark(x + 8, -13, 5, -PI / 2, 1.4, 150); k.cut(P, 'kickoff', 0.08); k.go(P, V.x - 15, 0.08, k.eIn); k.lift(P, -22, 0.08); yield 0.08;
    page(c, P, V, -46, -0.3); yield 0.04; heavy(c, V, V.x - 5, -46, 40, -0.3); k.play(V, 'bentback', 0.24, 0, 2); k.go(V, V.x + 26, 0.3, k.eOut); V.skid = 0.3; k.play(P, 'flip', 0.28, 1, 5); k.hop(P, P.x - 14, 18, 0.28); look(c.S, 1.5, (P.x + V.x) / 2 + 12, 8); yield 0.27; yield* sinks(c, 5, 0.12);
  };
  // You throw his blade up, and there is nothing in front of him any more. Once round, all of it
  REACH.S.open = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x; k.cut(V, 'strike', 0.13); k.go(V, x + 36, 0.13, k.eIn); V.trail = 0.13; sfx('whoosh_s', 0.6, 1); yield 0.12; k.cut(P, 'parry', 0); H.star(c.S, x + 15, -38, 34, -PI / 2); k.spark(x + 15, -38, 22, -PI / 2, 2.4, 300); k.hold(0.09); k.shake(5); k.kick(0, -5); sfx('parry', 0.7, 1); sfx('clash', 1, 1); yield 0.03;
    k.play(V, 'swept', 0.16); k.go(V, x + 41, 0.16, k.eOut); sfx('guard_break', 1, 0.8); k.play(P, 'whirl', 0.17, 2, 7); k.go(P, x + 14, 0.17, k.eIO); P.trail = 0.17; look(c.S, 1.55, x + 26, 12); sfx('whoosh_f', 0.9, 1); yield 0.15; k.cut(P, 'slash2', 0.06); yield 0.06; k.lune(P, 1, 44, 1);
    page(c, P, V, -30, 0); yield 0.04; heavy(c, V, V.x - 6, -30, 44, 0, 12); k.line(P.x - 6, -22, V.x + 46, -36, 4, 0.16, 23); k.play(V, 'launch', 0.3); V.trail = 0.3; k.hop(V, V.x + 40, 20, 0.32); k.play(P, 'iai', 0.4, 2, 2); P.skid = 0.2; k.go(P, P.x + 9, 0.3, k.eOut); look(c.S, 1.5, (P.x + V.x) / 2 + 24, 9); yield 0.32; yield* sinks(c, 12, 0.18);
  };
  // He comes as long as he is, and you are already under him. Behind him it goes across the backs of his knees
  REACH.F.beneath = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x, i; k.play(V, 'sprint'); k.go(V, x + 46, 0.09, k.eIn); yield 0.07; k.cut(V, 'thrust', 0.09); k.go(V, x - 2, 0.2, k.eOut); V.trail = 0.2; sfx('whoosh_s', 0.7, 1); k.play(P, 'slide', 0.3, 0, 2); k.go(P, x + 40, 0.26, k.eLin); c.S.st.top = 'p'; look(c.S, 1.5, x + 22, 8); yield 0.08; H.star(c.S, x + 12, -27, 20, PI); for (i = 0; i < 4; i++) { k.spark(P.x + 2, -1, 5, PI + 0.4, 0.7, 210); k.spark(P.x, -24, 4, PI + 0.3, 0.5, 240); yield 0.04; }
    P.flip = true; k.play(P, 'low', 0.06, 0, 0); P.skid = 0.1; yield 0.05; k.cut(P, 'slash2', 0.08); k.go(P, V.x + 27, 0.08, k.eIn); yield 0.08; k.slash(V.x + 6, -14, 40, PI, -1, 11, 0.4, 1);
    page(c, P, V, -16, PI); yield 0.04; heavy(c, V, V.x + 4, -16, 40, PI, 12); V.flip = true; k.play(V, 'stagger', 0.24, 0, 3); k.go(V, V.x - 26, 0.28, k.eOut); V.skid = 0.28; k.play(P, 'skid', 0.2); k.go(P, P.x + 8, 0.2, k.eOut); look(c.S, 1.5, (P.x + V.x) / 2, 8); yield 0.26; yield* sinks(c, -6, 0.24);
  };
  // One line each. Nothing has happened. Then it has
  REACH.F.line = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x, y = V.x; k.play(P, 'iai', 0.12, 0, 0); k.go(P, x - 5, 0.12); k.play(V, 'dash', 0.1); k.go(V, x + 44, 0.12, k.eIn); look(c.S, 1.5, x + 26, 10); yield 0.12; k.cut(V, 'slash2', 0.06); k.cut(P, 'iai', 0.05); sfx('dash', 1, 1); P.trail = V.trail = 0.14; k.go(P, x + 62, 0.11, k.eLin); k.go(V, x + 4, 0.12, k.eOut); y = x + 26; yield 0.1;
    k.line(x - 34, -24, x + 96, -34, 3, 0.2, 23); k.hold(0.05); sfx('cut_big', 1.2, 1); k.play(P, 'iai', 0.3, 2, 2); P.skid = 0.2; k.go(P, P.x + 5, 0.2, k.eOut); k.play(V, 'slash2', 0.3, 3, 4); look(c.S, 1.5, x + 34, 7); yield 0.2; sfx('sheathe', 1.2, 0.8); yield 0.06;
    page(c, P, V, -34, PI, 0.17); yield 0.04; heavy(c, V, V.x, -34, 48, PI + 0.4, 16); k.play(V, 'gutted', 0.2, 0, 2); k.go(V, V.x - 10, 0.24, k.eOut); k.play(P, 'regard', 0.3, 0, 1); look(c.S, 1.5, (P.x + V.x) / 2, 8); yield 0.2; yield* sinks(c, -6, 0.2);
  };
  // He runs into what you left there. You come out of the sky, both feet and the sword, on to his shoulders
  REACH.G.sky = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x; k.cut(P, 'feint', 0.14); k.play(V, 'dash', 0.08); yield 0.06; k.hole(P, S2, 0.34); k.play(P, 'leap', 0.06, 1, 2); P.trail = 0.3; k.lift(P, -92, 0.22, k.eOut); k.go(P, x + 6, 0.3, k.eLin); sfx('leap', 0.9, 1); k.puff(x, -60, true); look(c.S, 1.25, x + 14, 10); k.cut(V, 'bigboot', 0.13); k.go(V, x + 22, 0.13, k.eIn); yield 0.13; k.shake(3); sfx('whoosh_f', 0.6, 1); k.go(V, x + 10, 0.2, k.eOut); V.skid = 0.2; yield 0.08; k.play(V, 'sway', 0.2, 2, 3); k.play(P, 'air'); k.ts(0.35); yield 0.03; k.ts(1);
    k.cut(P, 'aerial', 0.11); k.go(P, V.x - 7, 0.11, k.eIn); k.lift(P, -30, 0.11, k.eIn); yield 0.11; k.line(P.x, -120, V.x, -40, 4, 0.16, 23); page(c, P, V, -44, PI / 2); yield 0.04; heavy(c, V, V.x, -40, 46, PI / 2, 10); k.play(V, 'slam', 0.22, 1, 4); V.y = 0; H.broken(c.S, V.x - 6, 50, 24); k.kick(0, 8); sfx('slam', 0.6, 1); k.play(P, 'flip', 0.3, 1, 5); k.hop(P, V.x - 48, 24, 0.32); P.flip = false; look(c.S, 1.5, V.x - 20, 9); yield 0.33; k.play(P, 'land', 0.16); yield* sinks(c, 3, 0.16);
  };
  // His shoulder finds nothing. You go up his chest instead, over his head, and open him on the way down
  REACH.G.stair = function* (c) {
    var k = c.k, P = c.P, V = c.V, x = c.x; k.play(P, 'tell_F', 0.1, 0, 2); k.cut(V, 'pommel', 0.13); k.go(V, x + 26, 0.13, k.eIn); V.trail = 0.13; sfx('whoosh_s', 0.7, 1); yield 0.08; k.play(P, 'leap', 0.05, 1, 2); k.hop(P, x + 8, 5, 0.08, -24); sfx('leap', 1.2, 0.8); yield 0.08; k.halt(P); P.y = -24; k.play(P, 'kickoff', 0.1, 1, 3); k.play(V, 'hit', 0.2, 0, 1); V.hurt = 0.1; H.tap(c.S, V, V.x - 6, -36, 1); look(c.S, 1.25, x + 28, 9); yield 0.04;
    k.go(V, x + 14, 0.24, k.eOut); k.play(P, 'flip', 0.24, 1, 4); k.lift(P, -80, 0.2, k.eOut); k.go(P, x + 44, 0.26, k.eLin); P.trail = 0.3; yield 0.2; P.flip = true; k.cut(P, 'spincut', 0.1); k.lift(P, -10, 0.1, k.eIn); k.go(P, V.x + 22, 0.1, k.eIn); yield 0.1; k.slash(V.x + 4, -30, 44, PI, 1, 12, 0.6, 1);
    page(c, P, V, -32, PI + 0.3); yield 0.04; heavy(c, V, V.x + 3, -32, 44, PI + 0.3, 12); P.y = 0; P.airborne = false; k.play(P, 'crouchland', 0.2, 1, 3); P.skid = 0.2; k.go(P, P.x + 12, 0.22, k.eOut); k.play(V, 'stagger', 0.24, 0, 3); k.go(V, V.x - 24, 0.28, k.eOut); look(c.S, 1.5, (P.x + V.x) / 2, 8); yield 0.26; yield* sinks(c, -5, 0.22);
  };

  HF.reach = wrap(HF.reach, function* (c) { look(c.S, 1.55, c.x + 34); try { yield* pick(REACH, 'reach', c.res.real)(c); } finally { rest(c); } });

  // ================================================================== HIT: he has you, and he does not do it by half
  // what you tried, too late or the wrong thing, and his blow coming through it. -> he is there
  function* comes(c, clip, gap, lead) { var k = c.k, r = c.res, l = r.when === 'blow' || !r.k ? c.lead : lead || 0.13; if (r.k) k.cut(c.P, r.k === 'G' ? 'parry' : OWN[r.k], r.k === 'G' ? 0 : l + 0.07); k.cut(c.V, clip, l); k.go(c.V, c.x + gap, l, k.eIn); c.V.trail = l; sfx('whoosh_s', 0.7, 1); yield l; c.S.st.top = 'r'; }
  function wound(c, y, r, dir) { heavy(c, c.P, c.P.x, y, r, dir, 13); k_(c).go(c.V, c.V.x - 6, 0.12, k_(c).eOut); sfx('deathblow', 0.9, 0.8); }
  function k_(c) { return c.k; }
  // through the air to the left, and what the ground does to you
  function* flies(c, dist, h, sec, clip) { var k = c.k, P = c.P; H.fly(c.S, P, -1, dist, h, sec, clip || 'launch'); look(c.S, 1.5, P.x - dist + 32, 13); k.play(c.V, 'stalk'); k.go(c.V, P.x - dist * 0.6 + 46, sec + 0.25, k.eIO); yield sec; }
  function* lies(c, slip, sec, v) { var k = c.k, P = c.P; H.down(c.S, P, v || 0.5); P.flip = false; look(c.S, 1.5, P.x - slip + 34, 12); k.play(P, 'tumble', sec, 1, 4); k.go(P, P.x - slip, sec, k.eOut); P.skid = sec; k.blood(P.x + 6, -4, 4, -PI / 2); yield sec; }
  function* up(c, sec) { var k = c.k; if (c.res.over) { yield sec; return; } k.play(c.P, 'rise', sec, 0, 3); k.play(c.V, 'stalk'); k.go(c.V, c.P.x + GAP, sec, k.eOut); H.step(c.S, c.V, 0.8); look(c.S, 1.55, c.P.x + EYE, 8); yield sec; }

  // straight down. The ground comes up to meet you, and gives you back
  HIT.S.cleave = function* (c) {
    var k = c.k, P = c.P; yield* comes(c, 'strike', 33); page(c, c.V, P, -20, PI / 2); yield 0.03; P.flip = false; k.play(P, 'slam', 0.1, 1, 1); wound(c, -14, 46, PI / 2); H.broken(c.S, P.x, 50, 26); k.kick(0, 9); sfx('slam', 0.6, 1); yield 0.1; k.play(P, 'undone', 0.24, 1, 2); k.hop(P, P.x - 34, 25, 0.26); look(c.S, 1.5, P.x - 2, 10); k.play(c.V, 'stalk'); k.go(c.V, c.V.x - 18, 0.5, k.eLin); yield 0.26; yield* lies(c, 14, 0.16, 0.4); yield* up(c, 0.16);
  };
  // the first one only turns you round. The second one was the blow
  HIT.S.twice = function* (c) {
    var k = c.k, P = c.P; yield* comes(c, 'slash2', 38); H.tap(c.S, P, P.x, -28, -1); k.blood(P.x, -28, 7, PI + 0.4); c.res.health(); k.play(P, 'twisted', 0.13); k.go(P, P.x - 9, 0.13, k.eOut); yield 0.05; k.cut(c.V, 'spin', 0.13); k.go(c.V, P.x + 24, 0.13, k.eIn); sfx('whoosh_f', 0.6, 1); yield 0.13;
    page(c, c.V, P, -26, PI); yield 0.03; k.slash(P.x + 6, -26, 46, PI, 1, 13, 0.4, 1); wound(c, -26, 46, PI + 0.2); yield* flies(c, 60, 21, 0.27, 'flung'); yield* H.onHand(c.S, P, -1, 22); P.flip = false; yield* up(c, 0.10);
  };
  // in, and it stays in while he runs. Then he takes you off it with his foot
  HIT.F.through = function* (c) {
    var k = c.k, P = c.P, i; yield* comes(c, 'thrust', 32); H.tap(c.S, P, P.x, -22, -1, true); k.blood(P.x - 4, -22, 9, PI); c.res.health(); k.line(P.x + 20, -24, P.x - 52, -22, 3, 0.14, 23); k.play(P, 'gutted', 0.1, 0, 2); yield 0.05; k.go(P, P.x - 40, 0.2, k.eIn); k.go(c.V, c.V.x - 40, 0.2, k.eIn); look(c.S, 1.55, P.x - 14, 7); P.hurt = 0.26;
    for (i = 0; i < 4; i++) { k.spark(P.x + 4, -1, 5, -0.5, 0.7, 200); k.puff(P.x, 30, i & 1); if (i & 1) { H.step(c.S, c.V, 0.9); k.blood(P.x, -20, 3, -0.4); } yield 0.05; } k.cut(c.V, 'bigboot', 0.09); yield 0.09; page(c, c.V, P, -22, PI); yield 0.03; wound(c, -22, 44, PI); sfx('kick', 0.6, 1); yield* flies(c, 52, 11, 0.22, 'undone'); yield* lies(c, 20, 0.16, 0.6); yield* up(c, 0.11);
  };
  // your feet first. You are still in the air when the other foot comes
  HIT.F.sweep = function* (c) {
    var k = c.k, P = c.P; yield* comes(c, 'low', 34); k.slash(P.x + 4, -7, 34, PI, 1, 8, 0.4, 1); H.tap(c.S, P, P.x, -8, -1); c.res.health(); k.play(P, 'undone', 0.3, 0, 0); k.halt(P); k.lift(P, -21, 0.12, k.eOut); sfx('whoosh_f', 1, 0.8); yield 0.08; k.cut(c.V, 'punt', 0.12); k.go(c.V, P.x + 17, 0.12, k.eIn); yield 0.12;
    page(c, c.V, P, P.y - 16, PI - 0.2); yield 0.03; wound(c, P.y - 14, 48, PI + 0.3); sfx('kick', 0.5, 1); P.trail = 0.3; yield* flies(c, 66, 18, 0.27, 'flung'); H.broken(c.S, P.x, 26, 12); yield* lies(c, 26, 0.18, 0.8); yield* up(c, 0.12);
  };
  // the hilt in your belly, his knee under your chin, and both fists when you come down
  HIT.G.three = function* (c) {
    var k = c.k, P = c.P; yield* comes(c, 'pommel', 28); H.tap(c.S, P, P.x + 4, -20, -1); c.res.health(); k.play(P, 'gutted', 0.14, 0, 2); k.go(P, P.x - 5, 0.08); yield 0.06; k.cut(c.V, 'knee', 0.09); k.go(c.V, P.x + 17, 0.09, k.eIn); yield 0.09; H.tap(c.S, P, P.x, -32, -1, true); k.kick(0, -7); k.play(P, 'bentback', 0.1, 1, 1); k.halt(P); k.lift(P, -20, 0.12, k.eOut); k.blood(P.x, -36, 6, -PI / 2); yield 0.05; k.cut(c.V, 'axe', 0.1); yield 0.1;
    page(c, c.V, P, P.y - 18, PI / 2); yield 0.03; k.halt(P); P.y = 0; P.airborne = false; k.play(P, 'slam', 0.12, 1, 1); wound(c, -12, 48, PI / 2); H.broken(c.S, P.x, 58, 30); k.kick(0, 9); sfx('slam', 0.5, 1); sfx('door_burst', 0.8, 0.8); yield 0.09; k.play(P, 'slam', 0.2, 2, 4); k.go(P, P.x - 22, 0.2, k.eOut); P.skid = 0.2; look(c.S, 1.5, P.x + 14, 10); yield 0.16; yield* up(c, 0.13);
  };
  // he has your sword arm, and with it he has you. Up, over, down, and away with you
  HIT.G.rag = function* (c) {
    var k = c.k, P = c.P, V = c.V, u0; yield* comes(c, 'catch', 26); H.tap(c.S, P, P.x + 8, -28, -1); c.res.health(); k.play(P, 'caught', 0.1, 0, 2); k.halt(V); k.go(P, V.x - 21, 0.06); yield 0.05; k.play(V, 'heave', 0.24, 0, 2); k.play(P, 'undone', 0.24, 0, 1); k.halt(P); P.airborne = true; P.trail = 0.3; sfx('whoosh_f', 0.6, 1); u0 = V.x; look(c.S, 1.25, u0, 10);
    yield* H.run(0.17, function (u) { var a = u * PI * 0.62; P.x = P.px = u0 - M.cos(a) * 30; P.y = -12 - M.sin(a) * 58; }); yield* H.run(0.11, function (u) { var a = (1 - u * u) * PI * 0.62; P.x = P.px = u0 - M.cos(a) * 34; P.y = -M.sin(a) * 66 - 12 * (1 - u); }); P.y = 0; P.airborne = false; k.play(P, 'slam', 0.1, 1, 1);
    page(c, V, P, -10, PI / 2); yield 0.03; wound(c, -10, 50, PI / 2); H.broken(c.S, P.x, 56, 32); k.kick(0, 10); sfx('slam', 0.5, 1); sfx('door_burst', 0.7, 0.8); yield 0.1; k.play(P, 'undone', 0.2, 1, 2); k.hop(P, P.x - 26, 14, 0.18); look(c.S, 1.5, P.x + 6, 11); yield 0.18; yield* lies(c, 14, 0.11, 0.4); yield* up(c, 0.11);
  };
  // the two kinds lend each other one: so there are three for each
  HIT.S.sweep = HIT.F.sweep; HIT.G.twice = HIT.S.twice; HIT.F.three = HIT.G.three;

  HF.hit = wrap(HF.hit, function* (c) { look(c.S, 1.55, c.x + 36); try { yield* pick(HIT, 'hit', c.res.real)(c); } finally { rest(c); } });

  // on their feet, whatever broke
  function rest(c) { var S = c.S; S.st.wild = null; c.k.ts(1); c.k.halt(c.P); c.k.halt(c.V); [c.P, c.V].forEach(function (a) { a.y = 0; a.airborne = a.hidden = a.sink = false; a.land = ''; a.trail = 0; }); S.mid = (c.P.x + c.V.x) / 2; S.st.cam.punch = 0; if (S.marks) S.marks.forEach(function (m) { m.at -= 0.6; }); }      // and the broken ground lies down before his weight goes again
  // bare hands are somebody else's; and nobody is left in the air when a movement breaks
  function wrap(old, mine) { return function* (S, sc, res) { if (sc.def.bare) { yield* old(S, sc, res); return; } moving = true; try { yield* mine(cast(S, sc, res)); } finally { moving = false; } }; }
  HF.sword = { TURN: TURN, REACH: REACH, HIT: HIT };      // for the film, and for whoever wants one of them
})(globalThis.RIVAL = globalThis.RIVAL || {});
