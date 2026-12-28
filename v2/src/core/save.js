// SHOW ME MY RIVAL 2.0 - R.Save for the 2.0 page: its own storage key, so it can never touch a save of the first game.
// Same shape of use as before: R.Save.init(storage|null), R.Save.data, R.Save.commit(). Plain JSON only.
//   data = { v:1, settings:{ muted, haptics }, run:null|object (R.Run2), seen:{ id:true }, meta:{ runs, wins } }
// Other modules keep their own top-level key in data (for example data.book) or their own storage key (the recorder).
(function (R) {
  'use strict';
  var KEY = 'rival2.save.v1', store = null;
  function fresh() { return { v: 1, settings: { muted: false, haptics: true }, run: null, seen: {}, meta: { runs: 0, wins: 0 } }; }
  var S = R.Save = {
    KEY: KEY, data: fresh(), stale: false,
    init: function (storage) {
      store = storage || null; S.data = fresh();
      try {
        var d = store && JSON.parse(store.getItem(S.KEY) || 'null');
        if (d && typeof d === 'object' && d.v === 1) { var f = fresh(), k; for (k in f) if (d[k] === undefined || d[k] === null && k !== 'run') d[k] = f[k]; S.data = d; }
      } catch (e) { S.data = fresh(); }
      return S.data;
    },
    commit: function () { try { if (store) { store.setItem(S.KEY, JSON.stringify(S.data)); return true; } } catch (e) { /* full or blocked: play on in memory */ } return false; },
    reset: function () { S.data = fresh(); S.commit(); },
    check: function () { return false; }, changedElsewhere: function () {}
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
