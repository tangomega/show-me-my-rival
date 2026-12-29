// The trial's own pages round the fight. Kept in localStorage 'rival2.liartrial.v1', nothing of the game's own save is read or written.
(function (R) {
  'use strict';
  var KEY = 'rival2.liartrial.v1', E, U, S, D = null, store = null, press = null, T = R.Trial, clock = 0;
  function save() { try { if (store) store.setItem(KEY, JSON.stringify(D)); } catch (e) { /* play on in memory */ } }
  function buttons(l) { var y = E.H - 14 - (E.safe.bottom || 0) - l.length * 31; return l.map(function (b, i) { return { k: b[0], s: b[1], quiet: i > 0, x: 18, y: y + i * 31, w: 144, h: 26 }; }); }
  function para(g, s, y, c) { var l = R.Font.wrap(s, 158), i; for (i = 0; i < l.length; i++) U.T(g, l[i], 90, y + i * 12, c, 'center'); return y + l.length * 12; }
  function fight(o) { D.tries++; save(); o.done = over; E.go('ltrial', o, 0.3); }
  function over(r) { D.seen = true; if (r.only) { E.go('ltitle', {}, 0.4); return; } if (r.deed) D.deed = r.deed; if (r.F.saw) D.saw = r.F.saw; save(); E.go('lend', { won: r.won, saw: r.F.saw, by: r.F.by, deed: r.deed }, 0.4); }
  function act(a) { if (a === 'go') fight({ lesson: !D.seen }); else if (a === 'lesson') fight({ lesson: true }); else if (a === 'great') fight({ at: 'great', only: true }); else E.go('ltitle', {}, 0.3); }
  function page(draw, list) { return { enter: function (o) { this.o = o || {}; press = null; clock = 0; try { R.Audio.music('nave', 0.35); } catch (e) { /* silent */ } }, update: function (dt) { clock += dt; }, draw: function (g) { var i, l = list(this.o); R.D.rect(g, 0, 0, E.W, E.H, S.INK); draw(g, this.o); for (i = 0; i < l.length; i++) U.button(g, l[i], press === l[i].k); }, down: function (x, y) { press = U.hit(x, y, list(this.o)); if (press) T.sfx('tick'); }, up: function (x, y) { var a = press; press = null; if (a && U.hit(x, y, list(this.o)) === a) act(a); }, key: function (q) { if (q === 'OK' || q === 'S') act(list(this.o)[0].k); } }; }
  R.Scenes = R.Scenes || {};
  R.Scenes.ltitle = page(function (g) { var y = Math.round(E.H * 0.12); S.big(g, 'THE LIAR', 90, y, 26, S.WHITE, { align: 'center' }); S.stroke(g, 14, y + 40, 152, 6, 0, 5, 3, true); S.him(g, 104, y + 92, true); S.you(g, 74, y + 92, 0); para(g, 'A LIE HAS NO WEIGHT', y + 114, S.BONE); para(g, 'A TRIAL. IT BELONGS TO NO NIGHT YET', y + 138, S.GREY); },
    function () { return buttons(D.seen ? [['go', 'GO IN'], ['great', 'THE GREAT SEQUENCE'], ['lesson', 'SHOW ME HOW']] : [['go', 'GO IN']]); });
  R.Scenes.lend = page(function (g, o) {
    var y = Math.round(E.H * 0.16); S.big(g, !o.won ? 'YOU FALL' : o.deed === 'letup' ? 'HE STANDS' : o.deed === 'betray' ? 'HE WAITS' : 'HE KNEELS', 90, y, 20, S.WHITE, { align: 'center' }); S.stroke(g, 14, y + 34, 152, 6, 0, 5, 3, true); y += 56;
    y = para(g, o.saw === 'seen' ? 'YOU STOPPED HITTING. THAT IS HOW YOU FOUND HIM' : o.saw === 'tear' ? 'THE BEST BLOWS YOU EVER LANDED MET NOBODY' : ({ cloth: 'YOU HIT CLOTH, AND HE STOOD BEHIND YOU', lie: 'HE HAD SEEN THAT LIE BEFORE', S: 'HE STRUCK. ONLY GUARD BEATS IT', G: 'HE GUARDED. ONLY FEINT BEATS IT', F: 'HE FEINTED. ONLY STRIKE BEATS IT' })[o.by] || 'HE WAS THERE', y, S.BONE) + 14; if (o.saw === 'tear') para(g, 'THE FLOOR KNEW. LOOK AT IT NEXT TIME', y, S.GREY);
  }, function (o) { return buttons([['go', 'AGAIN'], ['great', 'THE GREAT SEQUENCE'], ['title', 'TITLE']]); });
  function boot() {
    var n, at = (location.search.match(/[?&]at=(\w+)/) || [])[1]; E = R.Engine; U = R.Watch.ui; S = R.Soot; try { store = window.localStorage; D = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { store = null; D = null; } if (!D || D.v !== 1) D = { v: 1, tries: 0, seen: false };
    R.Save.init(null); R.Game = R.Game || {}; R.Game.rng = R.RNG.create(Date.now() & 0xffffffff); E.init(document.getElementById('game')); for (n in R.Scenes) E.scene(n, R.Scenes[n]); E.start(); if (at) fight(at === 'fight' ? {} : at === 'lesson' ? { lesson: true } : { at: at }); else E.go('ltitle', {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
