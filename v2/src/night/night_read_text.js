// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who shows his blows and lies (night_read.rule.js): what a deed is worth, the dangers that have to do with it, and what stands in the journal in place of the words of the counted fights.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: '+5 HEALTH OR 1 STEP. HE LEARNS NEW LIES AND SIGNS.', letup: 'HE HEALS. AT A NEW ROUND HE NEVER LIES TO YOU.', betray: 'HE COMES HURT. FOR ONE ROOM HIS LIES HAVE NO PATTERN.' };
  X.MET = { break: 'YOU BROKE HIM: MORE HEALTH FOR YOU. BUT HE LIES AT OTHER MOMENTS NOW, AND HIS BODY HAS OTHER SIGNS.', letup: 'YOU LET HIM UP: AT A NEW ROUND HE NO LONGER LIES TO YOU.', betray: 'YOU BETRAYED HIM: HE COMES HURT, AND IN HERE THERE IS NO TELLING WHEN HE LIES.' };
  // rooms left out of the path: the fewer that stay are the ones worth coming back to
  X.SHUT = ['ice', 'hoist', 'cloister', 'bones', 'sleeper', 'draught', 'organ', 'fever', 'oath', 'leak'];
  // Called once, before the first path is built
  X.words = function () {
    var T = R.Path.TWISTS, W = R.Profile.WORDS; X.SHUT.forEach(function (k) { R.Path.shut[k] = true; });
    T.wary = { short: ['HE LIES MORE'], says: 'HE LIES AT TWO OF THE THREE MOMENTS IN HERE', wary: true }; T.blind = { short: ['NO CLOSER LOOKS'], says: 'NO CLOSER LOOKS IN HERE', blind: true }; delete T.luck;
    // a tie is no question here, so the coin is a spyglass: looks for you, or fewer of them when it is his
    T.slow.short = ['1 MORE LOOK A ROUND']; T.slow.says = 'YOU HAVE 1 MORE CLOSER LOOK IN EVERY ROUND'; Object.assign(R.Path.THINGS.coin, { name: 'SPYGLASS', says: ['+1 LOOK', '+2 LOOKS'], his: ['NO LOOKS', 'NO LOOKS'], does: ['1 MORE CLOSER LOOK IN EVERY ROUND', '2 MORE CLOSER LOOKS IN EVERY ROUND'], bad: ['YOU CANNOT LOOK CLOSER', 'YOU CANNOT LOOK CLOSER'] });
    // nobody runs out of a blow: what gave more of a kind makes it hit harder. Of no use where health does not count
    [['whet', 'STRIKE', 'edgeS', 'S'], ['stud', 'GUARD', 'edgeG', 'G'], ['veil', 'FEINT', 'edgeF', 'F']].forEach(function (q) { var w = q[1] + 'S HIT '; Object.assign(R.Path.THINGS[q[0]], { says: [q[1] + ' +1', q[1] + ' +2'], does: [w + '1 HARDER', w + '2 HARDER'] }); Object.assign(T[q[2]], { short: ['HIS ' + w + '+1'], says: 'HIS ' + w + '1 HARDER' }); ['nave', 'bridge'].forEach(function (r) { var d = R.Path.ROOMS[r]; d.gifts = Object.assign({}, d.gifts); d.gifts[q[0]] = 0; }); Object.keys(R.Path.ROOMS).forEach(function (r) { var d = R.Path.ROOMS[r].gifts || {}; if (d[q[0]]) delete d[q[0]]; }); });
    Object.keys(R.Path.ROOMS).forEach(function (r) { var d = R.Path.ROOMS[r].gifts; if (d) delete d.coin; });      // a look is of use everywhere
    T.bare.short = ['YOUR GUARDS HIT +1']; T.bare.says = 'YOUR GUARDS HIT 1 HARDER';
    W.agg = W.agg.map(function (w, i) { return [w[0], ['SELDOM STRIKES', 'THROWS ANY BLOW', 'OFTEN STRIKES', 'STRIKES MOST OF ALL'][i]]; });
    W.ada = ['IMPRINTED', 'CORRECTIVE', 'BAITING'].map(function (w) { return [w, 'BEAT HIS LIE AND HE CHANGES']; }); W.mem = W.mem.map(function (w) { return [w[0], 'NO EFFECT ON HIS LIES']; }); W.lie = [['EXTENDED', 'HE LIES AT FIXED MOMENTS'], ['REVOKED', 'HIS LIES HAVE NO PATTERN']];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
