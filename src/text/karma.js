// SHOW ME MY RIVAL — words for karma (R.Text.karma, KARMA.md): the three characters, what an ending sets, the rule cards and
// the voice of the three pure routes, and the picture at the end. Loaded after forge.js. Everything it says is calm.
(function (R) {
  'use strict';

  var T = R.Text = R.Text || {};

  // The end of a fight, room by room: what you see (ask), and the three things you can do about it, two short lines each. S is always
  // the ruthless one, G the merciful one, F the lie.
  var ROOMS = {
    nave: { ask: 'IT CLINGS TO THE THRESHOLD', S: ['KICK IT', 'OUT'], G: ['PULL IT', 'BACK IN'], F: ['TAKE', 'ITS HAND'] },
    vespers: { ask: 'IT KNEELS UNDER THE BELL', S: ['DROP THE', 'BELL'], G: ['STOP THE', 'BELL'], F: ['PRAY,', 'THEN STAB'] },
    leak: { ask: 'IT IS GOING UNDER', S: ['HOLD IT', 'UNDER'], G: ['PULL IT', 'OUT'], F: ['SAVE ITS', 'REFLECTION'] },
    draught: { ask: 'THE WIND PULLS AT IT', S: ['GIVE IT TO', 'THE WIND'], G: ['SHIELD IT', 'FROM WIND'], F: ['SAY: HOLD', 'ON TO ME'] },
    wake: { ask: 'THE LAST GHOST IS WAITING', S: ['KILL IT', 'AGAIN'], G: ['SIT DOWN', 'WITH IT'], F: ['CALL IT', 'A FRIEND'] },
    moon: { ask: 'EVERY EYE IS ON YOU', S: ['MAKE THEM', 'WATCH'], G: ['CLOSE', 'THE EYES'], F: ['WEEP FOR', 'THE EYES'] },
    kiln: { ask: 'IT KNEELS AT THE FIRE', S: ['FEED', 'THE FIRE'], G: ['PUT OUT', 'THE FIRE'], F: ['SAY: COME,', 'GET WARM'] },
    feast: { ask: 'ONE CUP IS LEFT', S: ['MAKE IT', 'DRINK'], G: ['POUR IT', 'OUT'], F: ['DRINK TO', 'ITS HEALTH'] },
    stage: { ask: 'THE CROWD WANTS AN ENDING', S: ['GIVE THEM', 'A DEATH'], G: ['SEND THEM', 'HOME'], F: ['BOW WITH', 'IT. SMILE'] }
  };

  // What it says on its knees, room by room, before you choose. It asks for something every time, and never for the same thing.
  var PLEA = {
    nave: 'Not outside. Nobody I know has come back from outside.', vespers: 'It rings for me now. You could still stop it.', leak: 'I can hear you from down here. Please keep talking.',
    draught: 'I am too light for this wind. I will not ask you twice.', wake: 'I have died here before. It was never this quiet.', moon: 'They will see whatever you do now. So will I.',
    kiln: 'I was only cold. That is all it ever was.', feast: 'I set the table for two. Every night.', stage: 'They clapped when I fell. Did you hear them?'
  };
  // And then what it knows of you: by the last ending, and how often in a row it was that one (the last line stays).
  var KNOWS = {
    none: 'You have not done this before. Neither have I.', again: 'I do not know you yet. Should I be afraid?',
    S: ['Last time you did not stop.', 'Twice in a row you did not stop. Please.', 'I know. I will not ask you again.'],
    G: ['You let me live last time. Was it hard?', 'Twice now I walked away. Why do you do it?', 'I am not afraid of you any more. Should I be?'],
    F: ['Last time you were so gentle at first.', 'Do not be kind to me. Not again.', 'Tell me which one it is. Just this once.'],
    laid: 'I had given up. You saw me give up.', betrayed: 'Last time I had given up, too.'
  };
  // The same thing once it is done: said right after, over the next fight, and all of them before the sixth choice.
  var DEEDS = {
    nave: { S: 'YOU KICKED IT OUT', G: 'YOU PULLED IT BACK IN', F: 'YOU TOOK ITS HAND, AND LIED' },
    vespers: { S: 'YOU DROPPED THE BELL', G: 'YOU STOPPED THE BELL', F: 'YOU PRAYED. THEN YOU STABBED' },
    leak: { S: 'YOU HELD IT UNDER', G: 'YOU PULLED IT OUT', F: 'YOU SAVED ONLY ITS REFLECTION' },
    draught: { S: 'YOU GAVE IT TO THE WIND', G: 'YOU SHIELDED IT', F: 'YOU SAID: HOLD ON TO ME' },
    wake: { S: 'YOU KILLED IT AGAIN', G: 'YOU SAT DOWN WITH IT', F: 'YOU CALLED IT A FRIEND' },
    moon: { S: 'YOU MADE THEM WATCH', G: 'YOU CLOSED THE EYES', F: 'YOU WEPT FOR THE EYES' },
    kiln: { S: 'YOU FED THE FIRE', G: 'YOU PUT OUT THE FIRE', F: 'YOU SAID: COME, GET WARM' },
    feast: { S: 'YOU MADE IT DRINK', G: 'YOU POURED IT OUT', F: 'YOU DRANK TO ITS HEALTH' },
    stage: { S: 'YOU GAVE THEM A DEATH', G: 'YOU SENT THEM HOME', F: 'YOU BOWED WITH IT, SMILING' }
  };

  T.karma = {
    rooms: ROOMS, plea: PLEA, knows: KNOWS, deeds: DEEDS,
    deed: function (room, blow) { return DEEDS[room] && DEEDS[room][blow] || { S: 'YOU DID NOT STOP', G: 'YOU LET IT LIVE', F: 'YOU FAKED MERCY', B: 'IT BLED OUT' }[blow]; },
    // While a button is held: what you are about to do, and what it says meanwhile. It cannot tell mercy from the lie: both get the same thanks.
    holdHint: 'HOLD TO DO IT. LET GO TO STOP', six: 'SO FAR',
    will: { S: 'YOU WILL KILL IT', G: 'YOU WILL LET IT LIVE', F: 'YOU WILL LIE, THEN KILL IT' },
    during: { S: ['Wait.', 'Wait. Please.', '...'], G: ['Thank you.', 'Again? Thank you.', 'Thank you. I knew.'], F: ['Thank you.', 'Again? Thank you.', 'Thank you. I knew.'] },
    // you let go: the first time, the second, and after that. It has seen every one of them
    stopped: { S: ['You lowered it. Why?', 'Up, and down again. Is this a game?', 'Do it or do not. Please.'], G: ['For a moment I thought you would.', 'You said that before. Then you did not.', 'Do not promise it again.'], F: ['For a moment I thought you would.', 'You said that before. Then you did not.', 'Do not promise it again.'] },
    // over the next fight, under the deed: what came of it
    now: { S: 'SO ITS STRIKES DEAL 1 MORE', G: 'SO 3 WON GUARDS MAKE IT YIELD', F: 'SO IT LIES MORE OFTEN' },
    // act: what you do, over the button. name: what it says about you, once you have done it. next: how it comes back.
    S: { name: 'RUTHLESS', act: ["DON'T", 'STOP'] },
    G: { name: 'MERCIFUL', act: ['LET IT', 'LIVE'] },
    F: { name: 'DECEITFUL', act: ['FAKE', 'MERCY'] },
    B: { name: 'NEUTRAL', act: ['', ''] },
    // The ending of fight 5 runs through the whole seventh fight of a mixed run (R.Altar.five). strip: the rule while it holds
    five: {
      S: { strip: 'FROM FIGHT 5: HITS +2, CLASHES +1' }, G: { strip: 'WON GUARD ENDS IT, LOST ONE: -3', done: 'IT LETS YOU PASS' }, F: { strip: 'FROM FIGHT 5: ONE OF TWO IS TRUE', blind: 'FROM FIGHT 5: TIES HURT MORE' }
    },
    only: function (n, k) { return n >= 6 ? 'Six of six. Fight 7 is another fight now.' : { S: 'Nothing but cruelty so far. It notices.', G: 'Nothing but mercy so far. It notices.', F: 'Nothing but lies so far. It notices.' }[k]; },
    place: { 2: 'the Storm', 3: 'the Thief', 5: 'the Toll', 6: 'the Wager', 7: 'the Late Mirror', 11: 'the Scale', 12: 'the Page' },
    remembers: 'Fight 7 will remember this.', yields: 'IT YIELDS', yieldIn: function (n) { return 'WIN ' + n + (n === 1 ? ' MORE GUARD' : ' MORE GUARDS'); }, spared: 'IT YIELDED. MAX HP +2', betrayed: 'IT HAD YIELDED.',
    // the lean of a run, from the third ending of a kind on, at the fire
    mostly: { S: 'YOU WERE MOSTLY RUTHLESS', G: 'YOU WERE MOSTLY MERCIFUL', F: 'YOU WERE MOSTLY DECEITFUL' }, laid: function (n) { return n ? n + ' MORE' : 'IT YIELDS'; },
    lean: { S: 'ONLY RUTHLESS SO FAR', G: 'ONLY MERCY SO FAR', F: 'ONLY LIES SO FAR' },
    // the hunt (scene7_hunt.js)
    hunt: {
      names: ['THE HUNT', 'IT IS BEHIND YOU', 'IT EXPECTS A STRIKE'],
      near: 'IT IS AT YOUR BACK', atBack: 'AT YOUR BACK', steps: function (n) { return n + ' STEPS'; }, lost: 'IT HAS LOST YOU', gained: 'YOU GET AWAY', bled: 'IT BLED. IT IS STILL HERE', kept: 'YOUR STRIKE KEPT YOU HERE', tied: 'A TIE, AND NO ROOM LEFT', noRoom: 'NO ROOM: TIE = BEATING', cannot: "CAN'T WIN", tieFar: 'A TIE. IT KEEPS COMING',
      shadow: function (m) { return 'ITS SHADOW: IT WILL NOT ' + m; }, blind: 'NO STANCE, NO SHADOW', truth: function (n) { return 'ITS STANCE IS TRUE ' + n + ' TIMES IN 10'; }, not: 'NOT ', struck: function (n) { return 'STRIKES IT REMEMBERS: ' + n; }, likely: function (m, n) { return n + ' TIMES IN 10 IT WILL ' + m; },
      to: 'TO ', away: 'AWAY',
      again: 'TAP TO RUN AGAIN', endWon: ['FOR NOW', 'It has stepped back. The first stretch of the hunt ends here.'], endLost: ['CAUGHT', { S: 'Your Strike kept you there. Only a Guard or a Feint gets you away.', G: 'It read you at your back. Far away a lost Guard costs only a step.', F: 'It read you at your back. Far away a lost Feint costs only a step.' }], onYou: 'IT CAUGHT YOUR BLADE'
    },
    // the one lie (lie7.js). Every line is true, always: that is the point of it
    oneLie: {
      bow: ['I WILL LIE TO YOU', 'EXACTLY ONCE.'], name: 'EXACTLY ONCE',
      cost: function (n) { return 'IF THIS IS THE LIE: ' + n; }, kills: 'IT WOULD KILL YOU', sure: 'THIS ONE IS TRUE',
      believe: 'BELIEVE', doubt: 'DOUBT', let: 'LET IT HIT',
      empty: ['YOU KNEW.', 'IT COUNTS FOR NOTHING.'], checked: 'YOU CHECKED.',
      believed: ['THAT WAS IT.', 'THANK YOU FOR BELIEVING ME.'], caught: ['THAT WAS IT.', 'YOU WERE RIGHT, ONCE.'], tied: ['THAT WAS IT.'],
      // the last screen. told: did the lie come; d: how often you doubted; right: 1 if one of those was the lie. { big: lines, small }
      end: function (told, d, right) {
        var n = d - right, w = d === 0 ? 'YOU NEVER DOUBTED IT.' : d === 1 ? 'YOU DOUBTED IT ONCE.' : 'YOU DOUBTED IT ' + d + ' TIMES.';
        if (!told) return { big: ['IT NEVER LIED TO YOU.', w, 'IT STILL OWES YOU ONE.'], small: null };
        return { big: ['IT LIED TO YOU ONCE.', w], small: !d ? null : d === 1 ? (right ? 'THAT WAS THE LIE.' : 'THAT WAS THE TRUTH.') : n === d ? 'ALL OF THOSE WERE THE TRUTH.' : n + (n === 1 ? ' OF THOSE WAS THE TRUTH.' : ' OF THOSE WERE THE TRUTH.') };
      },
      again: 'TAP TO PLAY AGAIN'
    },
    // the pure routes: the plate of each stage
    names: {
      S: ['NO MERCY', 'DO NOT STOP', 'NO WAY BACK', 'TOO FAST', 'ONE LIFE FOR TWO', 'ALL OF IT AGAIN'],
      G: ['MERCY', 'GIVE YOUR WORD', 'IT IS LISTENING', 'IT WANTS TO BELIEVE', 'IT IS BLEEDING', 'YOUR LAST WORD'],
      F: ['DECEIT', 'A WARM WELCOME', 'SUCH MANNERS', 'NOT A WORD OF IT', 'NOW YOU LIE', 'IT GIVES ITSELF AWAY']
    },
    // what the end screen calls the Rival of a pure route that was finished
    made: { late: { adj: 'THE ONE', noun: 'THAT CAME BACK', why: 'You killed it once. It got up again, and this time you lowered the blade.' }, broke: { adj: 'THE ONE', noun: 'YOU KILLED', why: 'Six times you let it live. The seventh time it trusted you.' }, S: { adj: 'THE ONE', noun: 'YOU TAUGHT', why: 'It learned all of it from you. It walked out the way you came in.' }, G: { adj: 'THE ONE', noun: 'YOU SPARED', why: 'Six times and once more. It put the sword down by itself.' }, F: { adj: 'THE ONE', noun: 'IN YOUR SKIN', why: 'You took its hand. One of you went home. Nobody will ask which.' } },
    // and what the death screen calls the one that stopped you there, with one thing to try
    fell: { S: { adj: 'THE ONE YOU', noun: 'WOKE', tip: 'The blow that has just hit you often comes again. Answer that one.', tips: { 1: 'At first the blow that hit you often comes again. Later it beats your last move.', 2: 'A hit that hangs grows with each pick. Let go while it is yours.', 3: 'It has one habit. The tally shows which was right most. Beat the move beside it.', 5: 'The lines above the fight say which rules hold now. They change every two turns.' } }, G: { adj: 'THE ONE YOU', noun: 'SPARED', tip: 'Give your word on the move it trusts least. It will hardly answer it.' }, F: { adj: 'THE ONE YOU', noun: 'BELIEVED', tip: 'A sign that ever came with a true stance is none. Cross them out.' } },
    // on the screen of a pure route
    word: 'GIVE YOUR WORD', honest: function (n) { return n < 5 ? 'ITS STANCE IS A LIE ' + (10 - n) + ' TIMES IN 10' : 'ITS STANCE IS TRUE ' + n + ' TIMES IN 10'; }, tip3F: 'Of every three stances one is true. After two lies comes the truth.', tip4: { S: 'Every hit counts twice here: it takes and it gives. Break its row first.', G: 'Keep a Guard whenever it has 3 or less. The other words earn the trust.', F: 'Look at the bars. Play what beats its answer to the longest one.' }, wordLine: 'LONG BAR: IT EXPECTS THAT WORD', bleedLine: function (n) { return 'IT DIES IN ' + n + '. KEEP A GUARD: +2'; }, showLine: 'SHOW IT A STANCE. ANY STANCE', shows: function (w) { return 'YOU SHOW ' + w + '. AND THEN?'; }, bluff: { T: 'TRUE', L: 'A LIE', D: 'TWO LIES' }, bought: 'IT BELIEVED YOU +', bind: 'THE WOUND HOLDS', share: 'YOU', shareIts: 'IT', heard: function (w) { return 'YOU SAID ' + w; }, keep: 'YOUR WORD', lie: 'A LIE', kills: 'KILLS IT', mayKill: 'KILLS IT?', heldBack: 'YOU HOLD BACK: IT KEEPS 1 HP', staggered: 'YOU LOSE YOUR FOOTING -', believes: 'IT EXPECTS',
    bled: 'YOU ARE BLEEDING', leaves: 'LEAVES 1', lieHeals: 'A LIE: +', fakeWin: [['IT IS OVER', 'YOU WON'], ['IT IS DEAD', 'WELL FOUGHT'], ['STAGE CLEARED', 'IT WILL NOT GET UP']], fakeEnd: [['SEVEN OF SEVEN', 'TAP TO GO ON'], ['THE END', 'THANK YOU FOR PLAYING'], ['RUN COMPLETE', 'TAP TO GO ON']], itHeals: 'THAT HIT HEALS IT: +', tie2: 'SECOND TIE: BOTH -', crack: 'ITS BAR IS FULL: -', cracks: 'BAR FULL: 8 MORE, NOT THE END', wonLost: ['YOU WON: ITS NEXT STANCE LIES', 'YOU LOST: ITS NEXT STANCE IS TRUE'], tempts: 'A LIE NOW WOULD HEAL YOU ', tempted: 'IT HEALS YOU TO LIE', pull: 'EVERY HIT NOW DEALS +', hunts: 'IT OFTEN BEATS YOUR LAST MOVE', huntsNow: function (w) { return 'OFTEN BEATS YOUR ' + w + ' WITH'; }, feintHeals: 'ITS FEINT HEALS IT: +', atMost: ', 8 AT MOST', bleedFast: function (n) { return n + ' LEFT, -2 A TURN. GUARD: +2'; },
    wonts: ['COPIES YOU', 'BEATS YOU', 'REPEATS', 'BEATS SELF'], parts: { hunt: 'IT OFTEN BEATS YOUR LAST MOVE', row: 'HITS HANG UNLESS ITS BAR FILLS', wont: 'ITS HABIT', pull: 'HITS DEAL +' }, oneOf: 'ONE OF EVERY THREE IS TRUE', counted: { T: 'TRUE', L: 'LIE', N: '?' }, countLie: 'THE TRUE ONE IS GONE: A LIE', countTrue: 'TWO LIES ARE OUT: THIS IS TRUE', codeIs: 'EACH SIGN COMES WITH ONE BLOW', codeNot: 'A SIGN SAYS WHAT IT DOES NOT DO', not: 'NOT ',
    poise: 'FILL ITS BAR TO WIN THE STAGE',
    toyed: 'IT LETS YOU LIVE. ONCE', whichTrue: 'ONE SIGN ONLY COMES WITH TRUTH', allTrue: 'ALL THAT ARE LEFT ARE LIT: TRUE', foundTrue: function (w) { return w + ' MEANS IT IS TRUE'; }, unlit: function (w, n) { return 'NO ' + w + ': A LIE ' + (n < 1 ? 'RARELY' : n === 1 ? 'ONCE IN 10' : n + ' TIMES IN 10'); }, wordKills: 'YOUR WORD MAY KILL IT NOW', keptKills: 'KEPT: KILLS', wind: 'SECOND WIND', holds: 'NOT BEFORE ITS RULE TURNS', yourLast: 'ITS STANCE IS YOUR LAST MOVE',
    trust: 'TRUST', kept: 'KEPT', paid: 'KEPT, AND IT HURT', broken: 'YOU LIED', forgiven: 'A LIE TO SPARE IT', frail: 'ITS STRENGTH IS GONE: 1 HP', frailLine: function (w) { return 'YOUR ' + w + ' WOULD KILL IT'; }, same: 'THE SAME WORD AGAIN', sameTag: 'AGAIN: -1', short: function (n) { return 'FIGHT 7 OF 7 · ' + n + ' TRUST SHORT'; }, down: 'IT PUTS THE SWORD DOWN', slain: 'YOU KILLED IT',
    yours: 'YOUR NEXT HIT +', its: 'ITS NEXT HIT +', breath: 'BREATH', gasp: 'NO BREATH -', gasped: 'OUT OF BREATH', fast: 'TOO FAST TO READ', again: function (m) { return m + ' HIT YOU. OFTEN COMES AGAIN'; }, fed: 'YOUR HITS IN A ROW HEAL YOU',
    signs: { breath: 'BREATH', eye: 'EYE', drip: 'DROP', feather: 'PLUME', dust: 'DUST' }, which: 'ONE SIGN ONLY COMES WITH LIES', allLit: 'ALL THAT ARE LEFT ARE LIT: A LIE', noneLit: 'NONE IS LIT. IT MAY STILL LIE', found: function (w) { return w + ' MEANS IT LIES'; },
    feign: 'IT ONLY PRETENDED', feignYou: 'YOU ONLY THOUGHT SO', resign: 'IT CHANGES ITS SIGN. START AGAIN', caught: 'LIE CAUGHT +', fooled: 'ITS LIE WORKED: +',
    hand: ['TAKE', 'ITS HAND'],
    // the picture at the end
    where: 'WHERE YOU LANDED', corner: { S: 'RUTHLESS', G: 'MERCIFUL', F: 'DECEITFUL' }, dark: '?', count: function (n, of) { return n + ' OF ' + of + ' PLACES SEEN'; },
    land: {
      S6: ['No mercy at all.', 'There is nothing past this edge.'], G6: ['Mercy, six times.', 'There is nothing past this edge.'], F6: ['Six lies, all believed.', 'There is nothing past this edge.'],
      edge: 'You are on the edge between two of them.', middle: 'The very middle. All of them, evenly.', near: { S: 'Nearly without mercy.', G: 'Nearly without blood.', F: 'Nearly without truth.' }, inside: 'Somewhere in between. All three edges are still far.'
    },
    one: function (n) { return 'Fight ' + n + ' was the one that kept you off the edge.'; }, lost: 'You fell here.', keptAll: ['You died of it, and never lied.', 'It will remember who you were.'], gave: ['You lied once, so that it would live.', 'It carried you to the lantern.'],
    door: function (n, blow, stage) { return 'Your ' + blow + ' in fight ' + n + ' opened ' + stage + '. Another ending opens another stage.'; }, ruled: function (k) { return 'Most of it was ' + k + ', and so was the last stage.'; }, broke: ['Six times you let it live.', 'In the last fight you killed it.'], late: ['You killed it in the last fight.', 'It came back, and you let it live.'], tap: 'TAP TO GO ON', first: 'NEVER SEEN BEFORE'
  };

  Object.assign(T.rules, {
    hunt_1: { name: 'FIGHT OR FLIGHT', line: 'Only a Strike hurts it. If it Guards one, it is on you. Guard or Feint gets you away.' },
    hunt_2: { name: 'IT EXPECTS A STRIKE', line: 'It remembers the 6 Strikes you killed with, so it Guards. Get away: it forgets 2.' },
    half_H1: { name: 'NOW IT RUNS', line: 'It takes two steps on every turn that does not get you away.' },
    half_H2: { name: 'NOWHERE TO GO', line: 'The road is broken. You can never be more than 3 steps away.' },
    soul_S: { name: 'NO MERCY', line: 'Each hit in a row deals 1 more, its and yours. Losing costs a breath. No breath: 2 HP.' },
    soul_S2: { name: 'NOBODY RESTS', line: 'A lost turn costs a breath, a won one gives it back. Two ties in a row: both lose 2.' },
    soul_S6: { name: 'THE ROW', line: 'A second hit in a row may hang in the air and grow. Then it falls on whoever is under it.' },
    soul_S4: { name: 'IT HAS A HABIT', line: 'It follows one of four, 8 times in 10. The tally counts how often each was right.' },
    soul_S5: { name: 'ALL OF IT AGAIN', line: 'Every two turns another of its rules comes back. The line above the fight says which.' },
    soul_S7: { name: 'ONE LIFE FOR TWO', line: 'Your health and its health are one now. What one loses, the other gets, until one has it all.' },
    soul_G8: { name: 'IT IS BLEEDING', line: 'It loses 1 HP every turn. A Guard you promised and kept gives it 2. Earn its trust in time.' },
    soul_F5: { name: 'NOW YOU LIE', line: 'You show a stance. The bars say what it expects you to do then. It plays what beats that.' },
    soul_F6: { name: 'IT LEARNS', line: 'It expects the same kind of lie as last time. A lie it believes hits 2 harder.' },
    soul_G: { name: 'GIVE YOUR WORD', line: 'Say your move, then make it. Kept: 1 trust. A lie costs half of it, and 2 HP. Do not kill it.' },
    soul_G2: { name: 'TRUST', line: 'Keep it: 1 trust, 2 if it hurt you. Full five times, the sword goes down. Do not kill it.' },
    soul_G3: { name: 'A LIE', line: 'A broken word costs half the trust, and 2 HP. A lie that spares it a hit costs nothing.' },
    soul_G4: { name: 'IT EXPECTS', line: 'The longer the bar over a move, the more it expects that word, and the better it answers.' },
    soul_G7: { name: 'SAY SOMETHING NEW', line: 'The same word twice in a row earns 1 less. In a fixed order it hears the next one.' },
    soul_G5: { name: 'DO NOT KILL IT', line: 'The first kept word that would kill it leaves it 1 HP. The next one kills it.' },
    soul_F: { name: 'NOT A WORD IS TRUE', line: 'Most stances are lies. Watch the signs on its body: one of them only comes with a lie.' },
    soul_F2: { name: 'SUCH A SHAME', line: 'One that came with the truth is crossed out. Catch three lies and it picks new signs.' },
    soul_F3: { name: 'NO SAFE ANSWER', line: 'A clash hurts. But when every sign that is left is lit, it lies, and then a clash is free.' },
    soul_F9: { name: 'IT STANDS LIKE YOU', line: 'Its stance is your last move. Mostly it does something else. The signs still tell you.' },
    soul_F7: { name: 'ONE IN THREE', line: 'No signs here. But of every three stances exactly one is true. Count them.' },
    soul_F8: { name: 'IT GIVES ITSELF AWAY', line: 'Three signs. Each comes with one blow only, always the same. Find out which.' },
    half_S1: { name: 'NOW IT ANSWERS YOU', line: 'What hit you says nothing now. It mostly plays what beats your last move.' },
    half_S2: { name: 'EVERY HIT HANGS', line: 'Now even a first hit hangs as THE ROW. Not one that ends the stage or fills its bar.' },
    half_S3: { name: 'TOO FAST TO READ', line: 'It shows no stance any more. But it keeps its habit. Trust the tally.' },
    half_S4: { name: 'IT PULLS', line: 'From now on every hit deals 1 more each turn, yours and its. There is no limit.' },
    half_S5: { name: 'NO STANCE ANY MORE', line: 'It shows nothing now. And from here on two of its rules hold at a time.' },
    half_G1: { name: 'IT TRUSTS YOU FIRST', line: 'From now on the stance it shows you is always true.' },
    half_G2: { name: 'IT SEES YOUR WOUNDS', line: 'When you are badly hurt, one lie a stage heals you 8. It still costs half the trust.' },
    half_G3: { name: 'IT HANGS ON YOUR WORDS', line: 'It expects every word of yours more now. More of the kept ones will hurt you.' },
    half_G4: { name: 'THE WOUND OPENS', line: 'It loses 2 HP a turn now. A Guard you promised and kept still gives it 2.' },
    half_G5: { name: 'ITS ARM GROWS TIRED', line: 'It wants to stop. Its hits deal 2 less now.' },
    half_F1: { name: 'THE LIES GROW', line: 'A lie you catch hits 1 harder now. So does a lie you believe.' },
    half_F2: { name: 'IT PLAYS WITH YOU', line: 'No signs now. After a turn you win it lies. After a turn you lose its stance is true.' },
    half_F3: { name: 'THE OTHER WAY ROUND', line: 'Signs again. One of them only comes with the truth. This first stance is true.' },
    half_F4: { name: 'IT WATCHES CLOSELY', line: 'What you did last, TRUE, A LIE or TWO LIES, is what it now expects again.' },
    half_F5: { name: 'THE SIGNS LIE, TOO', line: 'Now a sign only comes with a blow it does not play. And every tie in a row costs more.' },
    five_S: { name: 'YOU DID NOT STOP', line: 'Not in fight 5. So at half health: all hits 2 more, and a clash costs you 1 more.' },
    five_G: { name: 'YOU LET IT LIVE', line: 'In fight 5. So at half health a won Guard ends the stage. A lost one costs 3 more.' },
    five_F: { name: 'YOU FAKED MERCY', line: 'In fight 5. So at half health it stands there twice. One is true. A clash costs 1, 2, then 3.' },
    lean_S: { name: 'MOSTLY RUTHLESS', line: 'So is this last stage. Every hit in a row deals 1 more, yours and its.' },
    lean_G: { name: 'MOSTLY MERCIFUL', line: 'Every third Guard you win here fills its bar.' },
    lean_F: { name: 'MOSTLY DECEITFUL', line: 'It lies more now. See through a lie: you hit 1 harder. Believe one: it does.' }
  });

  Object.assign(T.taunts, {
    // how it comes back, by the ending you gave it
    karma_S: ["You did not stop. I counted.", "I was down. You kept going. My turn.", "I remember every one after the first."],
    karma_G: ["You let me go. I came back. Why did you?", "You could have. I have thought of little else.", "I live. I do not know what I owe you."],
    karma_F: ["You said it was over. I believed you.", "You lowered your sword so gently.", "I was thanking you. I had not finished."],
    karma_B: ["It ended without you.", "I bled out alone. That was new."],
    karma_S2: ["Again you did not stop.", "I tried to get up. Again."],
    karma_G2: ["Again you let me live. I am running out of reasons to fight.", "If you beat my blade aside often enough, I will put it down."],
    karma_F2: ["I believed you twice. What does that make me?", "You sounded even kinder this time."],
    // the third, fourth and fifth of a kind (R.Karma.lean): the world has begun to lean with you
    karma_S3: ["You no longer look at me when you do it."], karma_S4: ["..."], karma_S5: ["..."],
    karma_G3: ["The others like you were quicker. I like this better."], karma_G4: ["I left my shield at your fire. I hope that is all right."], karma_G5: ["One more night. Then I have to ask you something."],
    karma_F3: ["You are very good at this. May I watch?"], karma_F4: ["I have been practising your face."], karma_F5: ["Do not worry. I believe every word you say."],
    // you held one button down for a while, let go, and did something else (scar.wav)
    karma_wav_SG: ["You had already raised it. Then you let me live. I think about that."], karma_wav_SF: ["First you meant to kill me. Then you were kind. Then you killed me."], karma_wav_GS: ["You had lowered it. I had thanked you. What changed?"],
    // right after a mercy, before it goes
    spared: ["You are really letting me go?", "I do not know how to thank anyone. I never had to.", "I will have to come back. You know that.", "Nobody has ever stopped there."],
    karma_betrayed: ["I had yielded.", "My sword was on the floor."],
    yielded: ["Enough. You win. I am putting it down.", "I yield. I had forgotten how that feels."],
    // the seventh fight: how each ending is used
    call_S: ["You would not stop. Hear what that sounds like."],
    call_G: ["You let me live. I would like to bet on that."],
    call_F: ["You said it was over. This is what came after."],
    call_B: ["It ended without you. So did the sky."],
    call_twice: ["The same ending, twice. I kept count."],
    // ...and from the second time on: shorter, and never the same one twice running
    call_Ss: ["You would not stop.", "Listen. That is you.", "You never did stop.", "This noise is yours."],
    call_Gs: ["Still alive. Thanks to you.", "You spared me here once.", "Mercy has a room, too.", "I am still in your debt."],
    call_Fs: ["After the end. Again.", "It was over, you said.", "You called it done.", "One more after the last."],
    call_Bs: ["It ended without you.", "You missed it.", "No hand of yours in it."],
    call_twices: ["Twice the same.", "That one again. I counted.", "Two of those."],
    odd: ["Five times the same. And then fight {n}. Why fight {n}?", "It was fight {n}, was it not? The one time you were someone else."],
    // at half health, stage by stage, by the ending of fight 5
    five_S1: ["Fight five. I was down. You did not stop. Now I do not either."], five_S2: ["There it is again. Fight five. It gets louder."], five_S3: ["You could have stopped once. In fight five."], five_S4: ["I do not even feel it any more. You taught me that."], five_S5: ["Fight five has no end. You made sure of that."],
    five_G1: ["In fight five you held back. Beat my blade aside, and I will too."], five_G2: ["Again. As in fight five. One Guard, and I step aside."], five_G3: ["You remember how. Do not hurt me. Just hold."], five_G4: ["I have offered this every time. I never offered it to anyone."], five_G5: ["The last time I ask. As you did, in fight five."],
    five_Ss: ["Louder.", "Fight five. Still.", "You know this part.", "It has not stopped.", "Then neither do I."], five_Gs: ["One Guard.", "Only hold.", "The same offer.", "I am asking again.", "You know how.", "Once more. Gently."], five_Fs: ["Two again.", "Which one?", "Look twice.", "We both remember.", "Count us."],
    five_F1: ["In fight five you had two faces. Look. So have I."], five_F2: ["Which one of us did you spare in fight five?"], five_F3: ["You lied once with your whole body. Watch."], five_F4: ["One of us is telling the truth. It took me all night to learn."], five_F5: ["Two of me, as there were two of you in fight five."],
    five_end_S: ["You stopped. In fight five you could not."], five_end_G: ["I had one life from you, from fight five. Now we are even."], five_end_F: ["Was that the real one? You will never know. I did not, either."],
    recital_S: ["All six, in order. In fight 5 you did not stop. So I will not, either."],
    recital_G: ["In fight 5 you let me live. I will only ask you for the last three."],
    recital_F: ["In fight 5 you lied to me. So we will do it backwards."],
    recital_Ss: ["All six. In order.", "Six. And no stopping.", "From the first one on."], recital_Gs: ["Only the last three.", "Three. The last ones.", "Three will do."], recital_Fs: ["Backwards, then.", "The last one first.", "All of it. Backwards."],
    all_back: ["You have seen all of my places one by one. Now see them at once.", "I kept every room. There is only one night left to use them.", "Everything you walked out of has followed you here."],
    recital_all: ["You remember all of it. So do I."],
    recital_none: ["Not one. I remember every one of them."],
    omen_2: ["You ended me the same way twice. There is a storm in that."],
    omen_3: ["You ended me the same way twice. I will take that from you."],
    omen_5: ["You did not stop. Somewhere a bell has not stopped, either."],
    omen_6: ["You let me live. I will offer you a fair bet."],
    omen_7: ["You said it was over. There is a mirror that heard you."],
    omen_pure_G: ["Six times you let me live. Tomorrow I will have to ask you why."],
    omen_pure_F: ["Sleep well. I have told you everything."],
    // the first fight after a pure route was finished
    karma_after_S: ["You again. It has been very quiet since."], karma_after_G: ["Do I know you? I feel I should not be afraid of you."], karma_after_F: ["Do not mind the face. It was yours first."],
    omen_last_2: ["The same ending, twice. The storm has your name."],
    omen_last_3: ["The same ending, twice. I want it."],
    omen_last_5: ["You did not stop. Neither will the bell."],
    omen_last_6: ["You let me live. Put something on it."],
    omen_last_7: ["You go first. The mirror comes after."],
    // the merciful route
    soul_G_1: ["You never finished it. Not once. Show me that it was not luck."], soul_G_2: ["You kept them all so far. Say something else. I am listening."], soul_G_lied: ["You lied to me once. I am still standing here. I do not know why.", "There was one lie. I keep hearing it."], soul_G_spared: ["You lied so that it would miss me. I have thought about that."], soul_G_paid: ["You let me hit you, so that it would be true. How often will you do that?"], soul_G_won: ["You were here before. I put it down for you. I would like to do that again."], soul_G_lost: ["You fell here, the last time. I did not want that."], kept_end: ["All of it was true. Every word."], soul_G_3: ["I keep waiting for the lie. It is tiring."], soul_G_4: ["It is only a cut. Keep talking to me."], soul_G_5: ["Everyone I ever trusted was holding a sword. So are you."],
    soul_G_5s: ["I know your hands. You were here before, and they were red. Prove it to me twice."],
    kept: ["You said so. And you did.", "You could have lied there.", "That is what you told me. That is what it was."], kept_hurt: ["I hit you, and you still did it.", "That must have hurt.", "You knew it would hurt. You said it anyway."],
    broken: ["There it is.", "I knew it. I hoped not, but I knew.", "You gave me your word."],
    frail: ["I cannot take another one. You gave your word all the same."],
    forgiven: ["You lied. So that it would miss me.", "That one I will forget."],
    down: ["I am so tired of holding this.", "I believe you. I do not know when it happened.", "Lower. A little lower. There."], down2: ["Lighter, this time.", "There.", "It weighs less.", "You kept it.", "Good.", "I hardly mind."],
    short_G: ["I wanted to believe you. I was nearly there.", "One more kept word, and I would have put it down.", "I did not want to win this."],
    slain: ["Oh. So that was it."], gave: ["You lied. So that it would miss me. Nobody has ever done that."],
    mostly_S: ["You were kind once or twice. I remember the other times."], mostly_G: ["You hurt me less than you could have. I counted that, too."], mostly_F: ["I still do not know which of your bows was real."],
    // the deceitful route
    soul_F_1: ["Welcome. I have told you nothing but the truth. Shall we?"], soul_F_2: ["You look well. You always look well."], soul_F_3: ["I would never hurt you. Look at my hands."], soul_F_4: ["I am so tired of doing all the lying. You try."], soul_F_5: ["One of us two is lying. I have forgotten which."],
    soul_F_fooled: ["You believe me so easily. I had almost stopped trying."], soul_F_caught: ["You have caught me so often. It is nearly like being known."], soul_F_toyed: ["I could have ended it back there. I wanted to see your face."], soul_F_won: ["You wore me out of here, the last time. How did I fit?"], soul_F_lost: ["Back so soon? You believed me, the last time. Do it again."],
    tempts: ["You are bleeding. You could just lie. I would understand.", "Say one thing and do another. It would not hurt any more."],
    toyed: ["Not yet. I am not done with you.", "No. That would be too easy."],
    feign: ["Forgive me. It seemed to make you so happy.", "Was it convincing? Be honest.", "I learned that from you. The kneeling most of all.", "You smiled. Just for a moment.", "Did you want me to stay down?", "You have seen this before. You still looked.", "I practised that one in the mirror."],
    feign_you: ["No. Not you. I only wanted to see how you would look."],
    resign: ["You were staring. That is not polite.", "Ah. I will stop doing that.", "Now you know my face. Here is another.", "You should not learn me by heart."],
    caught: ["You wound me.", "How unkind. How true.", "You did not even blink.", "Who taught you to doubt? I did.", "And I meant that one so well."],
    fooled: ["Thank you for trusting me.", "You believed that? How sweet.", "I hardly had to try.", "You wanted it to be true.", "Again? For me?"],
    // the ends
    end_S1: ["Thank you."], end_S2: ["I did not know how to do it. You showed me six times."], end_S3: ["You can stop now. I will not."],
    end_F1: ["You win. Really. Take my hand."], end_F2: ["It fits."], end_F3: ["Wait here. I will not be long."],
    end_G1: ["It is down. Look. It is down."], end_G1_lied: ["You lied to me. And then you did not. Look. It is down."], end_G2_spared: ["One lie, so that I would live. I will not tell anyone. You go first."], end_G2: ["You go first. I will bring the lantern."]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
