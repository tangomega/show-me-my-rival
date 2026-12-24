// SHOW ME MY RIVAL - the grand demo: one road through everything that is built and everything that is only an idea (tools/build.js --demo).
// Each stop says which of the two it is, and what the critique makes of it. Never part of the normal build.
//   R.Demo.stops: the road. go(): how a stop begins. A stop that is a scene of its own comes back with E.go('demo', { done: id });
//   a stop that is the real game is caught when the game wants to go on without it (R.Demo.on: the scenes it may show).
(function (R) {
  'use strict';
  var E, G, K, S = null, done = {}, at = 0, C2 = { align: 'center' };
  var KIND = { built: ['BUILT', 28], first: ['FIRST VERSION', 21], try: ['AN IDEA YOU CAN TRY', 30], idea: ['ONLY AN IDEA', 30] };
  var D = R.Demo = { on: null, now: null, stops: [], done: done };

  // ---------------------------------------------------------------- jumps into the real game
  D.run = function (ends, flags, duelN, o) {      // ends: 'SSSSSS' for the fights already ended
    var r, i, x; o = o || {};
    G.meta.seenTutorial = true; G.run = null; G.newRun(null); r = G.run; if (o.room) { r.rooms = r.rooms.filter(function (x) { return x !== o.room; }); r.rooms.splice(duelN - 1, 0, o.room); r.rooms.length = 6; }
    for (i = 1; i < duelN; i++) {
      r.duelN = i; r.stage = 'duel'; r.duel = null; R.Run.startDuel(r, G.brain); r.duel.over = 'p'; r.duel.trial.way = R.Trials.byId[r.duel.trial.id].ways[i % 2];
      R.Forge.endWith(r, ends[i - 1] || 'S'); x = R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); if (o.fire && i === duelN - 1) break; R.Run.pick(r, x.choices[0], G.meta);
    }
    Object.assign(r, flags || {});
    if (o.fire) { G.save(); return r; }
    r.duelN = duelN; r.duel = null; r.pHp = o.hp || r.pMaxHp; R.Run.startDuel(r, G.brain); if (o.before) o.before(r); G.save(); return r;
  };
  D.away = false;                                // a stop is running: the page shows its way back (tools/demo.js)
  D.leave = function () { if (D.away) { goReal('demo', { done: D.now }, 0.3); } };
  D.play = function (id, scenes, name) { D.now = id; D.on = scenes.concat(name || 'duel'); goReal(name || 'duel', null, 0.4); };
  var goReal = null, WHERE = null;
  function hook() {                              // the game wants to go somewhere: does this stop still want to see it?
    if (goReal) return; goReal = E.go;
    E.go = function (name, args, fade) {
      if (D.on && D.on.indexOf(name) < 0 && name !== 'demo') { var id = D.now; D.on = null; goReal('demo', { done: id }, 0.5); return; }
      if (name === 'demo') D.on = null;
      goReal(name, args, fade);
    };
  }
  // the first exchange wins it: only to see how a fight is ended
  D.lastBlow = function (past, room) {
    var r = D.run('', null, 1, { room: room || 'nave' }), Cb = R.Combat, real = D.resolve || (D.resolve = Cb.resolve); r.scars = past.split('').map(function (b, i) { return { n: i + 2, blow: b, room: 'nave', way: null }; }); r.duel.r.hp = 1;
    Cb.resolve = function (d, p, q, x) {
      if (d !== r.duel) return real(d, p, q, x);
      d.r.hp = 1; d.r.status.fortify = 0; var o = real(d, p, { S: 'F', G: 'S', F: 'G' }[p], Object.assign({ unchecked: true }, x)); if (d.over && d.trial) d.trial.way = R.Trials.byId[d.trial.id].ways[1]; return o;
    };
  };

  // ---------------------------------------------------------------- the road
  function has(n) { return !!(R.Scenes && R.Scenes[n]); }
  D.all = [];                                    // demo_road.js. need: the scene, or a test, without which a stop is left out
  function ready(o) { return !o.need || (typeof o.need === 'function' ? !!o.need() : has(o.need)); }

  // ---------------------------------------------------------------- the screen
  var ROW = 31;
  function layout() { var L = K.layout(); S.top = L.top; S.bottom = L.bottom; S.y0 = L.top + 34; S.y1 = L.bottom - 44; S.max = Math.max(0, D.stops.length * ROW - (S.y1 - S.y0)); S.scroll = Math.min(S.scroll, S.max); }
  function open(i) { S.open = i; S.openT = 0; at = i; K.sfx('select'); }
  function start(o) { if (S.leaving) return; S.leaving = true; D.now = o.id; K.sfx('seal'); if (o.scene) { D.on = null; E.go(o.scene, Object.assign({ back: 'demo' }, o.args || {}), 0.4); } else o.go(); }

  R.Scenes = R.Scenes || {};
  R.Scenes.demo = {
    enter: function (args) {
      E = R.Engine; G = R.Game; K = R.SceneKit; hook(); G.run = null; D.away = false; D.now = null; if (D.resolve) R.Combat.resolve = D.resolve;
      D.stops = D.all.filter(ready); if (args && args.done) done[args.done] = 1;
      S = { clock: 0, scroll: 0, max: 0, open: -1, openT: 0, drag: null, leaving: false, y0: 0, y1: 0 };
      layout(); while (args && args.done && at < D.stops.length - 1 && done[D.stops[at].id]) at++;
      S.scroll = Math.max(0, Math.min(S.max, at * ROW - 60)); K.music('title', 1.5);
    },
    exit: function () { S = null; D.away = true; },
    resize: function () { if (S) layout(); },
    pick: open,
    peek: function () { return S && { open: S.open, at: at }; },
    update: function (dt) { if (!S) return; S.clock += dt; S.openT += dt; },
    draw: function (g) {
      var i, o, y, k, n = 0, hex = K.hex, c, l, yy; if (!S) return;
      g.fillStyle = hex(1); g.fillRect(0, 0, 180, E.H);
      if (S.open >= 0) { card(g, D.stops[S.open]); return; }
      for (i = 0; i < D.stops.length; i++) {
        o = D.stops[i]; y = S.y0 + i * ROW - Math.round(S.scroll); if (y < S.y0 - ROW || y > S.y1) continue; k = KIND[o.kind];
        if (i < D.stops.length - 1) { g.fillStyle = hex(done[o.id] ? 21 : 4); g.fillRect(13, y + 14, 2, ROW); }
        if (i === at) { g.fillStyle = hex(3); g.fillRect(24, y, 152, ROW - 3); g.fillStyle = hex(21); g.fillRect(24, y, 1, ROW - 3); }
        c = done[o.id] ? 21 : i === at && Math.floor(S.clock * 2) & 1 ? 23 : 6; for (n = -5; n <= 5; n++) { g.fillStyle = hex(c); g.fillRect(14 - (5 - Math.abs(n)), y + 13 + n, (5 - Math.abs(n)) * 2 + 1, 1); }
        if (!done[o.id]) for (n = -3; n <= 3; n++) { g.fillStyle = hex(1); g.fillRect(14 - (3 - Math.abs(n)), y + 13 + n, (3 - Math.abs(n)) * 2 + 1, 1); }
        R.Font.draw(g, o.name, 29, y + 5, i === at ? 23 : 10); R.Font.draw(g, k[0], 29, y + 16, k[1]);
      }
      g.fillStyle = hex(1); g.fillRect(0, 0, 180, S.y0 - 2); g.fillRect(0, S.y1, 180, E.H - S.y1);
      R.Font.draw(g, 'SHOW ME MY RIVAL', 90, S.top + 6, 21, C2); R.Font.draw(g, 'the grand demo. Some scenes flash.', 90, S.top + 18, 9, C2);
      g.fillStyle = hex(5); g.fillRect(0, S.y0 - 3, 180, 1); g.fillRect(0, S.y1, 180, 1);
      if (S.max > S.scroll + 2) R.Font.draw(g, 'v', 170, S.y1 - 10, Math.floor(S.clock * 2) & 1 ? 21 : 7, C2);
      R.UI.button(g, 10, S.bottom - 38, 160, 32, Object.keys(done).length ? 'NEXT: ' + D.stops[at].name : 'BEGIN', { glow: true, accent: 21, pressed: S.press === 'next' });
    },
    down: function (x, y) { if (!S || S.leaving) return; S.drag = { x: x, y: y, s: S.scroll, moved: false }; S.press = S.open < 0 ? (y > S.bottom - 40 ? 'next' : null) : y > S.bottom - 40 ? (x < 54 ? 'back' : 'go') : more(D.stops[S.open]) && y > S.bottom - 66 ? 'm' + Math.max(0, Math.min(D.stops[S.open].more.length - 1, Math.floor((x - 4) / (172 / D.stops[S.open].more.length)))) : null; },
    move: function (x, y) { if (!S || !S.drag || S.open >= 0) return; if (Math.abs(y - S.drag.y) > 4) { S.drag.moved = true; S.press = null; } if (S.drag.moved) S.scroll = Math.max(0, Math.min(S.max, S.drag.s + S.drag.y - y)); },
    up: function (x, y) {
      var d, p, i; if (!S || S.leaving) return; d = S.drag; p = S.press; S.drag = null; S.press = null; if (!d || d.moved || x < -99) return;
      if (S.open >= 0) { if (/^m/.test(p || '')) { S.leaving = true; D.now = D.stops[S.open].id; K.sfx('seal'); D.stops[S.open].more[+p[1]][1](); } else if (p === 'go') start(D.stops[S.open]); else if (p === 'back') { S.open = -1; K.sfx('back'); } return; }
      if (p === 'next') { open(at); return; }
      i = Math.floor((y - S.y0 + S.scroll) / ROW); if (y > S.y0 && y < S.y1 && i >= 0 && i < D.stops.length) open(i);
    },
    key: function (k) { if (!S || S.leaving) return; if (k === 'OK') { if (S.open >= 0) start(D.stops[S.open]); else open(at); } },
    back: function () { if (S && S.open >= 0) S.open = -1; }
  };
  function para(g, t, y, col, w) { var l = R.Font.wrap(t, w || 164), i; for (i = 0; i < l.length; i++) R.Font.draw(g, l[i], 8, y + i * 10, col); return y + l.length * 10; }
  // a picture under the words, cut to the room there is. D.pics: id -> address, 180 wide (tools/demo.js puts them in)
  var img = {};
  D.pic = function (g, id, x, y, w, h, up) {
    var p = img[id], sy; if (!D.pics || !D.pics[id]) return false; if (!p) { p = img[id] = new Image(); p.src = D.pics[id]; } if (!p.naturalWidth) return true;
    h = Math.min(h, p.naturalHeight); sy = Math.max(0, Math.min(p.naturalHeight - h, Math.round((p.naturalHeight - h) * (up === undefined ? 0.8 : up)))); g.drawImage(p, Math.round((p.naturalWidth - w) / 2), sy, w, h, x, y, w, h); return true;
  };
  // o.more: [[word, start], ...] single moments, for whoever does not want to play up to them
  function more(o) { return o.more && o.more.length; }
  function yy(g, o, y) { var h = S.bottom - 44 - (more(o) ? 38 : 0) - y, w, i;
    if (more(o)) { w = 172 / o.more.length; R.Font.draw(g, 'OR JUMP TO', 90, S.bottom - 76, 8, C2); for (i = 0; i < o.more.length; i++) R.UI.button(g, Math.round(5 + i * w), S.bottom - 65, Math.round(w - 3), 22, o.more[i][0], { pressed: S.press === 'm' + i }); }
    if (h > 40 && D.pic(g, o.id, 1, y, 178, h, o.up)) { g.fillStyle = K.hex(5); g.fillRect(1, y - 1, 178, 1); } }
  function card(g, o) {
    var k = KIND[o.kind], hex = K.hex, y = S.top + 10, w;
    R.Font.draw(g, o.name, 8, y, 23, { scale: R.Font.width(o.name) * 2 > 166 ? 1 : 2 }); y += 24; w = R.Font.width(k[0]); g.fillStyle = hex(k[1]); g.fillRect(8, y - 2, w + 6, 11); R.Font.draw(g, k[0], 11, y, 1); y += 18;
    y = para(g, o.text, y, 10) + 8;
    R.Font.draw(g, 'WHOSE IDEA', 8, y, 21); y = para(g, o.by, y + 11, 9) + 8;
    if (o.harsh) { R.Font.draw(g, 'THE HARSH PART', 8, y, 19); y = para(g, o.harsh, y + 11, 9) + 8; }
    if (o.verdict) { R.Font.draw(g, 'VERDICT', 8, y, 28); para(g, o.verdict, y + 11, 10); y += 11; }
    yy(g, o, y + 24); R.UI.button(g, 6, S.bottom - 38, 44, 32, 'BACK', { pressed: S.press === 'back' }); R.UI.button(g, 54, S.bottom - 38, 120, 32, o.watch ? 'WATCH' : 'PLAY', { glow: true, accent: 21, pressed: S.press === 'go' });
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
