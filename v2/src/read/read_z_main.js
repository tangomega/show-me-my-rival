// SHOW ME MY RIVAL 2.0 - prototype "Know him": the page round the fight. Title, what you know of him, and the start.
// The same Rival waits until you have beaten him; then another night, another man under the same mask. Kept in localStorage 'rival2.read.v1'.
(function (R) {
  'use strict';
  var Q = R.Read, KEY = 'rival2.read.v1', E, D, U, S = null, store = null, notes = [];
  function fresh() { return { v: 1, seed: Math.floor(Math.random() * 1e9), night: 1, turn: Math.floor(Math.random() * 4), tries: 0, best: 0, taught: false, slow: false, know: null }; }
  function save() { try { if (store) store.setItem(KEY, JSON.stringify(D)); } catch (e) { /* play on in memory */ } }
  function know() { return D.know || (D.know = { first: {}, second: {}, sign: false }); }
  function sfx(n) { try { R.Audio.sfx(n); } catch (e) { /* silent */ } }
  // the first night a plain man, then each manner in turn, begun at a place that is yours
  function manner() { return D.night < 2 ? '' : Q.MANNERS[(D.night - 2 + (D.turn || 0)) % 4]; }
  function fight(lesson) { D.tries++; save(); E.go('rfight', { man: Q.man(D.seed, manner()), teach: D.night === 1, lesson: lesson, slow: D.slow, know: know(), done: over, first: D.tries > 1 ? 'THE SAME RIVAL. YOU KNOW MORE NOW' : null }, 0.25); }
  function over(r) { notes.push({ night: D.night, tryNo: D.tries, won: r.won, slow: D.slow, man: r.F.man, log: r.log }); D.taught = true; D.know = r.know; if (r.won) D.best++; save(); E.go('rpage', { r: r }, 0.35); }
  function next() { D.seed = Math.floor(Math.random() * 1e9); D.night++; D.tries = 0; D.know = null; save(); fight(false); }
  function copy() { var t = 'KNOW HIM, play notes\n' + notes.map(function (n) { return 'night ' + n.night + ' try ' + n.tryNo + (n.won ? ' WON' : ' LOST') + (n.slow ? ' slow' : '') + ' ' + JSON.stringify(n.man) + '\n' + n.log.map(function (l) { return l.join(' '); }).join('\n'); }).join('\n\n'); try { navigator.clipboard.writeText(t).then(function () { said = 'COPIED'; }, function () { said = 'COPYING IS BLOCKED HERE'; }); } catch (e) { said = 'COPYING IS BLOCKED HERE'; } }
  var said = null, press = null;
  function pageScene(draw, list) { return { enter: function (o) { this.o = o || {}; press = null; said = null; }, draw: function (g) { var i, l = list(this.o); R.D.rect(g, 0, 0, E.W, E.H, S.INK); draw(g, this.o); for (i = 0; i < l.length; i++) U.button(g, l[i], press === l[i].k); }, down: function (x, y) { press = U.hit(x, y, list(this.o)); if (press) sfx('tick'); }, up: function (x, y) { var a = press; press = null; if (a && U.hit(x, y, list(this.o)) === a) { sfx('select'); act(a); } }, key: function (q) { if (q === 'OK') act(list(this.o)[0].k); } }; }
  function act(a) { if (a === 'go') fight(!D.taught); else if (a === 'lesson') fight(true); else if (a === 'slow') { D.slow = !D.slow; save(); } else if (a === 'next') next(); else if (a === 'copy') copy(); else E.go('rtitle', {}, 0.25); }
  function buttons(l) { var y = E.H - 12 - (E.safe.bottom || 0) - l.length * 30; return l.map(function (b, i) { return { k: b[0], s: b[1], quiet: i > 0, x: 22, y: y + i * 30, w: 136, h: 25 }; }); }
  function para(g, s, y, c, w) { var l = R.Font.wrap(s, w || 150), i; for (i = 0; i < l.length; i++) U.T(g, l[i], 90, y + i * 12, c, 'center'); return y + l.length * 12; }
  function cell(g, x, y, a) { if (a) S.sign(g, a, x, y - 3, 12, S.WHITE); else U.T(g, '?', x, y, S.DUST, 'center'); }

  R.Scenes.rtitle = pageScene(function (g) {
    var y = Math.round(E.H * 0.13); S.big(g, 'KNOW HIM', 90, y, 26, S.WHITE, { align: 'center' }); S.stroke(g, 14, y + 40, 152, 6, 0, 5, 3, true);
    S.him(g, 98, y + 84, true); S.you(g, 74, y + 84, 0); y = para(g, 'NOTHING TO COUNT. WATCH HIS BODY. LEARN HIS HABITS. CATCH HIS LIES.', y + 100, S.BONE);
    U.T(g, 'NIGHT ' + D.night + (D.best ? '   BEATEN ' + D.best : ''), 90, y + 10, S.GREY, 'center');
  }, function () { return buttons([['go', D.tries ? 'MEET HIM AGAIN' : 'MEET HIM'], ['lesson', 'SHOW ME HOW'], ['slow', D.slow ? 'PACE: SLOWER' : 'PACE: NORMAL']]); });

  R.Scenes.rpage = pageScene(function (g, o) {
    var r = o.r, q = know(), y = (E.safe.top || 0) + 14, z = Q.SITS; S.big(g, r.won ? 'HE KNEELS' : 'HE READ YOU', 90, y, 18, S.WHITE, { align: 'center' }); y += 34; U.T(g, r.won ? 'TRY ' + D.tries + ', ' + r.F.n + ' EXCHANGES' : 'HE HAD ' + Math.max(0, r.F.r) + ' OF ' + Q.C.hpR + ' LEFT', 90, y, S.GREY, 'center'); y += 22;
    S.stroke(g, 6, y - 5, 168, 15, 0, 2, 4, false); U.T(g, 'WHAT YOU KNOW OF HIM', 90, y, S.BONE, 'center'); y += 20; U.T(g, 'WHEN HE LIES', 16, y, S.GREY); U.T(g, r.F.man.manner === 'proud' ? 'NEVER' : q.sign ? { look: 'LOOKS AWAY', foot: 'FOOT LIFTS', hand: 'HAND OPENS' }[r.F.man.sign] : '?', 112, y, q.sign ? S.WHITE : S.DUST); y += 20;
    U.T(g, 'FIRST', 131, y, S.DUST, 'center'); U.T(g, 'HURT', 163, y, S.DUST, 'center'); y += 14; z.forEach(function (a, i) { U.T(g, U.SIT[a], 8, y + i * 16, S.GREY); cell(g, 131, y + i * 16, q.first[a]); cell(g, 163, y + i * 16, q.second[a]); }); y += 70;
    if (r.F.man.manner) U.T(g, U.WAY[r.F.man.manner][0], 90, y, S.BONE, 'center'); if (said) U.T(g, said, 90, y + 14, S.HIS, 'center');
  }, function (o) { return buttons(o.r.won ? [['next', 'ANOTHER NIGHT'], ['copy', 'COPY MY PLAY NOTES'], ['title', 'TITLE']] : [['go', 'AGAIN'], ['copy', 'COPY MY PLAY NOTES'], ['title', 'TITLE']]); });

  function boot() {
    var name; E = R.Engine; U = Q.ui; S = R.Soot; try { store = window.localStorage; D = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { store = null; D = null; } if (!D || D.v !== 1) D = fresh(); Q.data = function () { return D; };
    R.Save.init(null); R.Game = R.Game || {}; R.Game.rng = R.RNG.create(Date.now() & 0xffffffff); E.init(document.getElementById('game')); for (name in R.Scenes) E.scene(name, R.Scenes[name]); E.start(); E.go('rtitle', {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
