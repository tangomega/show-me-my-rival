// SHOW ME MY RIVAL 2.0 - R.First: what a new player meets, and when (pure, plain JSON). One new thing a room; what has not been shown yet is not there, neither on the screen nor in the rules.
//   THE FIRST NIGHT   room 1: only the two of you, in the Nave. 2: two doors. 3: his file. 4: something lies in a room. 5: he takes the other door. 6: nothing new.
//                     The deeds alone decide who waits behind the last door. A fall costs nothing: the same two doors stand there again
//   THE SECOND        room 1: danger, 1 to 5. 2: your deeds move the floor, and the height decides who waits. 3: things stay. 4: slipping past, and trophies.
//   FROM THE THIRD ON everything, as path.rule.js says it.
// P.lvl is how far it has come (none: everything), P.plain is true for the fortress of the first night (path.rule.js reads both). S is the saved night (night_main.js); a save from before this has no S.slow and has everything.
(function (R) {
  'use strict';
  var A = R.First = {};
  var L = A.L = { ALONE: 0, DOORS: 1, FILE: 2, THING: 3, HIS: 4, CALM: 5, DANGER: 6, FLOOR: 7, STAYS: 8, ALL: 9 };
  A.level = function (S) { var n = S.P ? S.P.way.length : 0; return !S.slow || S.night > 2 ? L.ALL : S.night === 2 ? Math.min(L.ALL, L.DANGER + n) : Math.min(L.CALM, n); };
  A.of = function (P) { return P.lvl === undefined ? L.ALL : P.lvl; };

  // The rooms of the first night. Each is won by one thing that can be said in a breath; the second row asks a little more and comes from the fourth room on. The third row only fills up where rooms of the first two are shut
  var EARLY = ['bell', 'ice', 'kiln', 'moon'], LATER = ['oath', 'quarry', 'scales'], FILL = ['stage', 'feast', 'wake', 'auction', 'bones'], NEED = 7;
  A.pool = function (s, open) {
    function on(l) { return l.filter(function (r) { return open.indexOf(r) >= 0; }); }
    if (s === 1 && open.indexOf('nave') >= 0) return ['nave']; var e = on(EARLY), l = on(LATER), f = on(FILL); while (e.length < 4 && f.length) e.push(f.shift()); while (e.length + l.length < NEED && f.length) l.push(f.shift()); return s < 4 ? e : e.concat(l);
  };
  // What a door is worth while not everything is told. o: the full offer (path.rule.js), changed and given back
  A.mask = function (P, o) {
    var v = A.of(P); if (v >= L.ALL) return o;
    o.trophy = null; o.grows = false; o.slip = false; if (v < L.STAYS) o.night = 0; if (v < L.DANGER) { o.d = 1; o.tw = []; o.n = o.hisN = 1; }
    if (v < L.THING) { o.mine = null; o.n = 0; } if (v < L.HIS) { o.his = null; o.hisN = 0; }
    if (v < L.STAYS) { o.bag = { p: fill(o.mine, o.n).concat(v < L.DANGER ? [] : o.has.p), r: fill(o.his, o.hisN).concat(v < L.DANGER ? [] : o.has.r) }; } return o;
  };
  function fill(t, n) { var l = []; while (t && n-- > 0) l.push(t); return l; }
  // Who waits at the end of the first night: what you did most. As often: what you did last
  A.who = function (deeds) { var c = {}, b = null; deeds.forEach(function (d) { c[d] = (c[d] || 0) + 1; }); deeds.forEach(function (d) { if (!b || c[d] >= c[b]) b = d; }); return { break: 'hunt', letup: 'duel', betray: 'liar' }[b] || 'liar'; };
  A.most = function (deeds) {
    var D = { hunt: 'break', duel: 'letup', liar: 'betray' }, w = A.who(deeds), c = {}, n; deeds.forEach(function (d) { c[d] = (c[d] || 0) + 1; }); n = c[D[w]]; w = { hunt: 'YOU BROKE HIM', duel: 'YOU LET HIM UP', liar: 'YOU BETRAYED HIM' }[w];
    return Object.keys(c).filter(function (d) { return c[d] === n; }).length > 1 ? 'LAST OF ALL, ' + w : w + (n > 1 ? ' ' + n + ' TIMES' : '');
  };
  // Before he has a file he is nobody in particular: no line of his does anything yet
  A.blank = function () { return { agg: 1, ada: 0, mem: 0, com: 0, mor: 0, pain: 0, hurt: {}, lie: 0 }; };

  // Which lines of his file stand open (R.NightWatch.traits), the others are blacked out: in the third room what you have already seen him do, then two or three more a room. What a deed of yours has moved is always open. m: his profile (null: as a room's own share)
  A.LINES = [null, null, ['tell', 'tempo', 'deceit'], ['impulse', 'intent'], ['ada', 'mem', 'agg'], ['com', 'mor', 'pain']];
  A.open = function (P, m) {
    var o = {}, b = A.blank(), n = A.of(P) >= L.DANGER ? 5 : Math.min(5, P.way.length), i, k; for (i = 0; i <= n; i++) (A.LINES[i] || []).forEach(function (q) { o[q] = i; });
    for (k in b) if (m && typeof b[k] === 'number' && m[k] !== b[k]) o[k] = 1; return o;
  };

  // ------------------------------------------------------------------ the words. A heading, and one or two short sentences
  A.NEW = {
    1: ['TWO DOORS', 'EVERY ROOM IS WON IN ITS OWN WAY.', 'TOUCH THE ONE YOU WANT.'],
    3: ['SOMETHING LIES IN THERE', 'IT IS YOURS FOR THE FIGHT IN THAT ROOM.'],
    4: ['HE TAKES THE OTHER DOOR', 'WHAT LIES BEHIND IT IS HIS.'],
    6: ['DANGER, 1 TO 5', 'LOW ROOMS ARE HARDER. FROM 2 ON THEY HOLD TWO OF A THING.'],
    7: ['YOUR DEEDS MOVE THE FLOOR', 'BREAK HIM TWICE: YOU SINK. LET HIM UP TWICE: YOU RISE.', 'THE HEIGHT YOU COME OUT AT DECIDES WHO WAITS.'],
    8: ['WHAT YOU KEEP', 'EVERY THING NOW LASTS TWO FIGHTS.', 'FROM DANGER 3 ON, ONE STAYS ALL NIGHT.'],
    9: ['THE WAY PAST', 'YOU CAN SLIP PAST A 4 OR A 5, TWICE A NIGHT.', 'WIN A 5, AND IT HELPS YOU IN THE LAST FIGHT.']
  };
  // How a room is won, for the first time you stand in it. The long rule stays in the menu
  A.ROOM = {
    nave: ['THE NAVE', 'EVERY BLOW YOU LAND PUSHES HIM BACK.', 'PUSH HIM OUT OF THE GATE.'],
    kiln: ['THE KILN', 'A HIT OF 3 OR MORE MAKES THAT BLOW GLOW.', 'LAND IT AGAIN, AND HE FALLS. HIS GLOW TOO.'],
    bell: ['THE BELL TOWER', 'A BLOW YOU LAND HANGS ON THE BELL FOR TWO TURNS.', 'IF HE DOES NOT BEAT IT, IT TOLLS. THREE TOLLS WIN.'],
    moon: ['THE BLOOD MOON', 'THE MOON SHOWS A BLOW. WIN WITH IT, OR AGAINST IT: A PIECE IS YOURS.', 'THREE PIECES WIN.'],
    ice: ['THE ICEHOUSE', 'WHOEVER IS HIT SLIDES BACK.', 'HIT HIM AGAIN AT HIS EDGE, AND HE GOES IN. YOU TOO.'],
    scales: ['THE WEIGH HOUSE', 'STRIKE WEIGHS 3, GUARD 2, FEINT 1.', 'EXACTLY 7 IN YOUR PAN WINS. MORE TIPS IT OUT.'],
    quarry: ['THE QUARRY', 'STRIKES AND FEINTS LOOSEN THE STONES OVERHEAD.', 'A GUARD THAT LANDS DROPS THEM ALL ON THE OTHER.'],
    oath: ['THE OATH HALL', 'SWEAR HOW MANY BLOWS YOU WILL LAND.', 'LAND EXACTLY THAT MANY, AND HE BLEEDS. ELSE YOU DO.']
  };
  // The same where he is read from his body (night_watch.rule.js): only the rooms where that changes what to do
  A.WATCH = {
    kiln: ['THE KILN', 'ANSWER RIGHT WHILE HE LEANS, AND THAT BLOW OF YOURS GLOWS.', 'LAND IT AGAIN, AND HE FALLS. HIS CAN GLOW TOO.'],
    bell: ['THE BELL TOWER', 'A BLOW YOU LAND TOLLS TWO TURNS LATER, UNLESS HE BEATS IT. THREE TOLLS WIN.', 'HE HANGS HEAD DOWN. FOR A GUARD HE DRAWS HIMSELF UP.'],
    moon: ['THE BLOOD MOON', 'THE MOON SHOWS A BLOW. LAND IT, OR BEAT HIM WHEN HE THROWS IT: A PIECE IS YOURS.', 'THREE PIECES WIN.'],
    scales: ['THE WEIGH HOUSE', 'STRIKE WEIGHS 3, GUARD 2, FEINT 1. EXACTLY 7 WINS.', 'TOO HEAVY? ANSWER LATE, AS HIS SWORD FALLS. THEN NOBODY LANDS.'],
    ice: ['THE ICEHOUSE', 'WHOEVER IS HIT SLIDES BACK. HIT AGAIN AT THE EDGE, HE GOES IN.', 'WATER BEHIND YOU? ANSWER LATE, AS HIS SWORD FALLS: YOU CHANGE PLACES.'],
    oath: ['THE OATH HALL', 'SWEAR HOW MANY OF 5 BLOWS YOU WILL LAND. KEEP YOUR WORD, AND HE BLEEDS.', 'ENOUGH? ANSWER LATE, AS HIS SWORD FALLS. THEN NOBODY LANDS.']
  };
  A.card = function (id) { return R.NightWatch && R.NightWatch.on && A.WATCH[id] || A.ROOM[id] || null; };
  // Who waits at the end, where he is read from his body (the Cruel is not built that way yet)
  A.ENDS = 'THE PEAK LEADS TO THE DUEL. BELOW IT: THE HUNT IF YOU BREAK HIM, ELSE THE LIAR.';
  A.news = function (v) { var c = A.NEW[v]; return !c ? null : v === L.FLOOR && R.NightWatch && R.NightWatch.on ? c.slice(0, 2).concat(A.ENDS) : c; };
  // The cards told so far, for the menu
  A.told = function (P) { var v = A.of(P), l = [], k; for (k in A.NEW) if (+k <= v) l.push(A.news(+k)); return l; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
