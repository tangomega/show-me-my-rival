// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who shows his blows and lies (night_read.rule.js): what a deed is worth, the dangers that have to do with it, and what stands in the journal in place of the words of the counted fights.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: '+5 HEALTH OR 1 STEP. HE LIES AT OTHER MOMENTS.', letup: 'HE HEALS. AT A NEW ROUND HE NEVER LIES TO YOU.', betray: 'HE COMES HURT, AND LIES AT TWO MOMENTS OF THE THREE.' };
  X.MET = { break: 'YOU BROKE HIM: MORE HEALTH FOR YOU. BUT HE LIES AT OTHER MOMENTS NOW.', letup: 'YOU LET HIM UP: AT A NEW ROUND HE NO LONGER LIES TO YOU.', betray: 'YOU BETRAYED HIM: HE COMES HURT, AND HE LIES AT TWO OF THE THREE MOMENTS NOW.' };
  // rooms left out of the path: the fewer that stay are the ones worth coming back to
  X.SHUT = ['ice', 'hoist', 'cloister', 'bones', 'sleeper', 'draught', 'organ', 'fever', 'oath', 'leak'];
  // Called once, before the first path is built
  X.words = function () {
    var T = R.Path.TWISTS, W = R.Profile.WORDS; X.SHUT.forEach(function (k) { R.Path.shut[k] = true; });
    T.wary = { short: ['HE LIES MORE'], says: 'HE LIES AT TWO OF THE THREE MOMENTS IN HERE', wary: true }; T.blind = { short: ['NO CLOSER LOOKS'], says: 'NO CLOSER LOOKS IN HERE', not: 'coin', blind: true }; delete T.luck;
    // a tie is no question here, so the coin is a spyglass: looks for you, or fewer of them when it is his
    T.slow.short = ['1 MORE LOOK A ROUND']; T.slow.says = 'YOU HAVE 1 MORE CLOSER LOOK IN EVERY ROUND'; Object.assign(R.Path.THINGS.coin, { name: 'SPYGLASS', says: ['+1 LOOK', '+2 LOOKS'], his: ['BLINDS YOU', 'BLINDS YOU'], does: ['1 MORE CLOSER LOOK IN EVERY ROUND', '2 MORE CLOSER LOOKS IN EVERY ROUND'], bad: ['YOU CANNOT LOOK CLOSER', 'YOU CANNOT LOOK CLOSER'] });
    // nobody runs out of a blow: what gave more of a kind makes it hit harder. Of no use where health does not count
    [['whet', 'STRIKE', 'edgeS', 'S'], ['stud', 'GUARD', 'edgeG', 'G'], ['veil', 'FEINT', 'edgeF', 'F']].forEach(function (q) { var w = q[1] + 'S HIT '; Object.assign(R.Path.THINGS[q[0]], { says: ['+1 ' + q[1], '+2 ' + q[1]], does: [w + '1 HARDER', w + '2 HARDER'] }); Object.assign(T[q[2]], { short: ['HIS ' + w + '+1'], says: 'HIS ' + w + '1 HARDER' }); ['nave', 'bridge'].forEach(function (r) { var d = R.Path.ROOMS[r]; d.gifts = Object.assign({}, d.gifts); d.gifts[q[0]] = 0; }); Object.keys(R.Path.ROOMS).forEach(function (r) { var d = R.Path.ROOMS[r].gifts || {}; if (d[q[0]]) delete d[q[0]]; }); });
    Object.keys(R.Path.ROOMS).forEach(function (r) { var d = R.Path.ROOMS[r].gifts; if (d) delete d.coin; });      // a look is of use everywhere
    T.bare.short = ['YOUR GUARDS HIT +1']; T.bare.says = 'YOUR GUARDS HIT 1 HARDER';
    // what each line of his file does here (settings: profile.rule.js)
    [['agg', ['FIRST HIT OF A ROUND: 1 LESS', 'HITS AS THE ROOM ALLOWS', 'FIRST HIT OF A ROUND: 1 MORE', 'FIRST TWO HITS: 1 MORE']], ['ada', ['4 RIGHT IN A ROW: LIE MOVES', '3 RIGHT IN A ROW: LIE MOVES', '2 RIGHT IN A ROW: LIE MOVES']],
      ['mem', ['AT THE DOOR: THE SAME LIES', 'AT THE DOOR: ONE LIE MOVED', 'AT THE DOOR: ALL LIES MOVED']], ['com', ['HURT TO HALF: HIS SIGN SHOWS', 'HURT TO HALF: NO CHANGE', 'HURT TO HALF: NO LOOKS']]].forEach(function (q) { W[q[0]] = W[q[0]].map(function (w, i) { return [w[0], q[1][i]]; }); });
    W.lie = [['EXTENDED', 'LIES AT 1 OR 2 MOMENTS'], ['REVOKED', 'LIES AT 2 MOMENTS OF 3']]; R.Profile.SAYS.deceptive = 'SHOWS ONE BLOW, THROWS ANOTHER, AT 2 MOMENTS OF 3'; R.Profile.LIES = true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
