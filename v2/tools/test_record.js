// Tests of record.js and replay.js. Run: node v2/tools/test_record.js   (no dependencies; exits 1 on any failure)
'use strict';
var path = require('path');
var Rec = require(path.join(__dirname, '..', 'src', 'record', 'record.js'));
var Rep = require(path.join(__dirname, '..', 'src', 'record', 'replay.js'));

var checks = 0, fails = 0, section = '';
function check(cond, name) {
  checks++;
  if (!cond) { fails++; console.log('FAIL [' + section + '] ' + name); }
}
function eq(a, b, name) {
  var sa = JSON.stringify(a), sb = JSON.stringify(b);
  checks++;
  if (sa !== sb) {
    fails++;
    console.log('FAIL [' + section + '] ' + name + '\n   got  ' + String(sa).slice(0, 300) + '\n   want ' + String(sb).slice(0, 300));
  }
}
function noThrow(fn, name) {
  checks++;
  try { return fn(); } catch (e) { fails++; console.log('FAIL [' + section + '] ' + name + ' threw: ' + (e && e.message)); return undefined; }
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }

// ---------- a storage-like object that can be made hostile ----------
function makeStore(o) {
  o = o || {};
  var map = {};
  var st = {
    map: map, sets: 0, quota: o.quota === undefined ? Infinity : o.quota, failSet: !!o.failSet, failGet: !!o.failGet,
    getItem: function (k) { if (st.failGet) throw new Error('SecurityError'); return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
    setItem: function (k, v) {
      v = String(v);
      if (st.failSet || v.length > st.quota) { var e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }
      st.sets++; map[k] = v;
    },
    removeItem: function (k) { delete map[k]; }
  };
  return st;
}
function stored(st) { return st.map[Rec.KEY]; }

// ---------- a small model of the shared rule (2.0-rules/RULES.md v1), to make believable exchanges ----------
var MOVES = ['S', 'G', 'F'], DMG = [1, 2, 3, 4, 5, 9], BEATS = { S: 'F', G: 'S', F: 'G' };
var ROOM_OF = [null, 'nave', 'bell', 'kiln', 'wake', 'feast', 'moon', 'seven'];
var END_OF = { S: 'kill', G: 'spare', F: 'betray' };
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function newHand() { return { S: 2, G: 2, F: 2, n: 0 }; }
function leftOf(h) { return [h.S, h.G, h.F]; }
function randomHeld(h, rnd) {
  var held = [], i, j;
  for (i = 0; i < 3; i++) for (j = 0; j < h[MOVES[i]]; j++) held.push(MOVES[i]);
  return held[Math.floor(rnd() * held.length)];
}
function throwBlow(h, k) {
  if (!(h[k] > 0)) throw new Error('test model: threw a blow the hand does not hold: ' + k);
  var info = { k: k, slot: 2 - h[k], pos: h.n + 1, left: leftOf(h) };
  h[k]--; h.n++;
  if (h.n === 6) { h.S = h.G = h.F = 2; h.n = 0; }
  return info;
}
function msCode(ms) { return Math.min(35, Math.round(ms / 250)).toString(36); }

// Plays one whole run into the recorder and returns what was really thrown, to compare with what was written.
// o: run, seed, build, rules, stop:{fight, exchanges} (walk away in the middle), hook(countSoFar), p7hp, quiet7
function playRun(o) {
  var rnd = lcg(o.seed || 1), log = { fights: [], exchanges: 0, blows: { S: 0, G: 0, F: 0 }, ends: { kill: 0, spare: 0, betray: 0 }, fires: [], won: null };
  var form = o.form || 'hunt', fight, stage, stages, php, rhp, ph, rh, rise, turn, bonus, entry, p, r, win, tie, dmg, ms, k, i, ending, over;
  Rec.onRunStart({ run: o.run, build: o.build === undefined ? 'b1' : o.build, rules: o.rules === undefined ? '1' : o.rules, seed: o.seed || 1 });
  for (fight = 1; fight <= 7; fight++) {
    stages = fight === 7 ? 3 : 1;
    php = fight === 7 ? (o.p7hp || 400) : 30;
    for (stage = 1; stage <= stages; stage++) {
      rhp = 30; ph = newHand(); rh = newHand(); rise = 0; turn = 0; bonus = 0; over = false;
      entry = { f: fight, room: ROOM_OF[fight], st: fight === 7 ? stage : 0, rises: [{ m: '', ms: '' }] };
      log.fights.push(entry);
      while (!over) {
        if (o.stop && o.stop.fight === fight && turn >= o.stop.exchanges) return log;
        turn++;
        p = throwBlow(ph, randomHeld(ph, rnd));
        r = throwBlow(rh, randomHeld(rh, rnd));
        win = null; tie = 0; dmg = 0;
        if (p.k === r.k) {
          i = MOVES.indexOf(p.k);
          if (p.left[i] !== r.left[i]) { win = p.left[i] < r.left[i] ? 'p' : 'r'; tie = 1; }
          else if (php !== rhp) { win = php < rhp ? 'p' : 'r'; tie = 1; }
          else { tie = 2; bonus = Math.min(6, bonus + 2); }
        } else win = BEATS[p.k] === r.k ? 'p' : 'r';
        if (win) { dmg = DMG[(win === 'p' ? p : r).pos - 1] + bonus; bonus = 0; if (win === 'p') rhp -= dmg; else php -= dmg; }
        ms = Math.floor(rnd() * 6000);
        Rec.onExchange({
          run: o.run, fight: fight, room: ROOM_OF[fight], form: fight === 7 ? form : null, stage: fight === 7 ? stage : 0,
          rise: rise, turn: turn, p: p, r: r, win: win, dmg: dmg, tie: tie, hp: [php, rhp], ms: ms
        });
        log.exchanges++; log.blows[p.k]++;
        entry.rises[rise].m += p.k + r.k.toLowerCase();
        entry.rises[rise].ms += msCode(ms);
        if (o.hook) o.hook(log.exchanges);
        if (php <= 0) {
          entry.rises[rise].down = 'p'; entry.rises[rise].by = r.k;
          Rec.onFightEnd({ run: o.run, fight: fight, room: ROOM_OF[fight], stage: fight === 7 ? stage : 0, down: 'p', by: r.k, ending: null });
          if (fight === 7) { log.won = false; Rec.onRunEnd({ run: o.run, form: form, won: false }); return log; }
          rise++; turn = 0; php = 30; ph = newHand(); rh = newHand();     // you get up in the same fight
          entry.rises.push({ m: '', ms: '' });
        } else if (rhp <= 0) {
          ending = (fight < 7 || stage === stages) ? END_OF[p.k] : null;
          entry.rises[rise].down = 'r'; entry.rises[rise].by = p.k;
          if (ending) { entry.end = ending; log.ends[ending]++; }
          Rec.onFightEnd({ run: o.run, fight: fight, room: ROOM_OF[fight], stage: fight === 7 ? stage : 0, down: 'r', by: p.k, ending: ending });
          over = true;
        }
      }
    }
    if (fight < 7) {
      k = rnd() < 0.5 ? 'heal' : 'mend';
      i = rnd() < 0.3 ? 'page' + fight : null;
      log.fires.push((k === 'heal' ? 'h' : 'm') + (i ? ':' + i : ''));
      Rec.onFire({ run: o.run, after: fight, took: k, burned: i });
    }
  }
  log.won = true;
  Rec.onRunEnd({ run: o.run, form: form, won: true });
  return log;
}
function logM(log, room) {
  var m = '', i, j;
  for (i = 0; i < log.fights.length; i++) if (log.fights[i].room === room) for (j = 0; j < log.fights[i].rises.length; j++) m += log.fights[i].rises[j].m;
  return m;
}
// The reload-exact property, on whatever the store holds now: read back and written again gives the same bytes.
function reloadExact(st, name) {
  var before = stored(st), sets;
  Rec.init(st);
  sets = st.sets;
  Rec.commit();
  check(stored(st) === before, name + ': written, read back and written again is byte-identical');
  check(st.sets === sets, name + ': the second write had nothing to change');
  check(Rec.serialize() === before, name + ': serialize() of the reloaded record equals the stored bytes');
  check(JSON.stringify(Rec.repair(JSON.parse(before))) === before, name + ': repair is a fixed point on stored bytes');
}

// =====================================================================================================
section = '1 full run';
(function () {
  var st = makeStore(), log, d, run, i;
  Rec.init(st); Rec.reset();
  log = playRun({ run: 1, seed: 11 });
  d = JSON.parse(stored(st));
  eq(Object.keys(d), ['v', 'sum', 'first', 'runs'], 'top-level keys and their order');
  check(d.v === 1, 'v is 1');
  check(d.runs.length === 1, 'one run');
  run = d.runs[0];
  eq(Object.keys(run), ['n', 'build', 'rules', 'seed', 'done', 'form', 'f', 'fires', 'won'], 'run keys and their order');
  eq([run.n, run.build, run.rules, run.seed, run.done, run.form, run.won], [1, 'b1', '1', 11, 1, 'hunt', 1], 'run header');
  eq(run.f, log.fights, 'every fight, stage and rise equals what was thrown (m, ms, down, by, end)');
  eq(run.fires, log.fires, 'fires');
  check(run.f.length === 9, 'six rooms and three stages of fight 7');
  eq(d.sum, { runs: 1, end: log.ends, blows: log.blows }, 'sum');
  check(d.sum.blows.S + d.sum.blows.G + d.sum.blows.F === log.exchanges, 'sum.blows adds up to the exchanges');
  check(d.sum.end.kill + d.sum.end.spare + d.sum.end.betray === 7, 'seven endings counted');
  eq(Object.keys(d.first), ROOM_OF.slice(1), 'first has the seven rooms');
  for (i = 1; i <= 7; i++) {
    check(d.first[ROOM_OF[i]].m === logM(log, ROOM_OF[i]), 'first.' + ROOM_OF[i] + '.m is everything thrown there');
    check(d.first[ROOM_OF[i]].run === 1 && d.first[ROOM_OF[i]].rules === '1', 'first.' + ROOM_OF[i] + ' run and rules');
  }
  eq(Object.keys(d.first.nave), ['run', 'rules', 'm', 'by', 'end'], 'first room keys and their order');
  check(d.first.nave.end === run.f[0].end && d.first.nave.by === run.f[0].rises[run.f[0].rises.length - 1].by, 'first.nave by and end');
  check(d.first.seven.end === run.f[8].end && !!d.first.seven.end, 'first.seven ends with the last stage');
  check(/^(?:[SGF][sgf])+$/.test(run.f[0].rises[0].m), 'm is capitals for the hood, small letters for the Rival');
  check(run.f[0].rises[0].ms.length * 2 === run.f[0].rises[0].m.length, 'ms has one digit per exchange');
  eq(Rec.moves('SgFfGs', 'p'), ['S', 'F', 'G'], 'moves() of the hood');
  eq(Rec.moves('SgFfGs', 'r'), ['G', 'F', 'S'], 'moves() of the Rival');
  eq([Rec.msDigit(0), Rec.msDigit(249), Rec.msDigit(2500), Rec.msDigit(8750), Rec.msDigit(999999), Rec.msDigit(-5), Rec.msDigit(NaN), Rec.msDigit('x')],
     ['0', '1', 'a', 'z', 'z', '0', '0', '0'], 'thinking time digits: steps of 250 ms, capped at z');
  eq(Rec.msList('0az'), [0, 2500, 8750], 'msList()');
  check(Rec.persistent === true && Rec.wrote === 'full', 'flags after a good write');
  check(st.sets >= log.exchanges, 'written after every exchange (' + st.sets + ' writes, ' + log.exchanges + ' exchanges)');
  reloadExact(st, 'full run');
  check(JSON.stringify(Rec.data) === stored(st), 'Record.data is the stored record');
})();

// =====================================================================================================
section = '2 first per room';
(function () {
  var st = makeStore(), a, b, d, kilnHalf, i, room, reloads = 0;
  Rec.init(st); Rec.reset();
  a = playRun({ run: 1, seed: 21, stop: { fight: 3, exchanges: 5 } });        // walks away in the Kiln
  d = JSON.parse(stored(st));
  eq(Object.keys(d.first), ['nave', 'bell', 'kiln'], 'an abandoned first run still gives three rooms');
  kilnHalf = d.first.kiln.m;
  check(kilnHalf.length === 10 && kilnHalf === logM(a, 'kiln'), 'the Kiln holds the five exchanges that were thrown');
  check(d.first.kiln.end === undefined && d.first.kiln.by === undefined, 'no ending on a room that was walked out of');
  check(d.runs[0].done === 0, 'the abandoned run is not done');
  // The later run, with a reload in the middle of fights (the page is closed and opened again).
  b = playRun({ run: 2, seed: 22, hook: function (n) { if (n % 37 === 0) { Rec.init(st); reloads++; } } });
  check(reloads >= 3, 'the later run was reloaded ' + reloads + ' times mid-fight');
  d = JSON.parse(stored(st));
  eq(Object.keys(d.first), ROOM_OF.slice(1), 'seven rooms after the later run');
  for (i = 1; i <= 3; i++) {
    room = ROOM_OF[i];
    check(d.first[room].run === 1 && d.first[room].m === logM(a, room), 'first.' + room + ' is still run 1');
  }
  check(d.first.kiln.m === kilnHalf && d.first.kiln.end === undefined, 'the later run did not grow or end the Kiln of run 1');
  for (i = 4; i <= 7; i++) {
    room = ROOM_OF[i];
    check(d.first[room].run === 2 && d.first[room].m === logM(b, room), 'first.' + room + ' comes from run 2, whole, across reloads');
    check(!!d.first[room].end, 'first.' + room + ' has its ending');
  }
  eq(d.runs[1].f, b.fights, 'run 2 is whole across reloads');
  check(d.runs.length === 2 && d.sum.runs === 2, 'two runs counted');
  check(d.sum.blows.S + d.sum.blows.G + d.sum.blows.F === a.exchanges + b.exchanges, 'blows of both runs');
  // A third run changes nothing in first.
  var before = JSON.stringify(d.first);
  playRun({ run: 3, seed: 23 });
  check(JSON.stringify(JSON.parse(stored(st)).first) === before, 'a third run changes nothing in first');
  reloadExact(st, 'three runs');
})();

// =====================================================================================================
section = '3 pruning';
(function () {
  var st = makeStore(), n, log, tot = { S: 0, G: 0, F: 0 }, ends = { kill: 0, spare: 0, betray: 0 }, d, first1, k, logs = [];
  Rec.init(st); Rec.reset();
  for (n = 1; n <= 15; n++) {
    log = playRun({ run: n, seed: 300 + n });
    logs.push(log);
    for (k in tot) tot[k] += log.blows[k];
    for (k in ends) ends[k] += log.ends[k];
    if (n === 1) first1 = JSON.stringify(JSON.parse(stored(st)).first);
    if (n === 12) check(JSON.parse(stored(st)).runs.length === 12, 'twelve runs are all kept');
    if (n === 13) eq(JSON.parse(stored(st)).runs.map(function (r) { return r.n; }), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 'the thirteenth run pushes out the first');
  }
  d = JSON.parse(stored(st));
  check(d.runs.length === 12, 'twelve runs kept after fifteen');
  eq(d.runs.map(function (r) { return r.n; }), [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 'the last twelve, in order');
  eq(d.sum, { runs: 15, end: ends, blows: tot }, 'sum still counts all fifteen');
  check(JSON.stringify(d.first) === first1, 'first is untouched by pruning');
  check(d.first.nave.run === 1, 'first still names run 1, which is gone from runs');
  eq(d.runs[11].f, logs[14].fights, 'the newest run is whole');
  eq(d.runs[0].f, logs[3].fights, 'the oldest kept run is whole');
  reloadExact(st, 'fifteen runs');
})();

// =====================================================================================================
section = '4 reload-exact';
(function () {
  var st = makeStore(), states = 0;
  Rec.init(st); Rec.reset();
  // At many moments in a run: copy the bytes, load them in a fresh store, write again, compare.
  playRun({ run: 1, seed: 41, hook: function (n) {
    if (n % 23 !== 0) return;
    var bytes = stored(st), st2 = makeStore(), again;
    st2.map[Rec.KEY] = bytes;
    Rec.init(st2); Rec.commit();
    again = stored(st2);
    states++;
    check(again === bytes, 'mid-run state ' + states + ' is byte-identical after a reload');
    check(st2.sets === 0, 'mid-run state ' + states + ': nothing had to be written');
    Rec.init(st);
  } });
  check(states >= 5, states + ' mid-run states compared');
  reloadExact(st, 'after the run');
  // A record with keys in another order, numbers as strings and extra keys: one write makes it canonical, then it is fixed.
  var odd = { runs: JSON.parse(stored(st)).runs, extra: { z: 1, a: [1, 2] }, first: JSON.parse(stored(st)).first, v: 1, sum: JSON.parse(stored(st)).sum, 7: 'seven' };
  var st3 = makeStore(), once;
  st3.map[Rec.KEY] = JSON.stringify(odd);
  Rec.init(st3); Rec.commit();
  once = stored(st3);
  reloadExact(st3, 'a record written by other hands');
  check(stored(st3) === once, 'canonical after one write');
})();

// =====================================================================================================
section = '5 damage';
(function () {
  var st, good, goodObj, d, i, c, ok, cutFirstEnd, out, st2, log, bad, n;

  // ---- a good record of two runs to damage ----
  st = makeStore(); Rec.init(st); Rec.reset();
  playRun({ run: 1, seed: 51 }); playRun({ run: 2, seed: 52 });
  good = stored(st); goodObj = JSON.parse(good);

  // ---- 5a quota: every write fails ----
  st = makeStore({ failSet: true }); Rec.init(st); Rec.reset();
  out = noThrow(function () { return Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 5 }); }, 'onRunStart with storage that is full');
  check(out === false, 'a failed write returns false');
  log = noThrow(function () { return playRun({ run: 1, seed: 5 }); }, 'a whole run with storage that is full');
  check(stored(st) === undefined, 'nothing reached storage');
  check(Rec.persistent === false && Rec.wrote === 'none', 'flags say memory only');
  eq(Rec.data.runs[0].f, log.fights, 'the run is whole in memory all the same');
  check(Rec.data.sum.runs === 1 && Object.keys(Rec.data.first).length === 7, 'sum and first are whole in memory');
  st.failSet = false;
  check(Rec.commit() === true && JSON.parse(stored(st)).runs[0].f.length === 9, 'when room comes back the next write stores everything');

  // ---- 5b quota: no room for the whole record, room for a smaller one ----
  st = makeStore(); st.map[Rec.KEY] = good; Rec.init(st);
  st.quota = good.length + 200;                         // the third run will not fit whole
  log = noThrow(function () { return playRun({ run: 3, seed: 53 }); }, 'a run that outgrows the quota');
  d = JSON.parse(stored(st));
  check(Rec.wrote === 'slim', 'the smaller record was written (wrote = ' + Rec.wrote + ')');
  check(d.runs.length === 1 && d.runs[0].n === 3, 'the smaller record holds the latest run');
  eq(d.runs[0].f, log.fights, 'the latest run is whole in the smaller record');
  eq(d.sum, Rec.data.sum, 'sum is whole in the smaller record');
  eq(d.first, Rec.data.first, 'first is whole in the smaller record');
  eq(d.first, goodObj.first, 'first is what it was before the quota ran out');
  check(Rec.data.runs.length === 3, 'memory still holds all three runs');
  st.quota = Infinity;
  check(Rec.commit() === true && Rec.wrote === 'full' && JSON.parse(stored(st)).runs.length === 3, 'with room again the whole record is written');
  reloadExact(st, 'after the quota');
  // no room even for the latest run: sum and first alone
  st = makeStore(); st.map[Rec.KEY] = good; Rec.init(st);
  st.quota = JSON.stringify({ v: 1, sum: goodObj.sum, first: goodObj.first, runs: [] }).length + 40;
  noThrow(function () { return playRun({ run: 3, seed: 53 }); }, 'a run with room for sum and first only');
  d = JSON.parse(stored(st));
  check(Rec.wrote === 'bare' && d.runs.length === 0, 'sum and first alone were written (wrote = ' + Rec.wrote + ')');
  eq(d.first, goodObj.first, 'first survives with no room for any run');
  check(d.sum.runs === 3 && d.sum.blows.S > goodObj.sum.blows.S, 'sum goes on counting with no room for any run');

  // ---- 5c null storage, and storage that throws on read ----
  st = makeStore(); Rec.init(st); Rec.reset();
  noThrow(function () { Rec.init(null); }, 'init(null)');
  log = noThrow(function () { return playRun({ run: 1, seed: 54 }); }, 'a run with no storage');
  eq(Rec.data.runs[0].f, log.fights, 'a run with no storage is whole in memory');
  check(Rec.persistent === false, 'not persistent without storage');
  Rec.init(null);
  check(Rec.data.runs.length === 1 && Rec.data.runs[0].f.length === 9, 'a second init(null) finds the record in memory');
  Rec.init(undefined); Rec.init(5); Rec.init({}); Rec.init({ getItem: 1, setItem: 2 });
  check(Rec.data.runs.length === 1, 'things that are not storage are treated as none');
  st = makeStore({ failGet: true });
  noThrow(function () { Rec.init(st); }, 'init with storage that throws on read');
  check(Rec.data.runs.length === 1, 'storage that cannot be read: memory stands in');
  noThrow(function () { Rec.onExchange({ run: 1, fight: 7, room: 'seven', stage: 3, rise: 0, turn: 999, p: { k: 'S' }, r: { k: 'G' }, ms: 1 }); }, 'exchange after unreadable storage');
  st = makeStore(); st.map[Rec.KEY] = { not: 'a string' };
  st.getItem = function () { return { not: 'a string' }; };
  noThrow(function () { Rec.init(st); }, 'init with storage that returns an object');
  check(Rec.data.runs.length === 0 && Rec.data.sum.runs === 0, 'storage that was read and holds no record is believed empty');

  // ---- 5d broken JSON that holds nothing ----
  var junk = ['', 'null', 'true', '42', '"text"', '[]', '[1,2,3]', '{', '}', 'undefined', '{"v":1,,}', '\u0000\u0001', 'x'.repeat(5000), '{"sum":'];
  for (i = 0; i < junk.length; i++) {
    st = makeStore(); st.map[Rec.KEY] = junk[i];
    noThrow(function () { Rec.init(st); }, 'init on junk ' + i);
    eq(Rec.data, { v: 1, sum: { runs: 0, end: { kill: 0, spare: 0, betray: 0 }, blows: { S: 0, G: 0, F: 0 } }, first: {}, runs: [] }, 'junk ' + i + ' gives an empty record');
    out = noThrow(function () { return Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'G' }, ms: 500 }); }, 'exchange after junk ' + i);
    check(out === true && JSON.parse(stored(st)).first.nave.m === 'Sg', 'the game records on after junk ' + i);
  }
  st = makeStore(); st.map[Rec.KEY] = '{"v":1,,}'; Rec.init(st);
  check(Rec.damaged === true && st.map[Rec.BAD_KEY] === '{"v":1,,}', 'text that did not parse is set aside under ' + Rec.BAD_KEY);

  // ---- 5e truncated at every byte (one run), and at many places (two runs) ----
  st = makeStore(); Rec.init(st); Rec.reset();
  playRun({ run: 1, seed: 55 });
  var one = stored(st), oneObj = JSON.parse(one);
  cutFirstEnd = one.indexOf(',"runs":[');
  var threw = 0, lostSum = 0, lostFirst = 0, badRoom = 0, kept = 0, notExact = 0, noRec = 0, room, w1;
  for (c = 0; c < one.length; c++) {
    st = makeStore(); st.map[Rec.KEY] = one.slice(0, c);
    try {
      Rec.init(st);
      d = Rec.data;
      if (c >= cutFirstEnd) {
        kept++;
        if (JSON.stringify(d.sum) !== JSON.stringify(oneObj.sum)) lostSum++;
        if (JSON.stringify(d.first) !== JSON.stringify(oneObj.first)) lostFirst++;
      }
      for (room in d.first) {                              // whatever of first is kept is a true head of what was there
        if (!oneObj.first[room] || oneObj.first[room].m.indexOf(d.first[room].m) !== 0 || d.first[room].m.length % 2) badRoom++;
      }
      if (Rec.onExchange({ run: 2, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'F' }, r: { k: 'S' }, ms: 100 }) !== true) noRec++;
      w1 = stored(st);
      Rec.init(st); Rec.commit();
      if (stored(st) !== w1) notExact++;
    } catch (e) { threw++; }
  }
  check(threw === 0, 'cut at each of ' + one.length + ' bytes: never throws (' + threw + ' threw)');
  check(kept > 1000, kept + ' cuts fall after first');
  check(lostSum === 0, 'cut anywhere in runs: sum is whole (' + lostSum + ' lost)');
  check(lostFirst === 0, 'cut anywhere in runs: first is whole (' + lostFirst + ' lost)');
  check(badRoom === 0, 'cut anywhere: every kept room of first is a true head of the original (' + badRoom + ' wrong)');
  check(noRec === 0, 'cut anywhere: the next exchange is recorded and stored (' + noRec + ' not)');
  check(notExact === 0, 'cut anywhere: what is then written is reload-exact (' + notExact + ' not)');
  // two runs: a cut in the second run keeps the first run whole
  threw = 0; lostSum = 0; lostFirst = 0; n = 0; var lostRun = 0, run2at = good.indexOf(',{"n":2,');
  for (c = run2at; c < good.length; c += 7) {
    st = makeStore(); st.map[Rec.KEY] = good.slice(0, c);
    try {
      Rec.init(st); d = Rec.data; n++;
      if (JSON.stringify(d.sum) !== JSON.stringify(goodObj.sum)) lostSum++;
      if (JSON.stringify(d.first) !== JSON.stringify(goodObj.first)) lostFirst++;
      if (JSON.stringify(d.runs[0]) !== JSON.stringify(goodObj.runs[0])) lostRun++;
    } catch (e) { threw++; }
  }
  check(threw === 0 && n > 100, 'two runs cut at ' + n + ' places in the second: never throws');
  check(lostSum === 0 && lostFirst === 0, 'two runs cut in the second: sum and first are whole');
  check(lostRun === 0, 'two runs cut in the second: the first run is whole');
  st = makeStore(); st.map[Rec.KEY] = good.slice(0, good.length - 300); Rec.init(st);
  check(Rec.damaged === true, 'a truncated record is flagged damaged');
  check(st.map[Rec.BAD_KEY] === good.slice(0, good.length - 300), 'and its text is set aside');
  check(Rec.data.runs.length === 2 && Rec.data.runs[1].f.length >= 1, 'the cut run keeps the fights that were whole');
  // garbage in the middle, not at the end
  bad = good.slice(0, run2at + 40) + '#@!' + good.slice(run2at + 40);
  st = makeStore(); st.map[Rec.KEY] = bad;
  noThrow(function () { Rec.init(st); }, 'garbage in the middle of runs');
  eq(Rec.data.sum, goodObj.sum, 'garbage in the middle of runs: sum is whole');
  eq(Rec.data.first, goodObj.first, 'garbage in the middle of runs: first is whole');
  eq(Rec.data.runs[0], goodObj.runs[0], 'garbage in the middle of runs: the run before it is whole');

  // ---- 5f hand-edited: bad runs entries never cost first or sum ----
  var badRuns = [
    'garbage', 12, null, {}, [null], [5, 'x', null, [], {}, { n: 'one' }, { n: -2 }, { n: 1.5 }],
    [{ n: 2, f: 'nope', fires: 7 }], [{ n: 2, f: [null, 4, { f: 1 }, { f: 1, room: 'nave' }, { f: 1, room: 'nave', rises: 'x' }, { f: 1, room: 'nave', rises: [null, {}, { m: 5 }] }] }],
    [{ n: 2, f: [{ f: 'x', room: 'nave', rises: [{ m: 'Sg' }] }, { f: 1, room: 7, rises: [{ m: 'Sg' }] }, { f: 1, room: '', rises: [{ m: 'Sg' }] }] }]
  ];
  for (i = 0; i < badRuns.length; i++) {
    d = clone(goodObj); d.runs = badRuns[i];
    st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d);
    noThrow(function () { Rec.init(st); }, 'bad runs ' + i);
    eq(Rec.data.sum, goodObj.sum, 'bad runs ' + i + ': sum is whole');
    eq(Rec.data.first, goodObj.first, 'bad runs ' + i + ': first is whole');
    out = Rec.data.runs.filter(function (r) { return !(r && r.n >= 1 && Array.isArray(r.f) && Array.isArray(r.fires)); });
    check(out.length === 0, 'bad runs ' + i + ': what is kept of runs is well formed');
    reloadExactAfterWrite(st, 'bad runs ' + i);
  }
  // one bad entry between good ones: the good ones stay
  d = clone(goodObj); d.runs = [goodObj.runs[0], { n: 'x', f: 1 }, null, goodObj.runs[1]];
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  eq(Rec.data.runs, goodObj.runs, 'a bad entry between good runs: the good runs are whole');
  // runs out of order and twice
  d = clone(goodObj); d.runs = [goodObj.runs[1], goodObj.runs[0], goodObj.runs[1]];
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  eq(Rec.data.runs, goodObj.runs, 'runs out of order and doubled are put right');
  // a rise that was edited: the valid head of m is kept and ms is made to fit
  d = clone(goodObj); d.runs = [{ n: 2, rules: 1, f: [{ f: 1, room: 'nave', st: 'x', rises: [{ m: 'SgFsXXGg', ms: 'zz!!', down: 'q', by: 'K' }, { m: 'Gs', ms: 'abcdef', down: 'r', by: 'G' }], end: 'maim' }] }];
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  eq(Rec.data.runs, [{ n: 2, build: null, rules: '1', seed: null, done: 0, form: null, f: [{ f: 1, room: 'nave', st: 0, rises: [{ m: 'SgFs', ms: 'zz' }, { m: 'Gs', ms: 'a', down: 'r', by: 'G' }] }], fires: [] }], 'an edited run is repaired field by field');
  eq(Rec.data.first, goodObj.first, 'an edited run does not touch first');

  // ---- 5g hand-edited sum and first ----
  var badSums = [undefined, null, 'x', 7, [], {}, { runs: 'many', end: null, blows: { S: -4, G: 1.5, F: '9' } }, { runs: -1, end: { kill: NaN }, blows: [] }];
  for (i = 0; i < badSums.length; i++) {
    d = clone(goodObj); if (badSums[i] === undefined) delete d.sum; else d.sum = badSums[i];
    st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d);
    noThrow(function () { Rec.init(st); }, 'bad sum ' + i);
    eq(Rec.data.sum, goodObj.sum, 'bad sum ' + i + ': counted again from the kept runs (all runs are kept here, so it is exact)');
    eq(Rec.data.first, goodObj.first, 'bad sum ' + i + ': first is whole');
    eq(Rec.data.runs, goodObj.runs, 'bad sum ' + i + ': runs are whole');
  }
  d = clone(goodObj); d.sum = { runs: 40, end: { kill: 100, spare: 0, betray: 'x' }, blows: { S: 5000, G: 0, F: 1 } };
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  eq(Rec.data.sum, { runs: 40, end: { kill: 100, spare: goodObj.sum.end.spare, betray: goodObj.sum.end.betray }, blows: { S: 5000, G: goodObj.sum.blows.G, F: goodObj.sum.blows.F } },
     'a sum that holds more than the kept runs is believed; a number below what the runs show is raised to it');
  var badFirsts = [undefined, null, 'x', [], { nave: 'x', bell: null, kiln: { m: 5 }, wake: { m: '' }, feast: { m: 'gS' } }];
  for (i = 0; i < badFirsts.length; i++) {
    d = clone(goodObj); if (badFirsts[i] === undefined) delete d.first; else d.first = badFirsts[i];
    st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d);
    noThrow(function () { Rec.init(st); }, 'bad first ' + i);
    eq(Rec.data.sum, goodObj.sum, 'bad first ' + i + ': sum is whole');
    eq(Rec.data.runs, goodObj.runs, 'bad first ' + i + ': runs are whole');
    check(Object.keys(Rec.data.first).length === 7, 'bad first ' + i + ': the rooms are filled again from the earliest kept run');
    check(Rec.data.first.nave.run === 1 && Rec.data.first.nave.m === goodObj.first.nave.m && Rec.data.first.nave.end === goodObj.first.nave.end && Rec.data.first.nave.by === goodObj.first.nave.by,
          'bad first ' + i + ': the Nave is what run 1 threw there');
    reloadExactAfterWrite(st, 'bad first ' + i);
  }
  d = clone(goodObj); d.first.nave = { run: 'x', rules: 3, m: 'SgFf??', by: 'Q', end: 'no', note: 'mine' }; d.first.cellar = { run: 9, rules: '4', m: 'Gg' };
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  eq(Rec.data.first.nave, { run: 0, rules: '3', m: 'SgFf', note: 'mine' }, 'an edited room keeps the valid head of its blows');
  eq(Rec.data.first.cellar, { run: 9, rules: '4', m: 'Gg' }, 'a room this build does not know is kept');
  eq(Rec.data.first.bell, goodObj.first.bell, 'the other rooms are untouched');
  check(Rec.data.sum.runs === 9, 'sum.runs is never below a run that first names');

  // ---- 5h unknown top-level keys are kept, through writes, reloads and the smaller record ----
  d = clone(goodObj); d.future = { a: [1, { b: 2 }], c: null }; d.note = 'kept'; d.zero = 0;
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  playRun({ run: 3, seed: 58 });
  out = JSON.parse(stored(st));
  eq([out.future, out.note, out.zero], [d.future, 'kept', 0], 'unknown top-level keys are kept through a run');
  eq(Object.keys(out), ['v', 'sum', 'first', 'runs', 'future', 'note', 'zero'], 'they come after the known keys');
  reloadExact(st, 'with unknown keys');
  st.quota = stored(st).length - 500;
  Rec.onRunStart({ run: 4, build: 'b', rules: '1', seed: 1 });
  Rec.onExchange({ run: 4, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'G' }, ms: 1 });
  check(Rec.wrote === 'slim' && JSON.parse(stored(st)).note === 'kept', 'the smaller record keeps them too');
  // a record of a later format is read but never written over
  d = clone(goodObj); d.v = 2; d.shape = 'new';
  st = makeStore(); st.map[Rec.KEY] = JSON.stringify(d); Rec.init(st);
  bad = stored(st);
  check(Rec.foreign === true, 'a record with v 2 is flagged foreign');
  eq(Rec.data.first, goodObj.first, 'a later record is still read as far as it can be');
  out = noThrow(function () { return playRun({ run: 3, seed: 59 }); }, 'a run on top of a later record');
  check(stored(st) === bad && st.sets === 0, 'a later record is never written over');
  check(Rec.data.runs.length === 3, 'the run is kept in memory');

  // ---- 5i bad calls from the core ----
  st = makeStore(); Rec.init(st); Rec.reset();
  var names = ['onRunStart', 'onExchange', 'onFightEnd', 'onFire', 'onRunEnd'];
  var args = [undefined, null, 0, 'x', [], {}, { run: 'a' }, { run: 1 }, { run: 1, fight: 'x', room: null, p: null, r: 3 }, { run: 1, fight: 1, room: 'nave', p: { k: 'X' }, r: { k: 'S' } },
              { run: 1, fight: 1, room: '__proto__', p: { k: 'S' }, r: { k: 'S' } }, { run: 1, fight: 0, room: 'nave', p: { k: 'S' }, r: { k: 'S' } }, { run: -1, after: 'x', took: 'eat' }, { run: 1, down: 'x', by: 9, ending: 'maim' }];
  threw = 0;
  names.forEach(function (nm) { args.forEach(function (a) { try { Rec[nm](a); } catch (e) { threw++; } }); });
  check(threw === 0, 'no handler throws on any bad argument (' + names.length * args.length + ' calls)');
  check(Rec.data.runs.every(function (r) { return r.f.length === 0; }), 'no bad exchange was written');
  eq(Rec.data.first, {}, 'no bad exchange reached first');
  eq(Rec.data.sum.blows, { S: 0, G: 0, F: 0 }, 'no bad exchange was counted');
  check(({}).polluted === undefined && Object.keys(Object.prototype).length === 0, 'nothing leaked onto Object.prototype');
  // a cyclic or odd exchange object
  Rec.onRunStart({ run: 50, build: 'b', rules: '1', seed: 1 });
  var cyc = { run: 50, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'G' }, ms: 1 }; cyc.self = cyc; cyc.p.back = cyc;
  out = noThrow(function () { return Rec.onExchange(cyc); }, 'a cyclic exchange object');
  check(Rec.data.first.nave.m === 'Sg', 'only the plain fields of an exchange are read');

  function reloadExactAfterWrite(s, name) {
    Rec.commit();
    var w = stored(s);
    Rec.init(s); Rec.commit();
    check(stored(s) === w, name + ': once repaired and written, it is reload-exact');
  }
})();

