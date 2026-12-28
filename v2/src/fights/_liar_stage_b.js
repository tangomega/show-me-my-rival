// SHOW ME MY RIVAL 2.0 - the liar's rooms III and IV.
// III night: he is a hole cut in the night. The morning of his first room shines through him and lies on the ground. In
//     every lit window stands you, a beat behind you. Three large windows a side are the three kinds: what you landed stands
//     there in its blow, what he landed is a hole like him. The moon is an eye, and it opens.
// IV  behind the scenery: he hangs on strings, by hands and shoulders. Behind him the rail with the spare ones.
(function (R) {
  'use strict';
  var LS = R.LiarStage, M = Math, KS = ['S', 'G', 'F']; if (!LS || !LS.room || !R.Beats) return;
  var YOU = LS.YOU, HE = LS.HE, GONE = H({ b: null }, 999);
  function Y(p, x) { return LS.P(p, x, 1); }
  function H(p, x) { return LS.P(p, x, -1); }
  function ears(api) { return function (n, v, p) { api.sfx(n, { vol: v || 1, pitch: p || 1 }); }; }
  function body(p) { return R.Beats.body(p, 'rival'); }
  function dir(a) { a *= M.PI / 180; return [M.cos(a), M.sin(a)]; }
  function mix(p, o) { var q = {}, k; for (k in p) q[k] = p[k]; for (k in o) q[k] = o[k]; return q; }
  function clamp(u) { return u < 0 ? 0 : u > 1 ? 1 : u; }
  function since(S, who) { return S.hit && S.hit.who === who ? S.t - S.hit.t : 99; }
  function tick(S) { return M.floor(S.t * 12) / 12; }
  function rest(dr) { return !dr.k && !dr.raw; }
  function wide(p, dr, gap) { return dr.raw ? p : mix(p, { x: p.x + gap / 2 * M.max(-1, M.min(1, p.x / 30)) }); }      // where the lock puts him
  // his outline as polygons in one colour, moved by f(x, y)
  function part(d, bs, c, f, m) { for (var i = 0, j, q, a, p; i < bs.length; i++) if (bs[i].k === 'poly' && (m ? bs[i].c === 'mask' : bs[i].c === 'ink' || bs[i].c === 'red')) { for (p = bs[i].p, q = [], j = 0; j < p.length; j += 2) { a = f ? f(p[j], p[j + 1]) : [p[j], p[j + 1]]; q.push(a[0], a[1]); } d.poly(q, c); } }
  var shape = part;
  function face(d, bs, f) { part(d, bs, 'ink', f, 1); }
  // a whole second Rival, for the spare ones
  function spareBody(d, p, c) { var b = body(p), i, s; shape(d, b, c); face(d, b); for (i = 0; i < b.length; i++) { s = b[i]; if (s.k === 'blade') { d.line(s.p[0], s.p[1], s.p[2], s.p[3], 5, 'edge'); d.line(s.p[0], s.p[1], s.p[2], s.p[3], 2.4, 'blade'); } } return b; }
  // a pose written as a row: torso, hip, arms, blade, feet, cloth, and the rest by name
  function pose(t, y, af, ab, b, lf, lb, c, o) { return mix({ t: t, y: y, af: af, ab: ab, b: b, lf: lf, lb: lb, c: c === undefined ? -100 : c }, o); }
  // the three kinds as he or you would throw them: drawn back, and landed
  var WIND = { S: pose(98, 43, [100,140], 'grip', 135, [14,0], [-16,0], -120), G: { t: 94, y: 42, af: [-35,60], ab: 'grip', b: 96, lf: [12,0], lb: [-16,0] }, F: pose(66, 37, [-120,-160], [-20,10], -165, [18,0], [-18,0], -140, { tw: 0.4 }) };
  var LAND = { S: pose(58, 36, [-15,-30], 'grip', -28, [24,0], [-22,2], 165, { tw: 0.7, sw: -150, cl: 1.3 }), G: pose(72, 40, [-10,20], 'grip', 88, [22,0], [-20,0], 170, { tw: 0.4, cl: 1.2 }), F: pose(48, 34, [-5,5], [-150,-170], 2, [28,0], [-26,3], 178, { tw: 0.6, cl: 1.4 }) };
  function nod(p, h) { return mix(p, { h: h }); }
  function still(p) { return mix(p, { sw: 0 }); }
  // ================================================================ III: the night
  var BIG = [-119,-100,-81,67,86,105];
  var WIN = [[-112,72], [-92,72], [-112,44], [-92,44], [-112,16], [-92,16], [-24,52], [-6,34], [12,52], [-20,18], [14,20], [86,72], [106,72], [86,44], [106,44], [106,16]], OFF = [6,13,2,9,11,4,15,0,8,12,5,1,10,3,14,7];
  function far3(S) { return clamp(1 - S.hp.r); }
  function past(S, ago) { var L = S.mem.log || [], i = L.length - 1; while (i > 0 && L[i].t > S.t - ago) i--; return L[i] ? L[i].p : null; }
  // you, small and black, behind a pane. look: turned to the one who holds the phone
  function little(d, S, x, y, s, i, kind) {
    var look = S.pick && !kind ? S.t - S.pickT > (i % 5) * 0.06 : false, m = S.mem, p = kind ? LAND[kind] : past(S, 0.42 + (i % 3) * 0.12), a, dn = 0, l;
    if (m.fall !== undefined && S.t > m.fall + 0.09 * i) { d.poly([x - 5 * s, y, x + 5 * s, y, x + 4 * s, y + 3 * s, x - 3 * s, y + 4 * s], 'ink'); return; }      // a beat after you, each of them
    if (since(S, 'p') > 0.3 + i * 0.03 && since(S, 'p') < 0.9 + i * 0.03) dn = 4 * s;
    if (look) { d.poly([x - 6 * s, y, x + 6 * s, y, x + 5 * s, y + 8 * s, x + 2 * s, y + 10 * s, x - 2 * s, y + 10 * s, x - 5 * s, y + 8 * s], 'ink'); d.disc(x, y + 11 * s, 4.4 * s, 'ink'); d.box(x - 2.6 * s, y + 11 * s, 1.3, 0.8, 'bPane'); d.box(x + 1.4 * s, y + 11 * s, 1.3, 0.8, 'bPane'); return; }
    l = p ? M.max(-3, M.min(4, (84 - p.t) / 9)) * s : 0; y -= dn;
    d.poly([x - 5 * s, y, x + 4 * s, y, x + 3 * s + l, y + 9 * s, x - 3 * s + l, y + 9 * s], 'ink'); d.disc(x + l, y + 11 * s, 3 * s, 'ink'); d.tri(x + l - 1 * s, y + 13.5 * s, x + l - 3 * s, y + 9 * s, x + l - 6 * s, y + 12 * s, 'ink');
    if (p && p.b !== null && p.b !== undefined) { a = dir(p.b); d.line(x + l + 2 * s, y + 6 * s, x + l + 2 * s + a[0] * 8 * s, y + 6 * s + a[1] * 8 * s, 1, 'ink'); }
  }
  function town(d, S) {
    var i, x, y, m = S.mem, g = far3(S), lit = M.ceil(WIN.length * (1 - S.thrown / 7)), got, k, dark = m.dark || 0, t = tick(S), bl = since(S, 'p') < 0.25;
    d.fill('bSky');
    for (i = 0; i < 9; i++) if ((M.floor(t * 1.5) + i * 5) % 11) d.box(-58 + (i * 47) % 118, 126 + (i * 31) % 66, 1.5, 0.8, 'bPane');
    // the moon: a lid that lifts
    var o = m.eye !== undefined ? m.eye : 0.1 + 0.9 * g, mx = 0, my = 152, r = 27, lid = (t % 5.2) > 5.05 ? 0.05 : o, px = S.pick ? { S: -9, G: 0, F: 9 }[S.pick] : M.sin(t * 0.5) * 2, q = [], b = [];
    d.disc(mx, my, r + 1.5, 'bTown'); d.disc(mx, my, r, 'bLid');
    for (i = 0; i <= 12; i++) { x = -r + r * i / 6; k = M.sqrt(M.max(0, r * r - x * x)); q.push(mx + x, my + k * (lid * 1.15 > 1 ? 1 : lid * 1.15)); b.unshift(mx + x, my - k * M.min(1, 0.12 + lid)); }
    d.poly(q.concat(b.slice()), 'bPane');
    if (lid > 0.3) { k = M.min(11, r * lid * 0.75); d.disc(mx + px, my - 4 * (S.pick ? 1.6 : 1) * lid, k, 'ink'); } else d.poly([mx - r, my + 1, mx + r, my + 1, mx + r - 6, my - 4, mx, my - 6, mx - r + 6, my - 4], 'bTown');
    // the houses
    d.box(-130, 0, 72, 132, 'bTown'); d.poly([-130,132,-58,132,-80,152,-130,152], 'bTown'); d.box(-34, 0, 64, 74, 'bTown'); d.poly([-38,74,34,74,-2,94], 'bTown'); d.box(60, 0, 70, 132, 'bTown'); d.poly([60,132,130,132,130,156,100,156], 'bTown');
    for (i = 0; i < WIN.length; i++) { x = WIN[i][0]; y = WIN[i][1]; k = OFF[i] < lit && !bl && dark < 0.1 + (OFF[i] % 4) * 0.25; d.box(x - 6, y, 12, 17, k ? 'bPane' : 'bShut'); if (k) little(d, S, x, y, 1, OFF[i]); }
    for (i = 0; i < 6; i++) {                               // the three kinds: yours over you, his over him, in the order of the buttons
      k = KS[i % 3]; got = S.got && S.got[i < 3 ? 'p' : 'r'][k]; x = BIG[i]; y = 100;
      d.box(x - 8, y - 1, 16, 25, got ? 'blade' : 'bShut'); if (dark > 0.5) continue; d.box(x - 6.5, y + 1, 13, 21, got ? i < 3 ? 'bSun' : 'bShut' : 'bTown');
      if (!got) { d.box(x - 0.5, y + 1, 1, 21, 'bShut'); d.box(x - 6.5, y + 11, 13, 0.5, 'bShut'); } else if (i < 3) little(d, S, x - 1, y + 1, 1.25, 17 + i, k);
      else { d.poly([x - 5, y + 1, x + 4, y + 1, x + 2, y + 11, x - 3, y + 11], 'blade'); d.disc(x - 1, y + 14, 3.6, 'blade'); d.box(x - 4, y + 12, 3, 3.5, 'ink'); }
    }
    if (m.seam !== undefined) for (d.box(m.seam - 0.7, 0, 1.4, 92, 'bDay'), i = 0; i < 9; i++) d.box(m.seam - 4, 6 + i * 10, 8, 1, 'ink');      // where you pulled him shut
  }
  // the night comes apart above him, from the top of the picture down to his head
  function tear(d, x0, g) {
    if (g < 0.03) return; var X = [M.max(44, M.min(74, x0)), 55, 46, 50, 44, 50, 45], Y = [88,112,132,152,174,200,240], a = [], b = [], i, w; for (i = 0; i < 7; i++) { if (Y[i] < 210 - g * 260) continue; w = [0,3,10,9,19,17,32][i] * M.min(1, g + 0.15); a.push(X[i] - w, Y[i]); b.push([X[i] + w + (i % 2) * 2, Y[i] - (i ? 3 : 0)]); }
    d.poly(b.reduceRight(function (o, v) { return o.concat(v); }, a), 'bDay');
  }
  function night(d, S) {
    var m = S.mem, p = m.he, b, x0, g = far3(S), u = m.shut || 0, h = since(S, 'r') < 0.35, i, a, l, t = tick(S), k, c = m.close || 0;
    town(d, S);
    if (c) { x0 = m.cx || 0; k = 14 + (1 - c) * 130; for (i = -1; i < 2; i += 2) { d.poly([x0 + i * k, 240, x0 + i * (k + 3), 120, x0 + i * k, 0, i * 300, 0, i * 300, 240], 'bShut'); for (l = 1; l < 6; l++) d.poly([x0 + i * (k + l * 24), 240, x0 + i * (k + l * 24 + 3), 0, x0 + i * (k + l * 24 + 6), 0], 'bTown'); } }
    d.floor('ink');
    if (!p || p.x > 500) { cutting(d, S); return; }
    b = body(p); x0 = p.x;
    // the light he lets in, on the ground before him
    k = (0.52 + g * 0.14 + (h ? 0.12 : 0)) * (0.98 + 0.02 * M.sin(t * 2)); l = 1 - u; if (l > 0.03) shape(d, b, 'bBeam', function (x, y) { return [x0 + (x - x0) * l * (1 + M.max(0, y) * 0.004) - y * 0.42, -M.max(0, y) * k]; });
    if (!u) {
      a = M.sin(t * 1.3) * 0.05 + (h ? 0.25 : 0);           // what was cut out hangs on behind him by one edge: a flap of night
      if (m.flap !== 0) shape(d, b, 'bFlap', function (x, y) { return [x0 - p.f * (13 + (x - x0) * p.f * (0.72 + a)), y * 0.96]; });
      tear(d, x0, g - 0.18 + (h ? 0.15 : 0));
    } else {
      k = function (x, y) { return [x0 + (x - x0) * (1 - u), y]; }; shape(d, b, 'bDay', k); face(d, b, k); d.box(x0 - 0.8, 3, 1.6, 88, 'bDay');
    }
  }
  function morning(d, S) { var g = far3(S); d.fill('bDay'); d.disc(62, 44 + g * 18, 15 + g * 5, 'bSun'); d.poly([-200,0,-200,34,30,30,60,36,90,29,200,34,200,0], 'bHill'); }
  // the morning behind the night, which stands still when he moves, seen through whatever fn draws (only: just where the picture is white)
  function through(D, S, fn, only) {
    var a = D.layer(function () { D.fill('ink'); fn(); }).slice(), z = D.layer(function () { morning(D, S); }), px = D.px(), w = D.pal.blade, i; for (i = 0; i < px.length; i++) if (a[i] === w && (!only || px[i] === w)) px[i] = z[i];
  }
  // *enter: a line of light runs round him, then the piece falls out
  function cutting(d, S) {
    var c = S.mem.cut, b, a, w, H = d.H, W = d.W, i, y, n, px, u; if (!c) return; b = body(c.p);
    a = d.layer(function () { d.fill('ink'); shape(d, b, 'blade'); }).slice(); w = d.pal.blade; px = d.px();
    for (i = W, y = 1; y < H - 1; y++) for (n = 0; n < W; n++, i++) { if (a[i] !== w) continue; u = a[i - 1] !== w || a[i + 1] !== w || a[i - W] !== w || a[i + W] !== w; if (u && (n - d.X(c.p.x) < 0 ? y > d.Y(95 * c.u) : y > d.Y(95 * (c.u - 1)))) px[i] = d.pal.bDay; }
    a = c.u < 1 ? [c.p.x - 7, 95 * c.u] : [c.p.x + 9, 95 * (2 - c.u)]; if (c.u < 2) { d.poly([a[0] - 4, a[1], a[0], a[1] + 4, a[0] + 4, a[1], a[0], a[1] - 4], 'blade'); }
  }
  function nightFell(d, S) { var n = S.mem.blind; night(d, S); if (n) { d.box(-140, 0, 280, n, 'eve3'); d.box(-140, n, 280, 3, 'bFlap'); d.floor('ink'); } }
  LS.room(3, {
    pal: { bSky: '#6e8ab4', bTown: '#4c6490', bShut: '#364a70', bPane: '#efe0ac', bLid: '#94a9c8', bDay: '#fffbee', bSun: '#ffd25e', bHill: '#bfd6b2', bBeam: '#f0dfa6', bFlap: '#23314f' },
    back: nightFell,
    pose: function (dr, S) {
      var m = S.mem, L = m.log || (m.log = []); L.push({ t: S.t, p: dr.you }); if (L.length > 40) L.shift(); m.he = wide(dr.he, dr, 42);
      if (m.shut) return mix(dr, { he: mix(dr.he, { x: 999 }) }); return dr;
    },
    over: function (D, o, S) {
      var c = S.mem.slash, z = S.mem.piece; if (o.he.chest[0] < 500) through(D, S, function () { shape(D, o.he, 'blade'); }, 1);
      if (z) shape(D, body(z.p), 'bFlap', function (x, y) { return [x - z.u * y * 0.35, y * (1 - z.u * 1.35)]; });
      if (c) through(D, S, function () { D.poly(c, 'blade'); });
    },
    enter: function* (sc, S, api) {
      var pic = api.pic.bind(null, sc), snd = ears(api);
      var m = S.mem, you = Y(YOU.ready, -62), p = H(HE.ready, 62), i; m.eye = 0; m.dark = 1;
      for (i = 0; i < 4; i++) { m.blind = [190,120,40,0][i]; snd('step', 0.4, 0.8); yield* pic(you, GONE, [0.2,0.1,0.1,0.4][i]); }      // night is let down over the evening like a blind
      m.dark = 0.4; snd('tick', 1, 0.8); yield* pic(you, GONE, 0.18); m.dark = 0; snd('tick', 1, 1.1); yield* pic(you, GONE, 0.45);
      m.cut = { p: p, u: 0 }; snd('whoosh_f', 0.5, 0.7);
      for (i = 1; i <= 8; i++) { m.cut.u = i / 4; yield* pic(you, GONE, i === 4 ? 0.22 : 0.09); }      // up his front, down his back
      yield* pic(you, GONE, 0.4);
      m.cut = null; m.flap = 0; m.piece = { p: p, u: 0.1 }; snd('guard_break', 0.5, 0.7); yield* pic(you, p, 0.14);
      m.piece.u = 0.45; yield* pic(you, p, 0.08); m.piece.u = 1; snd('step'); api.shake(2, 0.12); yield* pic(you, p, 0.5);
      m.eye = 0.35; m.piece.u = 1.25; yield* pic(you, p, 0.35); m.piece = null; m.eye = undefined; m.flap = 1;
    },
    wrapped: function* (sc, res, S, api) {
      var pic = api.pic.bind(null, sc), snd = ears(api);
      var m = S.mem, a = res.p.k, b = res.r.k, i, C2 = { x: 4, y: 56, z: 0.9 };
      if (res.won === 'r') {                                // the night closes on you, and he opens in it: through you
        yield* pic(Y(WIND[a], -42), H(WIND[b], 44), 0.42);
        yield* pic(Y(still(LAND[a]), -26), H(WIND[b], 40), 0.16);
        for (i = 1; i < 4; i++) { m.shut = [0,0.45,0.8,1][i]; m.dark = i / 3; if (i > 1) m.eye = 0; snd('tick', 1, 1.2 - i * 0.2); yield* pic(Y(still(LAND[a]), -24), H(WIND[b], 40), i === 3 ? 0.4 : 0.1); }      // you hit where he was. The hole is shut
        m.cx = -20; for (i = 1; i < 5; i++) { m.close = [0,0.45,0.7,0.86,1][i]; snd('step', 0.5, 0.7); yield* pic(Y(YOU.ready, -20), H(WIND[b], 400), [0,0.16,0.12,0.12,0.6][i]); }
        m.slash = { S: [-150,172,-146,178,20,66,130,-14,124,-20,-26,52], G: [-24,230,-12,230,-8,60,-14,-40,-28,-40,-34,60], F: [140,34,140,40,-10,74,-150,92,-150,86,-24,58] }[b];
        api.hit(); yield* pic(Y(YOU.hit, -22), H(WIND[b], 400), 0.3);
        m.slash = null; m.close = 0; m.shut = 0; m.dark = 0; m.eye = 1; yield* pic(Y(HE.knee, -30), H(still(LAND[b]), 34), 0.5);
        m.fall = S.t; snd('step', 0.6); for (i = 0; i < 5; i++) { yield* pic(Y(HE.knee, -30), H(HE.ready, 40), 0.26); snd('step', 0.5, 1.1 + i * 0.06); }      // and then every one of you
        m.fall = undefined; m.eye = undefined; yield* pic(Y(YOU.ready, -58), H(HE.ready, 58), 0.3);
      } else {                                              // you go up to the hole, take the night by its edge and draw it shut
        var hold = pose(82, 42, [2,18], [-120,-90], null, [17,0], [-15,0], -120, { b2: -84 }), pull = pose(106, 40, [-20,20], [-130,-100], null, [20,0], [-18,0], 10, { h: 8, b2: -110, cl: 1.2 });
        yield* pic(Y(WIND[a], -42), H(WIND[b], 46), 0.42);
        yield* pic(Y(LAND[a], -8), H(still(WIND[b]), 46), 0.14, null, { lines: 1 }, 'you');
        yield* pic(Y(hold, 6), H(HE.held, 40), 0.6, C2, 0, 'you');
        m.shut = 0.12; yield* pic(Y(hold, 8), H(HE.held, 40), 0.3, C2, 0, 'you'); m.shut = 0.4; snd('whoosh_f', 0.6, 0.6); yield* pic(Y(pull, 14), H(HE.held, 40), 0.1, C2, 0, 'you');
        m.shut = 1; m.eye = 1; api.hit(); yield* pic(Y(pull, 18), H(HE.held, 40), 0.32, C2, { shake: [3,0] }, 'you');
        m.shut = 1; m.seam = 40; yield* pic(Y(YOU.ready, 2), H(HE.held, 400), 0.9, LS.CAM, 0, 'you');      // nobody there
        m.seam = undefined; m.shut = 0.75; snd('guard_break', 0.5, 1.3); yield* pic(Y(YOU.ready, -8), H(HE.torn, 40), 0.12);
        m.shut = 0; yield* pic(Y(YOU.ready, -30), H(HE.torn, 42), 0.3); yield* pic(Y(YOU.ready, -40), H(HE.knee, 48), 0.6); m.seam = 40; m.eye = undefined;
      }
      m.shut = 0;
    }
  });
  // ================================================================ IV: behind the scenery
  var RAIL = 197, SLOT = [-108,-68,-28,12,52,92], NEXT = [3,5,2,1,0];      // slot 4 is his
  // a spare one: a coat on two hooks by its shoulders, the head fallen on the chest. up: it has lifted it
  function spare(d, x, sw, up, look, c, drop) {
    var y = RAIL - 12 - (drop || 0), s = sw * 7, i; for (i = -1; i < 2; i += 2) d.line(x + i * 8, RAIL, x + i * 9 + s * 0.2, y - 12, 1, 'ink');
    for (i = -1; i < 2; i += 2) { d.poly([x + i * 9 + s * 0.2, y - 12, x + i * 15 + s * 0.6, y - 34, x + i * 14 + s * 1.3, y - 60, x + i * 10 + s * 1.3, y - 60, x + i * 10 + s * 0.5, y - 34, x + i * 5, y - 18], c); d.poly([x + i * 1.5 + s * 0.8, y - 56, x + i * 7 + s * 0.8, y - 56, x + i * 5 + s * 1.3, y - 88, x + i * 2 + s * 1.3, y - 88], c); }
    d.poly([x - 10 + s * 0.2, y - 11, x + 10 + s * 0.2, y - 11, x + 6 + s * 0.6, y - 40, x + 9 + s, y - 70, x + s, y - 62, x - 9 + s, y - 70, x - 6 + s * 0.6, y - 40], c);
    if (up) { d.disc(x + s * 0.2, y - 5, 8, c); d.poly([x - 5 + look, y, x + 5 + look, y, x + 4 + look, y - 8, x + look, y - 12, x - 4 + look, y - 8], 'ink'); }
    else { d.disc(x + s * 0.4, y - 17, 8, 'bHood'); d.poly([x - 5 + s * 0.5, y - 18, x + 5 + s * 0.5, y - 18, x + 4 + s * 0.5, y - 26, x + s * 0.5, y - 31, x - 4 + s * 0.5, y - 26], 'bBone'); }
  }
  function awake(S, slot) { return S.mem.up === slot || 1 - S.hp.r > 0.12 + NEXT.indexOf(slot) * 0.17; }
  function wood(d, S) {
    var i, t = tick(S), m = S.mem, j, sw, h = since(S, 'p');
    d.fill('bWall'); for (i = 0; i < 4; i++) d.box(-124 + i * 78, 0, 9, 240, 'bTimber');
    d.poly([-115,0,-103,0,119,178,107,178], 'bTimber'); d.box(-140, 92, 280, 7, 'bTimber');
    d.box(-140, RAIL, 280, 3, 'ink');
    if (m.heap) { j = body(H(mix(HEAP, { b: null }), 104)); shape(d, j, 'bSpare'); face(d, j); }      // the one before
    for (i = 0; i < 6; i++) {
      if (i === 4 && !m.full || m.used && m.used[i] || m.off === i) continue; j = M.abs(i - 4);
      sw = M.sin(t * 1.1 + i * 1.7) * 0.18; if (h < 1.6 && h > j * 0.1) sw += M.sin((h - j * 0.1) * 9) * (1.6 - h) * 0.8; if (m.stir) sw = 0;
      spare(d, SLOT[i], sw, awake(S, i), S.pick ? { S: -3, G: 0, F: 3 }[S.pick] : -2, i === 4 && m.full ? 'blade' : 'bSpare', since(S, 'r') < 0.2 ? 2 : 0);
    }
    i = M.sin(t * 0.9) * 4 + (since(S, 'r') < 0.6 ? 9 : 0); d.poly([-49, 240, -47, 240, -46 + i, 148, -48 + i, 148], 'ink'); d.poly([-52 + i, 142, -42 + i, 142, -45 + i, 150, -49 + i, 150], 'ink'); d.disc(-47 + i, 139, 4, 'bLamp');      // one bare lamp
    d.floor('ink'); if (m.flat) flat(d, S);
  }
  // *enter: the whole painted night goes over backwards
  function flat(d, S) {
    var u = S.mem.flat, f = { t: 9, pick: null, hit: null, thrown: 4, hp: { p: 1, r: 0.5 }, got: null, mem: {} }, z = d.layer(function () { town(d, f); }), px = d.px(), W = d.W, F = M.round(d.Y(0)), y, x, s, k, top = M.round(F * (1 - u)); k = 1 - (1 - u) * 0.22;
    for (y = M.max(0, top); y < F; y++) { s = M.floor((y - top) / M.max(1, F - top) * F); for (x = 0; x < W; x++) { var v = M.round(W / 2 + (x - W / 2) / (k + (1 - k) * (y - top) / (F - top))); if (v >= 0 && v < W) px[y * W + x] = z[s * W + v]; } }
  }
  // the strings: hand, other hand, shoulder, back, hip. What is hit out of him first is last in this row; the back holds
  var ORDER = [1,0,4,2];
  function dead(S, i) { var n = ORDER.indexOf(i); return n >= 0 && n < S.hits.r - (S.mem.base | 0); }
  function other(o, p) { if (!p || p.ab === 'grip' || !p.ab) return [o.hand[0] - (p ? p.f : 1) * -4, o.hand[1] - 3]; var a = dir(p.t || 84), e = dir(p.ab[0]), g = dir(p.ab[1]); return [o.chest[0] + p.f * (a[0] * 7 + e[0] * 13 + g[0] * 12), o.chest[1] + a[1] * 7 + e[1] * 13 + g[1] * 12]; }
  function strings(D, o, S) {
    var m = S.mem, p = m.he, A, i, x, t = tick(S), n, w, b, T = [34,74,46,58,66], slack = m.taut ? 0 : 1, h = since(S, 'r'), d = p.f > 0 ? -1 : 1; if (o.chest[0] > 500) return;
    A = [o.hand, other(o, p), [o.chest[0] - 4, o.chest[1] + 7], [o.back[0], o.back[1] + 6], o.side];
    if (d < 0) T = [74,34,58,46,40];
    for (i = 0; i < 5; i++) {
      x = T[i] + (A[i][0] - 52) * 0.75;
      if (m.loose || dead(S, i)) {                          // snapped: it hangs from above and turns
        n = m.loose ? 128 + i * 7 : 118 + i * 9; w = M.sin(t * 1.6 + i * 2) * 3 + (h < 0.7 && i === ORDER[M.min(3, S.hits.r - (m.base | 0) - 1)] ? M.sin(h * 26) * 16 : 0);
        D.line(x, 240, x + w * 0.4, n + 26, 1, 'ink'); D.line(x + w * 0.4, n + 26, x + w, n + 8, 1, 'ink'); D.line(x + w, n + 8, x + w + 4, n, 1, 'ink'); D.line(x + w + 4, n, x + w + 1, n - 4, 1, 'ink'); continue;
      }
      b = slack ? (i === 3 ? 0 : 5 + (i % 3) * 3 + M.sin(t * 1.4 + i)) * (i % 2 ? 1 : -1) : 0;
      D.line(A[i][0], A[i][1], A[i][0] * 0.65 + x * 0.35 + b, A[i][1] * 0.65 + 84, 1, 'ink'); D.line(A[i][0] * 0.65 + x * 0.35 + b, A[i][1] * 0.65 + 84, x, 240, 1, 'ink');
    }
  }
  // how he hangs when nobody pulls: every blow thrown lets him down a little further
  function hang(p, S) {
    var t = tick(S), n = S.thrown, u = S.pick ? S.t - S.pickT : 0, k = t % 3.1, j = k > 2.6 && k < 2.85, a = dead(S, 0), b = dead(S, 1), low = n > 3, q;
    q = { y: 47 - n * 1.7 + (j ? 2 : 0) + M.sin(t * 1.4) * 0.6, x: p.x, t: 68 - n * 2.5, tw: 0.2, h: -38 - n * 2, af: a ? [-78,-92] : j ? [30,-50] : [8,-76], ab: b ? [-104,-92] : [168,-98], b: a ? -128 : -98 + (j ? 24 : 0), lf: low ? [15,0] : [7, 6 - n], lb: low ? [-15,0] : [-6, 8 - n * 2], c: -92, cl: 0.7, sw: 0 };
    if (S.pick) { q.y = 49; q.t = 88; q.lf = [5,5]; q.lb = [-5,7]; if (!a) { q.af = [40,72]; q.b = 60; } if (!b) q.ab = [150,110]; q.h = u > 0.16 ? 0 : -44; }      // the thumb goes down, the strings go tight. The head comes last
    return mix(p, q);
  }
  var HEAP = pose(22, 11, [-50,0], [170,200], -3, [9,0], [-46,0], 170, { tw: 0.3, h: -50, cl: 0.7 }), DROP = { y: 24, t: 50, h: -50, af: [120,60], ab: [150,80], b: null, lf: [8,2], lb: [-8,3] }, LIMP = { t: 74, h: -44, af: [10,-80], ab: [165,-95], b: null, lf: [4,-44,1], lb: [-4,-46,1], c: -92, cl: 0.8 };
  // the strings fetch one from the rail and set him on his place
  function* fetch(pic, S, snd, you, slot) {
    var m = S.mem, x = SLOT[slot], i, Y = [0,116,96,84,60,47], X = [0, x, x + (60 - x) * 0.45, 60, 60, 60];
    m.loose = 0; m.taut = 1; m.off = slot; snd('tick', 1, 0.7);
    for (i = 1; i < 6; i++) { if (i === 5) snd('step'); yield* pic(you, H(mix(LIMP, { y: Y[i], t: 74 + (i % 2) * 14, b: null }), X[i]), [0,0.3,0.12,0.2,0.09,0.26][i]); }
    snd('tick', 1, 1.3); yield* pic(you, H(nod(HE.ready, -44), 60), 0.3); m.base = S.hits.r; m.off = undefined; m.taut = 0;
  }
  LS.room(4, {
    pal: { bWall: '#a48f70', bTimber: '#846f54', bSpare: '#d2c4a4', bBone: '#f4ecd6', bHood: '#b3a180', bLamp: '#fff0a8' },
    back: wood,
    pose: function (dr, S) {
      var m = S.mem, he = dr.he;
      if (rest(dr)) { m.taut = !!S.pick; if (he.y > 30) { he = hang(he, S); dr = mix(dr, { he: he }); } }
      else if (!dr.raw) { m.taut = 1; if (dr.k === 'wind') { he = nod(he, -40); dr = mix(dr, { he: he }); } }
      m.he = he; return dr;
    },
    over: function (D, o, S) {
      var m = S.mem, c = m.spare, b; strings(D, o.he, S); if (m.drop !== undefined) for (b = 0; b < 4; b++) D.line(SLOT[4] - 9 + b * 6, 240, SLOT[4] - 9 + b * 6, m.drop, 1, 'ink');
      if (c) { b = body(c); D.line(b.chest[0] - 6, b.chest[1] + 6, SLOT[2] - 8, 240, 1, 'ink'); D.line(b.back[0] + 2, b.back[1] + 4, SLOT[2] + 8, 240, 1, 'ink'); spareBody(D, c, 'bSpare'); }
    },
    enter: function* (sc, S, api) {
      var pic = api.pic.bind(null, sc), snd = ears(api);
      var m = S.mem, you = Y(YOU.ready, -60), i, U = [1,0.96,0.72,0.3,0.05]; m.full = 1;
      for (i = 0; i < 5; i++) { m.flat = U[i]; if (i === 1) snd('guard_break', 0.4, 0.6); yield* pic(you, GONE, [0.35,0.3,0.1,0.08,0.08][i]); }
      m.flat = 0; snd('step', 1, 0.6); api.shake(3, 0.15); yield* pic(you, GONE, 0.55);
      m.drop = 200; snd('tick'); yield* pic(you, GONE, 0.12); m.drop = RAIL - 26; snd('tick', 1, 1.2); yield* pic(you, GONE, 0.4);      // the one in the middle, and he is like the others
      m.drop = undefined; m.full = 0; yield* fetch(pic, S, snd, you, 4);
    },
    wrapped: function* (sc, res, S, api) {
      var pic = api.pic.bind(null, sc), snd = ears(api);
      var m = S.mem, a = res.p.k, b = res.r.k, i, slot, you; m.taut = 1;
      if (res.won === 'r') {                                // he drops, and it is another who hits you
        yield* pic(Y(WIND[a], -36), H(nod(WIND[b], -40), 36), 0.45);
        yield* pic(Y(still(LAND[a]), -28), H(WIND[b], 30), 0.12, null, { lines: 1 });
        m.loose = 1; m.taut = 0; snd('tick', 1, 0.6); yield* pic(Y(still(LAND[a]), -28), H(DROP, 32), 0.09);
        snd('step', 1, 0.7); yield* pic(Y(still(LAND[a]), -28), H(HEAP, 46), 0.4);
        you = Y(mix(YOU.ready, { h: -16, af: [-70,-50], ab: [-105,-85], b: -50 }), -28); yield* pic(you, H(HEAP, 46), 0.45);
        m.up = 2; m.stir = 1; snd('tick', 1, 1.5); yield* pic(you, H(HEAP, 46), 0.45);      // over your head one looks up
        m.off = 2; m.spare = Y(pose(60, 118, [120,150], 'grip', 160, [-8,-44,1], [-14,-42,1], -90, { h: 0 }), -50); yield* pic(you, H(HEAP, 46), 0.24);
        m.spare = Y(mix({ S: { af: [-50,-60], b: -70, sw: -200, ab: 'grip' }, G: { af: [-70,-70], b: 0, ab: [-70,-70] }, F: { af: [-85,-88], b: -88, ab: [120,140] } }[b], { y: 92, t: 40, h: -10, lf: [-26,-34,1], lb: [-30,-28,1], c: 120 }), -40);
        api.hit(); yield* pic(Y(mix(YOU.hit, { t: 66, h: -26, y: 34 }), -26), H(HEAP, 46), 0.1, null, { inv: 1, hit: [-24, 66, 26, 250, 'cut'], shake: [0,3] });
        yield* pic(Y(mix(HE.knee, { t: 48 }), -26), H(HEAP, 46), 0.3, null, { hit: [-24, 60, 18, 250, 'cut'] });
        m.spare = Y(mix(LIMP, { y: 116, t: 100, h: 0 }), -20); yield* pic(Y(HE.knee, -28), H(HEAP, 46), 0.2);
        m.spare = null; m.off = undefined; yield* pic(Y(HE.knee, -28), H(HEAP, 46), 0.4); m.up = undefined; yield* pic(Y(HE.knee, -28), H(HEAP, 46), 0.3);      // it hangs there as if nothing had been
        m.loose = 0; m.taut = 1; snd('tick'); yield* pic(Y(YOU.ready, -50), H(mix(LIMP, { y: 52, b: -90 }), 52), 0.24); m.stir = 0; yield* pic(Y(YOU.ready, -58), H(nod(HE.ready, -44), 58), 0.3);
      } else {                                              // you cut what holds him. Then the next one
        var over = pose(78, 74, [70,100], 'grip', 135, [8,-30,1], [-20,-26,1], -120, { h: 14, tw: 0.5 }), cut = pose(62, 78, [40,40], 'grip', 14, [-6,-30,1], [-26,-24,1], 175, { h: 10, tw: 0.6, sw: -150, cl: 1.3 });
        yield* pic(Y(WIND[a], -38), H(nod(WIND[b], -40), 40), 0.45);
        yield* pic(Y(over, -14), H(WIND[b], 34), 0.24, null, { dust: [-34,-1] }, 'you');
        m.loose = 1; api.hit(); yield* pic(Y(cut, 0), H(WIND[b], 36), 0.09, null, { inv: 1, hit: [38, 116, 24, 10, 'cut'] }, 'you');
        yield* pic(Y(cut, 0), H(nod(WIND[b], 26), 36), 0.4, 0, 0, 'you');      // for a moment he has not noticed
        snd('step', 1, 0.7); yield* pic(Y(mix(YOU.ready, { y: 34, t: 70, lf: [18,0], lb: [-18,0] }), 0), H(DROP, 38), 0.09, 0, 0, 'you');
        you = Y(YOU.ready, -22); yield* pic(Y(YOU.ready, -4), H(HEAP, 42), 0.7, 0, 0, 'you');
        m.used = m.used || {}; for (i = 0; i < 5; i++) { slot = NEXT[i]; if (!m.used[slot]) break; }
        m.up = slot; snd('tick', 1, 1.4); yield* pic(you, H(HEAP, 48), 0.4);
        m.up = undefined; m.heap = 1; m.used[slot] = 1; if (slot === NEXT[4]) m.used = {}; yield* fetch(pic, S, snd, Y(YOU.ready, -56), slot);
      }
      m.taut = 0; m.loose = 0;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
