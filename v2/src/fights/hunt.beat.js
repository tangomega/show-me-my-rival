// SHOW ME MY RIVAL 2.0 - the hunt's REAL beatings, the pin and his finishing blows, played inside the 2.0 fight scene.
// Nothing is redrawn here: the first game's stage (src/scenes/_stage7.js), its beatings (scene7_beat.js, scene7_hands.js,
// scene7_hands2.js) and his finishing blows (scene7_fall.js, scene7_fall2.js) are in the 2.0 page unchanged (see the
// list SHOW in v2/tools/build.js). This file only lends them the screen, the clock, the taps and the sound.
//
//   R.HuntShow.ON = true            false: hunt1.js keeps its small stand-in
//   R.HuntShow.ready()              ON, and the old files are in the page, and the screen is the old one (180 wide)
//   out = yield* R.HuntShow.beat(sc, n, { dead, short, pin, brace: true|false, window: 0.6, flip })
//         n: 0 UP, 1 DOWN, 2 OUT, 3 SKYLINE (sword), 4 THROWN, 5 SUPLEX (bare hands). pin (4 and 5 only): it ends at his
//         feet and the count follows. out = { braced: true|false|null (no hold-on asked), kicked: true|false|null (no pin),
//         skipped: bool, sec }
//   yield* R.HuntShow.fall(sc, m)   his finishing blow on you, m 'S'|'G'|'F'
//   R.HuntShow.seen(n)              has this beating been watched for 3 seconds (R.Save.data.seen['hunt.beat' + n])
//   R.HuntShow.demo(n|'fall', opts) for films and tests: plays it now on the fight scene; R.HuntShow.busy, R.HuntShow.last
//
// A tap goes to exactly one of three: the hold-on (while it is ahead), the pin, or the wish to skip (only when neither waits).
(function (R) {
  'use strict';
  var HS = R.HuntShow = { ON: true, busy: false, last: null, state: '', brace: null };      // brace: the hold-on of the beating that plays (brace.open: its window has opened), for films
  var st = null, AR = { y: 0, h: 0 };
  var ACT = { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] } };

  function audio(f) { try { if (R.Audio) f(R.Audio); } catch (e) { /* no sound is not a fault */ } }
  function pummel(on) { audio(function (A) { if (A.pummel) A.pummel(on); }); }

  HS.ready = function () {
    var E = R.Engine;
    return !!(HS.ON && E && E.W === 180 && E.lay && R.Stage && R.Stage.create && R.Beat7 && R.Beat7.create && R.Beat7.more && R.Beat7.more[4] && R.Beat7.more[5] && R.Pin7 && R.HuntEnd7 && R.Hands7 && R.Rig7 && R.Lens7 && R.Art && R.Art.body7);
  };
  HS.seen = function (n) { var s = R.Save && R.Save.data && R.Save.data.seen; return !!(s && s['hunt.beat' + (n | 0)]); };
  function mark(n) { var s = R.Save && R.Save.data && R.Save.data.seen; if (s) s['hunt.beat' + (n | 0)] = true; }

  // The old stage, made once. It gets the whole screen, as in the first game while a beating plays (_altar.js, "wide").
  function stage() {
    var E = R.Engine;
    if (!st) st = R.Stage.create({
      sfx: function (n, q) { audio(function (A) { A.sfx(n, q); }); },
      getArena: function () { AR.y = 0; AR.h = E.H; return AR; },
      getFloorY: function () { return Math.max(E.lay.floorY, E.H - 100); }
    });
    return st;
  }

  // Lends the old stage the 2.0 scene for as long as `body` runs, and gives everything back whatever happens.
  // The stage's clock is the scene's own update, with the same dt and in the same order as in the first game
  // (coroutines first, then the scene), so every hit-stop and slow motion of a beating is what it was.
  function* show(sc, o, body) {
    var E = R.Engine, s = stage(), was = { cover: sc.cover, hud: sc.hud, update: sc.update, picking: sc.picking, line: sc.line }, warm = 8, T = { q: false, held: null, pin: false, skip: true, t0: 0 }, out;
    HS.busy = true; HS.state = 'in';
    try {
      s.setAct(8, ACT); s.skip = false;
      if (o.flip) { s.p.x = s.p.px = 130; s.r.x = s.r.px = 50; s.p.flip = true; s.r.flip = false; }
      R.Hands7.bare(s, !!o.bare);
      sc.picking = false; sc.line = null; sc.hud = false; sc.taps = 0;
      sc.cover = function (g) { g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); if (warm > 0) return; s.draw(g); };
      sc.update = function (dt) {
        was.update.call(sc, dt); s.update(dt);
        if (!sc.tapped()) return;
        if (T.pin || T.held && T.held()) T.q = true;                                   // the answer of a played moment
        else if (T.skip && s.long && E.time - T.t0 > 0.5) s.skip = true;               // or the wish to go past it
      };
      while (warm > 0) { yield 0; warm--; }                                            // the place paints itself behind a blink of black
      T.t0 = E.time; HS.state = 'on';
      out = yield* body(s, T);
      return out;
    } finally {
      HS.state = ''; HS.busy = false;
      pummel(false); E.timeScale = 1;
      try { if (s.huntEnd) s.huntEnd.clear(); s.skip = false; s.long = false; } catch (e) { /* the picture is given back all the same */ }
      audio(function (A) { if (A.place) A.place(null); });
      sc.update = was.update; sc.cover = was.cover; sc.hud = was.hud; sc.picking = was.picking; sc.line = was.line; sc.taps = 0;
    }
  }

  HS.beat = function* (sc, n, o) {
    o = o || {}; n = n | 0; if (n < 0 || n > 5) n = 0;
    var E = R.Engine, res = { braced: null, kicked: null, skipped: false, sec: 0 }, pin = !!o.pin && n > 3, ask = !!o.brace && !pin && !o.dead;
    yield* show(sc, { bare: n > 3, flip: o.flip }, function* (s, T) {
      var t0 = E.time, b = null, c = { m: o.m || 'S', dead: !!o.dead, short: !!o.short, pin: pin ? 1 : 0, hit: function () { if (E.buzz) E.buzz([30]); }, say: function () {} };
      if (ask) {
        res.braced = false;
        b = c.brace = { window: o.window || 0.6, asked: function () { var a = T.q; T.q = false; return a; }, done: function (ok) { res.braced = !!ok; } };
        HS.brace = b; T.held = function () { return !b.free; };                                      // until its window is past a tap is kept for it, and skips nothing
      }
      pummel(true);
      try { yield* s.quick(s.beat(n, c)); } finally { pummel(false); T.held = null; HS.brace = null; }
      res.skipped = !!s.skip; res.sec = E.time - t0;
      if (!res.skipped && res.sec >= 3) mark(n);
      if (pin && !o.dead) {                                                            // the ground counts: one press in time (never inside quick)
        var kick = false; T.pin = true; T.q = false; T.skip = false; E.timeScale = 1; pummel(2);
        try { kick = (yield* R.Pin7.create(s).play({ kick: function () { kick = true; return true; }, asked: function () { var a = T.q; T.q = false; return a; }, dead: !!o.pinDead })) === true || kick; } finally { T.pin = false; pummel(false); }
        res.kicked = !!kick;
      }
      yield 0.1;
    });
    return res;
  };

  HS.fall = function* (sc, m) {
    m = m === 'G' || m === 'F' ? m : 'S';
    yield* show(sc, { bare: false }, function* (s) {
      pummel(true);
      try { yield* s.quick(s.huntEnd.fall({ m: m, dead: true, pin: 0, hit: function () {}, say: function () {} })); } finally { pummel(false); }
      yield 0.6;
    });
  };

  // Any other played scene on the old stage: yield* R.HuntShow.scene(sc, function* (st, T) { ... }, { bare, flip })
  HS.scene = function* (sc, body, o) { return yield* show(sc, o || {}, function* (s, T) { return yield* body(s, T); }); };

  // For films and tests: play one now, on the fight scene as it stands. RIVAL.HuntShow.demo(3, { brace: true, window: 0.6 })
  HS.demo = function (n, o) {
    var E = R.Engine, sc = R.Scenes && R.Scenes.fight;
    if (!sc || !sc.F || HS.busy || !HS.ready()) return false;
    HS.last = null; HS.busy = true;
    E.co(function* () { HS.last = n === 'fall' ? (yield* HS.fall(sc, (o || {}).m), { fall: true }) : yield* HS.beat(sc, n, o || {}); });
    return true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