// =====================================================================================================
section = '6 told twice, and a save that was erased';
(function () {
  var st = makeStore(), d, x;
  Rec.init(st); Rec.reset();
  Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 9 });
  x = function (turn, pk, rk, rise) { return { run: 1, fight: 1, room: 'nave', stage: 0, rise: rise || 0, turn: turn, p: { k: pk }, r: { k: rk }, ms: 300 }; };
  check(Rec.onExchange(x(1, 'S', 'G')) === true, 'exchange 1');
  check(Rec.onExchange(x(2, 'F', 'F')) === true, 'exchange 2');
  Rec.init(st);                                                  // a reload; the core replays its last exchange
  check(Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 9 }) === true, 'the same run started again is the same run');
  check(Rec.onExchange(x(2, 'F', 'F')) === false, 'the same exchange told twice is written once');
  Rec.onExchange(x(3, 'G', 'S'));
  d = Rec.data;
  check(d.runs.length === 1 && d.sum.runs === 1, 'still one run');
  check(d.runs[0].f[0].rises[0].m === 'SgFfGs' && d.first.nave.m === 'SgFfGs', 'three exchanges, none doubled, in the run and in first');
  eq(d.sum.blows, { S: 1, G: 1, F: 1 }, 'none doubled in sum');
  Rec.onFightEnd({ run: 1, fight: 1, room: 'nave', stage: 0, down: 'p', by: 'S', ending: null });
  check(Rec.onFightEnd({ run: 1, fight: 1, room: 'nave', stage: 0, down: 'p', by: 'S', ending: null }) === false, 'a fall told twice is written once');
  check(Rec.onExchange(x(3, 'G', 'S')) === false, 'an exchange of the rise that is over is not written again');
  Rec.onExchange(x(1, 'S', 'F', 1));
  Rec.onFightEnd({ run: 1, fight: 1, room: 'nave', stage: 0, down: 'r', by: 'S', ending: 'kill' });
  Rec.onFightEnd({ run: 1, fight: 1, room: 'nave', stage: 0, down: 'r', by: 'S', ending: 'kill' });
  d = Rec.data;
  eq(d.runs[0].f[0], { f: 1, room: 'nave', st: 0, rises: [{ m: 'SgFfGs', ms: '111', down: 'p', by: 'S' }, { m: 'Sf', ms: '1', down: 'r', by: 'S' }], end: 'kill' }, 'two rises, each with who fell and by what');
  eq(d.sum.end, { kill: 1, spare: 0, betray: 0 }, 'an ending told twice is counted once');
  eq(d.first.nave, { run: 1, rules: '1', m: 'SgFfGsSf', by: 'S', end: 'kill' }, 'first holds both rises and the ending');
  check(Rec.onExchange(x(1, 'G', 'G', 0)) === false, 'an exchange of an earlier rise is stale');
  Rec.onFire({ run: 1, after: 1, took: 'heal', burned: null });
  check(Rec.onFire({ run: 1, after: 1, took: 'heal', burned: null }) === false, 'a fire told twice is written once');
  Rec.onFire({ run: 1, after: 3, took: 'mend', burned: 'p7' });
  eq(Rec.data.runs[0].fires, ['h', '-', 'm:p7'], 'fires in order, a missed one marked, a burned page named');
  check(Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 1, turn: 2, p: { k: 'S' }, r: { k: 'S' }, ms: 1 }) === true, 'the fight on top is still open to its next exchange');
  Rec.onExchange({ run: 1, fight: 2, room: 'bell', stage: 0, rise: 0, turn: 1, p: { k: 'G' }, r: { k: 'S' }, ms: 1 });
  check(Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 1, turn: 3, p: { k: 'S' }, r: { k: 'S' }, ms: 1 }) === false, 'an exchange of a fight that is behind is stale');
  Rec.onRunEnd({ run: 1, form: null, won: false });
  check(Rec.onRunEnd({ run: 1, form: null, won: false }) === false, 'a run ended twice is ended once');
  check(Rec.onExchange({ run: 1, fight: 2, room: 'bell', stage: 0, rise: 0, turn: 2, p: { k: 'G' }, r: { k: 'S' }, ms: 1 }) === false, 'nothing is written to a run that is done');
  check(Rec.data.runs[0].done === 1 && Rec.data.runs[0].won === 0, 'done and lost');

  // the save is erased and the core counts from run 1 again: the first of the real run 1 must not grow
  st = makeStore(); Rec.init(st); Rec.reset();
  Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 100 });
  Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'G' }, ms: 1 });
  Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 2, p: { k: 'S' }, r: { k: 'F' }, ms: 1 });
  Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 200 });     // another seed: another run
  Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'G' }, r: { k: 'G' }, ms: 1 });
  Rec.onFightEnd({ run: 1, fight: 1, room: 'nave', stage: 0, down: 'r', by: 'G', ending: 'spare' });
  d = Rec.data;
  check(d.runs.length === 2 && d.runs[1].n === 2 && d.runs[1].cr === 1, 'the recorder counts it as run 2 and notes the core called it 1');
  eq(d.first.nave, { run: 1, rules: '1', m: 'SgSf' }, 'the first Nave did not grow and took no ending from the other run');
  check(d.runs[1].f[0].rises[0].m === 'Gg' && d.runs[1].f[0].end === 'spare', 'the new run is recorded as its own');
  // one run that stands in a room, leaves it and comes back: first is the first stay only
  st = makeStore(); Rec.init(st); Rec.reset();
  Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 1 });
  Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'G' }, ms: 1 });
  Rec.onExchange({ run: 1, fight: 2, room: 'bell', stage: 0, rise: 0, turn: 1, p: { k: 'F' }, r: { k: 'G' }, ms: 1 });
  Rec.onExchange({ run: 1, fight: 3, room: 'nave', stage: 0, rise: 0, turn: 1, p: { k: 'G' }, r: { k: 'G' }, ms: 1 });
  Rec.onFightEnd({ run: 1, fight: 3, room: 'nave', stage: 0, down: 'r', by: 'G', ending: 'spare' });
  eq(Rec.data.first.nave, { run: 1, rules: '1', m: 'Sg' }, 'a room come back to in the same run does not grow first or give it an ending');
  // and a fight that goes on after its ending was told: first is closed by the ending
  Rec.onExchange({ run: 1, fight: 4, room: 'wake', stage: 0, rise: 0, turn: 1, p: { k: 'S' }, r: { k: 'F' }, ms: 1 });
  Rec.onFightEnd({ run: 1, fight: 4, room: 'wake', stage: 0, down: 'r', by: 'S', ending: 'kill' });
  Rec.onExchange({ run: 1, fight: 4, room: 'wake', stage: 0, rise: 1, turn: 1, p: { k: 'F' }, r: { k: 'F' }, ms: 1 });
  eq(Rec.data.first.wake, { run: 1, rules: '1', m: 'Sf', by: 'S', end: 'kill' }, 'first is closed by its ending');
  check(Rec.data.runs[0].f[3].rises.length === 2, 'while the run itself keeps what came after');
  reloadExact(st, 'a room come back to');
  // an exchange with no run started at all still lands somewhere
  st = makeStore(); Rec.init(st); Rec.reset();
  Rec.onExchange({ run: 5, fight: 2, room: 'bell', stage: 0, rise: 0, turn: 1, p: { k: 'F' }, r: { k: 'G' }, ms: 1 });
  d = Rec.data;
  check(d.runs.length === 1 && d.runs[0].n === 1 && d.runs[0].cr === 5 && d.first.bell.m === 'Fg', 'an exchange before any run start opens a run by itself');
  reloadExact(st, 'a run opened by an exchange');
})();

