// SHOW ME MY RIVAL 2.0 - the replay of recorded blows, for the ending where the hood throws what you threw.
// Pure: plain Node, no clock, no dice. Reads the record's shape (record.js) but does not need that file loaded.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'];
  var ROOMS = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon', 'seven'];

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function isMove(k) { return k === 'S' || k === 'G' || k === 'F'; }

  // A list of blows out of what was recorded: an `m` string (seat 'p' takes the capitals, seat 'r' the small letters)
  // or an array of 'S' | 'G' | 'F'. Anything else in it is left out.
  function movesOf(src, seat) {
    var out = [], i, c;
    if (Array.isArray(src)) {
      for (i = 0; i < src.length; i++) if (isMove(src[i])) out.push(src[i]);
    } else if (typeof src === 'string') {
      for (i = 0; i < src.length; i++) {
        c = src.charAt(i);
        if (seat === 'r') { if (c === 's' || c === 'g' || c === 'f') out.push(c.toUpperCase()); }
        else if (isMove(c)) out.push(c);
      }
    }
    return out;
  }

  // How many of each blow a hand holds: from [S, G, F] counts (the `left` of RECORD.md), {S, G, F}, or a list of letters.
  function countHand(h) {
    var o, i;
    if (Array.isArray(h)) {
      if (h.length === 3 && typeof h[0] === 'number' && typeof h[1] === 'number' && typeof h[2] === 'number') {
        return { S: h[0] > 0 ? h[0] : 0, G: h[1] > 0 ? h[1] : 0, F: h[2] > 0 ? h[2] : 0 };
      }
      o = { S: 0, G: 0, F: 0 };
      for (i = 0; i < h.length; i++) { if (isMove(h[i])) o[h[i]]++; else return null; }
      return o;
    }
    if (isObj(h) && typeof h.S === 'number' && typeof h.G === 'number' && typeof h.F === 'number') {
      return { S: h.S > 0 ? h.S : 0, G: h.G > 0 ? h.G : 0, F: h.F > 0 ? h.F : 0 };
    }
    return null;
  }
  // The view is the core's to shape, so the hand is looked for in the likely places. Pass opts.hand to say exactly.
  function handOf(view, seat) {
    var h = null;
    if (!isObj(view)) return null;
    if (own(view, 'left')) h = countHand(view.left);
    if (!h && own(view, 'hand')) h = countHand(view.hand);
    if (!h && isObj(view.me)) h = countHand(own(view.me, 'left') ? view.me.left : view.me.hand);
    if (!h && isObj(view[seat])) h = countHand(own(view[seat], 'left') ? view[seat].left : view[seat].hand);
    return h;
  }
  // Which of the two blows of that kind. The record does not hold the slot, so the lowest one still held is thrown:
  // from view.slots = {S:[held, held], ...} when the core gives it, else slot 0 with two left and slot 1 with one.
  function slotOf(view, k, hand, seat) {
    var s = null;
    if (isObj(view)) {
      if (isObj(view.slots)) s = view.slots[k];
      else if (isObj(view.me) && isObj(view.me.slots)) s = view.me.slots[k];
      else if (isObj(view[seat]) && isObj(view[seat].slots)) s = view[seat].slots[k];
    }
    if (Array.isArray(s)) { if (s[0]) return 0; if (s[1]) return 1; }
    return hand && hand[k] === 1 ? 1 : 0;
  }

  // replayChooser(recordedMoves, opts) -> choose(view) -> {k, slot}
  // Throws the recorded blows in order. A recorded blow that is spent is skipped (and dropped) to the next recorded
  // one the hand still holds. When the list runs out it starts again.
  // opts: seat 'p' (default) or 'r': which letters of an m string, and where the hand is looked for in the view
  //       hand(view, seat) -> {S, G, F} | [S, G, F]     slot(view, k, hand, seat) -> 0 | 1     start: index to begin at
  // choose.last says what the last choice did: {k, slot, index, skipped, wrapped, fallback}
  //   fallback: null | 'empty-list' (nothing recorded) | 'not-held' (no recorded blow is in the hand)
  //             | 'no-hand' (the view shows no hand: the recorded blow is thrown as it is)
  // choose.state() -> {i, laps, n}: where it stands, to carry over a reload (pass i back as opts.start).
  function replayChooser(recorded, opts) {
    opts = isObj(opts) ? opts : {};
    var seat = opts.seat === 'r' ? 'r' : 'p';
    var list = movesOf(recorded, seat), n = list.length;
    var i = n && typeof opts.start === 'number' && opts.start > 0 ? Math.floor(opts.start) % n : 0;
    var laps = 0;

    function anyHeld(hand) {
      var j;
      if (hand) for (j = 0; j < 3; j++) if (hand[MOVES[j]] > 0) return MOVES[j];
      return null;
    }
    function choose(view) {
      var hand = null, k = null, j, idx, info;
      try { hand = typeof opts.hand === 'function' ? countHand(opts.hand(view, seat)) : handOf(view, seat); } catch (e) { hand = null; }
      if (hand && !anyHeld(hand)) hand = null;
      info = { k: null, slot: 0, index: -1, skipped: 0, wrapped: false, fallback: null };
      if (!n) {
        k = anyHeld(hand) || 'S';
        info.fallback = 'empty-list';
      } else if (!hand) {
        k = list[i]; info.index = i; info.fallback = 'no-hand';
        if (i + 1 >= n) { laps++; info.wrapped = true; }
        i = (i + 1) % n;
      } else {
        for (j = 0; j < n; j++) {
          idx = (i + j) % n;
          if (hand[list[idx]] > 0) { k = list[idx]; break; }
        }
        if (k === null) {
          k = anyHeld(hand);
          info.fallback = 'not-held';
        } else {
          info.index = idx; info.skipped = j;
          if (i + j + 1 >= n) { laps++; info.wrapped = true; }     // the list ran out in or right after this choice
          i = (idx + 1) % n;
        }
      }
      info.k = k;
      try { info.slot = typeof opts.slot === 'function' ? (opts.slot(view, k, hand, seat) ? 1 : 0) : slotOf(view, k, hand, seat); }
      catch (e2) { info.slot = 0; }
      choose.last = info;
      return { k: k, slot: info.slot };
    }
    choose.last = null;
    choose.list = list.slice();
    choose.state = function () { return { i: i, laps: laps, n: n }; };
    return choose;
  }

  // ---------- which list to throw ----------
  function firstOf(rec, room) {
    var fr = isObj(rec.first) && own(rec.first, room) ? rec.first[room] : null;
    if (!isObj(fr) || typeof fr.m !== 'string' || !movesOf(fr.m, 'p').length) return null;
    return { from: 'first', room: room, run: typeof fr.run === 'number' ? fr.run : 0, rules: typeof fr.rules === 'string' ? fr.rules : '', m: fr.m };
  }
  function runRoomM(run, room) {
    var m = '', a, b, f;
    if (!isObj(run) || !Array.isArray(run.f)) return m;
    for (a = 0; a < run.f.length; a++) {
      f = run.f[a];
      if (isObj(f) && f.room === room && Array.isArray(f.rises)) {
        for (b = 0; b < f.rises.length; b++) if (isObj(f.rises[b]) && typeof f.rises[b].m === 'string') m += f.rises[b].m;
      }
    }
    return m;
  }
  // The latest time in that room: the newest kept run that fought there (every stage and rise of it, in order).
  function latestOf(rec, room, ok) {
    var a, m, run, c;
    if (!Array.isArray(rec.runs)) return null;
    for (a = rec.runs.length - 1; a >= 0; a--) {
      run = rec.runs[a];
      m = runRoomM(run, room);
      if (!movesOf(m, 'p').length) continue;
      c = { from: 'latest', room: room, run: typeof run.n === 'number' ? run.n : 0, rules: typeof run.rules === 'string' ? run.rules : '', m: m };
      if (!ok || ok(c)) return c;
    }
    return null;
  }
  // The earliest record of any room: the lowest run number, rooms in the order of the map on a tie.
  function earliestAny(rec, ok) {
    var best = null, keys = ROOMS.slice(), k, a, c;
    if (!isObj(rec.first)) return null;
    for (k in rec.first) if (own(rec.first, k) && keys.indexOf(k) < 0) keys.push(k);
    for (a = 0; a < keys.length; a++) {
      c = firstOf(rec, keys[a]);
      if (c && (!ok || ok(c)) && (!best || c.run < best.run)) best = c;
    }
    return best;
  }

  // pickList(record, room, rise, opts) -> { moves, m, from, room, run, rules, fallback, sameRules, sameAsFirst, rise }
  //   rise 0: `first` of that room.            rise 1 (and later, see replayFor): the latest run's fight in that room.
  //   fallback: null when the list asked for was there, else which stand-in was used:
  //     'latest-of-room' (rise 0, no first)    'first-of-room' (rise 1, no kept run fought there)
  //     'earliest-any-room' (nothing of that room: the earliest record of any room; `room` says which)
  //     'none' (nothing recorded at all: moves is empty and the chooser throws what the hand holds, Strike first)
  //   opts.rules: today's rules version. sameRules is then true or false (null without it).
  //   opts.strict: with opts.rules, lists made under other rules are passed over as if they were missing.
  //   opts.seat: 'p' (default) the hood's blows, 'r' the Rival's.
  function pickList(record, room, rise, opts) {
    opts = isObj(opts) ? opts : {};
    var rec = isObj(record) ? record : {};
    var hasRules = typeof opts.rules === 'string' || typeof opts.rules === 'number';
    var rules = hasRules ? String(opts.rules) : null;
    var ok = hasRules && opts.strict ? function (c) { return c.rules === rules; } : null;
    var seat = opts.seat === 'r' ? 'r' : 'p';
    var r = typeof rise === 'number' && rise >= 1 ? 1 : 0;
    var f = firstOf(rec, room), l, c = null, fallback = null, fr;
    if (f && ok && !ok(f)) f = null;
    l = latestOf(rec, room, ok);
    if (r === 0) {
      if (f) c = f; else if (l) { c = l; fallback = 'latest-of-room'; }
    } else {
      if (l) c = l; else if (f) { c = f; fallback = 'first-of-room'; }
    }
    if (!c) { c = earliestAny(rec, ok); fallback = c ? 'earliest-any-room' : 'none'; }
    if (!c) c = { from: 'none', room: null, run: 0, rules: '', m: '' };
    fr = firstOf(rec, c.room);
    return {
      moves: movesOf(c.m, seat), m: c.m, from: c.from, room: c.room, run: c.run, rules: c.rules,
      fallback: fallback,
      sameRules: hasRules && c.from !== 'none' ? c.rules === rules : null,
      sameAsFirst: !!fr && fr.m === c.m,       // true when "latest" is the very fight that made `first` (one run so far)
      rise: r
    };
  }

  // mayThrow(F, side) -> [S, G, F]: what that seat may throw now under the real rule, as the hand the chooser asks
  // for. It is not the same as what the seat holds: with LET GO (rule sheet 7) a fighter with one blow left may name
  // another kind, so a recorded blow of a kind that is spent can still be legal and must not be skipped.
  function mayThrow(F, side) {
    var Rule = R.Rule, legal = Rule.legal(F, side), out = [0, 0, 0], i, k;
    for (i = 0; i < 3; i++) { k = MOVES[i]; if (legal.indexOf(k) >= 0) out[i] = Math.max(1, Rule.left(F, side, k)); }
    return out;
  }

  // replayFor(record, room, rise, opts) -> { choose, pick }
  //   rise 0 and 1: a replayChooser over pickList. rise 2 and later is a hook: opts.later(ctx) returns the chooser
  //   (ctx = {record, room, rise, pick, replayChooser, opts}; pick is the rise 1 list). Without opts.later the
  //   rise 1 list is thrown again and pick.fallback says 'no-later-chooser' unless a stand-in is already named.
  function replayFor(record, room, rise, opts) {
    opts = isObj(opts) ? opts : {};
    var pick = pickList(record, room, rise, opts), choose = null;
    if (typeof rise === 'number' && rise >= 2) {
      pick.rise = rise;
      if (typeof opts.later === 'function') {
        choose = opts.later({ record: record, room: room, rise: rise, pick: pick, replayChooser: replayChooser, opts: opts });
        if (typeof choose === 'function') pick.from = 'later'; else choose = null;
      }
      if (!choose && !pick.fallback) pick.fallback = 'no-later-chooser';
    }
    if (!choose) choose = replayChooser(pick.moves, opts);
    return { choose: choose, pick: pick };
  }

  var Replay = {
    ROOMS: ROOMS,
    movesOf: movesOf, handOf: handOf, slotOf: slotOf,
    replayChooser: replayChooser, pickList: pickList, replayFor: replayFor, mayThrow: mayThrow
  };
  R.Replay = Replay;
  if (typeof module !== 'undefined' && module && module.exports) module.exports = Replay;
})(globalThis.RIVAL = globalThis.RIVAL || {});
