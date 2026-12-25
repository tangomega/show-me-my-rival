// SHOW ME MY RIVAL 2.0 - the liar, fight 7 for a run of betrayals, on screen. He stands in white on a black field,
// holds nothing against you and tells the truth: "One of my six blows is not what it shows. Exactly once."
// First meeting: whatever you press first, he shoots you through that button (3) and lays the gun down. "That wasn't
// it." The hole stays in that button in every later run. One of his six blows is wrapped in cloth each stage; the
// rule (liar.rule.js) keeps the truth, and everything drawn here comes from R.Liar.view.
// After his lie he hands the gun back through the hole: once, hold that button and your blow is not what it shows.
// Not built yet: the unmasking, his finishing blow on you.
(function (R) {
  'use strict';
  var SHOT = 3, BX = { S: 2, G: 61, F: 121 };
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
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
  function far(n) { return [0.42, 0.5, 0.6, 0.72, 0.86, 1, 1][n - 1] || 1; }       // ten paces down to arm's length
  function* tapCard(sc, lines) { sc.cardLines = lines; sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }

  // The shot. The buttons light, you press one, and it does not matter which.
  function* shot(sc) {
    var E = R.Engine, F = sc.F, m = mem(), L = sc.L;
    if (sc.stage.pose) sc.stage.pose('r', 'kneel');           // he bows
    yield 0.9;
    if (sc.stage.pose) sc.stage.pose('r', 'idle');
    if (m.hole) {                                             // you have met before: the gun already lies there
      L.gun = 'floor'; gun(sc, true); L.shot = true;
      sc.say('I WON\'T SHOOT YOU TODAY.'); yield 1.6; sc.line = null; return;
    }
    sc.choice = null; sc.pressed = null; sc.picking = true;
    yield function () { return sc.choice !== null; };
    var k = sc.choice; sc.choice = null; sc.picking = false; sc.pressed = null;
    m.hole = k; m.met = (m.met || 0) + 1; R.Save.commit();
    L.flash = 0.07; L.gun = 'hand';
    sfx('clang', { vol: 1.2, pitch: 1.9 }); sfx('hit', { vol: 1.1, pitch: 1.6 }); E.shake(5, 0.18); if (E.hitStop) E.hitStop(0.12); if (E.buzz) E.buzz([60]);
    R.Rule.hurt(F, 'p', SHOT, null); sc.view = R.Liar.view(F);
    if (sc.stage.pose) sc.stage.pose('p', 'recoil');
    sc.say('HE SHOT YOU THROUGH YOUR ' + R.NAME[k] + ': ' + SHOT);
    yield 1.5;
    if (sc.stage.pose) { sc.stage.pose('p', 'idle'); sc.stage.pose('r', 'kneel'); }   // he lays it down, grip toward you
    L.gun = 'floor'; gun(sc, true); sfx('step'); yield 0.8;
    if (sc.stage.pose) sc.stage.pose('r', 'idle');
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
        if (sc.stage.setFar) sc.stage.setFar(far(n));
        sc.view = R.Liar.view(sc.F); if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);      // whoever made F: nothing shows through the cloth
      },
      intro: function* (sc) {
        var run = R.Game.run;
        if (sc.L.shot) return;
        yield* shot(sc);
        if (run && run.liar) { run.liar.shot = true; R.Game.saveFight(sc.F, null); }
      },
      ready: function* (sc) {
        var seen = R.Save.data.seen;
        if (seen.cloth || !sc.F.room.cloth) return;
        seen.cloth = true;
        yield* tapCard(sc, ['THE CLOTH', 'ONE OF HIS SIX BLOWS IS WRAPPED. IN ONE OF HIS STAGES IT IS NOT WHAT IT SHOWS. THROWN, IT IS SEEN FOR WHAT IT WAS.', 'A TIE COUNTS WHAT HIS BLOWS TRULY ARE.']);
      },
      update: function (sc, dt) {
        var L = sc.L, r = sc.F.room, hole = mem().hole || 'F';
        if (L.flash > 0) L.flash -= dt;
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
          R.Font.draw(g, hot ? 'IT IS A ' + R.NAME[R.BEATS[m.hole]] : 'HOLD: ONCE', BX[m.hole] + 28, sc.handY + 68, hot ? 23 : 7, { align: 'center' });
          if (sc.L.hold > 0 && !hot) D.rect(g, BX[m.hole] + 2, sc.handY + 2, Math.round(53 * Math.min(1, sc.L.hold / 0.55)), 2, 23);
        }
        if (sc.L.flash > 0) D.rect(g, 0, 0, E.W, E.H, 23);
      },
      on: function* (sc, res) {
        var i, ev, N = R.NAME;
        for (i = 0; i < res.ev.length; i++) {
          ev = res.ev[i];
          if (ev.t === 'room' && ev.what === 'gun') {
            sc.L.flash = 0.06; sfx('clang', { vol: 1.1, pitch: 1.9 });
            sc.say('YOUR ' + N[ev.shows] + ' WAS A ' + N[ev.truth] + (ev.landed ? '. THAT WAS YOURS.' : '. HE SAW IT.')); yield 1.8;
          }
          if (ev.t !== 'room' || ev.what !== 'cloth') continue;
          sfx('whoosh_f', { vol: 0.5, pitch: 1.6 });
          if (ev.lie) {
            sc.say(N[ev.shows] + ' WAS ' + N[ev.truth] + '. THAT WAS IT.'); sfx('seal'); yield 2.0;
            sc.say(ev.caught ? 'YOU CAUGHT IT. NOW HE SHOWS ONLY THE TRUTH' : 'NOW HE SHOWS ONLY THE TRUTH'); yield 1.4;
            if (sc.F.room.gun === 1 && !sc.F.over) {          // he picks the gun up, walks to the bottom edge and pushes it up through the hole
              var h = mem().hole || 'F';
              if (sc.stage.pose) sc.stage.pose('r', 'kneel');
              gun(sc, false); sc.L.gun = null; sfx('step'); yield 0.9;
              if (sc.stage.pose) sc.stage.pose('r', 'idle');
              sc.say('NOW YOU. EXACTLY ONCE.'); sfx('seal'); yield 1.6; sc.line = null;
              yield* tapCard(sc, ['THE GUN', 'HE PUSHES IT UP THROUGH THE HOLE IN YOUR ' + N[h] + '. ONCE, HOLD THAT BUTTON INSTEAD OF TAPPING IT: THE BLOW SHOWS ' + N[h] + ' AND IS A ' + N[R.BEATS[h]] + '.', 'THE BLOW THAT PUTS HIM DOWN IS STILL THE ENDING.']);
            }
          } else { sc.say('THE CLOTH FALLS: ' + N[ev.truth] + '. NOT THIS ONE.'); yield 1.2; }
        }
        if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F);
      },
      // The stage is over, won or lost: a lie that was thrown is never thrown again, one he did not get to throw moves on.
      outro: function* (sc) { if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F); yield 0; },
      lost: function* (sc) { if (R.Game.run && R.Game.run.liar) R.Liar.told(R.Game.run.liar, sc.F); yield 0; },
      ends: false
    });
  }
  for (var n = 1; n <= 7; n++) make(n);
})(globalThis.RIVAL = globalThis.RIVAL || {});