// =====================================================================================================
section = '7 replay';
(function () {
  var c, h, out, i, k, v, rnd, list, thrown, expect, p, wraps;
  function view(hand) { return { left: leftOf(hand) }; }
  // in order while the hand holds them
  c = Rep.replayChooser('SgGfFsSgGfFs');
  h = newHand(); thrown = [];
  for (i = 0; i < 6; i++) { v = c(view(h)); thrown.push(v.k + v.slot); throwBlow(h, v.k); }
  eq(thrown, ['S0', 'G0', 'F0', 'S1', 'G1', 'F1'], 'recorded blows in order, slot 0 then slot 1');
  check(c.last.wrapped === true && c.state().laps === 1 && c.state().i === 0, 'the list ran out and stands at its start again');
  v = c(view(h));
  check(v.k === 'S' && c.last.index === 0, 'and starts again');
  // the skip rule, by hand: recorded S S S G F ..., hand holds two Strikes
  c = Rep.replayChooser(['S', 'S', 'S', 'G', 'S', 'F', 'G', 'F']);
  h = newHand(); thrown = []; var skips = [];
  for (i = 0; i < 6; i++) { v = c(view(h)); thrown.push(v.k); skips.push(c.last.skipped); throwBlow(h, v.k); }
  eq(thrown, ['S', 'S', 'G', 'F', 'G', 'F'], 'a spent blow is skipped to the next recorded one the hand holds');
  eq(skips, [0, 0, 1, 1, 0, 0], 'how many were skipped each time (the third S, then the fourth)');
  check(c.state().i === 0 && c.state().laps === 1, 'skipped blows are dropped, not thrown later');
  // skipping over the end of the list
  c = Rep.replayChooser('SsSsGg');
  h = newHand(); thrown = [];
  for (i = 0; i < 4; i++) { v = c(view(h)); thrown.push(v.k); throwBlow(h, v.k); }
  eq(thrown, ['S', 'S', 'G', 'G'], 'the skip runs over the end of the list and on from its start');
  check(c.last.wrapped === true && c.last.skipped === 2 && c.last.index === 2, 'that choice says it wrapped and skipped two');
  // no recorded blow is in the hand
  v = c(view(h));
  check(v.k === 'F' && c.last.fallback === 'not-held' && c.state().i === 0, 'no recorded blow in the hand: it throws what it holds and says so');
  throwBlow(h, 'F'); v = c(view(h)); throwBlow(h, v.k);
  check(v.k === 'F' && v.slot === 1, 'the last Feint is slot 1');
  v = c(view(h));
  check(v.k === 'S' && c.last.fallback === null, 'with the hand back, the list goes on');
  // an empty list, and a view with no hand
  c = Rep.replayChooser('');
  v = c(view({ S: 0, G: 1, F: 2 }));
  check(v.k === 'G' && v.slot === 1 && c.last.fallback === 'empty-list', 'an empty list throws what the hand holds and says so');
  c = Rep.replayChooser(null); v = noThrow(function () { return c(undefined); }, 'no list and no view');
  check(v && v.k === 'S' && v.slot === 0, 'no list and no view still gives a blow');
  c = Rep.replayChooser('SgFf');
  eq([c(null).k, c({}).k, c({ left: 'x' }).k], ['S', 'F', 'S'], 'a view with no hand: the recorded blows as they are');
  check(c.last.fallback === 'no-hand', 'and it says so');
  // the hand in other shapes, the seat, the slots and the start
  c = Rep.replayChooser('SgSg');
  eq([c({ left: { S: 0, G: 1, F: 1 } }).k, c.last.fallback], ['G', 'not-held'], 'hand as {S, G, F}');
  eq([Rep.replayChooser('Sg')({ hand: ['G', 'F', 'F'] }).k, Rep.replayChooser('Sg')({ me: { left: [1, 0, 0] } }).k, Rep.replayChooser('Sg')({ p: { left: [1, 2, 2] } }).k], ['G', 'S', 'S'], 'hand as letters, under me, under the seat');
  c = Rep.replayChooser('SgFf', { seat: 'r' });
  eq([c({ r: { left: [2, 2, 2] } }).k, c({ r: { left: [2, 1, 2] } }).k], ['G', 'F'], 'seat r takes the small letters');
  c = Rep.replayChooser('Sg', { hand: function (vw) { return vw.mine; }, slot: function () { return 1; } });
  eq(c({ mine: [2, 2, 2] }), { k: 'S', slot: 1 }, 'opts.hand and opts.slot say where to look');
  eq(Rep.replayChooser('Sg')({ left: [2, 2, 2], slots: { S: [false, true], G: [true, true], F: [true, true] } }), { k: 'S', slot: 1 }, 'view.slots names the slot still held');
  c = Rep.replayChooser('SgGgFg', { start: 4 });
  check(c(view(newHand())).k === 'G', 'opts.start carries the place over a reload');
  eq(Rep.movesOf('SgF?fx G', 'p'), ['S', 'F', 'G'], 'movesOf leaves out what is not a blow');
  // long random runs against the model's hand: never a blow the hand does not hold, and exactly the skip rule
  rnd = lcg(7);
  var illegal = 0, wrong = 0, total = 0;
  for (p = 0; p < 60; p++) {
    list = []; k = 1 + Math.floor(rnd() * 40);
    for (i = 0; i < k; i++) list.push(MOVES[Math.floor(rnd() * 3)]);
    c = Rep.replayChooser(list); h = newHand(); var ptr = 0;
    for (i = 0; i < 150; i++) {
      // the rule, written out apart from the module
      expect = null;
      for (var j = 0; j < list.length; j++) { if (h[list[(ptr + j) % list.length]] > 0) { expect = list[(ptr + j) % list.length]; ptr = (ptr + j + 1) % list.length; break; } }
      if (expect === null) expect = h.S > 0 ? 'S' : h.G > 0 ? 'G' : 'F';
      v = c(view(h)); total++;
      if (!(h[v.k] > 0)) { illegal++; break; }
      if (v.k !== expect || v.slot !== 2 - h[v.k]) wrong++;
      throwBlow(h, v.k);
    }
  }
  check(illegal === 0, total + ' replayed blows over 60 lists: never a blow the hand does not hold');
  check(wrong === 0, 'and each is the one the skip rule names, with the lowest slot held (' + wrong + ' wrong)');

  // ---- which list, by rise ----
  var st = makeStore(), a, b, rec, pk;
  Rec.init(st); Rec.reset();
  a = playRun({ run: 1, seed: 71, stop: { fight: 3, exchanges: 4 } });
  rec = clone(Rec.data);
  pk = Rep.pickList(rec, 'nave', 0);
  eq([pk.from, pk.room, pk.run, pk.fallback, pk.m], ['first', 'nave', 1, null, logM(a, 'nave')], 'rise 0 is first of that room');
  eq(pk.moves, Rec.moves(logM(a, 'nave'), 'p'), 'its moves are the hood\'s blows');
  pk = Rep.pickList(rec, 'nave', 1);
  eq([pk.from, pk.run, pk.fallback, pk.sameAsFirst], ['latest', 1, null, true], 'rise 1 with one run is that same fight, and says it is the same as first');
  pk = Rep.pickList(rec, 'moon', 0);
  eq([pk.from, pk.room, pk.run, pk.fallback], ['first', 'nave', 1, 'earliest-any-room'], 'a room with no record: the earliest record of any room, named');
  pk = Rep.pickList(rec, 'moon', 1);
  eq([pk.room, pk.fallback], ['nave', 'earliest-any-room'], 'the same for rise 1');
  b = playRun({ run: 2, seed: 72 });
  rec = clone(Rec.data);
  pk = Rep.pickList(rec, 'nave', 0);
  eq([pk.from, pk.run, pk.m, pk.fallback], ['first', 1, logM(a, 'nave'), null], 'rise 0 after a second run is still run 1');
  pk = Rep.pickList(rec, 'nave', 1);
  eq([pk.from, pk.run, pk.m, pk.fallback, pk.sameAsFirst], ['latest', 2, logM(b, 'nave'), null, false], 'rise 1 is the latest run in that room');
  pk = Rep.pickList(rec, 'seven', 1);
  check(pk.m === logM(b, 'seven') && pk.moves.length === logM(b, 'seven').length / 2, 'rise 1 in fight 7 is every stage of the latest run, in order');
  var c3 = playRun({ run: 3, seed: 73, stop: { fight: 2, exchanges: 3 } });
  rec = clone(Rec.data);
  pk = Rep.pickList(rec, 'bell', 1);
  eq([pk.run, pk.m.length], [3, 6], 'the latest time in the Bell Tower is the run that walked out of it');
  pk = Rep.pickList(rec, 'moon', 1);
  eq([pk.run, pk.fallback], [2, null], 'the latest time in a room the newest run never reached is the run before');
  // stand-ins
  var noFirst = clone(rec); delete noFirst.first.moon;
  pk = Rep.pickList(noFirst, 'moon', 0);
  eq([pk.from, pk.run, pk.fallback], ['latest', 2, 'latest-of-room'], 'rise 0 with first lost: the latest of that room, named');
  var noRuns = clone(rec); noRuns.runs = [];
  pk = Rep.pickList(noRuns, 'moon', 1);
  eq([pk.from, pk.run, pk.fallback], ['first', 2, 'first-of-room'], 'rise 1 with no kept run: first of that room, named');
  var tie = { first: { moon: { run: 3, rules: '1', m: 'Gg' }, bell: { run: 2, rules: '1', m: 'Ff' }, nave: { run: 2, rules: '1', m: 'Ss' }, cellar: { run: 2, rules: '1', m: 'Gs' } }, runs: [] };
  pk = Rep.pickList(tie, 'wake', 0);
  eq([pk.room, pk.run], ['nave', 2], 'earliest of any room: lowest run, the map\'s order on a tie');
  [null, undefined, 5, 'x', [], {}, { first: 5, runs: 'x' }, { first: { nave: null, bell: { m: 7 } }, runs: [null, { f: [null, { room: 'nave', rises: [null, { m: 4 }] }] }] }].forEach(function (r, n) {
    pk = noThrow(function () { return Rep.pickList(r, 'nave', n % 3); }, 'pickList on a broken record ' + n);
    eq([pk && pk.from, pk && pk.fallback, pk && pk.moves], ['none', 'none', []], 'a broken record ' + n + ' gives an empty list and says none');
  });
  out = Rep.replayFor({}, 'nave', 0);
  v = out.choose({ left: [2, 2, 2] });
  check(out.pick.fallback === 'none' && v.k === 'S' && out.choose.last.fallback === 'empty-list', 'with nothing recorded the chooser still throws a held blow');
  // rise 2 and later is a hook
  out = Rep.replayFor(rec, 'nave', 2);
  eq([out.pick.from, out.pick.run, out.pick.fallback, out.pick.rise, out.pick.m], ['latest', 3, 'no-later-chooser', 2, logM(c3, 'nave')], 'rise 2 with no hook: the rise 1 list again, and it says so');
  check(out.choose(view(newHand())).k === logM(c3, 'nave').charAt(0) && out.choose.list.join('') === Rec.moves(logM(c3, 'nave'), 'p').join(''), 'and that list is thrown');
  var got = null;
  out = Rep.replayFor(rec, 'nave', 3, { later: function (ctx) { got = ctx; return function () { return { k: 'F', slot: 0 }; }; } });
  check(out.pick.from === 'later' && out.pick.fallback === null && out.choose({}).k === 'F', 'rise 3 with a hook: the hook\'s chooser is used');
  check(got && got.rise === 3 && got.room === 'nave' && got.pick.run === 3 && typeof got.replayChooser === 'function' && got.record === rec, 'the hook gets the record, the room, the rise and the rise 1 list');
  out = Rep.replayFor(rec, 'nave', 2, { later: function () { return 'not a chooser'; } });
  check(out.pick.fallback === 'no-later-chooser' && typeof out.choose === 'function', 'a hook that gives no chooser falls back');

  // ---- the replay drives the hood's seat through a whole stage under the model's rule ----
  out = Rep.replayFor(rec, 'kiln', 0);
  check(out.pick.run === 1 && out.pick.moves.length === 4, 'the Kiln of run 1 holds four blows');
  h = newHand(); thrown = ''; wraps = 0;
  for (i = 0; i < 40; i++) { v = out.choose({ left: leftOf(h) }); if (out.choose.last.wrapped) wraps++; thrown += v.k; throwBlow(h, v.k); }
  check(thrown.length === 40 && wraps >= 6, 'a four-blow record carries a forty-exchange stage by starting again (' + wraps + ' times)');
})();

