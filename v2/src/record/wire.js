// SHOW ME MY RIVAL 2.0 - joins the recorder to R.Bus. Every fight feeds the record of every move from the first
// build on, because the true ending replays what the player threw the first time in each room.
// R.RecordWire.boot(storageLike|null) is called once (main.js may call it; in a browser it also boots itself on the
// first event with window.localStorage). An event whose payload says seat:'r' (a person sits in the Rival's seat,
// as in the true ending) is not recorded: the hood there is a replay, not the player.
(function (R) {
  'use strict';
  var booted = false;
  var END = { S: 'kill', G: 'spare', F: 'betray', kill: 'kill', spare: 'spare', betray: 'betray' };

  function boot(storage) {
    if (booted || !R.Record) return booted;
    R.Record.init(storage || null);
    booted = true;
    return true;
  }
  function ready() {
    if (booted) return true;
    var ls = null;
    try { if (typeof window !== 'undefined') ls = window.localStorage; } catch (e) { ls = null; }
    return boot(ls);
  }
  function mine(e) { return e && e.seat !== 'r' && ready(); }
  function hand(x) { return x ? { k: x.k, slot: x.slot, pos: (x.pos | 0) + 1, left: x.left } : x; }

  var on = {
    'run.start': function (e) {
      if (mine(e)) R.Record.onRunStart({ run: e.run, build: e.build === undefined ? null : e.build, rules: e.rules === undefined ? R.RULES_VERSION : e.rules, seed: e.seed === undefined ? null : e.seed });
    },
    'exchange': function (e) {
      if (!mine(e)) return;
      R.Record.onExchange({ run: e.run, fight: e.fight, room: e.room, form: e.form || null, stage: e.stage || 0, rise: e.rise || 0, turn: e.turn,
        p: hand(e.p), r: hand(e.r), win: e.win, dmg: e.dmg, tie: e.tie, hp: e.hp ? [e.hp.p, e.hp.r] : null, ms: e.ms });
    },
    'fight.end': function (e) {
      if (!mine(e)) return;
      var down = e.winner === 'p' ? 'r' : e.winner === 'r' ? 'p' : null;
      var end = e.ending && typeof e.ending === 'object' ? e.ending.blow : e.ending;      // karma hands { blow, cost }
      R.Record.onFightEnd({ run: e.run, fight: e.fight, room: e.room, stage: e.stage || 0, down: down, by: e.finisher,
        ending: down === 'r' && typeof end === 'string' && Object.prototype.hasOwnProperty.call(END, end) ? END[end] : null });
    },
    'fire': function (e) {
      if (mine(e)) R.Record.onFire({ run: e.run, after: e.after, took: e.mended ? 'mend' : 'heal', burned: e.burned === undefined ? null : e.burned });
    },
    'run.end': function (e) {
      if (mine(e)) R.Record.onRunEnd({ run: e.run, form: e.form || null, won: !!e.won });
    }
  };
  R.RecordWire = { boot: boot, on: on, reset: function () { booted = false; } };
  if (R.Bus) for (var name in on) if (Object.prototype.hasOwnProperty.call(on, name)) R.Bus.on(name, on[name]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
