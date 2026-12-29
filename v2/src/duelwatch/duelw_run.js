// SHOW ME MY RIVAL 2.0 - the four hours of the Duel one after the other (R.DuelRun), as a guest of the night. What must outlive a reload is in R.Save.data.duelw.
//   R.DuelRun.join(rng, back, o)   begins, or goes on where it stood. back({ falls, end })    o: { less, more, breath, hour (tests) }    R.DuelRun.page(k, F, falls, go) the page about him after an hour
(function (R) {
  'use strict';
  var X = R.DuelWatch, G = R.DuelRun = {}, S, E;
  function save() { R.Save.data.duelw = S; R.Save.commit(); }
  function room(F) { F.room = { fell: { p: F.hands || F.dropP }, cuts: { p: F.honor < 0 ? 1 : 0 } }; return F; }      // what R.Apex.note asks of a fight
  G.state = function () { return S; };
  G.join = function (rng, back, o) {
    E = R.Engine; G.rng = rng; G.back = back; o = o || {}; S = R.Save.data.duelw; if (S && S.v === 1 && o.hour === undefined && S.i < 4) { G.go(S.F && !S.F.over ? S.F : null); return; }
    S = { v: 1, i: o.hour || 0, falls: 0, again: 0, honor: 0, did: [], F: null, o: { less: M(o.less), more: o.more ? 1 : 0, breath: !!o.breath } }; save(); G.go(null);
  };
  function M(l) { return !l ? 0 : l >= 5 ? Math.min(2, Math.round(l / 5)) : l; }      // the night counts his wounds in the old fight's health
  G.go = function (F) {
    if (!F) { F = X.start(S.i, { less: S.o.less, more: S.o.more, honor: S.honor, did: S.did }); if (S.left) { F.r = Math.min(F.r, S.left); S.left = 0; } }
    E.go('dwatch', { i: S.i, F: F, again: S.again, log: function (r) { if (G.log) G.log(r); }, keep: function (F) { S.F = F; S.honor = F.honor; S.did = F.did; save(); }, done: function (q) {
      S.F = null; S.honor = q.F.honor; S.did = q.F.did;
      if (!q.won) { S.falls++; S.again++; if (S.o.breath) { S.o.breath = false; S.left = Math.max(1, q.F.r); } save(); G.go(null); return; }
      S.again = 0; S.i++; save(); if (G.page) G.page(S.i, room(q.F), S.falls, S.i < 4 ? function () { G.go(null); } : null); if (S.i < 4) { if (!G.page) G.go(null); return; }
      var f = S.falls; R.Save.data.duelw = null; R.Save.commit(); G.back({ falls: f, end: q.end });
    } }, 0.35);
  };
  X.use = function () {      // the switch, thrown by the build (--watch)
    X.on = true; var f = R.Apex && R.Apex.FORMS.duel, l = ['HE STANDS STILL. THEN ONE STROKE.', 'TURN BY TURN. SAME TERMS FOR BOTH.', 'SEVEN STROKES ON ONE BREATH. ALL OF THEM TRUE.', 'FIVE CUTS EACH. NEITHER WILL YIELD.'], h = ['BEFORE DAY', 'SUNRISE', 'NOON', 'LAST LIGHT'];
    if (f) f.seen = l.map(function (s, i) { return [h[i], function (q) { return s + (q.cut ? ' HE HAD NO SWORD. YOU CUT HIM.' : q.down ? ' YOU HAD NOTHING LEFT. HE WAITED.' : ''); }]; });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
