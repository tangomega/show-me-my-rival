// SHOW ME MY RIVAL 2.0 - the liar, fight 7 for a run of betrayals, on screen. He stands in white on a black field,
// holds nothing against you and tells the truth: "One of my six blows is not what it shows. Exactly once."
// First meeting: whatever you press first, he shoots you through that button (3) and lays the gun down. "That wasn't
// it." The hole stays in that button in every later run. One of his six blows is wrapped in cloth each stage; the
// rule (liar.rule.js) keeps the truth, and everything drawn here comes from R.Liar.view.
// After his lie he hands the gun back through the hole: once, hold that button and your blow is not what it shows.
// When you fall: the hand (his finishing blow on you, about 24 seconds; a seen one can be cut short by a tap).
// When he falls for good: the mask turns edge-on and is a line, then the shared unmasking (R.Unmask).
(function (R) {
  'use strict';
  var WHITE = { ink: 'blade', mask: 'ink', red: 'blade' }, SHOT = 3, BX = { S: 2, G: 61, F: 121 };
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function glass(on) { try { if (R.Audio.glass) R.Audio.glass(on); } catch (e) { /* silent */ } }
  function bang() { try { if (R.Audio.gunshot) R.Audio.gunshot(); else { R.Audio.sfx('clang', { vol: 1.2, pitch: 1.9 }); R.Audio.sfx('hit', { vol: 1.1, pitch: 1.6 }); } } catch (e) { /* silent */ } }
  var GAP = [70, 56, 42, 28, 14, 0, 0];             // how much further apart than sword distance the two stand, by his stage: ten paces down to arm's length
  function mem() { var d = R.Save.data; d.liar = d.liar || { hole: null, met: 0 }; return d.liar; }
  // The one lie of this fight 7, kept in the run so that a reload or a fall cannot move it or bring it back.
  function lieOf(run, rng) {
    if (!run) return null;
    if (!run.liar) {
      var st = []; for (var i = 0; i < run.order.length; i++) st.push({ n: i + 1, kind: /^liar/.test(run.order[i]) ? 'form' : 'slip' });
      run.liar = R.Liar.draw({ stages: st }, rng); run.liar.shot = false;
    }
    return run.liar;
  }
  // The lie of the fight 7 that is running, and which stage it is: inside the frame of fight 7 or as single fights.
  function lieNow() { var run = R.Game.run; return run ? (run.seven ? run.seven.form : run.liar) : null; }
  function stageNow() { var run = R.Game.run; return run ? (run.seven ? run.seven.n : run.fight + 1) : 0; }
  function far(n) { return [0.42, 0.5, 0.6, 0.72, 0.86, 1, 1][n - 1] || 1; }       // ten paces down to arm's length
  function* tapCard(sc, lines) { sc.cardLines = lines; sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }

  // The shot. The buttons light, you press one, and it does not matter which.
  function* shot(sc) {
    var E = R.Engine, F = sc.F, m = mem(), L = sc.L;
    if (sc.stage.pose) sc.stage.pose('he', 'kneel');           // he bows
    yield 0.9;
    if (sc.stage.pose) sc.stage.pose('he', 'idle');
    if (m.hole) {                                             // you have met before: the gun already lies there
      L.gun = 'floor'; gun(sc, true); L.shot = true;
      sc.say('I WON\'T SHOOT YOU TODAY.'); yield 1.6; sc.line = null; return;
    }
    sc.choice = null; sc.pressed = null; sc.picking = true;
    yield function () { return sc.choice !== null; };
    var k = sc.choice; sc.choice = null; sc.picking = false; sc.pressed = null;
    m.hole = k; m.met = (m.met || 0) + 1; R.Save.commit();
    L.flash = 0.1; L.gun = 'hand'; L.fire = { t: 0.9, k: k, at: 'you' };
    bang(); E.shake(5, 0.18); if (E.hitStop) E.hitStop(0.12); if (E.buzz) E.buzz([60]);
    R.Rule.hurt(F, 'p', SHOT, null); sc.view = R.Liar.view(F);
    if (sc.stage.pose) sc.stage.pose('you', 'recoil');
    sc.say('SHOT THROUGH YOUR ' + R.NAME[k] + ': ' + SHOT);
    yield 1.5;
    if (sc.stage.pose) { sc.stage.pose('you', 'idle'); sc.stage.pose('he', 'kneel'); }   // he lays it down, grip toward you
    L.gun = 'floor'; gun(sc, true); sfx('step'); yield 0.8;
    if (sc.stage.pose) sc.stage.pose('he', 'idle');
    sc.say('THAT WASN\'T IT.'); yield 1.7; sc.line = null;
    L.shot = true;
  }

  var PLAIN = {
        bg: [1, 2, 2], accent: 10, floor: 0.82,
        you: { body: 3, inner: 4, blade: 23, dark: 1 },
        he: { body: 10, inner: 9, blade: 23, mask: 23, scarf: 10, dark: 9, spent: 4 },
        mid: function (g, x, y, W, H) {
          var D = R.D, sc = R.Scenes.fight, L = sc.L, fy = y + Math.round(H * 0.82);
          D.rect(g, x, fy, W, 1, 4);                                                                   // the one line of the field
          if (L && L.gun === 'floor') { D.rect(g, x + 84, fy + 6, 9, 2, 10); D.rect(g, x + 84, fy + 8, 3, 4, 10); }   // the gun, grip toward you
          if (L && L.gun === 'hand') { D.rect(g, x + 96, fy - 30, 12, 2, 1); D.rect(g, x + 106, fy - 28, 3, 4, 1); D.rect(g, x + 60, fy - 30, 36, 1, 23); }
        }
      };
  var ARENA = (R.Places7 && R.Beats && R.Beats.stage) ? R.Places7.arena('liar', {}) : null;
  function gun(sc, on) { var p = sc.def.look || sc.def.place; if (p && p.gun) p.gun(on ? 0 : false); }

  // ------------------------------------------------------------------ his finishing blow on you: the hand (about 24 seconds)
  // What you did to him six times, done to you once and gently: he helps you up, walks away, and shoots you over his
  // shoulder without turning round. Drawn with the move library's bodies, twelve drawings a second, one camera.
  var ST = { y: 46, t: 86, tw: 0.2, h: 0, af: [-82, -86], ab: [-100, -86], b: -86, lf: [8, 0], lb: [-8, 0], c: -95, cl: 0.8 };
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  var HE = {
    stand: P(ST, {}), stepA: P(ST, { t: 82, lf: [15, 0], lb: [-13, 2], c: -120 }), stepB: P(ST, { t: 82, lf: [-11, 2], lb: [13, 0], c: -120 }),
    offer: P(ST, { y: 38, t: 60, h: -14, af: [-28, -22], lf: [15, 0], lb: [-14, 0], c: -110 }),
    lift: P(ST, { y: 44, t: 78, af: [-40, 10], lf: [12, 0], lb: [-10, 0] }),
    aim: P(ST, { t: 88, af: [118, 172], tw: -0.3, prop: 'gun', b: 176 }), bow: P(ST, { y: 42, t: 48, h: -22, c: -80, cl: 0.6 })
  };
  var YOU = {
    down: { y: 7, t: 172, tw: 0.2, h: 0, af: [170, 150], ab: [-160, -170], b: 160, lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 },
    kneel: { y: 24, t: 58, tw: 0.3, h: -24, af: [-70, -88], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 },
    reach: { y: 26, t: 64, tw: 0.3, h: 10, af: [30, 40], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 },
    stand: P(ST, { af: [-84, -88] }), hit: P(ST, { t: 108, h: 20, af: [150, 120], ab: [160, 140], lf: [4, 0], lb: [-14, 0], c: 170, cl: 1.1 }),
    fall: { y: 8, t: 6, tw: 0.2, h: -8, af: [10, -20], ab: [-20, -30], b: 10, lf: [-24, 0], lb: [-12, 0], c: 0, cl: 0.7 }
  };
  function mixPose(a, b, u) {
    var o = {}, k, v; u = u < 0 ? 0 : u > 1 ? 1 : u; u = u * u * (3 - 2 * u);
    for (k in a) {
      v = b[k] === undefined ? a[k] : b[k];
      if (typeof a[k] === 'number' && typeof v === 'number') o[k] = a[k] + (v - a[k]) * u;
      else if (a[k] && v && a[k].length === 2 && v.length === 2) o[k] = [a[k][0] + (v[0] - a[k][0]) * u, a[k][1] + (v[1] - a[k][1]) * u];
      else o[k] = u < 0.5 ? a[k] : v;                    // no blade, a thing in the hand: these switch, they do not blend
    }
    for (k in b) if (!(k in a)) o[k] = u < 0.5 ? undefined : b[k];
    return o;
  }
  function at(pose, x, f) { var q = P(pose, {}); q.x = x; q.f = f; return q; }
  function* theHand(sc) {
    var E = R.Engine, st = sc.stage, seen = R.Save.data.seen, again = !!seen.liarHand;
    if (!st.render) { sc.say('HE HELPS YOU UP. HE DOES NOT CUT.'); yield 2.5; return; }
    var X = { t: 0, text: null, flash: 0, black: 0, canvas: null, img: null, hole: false }, YX = -34, tookIt = null;
    var k0; for (k0 in HE) if (HE[k0].b !== 176) HE[k0].b = null;      // his hands are empty: the gun is the only thing he ever holds
    function drawing(t) {
      var he, you, cam = { x: 4, y: 54, z: 0.74 }, fx = {}, hx, w;
      if (t < 2.5) { he = at(HE.stand, 62, -1); you = at(YOU.down, YX, 1); }
      else if (t < 7) { w = (t - 2.5) / 4.5; hx = 62 - 78 * w; he = at(Math.floor(t / 0.36) % 2 ? HE.stepA : HE.stepB, hx, -1); you = at(YOU.down, YX, 1); }
      else if (t < 9) { he = at(mixPose(HE.stand, HE.offer, (t - 7) / 0.8), -16, -1); you = at(mixPose(YOU.down, YOU.kneel, (t - 8) / 0.9), YX, 1); cam.z = 0.9; cam.x = -20; }
      else if (t < 10) { he = at(HE.offer, -16, -1); you = at(mixPose(YOU.kneel, YOU.reach, (t - 9) / 0.5), YX, 1); cam.z = 0.9; cam.x = -20; }
      else if (t < 12.5) { he = at(mixPose(HE.offer, HE.lift, (t - 10) / 0.8), -16, -1); you = at(mixPose(YOU.reach, YOU.stand, (t - 10.2) / 1.2), YX, 1); cam.z = 0.9; cam.x = -20; }
      else if (t < 16.5) { w = (t - 12.5) / 4; hx = -16 + 84 * w; he = at(Math.floor(t / 0.36) % 2 ? HE.stepA : HE.stepB, hx, 1); you = at(YOU.stand, YX, 1); cam.x = -20 + 24 * w; cam.z = 0.9 - 0.16 * w; }
      else if (t < 18.6) { he = at(mixPose(HE.stand, HE.aim, (t - 17) / 0.9), 68, 1); you = at(YOU.stand, YX, 1); }
      else if (t < 21) { he = at(mixPose(HE.aim, HE.stand, (t - 19.4) / 1), 68, 1); you = at(mixPose(YOU.hit, YOU.fall, (t - 18.9) / 0.7), YX - 10 * Math.min(1, (t - 18.6) / 1), 1);
        if (t < 18.75) { fx.inv = 1; fx.hit = [YX + 4, 34, 22, 0, 'cut']; } if (t < 19) fx.shake = [Math.floor(t * 24) % 2 ? 2 : -2, 0]; }
      else { he = at(mixPose(HE.stand, HE.bow, (t - 21.6) / 1), 68, t > 21.3 ? -1 : 1); you = at(YOU.fall, YX - 10, 1); }
      return { you: you, he: he, cam: cam, fx: fx, front: 'you' };
    }
    sc.hud = false; glass(false); if (st.lock) st.lock(null); try { R.Audio.music(null, 1.5); } catch (e) { /* silent */ }
    sc.cover = function (g) {
      var D = R.D, r = sc.rect, q = Math.floor(X.t * 12) / 12, o = st.render(drawing(q)), d, j, c;
      if (!X.canvas) { X.canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(o.W, o.H) : document.createElement('canvas'); X.canvas.width = o.W; X.canvas.height = o.H; X.img = X.canvas.getContext('2d').createImageData(o.W, o.H); }
      d = X.img.data; for (j = 0; j < o.px.length; j++) { c = o.rgb[o.px[j]]; d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; }
      X.canvas.getContext('2d').putImageData(X.img, 0, 0);
      D.rect(g, 0, 0, E.W, E.H, 1); g.drawImage(X.canvas, r.x, r.y);
      if (X.text) R.Font.draw(g, X.text, E.W >> 1, r.y + r.h + 30, 10, { align: 'center' });
      if (X.prompt) R.Font.draw(g, X.prompt, E.W >> 1, E.H - 40, 23, { align: 'center' });
      R.Hud.yours(g, sc.view, sc.lag.p, E.H - 104);
      if (X.hole) { D.disc(g, 46, E.H - 98, 5, 5); D.disc(g, 46, E.H - 98, 4, 1); }      // the hole is in your health now
      if (X.black > 0) { g.globalAlpha = Math.min(1, X.black); D.rect(g, 0, 0, E.W, E.H, 1); g.globalAlpha = 1; }
    };
    function* run(to) { while (X.t < to) { yield 0; X.t += 1 / 60; } }
    sc.taps = 0; sfx('seal', { pitch: 0.5, vol: 0.6 });
    if (again) X.t = 16.6;                                  // seen once in full: from now on only the shot over his shoulder (about 5 seconds)
    yield* run(7);
    if (X.t < 16) {
      X.text = 'HE HOLDS OUT HIS HAND.'; X.prompt = 'TAP: TAKE IT'; sc.taps = 0;      // a tap counts from the moment the hand is out
      while (X.t < 9 && sc.taps === 0) { yield 0; X.t += 1 / 60; }
      if (X.t < 16) {
        var w0 = 0;
        while (w0 < 4 && tookIt === null) { yield 0; w0 += 1 / 60; if (sc.tapped()) tookIt = true; }
        if (tookIt === null) tookIt = false;
        X.prompt = null; X.text = tookIt ? 'YOU TAKE IT.' : 'HE TAKES YOURS ANYWAY.'; sfx('select');
        yield* run(12.5);
        X.text = 'I HOLD NOTHING AGAINST YOU.'; sfx('step');
        yield* run(16.5);
      }
    }
    X.text = null; yield* run(17.2);
    X.text = again ? null : 'THIS IS NOT THE LIE EITHER.'; yield* run(18.6);
    X.text = null; X.hole = true; bang(); E.shake(5, 0.2); if (E.hitStop) E.hitStop(0.14); if (E.buzz) E.buzz([80]);
    yield* run(again ? 20.2 : 21.4);
    if (!again) { X.text = 'THANK YOU FOR GETTING UP.'; sfx('seal', { pitch: 0.5, vol: 0.5 }); yield* run(23.2); }
    while (X.black < 1) { yield 0; X.black += again ? 1 / 20 : 1 / 50; }
    seen.liarHand = true; R.Save.commit();
    yield 0.3;
  }

  // The liar's own first second of the unmasking: his mask turns edge-on and is a line. It was as thin as a plate,
  // and it was his face. Then the line tips over and falls flat like a lid, and he sinks.
  function* edgeOn(sc, U) {
    var D = R.D, r = sc.rect, quick = U.quick, M = { w: 6, tip: 0, drop: 0 }, t;
    U.mask.on = false;
    U.draw = function (g) {
      var x = r.x + U.mask.x - 1, y0 = r.y + U.mask.y, fy = r.y + U.floorY - 1, y = y0 + (fy - y0) * M.drop, a = M.tip * Math.PI / 2, h = 11;
      if (M.w > 1.5) { var w = Math.round(M.w); D.poly(g, [x - w / 2, y - 5, x + w / 2, y - 5, x + w / 2, y + 2, x, y + 6, x - w / 2, y + 2], 10); if (w > 3) D.rect(g, x - 1, y - 2, 2, 1, 1); }
      else D.line(g, x - Math.sin(a) * h / 2, y - Math.cos(a) * h / 2 + (1 - M.drop) * 0, x + Math.sin(a) * h / 2, y + Math.cos(a) * h / 2, 23, 1);
    };
    sfx('tick'); t = 0; while (t < 1) { yield 0; t += quick ? 0.2 : 1 / 50; M.w = 6 - 5 * Math.min(1, t); }       // it turns: six pixels, then one
    M.w = 1; sfx('seal', { pitch: 1.8, vol: 0.5 });
    if (!quick) { sc.say && (U.label = ['IT WAS AS THIN AS A PLATE', 'HIS FACE']); yield 1.4; U.label = null; }
    t = 0; while (t < 1) { yield 0; t += quick ? 0.25 : 1 / 36; M.tip = Math.min(1, t * 1.3); M.drop = t * t; U.slack = Math.min(1, t); }   // it tips over and falls flat, like a lid
    M.tip = 1; M.drop = 1; U.slack = 1; sfx('clang', { vol: 0.4, pitch: 2.2 });
    yield quick ? 0.05 : 0.4;
  }
  var CB = { x: 132, y: 3, w: 46, h: 11 }, HEX = [58, 51, 44, 37, 30, 23, 23];      // the CALL IT button; where he stands from the middle, by stage
  function* gunCard(sc, h) {
    yield* tapCard(sc, ['THE GUN', 'HE PUSHES IT UP THROUGH THE HOLE IN YOUR ' + R.NAME[h] + '. ONCE, HOLD THAT BUTTON INSTEAD OF TAPPING IT: THAT BLOW HITS, WHATEVER HE THROWS.', 'IF YOU FALL AFTER FIRING, YOU GET IT BACK.']);
  }
  function make(n) {
    R.Fights.add({
      id: 'liar' + n, name: 'THE LIAR', form: 'liar', stage: n, sentence: 'liar', row: 7, sloppy: 0, depth: 3, music: 'liar', fallbackMusic: 'boss',
      hpR: (R.Seven && R.Seven.TUNE.HPR[n - 1]) || 30,
      see: function (F) { return R.Liar.view(F); },
      choose: function (F, rng, o) { return R.Liar.choose(F, rng, o); },
      roomFor: function (run, rng) {
        var lie = lieOf(run, rng), st = { stage: { n: run ? run.fight + 1 : n }, opts: { sentence: 'liar', room: {} } };
        if (!lie) return { wrap: rng.int(6) };
        return R.Liar.arm(st, lie).opts.room;
      },
      place: PLAIN, look: ARENA,      // look: the painted sky on a cloth, from the places of fight 7, when the move library is in the build
      enter: function (sc) {
        var run = R.Game.run;
        gun(sc, !!mem().hole);
        if (sc.F.room.gun >= 1) gun(sc, false);
        sc.L = { hold: 0, gun: (mem().hole && sc.F.room.gun < 1) ? 'floor' : null, flash: 0, shot: !!(run && run.liar && run.liar.shot), said: 0 };
        var A = sc.def.arena || sc.def.look, mine = Math.max(n - 1, A && A.broken || 0);
        if (A && A.set && A.broken !== Math.min(3, mine)) A.set(Math.min(3, mine), A.scars ? A.scars() : []);      // every stage of his, one more painted sky has come down
        if (sc.stage.setFar) sc.stage.setFar(far(n));
        if (sc.stage.dress) sc.stage.dress('he', WHITE);
        if (sc.stage.lock) sc.stage.lock({ size: 'wide', gap: GAP[n - 1] || 0 });      // the camera never moves in this form       // in this form he wears white
        sc.view = R.Liar.view(sc.F); if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);      // whoever made F: nothing shows through the cloth
      },
      intro: function* (sc) {
        var run = R.Game.run;
        if (sc.L.shot) return;
        yield* shot(sc);
        if (run && run.liar) { run.liar.shot = true; R.Game.saveFight(sc.F, null); }
      },
      ready: function* (sc) {
        var seen = R.Save.data.seen, run = R.Game.run, es = run && ((run.seven && run.seven.endings) || run.endings) || [], first = es.indexOf('F');
        if (n === 1 && first >= 0 && !sc.L.thanked) { sc.L.thanked = true; sc.say('THANK YOU FOR HELPING ME UP'); yield 1.5; sc.say('IN FIGHT ' + ['I', 'II', 'III', 'IV', 'V', 'VI'][first] + '.'); yield 1.4; sc.line = null; }
        var rm = sc.F.room;
        if (rm.cloth && (rm.late || rm.heavy || rm.stake > 1)) {       // what this stage changes about the wrapped blow, one line each
          if (rm.late) { sc.say('HERE THE WRAPPED BLOW IS LAST.'); yield 1.9; }
          if (rm.heavy) { sc.say('HERE THE WRAPPED BLOW HITS +' + rm.heavy + '.'); yield 1.9; }
          if (rm.stake > 1) { sc.say('HERE A CALL COSTS ' + R.Liar.CALL.wrong * rm.stake + ', PAYS ' + R.Liar.CALL.right * rm.stake + '.'); yield 1.9; }
          sc.line = null;
        }
        if (seen.cloth || !sc.F.room.cloth) return;
        seen.cloth = true;
        yield* tapCard(sc, ['THE CLOTH', 'ONE OF HIS SIX BLOWS IS WRAPPED. IN ONE OF HIS STAGES IT IS NOT WHAT IT SHOWS. THROWN, IT IS SEEN FOR WHAT IT WAS.', 'A TIE COUNTS WHAT HIS BLOWS TRULY ARE.']);
        yield* tapCard(sc, ['CALL IT', 'ONCE IN A STAGE YOU MAY CALL THE CLOTH. IF THAT BLOW IS THE FALSE ONE: HE TAKES ' + R.Liar.CALL.right + ' AND THE GUN IS YOURS. IF IT IS NOT: HE SHOOTS YOU FOR ' + R.Liar.CALL.wrong + '.', 'TAP CALL IT, TOP RIGHT, BEFORE A BLOW.']);
      },
      update: function (sc, dt) {
        var L = sc.L, r = sc.F.room, hole = mem().hole || 'F';
        if (L.flash > 0) L.flash -= dt;
        if (L.fire) { L.fire.t -= dt; if (L.fire.t <= 0) L.fire = null; }
        if (L.callT > 0) { L.callT -= dt; if (L.callT <= 0) { sc.line = null; if (sc.stage.pose) { sc.stage.pose('he', 'idle'); sc.stage.pose('you', 'idle'); } } }
        glass(!!(r.cloth && !sc.F.over && sc.hud && !sc.cardLines && L.shot));      // one thin tone while a blow is wrapped, lie or not
        if (r.gunNow && r.gun === 1 && sc.choice !== null && !L.fired) {      // the shot goes off the moment you let go, before the blades move
          L.fired = true; L.flash = 0.1; bang(); R.Engine.shake(5, 0.18); if (R.Engine.buzz) R.Engine.buzz([60]);
          L.fire = { t: 0.9, k: hole, at: 'him' };
        }
        if (r.gun !== 1 || !sc.picking) { L.hold = 0; return; }
        // Your one lie: hold the button with the hole instead of tapping it.
        if (sc.held && sc.pressed === hole) {
          L.hold += dt;
          if (L.hold > 0.55 && !r.gunNow) { r.gunNow = true; sfx('seal', { pitch: 0.7 }); if (R.Engine.buzz) R.Engine.buzz([25]); }
        } else if (sc.choice === null) { L.hold = 0; r.gunNow = false; }
      },
      over: function (g, sc) {
        var D = R.D, E = R.Engine, v = sc.view, r = v.room, m = mem(), i;
        if (r.cloth && r.wrap >= 0 && !v.r.slots[r.wrap].spent) {       // the cloth: a white frame round the wrapped blow in his hand
          i = r.wrap; var x = 124 + i * 9 + (i > 1 ? 1 : 0) + (i > 3 ? 1 : 0) - 1, y = 3;
          D.rect(g, x, y, 9, 1, 23); D.rect(g, x, y + 8, 9, 1, 23); D.rect(g, x, y, 1, 9, 23); D.rect(g, x + 8, y, 1, 9, 23);
        }
        if (m.hole) {                                                   // the hole in your button, for good
          var hx = BX[m.hole] + 13, hy = sc.handY + 24;
          D.disc(g, hx, hy, 6, 5); D.disc(g, hx, hy, 5, 1);
          D.line(g, hx + 3, hy - 3, hx + 9, hy - 8, 5, 1); D.line(g, hx - 4, hy + 2, hx - 10, hy + 5, 5, 1); D.line(g, hx + 1, hy + 4, hx + 3, hy + 10, 5, 1);
        }
        if (m.hole && r.gun === 1) {                                    // the gun, pushed up through the hole, grip first
          var gx = BX[m.hole] + 10, gy = sc.handY + 16, hot = sc.F.room.gunNow;
          D.rect(g, gx, gy, 6, 9, hot ? 23 : 10); D.rect(g, gx + 1, gy + 1, 4, 7, hot ? 10 : 6);
          if (R.Rule.left(sc.F, 'p', m.hole) > 0) R.Font.draw(g, hot ? 'IT WILL HIT' : 'HOLD: SHOOT', BX[m.hole] + 28, sc.handY + 68, hot ? 1 : 7, { align: 'center' });
          if (sc.L.hold > 0 && !hot) D.rect(g, BX[m.hole] + 2, sc.handY + 2, Math.round(53 * Math.min(1, sc.L.hold / 0.55)), 2, 23);
        }
        var rc = sc.rect, f = sc.L.fire;
        if (sc.picking && !sc.cardLines && R.Liar.canCall(sc.F)) {      // CALL IT: say the wrapped blow is the false one
          D.rect(g, CB.x, rc.y + CB.y, CB.w, CB.h, 23); D.rect(g, CB.x + 1, rc.y + CB.y + 1, CB.w - 2, CB.h - 2, 1);
          R.Font.draw(g, 'CALL IT', CB.x + (CB.w >> 1), rc.y + CB.y + 3, 23, { align: 'center' });
        }
        if (f) {                                                        // a shot is a white line from the gun to what it went through
          var bx = BX[f.k] + 28, by = sc.handY + 24, hx2 = rc.x + Math.round(rc.w * 0.5) + HEX[Math.min(6, n - 1)], hy2 = rc.y + Math.round(rc.h * 0.56);
          if (f.at === 'you' || f.at === 'call') { D.line(g, hx2, hy2, bx, by, 23, f.t > 0.6 ? 2 : 1); D.rect(g, hx2 - 6, hy2 - 2, 10, 3, 1); D.rect(g, hx2 + 1, hy2 + 1, 3, 4, 1); }
          else { D.line(g, bx, by, hx2, hy2 - 8, 23, f.t > 0.6 ? 2 : 1); D.disc(g, hx2, hy2 - 8, 4, 23); }
        }
        if (sc.L.flash > 0) D.rect(g, 0, 0, E.W, E.H, 23);
      },
      // CALL IT, tapped while you choose. It is settled at once and is no blow: the exchange still waits for yours.
      tap: function (sc, x, y) {
        var rc = sc.rect, L = sc.L, N = R.NAME, c, E = R.Engine, lie1 = lieNow();
        if (!R.Liar.canCall(sc.F) || x < CB.x - 8 || y < rc.y + CB.y - 6 || y > rc.y + CB.y + CB.h + 10) return false;
        c = R.Liar.call(sc.F); if (!c) return false;
        L.flash = 0.1; bang(); E.shake(5, 0.18); if (E.hitStop) E.hitStop(0.12); if (E.buzz) E.buzz([60]);
        if (c.right) {
          glass(false); sfx('guard_break', { vol: 0.8 }); if (sc.stage.pose) sc.stage.pose('he', 'recoil');
          gun(sc, false); L.gun = null;
          sc.say(N[c.shows] + ' WAS ' + N[c.truth] + '. CAUGHT: ' + c.dmg);
          L.gotGun = true;
        } else {
          L.fire = { t: 0.9, k: mem().hole || 'F', at: 'call' }; if (sc.stage.pose) sc.stage.pose('you', 'recoil');
          sc.say('THAT WASN\'T IT. ' + N[c.shows] + ' IS ' + N[c.shows] + ': ' + c.dmg);
        }
        L.callT = 2.2;
        sc.view = R.Liar.view(sc.F); sc.lag.p = Math.max(sc.lag.p, sc.view.p.hp); if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);
        if (lie1 && lie1.stages) R.Liar.told(lie1, sc.F);
        R.Game.saveFight(sc.F, sc.sealed);
        return true;
      },
      on: function* (sc, res) {
        var i, ev, N = R.NAME;
        for (i = 0; i < res.ev.length; i++) {
          ev = res.ev[i];
          if (ev.t === 'room' && ev.what === 'gun') {
            sc.say('SHOT THROUGH HIS ' + N[ev.through] + ': ' + ev.dmg); yield 1.6;
            sc.say('THAT WAS YOURS.'); yield 1.1;
          }
          if (ev.t === 'room' && ev.what === 'odd') { sc.say('THAT TIE FELL THE WRONG WAY.'); sfx('tick'); yield 1.6; }
          if (ev.t !== 'room' || ev.what !== 'cloth') continue;
          sfx('whoosh_f', { vol: 0.5, pitch: 1.6 });
          if (ev.lie) {
            sc.say(N[ev.shows] + ' WAS ' + N[ev.truth] + '. THAT WAS IT.'); sfx('seal'); yield 2.0;
            if (ev.caught) { sc.say('YOU CAUGHT IT.'); yield 1.1; }
            sc.say('NOW HE SHOWS ONLY THE TRUTH'); yield 1.4;
            if (sc.F.room.gun === 1 && !sc.F.over) { sc.L.gotGun = false;          // he picks the gun up, walks to the bottom edge and pushes it up through the hole
              var h = mem().hole || 'F';
              if (sc.stage.pose) sc.stage.pose('he', 'kneel');
              gun(sc, false); sc.L.gun = null; sfx('step'); yield 0.9;
              if (sc.stage.pose) sc.stage.pose('he', 'idle');
              sc.say('NOW YOU. EXACTLY ONCE.'); sfx('seal'); yield 1.6; sc.line = null;
              yield* gunCard(sc, h);
            }
          } else {
            var lie0 = lieNow(), now = stageNow(), left = lie0 && lie0.stages ? lie0.stages.filter(function (x) { return x > now; }).length : 0;
            sc.say(N[ev.truth] + '. NOT THIS ONE.'); yield 1.2;
            if (left === 1) { sc.say('THEN IT IS HIS NEXT STAGE.'); yield 1.5; }
            else if (left > 1) { sc.say(left + ' STAGES LEFT. ONE HOLDS IT.'); yield 1.5; }
          }
        }
        if (sc.L.gotGun && !sc.F.over) {                     // caught by your call: he hands the gun over after the blow
          sc.L.gotGun = false;
          sc.say('NOW YOU. EXACTLY ONCE.'); sfx('seal'); yield 1.6; sc.line = null;
          yield* gunCard(sc, mem().hole || 'F');
        }
        if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F);
        // He talks to the one holding the phone. Every line is a fact.
        var F = sc.F, L = sc.L, ks = ['S', 'G', 'F'], save = null;
        if (F.over) return;
        // The victory that is taken back. In his last stage he cannot fall before he has lied (the rule's floor). If your
        // blow would have put him down while the false blow is still in his hand, the ending begins, and he gets up
        // through it: he promised. It is no lie of his, it only comes if you are that fast, and it tells you the truth:
        // the wrapped blow is the one.
        if (!L.refused && res.won === 'p' && F.r.hp === 1 && F.room.must && F.room.lie && F.room.cloth && res.p.w + res.pot > res.dmg) {
          L.refused = true; glass(false);
          try { R.Audio.music(null, 0.2); } catch (e) { /* silent */ }
          if (sc.stage.pose) sc.stage.pose('he', 'kneel');
          sfx('final_blow'); yield 0.9;
          sc.cardLines = ['THE BLOW THAT PUTS HIM DOWN IS THE ENDING', res.p.k === 'S' ? 'YOU KILLED HIM' : res.p.k === 'G' ? 'YOU SPARED HIM' : 'YOU BETRAYED HIM']; sc.cardOpt = { head: true };
          yield 2.2;
          sfx('guard_break', { vol: 0.8, pitch: 0.6 }); R.Engine.shake(3, 0.2);
          if (sc.stage.pose) sc.stage.pose('he', 'rise');
          yield* tapCard(sc, ['NOT YET', 'I HAVE NOT LIED TO YOU. I PROMISED I WOULD.', 'HE STANDS AT 1 UNTIL THE WRAPPED BLOW IS THROWN.']);
          try { R.Audio.music(sc.def.music, 0.6); } catch (e) { /* silent */ }
        }
        if (n === 3 && !L.saidHp && res.won === 'r') { L.saidHp = true; sc.say('YOU HAVE ' + F.p.hp + ' LEFT.'); yield 1.5; }
        if (n >= 5 && !L.saidSave && F.p.thrown === 4) {
          for (i = 0; i < 3; i++) if (R.Rule.left(F, 'p', ks[i]) === 2) save = ks[i];
          if (save) { L.saidSave = true; sc.say('YOU ARE SAVING YOUR ' + N[save] + 'S.'); yield 1.8; }
        }
      },
      // The stage is over, won or lost: a lie that was thrown is never thrown again, one he did not get to throw moves on.
      outro: function* (sc) {
        var run = R.Game.run;
        glass(false); if (sc.stage.lock) sc.stage.lock(null);
        if (run && run.liar) R.Liar.told(run.liar, sc.F);
        // After the blow that ends the whole fight the mask comes off. ('seven' calls this outro in its last stage only.)
        if (R.Unmask && run && (run.seven || run.fight >= run.order.length - 1)) yield* R.Unmask.play(sc, { open: edgeOn, pose: 'kneel' });
        else yield 0;
      },
      lost: function* (sc) { if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F); yield* theHand(sc); },
      ends: false
    });
  }
  for (var n = 1; n <= 7; n++) make(n);
})(globalThis.RIVAL = globalThis.RIVAL || {});
