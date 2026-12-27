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
    ice: ['THE ICEHOUSE', 'EVERY BLOW THAT LANDS SLIDES YOU BOTH. STRIKE, GUARD AND FEINT EACH THEIR OWN WAY.', 'WHOEVER IS HIT OVER THE EDGE GOES INTO THE WATER.']
  };
  // how he answers the way you watch: what the learning of the rule has made of you so far
  X.eye = function (e) { var l = []; if (!e) return ['NOT YET. HE IS LEARNING YOU']; if (e.eye > 0.55) l.push('YOU GO WITH HIS HIPS: THEY CHANGE'); if (e.eye < 0.28) l.push('YOU WAIT FOR HIS SWORD: IT LIES'); if (e.wait > 0.5) l.push('YOU WAIT FOR HIS FOOT: HE RUSHES'); return l.length ? l : ['HE HAS NOT READ YOU YET']; };
  // when you answered, over the rooms of a tale: [words, how often, how often right]
  X.when = function (tale) { return [['hips', 'WHILE HE LEANS'], ['foot', 'AFTER HIS FOOT'], ['blow', 'AS THE SWORD FALLS'], ['none', 'NOT AT ALL']].map(function (q) { var n = 0, r = 0; tale.forEach(function (t) { var c = t.when && t.when[q[0]]; if (c) { n += c[0]; r += c[1]; } }); return [q[1], n, r]; }).filter(function (q) { return q[1]; }); };
  // Called once, before the first path is built
  X.words = function () {
    var A = R.Path, T = A.TWISTS, W = R.Profile.WORDS, H = A.THINGS, D = R.NightRooms.defs;
    Object.keys(A.ROOMS).forEach(function (k) { if (!R.NightWatch.FIGHT[k]) A.shut[k] = true; }); Object.keys(X.CARDS).forEach(function (k) { if (D[k]) D[k].cards = function () { return [[X.CARDS[k]]]; }; });
    ['bell', 'moon'].forEach(function (k) { delete A.ROOMS[k].gifts.bread; });
    T.wary = { short: ['HIS SWORD LIES MORE'], says: 'HIS SWORD LIES MORE OFTEN IN HERE' }; T.blind = { short: ['HIS HIPS CHANGE MORE'], says: 'HIS HIPS CHANGE THEIR MIND MORE OFTEN IN HERE' };
    Object.assign(T.luck, { short: ['HE IS QUICKER'], says: 'HE IS QUICKER IN HERE' }); Object.assign(T.slow, { short: ['HE IS SLOWER'], says: 'HE IS SLOWER IN HERE' });
    Object.assign(H.coin, { name: 'HOURGLASS', says: ['SLOWS HIM', 'SLOWS HIM'], his: ['QUICKENS', 'QUICKENS'], does: ['HE MOVES SLOWER', 'HE MOVES MUCH SLOWER'], bad: ['HE MOVES QUICKER', 'HE MOVES MUCH QUICKER'] });
    [['whet', 'STRIKE', 'edgeS'], ['stud', 'GUARD', 'edgeG'], ['veil', 'FEINT', 'edgeF']].forEach(function (q) { var w = q[1] + 'S HIT '; Object.assign(H[q[0]], { says: ['+1 ' + q[1], '+2 ' + q[1]], does: [w + '1 HARDER', w + '2 HARDER'] }); Object.assign(T[q[2]], { short: ['HIS ' + w + '+1'], says: 'HIS ' + w + '1 HARDER' }); Object.keys(A.ROOMS).forEach(function (r) { var d = A.ROOMS[r]; if (/^(nave|oath)$/.test(r)) { d.gifts = Object.assign({}, d.gifts); d.gifts[q[0]] = 0; } else if (d.gifts && d.gifts[q[0]]) delete d.gifts[q[0]]; }); });
    Object.keys(A.ROOMS).forEach(function (r) { var d = A.ROOMS[r].gifts; if (d) delete d.coin; }); T.bare.short = ['YOUR GUARDS HIT +1']; T.bare.says = 'YOUR GUARDS HIT 1 HARDER';
    [['agg', ['BLOWS RARELY FOLLOW AT ONCE', 'SOME BLOWS FOLLOW AT ONCE', 'MORE BLOWS FOLLOW AT ONCE', 'BLOW AFTER BLOW']], ['ada', ['SLOW TO LEARN HOW YOU WATCH', 'LEARNS HOW YOU WATCH', 'QUICK TO LEARN HOW YOU WATCH']],
      ['mem', ['FORGETS HOW YOU WATCHED', 'KEEPS HALF OF WHAT HE LEARNED', 'KEEPS ALL THAT HE LEARNED']], ['com', ['HURT TO HALF: NO QUICKER', 'HURT TO HALF: QUICKER', 'HURT TO HALF: MUCH QUICKER']]].forEach(function (q) { W[q[0]] = W[q[0]].map(function (w, i) { return [w[0], q[1][i]]; }); });
    W.lie = [['EXTENDED', 'HIS HIPS CHANGE AS EVER'], ['REVOKED', 'HIS HIPS CHANGE MORE OFTEN']]; R.Profile.SAYS.deceptive = 'HIS SWORD SHOWS ONE BLOW, HIS HIPS ANOTHER'; R.Profile.LIES = true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
