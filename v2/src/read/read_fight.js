// SHOW ME MY RIVAL 2.0 - prototype "Know him": the fight on the detailed stage. E.go('rfight', { man, lesson: bool, slow: bool, done(result) })
// One exchange: he stands ('knew'), his body gives a blow away ('saw'), the blade comes ('late'). You may answer in any of the three, once. The rule is read.rule.js; time lives here.
(function (R) {
  'use strict';
  var Q = R.Read, U, E, sc, k, P, V, PI = Math.PI, MID = 200;
  var GAP = [84, 68, 54, 36], STILL = [1.15, 1.05, 1, 2], BODY = [1.3, 1.15, 1, 0], FALL = [0.62, 0.58, 0.52, 0.46];      // by how close he stands. Seconds
  var HIS = { S: 'strike', G: 'guard', F: 'feint' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n) { try { R.Audio.music(n, 0.8); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (E.buzz) E.buzz(a); } catch (e) { /* no motor */ } }
  function say(s, c) { sc.line = s; sc.lineC = c || 0; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function centre() { var c = (P.x + V.x) / 2; return clamp(c + clamp(MID - c, -26, 26), MID - 18, MID + 14); }      // never far from the windows: his black body needs the light behind it

  // They come back to where a blow can begin
  function stand(t) {
    var m = centre(), g = GAP[sc.F.near] / 2; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.flip = false; V.flip = true;
    k.play(P, 'idle', 0); k.play(V, sc.way, 0); if (Math.abs(P.x - (m - g)) > 3) { k.play(P, 'walk'); k.go(P, m - g, t, k.eIO); } if (Math.abs(V.x - (m + g)) > 3) { k.play(V, 'walk'); k.go(V, m + g, t, k.eIO); }
    look([1.5, 1.62, 1.8, 2.9][sc.F.near], m + (sc.F.near === 3 ? 4 : 9));
  }
  // the walk ends where it was going, not later
  function* ready(t) { yield t; if (P.clip === 'walk') k.play(P, 'idle', 0); if (V.clip === 'walk') k.play(V, sc.way, 0); }
  function look(z, x) { var c = sc.stage.st.cam; c.zf = z; c.hold = x; c.fast = 7; }
  // waits t seconds or until you answer. true: you did
  function* open(win, t) { var end = E.time + t; sc.win = win; while (E.time < end && !sc.chosen) yield 0; sc.win = sc.chosen ? sc.win : null; return !!sc.chosen; }

  // ------------------------------------------------------------------ what a blow looks like
  function contact(L, d, v, dmg) {
    L.white = 50; L.hurt = 0.2; k.hold(0.06 + 0.05 * v); k.shake(2 + 4 * v); k.kick(d * (4 + 4 * v), 2); k.punch(0.1 + 0.2 * v); k.spark(L.x - d * 5, -30, 10 + 12 * v | 0, d > 0 ? -0.3 : PI + 0.3, 1.4, 280, 23, 21); if (dmg) k.blood(L.x, -28, 4 + dmg * 2, d > 0 ? -0.35 : PI + 0.35);
    if (v > 0.9) k.impact(1, 1, d > 0 ? 10 : 19, 18); sfx('hit', 1.05 - 0.4 * v, 0.8 + 0.2 * v); if (v > 0.9) sfx('deathblow', 0.9, 0.7); buzz(d > 0 ? [14] : [40]);
  }
  function show() { sc.view = { p: sc.F.p, r: sc.F.r }; }
  // Your cut lands. deep: you answered before he had moved
  function* yours(res) {
    var deep = res.when === 'knew', a = res.k, lead = deep ? 0.13 : 0.16;
    if (deep) { k.play(V, Q.clip(res.show, res.marks), 0); yield 0.2; }                       // what he had begun is always shown, or you could learn nothing from it
    k.cut(V, HIS[res.real], lead + 0.1);
    if (a === 'G') { k.cut(P, 'parry', 0); k.go(P, V.x - 40, lead, k.eOut); yield lead; k.spark(V.x - 22, -38, 14, -PI / 2, 2.6, 240, 23, 22); k.hold(0.05); k.shake(2); sfx('parry'); sfx('clang', 0.9, 0.7); V.hurt = 0.05; k.cut(P, 'pommel', 0.1); k.go(P, V.x - 33, 0.1, k.eIn); yield 0.1; }
    else if (a === 'F') { k.cut(P, 'spincut', lead + 0.06); k.go(P, V.x - 32, lead, k.eOut); sfx('whoosh_f'); yield lead + 0.06; }
    else { k.cut(P, 'strike', lead); k.go(P, V.x - 32, lead, k.eIn); sfx('whoosh_s'); yield lead; }
    sc.stage.st.top = 'p'; show(); contact(V, 1, deep ? 1 : 0.55, res.dmg); k.halt(V);
    if (deep) { V.trail = 0.4; k.play(V, 'launch', 0.3); k.hop(V, V.x + 54, 20, 0.4); V.land = 'land'; sfx('cut_big', 1, 0.8); } else { k.play(V, 'hit', 0.3, 1, 2); k.go(V, V.x + 30, 0.34, k.eOut); V.skid = 0.4; }
    look(1.3, (P.x + V.x) / 2 + 14); yield deep ? 0.6 : 0.42; k.play(P, 'idle', 0);
  }
  function* aside(res) {
    var lead = 0.1; k.cut(V, HIS[res.real], lead); k.cut(P, res.k === 'F' ? 'feint' : 'parry', res.k === 'F' ? lead : 0); yield lead; sc.stage.st.top = 'p';
    k.spark((P.x + V.x) / 2, -34, 16, -PI / 2, 3, 240, 23, 22); k.hold(0.04); k.shake(2); k.go(P, P.x - 12, 0.24, k.eOut); P.skid = 0.24; if (res.ev.indexOf('graze') >= 0) { show(); P.hurt = 0.12; k.blood(P.x, -30, 5, PI + 0.35); sfx('hit', 1.2, 0.6); } sfx('parry', 1.1); sfx('clash_g', 1, 0.6); yield 0.34;
    sfx('step', 0.5);
  }
  function* clash(res) {
    var lead = 0.14, m; if (res.when === 'knew') { k.play(V, Q.clip(res.show, res.marks), 0); yield 0.2; } k.cut(V, HIS[res.real], lead); k.cut(P, HIS[res.k], lead); k.go(P, V.x - 40, lead, k.eOut); yield lead;
    k.play(P, 'lock'); k.play(V, 'lock'); m = (P.x + V.x) / 2; k.spark(m, -36, 20, -PI / 2, 3, 260, 23, 22); k.hold(0.06); k.shake(4); sfx('clash', 0.9); look(1.9, m); yield 0.3; show(); P.hurt = 0.1; sfx('shove', 1, 0.8); sfx('hit', 1.2, 0.5); k.play(P, 'skid'); k.go(P, P.x - 26, 0.3, k.eOut); P.skid = 0.3; k.shake(3); yield 0.36;
  }
  function* his(res) {
    var lead = res.k ? 0.13 : 0; if (res.when === 'knew') { k.play(V, Q.clip(res.show, res.marks), 0); yield 0.24; }
    if (res.k) { k.cut(P, HIS[res.k], 0.2); k.cut(V, HIS[res.real], lead); }
    k.go(V, P.x + 34, Math.max(0.08, lead), k.eIn); sfx(res.real === 'F' ? 'whoosh_f' : 'whoosh_s', 0.8); yield Math.max(0.08, lead); sc.stage.st.top = 'r'; show(); contact(P, -1, res.dmg / 5, res.dmg); k.halt(P);
    if (res.dmg > 3) { k.play(P, 'launch', 0.3); P.trail = 0.3; k.hop(P, P.x - 48, 18, 0.38); P.land = 'tumble'; } else { k.play(P, 'hit', 0.3, 1, 2); k.go(P, P.x - 30, 0.34, k.eOut); P.skid = 0.4; }
    look(1.3, (P.x + V.x) / 2 - 10); yield 0.62; k.play(V, 'idle', 0);
  }

  // The moment he lied, once more and still: this is what you could have seen. In full the first times, then only said.
  function* again(res) {
    var full = sc.fooled++ < 2, i, m; if (res.when !== 'knew') sc.know.sign = true;
    if (res.when === 'knew') { sc.fooled--; say('HE LIED. YOU ANSWERED BEFORE IT COULD SHOW', 18); yield 1.3; return; }
    if (!full) { say(U.SIGN[sc.F.man.sign] + '. HE LIED', 18); yield 0.9; return; }
    sc.line = null; yield 0.25; stand(0.3); yield* ready(0.32); sfx('silence', 1, 0.7); sfx('mind', 1, 0.6); m = V.x; look(2, m - 10); k.play(V, Q.clip(res.show, [sc.F.man.sign]), 0); sc.ring = { sign: sc.F.man.sign, show: res.show, t: 0 }; sc.taps = 0;
    say('LOOK AGAIN. ' + U.SIGN[sc.F.man.sign] + '. HE WAS LYING.', 18); for (i = 0; i < 90 && !(sc.taps && i > 24); i++) { sc.ring.t += 1 / 30; yield 1 / 30; } sc.ring = null; sc.line = null;
  }

  function told(res) {
    var n = U.NAME, a = res.k && n[res.k], b = n[res.real];
    if (res.won === 'p') return res.when === 'late' ? res.ev.indexOf('graze') >= 0 ? 'TURNED ASIDE, BUT IT CUT YOU' : 'TURNED ASIDE. HE COMES CLOSER' : res.lie ? 'YOU SAW THROUGH IT' : res.when === 'knew' ? 'YOU KNEW HIM. ' + a + ' BEATS ' + b : a + ' BEATS ' + b + (res.near === 3 && !res.close && res.when === 'saw' && !sc.F.over ? '. NOW HE IS CLOSE' : '');
    if (res.ev.indexOf('clash') >= 0) return 'BOTH ' + b + '. HE IS STRONGER';
    return !res.k ? 'TOO LATE. IT WAS A ' + b : res.lie ? 'HE SHOWED ' + n[res.show] + ' AND THREW ' + b : b + ' BEATS ' + a + '. HE MEANT IT';
  }
  function learn(res) { var q = sc.know, set = sc.wasHurt ? q.second : q.first; if (Q.SITS.indexOf(res.sit) >= 0 && !set[res.sit]) set[res.sit] = res.show; if (res.won === 'p' && res.lie && res.when === 'saw') q.sign = true; }

  function* exchange() {
    var F = sc.F, s = (sc.o.slow ? 1.55 : 1) * (F.hurt ? 0.86 : 1), b, res, near = F.near, t0, clip, ans = false; stand(0.36); yield* ready(0.38); sc.chosen = sc.pressed = null; b = Q.begin(F); sc.wasHurt = F.hurt;
    t0 = E.time; sc.phase = 'still'; sc.sit = b.sit; sc.close = b.close; if (b.close) sfx('hunt_heart', 1, 0.8); ans = yield* open('knew', STILL[near] * (b.close ? 1 : [0.65, 1, 1.45][F.man.patience]) * s * (0.85 + 0.3 * F.draw()));
    if (!ans && !b.close) {
      clip = Q.clip(b.show, b.marks); sc.phase = 'body'; k.halt(V); k.play(V, clip, 0); sfx('draw', { S: 1.15, G: 0.8, F: 0.98 }[b.show], 0.45); ans = yield* open('saw', BODY[near] * s);
    }
    if (!ans) { sc.phase = 'blade'; k.cut(V, HIS[b.real], FALL[near] * s); sfx(b.real === 'F' ? 'whoosh_f' : 'swing', 0.8, 0.6); if (V.x - P.x > 40) k.go(V, P.x + 38, FALL[near] * s, k.eIn); ans = yield* open('late', FALL[near] * s);
    }
    res = Q.answer(F, sc.chosen, sc.win || 'late'); res.near = F.near; sc.win = null; sc.phase = 'over'; k.halt(P); k.halt(V); sc.log.push([F.n, b.sit, b.show, b.real, b.marks.join('+') || '-', res.k || '-', sc.chosen ? res.when : 'none', +(E.time - t0).toFixed(2), F.p, F.r]); learn(res);
    if (F.over && F.over === 'p' && res.won === 'p') { yield* last(res); return; }
    say(told(res), res.won === 'r' || res.won === null ? 18 : 0);
    if (res.won === 'p') yield* (res.when === 'late' ? aside : yours)(res); else if (res.won === 'r') yield* his(res); else yield* clash(res);
    if (res.ev.indexOf('fooled') >= 0 && !F.over) yield* again(res); else yield 0.22;
    if (F.over) { yield* lost(); return; }
    if (res.ev.indexOf('hurt') >= 0) { stand(0.5); yield* ready(0.5); k.play(V, 'kneel', 0.3); look(1.9, V.x - 12); sfx('guard_break', 0.6); say('HE IS HURT', 18); yield 1; k.play(V, 'rise', 0.5); sfx('phase2', 1, 0.8); say(F.man.manner === 'proud' ? 'NEW HABITS. AND HE CROWDS YOU' : 'NEW HABITS. HE CROWDS YOU. HE MAY LIE ANY TIME', 18); yield 1.5; }
    else if (res.ev.indexOf('notice') >= 0) { stand(0.35); yield* ready(0.36); k.halt(V); k.play(V, 'rk_notice', 0); look(1.95, V.x - 12); sfx('mind', 1.2, 0.8); if (sc.o.teach && !sc.noticed++) { say('HE NOTICED. ' + U.SIT[res.sit] + ' HE MAY LIE NOW', 18); yield 1.35; } else yield 0.7; }
    else if (res.ev.indexOf('drops') >= 0) { say('HE WILL NOT DO THAT AGAIN', 18); yield 0.9; }
    sc.line = null; sc.chosen = null;
  }

  // ------------------------------------------------------------------ the first meeting: three blows and one lie, and the world waits for you
  function* lesson() {
    var a, s = sc.F.man.sign, tries, BEAT = { S: 'F', G: 'S', F: 'G' }; sc.quiet = true;
    function* ask(near, sit, show_, marks, text, wrong) {
      var close = near === 3, want = marks.length ? show_ : Q.ANSWER[show_]; sc.F.near = near; sc.sit = sit; sc.close = close; stand(0.4); yield* ready(0.42); sc.chosen = null; if (!close) { k.play(V, Q.clip(show_, marks), 0); sfx('draw', 1, 0.5); } else sfx('hunt_heart', 1, 0.8);
      yield 0.35; if (marks.length) sc.ring = { sign: s, show: show_, t: 1 }; say(text); sc.pressed = null; sc.win = close ? 'knew' : 'saw';
      for (tries = 0; ;) { yield function () { return sc.chosen !== null; }; a = sc.chosen; if (a === want) break; sfx('back'); say(wrong, 18); sc.chosen = sc.pressed = null; if (++tries > 1) sc.only = want; }
      sc.win = null; sc.only = null; sc.ring = null; sc.line = null; yield* yours({ k: want, when: close ? 'knew' : 'saw', show: show_, marks: marks, real: BEAT[want], dmg: 0 }); sc.chosen = null;
    }
    function* body(near, sit, q, more) { yield* ask(near, sit, q, [], U.BODY[q] + ': A ' + U.NAME[q] + '. ' + U.NAME[Q.ANSWER[q]] + ' BEATS IT' + (more || ''), 'LOOK BELOW: WHICH ONE BEATS ' + U.NAME[q] + '?'); }
    yield* body(0, 'open', 'S'); yield* body(0, 'G', 'G'); yield* body(1, 'F', 'F', '. SEE HOW HE COMES CLOSER'); yield* body(2, 'S', 'S');
    yield* ask(3, 'G', 'G', [], 'TOO CLOSE TO SEE. BUT AFTER YOUR GUARD HE GUARDED, AND HE ALWAYS DOES. BEAT IT NOW', 'AFTER YOUR GUARD HE GUARDS. WHAT BEATS GUARD?');
    yield* ask(0, 'F', 'S', [s], 'BUT ' + U.SIGN[s] + ': HE LIES. ANSWER A LIE WITH THE BLOW HE SHOWS', 'IT IS NOT A STRIKE. IT ONLY LOOKS LIKE ONE. PRESS WHAT HE SHOWS');
    sc.know.sign = true; sc.F.near = 0; stand(0.4); sc.quiet = false; yield* card(['HIS TELL IS HIS OWN', 'THIS ONE GIVES A LIE AWAY SO. THE NEXT RIVAL HAS ANOTHER TELL. ANYTHING ELSE HIS BODY DOES MEANS NOTHING. TOUCHES HIS MASK? HE HAS NOTICED YOU, AND MAY LIE.']);
    yield* card(['KNOW HIM', 'EVERY BLOW YOU ONLY WATCH BRINGS HIM CLOSER. REMEMBER WHAT HE DOES AFTER EACH OF YOURS. ANSWER BEFORE HE MOVES: IT CUTS DEEP AND THROWS HIM BACK.']);
  }
  function* card(l) { sc.card = l; sc.taps = 0; yield 0.35; yield function () { return sc.taps > 0; }; sc.card = null; sfx('select'); yield 0.1; }

  function* last(res) {
    var S = sc.stage; music(null); say(told(res)); sc.hud = false; k.play(V, Q.clip(res.show, res.marks), 0); look(2, V.x - 10); E.timeScale = 0.5; yield 0.16; E.timeScale = 1; res.when = 'knew'; yield* yours(res); sfx('final_blow'); k.play(V, 'kneel', 0.5); V.land = ''; yield 0.7; look(1.8, V.x - 16); say(sc.log.filter(function (l) { return l[6] === 'knew' && l[5] === Q.ANSWER[l[3]]; }).length > 2 ? 'HE KNEELS. YOU KNEW HIM' : 'HE KNEELS. YOU ONLY WATCHED HIM'); yield 2; S.over = 'p'; sc.o.done({ won: true, F: sc.F, know: sc.know, log: sc.log });
  }
  function* lost() { music(null); sc.hud = false; k.play(P, 'death', 0.8); P.land = ''; sfx('you_died'); look(1.7, P.x + 20); k.play(V, 'idle', 0); yield 1.9; sc.o.done({ won: false, F: sc.F, know: sc.know, log: sc.log }); }

  function* main() {
    music('boss'); yield 0.1; if (sc.o.lesson) yield* lesson(); stand(0.5); if (sc.F.man.manner && !sc.o.first) { yield* ready(0.52); look(1.95, V.x - 14); yield* card(U.WAY[sc.F.man.manner]); stand(0.5); } say(sc.o.first || 'WATCH HIM'); yield* ready(0.52); yield 0.6; sc.line = null; while (!sc.F.over) yield* exchange();
  }

  var scene = sc = {
    sides: true,
    enter: function (o) {
      E = R.Engine; U = Q.ui; sc = scene; sc.o = o; sc.F = Q.start(o.man, o.draw); sc.way = Q.way(o.man.manner); sc.view = { p: sc.F.p, r: sc.F.r }; sc.lag = { p: sc.F.p, r: sc.F.r }; sc.win = sc.chosen = sc.pressed = sc.line = sc.card = sc.ring = sc.only = null; sc.lineC = 0; sc.taps = 0; sc.fooled = 0; sc.noticed = 0; sc.sit = 'open'; sc.close = false; sc.shut = 0; sc.hud = true; sc.log = []; sc.quiet = false; sc.wideK = 0;
      sc.know = o.know || { first: {}, second: {}, sign: false };
      var L = U.layout(); sc.floors = [L.y - 26, L.y - 26]; sc.stage = R.NightSets.make(sc, 'n_nave'); sc.stage.mid = MID; sc.stage.busy = true; k = sc.stage.kit; P = sc.stage.P; V = sc.stage.V; R.NightSets.place(sc.stage, MID, 40); sc.stage.busy = true; sc.stage.st.breathe(false); E.co(main);
    },
    update: function (dt) { sc.stage.busy = true; P.drift = V.drift = 0; sc.stage.update(dt); var c = sc.close && sc.win === 'knew' ? 1 : 0; sc.shut += (c - sc.shut) * Math.min(1, dt * (c ? 7 : 22)); ['p', 'r'].forEach(function (q) { var l = sc.lag; l[q] = l[q] > sc.view[q] ? Math.max(sc.view[q], l[q] - dt * 9) : sc.view[q]; }); },
    draw: function (g) {
      var L = U.layout(), D = R.D; D.rect(g, 0, 0, E.W, E.H, 1); sc.stage.draw(g); if (sc.shut > 0.02) shut(g); if (sc.ring) ring(g); if (sc.hud) { U.top(g, sc); U.hand(g, sc); }
      if (sc.line) U.line(g, sc.line, sc.hud ? L.top + 26 : E.H - 60, sc.lineC || R.Soot.BONE); if (sc.card) card2(g, sc.card);
    },
    down: function (x, y) { var q; if (sc.card || !sc.win) { sc.taps++; return; } q = U.hit(x, y); if (q) press(q); else sc.taps++; },
    up: function () { sc.pressed = null; },
    key: function (q) { var m = { S: 'S', G: 'G', F: 'F' }[q]; if (sc.card || !sc.win || !m) { sc.taps++; return; } press(m); }
  };
  function press(q) { if (sc.chosen || !sc.win) return; sc.chosen = q; sc.pressed = q; sfx('tick'); }
  function card2(g, l) { var S = R.Soot, w = R.Font.wrap(l[1], 144), h = 48 + w.length * 11, y = Math.round((U.layout().y - h) / 2) + 14, i; S.paper(g, 8, y, 164, h, 77, {}); S.big(g, l[0], 90, y + 10, S.fit(l[0], 13, 146), S.INK, { align: 'center' }); for (i = 0; i < w.length; i++) U.T(g, w[i], 90, y + 31 + i * 11, S.INK, 'center'); U.T(g, 'TOUCH', 90, y + h - 11, S.DUST, 'center'); }
  // Up close there is his mask, your hood and the dark: his body cannot be seen, so nothing of it is shown
  function shut(g) {
    var st = sc.stage.st, D = R.D, u = sc.shut, l = [V, P].map(function (o, n) { var f = st.face(o); return { x: f ? f.x : st.screenX(o), y: (f ? f.y : sc.stage.floor - 74) + (n ? 5 : 13) }; }), y, x, i, from, a, rad, open, bottom = U.layout().y - 14;
    for (y = 14; y < bottom; y += 2) for (x = 0, from = 0; x <= E.W; x += 2) { open = x >= E.W; for (i = 0; i < 2 && !open; i++) { rad = (i ? 15 : 21) + (1 - u) * 150; a = Math.hypot(x - l[i].x, (y - l[i].y) * 0.9) - rad + ((x * 7 + y * 13) % 11) * 0.8; open = a < 0; } if (open) { if (x > from) D.rect(g, from, y, x - from, 2, 1); from = x + 2; } }
  }
  // a brush ring round the place that gave him away
  function ring(g) {
    var q = sc.ring, st = sc.stage.st, z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.6, x = st.screenX(V), y = sc.stage.floor, f = st.face(V), i, a, n, r = 9 * z, X, Y;
    if (q.sign === 'look') { X = f ? f.x : x; Y = f ? f.y : y - 44 * z; } else if (q.sign === 'foot') { X = x - 20 * z; Y = y - 13 * z; } else { X = x + (q.show === 'G' ? 21 : -22) * z; Y = y - (q.show === 'G' ? 38 : q.show === 'S' ? 33 : 36) * z; }
    n = Math.min(1, q.t * 3) * 60; for (i = 0; i < n; i++) { a = -2 + i / 60 * 6.6; R.D.rect(g, Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r), i < 40 ? 2 : 1, i < 40 ? 2 : 1, R.Soot.HIS); }
  }
  R.Scenes = R.Scenes || {}; R.Scenes.rfight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