// =====================================================================================================
section = '8 rules version';
(function () {
  var st = makeStore(), a, b, d, pk;
  Rec.init(st); Rec.reset();
  a = playRun({ run: 1, seed: 81, rules: '1', stop: { fight: 4, exchanges: 6 } });
  b = playRun({ run: 2, seed: 82, rules: '2' });
  d = clone(Rec.data);
  eq(d.runs.map(function (r) { return r.rules; }), ['1', '2'], 'each run carries the rules it was played under');
  eq(['nave', 'bell', 'kiln', 'wake'].map(function (r) { return d.first[r].rules; }), ['1', '1', '1', '1'], 'first of the old rooms keeps the old rules version');
  eq(['feast', 'moon', 'seven'].map(function (r) { return d.first[r].rules; }), ['2', '2', '2'], 'rooms first stood in under the new rules carry the new version');
  check(d.first.nave.m === logM(a, 'nave') && d.first.wake.m === logM(a, 'wake'), 'a rules change does not rewrite first');
  pk = Rep.pickList(d, 'nave', 0, { rules: '2' });
  eq([pk.from, pk.run, pk.rules, pk.sameRules, pk.fallback], ['first', 1, '1', false, null], 'rise 0 under new rules: the old first is handed over, marked as made under other rules');
  pk = Rep.pickList(d, 'nave', 1, { rules: '2' });
  eq([pk.from, pk.run, pk.rules, pk.sameRules], ['latest', 2, '2', true], 'rise 1 under new rules: the latest run matches');
  pk = Rep.pickList(d, 'nave', 0);
  check(pk.sameRules === null, 'without today\'s version nothing is claimed');
  pk = Rep.pickList(d, 'nave', 0, { rules: '2', strict: true });
  eq([pk.from, pk.run, pk.rules, pk.sameRules, pk.fallback, pk.m], ['latest', 2, '2', true, 'latest-of-room', logM(b, 'nave')], 'strict: an old first is passed over for the latest of that room under today\'s rules');
  pk = Rep.pickList(d, 'nave', 1, { rules: '1', strict: true });
  eq([pk.from, pk.run, pk.fallback, pk.sameAsFirst], ['latest', 1, null, true], 'strict the other way: the latest time under the old rules is run 1, the fight that made first');
  pk = Rep.pickList(d, 'nave', 0, { rules: '3', strict: true });
  eq([pk.from, pk.fallback, pk.moves, pk.sameRules], ['none', 'none', [], null], 'strict with rules nothing was played under: no list, said plainly');
  pk = Rep.pickList(d, 'nave', 0, { rules: 2 });
  check(pk.sameRules === false && Rep.pickList(d, 'feast', 0, { rules: 2 }).sameRules === true, 'a version given as a number is compared as text');
  // a number as rules is stored as text, a missing one as ''
  Rec.onRunStart({ run: 3, build: 7, rules: 3, seed: 's' });
  Rec.onRunStart({ run: 4 });
  d = Rec.data;
  eq([d.runs[2].rules, d.runs[2].build, d.runs[2].seed, d.runs[3].rules, d.runs[3].build, d.runs[3].seed], ['3', 7, 's', '', null, null], 'rules are always text; build and seed are text, number or null');
  reloadExact(st, 'two rules versions');
})();

