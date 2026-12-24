// SHOW ME MY RIVAL - the karma table as a toy: set six endings with a tap and see who would wait in fight 7. A proposal, not a rule of the game
// (the game itself knows the three pure ones and the mixed one; src/game/karma.js). Rule by the karma table's thread.
(function (R) {
  'use strict';
  var E, K, S = null, C2 = { align: 'center' }, W = ['S', 'G', 'F'], COL = { S: 19, G: 28, F: 30 }, ICON = { S: 'KILL', G: 'FREE', F: 'TRICK' };
  var WHO = {
    ruthless: ['THE RUTHLESS', 'You killed all six. Now you are the one who runs.', 'FIRST VERSION'], merciful: ['THE MERCIFUL', 'You spared all six. A champion asks for a fair duel.', 'FIRST VERSION'], deceitful: ['THE DECEITFUL', 'You tricked all six. It will lie to you once.', 'FIRST VERSION'],
    just: ['THE JUST', 'You killed and you spared. He wants to know by what right.', 'IDEA'], cruel: ['THE CRUEL', 'You killed and you tricked. It learned both from you.', 'IDEA'], savior: ['THE SAVIOR', 'You spared and you tricked. Somebody kind has come to keep you.', 'IDEA'], hollow: ['THE HOLLOW', 'Nobody can say what you are. Neither can he.', 'IDEA']
  };
  function who(l) {
    var n = { S: 0, G: 0, F: 0 }, o; l.forEach(function (m) { n[m]++; }); o = W.slice().sort(function (a, b) { return n[b] - n[a]; });
    if (n[o[0]] === 6) return { S: 'ruthless', G: 'merciful', F: 'deceitful' }[o[0]];
    if (n[o[1]] === n[o[2]]) return 'hollow'; o = n.S && o.indexOf('S') < 2 ? (o.indexOf('G') < 2 ? 'just' : 'cruel') : 'savior'; return o;
  }
  R.Scenes = R.Scenes || {};
  R.Scenes.demo_table = {
    who: who,
    enter: function () { E = R.Engine; K = R.SceneKit; S = { l: ['S', 'S', 'S', 'S', 'S', 'S'], now: 'ruthless', t: 0, seen: { ruthless: 1 }, L: K.layout(), turn: -1 }; K.music('title', 1); },
    exit: function () { S = null; }, resize: function () { if (S) S.L = K.layout(); },
    update: function (dt) { if (S) S.t += dt; },
    draw: function (g) {
      var i, x, y, w, l, n, top, hex = K.hex, m; if (!S) return; top = S.L.top; g.fillStyle = hex(1); g.fillRect(0, 0, 180, E.H);
      R.Font.draw(g, 'HOW DID YOU END EACH FIGHT?', 90, top + 4, 21, C2); R.Font.draw(g, 'Tap one to change it.', 90, top + 15, 9, C2);
      for (i = 0; i < 6; i++) { m = S.l[i]; x = 5 + i * 29; y = top + 28; g.fillStyle = hex(i === S.turn && S.t < 0.12 ? 23 : COL[m]); g.fillRect(x, y, 25, 30); g.fillStyle = hex(2); g.fillRect(x + 1, y + 1, 23, 28); R.Font.draw(g, String(i + 1), x + 13, y + 4, 7, C2); R.Font.draw(g, ICON[m], x + 13, y + 17, COL[m], C2); }
      y = top + 66; n = Math.max(60, S.L.bottom - 44 - 62 - y); n = Math.min(n, 180);
      g.save(); g.beginPath(); g.rect(0, y, 180, S.t < 0.3 ? Math.round(n * S.t / 0.3) : n); g.clip(); if (!R.Demo.pic(g, 't_' + S.now, 0, y, 180, n, 0.9)) { g.fillStyle = hex(2); g.fillRect(0, y, 180, n); } g.restore(); y += n + 6;
      w = WHO[S.now]; R.Font.draw(g, w[0], 90, y, 23, { align: 'center', scale: 2 }); y += 20; l = R.Font.wrap(w[1], 168); for (i = 0; i < l.length; i++) R.Font.draw(g, l[i], 90, y + i * 10, 10, C2); y += l.length * 10 + 3;
      R.Font.draw(g, w[2] + '   ' + Object.keys(S.seen).length + ' OF 7 FOUND', 90, y, w[2] === 'IDEA' ? 30 : 21, C2);
      R.UI.button(g, 30, S.L.bottom - 38, 120, 32, 'DONE', { glow: true, accent: 21, pressed: S.press });
    },
    down: function (x, y) {
      var i, n; if (!S) return; if (y > S.L.bottom - 40) { S.press = true; return; }
      i = Math.floor((x - 3) / 29); if (y < S.L.top + 24 || y > S.L.top + 62 || i < 0 || i > 5) return; S.l[i] = W[(W.indexOf(S.l[i]) + 1) % 3]; S.turn = i; K.sfx('select'); n = who(S.l);
      if (n !== S.now) { S.now = n; S.t = 0; S.seen[n] = 1; K.sfx('seal'); }
    },
    up: function (x, y) { if (S && S.press) { S.press = false; if (y > S.L.bottom - 40) E.go('demo', { done: 'table' }, 0.4); } },
    key: function (k) { if (S && k === 'OK') E.go('demo', { done: 'table' }, 0.4); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
