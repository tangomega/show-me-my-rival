// SHOW ME MY RIVAL 2.0 - R.Field: the dated entries of the journal, one for every room and every deed. What was seen, in the voice of somebody who only writes down. He is subject A, you are subject B.
// Every line repeats what the room itself shows after that deed (its text is in src/rooms/<room>_deeds.js or night_main.js), so nothing here is invented. Two rows of the page at most: about 60 letters.
//   R.Field.line(q)      the entry for one room of the tale: { room, deed, fell, b }
//   R.Field.count(q)     what can be counted in it
(function (R) {
  'use strict';
  var F = R.Field = {}, B = 'YOU';
  // room: [broken, let up, betrayed]
  F.LINES = {
    outer: ['FIRST CONTACT, OUTSIDE THE GATE. HE WAS BROKEN THERE.', 'FIRST CONTACT, OUTSIDE THE GATE. HE WAS LET UP.', 'FIRST CONTACT, OUTSIDE THE GATE. HE TOOK A HAND, AND STEEL.'],
    nave: ['HAND CLOSED IN THE GATE. NO SOUND RECORDED.', 'PULLED BACK INSIDE. RELIT THE CANDLES HIMSELF.', 'ACCEPTED A HAND. WAS CUT WHILE HOLDING IT.'],
    kiln: ['HAND BROKEN WITH HIS OWN HAMMER. NOT A WORD.', 'THE HAMMER WAS MEANT FOR HIM. ' + B + ' STOOD UNDER IT.', 'HANDED A HOT IRON. GRIPPED IT. HAD NOT CHECKED.'],
    bell: ['BELL CUT DOWN. HE ASKED IF IT WAS STILL RINGING.', 'BELL STOPPED BY HAND. HE LISTENED TO THE QUIET.', 'TOLD IT WAS QUIET. BELIEVED IT FOR ONE BREATH.'],
    wake: ['STRAP CUT. WENT DOWN WITH THE BOX.', 'LOWERED THE BOX WITH HELP. IT TOUCHED THE BOTTOM.', 'CLIMBED DOWN ON A STRAP ' + B + ' HELD. STRAP RELEASED.'],
    feast: ['OFFERED HIS LAST PLATE. WAS COVERED WITH THE LID.', 'BREAD BROKEN IN TWO. TURNED HIS CUP OVER.', 'OFFERED HIS LAST PLATE. LOST THE HAND THAT HELD IT.'],
    moon: ['ASKED TO BE HIDDEN. WAS NOT. ONLY THE CLOAK IS LEFT.', 'SLEPT IN THE SHADOW OF ' + B + '.', 'COVER GIVEN, THEN WITHDRAWN. HIS SHADOW REMAINED.'],
    leak: ['UNDER WATER. ' + B + ' WAITED. BUBBLES STOPPED.', 'PULLED OUT OF THE WATER. ONLY ONE OF HIM CAME OUT.', 'WENT UNDER WATCHING A HAND OPEN.'],
    stage: ['ASKED IF HE WAS GOOD. THE CURTAIN WAS THE ANSWER.', 'ONE PERSON CLAPPED. HE TOOK OFF HIS HAT.', 'HELD HIS BOW FOR A LONG TIME. WAS CUT DURING IT.'],
    draught: ['HIS FINGERS WERE LIFTED ONE BY ONE. HE DID NOT ASK.', 'PULLED BACK OVER THE EDGE. NAILED THE GAP SHUT.', 'TOOK A HAND. IT OPENED. HE NEVER LOOKED DOWN.'],
    ice: ['DRIFTED OFF ON A PIECE OF ICE. THE WATER CLOSED.', 'REACHED THE HILT HELD OUT TO HIM. THE ICE HELD BOTH.', 'PULLED OUT, THEN CALLED BACK ONTO THE ICE. HE CAME.'],
    bridge: ['ROPE CUT. HE TOOK THE POLE WITH HIM.', 'WALKED HOME ON A ROPE THAT ' + B + ' HELD.', 'ROPE RELEASED. HE DID NOT REACH FOR IT.'],
    bones: ['HELD A WALL UP ALONE. THE LOWEST BONE WAS REMOVED.', 'STOOD ON THE SHOULDERS OF ' + B + '. THE WALL IS FULL.', 'CREPT INTO A NICHE TO REST. IT WAS LOCKED.'],
    oath: ['HAD KEPT COUNT. ' + B + ' ADDED WEIGHT TO THE HAND.', 'BLAME TAKEN BY ' + B + '. HE SALUTED.', 'PEACE WAS SWORN. ONE SUBJECT KEPT IT.'],
    sundial: ['STONE BROUGHT DOWN ON HIM. NO SHADE REMAINS.', 'WAITED FOR EVENING IN THE SHADE OF ' + B + '.', 'LEANED INTO SHADE. IT STEPPED ASIDE.'],
    cloister: ['HIS LAST FLAME PINCHED OUT. NOBODY CAME TO LIGHT IT.', 'SEVEN CANDLES LIT, BY TWO.', 'GAVE THANKS FOR HANDS AROUND HIS FLAME. THEY BLEW IT OUT.'],
    scales: ['EVERYTHING HE EVER WEIGHED FELL ON HIM. NOT COUNTED.', 'BOTH PANS LEVEL. FIRST RECORDED INSTANCE.', 'GAVE HIS HAND ACROSS THE BEAM. THE OTHER PAN WAS LEFT.'],
    auction: ['OFFERED FOR SALE. BIDS: 0. HE LOOKED FOR ONE.', 'ONE BID, BY ' + B + '. THEN EVERY PADDLE IN THE ROOM.', 'GAVE THANKS. THEN SAW THE CHAIN.'],
    organ: ['ASKED TO HEAR IT AGAIN. THE AIR WAS CUT.', 'TWO KEYS HELD, BY TWO. HE HAD ONLY PLAYED ALONE.', 'FELL WHERE THE NOTE SHOULD HAVE BEEN.'],
    penance: ['NOW CARRIES BOTH STONES. DOES NOT ASK WHY.', 'BEAM REMOVED. STANDS UPRIGHT.', 'BEAM LIFTED FOR ONE BREATH, THEN PUT BACK.'],
    hoist: ['HOOK LIFTED OFF. NO LANDING WAS HEARD.', 'BOTH ENDS OF THE PLANK TAKEN. EQUAL WEIGHT.', 'GIVEN A ROPE TO HOLD. IT WAS TIED TO NOTHING.'],
    quarry: ['THE STONE CAME DOWN. HIS HAND STILL HOLDS THE PICK.', 'ONE STONE STANDS. IT TOOK TWO.', 'LET GO BECAUSE ' + B + ' HAD THE WEIGHT. NOBODY DID.'],
    fever: ['KNOCKED UNTIL MORNING. THEN ONLY LEANED ON THE DOOR.', 'LEFT ON FOUR LEGS. NO LIMP.', 'TOLD TO WAIT. LIES STILL. LISTENS.'],
    sleeper: ['ONE QUILL WAS RUNG. IT TURNED OVER.', 'LEFT ON HIS TOES, IN STEP WITH ' + B + '.', 'SHUT HIS EYES WHEN TOLD TO.']
  };
  var FELL = [B + ' DOWN. HE STOOD THERE UNTIL IT MOVED.', B + ' DOWN. HE DID NOT FINISH IT. REASON UNKNOWN.', B + ' DOWN. HE WAITED.'];
  F.line = function (q) { if (!q.deed) return FELL[(q.b.length + q.step) % 3]; return (F.LINES[q.room] || F.LINES.nave)[{ break: 0, letup: 1, betray: 2 }[q.deed]]; };
  // the same for you: what you did, from the counts alone
  F.mine = function (q) { return !q.deed ? 'WENT DOWN. GOT UP.' : { break: 'HE WAS ON HIS KNEES. CONTINUED.', letup: 'HE WAS ON HIS KNEES. STOPPED.', betray: 'HE WAS ON HIS KNEES. OFFERED A HAND, THEN CONTINUED.' }[q.deed] + (q.left > 0.75 ? ' WAS NOT IN DANGER.' : q.left < 0.3 ? ' WAS CLOSE TO DEATH.' : ''); };
  function times(n) { return (n === 1 ? 'ONCE' : n === 2 ? 'TWICE' : n + ' TIMES') + '.'; }
  F.count = function (q, you) { var n = q.b.length, h = q.b.filter(function (x) { return x[2] === 'r'; }).length; return n ? n + (n === 1 ? ' BLOW' : ' BLOWS') + (you ? ', LANDED ' : ', HE LANDED ') + h + '.' + (q.read && !you ? ' READ YOU ' + times(q.read) : '') + (q.fool && !you ? ' FOOLED YOU ' + times(q.fool) : '') : ''; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