// =====================================================================================================
section = '9 sizes';
(function () {
  var st = makeStore(), n, log, one = 0, oneRec = 0, ex1 = 0, exAll = 0, sizes = [], d, big;
  Rec.init(st); Rec.reset();
  for (n = 1; n <= 12; n++) {
    log = playRun({ run: n, seed: 900 + n });
    exAll += log.exchanges;
    d = JSON.parse(stored(st));
    sizes.push(JSON.stringify(d.runs[d.runs.length - 1]).length);
    if (n === 1) { one = sizes[0]; oneRec = stored(st).length; ex1 = log.exchanges; }
  }
  var all = stored(st).length, firstBytes = JSON.stringify(JSON.parse(stored(st)).first).length;
  console.log('sizes (the test model: random play, 30 v 30, you get up in fights 1 to 6, three stages in fight 7):');
  console.log('  one run:            ' + one + ' bytes for ' + ex1 + ' exchanges (' + (one / ex1).toFixed(2) + ' bytes an exchange)');
  console.log('  record after 1 run: ' + oneRec + ' bytes (sum + first + that run)');
  console.log('  record of 12 runs:  ' + all + ' bytes for ' + exAll + ' exchanges; runs from ' + Math.min.apply(null, sizes) + ' to ' + Math.max.apply(null, sizes) + ' bytes; first alone ' + firstBytes + ' bytes');
  check(one < 2048 * ex1 / 200, 'a run stays under 2 KB per 200 exchanges (' + one + ' bytes for ' + ex1 + ')');
  check(all < 5 * 1024 * 1024 / 100, 'twelve runs are under 1% of a 5 MB localStorage (' + all + ' bytes)');
  check(/^[\x20-\x7e]*$/.test(stored(st)), 'the record is plain ASCII, so bytes equal characters');
  // the worst case the module allows in one rise does not blow up
  st = makeStore(); Rec.init(st); Rec.reset();
  Rec.onRunStart({ run: 1, build: 'b', rules: '1', seed: 1 });
  for (n = 1; n <= 2100; n++) Rec.onExchange({ run: 1, fight: 1, room: 'nave', stage: 0, rise: 0, turn: n, p: { k: 'S' }, r: { k: 'G' }, ms: 1 });
  big = Rec.data;
  check(big.runs[0].f[0].rises[0].m.length === 4000 && big.first.nave.m.length === 4000 && big.sum.blows.S === 2000, 'one rise is capped at 2000 exchanges, in the run, in first and in sum alike');
  reloadExact(st, 'a capped rise');
})();

console.log('');
console.log(checks + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
