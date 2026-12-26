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
//   yield* R.HuntShow.fall(sc, m, { bare })   his finishing blow on you, m 'S'|'G'|'F'. bare (a bare-hands stage): no sword
//         is drawn there, so it is the ground's count to THREE with nobody asked. One fall seen in full: a tap skips to the end of any.
//   opts of beat: bare (both hands empty; default n > 3), breath (the pin's window in seconds), flip (default: every second
//         showing of a seen beating is mirrored)
//   R.HuntShow.seen(n)              has this beating been watched for 3 seconds (R.Save.data.seen['hunt.beat' + n])
//   R.HuntShow.demo(n|'fall', opts) for films and tests: plays it now on the fight scene; R.HuntShow.busy, R.HuntShow.last
//
// A tap goes to exactly one of three: the hold-on (while it is ahead), the pin, or the wish to skip (only when neither waits).
(function (R) {
  'use strict';
  var HS = R.HuntShow = { ON: true, busy: false, last: null, state: '', brace: null };      // brace: the hold-on of the beating that plays (brace.open: its window has opened), for films
  var st = null, AR = { y: 0, h: 0 };
  var ACT = { souls: 40, k: 0.55, karma: { heat: 1, time: 1, trust: 0, step: 2, broken: null, found: false, lying: false, sign: null, signs: [] } };

  var SWAP = {}; for (var ak in ACT) SWAP[ak] = ACT[ak]; SWAP.swap = true;      // the two bodies trade places: you give the beating, he takes it (the end of the hunt)
  function audio(f) { try { if (R.Audio) f(R.Audio); } catch (e) { /* no sound is not a fault */ } }
  function pummel(on) { audio(function (A) { if (A.pummel) A.pummel(on); }); }

  HS.ready = function () {
    var E = R.Engine;
    return !!(HS.ON && E && E.W === 180 && E.lay && R.Stage && R.Stage.create && R.Beat7 && R.Beat7.create && R.Beat7.more && R.Beat7.more[4] && R.Beat7.more[5] && R.Pin7 && R.HuntEnd7 && R.Hands7 && R.Rig7 && R.Lens7 && R.Art && R.Art.body7);
  };
  HS.seen = function (n) { var s = R.Save && R.Save.data && R.Save.data.seen; return !!(s && s['hunt.beat' + (n | 0)]); };
  function keep() { try { if (R.Save && R.Save.commit) R.Save.commit(); } catch (e) { /* it stays in memory */ } }
  function mark(n) { var s = R.Save && R.Save.data && R.Save.data.seen; if (s && !s['hunt.beat' + (n | 0)]) { s['hunt.beat' + (n | 0)] = true; keep(); } }
  var shown = {};                                  // how often each beating has played since the page opened: every second showing of one seen before is mirrored

  // The old stage, made once. It gets the whole screen, as in the first game while a beating plays (_altar.js, "wide").
  function stage() {
    var E = R.Engine;
    if (!st) st = R.Stage.create({
      sfx: function (n, q) { audio(function (A) { A.sfx(n, q); }); },
      getArena: function () { AR.y = 0; AR.h = E.H; return AR; },
      getFloorY: function () { return HS.floor || Math.max(E.lay.floorY, E.H - 100); }
    });
    return st;
  }

  // Lends the old stage the 2.0 scene for as long as `body` runs, and gives everything back whatever happens.
  // The stage's clock is the scene's own update, with the same dt and in the same order as in the first game
  // (coroutines first, then the scene), so every hit-stop and slow motion of a beating is what it was.
  function* show(sc, o, body) {
    var E = R.Engine, s = stage(), was = { cover: sc.cover, hud: sc.hud, update: sc.update, picking: sc.picking, line: sc.line, shake: E.shake }, SH = { mag: 0, t: 0, dur: 1 }, S0 = sc.stage, HM = R.HuntMoves, own = !!(S0 && S0.st && HM && R.HuntPlace && o.own !== false), warm = own ? 0 : 8, T = { q: false, held: null, pin: false, skip: true, t0: 0, jump: false }, out, inked = false;
    HS.busy = true; HS.state = 'in';
    try {
      // The Hunt's own stages (own): the beating begins where the two of them stand, in the stage's own picture, and ends on the same two marks. Nothing black between.
      if (own) {
        HS.floor = sc.floors ? sc.floors[1] : 0; HS.st = s; HS.swap = !!o.swap; s.setAct(8, { souls: 40, k: 0.55, karma: HM.opts.karma, swap: !!o.swap }); [[s.p, o.swap ? S0.V : S0.P], [s.r, o.swap ? S0.P : S0.V]].forEach(function (q) { q[0].x = q[0].px = q[1].x; q[0].y = 0; q[0].flip = q[1].flip; }); s.cam.foc = S0.st.cam.foc; s.cam.hold = null; s.cam.zf = 0;
        s.marks = { p: S0.mid + (o.swap ? 42 : -42), r: S0.mid + (o.swap ? -42 : 42), mid: S0.mid, land: function () { if (o.film !== undefined) R.HuntPlace.scar(o.film); } };
      } else s.setAct(8, o.swap ? SWAP : ACT); s.skip = false;
      if (o.flip && !own) { s.p.x = s.p.px = 130; s.r.x = s.r.px = 50; s.p.flip = true; s.r.flip = false; }
      R.Hands7.bare(s, !!o.bare); if (o.bare && s.p.who === 'k8') { s.p.who = 'k8b'; s.kit.play(s.p, 'idle'); } R.Art.bareYou7 = !!o.bare;                              // bare hands: no sword in his hand (k8b) nor in yours
      sc.picking = false; sc.line = null; sc.hud = false; sc.taps = 0;
      // No black strips when the picture shakes: under it lies the frame before, a little larger. The engine's own shake
      // moves the whole screen and leaves its edges bare, so while a beating plays E.shake is taken here and the picture
      // is moved inside the screen instead, over the same underlay.
      if (o.shed !== undefined) s.opts.shed = o.shed;
      sc.cover = function (g) {
        if (o.shed !== undefined) R.Art.shed8 = o.shed;                                    // how many swords have left his back
        if (own && !inked) { /* the page behind is painted whole at once */ } else if (warm > 0 || !inked) { g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); } else { try { g.drawImage(g.canvas, 0, 0, E.W, E.H, -6, -6, E.W + 12, E.H + 12); } catch (e) { g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); } }
        if (warm > 0) return;
        var k = SH.t > 0 ? Math.max(1, Math.round(SH.mag * SH.t / SH.dur)) : 0, dx = k ? ((Math.random() * (2 * k + 1)) | 0) - k : 0, dy = k ? ((Math.random() * (2 * k + 1)) | 0) - k : 0;
        if (SH.t > 0) SH.t -= 1 / 60;
        g.save(); g.translate(dx, dy); try { s.draw(g); } finally { g.restore(); } inked = true; if (own && !s.wild) R.HuntPlace.front(g, 0, E.H);
        if (o.hint && HS.state === 'on' && (!T.can || T.can())) {      // it stands there for as long as a tap does something
          g.fillStyle = '#000'; g.fillRect(E.W - 66, E.H - 13, 66, 13); R.Font.draw(g, o.hint, E.W - 33, E.H - 10, 10, { align: 'center' }); }
      };
      E.shake = function (px, sec) { SH.mag = Math.min(6, px > 0 ? px : 0); SH.dur = SH.t = sec > 0 ? sec : 0; };
      sc.update = function (dt) {
        was.update.call(sc, dt); s.update(dt);
        if (!sc.tapped()) return;
        if (T.pin || T.held && T.held()) T.q = true;                                   // the answer of a played moment
        else if (T.skip && s.long && E.time - T.t0 > 0.5) T.jump = true;               // or the wish to go past it: drive() decides how far
      };
      while (warm > 0) { yield 0; warm--; }                                            // the place paints itself behind a blink of black
      T.t0 = E.time; HS.state = 'on';
      out = yield* body(s, T);
      return out;
    } finally {
      HS.state = ''; HS.busy = false; R.Art.bareYou7 = false; HS.floor = 0; HS.st = null; HS.swap = false; s.marks = null;
      pummel(false); E.timeScale = 1;
      try { if (s.huntEnd) s.huntEnd.clear(); s.skip = false; s.long = false; } catch (e) { /* the picture is given back all the same */ }
      audio(function (A) { if (A.place) A.place(null); });
      E.shake = was.shake; sc.update = was.update; sc.cover = was.cover; sc.hud = was.hud; sc.picking = was.picking; sc.line = was.line; sc.taps = 0;
    }
  }

  // Plays a long sequence of the old stage by the engine's clock, as st.quick does, but a wish to go past it (ctl.jump()
  // -> a function stop(t) or null) runs it unheard and unseen only until stop(t) is true: the wind-up of the TAP NOW, or
  // the last seconds of his finishing blow. ctl.t is the time played, ctl.jumped: something was passed over.
  function* drive(s, gen, ctl) {
    var E = R.Engine, r, w = 0, t0, t = 0, n, stop = null;
    s.long = true;
    try {
      for (;;) {
        r = gen.next(); if (r.done) break;
        w += +r.value > 0 ? +r.value : 0.001;
        while (w > 0 && !stop) { t0 = E.time; yield 0; w -= E.time - t0; t += E.time - t0; ctl.t = t; if (ctl.until && t >= ctl.until) return; stop = ctl.jump ? ctl.jump(t) : null; }
        if (!stop) continue;
        if (s.fast) s.fast(true); E.timeScale = 1; n = 0; ctl.jumped = true;
        while (n++ < 4000 && !stop(t)) {
          while (w > 0) { t0 = Math.min(w, 1 / 30); s.update(t0); w -= t0; t += t0; }
          if (stop(t)) break;
          r = gen.next(); if (r.done) break; w += +r.value > 0 ? +r.value : 1 / 30;
        }
        if (s.fast) s.fast(false); stop = null; ctl.t = t; E.timeScale = 1;
        if (r.done) break;
        while (w > 0) { t0 = E.time; yield 0; w -= E.time - t0; t += E.time - t0; }
      }
    } finally { try { gen.return(); } catch (e) { /* it is over all the same */ } if (s.fast) s.fast(false); E.timeScale = 1; s.long = false; s.skip = false; }
  }
  function never() { return false; }
  function E0() { return R.Engine; }
  var FALL = { S: 25.3, G: 24, F: 25.6 };              // about how long each of his finishing blows is, in seconds, until its own length has been kept

  HS.beat = function* (sc, n, o) {
    o = o || {}; n = n | 0; if (n < 0 || n > 5) n = 0;
    var times = o.swap ? 1 : (shown[n] = (shown[n] || 0) + 1), flip = o.flip === undefined ? !!(o.short && times % 2 === 0) : !!o.flip;
    var E = R.Engine, res = { braced: null, kicked: null, skipped: false, sec: 0 }, b, pin = !!o.pin && n > 3, ask = !!o.brace && !pin && !o.dead;
    yield* show(sc, { bare: o.bare === undefined ? n > 3 : !!o.bare, flip: flip, swap: !!o.swap, shed: o.shed, film: n }, function* (s, T) {
      var t0 = E.time, b = null, was = HS.seen(n), ctl = { t: 0, jumped: false, until: o.until || 0 }, c = { m: o.m || 'S', dead: !!o.dead, short: !!o.short, pin: pin ? 1 : 0, hit: function () { if (E.buzz) E.buzz([30]); }, say: function () {} };
      if (ask) {
        res.braced = false;
        b = c.brace = { window: o.window || 0.6, wind: o.wind === undefined ? 0.8 : o.wind, asked: function () { var a = T.q; T.q = false; return a; }, done: function (ok) { res.braced = !!ok; } };
        HS.brace = b; T.held = function () { return !!(b.winding || (b.open && !b.past)); };       // a tap is the answer while the ring closes and while the window stands; before that it is the wish to go on to it
      }
      pummel(true);
      // A beating seen before: a tap before the TAP NOW goes to the wind-up of it, never past it; a tap after it (or in a
      // beating that asks nothing) goes to its end. A beating not seen before is played in full.
      ctl.jump = function () {
        if (!T.jump) return null; T.jump = false;
        if (o.swap) return ctl.t > 2 ? never : null;                                        // your own beating of him: past it whenever you like
        if (!was) return null;
        if (b && !b.past) return function () { return !!(b.winding || b.open || b.past); };
        return never;
      };
      try { if (o.swap && s.marks && R.HuntChase && R.HuntChase.mine) yield* R.HuntChase.mine(s, n); yield* drive(s, s.beat(n, c), ctl); if (o.swap && s.marks && R.HuntChase && R.HuntChase.last7) yield* R.HuntChase.last7(s, n); } catch (e) { if (typeof console !== 'undefined') console.error('the hunt, beating ' + n + ': ' + (e && e.stack || e)); } finally { pummel(false); T.held = null; HS.brace = null; }
      res.skipped = !!ctl.jumped; res.sec = E.time - t0;
      if (!res.skipped && res.sec >= 3 && !o.swap) mark(n);
      if (pin && !o.dead) {                                                            // the ground counts: one press in time (never inside quick)
        var kick = false; T.pin = true; T.q = false; T.skip = false; E.timeScale = 1; pummel(2);
        try { kick = (yield* R.Pin7.create(s).play({ kick: function () { kick = true; return true; }, asked: function () { var a = T.q; T.q = false; return a; }, dead: !!o.pinDead, fair: true, breath: o.breath > 0 ? o.breath : undefined, stand: function () { HS.pinAt = E.time; } })) === true || kick; } finally { T.pin = false; pummel(false); }
        res.kicked = !!kick;
      }
      yield 0.1;
    });
    if (o.swap && sc.stage && R.HuntMoves && R.HuntPlace) { b = sc.stage; R.HuntMoves.place(b); b.busy = true; b.V.down = true; b.kit.pose(b.V, 'slam', 4); b.kit.play(b.P, 'stand'); }      // he stays where you have put him until the next picture comes
    return res;
  };

  HS.fell = function () { var s = R.Save && R.Save.data && R.Save.data.seen; return !!(s && (s['hunt.fallS'] || s['hunt.fallG'] || s['hunt.fallF'])); };
  // What of each is played, in seconds: the first time all but the stretches where the picture stands empty; once one of the three has been seen, about 5 seconds
  var PLAY = { S: [[[0, 20.4], [22, 99]], [[15.9, 18.4], [23.9, 99]]], G: [[[0, 99]], [[20.6, 22.6], [24.3, 99]]], F: [[[0, 23.3], [24.2, 99]], [[21.6, 23.1], [24.2, 99]]] };
  HS.fall = function* (sc, m, o) {
    m = m === 'G' || m === 'F' ? m : 'S'; o = o || {};
    // Bare hands: no sword is drawn in this stage, so his last blow is the count itself. Nobody is asked: ONE, TWO, THREE.
    if (o.bare && R.Pin7) {
      yield* show(sc, { bare: true }, function* (s, T) {
        T.skip = false; pummel(2);
        try { yield* R.Pin7.create(s).play({ asked: never, dead: true, over: true, line: false, fair: true }); } finally { pummel(false); }
        HS.fallSec = E0().time - T.t0; HS.fallJumped = false; HS.fallBare = true;
        yield 0.8;
      });
      return;
    }
    HS.fallBare = false;
    // The first time: after 6 seconds a tap goes to its last picture. Later: a tap ends it.
    var seen = R.Save && R.Save.data && R.Save.data.seen, again = HS.fell(), way = PLAY[m][again ? 1 : 0], last = PLAY[m][1][1][0], cutOff = false, ctl = { t: 0, jumped: false };
    HS.fallLen = again ? 5 : FALL[m];
    yield* show(sc, { bare: false, hint: 'TAP: SKIP' }, function* (s, T) {
      T.can = function () { return again ? true : ctl.t > 6 && ctl.t < last - 0.5; };
      ctl.jump = function (t) {
        var i, tap = T.jump; T.jump = false; if (tap && T.can()) { cutOff = true; return again ? never : function (u) { return u >= last; }; }
        for (i = 0; i < way.length; i++) { if (t < way[i][0]) { tap = way[i][0]; return function (u) { return u >= tap; }; } if (t < way[i][1]) return null; } return null;
      };
      pummel(true);
      try { yield* drive(s, s.huntEnd.fall({ m: m, dead: true, pin: 0, hit: function () {}, say: function () {} }), ctl); } finally { pummel(false); }
      if (seen && !again && ctl.t > 5) { seen['hunt.fall' + m] = Math.round(ctl.t * 10) / 10; keep(); }
      HS.fallSec = ctl.t; HS.fallJumped = cutOff;
      if (!cutOff || !again) yield 0.4;
    });
  };

  // Any other played scene on the old stage: yield* R.HuntShow.scene(sc, function* (st, T) { ... }, { bare, flip })
  HS.scene = function* (sc, body, o) { return yield* show(sc, o || {}, function* (s, T) { return yield* body(s, T); }); };

  // For films and tests: play one now, on the fight scene as it stands. RIVAL.HuntShow.demo(3, { brace: true, window: 0.6 })
  HS.demo = function (n, o) {
    var E = R.Engine, sc = R.Scenes && R.Scenes.fight;
    if (!sc || !sc.F || HS.busy || !HS.ready()) return false;
    HS.last = null; HS.busy = true;
    E.co(function* () { HS.last = n === 'fall' ? (yield* HS.fall(sc, (o || {}).m, o), { fall: true }) : yield* HS.beat(sc, n, o || {}); });
    return true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
