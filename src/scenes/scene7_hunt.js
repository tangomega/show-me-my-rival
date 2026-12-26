// SHOW ME MY RIVAL - the hunt on the screen (rules: src/game/hunt7.js). He is behind you, so many steps away, and he walks.
// It takes the place of the stage's own tell and exchange (_altar.js) as long as duel.altar.hunt is there. Movement and drawing only:
// everything it shows it reads from R.Altar.soul(duel).hunt and from results that are already resolved.
(function (R) {
  'use strict';
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, MCOL = { S: 19, G: 28, F: 30 }, C2 = { align: 'center' };
  var FAR = [32, 50, 70, 90, 108, 124];        // how far apart they stand, by the steps between them
  function has(ev, t, by) { for (var i = 0; ev && i < ev.length; i++) if (ev[i].t === t && (!by || ev[i].by === by)) return ev[i]; return null; }

  // o: { S, K, L, st, sfx, num, word, wide(on) } as _altar.js has them.
  function create(o) {
    var E = R.Engine, T = R.Text.karma.hunt, S = o.S, K = o.K, L = o.L, st = o.st, k = st.kit, P = st.p, V = st.r, word = o.word, num = o.num, api = {}, beatT = 0, end = null, moved = 0, OWN = null, mir = false, pin = null, br = null, lost = null, gap3 = null, blade = null, ownAt = 3, ownWas = 3, ownT = 1, clock = 0;
    function view() { var h = R.Altar.soul(S.duel); return h && h.hunt; }
    function pummel(on) { if (R.Audio && R.Audio.pummel) R.Audio.pummel(on); }      // the riff stops, and his blows play it (audio/hunt_music.js). 2: and nobody else plays at all
    if (!R.Hunt7.TUNE.BRACE) R.Hunt7.TUNE.BRACE = 0;      // 1: every beating has its hold-on, and what came of it is in h.braced
    api.held = function () { return !!br && !br.free; };      // a beating with its hold-on ahead (TUNE.BRACE): a tap is kept for it, and skips nothing
    api.pinned = function () { return !!pin || api.held(); };      // while the ground counts every tap and every key is the one press
    // Which way the strip runs: you stand on the side where you stand in the picture. Not while you both move
    function side() { mir = chase() ? V.x < P.x : V.x > P.x; }
    api.on = function () { return !!S.duel.altar.hunt; };
    function away() { return P.x >= V.x ? 1 : -1; }      // the way out
    function back(e) { P.flip = e < 0; }                 // you look where you run

    // On the last stretch he is the one who runs, and you are behind him
    function chase() { var h = view(); return !!(h && h.chase); }
    // The road goes on for ever, the painted world does not: when it ends, the light goes out for a moment, and they are at its beginning again
    function* room(e, need) {
      var x = P.x + e * need, m = e > 0 ? -210 : 210; if (x < 262 && x > -82) return;
      k.black(1); yield 0.1; P.x = P.px = P.x + m; V.x = V.px = V.x + m; gap3 = null; k.cam.foc = k.cam.foc + m; k.halt(P); k.halt(V); yield 0.05; k.black(0);
    }
    // What stands on the screen is what the rules say, whatever scene was there before
    function far(n) { return chase() ? 24 + n * 12 : FAR[n]; }
    function ownX(n) { return P.x + away() * (18 + 15 * n); }
    function frame() { k.cam.hold = (V.x + ownX(Math.max(ownAt, 1))) / 2; }      // three are in the picture on the last stretch
    function settle(gap, sec) { var e = away(), x = P.x - e * far(gap); if (Math.abs(V.x - x) > 1.5) k.go(V, x, sec, k.eIO); }

    // Stage 4: no sword in his hands (scene7_hands.js). His blows are dull; what your steel meets is bone
    var DULL = { cut: 'hit', cut_big: 'land', screen_cut: 'land', clash: 'land', clash_s: 'stone', clash_g: 'land', clash_f: 'stone', clang: 'land', clank: 'stone', parry: 'stone', lock: 'land' }, BONE = {}; Object.keys(DULL).forEach(function (n) { if (!/cut/.test(n)) BONE[n] = DULL[n]; });      // BONE: you win, and your cut is still a cut
    function dress(h) {
      if (R.Hands7 && !st.wild) R.Hands7.bare(st, h.stage === 4);
    }
    api.tell = function* (move) {
      var h = view(), e; dress(h);
      k.reset(); st.anchor = 0; e = away(); k.cam.zf = h.near ? 1.35 : 0; beatT = 0.5;
      if (h.chase) { yield* ahead(h, move); return; }
      if (P.down || P.clip === 'slam') { k.play(P, 'rise'); yield 0.45; }
      if (P.clip !== 'idle') k.play(P, 'idle', 0.12); k.face(V); settle(h.gap, 0.16);
      if (h.near) {                            // no stance: he is behind you, and you see what falls over you
        back(e); k.play(V, h.gap ? 'stalk' : 'stand', 0.1); V.stance = null; k.dark(0); o.sfx('hunt_breath', { left: h.gap ? 0.35 : 0 }); yield 0.3; if (h.gap) k.play(V, 'stand', 0.1);
      } else { k.face(P); k.play(V, move ? 'tell_' + move : 'stand', 0.1); V.stance = move; o.sfx(move === 'S' ? 'whoosh_s' : move === 'G' ? 'guard_up' : 'whoosh_f', { pitch: 0.9, vol: 0.35 }); yield 0.2; }
      if (h.forced) { back(-e); k.play(P, 'tell_S', 0.08, 0, 3); o.sfx('string', { pitch: 0.45 }); k.shake(2); E.buzz(30); }      // your arm is up already, and nobody has asked you
      side();
    };
    // The last stretch: his back, before you. He looks round, and that is his stance
    api.hud = function (g, y) { if (o.bare && o.bare()) return; R.Font.draw(g, T.you, 9 + R.Font.width(S.txtP), y + 5, 28); R.Font.draw(g, T.it, 171 - R.Font.width(S.txtR), y + 5, 19, { align: 'right' }); };      // whose number is whose
    function* ahead(h, move) {
      var e = away();
      if (P.down || P.clip === 'slam') { k.play(P, 'rise'); yield 0.45; }
      k.play(P, h.near ? 'stalk' : 'idle', 0.12); k.face(P); settle(h.gap, 0.16); V.stance = move || null; if (typeof h.own === 'number') { ownAt = ownWas = h.own; ownT = 1; } k.cam.hold = (P.x - e * far(h.gap) + ownX(Math.max(ownAt, 1))) / 2; k.cam.zf = 0;
      if (move) { k.face(V); k.play(V, 'tell_' + move, 0.1); o.sfx('whoosh_f', { pitch: 0.9, vol: 0.35 }); } else { V.flip = e > 0; k.play(V, 'sprint', 0.1); } side(); yield 0.24;
    }

    // ---------------------------------------------------------------- the exchange
    // was: whether he was at your back
    api.exchange = function* (res, ex, hurt) {
      var ev = res.events, c = has(ev, 'caught'), q, why = res.clash ? T.tied : WORD[res.rm] + ' BEATS ' + WORD[res.pm];
      if (c) {
        if (c.by === 'own') yield* st.quick(grab());
        o.wide(true); k.cam.zf = 0; P.flip = V.x < P.x;
        q = { m: res.rm, dead: res.over === 'r', pin: c.pin || 0, hit: hurt, short: R.Beat7.seen(c.beat), say: function () { word(why, 19, true); S.rSigil = S.pSigil = 'gone'; } };
        if (c.by === 'own') lend(true); pummel(true);
        if (q.dead && c.by === 'own') { q.m = 'F'; q.own = true; }      // yours is the quiet one: it has your face
        if (R.Hunt7.TUNE.BRACE && !q.pin && !q.dead) { S.tapped = false; q.brace = br = { window: 0.6, asked: R.Pin7.taps(S), done: function (ok) { var h = S.duel.altar.hunt; if (h) h.braced = ok; } }; }
        try { if (q.dead && st.huntEnd) yield* ending(q); else yield* st.quick(st.beat(c.beat, q)); } finally { br = null; lend(false); pummel(false); }      // the last one is not a beating any more
        lost = c.by === 'own' ? 'own' : res.clash ? 'tie' : 'lost'; if (c.pin) yield* counts();
        if (S.duel.over === 'r') { if (c.pin && !q.dead && st.huntEnd) { q.dead = true; q.hit = q.say = function () {}; yield* ending(q); } o.wide(false); K.syncHp(); return; }      // counted out: then he ends it
        if (st.opts) k.halt(V); S.rSigil = S.pSigil = 'gone'; K.syncHp(); o.wide(false); k.reset(); if (res.over !== 'r') { if (P.down || P.clip === 'slam' || P.clip === 'getup7') k.play(P, 'idle', 0.1); V.hidden = P.hidden = false; }
        // a tap has cut it short: where it would have ended
        if (Math.abs(P.x - V.x) < 60) { P.x = P.px = 146; V.x = V.px = 34; k.face(P); k.face(V); } return;
      }
      if (res.winner === 'r') { word(res.pm === 'S' && !chase() ? T.onYou : why, 19); yield* st.quick(res.pm === 'S' && !chase() ? slip(res, hurt) : thrown(hurt)); if (res.over) yield* bled('blade', res.rm); return; }
      if (res.over === 'r') { q = {}; for (c in res) q[c] = res[c]; q.over = null; } else q = res;
      if (V.who === 'k8b') st.dull = res.winner === 'p' ? BONE : DULL; try { yield* st.quick(st.exchange(q, ex)); } finally { st.dull = null; }
      if (res.clash) word(has(ev, 'dmg') ? T.graze : T.tieFar, has(ev, 'dmg') ? 19 : 9); if (res.over === 'r') yield* bled('blade', res.rm);
    };
    // His blade was too much for you: then he ends it, as after the pin
    function* bled(by, m) { lost = by; if (!st.huntEnd) return; o.wide(true); K.syncHp(); S.rSigil = S.pSigil = 'gone'; yield* ending({ m: m, dead: true, pin: 0, hit: function () {}, say: function () {} }); o.wide(false); }
    // how he ends it. That of a Strike is made of the six in his back: he has one of them in his hand, also when he has thrown his own away
    function* ending(q) { if (q.m === 'S' && R.Hands7) R.Hands7.bare(st, false); yield* st.quick(st.huntEnd.fall(q)); }
    // Stage 4: the ground counts, and one press in time is enough. Whoever draws it (R.Pin7, scene7_hands2.js) gets { kick(), asked(), dead }: asked() is true once after every press of the
    // player, kick() is to be called when one of them was in time (or the scene returns true); dead: three is the end. The rest is kept before the picture goes on; a page closed before that has not kicked out
    function* counts() {
      var h = S.duel.altar.hunt, ok = false, ev = [], r, i, n = 0; if (!R.Pin7 || !h || !h.pin) return;
      function kick() { if (ok) return true; ok = R.Hunt7.kick(S.duel); if (ok) o.save(); return ok; }
      pin = { dead: h.pin >= S.duel.p.hp }; S.tapped = false; S.input = false; E.timeScale = 1;
      pummel(2); try { r = yield* R.Pin7.create(st).play({ kick: kick, asked: function () { var t = S.tapped; S.tapped = false; return t; }, dead: pin.dead, breath: view().breath }); } finally { pin = null; S.tapped = false; pummel(false); }
      if (r === true) kick(); if (ok) { word(T.kicked, 21, true); return; }
      R.Hunt7.owed(S.duel, ev); o.save(); for (i = 0; i < ev.length; i++) if (ev[i].t === 'dmg') n += ev[i].n; api.owed(n); if (S.duel.over === 'r') { S.rSigil = S.pSigil = 'gone'; yield 0.3; }
    }
    // What the ground has taken: at three, or as the next turn begins, when the page was closed in between or nobody has drawn the count
    api.owed = function (n) { lost = 'pin'; K.hurt('p', n); num('p', '-' + n, 19, true); word(T.pinned, 19, true); E.buzz([60, 40, 120]); };
    // Your own figure has you: a second in which you see whose hand it is. Then it is in his place for the length of the beating: your body, black, with red steel
    var mine = null, was = null;
    function* grab() {
      var e = away(), x; yield* room(e, 150); k.reset(); own(); ownAt = -1; k.play(V, 'sprint'); V.flip = e > 0; k.go(V, P.x - e * 190, 0.7, k.eIn); k.cam.hold = P.x; k.cam.zf = 1.7; o.sfx('hunt_silence', {}); k.play(P, 'stand', 0.1);
      OWN.x = P.x + e * 58; k.play(OWN, 'stalk', 0.05); for (x = 0; x < 2; x++) { k.go(OWN, OWN.x - e * 14, 0.22, k.eIO); yield 0.24; o.sfx('hunt_step', { near: 3 }); k.shake(2); }
      k.play(OWN, 'catch', 0.2); k.go(OWN, P.x + e * 17, 0.07, k.eIn); yield 0.09; k.play(P, 'caught', 0.2); o.sfx('clash_g', { pitch: 0.5 }); k.shake(7); k.hold(0.16); E.buzz([40, 30, 120]); yield 0.4;
      V.x = V.px = P.x + e * 30; ownAt = -2;
    }
    function lend(on) {
      var i, n = R.Pal.hex.length, q, a = V.clip;
      if (on) { if (!mine) { mine = new Uint8Array(256); for (i = 0; i < n; i++) { q = R.Pal.rgb[i] || [0, 0, 0]; mine[i] = q[0] + q[1] + q[2] > 420 ? R.Pal.R7.cloth[4] : q[0] + q[1] + q[2] > 230 ? R.Pal.R7.cloth[1] : R.Pal.R7.night[0]; } } if (!was) was = { who: V.who, mask: V.mask, map: V.map7 }; V.who = P.who; V.mask = null; V.map7 = mine; k.play(V, 'stand'); }
      else if (was) { V.who = was.who; V.mask = was.mask; V.map7 = was.map; was = null; k.play(V, a === 'stalk' ? a : 'stand'); if (ownAt < 0) { ownAt = ownWas = (view() || {}).own || 0; ownT = 1; } }
    }
    // You have lost a turn away from him: what he has in his hand comes after you. A blade; without his sword it is a piece of the ground
    function* thrown(hurt) {
      var e = away(); yield* room(e, 30); k.reset(); st.top = 'r'; k.col(19); k.face(V); back(e); k.cam.fast = 8; k.play(P, 'sprint', 0.06); k.go(P, P.x + e * 16, 0.34, k.eOut); k.play(V, 'hurl', 0.3); o.sfx('draw', { pitch: 0.8 }); yield 0.14;
      blade = { a: V.x + e * 10, t: 0, d: 0.12 + Math.abs(P.x - V.x) / 700, bare: V.who === 'k8b' }; o.sfx('whoosh_s', { pitch: 0.7 }); yield blade.d;
      blade = null; k.halt(P); k.play(P, 'caught', 0.16); if (k.hit.gash) k.hit.gash(P.x, e, 30); k.line(P.x - e * 20, -26, P.x + e * 16, -20, 4, 0.2, 23, 19); hurt(); o.sfx('cut_big', { vol: 0.7 }); k.shake(5); k.kick(e * 5, 1, 0); k.hold(0.09); yield 0.12;
      k.play(P, 'skid'); k.go(P, P.x + e * 12, 0.26, k.eOut); yield 0.28; k.play(P, 'idle', 0.12); k.play(V, 'stand', 0.1); yield 0.06;
    }
    // He reaches the place where you were, and takes a little of you with it
    var CUT = { S: 'strike', G: 'pommel', F: 'slash2' }, FIST = { S: 'straight', G: 'bigboot', F: 'axe' };
    function* slip(res, hurt) {
      var e = away(), x, b = V.who === 'k8b';
      yield* room(e, 60); k.reset(); st.top = 'r'; k.col(19); k.face(P); k.face(V); k.cam.fast = 8; x = P.x; k.play(P, 'guard', 0.1, 0, 1); k.cam.hold = x; k.cam.zf = 1.4;
      k.play(V, 'sprint'); k.go(V, x - e * 44, 0.2, k.eIn); V.trail = 0.3; o.sfx('dash', { pitch: 0.7 }); yield 0.17;
      k.cut(V, (b ? FIST : CUT)[res.rm], 0.08); yield 0.04; k.play(P, 'leap', 0.06); P.land = 'land'; k.hop(P, x + e * 40, 12, 0.24); P.trail = 0.2; yield 0.05;
      if (b) { k.ring(x + e * 6, -30, 30, 1, 0.2, 23, 4); o.sfx('stone', { pitch: 0.8 }); if (k.hit.dust) k.hit.dust(x, 0, 1.2); } else k.line(x - e * 26, -48, x + e * 22, -8, 5, 0.3, 23, 19); k.line(x - e * 90, -2, x + e * 14, -2, 3, 0.5, 19); if (k.hit.gash) k.hit.gash(x, e, 40); k.shake(4); k.kick(e * 6, 2, 0); k.hold(0.1); o.sfx('land', { pitch: 0.6 }); hurt(); k.puff(x, e * 60, true);
      yield 0.26; k.cam.hold = null; k.cam.zf = 0; k.play(P, 'skid'); P.flip = V.x < P.x; k.go(P, P.x + e * 12, 0.3, k.eOut); P.skid = 0.3; yield 0.3; k.play(P, 'idle', 0.12); k.play(V, 'stand', 0.1); yield 0.1;
    }

    // ---------------------------------------------------------------- between two exchanges
    // First the ground you have won, then his steps: one after the other, and each is heard
    api.steps = function* (res) {
      var ev = res.events, s = has(ev, 'steps'), caught = has(ev, 'caught'), e = away(), g, d, i, x;
      if (!s || S.duel.over === 'r') return;
      k.reset(); st.anchor = 0; k.cam.fast = 6;
      if (has(ev, 'road')) yield* breaks(); if (chase()) { if (!caught) yield* after(res, s, has(ev, 'own')); return; }
      if (!caught && s.away > s.from) {
        d = FAR[s.away]; x = V.x + e * d; yield* room(e, Math.max(0, (x - P.x) * e)); x = V.x + e * d;
        if (res.pm === 'F' && res.winner === 'p') { k.play(V, 'turnaway', 0.12); word(T.lost, 30); } else word(T.gained, res.pm === 'G' ? 28 : 21);
        back(e); k.play(P, 'sprint', 0.06); P.trail = 0.2; k.go(P, x, 0.42, k.eIO); o.sfx('dash', { pitch: 0.9, vol: 0.7 }); yield 0.44; k.play(P, 'walk', 0.1);
      } else if (!caught) { settle(s.away, 0.2); if (res.winner === 'p') { word(T.bled, 19); o.sfx('hunt_silence', {}); k.play(V, 'stand', 0.1); k.face(V); yield 0.6; } else yield 0.12; }      // a Strike that lands frees nothing
      for (g = s.away, i = 0; g > s.to; i++) {
        g--; k.face(V); k.play(V, 'stalk', 0.12); back(e); if (P.clip !== 'walk') k.play(P, 'walk', 0.1); yield* room(e, 14);
        x = P.x + e * 10; k.go(P, x, 0.34, k.eLin); k.go(V, x - e * FAR[g], 0.34, k.eIO); yield 0.24; o.sfx('hunt_step', { near: Math.max(0, 3 - g), pan: -e * 0.6 }); k.shake(g < 2 ? 2 : 0.6); k.puff(V.x, 0, g < 2); yield 0.12;
      }
      k.halt(P); k.halt(V); k.play(P, 'idle', 0.1); k.play(V, 'stand', 0.1);
      if (has(ev, 'pull')) { word(T.pull, 19, true); k.play(V, 'hurl', 0.2); o.sfx('string', { pitch: 0.5 }); yield 0.12; k.play(P, 'skid'); P.flip = e > 0; P.skid = 0.2; k.go(P, V.x + e * FAR[1], 0.14, k.eIn); yield 0.16; o.sfx('clank', { pitch: 0.7 }); k.shake(5); k.hold(0.05); k.play(V, 'stand', 0.1); k.cam.zf = 1.35; E.buzz([20, 40, 60]); yield 0.3; return; }      // the sash
      if (s.to <= R.Hunt7.TUNE.NEAR && s.from > R.Hunt7.TUNE.NEAR) { word(T.near, 19, true); k.cam.zf = 1.35; E.buzz([20, 60, 20]); yield 0.35; }
    };

    // The last stretch: you both run, and the ground between you is what he has won or lost. Then the steps behind you
    function* after(res, s, w) {
      var d = -away(), i, n;
      yield* room(d, far(s.to) + 44); k.face(P); V.flip = d < 0; k.play(P, 'sprint', 0.08); k.play(V, 'sprint', 0.08); P.trail = V.trail = 0.25; n = P.x + d * 40; k.go(P, n, 0.62, k.eIO); k.go(V, n + d * far(s.to), 0.62, s.to < s.from ? k.eOut : k.eIO); o.sfx('dash', { pitch: 0.9, vol: 0.7 });
      for (i = 0; i < 4; i++) { frame(); yield 0.16; o.sfx('step', { pitch: 1 + (i & 1) * 0.15, vol: 0.6 }); k.puff(P.x, -d * 20); } k.halt(P); k.halt(V); k.play(P, 'idle', 0.12); k.play(V, 'stand', 0.1);
      if (!w || w.from === w.to) return; ownWas = ownAt = w.from;
      if (w.to < w.from) for (i = w.from - 1; i >= w.to; i--) { ownWas = ownAt; ownAt = i; ownT = 0; k.play(own(), 'stalk', 0.05); yield 0.3; o.sfx('hunt_step', { near: Math.max(1, 3 - i), pan: -d * 0.8 }); k.shake(i < 2 ? 3 : 1); yield 0.14; }
      else { ownWas = w.from; ownAt = w.to; ownT = 0; yield 0.4; } k.play(own(), ownAt < 2 ? 'tell_S' : 'stand', 0.2, 0, 3);
    }
    function own() { if (!OWN) { OWN = k.actor(P.who, 0, false); k.play(OWN, 'stand'); } return OWN; }

    // ---------------------------------------------------------------- the road, the sash, and who walks behind you
    // A step of the road is gone: it goes down behind you, slowly at first
    function* breaks() {
      var e = away(); gap3 = { x: P.x + e * 24, e: e, t: 0 }; k.cam.hold = P.x + e * 26; k.shake(5); o.sfx('glass_storm', { pitch: 0.55 }); yield 0.16; o.sfx('land', { pitch: 0.35 }); o.sfx('door_burst', { pitch: 0.5, vol: 0.7 }); k.kick(0, 8, 0); k.shake(8); k.hold(0.06); E.buzz([30, 30, 80]); k.puff(gap3.x, -e * 40, true); yield 0.44; k.cam.hold = null;
    }
    function px(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); }
    function rough(i) { var x = Math.sin(i * 91.7) * 4375.5; return x - Math.floor(x); }
    function behind(g, ox, fy, h) {
      var N = R.Pal.R7, INK = N.night[0], i, x, y, t, q, a, e = away(), u, z;
      if (gap3 && (P.x + gap3.e * 24 - gap3.x) * gap3.e > 0) gap3.x = P.x + gap3.e * 24;      // wherever you stand, it has just broken off behind you
      if (gap3) for (i = 0; i < 48; i++) {      // columns of two: the edge, and the piece that goes
        q = gap3; x = q.x - ox + q.e * i * 2; if (x < -4 || x > 184) continue; t = Math.max(0, q.t - 0.14 - (i >> 4) * 0.12); y = fy + 1 + t * 10 + 330 * t * t + (i % 16 - 8) * t * (i & 16 ? -3 : 4);
        px(g, N.cloth[4], x, fy - 1, 2.5, 46 + rough(i >> 2) * 8); if (y < h) { u = 16 + rough(i >> 2) * 15; px(g, INK, x, y, 2.5, u); px(g, N.bone[5], x, y, 2.5, 1); } if (!i) for (a = 0; a < 6; a++) px(g, INK, x - q.e * rough(a) * 5, fy + a * 6, 5, 6);
      }
      if (!chase() || !st.huntLast || ownAt === -2 || P.hidden) return;
      a = own(); if (ownAt >= 0) { u = Math.min(1, ownT / 0.36); u = u * u * (3 - 2 * u); a.x = ownX(ownWas + (ownAt - ownWas) * u); } a.flip = e > 0; x = a.x - ox; z = 1; if (x > 176 || x < 4) { x = x < 90 ? 7 : 173; } st.huntLast.own(g, a, x, fy, z, N.bone[4], 6);
    }
    // What he has thrown, and the sash: from his belt to your hand
    function front(g, ox, fy) {
      if (blade) { var b = blade, w = Math.min(1, b.t / b.d), j, r = b.t * 34, bx = b.a + (P.x - b.a) * w - ox, by = fy - 30 + 6 * w - Math.sin(w * 3.14) * 10; for (j = -8; j < 9; j++) { if (b.bare && Math.abs(j) > 4) continue; px(g, b.bare ? R.Pal.R7.night[0] : R.Pal.R7.cloth[4], bx + Math.cos(r) * j - 1.5, by + Math.sin(r) * j - 1.5, b.bare ? 7 : 4, b.bare ? 7 : 4); } for (j = -8; j < 9 && !b.bare; j++) px(g, R.Pal.R7.bone[5], bx + Math.cos(r) * j, by + Math.sin(r) * j, 1.5, 1.5); }
      var h = view(), N = R.Pal.R7, up = P.clip === 'tell_S' || P.clip === 'strike', d = P.flip ? -1 : 1, x0, y0, x1, y1, n, i, u, y, s, th; if (!h || h.stage !== 4 || !S.input && st.wild || P.hidden || V.hidden) return;
      x0 = V.x - ox; y0 = fy + V.y - 20; x1 = P.x - ox + (up ? -2 : 7) * d; y1 = fy + P.y - (up ? 38 : 13); n = Math.ceil(Math.abs(x1 - x0)); s = [17, 7, 0][Math.min(2, h.idle | 0)]; th = h.idle >= 2 ? 1.5 : 2.5;
      function line(u) { return Math.min(fy - 3, y0 + (y1 - y0) * u + 4 * s * u * (1 - u) + (s ? Math.sin(u * 8 - clock * 4) * s * 0.12 * Math.sin(u * 3.14) : Math.sin(clock * 60 + u * 20) * 0.6)); }
      for (i = 0; i <= n; i++) { u = i / Math.max(1, n); y = line(u); px(g, N.bone[5], x0 + (x1 - x0) * u, y - 1, 1.5, th + 2.5); }
      for (i = 0; i <= n; i++) { u = i / Math.max(1, n); y = line(u); px(g, N.cloth[4], x0 + (x1 - x0) * u, y, 1.5, th); }
      for (i = 0; i < 3; i++) px(g, N.cloth[i & 1 ? 2 : 4], x1 - 2.5, y1 - 2 + i * 2, 5, 2);
    }

    // ---------------------------------------------------------------- the turn of a stage
    // A new stretch begins, with a picture of its own (scene7_huntend.js)
    api.enter = function* (stage) { gap3 = null; if (!st.huntLast) return; o.wide(true); if (stage !== 4) dress(view()); yield* st.quick(st.huntLast.enter(stage)); o.wide(false); dress(view()); };
    // 1: his steps stop. He stands there, and does nothing at all; and then he takes two at a time.  2: the road is broken off in front of you.  3: he stamps, and what is left of it goes down like a bridge; it stays up, barely
    // 4: he winds the sash round his fist, and you are nearer than you were.  5: he stops, and so does everybody
    api.turn = function* (stage) {
      var h = view(), e = away(), i;
      k.reset(); st.anchor = 0; k.face(V); k.halt(P); k.halt(V);
      if (stage === 1) {
        back(e); k.play(P, 'walk', 0.1); k.play(V, 'stalk', 0.1); k.go(P, P.x + e * 12, 0.5, k.eLin); yield 0.5; k.play(P, 'idle', 0.2); k.play(V, 'stand', 0.05); o.sfx('hunt_silence', {}); k.cam.fast = 2; k.cam.zf = 1; yield 1.5;
        k.play(V, 'sprint'); for (i = 0; i < 4; i++) { o.sfx('hunt_step', { near: 1 + i * 0.6, pan: -e * 0.5 }); k.go(V, P.x - e * (FAR[5] - i * 24), 0.13); k.shake(1 + i); yield 0.14; } k.play(V, 'skid'); k.hold(0.06); yield 0.3; k.play(V, 'stand', 0.1);
      } else if (stage === 3) {
        k.play(V, 'tell_G', 0.2, 0, 3); o.sfx('guard_up', { pitch: 0.5 }); yield 0.5;
        for (i = 0; i < 3; i++) { k.play(V, 'land', 0.25); k.shake(4 + i * 3); k.kick(0, 5 + i * 3, 0); o.sfx('hunt_step', { near: 3 }); o.sfx('land', { pitch: 0.6 - i * 0.1 }); k.hold(0.05); k.hop(P, P.x, 5 + i * 5, 0.2); k.scar(V.x + e * (20 + i * 30), 40, e); yield 0.36 - i * 0.06; }
        yield* breaks(); back(e); yield 0.5; k.face(P); k.play(V, 'stand', 0.1); yield 0.4;
      } else if (stage === 4) {
        k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'catch', 0.3); o.sfx('string', { pitch: 0.4 }); yield 0.5;
        for (i = 0; i < 3; i++) { k.play(V, 'hurl', 0.2); k.go(P, P.x - e * 15, 0.12, k.eIn); k.play(P, 'skid', 0.2); P.flip = e > 0; P.skid = 0.2; o.sfx('string', { pitch: 0.5 + i * 0.12 }); o.sfx('clank', { pitch: 0.7 }); k.shake(3 + i); k.hold(0.04); yield 0.34; } k.play(P, 'tell_S', 0.1, 0, 3); yield 0.6; k.play(V, 'stand', 0.1);
      } else if (stage === 5) {
        k.play(V, 'sprint'); k.play(P, 'sprint'); k.face(P); V.flip = e > 0; frame(); for (i = 0; i < 5; i++) { o.sfx('step', { pitch: 1 + (i & 1) * 0.2 }); yield 0.14; }
        k.play(V, 'skid', 0.2); k.play(P, 'skid', 0.2); o.sfx('hunt_silence', {}); yield 0.4; k.play(V, 'turnaway', 0.2, 0, 1); k.face(V); k.play(P, 'turnaway', 0.3, 0, 1); yield 0.5; k.play(own(), 'stalk', 0.05);
        for (i = 0; i < 3; i++) { ownWas = ownAt; ownAt = Math.max(1, ownAt - 0.7); ownT = 0; frame(); yield 0.3; o.sfx('hunt_step', { near: 1 + i }); k.shake(2 + i); yield 0.12; } k.face(P); k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'stand', 0.1); yield 0.3;      // the steps you have run from are behind you, and he hears them, too
      } else {
        yield* room(e, 40); k.play(V, 'leap', 0.1); k.lift(V, -90, 0.3, k.eOut); k.go(V, P.x + e * 70, 0.44, k.eIO); o.sfx('whoosh_f', { pitch: 0.6 }); yield 0.3; k.lift(V, 0, 0.12, k.eIn); yield 0.13; V.y = 0; k.play(V, 'land', 0.3);
        k.shake(9); k.kick(0, 10, 0); k.hold(0.14); o.sfx('land', { pitch: 0.35 }); o.sfx('glass_storm', { pitch: 0.5 }); if (k.hit.slabs) { k.hit.slabs(V.x, 1, 1.8); k.hit.slabs(V.x, -1, 1.8); } k.scar(V.x - 30, 80, e); k.puff(V.x, 50, true); k.puff(V.x, -50, true); yield 0.7;      // from now on the way out is the way you came
        k.face(P); k.play(V, 'stand', 0.1); yield 0.9;
      }
      k.cam.fast = 6; settle(h.gap, 0.4); yield 0.42;
    };

    // ---------------------------------------------------------------- here it ends
    // win: you have him, and the three buttons ask once more; the picture of the answer stays under the last words. Somebody who has said how (tools/preview.js) begins it again; else the run goes its way
    api.over = function* (win) {
      var m = 'S', L7 = st.huntLast; gap3 = null; ownAt = 3;
      if (win) {
        if (R.Audio) R.Audio.music(null, 0.15); o.wide(true); S.tapped = false; yield* st.quick(L7.caught());
        if (o.choose) { o.wide(false); m = yield* o.choose(); o.wide(true); if (R.Hunt7.ending) R.Hunt7.ending(o.run || (R.Game && R.Game.run), m); }
        S.tapped = false; yield* st.quick(L7.last(m));
      } else yield 0.5;
      if (!win && !R.Hunt7.again) return;
      end = { t: 0, win: win, l: win ? T.ends[m] || T.ends.S : lost === 'own' || !lost && chase() ? T.endOwn : lost === 'pin' ? T.endPin : [T.endLost[0], T.endLost[1][lost] || T.endLost[1].lost] }; yield 0.8; S.tapped = false; yield function () { return S.tapped; };
      if (!R.Hunt7.again) { end = null; return; }
      R.Hunt7.again(); yield function () { return false; };
    };

    // ---------------------------------------------------------------- every frame
    api.update = function (dt) {
      var h = view(); clock += dt; ownT += dt; if (gap3 && h) gap3.t += dt; if (blade) blade.t += dt; if (end) end.t += dt; if (!h) return;
      if (R.Audio && R.Audio.prowl) R.Audio.prowl(h.chase ? Math.max(1, 4 - h.own) : [3, 2, 1, 1, 0][Math.min(h.gap, 4)]);      // how full the riff is
      st.behind = h.stage === 3 && gap3 || h.chase ? behind : null; st.front = h.stage === 4 || blade ? front : null; if (h.chase && OWN) k.step(OWN, dt); if (!S.input) return;
      if (h.near) { if ((beatT -= dt) <= 0) { beatT = h.gap ? 1.15 : 0.8; o.sfx('hunt_heart', { rate: h.gap ? 0.5 : 1 }); k.punch(h.gap ? 0.012 : 0.03); moved ^= 1; } }
    };
    api.heat = function () { var h = view(); return h.chase ? [3, 3, 2, 1, 0][h.own] : [3, 2, 1, 1, 0, 0][h.gap]; };
    // The road between you, and one line about what can be known this turn
    api.strip = function (g, y) {
      var h = view(), hex = R.Pal.hex, i, x, w = 24, X = function (n) { return 148 - n * w; }, t, c;
      if (S.input) side();
      function f(col, x, y, w, h) { g.fillStyle = hex[col]; g.fillRect(mir ? 180 - x - w : x, y, w, h); }
      function at(x) { return mir ? 180 - x : x; }
      function says(t, col) { f(1, 0, y, 180, 10); if (S.input) R.Font.draw(g, t, 90, y, col, C2); y += t ? 10 : 9; }
      f(1, 0, y, 180, 34);
      if (h.chase) {                             // you in the middle, he in front of you, yourself behind you
        w = 18; for (i = -h.ownMax; i <= h.max; i++) f(i > 0 && i <= R.Hunt7.TUNE.NEAR ? 21 : i < 0 && -i <= 1 ? 19 : 5, 90 + i * w - 7, y + 13, 14, 2);
        f(28, 88, y + 5, 5, 8); f(10, 89, y + 2, 3, 3); c = Math.floor(S.clock * 4) & 1;
        if (S.input) for (i = 1; i <= h.step && h.own - i >= 0; i++) { x = 90 - (h.own - i) * w; f(8, x - 1, y + 7, 3, 3); }      // where its next steps go
        x = 90 + h.gap * w + (h.gap ? 0 : 8); f(1, x - 4, y, 9, 13); f(19, x - 3, y + 6, 7, 7); f(10, x - 2, y + 1, 5, 5);
        x = 90 - h.own * w; f(1, x - 4, y, 9, 13); f(h.beating && c ? 23 : 28, x - 2, y + 5, 5, 8); f(10, x - 1, y + 2, 3, 3); f(23, x - 4, y + 3, 1, 6); f(23, x + 4, y + 3, 1, 6);      // the blades on its back
        R.Font.draw(g, T.behind(h.own), at(34), y + 16, h.beating ? 19 : 9, C2); R.Font.draw(g, T.ahead(h.gap), at(146), y + 16, h.near ? 21 : 9, C2); y += 25;      // three lines at the most: the plate over its head says what it will not do
        says(h.near ? h.likely ? T.likely(WORD[h.likely], Math.round(h.often * 10)) : T.blind : S.tell ? T.truth(Math.round(h.truth * 10)) : '', h.near ? 21 : 9); if (h.struck) says(T.struck(h.struck), MCOL.S); if (h.beating) says(h.tie ? T.lastTie : T.last, 19);
        return y;
      }
      for (i = 0; i <= h.max; i++) f(i <= R.Hunt7.TUNE.NEAR ? 19 : 5, X(i) - 10, y + 13, 20, 2);
      if (h.max < R.Hunt7.TUNE.MAX) { f(23, X(h.max) - 14, y + 2, 2, 14); }
      f(28, 163, y + 5, 5, 8); f(10, 164, y + 2, 3, 3); if (!h.near) R.Font.draw(g, T.you, at(165), y + 16, 28, C2);
      if (S.input) for (i = 1; i <= h.step && h.gap - i >= 0; i++) { x = X(h.gap - i); f(8, x - 1, y + 7, 3, 3); }      // where his next steps go
      x = X(h.gap); c = Math.floor(S.clock * 4) & 1; f(1, x - 5, y, 11, 13); f(h.near && c ? 23 : 19, x - 3, y + 6, 7, 7); f(10, x - 2, y + 1, 5, 5); f(1, x - 1, y + 3, 1, 1); f(1, x + 1, y + 3, 1, 1);
      R.Font.draw(g, h.near ? T.steps(h.gap) + '. ' + T.tie(h.tie ? 0 : h.graze) : T.steps(h.gap), h.near ? 90 : at(x), y + 16, h.near ? 19 : 9, C2); y += 25;
      if (h.near && !h.forced && h.stage === 1) says(h.no ? T.shadow(WORD[h.no]) : T.blind, 23);      // later the plate over its head says it alone: three lines at the most
      if (h.forced) says(T.hand(0), 23);
      if (h.near || h.forced) says(h.likely ? T.likely(WORD[h.likely], Math.round(h.often * 10)) : T.blind, 21); else says(S.tell ? T.truth(Math.round(h.truth * 10)) : '', 9);
      if (h.left !== null && !h.forced) says(T.hand(h.left), h.left > 1 ? 9 : 23);      // stage 4: the turns your hand still gives you
      if (h.struck) says(T.struck(h.struck), MCOL.S);      // what he remembers of you: until you get away
      return y;
    };
    api.plate = function () { var h = view(); return h.forced ? T.waits : h.no ? T.not(WORD[h.no]) : null; };
    // What each button does: a Strike hurts, a Guard and a Feint get you away; and how many steps are between you after it
    api.tag = function (m, q, w, l) {
      var h = view(), n = m !== 'S'; q.hot = false; if (h.near && !w) { q.hit = ''; q.tag = T.cannot; q.col = 9; q.skull = false; return; } if (!w || w.over === 'p') { q.hot = !!w; return; }
      q.tag = !h.chase ? T.steps(h.to[m]) : m === 'G' ? T.behind(h.ownTo.G) : T.ahead(h.to[m]); q.col = MCOL[m]; if (n || h.chase && !h.near) { q.hit = h.chase ? m === 'G' ? T.push : h.near ? T.fools : T.closer : h.to[m] > R.Hunt7.TUNE.NEAR ? T.away : T.dodge; q.c = MCOL[m]; }
    };
    api.drawEnd = function (g) {
      if (!end) return; var y = end.win ? Math.min(290, E.H - 72) : Math.min(172, L.bandY - 66), top = y, i, l, hex = R.Pal.hex, j; g.fillStyle = hex[1]; g.fillRect(0, y - 11, 180, 80); g.fillStyle = hex[19]; g.fillRect(0, y - 11, 180, 1);
      R.Font.draw(g, end.l[0], 90, y, 23, { align: 'center', scale: 2 }); y += 24; l = R.Font.wrap(end.l[1], 160); for (j = 0; j < l.length; j++) R.Font.draw(g, l[j], 90, y + j * 10, 10, C2);
      if (Math.floor(end.t * 2) & 1) R.Font.draw(g, R.Hunt7.again ? T.again : 'TAP', 90, top + 52, 21, C2);
    };
    return api;
  }
  R.Hunt7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
