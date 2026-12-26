// SHOW ME MY RIVAL 2.0 - the Eclipse: how he waits there, the blows he wins, and how you lose your shadow. See v2/LOOK.md; the options and the kit (R.DialKit) are in sundial_place.js.
// A = him, L = you, d the way from him to you.  Everything travels round, by day and by night.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q7 = R.Pal.R7, RED = Q7.cloth, ID = 'sundial', B = R.DialKit = R.DialKit || {}, MT = R.Grit.stain.HUES.sun, D = R.Dial = R.Dial || {}, h = R.Grit.h;
  var S, k, st, cam, o, T = 0, FY = 0, RR = 18;
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; D.lend(s); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(u) { u = cl(u, 0,1); return u * u * (3 - 2 * u); }

  // == bodies that only this file needs (units: show/art/poses7.js). l: 0 = the ring is not in his hand
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0,1); P7[n] = yours || P7.stand.slice(0,1); }
  clip('se_bowl',[200,70,260],{contact:1,snap:[0.6,0,0],fast:0.05},[
  {h:[-5,12],n:[-3,22.6],b:0.6,f:[8,0],g:[-10,0],a:[-19,15],s:200,o:[10,20],of:1,r:-4},{h:[3,9],n:[10,17.6],b:-1.4,f:[14,0],g:[-12,0],a:[19,4],l:0,o:[-9,20],r:6},{h:[3,10],n:[9,19],b:-1,f:[14,0],g:[-12,0],a:[21,15],l:0,o:[-10,16],r:8}]);
  clip('se_open',[200,700,700],{loop:true,loopFrom:1,fast:0.08},[
  {h:[0,14],n:[2,25],b:-0.4,f:[6,0],g:[-7,0],a:[12,14],l:0,o:[-10,14],r:0},{h:[0,16],n:[0,27.4],b:0.2,f:[5,0],g:[-6,0],a:[15,21],l:0,o:[-14,21],r:-4},{h:[0,16.2],n:[0.4,27.6],b:0.2,f:[5,0],g:[-6,0],a:[15,22],l:0,o:[-14,22],r:-8}],
  [{h:[0,9],n:[0.4,17.4],b:0.2,f:[4,0],g:[-5,0],a:[11,13],s:-60,o:[-10,13],r:0},{h:[0,9.4],n:[-0.6,18.2],b:0.6,f:[4,0],g:[-5,0],a:[13,17],s:-40,o:[-12,17],r:12},{h:[0,9.4],n:[-0.8,18.4],b:0.7,f:[4,0],g:[-5,0],a:[13,17.6],s:-40,o:[-12,17.6],r:15}]);
  clip('se_grab',[70,110,260],{contact:0,snap:[0,0,0],fast:0.05},[
  {h:[2,12],n:[5,22.4],b:-0.6,f:[11,0],g:[-10,0],a:[19,13],s:20,o:[-8,17],r:2},{h:[-3,11],n:[-6,21],b:1,f:[10,0],g:[-10,0],a:[-14,15],s:160,o:[13,19],of:1,r:8},{h:[-1,13],n:[-2,24],b:0.4,f:[9,0],g:[-8,0],a:[-13,24],s:140,o:[11,18],of:1,r:0}]);
  clip('se_hook',[170,60,300],{contact:1,snap:[0.7,0,0],fast:0.05},[
  {h:[-4,10],n:[2,20],b:-0.6,f:[9,0],g:[-11,0],a:[-15,9],s:190,o:[9,14],of:1,r:-8},{h:[2,7.4],n:[9,15.6],b:-1.2,f:[13,0],g:[-13,0],a:[22,4],s:0,o:[-6,12],r:6},{h:[0,8],n:[5,17],b:-0.8,f:[12,0],g:[-13,0],a:[21,7],s:6,o:[14,9],of:1,r:6}]);
  clip('se_swing',[90,90],{loop:true,fast:0.05},[{h:[-5,11],n:[-9,21.4],b:0.8,f:[7,0],g:[-7,0],a:[13,19],s:0,o:[11,18],of:1,r:10},{h:[-5,11.4],n:[-9.4,21.8],b:0.8,f:[6,1.4],g:[-6,0],a:[13,20],s:2,o:[11,19],of:1,r:12}]);
  clip('se_key',[140,90,90,90,300],{snap:[0.4,0,0,0,0],fast:0.04},[
  {h:[-2,14],n:[0,25],b:-0.2,f:[9,0],g:[-10,0],a:[16,24],s:90,o:[14,20],of:1,r:0},{h:[0,14],n:[2,25],b:0,f:[9,0],g:[-10,0],a:[16,30],s:150,o:[15,18],of:1,r:8},{h:[-2,14.4],n:[-3,25.6],b:0.6,f:[8,0],g:[-10,0],a:[4,40],s:200,o:[8,36],of:1,r:14},{h:[-5,13],n:[-9,23],b:1,f:[8,0],g:[-10,0],a:[-16,30],s:260,o:[-10,34],of:1,r:12},{h:[-5,11.4],n:[-9,21],b:0.8,f:[8,0],g:[-11,0],a:[-19,15],s:290,o:[-14,18],of:1,r:4}]);
  clip('se_shut',[120,600,600],{loop:true,loopFrom:1,fast:0.06},[{h:[0,14],n:[1,25],f:[6,0],g:[-6,0],a:[4,17],s:90,o:[4,20],of:1,r:-8},{h:[0,13.6],n:[1.4,24.2],b:-0.3,f:[5,0],g:[-5,0],a:[2,17],s:90,o:[3,20],of:1,r:-20},{h:[0,13.4],n:[1.4,24],b:-0.3,f:[5,0],g:[-5,0],a:[2,17],s:90,o:[3,20],of:1,r:-22}]);
  clip('se_pull',[120,80,360],{contact:1,snap:[0.4,0,0],fast:0.05},[{h:[3,13],n:[7,23.4],b:-0.6,f:[11,0],g:[-9,0],a:[20,24],s:170,o:[16,21],of:1,r:0},{h:[-5,11],n:[-10,20.4],b:1,f:[9,0],g:[-11,0],a:[8,19],s:180,o:[6,17],of:1,r:8},{h:[-5,10.6],n:[-10.6,19.6],b:1,f:[9,0],g:[-12,0],a:[2,14],s:200,o:[4,15],of:1,r:4}]);
  clip('se_hold',[420,900,900],{loop:true,loopFrom:1,fast:0.12},[{h:[0,16],n:[2,27],f:[5,0],g:[-6,0],a:[16,24],l:0,o:[12,20],of:1,r:-16},{h:[0,15.8],n:[2.4,26.4],b:-0.6,f:[5,0],g:[-6,0],a:[11,19],l:0,o:[10,16],of:1,r:-28},{h:[0,15.6],n:[2.6,26],b:-0.7,f:[5,0],g:[-6,0],a:[11,18.6],l:0,o:[10,15.6],of:1,r:-31}]);
  clip('se_swung',[70,70],{loop:true,fast:0.05},null,[{h:[1,10.6],n:[-7,11.6],b:0.6,f:[13,12],g:[5,5],a:[-16,15],s:168,o:[-15,9],oe:1,r:20},{h:[1,10],n:[-7,11.2],b:1,f:[13,12],g:[4,7],a:[-16,14],s:176,o:[-14.6,7.6],oe:1,r:24}]);
  clip('se_fore',[70,70],{loop:true,fast:0.05},null,[{h:[0,11],n:[-1,16],b:1,f:[3,8],g:[-3,6],a:[7,23],s:70,o:[-8,22],oe:1,r:10},{h:[0,10.6],n:[-1,15.6],b:1,f:[3,7],g:[-4,7],a:[8,22],s:60,o:[-8,23],oe:1,r:14}]);
  clip('se_feel',[500,600,700,700],{loop:true,loopFrom:2,fast:0.14},null,[{h:[-5,3.4],n:[2,8.6],b:-0.6,f:[-13,0],g:[-10,0],a:[5,1],l:0,o:[9,2],r:-8},{h:[-5,4],n:[0.6,11.4],b:-0.4,f:[-11,0],g:[-8,0],a:[3,1],l:0,o:[12,1],r:-24},{h:[-5,4],n:[0.4,11.8],b:-0.4,f:[-11,0],g:[-8,0],a:[3,1],l:0,o:[15,1],r:-22},{h:[-5,4],n:[0.8,11.4],b:-0.5,f:[-11,0],g:[-8,0],a:[3,1],l:0,o:[8,1],r:-28}]);
  clip('se_beg',[400,800,800],{loop:true,loopFrom:1,fast:0.12},null,[{h:[-3,6],n:[2,13.6],b:-0.4,f:[4,0],g:[-9,0],a:[2,5],l:0,o:[9,12],r:0},{h:[-2,6],n:[4,13.8],b:-0.6,f:[5,0],g:[-9,0],a:[2,5],l:0,o:[15,18],r:8},{h:[-2,6],n:[4,13.4],b:-0.7,f:[5,0],g:[-9,0],a:[2,5],l:0,o:[15,17],r:5}]);

  // == drawn by hand. Everything asks first whether it is day or night where it stands: sx = column of the screen
  function its(n) { return function () { return D[n].apply(null, arguments); }; }  // tools of sundial_yours.js, which is read after this
  var fill = its('fill'), stroke = its('stroke'), spark = its('spark'), hoop = its('hoop'), line = its('line'), off = its('off'), put = its('put'), thud = its('thud'), clang = its('clang'), flip = its('flip'), turn = its('turn'), grit = its('grit'), over = its('over');
  function dark(x, y) { var q = R.Lens7.state(), z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; return y === undefined || !B.page ? o.dark ? 1 : 0 : B.page(90 + (x - 90) * z, FY + (y - FY) * z); }
  function pen(x, y) { return MT[dark(x, y) ? 6 : 0]; }
  function page(x, y) { return MT[dark(x, y) ? 0 : 6]; }
  function half(g, x, y, r, sy, a, light) { D.half(g, x, y, r, sy, a, 0, light); }
  function other(g, x, y, r, sy, a, w) { var n = M.ceil(r * 3.4), i, t, b = R.Grit.beat() % 3; for (i = 0; i <= n; i++) { if (h(i >> 1,9, b) < 0.12) continue; t = a + PI + (i / n - 0.5) * PI; fill(g, pen(x + M.cos(t) * r, y + M.sin(t) * r * sy), x + M.cos(t) * r - w / 2, y + M.sin(t) * r * sy - w / 2, w, w); } }  // the half that is only shadow
  // rings in the air or on the ground. q: { on, x, y, r, sy, a, z (< 0 behind everybody and behind the fin), light, sh (its shadow lies at this height), tr }
  function ringDraw(q) {
    q.tr = [];
    function put(g, ox, fy) { FY = fy; var i, a, b, n = q.tr.length, w; for (i = 1; i < n; i++) { a = q.tr[i - 1]; b = q.tr[i]; w = 5 * i / n; if (M.abs(a[0] - b[0]) + M.abs(a[1] - b[1]) < 60 && !hid(b[0], b[1], b[2]) && h(i, 2, R.Grit.beat() % 3) > 0.15) stroke(g, pen(b[0] - ox, fy + b[1]), a[0] - ox, fy + a[1], b[0] - ox, fy + b[1], w, 0, i); }
      if (hid(q.x, q.y, q.z)) return; if (q.sh !== undefined) stroke(g, pen(q.x - ox, fy + q.sh), q.x - ox - q.r, fy + q.sh, q.x - ox + q.r * 1.8, fy + q.sh + 2,2.4,1,7); half(g, q.x - ox, fy + q.y, q.r, q.sy || 1, q.a, q.light); if (q.whole) other(g, q.x - ox, fy + q.y, q.r, q.sy || 1, q.a, 1); }
    S.fx.back.push(function (g, ox, fy) { if (q.on) { q.tr.push([q.x, q.y + q.r * 0.8, q.z]); if (q.tr.length > 9) q.tr.shift(); if (q.z < 0) put(g, ox, fy); } else q.tr.length = 0; }); S.fx.front.push(function (g, ox, fy) { if (q.on && q.z >= 0) put(g, ox, fy); });
    return q;
  }
  function hid(x, y, z) { if (z >= -0.12) return false; var f = o.fin; return !(f && f.down > 0.5) && y < 4 && M.abs(x - f.x) < (27 + 13 * M.abs(M.cos(o.turn || 0))) * (1 + (y + 10) / 235); }

  // == words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick; st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };
      try { yield* fn(c, A, L, d); } finally { st.tick = tick; A.airborne = L.airborne = false; A.land = L.land = ''; A.y = L.y = A.deep = L.deep = 0; if (o.shade) o.shade.p = o.shade.r = 1; o.ring = 1; }
    });
  }
  function* also(a, b) {  // b leads, a runs beside it
    var g = [a(), b], w = [0,0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; if (w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] = r.value > 0 ? r.value : 0; } } if (on[0] || on[1]) yield 0; }
  }
  function tap(L, y, dir) { L.white = 30; L.hurt = 0.1; k.hold(0.05); k.kick(dir * 4,1); k.shake(2.4); spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4,1.5,260); sfx('hit', 0.9,0.7); }
  // the fight may end here. By day the fifth ray is his; by night he has just given it to you, and both of you know it
  function* ending(c, A, L) {
    var F0 = R.Scenes.nfight && R.Scenes.nfight.F, w = F0 && F0.over && F0.over.winner; if (!w) return false; near(1.25, (A.x + L.x) / 2); off(A);
    if (w === 'r') { if (L.clip !== 'slam') k.play(L, 'slam', 0.2,2,4); A.flip = L.x < A.x; k.play(A, 'stand'); yield 0.45; } else yield* B.gift(S, L, A); return true;
  }
  function home(A, L, d, t) { var x = S.mid - d * 33; A.flip = L.x < A.x; k.play(A, 'walk'); k.go(A, x, t || M.max(0.2, M.abs(x - A.x) / 90), k.eIO); }

  // == S: his Strike beats your Feint
  // He bowls the half ring away, along the edge of the dial, and shows you his empty hands. It goes round behind the stone and comes home. You stand in its way.
  add('S', 'rollround', 'h', function* (c, A, L, d) {
    var m = (A.x + L.x) / 2, q = ringDraw({ on: false, z: 1, r: RR, a: 0, x: 0, y: 0 }), i = 0, x1, X;
    near(1.05, m); k.cut(A, 'se_bowl', 0.24); k.play(L, 'tell_F', 0.3,0,3); sfx('charge', 1.3,0.3); yield 0.24; q.on = true; o.ring = 0; sfx('whoosh_s', 0.55,0.9); sfx('clank', 0.5,0.8); spark(A.x + d * 26,-1,9, d > 0 ? -0.5 : PI + 0.5,0.8,220); turn(-d * 0.35,1.2);
    function* you() { yield 0.2; k.play(A, 'se_open'); k.play(L, 'stand'); yield 0.3; k.play(L, 'sprint'); L.trail = 0.3; sfx('dash', 1.2,0.7); k.go(L, A.x + d * 42,0.26, k.eIn); yield 0.24; k.cut(L, 'thrust', 0.1); yield 0.08; k.play(A, 'se_open', 0,1,2); k.go(A, A.x - d * 9,0.14, k.eOut); sfx('whoosh_f', 1.2,0.7); }
    x1 = A.x + d * 30;
    yield* also(you, over(1.04, function (u) {  // off to the far side, small; round; and large again on this side
      var a = -0.9 - 4.9 * u, e = sm((u - 0.78) / 0.22), p = B.at ? B.at(a, 118) : { x: m + 90 * M.sin(a), y: 15 * M.cos(a), near: M.cos(a) * 100 }, y = p.y * (1 - e), x = d < 0 ? 2 * m - p.x : p.x; q.z = p.near / 50; q.r = RR * M.min(1.3,216 / (250 - p.near)); q.x = x + (L.x + d * 13 - x) * e; if (u < 0.1) { q.x += (x1 - q.x) * (1 - u * 10); y *= u * 10; } q.y = y - q.r; q.a = -d * u * 15; q.sh = y;
      if (u * 9 > i) { i++; sfx('string', 0.5 + 0.09 * i, 0.4); sfx('stone', 1.5 + 0.06 * i, 0.3 + 0.03 * i); grit(q.x, -d); }
    }));
    hoop(L.x + d * 6,-20,34,1,0.2,4); sfx('big_bell', 1.5,0.5); L.free = false; q.sh = undefined; H.land(c, S, -d); loose(1); k.play(L, 'flung'); L.trail = 0.3; x1 = L.x; X = A.x - d * 24; k.go(A, X, 0.3, k.eOut); k.play(A, 'sd_open');
    yield* over(0.34, function (u) { L.x = L.px = x1 - d * 32 * u; L.y = -34 * M.sin(PI * M.min(1, u * 0.96)); L.airborne = true; q.x = x1 + (X + d * 24 - x1) * u; q.y = -q.r - 30 * M.sin(u * PI); q.a -= d * 0.3; });  // it goes on over you, and home
    q.on = false; o.ring = 1; k.cut(A, 'se_grab', 0.01); sfx('lock', 0.6); sfx('clang', 0.6,0.7); clang(A.x + d * 24,-22,0.4); A.skid = 0.3; k.play(L, 'slam', 0.05,1,1); off(L); thud(L, 0.8); k.play(L, 'slam', 0.2,2,4); yield 0.3; if (yield* ending(c, A, L)) return;
    k.play(L, 'se_feel'); L.flip = d < 0; for (i = 0; i < 3; i++) { k.go(L, L.x + d * 13,0.15, k.eOut); sfx('stone', 1.6,0.3); yield 0.17; } k.play(A, 'overback', 0.4,0,2); k.play(L, 'rise', 0.24); L.flip = d > 0; yield 0.2;  // you crawl away from his feet. He lets you
  });

  // He hooks your ankle and swings you once round himself. You are the hand of the clock, and it strikes twelve.
  add('S', 'clockhand', 'h', function* (c, A, L, d) {
    var x0, a = 0, q = { on: 0, n: 0 }, i;
    S.fx.back.push(function (g, ox, fy) {  // the hand on the ground, and the hours it has passed
      if (!q.on) return; FY = fy; var i, t, c0, s0, x = x0 - ox; for (i = 1; i <= 12; i++) { t = i / 12 * 2 * PI; c0 = d * M.cos(t); s0 = M.sin(t); stroke(g, pen(x + c0 * 78, fy + 3 + s0 * 24), x + c0 * 68, fy + 3 + s0 * 21, x + c0 * 86, fy + 3 + s0 * 27, i <= q.n ? 6 : 1.4,0, i); }
      c0 = d * M.cos(a); s0 = M.sin(a); stroke(g, pen(x + c0 * 40, fy + 3 + s0 * 12), x - c0 * 12, fy + 3 - s0 * 4, x + c0 * 76, fy + 3 + s0 * 24,6,1,3);
    });
    near(1.2); k.play(L, 'tell_F', 0.2,0,3); k.play(A, 'se_hook', 0.3,0,0); yield 0.16; k.play(L, 'leap', 0.12); L.trail = 0.2; sfx('leap', 1.2,0.7); k.hop(L, A.x + d * 52,22,0.3); L.land = ''; yield 0.2; k.cut(A, 'se_hook', 0.06); sfx('whoosh_s', 0.7,0.8); yield 0.08; tap(L, -4, -d); sfx('clash_s', 1.2,0.8); sfx('lock', 0.8,0.8); yield 0.1;
    loose(0); near(1, A.x); x0 = A.x; q.on = 1; k.play(A, 'se_swing'); sfx('curtain', 0.6,0.8); k.halt(L); L.airborne = true; turn(-d * 0.7,1);
    yield* over(0.98, function (u) {
      var c0, s0, n; a = 2 * PI * (0.35 * u + 0.65 * u * u); c0 = M.cos(a); s0 = M.sin(a); L.x = L.px = x0 + d * 60 * c0; L.y = -13 + 15 * s0 - 9 * u; L.airborne = true; A.x = A.px = x0 - d * 5 * c0; A.y = -2 * s0; L.flip = d * c0 > 0; A.flip = d * c0 < 0; st.top = s0 > 0 ? 'p' : 'r'; n = M.abs(c0) < 0.4 ? 'se_fore' : 'se_swung'; if (L.clip !== n) k.play(L, n);
      n = M.min(12, a / (2 * PI) * 12 + 0.02 | 0); if (n > q.n) { q.n = n; sfx('tick', 0.7 + n * 0.05,1); sfx(n & 1 ? 'whoosh_f' : 'whoosh_s', 0.6 + n * 0.04,0.45); grit(x0 + d * 88 * c0, c0 * d); }
    });
    sfx('silence', 1,0.3); sfx('big_bell', 0.8,1); st.top = 'r'; L.y = -20; H.land(c, S, d); k.play(L, 'flung'); L.airborne = true; L.trail = 0.3; off(A); A.flip = d < 0; k.play(A, 'se_grab', 0.4,1,2); near(1, x0 + d * 38); k.go(L, x0 + d * 76,0.14, k.eOut); k.lift(L, 0,0.14, k.eIn); yield 0.14;
    k.play(L, 'slam', 0.05,1,1); thud(L, 1); q.on = 0; k.play(L, 'tumble', 0.3,1,4); k.go(L, L.x + d * 9,0.3, k.eOut); for (i = 0; i < 3; i++) { grit(L.x, d); yield 0.07; } if (yield* ending(c, A, L)) return; k.play(A, 'overback', 0.4,0,2); k.play(L, 'crouchland', 0.24,1,2); L.flip = d > 0; yield 0.24; home(A, L, d); yield 0.2;
  });

  // He goes down into his own shadow. The tip of his hood stays out of it and swims round you, like a fin.
  add('S', 'hoodfin', '', function* (c, A, L, d) {
    var q = { x: A.x, z: 0, up: 0, pool: 0, dir: d }, m, i, x;
    function fin(g, ox, fy) {
      FY = fy; var x = q.x - ox, y = fy + q.z * 13 + 3, n = 38 * q.up, i, w, N = dark(x, y - 12), ink = MT[N ? 6 : 0], p = MT[N ? 0 : 6], v = q.dir; if (q.pool > 0) for (i = -5; i <= 5; i++) { w = 27 * q.pool * M.sqrt(1 - i * i / 30) * (0.8 + 0.35 * h(i + 9,3, R.Grit.beat() % 3)); fill(g, MT[0], x - w, y + i, w * 2,1); if (N) { fill(g, MT[6], x - w, y + i, 3,1); fill(g, MT[5], x + w - 2, y + i, 2,1); if (i * i > 20) fill(g, MT[6], x - w, y + i, w * 2,1); } }
      for (i = 0; i < n; i += 0.5) { w = (n - i) * 0.44; fill(g, MT[0], x - w + v * i * 0.42, y - i, w * 1.7,1); if (N) { fill(g, ink, x - w + v * i * 0.42, y - i, 1.5,1); fill(g, ink, x + w * 0.7 + v * i * 0.42, y - i, 1.5,1); } else if (h(i | 0,4, R.Grit.beat() % 3) > 0.45) fill(g, p, x - w * 0.2 + v * i * 0.42, y - i, 1,1); }
      if (q.up > 0.3) for (i = 0; i < 3; i++) stroke(g, ink, x - v * (14 + i * 11), y - 1 + i * 2, x - v * (26 + i * 15), y + i * 3,2,1, i + 3);
    }
    S.fx.back.push(function (g, ox, fy) { if (q.z < 0.05) fin(g, ox, fy); }); S.fx.front.push(function (g, ox, fy) { if (q.z >= 0.05) fin(g, ox, fy); });
    near(1.2); k.play(L, 'tell_F', 0.3,0,3); k.play(A, 'se_shut'); sfx('curtain', 0.5,0.8); yield* over(0.12, function (u) { q.pool = u; }); if (o.shade) o.shade.r = 0; A.sink = true; k.lift(A, 58,0.3, k.eIn); sfx('water_rise', 0.6,0.5); sfx('stone', 0.6,0.6); yield* over(0.28, function (u) { q.up = u > 0.7 ? (u - 0.7) / 0.3 : 0; }); A.hidden = true; A.free = true; o.fin.to = S.mid - d * 26; k.play(L, 'guard', 0.2,0,1); m = L.x; near(1.25, m);
    i = 0; yield* over(1.02, function (u) {
      var a = PI + 2 * PI * 1.12 * u, c0 = M.cos(a), s0 = M.sin(a); q.x = m + d * 58 * c0; q.z = -s0 * (1 - 0.2 * u); q.dir = d * s0 > 0 ? 1 : -1; q.pool = 0.55; L.flip = q.x < L.x; if (u * 7 > i) { i++; sfx('stone', 0.8 + i * 0.07,0.4); sfx('whoosh_f', 0.5 + i * 0.05,0.35); grit(q.x, -q.dir); } if (i === 5 && L.clip !== 'thrust') { k.cut(L, 'thrust', 0.08); sfx('whoosh_f', 1.4,0.7); }
    });
    yield* over(0.08, function (u) { q.up = 1 - u; q.pool = 0.55 * (1 - u); }); q.up = 0; x = L.x; k.play(L, 'stand'); sfx('hunt_silence', 1,0.5); yield 0.16; q.x = x; q.z = 0; q.dir = d; k.play(L, 'land', 0.2,0,1); sfx('stone', 0.4,0.8); yield* over(0.16, function (u) { q.pool = 1.25 * u; });
    put(A, x - d * 25,52); A.sink = true; A.hidden = false; A.flip = d < 0; k.cut(A, 'uppercut', 0.1); st.top = 'r'; k.lift(A, -26,0.17, k.eOut); sfx('draw', 0.6); yield 0.1; A.sink = false; A.airborne = true; L.flip = d > 0; H.stone(S, x, -2,14, d); sfx('door_burst', 1.3,0.6); line(x - d * 14,0, x + d * 12,-96,5,0.18); H.land(c, S, d); loose(1.05); A.free = false; k.play(L, 'launch', 0.3); L.airborne = true; L.trail = 0.4; k.hop(L, x + d * 34,62,0.62); L.land = '';
    if (o.shade) o.shade.r = 1; yield* over(0.2, function (u) { q.pool = 1.25 * (1 - u); }); q.pool = 0; k.play(L, 'undone', 0.3,0,1); k.play(A, 'whirl'); k.lift(A, -30,0.16, k.eOut); sfx('curtain', 0.9,0.7); yield 0.16; k.lift(A, 0,0.2, k.eIn); k.go(A, x - d * 34,0.2); yield 0.2; off(A); A.flip = d < 0; k.play(A, 'crouchland', 0.3,1,3); sfx('land', 0.6,0.8); yield 0.06;
    k.play(L, 'slam', 0.05,1,1); thud(L, 0.8); k.play(L, 'slam', 0.24,2,4); yield 0.26; if (yield* ending(c, A, L)) return; k.play(A, 'land', 0.2); k.play(L, 'rise', 0.3); yield 0.28;
  });

  // == G: his Guard beats your Strike, and the sky turns over
  // Your blade goes into the open side of the ring. He turns the ring like a wheel, and you, and the day with it.
  add('G', 'turnpage', 'h', function* (c, A, L, d) {
    var mx = A.x + d * 27, q = { u: 0, on: false }, x1 = A.x - d * 42;
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; var i, r, a0 = 0, a1 = PI * q.u, n, t; for (r = 0; r < 4; r++) { n = 34; for (i = 0; i < n; i++) { t = a0 + (a1 - a0) * i / n; if (t < a1 - 1.5 + r * 0.2 || h(i, r, R.Grit.beat() % 3) < 0.16) continue; FY = fy; fill(g, pen(mx + d * M.cos(t) * 50 - ox, fy - 26 - M.sin(t) * 50), mx + d * M.cos(t) * (40 + r * 9) - ox, fy - 26 - M.sin(t) * (40 + r * 9), 4 - r * 0.6,4 - r * 0.6); } } });
    near(1.3); k.play(A, 'se_key', 0.3,0,0); k.cut(L, 'strike', 0.32); yield 0.12; L.trail = 0.2; k.go(L, mx + d * 34,0.2, k.eIn); sfx('dash', 1.1,0.6); yield 0.2; clang(mx + d * 4,-38,1); sfx('clang', 0.6); sfx('lock', 0.5); st.top = 'r'; near(1.5, mx); k.play(L, 'lock', 0.1); for (var i = 0; i < 2; i++) { k.go(L, L.x + d * (i ? 5 : -4), 0.08, k.eIO); L.hurt = 0.08; spark(mx, -38,4, -PI / 2,2.4,140); sfx('clash_s', 1.4 + i * 0.2,0.4); yield 0.1; }
    loose(1); k.play(A, 'se_key', 0.36,1,4); q.on = true; H.land(c, S, d); flip(0.22, -d); turn(-d * 0.8,0.5); sfx('wind_turn', 0.6,0.9); k.play(L, 'flung'); L.airborne = true;
    yield* over(0.44, function (u) { var t = PI * (u * u * (2.2 - 1.2 * u)), r = 38 + 26 * u; q.u = t / PI; L.airborne = true; L.x = L.px = mx + d * M.cos(t) * 38 + (x1 - mx + d * 38) * u * u; L.y = -M.sin(t) * 74; L.flip = d > 0; });
    q.on = false; put(L, x1,0); k.play(L, 'slam', 0.05,1,1); thud(L, 1.1); A.flip = d > 0; sfx('hunt_step', 0.8,0.7); k.play(L, 'slam', 0.26,2,4); k.play(A, 'overback', 0.3,0,2); o.fin.to = S.mid - d * 10; yield 0.3; if (yield* ending(c, A, L)) return;
  // you creep off along the floor, near us; he goes the long way round, behind the stone
    k.play(A, 'walk'); A.haste = 2; A.flip = d > 0; k.play(L, 'low', 0.2,0,2); L.flip = d < 0; i = A.x; x1 = L.x; mx = 0; st.top = 'p'; near(1, S.mid); yield* over(0.8, function (u) { var e = sm(u); A.x = A.px = i + (S.mid - d * 33 - i) * e; A.y = A.deep = -15 * M.min(1,4 * u, 4 - 4 * u); A.veil = true; A.sink = A.y < -1; L.x = L.px = x1 + (S.mid + d * 33 - x1) * sm(u * 1.15); L.y = L.deep = 12 * M.sin(PI * M.min(1, u * 1.15)); if (u * 5 > mx) { mx++; sfx('step', 0.6,0.5); grit(L.x, -d); } }); A.veil = false; off(A); off(L); A.flip = d < 0; L.flip = d > 0; k.play(L, 'rise', 0.2); k.play(A, 'stand'); yield 0.14;
  });

  // You run round him and cut from three sides: everywhere iron. Then the iron begins to turn, and what is under it comes out.
  add('G', 'plate', 'h', function* (c, A, L, d) {
    var x = A.x, q = { r: 0, on: 1 }, i, n = 0, X, f;
    S.fx.back.push(function (g, ox, fy) { if (!q.r) return; var i, w, y = 13 * q.r / 60, u; for (i = -M.ceil(y); i <= y; i++) { w = q.r * M.sqrt(M.max(0,1 - i * i / y / y)) * (0.94 + 0.1 * h(i + 30,2, R.Grit.beat() % 3)); fill(g, q.c, x - ox - w, fy + 3 + i, w * 2,1); } });
    near(1.2, x); k.play(A, 'sd_wall'); sfx('clank', 0.5,0.8); k.play(L, 'sprint'); L.trail = 0.9; X = L.x;
    yield* over(0.95, function (u) {
      var t = 2 * PI * u, z = M.sin(t); L.x = L.px = x + d * 50 * M.cos(t); L.y = L.deep = -10 * z; if (z * z > 0.02) st.top = z > 0 ? 'r' : 'p'; L.flip = M.abs(L.x - x) > 34 ? L.x > x : d * z > 0; if (u * 4 > n + 0.55 && n < 3) { n++; k.cut(L, n === 2 ? 'slash2' : 'strike', 0.03); clang(x + (L.x - x) * 0.45,-26 - n * 5,0.5); A.hurt = 0.05; sfx('clang', 0.7 + n * 0.12,0.8); sfx('bell', 1.5 + n * 0.2,0.4); f = T; } if (f && T - f > 0.11 && L.clip !== 'sprint') { k.play(L, 'sprint'); f = 0; sfx('step', 1.3,0.6); }
    });
    off(L); L.x = L.px = x + d * 46; L.flip = d > 0; k.cut(L, 'strike', 0.12); q.c = MT[o.dark ? 6 : 0]; k.play(A, 'whirl'); sfx('curtain', 0.5); sfx('charge', 0.7,0.4); yield* over(0.17, function (u) { q.r = 48 * u; });
    A.trail = 0.5; sfx('whoosh_s', 0.4); st.top = 'r'; k.go(A, x + d * 9,0.1); yield 0.03; H.land(c, S, d); flip(0.2, d); loose(1.05); k.arc(A, 0,48,1); sfx('door_burst', 0.9,0.5); q.r = 0;
    k.play(L, 'star'); L.airborne = true; f = L.x; n = 0; yield* over(0.62, function (u) { var e = 1 - (1 - u) * (1 - u); L.x = L.px = f + d * 56 * e; L.y = -7 * (1 - u) - 6 * M.sin(u * PI); L.flip = (u * (2 - u) * 7 | 0) & 1 ? d < 0 : d > 0; if (u * 6 > n) { n++; spark(L.x, 0,4, -PI / 2,2.8,160); hoop(L.x, 0,15,0.25,0.14,2); sfx('whoosh_f', 1.5 - n * 0.12,0.4); } if (u > 0.5 && A.clip === 'whirl') { k.play(A, 'land', 0.24); sfx('clank', 0.6,0.6); } });
    off(L); L.flip = d > 0; k.play(L, 'kneel', 0.24,0,3); sfx('land', 1.1,0.6); yield 0.3; if (yield* ending(c, A, L)) return; k.play(A, 'stand'); yield 0.12; k.play(L, 'rise', 0.3); yield 0.26;
  });

  // == F: his Feint beats your Guard
  // Suddenly there are two rings, one from the left and one from the right. Only one is steel. You guard the other.
  add('F', 'tworings', 'h', function* (c, A, L, d) {
    var x = L.x, a = ringDraw({ on: false, z: 1, r: RR, a: 0, x: 0, y: 0, light: true }), b = ringDraw({ on: false, z: 1, r: RR, a: 0, x: 0, y: 0 }), i = 0, x0 = A.x, X;
    near(1.15); k.play(L, 'guard', 0.24,0,2); k.play(A, 'press', 0.24,0,2); yield 0.2; k.play(A, 'sd_open'); a.on = b.on = true; o.ring = 0; sfx('string', 1.2,0.8); sfx('string', 1.5,0.6);
    yield* over(0.4, function (u) { var e = sm(u); a.x = x0 + d * 27 * e; b.x = x0 - d * 25 * e; a.y = b.y = -60 + 12 * e; a.a = d * u * 9; b.a = a.a + PI; a.r = b.r = RR * (0.9 + 0.1 * u); });
    sfx('whoosh_s', 0.6,0.8); sfx('whoosh_f', 0.8,0.7); near(1.1, x - d * 8); k.play(A, 'se_open'); turn(d * 0.3,0.8);
    yield* over(0.66, function (u) {
      var e = u * u * (1.7 - 0.7 * u), t = PI * (1 - e), v = M.sin(t), k0 = 1 - sm(u * 3); a.z = v; b.z = -v; a.x = x + d * 58 * M.cos(t) * (1 - u * 0.3); b.x = a.x; a.x += (x0 + d * 27 - a.x) * k0; b.x += (x0 - d * 25 - b.x) * k0; a.y = -22 + 13 * v - 26 * k0; b.y = -22 - 15 * v - 26 * k0; a.r = RR * (1 + 0.3 * v); b.r = RR * (1 - 0.25 * v); a.a += d * 0.42; b.a -= d * 0.42;
      if (u > 0.35 && !i) { i = 1; L.flip = d > 0; k.cut(L, 'parry', 0.2); k.go(L, x - d * 3,0.2); } if (u > 0.72 && i < 2) { i = 2; sfx('string', 2,0.5); }
    });
  // the one you see goes through you like light: strokes, and nothing
    a.on = false; for (i = 0; i < 7; i++) line(x - d * (26 - i * 3), -36 + i * 5, x + d * (6 + i * 4), -40 + i * 7,2,0.12); sfx('glass_clink', 0.7,0.6); sfx('gust', 1.6,0.5); k.play(L, 'guard', 0.1,1,2);
    X = b.x; yield* over(0.09, function (u) { b.z = 0.3; b.x = X + (x + d * 9 - X) * u; b.y = -22; b.a = d > 0 ? 0 : PI; }); sfx('clang', 0.7); sfx('clash_s', 0.6); st.top = 'r'; H.land(c, S, -d); loose(1.05); k.play(L, 'gutted', 0.2,0,1); L.airborne = true;
    X = L.x; k.play(A, 'se_pull', 0.3,0,0); i = 0; yield* over(0.4, function (u) { var e = sm(u); L.x = L.px = X + (x0 + d * 34 - X) * e; L.y = 15 * M.sin(e * PI) - 5; b.x = L.x + d * 9; b.y = L.y - 18; b.a = (d > 0 ? 0 : PI); if (u * 5 > i) { i++; grit(L.x, d); sfx('stone', 1.4,0.4); } });
    b.on = false; o.ring = 1; k.cut(A, 'se_grab', 0.02); sfx('lock', 0.6); L.y = 0; A.flip = d < 0; k.play(A, 'whirl'); st.top = 'r'; sfx('whoosh_s', 0.5); yield 0.08; k.play(L, 'flung'); L.trail = 0.3; k.hop(L, x + d * 10,20,0.34); L.airborne = true; clang(x0 + d * 28,-24,0.5); yield 0.12; k.play(A, 'overback', 0.4,0,2); yield 0.22; k.play(L, 'slam', 0.05,1,1); thud(L, 0.7); k.play(L, 'slam', 0.24,2,4); yield 0.28; if (yield* ending(c, A, L)) return; k.play(L, 'rise', 0.3); yield 0.28;
  });

  // His shadow strikes first. You guard against the shadow. He himself has walked round the other way, and takes you by the collar.
  add('F', 'shadowfirst', 'h', function* (c, A, L, d) {
    var q = k.actor(A.who, A.x, A.flip), v = { on: false, z: 0 }, x = L.x, x0 = A.x, i = 0;
    q.free = true; k.play(q, 'idle'); S.fx.hook = function (dt) { if (v.on) k.step(q, dt); };
    function shade(g, ox, fy) { if (!v.on) return; FY = fy; if (dark(q.x - ox, fy - 30)) R.Art.live7(g, q, q.x - ox, fy + q.y, st.clock, 2, MT[6]); else R.Art.live7(g, q, q.x - ox, fy + q.y, st.clock, 1, MT[0]); stroke(g, pen(q.x - ox, fy + 2), q.x - ox, fy + q.y + 1, A.x - ox, fy + A.y + 2, v.th || 1,0,8); }
    S.fx.back.push(function (g, ox, fy) { if (v.z < 0) shade(g, ox, fy); }); S.fx.front.push(function (g, ox, fy) { if (v.z >= 0) shade(g, ox, fy); });
    near(1.25); k.play(L, 'guard', 0.3,0,1); k.play(A, 'stand'); yield 0.14; if (o.shade) o.shade.r = 0; v.on = true; v.z = 1; v.th = 4; k.play(q, 'tell_S', 0.34,0,3); sfx('curtain', 1.4,0.6); sfx('string', 0.4,0.7);  // it gets up from the floor beside him and does what he does not
    yield* over(0.24, function (u) { q.x = q.px = x0 + d * 14 * u; q.y = 13 * sm(u); }); k.play(q, 'sprint'); sfx('whoosh_f', 0.6,0.7); yield* over(0.2, function (u) { q.x = q.px = x0 + d * (14 + 13 * u * u); v.th = 3 - 2 * u; });
    k.cut(q, 'strike', 0.12); k.cut(L, 'parry', 0.12); L.y = 0; near(1.2, x - d * 24); k.play(A, 'walk'); A.flip = d < 0;
    function* him() { yield* over(0.62, function (u) { var t = PI * (1 - sm(u)); A.x = A.px = x + d * 40 * M.cos(t) - (x + d * -40 - x0) * (1 - sm(u * 2)); A.y = -14 * M.sin(t); A.flip = u > 0.86 ? d > 0 : d < 0; if (u * 4 > i) { i++; sfx('step', 0.6 + i * 0.05,0.6); } }); }
    yield* also(him, (function* () { yield 0.12; st.top = 'p'; k.arc(q, 0,40,0); for (var i = 0; i < 5; i++) line(x - d * (30 - i * 5), -58 + i * 9, x + d * (8 + i * 3), -44 + i * 11,2,0.12); sfx('gust', 1.5,0.6); sfx('whoosh_s', 1.5,0.5); k.play(L, 'guard', 0.3,1,2); yield 0.24; k.play(q, 'stand'); k.play(L, 'stand'); sfx('hunt_silence', 1,0.4); yield 0.2; })());
    k.cut(A, 'se_pull', 0.14); st.top = 'r'; yield 0.1; clang(x + d * 4,-30,0.5); sfx('lock', 0.6); L.hurt = 0.1; yield 0.05; H.land(c, S, d); loose(1.05); k.play(L, 'undone', 0.3,0,2); L.airborne = true; L.trail = 0.2; L.flip = d > 0; A.y = 7;
    yield* over(0.32, function (u) { L.x = L.px = x + d * 44 * u; A.x = A.px = x + d * (40 - 38 * u); L.y = -34 * M.sin(PI * M.min(1, u * 1.02)); A.y = 7 * (1 - u) + 6 * M.sin(u * PI); });
    put(L, L.x, 0); off(A); k.play(L, 'slam', 0.05,1,1); thud(L, 0.9); A.flip = d < 0; k.play(L, 'slam', 0.24,2,4); v.z = -1; v.th = 1; k.play(q, 'walk'); q.flip = d < 0; k.play(A, 'stand'); var X = q.x, Y = q.y; yield* over(0.36, function (u) { q.x = q.px = X + (A.x - X) * sm(u); q.y = Y * (1 - u); v.th = 1 + 3 * u; });  // and it lies down at his feet again
    v.on = false; if (o.shade) o.shade.r = 1; sfx('curtain', 0.8,0.5); if (yield* ending(c, A, L)) return; k.play(L, 'rise', 0.3); k.play(A, 'walk'); A.flip = d < 0; k.go(A, S.mid - d * 33,0.4, k.eIO); yield 0.3; k.play(L, 'walk'); k.go(L, S.mid + d * 33,0.24); yield 0.2;
  });

  // == coming in
  // the hood, as large as the page: a slanted, broken sail of stone, black on white, that leans as the great one does. u: how far it has turned to you: a brow comes forward on its long side, and under it, out of the middle, is a mask
  function hood(g, u, fy, dy) {
    var H0 = R.Engine.H, px = 134, py = 34 + dy, b = R.Grit.beat() % 3, y, l, r, t, x, i, q = sm(u * 1.5), v = sm((u - 0.3) / 0.7), B0 = 112, mx = px - 38 + 30 * (1 - v), my = py + B0 + 24, w, lip = px - 78;
    fill(g, MT[6], 0,0,180, H0); for (i = 0; i < 12; i++) { x = -30 + i * 20; stroke(g, MT[5], x, -10 + 60 * h(i, 2,5), x + 40 + 40 * h(i, 3,5), 150 + 200 * h(i, 2,5), 1 + 2 * h(i, 4,5), 1, i); }
    for (y = M.max(0, M.floor(py)); y < H0; y++) {
      t = y - py; l = px - 3 - t * 0.67; if (t > B0) l += ((t < B0 + 9 ? lip + (t - B0) * 1.5 : lip + 13 - (t - B0 - 9) * 0.13) - l) * q; r = px + 2 + t * 0.08 + (t > 34 ? 5 : 0) + (t > 38 && t < 52 ? -4 : 0) + (t > 120 ? 6 : 0) - (t < 12 ? (12 - t) * 0.5 : 0); l += (h(y >> 1,1, b) - 0.5) * 3 + (h(y >> 3,5,9) - 0.5) * 4; r += (h(y >> 1,2, b) - 0.5) * 3; if (r > l) fill(g, MT[0], l, y, r - l, 1);
      if (t > 20 && h(y >> 2,3, b) > 0.5) fill(g, MT[2], px - 2 - t * 0.17, y, 2,1); if (t > 30 && h(y >> 2,4, b) > 0.6) fill(g, MT[3], r - 6, y, 2,1); if (t > 12 && h(y >> 1,6, b) > 0.6) fill(g, MT[1], px - t * 0.36, y, 5,1);
    }
    function brow(x) { return py + B0 + 3 - (x - lip) * 0.3; }
    if (v > 0) for (y = -34; y < 36; y++) { t = y / 36; w = (t < 0 ? M.sqrt(1 - t * t * 1.1) : M.sqrt(1 - M.pow(t, 2.4)) * (1 - t * 0.24)) * 22 * (0.3 + 0.7 * v); if (!(w > 0)) continue; for (x = -w; x < w; x++) { l = mx + x + y * 0.07; if (my + y < brow(l) + 2 * h(l >> 1,3, b)) continue; r = x > w * 0.55 || my + y < brow(l) + 7 ? 4 : h(y >> 1, x >> 3, b) > 0.86 ? 5 : 6; if (M.abs(x - 7 - M.sin(y * 0.6) * 1.6 + y * 0.16) < 0.7 && y < 2) r = 0; if (M.abs(M.abs(x + 1) - 9.4 * v) < 4 * M.sqrt(M.max(0,1 - (y - 3) * (y - 3) / 18)) * v) r = 0; fill(g, MT[r], l, my + y, 1,1); } }
    if (q > 0) for (x = lip + 2; x < lip + 76 * q; x++) if (h(x >> 1,8, b) > 0.16) fill(g, MT[4], x, brow(x) - 1,1, h(x >> 2,9, b) > 0.5 ? 2 : 1);  // the edge of the brow, one dry stroke
    if (v > 0) for (y = my + 40; y < H0; y++) if (h(y, 5, b) > 0.08) fill(g, RED[h(y >> 2,6, b) > 0.6 ? 4 : 3], mx - 2 + (y - my) * 0.05 + M.sin(y * 0.06 + T * 2) * 2, y, (4 + 2 * h(y >> 2,7, b)) * v, 1);
  }
  // the white page: nothing but one line, and you beside it, so small
  function white(g, q) {
    var H0 = R.Engine.H, i, x, y, a = q.a, c = M.cos(a), s = M.sin(a), bx = 96, by = H0 * 0.56, n, w, t, b = R.Grit.beat() % 3;
    fill(g, MT[6], 0,0,180, H0); for (i = 0; i < 30; i++) { x = h(i, 1, b + 60) * 200 - 20; y = h(i, 2, b + 60) * H0; stroke(g, MT[5], x, y, x + 8 + 34 * h(i, 3,5), y + 2,1,1, i); }
    n = M.abs(c) > M.abs(s) ? 'x' : 'y'; for (i = -240; i < 240; i++) { x = bx + c * i; y = by + s * i; if (x < -20 || x > 200 || y < -20 || y > H0 + 20) continue; w = (2.4 + (i + 240) * 0.012 + (h(i >> 1,3, b) - 0.5) * 1.6) * q.w; if (n === 'x') fill(g, MT[0], x, y - w / 2,2, w); else fill(g, MT[0], x - w / 2, y, w, 2); }
    t = q.p; x = bx + c * t - s * 9; y = by + s * t + c * 9 - 3; i = M.sin(T * 15) * 2; for (w = 0; w < 14; w++) fill(g, MT[0], x + c * w, y + 1 + s * w * 0.9,2,1); fill(g, MT[0], x - 1 + i * 0.7, y - 4,1,5); fill(g, MT[0], x + 1 - i * 0.7, y - 4,1,5); for (w = 0; w < 6; w++) fill(g, Q7.wood[w > 3 ? 1 : 2], x - 1.5 - (5 - w) * 0.1, y - 9 + w, 3 + w * 0.3,1); fill(g, Q7.wood[3], x - 1, y - 11,3,3); fill(g, MT[0], x + 1, y - 10,1,1);
  }
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, m = s.mid, q = { say: 'white', a: -0.62, w: 1, p: -96, u: 0, ring: 0, dy: 60 }, i;
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    st.behind = function (g, ox, fy, hh) { if (b0) b0(g, ox, fy, hh); };
    st.front = function (g, ox, fy, hh) { FY = fy; if (q.say === 'white') white(g, q); else if (q.say === 'hood') hood(g, q.u, fy, q.dy); else if (q.ring > 0) { var x = V.x - 24 - ox, y = fy - 24, r = 23; other(g, x, y, r * (1.5 - 0.5 * q.ring), 1, q.ra, 1 + 2 * q.ring); half(g, x, y, r, 1, q.ra); } if (f0) f0(g, ox, fy, hh); };
    try {
      P.free = V.free = true; P.hidden = V.hidden = true; o.ring = 0; jump(1, m); sfx('hunt_silence', 1,0.3); sfx('bell_far', 0.4,0.4); yield 0.35;
      for (i = 0; i < 9; i++) { if (i === 4) sfx('string', 0.3,0.7); sfx('step', 1.6 + (i & 1) * 0.12,0.35); sfx('stone', 2,0.12); yield* over(0.24, function (u) { var v = (i + u) / 9; q.p = -96 + 108 * v; q.a = -0.62 - 0.3 * v; q.w = 1 + 0.6 * v; }); }
      sfx('wind_turn', 0.5,0.7); yield* over(0.3, function (u) { q.w = 1.6 + 60 * u * u * u; }); q.say = 'hood'; sfx('hunt_silence', 1,0.6); yield* over(0.7, function (u) { q.dy = 60 - 46 * sm(u); });  // what it is the shadow of: a point of stone
      sfx('stone', 0.35,1); sfx('mask_off', 0.5,0.7); yield* over(0.75, function (u) { q.u = u; q.dy = 14 - 10 * u; }); sfx('big_bell', 0.6,0.5); yield 0.55;
      q.say = ''; put(V, 182,0); V.flip = true; V.hidden = P.hidden = false; k.play(V, 'se_shut'); put(P, m - 88,0); P.flip = false; k.play(P, 'walk'); k.go(P, m - 40,1, k.eLin); jump(1, m - 8); sfx('step', 0.6); yield 0.5; sfx('step', 0.66);
      k.play(V, 'walk'); k.go(V, m + 33,0.45, k.eLin); near(1.2, m); sfx('hunt_step', 0.8,0.6); yield 0.46; k.play(P, 'guard', 0.24,0,1); k.play(V, 'heave', 0.44,0,2); sfx('draw', 0.5); yield 0.3; k.play(V, 'se_open'); sfx('whoosh_s', 0.6); q.ring = 0.01; i = 0;
      yield* over(0.5, function (u) { q.ring = sm(u); q.ra = PI * 3 * (1 - M.pow(1 - u, 2)); }); sfx('big_bell', 1.2,0.7); sfx('clang', 0.5,0.8); hoop(V.x - 24,-24,44,1,0.26,4); k.shake(3); k.kick(0,3); near(1.35, m + 12); yield 0.6;
      q.ring = 0; o.ring = 1; k.play(V, 'se_grab', 0.3); sfx('lock', 0.7,0.7); near(1, m); yield 0.34;
    } finally {
      o.ring = 1; st.tick = tick; st.behind = b0 || null; st.front = f0 || null; P.hidden = V.hidden = P.free = V.free = false; put(P, m - 33,0); put(V, m + 33,0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // == how you lose
  // Night stays. Your shadow gets up before you do. It goes over to him, and he folds his cloak round it. What has no shadow is not there.
  // from very far: all of the dial, the stone with one half down, and he, as small as you were when you came. He throws one shadow. It has two heads
  function far(g, u) {
    var H0 = R.Engine.H, cx = 100, cy = H0 * 0.44, b = R.Grit.beat() % 3, i, a, x, y, w, e = sm(u), m = MT; fill(g, m[0], 0,0,180, H0);
    for (i = 0; i < 40; i++) fill(g, m[i % 4 ? 3 : 5], h(i, 1,70) * 180, h(i, 2,70) * cy * 0.86,1, i % 7 ? 1 : 2);
    for (i = 0; i < 260; i++) { a = i / 260 * 2 * PI; if (h(i >> 1,1, b + 71) < 0.14) continue; fill(g, m[M.sin(a) > 0 ? 5 : 3], cx + 84 * M.cos(a), cy + 27 * M.sin(a), 2,1); } for (i = 0; i < 24; i++) { a = i / 12 * PI + 0.2; stroke(g, m[3], cx + 40 * M.cos(a), cy + 13 * M.sin(a), cx + 78 * M.cos(a), cy + 25 * M.sin(a), i & 1 ? 1 : 1.6,0, i); }
    for (i = 0; i < 74; i++) { w = i / 74; a = cx + 13 - w * 33; x = cx + 13 - w * 13 + (h(i >> 2,3,5) - 0.5) * 3; fill(g, m[0], a, cy - 74 + i, x - a, 1); fill(g, m[6], a, cy - 74 + i, 1,1); if (h(i >> 1,4, b) > 0.3) fill(g, m[4], x, cy - 74 + i, 1,1); }  // yours, dark
    D.shape(g, m[1], [cx + 4, cy + 1, cx + 22, cy, cx + 66, cy + 14, cx + 46, cy + 17], 1,3); for (i = 0; i < 5; i++) D.shape(g, m[6], [cx + 22 + i * 8, cy + 3 + i * 2.3, cx + 27 + i * 8, cy + 3 + i * 2.4, cx + 21 + i * 8, cy + 9 + i * 1.6, cx + 19 + i * 8, cy + 8 + i * 1.6], 0, i);  // his, with all its light
    x = cx - 52; y = cy + 10; w = 30 + 84 * e; for (i = 0; i < w; i++) { a = i / w; fill(g, m[h(i >> 1,6, b) > 0.2 ? 5 : 4], x - 2 - i * 0.12 - a * 7, y + i, 4 + a * 14,1); }
    y += w; x -= 2 + w * 0.12; for (i = 0; i < 20 * e; i++) { fill(g, m[5], x - 7 - i * 0.35 + i * 0.1, y + i, M.max(1,9 - i * 0.42), 1); a = 6.2 * M.sqrt(M.max(0,1 - (i - 6) * (i - 6) / 40)); if (i < 13) fill(g, m[5], x + 8 - a, y + i, a * 2,1); }  // a point like his, and a round one like yours
    x = cx - 52; y = cy + 10; for (i = 0; i < 17; i++) { w = i / 17; fill(g, m[0], x - 1 + 3 * (1 - w) - w * 3, y - 17 + i, 3 + w * 4,1); fill(g, m[6], x - 2 + 3 * (1 - w) - w * 3, y - 17 + i, 1,1); fill(g, m[5], x + 3 + w, y - 17 + i, 1,1); } fill(g, m[6], x - 1, y - 12,2,3); fill(g, RED[4], x - 1, y - 8,1,6);
  }
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, q = k.actor(P.who, P.x, P.flip), v = { on: false, shut: 0, gone: 0, th: 0, far: 0 }, d, i, x;
    function mine() { return !(R.Scenes.nfight && R.Scenes.nfight.stage !== s); }
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = q.drift = 0; }; st.each = function (dt) { if (v.on) k.step(q, dt); };
    st.behind = function (g, ox, fy, hh) { if (b0) b0(g, ox, fy, hh); if (!v.on) return; if (v.th) stroke(g, MT[5], P.x - ox, fy + 2, q.x - ox, fy + 1, v.th, 0,4); R.Art.live7(g, q, q.x - ox, fy + q.y, st.clock, 2, MT[6]); };
    st.front = function (g, ox, fy, hh) {
      if (!mine()) { st.front = f0 || null; return; } if (v.far > 0) { far(g, v.far); return; } var i, w, y, a, b = R.Grit.beat() % 3, n, x0;
      if (v.shut > 0) { x0 = V.x - ox; n = 58; for (i = 19; i < n; i++) { w = 5 + i * 0.42 + 4 * M.sin(i * 0.2); a = x0 + d * (3 + (w + 5) * v.shut); fill(g, MT[0], M.min(x0 - d * i * 0.1, a), fy + V.y - n + i, M.abs(a - x0 + d * i * 0.1), 1); if (h(i >> 1,2, b) > 0.1) fill(g, MT[6], a - 1, fy + V.y - n + i, 1.5,1); if (h(i >> 1,5, b) > 0.6) fill(g, MT[3], x0 + d * w * 0.5 * v.shut, fy + V.y - n + i, 1,1); } }
      if (v.gone > 0) {  // from the feet up there is less of you
        g.save(); g.beginPath(); for (i = 0; i < 60; i++) { y = i - 60 * v.gone + 8 * (h(i, 3, b) - 0.5); if (y > 0) for (w = -3; w < 3; w++) if (y > 9 || h(i, w + 9, b) * 9 < y) g.rect(M.round(P.x - ox) + w * 9, fy + 2 - i, 9,1); } g.clip(); R.Art.live7(g, P, P.x - ox, fy, st.clock, 0,0); g.restore();
      }
      if (f0) f0(g, ox, fy, hh);
    };
    if (o.rays.r >= 5) { o.fin.side = 'r'; if (o.fin.lay === undefined) o.fin.lay = 0.35; o.fin.crack = o.fin.down = o.fin.out = 1; }
    S.over = 'r'; S.busy = true; S.pace = null; st.breathe(false); if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; } if (R.Art.hit7) R.Art.hit7.clear(); P.free = V.free = true; off(P); off(V); P.hidden = V.hidden = false; st.top = 'p'; i = /slam|tumble|kneel|undone|launch|flung/.test(V.clip); d = P.x < V.x ? -1 : 1; if (M.abs(V.x - P.x) < 62) { k.play(V, 'walk'); k.go(V, P.x - d * 74,0.5, k.eIO); }
    if (P.clip !== 'slam') { P.flip = d > 0; k.play(P, 'slam', 0.46,0,4); sfx('land', 0.8,0.7); } V.flip = d < 0; near(1.15, (P.x * 0.55 + V.x * 0.45)); if (i) { k.play(V, 'rise', 0.5); yield 0.3; } yield 0.24; k.play(V, 'stand');
    if (!o.dark) { sfx('eclipse', 0.7,0.9); if (B.flip) B.flip(S, 0.5, d); yield 0.7; } o.dark = 1; sfx('hunt_silence', 1,0.7); yield 0.3;
  // it gets up
    q.free = true; q.x = q.px = P.x; q.flip = P.flip; k.play(q, 'slam', 0.1,4,4); v.on = true; v.th = 3; if (o.shade) o.shade.p = 0; near(1.45, P.x - d * 14); cam.fast = 3; sfx('string', 0.35,0.7); yield 0.1; k.play(q, 'rise', 1); k.go(q, P.x - d * 15,1, k.eIO); yield 1; k.play(q, 'stand'); q.flip = d < 0; yield 0.4; q.flip = d > 0; sfx('step', 1.4,0.3); yield 0.3;  // it looks back at you, once
    near(1.2, (P.x + V.x) / 2); cam.fast = 2.5; x = V.x + d * 15; k.play(q, 'walk'); i = M.abs(x - q.x) / 40; k.go(q, x, i, k.eLin); o.ring = 0; k.play(V, 'sd_open'); sfx('curtain', 0.5,0.6); yield* over(i, function (u) { v.th = 3 * (1 - u); if (u > 0.45 && P.clip === 'slam') { k.play(P, 'se_feel'); P.flip = d > 0; } }); v.th = 0;
    k.play(q, 'stand'); yield 0.2; k.play(V, 'se_hold'); sfx('curtain', 0.35,0.9); near(1.3, V.x + d * 30); cam.fast = 3; yield* over(0.55, function (u) { v.shut = sm(u); }); v.on = false; sfx('lock', 0.4,0.8); sfx('big_bell', 0.4,0.5); k.shake(1.5); yield 0.7;
    near(1.3, (P.x * 0.6 + V.x * 0.4)); cam.fast = 2.5; k.play(P, 'se_beg'); yield 0.55; V.flip = d > 0; k.play(V, 'stand'); o.ring = 1; x = V.x; yield 0.1; v.shut = 0; k.play(V, 'walk'); k.go(V, x - d * 62,1.5, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.55,0.5); sfx('step', 1.3,0.25); yield 0.34; }
    sfx('gust', 0.4,0.5); P.hidden = true; yield* over(1.1, function (u) { v.gone = 0.01 + u; }); v.gone = 0; k.play(V, 'stand'); sfx('candle_out', 0.5,0.6); yield 0.25;
    sfx('bell_far', 0.4,0.6); sfx('gust', 0.3,0.4); x = R.Engine.time; for (i = 0; i < 150; i++) { v.far = 0.01 + M.min(1, (R.Engine.time - x) / 2.4); yield 0.016; }
    st.tick = tick; st.each = null;  // the picture stays: a black page, he, and nobody
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
