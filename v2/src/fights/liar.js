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
  // The shot as heard and felt, and its line from the barrel down to the button it went through (at: the muzzle in the picture).
  function crack(sc, k, at) {
    var E = R.Engine;
    sc.L.flash = 0.06; if (at) sc.L.fire = { t: 0.5, k: k, x: sc.rect.x + at[0], y: sc.rect.y + at[1] };
    bang(); E.shake(5, 0.18); if (E.hitStop) E.hitStop(0.12); if (E.buzz) E.buzz([60]);
  }
  function lock(sc) { if (sc.stage.lock) sc.stage.lock({ size: 'wide', gap: GAP[sc.L.n - 1] || 0 }); }      // the camera never moves in this form
  // His great moments: in soot and bone (src/rooms/liar_*.js) on the detailed stage, else in the flat look.
  // The rooms of the first six fights by name, in the order this run took them; null where the run does not say (a stage opened by itself).
  function roomNames(run) { return [0, 1, 2, 3, 4, 5].map(function (i) { var d = run.order && run.order.length > 6 && R.Fights.all[run.order[i]]; return d && !d.seven && d.name || null; }); }
  function has(sc, name) { return !!(sc.stage && sc.stage.classic && R.Liar7 && R.Liar7.acts[name]); }
  function* act(sc, name, o, stay) {
    if (has(sc, name)) { sc.wide = 1; yield* R.Liar7.act(sc.stage, name, o, stay); if (!stay) sc.wide = 0; }
    else if (sc.stage.show) yield* R.LiarStage[name](sc, o); else { yield 0.5; if (o.fire) o.fire(); if (o.tear) o.tear(); yield 0.8; }
  }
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
    if (sc.stage.lock) sc.stage.lock(null);
    yield* act(sc, 'shotAtYou', { fire: function (at) {
      crack(sc, k, at); L.gun = 'hand';
      R.Rule.hurt(F, 'p', SHOT, null); sc.view = R.Liar.view(F);
      sc.say('SHOT THROUGH YOUR ' + R.NAME[k] + ': ' + SHOT);
    } });
    lock(sc);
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
          if (L && L.gun === 'hand') { D.rect(g, x + 96, fy - 30, 12, 2, 1); D.rect(g, x + 106, fy - 28, 3, 4, 1); }
        }
      };
  var ARENA = (R.Places7 && R.Beats && R.Beats.stage) ? R.Places7.arena('liar', {}) : null;
  if (ARENA) { ARENA.over = R.LiarStage.over; ARENA.pose = R.LiarStage.pose; ARENA.update = (function (was) { return function (dt) { var a = R.LiarStage.tick(dt); return was(dt) || a; }; })(ARENA.update); }
  function gun(sc, on) { var p = sc.def.look || sc.def.place; if (p && p.gun) p.gun(on ? 0 : false); }

  // ------------------------------------------------------------------ his finishing blow on you: the hand (about 24 seconds)
  // What you did to him six times, done to you once and gently: he helps you up, walks away, and shoots you over his
  // shoulder without turning round. Drawn with the move library's bodies, twelve drawings a second, one camera.
  function* theHand(sc) {
    var E = R.Engine, st = sc.stage, seen = R.Save.data.seen, again = !!seen.liarHand;
    if (has(sc, 'hand')) { sc.hud = false; glass(false); try { R.Audio.music(null, 1.5); } catch (e) { /* silent */ } yield* act(sc, 'hand', { again: again, bang: bang, taps: function () { return sc.taps; } }, true); seen.liarHand = true; R.Save.commit(); return; }
    if (!st.render) { sc.say('HE HELPS YOU UP. HE DOES NOT CUT.'); yield 2.5; return; }
    var X = { t: 0, text: null, flash: 0, black: 0, canvas: null, img: null, hole: false }, tookIt = null;
    sc.hud = false; glass(false); if (st.lock) st.lock(null); try { R.Audio.music(null, 1.5); } catch (e) { /* silent */ }
    sc.cover = function (g) {
      var D = R.D, r = sc.rect, q = Math.floor(X.t * 12) / 12, o = st.render(R.LiarStage.hand(q)), d, j, c;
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
  var CB = { x: 3, y: 3, w: 58, h: 13 };      // the CALL IT button, under his health
  function* gunCard(sc, h) {
    sc.say('NOW YOU. EXACTLY ONCE.'); sfx('seal'); yield 1.4; sc.line = null;
    yield* tapCard(sc, ['THE GUN IS YOURS', 'HOLD ' + R.NAME[h] + ' INSTEAD OF TAPPING IT, AND THAT BLOW HITS, WHATEVER HE THROWS. ONCE.', 'IT HITS FOR THE NUMBER ON THE BUTTON. KEEP IT FOR A HEAVY ONE.']);
  }
  function soot() { var s = R.Scenes.fight && R.Scenes.fight.stage; return !!(s && s.soot && R.Soot && R.Hud.line); }      // the torn paper bars and cards (cruel_hud.js) are on
  // his six marks are drawn by kind: where the wrapped one stands among them
  function mark(v) {
    var s = v.r.slots, w = v.room.wrap, k = s[w].k, m = 0, i;
    for (i = 0; i < w; i++) if (s[i].k === k) m++;
    if (soot()) { for (i = m = 0; i < w; i++) if (s[i].k === k && !s[i].spent) m++; return { x: 90 + { S: 0, G: 1, F: 2 }[k] * 35 + m * 5, icon: 77 + { S: 0, G: 1, F: 2 }[k] * 35, last: R.Rule.live(v, 'r') === 1 }; }      // where cruel_hud.js cuts them
    return { x: 112 + { S: 0, G: 1, F: 2 }[k] * 26 + m * 5, last: R.Rule.live(v, 'r') === 1 };
  }
  // what a room's own scenes get to work with. hit() lands the blow of res: bars, sound, shake and the line, once.
  function api(sc, res) {
    var a = { did: false, sfx: sfx, pic: R.LiarStage.pic, P: R.LiarStage.P, shake: function (n, s) { R.Engine.shake(n, s); }, stop: function (s) { if (R.Engine.hitStop) R.Engine.hitStop(s); }, say: function (t) { sc.say(t); } };
    a.hit = function () {
      if (a.did || !res) return; a.did = true;
      var v = sc.view, F = sc.F, h = Math.min(1, (res.dmg || 1) / 12), b = R.NAME[res[res.won].k], c = R.NAME[res[res.won === 'p' ? 'r' : 'p'].k], who = res.won === 'p' ? 'HE TAKES ' : 'YOU TAKE ';
      v.r.slots[res.r.slot].spent = true; v.p.hp = F.p.hp; v.r.hp = F.r.hp; v.pot = F.pot;
      sfx('hit', { vol: 0.7 + h * 0.5, pitch: 1.15 - h * 0.5 }); if (res.dmg >= 9) sfx('deathblow', { vol: 0.8 });
      a.stop(0.04 + h * 0.14); a.shake(1 + Math.round(h * 4), 0.12 + h * 0.2); if (R.Engine.buzz) R.Engine.buzz([20 + Math.round(h * 60)]);
      sc.say(res.p.k === res.r.k ? 'BOTH ' + b + ': ' + who + res.dmg : b + ' BEATS ' + c + ': ' + who + res.dmg);
    };
    return a;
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
      place: PLAIN, look: ARENA, classic: 'f_liar',      // look: the painted sky on a cloth, from the places of fight 7, when the move library is in the build
      enter: function (sc) {
        var run = R.Game.run;
        gun(sc, !!mem().hole);
        if (sc.F.room.gun >= 1) gun(sc, false);
        sc.L = { hold: 0, gun: (mem().hole && sc.F.room.gun < 1) ? 'floor' : null, flash: 0, shot: !!(run && run.liar && run.liar.shot), said: 0, n: n, callOn: sc.F.turn > 0 };
        if (sc.F.room.gun === 2 && sc.stage.wound) sc.stage.wound({ at: 'chest', k: 'hole', size: 6, c: 'ink' });      // your shot stays in him
        R.LiarStage.begin(n, n - 1); R.LiarStage.fx(null);                      // every stage of his is another room
        if (sc.stage.classic) { R.Grit.use('liar'); if (R.Grit.stain) R.Grit.stain.set('', 0); R.Fort.make(sc.stage, 'f_liar'); sc.stage.soot = true; if (R.Hud.late) R.Hud.late(); sc.stage.o.S = R.LiarStage.S; R.Liar7.go(sc.stage, n); }
        if (sc.stage.setFar) sc.stage.setFar(far(n));
        if (sc.stage.dress) sc.stage.dress('he', WHITE);
lock(sc);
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
        var rm = sc.F.room, C = R.Liar.CALL;
        sc.L.shot = true;                                     // in fight 7 only his first stage has the shot
        var rd = R.LiarStage.room(n), lie2 = lieNow();
        if (sc.stage.classic) { if (R.Liar7.rooms[n] && R.Liar7.rooms[n].enter && lie2 && !((lie2.entered | 0) >= n)) { lie2.entered = n; sc.wide = 1; if (n > 1) R.Liar7.go(sc.stage, n - 1); yield* R.Liar7.play(sc.stage, R.Liar7.rooms[n].enter); R.Liar7.go(sc.stage, n); sc.wide = 0; } }
        else if (rd && rd.enter && lie2 && sc.stage.show && !((lie2.entered | 0) >= n)) { lie2.entered = n; if (sc.stage.lock) sc.stage.lock(null); yield* rd.enter(sc, R.LiarStage.S, api(sc, null)); R.LiarStage.done(sc); lock(sc); }      // once a fight: not again after a fall
        if (rm.cloth && !seen.cloth) {                        // taught before either can cost anything
          seen.cloth = true;
          yield* tapCard(sc, ['THE CLOTH', 'ONE OF HIS SIX MARKS ABOVE IS WRAPPED IN WHITE. IN ONE OF HIS STAGES THAT BLOW IS NOT WHAT IT SHOWS.', 'THROWN, IT IS SEEN FOR WHAT IT WAS.']);
          sc.L.callOn = true;
          yield* tapCard(sc, ['CALL IT', 'ONCE A STAGE YOU MAY SAY: THAT ONE IS FALSE. RIGHT: HE TAKES ' + C.right + ' AND THE GUN IS YOURS. WRONG: HE SHOOTS YOU FOR ' + C.wrong + '.', 'WATCH HIM FIRST. THE BUTTON WAITS UNDER HIS HEALTH.']);
        }
        if (rm.three) yield* tapCard(sc, ['THREE KINDS', 'HERE THE FIRST TO LAND A STRIKE, A GUARD AND A FEINT WINS AT ONCE.', rm.cloth ? 'THE WRAPPED BLOW COUNTS AS WHAT IT TRULY IS.' : 'A SHOT IS NO KIND.']);
        else if (rm.cloth && (rm.late || rm.heavy || rm.stake > 1)) {
          var li = ['IN THIS STAGE']; if (rm.late) li.push('THE WRAPPED BLOW IS HIS LAST.'); if (rm.heavy) li.push('THE WRAPPED BLOW HITS ' + rm.heavy + ' HARDER.');
          if (rm.stake > 1) li.push('A CALL COSTS ' + C.wrong * rm.stake + ' AND PAYS ' + C.right * rm.stake + '.');
          yield* tapCard(sc, li);
        }
        sc.L.callOn = true;
      },
      update: function (sc, dt) {
        var L = sc.L, r = sc.F.room, hole = mem().hole || 'F', S = R.LiarStage.S, vw = sc.view;
        if (S) {                                              // what a room may react to
          if (S.hpP !== undefined) { if (vw.p.hp < S.hpP) { S.hit = { who: 'p', n: S.hpP - vw.p.hp, t: S.t }; S.hits.p++; } else if (vw.r.hp < S.hpR) { S.hit = { who: 'r', n: S.hpR - vw.r.hp, t: S.t }; S.hits.r++; } }
          S.hpP = vw.p.hp; S.hpR = vw.r.hp; S.hp.p = vw.p.hp / vw.p.max; S.hp.r = vw.r.hp / vw.r.max; S.turn = sc.F.turn; S.thrown = vw.r.thrown; S.got = vw.room.got; S.cloth = vw.room.cloth; S.out = !!vw.room.out;
          var pk = sc.picking ? sc.pressed : null; if (pk && !S.pick) S.pickT = S.t; S.pick = pk || null;
        }
        if (L.flash > 0) L.flash -= dt;
        if (L.fire) { L.fire.t -= dt; if (L.fire.t <= 0) L.fire = null; }
        if (L.big) { L.big.t += dt; if (L.big.t > 2.2) L.big = null; }
        if (L.armed > 0) { L.armed -= dt; if (L.armed <= 0 || !sc.picking) { L.armed = 0; sc.line = null; } }
        glass(!!(r.cloth && !sc.F.over && sc.hud && !sc.cardLines && L.shot));      // one thin tone while a blow is wrapped, lie or not
        if (r.gun !== 1 || !sc.picking) { L.hold = 0; return; }
        // Your one lie: hold the button with the hole instead of tapping it.
        if (sc.held && sc.pressed === hole) {
          L.hold += dt;
          if (L.hold > 0.55 && !r.gunNow) { r.gunNow = true; sfx('seal', { pitch: 0.7 }); if (R.Engine.buzz) R.Engine.buzz([25]); }
        } else if (sc.choice === null) { L.hold = 0; r.gunNow = false; }
      },
      over: function (g, sc) {
        var D = R.D, E = R.Engine, v = sc.view, r = v.room, m = mem(), i, Z = soot() ? R.Soot : null;
        if (r.cloth && r.wrap >= 0 && !v.r.slots[r.wrap].spent) {       // the cloth: the wrapped one of his marks, wound in white
          i = mark(v);
          if (Z) {                                                        // a strip of white round the cut, tied twice, its end hanging; the last one is wound whole
            if (i.last) { D.rect(g, i.icon - 2, 1, 23, 14, 23); D.rect(g, i.icon - 1, 2, 21, 12, 1); Z.sign(g, v.r.slots[r.wrap].k, i.icon, 2, 11, 23); D.line(g, i.icon - 1, 11, i.icon + 19, 4, 23, 2); }
            else { D.rect(g, i.x - 1, 1, 7, 14, 1); D.rect(g, i.x, 2, 5, 11, 23); D.rect(g, i.x, 5, 5, 1, 1); D.rect(g, i.x, 9, 5, 1, 1); D.rect(g, i.x + 3, 13, 2, 3, 23); }
          } else if (i.last) { D.rect(g, i.x - 1, 2, 12, 1, 23); D.rect(g, i.x - 1, 13, 12, 1, 23); D.rect(g, i.x - 1, 2, 1, 12, 23); D.rect(g, i.x + 10, 2, 1, 12, 23); }
          else { D.rect(g, i.x - 1, 2, 5, 11, 23); D.rect(g, i.x - 1, 5, 5, 1, 1); D.rect(g, i.x - 1, 9, 5, 1, 1); D.rect(g, i.x + 2, 13, 2, 2, 23); }
        }
        if (m.hole) {                                                   // the hole in your button, for good
          var slide = sc.stage.classic ? Math.round(sc.wideK * sc.wideK * (3 - 2 * sc.wideK) * 108) : 0, hx = BX[m.hole] + 13, hy = sc.handY + 24 + slide;
          D.disc(g, hx, hy, 6, 5); D.disc(g, hx, hy, 5, 1);
          D.line(g, hx + 3, hy - 3, hx + 9, hy - 8, 5, 1); D.line(g, hx - 4, hy + 2, hx - 10, hy + 5, 5, 1); D.line(g, hx + 1, hy + 4, hx + 3, hy + 10, 5, 1);
        }
        var rc = sc.rect, f = sc.L.fire, L = sc.L, B = L.big, KS = ['S', 'G', 'F'];
        if (m.hole && r.gun === 1 && !(B && B.gun) && !slide) {                    // the gun, pushed up through the hole, grip first
          var gx = BX[m.hole] + 9, gy = sc.handY + 10, hot = sc.F.room.gunNow, can = R.Rule.left(sc.F, 'p', m.hole) > 0, dn = sc.pressed === m.hole;
          D.rect(g, gx - 1, gy - 1, 10, 15, 10); D.rect(g, gx, gy, 8, 13, 1); D.rect(g, gx + 2, gy + 2, 4, 9, 7);      // the grip
          D.rect(g, gx + 7, gy + 9, 8, 6, 10); D.rect(g, gx + 8, gy + 10, 6, 4, 1); D.rect(g, gx + 10, gy + 11, 2, 2, 10);      // the guard
          if (can) R.Font.draw(g, hot ? 'IT HITS' : 'HOLD: GUN', BX[m.hole] + 27, sc.handY + 69, hot || dn ? 10 : 18, { align: 'center' });
          if (L.hold > 0 && !hot) D.rect(g, BX[m.hole] + 3, sc.handY + 79, Math.round(50 * Math.min(1, L.hold / 0.55)), 3, 18);
        }
        if (sc.picking && !sc.cardLines && L.callOn && R.Liar.canCall(sc.F)) {      // CALL IT: say the wrapped blow is the false one
          var on = L.armed > 0, cy = rc.y + CB.y;
          if (Z) Z.paper(g, CB.x - 1, cy - 1, CB.w + 2, CB.h + 2, 51, { kind: on ? 3 : 0, deep: 2 }); else D.rect(g, CB.x, cy, CB.w, CB.h, on ? 18 : 1); if (!Z) D.rect(g, CB.x + 1, cy + 1, CB.w - 2, CB.h - 2, on ? 18 : 10);
          D.rect(g, CB.x + 4, cy + 2, 4, 9, on ? 23 : 1); D.rect(g, CB.x + 5, cy + 3, 2, 7, 23); D.rect(g, CB.x + 4, cy + 5, 4, 1, 1);
          R.Font.draw(g, on ? 'FALSE?' : 'CALL IT', CB.x + 33, cy + 3, on ? 10 : 1, { align: 'center' });
        }
        if (r.three && sc.hud) for (i = 0; i < 2; i++) {                  // three kinds: what each has landed so far
          var got = i ? r.got.p : r.got.r, ty = i ? rc.y + rc.h - 27 : rc.y + CB.y + CB.h + 2, tx = 3, j;      // his under his health and the call, yours above yours
          if (Z) { Z.stroke(g, tx - 4, ty - 1, 66, 15, 0, 0, 52 + i, false, true); for (j = 0; j < 3; j++) Z.sign(g, KS[j], tx + 5 + j * 19, ty + 1, 11, got[KS[j]] ? (i ? 23 : 18) : Z.DEEP); continue; }
          D.rect(g, tx, ty, 58, 13, 1);
          for (j = 0; j < 3; j++) { if (got[KS[j]]) D.rect(g, tx + 1 + j * 19, ty + 1, 18, 11, i ? 10 : 18); D.icon(g, KS[j], tx + 6 + j * 19, ty + 2, got[KS[j]] ? (i ? 1 : 10) : 5); }
        }
        if (B && B.from) {                                               // the caught blow, large: what it showed, crossed out, then what it was
          var bt = B.t < 0.75, bk = bt ? B.from : B.to, by0 = rc.y + 6;
          if (Z) {
            Z.paper(g, 44, by0, 92, 54, 54, { kind: bt ? 0 : 3, deep: 3 }); Z.sign(g, bk, 74, by0 + 6, 32, bt ? 1 : 23); if (bt && B.t > 0.3) Z.stroke(g, 58, by0 + 18, 64, 7, 0, 0, 55, false, true);
            R.Font.draw(g, (bt ? '' : 'IT WAS ') + R.NAME[bk], 90, by0 + 42, bt ? 1 : 23, { align: 'center' });
          } else {
          D.rect(g, 46, by0, 88, 52, 1); D.rect(g, 47, by0 + 1, 86, 50, bt ? 23 : 18);
          D.icon(g, bk, 76, by0 + 5, bt ? 1 : 10, 3);
          if (bt && B.t > 0.3) D.line(g, 66, by0 + 36, 114, by0 + 4, 18, 3);
          R.Font.draw(g, (bt ? '' : 'IT WAS ') + R.NAME[bk], 90, by0 + 41, bt ? 1 : 10, { align: 'center' });
          }
        }
        if (f) D.line(g, f.x, f.y, BX[f.k] + 28, sc.handY + 24, 18, f.t > 0.3 ? 2 : 1);      // a shot is a line between the gun and the button
        if (sc.L.flash > 0) D.rect(g, 0, 0, E.W, E.H, 23);
      },
      // CALL IT: the first tap asks, a second one says it. No blow: his own stays sealed, and yours is still to come.
      tap: function (sc, x, y) {
        var rc = sc.rect, L = sc.L, C = R.Liar.CALL, q = sc.F.room.stake;
        if (!L.callOn || !R.Liar.canCall(sc.F) || sc.choice !== null || x > CB.x + CB.w + 8 || y < rc.y + CB.y - 8 || y > rc.y + CB.y + CB.h + 10) return false;
        if (!(L.armed > 0)) { L.armed = 4; sc.say('RIGHT: HE TAKES ' + C.right * q + '. WRONG: YOU ' + C.wrong * q + '.'); sfx('tick'); return true; }
        L.armed = 0; sc.line = null; sc.choice = 'CALL';
        return true;
      },
      aside: function* (sc) {
        var L = sc.L, N = R.NAME, lie1 = lieNow(), h = mem().hole || 'F', c = R.Liar.call(sc.F), keep = R.Rule.clone(sc.view);
        if (!c) return;
        if (lie1 && lie1.stages) R.Liar.told(lie1, sc.F);
        R.Game.saveFight(sc.F, sc.sealed);
        glass(false); if (sc.stage.lock) sc.stage.lock(null);
        if (c.right) {
          yield* act(sc, 'caught', { tear: function () {
            sfx('guard_break', { vol: 1 }); sfx('whoosh_f', { vol: 0.8, pitch: 1.6 }); R.Engine.shake(4, 0.2); if (R.Engine.hitStop) R.Engine.hitStop(0.16); if (R.Engine.buzz) R.Engine.buzz([40]);
            L.big = { from: c.shows, to: c.truth, t: 0 };
            sc.view = R.Liar.view(sc.F); sc.say('YOU CAUGHT HIS ONE LIE: ' + c.dmg);
          } });
        } else {
          sc.say(N[c.shows] + ' IS ' + N[c.shows] + '.'); gun(sc, false); L.gun = null;
          yield* act(sc, 'shotAtYou', { wait: 0.8, fire: function (at) { crack(sc, h, at); sc.view = R.Liar.view(sc.F); sc.say('THAT WASN\'T IT: ' + c.dmg); } });
        }
        lock(sc); gun(sc, sc.F.room.gun < 1); L.gun = null;
        if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);
        if (c.right) { L.big = null; yield* gunCard(sc, h); }
        sc.line = null;
      },
      // Your shot is no sword blow: it is played as what it is.
      played: function (sc, res) {
        var rd = R.LiarStage.room(n), F0 = sc.F;
        var soot = sc.stage.classic && R.Liar7.rooms[n] && R.Liar7.rooms[n].wrapped;
        if (!res.gun && res.won && (soot || (rd && rd.wrapped && sc.stage.show)) && res.ev.some(function (e) { return e.what === 'cloth'; })) return (function* () {
          var a = api(sc, res), v = sc.view, q;
          if (res.let && res.let.p) for (q = 0; q < v.p.slots.length; q++) v.p.slots[q].spent = false;
          v.p.slots[res.p.slot].spent = true; sc.line = null; if (F0.over) { try { R.Audio.music(null); } catch (e) { /* silent */ } }
          if (sc.stage.lock) sc.stage.lock(null);
          if (soot) { sc.wide = 1; yield* R.Liar7.play(sc.stage, function (Q) { return soot(Q, res, a); }, !!F0.over); sc.wide = 0; if (!a.did) a.hit(); }
          else { yield* rd.wrapped(sc, res, R.LiarStage.S, a); if (!a.did) a.hit(); R.LiarStage.done(sc); lock(sc); }
          if (res.torn) { sc.say((res.torn.side === 'p' ? 'YOUR ' : 'HIS ') + R.NAME[res.torn.k] + ' IS TORN: IT HITS 1 LESS'); sfx('guard_break'); yield 0.9; }
        })();
        if (!res.gun) return null;
        return (function* () {
          var F = sc.F, v = sc.view, h = mem().hole || res.gun.shows;
          v.p.slots[res.p.slot].spent = true; v.r.slots[res.r.slot].spent = true; sc.line = null; v.room.gun = 2;
          if (sc.stage.lock) sc.stage.lock(null);
          yield* act(sc, 'shotAtHim', { fire: function (at) { crack(sc, h, at); v.p.hp = F.p.hp; v.r.hp = F.r.hp; v.pot = F.pot; sc.say('SHOT THROUGH HIS ' + R.NAME[res.gun.through] + ': ' + res.dmg); } });
          lock(sc);
          if (res.torn) { sc.say('HIS ' + R.NAME[res.torn.k] + ' IS TORN: IT HITS 1 LESS'); sfx('guard_break'); yield 0.9; }
        })();
      },
      on: function* (sc, res) {
        var i, ev, N = R.NAME;
        for (i = 0; i < res.ev.length; i++) {
          ev = res.ev[i];
          if (ev.t === 'room' && ev.what === 'gun') {
            sc.say('THAT WAS YOURS. EXACTLY ONCE.'); yield 1.3;
          }
          if (ev.t === 'room' && ev.what === 'odd') { sc.say('THAT TIE FELL THE WRONG WAY.'); sfx('tick'); yield 1.6; }
          if (ev.t === 'room' && ev.what === 'kind' && ev.n > 1) {      // said out loud: standing one kind short is the threat of this stage
            sfx('seal', { vol: 0.8 });
            var gs = sc.F.room.got[ev.side], need = !gs.S ? 'S' : !gs.G ? 'G' : 'F';
            sc.say(ev.n === 3 ? (ev.side === 'p' ? 'YOU LANDED ALL THREE.' : 'HE LANDED ALL THREE.') : ev.side === 'p' ? 'YOU NEED ONE ' + N[need] + '.' : 'HE NEEDS ONE ' + N[need] + '.'); yield 1.4;
          }
          if (ev.t !== 'room' || ev.what !== 'cloth') continue;
          sfx('whoosh_f', { vol: 0.5, pitch: 1.6 });
          if (ev.lie) {
            sc.L.big = { from: ev.shows, to: ev.truth, t: 0 };
            sc.say(N[ev.shows] + ' WAS ' + N[ev.truth] + '. THAT WAS IT.'); sfx('seal'); yield 2.0;
            if (ev.caught) { sc.say('YOU CAUGHT IT.'); yield 1.1; }
            sc.say('NOW HE SHOWS ONLY THE TRUTH'); yield 1.4;
            if (sc.F.room.gun === 1 && !sc.F.over) {          // he picks the gun up, walks to the bottom edge and pushes it up through the hole
              var h = mem().hole || 'F';
              if (sc.stage.pose) sc.stage.pose('he', 'kneel');
              gun(sc, false); sc.L.gun = null; sfx('step'); yield 0.9;
              if (sc.stage.pose) sc.stage.pose('he', 'idle');
              yield* gunCard(sc, h);
            }
          } else {
            var lie0 = lieNow(), now = stageNow(), left = lie0 && lie0.stages ? lie0.stages.filter(function (x) { return x > now; }).length : 0;
            sc.say(N[ev.truth] + '. NOT THIS ONE.'); yield 1.2;
            if (left === 1) { sc.say('THEN IT IS HIS NEXT STAGE.'); yield 1.5; }
            else if (left > 1) { sc.say(left + ' STAGES LEFT. ONE HOLDS IT.'); yield 1.5; }
          }
        }
        if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F);
        // He talks to the one holding the phone. Every line is a fact.
        var F = sc.F, L = sc.L, ks = ['S', 'G', 'F'], save = null;
        if (F.over) return;
        // The victory that is taken back. In his last stage he cannot fall before he has lied (the rule's floor). If your
        // blow would have put him down while the false blow is still in his hand, the ending begins, and he gets up
        // through it: he promised. It is no lie of his, it only comes if you are that fast, and it tells you the truth:
        // the wrapped blow is the one.
        if (!L.refused && res.won === 'p' && F.r.hp === 1 && F.room.must && F.room.lie && F.room.cloth && (res.p.w + res.pot > res.dmg || res.ev.some(function (e) { return e.why === 'three'; }))) {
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
      outro: function* (sc, over) {
        var run = R.Game.run;
        glass(false); if (sc.stage.lock) sc.stage.lock(null);
        if (run && run.liar) R.Liar.told(run.liar, sc.F);
        // After the blow that ends the whole fight the mask comes off. ('seven' calls this outro in its last stage only.)
        if (run && run.seven && has(sc, 'unmask')) {
          var T = { a: null, b: null }, q = sc.rect; sc.hud = false; sc.taps = 0;
          sc.cover = function (g) { if (T.a) R.Font.draw(g, T.a, R.Engine.W >> 1, q.y + q.h + 14, 8, { align: 'center' }); if (T.b) R.Font.draw(g, T.b, R.Engine.W >> 1, q.y + q.h + 28, 10, { align: 'center' }); };
          yield* act(sc, 'unmask', { text: T, record: run.seven.endings.slice(0, 6), names: roomNames(run), blow: over && over.finisher, taps: function () { return sc.taps; } }, true);
          sc.cover = null; if (over) over.told = true; return;
        }
        if (R.Unmask && run && R.LiarStage.unmask && run.seven && sc.stage.show) { if (sc.stage.lock) sc.stage.lock(null); yield* R.LiarStage.unmask(sc, api(sc, null)); }      // the seven rooms fall over like cards
        if (R.Unmask && run && (run.seven || run.fight >= run.order.length - 1)) yield* R.Unmask.play(sc, { open: edgeOn, pose: 'kneel' });
        else yield 0;
      },
      lost: function* (sc) { if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F); yield* theHand(sc); },
      ends: false
    });
  }
  for (var n = 1; n <= 7; n++) make(n);
  var form = R.Seven && R.Seven.form && R.Seven.form('liar'); if (form) form.won = function* (sc, over, won) { if (sc.stage && sc.stage.classic) { var le = lieNow(), nx = (won.step || sc.L.n) + 1, nxt = sc.def.plan && sc.def.plan.stages[won.n], back = !!(nxt && nxt.kind === 'slip'); if (le && !back) le.entered = Math.max(le.entered | 0, nx); yield* act(sc, 'won', { hold: back, n: won.step || sc.L.n, size: Math.round((won.size || 0) * 2), blow: won.blow || 'S' }, true); } else yield* R.LiarStage.won(sc, over, won); };      // what a won stage pays (FIGHT7.md)
})(globalThis.RIVAL = globalThis.RIVAL || {});
