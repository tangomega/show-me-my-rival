// SHOW ME MY RIVAL 2.0 - the pages of the fortress: his file on you ('nfile'), the mask you put on ('nmask'), and a plain page ('npage').
(function (R) {
  'use strict';
  var E, T, U;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n, f) { try { R.Audio.music(n, f || 1); } catch (e) { /* silent */ } }
  function para(g, s, x, y, w, c, n) { var ls = R.Font.wrap(s, w), i; for (i = 0; i < ls.length; i++) { if (n !== undefined) { if (n <= 0) return y; T(g, ls[i].slice(0, n), x, y, c); n -= ls[i].length + 1; } else T(g, ls[i], x, y, c); y += 10; } return y; }

  // His file on you: three stains as large as your deeds, the word for what you are becoming, how you fought, and last and largest a sentence of his.
  // o: { night, deeds: {break,letup,betray}, word, says, counts: [{sit,k,n,of}], him: what you know of him or null, did: tonight's deeds, button, done }
  var S = R.Soot, M = Math, AT = [['break', 'BROKE'], ['letup', 'LET UP'], ['betray', 'BETRAYED']];
  var fi = {
    enter: function (o) { E = R.Engine; U = R.NightUI; T = U.T; fi.o = o; fi.t = 0; fi.pressed = null; fi.b = [{ id: 'go', s: o.button, x: 3, y: E.H - 25 - Math.min(8, E.safe.bottom || 0), w: 174, h: 21 }]; music('bonfire'); sfx('type'); },
    update: function (dt) { var a = fi.t, b = fi.t += dt; if (b > 1.6 && Math.floor(a * 9) !== Math.floor(b * 9) && b < 6) sfx('type', 1, 0.25); if (a < 0.4 && b >= 0.4) sfx('splash', 0.6, 0.6); },
    draw: function (g) {
      var o = fi.o, t = fi.t, top = 3 + (E.safe.top || 0), end = fi.b[0].y - 4, h = end - top, tall = h > 300, y = top, i, q, d = o.deeds, n, r, cy, x, ls, z, zh, most = 'break', all = d.break + d.letup + d.betray, room, y0;
      R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, h, 71, { deep: 5 });
      S.stroke(g, -4, y + 5, 190, 19, 0, 0, 34, false, true); S.big(g, 'HIS FILE ON YOU', 9, y + 9, 12, S.WHITE); T(g, 'NIGHT ' + o.night, 172, y + 11, S.BONE, 'right');
      // the stains
      cy = y + (tall ? 59 : 50); for (i = 0; i < 3; i++) { n = d[AT[i][0]]; if (n > d[most]) most = AT[i][0]; x = [33, 90, 147][i]; if (n) { r = Math.min(tall ? 34 : 28, (tall ? 20 : 16) + Math.sqrt(n - 1) * 8); S.stain(g, x, cy, r, i + 1, 3 + i, Math.min(1, (t - 0.4 - i * 0.35) / 0.9)); } else S.stain(g, x, cy, 3, 0, 9 + i, 1);
        if (t > 0.7 + i * 0.35) { if (n) S.big(g, String(n), x, cy - 6, 13, i === 1 ? S.INK : S.WHITE, { align: 'center' }); T(g, AT[i][1], x, cy + (tall ? 32 : 26), n ? S.INK : S.GREY, 'center'); } }
      y = cy + (tall ? 46 : 38); z = S.fit(o.word, tall ? 18 : 16, 160, 9); if (AT.filter(function (q) { return d[q[0]] === d[most]; }).length > 1) all = 0; if (t > 1.5) { S.stroke(g, 2, y - 4, 176, z + 10, all ? S.HUE[most] : 0, all ? most === 'letup' ? 4 : 3 : 0, 35, true, true); S.big(g, o.word, 90, y + 1, z, most === 'letup' && all ? S.INK : S.WHITE, { align: 'center', dry: 0, n: Math.floor((t - 1.5) * 30) }); }
      y += z + (tall ? 13 : 8);
      // how you fought, as counts: bars of cuts
      if (t > 2.2) { T(g, 'HOW YOU FOUGHT', 10, y, S.DEEP); y += 11; if (!o.counts.length) { T(g, 'NO TWO MOMENTS ALIKE.', 10, y, S.INK); y += 10; } for (i = 0; i < o.counts.length; i++, y += 11) if (t > 2.4 + i * 0.25) { q = o.counts[i]; T(g, U.YOU[q.sit], 10, y, S.INK); S.sign(g, q.k, 98, y - 2, 11, S.INK); T(g, U.NAME[q.k], 112, y, S.INK); T(g, q.n + '/' + q.of, 171, y, S.INK, 'right'); } if (o.counts.length) { T(g, 'TOMORROW HE FIGHTS LIKE THIS.', 10, y + 1, S.DEEP); y += 11; } } else y += 11 + Math.max(1, o.counts.length) * 11 + (o.counts.length ? 11 : 0);
      // the last sentence is his, and it takes what is left of the page
      y0 = y + 3; room = end - y0 - 9; for (z = tall ? 19 : 17; z > 8; z--) { ls = S.wrap(o.says, z, 160); zh = Math.round(z * 1.42); if (ls.length * zh <= room) break; }
      y = y0 + Math.max(2, (room - ls.length * zh) >> 1) + 3; n = Math.floor((t - 3.2) * 30); if (n > 0) { S.stroke(g, 6, y0, Math.min(168, n * 12) >> 3 << 3, 2, 0, 1, 36, false, true); for (i = 0; i < ls.length && n > 0; i++, y += zh) { S.big(g, ls[i], 10, y, z, S.INK, { n: Math.min(ls[i].length, n), dry: 0 }); n -= ls[i].length + 1; } }
      R.NightMap.button(g, fi.b[0], fi.pressed);
    },
    down: function (x, y) { fi.pressed = R.NightMap.hitB(fi.b, x, y); },
    up: function (x, y) { var k = R.NightMap.hitB(fi.b, x, y), p = fi.pressed; fi.pressed = null; if (fi.t < 9 && !(k && fi.t > 5)) { fi.t = 20; return; } if (k && k === p) { sfx('seal'); fi.o.done(); } },
    key: function () { if (fi.t < 9) { fi.t = 20; return; } sfx('seal'); fi.o.done(); }
  };

  // The white face, h half its height. It comes at you until there is only its inside
  function mask(g, x, y, h, dark) {
    var j, k, w, e, n = S.beat(), c = R.Pal.hex[dark ? S.INK : S.WHITE], q = R.Pal.hex[S.INK], a = Math.max(0, Math.round(y - h)), b = Math.min(E.H, Math.round(y + h)), row = function (cx, hw, col) { g.fillStyle = col; g.fillRect(Math.round(cx - hw), j, Math.max(1, Math.round(hw * 2)), 1); };
    for (j = a; j < b; j++) {
      k = (j - y) / h; w = (k < -0.1 ? Math.sqrt(1 - (k + 0.1) * (k + 0.1) / 0.82) : 1 - Math.pow((k + 0.1) / 1.1, 2.4) * 0.82) * h * 0.66; if (!(w > 0)) continue; e = (R.Grit.h(j, n, 91) - 0.5) * 2.4; row(x + e * 0.3, w + 2, q); row(x + e * 0.4, w + e * 0.5, c); if (dark) continue;
      g.fillStyle = R.Pal.hex[S.ASH]; g.fillRect(Math.round(x + w * 0.62 + e), j, Math.max(1, Math.round(w * 0.36)), 1); if (j % 3 === 0) g.fillRect(Math.round(x + w * 0.3 + e * 3), j, Math.round(w * 0.3), 1);
      e = 1 - Math.pow((k + 0.06) / 0.1, 2); if (e > 0) { e = Math.sqrt(e) * h * 0.17; row(x - h * 0.27, e, q); row(x + h * 0.25, e, q); } if (k > 0.42 && k < 0.47) row(x, h * 0.13, q); if (k > 0.02 && k < 0.24) row(x + h * 0.03, h * 0.014 + k * h * 0.08, R.Pal.hex[S.ASH]);
      if (k < -0.2 || k > 0.3) { e = x - h * 0.27 + Math.sin(k * 9) * h * 0.03; if (k > 0.3 && k < 0.62 || k < -0.35) { g.fillStyle = R.Pal.hex[S.GREY]; g.fillRect(Math.round(e), j, 1, 1); } }
    }
  }

  // Dawn. Somebody has to sit in it. o: { done }
  var ma = {
    enter: function (o) { E = R.Engine; U = R.NightUI; T = U.T; ma.o = o; ma.wideK = 0; ma.floors = [E.H - 110, E.H - 110]; ma.stage = R.NightSets.make(ma, 'n_gate'); ma.line = null; ma.taps = 0; ma.ask = false; ma.mask = -1; ma.slit = 0; ma.black = 1; music(null); E.co(ma.run); },
    say: function* (s, t) { ma.line = s; ma.taps = 0; while (t > 0 && !ma.taps) { yield 0.05; t -= 0.05; } ma.line = null; yield 0.25; },
    run: function* () {
      var S = ma.stage, k = S.kit, P = S.P, V = S.V, st = S.st, i, x = 336; S.busy = true; R.NightSets.place(S, 300, 38); S.busy = true; st.breathe(false); V.hidden = true; P.free = V.free = true; P.x = P.px = x - 40; S.o.doors = S.o.turn = 1; S.o.passed = 0; st.cam.hold = x - 30; st.cam.zf = 1.2; st.cam.foc = x - 30; ma.black = 0; sfx('gust', 0.8, 0.7);
      yield* ma.say('DAWN. THE GATE STANDS OPEN, AND SOMEBODY HAS TO SIT IN IT.', 4.2);
      k.play(P, 'walk'); k.go(P, x, 1.3, k.eLin); yield 1.3; P.flip = true; k.play(P, 'kneel', 0.6); sfx('step', 0.5); E.tween(S.o, 'doors', 0, 1.2); E.tween(S.o, 'turn', 0, 1.2); st.cam.zf = 1.6; st.cam.hold = x - 6; yield 1.4; sfx('big_bell', 0.5, 0.5);
      ma.ask = true; ma.taps = 0; yield function () { return ma.taps > 0; }; ma.ask = false; sfx('mind', 0.5); E.tween(ma, 'mask', 1, 1.5, 'in'); yield 1.5; ma.black = 1; sfx('big_bell', 0.4, 0.9); yield 0.8;
      // from inside: a slit of the church, and somebody in it
      P.hidden = false; P.x = P.px = 150; P.flip = false; V.hidden = true; k.play(P, 'idle'); st.cam.hold = 196; st.cam.zf = 1; ma.slit = 1; ma.black = 0; ma.mask = -1; yield* ma.say('AFTER A WHILE SOMEONE WITH A BLADE COMES UP THE AISLE.', 1); k.play(P, 'walk'); k.go(P, 236, 3, k.eLin); for (i = 0; i < 6; i++) { sfx('step', 0.7 + (i & 1) * 0.07, 0.8); yield 0.5; } k.play(P, 'idle', 0.3); sfx('draw', 0.9); yield 0.7;
      yield* ma.say('THE ONE IN THE MASK STANDS UP. HE IS WHO YOU WERE. YOU ARE THE NEW ONE.', 4.5); ma.black = 1; yield 0.5; ma.o.done();
    },
    update: function (dt) { ma.stage.update(dt); },
    draw: function (g) {
      var D = R.D, m = ma.mask, y = E.H - 58, i, ls; D.rect(g, 0, 0, 180, E.H, 1); if (!ma.black) ma.stage.draw(g); D.rect(g, 0, E.H - 76, 180, 76, 1);
      if (ma.slit && !ma.black) { i = E.H - 170; D.rect(g, 0, 0, 180, i, 1); D.rect(g, 0, i + 62, 180, E.H, 1); }
      if (m >= 0 || ma.ask) { i = ma.ask ? 0 : m; mask(g, 90, ma.ask ? 84 : 84 + i * (E.H / 2 - 84), 34 + i * i * E.H * 1.5, i > 0.75); }
      if (ma.line) { ls = R.Font.wrap(ma.line, 160); S.slab(g, y - 14, 90, true); for (i = 0; i < ls.length; i++) T(g, ls[i], 90, y + i * 11, S.BONE, 'center'); }
      if (ma.ask) { S.paper(g, 14, y + 1, 152, 26, 44); S.big(g, 'PUT ON THE MASK', 90, y + 8, 12, S.INK, { align: 'center' }); }
    },
    down: function () {}, up: function (x) { if (x > -999) ma.taps++; }, key: function () { ma.taps++; }
  };

  // A few lines and a button. o: { head, lines, button, second: a second button or nothing, done('go'|'second'), music }
  var pa = {
    enter: function (o) { E = R.Engine; U = R.NightUI; T = U.T; pa.o = o; pa.t = 0; pa.pressed = null; pa.b = [{ id: 'go', s: o.button, x: 3, y: E.H - 25 - Math.min(8, E.safe.bottom || 0), w: 174, h: 21 }]; if (o.second) { pa.b[0].y -= 24; pa.b.push({ id: 'second', s: o.second, x: 3, y: pa.b[0].y + 24, w: 174, h: 21, soft: true }); } if (o.music !== undefined) music(o.music); },
    update: function (dt) { pa.t += dt; },
    draw: function (g) { var i, y = Math.round(E.H * 0.3), j, ls, v = S.beat(), z = S.fit(pa.o.head, 30, 160); R.D.rect(g, 0, 0, 180, E.H, S.INK); g.drawImage(S.keep('pg' + v + E.H, function () { return S.from(180, E.H, function (x, y) { var d = Math.abs(y - E.H * 0.3 + 22 - (x - 90) * 0.16) + (S.big1(x + v * 30, y, 7) - 0.5) * 26 + (S.fl(x + v * 40, y) - 0.5) * 12, s = S.st(x + v * 17, y + v * 29); return d < 27 ? S.brush(d < 20 ? 5 : 4, s, 0.5) : d < 32 ? 2 : S.brush(d < 90 ? 1 : 0, s, 0.6); }); }).get(0), 0, 0); S.big(g, pa.o.head, 90, y - 38, z, S.INK, { align: 'center' }); y += 34; for (i = 0; i < pa.o.lines.length; i++) { ls = R.Font.wrap(pa.o.lines[i], 160); for (j = 0; j < ls.length; j++, y += 11) if (pa.t > i * 0.7) T(g, ls[j], 90, y, S.BONE, 'center'); y += 6; } pa.b.forEach(function (b) { R.NightMap.button(g, b, pa.pressed === b.id); }); },
    down: function (x, y) { pa.pressed = R.NightMap.hitB(pa.b, x, y); }, up: function (x, y) { var k = R.NightMap.hitB(pa.b, x, y), p = pa.pressed; pa.pressed = null; if (k && k === p) { sfx('select'); pa.o.done(k); } }, key: function (k) { sfx('select'); pa.o.done(pa.o.second && /^(2|Escape|esc|back|x)$/i.test(k) ? 'second' : 'go'); }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nfile = fi; R.Scenes.nmask = ma; R.Scenes.npage = pa;
})(globalThis.RIVAL = globalThis.RIVAL || {});
