// SHOW ME MY RIVAL - the Rival that came back (fight 4, R.Forge.ghostOf): how it arrives, how it holds itself, how it comes
// apart. Not a scene: _trials.js hands over the entrance and the end. Its look is R.GhostLook's (src/art/ghost.js); no rule is touched here.
(function (R) {
  'use strict';

  var CS = { align: 'center', shadow: 1 };
  // Each wound sounds like the blow that made it: name, pitch.
  var VOICE = { S: ['whoosh_s', 0.7], G: ['guard_up', 0.55], F: ['whoosh_f', 0.6], B: ['plash', 0.5] };

  function create(q) {
    var E = R.Engine, G = R.Game, S = q.S, L = q.L, st = q.st, k = st.kit, P = st.p, V = st.r, sfx = q.sfx, own = q.run.ghost.scars, scars = [0, 1, 2, 3, 4, 5].map(function (i) { return own[i % own.length]; });      // one that never got its six has the same wounds again
    var LIT = R.GhostLook.LIT, look = R.GhostLook.make(scars, V), busy = false, stepT = 0, shadeT = 0, twitch = 1.2, slipT = 0, thud = 0, was = '', text = '', textCol = 10, textT = 0;
    var i, n = { S: 0, G: 0, F: 0, B: 0 }, lead = scars[0], broken = null;

    // It wears its own body, in the wake too: this is the one you made.
    for (i = 0; i < 6; i++) n[scars[i]]++;
    for (i = 0; i < 6; i++) if (n[scars[i]] > n[lead]) lead = scars[i];
    V.who = R.Art.body7 && R.Ghost7 ? R.Art.body7('r1g', 'rival') : 'rival'; V.mask = 'ghost'; V.glook = look; V.tcol = R.GhostLook.DEEP[lead];
    for (i = 0; i < 2; i++) look.shades.push({ on: false, who: '', name: '', f: 0, x: 0, y: 0, flip: false, col: R.GhostLook.DEEP[scars[i ? 5 : 0]] });
    R.GhostLook.use(look);
    look.heat = S.hp.r / S.duel.r.maxHp; look.burn = burning();

    function burning() { return Math.max(0, Math.min(6, Math.ceil((1 - S.hp.r / S.duel.r.maxHp) * 6))); }
    function rnd(a, b) { return a + G.crng.next() * (b - a); }
    // a pause that a tap cuts short: after one, all that is left of it runs through at once
    function pause(sec) { var until = S.clock + sec; return function () { return S.tapped || S.clock >= until; }; }
    function voice(w, pitch, vol) { if (S.tapped) return; var v = VOICE[scars[w]]; sfx(v[0], { pitch: v[1] * pitch, vol: vol }); sfx('crack', { pitch: 0.5 + w * 0.06, vol: vol * 0.7 }); }
    function open(w) { look.flash[w] = 0.16; k.burst('ember', V.x, V.y - 22, 3, -Math.PI / 2, 2); }

    // ---------------------------------------------------------------- it arrives: under three seconds
    function* enter() {
      var x = P.x, w, music = R.Audio && R.Audio.music;
      busy = true; S.banner = null; S.tapped = false;
      look.dim = 0; look.lit = 0; look.eyes = 0; look.burn = 0; look.heat = 1; V.hidden = true;
      if (music) R.Audio.music(null, 0.15);
      st.cam.hold = x + 40; st.cam.foc = x + 40;
      k.dark(1); sfx('ember', { pitch: 0.4 }); yield pause(0.12); k.dark(0.4); yield pause(0.07); k.dark(1); sfx('back', { pitch: 0.4 }); yield pause(0.5);      // the light fails. Nothing
      V.x = V.px = x + 116; V.hidden = false; V.flip = true; k.pose(V, 'stagger', 4); look.due = true;
      look.eyes = 1; sfx('ghost_rest', { pitch: 0.6 }); yield pause(0.4);                                                                                     // two eyes
      for (w = 0; w < 6; w++) {                // it limps in on its wounds, and they come alight in the order you made them
        look.lit = w + 1; open(w); voice(w, 1, 0.9);
        k.go(V, x + 116 - (w + 1) * 7, 0.07); k.pose(V, 'stagger', w & 1 ? 4 : 5);
        if (!(w & 1) && !S.tapped) { sfx('step', { pitch: 0.45 }); k.shake(1.5); k.ring(V.x, 1, 18 + w * 3, 0.22, 0.3, LIT[scars[w]], 2); }
        yield pause(0.15);
      }
      yield pause(0.16);
      k.halt(V); V.x = V.px = x + 74; k.play(V, 'idle'); look.dim = 1; look.slip = 3; slipT = 0.12;                                                             // and the light comes back in its colour
      if (music) R.Audio.music('room_' + q.id, 0.4);
      k.dark(0.3); E.flash(LIT[lead], 0.1); sfx('final_blow', { pitch: 0.55 }); sfx('big_bell', { pitch: 0.5, vol: 0.7 }); E.buzz([30, 40, 90]);
      k.shake(4); k.punch(0.16); k.ring(V.x, 0, 100, 0.22, 0.6, LIT[lead], 4); k.ring(V.x, -24, 60, 1, 0.35, LIT[lead], 3); k.skidBack(P, -1, 10, 0.4);
      text = R.Text.forge.name(q.run.ghost.key).toUpperCase(); textCol = LIT[lead]; textT = S.tapped ? 0.9 : 1.5; S.tapped = false;
      yield pause(0.75);
      st.cam.hold = null; S.tapped = false; busy = false;
    }

    // ---------------------------------------------------------------- it comes apart along its wounds
    function* fall(d) {
      var w, p, cut, x;
      busy = true; S.tapped = false;
      if (R.Audio) R.Audio.music(null, 0.2);
      k.face(P); k.face(V); V.flip = d > 0; k.pose(V, 'stagger', 4); look.free = true; look.burn = 6; look.heat = 0.5; x = V.x; st.cam.hold = x - d * 14; st.cam.zf = 1.6;
      k.play(P, 'idle'); k.go(P, x - d * 46, 0.2); k.dark(0.5); sfx('ghost_rest', { pitch: 0.5 }); yield pause(0.45);
      w = V.who === 'r1g' || R.Art.anim(V.who, 'stagger') ? V.who : 'rival';      // the wake lends it other bodies
      cut = R.GhostLook.split(w, 'stagger', 4, V);
      broken = { who: w, name: 'stagger', f: 4, list: [], bits: V.who === 'r1g' ? cut : null };
      for (w = 0; w < 6; w++) { p = cut[w]; broken.list.push({ x: 0, y: 0, vx: 0, vy: 0, max: p.img.h - 1 - p.low, on: true, go: false, down: false }); }
      look.pieces = broken;
      for (w = 0; w < 6; w++) {
        if (w === 5) yield pause(0.55);        // only the mask is left, and it is still looking
        p = broken.list[w]; open(w); look.flash[w] = 0.12; voice(w, 0.9, 1); if (!S.tapped) sfx('hit', { pitch: 0.5 + w * 0.05, vol: 0.6 }); k.shake(2); k.ring(x, -24, 26, 1, 0.2, LIT[scars[w]], 2);
        yield pause(0.09);
        p.go = true; p.vx = w === 5 ? 10 : -rnd(14, 34); p.vy = w === 5 ? 0 : -rnd(20, 50);
        for (var j = 0; j < 6; j++) if (!broken.list[j].go) broken.list[j].x += j & 1 ? 1 : -1;     // the rest shudders
        yield pause(w === 5 ? 0.45 : 0.29 - w * 0.025);
      }
      look.heat = 0.2; yield pause(0.45);
      look.eyes = 0; sfx('eye_shut', { pitch: 0.6 }); yield pause(0.3);
      text = R.Text.forge.ghostDown; textCol = 10; textT = 9; sfx('big_bell', { pitch: 0.5, vol: 0.8 }); k.shake(2); k.dark(0.75);
      p = broken.list[5]; p.sink = true;
      yield pause(1.1);
      S.tapped = false; text = '';
      for (w = 0; w < 6; w++) broken.list[w].on = false;
      st.cam.hold = null; st.cam.zf = 0; k.dark(0); V.hidden = true; st.cam.hold = P.x;
    }
    function crumble(dt) {
      var w, p;
      for (w = 0; w < 6; w++) {
        p = broken.list[w]; if (!p.on || !p.go) continue;
        if (p.down) { if (w < 5 || p.sink) { p.y += dt * 26; if (p.y > p.max + 14) p.on = false; } continue; }
        p.vy += 460 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y >= p.max) {
          p.y = p.max; if (w === 5 && p.vy > 60) { p.vy *= -0.4; sfx('tick', { pitch: 0.5 }); k.shake(1); continue; }
          p.down = true; sfx(w === 5 ? 'tick' : 'land', { pitch: 0.7, vol: 0.6 }); k.puff(V.x + (V.flip ? -p.x : p.x), 0, w < 5); k.burst('ash', V.x + (V.flip ? -p.x : p.x), -4, 8, -Math.PI / 2, 2.4);
        }
      }
    }

    // ---------------------------------------------------------------- between the two
    function update(dt) {
      var w, b, t, to = Math.max(0, S.hp.r / S.duel.r.maxHp);
      R.GhostLook.tick(dt);
      for (w = 0; w < 6; w++) if (look.flash[w] > 0) look.flash[w] -= dt;
      if (textT > 0) { textT -= dt; if (textT <= 0) text = ''; }
      if (slipT > 0) { slipT -= dt; if (slipT <= 0) look.slip = 0; }
      if (broken) { crumble(dt); return; }
      V.gAcc = 0;                              // the stage's after-images would each be a new canvas: it has its own
      stepT += dt; if (stepT > 0.085) { stepT = 0; look.due = true; }
      look.free = busy || S.resolving;         // a blow must land on time
      shadeT += dt;
      if (shadeT > 0.1) { shadeT = 0; t = look.shades[1]; b = look.shades[0]; look.shades[0] = t; look.shades[1] = b; w = t.col; t.col = b.col; b.col = w; t.on = true; t.who = V.who; t.name = look.hold.name || V.clip; t.f = look.hold.f; t.x = look.hold.x; t.y = look.hold.y; t.flip = V.flip; if (V.who === 'r1g') R.Ghost7.shade(V, t, Math.abs(V.vx) > 40 ? t.col : 7); }
      if (busy) return;
      look.heat += (to - look.heat) * Math.min(1, dt * 4);
      b = burning();
      if (b > look.burn && !S.duel.over) { for (w = look.burn; w < b; w++) look.flash[w] = 0.3; sfx('crack', { pitch: 0.5, vol: 0.6 }); }        // an old wound opens again
      look.burn = b;
      if (V.clip !== was) { was = V.clip; look.due = true; if (was.indexOf('tell_') === 0) thud = 0.13; }
      if (thud > 0) { thud -= dt; if (thud <= 0) { sfx('step', { pitch: 0.45, vol: 0.8 }); k.shake(1.2); k.puff(V.x, 0, true); } }      // it is heavier than it was
      if (!S.input) return;
      k.dark(0.25);                            // the room never quite gets its light back
      twitch -= dt;
      if (twitch <= 0) {                       // nobody asked it to move
        t = G.crng.next(); look.slip = (t < 0.5 ? -1 : 1) * (t < 0.2 ? 3 : 2); look.slipAt = t < 0.6 ? 5 : 14; slipT = t < 0.3 ? 0.14 : 0.07;
        twitch = t > 0.7 ? 0.13 : rnd(0.9, 2.4);
        if (twitch > 1) sfx('tick', { pitch: 0.35, vol: 0.5 });
      }
    }
    function draw(g) {
      if (!text) return;
      R.Font.draw(g, text, 90, L.arenaY + 38, textT > 8.9 || (textT < 1.5 && textT > 1.4) ? 23 : textCol, CS);
    }
    return { enter: enter, fall: fall, update: update, draw: draw, look: look };
  }

  R.SceneGhost = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
