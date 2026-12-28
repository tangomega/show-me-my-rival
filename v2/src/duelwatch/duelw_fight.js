// SHOW ME MY RIVAL 2.0 - one hour of the Duel read from his body, on the detailed stage (the place, his body and the ends of the hours are src/rooms/duel_*.js). E.go('dwatch', { i: hour 0..3, F: a state of R.DuelWatch, again, log(res), keep(F), done(q) })
// The rule is duelw_a.rule.js, his body under the hand of the clock src/watch/*. This file only says what comes after what; what a blow LOOKS like is R.DuelFlow's (below the plain way, put in place by duelw_z_*.js).
//   R.DuelFlow.X = function* (S, sc, res)   S the stage (S.P you, S.V he, S.kit, S.st, S.o the place). res as in the rule, and res.health() to be called the moment steel meets body or steel: the bars and the sign wait for it
//     aside   his stroke is turned aside, late or blind (res.graze: it scratches you)      cut     you cut him as he strikes (res.when 'hips' deep, 'foot')
//     hit     he cuts you, whatever it was (res.habit: he had waited for it)                clash   two blows of one kind: his weighs more
//     yours   your own stroke lands            parried  your stroke was a guess: he turns it aside with nothing but his wrist
//     beat    a stroke in the middle of a phrase is turned: at most 0.24 s, he is already on the way to the next (res.i of res.n)       song    the last of a phrase is turned and the phrase is yours (res.n strokes)
//     dropR   his sword leaves his hand. Afterwards he stands there without one           waited / struck   what you did: he takes it up again, or your free cut
//     dropP   yours leaves your hand (res.free: he does what you did, he cuts you)          hand     you are down, and he gives you his hand
//     passes  your turn went by and you did nothing                                          last    hour 3, your fifth cut: the crossing. MO.won goes on from there
//   Whatever they do, afterwards both are brought back to where a stroke can begin.
//   R.DuelFlow.top(g, sc) the screen above, .hand(g, sc) the buttons, .choice(g, sc), .deed(g, sc), .card(g, sc) a rule, .foot(sc, kind, v) his foot, .turn(sc, kind, n) what is coming, .hush(sc, t) while he stands still
(function (R) {
  'use strict';
  var W = R.Watch, X = R.DuelWatch, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, GAP = 62, DF = R.DuelFlow = {}, E, sc, D, k, P, V, S, MO;
  function draw() { return R.DuelRun && R.DuelRun.rng ? R.DuelRun.rng.next() : M.random(); }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  var SONG = ['duel_night', 'duel', 'duel_noon', 'duel_light'];      // every hour has its own (src/audio/music_duel.js)
  function music(n, f) { try { R.Audio.music(n, f === undefined ? 0.8 : f); } catch (e) { /* silent */ } }
  // the closer it is to its end, for either of you, the more of the music plays
  function stake() { var F = sc.F; try { R.Audio.intensity(0.2 + 0.7 * (1 - M.min(F.p / F.pMax, F.r / F.rMax))); } catch (e) { /* silent */ } }
  function seen(q) { var s = R.Save.data.seen; if (s['d_' + q]) return true; s['d_' + q] = true; return false; }
  function* safe(gen) { try { return yield* gen; } catch (e) { console.error('the duel: ' + (e && e.stack || e)); tidy(); } }      // a scene that breaks must not stop the fight
  function tidy() { S.st.wild = null; S.st.empty = false; [P, V].forEach(function (a) { k.halt(a); a.y = 0; a.hidden = a.airborne = a.sink = false; a.land = ''; a.tint = a.trail = 0; a.haste = 1; a.x = M.max(70, M.min(290, a.x)); }); k.ts(1); k.dark(0); k.black(0); }
  function on() { S.busy = true; S.pace = null; S.st.breathe(false); P.free = V.free = true; D.start(0); V.watch.stir = 0.07; S.st.anchor = S.mid; sc.eyes = true; }
  function off() { sc.eyes = false; sc.press = sc.pressed = null; sc.open = false; sc.wait = null; D.still(); P.free = V.free = false; S.st.anchor = null; }
  DF.on = on; DF.off = off;
  // a scene of the place: the hand slides away, and he is in the hand of his clips
  function* scene(gen, o) { off(); sc.hud = false; sc.wide = 1; yield* safe(S.st.quick ? S.st.quick(gen) : gen); if (!(o && o.stay)) { sc.wide = 0; sc.hud = true; tidy(); on(); } }
  function* tap() { sc.taps = 0; yield 0.35; yield function () { return sc.taps > 0; }; sc.taps = 0; }
  function* card(id) { if (seen(id)) return; sc.line = null; sc.cardId = id; sc.cardAt = E.time; yield* tap(); sc.cardId = null; sfx('select'); }

  // ------------------------------------------------------------------ his stroke, and yours
  function follow(sec) { var m = (P.x + V.x) / 2; if (V.clip !== 'rk_watch') k.play(V, 'rk_watch'); k.go(P, m - GAP / 2, sec, k.eOut); k.go(V, m + GAP / 2, sec, k.eOut); D.look(DF.ZOOM, m + 11); }
  function* stroke(first) {
    var F = sc.F, b, t0, t, moved = false, foot = false, up = false, cut = false, over = false, z, r, q = null, either = F.pass.kind === 'either'; b = X.blow(F, draw);
    if (either && first) { q = X.stance(F, draw, b.rest); b.rest = q.end + X.C.handover; } if (first) yield* D.stand(0.3); else follow(0.2 * b.s); V.watch.amp = b.amp; sc.b = b; sc.q = q; sc.n = b.n; sc.at = b.i; sc.press = sc.pressed = null; sc.kind = F.pass.kind; if (first) { DF.turn(sc, sc.kind, b.n); if (sc.kind !== 'song') DF.breath(1); } t0 = E.time + b.rest; sc.t0 = t0;
    while (!sc.press) {
      t = E.time - t0; sc.t = t; sc.open = t >= 0 || !!q && t + b.rest > 0.45; if (q && !over && t + b.rest >= q.end) { over = true; DF.turn(sc, 'his', 1); sfx('clang', 0.6, 0.5); DF.breath(1); } if (t >= b.hit) break;
      if (t < 0) { if (q) DF.pose(q, t + b.rest); DF.hush(sc, t + b.rest); } else if (!cut) D.show(b, t);
      if (!moved && t >= 0) { moved = true; if (sc.kind !== 'song') DF.breath(2); } if (!foot && t >= b.plant) { foot = true; sc.footAt = E.time; DF.foot(sc, b.real, 0.6); } if (!up && t >= b.sword) { up = true; sfx('draw', 1.1, 0.3); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 42, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0;
    }
    z = sc.press; sc.open = false; k.halt(P); k.halt(V); if (z && q && z.t < X.C.grace) r = X.throw(F, q, z.k, M.min(q.end, z.t + b.rest)); else r = X.answer(F, b, z ? z.k : null, z ? z.t : b.hit); return told(r);
  }
  DF.pose = function (q, t) { var a = X.at(q, t), s = X.stands(q, t); V.watch.hip = a.hip; V.watch.sword = a.sword; V.watch.amp = q.amp; if (s !== sc.stood) { sc.stood = s; if (s) DF.foot(sc, s, 0.22); } };
  function* mine() {
    var F = sc.F, q = X.stance(F, draw), t0, t, z; yield* D.stand(0.3); sc.q = q; sc.b = null; sc.n = 1; sc.at = 0; sc.kind = 'yours'; sc.press = sc.pressed = null; sc.stood = null; DF.turn(sc, 'yours', 1); D.look(DF.ZOOM * 0.94, S.mid + 17); DF.breath(1); t0 = E.time;
    while (!sc.press) { t = E.time - t0; sc.t = t; sc.left = 1 - t / q.end; sc.open = t > 0.35; if (t >= q.end) break; DF.pose(q, t); yield 0; }
    z = sc.press; sc.open = false; if (!z) { D.still(); return null; } return told(X.throw(F, q, z.k, z.t));
  }
  function told(r) { if (sc.o.log) sc.o.log(r); if (sc.o.keep) sc.o.keep(sc.F); r.health = function () { landed(r); }; return r; }
  // How loud the world is while he stands: 0 as ever, 1 low, 2 nothing at all, from the moment his weight moves until steel lands
  DF.breath = function (n) { try { R.Audio.still([1, 0.3, 0][n], n === 2 ? 0.02 : n ? 0.35 : 0.3); } catch (e) { /* silent */ } };
  function landed(r) {
    if (r.done) return; r.done = true; if (!sc.F.over) DF.breath(0); sc.view = X.clone(sc.F); stake(); R.Sign.hit(sc, { by: r.won === 'r' || r.clash ? r.won === 'r' ? 'r' : null : r.won === 'x' ? null : 'p', k: r.k, real: r.real, big: r.left ? 0.6 : 1, late: r.left ? 0.03 : 0.13, small: r.left ? 0.6 : 0.62 });
    sc.note = r.clash && !r.blind ? 'SAME BLOW' : !r.k ? 'TOO LATE' : r.habit ? 'HE KNEW YOU WOULD ' + NAME[r.k] : r.blind && r.won !== 'p' ? 'TOO EARLY' : r.aside ? 'LATE. ONLY TURNED ASIDE' : r.unread && r.won === 'p' ? 'HE DID NOT EXPECT THAT' : r.free ? 'YOU CUT HIM WHEN HE HAD NO SWORD' : null; sc.noteAt = E.real;
  }
  function has(r, q) { return r.ev.indexOf(q) >= 0; }
  DF.landed = landed;

  // ------------------------------------------------------------------ the fight
  function* main() {
    var F = sc.F, i = sc.o.i, r, first, p; music(SONG[sc.o.i]); stake(); DF.breath(0); sc.hud = false; sc.wide = 1; S.busy = true; S.st.breathe(false); if (sc.o.again) yield 0.4; else if (i === 0) yield* safe(S.fort.enter(S)); else yield 0.5; sc.wide = 0; sc.hud = true; tidy(); on(); yield* D.stand(0.3); yield* card('truth');
    while (!F.over) {
      p = X.pass(F, draw); sc.read = F.read; if (F.read.k) yield* card('habit'); if (p.kind === 'yours') { yield* card('yours'); if (i === 1) yield* card('trade'); } if (p.kind === 'song') yield* card('song'); if (p.kind === 'either') yield* card('either');
      if (p.kind === 'yours') { r = yield* safe(mine()); if (!r) { DF.breath(0); yield* safe(DF.passes(S, sc)); continue; } yield* one(r); if (!F.over) yield* rest(r); sc.pressed = null; continue; }
      first = true; do { r = yield* safe(stroke(first)); if (!r) break; first = false; yield* one(r); } while (r.left && r.won === 'p' && !F.over); if (r && !F.over) yield* rest(r); sc.pressed = null;
    }
    yield* finish(r);
  }
  function* one(r) {
    var F = sc.F, dead = !!F.over; if (dead && r.won === 'p' && F.i === 3) { off(); sc.hud = false; sc.wide = 1; music(null, 0.3); yield* safe(DF.last(S, sc, r)); landed(r); return; }
    yield* safe((F.i === 3 && DF.crossHit && r.won === 'r' && !r.clash && !r.habit ? DF.crossHit : F.i === 3 && DF.crossCut && r.won === 'p' && !r.left ? DF.crossCut : r.won === 'r' && !r.clash ? DF.hit : r.clash ? DF.clash : r.type === 'throw' ? r.won === 'x' ? DF.parried : DF.yours : r.won === 'x' ? DF.aside : r.left ? DF.beat : r.song ? DF.song : DF.cut)(S, sc, r)); landed(r);
  }
  // what may follow a blow: a sword on the ground, a hand held out
  function* rest(r) {
    var F = sc.F; if (r.blind && r.won === 'x') yield* card('guess');
    if (has(r, 'hand')) { yield* scene(DF.hand(S, sc)); sc.view = X.clone(F); }
    if (has(r, 'drop p')) { yield* scene(DF.dropP(S, sc, r)); sc.view = X.clone(F); }
    if (has(r, 'drop r')) {
      off(); sc.hud = false; sc.wide = 1; music(null, 0.6); yield* safe(DF.dropR(S, sc, r)); sc.wide = 0; sc.picked = null; sc.choosing = 'mercy'; yield function () { return sc.picked !== null; }; sc.choosing = null; r = sc.picked === 'cut'; X.mercy(F, r); if (sc.o.keep) sc.o.keep(F); sc.wide = 1;
      yield* safe((r ? DF.struck : DF.waited)(S, sc)); music(SONG[sc.o.i]); sc.view = X.clone(F); sc.wide = 0; sc.hud = true; tidy(); on(); if (!r) yield* card('terms');
    }
  }
  function* finish(r) {
    var F = sc.F, won = F.over.winner === 'p'; off(); sc.line = null; sc.hud = false; sc.wide = 1; music(null, 0.6); DF.breath(0); sc.note = null;
    if (!won) { yield 0.5; yield* safe(S.st.quick ? S.st.quick(MO.lost(S)) : MO.lost(S)); sc.o.done({ won: false, F: F }); return; }
    if (sc.o.i < 3) { yield 0.35; tidy(); yield* safe(MO.won(S)); sc.o.done({ won: true, F: F }); return; }
    yield* safe(MO.won(S)); yield* safe(S.fort.kneel(S)); sc.wide = 0; sc.picked = null; sc.choosing = 'deed'; yield function () { return sc.picked !== null; }; sc.choosing = null; sc.wide = 1; sfx('seal'); yield* safe(S.fort[sc.picked](S)); yield 0.6; sc.o.done({ won: true, F: F, end: sc.picked });
  }

  // ------------------------------------------------------------------ the plain way of everything (duelw_z_*.js put their own in its place)
  DF.ZOOM = 1.5;
  DF.foot = function (s, q, v) { sfx('step', { S: 0.45, G: 0.6, F: 0.8 }[q], v); if (k.burst) k.burst('dust', V.x - 8, -1, 3, -M.PI / 2, 1.6, 0.8); };
  DF.turn = function () { /* what is coming is written above (top) */ };
  DF.hush = function () { /* the wind */ };
  DF.aside = function* (S, sc, r) { yield* D.aside(r); };
  DF.cut = DF.yours = DF.song = DF.last = function* (S, sc, r) { yield* D.yours(r); };
  DF.hit = function* (S, sc, r) { yield* D.his(r); };
  DF.clash = function* (S, sc, r) { yield* D.clash(r); };
  DF.parried = function* (S, sc, r) { k.cut(P, HIS[r.k], 0.12); k.go(P, V.x - 40, 0.12, k.eIn); yield 0.12; k.cut(V, 'parry', 0); r.health(); k.spark(V.x - 20, -36, 10, M.PI, 1.6, 200, 23, 21); sfx('parry', 1.2); k.go(P, P.x - 26, 0.24, k.eOut); P.skid = 0.24; yield 0.35; };
  DF.beat = function* (S, sc, r) { var u = 0.09; k.cut(V, HIS[r.real], u); k.go(V, P.x + 40, u, k.eIn); k.cut(P, r.k === 'F' ? 'feint' : r.k === 'G' ? 'parry' : 'strike', r.k === 'G' ? 0 : u); yield u; r.health(); k.spark((P.x + V.x) / 2, -34, 12, -M.PI / 2, 2.8, 230, 23, 22); k.hold(0.03); k.shake(1.5); sfx('parry', 1 + 0.07 * r.i, 0.9); yield 0.08; };
  DF.dropR = function* () { k.play(V, 'hit', 0.4); V.carry = ''; sfx('clang', 0.7); yield 0.7; k.play(V, 'stand', 0.3); yield 0.5; };
  DF.waited = function* () { k.play(V, 'du_salute', 0.9); V.carry = undefined; sfx('draw', 0.8); yield 1; };
  DF.struck = function* () { k.cut(P, 'strike', 0.13); k.go(P, V.x - 32, 0.13, k.eIn); yield 0.13; V.white = 50; k.play(V, 'launch', 0.3); k.hop(V, V.x + 50, 20, 0.4); V.land = 'land'; sfx('hit', 0.6); V.carry = undefined; yield 0.8; };
  DF.dropP = function* (S, sc, r) { P.carry = ''; sfx('clang', 1); k.play(P, 'hit', 0.4); yield 0.8; P.carry = undefined; if (r.free) { k.cut(V, 'strike', 0.13); yield 0.13; k.play(P, 'launch', 0.3); k.hop(P, P.x - 50, 20, 0.4); P.land = 'tumble'; } yield 0.8; };
  DF.hand = function* () { k.play(P, 'slam', 0.3); yield 0.7; k.go(V, P.x + 36, 0.5); k.play(V, 'offhand', 0.5, 0, 1); k.play(P, 'takehand', 0.5, 0, 1); yield 1.2; };
  DF.passes = function* () { sc.note = 'YOUR TURN IS OVER'; sc.noteAt = E.real; yield 0.4; };
  DF.top = function (g, sc) {
    var F = sc.view, y = W.ui.layout().top, K = R.Soot, T = W.ui.T, h = X.HOURS[F.i], i, w = 58, s, e = sc.read && sc.read.k; K.slab(g, 0, y + 25, false); T(g, 'YOU', 3, y + 4, K.BONE); T(g, 'HIM', 177, y + 4, K.ASH, 'right');
    if (h.even) for (i = 0; i < 5; i++) { R.D.rect(g, 24 + i * 9, y + 3, 5, 9, i < F.p ? K.WHITE : K.DEEP); R.D.rect(g, 151 - i * 9, y + 3, 5, 9, i < F.r ? K.HIS : K.DEEP); } else { R.D.rect(g, 23, y + 5, w, 5, K.DEEP); R.D.rect(g, 23, y + 4, M.ceil(w * F.p / F.pMax), 7, K.WHITE); R.D.rect(g, 99, y + 5, w, 5, K.DEEP); i = M.ceil(w * F.r / F.rMax); R.D.rect(g, 157 - i, y + 4, i, 7, K.HIS); }
    s = { his: 'HIS STROKE', yours: 'YOUR STROKE', either: 'EITHER MAY BEGIN', song: sc.n + ' STROKES' }[sc.kind]; if (s) T(g, s, 3, y + 16, sc.kind === 'yours' ? K.WHITE : K.ASH); if (sc.kind === 'song') for (i = 0; i < sc.n; i++) R.D.rect(g, 66 + i * 7, y + 17, 5, 5, i < sc.at ? K.WHITE : i === sc.at ? K.GREY : K.DEEP); if (e) T(g, 'EXPECTS ' + NAME[e], 177, y + 16, K.BONE, 'right');
  };
  DF.hand2 = function (g, sc) { W.ui.hand(g, sc); };
  function two() { var L = W.ui.layout(), l = sc.choosing === 'deed' ? [['break', 'BREAK HIM'], ['letup', 'LET HIM UP'], ['betray', 'BETRAY HIM']] : [['wait', 'WAIT'], ['cut', 'CUT HIM']], w = 176 / l.length; return l.map(function (q, i) { return { id: q[0], s: q[1], x: 2 + i * w, w: w - 1, y: L.cards, h: L.cardH }; }); }
  DF.choices = two;
  DF.choice = function (g, sc) { var L = W.ui.layout(), n = sc.choosing === 'mercy' ? 'HE HAS NO SWORD' : 'IT IS YOURS TO SAY'; R.Soot.slab(g, L.y, E.H - L.y, true); two().forEach(function (b) { W.ui.button(g, b, sc.held2 === b.id); }); W.ui.line(g, n, L.y - 16); };
  DF.CARDS = { truth: 'HE NEVER LIES HERE. BUT HE IS FAST', habit: 'HE HAS SEEN YOUR HABIT. IT HURTS MORE WHEN HE USES IT', yours: 'YOUR STROKE. STRIKE AT HOW HE STANDS', song: 'ONE STROKE AFTER THE OTHER. ANSWER THEM ALL', either: 'FIVE CUTS EACH. EITHER MAY BEGIN', terms: 'YOU WAITED. HE WILL WAIT FOR YOU' };
  DF.card = function (g, sc) { W.ui.line(g, DF.CARDS[sc.cardId], M.round(E.H * 0.36)); };

  var scn = {
    enter: function (o) {
      var L; E = R.Engine; sc = scn; MO = R.DuelRoom.moments; sc.o = o; sc.F = o.F; sc.view = X.clone(o.F); sc.wide = sc.wideK = 1; sc.hud = sc.eyes = sc.open = sc.hush = false; sc.taps = sc.n = sc.at = sc.slide = 0; sc.replays = 9; sc.read = o.F.read || null;
      sc.line = sc.cardId = sc.press = sc.pressed = sc.only = sc.ring = sc.choosing = sc.picked = sc.held2 = sc.b = sc.q = sc.sign = sc.note = sc.kind = sc.stood = sc.over = null; L = W.ui.layout(); sc.floors = [L.y - 22, M.min(E.H - 60, L.y + 34)];
      if (R.HuntBrush) R.HuntBrush.on = false; if (R.Grit.stain) R.Grit.stain.set('', 0); R.Grit.use('ash'); sc.stage = S = R.Classic.stage(sc, 'f_duel'); R.Fort.make(S, 'f_duel'); R.DuelRoom.hour(S, o.i); S.mid = 180; k = S.kit; P = S.P; V = S.V; P.x = P.px = 128; V.x = V.px = 232; S.st.cam.foc = 180; S.o.dawn = 0; R.Sign.quiet(S, sc);
      D = DF.D = W.duel(sc, { mid: function () { return S.mid; }, span: [60, 60], gap: GAP, zoom: DF.ZOOM, health: landed }); if (DF.open) DF.open(S, sc, D); sc.co = E.co(main);
    },
    tapped: function () { if (sc.taps > 0) { sc.taps = 0; return true; } return false; },
    update: function (dt) { var w = sc.wide, u, F = sc.view; if (sc.eyes) { S.busy = true; D.tick(dt); } S.update(dt); if (!F.over) { u = 1 - F.r / F.rMax; S.o.dawn += (u - S.o.dawn) * M.min(1, dt * 1.5); } sc.wideK = w > sc.wideK ? M.min(1, sc.wideK + dt * 5) : M.max(w, sc.wideK - dt * 4); u = sc.wideK; sc.slide = M.round(u * u * (3 - 2 * u) * 100); },
    draw: function (g) {
      var L = W.ui.layout(); R.D.rect(g, 0, 0, E.W, E.H, 1); try { S.draw(g); } catch (e) { console.error('the duel, a picture: ' + (e && e.stack || e)); S.st.wild = null; } if (sc.over) sc.over(g, sc); R.Sign.draw(g, sc);
      if (sc.hud) { DF.top(g, sc); g.save(); g.translate(0, sc.slide); DF.hand2(g, sc); g.restore(); if (sc.note && E.real - sc.noteAt < 1.7 && E.real - sc.noteAt > 0.3 && !sc.cardId) (DF.word || W.ui.line)(g, sc.note, L.top + 40, R.Soot.BONE); }
      if (sc.choosing) DF.choice(g, sc); if (sc.line) W.ui.line(g, sc.line, L.top + 36, R.Soot.BONE); if (sc.cardId) DF.card(g, sc);
    },
    down: function (x, y) { var q; if (sc.choosing) { q = two().filter(function (b) { return x >= b.x && x < b.x + b.w && y >= b.y - 6; })[0]; sc.held2 = q ? q.id : null; return; } q = sc.eyes && !sc.cardId ? W.ui.hit(x, y) : null; if (q) { if (sc.open) press(q); } else sc.taps++; },
    up: function (x, y) { var q, h = sc.held2; if (!sc.choosing) return; sc.held2 = null; q = two().filter(function (b) { return x >= b.x && x < b.x + b.w && y >= b.y - 6; })[0]; if (q && q.id === h && sc.picked === null) sc.picked = h; },
    key: function (q) { var n = { s: 0, g: 1, f: 2, S: 0, G: 1, F: 2, '1': 0, '2': 1, '3': 2 }[q], l; if (sc.choosing) { l = two(); if (n !== undefined && l[n] && sc.picked === null) sc.picked = l[n].id; return; } if (n !== undefined && sc.eyes && sc.open && !sc.cardId) press(W.KS[n]); else sc.taps++; }
  };
  function press(q) { if (sc.press || !sc.open) return; sc.press = { k: q, t: sc.t }; sc.pressed = q; sfx('tick'); }
  R.Scenes = R.Scenes || {}; R.Scenes.dwatch = scn;
})(globalThis.RIVAL = globalThis.RIVAL || {});
