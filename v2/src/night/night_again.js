// SHOW ME MY RIVAL 2.0 - R.Again: after a loss you are back in the fight quickly, in every room of the fortress. Whoever has lost wants to try again, not to watch.
//   R.Again.on = false        takes all of it back at once: every room then ends as slowly as it used to (the Icehouse too)
//   play(sc, it)              runs a room's own ending (it: a coroutine) for CAP seconds at most (END: a room whose picture is whole sooner); a tap ends it
//   why(F)  -> [line, line]   what beat you, and what there was to do about it. A room can say it itself: fell(F) in its rule (ice.rule.js), else it stands in BY, by F.over.by
// The last fights (the Hunt, the Duel, the Liar) have scenes and stages of their own and do not come here.
(function (R) {
  'use strict';
  var A = R.Again = { on: true, CAP: 3.4, END: { moon: 3, oath: 4.6 } }, OWN = /^(hunt|duel|liar|cruel)$/;
  A.play = function* (sc, it) {
    var z, t = 0, cap = A.END[sc.F.room] || A.CAP; if (!A.on || OWN.test(sc.F.room)) { yield* it; return; } sc.taps = 0;
    try { for (z = it.next(); !z.done && t < cap && !(t > 0.5 && sc.taps > 0); z = it.next()) { t += +z.value > 0 ? +z.value : 1 / 60; yield z.value; } } finally { sc.taps = 0; if (it.return) it.return(); }
  };
  // [what happened, what helps; where he is read from his body, if that is something else]
  var BY = A.BY = {
    gate: ['HE PUSHED YOU OUT OF THE GATE.', ''],
    glow: ['HE LANDED A BLOW THAT WAS STILL HOT.', 'WHEN ONE OF HIS BLOWS GLOWS, WATCH FOR THAT ONE.', 'HIS BLOWS GET HOT WHEN YOU ANSWER WRONG WHILE HE LEANS. NOT SURE? WAIT FOR HIS FOOT.'],
    toll: ['HIS BLOWS TOLLED THREE TIMES.', 'WHEN ONE OF HIS HANGS ON THE BELL, LAND THE BLOW THAT BEATS IT BEFORE IT TOLLS.'],
    moon: ['HE CUT THREE PIECES OUT OF THE MOON.', 'THE MOON SHOWS A BLOW. WHEN HE THROWS THAT ONE, BEAT IT, AND THE PIECE IS YOURS.'],
    seven: ['HIS PAN CAME TO EXACTLY 7.', 'COUNT HIS PAN AS WELL AS YOURS. THE BLOW THAT WOULD MAKE IT 7 MUST NOT LAND.', 'COUNT HIS PAN AS WELL AS YOURS. IF A HIT MAKES IT 7, ANSWER LATE: THEN NOBODY LANDS.'],
    heap: ['HIS GUARD BROUGHT THE STONES DOWN ON YOU.', 'WHEN STONES HANG OVER YOU, WATCH FOR HIS GUARD. A FEINT BEATS IT.'],
    word: ['THE OATHS TOOK THE LAST OF YOUR HEALTH.', 'SWEAR LESS, AND STOP LANDING ONCE YOU HAVE ENOUGH.', 'SWEAR LESS. ONCE YOU HAVE LANDED ENOUGH, ANSWER LATE: THEN NOBODY LANDS.'],
    hp: ['HE HIT YOU UNTIL YOU COULD NOT STAND.', '']
  };
  // the moment at which most of your wrong answers came: that is the one thing to change. '' if there were too few to say anything
  A.habit = function (F) {
    var n = [0, 0, 0, 0], bad = 0, i; ((F.watch || {}).marks || []).forEach(function (m) { if (m.ok) return; bad++; n[m.u <= 0 ? 0 : m.u < 0.335 ? 1 : m.u < 0.67 ? 2 : 3]++; }); if (bad < 3) return ''; for (i = 0; i < 4 && n[i] * 2 <= bad; i++); if (i > 3) return '';
    return (n[i] === bad ? 'ALL ' + bad + ' OF YOUR MISTAKES CAME ' : n[i] + ' OF YOUR ' + bad + ' MISTAKES CAME ') + ['BEFORE HE HAD EVEN BEGUN. WAIT UNTIL HE LEANS.', 'WHILE HE LEANED. HIS HIPS CAN STILL CHANGE. WAIT FOR HIS FOOT.', 'AFTER HIS FOOT. HIS HIPS TELL THE TRUTH THEN, HIS SWORD DOES NOT.', 'TOO LATE OR NOT AT ALL. ANSWER ONCE HIS FOOT IS DOWN.'][i];
  };
  A.why = function (F) {
    var d = R.NightRooms.defs[F.room], q = BY[F.over && F.over.by], l; if (d && d.fell) return d.fell(F); if (!q) return ['HE STANDS OVER YOU UNTIL YOU MOVE.'];
    l = F.watch && q[2] || q[1]; if (!l) l = A.habit(F); return l ? [q[0], l] : [q[0]];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
