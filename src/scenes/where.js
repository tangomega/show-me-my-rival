// SHOW ME MY RIVAL - where you landed: the map of the three routes after a seventh fight, won or lost (KARMA.md). A triangle of
// 28 places: a corner for each route, everything mixed in between. This run walks to its own, one step for each ending; the
// places of earlier runs stay lit. A corner has no name until a run has reached it. Then the end screen, as before.
(function (R) {
  'use strict';

  var E, G, K, S = null, MOVES = ['S', 'G', 'F'], COL = { S: 19, G: 28, F: 30 }, DX = 12, DY = 20, STEP = 0.42;

  function* wait(sec) { var until = S.clock + sec; yield function () { return !S || S.skip || S.clock >= until; }; }
  // The point of { S, G, F } (any fractions of six): ruthless left, deceitful right, merciful on top.
  function px(o) { return 90 + (o.F - o.S) * DX; }
  function py(o) { return S.y0 + (6 - o.G) * DY; }
  // After n of the six endings: from the very middle, each pulls a sixth of the way to its corner.
  function walk(path, n) {
    var o = { S: 2, G: 2, F: 2 }, i, m;
    for (i = 0; i < n; i++) for (m = 0; m < 3; m++) o[MOVES[m]] += ((MOVES[m] === path[i] ? 6 : 0) - 2) / 6;
    return o;
  }
  function tint(o) { var a = Math.max(o.S, o.G, o.F), l = MOVES.filter(function (m) { return o[m] === a; }); return l.length === 1 ? COL[l[0]] : 21; }

  function* flow() {
    var i, e = S.land, pure = Math.max(e.at.S, e.at.G, e.at.F) === 6;
    yield* wait(0.6);
    for (i = 0; i < 6; i++) { S.from = S.n; S.n = i + 1; S.stepT = 0; K.sfx(e.path[i] === 'S' ? 'hit' : e.path[i] === 'G' ? 'clang' : 'whoosh_s', { pitch: 0.7 + i * 0.05, vol: 0.6 }); E.buzz(8); yield* wait(STEP); }
    S.n = 6; S.stepT = 9; S.landT = 0;
    if (!S.skip) { K.sfx(pure ? 'final_blow' : 'seal', { pitch: pure ? 0.7 : 1 }); E.shake(pure ? 4 : 1, 0.2); E.buzz(pure ? [30, 30, 80] : 20); }
    yield* wait(0.5); S.textT = 0; yield* wait(0.8);
    S.skip = false; S.done = true; S.doneAt = S.clock;
  }

  function words(e) {
    var T = R.Text.karma, L = T.land, o = e.at, top = Math.max(o.S, o.G, o.F), k = MOVES.filter(function (m) { return o[m] === top; })[0], zero = MOVES.filter(function (m) { return !o[m]; }), t;
    if (e.gave) return T.gave;
    if (e.kept) return T.keptAll;
    if (e.broke) return e.late ? T.late : T.broke;
    if (top === 6) t = L[k + 6];
    else if (top === 5) return [L.near[k], T.one(e.odd.n)].concat(doorOf(e));
    else t = [top === 2 ? L.middle : zero.length ? L.edge : L.inside];
    return t.concat(doorOf(e));
  }
  // Which ending opened the third stage of the fight that is just over: another one would have opened another.
  function doorOf(e) {
    var s = e.path.map(function (b, i) { return { n: i + 1, blow: b }; }), T = R.Text.karma, id = R.Karma.stage(s, 2);
    if (G.last && !G.last.won && G.last.phase < 3) return [];      // you fell before you came to it
    return R.Karma.pure(s) || !T.place[id] || !R.Text.move(e.path[4]) ? [] : [T.door(5, R.Text.move(e.path[4]), T.place[id])];
  }

  function layout() {
    var L = K.layout(), room = L.h - 6 * DY - 122;
    S.top = L.top; S.bottom = L.bottom;
    S.titleY = L.top + 12 + Math.max(0, room >> 3); S.y0 = S.titleY + 46 + Math.max(0, room >> 3); S.textY = S.y0 + 6 * DY + 34 + Math.max(0, room >> 3);
  }

  function line(g, x0, y0, x1, y1, c, dash) {      // whole pixels, every other one when it has not been reached
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), i;
    g.fillStyle = K.hex(c);
    for (i = 0; i <= n; i++) if (!dash || i % dash === 0) g.fillRect(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), 1, 1);
  }
  function dot(g, x, y, r, c, c2) { var i; for (i = -r; i <= r; i++) { g.fillStyle = K.hex(i < 0 && c2 !== undefined ? c2 : c); g.fillRect(x - r + Math.abs(i), y + i, (r - Math.abs(i)) * 2 + 1, 1); } }

  // The three places at the ends of the map, small: a black sun, a rising one, and two masks, one that smiles.
  var ICON = {
    S: ['...rrrrr...', '..rkkkkkr..', '.rkkkkkkkr.', 'rkkkkkkkkkr', 'rkkkkkkkkkr', 'rkkkkkkkkkr', '.rkkkkkkkr.', '..rkkkkkr..', '...rrrrr...'],
    G: ['.....y.....', '.y.......y.', '....yyy....', '..yyyyyyy..', '.yyyyyyyyy.', 'yyyyyyyyyyy', 'ttttttttttt', '..ttttttt..', '...........'],
    F: ['.wwww......', 'wwwwww.....', 'wkwwkw.vvv.', 'wwwwwwvvvvv', 'wkkkkwvkvkv', '.wwwwvvvvvv', '..wwwvvkkvv', '.....vkvvkv', '......vvvv.']
  }, INK = { r: 19, k: 1, y: 21, t: 26, w: 23, v: 30 };
  function icon(g, k, x, y) { var l = ICON[k], i, j, c; for (i = 0; i < l.length; i++) for (j = 0; j < l[i].length; j++) { c = l[i].charAt(j); if (c !== '.') { g.fillStyle = K.hex(INK[c]); g.fillRect(x - 5 + j, y - 4 + i, 1, 1); } } }

  function corner(g, k) {
    var T = R.Text.karma, o = { S: 0, G: 0, F: 0 }, x, y, e, now;
    o[k] = 6; x = px(o); y = py(o); e = S.map[R.Karma.spotKey(o)]; now = S.land.at[k] === 6;
    y += k === 'G' ? -14 : 14;
    if (e && (!now || S.landT >= 0)) {
      icon(g, k, x, y); R.Font.draw(g, T.corner[k], k === 'S' ? 4 : k === 'F' ? 176 : 90, k === 'G' ? y - 14 : y + 8, now && S.landT < 0.3 ? 23 : COL[k], k === 'S' ? undefined : k === 'F' ? K.RT : K.C);
      if (now && S.land.broke && S.landT > 0.9) { g.fillStyle = K.hex(19); g.fillRect(56, y - 11, 68, 1); }      // you killed it after all
    } else R.Font.draw(g, T.dark, x, y - 3, Math.floor(S.clock * 1.5) % 4 === (k === 'S' ? 0 : k === 'G' ? 1 : 2) ? 8 : 5, K.C);
  }

  // The three sides, and a small cross for each of the 28 places.
  function ground(g) {
    var s, m, f, o;
    line(g, px({ S: 6, F: 0 }), py({ G: 0 }), 90, py({ G: 6 }), 4, 2); line(g, px({ S: 0, F: 6 }), py({ G: 0 }), 90, py({ G: 6 }), 4, 2); line(g, px({ S: 6, F: 0 }), py({ G: 0 }), px({ S: 0, F: 6 }), py({ G: 0 }), 4, 2);
    for (s = 0; s <= 6; s++) for (m = 0; m <= 6 - s; m++) { f = 6 - s - m; o = { S: s, G: m, F: f }; g.fillStyle = K.hex(5); g.fillRect(px(o), py(o), 1, 1); g.fillRect(px(o) - 1, py(o), 3, 1); g.fillRect(px(o), py(o) - 1, 1, 3); }
  }
  // The same map for the dossier: every place reached, and the way this run has gone (path: its endings so far). y0: the top corner.
  function still(g, y0, map, path, clock) {
    var was = S, i, a, b, k, o; K = R.SceneKit; E = R.Engine;
    S = { y0: y0, map: map, clock: clock, land: { at: { S: 0, G: 0, F: 0 } }, landT: 0 };
    ground(g);
    for (k in map) { o = R.Karma.spotOf(k); if (!o) continue; dot(g, px(o), py(o), 3, tint(o)); if (!map[k].won) dot(g, px(o), py(o), 2, 1); }
    for (i = 0; i < 3; i++) corner(g, MOVES[i]);
    for (i = 0; i < path.length; i++) { a = walk(path, i); b = walk(path, i + 1); line(g, px(a), py(a), px(b), py(b), COL[path[i]] || 21); }
    if (path.length) { a = walk(path, path.length); i = 4 + (Math.floor(clock * 2) & 1); dot(g, Math.round(px(a)), Math.round(py(a)), i, 1); dot(g, Math.round(px(a)), Math.round(py(a)), 3, 23); }
    S = was;
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      var last = G.last || {}, T = R.Text.karma, map = R.Run.repairMeta(G.meta).forge.map, e = last.land, seen = Object.keys(map), l, i;
      if (!e) { E.go(last.won ? 'victory' : 'death'); return; }
      S = { clock: 0, skip: false, done: false, doneAt: 0, leaving: false, land: e, map: map, n: 0, from: 0, stepT: 9, landT: -1, textT: -1, top: 0, bottom: 320, titleY: 0, y0: 0, textY: 0, lines: [], pts: [], fx: R.FX.create(60),
        count: T.count(seen.length, R.Karma.SPOTS) };
      l = words(e); for (i = 0; i < l.length; i++) S.lines = S.lines.concat(K.wrap(l[i], 168, 3));
      if (!last.won && !e.broke && !e.gave && !e.kept) S.lines.push(T.lost);
      for (i = 0; i < seen.length; i++) S.pts.push({ o: R.Karma.spotOf(seen[i]), e: map[seen[i]], now: seen[i] === e.key });
      layout(); S.fx.ambient('ash', 2); K.music(null, 1.5);
      E.co(function* () { yield* flow(); });
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) { if (!S) return; S.clock += dt; S.stepT += dt; if (S.landT >= 0) S.landT += dt; if (S.textT >= 0) S.textT += dt; S.fx.update(dt); },
    draw: function (g) {
      if (!S) return;
      var T = R.Text.karma, a, b, i, k, x, y, p, r;
      g.fillStyle = K.hex(1); g.fillRect(0, 0, 180, E.H); S.fx.draw(g);
      R.Font.draw(g, T.where, 90, S.titleY, 10, K.C2S);
      ground(g);
      for (i = 0; i < S.pts.length; i++) {         // the runs before this one: full when won, hollow when lost
        p = S.pts[i]; if (p.now && S.land.first) continue;
        x = px(p.o); y = py(p.o); dot(g, x, y, 3, tint(p.o)); if (!p.e.won) dot(g, x, y, 2, 1);
      }
      for (i = 0; i < 3; i++) corner(g, MOVES[i]);
      k = Math.min(1, S.stepT / (STEP * 0.6)); k = 1 - (1 - k) * (1 - k);
      for (i = 0; i < S.n; i++) {                  // the way: a step for each ending, in its colour
        a = walk(S.land.path, i); b = walk(S.land.path, i + 1); r = i === S.n - 1 && i !== S.from - 1 ? k : 1;
        line(g, px(a), py(a), px(a) + (px(b) - px(a)) * r, py(a) + (py(b) - py(a)) * r, COL[S.land.path[i]]);
      }
      a = walk(S.land.path, S.from); b = walk(S.land.path, S.n); x = Math.round(px(a) + (px(b) - px(a)) * k); y = Math.round(py(a) + (py(b) - py(a)) * k);
      if (S.land.broke && !S.land.late && S.landT > 0.6) { r = Math.min(1, (S.landT - 0.6) * 1.6); x -= Math.round(9 * r); y += Math.round(22 * r * r); }      // the corner does not hold you
      if (S.landT >= 0 && S.landT < 0.5) { r = Math.round(6 + S.landT * 60); g.fillStyle = K.hex(23); for (i = 0; i < 24; i++) g.fillRect(Math.round(x + Math.cos(i * 0.2618) * r), Math.round(y + Math.sin(i * 0.2618) * r), 1, 1); }
      if (S.landT >= 0) { dot(g, x, y, 6 + (Math.floor(S.clock * 2) & 1), 1); dot(g, x, y, 5, S.land.broke && !S.land.late && S.landT > 0.6 ? 19 : tint(S.land.at)); dot(g, x, y, 3, 23); } else { dot(g, x, y, 4, 1); dot(g, x, y, 3, 23); }
      if (S.textT >= 0) {
        y = S.textY; if (S.land.first) { R.Font.draw(g, T.first, 90, y, 21, K.C); } y += 13;
        for (i = 0; i < S.lines.length; i++) { R.Font.draw(g, S.lines[i], 90, y, K.ramp(S.textT * 3 - i * 0.6, 10), K.C); y += 10; }
        R.Font.draw(g, S.count, 90, y + 5, 7, K.C);
      }
      if (S.done && Math.floor(S.clock * 1.6) & 1) R.Font.draw(g, T.tap, 90, S.bottom - 14, 8, K.C);
    },
    down: function () { tap(); }, key: function () { tap(); }, back: function () { tap(); }
  };
  function tap() {
    if (!S || S.leaving) return;
    if (!S.done) { S.skip = true; return; }
    if (S.clock < S.doneAt + 0.35) return;
    S.leaving = true; K.sfx('select'); E.go((G.last || {}).won ? 'victory' : 'death', null, 0.4);
  }

  R.Scenes = R.Scenes || {};
  R.Scenes.where = scene;
  R.SceneMap = { draw: still, H: 6 * DY };
})(globalThis.RIVAL = globalThis.RIVAL || {});
