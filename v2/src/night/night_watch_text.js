// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who is read from his body (night_watch.rule.js): the goals of the rooms, what a deed, a thing and a danger do, and what stands in the journal. Every line is a setting of that rule.
(function (R) {
  'use strict';
  var X = R.NightWatchText = {};
  X.PAY = { break: '+5 HEALTH OR 1 STEP. HE TURNS CRUELER.', letup: 'HE HEALS. HIS SWORD LIES HALF AS OFTEN.', betray: 'HE COMES HURT. HIS HIPS CHANGE MORE.' };
  X.MET = { break: 'YOU BROKE HIM: MORE HEALTH FOR YOU. HE HITS HARDER WHEN YOU ARE DOWN.', letup: 'YOU LET HIM UP: HIS SWORD LIES HALF AS OFTEN IN HERE.', betray: 'YOU BETRAYED HIM: HE COMES HURT, AND HIS HIPS CHANGE MORE OFTEN.' };
  // the goal of a room, told before its first two fights
  X.CARDS = {
    nave: ['THE NAVE', 'EVERY BLOW YOU LAND DRIVES HIM BACK. HIS DRIVE YOU BACK.', 'PUT HIM OUT OF HIS OWN GATE.'],
    kiln: ['THE KILN', 'ANSWER WHILE HE LEANS, AND THE BLOW THAT LANDS STAYS HOT. YOURS IF YOU ARE RIGHT, HIS IF NOT.', 'WHO LANDS A HOT BLOW AGAIN FELLS THE OTHER.'],
    scales: ['THE WEIGH HOUSE', 'A BLOW YOU LAND FILLS YOUR PAN: STRIKE 3, GUARD 2, FEINT 1. EXACTLY 7 WINS. WITH MORE IT TIPS OUT, AND THE BLOW DOES NO HARM.', 'TOO HEAVY? ANSWER LATE, WHEN HIS SWORD FALLS. THEN YOU ONLY TURN HIM ASIDE.'],
    quarry: ['THE QUARRY', 'STRIKES AND FEINTS LOOSEN STONES OVERHEAD. A GUARD THAT LANDS BRINGS THEM ALL DOWN ON THE OTHER.', 'HIS GUARD DOES IT TO YOU.'],
    oath: ['THE OATH HALL', 'SWEAR HOW MANY OF HIS NEXT 5 BLOWS YOU WILL LAND ON. LAND EXACTLY SO MANY: HE LOSES 2 FOR EACH.', 'HE KEEPS HIS WORD BY LANDING AS MANY, OR MORE.', 'ENOUGH LANDED? ANSWER LATE, WHEN HIS SWORD FALLS. THEN YOU ONLY TURN HIM ASIDE.'],
    bell: ['THE BELL TOWER', 'A BLOW YOU LAND HANGS ON THE BELL. TWO TURNS LATER IT TOLLS, UNLESS HE LANDS WHAT BEATS IT.', 'THREE TOLLS WIN. HIS BLOWS HANG THERE TOO.', 'HE HANGS HEAD DOWN. FOR A GUARD HE DRAWS HIMSELF UP.'],
    moon: ['THE BLOOD MOON', 'THE MOON SHOWS A BLOW. LAND IT, OR BEAT HIM WHEN HE THROWS IT, AND YOU CUT A PIECE.', 'THREE PIECES WIN. HE CUTS TOO.'],
    ice: ['THE ICEHOUSE', 'WHOEVER IS HIT SLIDES BACK, TOWARDS THE WATER BEHIND HIM. YOU SLIDE TWICE AS FAR: HE HAS SKATES.', 'AT THE EDGE HE STOPS WITH HIS HEELS OVER IT. ONE MORE HIT THERE, AND HE GOES IN. THE SAME FOR YOU.', 'WATER BEHIND YOU? ANSWER LATE, WHEN HIS SWORD FALLS. HE RUNS PAST, AND YOU HAVE CHANGED PLACES.']
  };
  // how he answers the way you watch: what the learning of the rule has made of you so far
  X.eye = function (e) { var l = []; if (!e) return ['NOT YET. HE IS LEARNING YOU']; if (e.eye > 0.55) l.push('YOU GO WITH HIS HIPS: THEY CHANGE'); if (e.eye < 0.28) l.push('YOU WAIT FOR HIS SWORD: IT LIES'); if (e.wait > 0.5) l.push('YOU WAIT FOR HIS FOOT: HE RUSHES'); return l.length ? l : ['HE HAS NOT READ YOU YET']; };
  // when you answered, over the rooms of a tale: [words, how often, how often right]
  X.when = function (tale) { return [['hips', 'WHILE HE LEANS'], ['foot', 'AFTER HIS FOOT'], ['blow', 'AS THE SWORD FALLS'], ['none', 'NOT AT ALL']].map(function (q) { var n = 0, r = 0; tale.forEach(function (t) { var c = t.when && t.when[q[0]]; if (c) { n += c[0]; r += c[1]; } }); return [q[1], n, r]; }).filter(function (q) { return q[1]; }); };
  // THE LINES OF HIS FILE (R.NightWatch.traits). name, the words mildest first (any of them can be swapped here), and what the line does in numbers, 31 letters at most
  function ten(x) { var n = Math.round(x * 10); return !n ? 'NEVER' : n + ' IN 10'; }
  function own(k) { return function (x, v) { return R.Profile.WORDS[k][v][1]; }; }
  function words(k) { return R.Profile.WORDS[k].map(function (w) { return w[0]; }); }
  X.TRAITS = {
    tell: { name: 'TELL', w: ['PRONOUNCED', 'LEGIBLE', 'FAINT', 'VESTIGIAL'], does: function (x) { return x >= 1.2 ? 'LEANS AS FAR AS HE CAN' : 'LEANS ' + Math.round((1 - x / 1.2) * 100) + '% LESS THAN AT FIRST'; } },
    tempo: { name: 'TEMPO', w: ['DELIBERATE', 'MEASURED', 'BRISK', 'ABRUPT'], does: function (x) { return 'LEAN TO HIT: ABOUT ' + x.toFixed(1) + ' SECONDS'; } },
    impulse: { name: 'IMPULSE', w: ['INHIBITED', 'LATENT', 'COMPULSIVE', 'UNCHECKED'], does: function (x) { return 'HITS AS HIS FOOT LANDS: ' + ten(x); } },
    deceit: { name: 'DECEPTION', w: ['LITERAL', 'INSINUATING', 'MISLEADING', 'FABRICATED'], does: function (x) { return 'HIS SWORD LIES: ' + ten(x); } },
    intent: { name: 'INTENT', w: ['FIXED', 'WAVERING', 'DIVIDED', 'DISSOLVED'], does: function (x) { return 'HIS HIPS CHANGE: ' + ten(x); } },
    ada: { name: 'ADAPTATION', w: words('ada'), does: own('ada') }, mem: { name: 'MEMORY', w: words('mem'), does: own('mem') },
    com: { name: 'COMPOSURE', w: ['INERT', 'STRAINED', 'SHARPENED'], does: function (x) { return x < 1 ? 'HURT TO HALF: ' + Math.round((1 - x) * 100) + '% QUICKER' : 'HURT TO HALF: NO QUICKER'; } },
    agg: { name: 'AGGRESSION', w: words('agg'), does: function (x) { return 'BLOWS IN A ROW: ' + x.toFixed(1) + ' ON AVERAGE'; } }, mor: { name: 'MORALITY', w: words('mor'), does: own('mor') }, pain: { name: 'PAIN', w: words('pain'), does: own('pain') }
  };
  // What the numbers of the open lines come to: which of his lies is the biggest in this room
  X.finding = function (l, open) {
    var x = {}, a, b; l.forEach(function (q) { if (!open || open[q.id] !== undefined) x[q.id] = q.x; }); if (x.deceit === undefined) return ''; if (x.intent === undefined) return x.deceit < 0.25 ? 'HIS SWORD IS MOSTLY TRUE' : 'HIS LEAN IS THE TRUER ONE';
    a = x.deceit; b = x.intent; if (x.impulse >= 0.4 && x.impulse > a && x.impulse > b) return 'HE MOSTLY HITS AS HIS FOOT LANDS'; return a > b + 0.08 ? 'SWORD LIES MORE THAN THE HIPS' : b > a + 0.08 ? 'HIPS LIE MORE THAN THE SWORD' : 'HIPS AND SWORD LIE ALIKE';
  };
  // What your last deed bought, as the file says it. nave: the room is won in steps
  X.DUE = { break: ['YOU BROKE HIM. YOU HAVE 5 MORE HEALTH.', 'YOU BROKE HIM. YOU HAVE 1 MORE STEP.'], letup: ['YOU LET HIM UP. HIS SWORD LIES HALF AS OFTEN.'], betray: ['YOU BETRAYED HIM. HE STARTS 4 LOWER. HIS HIPS CHANGE MORE.', 'YOU BETRAYED HIM. HE STARTS A STEP BACK. HIS HIPS CHANGE MORE.'] };
  // YOU, counted from a tale the same way: [name, the words, which one or null, what it was counted from]
  X.you = function (tale) {
    var c = { hips: [0, 0], foot: [0, 0], blow: [0, 0], none: [0, 0], first: [0, 0] }, n, r, li = 0, fo = 0, f = R.Profile.file(tale), l = [], k;
    tale.forEach(function (q) { for (k in q.when || {}) if (c[k]) { c[k][0] += q.when[k][0]; c[k][1] += q.when[k][1]; } if (q.lied) { li += q.lied[0] + q.lied[1] + q.lied[2]; fo += q.lied[3]; } });
    n = c.hips[0] + c.foot[0] + c.blow[0]; r = c.hips[1] + c.foot[1] + c.blow[1]; k = n && c.hips[0] / n;
    l.push(['EYE', ['BELATED', 'VERIFYING', 'ANTICIPATORY'], n < 4 ? null : k > 0.5 ? 2 : c.blow[0] / n > 0.4 ? 0 : 1, 'BEFORE HIS FOOT: ' + c.hips[0] + ' OF ' + n]);
    l.push(['ACCURACY', ['ERRATIC', 'APPROXIMATE', 'RELIABLE', 'EXACT'], n < 4 ? null : r / n < 0.4 ? 0 : r / n < 0.65 ? 1 : r / n < 0.85 ? 2 : 3, 'RIGHT: ' + r + ' OF ' + n]);
    l.push(['CREDULITY', ['SKEPTICAL', 'SUGGESTIBLE', 'CREDULOUS'], li < 3 ? null : fo / li < 0.2 ? 0 : fo / li < 0.5 ? 1 : 2, 'HE LIED ' + li + ', FOOLED YOU ' + fo]);
    ['ada', 'com', 'agg', 'mor', 'pain'].forEach(function (q) { l.push([R.Profile.NAMES[q], X.TRAITS[q].w, f.m[q] === null ? null : f.m[q] - R.Profile.RANGE[q][0], f.does[q] || '', true]); }); return l;
  };
  // Called once, before the first path is built
  X.words = function () {
    var A = R.Path, T = A.TWISTS, W = R.Profile.WORDS, H = A.THINGS, D = R.NightRooms.defs;
    Object.keys(A.ROOMS).forEach(function (k) { if (!R.NightWatch.FIGHT[k]) A.shut[k] = true; }); Object.keys(X.CARDS).forEach(function (k) { if (D[k]) D[k].cards = function () { return [[X.CARDS[k]]]; }; });
    ['bell', 'moon'].forEach(function (k) { delete A.ROOMS[k].gifts.bread; });
    T.wary = { short: ['HIS SWORD LIES MORE'], says: 'HIS SWORD LIES MORE OFTEN IN HERE' }; T.blind = { short: ['HIS HIPS CHANGE MORE'], says: 'HIS HIPS CHANGE THEIR MIND MORE OFTEN IN HERE' };
    Object.assign(T.luck, { short: ['HE IS QUICKER'], says: 'HE IS QUICKER IN HERE' }); Object.assign(T.slow, { short: ['HE IS SLOWER'], says: 'HE IS SLOWER IN HERE' });
    Object.assign(H.coin, { name: 'HOURGLASS', says: ['+TIME', '++TIME'], his: ['QUICKENS', 'QUICKENS'], does: ['HE MOVES SLOWER', 'HE MOVES MUCH SLOWER'], bad: ['HE MOVES QUICKER', 'HE MOVES MUCH QUICKER'] });
    [['whet', 'STRIKE', 'edgeS'], ['stud', 'GUARD', 'edgeG'], ['veil', 'FEINT', 'edgeF']].forEach(function (q) { var w = q[1] + 'S HIT '; Object.assign(H[q[0]], { says: ['+1 ' + q[1], '+2 ' + q[1]], does: [w + '1 HARDER', w + '2 HARDER'] }); Object.assign(T[q[2]], { short: ['HIS ' + w + '+1'], says: 'HIS ' + w + '1 HARDER' }); Object.keys(A.ROOMS).forEach(function (r) { var d = A.ROOMS[r]; if (/^(nave|oath)$/.test(r)) { d.gifts = Object.assign({}, d.gifts); d.gifts[q[0]] = 0; } else if (d.gifts && d.gifts[q[0]]) delete d.gifts[q[0]]; }); });
    Object.keys(A.ROOMS).forEach(function (r) { var d = A.ROOMS[r].gifts; if (d) delete d.coin; }); T.bare.short = ['YOUR GUARDS HIT +1']; T.bare.says = 'YOUR GUARDS HIT 1 HARDER';
    [['agg', ['SHORT ROWS OF BLOWS', 'ROWS OF BLOWS', 'LONGER ROWS OF BLOWS', 'LONG ROWS OF BLOWS']], ['ada', ['SLOWLY LEARNS WHEN YOU ANSWER', 'LEARNS WHEN YOU ANSWER', 'SOON KNOWS WHEN YOU ANSWER']],
      ['mem', ['FORGETS THAT BY THE NEXT ROOM', 'KEEPS HALF FOR THE NEXT ROOM', 'KEEPS IT ALL FOR THE NEXT ROOM']], ['com', ['HURT TO HALF: NO QUICKER', 'HURT TO HALF: QUICKER', 'HURT TO HALF: MUCH QUICKER']]].forEach(function (q) { W[q[0]] = W[q[0]].map(function (w, i) { return [w[0], q[1][i]]; }); });
    W.lie = [['EXTENDED', 'HIS HIPS CHANGE AS EVER'], ['REVOKED', 'HIS HIPS CHANGE MORE OFTEN']]; R.Profile.SAYS.deceptive = 'HIS SWORD SHOWS ONE BLOW, HIS HIPS ANOTHER'; R.Profile.SAYS.aberrant = 'INJURED TWICE, AND RESTS LESS THAN BEFORE'; R.Profile.LIES = true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
