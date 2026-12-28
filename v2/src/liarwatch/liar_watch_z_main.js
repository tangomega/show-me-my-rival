// SHOW ME MY RIVAL 2.0 - the Liar read from his body, as the seventh fight of a night: which room you are in, how often you fell, what outlives a reload (R.Save.data.liar).
//   R.LiarGame.join(rng, after({ falls }), { ends: six letters, names, less, more, breath, of })      R.LiarGame.go(i)      .page(k, F, falls): a room is won
(function (R) {
  'use strict';
  var X = R.LiarWatch, G = R.LiarGame = {}, S = null, E;
  function save() { R.Save.data.liar = S; R.Save.commit(); }
  function fresh() { return { v: 1, i: 0, falls: 0, again: 0, F: null, o: null, end: null, log: X.STAGES.map(function () { return { blows: 0, falls: 0 }; }) }; }
  G.state = function () { return S; };
  // What the night gives and takes: less: his thread is shorter, more: health you lack, breath: after your first fall his thread stays as short as it was
  function gear(i) { var o = S.o || {}, s = X.STAGES[i], r = { cuts: Math.max(6, s.cuts - Math.ceil((o.less || 0) / 5)), hp: Math.max(5, s.hp - Math.ceil((o.more || 0) / 3)) }; if (S.left) { r.cuts = Math.min(r.cuts, S.left); S.left = 0; } return r; }
  G.go = function (i, F) {
    E = R.Engine; S.i = i; if (!F) S.F = null; if (R.HuntBrush) R.HuntBrush.on = false;      // his rooms have their own colours
    E.go('lwatch', { i: i, F: F || null, again: S.again, gear: gear, record: S.o && S.o.ends, names: S.o && S.o.names, of: S.o && S.o.of, draw: function () { return G.rng.next(); },
      log: function (r) { S.log[S.i].blows++; if (G.log) G.log(r); }, keep: function (F) { S.F = F; save(); },
      room: function (k, F) { if (G.page) G.page(k + 1, F, S.falls); S.again = 0; if (k < 6) { S.i = k + 1; S.F = null; } save(); },
      done: function (q) {
        S.F = null; if (!q.won) { S.falls++; S.again++; S.log[q.i].falls++; if (S.o && S.o.breath) { S.o.breath = false; S.left = Math.max(1, q.F.cuts); } save(); G.go(q.i); return; }
        S.end = q.end; save(); if (G.after) { var f = G.after; G.after = null; f({ falls: S.falls, end: S.end }); }
      } }, 0.3);
  };
  G.join = function (rng, after, o) { G.rng = rng; G.after = after; S = R.Save.data.liar; if (S && S.v === 1 && !S.end && (S.i > 0 || S.F)) { if (o) { S.o = S.o || o; } G.go(S.i, S.F); return; } S = fresh(); S.o = o || null; save(); G.go(0); };
  G.start = function (i, rng, after, o) { G.rng = rng; G.after = after; S = fresh(); S.o = o || null; G.go(i); };      // one room by itself
  G.quit = function () { R.Save.data.liar = null; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
