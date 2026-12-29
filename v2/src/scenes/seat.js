// SHOW ME MY RIVAL 2.0 - the true ending, one room of it: you sit in the Rival's seat.
// E.go('seat') plays the whole sitting (R.Seat.plan: three rooms, or seven with CFG.rooms = 7), E.go('seat',
// { room:'kiln' }) one room. In the address: ?seat=all or ?seat=kiln. Design and bot numbers: true-ending/ in the project
// files. It adds no rule. The hood (seat p) throws what the player threw in that room, and the next recorded blow is
// shown, because the player once chose it. It gets up RISES times: first the first visit, with each blow shown,
// then the latest visit, not shown, then its best play. Then the room ends. Nothing played here goes into the record (seat:'r').
(function (R) {
  'use strict';
  var E, Rule, sc;
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, END = { S: 'kill', G: 'spare', F: 'betray' }, KS = ['S', 'G', 'F'];
  // hood, me, rises: measured with bots, 3,000 sittings a line (true-ending/bots/results.md). rooms: 3 or 7.
  // shown: in how many rises the hood's next blow is shown. 1 since LET GO (rule sheet 7): with two, answering
  // every shown blow held 63% of rooms without a thought (node v2/tools/lab_seat.js show=2); with one, 27%.
  // wound and given: what you start a room down after it killed or spared you in the room before (guessed).
  var CFG = { hood: 14, me: 24, rises: 3, rooms: 3, wound: 4, given: 1, shown: 1 };
  var ORDER = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon', 'seven'];

  // Which rooms a sitting goes through. Seven: all of them. Three: the Nave, the room where this player's first
  // record is longest, and the arena. A room that is not in the build yet is played on the plain stage.
  function plan(record, count) {
    var first = (record && record.first) || {}, best = null, n = -1, i, id, len;
    if ((count || CFG.rooms) >= 7) return ORDER.slice();
    for (i = 1; i < 6; i++) { id = ORDER[i]; len = first[id] && typeof first[id].m === 'string' ? first[id].m.length : 0; if (len > n) { n = len; best = id; } }
    return ['nave', best || 'kiln', 'seven'];
  }
  function most(sum) {            // what the player did most across all runs; a tie goes kill, spare, betray
    var e = (sum && sum.end) || {}, ks = ['kill', 'spare', 'betray'], b = null, i;
    for (i = 0; i < 3; i++) if ((e[ks[i]] || 0) > 0 && (b === null || e[ks[i]] > e[b])) b = ks[i];
    return b;
  }

  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function music(n) { try { R.Audio.music(n, 0.6); } catch (e) { /* same */ } }
  function lefts(F, side) { return [Rule.left(F, side, 'S'), Rule.left(F, side, 'G'), Rule.left(F, side, 'F')]; }
  // The fight as the person in the Rival's seat reads it: their own hand below, the hood's above.
  function mine(F) { var V = {}, k; for (k in F) V[k] = F[k]; V.p = F.r; V.r = F.p; return V; }

  function line(res) {
    var w = res.won, m = WORD[res.r.k], h = WORD[res.p.k];
    if (!w) return 'BOTH ' + m + '. NEXT HIT +' + res.potNow;
    if (res.why === 'fewer') return 'BOTH ' + m + '. ' + (w === 'r' ? 'YOU HAD FEWER LEFT: ' : 'IT HAD FEWER LEFT: ') + res.dmg;
    if (res.why === 'health') return 'BOTH ' + m + '. ' + (w === 'r' ? 'YOU ARE WEAKER: ' : 'IT IS WEAKER: ') + res.dmg;
    return w === 'r' ? 'YOUR ' + m + ' BEAT ITS ' + h + ': ' + res.dmg : 'ITS ' + h + ' BEAT YOUR ' + m + ': ' + res.dmg;
  }

  // What the hood throws in this rise. { k, shown } where shown is true when the blow comes from the record.
  function hoodFor(rise) {
    var rep = null, used = false;
    if (rise < 2 && R.Replay && R.Record && R.Record.data) {
      try { rep = R.Replay.replayFor(R.Record.data, sc.room, rise, { rules: String(R.RULES_VERSION), hand: function () { return R.Replay.mayThrow(sc.F, 'p'); } }); } catch (e) { rep = null; }
      if (rep && (!rep.pick || !rep.pick.moves || !rep.pick.moves.length || rep.pick.fallback === 'none')) rep = null;
    }
    return {
      from: rep ? (rep.pick.fallback ? 'other' : rise === 0 ? 'first' : 'latest') : 'mind',
      next: function () {
        if (rep && !used) {
          var c = rep.choose(sc.F), last = rep.choose.last || {};
          if (last.wrapped) used = true;                     // a list that has run out is never started again
          if (c && Rule.legal(sc.F, 'p').indexOf(c.k) >= 0 && !last.fallback) return { k: c.k, shown: true };
          used = true;
        }
        return { k: R.Mind.choose(sc.F, R.Game.rng, { side: 'p', depth: 3, skill: 1 }).k, shown: false };
      }
    };
  }

  function* main() {
    var F = sc.F, no = sc.i + 1, rise = 0, hood, t, prev = sc.i > 0 ? sc.results[sc.i - 1] : null;
    if (sc.i === 0) {
      music(null);
      // The opening: nothing is said. The buttons under the Rival answer, and that is the explanation.
      sc.opening = true; sc.picking = true; sc.presses = 0; t = 0;
      while (sc.presses < 3 && t < 6) { yield 0.1; t += 0.1; }
      sc.opening = false; sc.picking = false; sc.pressed = null;
      yield 0.5;
    } else if (prev) {
      // You come back the way he always did.
      yield 0.6;
      if (prev.end === 'kill') { F.r.hp -= CFG.wound; sc.line = 'THE WOUND IS OPEN: ' + CFG.wound; sfx('hit', { vol: 0.5 }); }
      else if (prev.end === 'spare') { F.r.hp -= CFG.given; sc.line = 'YOU GIVE IT THE FIRST BLOW: ' + CFG.given; sfx('clang', { vol: 0.5 }); }
      if (sc.line) yield 1.4;
    }
    music(sc.def && sc.def.music && R.Audio && R.Audio.has && R.Audio.has(sc.def.music) ? sc.def.music : 'boss');
    for (;;) {
      hood = hoodFor(rise); sc.from = hood.from;
      R.Bus.emit('fight.start', { run: 0, fight: no, room: sc.room, form: 'seat', stage: no, seat: 'r', rise: rise, F: F });
      while (!F.over) {
        var its = hood.next();
        var open = its.shown && rise < CFG.shown;
        sc.shown = open ? its.k : null;
        sc.line = open ? (hood.from === 'first' ? 'FIRST TIME HERE: ' : hood.from === 'latest' ? 'LAST TIME HERE: ' : 'YOU ONCE THREW: ') + WORD[its.k] : null;
        sc.choice = null; sc.picking = true; var t0 = Date.now();
        yield function () { return sc.choice !== null; };
        sc.picking = false;
        var before = { p: { pos: F.p.thrown, left: lefts(F, 'p') }, r: { pos: F.r.thrown, left: lefts(F, 'r') } };
        sc.view = Rule.clone(F);
        var res = Rule.resolve(F, its.k, sc.choice);
        sc.pressed = null; sc.shown = null; sc.turns++;
        before.p.k = res.p.k; before.p.slot = res.p.slot; before.r.k = res.r.k; before.r.slot = res.r.slot;
        R.Bus.emit('exchange', { run: 0, fight: no, room: sc.room, form: 'seat', stage: no, seat: 'r', rise: rise, turn: res.turn, p: before.p, r: before.r,
          win: res.won, dmg: res.dmg, tie: res.p.k !== res.r.k ? 0 : (res.won ? 1 : 2), hp: { p: F.p.hp, r: F.r.hp }, ms: Date.now() - t0, res: res, F: F });
        yield* show(res);
        sc.view = F; sc.lag.p = F.p.hp; sc.lag.r = F.r.hp;
        if (sc.stage.setHand) sc.stage.setHand(F.r.slots);
      }
      R.Bus.emit('fight.end', { run: 0, fight: no, room: sc.room, form: 'seat', stage: no, seat: 'r', winner: F.over.winner, finisher: F.over.finisher, ending: null, turns: F.over.turn });
      if (F.over.winner === 'p') break;                       // it put you down
      // You put it down. It gets up, as you always did.
      sc.downs++;
      if (sc.stage.pose) sc.stage.pose('p', 'down');
      sfx('final_blow'); yield 1.0;
      sc.scratches = sc.downs; sfx('guard_break', { vol: 0.5 }); yield 0.5;
      if (sc.downs >= CFG.rises) break;                       // you held the room
      if (sc.stage.pose) sc.stage.pose('p', 'rise');
      sc.line = sc.downs === 1 ? 'IT GETS UP' : 'IT GETS UP AGAIN';
      yield 1.1;
      F.over = null; F.p.hp = CFG.hood; Rule.refill(F, 'p');
      sc.lag.p = F.p.hp; sc.view = F; sc.stage.idle();
      rise++;
    }
    // The end of the room. The blow that puts you down is what it does to you. A room you held is ended by what
    // you did here the first time. In the last room of a sitting it does what you did most across all your runs.
    sc.picking = false; music(null);
    var held = sc.downs >= CFG.rises, D0 = (R.Record && R.Record.data) || {}, first = D0.first ? D0.first[sc.room] : null;
    var lastRoom = sc.plan.length > 1 && sc.i === sc.plan.length - 1;
    var end = (lastRoom && most(D0.sum)) || (held ? ((first && first.end) || 'kill') : END[F.over.finisher]);
    if (held) { if (sc.stage.pose) sc.stage.pose('p', 'rise'); yield 1.2; }
    if (sc.stage.pose) sc.stage.pose('r', end === 'spare' ? 'kneel' : 'down');
    sfx('you_died'); yield 0.8;
    var head = end === 'kill' ? 'IT KILLS YOU' : end === 'spare' ? 'IT SPARES YOU' : 'IT BETRAYS YOU';
    sc.result = { room: sc.room, held: held, end: end, downs: sc.downs, turns: sc.turns };
    sc.results = sc.results.concat([sc.result]);
    if (sc.plan.length > 1) {
      sc.line = head; yield 1.8;
      if (!lastRoom) E.go('seat', { plan: sc.plan, i: sc.i + 1, results: sc.results }, 0.5);
      else { log().done = (log().done || 0) + 1; log().last = sc.results; put(); E.go('unmask', { results: sc.results }, 0.8); }
      return;
    }
    var lines = [held ? 'YOU PUT IT DOWN ' + CFG.rises + ' TIMES. THEN IT DID WHAT YOU DID HERE THE FIRST TIME.' : 'ITS LAST BLOW WAS A ' + WORD[F.over.finisher] + '.',
      held ? 'YOU HELD THIS ROOM.' : 'IT GOT UP ' + sc.downs + (sc.downs === 1 ? ' TIME.' : ' TIMES.'),
      'THIS IS ONE ROOM OF THE ENDING.'];
    E.go('card', { head: head, lines: lines, button: 'TO THE TITLE', next: function () { E.go('title'); }, music: null });
  }

  function* show(res) {
    var F = sc.F, v = sc.view, i;
    v.p.slots[res.p.slot].spent = true; v.r.slots[res.r.slot].spent = true;
    if (sc.stage.setHand) sc.stage.setHand(v.r.slots);
    sc.line = null;
    var w = res.won ? res[res.won].w + res.pot : 1;
    var p = sc.stage.play({ you: res.p.k, he: res.r.k, won: res.won === 'p' ? 'you' : res.won === 'r' ? 'he' : 'none', weight: w, last: res.last[res.won || 'r'], chain: 0, shown: res.dmg || 0 });
    var tHit = p.sec * 0.5;
    for (i = 0; i < p.cues.length; i++) if (p.cues[i].name === 'hit') tHit = p.cues[i].t;
    sfx(res.p.k === 'S' || res.r.k === 'S' ? 'whoosh_s' : 'whoosh_f', { vol: 0.7 });
    yield tHit;
    if (res.won) {
      var heavy = Math.min(1, w / 12);
      sfx(res.dmg > 0 ? 'hit' : 'clang', { vol: 0.7 + heavy * 0.5, pitch: 1.15 - heavy * 0.5 });
      if (w >= 9) sfx('deathblow', { vol: 0.8 });
      E.hitStop(0.04 + heavy * 0.14); E.shake(1 + Math.round(heavy * 4), 0.12 + heavy * 0.2);
      if (E.buzz) E.buzz(res.won === 'p' ? [20 + Math.round(heavy * 60)] : [10]);
    } else { sfx('clash_' + res.p.k.toLowerCase()); E.shake(1, 0.1); }
    v.p.hp = F.p.hp; v.r.hp = F.r.hp; v.pot = F.pot;
    sc.line = line(res);
    yield Math.max(0.2, p.sec - tHit);
    if (res.torn) { sc.line = (res.torn.side === 'r' ? 'YOUR ' : 'ITS ') + WORD[res.torn.k] + ' IS TORN: IT HITS 1 LESS'; sfx('guard_break'); yield 0.9; }
  }

  var scene = {
    enter: function (args) {
      E = R.Engine; Rule = R.Rule; sc = scene;
      args = args || {};
      try { if (R.RecordWire) R.RecordWire.boot(window.localStorage); } catch (e) { if (R.RecordWire) R.RecordWire.boot(null); }
      sc.plan = args.plan || (args.room ? [args.room] : plan(R.Record && R.Record.data));
      sc.i = args.i || 0; sc.results = args.results || [];
      sc.base = 0; for (var q = 0; q < sc.results.length; q++) sc.base += sc.results[q].downs || 0;      // scratches stay for the sitting
      var id = sc.plan[sc.i], def = R.Fights.get(id) || { id: id };          // a room not built yet: the plain stage
      sc.def = def; sc.room = id;
      // The bare shared rule in every room: a room's own sentence is written for the player's seat and is not mirrored yet.
      sc.F = Rule.newFight({ id: 'seat.' + id, sentence: null, cfg: { hpP: CFG.hood, hpR: CFG.me } });
      sc.view = sc.F; sc.lag = { p: sc.F.p.hp, r: sc.F.r.hp };
      sc.rect = { x: 0, y: 16, w: E.W, h: E.H - 121 };
      sc.handY = E.H - 90; sc.handH = 88 - (E.safe ? Math.min(8, E.safe.bottom || 0) : 0);
      var so = { W: sc.rect.w, H: sc.rect.h, pal: R.Pal, place: (id !== 'seven' && def.place) || {} };
      var lib = R.Beats && R.Beats.stage && !args.plain && !(R.Game && R.Game.plain) && id !== 'seven' && def.look;      // the room as the run draws it
      if (lib) so.place = def.look;
      sc.stage = lib ? R.Beats.stage(so) : R.Stage0.stage(so);
      if (sc.stage.setHand) sc.stage.setHand(sc.F.r.slots);
      sc.line = null; sc.picking = false; sc.choice = null; sc.pressed = null; sc.shown = null; sc.opening = false; sc.presses = 0;
      sc.downs = 0; sc.scratches = 0; sc.turns = 0; sc.from = null; sc.result = null;
      sc.co = E.co(main);
    },
    update: function (dt) {
      sc.stage.update(dt);
      var l = sc.lag, v = sc.view;
      if (l.p > v.p.hp) l.p = Math.max(v.p.hp, l.p - dt * 14); else l.p = v.p.hp;
      if (l.r > v.r.hp) l.r = Math.max(v.r.hp, l.r - dt * 14); else l.r = v.r.hp;
    },
    draw: function (g) {
      var D = R.D, r = sc.rect, V = mine(sc.view), s = sc.view.p.slots, i, x;
      D.rect(g, 0, 0, E.W, E.H, 1);
      sc.stage.draw(g, r.x, r.y);
      // its bar: the hood's health in plain ink, its six blows, and the one it will throw when that is known
      D.rect(g, 0, 0, 180, 16, 1);
      R.Hud.bar(g, 4, 5, 84, sc.view.p.hp, CFG.hood, sc.lag.p, 10);
      for (i = 0; i < s.length; i++) {
        x = 124 + i * 9 + (i > 1 ? 1 : 0) + (i > 3 ? 1 : 0);
        D.icon(g, s[i].k, x, 4, s[i].spent ? 4 : 10);
      }
      if (sc.shown) { i = Rule.slotOf(sc.F, 'p', sc.shown); if (i >= 0) { x = 124 + i * 9 + (i > 1 ? 1 : 0) + (i > 3 ? 1 : 0); D.rect(g, x - 1, 13, 8, 2, 23); } }
      // the scratches: once for every time it had to get up
      for (i = 0; i < sc.base + sc.scratches; i++) D.line(g, r.x + r.w - 10 - (i % 12) * 5, r.y + 6 + Math.floor(i / 12) * 13, r.x + r.w - 13 - (i % 12) * 5, r.y + 16 + Math.floor(i / 12) * 13, 10, 1);
      // your bar is red now: red belongs to the one in the mask
      D.rect(g, 0, E.H - 104, 180, 12, 1);
      R.Hud.bar(g, 4, E.H - 100, 84, sc.view.r.hp, CFG.me, sc.lag.r, 18);
      if (sc.view.pot > 0) R.Font.draw(g, 'NEXT HIT +' + sc.view.pot, 176, E.H - 101, 23, { align: 'right' });
      R.Hud.hand(g, V, { y: sc.handY, h: sc.handH, pressed: sc.pressed, on: sc.picking, marks: null }, Rule);
      if (sc.line) { D.rect(g, 0, r.y + r.h - 12, E.W, 12, 1); R.Font.draw(g, sc.line, E.W >> 1, r.y + r.h - 10, 10, { align: 'center' }); }
    },
    down: function (x, y) {
      if (!sc.picking) return;
      var k = R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH });
      sc.pressed = (k && Rule.can(sc.F, 'r', k)) ? k : null;
      if (sc.pressed) sfx('tick');
    },
    up: function (x, y) {
      if (!sc.picking) return;
      var k = R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH });
      if (sc.opening) { if (k && k === sc.pressed) { sc.presses++; sfx('seal', { vol: 0.5 }); } sc.pressed = null; return; }
      if (k && k === sc.pressed && sc.choice === null) { sc.choice = k; return; }
      sc.pressed = null;
    },
    key: function (k) {
      var m = { s: 'S', g: 'G', f: 'F', '1': 'S', '2': 'G', '3': 'F', S: 'S', G: 'G', F: 'F' }[k];
      if (!sc.picking || !m) return;
      if (sc.opening) { sc.presses++; return; }
      if (Rule.can(sc.F, 'r', m) && sc.choice === null) sc.choice = m;
    }
  };
  // ---- when the ending is due. Its own small note, apart from the save and the record: which of the four forms of
  // fight 7 this player has beaten, and how often the ending has been played. R.Seat.due() is true once all four are
  // beaten and the ending has not been played since. The next run then opens in the seat (R.Seat.join wraps
  // R.Game.newRun after boot; the core may call R.Seat.due() and R.Seat.start() itself instead and drop the wrap).
  var KEY = 'rival2.seat.v1', FORMS = ['hunt', 'duel', 'liar', 'cruel'], note = null, lastForm = null;
  function store() { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch (e) { return null; } }
  function log() {
    if (note) return note;
    var raw = null, st = store();
    try { raw = st ? JSON.parse(st.getItem(KEY) || 'null') : null; } catch (e) { raw = null; }
    note = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    if (!note.forms || typeof note.forms !== 'object') note.forms = {};
    return note;
  }
  function put() { var st = store(); try { if (st) st.setItem(KEY, JSON.stringify(log())); } catch (e) { /* a failed write never stops the game */ } }
  function due() { var f = log().forms, i; for (i = 0; i < FORMS.length; i++) if (!f[FORMS[i]]) return false; return !log().done; }
  function start() { E = R.Engine; E.go('seat', {}, 0.8); }
  if (R.Bus) {
    R.Bus.on('fight.end', function (e) { if (e && e.seat !== 'r' && e.form && e.winner === 'p') lastForm = e.form; });
    R.Bus.on('run.start', function (e) { if (e && e.seat !== 'r') lastForm = null; });
    R.Bus.on('run.end', function (e) { if (e && e.seat !== 'r' && e.won && lastForm && FORMS.indexOf(lastForm) >= 0) { log().forms[lastForm] = (log().forms[lastForm] || 0) + 1; put(); } });
  }
  function join() {
    var G = R.Game;
    if (!G || !G.newRun || G.newRun.seat) return false;
    var plainRun = G.newRun;
    G.newRun = function () { if (due()) { start(); return; } return plainRun.apply(G, arguments); };
    G.newRun.seat = true;
    return true;
  }

  R.Scenes = R.Scenes || {};
  R.Scenes.seat = scene;
  R.Seat = { CFG: CFG, ORDER: ORDER, FORMS: FORMS, KEY: KEY, plan: plan, most: most, due: due, start: start, join: join, log: log,
    forget: function () { note = null; } };

  // ?seat=<room> opens the room directly once the page has booted (for tests and for a first look).
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('load', function () {
      var m = null;
      try { m = /[?&]seat=([a-z0-9.]+)/.exec(window.location.search || ''); } catch (e) { m = null; }
      join();
      if (m) setTimeout(function () { R.Engine.go('seat', m[1] === 'all' ? {} : { room: m[1] }); }, 0);
    });
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
