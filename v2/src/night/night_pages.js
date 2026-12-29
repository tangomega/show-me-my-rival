// SHOW ME MY RIVAL 2.0 - the pages of the fortress: his file on you ('nfile'), the mask you put on ('nmask'), and a plain page ('npage').
(function (R) {
  'use strict';
  var E, T, U;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n, f) { try { R.Audio.music(n, f || 1); } catch (e) { /* silent */ } }
  function para(g, s, x, y, w, c, n) { var ls = R.Font.wrap(s, w), i; for (i = 0; i < ls.length; i++) { if (n !== undefined) { if (n <= 0) return y; T(g, ls[i].slice(0, n), x, y, c); n -= ls[i].length + 1; } else T(g, ls[i], x, y, c); y += 10; } return y; }

  // His file on you: where you stand between the three things you can do to somebody on his knees; a sentence of his; how you fought, as counts.
  // o: { night, deeds: {break,letup,betray}, word, says, counts: [{sit,k,n,of}], him: what you know of him or null, did: tonight's deeds, button, done }
  var fi = {
    enter: function (o) { E = R.Engine; U = R.NightUI; T = U.T; fi.o = o; fi.t = 0; fi.pressed = null; fi.b = [{ id: 'go', s: o.button, x: 3, y: E.H - 25 - Math.min(8, E.safe.bottom || 0), w: 174, h: 21 }]; music('bonfire'); sfx('type'); },
    update: function (dt) { var a = fi.t; fi.t += dt; if (Math.floor(a * 9) !== Math.floor(fi.t * 9) && fi.t < 9) sfx('type', 1, 0.25); },
    draw: function (g) {
      var D = R.D, o = fi.o, y = 8 + (E.safe.top || 0), n = Math.floor(fi.t * 34), i, q, d = o.deeds, all = d.break + d.letup + d.betray || 1, x, yy, A = [90, 0], B = [38, 52], C = [142, 52], extra = Math.max(0, Math.min(40, E.H - 330));
      D.rect(g, 0, 0, 180, E.H, 1); D.rect(g, 6, y + 3, 171, E.H - y - 34, 4); D.rect(g, 4, y, 171, E.H - y - 34, 10); D.rect(g, 4, y, 171, 14, 18); T(g, 'HIS FILE ON YOU', 10, y + 4, 10); T(g, 'NIGHT ' + o.night, 168, y + 4, 10, 'right');
      y += 24 + (extra >> 2); D.line(g, A[0], y + A[1] + 4, B[0], y + B[1], 1, 1); D.line(g, A[0], y + A[1] + 4, C[0], y + C[1], 1, 1); D.line(g, B[0], y + B[1], C[0], y + C[1], 1, 1);
      T(g, 'LET HIM UP', 90, y - 8, 1, 'center'); T(g, 'BROKE HIM', 38, y + 57, 1, 'center'); T(g, 'BETRAYED', 142, y + 57, 1, 'center');
      x = (A[0] * d.letup + B[0] * d.break + C[0] * d.betray) / all; yy = y + ((A[1] + 4) * d.letup + B[1] * d.break + C[1] * d.betray) / all; if (fi.t > 0.6 && d.break + d.letup + d.betray) { D.rect(g, x - 3, yy - 3, 7, 7, 10); D.rect(g, x - 2, yy - 2, 5, 5, 18); }
      y += 70; T(g, o.word, 90, y, 18, 'center'); y += 14 + (extra >> 3); y = para(g, o.says, 12, y, 156, 1, n) + 6 + (extra >> 3); n -= o.says.length;
      D.rect(g, 12, y - 4, 150, 1, 6);
      if (n > 0) { y = para(g, 'HOW YOU FOUGHT, WHETHER YOU KNEW IT OR NOT', 12, y, 156, 18, n) + 3; n -= 44; if (!o.counts.length && n > 0) { y = para(g, 'NO TWO MOMENTS ALIKE. HE WILL HAVE TO GUESS.', 12, y, 156, 1, n) + 4; n -= 44; } for (i = 0; i < o.counts.length && n > 0; i++) { q = o.counts[i]; y = para(g, U.YOU[q.sit] + ': ' + U.NAME[q.k] + ' ' + q.n + ' OF ' + q.of, 12, y, 158, 1, n) + 1; n -= 34; }
        if (o.counts.length && n > 0) { y = para(g, 'WHOEVER SITS IN THE GATE TOMORROW FIGHTS LIKE THIS.', 12, y + 2, 156, 18, n) + 2; n -= 52; } }
      i = E.H - 34 - (E.safe.top || 0);                                // below it, if there is room: your side of the same night
      if (n > 0 && o.did.length && y + 12 + o.did.length * 10 < i) { D.rect(g, 12, y, 150, 1, 6); y = para(g, 'WHAT YOU DID', 12, y + 5, 156, 18, n) + 1; n -= 12; for (q = 0; q < o.did.length && n > 0; q++) { y = para(g, { kiln: 'KILN: ', nave: 'NAVE: ', gate: 'GATE: ', road: 'HUNT: ' }[o.did[q].room] + { break: 'YOU BROKE HIM', letup: 'YOU LET HIM UP', betray: 'YOU BETRAYED HIM' }[o.did[q].deed], 12, y, 158, 1, n); n -= 24; } y += 3; }
      if (n > 0 && o.him && y + 32 < i) { D.rect(g, 12, y, 150, 1, 6); y = para(g, 'YOUR FILE ON HIM', 12, y + 5, 156, 18, n) + 1; n -= 16; if (!o.him.length) para(g, 'NOTHING SURE.', 12, y, 158, 1, n); for (q = 0; q < o.him.length && n > 0 && y + 10 < i; q++) { y = para(g, U.HE[o.him[q].sit] + ': ' + U.NAME[o.him[q].k] + ' ' + o.him[q].n + ' OF ' + o.him[q].of, 12, y, 158, 1, n); n -= 30; } }
      R.NightMap.button(g, fi.b[0], fi.pressed);
    },
    down: function (x, y) { fi.pressed = R.NightMap.hitB(fi.b, x, y); },
    up: function (x, y) { var k = R.NightMap.hitB(fi.b, x, y), p = fi.pressed; fi.pressed = null; if (fi.t < 9 && !(k && fi.t > 5)) { fi.t = 20; return; } if (k && k === p) { sfx('seal'); fi.o.done(); } },
    key: function () { if (fi.t < 9) { fi.t = 20; return; } sfx('seal'); fi.o.done(); }
  };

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
      if (m >= 0 || ma.ask) { i = ma.ask ? 0 : m; R.Mask.draw(g, 90, (ma.ask ? 78 : 78 + i * (E.H / 2 - 78)), Math.round(54 + i * i * E.H * 1.7), { col: R.Pal.hex[i > 0.75 ? 1 : 10], edge: R.Pal.hex[1] }); }
      if (ma.line) { ls = R.Font.wrap(ma.line, 160); for (i = 0; i < ls.length; i++) T(g, ls[i], 90, y + i * 11, 10, 'center'); }
      if (ma.ask) { R.NightUI.box(g, 20, y + 4, 140, 20, 10, 1); T(g, 'PUT ON THE MASK', 90, y + 11, 1, 'center'); }
    },
    down: function () {}, up: function (x) { if (x > -999) ma.taps++; }, key: function () { ma.taps++; }
  };

  // A few lines and a button. o: { head, lines, button, done, music }
  var pa = {
    enter: function (o) { E = R.Engine; U = R.NightUI; T = U.T; pa.o = o; pa.t = 0; pa.pressed = null; pa.b = [{ id: 'go', s: o.button, x: 3, y: E.H - 25 - Math.min(8, E.safe.bottom || 0), w: 174, h: 21 }]; if (o.music !== undefined) music(o.music); },
    update: function (dt) { pa.t += dt; },
    draw: function (g) { var i, y = Math.round(E.H * 0.3), j, ls; R.D.rect(g, 0, 0, 180, E.H, 1); T(g, pa.o.head, 90, y - 26, 18, 'center', 2); for (i = 0; i < pa.o.lines.length; i++) { ls = R.Font.wrap(pa.o.lines[i], 160); for (j = 0; j < ls.length; j++, y += 11) if (pa.t > i * 0.7) T(g, ls[j], 90, y, 10, 'center'); y += 6; } R.NightMap.button(g, pa.b[0], pa.pressed); },
    down: function (x, y) { pa.pressed = R.NightMap.hitB(pa.b, x, y); }, up: function (x, y) { var k = R.NightMap.hitB(pa.b, x, y), p = pa.pressed; pa.pressed = null; if (k && k === p) { sfx('select'); pa.o.done(); } }, key: function () { sfx('select'); pa.o.done(); }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nfile = fi; R.Scenes.nmask = ma; R.Scenes.npage = pa;
})(globalThis.RIVAL = globalThis.RIVAL || {});
