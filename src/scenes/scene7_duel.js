// SHOW ME MY RIVAL - the champion's duel on the screen (rules: src/game/duel7.js). A scene of its own beside 'duel': nothing in the game leads here
// but run.duel7 (duel.js) and R.Duel7Scene.go(at), which begins at any of its moments:
//   'enter' his entrance   'duel' the first exchange   'fall_r' he is down, and you choose   'fall_p' you are down, he gives it back ({ cut: true }: he cuts)
//   'kill_S' 'kill_G' 'kill_F' his finishing blows   'kill_cut' the one for somebody who cut him   'last' your last blow, and three ways to end it
//   'end_S' 'end_G' 'end_F' each of those at once   'alone' the end for somebody who cut him
// The pieces are drawn by scene7_duel_open, _blows, _fall, _kill and _end.js. Each is R.Duel7<Name>(d) and returns generators; d is made in enter() below.
(function (R) {
  'use strict';
  var E, S = null, L, W3 = [4, 62, 120], MOVES = ['S', 'G', 'F'], NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, MCOL = { S: 19, G: 28, F: 30 }, C2 = { align: 'center' }, RT = { align: 'right' }, MIND = null, TOLD = {};      // he remembers you from duel to duel, and a rule is explained once
  function hex(i) { return R.Pal.hex[i]; }
  function sfx(n, o) { if (R.Audio) R.Audio.sfx(n, o); }
  function box(g, c, x, y, w, h) { g.fillStyle = hex(c); g.fillRect(x, y, w, h); }

  // ---------------------------------------------------------------- what the pieces are given
  function context() {
    var st = R.Stage.create({ sfx: sfx, getArena: function () { var w = S.wide > 0; AR.y = w ? 0 : L.arenaY; AR.h = w ? E.H : L.arenaH; return AR; },
      getFloorY: function () { var w = S.wide; return w > 0 ? L.floorY + Math.round(Math.max(0, E.H - 100 - L.floorY) * w * w * (3 - 2 * w)) : L.floorY; } });
    var karma = { trust: 0, step: 0, broken: null, snap: true }, d = {
      st: st, k: st.kit, P: st.p, V: st.r, cam: st.kit.cam, karma: karma, sfx: sfx, duel: S.duel,
      wide: function (on) { S.wideTo = on ? 1 : 0; },                                  // the whole screen for the picture, no bars
      line: function (t, sec, col) { S.line = { t: t, life: sec || 2, col: col || 10 }; },      // one short line under the picture; it must be literally true
      word: function (t, col) { S.word = { t: t, life: 1.1, col: col || 10 }; },
      buzz: function (n) { E.buzz(n); }, music: function (n, f) { if (R.Audio) R.Audio.music(n, f); }, flash: function (c, s) { E.flash(c, s); }
    };
    st.setAct(9, { souls: 40, who: 'k9', karma: karma, k: 0 }); if (R.Art.way7) R.Art.way7.step = 0;      // the first field; karma.step is then only his guard (body7_9.js)
    return d;
  }
  var AR = { y: 0, h: 0 };
  function light() {      // never more than first light: the sunrise belongs to the end
    var d = S.duel; S.d.karma.trust = (2 * d.max - d.hp.p - d.hp.r) / (2 * d.max) * 0.62; if (d.cut) { S.d.karma.trust = S.stop; S.d.karma.broken = 1.9; }
  }      // every blow brings the day nearer; a cut stops it where it is
  function hurt(l) { S.shown[l] = S.duel.hp[l]; S.num.push({ l: l, n: S.lastN, t: 0 }); light(); E.buzz(l === 'p' ? [30, 30, 60] : 20); }

  // ---------------------------------------------------------------- the way through it
  function* ask(opts, say) {      // opts: { S: label, G: label ... }: which buttons there are. The game waits
    S.ask = opts; S.say = say || ''; S.choice = null; S.press = null; S.from = Math.max(S.clock + 0.12, S.lastTap + 0.6); yield function () { return S.choice !== null; }; var m = S.choice; S.ask = null; S.say = ''; sfx('select'); return m;
  }
  function* scene(gen, id) { S.skips = 0; S.cine = id; yield* S.d.st.quick(gen); S.cine = null; S.skips = 0; }
  function held() { ['p', 'r'].forEach(function (w) { var c = S.R.carries(S.duel, w), a = w === 'p' ? S.d.P : S.d.V; a.held7 = c && { m: c.m, step: c.step }; S.car[w] = c; }); }
  function once(key, t) { if (S.told[key]) return ''; S.told[key] = 1; return t; }
  function* exchange() {
    var d = S.duel, m, r, say, was, me = S.R.carries(d, 'p'), he = S.R.carries(d, 'r'), no, w, l;
    S.d.wide(false); if (!d.n && !S.told.go) { S.told.go = 1; yield* S.p.blows.raise(); }
    S.phase = 'choose'; S.R.seal(d, Math.random); no = S.R.oath(d); yield* S.p.blows.tell(me && me.m, he && he.m); S.d.st.breathe(true);
    say = no ? 'HE WILL NOT ' + NAME[no] + ' NOW' : !d.n ? once('a', 'WHAT LANDS CHANGES HANDS') : he ? once('b', 'HIS ' + NAME[he.m] + ' HITS ' + he.n + ' AND WINS TIES') : me ? once('c', 'YOUR ' + NAME[me.m] + ' HITS ' + me.n + ' AND WINS TIES') : '';
    if (!say && Math.min(d.hp.p, d.hp.r) < d.max * 0.7 && !(d.fell.p || d.fell.r)) say = once('d', 'AT ' + S.R.TUNE.HALF + ' EACH OF YOU FALLS, ONCE');
    S.no = no; m = yield* ask({ S: NAME.S, G: NAME.G, F: NAME.F }, say); S.no = null; S.d.st.breathe(false); S.phase = 'blow';
    r = S.R.play(d, m); S.lastN = r.took; S.last = r; w = r.winner === 'p'; l = S.R.carries(d, w ? 'r' : 'p');
    S.d.word(r.clash ? 'TIE: NOTHING LANDS' : (w ? 'YOUR ' : 'HIS ') + NAME[w ? r.pm : r.rm] + (r.tie ? ' WINS THE TIE' : ' BEATS ' + NAME[w ? r.rm : r.pm]), r.clash ? 9 : w ? 21 : 19);
    yield* scene(S.p.blows.blow(r, function () { held(); if (r.winner) hurt(w ? 'r' : 'p'); }), 'blow'); held(); sync();
    if (r.repaid) S.d.line('HE HAS GIVEN YOUR CUT BACK', 2, 19); else if (r.step === 3) S.d.line('THE 10 BROKE. NOBODY HAS IT', 2, 10); else if (r.winner && l) S.d.line((w ? 'IT IS HIS NOW: ' : 'IT IS YOURS NOW: ') + l.n + ((was = w ? he : me) && was.m !== l.m ? ', FOR THE ' + was.n : ''), 1.8, w ? 19 : 28);
    if (r.fell) yield* fall(r.fell);
  }
  function clear() { S.word = S.line = null; S.num.length = 0; }
  function sync() { S.shown.p = S.duel.hp.p; S.shown.r = S.duel.hp.r; light(); }
  function* fall(who) {
    var d = S.duel, m, cut; S.phase = 'fall'; S.d.wide(true); clear(); S.d.word(who === 'p' ? 'YOU FALL' : 'HE FALLS', who === 'p' ? 19 : 21); yield* scene(S.p.fall.down(who), 'down');
    if (who === 'r') { m = yield* ask({ S: 'CUT HIM', G: 'GIVE IT BACK' }, d.fell.p ? 'HE GAVE YOU YOURS' : 'HE WILL DO THE SAME TO YOU'); } else m = null;
    S.stop = S.d.karma.trust; S.lastN = S.R.TUNE.CUT; cut = S.R.answer(d, m); held();
    yield* scene(cut ? S.p.fall.cut(who, function () { hurt(who); }) : S.p.fall.give(who), cut ? 'cut' : 'give'); sync(); S.d.wide(false); yield 0.4;
  }
  function* lost(m) { S.phase = 'kill'; clear(); S.d.wide(true); yield* scene(S.p.kill.kill(m, !!S.duel.cut), 'kill'); S.over = { l: 'AGAIN.', t: 0 }; if (S.duel.given >= 15) S.over.sub = 'BLOWS YOU GAVE HIM TOOK ' + S.duel.given + ' OF ' + S.duel.max; }
  function* won(m) {
    S.phase = 'end'; clear(); S.d.wide(true);
    if (S.duel.cut) { yield* scene(S.p.end.alone(), 'alone'); S.over = { l: 'YOU WON.', t: 0 }; return; }
    yield* scene(S.p.end.stop(), 'stop'); if (!m) m = yield* ask({ S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, 'YOUR LAST BLOW'); yield* scene(S.p.end.end(m), 'end_' + m); S.over = { l: { S: 'IT LANDED.', G: 'OPEN HAND.', F: 'IT PASSED HIM.' }[m], t: 0 };
  }
  function* flow(at, o) {
    var d = S.duel, T = S.R.TUNE, k = at.split('_');
    if (k[0] === 'kill' && k[1] !== 'cut' || at === 'last' || k[0] === 'end') { S.d.karma.step = 2; S.d.V.open7 = 7; }      // he threw it off when he got his sword back
    yield 0.1; S.d.karma.snap = false;
    if (at === 'enter') { S.d.wide(true); yield* scene(S.p.open.enter(), 'enter'); S.d.wide(false); }
    else if (k[0] === 'fall') { d.hp[k[1]] = T.HALF; d.hp[k[1] === 'p' ? 'r' : 'p'] = T.HALF + 7; d.fell[k[1]] = true; d.down = k[1]; if (o.cut) { d.cut = d.owes = true; d.fell.r = true; } sync(); yield* S.p.open.stand(); yield* fall(k[1]); }
    else if (k[0] === 'kill') { d.hp.p = 0; d.hp.r = 9; d.fell.p = d.fell.r = true; d.cut = k[1] === 'cut'; d.over = 'r'; S.stop = 0.4; sync(); yield* S.p.open.stand(); yield* lost(k[1] === 'cut' ? 'S' : k[1]); }
    else if (at === 'last' || k[0] === 'end' || at === 'alone') { d.hp.r = 0; d.hp.p = 6; d.fell.p = d.fell.r = true; d.cut = at === 'alone'; d.over = 'p'; S.stop = 0.4; sync(); yield* S.p.open.stand(); yield* won(k[0] === 'end' ? k[1] : null); }
    else yield* S.p.open.stand();
    while (!d.over) yield* exchange();
    if (!S.over) { if (d.over === 'r') yield* lost(S.last.rm); else yield* won(); }
    yield 0.9; S.tapped = false; yield function () { return S.tapped; };
    if (d.over === 'r') R.Duel7Scene.go('duel'); else if (R.Duel7Scene.done) R.Duel7Scene.done(); else E.go('title', null, 0.6);
  }

  // ---------------------------------------------------------------- the picture around the picture
  function hud(g) {
    var y = L.hudY, d = S.duel, l, x, w = 76, n, q;
    box(g, 2, 0, 0, 180, y + 33); box(g, 5, 0, y + 33, 180, 1);
    ['p', 'r'].forEach(function (s) {
      x = s === 'p' ? 4 : 100; n = Math.round(w * S.shown[s] / d.max); l = Math.round(w * S.lag[s] / d.max); q = s === 'p';
      box(g, 1, x - 1, y + 4, w + 2, 9); box(g, 4, x, y + 5, w, 7); box(g, 23, q ? x : x + w - l, y + 5, l, 7); box(g, q ? 28 : 19, q ? x : x + w - n, y + 5, n, 7);
      if (!d.fell[s]) box(g, 10, x + w / 2 - 1, y + 3, 1, 11);                         // here he, or you, will fall
      R.Font.draw(g, (q ? 'YOU ' : 'HIM ') + S.shown[s], q ? 4 : 176, y + 17, 10, q ? null : RT);
    });
    if (S.phase === 'choose' && S.ask && S.d.P.x > S.d.V.x) { x = S.d.st.screenX(S.d.P); R.Font.draw(g, 'YOU', x, Math.round(S.d.st.headY(S.d.P)) - 6, 28, { align: 'center', shadow: 1 }); }      // they have changed sides, the bars have not
    // what each carries: its sign and what it hits for
    ['p', 'r'].forEach(function (s) { var c = S.car[s]; x = s === 'p' ? 62 : 106; if (!c) return; box(g, MCOL[c.m], x, y + 15, 12, 12); box(g, 3, x + 1, y + 16, 10, 10); R.Art.sprite(g, 'mini_' + c.m, x + 2, y + 17); R.Font.draw(g, '' + c.n, s === 'p' ? x + 15 : x - 3, y + 18, 22, s === 'p' ? null : RT); });
  }
  function buttons(g) {
    var i, m, x, b = {}, two = S.ask && !S.ask.F, y = L.btnY, q; b.icon = 'S';
    for (i = 0; i < 3; i++) {
      m = MOVES[i]; if (S.wide > 0 && (!S.ask || !S.ask[m])) continue; if (two && S.phase === 'fall' && i > 1) continue;
      x = two && S.phase === 'fall' ? 4 + i * 88 : W3[i]; q = two && S.phase === 'fall' ? 84 : 56;
      b.icon = m; b.accent = MCOL[m]; b.disabled = !S.ask || !S.ask[m] || S.clock < S.from; b.pressed = S.press === m; b.foot = true; b.glow = false;
      R.UI.button(g, x, y, q, L.btnH, S.ask && S.ask[m] || NAME[m], b);
      if (S.phase === 'choose' && S.ask) { q = S.R.look(S.duel, m); R.Font.draw(g, '+' + q.win, x + 16, y + 39, q.win ? 28 : 7, C2); R.Font.draw(g, '-' + q.lose, x + 40, y + 39, 19, C2); if (S.car.p && S.car.p.m === m) box(g, 22, x + 2, y + 2, 52, 1); }
      else if (S.phase === 'fall' && S.ask) R.Font.draw(g, m === 'S' ? 'HE LOSES ' + S.R.TUNE.CUT : 'HE STANDS UP', x + 42, y + 39, m === 'S' ? 19 : 28, C2);
    }
  }
  function at(x, y) {
    if (!S.ask || S.clock < S.from || y < L.btnY - 2) return null; var two = S.phase === 'fall', i;
    for (i = 0; i < 3; i++) if (S.ask[MOVES[i]] && x >= (two ? i * 90 : i * 60) && x < (two ? (i + 1) * 90 : (i + 1) * 60)) return MOVES[i]; return null;
  }
  function plate(g, t, y, col, scale) { var l = R.Font.wrap(t, 168, scale), i, w = 0; for (i = 0; i < l.length; i++) w = Math.max(w, R.Font.width(l[i], scale || 1)); box(g, 1, Math.round(88 - w / 2), y - 4, w + 5, l.length * 10 * (scale || 1) + 5); for (i = 0; i < l.length; i++) R.Font.draw(g, l[i], 90, y + i * 10 * (scale || 1), col, { align: 'center', scale: scale || 1 }); }

  var scene7 = {
    enter: function (a) {
      E = R.Engine; L = E.lay; a = a || {}; R.Duel7Scene.last = a;
      S = { R: R.Duel7, duel: R.Duel7.start(MIND || (MIND = R.Duel7.mind())), car: {}, told: TOLD, no: null, clock: 0, wide: a.at === 'enter' ? 1 : 0, wideTo: 0, line: null, word: null, ask: null, say: '', choice: null, press: null, phase: '', shown: { p: 0, r: 0 }, lag: { p: 0, r: 0 }, num: [], lastN: 0, last: null, stop: 0, over: null, cine: null, skips: 0, tapped: false, from: 0, lastTap: -9 };
      S.shown.p = S.shown.r = S.lag.p = S.lag.r = S.duel.max; S.wideTo = S.wide; S.d = context();
      S.p = { open: R.Duel7Open(S.d), blows: R.Duel7Blows(S.d), fall: R.Duel7Fall(S.d), kill: R.Duel7Kill(S.d), end: R.Duel7End(S.d) };
      if (R.Audio) R.Audio.music('altar1', 1); E.co(function* () { yield* flow(a.at || 'enter', a); });
    },
    exit: function () { E.timeScale = 1; if (R.Art.way7) R.Art.way7.step = null; S = null; },
    update: function (dt) {
      if (!S) return; var i, s, st = S.d.st; S.clock += dt; L = E.lay;
      if (S.wide !== S.wideTo) S.wide = S.wideTo > S.wide ? Math.min(1, S.wide + dt * 3) : Math.max(0, S.wide - dt * 3);
      st.update(S.ask && S.phase === 'choose' ? dt * st.BREATH : dt);
      for (i = 0; i < 2; i++) { s = i ? 'p' : 'r'; if (S.lag[s] > S.shown[s]) S.lag[s] = Math.max(S.shown[s], S.lag[s] - dt * 7); else S.lag[s] = S.shown[s]; }
      if (S.line && (S.line.life -= dt) <= 0) S.line = null; if (S.word && (S.word.life -= dt) <= 0) S.word = null; if (S.over) S.over.t += dt;
      for (i = S.num.length - 1; i >= 0; i--) if ((S.num[i].t += dt) > 0.9) S.num.splice(i, 1);
    },
    draw: function (g) {
      if (!S) return; var i, n, y, st = S.d.st, w = S.wide > 0; if (!w) box(g, 2, 0, 0, 180, E.H);
      st.draw(g);
      if (!w) { hud(g); box(g, 2, 0, L.bandY, 180, E.H - L.bandY); box(g, 5, 0, L.bandY, 180, 1); }
      if (!w || S.ask) buttons(g);
      for (i = 0; i < S.num.length; i++) { n = S.num[i]; y = Math.round(st.headY(n.l === 'p' ? S.d.P : S.d.V) - n.t * 14); R.Font.draw(g, '-' + n.n, st.screenX(n.l === 'p' ? S.d.P : S.d.V), y, n.l === 'p' ? 19 : 22, { align: 'center', scale: 2, shadow: 1 }); }
      y = w ? L.btnY - 26 : L.bandY + 10;
      if (S.say) plate(g, S.say, y, 21); else if (S.word) plate(g, S.word.t, w && S.phase === 'fall' ? Math.round(E.H * 0.2) : y, S.word.col); else if (S.line) plate(g, S.line.t, w ? Math.round(E.H * 0.2) : y, S.line.col);
      if (S.cine && S.skips === 1) plate(g, 'TAP AGAIN TO SKIP', E.H - 16, 7);
      if (S.over) { plate(g, S.over.l, Math.round(E.H * 0.2), 10, 2); if (S.over.sub) plate(g, S.over.sub, Math.round(E.H * 0.2) + 30, 10); if (S.over.t > 0.9) plate(g, S.duel.over === 'r' ? 'TAP: ONCE MORE' : 'TAP', E.H - 24, 21); }
    },
    down: function (x, y) {
      if (!S) return; S.tapped = true; if (S.ask && S.clock < S.from) { S.from = S.clock + 0.6; return; } if (S.cine && S.cine !== 'blow') S.lastTap = S.clock; var m = at(x, y); if (m) { S.press = m; sfx('tick'); return; }
      if (S.d.st.long && S.cine) { if (S.cine === 'blow' || ++S.skips > 1) S.d.st.skip = true; }
    },
    up: function (x, y) { if (!S || !S.press) return; if (at(x, y) === S.press && S.choice === null) S.choice = S.press; S.press = null; },
    key: function (k) {
      if (!S) return; k = String(k).toLowerCase(); var m = k === '1' || k === 's' ? 'S' : k === '2' || k === 'g' ? 'G' : k === '3' || k === 'f' ? 'F' : null;
      if (S.ask) { if (m && S.ask[m] && S.choice === null && S.clock >= S.from) S.choice = m; return; } if (S.cine && S.cine !== 'blow') S.lastTap = S.clock; S.tapped = true; if (S.d.st.long && S.cine && (S.cine === 'blow' || ++S.skips > 1)) S.d.st.skip = true;
    },
    back: function () { if (S) E.go('title', null, 0.4); },
    // for tests and films: only what a player can see, and which piece is playing
    peek: function () { return S ? { input: !!S.ask && S.choice === null && S.clock >= S.from, ask: S.ask, phase: S.phase, cine: S.cine, hp: { p: S.shown.p, r: S.shown.r }, held: S.car, no: S.no, say: S.say, over: S.over ? S.over.l : null, st: S.d.st } : null; }
  };
  R.Duel7Scene = { go: function (at, o) { o = o || {}; o.at = at || 'enter'; R.Engine.go('duel7', o, 0); }, peek: scene7.peek, done: null };
  R.Engine.scene('duel7', scene7);
})(globalThis.RIVAL = globalThis.RIVAL || {});
