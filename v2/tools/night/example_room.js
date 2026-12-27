// The smallest complete room in the look: copy it to src/rooms/<id>_place.js and go on from there. See v2/LOOK.md.
//   node v2/tools/build_night.js --out /tmp/x/night.html --with v2/tools/night/example_room.js        then open /tmp/x/night.html?room=example
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H;
  var place = R.Grit.place({
    id: 'example', bounds: [0, 360], flakes: 14, wind: 0.6,
    build: function (K) {
      return {
        // the wall far away: one large light shape, black shapes before it, strokes of the brush in both
        wall: K.sheets(240, 260, function (x, y, v) { var u = K.md(x, 120) - 60, f = K.fl(x + v * 40, y), s = K.st(x + v * 17, y + v * 29), d = M.sqrt(u * u + (y - 170) * (y - 170)) + (f - 0.5) * 7; return y > 250 ? 0 : d < 40 ? (s > 0.9 ? 4 : 5) : d < 52 ? (s > 0.6 ? 4 : 3) : d < 57 ? 0 : s > 0.86 ? 2 : s < 0.1 ? 1 : 0; }),
        post: K.sheets(26, 260, function (x, y, v) { var f = K.fl(x + v * 23, y), a = M.abs(x - 13); return a > 8 + f * 3 ? -1 : a > 7 ? (f < 0.3 ? 3 : 0) : K.st(x * 2 + v * 11, y) > 0.92 ? 2 : 0; }),
        floor: K.sheets(300, 110, function (x, y, v) { var s = K.st(M.round(x * 0.6) + v * 31, y * 5 + v * 13); return y < 2 ? (s > 0.4 ? 4 : 0) : s > 0.8 + y / 400 ? (y < 30 ? 4 : 2) : 0; })
      };
    },
    back: function (p) { var K = p.K, x, i; for (x = -K.md(p.cx * 0.3, 120); x < 180; x += 120) p.g.drawImage(p.q.wall[p.v].get(p.hue), M.round(x), p.fy - 252, 240, 260); for (i = -1; i < 5; i++) { x = i * 90 + 20 - p.cx; if (x > -30 && x < 200) { p.g.drawImage(p.q.post[p.v].get(p.hue), M.round(x) - 13, p.fy - 258); if (p.o.lit) K.flame(p.g, x, p.fy - 60, i, p.t, p.wind); } } },
    floor: function (p) { p.K.fill(p.g, p.m[0], 0, p.fy, 180, 220); p.g.drawImage(p.q.floor[p.v].get(p.hue), -60 - M.round(p.K.md(p.cx, 60)), p.fy); }
  });
  F.room('example', { name: 'THE EXAMPLE', arena: place, options: function () { return { lit: true }; }, music: 'nave', text: { look: 'HE KNEELS.', says: '"WELL?"', break: { act: 'WHAT YOU DO.', after: ['WHAT IT DID.'] }, letup: { act: 'WHAT YOU DO.', after: ['WHAT IT DID.'] }, betray: { act: 'WHAT YOU DO.', after: ['WHAT IT DID.'] } } });
  F.on('example', {
    enter: function* (S) { var k = S.kit; S.P.x = S.P.px = S.mid - 90; k.play(S.P, 'walk'); k.go(S.P, S.mid - 33, 1.4, k.eLin); yield 1.4; k.play(S.P, 'idle', 0.2); },
    kneel: function* (S) { var k = S.kit; k.play(S.V, 'kneel', 0.3); H.near(S, 1.3, S.V.x - 14); yield 0.8; },
    break: function* (S) { R.Grit.stain.pour('break', S.V.x, -20, 1.2); S.kit.play(S.V, 'death', 0.7); yield 1.6; },
    letup: function* (S) { R.Grit.stain.pour('letup', S.V.x, -20, 2); S.kit.play(S.V, 'rise', 0.8); yield 1.8; },
    betray: function* (S) { R.Grit.stain.pour('betray', S.V.x, -20, 0.8); S.kit.play(S.V, 'death', 0.7); yield 1.6; }
  });
  // your Strike: one step in, one cut, and from now on the two of them stand 30 further on
  F.add('example', 'S', 'cut', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit; k.play(A, 'tell_S', 0.16); yield 0.16; k.cut(A, 'strike', 0.06); k.go(A, L.x - d * 24, 0.08, k.eIn); yield 0.08;
    H.clang(S, L.x - d * 8, -26, 1, H.rad(d, -0.6)); H.land(c, S, d); k.play(L, 'stagger', 0.4); k.go(L, L.x + d * 34, 0.4, k.eOut); S.go(S.mid + d * 30); yield 0.5;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
