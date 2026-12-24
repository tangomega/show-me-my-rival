// SHOW ME MY RIVAL - which fight scene of the seventh fight comes next (R.Scenes7). Pure: it draws nothing.
//
// One exchange becomes one scene. The files that stage scenes register them here; this file decides which one plays,
// how long it may be, and whether a player who has seen it gets the whole of it.
//
// A scene: { id, cell, acts, who, len, cut, from, to, tags, fn }
//   cell   'S' 'G' 'F' (the winning move) | 'SS' 'GG' 'FF' (a clash)
//   acts   movement ids, as a string: '1', '25'; 'b' and 'c' are the Scale (11) and the Page (12)
//   who    'p' | 'r' | 'x': who must have won; 'x' = either
//   len    seconds of the whole scene
//   cut    second at which a scene the player already knows starts (its last 4 to 6 s). Default: len - 5, never below 0
//   from   the pose it starts in, to: the pose it leaves them in: 'open' | 'lock' | 'air' | 'wall' | 'down'
//   tags   what of the run calls it: 'blow:S' 'room:feast' 'card:open_vein' 'temper:cold' 'body:mirror'
//   end    true: only for the exchange that ends a movement; false: never there. Default: either
//   fn     the scene itself (the stage's business)
(function (R) {
  'use strict';

  var CELLS = ['S', 'G', 'F', 'SS', 'GG', 'FF'], POSES = ['open', 'lock', 'air', 'wall', 'down'], ACTS = '1234567';
  // SHORT, MID: the longest a scene of that kind lasts. DROUGHT: exchanges without a long one after which one is due.
  // CALL: how much more often a scene comes that the run calls. FRESH: the same for one the player has never seen.
  // RESET: how much rarer one is that starts from the open pose when they are not in it.
  // ECHO: from this exchange of a movement on, a called scene comes if there is one and none came yet.
  var TUNE = { SHORT: 7, MID: 14, DROUGHT: 5, CALL: 3, FRESH: 2.5, ECHO: 3, WHOLE: 1, CUT: 5, RESET: 0.4 };
  var list = [], byId = {};

  // one letter an act: the Scale (11) and the Page (12) are 'b' and 'c'
  function actKey(a) { return a === 11 ? 'b' : a === 12 ? 'c' : '' + a; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function size(s) { return s.len <= TUNE.SHORT ? 'short' : s.len <= TUNE.MID ? 'mid' : 'long'; }

  // Why a scene cannot be used, or null. The test holds every registered scene to it.
  function wrong(s) {
    if (!isObj(s) || typeof s.id !== 'string' || !s.id) return 'no id';
    if (CELLS.indexOf(s.cell) < 0) return s.id + ': cell ' + s.cell;
    if (typeof s.acts !== 'string' || !s.acts || s.acts.split('').some(function (a) { return (ACTS + 'bc').indexOf(a) < 0; })) return s.id + ': acts ' + s.acts;
    if (['p', 'r', 'x'].indexOf(s.who) < 0 || s.cell.length === 2 && s.who !== 'x') return s.id + ': who ' + s.who;
    if (!(s.len > 0 && s.len <= 24)) return s.id + ': len ' + s.len;
    if (!(s.cut >= 0 && s.cut < s.len)) return s.id + ': cut ' + s.cut;
    if (POSES.indexOf(s.from) < 0 || POSES.indexOf(s.to) < 0) return s.id + ': pose ' + s.from + ' to ' + s.to;
    if (!Array.isArray(s.tags) || s.tags.some(function (t) { return !/^(blow|room|card|temper|body):\w+$/.test(t); })) return s.id + ': tags ' + s.tags;
    return null;
  }
  function add(def) {
    var s = Object.assign({ acts: ACTS, who: 'x', from: 'open', to: 'open', tags: [] }, def), w;
    if (s.cut === undefined) s.cut = Math.max(0, s.len - TUNE.CUT);
    w = wrong(s) || (byId[s.id] ? s.id + ': twice' : null);
    if (w) throw new Error('scene ' + w);
    list.push(s); byId[s.id] = s;
    return s;
  }

  // ---------------------------------------------------------------- what is remembered
  // In the run, so that a reload in the middle of the fight does not show a scene again:
  // { used: [ids in order], since: exchanges since the last long one, act, n: exchanges in this movement, echo: a called scene came in it }
  function stateOf(run) {
    var s = run.scenes7;
    if (!isObj(s) || !Array.isArray(s.used)) s = run.scenes7 = { used: [], since: 1, act: 0, n: 0, echo: false };
    s.used = s.used.filter(function (id) { return typeof id === 'string'; });
    if (!(s.since >= 0)) s.since = 1;
    if (!(s.n >= 0)) s.n = 0;
    return s;
  }
  // In the save: how often each scene was seen to its end: { id: n }.
  function countsOf(meta) {
    var a = isObj(meta.altar) ? meta.altar : (meta.altar = {});
    if (!isObj(a.scenes)) a.scenes = {};
    return a.scenes;
  }
  function seen(meta, id) { var n = countsOf(meta)[id]; return n > 0 ? n | 0 : 0; }

  // What this run calls: { 'blow:S': 3, 'room:feast': 1, ... }.
  function calls(run) {
    var out = {}, f = R.Forge && R.Forge.of ? R.Forge.of(run) : {};
    function put(k, id) { if (typeof id === 'string' && id) out[k + ':' + id] = (out[k + ':' + id] || 0) + 1; }
    (run.scars || []).forEach(function (s) { put('blow', s.blow); });
    (run.rooms || []).slice(0, 6).forEach(function (r) { put('room', r); });
    (run.pBoons || []).forEach(function (b) { put('card', b); });
    put('temper', f.temper); put('body', f.body);
    return out;
  }
  // One blow of six is no habit: a finish calls a scene from the second time on.
  function called(s, c) { return s.tags.some(function (t) { return c[t] >= (t.indexOf('blow:') === 0 ? 2 : 1); }); }

  // ---------------------------------------------------------------- the choice
  // The length this exchange asks for. A long one has to be earned, and is never followed by another, but for the blow
  // that ends a movement. After a long one the fight breathes; after a short one it does not stay short for long.
  function want(st, ctx) {
    var last = byId[st.used[st.used.length - 1]], l = last ? size(last) : 'mid';
    if (ctx.end) return 'long';
    if (l === 'long') return ctx.roll < 0.65 ? 'short' : 'mid';
    if (ctx.earned || st.since >= TUNE.DROUGHT) return 'long';
    if (l === 'short') return ctx.roll < 0.2 ? 'short' : 'mid';
    return ctx.roll < 0.5 ? 'short' : 'mid';
  }
  var NEAR = { short: { short: 1, mid: 0.25, long: 0 }, mid: { short: 0.35, mid: 1, long: 0.1 }, long: { short: 0.05, mid: 0.4, long: 1 } };

  // ctx: { act, cell, side 'p' | 'r' | 'x', pose, earned, end, rng }
  //   pose    where the last scene left them (default 'open')
  //   earned  the exchange did something that counts: a stolen move torn back, a string broken, a bet settled, a posture
  //           broken, the adapted blow beaten
  //   end     it ends the movement or the fight
  //   rng     { next() }: the cosmetic stream, never the duel's
  // Returns { scene, whole, from, reset } or null when nobody staged this cell here (the stage has its old phrases for
  // that). from: the second to start at. reset: the scene starts from the open pose and they are not in it.
  // Remembers the scene in the run; tell R.Scenes7.done() when it was seen.
  function pick(run, meta, ctx) {
    var st = stateOf(run), c = calls(run), pose = ctx.pose || 'open', last = byId[st.used[st.used.length - 1]], w, L, best, i, total = 0, r, k, reset;
    if (st.act !== ctx.act) { st.act = ctx.act; st.n = 0; st.echo = false; }
    L = list.filter(function (s) {
      return s.cell === ctx.cell && s.acts.indexOf(actKey(ctx.act)) >= 0 && (s.who === 'x' || s.who === ctx.side) && (s.end === undefined || s.end === !!ctx.end) &&
             (s.from === pose || s.from === 'open');
    });
    if (!L.length) return null;
    if (L.some(fresh)) L = L.filter(fresh);
    else { k = Math.min.apply(null, L.map(when)); L = L.filter(function (s) { return when(s) === k; }); }      // all of them came: the one longest ago
    if (last && last.trick && L.some(function (s) { return s.trick !== last.trick; })) L = L.filter(function (s) { return s.trick !== last.trick; });      // never the same trick twice running (trick: a scene's main idea, where several share one)
    if (!ctx.end && last && size(last) === 'long' && L.some(function (s) { return size(s) !== 'long'; })) L = L.filter(function (s) { return size(s) !== 'long'; });
    if (!st.echo && st.n + 1 >= TUNE.ECHO && L.some(function (s) { return called(s, c); })) L = L.filter(function (s) { return called(s, c); });
    w = want(st, { end: ctx.end, earned: ctx.earned, roll: ctx.rng.next() });
    w = L.map(function (s) { return (NEAR[w][size(s)] || 0.001) * (called(s, c) ? TUNE.CALL : 1) * (seen(meta, s.id) ? 1 : TUNE.FRESH) * (s.from === pose ? 1 : TUNE.RESET); });
    for (i = 0; i < w.length; i++) total += w[i];
    r = ctx.rng.next() * total;
    for (i = 0; i < w.length - 1; i++) { r -= w[i]; if (r < 0) break; }
    best = L[i];
    reset = best.from !== pose;
    st.used.push(best.id); st.n++;
    st.since = size(best) === 'long' ? 0 : st.since + 1;
    if (called(best, c)) st.echo = true;
    k = whole(meta, best.id);
    return { scene: best, whole: k, from: k ? 0 : best.cut, reset: reset };

    function fresh(s) { return st.used.indexOf(s.id) < 0; }
    function when(s) { return st.used.lastIndexOf(s.id); }
  }

  // Does the player get all of it? Always with the setting on, else until it was seen once.
  function whole(meta, id) { return !!(meta.altar && meta.altar.allScenes) || seen(meta, id) < TUNE.WHOLE; }
  // It ran to its end, or a tap cut it short: either way the player knows it now.
  function done(meta, id) { if (byId[id]) countsOf(meta)[id] = Math.min(99, seen(meta, id) + 1); }

  R.Scenes7 = { actKey: actKey,
    TUNE: TUNE, CELLS: CELLS, POSES: POSES,
    add: add, wrong: wrong, all: function () { return list.slice(); }, get: function (id) { return byId[id] || null; }, size: size,
    calls: calls, called: called, pick: pick, whole: whole, seen: seen, done: done, stateOf: stateOf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
