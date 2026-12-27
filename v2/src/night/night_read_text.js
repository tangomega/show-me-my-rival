// SHOW ME MY RIVAL 2.0 - the words of the night when he is read and not counted (night_read.rule.js): how the fight goes, the goals of the rooms whose old card speaks of hands or ties, what a deed is worth, what a thing does.
(function (R) {
  'use strict';
  var X = R.NightReadText = {}, D = R.NightRooms.defs;
  X.first = function () {
    return [[['WATCH HIM, THEN ANSWER', 'HIS BODY SHOWS THE BLOW BEFORE IT FALLS. THROW WHAT BEATS IT.', 'HE HAS HABITS. THE TOP ROW WRITES DOWN WHAT YOU HAVE SEEN.'], function (g, x, y) { R.NightUI.ring(g, x, y); }]];
  };
  X.CARDS = {
    nave: [['THE NAVE', 'LAND A BLOW AND HE GOES BACK. A DEEP ONE PUSHES HIM FURTHER, A STRIKE FURTHEST. HE DOES THE SAME TO YOU.', 'PUT HIM OUT OF HIS OWN GATE.']],
    kiln: [['THE KILN', 'A DEEP BLOW MAKES ITS KIND GLOW. LAND A GLOWING KIND DEEP AGAIN, AND HE FALLS.', 'HIS BLOWS GLOW TOO.']],
    bell: [['THE BELL TOWER', 'A DEEP BLOW HANGS ON THE BELL. TWO TURNS LATER IT TOLLS, UNLESS HE LANDS WHAT BEATS IT FIRST.', 'THREE TOLLS WIN. HIS BLOWS HANG THERE TOO, BUT ONLY ONE AT A TIME.']],
    feast: [['THE FEAST', 'A DEEP BLOW TAKES THE DISH OF ITS KIND, EVEN FROM HIM. ALL THREE WIN.', 'HE EATS TOO.']],
    moon: [['THE BLOOD MOON', 'LAND THE KIND THE MOON SHOWS, OR WHAT BEATS IT, DEEP, AND A PIECE OF THE MOON IS YOURS. THREE PIECES WIN.']],
    oath: [['THE OATH HALL', 'SWEAR HOW MANY OF THE NEXT FIVE BLOWS YOU WILL LAND: 1, 2 OR 3.', 'LAND EXACTLY THAT MANY: HE LOSES 2 FOR EACH. MORE OR FEWER: YOU LOSE 2.', 'HE SWEARS TOO. TO LAND NOTHING, WAIT AND TURN HIS BLADE ASIDE.']],
    penance: [['THE PENANCE', 'WHOEVER HAS BEEN HIT BY A STRIKE, A GUARD AND A FEINT, AND STILL STANDS, WINS.', 'SO LET HIM HIT YOU, ONCE WITH EACH. HE WANTS THE SAME FROM YOU: YOUR DEEP BLOWS HELP HIM, SCRATCHES DO NOT.']],
    bridge: [['THE BRIDGE', 'HIS BLOWS AND YOUR DEEP ONES BREAK PLANKS: STRIKE 3, FEINT 2, GUARD 1.', 'WHOEVER BREAKS THE LAST PLANK FALLS WITH IT.', 'SO AT THE END, LET HIM HIT YOU.']]
  };
  X.rules = function (id, F) { var c = X.CARDS[id], d = D[id]; return c ? [c] : d && d.cards ? d.cards(F) : []; };
  X.PAY = { break: 'YOU GET 5 HEALTH NEXT ROOM. BUT HE GIVES UP EVERY HABIT YOU KNOW.', letup: 'IT PAYS NOTHING. BUT HE STAYS WHO YOU KNOW, AND WILL NOT LIE UNTIL HE BLEEDS.', betray: 'HE COMES HURT. BUT FROM NOW ON EVERY HABIT YOU KNOW CAN BE A LIE.' };
  X.MET = { break: 'YOU BROKE HIM: 5 MORE HEALTH FOR YOU. NOTHING YOU KNEW OF HIM IS TRUE ANY MORE.', letup: 'YOU LET HIM UP. HE STANDS LONGER BEFORE HE MOVES, AND HE DOES NOT LIE UNTIL HE BLEEDS.', betray: 'YOU BETRAYED HIM. HE COMES HURT. BUT HE KNOWS THAT YOU KNOW HIM: ANY HABIT CAN BE A LIE NOW.' };
  X.DOES = { whet: ['STRIKES HIT FOR 1 MORE', 'STRIKES HIT FOR 2 MORE'], stud: ['GUARDS HIT FOR 1 MORE', 'GUARDS HIT FOR 2 MORE'], veil: ['FEINTS HIT FOR 1 MORE', 'FEINTS HIT FOR 2 MORE'], coin: ['WHEN YOU BOTH THROW THE SAME, IT WINS ONCE', 'WHEN YOU BOTH THROW THE SAME, IT WINS TWICE'] };
  // The dangers and the doors, in the words of this fight. Called once, before the first path is built
  X.words = function () {
    var A = R.Path, T = A.TWISTS, W = { S: 'STRIKES', G: 'GUARDS', F: 'FEINTS' };
    ['S', 'G', 'F'].forEach(function (k) { T['edge' + k].short = ['HIS ' + W[k] + ' TAKE 1 MORE']; T['edge' + k].says = T['edge' + k].short[0]; }); T.bare.short = ['YOUR GUARDS HIT FOR 1 MORE']; T.bare.says = T.bare.short[0];
    T.luck = { short: ['HE IS QUICKER'], says: 'HE MOVES SOONER AND HIS BLADE FALLS FASTER', quick: 1.3 }; T.wary = { short: ['HE LIES FROM THE START'], says: 'HE EXPECTS YOU: ANY HABIT CAN BE A LIE IN HERE', wary: true }; T.slow.short = ['YOU WIN ONE EQUAL BLOW']; T.slow.says = T.slow.short[0];
    for (var k in X.DOES) A.THINGS[k].does = X.DOES[k]; A.THINGS.coin.says = ['1 EQUAL', '2 EQUAL'];
  };
  X.LINE = { break: 'HE IS BROKEN. HE WILL FIGHT YOU ANOTHER WAY', letup: 'HE GETS UP. HE LOOKS AT THE OTHER DOOR', betray: 'HE COMES HURT NEXT. AND HE EXPECTS YOU' };
})(globalThis.RIVAL = globalThis.RIVAL || {});
