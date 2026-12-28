// SHOW ME MY RIVAL 2.0 - fight 7 on the screen: its stages one after another in the fight scene. The plan, the
// numbers and what a fall costs are R.Seven (_seven.rule.js); this file is the chain and what is seen between stages.
//   A run reaches it as the fight 'seven' (R.Game.run.order ends with it). Its stages come from the run's six
//   endings. Opened alone for tests and films: ?fight=seven&endings=SSSSGS&stage=5
//   A stage borrows place, music and played scenes from the fight its form or room registered (R.Seven.form / slip,
//   field `fight`). Until that exists it stands in a plain place of its own, so the whole fight can be played today.
//   Between stages: a slip tears in along the line of the last blow; a stage of the form comes back with a cut.
//   A fall: you get up where the stage began. The last stage shows the six endings on his blows before it starts.
(function (R) {
  'use strict';
  var S = R.Seven, NAME = { hunt: 'THE HUNT', duel: 'THE DUEL', liar: 'THE LIAR', cruel: 'THE CRUEL' };
  var ROOM = { nave: 'THE NAVE', tower: 'THE BELL TOWER', kiln: 'THE KILN', wake: 'THE WAKE', feast: 'THE FEAST', moon: 'THE BLOOD MOON' };
  var DID = { S: 'KILLED', G: 'SPARED', F: 'BETRAYED' }, WORD = { S: 'KILL', G: 'SPARE', F: 'BETRAY' }, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  // Plain places until the real ones are joined: three flat grounds and one accent, by form and by room.
  var PLACE = {
    hunt: { bg: [18, 16, 1], accent: 10 }, duel: { bg: [9, 27, 25], accent: 22 }, liar: { bg: [29, 28, 1], accent: 30 }, cruel: { bg: [2, 1, 1], accent: 17 },
    nave: { bg: [5, 3, 1], accent: 21 }, tower: { bg: [7, 4, 2], accent: 24 }, kiln: { bg: [24, 15, 1], accent: 21 }, wake: { bg: [26, 25, 1], accent: 27 }, feast: { bg: [16, 15, 1], accent: 20 }, moon: { bg: [17, 3, 1], accent: 18 }
  };
  var def = { id: 'seven', seven: true }, built = -1, was = null;

  function query() { var q = ''; try { q = window.location.search || ''; } catch (e) { q = ''; } return q; }
  function state() {
    var G = R.Game, run = G && G.run, m, e;
    if (!run) return null;
    if (!run.seven) {
      e = run.endings && run.endings.length >= 6 ? run.endings.slice(0, 6) : null;
      if (!e) { m = /[?&]endings=([SGF]{6})/.exec(query()); e = (m ? m[1] : 'SSSSGS').split(''); }
      var plan = S.of(e); if (R.HuntStages) R.HuntStages.reset(); m = /[?&]stage=([1-7])/.exec(query());
      run.seven = { endings: e, form: S.begin(plan, G.rng), n: m ? Math.min(plan.stages.length, +m[1]) : 1, falls: 0, fallen: 0, carry: { hp: R.Cfg.hpP, max: R.Cfg.hpP, marks: run.marks, tears: { S: 0, G: 0, F: 0 }, deaths: 0, before: typeof run.deaths === 'number' ? run.deaths : 0 } };      // the cap on what deaths cost is for the whole run
    }
    return run.seven;
  }
  function clear() { for (var k in def) if (k !== 'id' && k !== 'seven') delete def[k]; }
  // Make `def` the stage the run stands in. Called whenever the scene asks for the fight 'seven'.
  function sync() {
    var sv = state(); if (!sv) return def;
    var plan = S.of(sv.endings), st = S.stage(plan, sv.n, sv.carry, sv.form), s = st.stage, base = st.fight && R.Fights.all[st.fight], k;
    clear();
    if (base) for (k in base) if (k !== 'id' && k !== 'intro' && k !== 'outro' && k !== 'enter' && k !== 'roomFor' && k !== 'done') def[k] = base[k];
    var slip = s.kind === 'slip', lastOne = sv.n === plan.stages.length;
    def.name = slip ? ROOM[s.room] : NAME[plan.form] + ' ' + ROMAN[s.step];
    def.form = plan.form; def.stage = sv.n; def.sentence = st.opts.sentence; def.cfg = st.opts.cfg; def.room = st.opts.room;
    def.hpR = st.opts.r.hp; def.sloppy = st.sloppy; def.depth = st.depth;
    sv.said = sv.said || {};
    def.said = !!(def.sentence && sv.said[def.sentence]); def.stageLine = sv.falls && sv.fallen === sv.n ? null : st.line;      // the sentence is shown once in a fight 7, a stage's own line when you first come to it
    def.count = plan.stages.length > 1 ? 'STAGE ' + sv.n + ' OF ' + plan.stages.length + '. ' : '';
    def.ends = lastOne;                                   // only the blow that ends the whole fight is an ending
    var P7 = R.Places7 && R.Beats && R.Beats.stage ? R.Places7 : null, before = 0, i;
    for (i = 0; i < sv.n - 1; i++) if (plan.stages[i].kind === 'slip') before++;
    def.arena = null;
    if (P7 && !slip && def.look && def.look.slip && def.look.set) { def.arena = def.look; if (def.arena.broken !== Math.min(3, before)) def.arena.set(Math.min(3, before), []); }      // the form's own arena, as far broken as the fight is
    else if (P7 && (slip || !def.look)) def.arena = def.look = P7.arena(plan.form, { broken: Math.min(3, before) });
    if (def.arena && def.arena.moon) def.arena.moon(s.place === 'moon' && !slip);
    if (!def.place) def.place = PLACE[slip ? s.room : (s.place || plan.form)] || PLACE[plan.form];
    if (!def.music) def.music = 'boss';
    var fd = S.form(plan.form) || {}, fx = { won: fd.won || (plan.form === 'duel' && R.Duel && R.Duel.won) || null, lost: fd.lost || (plan.form === 'duel' && R.Duel && R.Duel.lost) || null };
    if (!slip && !def.lost && fx.lost) def.lost = fx.lost;                                  // and for a lost one
    def.plan = plan; def.st = st;
    def.done = function (over, ending, F) { stageDone(over, ending, F); };
    def.choose = function (F, rng, opts) { return S.choose(plan, F, rng, opts); };     // his choice and the player's view go through the form
    def.view = function (F) { return S.view(plan, F); };
    def.enter = function (sc) {
      if (sc.F.id !== st.opts.id) {                       // a fresh stage: his health, his hand and what you carry come from R.Seven
        sc.F = R.Rule.newFight(st.opts); sc.view = S.view(plan, sc.F); sc.lag = { p: sc.F.p.hp, r: sc.F.r.hp };
        if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);
      }
      if (slip && def.arena && sc.F.turn > 0) def.arena.slip(P7ROOM[s.room] || s.room, { x: 0, y: 44, ang: 74, side: 1 });      // a saved fight opened again
      if (base && base.enter) base.enter(sc);
    };
    def.intro = function* (sc) {
      if (sv.fallen !== sv.n || !sv.falls) {              // not after a fall: he does not arrive twice
        if (slip && def.arena) yield* slipIn(sc, def.arena, s); else if (slip) yield* tear(sc, s); else if (sv.n > 1) yield* cut(sc);
        if (!slip && (s.step === 1 || plan.form === 'hunt') && base && base.intro) yield* base.intro(sc);      // a form arrives once, in its first stage, wherever that falls; the hunt's stages each have their own
      } else if (slip && def.arena) def.arena.slip(P7ROOM[s.room] || s.room, { x: 0, y: 44, ang: 74, side: 1 });      // after a fall the room is simply there
      was = def.place; if (def.sentence) sv.said[def.sentence] = 1;
      if (s.kind === 'last' && def.arena && R.Places7.walk && !sv.falls) yield* R.Places7.walk(sc, def.arena, { skip: true, sec: 0.5, each: function (room, i) { sfx('clang', { vol: 0.5, pitch: 0.7 + i * 0.08 }); } });
      if (s.kind === 'last' || s.kind === 'beyond') yield* echo(sc, plan, s, st.echo);
    };
    def.outro = function* (sc, over) {
      // A won stage pays: `won` says which it is and how far in, so that each can be bigger than the one before.
      var won = { n: sv.n, of: plan.stages.length, size: plan.stages.length > 1 ? (sv.n - 1) / (plan.stages.length - 1) : 1, form: plan.form, step: s.step, room: slip ? s.room : null, ending: s.ending, blow: over.finisher };
      if (slip) yield* reel(sc, 'shut_' + s.room, won, inks(def.look, s.room));
      if (slip && def.arena) { sfx('guard_break', { vol: 0.8 }); yield def.arena.close() + 0.5; }
      if (!slip && !lastOne) { if (fx.won) yield* fx.won(sc, over, won); else if (!(yield* reel(sc, 'win_' + plan.form, won, def.look))) yield* reel(sc, 'win', won, def.look); }                              // the form's own beat for a won stage      // the tear shuts on him and leaves a scar
      if (base && base.outro && lastOne) yield* base.outro(sc, over);                      // a form with its own last scene unmasks him itself
      else if (lastOne && R.Unmask && R.Unmask.play) { sc.hud = false; yield* R.Unmask.play(sc, {}); sc.hud = true; }      // every won fight 7 ends with the mask coming off
    };
    built = sv.n;
    return def;
  }

  var P7ROOM = { tower: 'bell' };
  // A scene of held drawings over the whole screen (R.Beats.moments[id](won) -> shots, see beats/README.md). Cues: break, land,
  // ring, cut, hush. A tap skips after a third. -> true if there was one to play.
  function* reel(sc, id, won, look) {
    var B = R.Beats, E = R.Engine, make = B && B.stage && B.moments && B.moments[id], full, tl, o, k, i = 0, t0, seen = 0, hud = sc.hud;
    if (!make || !(sc.stage && sc.stage.reel)) return false;
    o = { W: E.W, H: E.H }; for (k in won) o[k] = won[k];
    full = B.stage({ W: E.W, H: E.H, place: look, form: (look && look.form) || undefined });
    if (R.Karma && R.Karma.dress && R.Game && R.Game.run) R.Karma.dress(full, R.Game.run.endings);
    tl = full.reel(make(o)); sc.hud = false; sc.line = null; sc.sayT = 0; sc.taps = 0;
    sc.cover = function (g) { full.draw(g, 0, 0); };
    t0 = E.time;
    yield function () {
      var t = E.time - t0; full.update(t - seen); seen = t;
      while (i < tl.cues.length && tl.cues[i].t <= t) cue(tl.cues[i++].name, won.size);
      return t >= tl.sec || (sc.taps > 0 && t > tl.sec / 3);
    };
    sc.cover = null; sc.hud = hud; sc.taps = 0; if (sc.stage.skip) sc.stage.skip();
    return true;
  }
  // A returning room ends in its own colours, not in the arena's.
  function inks(look, room) {
    var own = R.Places7 && R.Places7.look && R.Places7.look.rooms[P7ROOM[room] || room], pal = {}, out = {}, k;
    if (!own || !own.pal || !look) return look;
    for (k in look) out[k] = look[k];
    pal = { blade: '#ffffff', mask: '#ffffff', red: '#c8141c' }; for (k in own.pal) pal[k] = own.pal[k]; pal.edge = own.pal.edge || own.pal.ink;
    out.pal = pal; return out;
  }
  function cue(n, size) {
    var E = R.Engine, v = 0.7 + 0.3 * size;
    if (n === 'break') { sfx('guard_break', { vol: v }); sfx('deathblow', { vol: v * 0.8 }); E.shake(3 + size * 3, 0.4); }
    if (n === 'land') { sfx('deathblow', { vol: v }); sfx('hit', { vol: v, pitch: 0.55 }); E.shake(4 + size * 5, 0.6); }
    if (n === 'ring') sfx('clang', { vol: v, pitch: 0.45 });
    if (n === 'cut') sfx('whoosh_s', { vol: v, pitch: 0.6 });
    if (n === 'hush') { try { if (R.Audio.duck) R.Audio.duck(0.15, 0.8); } catch (e) { /* no sound is not a fault */ } }
  }
  // A slip in the real places: a white line where the last blow went, and the room stands on his side of it.
  function* slipIn(sc, place, s) {
    var E = R.Engine;
    sc.hud = false; yield 0.35;
    sfx('whoosh_s', { pitch: 0.7 }); yield 0.1;
    place.slip(P7ROOM[s.room] || s.room, { x: 0, y: 44, ang: 74, side: 1 });
    sfx('guard_break', { vol: 1 }); sfx('deathblow', { vol: 0.6 }); E.shake(4, 0.3); if (E.hitStop) E.hitStop(0.12);
    // The room's name, and why it is back: what you did to him there is not what you did most.
    var T = { t: 0 }, r = sc.rect;
    sc.cover = function (g) {
      var D = R.D; D.rect(g, 0, 0, E.W, r.y, 1); D.rect(g, 0, r.y + r.h, E.W, E.H - r.y - r.h, 1);
      R.Font.draw(g, ROOM[s.room], E.W >> 1, r.y + r.h + 14, 10, { align: 'center', scale: 2 });
      if (T.t > 0.5) R.Font.draw(g, 'YOU ' + DID[s.ending] + ' HIM HERE', E.W >> 1, r.y + r.h + 40, 10, { align: 'center' });
    };
    while (T.t < 2.1) { yield 0; T.t += 1 / 60; if (T.t > 0.8 && sc.tapped()) break; }
    sc.cover = null; sc.hud = true;
  }
  // A page you turned is yours until fight 7 ends, not only until its stage does.
  if (R.Bus) R.Bus.on('fight.start', function (e) { var sv = e && e.F && R.Game && R.Game.run && R.Game.run.seven; if (sv && sv.mine && R.Book && R.Book.keep) R.Book.keep(e.F, sv.mine); });
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  // A slip: the arena is torn open along the line of the last blow and the room stands behind it.
  function* tear(sc, s) {
    var E = R.Engine, D = R.D, T = { t: 0 }, old = (was && was.bg) || [2, 1, 1], r = sc.rect, i;
    var teeth = []; for (i = 0; i <= 12; i++) teeth.push(((i * 37 + s.n * 11) % 9) - 4);
    sc.hud = false;
    sc.cover = function (g) {
      var open = Math.max(0, T.t - 0.35) / 0.75, w = Math.round(open * open * (r.w + 60)), a = [], b = [], y, x;
      for (i = 0; i <= 12; i++) { y = r.y + Math.round(i * r.h / 12); x = r.x + r.w - 24 - Math.round(i * (r.w - 48) / 12) + teeth[i]; a.push(x - w, y); b.unshift(x + w, y); b.unshift(0, 0); b.splice(0, 2); }
      // the two halves of the arena that was, sliding off each other
      var left = [r.x - 80, r.y].concat(a).concat([r.x - 80, r.y + r.h]), right = [];
      for (i = 12; i >= 0; i--) { y = r.y + Math.round(i * r.h / 12); x = r.x + r.w - 24 - Math.round(i * (r.w - 48) / 12) + teeth[i]; right.push(x + w, y); }
      right = [r.x + r.w + 80, r.y + r.h].concat(right).concat([r.x + r.w + 80, r.y]);
      if (T.t < 0.35) D.rect(g, r.x, r.y, r.w, r.h, old[0]);
      else { D.poly(g, left, old[0]); D.poly(g, right, old[1]); }
      if (T.t < 0.35 || w < 6) for (i = 0; i < 12; i++) D.line(g, a[i * 2] + (T.t < 0.35 ? 0 : w), a[i * 2 + 1], a[i * 2 + 2] + (T.t < 0.35 ? 0 : w), a[i * 2 + 3], 23, T.t < 0.12 ? 1 : 2);
      D.rect(g, 0, 0, E.W, r.y, 1); D.rect(g, 0, r.y + r.h, E.W, E.H - r.y - r.h, 1);
      if (T.t > 0.5) R.Font.draw(g, ROOM[s.room], E.W >> 1, r.y + r.h + 14, 10, { align: 'center' });
    };
    sfx('whoosh_s', { pitch: 0.7 }); yield 0.12; sfx('guard_break', { vol: 1 }); E.shake(4, 0.3); if (E.hitStop) E.hitStop(0.12);
    while (T.t < 1.25) { yield 0; T.t += 1 / 60; if (T.t > 0.5 && sc.tapped()) break; }
    sfx('deathblow', { vol: 0.6 });
    sc.cover = null; sc.hud = true; yield 0.25;
  }
  // The form comes back: one hard cut.
  function* cut(sc) {
    var E = R.Engine, D = R.D, T = { t: 0 }, r = sc.rect;
    sc.hud = false;
    sc.cover = function (g) { D.rect(g, 0, 0, E.W, E.H, 1); if (T.t < 0.24) D.rect(g, r.x, r.y + (r.h >> 1) - 1, Math.round(Math.min(1, T.t / 0.18) * r.w), 2, 10); if (T.t >= 0.24) R.Font.draw(g, def.name, E.W >> 1, r.y + (r.h >> 1) - 4, 10, { align: 'center' }); };
    sfx('clang', { vol: 0.8, pitch: 0.7 });
    while (T.t < 0.9) { yield 0; T.t += 1 / 60; if (T.t > 0.3 && sc.tapped()) break; }
    sc.cover = null; sc.hud = true;
  }
  // The last stage: the six endings go onto his blows, one after another, and then it is said once.
  function* echo(sc, plan, s, said) {
    var e = plan.endings, i, lines = said || [];
    for (i = 0; i < e.length; i++) { sc.say((i + 1) + ': ' + WORD[e[i]], 0); sfx(e[i] === 'S' ? 'hit' : e[i] === 'G' ? 'clang' : 'whoosh_f', { vol: 0.7, pitch: 0.8 + i * 0.06 }); R.Engine.shake(1 + (i >> 1), 0.1); yield 0.32; if (sc.tapped()) break; }
    sc.line = null;
    sc.cardLines = [s.kind === 'beyond' ? 'NOBODY ELSE SEES THIS' : 'YOUR SIX ENDINGS', e.map(function (k) { return WORD[k]; }).join(' ')].concat(lines);
    sc.cardOpt = { head: true, tap: true }; yield 0.3; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select');
  }

  function stageDone(over, ending, F) {
    var G = R.Game, E = R.Engine, run = G.run, sv = run.seven, plan = S.of(sv.endings);
    if (R.Book && R.Book.pages) sv.mine = R.Book.pages(F).filter(function (p) { return p.st === 'turned'; }).map(function (p) { return p.k; });
    run.F = null; run.sealed = null; S.after(plan, sv.form, F);
    if (over.winner !== 'p') {
      if (sv.fallen !== sv.n) { sv.fallen = sv.n; sv.falls = 0; }
      sv.falls++; run.rises++;
      var a = S.again(sv.carry, sv.falls); sv.carry = a.carry; G.save();
      var owes = (sv.carry.deaths || 0) + (sv.carry.fell || 0) <= S.TUNE.DEATHS && sv.n < plan.stages.length;
      E.go('card', { head: 'YOU GET UP', lines: ['STAGE ' + sv.n + ' OF ' + plan.stages.length + ' BEGINS AGAIN.'].concat(sv.n < plan.stages.length ? [owes ? 'HE NOW HAS ' + Math.min(S.TUNE.DEATHS, (sv.carry.deaths || 0) + (sv.carry.fell || 0)) + ' MORE HEALTH IN EVERY LATER STAGE. ' + S.TUNE.DEATHS + ' AT MOST.' : 'HE GAINS NO MORE HEALTH FROM YOUR FALLS.'] : []), button: 'AGAIN', next: G.startFight, music: 'death' });
      return;
    }
    if (sv.n < plan.stages.length) {
      sv.carry = S.rest(F, sv.carry); sv.n++; sv.falls = 0; sv.fallen = 0; run.rises = 0; G.save();
      G.startFight(); return;
    }
    run.seven = null;
    G.fightDone(def, over, ending, F);
  }

  R.Fights.add(def);
  var get = R.Fights.get;
  R.Fights.get = function (id) { return id === 'seven' ? sync() : get(id); };
  S.screen = { sync: sync, def: def };
})(globalThis.RIVAL = globalThis.RIVAL || {});
