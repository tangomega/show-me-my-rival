// SHOW ME MY RIVAL - the karma table as a toy: set six endings with a tap and see who would wait in fight 7. A proposal, not a rule of the game
// (the game itself knows the three pure ones and the mixed one; src/game/karma.js). Rule by the karma table's thread.
(function (R) {
  'use strict';
  var E, K, S = null, C2 = { align: 'center' }, W = ['S', 'G', 'F'], COL = { S: 19, G: 28, F: 30 }, ICON = { S: 'KILL', G: 'FREE', F: 'LIE' };
  var ST = { ruthless: 'FIRST VERSION', merciful: 'FIRST VERSION', deceitful: 'FIRST VERSION' }, PAGE = ['', 'IF YOU LOSE, HIS LAST BLOW', 'IF YOU WIN, YOUR LAST BLOW'], NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function who(l) {
    var n = { S: 0, G: 0, F: 0 }, o; l.forEach(function (m) { n[m]++; }); o = W.slice().sort(function (a, b) { return n[b] - n[a]; });
    if (n[o[0]] === 6) return { S: 'ruthless', G: 'merciful', F: 'deceitful' }[o[0]];
    if (n[o[1]] === n[o[2]]) return 'hollow'; o = n.S && o.indexOf('S') < 2 ? (o.indexOf('G') < 2 ? 'just' : 'cruel') : 'savior'; return o;
  }
  function buttons(g) { R.UI.button(g, 6, S.L.bottom - 38, 100, 32, ['HOW HE KILLS YOU', 'HOW IT ENDS', 'BACK TO HIM'][S.page], { glow: !S.page, accent: 21, pressed: S.press === 'more' }); R.UI.button(g, 112, S.L.bottom - 38, 62, 32, 'DONE', { pressed: S.press === 'done' }); }
  // his three finishing blows, or your three endings
  function read(g, w, y) {
    var o = S.page === 1 ? w.out : w.end; R.Font.draw(g, w.name, 90, y, 23, C2); y += 12; R.Font.draw(g, PAGE[S.page], 90, y, 21, C2); y += 15;
    if (!o) { R.Font.draw(g, 'Not written yet.', 90, y + 10, 9, C2); return; }
    W.forEach(function (m) { var l, i; if (!o[m]) return; g.fillStyle = K.hex(COL[m]); g.fillRect(5, y, 2, 8); R.Font.draw(g, NAME[m], 11, y, COL[m]); y += 10; R.Font.draw(g, o[m][0], 11, y, 23); y += 10; if (S.L.bottom - S.L.top < 330) { y += 4; return; } l = R.Font.wrap(o[m][1], 162); for (i = 0; i < l.length; i++) R.Font.draw(g, l[i], 11, y + i * 9, 9); y += l.length * 9 + 5; });
  }
  R.Scenes = R.Scenes || {};
  R.Scenes.demo_table = {
    who: who, peek: function () { return S && S.l; },
    enter: function () { E = R.Engine; K = R.SceneKit; S = { l: ['S', 'S', 'S', 'S', 'S', 'S'], now: 'ruthless', t: 0, seen: { ruthless: 1 }, L: K.layout(), turn: -1, page: 0 }; K.music('title', 1); },
    exit: function () { S = null; }, resize: function () { if (S) S.L = K.layout(); },
    update: function (dt) { if (S) S.t += dt; },
    draw: function (g) {
      var i, x, y, w, l, n, top, hex = K.hex, m; if (!S) return; top = S.L.top; g.fillStyle = hex(1); g.fillRect(0, 0, 180, E.H);
      R.Font.draw(g, 'HOW DID YOU END EACH FIGHT?', 90, top + 6, 21, C2); R.Font.draw(g, 'Tap one to change it.', 90, top + 17, 9, C2);
      for (i = 0; i < 6; i++) { m = S.l[i]; x = 5 + i * 29; y = top + 29; g.fillStyle = hex(i === S.turn && S.t < 0.12 ? 23 : COL[m]); g.fillRect(x, y, 25, 30); g.fillStyle = hex(2); g.fillRect(x + 1, y + 1, 23, 28); R.Font.draw(g, String(i + 1), x + 13, y + 4, 7, C2); R.Font.draw(g, ICON[m], x + 13, y + 17, COL[m], C2); }
      y = top + 66; w = R.DemoTable[S.now]; if (S.page) { read(g, w, y); buttons(g); return; }
      l = R.Font.wrap(w.law, 168); m = R.Font.wrap(w.rule, 168); n = Math.min(180, Math.max(50, S.L.bottom - 44 - y - 44 - (l.length + m.length) * 10));
      g.save(); g.beginPath(); g.rect(0, y, 180, S.t < 0.3 ? Math.round(n * S.t / 0.3) : n); g.clip(); if (!R.Demo.pic(g, 't_' + S.now, 0, y, 180, n, 0.9)) { g.fillStyle = hex(2); g.fillRect(0, y, 180, n); } g.restore(); y += n + 6;
      R.Font.draw(g, w.name, 90, y, 23, { align: 'center', scale: 2 }); y += 19; R.Font.draw(g, (ST[S.now] || 'ONLY AN IDEA') + '   ' + Object.keys(S.seen).length + ' OF 7 FOUND', 90, y, ST[S.now] ? 21 : 30, C2); y += 13;
      for (i = 0; i < l.length; i++) R.Font.draw(g, l[i], 90, y + i * 10, 10, C2); y += l.length * 10 + 3; for (i = 0; i < m.length; i++) R.Font.draw(g, m[i], 90, y + i * 10, 28, C2);
      buttons(g);
    },
    down: function (x, y) {
      var i, n; if (!S) return; if (y > S.L.bottom - 40) { S.press = x < 109 ? 'more' : 'done'; return; }
      i = Math.floor((x - 3) / 29); if (y < S.L.top + 24 || y > S.L.top + 62 || i < 0 || i > 5) return; S.l[i] = W[(W.indexOf(S.l[i]) + 1) % 3]; S.turn = i; K.sfx('select'); n = who(S.l);
      if (n !== S.now) { S.now = n; S.t = 0; S.seen[n] = 1; K.sfx('seal'); }
    },
    up: function (x, y) { var p = S && S.press; if (!p) return; S.press = null; if (y < S.L.bottom - 40) return; if (p === 'done') E.go('demo', { done: 'table' }, 0.4); else { S.page = (S.page + 1) % 3; K.sfx('select'); } },
    key: function (k) { if (S && k === 'OK') E.go('demo', { done: 'table' }, 0.4); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
