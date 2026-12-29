// SHOW ME MY RIVAL 2.0 - the Liar in soot and bone: one fight, seven rooms, and every room turns out to be a picture that can be torn open. This file is the frame; the look is v2/LOOK.md,
// the staging LIAR_STAGING.md. It plays in the fortress (R.Fort, id 'liar') and in fight 7 of index.html (src/fights/liar.js, one room a stage).
//
// THE RED THREAD: his scarf is the only red, and the red is always where he really is: on his shadow, on the painted one, in the seats, behind the button. What stands before you and says it is
// him has none. Nobody ever says so. It must never hint at which blow is the wrapped one, or at what he will throw.
//
//   R.Liar7.room(n, def)             n = 1..7; one file for two rooms: liar_b.js (I, II) .. All fields may be missing:
//     near, far                      how far apart they stand
//     ink(c, l, f, s, e, w, o)       how HIS body is inked here (as INKS in grit7.js: colour, lightness 0..1, flake 0..255, stroke 0..255, lit edge, material); null = as in the Nave
//     build(K)                       the sheets, made once: p.q
//     back(p), floor(p), front(p)    as in R.Grit.place (src/art/place7_grit_kit.js). World x: they stand around 90, the picture shows 0..180. p.o.S is what a room may react to
//     tick(S, dt)                    every picture, also during blows (S.o.S.t runs here); rest(S, dt) only while you think
//     *enter(S)                      how this room comes out of the one before, 2 to 4 s. L.go(S, n) swaps the place under them, *L.tear(S, n, {x, y, sec, way: 'cut'|'burst'|'ring'}) tears it open
//     *wrapped(S, res, api)          the exchange with the wrapped blow (fight 7 only); api.hit() once, at the contact. res.won 'p' or 'r'
//   R.Liar7.add(rooms, cell, id, who, flags, fn)       a move, as R.Fort.add, for these rooms: [1, 2] or 0 for all
//   R.Liar7.on(name, fn)             his great moments, fn*(S, o): shotAtYou {fire, wait}, shotAtHim {fire}, caught {tear}, won {n, size, blow}, unmask {}, hand {}
//   S.o.S = { t, hp: {p, r} 0..1, hits: {p, r}, hit: {who, n, t}, pick: 'S'|'G'|'F'|null (a thumb is on that button), pickT, thrown: his blows gone, room }
(function (R) {
  'use strict';
  if (!R.Grit || !R.Grit.place || !R.Fort || !R.Classic) return;
  var M = Math, G = R.Grit, F = R.Fort, H = F.H, L = R.Liar7 = { rooms: {}, acts: {}, NEAR: [84, 76, 72, 66, 64, 62, 62] }, now = null, set, cur = null;
  L.room = function (n, d) { var r = L.rooms[n] || (L.rooms[n] = { n: n }), k; for (k in d) r[k] = d[k]; return r; };
  L.on = function (name, fn) { L.acts[name] = fn; };
  L.add = function (rooms, cell, id, who, flags, fn) {
    F.add('liar', cell, id, who, flags, function* (c, A, B, d, S) { c.fatal = false; yield* fn(c, A, B, d, S); });      // the last blow is the move's own to tell: no red page, no shared fall
    set = R.Classic.sets.f_liar; set.moves[set.moves.length - 1].rooms = rooms || null; };
  function rd(n) { return L.rooms[n] || L.rooms[1] || {}; }
  function sheets(d) { if (!d.q) { d.q = d.build ? d.build(G.kit) || {} : {}; if (G.sheetInks) G.sheetInks('liar' + d.n, d.q); } return d.q; }
  L.sheets = sheets;
  L.state = function (o) { return o.S || (o.S = { t: 0, hp: { p: 1, r: 1 }, hits: { p: 0, r: 0 }, hit: null, pick: null, pickT: 0, thrown: 0, room: o.room || 1 }); };

  // ---------------------------------------------------------------- the place: whichever room it is now, and the next one in the hole that is torn into it
  function rip(g, q, cx, fy) {                                            // the hole. q = { k 0..1, x (world), y (from the floor), way, d }
    var x = q.x - cx, y = fy + q.y, k = q.k, i, w, n, a, b = G.beat();
    if (q.way === 'cut') {                                                // corner to corner, then the two halves come apart
      w = 2 + 150 * k * k; n = M.min(1, k * 5); g.beginPath();
      for (i = 0; i <= 24; i++) { a = -260 + 520 * n * i / 24; g.lineTo(M.round(x + a * 0.62 * (q.d || 1) + w * 0.8 * (1 - M.abs(i / 12 - 1) * (1 - k)) * (0.8 + 0.4 * G.h(i, 0, 5))), M.round(y + a)); }
      for (i = 24; i >= 0; i--) { a = -260 + 520 * n * i / 24; g.lineTo(M.round(x + a * 0.62 * (q.d || 1) - w * 0.8 * (1 - M.abs(i / 12 - 1) * (1 - k)) * (0.8 + 0.4 * G.h(i, 1, 5))), M.round(y + a)); }
      g.closePath(); return;
    }
    g.beginPath(); n = q.way === 'ring' ? 40 : 22;
    for (i = 0; i < n; i++) { a = i / n * M.PI * 2; w = 330 * k * (q.way === 'ring' ? 0.94 + 0.1 * G.h(i, b, 6) : (i & 1 ? 0.62 : 1.1) * (0.8 + 0.4 * G.h(i, 0, 7))); g.lineTo(M.round(x + M.cos(a) * w), M.round(y + M.sin(a) * w)); } g.closePath();
  }
  function side(p, f, n) { var d = rd(n), q = p.q; if (!d[f]) return; p.q = sheets(d); if (G.lay) G.lay('liar' + n, f); d[f](p); p.q = q; }
  var place = G.place({
    id: 'liar', bounds: [-120, 300], flakes: 12, wind: 0.2, build: function () { sheets(rd(1)); return {}; },
    back: function (p) {
      var o = p.o, q = o.rip, i, x, y; L.state(o); H.rect(p.g, p.m[0], 0, 0, 180, 700); side(p, 'back', o.room); side(p, 'floor', o.room);
      if (q && q.k > 0) {
        p.g.save(); rip(p.g, q, p.cx, p.fy); p.g.strokeStyle = R.Pal.hex[p.m[6]]; p.g.lineWidth = 3; p.g.stroke(); p.g.clip(); H.rect(p.g, p.m[0], 0, 0, 180, 700); side(p, 'back', q.to); side(p, 'floor', q.to); p.g.restore();
        for (i = 0; i < 26; i++) { x = q.x - p.cx + (G.h(i, 1, 8) - 0.5) * 330 * q.k; y = p.fy + q.y + (G.h(i, 2, 8) - 0.6) * 260 * q.k + q.k * q.k * 150 * G.h(i, 3, 8); H.rect(p.g, p.m[i % 4 ? 5 : 3], x, y, 1 + 5 * M.abs(M.sin(p.t * 7 + i)), 2 + (i & 1)); }      // scraps of the old picture
      }
    },
    floor: function () { /* each room has its own, in back */ },
    front: function (p) { side(p, 'front', p.o.rip && p.o.rip.k > 0.6 ? p.o.rip.to : p.o.room); }
  });

  // ---------------------------------------------------------------- his ink changes with the room; yours never does
  G.INKS.liar = function (c, l, f, s, e, w, him) { var d = him && now && rd(now.room), q; if (d && now.thread && w === 'cloth') w = 'bone'; q = d && d.ink ? d.ink(c, l, f, s, e, w, now) : null; return q === null || q === undefined ? G.INKS.ash(c, l, f, s, e, w, him) : q; };
  G.TEAR.liar = G.TEAR.ash; G.PLAIN.liar = 1;

  function ready(S) {
    var pick = S.pick, up = S.update, set = S.set; now = S.o; cur = S; L.state(S.o); S.o.room = S.o.room || 1; S.mid = S.st.cam.foc = 90; L.go(S, S.o.room); S.P.x = S.P.px = 90 - set.near / 2; S.V.x = S.V.px = 90 + set.near / 2;
    S.V.alpha = S.P.alpha = 1; S.V.map7 = null;                            // nothing of the last fight's scenes is left on the bodies
    if (S.liar) return; S.liar = true;
    S.pick = function (cell, sd, o) {                                      // only the moves of this room, and never the bare phrases of the first game while there is one
      var all = set.moves, m, i; set.moves = all.filter(function (q) { return !q.rooms || q.rooms.indexOf(S.o.room) >= 0; });
      try { for (i = 0; i < 9 && !m; i++) m = pick.call(S, cell, sd, o); } finally { set.moves = all; } return m;
    };
    S.update = function (dt) { var o = S.o, d; L.state(o).t += dt; d = rd(o.room); if (d.tick) d.tick(S, dt); if (!S.busy) { if (d.rest) d.rest(S, dt); if (o.S.t > 0.8 && o.room < 7) sheets(rd(o.room + 1)); if (o.next && !o.rip) { o.next.w -= dt; if (o.next.w <= 0) o.rip = { to: o.next.to, k: 0, x: S.V.x, y: -40, way: o.next.way, auto: 1.1 }; } } if (o.rip && o.rip.auto) { o.rip.k += dt / o.rip.auto; if (o.rip.k >= 1) L.go(S, o.rip.to); } up(dt); };
  }
  L.go = function (S, n) { var s = S.set, d = rd(n); S.o.room = n; S.o.rip = S.o.next = null; L.state(S.o).room = n; s.near = d.near || L.NEAR[n - 1]; s.far = d.far || s.near + 10; sheets(d); };
  L.tear = function* (S, n, q) { var o = S.o, t0 = L.state(o).t, r; q = q || {}; sheets(rd(n)); r = o.rip = { to: n, k: 0, x: q.x === undefined ? S.V.x : q.x, y: q.y === undefined ? -40 : q.y, way: q.way || 'burst', d: q.d }; H.sfx('guard_break', 0.7, 0.8); while (r.k < 1) { r.k = M.min(1, (o.S.t - t0) / (q.sec || 0.7)); yield 0.001; } L.go(S, n); };
  // a scene of his own outside of an exchange; afterwards both stand where the next blow can begin (stay: they do not)
  L.play = function* (S, f, stay) {
    var k = S.kit, st = S.st, q = S.fx = { back: [], front: [], hook: null }, b0 = st.behind, f0 = st.front, e0 = st.each; S.busy = true; S.pace = null; st.breathe(false); k.halt(S.P); k.halt(S.V);
    st.behind = function (g, ox, fy) { q.back.forEach(function (h) { h(g, ox, fy, st.clock); }); }; st.front = function (g, ox, fy) { q.front.forEach(function (h) { h(g, ox, fy, st.clock); }); }; st.each = function (dt) { if (q.hook) q.hook(dt); };
    try { yield* f(S); } finally { st.behind = b0 || null; st.front = f0 || null; st.each = e0 || null; if (!stay) { [S.P, S.V].forEach(function (a) { a.free = a.hidden = a.sink = false; a.trail = a.tint = 0; if (a.y > 0) a.y = 0; }); k.ts(1); k.dark(0); k.black(0); k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; } }
    if (!stay) { yield* S.settle(); S.busy = false; st.breathe(true); }
  };
  L.act = function* (S, name, o, stay) { yield* L.play(S, function (q) { return L.acts[name](q, o || {}); }, stay); };

  // ---------------------------------------------------------------- the fortress: the rooms come as his health goes
  F.room('liar', {
    name: 'THE LIAR', arena: place, mid: 90, span: [90, 90], near: 84, far: 94, ink: 'liar', music: 'nave', ghost: [96, 95], options: function () { return { room: L.first || 1, rip: null, next: null, S: null }; }, ready: ready,
    text: { look: 'HE KNEELS. HIS SHADOW DOES NOT.', says: '"I NEVER LIED TO YOU."', break: { act: 'CUT THE ONE THAT KNEELS.', after: ['IT WAS PAPER.'] }, letup: { act: 'GIVE HIM YOUR HAND.', after: ['HE SHOOK IT. YOURS WAS EMPTY AFTER.'] }, betray: { act: 'TELL HIM IT IS OVER.', after: ['HE BELIEVED YOU.'] } }
  });
  F.on('liar', {
    turn: function (S, F0, r) {
      var s = L.state(S.o), n; s.hp.p = M.max(0, F0.p.hp / F0.p.max); s.hp.r = M.max(0, F0.r.hp / F0.r.max); if (r && r.won) { s.hit = { who: r.won === 'p' ? 'r' : 'p', n: r.dmg || 1, t: s.t }; s.hits[s.hit.who]++; }
      n = M.min(7, 1 + M.floor((1 - s.hp.r) * 7.4)); if (F0.over || n <= S.o.room) return null; n = S.o.room + 1;
      S.o.next = { to: n, w: 0.35, way: { S: 'cut', G: 'burst', F: 'ring' }[r && r.won && (r.won === 'p' ? r.p : r.r)] || 'burst' };
      return rd(n).enter ? L.play(S, function* () { var q = R.Scenes.nfight; S.o.next = null; if (q) { q.wide = 1; yield 0.45; q.line = null; } yield* rd(n).enter(S); if (S.o.room !== n) L.go(S, n); if (q) q.wide = 0; }) : null;      // the room's own way in, when the fight waits for it; else it tears by itself
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
