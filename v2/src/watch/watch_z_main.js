// SHOW ME MY RIVAL 2.0 - prototype "Watch him": the page round the fight. Kept in localStorage 'rival2.watch.v1'.
(function (R) {
  'use strict';
  var W = R.Watch, KEY = 'rival2.watch.v1', E, D, U, S = null, store = null, notes = [], said = null, press = null, PACE = [['SLOWER', 1.3], ['NORMAL', 1], ['FASTER', 0.82]];
  function save() { try { if (store) store.setItem(KEY, JSON.stringify(D)); } catch (e) { /* play on in memory */ } }
  function sfx(n) { try { R.Audio.sfx(n); } catch (e) { /* silent */ } }
  function fight(lesson) { D.tries++; save(); E.go('wfight', { night: D.night, lesson: lesson, slow: PACE[D.pace][1], done: over }, 0.25); }
  function over(r) { notes.push({ night: D.night, tryNo: D.tries, won: r.won, pace: PACE[D.pace][0], log: r.log }); D.taught = true; save(); E.go('wpage', { r: r, night: D.night, tries: D.tries }, 0.35); if (r.won) { D.night++; D.tries = 0; save(); } }
  function copy() { var t = 'WATCH HIM, play notes\nblow, his blow, sword showed, hips showed, fell with the foot, you, when, seconds, foot, fall, you, him\n' + notes.map(function (n) { return 'night ' + n.night + ' try ' + n.tryNo + (n.won ? ' WON ' : ' LOST ') + n.pace + '\n' + n.log.map(function (l) { return l.join(' '); }).join('\n'); }).join('\n\n'), no = function () { said = 'COPYING IS BLOCKED HERE'; }; try { navigator.clipboard.writeText(t).then(function () { said = 'COPIED'; }, no); } catch (e) { no(); } }
  function act(a) { if (a === 'go') fight(!D.taught); else if (a === 'lesson') fight(true); else if (a === 'pace') { D.pace = (D.pace + 1) % 3; save(); } else if (a === 'copy') copy(); else E.go('wtitle', {}, 0.25); }
  function pageScene(draw, list) { return { enter: function (o) { this.o = o || {}; press = null; said = null; }, draw: function (g) { var i, l = list(this.o); R.D.rect(g, 0, 0, E.W, E.H, S.INK); draw(g, this.o); for (i = 0; i < l.length; i++) U.button(g, l[i], press === l[i].k); }, down: function (x, y) { press = U.hit(x, y, list(this.o)); if (press) sfx('tick'); }, up: function (x, y) { var a = press; press = null; if (a && U.hit(x, y, list(this.o)) === a) { sfx('select'); act(a); } }, key: function (q) { if (q === 'OK') act(list(this.o)[0].k); } }; }
  function buttons(l) { var y = E.H - 12 - (E.safe.bottom || 0) - l.length * 30; return l.map(function (b, i) { return { k: b[0], s: b[1], quiet: i > 0, x: 22, y: y + i * 30, w: 136, h: 25 }; }); }
  function para(g, s, y, c) { var l = R.Font.wrap(s, 150), i; for (i = 0; i < l.length; i++) U.T(g, l[i], 90, y + i * 12, c, 'center'); return y + l.length * 12; }
  R.Scenes.wtitle = pageScene(function (g) { var y = Math.round(E.H * 0.13); S.big(g, 'WATCH HIM', 90, y, 25, S.WHITE, { align: 'center' }); S.stroke(g, 14, y + 40, 152, 6, 0, 5, 3, true); S.him(g, 98, y + 84, true); S.you(g, 74, y + 84, 0); para(g, 'HIS SWORD CAN LIE. HIS HIPS CANNOT.', y + 104, S.BONE); if (D.night > 1) U.T(g, 'NIGHT ' + D.night, 90, y + 134, S.GREY, 'center'); },
    function () { return buttons([['go', D.tries ? 'MEET HIM AGAIN' : 'MEET HIM'], ['lesson', 'SHOW ME HOW'], ['pace', 'PACE: ' + PACE[D.pace][0]]]); });
  function reads(F) { var l = F.marks.filter(function (m) { return m.u > 0; }), a = l.reduce(function (s, m) { return s + m.u; }, 0) / Math.max(1, l.length); return a < 0.3 ? 'YOU WATCH HIS HIPS. NEXT TIME THEY WILL CHANGE THEIR MIND' : a < 0.52 ? 'YOU WAIT FOR HIS FOOT. NEXT TIME HE WILL FALL WITH IT' : 'YOU WATCH HIS SWORD. IT WILL LIE MORE'; }
  R.Scenes.wpage = pageScene(function (g, o) {
    var r = o.r, y = (E.safe.top || 0) + 14; S.big(g, r.won ? 'HE KNEELS' : 'YOU FALL', 90, y, 18, S.WHITE, { align: 'center' }); y += 32; U.T(g, 'NIGHT ' + o.night + ', TRY ' + o.tries, 90, y, S.GREY, 'center'); y += 22;
    S.stroke(g, 6, y - 5, 168, 15, 0, 2, 4, false); U.T(g, 'WHEN YOU ANSWERED', 90, y, S.BONE, 'center'); y += 18; U.marks(g, r.F.marks, y); y = para(g, reads(r.F), y + 58, S.BONE); if (said) U.T(g, said, 90, y + 8, S.HIS, 'center');
  }, function (o) { return buttons([['go', o.r.won ? 'THE NEXT NIGHT' : 'AGAIN'], ['copy', 'COPY MY PLAY NOTES'], ['title', 'TITLE']]); });
  function boot() {
    var name; E = R.Engine; U = W.ui; S = R.Soot; try { store = window.localStorage; D = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { store = null; D = null; } if (!D || D.v !== 1) D = { v: 1, night: 1, tries: 0, taught: false, pace: 1 }; W.data = function () { return D; };
    R.Save.init(null); R.Game = R.Game || {}; R.Game.rng = R.RNG.create(Date.now() & 0xffffffff); E.init(document.getElementById('game')); for (name in R.Scenes) E.scene(name, R.Scenes[name]); E.start(); E.go('wtitle', {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
